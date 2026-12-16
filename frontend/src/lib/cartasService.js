import { supabase } from "./supabaseClient";

// Guardado de mazos del Taller de Cartas en la cuenta del usuario (tabla mazos_dnd + bucket "cartas").

function lanzar(error) {
  if (error) throw new Error(error.message);
}

async function dataUrlABlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

// Lista los mazos guardados del usuario con sesión iniciada
export async function listarMazos() {
  const { data, error } = await supabase
    .from("mazos_dnd")
    .select("id, nombre, datos, updated_at")
    .order("updated_at", { ascending: false });
  lanzar(error);
  return data;
}

// Sube a Storage las imágenes que todavía están en el navegador (data:...) y devuelve el arte con URLs
async function subirArte(art, userId, mazoId) {
  const resultado = {};
  for (const [clave, valor] of Object.entries(art || {})) {
    if (typeof valor === "string" && valor.startsWith("data:")) {
      const blob = await dataUrlABlob(valor);
      const ruta = `${userId}/${mazoId}/${clave}-${Date.now()}.jpg`;
      const { error } = await supabase.storage.from("cartas").upload(ruta, blob, { contentType: "image/jpeg", upsert: true });
      lanzar(error);
      resultado[clave] = supabase.storage.from("cartas").getPublicUrl(ruta).data.publicUrl;
    } else {
      resultado[clave] = valor;
    }
  }
  return resultado;
}

// Crea o actualiza el mazo. Devuelve el personaje ya con cloudId y el arte en URLs.
export async function guardarMazo(personaje, userId) {
  const mazoId = personaje.cloudId || crypto.randomUUID();
  const art = await subirArte(personaje.art, userId, mazoId);
  const { cloudId, ownerId, dirty, savedAt, ...resto } = personaje; // campos solo locales
  const datos = { ...resto, art };

  const { data, error } = await supabase
    .from("mazos_dnd")
    .upsert({ id: mazoId, user_id: userId, nombre: personaje.name || "Personaje", datos, updated_at: new Date().toISOString() })
    .select("id, updated_at")
    .single();
  lanzar(error);

  return { ...personaje, art, cloudId: data.id, ownerId: userId, dirty: false, savedAt: data.updated_at };
}

// Borra el mazo y sus imágenes
export async function borrarMazo(mazoId, userId) {
  const carpeta = `${userId}/${mazoId}`;
  const { data: archivos } = await supabase.storage.from("cartas").list(carpeta);
  if (archivos?.length) {
    await supabase.storage.from("cartas").remove(archivos.map((a) => `${carpeta}/${a.name}`));
  }
  const { error } = await supabase.from("mazos_dnd").delete().eq("id", mazoId);
  lanzar(error);
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\lib\cartasService.js
import { supabase } from "./supabaseClient";

// Guardado de mazos del Taller de Cartas en la cuenta del usuario (tabla mazos_dnd + bucket "cartas").
// Las imágenes se guardan en  cartas/<usuario>/<mazo>/<carta>.webp  (una por carta: al cambiarla se
// reemplaza el mismo archivo) y al guardar se borran las que ya no usa ninguna carta.

function lanzar(error) {
  if (error) throw new Error(error.message);
}

async function dataUrlABlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

const extension = (dataUrl) => (dataUrl.startsWith("data:image/webp") ? "webp" : "jpg");
// Quita el "?v=…" que se agrega para que el navegador no muestre la versión vieja
const rutaDeUrl = (url, base) => {
  const i = url.indexOf(base);
  return i === -1 ? null : decodeURIComponent(url.slice(i + base.length).split("?")[0]);
};

// Lista los mazos guardados del usuario con sesión iniciada
export async function listarMazos() {
  const { data, error } = await supabase
    .from("mazos_dnd")
    .select("id, nombre, datos, updated_at")
    .order("updated_at", { ascending: false });
  lanzar(error);
  return data;
}

// Sube a Storage las imágenes que todavía están en el navegador (data:...), copia las reusadas de otro mazo
// y devuelve el arte con URLs
async function subirArte(art, userId, mazoId) {
  const resultado = {};
  const base = supabase.storage.from("cartas").getPublicUrl("").data.publicUrl;
  const carpeta = `${userId}/${mazoId}/`;
  for (const [clave, valor] of Object.entries(art || {})) {
    const ruta = typeof valor === "string" && !valor.startsWith("data:") ? rutaDeUrl(valor, base) : null;
    if (ruta && !ruta.startsWith(carpeta)) {
      // Imagen reusada de otro mazo ("Mis imágenes"): se copia a la carpeta de este mazo, así cada mazo
      // tiene la suya y borrar o cambiar el otro no la rompe.
      const destino = `${carpeta}${clave}.${ruta.split(".").pop()}`;
      await supabase.storage.from("cartas").remove([destino]);
      const { error } = await supabase.storage.from("cartas").copy(ruta, destino);
      lanzar(error);
      resultado[clave] = `${supabase.storage.from("cartas").getPublicUrl(destino).data.publicUrl}?v=${Date.now()}`;
    } else if (typeof valor === "string" && valor.startsWith("data:")) {
      const blob = await dataUrlABlob(valor);
      const ext = extension(valor);
      const ruta = `${userId}/${mazoId}/${clave}.${ext}`;
      const { error } = await supabase.storage.from("cartas").upload(ruta, blob, { contentType: `image/${ext === "jpg" ? "jpeg" : ext}`, upsert: true });
      lanzar(error);
      resultado[clave] = `${supabase.storage.from("cartas").getPublicUrl(ruta).data.publicUrl}?v=${Date.now()}`;
    } else {
      resultado[clave] = valor;
    }
  }
  return resultado;
}

// Borra del bucket las imágenes del mazo que ya no usa ninguna carta (para no gastar espacio)
async function limpiarHuerfanas(art, userId, mazoId) {
  const carpeta = `${userId}/${mazoId}`;
  const { data: archivos } = await supabase.storage.from("cartas").list(carpeta, { limit: 1000 });
  if (!archivos?.length) return;
  const base = supabase.storage.from("cartas").getPublicUrl("").data.publicUrl;
  const usadas = new Set(Object.values(art || {}).filter((u) => typeof u === "string" && !u.startsWith("data:")).map((u) => rutaDeUrl(u, base)).filter(Boolean));
  const sobran = archivos.map((a) => `${carpeta}/${a.name}`).filter((r) => !usadas.has(r));
  if (sobran.length) await supabase.storage.from("cartas").remove(sobran);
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

  try { await limpiarHuerfanas(art, userId, mazoId); } catch { /* si falla la limpieza, el mazo igual queda guardado */ }

  return { ...personaje, art, cloudId: data.id, ownerId: userId, dirty: false, savedAt: data.updated_at };
}

// Borra el mazo y sus imágenes
export async function borrarMazo(mazoId, userId) {
  const carpeta = `${userId}/${mazoId}`;
  const { data: archivos } = await supabase.storage.from("cartas").list(carpeta, { limit: 1000 });
  if (archivos?.length) {
    await supabase.storage.from("cartas").remove(archivos.map((a) => `${carpeta}/${a.name}`));
  }
  const { error } = await supabase.from("mazos_dnd").delete().eq("id", mazoId);
  lanzar(error);
}
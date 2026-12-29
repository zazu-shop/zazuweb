// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\lib\cartasService.js
import { supabase } from "./supabaseClient";

// Guardado de mazos del Taller de Cartas en la cuenta del usuario (tabla mazos_dnd + bucket "cartas").
// Las imágenes se guardan en  cartas/<usuario>/<mazo>/<carta>.webp  (una por carta: al cambiarla se
// reemplaza el mismo archivo) y al guardar se borran las que ya no usa ninguna carta.

function lanzar(error) {
  // «PRESTAMO: …» y «TALLER_CUPOS: …» vienen de la base con un mensaje ya escrito para la persona
  if (error) throw new Error(String(error.message || "").replace(/^(PRESTAMO|TALLER_CUPOS):\s*/, "").replace("con ese correo o código de amigo", "con ese ID, correo o código de amigo"));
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
  // Antes de listar se borran los préstamos vencidos (si la base todavía no tiene préstamos, no pasa nada)
  await supabase.rpc("prestamos_limpiar").then(() => {}, () => {});
  const { data, error } = await supabase
    .from("mazos_dnd")
    .select("id, nombre, datos, created_at, updated_at")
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

// ---------------------------------------------------------------------------------------------------
// Club: amigos y mazos compartidos (ver supabase/migrations_club.sql). Todo pasa por funciones del
// servidor, que revisan amistad, límites y dueño; la app nunca escribe directo en esas tablas.

async function rpc(nombre, args) {
  const { data, error } = await supabase.rpc(nombre, args);
  if (error) {
    // Si todavía no se corrió la migración, un aviso claro en vez del error técnico
    if (/function .* does not exist|Could not find the function/i.test(error.message)) {
      throw new Error(nombre.startsWith("bib_") ? "La biblioteca del club aún no está activada en la base de datos." : "El club aún no está activado en la base de datos.");
    }
    throw new Error(error.message);
  }
  return data;
}

// Mi alias y código de amigo (lo crea la primera vez). Con alias, lo cambia.
export async function miPerfilClub(alias) {
  const data = await rpc("club_mi_perfil", { p_alias: alias ?? null });
  return Array.isArray(data) ? data[0] : data;
}
export const listarAmigos = () => rpc("club_amigos");
export const solicitarAmistad = (codigo) => rpc("club_solicitar_amistad", { p_codigo: codigo });
export const responderAmistad = (id, aceptar) => rpc("club_responder_amistad", { p_id: id, p_aceptar: aceptar });
export const quitarAmistad = (id) => rpc("club_quitar_amistad", { p_id: id });
export const bloquearAmistad = (id) => rpc("club_bloquear", { p_id: id });
export const compartirMazo = (mazoId, amigoId) => rpc("club_compartir_mazo", { p_mazo: mazoId, p_para: amigoId });
export const listarRecibidos = () => rpc("club_recibidos");
export const rechazarEnvio = (id) => rpc("club_responder_envio", { p_id: id, p_aceptar: false });

// Pasa una imagen pública (de la carpeta de quien envía) a data:… para subirla como propia
async function urlADataUrl(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("imagen no disponible");
  const blob = await res.blob();
  return new Promise((ok, mal) => {
    const lector = new FileReader();
    lector.onload = () => ok(lector.result);
    lector.onerror = mal;
    lector.readAsDataURL(blob);
  });
}

// Acepta un mazo recibido: lo guarda como mazo propio (con su arte copiado a mi carpeta) y marca el envío.
// Devuelve el personaje/banda guardado y cuántas imágenes no se pudieron copiar.
export async function aceptarEnvio(envio, userId, nombreLibre) {
  const { cloudId, ownerId, dirty, savedAt, id, ...datos } = envio.datos || {};
  const art = {};
  let sinArte = 0;
  for (const [clave, valor] of Object.entries(datos.art || {})) {
    if (typeof valor !== "string" || !valor) continue;
    try {
      art[clave] = valor.startsWith("data:") ? valor : await urlADataUrl(valor);
    } catch {
      sinArte += 1; // la imagen ya no existe: la carta queda sin arte
    }
  }
  const nuevo = {
    ...datos,
    id: crypto.randomUUID(),
    name: nombreLibre || datos.name || envio.nombre,
    art,
    isExample: false,
    compartidoPor: envio.de_alias,
  };
  const guardado = await guardarMazo(nuevo, userId);
  await rpc("club_responder_envio", { p_id: envio.id, p_aceptar: true });
  return { guardado, sinArte };
}

// ---------------------------------------------------------------------------------------------------
// Biblioteca del club: clases (y luego subclases, especies, trasfondos, dotes, conjuros) de otros libros,
// una sola por nombre, que cualquiera puede actualizar con historial. Ver supabase/migrations_biblioteca.sql.
const primera = (data) => (Array.isArray(data) ? data[0] : data) || null;
export const listarBiblioteca = (tipo) => rpc("bib_listar", { p_tipo: tipo ?? null });
// Igual, pero con los datos de cada entrada (para ofrecer los conjuros de tus libros sin abrirlos uno a uno)
export const listarBibliotecaConDatos = (tipo) => rpc("bib_listar_datos", { p_tipo: tipo });
export const obtenerDeBiblioteca = async (id) => primera(await rpc("bib_obtener", { p_id: id }));
export const publicarEnBiblioteca = async ({ tipo, nombre, libro, paraClase, datos }) =>
  primera(await rpc("bib_publicar", { p_tipo: tipo, p_nombre: nombre, p_libro: libro || "", p_para_clase: paraClase || "", p_datos: datos }));
export const actualizarEnBiblioteca = async ({ id, versionBase, nombre, libro, datos, nota }) =>
  primera(await rpc("bib_actualizar", { p_id: id, p_version_base: versionBase, p_nombre: nombre, p_libro: libro || "", p_datos: datos, p_nota: nota || "" }));
export const versionesDeBiblioteca = (id) => rpc("bib_versiones", { p_id: id });
export const revertirEnBiblioteca = async (id, version) => primera(await rpc("bib_revertir", { p_id: id, p_version: version }));
export const retirarDeBiblioteca = (id) => rpc("bib_retirar", { p_id: id });

// ---------- Arte de los pregenerados (tabla pregenerados_arte + carpeta cartas/pregenerados/)
// Todos lo leen; solo los administradores lo cambian (lo controla la base de datos con is_admin()).
export async function listarArtePregenerados() {
  const { data, error } = await supabase.from("pregenerados_arte").select("id, art");
  lanzar(error);
  return Object.fromEntries((data || []).map((r) => [r.id, r.art || {}]));
}

// clave: 'full_hero' (carta completa) o 'hero' (retrato). dataUrl = imagen recortada; null la quita
export async function guardarArtePregenerado(id, clave, dataUrl, artActual = {}) {
  let url = null;
  if (dataUrl) {
    const ext = extension(dataUrl);
    const ruta = `pregenerados/${id}/${clave}.${ext}`;
    const { error } = await supabase.storage.from("cartas").upload(ruta, await dataUrlABlob(dataUrl), { contentType: `image/${ext === "jpg" ? "jpeg" : ext}`, upsert: true });
    if (error) throw new Error(`Imagen: ${error.message}`);
    url = `${supabase.storage.from("cartas").getPublicUrl(ruta).data.publicUrl}?v=${Date.now()}`;
  }
  const art = { ...artActual };
  if (url) art[clave] = url; else delete art[clave];
  const { data: sesion } = await supabase.auth.getUser();
  const { error } = await supabase.from("pregenerados_arte").upsert({ id, art, updated_at: new Date().toISOString(), updated_by: sesion?.user?.id || null });
  if (error) throw new Error(`Registro: ${error.message}`);
  return art;
}

// ---------- Estado de partida en la cuenta (tabla partidas_dnd): para seguir jugando en otro dispositivo
export async function leerPartida(mazoId) {
  const { data, error } = await supabase.from("partidas_dnd").select("estado, updated_at").eq("mazo_id", mazoId).maybeSingle();
  lanzar(error);
  return data || null;
}
export async function guardarPartida(mazoId, estado) {
  const { error } = await supabase.from("partidas_dnd").upsert({ mazo_id: mazoId, estado, updated_at: new Date().toISOString() });
  lanzar(error);
}

// ---------------------------------------------------------------------------------------------------
// Personajes prestados (ver supabase/migrations_prestamos.sql): el admin presta una copia por 7 días a cualquier
// cuenta (correo o código de amigo); quien la recibe puede quedársela si tiene un lugar libre.
async function rpcPrestamo(nombre, args) {
  const { data, error } = await supabase.rpc(nombre, args);
  if (error) {
    if (/function .* does not exist|Could not find the function/i.test(error.message)) throw new Error("Los préstamos aún no están activados en la base de datos.");
    lanzar(error);
  }
  return data;
}
export const prestarMazo = (mazoId, para) => rpcPrestamo("admin_prestar_mazo", { p_mazo: mazoId, p_para: para });
export const prestamosDe = (mazoId) => rpcPrestamo("admin_prestamos", { p_mazo: mazoId });
export const terminarPrestamo = (id) => rpcPrestamo("admin_terminar_prestamo", { p_id: id });
export const quedarmePrestamo = (id) => rpcPrestamo("prestamo_quedarme", { p_id: id });

// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\lib\mesaService.js
// Modo mesa: crear y unirse a mesas, leer su estado y avisar cambios en vivo.
// Los datos viven en Supabase (migrations_mesa.sql) y los permisos los pone la base: cada uno lee solo lo que puede.
// Los cambios se anuncian por un canal de Realtime con un aviso que dice qué partes cambiaron (mesa, participantes,
// eventos, secretos) y, para lo urgente como mover una ficha, el cambio mismo: quien lo recibe lo pinta al instante
// y después vuelve a leer solo esas partes (los eventos, desde el último que ya tiene).
// Modo de prueba sin Supabase: con localStorage «zazu_mesa_local» = "1" todo vive en este navegador
// (sirve para probar con dos pestañas: cada pestaña es una persona distinta).
import { supabase } from "./supabaseClient";
import { separar, juntar } from "./mesaPesado";
import { leerCache, guardarCache } from "./cacheLocal";
import { tacticoVacio } from "../pages/cartas/mesa/reglasTablero";

const lanzar = (error) => { if (error) throw new Error(error.message); };
const LETRAS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O ni 1/I para dictarlo por llamada
export const nuevoCodigo = () => Array.from({ length: 6 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join("");
// Imagen (archivo o data URL) reducida a WebP de como mucho «max» px de lado: liviana para la mesa
export function reducirImagen(fuente, max = 1600, calidad = 0.82) {
  return new Promise((ok, mal) => {
    const leer = typeof fuente === "string" ? Promise.resolve(fuente) : new Promise((r, e) => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.onerror = e; fr.readAsDataURL(fuente); });
    leer.then((url) => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        ok(c.toDataURL("image/webp", calidad));
      };
      img.onerror = mal;
      img.src = url;
    }).catch(mal);
  });
}
async function subirImagen(dataUrl, ruta) {
  const blob = await (await fetch(dataUrl)).blob();
  const { error } = await supabase.storage.from("cartas").upload(ruta, blob, { contentType: "image/webp", upsert: true });
  lanzar(error);
  return `${supabase.storage.from("cartas").getPublicUrl(ruta).data.publicUrl}?v=${Date.now()}`;
}

export const ESTADO_INICIAL = { modo: "exploracion", ronda: 0, turno: null, carriles: 3, franjas: 3, celdas: {}, lugares: ["Entrada", "Sala", "Afuera"] };
// Las mesas nuevas empiezan en el mapa táctico (vacío): el DM elige un lugar listo o dibuja
// Tope de jugadores que elige el DM al crear la mesa (de 2 a 8)
export const topeValido = (n) => Math.max(2, Math.min(8, Math.round(Number(n) || 6)));
const estadoNuevo = () => ({ ...ESTADO_INICIAL, vista: "tactico", tactico: tacticoVacio() });

// ---------------------------------------------------------------- Supabase
// Lo pesado (el mapa y la campaña propia) vive en su propia columna «mapa» con un número de versión: cada
// cambio de la mesa (turno, hora, alerta…) ya no vuelve a mandar el mapa a todos; solo se descarga cuando el
// DM lo cambia. Si la base todavía no tiene esas columnas (falta el SQL v5), todo sigue como antes.
const COLS_MESA = "id, codigo, nombre, dm_id, estado, activa, created_at, updated_at, mapa_ver";
const mapas = new Map(); // mesaId → { ver, pesado, json }
let conColumnaMapa = true;
let sinRelevo = false; // la base no tiene el SQL de la fase 5 del modo narrativo
// Olvida los mapas guardados en memoria (al salir de una mesa, o para probar como si fuera otro equipo)
export const olvidarMapas = () => { mapas.clear(); conColumnaMapa = true; };

async function leerMesa(mesaId) {
  if (conColumnaMapa) {
    const r = await supabase.from("mesas").select(COLS_MESA).eq("id", mesaId).maybeSingle();
    if (r.error && /mapa_ver/.test(r.error.message || "")) conColumnaMapa = false;
    else {
      if (r.error || !r.data) return r;
      const m = r.data; const cache = mapas.get(mesaId);
      if (m.estado?.tactico || m.estado?.campana?.def || m.estado?.campana?.guardadas) return r; // aún con todo dentro del estado
      if (!cache || cache.ver !== m.mapa_ver) {
        // Al recargar la página, el mapa de esta versión puede estar ya en el navegador (IndexedDB)
        const guardado = !cache ? await leerCache(`mapa:${mesaId}`) : null;
        if (guardado && guardado.ver === m.mapa_ver) {
          mapas.set(mesaId, { ver: guardado.ver, pesado: guardado.pesado, json: JSON.stringify(guardado.pesado) });
        } else {
          const q = await supabase.from("mesas").select("mapa").eq("id", mesaId).maybeSingle();
          if (q.error) return q;
          mapas.set(mesaId, { ver: m.mapa_ver, pesado: q.data?.mapa || null, json: JSON.stringify(q.data?.mapa || null) });
          guardarCache(`mapa:${mesaId}`, { ver: m.mapa_ver, pesado: q.data?.mapa || null });
        }
      }
      return { data: { ...m, estado: juntar(m.estado, mapas.get(mesaId).pesado) }, error: null };
    }
  }
  return supabase.from("mesas").select("*").eq("id", mesaId).maybeSingle();
}

const remoto = {
  async miUid() { const { data } = await supabase.auth.getUser(); return data?.user?.id || null; },
  // dmIa: la partida narrativa nace como tal (la base no la toma por una demo de la mesa táctica)
  // creativo: un taller del modo creativo (libre, sin la demo de la mesa táctica; la base le deja 1 jugador)
  async crearMesa(nombre, { tope = 6, dmIa = null, creativo = false } = {}) {
    const [resto, pesado] = separar({ ...estadoNuevo(), tope: creativo ? 1 : topeValido(tope), ...(dmIa ? { dmIa } : {}), ...(creativo ? { creativo: true } : {}) });
    let r = conColumnaMapa ? await supabase.from("mesas").insert({ codigo: nuevoCodigo(), nombre: nombre || "Mesa sin nombre", estado: resto, mapa: pesado, mapa_ver: 1 }).select(COLS_MESA).single() : null;
    if (!r || (r.error && /mapa/.test(r.error.message || ""))) { conColumnaMapa = false; r = await supabase.from("mesas").insert({ codigo: nuevoCodigo(), nombre: nombre || "Mesa sin nombre", estado: { ...estadoNuevo(), tope: creativo ? 1 : topeValido(tope), ...(dmIa ? { dmIa } : {}), ...(creativo ? { creativo: true } : {}) } }).select().single(); lanzar(r.error); return r.data; }
    lanzar(r.error);
    mapas.set(r.data.id, { ver: 1, pesado, json: JSON.stringify(pesado) });
    guardarCache(`mapa:${r.data.id}`, { ver: 1, pesado });
    return { ...r.data, estado: juntar(r.data.estado, pesado) };
  },
  async unirse(codigo, datos) {
    const { data, error } = await supabase.rpc("unirse_mesa", { p_codigo: codigo, p_datos: datos });
    lanzar(error); return data; // id de la mesa
  },
  // partes: qué leer ('m' mesa, 'p' participantes, 'e' eventos, 's' secretos); desde: último evento que ya se tiene
  async cargar(mesaId, { partes = "mpes", desde = 0 } = {}) {
    const nada = Promise.resolve({ data: undefined, error: null });
    const [m, p, e, s] = await Promise.all([
      partes.includes("m") ? leerMesa(mesaId) : nada,
      partes.includes("p") ? supabase.from("mesa_participantes").select("*").eq("mesa_id", mesaId).order("orden").order("id") : nada,
      partes.includes("e")
        ? (desde ? supabase.from("mesa_eventos").select("*").eq("mesa_id", mesaId).gt("id", desde).order("id").limit(80)
          : supabase.from("mesa_eventos").select("*").eq("mesa_id", mesaId).order("id", { ascending: false }).limit(80))
        : nada,
      // Los secretos de los NPD: el permiso deja leerlos solo al DM; a los demás les llega la lista vacía
      partes.includes("s") ? supabase.from("mesa_npd_secretos").select("*").eq("mesa_id", mesaId) : nada,
    ]);
    lanzar(m.error || p.error || e.error || s.error);
    const r = {};
    if (m.data !== undefined) r.mesa = m.data;
    if (p.data !== undefined) r.participantes = p.data || [];
    if (e.data !== undefined) { r.eventos = desde ? e.data || [] : (e.data || []).reverse(); r.eventosDesde = desde; }
    if (s.data !== undefined) r.secretos = Object.fromEntries((s.data || []).map((x) => [x.participante_id, x.datos]));
    return r;
  },
  async cambiarMesa(mesaId, estado) {
    const ahora = new Date().toISOString();
    if (conColumnaMapa) {
      const [resto, pesado] = separar(estado);
      const cache = mapas.get(mesaId);
      const json = JSON.stringify(pesado);
      const cambio = !cache || cache.json !== json;
      const ver = (cache?.ver || 0) + 1;
      const { error } = await supabase.from("mesas").update({ estado: resto, ...(cambio ? { mapa: pesado, mapa_ver: ver } : {}), updated_at: ahora }).eq("id", mesaId);
      if (!error) { if (cambio) { mapas.set(mesaId, { ver, pesado, json }); guardarCache(`mapa:${mesaId}`, { ver, pesado }); } return; }
      if (!/mapa/.test(error.message || "")) lanzar(error);
      conColumnaMapa = false;
    }
    const { error } = await supabase.from("mesas").update({ estado, updated_at: ahora }).eq("id", mesaId); lanzar(error);
  },
  async cerrarMesa(mesaId) { const { error } = await supabase.from("mesas").update({ activa: false }).eq("id", mesaId); lanzar(error); await this.quitarMapa(mesaId).catch(() => {}); },
  // DM IA: las mesas narrativas del dueño (solo la parte dmIa del estado: el mapa no viaja) y reabrir una cerrada
  async misMesasIa() {
    const uid = await this.miUid();
    if (!uid) return [];
    const { data, error } = await supabase.from("mesas").select("id, codigo, nombre, activa, updated_at, dmIa:estado->dmIa").eq("dm_id", uid).eq("estado->dmIa->>activo", "true").order("updated_at", { ascending: false }).limit(20);
    lanzar(error); return data || [];
  },
  async reabrirMesa(mesaId) { const { error } = await supabase.from("mesas").update({ activa: true }).eq("id", mesaId); lanzar(error); },
  async borrarMesa(mesaId) { await this.quitarMapa(mesaId).catch(() => {}); const { error } = await supabase.from("mesas").delete().eq("id", mesaId); lanzar(error); },
  async cambiarParticipante(id, patch) { const { error } = await supabase.from("mesa_participantes").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id); lanzar(error); },
  async agregarNpd(mesaId, filas) {
    const { data, error } = await supabase.from("mesa_participantes").insert(filas.map((f) => ({ mesa_id: mesaId, tipo: "npd", lado: f.lado || "enemigo", grupo: f.grupo || null, datos: f.datos, pos: f.pos || {}, oculto: !!f.oculto, orden: f.orden || 0 }))).select();
    lanzar(error);
    const sec = data.map((p, i) => ({ participante_id: p.id, mesa_id: mesaId, datos: filas[i].secreto || {} }));
    const r = await supabase.from("mesa_npd_secretos").insert(sec); lanzar(r.error);
    return data;
  },
  async guardarSecreto(id, mesaId, datos) { const { error } = await supabase.from("mesa_npd_secretos").upsert({ participante_id: id, mesa_id: mesaId, datos }); lanzar(error); },
  async borrarParticipante(id) { const { error } = await supabase.from("mesa_participantes").delete().eq("id", id); lanzar(error); },
  // Crónica completa desde un evento (para el resumen de la sesión): solo lo que hace falta, una vez por sesión
  async cronicaDesde(mesaId, desde = 0) { const { data, error } = await supabase.from("mesa_eventos").select("id, tipo, texto, visibilidad").eq("mesa_id", mesaId).gt("id", desde || 0).order("id").limit(1500); lanzar(error); return data || []; },
  // Sesiones guardadas: la lista sin la crónica (liviana) y una entera cuando alguien la abre
  async sesiones(mesaId) { const { data, error } = await supabase.from("mesa_eventos").select("id, created_at, n:datos->n, texto:datos->texto").eq("mesa_id", mesaId).eq("tipo", "sesion").order("id", { ascending: false }).limit(50); lanzar(error); return data || []; },
  async sesion(mesaId, id) { const { data, error } = await supabase.from("mesa_eventos").select("id, created_at, datos").eq("mesa_id", mesaId).eq("id", id).maybeSingle(); lanzar(error); return data ? { id: data.id, created_at: data.created_at, ...data.datos } : null; },
  async eventoConId(mesaId, ev) { const { data, error } = await supabase.from("mesa_eventos").insert({ mesa_id: mesaId, tipo: ev.tipo || "nota", texto: ev.texto || "", visibilidad: ev.visibilidad || "todos", datos: ev.datos || {} }).select("id").single(); lanzar(error); return data.id; },
  async evento(mesaId, ev) { const { error } = await supabase.from("mesa_eventos").insert({ mesa_id: mesaId, tipo: ev.tipo || "nota", texto: ev.texto || "", visibilidad: ev.visibilidad || "todos", datos: ev.datos || {} }); lanzar(error); },
  async pasarTurno(mesaId) { const { error } = await supabase.rpc("pasar_turno", { p_mesa: mesaId }); lanzar(error); },
  // Modo narrativo sin el dueño: el relevo toma el lugar del DM en la base por 3 minutos (lo renueva cada minuto).
  // Devuelve hasta cuándo, o null si lo tiene otro. Sin el SQL de la fase 5 devuelve null y no molesta más.
  async relevoDm(mesaId, tomar = true) {
    if (sinRelevo) return null;
    const { data, error } = await supabase.rpc("dm_ia_relevo", { p_mesa: mesaId, p_tomar: tomar });
    if (error) { if (error.code === "PGRST202" || error.code === "42883" || /schema cache|does not exist/i.test(error.message || "")) sinRelevo = true; return null; }
    return data || null;
  },
  async expulsar(participanteId) { const { error } = await supabase.rpc("expulsar_de_mesa", { p_participante: participanteId }); lanzar(error); },
  // Modo creativo: abre el taller a 3 jugadores por 2 horas (una vez por taller, una por día; ver migrations_gratis.sql)
  async probarConGrupo(mesaId) {
    const { data, error } = await supabase.rpc("taller_probar_creativo", { p_mesa: mesaId });
    if (error) throw new Error(String(error.message || "No se pudo abrir la prueba.").replace(/^TALLER_\w+:\s*/, ""));
    return data;
  },
  // Zonas y mapas guardados del DM
  async plantillas() { const uid = await this.miUid(); const { data, error } = await supabase.from("mesa_plantillas").select("id, tipo, nombre, datos, publica, updated_at").eq("user_id", uid).order("nombre"); lanzar(error); return data || []; },
  async guardarPlantilla(tipo, nombre, datos, extra = {}) { const { data, error } = await supabase.from("mesa_plantillas").insert({ tipo, nombre, datos, ...extra }).select("id").single(); lanzar(error); return data?.id || null; },
  // Modo creativo: campañas guardadas (se actualizan) y las públicas de otros DM
  async actualizarPlantilla(id, patch) { const { error } = await supabase.from("mesa_plantillas").update({ ...patch, updated_at: new Date().toISOString() }).eq("id", id); lanzar(error); },
  async campanasPublicas() { const uid = await this.miUid(); const { data, error } = await supabase.from("mesa_plantillas").select("id, nombre, datos, autor, updated_at").eq("tipo", "campana").eq("publica", true).neq("user_id", uid).order("updated_at", { ascending: false }).limit(60); lanzar(error); return data || []; },
  async borrarPlantilla(id) { const { error } = await supabase.from("mesa_plantillas").delete().eq("id", id); lanzar(error); },
  // Panel de administración
  async adminMesas() { const { data, error } = await supabase.rpc("admin_mesas"); lanzar(error); return data || []; },
  async adminJugadores(mesaId) { const { data, error } = await supabase.rpc("admin_mesa_jugadores", { p_mesa: mesaId }); lanzar(error); return data || []; },
  async cartaX(mesaId) { const { error } = await supabase.rpc("carta_x", { p_mesa: mesaId }); lanzar(error); },
  // Imágenes en la carpeta del usuario del bucket «cartas» (las políticas solo dejan escribir ahí)
  async subirArte(dataUrl, nombre) { const uid = await this.miUid(); return subirImagen(await reducirImagen(dataUrl, 480), `${uid}/mesa/${nombre}.webp`); },
  // Imagen de fondo del mapa: un solo archivo por mesa (se reemplaza al subir otra) y se borra al quitarla o al
  // cerrar la mesa, para no llenar el almacenamiento
  async subirMapa(archivo, mesaId) { const uid = await this.miUid(); return subirImagen(await reducirImagen(archivo, 1600, 0.72), `${uid}/mesa/mapa-${mesaId}.webp`); },
  // Imagen de una nota para los jugadores (una carta, un mapa del tesoro): liviana, una por nota
  async subirNota(archivo, mesaId, id) { const uid = await this.miUid(); return subirImagen(await reducirImagen(archivo, 1000, 0.75), `${uid}/mesa/nota-${mesaId}-${id}.webp`); },
  async quitarMapa(mesaId) { const uid = await this.miUid(); await supabase.storage.from("cartas").remove([`${uid}/mesa/mapa-${mesaId}.webp`]); },
  // Canal: un aviso vacío por cambio y quién está conectado
  suscribir(mesaId, { onCambio, onPresencia, yo }) {
    const canal = supabase.channel(`mesa-${mesaId}`, { config: { presence: { key: yo?.uid || "anon" } } });
    canal.on("broadcast", { event: "cambio" }, ({ payload }) => onCambio(payload || {}))
      .on("presence", { event: "sync" }, () => onPresencia?.(Object.values(canal.presenceState()).map((l) => l[0])))
      .subscribe((estado) => { if (estado === "SUBSCRIBED") canal.track({ uid: yo?.uid, nombre: yo?.nombre || "" }); });
    return {
      avisar: (aviso = {}) => canal.send({ type: "broadcast", event: "cambio", payload: aviso }),
      salir: () => supabase.removeChannel(canal),
    };
  },
};

// ---------------------------------------------------------------- Local (pruebas en este navegador)
const CLAVE = "zazu_mesa_local_db";
const leerDb = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || { mesas: [], part: [], sec: {}, ev: [] }; } catch { return { mesas: [], part: [], sec: {}, ev: [] }; } };
const guardarDb = (db) => localStorage.setItem(CLAVE, JSON.stringify(db));
const uidLocal = () => {
  let u = sessionStorage.getItem("zazu_mesa_uid");
  if (!u) { u = "u-" + Math.random().toString(36).slice(2, 10); sessionStorage.setItem("zazu_mesa_uid", u); }
  return u;
};
const id = () => (crypto.randomUUID ? crypto.randomUUID() : "x" + Date.now() + Math.random().toString(36).slice(2));
const espera = () => new Promise((r) => setTimeout(r, 20));
// El DM de la mesa: el dueño, o el relevo vigente (modo narrativo sin el dueño), como es_dm_mesa en la base
const esDmLocal = (db, m, yo) => !!m && (m.dm_id === yo || (db.relevo?.[m.id]?.user_id === yo && db.relevo[m.id].hasta > Date.now()));
const local = {
  async miUid() { return uidLocal(); },
  async crearMesa(nombre, { tope = 6, dmIa = null, creativo = false } = {}) {
    await espera(); const db = leerDb();
    const m = { id: id(), codigo: nuevoCodigo(), nombre: nombre || "Mesa sin nombre", dm_id: uidLocal(), estado: { ...estadoNuevo(), tope: creativo ? 1 : topeValido(tope), ...(dmIa ? { dmIa } : {}), ...(creativo ? { creativo: true } : {}) }, activa: true };
    db.mesas.push(m); guardarDb(db); return m;
  },
  async unirse(codigo, datos) {
    await espera(); const db = leerDb(); const yo = uidLocal();
    const m = db.mesas.find((x) => x.codigo === String(codigo).trim().toUpperCase() && x.activa);
    if (!m) throw new Error("No hay una mesa abierta con ese código");
    if (m.dm_id === yo && !m.estado?.dmIa?.activo) return m.id; // con DM IA el dueño también juega
    if ((db.exp || []).some((x) => x.mesa_id === m.id && x.user_id === yo)) throw new Error("El DM o un administrador te retiró de esta mesa");
    const p = db.part.find((x) => x.mesa_id === m.id && x.user_id === yo);
    const dentro = db.part.filter((x) => x.mesa_id === m.id && x.tipo === "pj" && x.user_id).length;
    if (!p && m.estado?.tope && dentro >= m.estado.tope) throw new Error(`La mesa está llena: el DM la dejó para ${m.estado.tope} jugadores`);
    if (p) p.datos = datos; else db.part.push({ id: id(), mesa_id: m.id, user_id: yo, tipo: "pj", lado: "grupo", grupo: null, datos, pos: {}, iniciativa: null, oculto: false, orden: 0 });
    guardarDb(db); return m.id;
  },
  async cargar(mesaId) { // en local se lee todo: es instantáneo
    await espera(); const db = leerDb(); const yo = uidLocal();
    const mesa = db.mesas.find((x) => x.id === mesaId) || null;
    const dm = esDmLocal(db, mesa, yo);
    const miembro = dm || db.part.some((x) => x.mesa_id === mesaId && x.user_id === yo);
    if (!miembro) return { mesa: null, participantes: [], eventos: [], secretos: {} };
    const participantes = db.part.filter((x) => x.mesa_id === mesaId && (!x.oculto || dm));
    const eventos = db.ev.filter((x) => x.mesa_id === mesaId && (x.visibilidad === "todos" || dm || x.autor === yo)).slice(-80);
    const secretos = dm ? Object.fromEntries(participantes.filter((p) => db.sec[p.id]).map((p) => [p.id, db.sec[p.id]])) : {};
    return { mesa, participantes, eventos, secretos };
  },
  async cambiarMesa(mesaId, estado) { const db = leerDb(); const m = db.mesas.find((x) => x.id === mesaId); if (esDmLocal(db, m, uidLocal())) { m.estado = estado; guardarDb(db); } },
  async probarConGrupo(mesaId) {
    const db = leerDb(); const m = db.mesas.find((x) => x.id === mesaId);
    if (!m || !esDmLocal(db, m, uidLocal())) throw new Error("Solo el DM del taller puede abrir la prueba.");
    if (m.estado?.prueba) throw new Error("Este taller ya usó su prueba con el grupo. Para jugar la campaña, cárgala en una mesa.");
    const hasta = new Date(Date.now() + 2 * 3600e3).toISOString();
    m.estado = { ...m.estado, prueba: { hasta, antes: [] }, tope: 3 }; guardarDb(db);
    return { hasta, tope: 3 };
  },
  async relevoDm(mesaId, tomar = true) {
    const db = leerDb(); const yo = uidLocal(); const m = db.mesas.find((x) => x.id === mesaId);
    if (!m) return null;
    db.relevo = db.relevo || {};
    const r = db.relevo[mesaId];
    if (!tomar || m.dm_id === yo) { if (r && (r.user_id === yo || m.dm_id === yo)) { delete db.relevo[mesaId]; guardarDb(db); } return null; }
    if (!m.activa || !m.estado?.dmIa?.activo || !db.part.some((p) => p.mesa_id === mesaId && p.user_id === yo && p.tipo === "pj")) return null;
    if (r && r.user_id !== yo && r.hasta > Date.now()) return null;
    db.relevo[mesaId] = { user_id: yo, hasta: Date.now() + 3 * 60000 }; guardarDb(db);
    return new Date(db.relevo[mesaId].hasta).toISOString();
  },
  async borrarMesa(mesaId) { const db = leerDb(); db.mesas = db.mesas.filter((x) => x.id !== mesaId); db.part = db.part.filter((x) => x.mesa_id !== mesaId); guardarDb(db); },
  async cerrarMesa(mesaId) { const db = leerDb(); const m = db.mesas.find((x) => x.id === mesaId); if (m) { m.activa = false; guardarDb(db); } },
  async misMesasIa() { const yo = uidLocal(); return leerDb().mesas.filter((m) => m.dm_id === yo && m.estado?.dmIa?.activo).map((m) => ({ id: m.id, codigo: m.codigo, nombre: m.nombre, activa: m.activa, updated_at: m.updated_at || null, dmIa: m.estado.dmIa })).reverse(); },
  async reabrirMesa(mesaId) { const db = leerDb(); const m = db.mesas.find((x) => x.id === mesaId && x.dm_id === uidLocal()); if (m) { m.activa = true; guardarDb(db); } },
  async cambiarParticipante(pid, patch) {
    const db = leerDb(); const p = db.part.find((x) => x.id === pid); if (!p) return;
    const m = db.mesas.find((x) => x.id === p.mesa_id);
    if (!esDmLocal(db, m, uidLocal()) && p.user_id !== uidLocal()) throw new Error("Sin permiso");
    Object.assign(p, patch); guardarDb(db);
  },
  async agregarNpd(mesaId, filas) {
    const db = leerDb();
    const nuevas = filas.map((f) => ({ id: id(), mesa_id: mesaId, user_id: null, tipo: "npd", lado: f.lado || "enemigo", grupo: f.grupo || null, datos: f.datos, pos: f.pos || {}, iniciativa: null, oculto: !!f.oculto, orden: f.orden || 0 }));
    nuevas.forEach((p, i) => { db.sec[p.id] = filas[i].secreto || {}; });
    db.part.push(...nuevas); guardarDb(db); return nuevas;
  },
  async guardarSecreto(pid, _m, datos) { const db = leerDb(); db.sec[pid] = datos; guardarDb(db); },
  async borrarParticipante(pid) { const db = leerDb(); db.part = db.part.filter((x) => x.id !== pid); delete db.sec[pid]; guardarDb(db); },
  async cronicaDesde(mesaId, desde = 0) { return leerDb().ev.filter((e) => e.mesa_id === mesaId && e.id > (desde || 0)).map(({ id, tipo, texto, visibilidad }) => ({ id, tipo, texto, visibilidad })); },
  async sesiones(mesaId) { return leerDb().ev.filter((e) => e.mesa_id === mesaId && e.tipo === "sesion").reverse().map((e) => ({ id: e.id, created_at: e.created_at, n: e.datos?.n, texto: e.datos?.texto })); },
  async sesion(mesaId, id) { const e = leerDb().ev.find((x) => x.mesa_id === mesaId && x.id === id); return e ? { id: e.id, created_at: e.created_at, ...e.datos } : null; },
  async eventoConId(mesaId, ev) { await this.evento(mesaId, ev); return leerDb().ev.at(-1).id; },
  async evento(mesaId, ev) { const db = leerDb(); db.ev.push({ id: (db.ev.at(-1)?.id || 0) + 1, mesa_id: mesaId, autor: uidLocal(), tipo: ev.tipo || "nota", texto: ev.texto || "", visibilidad: ev.visibilidad || "todos", datos: ev.datos || {}, created_at: new Date().toISOString() }); guardarDb(db); },
  async pasarTurno(mesaId) {
    const db = leerDb(); const m = db.mesas.find((x) => x.id === mesaId);
    const vistos = new Set();
    const orden = db.part.filter((p) => p.mesa_id === mesaId && p.iniciativa != null)
      .sort((a, b) => b.iniciativa - a.iniciativa || a.orden - b.orden)
      .filter((p) => { const k = p.grupo || p.id; if (vistos.has(k)) return false; vistos.add(k); return true; });
    if (!orden.length) return;
    const i = orden.findIndex((p) => p.id === m.estado.turno);
    const sig = i < 0 || i >= orden.length - 1 ? orden[0] : orden[i + 1];
    const ronda = (m.estado.ronda || 1) + (i >= orden.length - 1 ? 1 : 0);
    db.part.filter((p) => p.id === sig.id || (sig.grupo && p.grupo === sig.grupo)).forEach((p) => { p.datos = { ...p.datos, reaccion: false }; });
    m.estado = { ...m.estado, turno: sig.id, ronda };
    guardarDb(db);
  },
  async expulsar(pid) {
    const db = leerDb(); const p = db.part.find((x) => x.id === pid); if (!p) return;
    if (p.user_id) db.exp = [...(db.exp || []), { mesa_id: p.mesa_id, user_id: p.user_id }];
    db.part = db.part.filter((x) => x.id !== pid);
    db.ev.push({ id: (db.ev.at(-1)?.id || 0) + 1, mesa_id: p.mesa_id, autor: uidLocal(), tipo: "nota", texto: `${p.datos?.nombre || "Un jugador"} fue retirado de la mesa.`, visibilidad: "todos", datos: {}, created_at: new Date().toISOString() });
    guardarDb(db);
  },
  async plantillas() { try { return JSON.parse(localStorage.getItem("zazu_mesa_plantillas")) || []; } catch { return []; } },
  async guardarPlantilla(tipo, nombre, datos, extra = {}) { const l = await this.plantillas(); const nuevo = id(); localStorage.setItem("zazu_mesa_plantillas", JSON.stringify([...l, { id: nuevo, tipo, nombre, datos, ...extra }])); return nuevo; },
  async actualizarPlantilla(pid, patch) { const l = await this.plantillas(); localStorage.setItem("zazu_mesa_plantillas", JSON.stringify(l.map((x) => (x.id === pid ? { ...x, ...patch } : x)))); },
  async campanasPublicas() { return []; },
  async borrarPlantilla(pid) { const l = await this.plantillas(); localStorage.setItem("zazu_mesa_plantillas", JSON.stringify(l.filter((x) => x.id !== pid))); },
  async adminMesas() {
    const db = leerDb();
    return db.mesas.map((m) => ({ ...m, dm_email: m.dm_id, jugadores: db.part.filter((p) => p.mesa_id === m.id && p.tipo === "pj").length, npd: db.part.filter((p) => p.mesa_id === m.id && p.tipo === "npd").length, modo: m.estado?.modo, updated_at: new Date().toISOString() }));
  },
  async adminJugadores(mesaId) { return leerDb().part.filter((p) => p.mesa_id === mesaId && p.tipo === "pj").map((p) => ({ participante_id: p.id, user_id: p.user_id, personaje: p.datos?.nombre, email: p.user_id })); },
  async subirArte(dataUrl) { return reducirImagen(dataUrl, 320, 0.75); },
  async subirMapa(archivo) { return reducirImagen(archivo, 1000, 0.7); },
  async subirNota(archivo) { return reducirImagen(archivo, 700, 0.7); },
  async quitarMapa() {},
  async cartaX(mesaId) { const db = leerDb(); db.ev.push({ id: (db.ev.at(-1)?.id || 0) + 1, mesa_id: mesaId, autor: null, tipo: "cartax", texto: "Alguien tocó la Carta X: cambia o corta la escena, sin pedir explicaciones.", visibilidad: "dm", datos: {}, created_at: new Date().toISOString() }); guardarDb(db); },
  suscribir(mesaId, { onCambio, onPresencia, yo }) {
    const bc = new BroadcastChannel(`zazu-mesa-${mesaId}`);
    const vivos = new Map([[yo?.uid, { uid: yo?.uid, nombre: yo?.nombre, t: Date.now() }]]);
    const latido = () => bc.postMessage({ t: "hola", uid: yo?.uid, nombre: yo?.nombre });
    bc.onmessage = (e) => {
      if (e.data?.t === "cambio") onCambio(e.data.aviso || {});
      if (e.data?.t === "hola") { const nuevo = !vivos.has(e.data.uid); vivos.set(e.data.uid, { ...e.data, t: Date.now() }); if (nuevo) latido(); onPresencia?.([...vivos.values()]); }
    };
    latido(); const intervalo = setInterval(() => { latido(); [...vivos].forEach(([k, v]) => { if (k !== yo?.uid && Date.now() - v.t > 9000) vivos.delete(k); }); onPresencia?.([...vivos.values()]); }, 4000);
    onPresencia?.([...vivos.values()]);
    return { avisar: (aviso = {}) => bc.postMessage({ t: "cambio", aviso }), salir: () => { clearInterval(intervalo); bc.close(); } };
  },
};

export const mesaLocal = () => { try { return localStorage.getItem("zazu_mesa_local") === "1"; } catch { return false; } };
export const mesaApi = () => (mesaLocal() || !supabase ? local : remoto);
export const mesaDisponible = () => mesaLocal() || !!supabase;

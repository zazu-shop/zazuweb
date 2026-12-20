// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\mazo\estadoPartida.js
// Estado de partida (PG, CA, espacios, usos): se guarda en este navegador, aparte del personaje,
// para que marcar un espacio no cuente como "cambio sin guardar".
export const ESTADO_KEY = 'zazu_cartas_estado_v1';
// Conjuros que, lanzados sobre ti, cambian tu CA o tus PG temporales. «aliado»: también pueden ir sobre otra
// criatura; al lanzarlos se pregunta a quién, y solo si es sobre ti se suman a tu CA.
export const PROPIOS = {
  escudo: { ca: 5, dur: 'hasta el inicio de tu próximo turno' },
  'escudo-fe': { ca: 2, dur: 'concentración · 10 min', conc: true, aliado: true },
  acelerar: { ca: 2, dur: 'concentración · 1 min', conc: true, aliado: true },
  'armadura-mago': { ca: 'mago', dur: '8 horas · sin armadura', aliado: true },
  'piel-corteza': { ca: 'corteza', dur: '1 hora · tu CA no baja de 17', aliado: true },
  'armadura-agathys': { temp: (nivel) => 5 * nivel, dur: '1 hora' },
};
export const estadoVacio = () => ({ hp: null, temp: 0, tempDe: '', acMod: 0, buffs: [], activos: [], used: {}, pactUsed: 0, uses: {} });
export function leerEstado(charId) {
  try { return { ...estadoVacio(), ...(JSON.parse(localStorage.getItem(ESTADO_KEY)) || {})[charId] }; } catch { return estadoVacio(); }
}
// Guardar con una breve espera: varios toques seguidos (PG, espacios, usos) se escriben una sola vez,
// y lo pendiente se escribe al salir de la página o al ocultarla.
const pendientes = new Map();
let espera = 0;
function escribir() {
  espera = 0;
  if (!pendientes.size) return;
  try {
    const todo = JSON.parse(localStorage.getItem(ESTADO_KEY)) || {};
    pendientes.forEach((v, k) => { todo[k] = v; });
    localStorage.setItem(ESTADO_KEY, JSON.stringify(todo));
  } catch { /* sin almacenamiento: dura mientras la página esté abierta */ }
  pendientes.clear();
}
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', escribir);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') escribir(); });
}
export function guardarEstado(charId, estado) {
  pendientes.set(charId, estado);
  if (!espera) espera = setTimeout(escribir, 250);
}
/** Escribe ya lo pendiente (al cerrar el modo mazo). */
export const guardarEstadoYa = escribir;

// ---------- Copia en la cuenta (si el personaje está guardado): se sube unos segundos después del último
// cambio, no con cada toque, y también al ocultar la página. «subir» lo da la página (usa Supabase).
const enNube = new Map(); // id → { estado, subir }
let esperaNube = 0;
function subirNube() {
  esperaNube = 0;
  enNube.forEach(({ estado, subir }) => { subir(estado).catch(() => { /* sin conexión: queda la copia local */ }); });
  enNube.clear();
}
if (typeof window !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && enNube.size) subirNube(); });
}
export function guardarEnNube(id, estado, subir) {
  enNube.set(id, { estado, subir });
  clearTimeout(esperaNube);
  esperaNube = setTimeout(subirNube, 4000);
}
export const subirNubeYa = () => { clearTimeout(esperaNube); if (enNube.size) subirNube(); };
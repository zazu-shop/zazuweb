// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\visionMesa.js
// Visión del mapa táctico con memoria: cada cálculo se identifica por una «firma» (el dibujo del piso, dónde está
// quien mira, su radio y las luces). Si nada de eso cambió (por ejemplo, solo cambió el turno o la vida de alguien),
// se reutiliza el resultado en vez de recalcular. Sin React ni navegador: lo usan el worker, la mesa y las pruebas.
import { casillasVisiblesT, tienePosT, tamanoCasillas } from './reglasTablero';

const hash = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
};

// Firma del piso: solo lo que tapa o deja ver (casillas, imagen de fondo, puertas secretas cerradas)
const firmasNv = new WeakMap();
export function firmaNivel(nv) {
  let f = firmasNv.get(nv);
  if (f) return f;
  const secretas = (nv.obj || []).filter((o) => o?.k === 'puertasecreta' && !o.abierta).map((o) => `${o.x},${o.y}`).join(';');
  f = `${nv.id}|${nv.w}x${nv.h}|${nv.fondo?.url ? 1 : 0}|${hash((nv.filas || []).join('\n'))}|${secretas}`;
  firmasNv.set(nv, f);
  return f;
}

// Lo mínimo que necesita el cálculo (así viaja poco al worker)
export function pedidoVision(nv, obs, { radio = Infinity, diagonales = 'normal', luces = [] } = {}) {
  const s = tamanoCasillas(obs);
  const firma = [firmaNivel(nv), `${obs.pos.tx},${obs.pos.ty},${s}`, radio, diagonales, luces.map((l) => `${l.x},${l.y},${l.r}`).join(';')].join('|');
  const secretas = (nv.obj || []).filter((o) => o?.k === 'puertasecreta' && !o.abierta);
  return {
    firma,
    sujeto: `${nv.id}|${obs.id}`,
    nv: { id: nv.id, w: nv.w, h: nv.h, filas: nv.filas, fondo: nv.fondo?.url ? { url: 1 } : undefined, obj: secretas },
    obs: { id: obs.id, pos: { tx: obs.pos.tx, ty: obs.pos.ty, tn: obs.pos.tn }, datos: { sub: obs.datos?.sub || '' } },
    opts: { radio, diagonales, luces: luces.map((l) => ({ x: l.x, y: l.y, r: l.r })) },
  };
}

// Últimos resultados (los más usados quedan al final)
const MAX = 40;
const cache = new Map();
export function leerVision(firma) {
  const v = cache.get(firma);
  if (v) { cache.delete(firma); cache.set(firma, v); }
  return v || null;
}
export function guardarVision(firma, vis) {
  cache.set(firma, vis);
  while (cache.size > MAX) cache.delete(cache.keys().next().value);
  return vis;
}
export const olvidarVision = () => cache.clear();
export const calcularPedido = (p) => casillasVisiblesT(p.nv, p.obs, p.opts);
export const calcularVision = (p) => leerVision(p.firma) || guardarVision(p.firma, calcularPedido(p));

// Vacío fijo para quien mira desde otro piso (no ve nada de este)
export const SIN_VISTA = Object.freeze(new Set());
export const puedeMirar = (nv, obs) => !!nv && tienePosT(obs) && obs.pos.tn === nv.id;
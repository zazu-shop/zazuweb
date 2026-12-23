// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\reparto.js
// Experiencia al terminar un combate (sin React): los PX de los enemigos vencidos (por su VD, con la tabla del
// armador de encuentros) se dividen en partes iguales entre los personajes presentes.
import { PX_VD } from './encuentros';

// VD de un NPC: el de su ficha, el del SRD o el que dice su subtítulo («… · VD 1/8»)
export function vdDe(p, secreto = {}, ficha = null) {
  const v = secreto?.cr ?? secreto?.bloque?.cr ?? ficha?.cr ?? (/\bVD\s*([\d/]+)/i.exec(p?.datos?.sub || '') || [])[1];
  return v == null ? null : String(v).trim();
}
export const pxDeVd = (vd) => (vd == null ? 0 : PX_VD[vd] ?? 0);

// Los vencidos: enemigos del DM que cayeron (o quedaron en 0 PG). Los jugadores que reciben: los de verdad, no los de prueba.
export function armarReparto(participantes = [], secretos = {}, fichaDe = () => null) {
  const enemigos = participantes
    .filter((p) => p.tipo !== 'pj' && p.lado === 'enemigo' && !p.datos?.guarida && (p.datos?.caido || Number(secretos[p.id]?.pg) <= 0))
    .map((p) => { const vd = vdDe(p, secretos[p.id], fichaDe(p)); return { id: p.id, nombre: p.datos?.nombre || '?', vd, px: pxDeVd(vd) }; });
  const pjs = participantes.filter((p) => p.tipo === 'pj' && !p.datos?.prueba).map((p) => ({ id: p.id, nombre: p.datos?.nombre || '?' }));
  return { enemigos, pjs, total: enemigos.reduce((s, e) => s + e.px, 0) };
}
export const porCabeza = (total, n) => (n > 0 ? Math.floor((Number(total) || 0) / n) : 0);
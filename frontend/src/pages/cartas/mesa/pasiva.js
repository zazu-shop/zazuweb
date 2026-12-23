// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\pasiva.js
// Percepción pasiva (sin React): cuando un personaje pasa cerca de una trampa, una puerta secreta u otro secreto
// del mapa y su Percepción pasiva iguala o supera la CD para encontrarlo, lo nota solo. El DM lo marca descubierto.
import { OBJETOS, objetoOculto, ocupa, tieneLineaVision, tienePosT } from './reglasTablero';

export const RADIO_PASIVA = 2; // casillas (10 pies)
// CD para encontrarlo: la propia si la tiene; si no, la de la trampa (su salvación) o 15
export const cdBuscar = (o) => Number(o?.cdBuscar) || Number(o?.cd) || (OBJETOS[o?.k]?.pre?.cd) || 15;

// Lo que cada personaje nota ahora: [{ pj, obj, pasiva, cd }]
export function descubrimientos(nv, pjs = [], { radio = RADIO_PASIVA } = {}) {
  if (!nv) return [];
  const ocultos = (nv.obj || []).filter(objetoOculto);
  if (!ocultos.length) return [];
  const res = [];
  for (const p of pjs) {
    const pasiva = Number(p.datos?.pasiva);
    if (!pasiva || !tienePosT(p) || p.pos.tn !== nv.id || p.datos?.caido) continue;
    const celdas = ocupa(p);
    for (const o of ocultos) {
      const w = o.w || OBJETOS[o.k]?.w || 1; const h = o.h || OBJETOS[o.k]?.h || 1;
      let cerca = false;
      for (const [cx, cy] of celdas) {
        for (let y = o.y; y < o.y + h && !cerca; y++) for (let x = o.x; x < o.x + w && !cerca; x++) {
          if (Math.max(Math.abs(cx - x), Math.abs(cy - y)) <= radio && tieneLineaVision(nv, cx + 0.5, cy + 0.5, x + 0.5, y + 0.5)) cerca = true;
        }
        if (cerca) break;
      }
      const cd = cdBuscar(o);
      if (cerca && pasiva >= cd) res.push({ pj: p, obj: o, pasiva, cd });
    }
  }
  return res;
}
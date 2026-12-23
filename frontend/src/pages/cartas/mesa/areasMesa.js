// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\areasMesa.js
// Áreas de conjuros y rasgos sobre la cuadrícula (1 casilla = 5 pies), con las formas del reverso de la carta:
//   cono (sale de ti; al final es tan ancho como largo), línea (sale de ti, 5 pies de ancho),
//   esfera / cilindro (radio alrededor del punto que eliges), cubo / cuadrado (lado completo), aura (radio alrededor de ti).
// Se calculan igual en todos los navegadores: así todos ven la misma área antes de que caiga el conjuro.
import { alcanceDe } from '../dnd/datos/dndAlcance';
import { celdaT, tamanoCasillas, ocupa, tienePosT } from './reglasTablero';

export function areaDeCarta(c) {
  const i = alcanceDe(c || {});
  if (!i?.area || !i.area.casillas) return null;
  return { forma: i.area.forma, casillas: i.area.casillas, pies: i.area.pies, alcance: i.alcance || null };
}

const MEDIO_CONO = Math.atan(0.5) + 0.02; // el cono de 5e: ancho al final = largo

// Casillas que cubre el área. origen: { x, y, s } (casilla y tamaño de quien la lanza); punto: { x, y } elegido.
export function celdasArea(nv, area, origen, punto) {
  if (!nv || !area || !origen) return [];
  const n = area.casillas;
  const ox = origen.x + (origen.s || 1) / 2; const oy = origen.y + (origen.s || 1) / 2;
  const px = (punto?.x ?? origen.x) + 0.5; const py = (punto?.y ?? origen.y) + 0.5;
  const propias = new Set(Array.from({ length: (origen.s || 1) ** 2 }, (_, i) => `${origen.x + (i % (origen.s || 1))},${origen.y + Math.floor(i / (origen.s || 1))}`));
  const res = [];
  const mirar = (x0, y0, x1, y1, f) => {
    for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(nv.h - 1, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(nv.w - 1, Math.ceil(x1)); x++) {
        const c = celdaT(nv, x, y);
        if (c === ' ' || c === '#') continue;
        if (f(x + 0.5, y + 0.5, x, y)) res.push(`${x},${y}`);
      }
    }
  };
  const dx = px - ox; const dy = py - oy; const L = Math.hypot(dx, dy) || 1; const ux = dx / L; const uy = dy / L;
  switch (area.forma) {
    case 'cono':
      mirar(ox - n - 1, oy - n - 1, ox + n + 1, oy + n + 1, (cx, cy, x, y) => {
        if (propias.has(`${x},${y}`)) return false;
        const vx = cx - ox; const vy = cy - oy; const d = Math.hypot(vx, vy);
        if (d < 0.3 || d > n + 0.25) return false;
        return Math.acos(Math.max(-1, Math.min(1, (vx * ux + vy * uy) / d))) <= MEDIO_CONO;
      });
      break;
    case 'linea':
      mirar(ox - n - 1, oy - n - 1, ox + n + 1, oy + n + 1, (cx, cy, x, y) => {
        if (propias.has(`${x},${y}`)) return false;
        const vx = cx - ox; const vy = cy - oy; const t = vx * ux + vy * uy;
        return t > 0 && t <= n + 0.25 && Math.abs(vx * uy - vy * ux) <= 0.55;
      });
      break;
    case 'cubo': case 'cuadrado': {
      const x0 = Math.round(px - 0.5 - (n - 1) / 2); const y0 = Math.round(py - 0.5 - (n - 1) / 2);
      mirar(x0, y0, x0 + n - 1, y0 + n - 1, () => true);
      break;
    }
    case 'aura':
      mirar(ox - n - 1, oy - n - 1, ox + n + 1, oy + n + 1, (cx, cy, x, y) => !propias.has(`${x},${y}`) && Math.hypot(cx - ox, cy - oy) <= n + 0.5);
      break;
    default: // esfera, cilindro, radio
      mirar(px - n - 1, py - n - 1, px + n + 1, py + n + 1, (cx, cy) => Math.hypot(cx - px, cy - py) <= n + 0.01);
  }
  return res;
}

// ¿Llega al punto elegido? (las áreas que salen de ti siempre llegan; las demás, según el alcance de la carta)
export function areaEnAlcance(area, origen, punto) {
  if (!area || ['cono', 'linea', 'aura'].includes(area.forma) || area.alcance?.tipo !== 'distancia') return true;
  const s = origen.s || 1;
  const dx = Math.max(0, Math.abs(punto.x + 0.5 - (origen.x + s / 2)) - s / 2);
  const dy = Math.max(0, Math.abs(punto.y + 0.5 - (origen.y + s / 2)) - s / 2);
  return Math.max(dx, dy) <= (area.alcance.casillas || 0) + 0.01;
}

// Quiénes quedan dentro (una casilla de la criatura dentro del área basta)
export function dentroDelArea(participantes, tn, celdas) {
  const set = new Set(celdas);
  return participantes.filter((p) => tienePosT(p) && p.pos.tn === tn && !p.oculto && ocupa(p).some(([x, y]) => set.has(`${x},${y}`)));
}
export const origenDe = (p) => (p && tienePosT(p) ? { x: p.pos.tx, y: p.pos.ty, s: tamanoCasillas(p) } : null);
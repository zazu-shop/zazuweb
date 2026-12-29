// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\escalaPixel.jsx
// Más píxeles para imprimir en grande: el pixel art de 16×16 se agranda con Scale2x (EPX), que duplica los píxeles
// mirando a sus vecinos: las diagonales y curvas quedan suaves y los bordes siguen nítidos, sin el borroso de un
// agrandado normal. Cada pasada duplica el detalle: 16 → 32 → 64 → 128 píxeles por lado.
// No inventa dibujo nuevo: suaviza la escalera de los píxeles para que un dragón de 7 cm no se vea en bloques.
import { pixelesSprite } from './sprites';

/** Cuadrícula (filas de colores, null = vacío) de un sprite del juego, o null */
export function cuadriculaDeSprite(k) {
  const s = pixelesSprite(k);
  return s ? s.f.map((fila) => [...fila].map((ch) => (ch === '.' ? null : s.p[ch] || null))) : null;
}
/** Cuadrícula de un dibujo propio ({ f, p }) */
export const cuadriculaDeDatos = (d) => (d?.f?.length ? d.f.map((fila) => [...fila].map((ch) => (ch === '.' ? null : d.p[ch] || null))) : null);

/** Una pasada de Scale2x */
export function escala2x(g) {
  const h = g.length; const w = g[0]?.length || 0;
  // Fuera del dibujo se repite el borde: lo que llega al borde del cuadro no se recorta en las esquinas
  const en = (x, y) => g[Math.max(0, Math.min(h - 1, y))][Math.max(0, Math.min(w - 1, x))];
  const out = Array.from({ length: h * 2 }, () => Array(w * 2).fill(null));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const P = g[y][x]; const A = en(x, y - 1); const B = en(x + 1, y); const C = en(x - 1, y); const D = en(x, y + 1);
    out[y * 2][x * 2] = C === A && C !== D && A !== B ? A : P;
    out[y * 2][x * 2 + 1] = A === B && A !== C && B !== D ? B : P;
    out[y * 2 + 1][x * 2] = D === C && D !== B && C !== A ? C : P;
    out[y * 2 + 1][x * 2 + 1] = B === D && B !== A && D !== C ? D : P;
  }
  return out;
}
const cache = new Map();
/** La cuadrícula agrandada n veces (0 = tal cual). Se guarda en memoria: el mismo dibujo no se recalcula. */
export function escalar(g, n, clave = '') {
  if (!g || n <= 0) return g;
  const k = clave ? `${clave}|${n}` : '';
  if (k && cache.has(k)) return cache.get(k);
  let r = g; for (let i = 0; i < n; i++) r = escala2x(r);
  if (k) cache.set(k, r);
  return r;
}
/** Cuántas pasadas según lo que medirá impreso: ~1 píxel por cada 1,2 mm (como mucho 3 pasadas: 128 píxeles) */
export function pasadasPara(mmLado, pixeles = 16) {
  let n = 0; let px = pixeles;
  while (n < 3 && mmLado / px > 1.2) { px *= 2; n++; }
  return n;
}

/** Dibuja una cuadrícula en un cuadro de w × h (une los píxeles seguidos del mismo color) */
export function PixelGrid({ g, x = 0, y = 0, w = 16, h = 16 }) {
  if (!g?.length) return null;
  const kx = w / g[0].length; const ky = h / g.length;
  const rects = [];
  g.forEach((fila, py) => {
    let px = 0;
    while (px < fila.length) {
      const c = fila[px]; if (!c) { px++; continue; }
      let n = 1; while (fila[px + n] === c) n++;
      rects.push(<rect key={`${px},${py}`} x={x + px * kx} y={y + py * ky} width={n * kx + 0.02} height={ky + 0.02} fill={c} />);
      px += n;
    }
  });
  return <g shapeRendering="crispEdges" pointerEvents="none">{rects}</g>;
}

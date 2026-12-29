// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\objetosPropios.js
// Objetos propios del DM, dibujados en pixel art: la biblioteca de este navegador (para reusarlos en otros mapas) y
// las «mejoras del Taller» que se aplican al guardarlos: contorno oscuro, sombra abajo a la derecha y luz arriba a la
// izquierda, como los dibujos del juego. Cada objeto puesto en un mapa lleva su dibujo dentro, así se ve en la mesa
// de todos y al imprimir, aunque la biblioteca esté en otro navegador.
import { pixelesSprite } from './sprites';

export const PX_CASILLA = 16; // píxeles por casilla, como los dibujos del juego
const CLAVE = 'zazu_objetos_propios';
export const CONTORNO_PX = '#140f18';

// Paleta base: tierra, madera, piedra, metal, vegetación, agua, magia, piel y tela
export const PALETA_PX = [
  '#140f18', '#3b2a1c', '#5e3d22', '#8b5a2b', '#c08a4a', '#e7c98a',
  '#2f2c2a', '#57534e', '#8a8580', '#c7c2bb', '#f4efe0', '#ffffff',
  '#1f3a1a', '#3d5a2a', '#6a8f3a', '#a3c47a', '#1d4f7a', '#38bdf8',
  '#7dd3fc', '#4b2170', '#7c4dbe', '#c026d3', '#8a1e1e', '#d0403a',
  '#f59e0b', '#fde68a', '#eab48c', '#a8724a', '#2f5d9b', '#e8c468',
];

export function leerPropios() {
  try { const l = JSON.parse(localStorage.getItem(CLAVE)); return Array.isArray(l) ? l : []; } catch { return []; }
}
export function guardarPropio(item) {
  const l = leerPropios().filter((x) => x.id !== item.id);
  const nuevos = [item, ...l].slice(0, 60);
  try { localStorage.setItem(CLAVE, JSON.stringify(nuevos)); } catch { /* sin espacio: queda solo en el mapa */ }
  return nuevos;
}
export function borrarPropio(id) {
  const l = leerPropios().filter((x) => x.id !== id);
  try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch { /* sin almacenamiento */ }
  return l;
}
/** Los objetos propios que ya están puestos en los niveles de un mapa (para que el DM los tenga aunque cambie de navegador) */
export function propiosDelMapa(niveles = []) {
  const vistos = new Map();
  for (const nv of niveles) for (const o of nv?.obj || []) {
    if (o?.px?.f?.length && o.pid && !vistos.has(o.pid)) vistos.set(o.pid, { id: o.pid, nombre: o.titulo || 'Objeto propio', w: o.bw || o.w, h: o.bh || o.h, paso: o.k === 'propiobloquea' ? 'bloquea' : o.k === 'propiosuelo' ? 'libre' : 'dificil', f: o.px.f, p: o.px.p });
  }
  return [...vistos.values()];
}

// ---------- Cuadrícula de colores (null = vacío) ↔ filas de letras con su paleta
const LETRAS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
export function aFilas(px, cols) {
  const p = {}; const de = {}; let n = 0;
  const filas = [];
  for (let i = 0; i < px.length; i += cols) {
    filas.push(px.slice(i, i + cols).map((c) => {
      if (!c) return '.';
      if (!de[c]) { if (n >= LETRAS.length) return '.'; de[c] = LETRAS[n++]; p[de[c]] = c; }
      return de[c];
    }).join(''));
  }
  return { f: filas, p };
}
export function deFilas(f = [], p = {}) {
  return f.flatMap((fila) => [...fila].map((ch) => (ch === '.' ? null : p[ch] || null)));
}
/** Un dibujo del juego (por ejemplo 'obj-barril') llevado a cols × filas, sin suavizar */
export function desdeSprite(k, cols, rows) {
  const s = pixelesSprite(k);
  if (!s) return Array(cols * rows).fill(null);
  const sh = s.f.length; const sw = s.f[0]?.length || 1;
  const out = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const ch = s.f[Math.min(sh - 1, Math.floor((y * sh) / rows))][Math.min(sw - 1, Math.floor((x * sw) / cols))];
    out.push(ch === '.' ? null : s.p[ch] || null);
  }
  return out;
}
/** Cambiar el tamaño del lienzo conservando el dibujo (se estira o se encoge sin suavizar) */
export function reescalar(px, cols, rows, nc, nr) {
  const out = [];
  for (let y = 0; y < nr; y++) for (let x = 0; x < nc; x++) out.push(px[Math.floor((y * rows) / nr) * cols + Math.floor((x * cols) / nc)] ?? null);
  return out;
}

// ---------- Las mejoras del Taller
const tono = (c, t) => {
  const h = (i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.max(0, Math.min(255, Math.round(t < 0 ? h(i) * (1 + t) : h(i) + (255 - h(i)) * t))).toString(16).padStart(2, '0')).join('')}`;
};
/** Sombra (abajo y a la derecha), luz (arriba y a la izquierda) y contorno oscuro de un píxel alrededor */
export function mejorarPixeles(px, cols, rows, { sombra = true, contorno = true } = {}) {
  const en = (a, x, y) => (x >= 0 && y >= 0 && x < cols && y < rows ? a[y * cols + x] : null);
  let out = [...px];
  if (sombra) {
    out = px.map((c, i) => {
      if (!c || c === CONTORNO_PX) return c;
      const x = i % cols; const y = Math.floor(i / cols);
      const abajo = !en(px, x, y + 1) || !en(px, x + 1, y); const arriba = !en(px, x, y - 1) || !en(px, x - 1, y);
      if (abajo && !arriba) return tono(c, -0.28);
      if (arriba && !abajo) return tono(c, 0.18);
      return c;
    });
  }
  if (contorno) {
    const base = out;
    out = base.map((c, i) => {
      if (c) return c;
      const x = i % cols; const y = Math.floor(i / cols);
      return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const v = en(base, x + dx, y + dy); return v && v !== CONTORNO_PX; }) ? CONTORNO_PX : null;
    });
  }
  return out;
}

// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\retro\retro.js
// Modo retro: una pantalla tipo LCD verde (claro u oscuro), letra pixelada y menús más cortos. Es una preferencia
// de cada persona: se guarda en este navegador y, si inició sesión, en su cuenta (así se ve igual en el celular y
// en la computadora). Se aplica con «data-retro» en la página, para el modo mazo, las cartas y la mesa a la vez.
import { useSyncExternalStore } from 'react';

export const MODOS_RETRO = [
  { k: '', nombre: 'Normal' },
  { k: 'claro', nombre: 'Retro' },
  { k: 'oscuro', nombre: 'Retro oscuro' },
];
const CLAVE = 'zazu_retro';
const valido = (m) => (m === 'claro' || m === 'oscuro' ? m : '');

function leerGuardado() {
  try { const v = JSON.parse(localStorage.getItem(CLAVE) || 'null'); return v && typeof v === 'object' ? { m: valido(v.m), t: Number(v.t) || 0 } : { m: '', t: 0 }; } catch { return { m: '', t: 0 }; }
}

let actual = typeof window === 'undefined' ? { m: '', t: 0 } : leerGuardado();
const oyentes = new Set();
let alCambiar = null; // la cuenta se engancha aquí (retroCuenta.js)

// Letra pixelada y monoespaciada: se descargan una vez, al abrir el modo mazo o la mesa
let fuentes = false;
function cargarFuentes() {
  if (fuentes || typeof document === 'undefined') return;
  fuentes = true;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=VT323&family=IBM+Plex+Mono:wght@400;600&display=swap';
  document.head.appendChild(l);
}

function aplicar() {
  if (typeof document === 'undefined') return;
  const raiz = document.documentElement;
  // La letra pixelada es la del juego en todos los modos (títulos, botones y menús)
  cargarFuentes();
  if (actual.m) raiz.dataset.retro = actual.m; else delete raiz.dataset.retro;
}
aplicar();

export const leerRetro = () => actual.m;
export const marcaRetro = () => actual.t;

// desdeCuenta: el valor vino de la cuenta (no se vuelve a subir)
export function ponerRetro(m, { t = Date.now(), desdeCuenta = false } = {}) {
  const nuevo = { m: valido(m), t };
  if (nuevo.m === actual.m && nuevo.t <= actual.t) return;
  actual = nuevo;
  try { localStorage.setItem(CLAVE, JSON.stringify(actual)); } catch { /* sin almacenamiento: dura la sesión */ }
  aplicar();
  oyentes.forEach((f) => f());
  if (!desdeCuenta) alCambiar?.(actual);
}
export const siguienteRetro = () => { const i = MODOS_RETRO.findIndex((x) => x.k === actual.m); ponerRetro(MODOS_RETRO[(i + 1) % MODOS_RETRO.length].k); };
export const engancharCuenta = (f) => { alCambiar = f; };

// Otra pestaña cambió el modo
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key !== CLAVE) return;
    const v = leerGuardado();
    if (v.m !== actual.m) { actual = v; aplicar(); oyentes.forEach((f) => f()); }
  });
}

const suscribir = (f) => { oyentes.add(f); return () => oyentes.delete(f); };
// '' (normal), 'claro' u 'oscuro'
export const useRetro = () => useSyncExternalStore(suscribir, leerRetro, () => '');
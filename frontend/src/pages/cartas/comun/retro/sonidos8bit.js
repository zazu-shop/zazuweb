// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\retro\sonidos8bit.js
// Sonidos de 8 bits del juego, hechos en el momento con el sintetizador del navegador (Web Audio): onda cuadrada,
// triangular y ruido. No se descarga ningún archivo y casi no gasta. Suenan solo con la mesa abierta (en todos sus
// modos, como su pixel art); el modo mazo de la página queda en silencio. Se pueden silenciar (la preferencia queda
// en este navegador).
import { useSyncExternalStore } from 'react';

const CLAVE = 'zazu_retro_sonido';
const VOLUMEN = 0.07;
let ctx = null;
let ruido = null;
let silencio = (() => { try { return localStorage.getItem(CLAVE) === '0'; } catch { return false; } })();
const oyentes = new Set();

export const sonidoActivo = () => !silencio;
export function ponerSonido(on) {
  silencio = !on;
  try { localStorage.setItem(CLAVE, on ? '1' : '0'); } catch { /* sin almacenamiento */ }
  oyentes.forEach((f) => f());
  if (on) sonar('tecla', { forzar: true });
}
export const useSonido = () => useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, sonidoActivo, () => true);

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

// Una nota: frecuencia (o [desde, hasta] para un barrido), duración y forma de onda
function nota(a, t0, { f, dur = 0.08, tipo = 'square', vol = 1 }) {
  const o = a.createOscillator(); const g = a.createGain();
  o.type = tipo;
  const [f0, f1] = Array.isArray(f) ? f : [f, f];
  o.frequency.setValueAtTime(f0, t0);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
  g.gain.setValueAtTime(VOLUMEN * vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}
function chasquido(a, t0, { dur = 0.05, vol = 1 } = {}) {
  if (!ruido) {
    ruido = a.createBuffer(1, Math.floor(a.sampleRate * 0.3), a.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = a.createBufferSource(); const g = a.createGain();
  s.buffer = ruido;
  g.gain.setValueAtTime(VOLUMEN * 0.9 * vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(g).connect(a.destination);
  s.start(t0); s.stop(t0 + dur + 0.02);
}

// Cada sonido: una lista de notas (t = cuándo empieza, en segundos)
export const SONIDOS = {
  tecla: [{ t: 0, f: 880, dur: 0.03, vol: 0.5 }],
  carta: [{ t: 0, f: 523, dur: 0.05 }, { t: 0.05, f: 784, dur: 0.07 }],
  dado: [{ t: 0, ruido: 0.03 }, { t: 0.05, ruido: 0.03 }, { t: 0.1, ruido: 0.03 }, { t: 0.16, f: 660, dur: 0.06 }, { t: 0.22, f: 990, dur: 0.1 }],
  golpe: [{ t: 0, ruido: 0.09, vol: 1.2 }, { t: 0, f: [220, 70], dur: 0.18 }],
  curar: [{ t: 0, f: 523, dur: 0.07, tipo: 'triangle', vol: 1.6 }, { t: 0.07, f: 659, dur: 0.07, tipo: 'triangle', vol: 1.6 }, { t: 0.14, f: 784, dur: 0.07, tipo: 'triangle', vol: 1.6 }, { t: 0.21, f: 1047, dur: 0.14, tipo: 'triangle', vol: 1.6 }],
  turno: [{ t: 0, f: 784, dur: 0.09 }, { t: 0.11, f: 1175, dur: 0.16 }],
  aviso: [{ t: 0, f: 988, dur: 0.06 }, { t: 0.09, f: 988, dur: 0.06 }],
  nivel: [{ t: 0, f: 523, dur: 0.08 }, { t: 0.09, f: 659, dur: 0.08 }, { t: 0.18, f: 784, dur: 0.08 }, { t: 0.27, f: 1047, dur: 0.1 }, { t: 0.4, f: 784, dur: 0.08 }, { t: 0.49, f: 1047, dur: 0.3 }],
  error: [{ t: 0, f: [180, 120], dur: 0.2, vol: 0.8 }],
  paso: [{ t: 0, f: [300, 200], dur: 0.04, tipo: 'triangle', vol: 1.4 }],
  // Combate: el tajo del ataque, el golpe que entra, el que falla y el crítico
  ataque: [{ t: 0, ruido: 0.07, vol: 0.7 }, { t: 0, f: [900, 300], dur: 0.09, vol: 0.6 }],
  fallo: [{ t: 0, f: [520, 260], dur: 0.12, tipo: 'triangle', vol: 1.2 }, { t: 0.1, ruido: 0.03, vol: 0.4 }],
  critico: [{ t: 0, ruido: 0.12, vol: 1.3 }, { t: 0, f: [330, 60], dur: 0.25 }, { t: 0.12, f: 1319, dur: 0.06 }, { t: 0.19, f: 1760, dur: 0.12 }],
  muerte: [{ t: 0, f: 392, dur: 0.14 }, { t: 0.15, f: 330, dur: 0.14 }, { t: 0.3, f: 262, dur: 0.14 }, { t: 0.45, f: [196, 98], dur: 0.4 }],
  puerta: [{ t: 0, f: [140, 90], dur: 0.12, tipo: 'triangle', vol: 1.6 }, { t: 0.06, ruido: 0.05, vol: 0.5 }],
  ping: [{ t: 0, f: 1319, dur: 0.05 }, { t: 0.07, f: 1760, dur: 0.1 }],
  ilusion: [{ t: 0, f: [660, 1320], dur: 0.16, tipo: 'triangle', vol: 1.2 }, { t: 0.12, f: [990, 1980], dur: 0.2, tipo: 'triangle', vol: 0.9 }],
};

let ultimo = {};
// Fuera de la mesa (el modo mazo de la página) no suena nada
const hayMesa = () => typeof document === 'undefined' || !!document.querySelector('.zmesa');
export function sonar(nombre, { forzar = false } = {}) {
  if (!forzar && (silencio || !hayMesa())) return;
  const pasos = SONIDOS[nombre]; if (!pasos) return;
  // El mismo sonido no se apila si llega muchas veces seguidas (una lluvia de tiradas, por ejemplo)
  const ahora = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (ahora - (ultimo[nombre] || 0) < 70) return;
  ultimo[nombre] = ahora;
  const a = audio(); if (!a) return;
  const t0 = a.currentTime + 0.01;
  for (const p of pasos) {
    if (p.ruido) chasquido(a, t0 + p.t, { dur: p.ruido, vol: p.vol });
    else nota(a, t0 + p.t, p);
  }
}

// Un «clic» suave en cada botón del modo mazo y la mesa
let enganchado = false;
export function engancharTeclas() {
  if (enganchado || typeof document === 'undefined') return;
  enganchado = true;
  document.addEventListener('pointerdown', (e) => {
    const b = e.target?.closest?.('button, [role="button"], summary');
    if (b && !b.disabled && b.closest('.zmesa, .zm-overlay')) sonar('tecla');
  }, { capture: true, passive: true });
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\retro\musica8bit.js
// Música y ambiente de 8 bits de la mesa: un bucle por lugar o momento (pueblo, bosque, cripta, combate, jefe…) y
// golpes cortos (victoria, derrota, guarida, entrada al trono, 20 y 1 naturales). Todo se genera en el navegador con
// Web Audio: no hay archivos de audio ni tráfico. Cada jugador la oye en su equipo; el volumen y el silencio se
// guardan en este navegador. Fuera de la mesa no suena.
// Cuentas gratis: los temas básicos (TEMAS_LIBRES). El resto y las variaciones: con algo pagado del Taller, con la
// prueba de 7 días o dentro de una mesa (ahí suena todo). Las notas de esos temas no vienen en esta página: las
// entrega el servidor (/api/musica) solo con permiso. Mientras no estén, suena el básico más parecido.
import { useSyncExternalStore } from 'react';
import { armarTemas, ritmoDe, TEMAS_LIBRES_EXTRA, CATALOGO_PAGO } from './temasExtra';

const CLAVE = 'zazu_musica';
const leerPref = () => { try { const v = JSON.parse(localStorage.getItem(CLAVE)); return { on: v?.on !== false, vol: Number.isFinite(v?.vol) ? v.vol : 0.4 }; } catch { return { on: true, vol: 0.4 }; } };
let pref = typeof window === 'undefined' ? { on: true, vol: 0.4 } : leerPref();
const oyentes = new Set();
const avisar = () => oyentes.forEach((f) => f());

// ---------- Notas y ondas
const SEMI = {C:0,'C#':1,Db:1,D:2,'D#':3,Eb:3,E:4,F:5,'F#':6,Gb:6,G:7,'G#':8,Ab:8,A:9,'A#':10,Bb:10,B:11};
const hz = (n) => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return m ? 440 * 2 ** ((SEMI[m[1]] + (Number(m[2]) + 1) * 12 - 69) / 12) : 0; };
const pista = (s) => s.replace(/\|/g, ' ').trim().split(/\s+/);

let ctx = null; let master; let eco; let ruido; const ondas = {};
function iniciar() {
  if (ctx) return ctx;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return;
  try { ctx = new AC(); } catch { ctx = null; return; }
  master = ctx.createGain(); master.gain.value = pref.on ? pref.vol * 0.6 : 0;
  master.connect(ctx.destination);
  // Eco para la torre y las gotas
  eco = ctx.createDelay(1); eco.delayTime.value = 0.27;
  const fb = ctx.createGain(); fb.gain.value = 0.35; const ecoVol = ctx.createGain(); ecoVol.gain.value = 0.5;
  eco.connect(fb); fb.connect(eco); eco.connect(ecoVol); ecoVol.connect(master);
  // Ruido blanco de 2 segundos
  ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // Pulsos con distinto ancho (el timbre de las consolas de 8 bits)
  for (const [k, duty] of [['p12', 0.125], ['p25', 0.25], ['p50', 0.5]]) {
    const n = 40, re = new Float32Array(n), im = new Float32Array(n);
    for (let i = 1; i < n; i++) re[i] = (2 * Math.sin(Math.PI * i * duty)) / (Math.PI * i);
    ondas[k] = ctx.createPeriodicWave(re, im);
  }
  return ctx;
}
function tono(bus, t, f, dur, { w = 'p25', v = 0.1, att = 0.004, rel = 0.06, slide = 0, conEco = false, vib = 0 } = {}) {
  if (!f) return;
  const o = ctx.createOscillator(); const g = ctx.createGain();
  if (ondas[w]) o.setPeriodicWave(ondas[w]); else o.type = w;
  o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
  // Vibrato de cantante (las voces de ópera): entra tras un instante y solo en notas largas
  if (vib && dur > 0.3) {
    const l = ctx.createOscillator(); const lg = ctx.createGain(); l.frequency.value = 5.5;
    lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.012 * vib, t + Math.min(0.35, dur * 0.4));
    l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.02);
  }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + att);
  g.gain.setValueAtTime(v, t + Math.max(att, dur - rel)); g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g); g.connect(bus); if (conEco) g.connect(eco);
  o.start(t); o.stop(t + dur + 0.02);
}
function soplo(bus, t, dur, { v = 0.1, tipo = 'highpass', f = 2000, q = 0.7, f2 = 0 } = {}) {
  const s = ctx.createBufferSource(); s.buffer = ruido;
  const fi = ctx.createBiquadFilter(); fi.type = tipo; fi.frequency.setValueAtTime(f, t); fi.Q.value = q;
  if (f2) fi.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(fi); fi.connect(g); g.connect(bus); s.start(t, Math.random()); s.stop(t + dur + 0.02);
}
const PERC = {
  k: (b, t) => tono(b, t, 150, 0.14, { w: 'sine', v: 0.35, rel: 0.1, slide: 40 }),
  s: (b, t) => soplo(b, t, 0.11, { v: 0.12, f: 1500 }),
  h: (b, t) => soplo(b, t, 0.03, { v: 0.035, f: 7000 }),
  t: (b, t) => tono(b, t, 120, 0.16, { w: 'triangle', v: 0.3, rel: 0.12, slide: 70 }), // tambor de piel
  c: (b, t) => tono(b, t, 1100, 0.03, { w: 'p12', v: 0.05, rel: 0.02 }), // bloque de madera
  y: (b, t) => { tono(b, t, 1760, 0.22, { w: 'p12', v: 0.045, rel: 0.18 }); tono(b, t, 2637, 0.16, { w: 'sine', v: 0.03, rel: 0.12 }); soplo(b, t, 0.03, { v: 0.06, f: 4000 }); }, // yunque
};
// Capas continuas (viento, olas, retumbo, zumbido): ruido u ondas con un vaivén lento
function capa(bus, tipo, v) {
  const nodos = []; const g = ctx.createGain(); g.gain.value = v; g.connect(bus);
  const lfo = (vel, prof, destino) => { const o = ctx.createOscillator(); o.frequency.value = vel; const gl = ctx.createGain(); gl.gain.value = prof; o.connect(gl); gl.connect(destino); o.start(); nodos.push(o); };
  if (tipo === 'drone') {
    for (const [f, dv] of [[55, 1], [82.4, 0.7], [110.3, 0.35]]) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f; const go = ctx.createGain(); go.gain.value = dv; o.connect(go); go.connect(g); o.start(); nodos.push(o); }
    lfo(0.09, v * 0.5, g.gain);
  } else {
    const s = ctx.createBufferSource(); s.buffer = ruido; s.loop = true;
    const fi = ctx.createBiquadFilter();
    const cfg = { viento: ['bandpass', 650, 0.9, 0.07], olas: ['lowpass', 480, 0.5, 0.11], retumbo: ['lowpass', 110, 0.8, 0.3], lluvia: ['highpass', 2600, 0.4, 0.04] }[tipo];
    fi.type = cfg[0]; fi.frequency.value = cfg[1]; fi.Q.value = cfg[2];
    s.connect(fi); fi.connect(g); s.start(); nodos.push(s);
    lfo(cfg[3], v * 0.85, g.gain);
    if (tipo === 'viento') lfo(0.05, 250, fi.frequency);
  }
  return () => nodos.forEach((n) => { try { n.stop(); } catch { /* ya parado */ } });
}
// Detalles sueltos que aparecen al azar
const EVENTO = {
  pajaro: (b, t) => { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) tono(b, t + i * 0.09, 2100 + Math.random() * 600, 0.06, { w: 'p25', v: 0.035, slide: 3300 }); },
  gota: (b, t) => tono(b, t, 1500 + Math.random() * 400, 0.09, { w: 'sine', v: 0.07, slide: 800, conEco: true }),
  grillo: (b, t) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) tono(b, t + r * 0.5 + i * 0.045, 4300, 0.022, { w: 'p50', v: 0.018, rel: 0.01 }); },
  gaviota: (b, t) => { tono(b, t, 1250, 0.32, { w: 'triangle', v: 0.05, slide: 700 }); tono(b, t + 0.4, 1150, 0.28, { w: 'triangle', v: 0.04, slide: 680 }); },
  burbuja: (b, t) => { for (let i = 0; i < 3; i++) tono(b, t + i * 0.13, 180 + Math.random() * 80, 0.11, { w: 'sine', v: 0.09, slide: 620 }); },
  chispa: (b, t) => tono(b, t, hz(['C6', 'D6', 'E6', 'F#6', 'G#6', 'A#6'][Math.floor(Math.random() * 6)]), 0.07, { w: 'p12', v: 0.035, conEco: true }),
  crepita: (b, t) => { const n = 3 + Math.floor(Math.random() * 5); for (let i = 0; i < n; i++) soplo(b, t + Math.random() * 0.35, 0.012, { v: 0.08, f: 2500 }); },
  murmullo: (b, t) => { for (let i = 0; i < 5; i++) tono(b, t + i * 0.11, 170 + Math.random() * 90, 0.09, { w: 'p50', v: 0.012 }); },
  trueno: (b, t) => { soplo(b, t, 2.6, { v: 0.28, tipo: 'lowpass', f: 420, f2: 50 }); soplo(b, t + 0.05, 0.25, { v: 0.12, tipo: 'lowpass', f: 1500, f2: 300 }); },
  campana: (b, t) => { const f = [523, 587, 440][Math.floor(Math.random() * 3)]; tono(b, t, f, 2.2, { w: 'sine', v: 0.06, rel: 2, conEco: true }); tono(b, t, f * 2.76, 1.2, { w: 'sine', v: 0.02, rel: 1.1 }); },
  rana: (b, t) => { const n = 2 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) tono(b, t + i * 0.16, 140 + Math.random() * 30, 0.1, { w: 'p50', v: 0.05, slide: 220 }); },
  cuervo: (b, t) => { for (let i = 0; i < 2; i++) { tono(b, t + i * 0.32, 760, 0.18, { w: 'p50', v: 0.03, slide: 520 }); soplo(b, t + i * 0.32, 0.16, { v: 0.03, tipo: 'bandpass', f: 1200, q: 2 }); } },
  cadena: (b, t) => { for (let i = 0; i < 4; i++) tono(b, t + i * 0.07 + Math.random() * 0.03, 2400 + Math.random() * 900, 0.04, { w: 'p12', v: 0.025, rel: 0.03 }); },
};

// ---------- Las situaciones
const TEMAS_ORIG = {
  pueblo: { nombre: 'Pueblo o ciudad', que: 'Melodía alegre con arpegios y murmullo de gente.', grupo: 'escenas', bpm: 112,
    voces: [
      { w: 'p25', v: 0.07, n: 'E5 . G5 . C6 . G5 E5 | F5 . A5 . G5 . E5 . | D5 . F5 . E5 . C5 . | D5 . B4 . C5 - - .' },
      { w: 'triangle', v: 0.16, n: 'C3 . G3 . C3 . G3 . | F2 . C3 . F2 . C3 . | G2 . D3 . C3 . G2 . | G2 . D3 . C3 . . .' },
    ], perc: { h: '..x...x...x...x.' }, eventos: [['murmullo', 5, 10]] },
  bosque: { nombre: 'Bosque', que: 'Arpegios suaves, viento que va y viene y pájaros.', grupo: 'escenas', bpm: 84,
    voces: [
      { w: 'triangle', v: 0.09, n: 'G4 B4 D5 B4 C5 E5 G5 E5 D5 F#5 A5 F#5 G4 B4 D5 G5' },
      { w: 'p12', v: 0.045, n: 'D6 . . . . . B5 . | C6 . . . A5 . . . | . . . . F#5 . A5 . | G5 - - - . . . .' },
      { w: 'triangle', v: 0.13, n: 'G2 . . . . . . . C3 . . . . . . . D3 . . . . . . . G2 . . . . . . .' },
    ], capas: [['viento', 0.05]], eventos: [['pajaro', 2, 6]] },
  cripta: { nombre: 'Cripta o mazmorra', que: 'Zumbido grave, notas lentas en menor y goteos.', grupo: 'escenas', bpm: 60,
    voces: [{ w: 'p50', v: 0.04, rel: 0.5, n: 'A4 . . . C5 . . . B4 . . . G#4 . . . | A4 . . . E4 . . . F4 . . . E4 . . .' }],
    capas: [['drone', 0.07], ['viento', 0.025]], eventos: [['gota', 1.5, 5]] },
  puerto: { nombre: 'Puerto o costa', que: 'Olas, gaviotas y una tonada marinera.', grupo: 'escenas', bpm: 96,
    voces: [
      { w: 'p25', v: 0.06, n: 'D5 . F#5 A5 . F#5 | G5 . E5 C5 . E5 | D5 . F#5 A5 . D6 | C6 . A5 D5 - .' },
      { w: 'triangle', v: 0.14, n: 'D3 . . A2 . . C3 . . G2 . . D3 . . A2 . . C3 . . D3 . .' },
    ], capas: [['olas', 0.09]], eventos: [['gaviota', 4, 9]] },
  noche: { nombre: 'Noche', que: 'Grillos y una melodía lenta y baja.', grupo: 'escenas', bpm: 70,
    voces: [
      { w: 'triangle', v: 0.08, n: 'A4 . C5 . E5 . . . D5 . C5 . A4 . . . | G4 . A4 . C5 . . . A4 - - - . . . .' },
      { w: 'triangle', v: 0.1, n: 'A2 . . . . . . . F2 . . . . . . . C3 . . . . . . . E2 . . . . . . .' },
    ], eventos: [['grillo', 1, 3]] },
  taberna: { nombre: 'Taberna o descanso', que: 'Vals tranquilo y fogata que crepita.', grupo: 'escenas', bpm: 132, div: 1,
    voces: [
      { w: 'p12', v: 0.06, n: 'C5 - A4 | D5 - Bb4 | G4 - E4 | C5 - - | A4 - F4 | Bb4 - D5 | C5 - E4 | F4 - -' },
      { w: 'triangle', v: 0.15, n: 'F2 . . | Bb2 . . | C3 . . | F2 . . | F2 . . | Bb2 . . | C3 . . | F2 . .' },
      { w: 'p25', v: 0.03, n: '. A3 A3 | . D4 D4 | . E4 E4 | . A3 A3 | . C4 C4 | . D4 D4 | . G3 G3 | . A3 A3' },
    ], eventos: [['crepita', 0.5, 1.6]] },
  castillo: { nombre: 'Castillo o sala del trono', que: 'Marcha solemne con órgano, timbal y eco de salón grande.', grupo: 'escenas', bpm: 76, eco: true,
    voces: [
      { w: 'p25', v: 0.06, n: 'D5 - - F5 A5 - G5 F5 | E5 - - G5 F5 - E5 D5 | C#5 - E5 - A5 - G5 F5 | E5 - - - D5 - - -' },
      { w: 'p50', v: 0.025, rel: 0.3, n: 'D4 - - - - - - - Bb3 - - - - - - - A3 - - - - - - - A3 - - - D4 - - -' },
      { w: 'p50', v: 0.022, rel: 0.3, n: 'A4 - - - - - - - F4 - - - - - - - E4 - - - - - - - C#4 - - - F4 - - -' },
      { w: 'triangle', v: 0.16, n: 'D2 . . . D2 . . . Bb1 . . . Bb1 . . . A1 . . . A1 . . . A1 . . . D2 . . .' },
    ], perc: { k: 'x.......x...x...' }, capas: [['viento', 0.015]] },
  combate: { nombre: 'Combate', que: 'Más rápido, con bajo marcado y tambor.', grupo: 'momentos', bpm: 150,
    voces: [
      { w: 'p50', v: 0.06, n: 'A2 A3 A2 A3 A2 A3 A2 A3 F2 F3 F2 F3 G2 G3 G2 G3' },
      { w: 'p25', v: 0.065, n: 'A4 . C5 . E5 . D5 C5 | B4 . G4 . E4 . . . | F4 . A4 . C5 . B4 A4 | G#4 . B4 . E5 - - .' },
    ], perc: { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' } },
  jefe: { nombre: 'Combate contra un jefe', que: 'Aún más rápido, en menor y con melodía urgente.', grupo: 'momentos', bpm: 172,
    voces: [
      { w: 'p50', v: 0.065, n: 'D2 D3 D2 D3 D2 D3 D2 D3 Bb1 Bb2 Bb1 Bb2 C2 C3 A1 A2' },
      { w: 'p25', v: 0.065, n: 'D5 F5 A5 F5 D5 F5 A5 C6 | Bb5 . A5 . G5 . F5 E5 | D5 F5 A5 F5 D5 F5 A5 D6 | C#6 . A5 . E5 . C#5 .' },
      { w: 'p12', v: 0.025, n: 'D4 F4 G#4 B4' },
    ], perc: { k: 'x..x..x.x..x..x.', s: '....x.......x.xx', h: 'xxxxxxxxxxxxxxxx' } },
};
// Los de siempre + los nuevos (temasExtra.js) + sus variaciones (tranquila, oscura, viva, lluvia…)
// Los que se pueden tocar ya (los básicos y sus variaciones; los de pago se suman al descargarlos) y la ficha de todos
const TEMAS = armarTemas({ ...TEMAS_ORIG, ...TEMAS_LIBRES_EXTRA });
const CATALOGO = { ...TEMAS, ...armarTemas(CATALOGO_PAGO, { conNotas: false }) };
// Avances: dos piezas cortas en el estilo de las Leyendas, gratis, para oír en Planes antes de comprar. No son
// ninguna de las de pago (esas siguen en el servidor) y no salen en las listas.
const AVANCES = {
  avance_batalla: { nombre: 'Avance · batalla legendaria', grupo: 'avance', bpm: 140, tonica: 'D', menor: true,
    voces: [
      { w: 'p50', v: 0.06, n: 'D2 D2 D3 D2 D2 D3 D2 D3 | F1 F1 F2 F1 F1 F2 F1 F2 | G1 G1 G2 G1 G1 G2 G1 G2 | A1 A1 A2 A1 A1 A2 A1 A2 | Bb1 Bb1 Bb2 Bb1 Bb1 Bb2 Bb1 Bb2 | G1 G1 G2 G1 G1 G2 G1 G2 | A1 A1 A2 A1 A1 A2 A1 A2 | A1 A1 A2 A1 C#2 C#2 E2 E2' },
      { w: 'p50', v: 0.02, vib: 1, rel: 0.3, n: 'A4 - - - - - - - | C5 - - - - - - - | Bb4 - - - - - - - | A4 - - - - - - - | D5 - - - - - - - | Bb4 - - - - - - - | C#5 - - - - - - - | E5 - - - - - - -' },
      { w: 'p50', v: 0.018, vib: 1, rel: 0.3, n: 'F4 - - - - - - - | A4 - - - - - - - | D4 - - - - - - - | E4 - - - - - - - | F4 - - - - - - - | D4 - - - - - - - | E4 - - - - - - - | A4 - - - - - - -' },
      { w: 'p25', v: 0.06, vib: 1, n: 'D5 - - - F5 - A5 - | C6 - - - A5 - F5 - | G5 - - - Bb5 - D6 - | C#6 - - - - - - - | D6 - - - C6 - Bb5 - | A5 - G5 - F5 - G5 - | A5 - - - E5 - G5 - | A5 - - - - - - -' },
    ], perc: { t: 'x...x.x.', k: 'x.......x.......', s: '....x...' } },
  avance_coro: { nombre: 'Avance · coro y órgano', grupo: 'avance', bpm: 64, eco: true, tonica: 'A', menor: true,
    voces: [
      { w: 'p50', v: 0.03, vib: 1, rel: 0.4, n: 'E5 - - - - - - - | F5 - - - E5 - - - | D5 - - - - - - - | E5 - - - - - - -' },
      { w: 'p50', v: 0.025, vib: 1, rel: 0.4, n: 'C5 - - - - - - - | C5 - - - B4 - - - | A4 - - - - - - - | G#4 - - - - - - -' },
      { w: 'p50', v: 0.025, vib: 1, rel: 0.4, n: 'A4 - - - - - - - | A4 - - - G4 - - - | F4 - - - - - - - | E4 - - - - - - -' },
      { w: 'p25', v: 0.05, vib: 1, n: 'A5 - - - - - - - | C6 - - - B5 - A5 - | F5 - - - - - - - | G#5 - - - - - - -' },
      { w: 'triangle', v: 0.13, n: 'A1 - - - - - - - | F1 - - - C2 - - - | D2 - - - - - - - | E2 - - - - - - -' },
    ], perc: { t: 'x...............' }, eventos: [['campana', 6, 10]] },
};
Object.assign(TEMAS, AVANCES);
let pagoCargado = false;
/** Las partituras que manda el servidor (/api/musica): desde ahora se pueden tocar */
export function agregarTemasPago(defs = {}) {
  Object.assign(TEMAS, armarTemas(defs));
  pagoCargado = true;
  aplicar(); avisar();
}
export const temasPagoCargados = () => pagoCargado;
const GOLPES = {
  guarida: { nombre: 'Turno de la guarida', que: 'Retumbo grave y un golpe seco.', dur: 2.4, tocar: (b, t) => {
    soplo(b, t, 1.8, { v: 0.25, tipo: 'lowpass', f: 300, f2: 60 });
    tono(b, t + 0.9, 90, 0.9, { w: 'p50', v: 0.16, slide: 35, rel: 0.5 });
    PERC.k(b, t + 0.9); soplo(b, t + 0.9, 0.5, { v: 0.2, tipo: 'lowpass', f: 900, f2: 100 });
  } },
  victoria: { nombre: 'Victoria', que: 'Fanfarria corta; luego vuelve el ambiente.', dur: 2.4, tocar: (b, t) => {
    ['C5', 'E5', 'G5', 'C6'].forEach((n, i) => tono(b, t + i * 0.12, hz(n), 0.12, { w: 'p25', v: 0.09 }));
    ['G5', 'A5', 'B5'].forEach((n, i) => tono(b, t + 0.6 + i * 0.1, hz(n), 0.1, { w: 'p25', v: 0.08 }));
    ['C5', 'E5', 'G5', 'C6'].forEach((n) => tono(b, t + 0.95, hz(n), 1.1, { w: 'p25', v: 0.05, rel: 0.6 }));
    ['C3', 'G3', 'C4'].forEach((n, i) => tono(b, t + i * 0.3, hz(n), 0.3, { w: 'triangle', v: 0.16 }));
    tono(b, t + 0.95, hz('C3'), 1.1, { w: 'triangle', v: 0.18, rel: 0.6 });
  } },
  trono: { nombre: 'Entrada al salón del trono', que: 'Trompetas de heraldo al cruzar la puerta; luego entra la marcha del castillo.', dur: 2.6, luego: 'castillo', tocar: (b, t) => {
    [0, 0.13, 0.26].forEach((d) => tono(b, t + d, hz('G4'), 0.11, { w: 'p25', v: 0.09 }));
    tono(b, t + 0.4, hz('C5'), 0.35, { w: 'p25', v: 0.09 });
    tono(b, t + 0.78, hz('E5'), 0.2, { w: 'p25', v: 0.09 }); tono(b, t + 1.0, hz('G5'), 1.2, { w: 'p25', v: 0.09, rel: 0.5, conEco: true });
    tono(b, t + 1.0, hz('C5'), 1.2, { w: 'p25', v: 0.05, rel: 0.5 }); tono(b, t + 1.0, hz('E5'), 1.2, { w: 'p25', v: 0.045, rel: 0.5 });
    [0, 0.4, 1.0].forEach((d) => PERC.k(b, t + d)); tono(b, t + 1.0, hz('C2'), 1.2, { w: 'triangle', v: 0.2, rel: 0.6 });
  } },
  critico: { nombre: '20 natural', que: 'Solo cuando cuenta: un ataque (crítico) o una salvación contra muerte (te levantas).', dur: 1.6, tocar: (b, t) => {
    ['C5', 'G5', 'C6', 'E6', 'G6'].forEach((n, i) => tono(b, t + i * 0.06, hz(n), 0.07, { w: 'p12', v: 0.08, conEco: true }));
    tono(b, t + 0.32, hz('C6'), 0.7, { w: 'p25', v: 0.07, rel: 0.4 }); tono(b, t + 0.32, hz('G6'), 0.7, { w: 'p25', v: 0.05, rel: 0.4 });
    tono(b, t + 0.32, hz('C3'), 0.6, { w: 'triangle', v: 0.2, rel: 0.3 }); soplo(b, t + 0.3, 0.25, { v: 0.12, f: 5000 });
    for (let i = 0; i < 4; i++) EVENTO.chispa(b, t + 0.45 + i * 0.12);
  } },
  pifia: { nombre: '1 natural', que: 'Solo cuando cuenta: un ataque (falla seguro) o una salvación contra muerte (cuenta doble).', dur: 1.4, tocar: (b, t) => {
    tono(b, t, hz('E4'), 0.18, { w: 'p50', v: 0.1, slide: hz('D#4') });
    tono(b, t + 0.2, hz('D#4'), 0.18, { w: 'p50', v: 0.1, slide: hz('D4') });
    tono(b, t + 0.4, hz('D4'), 0.7, { w: 'p50', v: 0.1, slide: hz('A2'), rel: 0.3 });
    soplo(b, t + 0.4, 0.3, { v: 0.1, tipo: 'lowpass', f: 600, f2: 120 });
  } },
  tesoro: { nombre: 'Tesoro', que: 'Un cofre que se abre y monedas que brillan.', dur: 1.6, tocar: (b, t) => {
    ['G5', 'B5', 'D6', 'G6'].forEach((n, i) => tono(b, t + i * 0.08, hz(n), 0.09, { w: 'p25', v: 0.07 }));
    for (let i = 0; i < 5; i++) tono(b, t + 0.4 + i * 0.09, hz(['D6', 'G6', 'B6', 'D7', 'G6'][i]), 0.06, { w: 'p12', v: 0.045, conEco: true });
    tono(b, t + 0.4, hz('G3'), 0.8, { w: 'triangle', v: 0.16, rel: 0.5 });
  } },
  sube_nivel: { nombre: 'Subir de nivel', que: 'Escala que sube y un acorde brillante.', dur: 1.8, tocar: (b, t) => {
    ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5', 'C6'].forEach((n, i) => tono(b, t + i * 0.06, hz(n), 0.07, { w: 'p25', v: 0.07 }));
    ['C5', 'E5', 'G5', 'C6'].forEach((n) => tono(b, t + 0.55, hz(n), 1, { w: 'p25', v: 0.045, rel: 0.6 }));
    tono(b, t + 0.55, hz('C3'), 1, { w: 'triangle', v: 0.18, rel: 0.6 }); soplo(b, t + 0.55, 0.3, { v: 0.08, f: 6000 });
  } },
  misterio: { nombre: 'Misterio', que: 'Algo no encaja: dos notas que suspenden el aire.', dur: 2.2, tocar: (b, t) => {
    tono(b, t, hz('E4'), 0.9, { w: 'p50', v: 0.06, rel: 0.5, conEco: true }); tono(b, t, hz('A#4'), 0.9, { w: 'p50', v: 0.05, rel: 0.5, conEco: true });
    tono(b, t + 0.9, hz('D#4'), 1.2, { w: 'p50', v: 0.06, rel: 0.9, conEco: true }); tono(b, t + 0.9, hz('A4'), 1.2, { w: 'p50', v: 0.05, rel: 0.9, conEco: true });
    tono(b, t, hz('E2'), 2, { w: 'triangle', v: 0.14, rel: 1.2 });
  } },
  derrota: { nombre: 'Derrota', que: 'Notas que bajan despacio, y silencio.', dur: 3.6, tocar: (b, t) => {
    ['A4', 'G#4', 'G4', 'F#4', 'F4', 'E4', 'D#4', 'D4'].forEach((n, i) => tono(b, t + i * 0.36, hz(n), 0.34, { w: 'triangle', v: 0.11 }));
    tono(b, t + 2.9, hz('A2'), 0.7, { w: 'triangle', v: 0.14, rel: 0.6 });
  } },
};


// ---------- Lo que suena gratis y lo que necesita algo pagado
// Los necesarios para jugar cualquier sesión: lugares de siempre, combate y los momentos básicos
export const TEMAS_LIBRES = new Set(['pueblo', 'taberna', 'bosque', 'noche', 'viaje', 'campamento', 'cripta', 'subterraneo', 'castillo',
  'puerto', 'templo', 'combate', 'jefe', 'sigilo', 'heroico', 'lamento', 'nana']);
// El básico más parecido a uno cerrado: por su ambiente o, en los momentos, por su estilo
const SUPLENTE_AMB = [['ciudad', 'pueblo'], ['campo', 'viaje'], ['lago', 'bosque'], ['selva', 'bosque'], ['pantano', 'bosque'], ['bosque', 'bosque'],
  ['cementerio', 'cripta'], ['mazmorra', 'cripta'], ['subterráneo', 'subterraneo'], ['ruinas', 'cripta'], ['mar', 'puerto'], ['nieve', 'noche'],
  ['montaña', 'viaje'], ['desierto', 'viaje'], ['camino', 'viaje'], ['noche', 'noche'], ['templo', 'templo'], ['castillo', 'castillo'],
  ['interior', 'taberna'], ['planos', 'cripta']];
const SUPLENTE_ESTILO = [['triste', 'lamento'], ['oscuro', 'cripta'], ['tenso', 'sigilo'], ['épico', 'heroico'], ['festivo', 'taberna'], ['tranquilo', 'nana'], ['misterioso', 'noche']];
export function suplenteDe(id) {
  const tm = CATALOGO[id];
  if (!tm) return null;
  if (TEMAS_LIBRES.has(id)) return id;
  if (tm.base && TEMAS_LIBRES.has(tm.base)) return tm.base;
  if ((tm.base ? CATALOGO[tm.base] : tm).grupo === 'leyenda') return 'jefe'; // las leyendas, sin pago, suenan como el jefe
  const base = tm.base ? CATALOGO[tm.base] : tm;
  const porAmb = tm.grupo === 'escenas' ? SUPLENTE_AMB.find(([a]) => (base.amb || []).includes(a)) : null;
  const porEstilo = SUPLENTE_ESTILO.find(([e]) => (base.estilo || []).includes(e));
  return (porAmb || porEstilo || [null, 'pueblo'])[1];
}
let completa = false;
/** Con algo pagado del Taller suenan todos los temas; sin pago, los básicos (y los cerrados, como su básico) */
export function musicaCompleta(on) { if (completa === !!on) return; completa = !!on; aplicar(); avisar(); }
export const hayMusicaCompleta = () => completa;
export const temaLibre = (id) => completa || TEMAS_LIBRES.has(id);
// Suena el pedido si está abierto y sus notas ya llegaron; si no, su básico
const resolver = (id) => (!id || !CATALOGO[id] ? null : completa && TEMAS[id] ? id : suplenteDe(id));

// ---------- Reproductor: un bucle a la vez, con fundido; los golpes se montan encima
// Fuera de la mesa suena solo si el jugador la pidió en «Mundo» (modo mazo)
let libre = false;
const hayMesa = () => libre || typeof document === 'undefined' || !!document.querySelector('.zmesa');
let sonando = null; // { id, bus, paso, proximo, parar[], timers[] }
let pedido = null; // el tema que se quiere (aunque el navegador todavía no deje sonar)
const lapso = (tm) => 60 / tm.bpm / (tm.div || 2);
function arrancar(id) {
  const tm = TEMAS[id];
  const bus = ctx.createGain(); bus.gain.setValueAtTime(0, ctx.currentTime); bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5); bus.connect(master);
  const s = { id, tm, bus, paso: 0, proximo: ctx.currentTime + 0.1, parar: [], timers: [], voces: tm.voces.map((v) => ({ ...v, notas: pista(v.n) })) };
  (tm.capas || []).forEach(([tipo, v]) => s.parar.push(capa(bus, tipo, v)));
  (tm.eventos || []).forEach(([tipo, min, max]) => {
    const otro = () => { s.timers.push(setTimeout(() => { if (sonando === s) { EVENTO[tipo](bus, ctx.currentTime + 0.05); otro(); } }, (min + Math.random() * (max - min)) * 1000)); };
    otro();
  });
  return s;
}
function soltar(s) {
  if (!s) return;
  const t = ctx.currentTime; s.bus.gain.cancelScheduledValues(t); s.bus.gain.setValueAtTime(s.bus.gain.value, t); s.bus.gain.linearRampToValueAtTime(0, t + 1.5);
  s.timers.forEach(clearTimeout);
  setTimeout(() => { s.parar.forEach((f) => f()); s.bus.disconnect(); }, 1700);
}
function programar() {
  const s = sonando; if (!s) return;
  const dt = lapso(s.tm);
  if (s.proximo < ctx.currentTime - 1) s.proximo = ctx.currentTime + 0.05; // la pestaña estuvo dormida: no recuperar atrasados
  while (s.proximo < ctx.currentTime + 0.15) {
    const t = s.proximo;
    s.voces.forEach((v) => {
      const n = v.notas[s.paso % v.notas.length];
      if (n === '.' || n === '-') return;
      let largo = 1; while (v.notas[(s.paso + largo) % v.notas.length] === '-' && largo < v.notas.length) largo++;
      tono(s.bus, t, hz(n), dt * largo * 0.95, { w: v.w, v: v.v, rel: v.rel || Math.min(0.08, dt * 0.4), conEco: !!s.tm.eco, vib: v.vib || 0 });
    });
    Object.entries(s.tm.perc || {}).forEach(([k, pat]) => { if (pat[s.paso % pat.length] === 'x') PERC[k](s.bus, t); });
    s.paso++; s.proximo += dt;
  }
}
let reloj = null;
const asegurarReloj = () => { if (!reloj && typeof window !== 'undefined') reloj = setInterval(() => { if (ctx && sonando) programar(); }, 25); };
// El navegador no deja sonar hasta que la persona toca la página: al primer toque arranca lo pedido
let enganchado = false;
function engancharToque() {
  if (enganchado || typeof document === 'undefined') return;
  enganchado = true;
  const toque = () => { if (pedido !== undefined) aplicar(); };
  document.addEventListener('pointerdown', toque, { capture: true, passive: true });
  document.addEventListener('keydown', toque, { capture: true });
}
function aplicar() {
  if (sonando && AVANCES[sonando.id] && !pedido) return; // un avance sonando en Planes: termina solo
  const id = pref.on && hayMesa() ? resolver(pedido) : null;
  if (!id) { if (sonando && ctx) { const v = sonando; sonando = null; soltar(v); } return; }
  if (!iniciar()) return;
  if (ctx.state === 'suspended') { ctx.resume().catch(() => {}); if (ctx.state === 'suspended') return; }
  if (sonando?.id === id) return;
  const viejo = sonando; sonando = arrancar(id); soltar(viejo);
  asegurarReloj();
}

// Lo que pide la mesa: un tema (o null para silencio). Se puede llamar en cada render: solo cambia si es otro.
export function ponerMusica(id) {
  pedido = id && CATALOGO[id] ? id : null;
  engancharToque();
  aplicar();
}
// Un golpe corto encima de lo que suena (baja el bucle mientras dura)
export function golpeMusica(id) {
  const g = GOLPES[id];
  if (!g || !pref.on || !hayMesa() || !iniciar() || ctx.state === 'suspended') return;
  if (sonando) { const t = ctx.currentTime; const gb = sonando.bus.gain; gb.cancelScheduledValues(t); gb.setValueAtTime(gb.value, t); gb.linearRampToValueAtTime(0.15, t + 0.2); gb.setValueAtTime(0.15, t + g.dur); gb.linearRampToValueAtTime(1, t + g.dur + 1); }
  const bus = ctx.createGain(); bus.connect(master); g.tocar(bus, ctx.currentTime + 0.05);
  setTimeout(() => bus.disconnect(), (g.dur + 1) * 1000);
}
export function pararMusica() { pedido = null; aplicar(); }
// Un avance de las Leyendas (Planes): suena unos segundos aunque no haya mesa, y se apaga solo con un fundido
let finAvance = null;
export function avanceMusica(id, segundos = 20) {
  if (!AVANCES[id] || !iniciar()) return false;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  if (!pref.on) { pref = { ...pref, on: true }; master.gain.setTargetAtTime(pref.vol * 0.6, ctx.currentTime, 0.05); }
  clearTimeout(finAvance);
  pedido = null;
  const viejo = sonando; sonando = arrancar(id); soltar(viejo); asegurarReloj();
  finAvance = setTimeout(pararAvance, segundos * 1000);
  avisar();
  return true;
}
export function pararAvance() {
  clearTimeout(finAvance); finAvance = null;
  if (sonando && AVANCES[sonando.id]) { const v = sonando; sonando = null; soltar(v); }
  avisar();
}
const avanceAhora = () => (sonando && AVANCES[sonando.id] ? sonando.id : null);
export const useAvanceMusica = () => useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, avanceAhora, avanceAhora);
export const AVANCES_MUSICA = Object.entries(AVANCES).map(([id, t]) => ({ id, nombre: t.nombre }));
// La sección «Mundo» del modo mazo deja oír la música fuera de la mesa (y la apaga al cerrar el modo mazo)
export function musicaLibre(on) { libre = !!on; if (!on) pedido = null; aplicar(); }
// El tema pedido (aunque, sin pago, suene su básico)
export const temaSonando = () => (sonando ? pedido : null);
export const temaRealSonando = () => (sonando ? sonando.id : null);

// Preferencias de este navegador: música sí o no y volumen (0 a 1)
export const prefMusica = () => pref;
export function ponerPrefMusica(cambio) {
  pref = { ...pref, ...cambio };
  try { localStorage.setItem(CLAVE, JSON.stringify(pref)); } catch { /* sin almacenamiento */ }
  if (ctx && master) master.gain.setTargetAtTime(pref.on ? pref.vol * 0.6 : 0, ctx.currentTime, 0.05);
  aplicar();
  avisar();
}
export const usePrefMusica = () => useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, prefMusica, prefMusica);
export const useMusicaCompleta = () => useSyncExternalStore((f) => { oyentes.add(f); return () => oyentes.delete(f); }, hayMusicaCompleta, hayMusicaCompleta);

// Para elegir en las listas (modo creativo y DM)
// base: el tema del que sale una variación (las listas de la mesa muestran solo los temas, sin variaciones)
export const TEMAS_MUSICA = Object.entries(CATALOGO).filter(([id]) => !AVANCES[id]).map(([id, t]) => ({
  id, nombre: t.nombre, grupo: t.grupo, que: t.que || '', base: t.base || null, variante: t.variante || '',
  amb: t.amb || [], estilo: t.estilo || [], clase: t.clase || [], ritmo: ritmoDe(t.bpm), bpm: t.bpm, temporada: t.temporada || '',
  libre: TEMAS_LIBRES.has(id),
}));
export const GOLPES_MUSICA = Object.keys(GOLPES);
export const GOLPES_INFO = Object.entries(GOLPES).map(([id, g]) => ({ id, nombre: g.nombre || id, que: g.que || '' }));
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\libro\musicaLibro.js
// Música tranquila para leer: un colchón de acordes lentos, notas sueltas como de caja de música y un eco suave,
// generada en el navegador (Web Audio, sin archivos). Cada capítulo tiene su modo y su tónica (datosLibro.js), y una
// semilla propia: la misma melodía cada vez que vuelves a él. Solo suena si el lector la enciende.
//   const m = crearMusica(); m.tocar({ modo, tonica }, 'zelkova'); m.parar(); m.volumen(0.5)

const MODOS = {
  mayor: [0, 2, 4, 5, 7, 9, 11],
  eolio: [0, 2, 3, 5, 7, 8, 10],
  dorico: [0, 2, 3, 5, 7, 9, 10],
  frigio: [0, 1, 3, 5, 7, 8, 10],
  lidio: [0, 2, 4, 6, 7, 9, 11],
  mixolidio: [0, 2, 4, 5, 7, 9, 10],
};
const NOTAS = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const PROGRESIONES = [[0, 5, 3, 4], [0, 3, 5, 4], [0, 4, 5, 3], [0, 5, 2, 3]]; // grados de la escala

const hz = (midi) => 440 * Math.pow(2, (midi - 69) / 12);
function azar(semilla) { // generador con semilla (mulberry32)
  let a = 0;
  for (const ch of String(semilla)) a = (a * 31 + ch.charCodeAt(0)) >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function crearMusica() {
  let ctx = null; let salida = null; let reverb = null; let vol = 0.55;
  let actual = null; // { voces: Set, timers: [], bus }

  const asegurar = () => {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    // 'playback': búfer de audio más grande, para que en el celular no se corte cuando la página está ocupada
    try { ctx = new AC({ latencyHint: 'playback' }); } catch { ctx = new AC(); }
    salida = ctx.createGain(); salida.gain.value = vol; salida.connect(ctx.destination);
    // eco suave en lugar de una reverb por convolución (mucho más liviano en el celular): dos retardos que se
    // realimentan a través de un filtro que oscurece cada repetición
    reverb = ctx.createGain(); reverb.gain.value = 0.35;
    const humedo = ctx.createGain(); humedo.gain.value = 0.6; humedo.connect(salida);
    [[0.31, 0.42], [0.47, 0.36]].forEach(([t, fb]) => {
      const d = ctx.createDelay(1); d.delayTime.value = t;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1600;
      const g = ctx.createGain(); g.gain.value = fb;
      reverb.connect(d); d.connect(f); f.connect(g); g.connect(d); f.connect(humedo);
    });
    return ctx;
  };

  const parar = (fundido = 2.2) => {
    if (!actual || !ctx) { actual = null; return; }
    const a = actual; actual = null;
    a.timers.forEach(clearTimeout);
    const t = ctx.currentTime;
    a.bus.gain.cancelScheduledValues(t); a.bus.gain.setValueAtTime(a.bus.gain.value, t); a.bus.gain.linearRampToValueAtTime(0, t + fundido);
    setTimeout(() => { a.voces.forEach((o) => { try { o.stop(); } catch { /* ya paró */ } }); try { a.bus.disconnect(); } catch { /* nada */ } }, (fundido + 0.3) * 1000);
  };

  const tocar = (cfg = {}, semilla = 'zelkova') => {
    if (!asegurar()) return false;
    if (ctx.state === 'suspended') ctx.resume();
    parar(1.8);
    const r = azar(semilla);
    const escala = MODOS[cfg.modo] || MODOS.eolio;
    const raiz = 48 + (NOTAS[cfg.tonica] ?? 2); // octava 3
    const prog = PROGRESIONES[Math.floor(r() * PROGRESIONES.length)];
    const bus = ctx.createGain(); bus.gain.value = 0; bus.connect(salida); bus.connect(reverb);
    bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 3);
    const estado = { voces: new Set(), timers: [], bus };
    actual = estado;
    const nota = (grado, octava = 0) => { const n = escala.length; const g = ((grado % n) + n) % n; return raiz + escala[g] + 12 * (octava + Math.floor(grado / n)); };

    // colchón: tres voces por acorde, ataque y caída lentos, filtro suave
    const acorde = (grado, dur) => {
      if (actual !== estado) return;
      const t = ctx.currentTime;
      const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 900; filtro.Q.value = 0.4; filtro.connect(bus);
      [0, 2, 4].filter((_, i) => i !== 1 || r() < 0.5).forEach((sal, i) => {
        const o = ctx.createOscillator(); o.type = i === 0 ? 'sine' : 'triangle';
        o.frequency.value = hz(nota(grado + sal, i === 0 ? -1 : 0)); o.detune.value = (r() - 0.5) * 8;
        const g = ctx.createGain(); g.gain.value = 0;
        g.gain.linearRampToValueAtTime(i === 0 ? 0.09 : 0.045, t + dur * 0.35); g.gain.linearRampToValueAtTime(0, t + dur + 1.5);
        o.connect(g); g.connect(filtro); o.start(t); o.stop(t + dur + 1.7); estado.voces.add(o); o.onended = () => estado.voces.delete(o);
      });
    };
    // notas sueltas, como una caja de música lejana
    const campanita = () => {
      if (actual !== estado) return;
      const t = ctx.currentTime;
      const grado = [0, 1, 2, 4, 5][Math.floor(r() * 5)] + (r() < 0.4 ? 7 : 0);
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = hz(nota(grado, 1));
      const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = o.frequency.value * 2.01;
      const g = ctx.createGain(); g.gain.value = 0; g.gain.linearRampToValueAtTime(0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, t + 3.4);
      const g2 = ctx.createGain(); g2.gain.value = 0.25;
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(bus);
      [o, o2].forEach((x) => { x.start(t); x.stop(t + 3.6); estado.voces.add(x); x.onended = () => estado.voces.delete(x); });
      estado.timers.push(setTimeout(campanita, 1800 + r() * 3600));
    };
    let paso = 0;
    const DUR = 9;
    const ciclo = () => {
      if (actual !== estado) return;
      acorde(prog[paso % prog.length], DUR);
      paso++;
      estado.timers.push(setTimeout(ciclo, DUR * 1000));
    };
    ciclo();
    estado.timers.push(setTimeout(campanita, 2600));
    return true;
  };

  const reanudar = () => { if (ctx && actual && ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {}); };
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', reanudar);

  return {
    tocar,
    parar,
    volumen(v) { vol = Math.max(0, Math.min(1, v)); if (salida && ctx) salida.gain.setTargetAtTime(vol, ctx.currentTime, 0.2); },
    cerrar() { document.removeEventListener('visibilitychange', reanudar); parar(0.3); setTimeout(() => { try { ctx?.close(); } catch { /* nada */ } ctx = null; }, 600); },
  };
}

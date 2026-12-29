// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\dmIa\voces.js
// Voces de la lectura en voz alta (sin React): el narrador lee con su voz, y lo que dice un PNJ entre comillas
// («…», "…» o tras una raya de diálogo) se lee con la voz de ese PNJ. Cada PNJ tiene siempre la misma voz: sale
// de su nombre (otra voz en español si el equipo tiene varias, y un tono y una velocidad propios).

const hash = (t) => { let h = 2166136261; for (const c of String(t || '')) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

/** Parte el texto en trozos del narrador y del PNJ que habla. [{ t, pnj: bool }] */
export function partesParaLeer(texto = '', hayPnj = false) {
  const limpio = String(texto).replace(/[*_#]/g, '').trim();
  if (!limpio) return [];
  if (!hayPnj) return [{ t: limpio.replace(/[«»]/g, ''), pnj: false }];
  const out = [];
  // (sin la coma suelta que queda tras cerrar las comillas: «…», dice → «dice»)
  const empujar = (t, pnj) => { const x = t.replace(/[«»"“”]/g, '').trim().replace(/^[,;:]\s*/, ''); if (/[\p{L}\p{N}]/u.test(x)) out.push({ t: x, pnj }); };
  // Las líneas que empiezan con raya son diálogo hasta la siguiente raya (o el fin de la línea)
  for (const linea of limpio.split('\n')) {
    if (/^\s*[—–-]\s*\S/.test(linea)) {
      const [dicho, ...resto] = linea.replace(/^\s*[—–-]\s*/, '').split(/\s[—–]\s?/);
      empujar(dicho, true);
      if (resto.length) empujar(resto.join(' '), false);
      continue;
    }
    const re = /«([^»]+)»|"([^"]+)"|“([^”]+)”/g;
    let m; let desde = 0;
    while ((m = re.exec(linea))) {
      empujar(linea.slice(desde, m.index), false);
      empujar(m[1] || m[2] || m[3], true);
      desde = m.index + m[0].length;
    }
    empujar(linea.slice(desde), false);
  }
  // Trozos seguidos del mismo que habla van juntos
  return out.reduce((l, p) => { const u = l.at(-1); if (u && u.pnj === p.pnj) u.t += ` ${p.t}`; else l.push({ ...p }); return l; }, []);
}

const enEspanol = (voces = []) => voces.filter((v) => /^es/i.test(v.lang || ''));
/**
 * Qué tan natural suena una voz. Las «Natural» u «Online» de Edge (Microsoft Dalia, Jorge…) son las mejores; luego
 * las de Google en Chrome; las del sistema (eSpeak, las viejas de Windows) suenan a robot.
 */
export function calidadVoz(v = {}) {
  const n = String(v.name || '');
  let q = 0;
  if (/natural|neural/i.test(n)) q += 4;
  if (/online/i.test(n)) q += 2;
  if (/google/i.test(n)) q += 2;
  if (v.localService === false) q += 1;
  if (/espeak|robot|compact/i.test(n)) q -= 3;
  if (/^es(-|_)(419|MX|US|PE|CO|AR|CL)/i.test(v.lang || '')) q += 1;
  return q;
}
/** Las voces en español, de la más natural a la menos */
export const vocesEnEspanol = (voces = []) => enEspanol(voces).sort((a, b) => calidadVoz(b) - calidadVoz(a));
/** La voz del narrador: la que eligió el jugador, o la más natural en español */
export function vozNarrador(voces = [], preferida = '') {
  const es = vocesEnEspanol(voces);
  return (preferida && es.find((v) => v.name === preferida)) || es[0] || null;
}
/** La voz de un PNJ: siempre la misma para ese nombre, distinta del narrador cuando se puede (y de las buenas) */
export function vozDePnj(nombre = '', voces = [], preferida = '') {
  const h = hash(String(nombre).toLowerCase());
  const narr = vozNarrador(voces, preferida);
  const es = vocesEnEspanol(voces);
  const mejor = es.length ? calidadVoz(es[0]) : 0;
  // Solo las que suenan casi tan bien como la mejor: mejor repetir voz con otro tono que usar una robótica
  const otras = es.filter((v) => v !== narr && calidadVoz(v) >= mejor - 2);
  const voz = otras.length ? otras[h % otras.length] : narr;
  // Tono 0.88–1.12 y velocidad 0.94–1.06: lo justo para distinguirlos sin que suenen a máquina
  return { voz, tono: Math.round((0.88 + ((h >>> 4) % 25) / 100) * 100) / 100, velocidad: Math.round((0.94 + ((h >>> 12) % 13) / 100) * 100) / 100 };
}
/** Trozos cortos (una o dos frases): Chrome corta las lecturas largas a la mitad */
export function frasesCortas(texto = '', max = 220) {
  const out = [];
  for (const f of String(texto).match(/[^.!?…]+[.!?…]*\s*/g) || []) {
    const u = out.at(-1);
    if (u && (u + f).length <= max) out[out.length - 1] = u + f; else out.push(f);
  }
  return out.map((x) => x.trim()).filter(Boolean);
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\senalesMesa.js
// Señales e ilusiones sobre el mapa de la mesa, sin React.
//  · Señales («¡miren aquí!», «¡trampa, no pisen!»): cualquiera de la mesa marca una casilla y todos la ven unos
//    segundos. Viajan por el aviso del canal (no se guardan en la base: no gastan escrituras ni crónica).
//  · Ilusiones: un jugador con Ilusión menor, Imagen silenciosa, Prestidigitación, Taumaturgia, Druidismo o Luces
//    danzantes pone en el mapa un objeto falso, un sonido (onomatopeya), una marca o unas luces. Se guardan en sus
//    propios datos de la mesa (cada jugador solo escribe los suyos) y se dibujan distintas del mundo real.
import { OBJETOS } from './reglasTablero';

export const DURACION_SENAL = 7000;
// d: ícono de 24×24 (se pasa a pixel art al dibujarlo)
export const SENALES = {
  mira: { texto: '¡Miren aquí!', corto: 'Miren aquí', color: '#facc15', d: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z' },
  interes: { texto: 'Aquí hay algo interesante', corto: 'Algo interesante', color: '#22d3ee', d: 'M12 2l2.6 6.4L21 9l-5 4.4L17.5 20 12 16.6 6.5 20 8 13.4 3 9l6.4-.6z' },
  trampa: { texto: '¡Una trampa! No la pisen', corto: '¡Trampa!', color: '#ef4444', d: 'M12 2L1 21h22zM11 9h2v6h-2zM11 17h2v2h-2z' },
  peligro: { texto: '¡Cuidado, enemigo!', corto: '¡Enemigo!', color: '#fb923c', d: 'M4 4l10 10M20 4L10 14M12 16l-4 4M12 16l4 4M6 18l-2 2M18 18l2 2' },
  vamos: { texto: 'Vamos por aquí', corto: 'Por aquí', color: '#4ade80', d: 'M4 12h13M12 5l7 7-7 7' },
};
export const ORDEN_SENALES = ['mira', 'interes', 'trampa', 'peligro', 'vamos'];

export function nuevaSenal(k, x, y, tn, de = '', ahora = Date.now()) {
  if (!SENALES[k]) return null;
  return { id: `s${ahora.toString(36)}${Math.random().toString(36).slice(2, 6)}`, k, x, y, tn, de: String(de || '').slice(0, 40), t: ahora };
}
// Las que siguen a la vista (y no más de 12: si alguien insiste, se van las más viejas)
export const senalesVigentes = (lista, ahora = Date.now()) => (lista || []).filter((s) => s && ahora - s.t < DURACION_SENAL).slice(-12);
// Una señal que llega por el canal: se acepta solo si tiene la forma correcta (viene de otro navegador)
export function senalValida(s) {
  return !!s && typeof s === 'object' && !!SENALES[s.k] && Number.isInteger(s.x) && Number.isInteger(s.y) && typeof s.tn === 'string' && typeof s.id === 'string';
}

// ---------- Ilusiones
export const TIPOS_ILUSION = {
  objeto: { nombre: 'Objeto o imagen', ayuda: 'Un objeto falso: se ve real, pero no se puede tocar. Quien lo investiga puede darse cuenta.' },
  sonido: { nombre: 'Sonido', ayuda: 'Un ruido o una voz en esa casilla: aparece como onomatopeya.' },
  marca: { nombre: 'Marca o señal', ayuda: 'Un símbolo, una palabra o un efecto inofensivo (chispas, olor, una nota musical).' },
  luz: { nombre: 'Luces', ayuda: 'Hasta cuatro luces flotantes que se ven desde lejos.' },
};
export const SONIDOS_SUGERIDOS = ['¡CRAC!', '¡BUM!', 'Pasos...', '¡Socorro!', 'Grrr...', '¡Clinc, clinc!', '¡Alto ahí!', 'Ssshhh...', '¡Auuu!', 'Toc, toc'];
export const MARCAS_SUGERIDAS = ['Flecha', 'Calavera', 'X', 'Ojo', 'Estrella', '?'];
// Las marcas sugeridas se dibujan como íconos de pixel; cualquier otra palabra va escrita
export const MARCAS_ICONO = {
  Flecha: 'M4 12h13M12 5l7 7-7 7',
  Calavera: 'M12 3a7 7 0 0 0-7 7v4l2 2v3h10v-3l2-2v-4a7 7 0 0 0-7-7zM9 10v2M15 10v2M10 20v-3M14 20v-3',
  X: 'M5 5l14 14M19 5L5 19',
  Ojo: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 10v4',
  Estrella: 'M12 2l2.6 6.4L21 9l-5 4.4L17.5 20 12 16.6 6.5 20 8 13.4 3 9l6.4-.6z',
  '?': 'M8 8a4 4 0 1 1 5 4c-1 .5-1 1.5-1 3M12 19v1',
};
// Lo que se puede imitar: muebles y rocas (no trampas, ni escaleras, ni luces). Más el muro falso.
export function objetosIlusion(max = 1) {
  const r = [['muro', { nombre: 'Muro falso', w: 1, h: 1 }]];
  Object.entries(OBJETOS).forEach(([k, d]) => {
    if (d.trampa || d.soloDm || d.escalera || d.suelo || d.luz) return;
    if (Math.max(d.w, d.h) > max) return;
    r.push([k, d]);
  });
  return r;
}
// Tamaño (en casillas) que puede ocupar lo que se crea: el muro falso se estira hasta el máximo de la carta
export const ladoMaximo = (magia) => Math.max(1, Math.min(4, Number(magia?.max) || 1));

export function nuevaIlusion({ carta = '', tipo, obj = '', texto = '', x, y, tn, w = 1, h = 1, rot = 0 }, ahora = Date.now()) {
  if (!TIPOS_ILUSION[tipo] || !Number.isInteger(x) || !Number.isInteger(y) || !tn) return null;
  const base = { id: `i${ahora.toString(36)}${Math.random().toString(36).slice(2, 5)}`, tipo, carta: String(carta).slice(0, 40), x, y, tn, t: ahora };
  if (tipo === 'objeto') {
    const d = obj === 'muro' ? { w, h } : OBJETOS[obj];
    if (!d) return null;
    const giro = obj === 'muro' ? 0 : rot % 180;
    return { ...base, obj, w: giro === 90 ? d.h : d.w, h: giro === 90 ? d.w : d.h, rot: obj === 'muro' ? 0 : rot };
  }
  if (tipo === 'luz') return { ...base, n: Math.max(1, Math.min(4, Number(texto) || 4)) };
  return { ...base, texto: String(texto || (tipo === 'sonido' ? '¡CRAC!' : 'X')).slice(0, 24) };
}
// Lanzar la misma carta otra vez termina la ilusión anterior de esa carta; como mucho 4 a la vez por jugador
export function ponerIlusion(lista, il) {
  if (!il) return lista || [];
  const resto = (lista || []).filter((x) => x.carta !== il.carta || !il.carta);
  return [...resto, il].slice(-4);
}
export const quitarIlusion = (lista, id) => (lista || []).filter((x) => x.id !== id);
// Todas las ilusiones de un nivel, con quién las hizo
export function ilusionesEn(participantes, tn) {
  const r = [];
  (participantes || []).forEach((p) => (p.datos?.ilusiones || []).forEach((il) => { if (il && il.tn === tn) r.push({ ...il, pid: p.id, de: p.datos?.nombre || '' }); }));
  return r;
}
// ¿Qué ilusión hay en esa casilla?
export const ilusionEn = (lista, x, y) => (lista || []).find((il) => x >= il.x && y >= il.y && x < il.x + (il.w || 1) && y < il.y + (il.h || 1));
export const nombreIlusion = (il) => (il.tipo === 'objeto' ? (il.obj === 'muro' ? 'Muro' : OBJETOS[il.obj]?.nombre || 'Objeto') : il.tipo === 'sonido' ? `«${il.texto}»` : il.tipo === 'luz' ? 'Luces flotantes' : `Marca: ${il.texto}`);
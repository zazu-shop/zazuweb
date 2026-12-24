// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\invocaciones.js
// Conjuros del club que se quedan en el mapa (campo alLanzar de la carta):
//   · Zonas (Chilling Fog): el área que el jugador dejó puesta (datos.apunta con zona). Si es una emanación, se
//     mueve con él. Quien ataca a distancia a alguien dentro tiene desventaja (salvo los aliados del que la lanzó)
//     y todos los de dentro resisten los daños de la zona.
//   · Invocaciones (Conjure Vermin): datos.invoca del jugador { carta, nombre, tn, x, y, s, sigue, cobertura, dano,
//     tipo, salva, cd, cond, mitad }. Se mueve con él, le da cobertura a 5 pies y muerde a los enemigos que entran
//     en su espacio o empiezan su turno a 5 pies (una vez por turno a cada uno).
import { hostiles } from './reglasMesa';
import { celdasArea, origenDe } from './areasMesa';
import { celdaT, ocupa, tienePosT, tamanoCasillas } from './reglasTablero';

const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

// ---------- Zonas
/** Zonas puestas en el mapa que cubren a q: [{ de, carta, desvDistancia, resist }]. */
export function zonasSobre(q, participantes, nivelDe) {
  if (!q || !tienePosT(q)) return [];
  const mias = new Set(ocupa(q).map(([x, y]) => `${x},${y}`));
  const out = [];
  for (const p of participantes || []) {
    const a = p.datos?.apunta;
    if (!a?.zona || !a.lanzada || a.px == null || !tienePosT(p) || p.pos.tn !== q.pos.tn) continue;
    const nv = nivelDe(p.pos.tn);
    if (!nv) continue;
    const celdas = celdasArea(nv, a.area, origenDe(p), { x: a.px, y: a.py });
    // La emanación sale de quien la lanza: él también está dentro
    const dentro = (p.id === q.id && a.area?.forma === 'aura') || celdas.some((k) => mias.has(k));
    if (dentro) out.push({ de: p, carta: a.carta, desvDistancia: !!a.zona.desvDistancia, resist: a.zona.resist || [] });
  }
  return out;
}

/** ¿El ataque a distancia de «atacante» contra «obj» tiene desventaja por una zona? Devuelve el nombre o ''. */
export function nieblaContra(atacante, obj, participantes, nivelDe) {
  const z = zonasSobre(obj, participantes, nivelDe).find((x) => x.desvDistancia && x.de.id !== atacante?.id && (!atacante || hostiles(atacante.lado, x.de.lado)));
  return z ? z.carta : '';
}

/** Resistencia de q a un tipo de daño: las suyas (publicadas por su mazo) o las de una zona donde está. */
export function resisteA(q, tipo, participantes, nivelDe) {
  const t = norm(tipo);
  if (!t) return '';
  if ((q?.datos?.resist || []).some((r) => norm(r) === t || norm(r).includes(t))) return 'su resistencia';
  const z = zonasSobre(q, participantes, nivelDe).find((x) => x.resist.some((r) => norm(r) === t));
  return z ? z.carta : '';
}

// ---------- Invocaciones
export const invocacionDe = (p) => (p?.datos?.invoca && p.datos.invoca.tn != null ? p.datos.invoca : null);
export const celdasInvoca = (i) => (i ? Array.from({ length: i.s * i.s }, (_, k) => [i.x + (k % i.s), i.y + Math.floor(k / i.s)]) : []);

// Casillas vacías entre dos cajas (0 = se tocan, a 5 pies; −1 o menos = se pisan)
function hueco(a, b) {
  const cx = (a.x + a.s / 2) - (b.x + b.s / 2); const cy = (a.y + a.s / 2) - (b.y + b.s / 2);
  return Math.max(Math.abs(cx) - (a.s + b.s) / 2, Math.abs(cy) - (a.s + b.s) / 2);
}
const cajaDe = (p) => ({ x: p.pos.tx, y: p.pos.ty, s: tamanoCasillas(p) });
/** q está dentro del espacio de la invocación (pisa alguna de sus casillas). */
export const dentroDeInvoca = (i, q) => !!(i && tienePosT(q) && q.pos.tn === i.tn && hueco(i, cajaDe(q)) < -0.01);
/** q está a 5 pies o menos de la invocación (o dentro). */
export const junto = (i, q) => !!(i && tienePosT(q) && q.pos.tn === i.tn && hueco(i, cajaDe(q)) <= 0.01);

/** Cobertura que la invocación le da a quien la lanzó si está a 5 pies: { ca, texto, por } o null. */
export function coberturaInvoca(q) {
  const i = invocacionDe(q);
  if (!i?.cobertura || !junto(i, q)) return null;
  return { nivel: i.cobertura >= 5 ? 'tres cuartos' : 'media', ca: i.cobertura, texto: i.cobertura >= 5 ? 'cobertura de tres cuartos' : 'media cobertura', por: i.nombre.toLowerCase() };
}
/** Junta dos coberturas: vale la mayor. */
export const mejorCobertura = (a, b) => (!a ? b : !b ? a : (b.ca || 0) > (a.ca || 0) && a.nivel !== 'total' ? b : a);

const libre = (nv, i, x, y) => {
  for (let k = 0; k < i.s * i.s; k++) {
    const c = celdaT(nv, x + (k % i.s), y + Math.floor(k / i.s));
    if (c === ' ' || c === '#' || c == null) return false;
  }
  return true;
};
/** Donde queda la invocación cuando su dueño se mueve: pegada a él (para la cobertura), moviéndose hasta «sigue» pies. */
export function seguirA(nv, i, pj) {
  if (!nv || !i || !tienePosT(pj)) return null;
  const pasos = Math.max(0, Math.floor((i.sigue || 0) / 5));
  const yo = cajaDe(pj);
  const cand = [];
  for (let y = yo.y - i.s; y <= yo.y + yo.s; y++) {
    for (let x = yo.x - i.s; x <= yo.x + yo.s; x++) {
      const c = { x, y, s: i.s };
      if (Math.abs(hueco(c, yo)) > 0.01 || !libre(nv, i, x, y)) continue; // justo al lado, sin pisarlo
      cand.push({ x, y, d: Math.max(Math.abs(x - i.x), Math.abs(y - i.y)) });
    }
  }
  cand.sort((a, b) => a.d - b.d);
  const mejor = cand[0];
  if (!mejor) return null;
  if (mejor.d === 0) return null; // ya está al lado
  if (mejor.d <= pasos) return { x: mejor.x, y: mejor.y, tn: pj.pos.tn };
  // Lejos: avanza lo que puede hacia ese lugar
  const t = pasos / mejor.d;
  const x = Math.round(i.x + (mejor.x - i.x) * t); const y = Math.round(i.y + (mejor.y - i.y) * t);
  return pasos && libre(nv, i, x, y) && (x !== i.x || y !== i.y) ? { x, y, tn: i.tn } : null;
}

/** Mordiscos que tocan: al empezar su turno (empiezan) o al entrar (movidos: id → estaba dentro antes). */
export function mordiscos({ participantes, empiezan = [], entran = [] }) {
  const out = [];
  for (const dueno of participantes || []) {
    const i = invocacionDe(dueno);
    if (!i?.dano) continue;
    for (const v of participantes) {
      if (v.id === dueno.id || v.oculto || v.datos?.caido || !hostiles(dueno.lado, v.lado)) continue;
      if (empiezan.includes(v.id) && junto(i, v)) out.push({ dueno, victima: v, motivo: 'empieza su turno junto' });
      else if (entran.includes(v.id) && dentroDeInvoca(i, v)) out.push({ dueno, victima: v, motivo: 'entra' });
    }
  }
  return out;
}
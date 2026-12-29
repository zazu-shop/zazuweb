// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\dmIa\campana.js
// DM IA (sin React): campañas de varios días. Cada cierto tramo de conversación el DM resume lo jugado (así no
// se le manda todo el chat y el costo no crece con la campaña). Al terminar la sesión se guarda su título y su
// duración; al retomarla, el DM recibe el resumen, las pistas abiertas y los PNJ conocidos, y abre con un repaso.
import { presupuestoGrupo, nivelPj, PRESUPUESTO } from '../encuentros';

const DE_CONVERSACION = ['ia-dm', 'ia-jug', 'ia-res', 'ia-ronda', 'ia-sesion'];
export const UMBRAL_RESUMEN = 30; // mensajes nuevos desde el último resumen
export const MINIMO_HISTORIAL = 8; // aunque haya resumen, el DM siempre ve los últimos mensajes

const deConversacion = (e) => DE_CONVERSACION.includes(e.tipo) && e.visibilidad !== 'dm';

/** Los eventos que van como historial: los posteriores al último resumen, pero nunca menos de los últimos MINIMO */
export function eventosDesde(eventos = [], hasta = 0, minimo = MINIMO_HISTORIAL) {
  const conv = eventos.filter(deConversacion);
  const nuevos = conv.filter((e) => e.id > (hasta || 0));
  if (nuevos.length >= minimo) return nuevos;
  return conv.slice(-minimo);
}

/** ¿Toca resumir? (muchos mensajes desde el último resumen) */
export function necesitaResumen(eventos = [], hasta = 0, umbral = UMBRAL_RESUMEN) {
  return eventos.filter((e) => deConversacion(e) && e.id > (hasta || 0)).length >= umbral;
}

/**
 * Los PNJ conocidos se suman: el resumen nuevo trae los de esta parte (con su nota al día, primero) y los de antes
 * que no menciona se quedan (un resumen que no pasa por Valmar no debe borrar a Thorin). Como mucho 12.
 */
export function unirPnj(nuevos, viejos = []) {
  const n = (Array.isArray(nuevos) ? nuevos : []).filter((x) => x?.nombre);
  const clave = (x) => String(x.nombre).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const ya = new Set(n.map(clave));
  return [...n, ...(viejos || []).filter((x) => x?.nombre && !ya.has(clave(x)))].slice(0, 12);
}

/** El resumen nuevo entra en la configuración de la mesa */
export function aplicarResumen(cfg = {}, r = {}, hastaId = 0) {
  return {
    ...cfg,
    resumen: String(r.resumen || cfg.resumen || '').slice(0, 1200),
    pistas: Array.isArray(r.pistas) ? r.pistas.slice(0, 6) : cfg.pistas || [],
    pnj: unirPnj(r.pnj, cfg.pnj),
    resumenHasta: Math.max(Number(cfg.resumenHasta) || 0, Number(hastaId) || 0),
    ultimoTitulo: r.titulo || cfg.ultimoTitulo || '',
  };
}

/** Termina la sesión: queda anotada con su título y su duración */
export function cerrarSesion(cfg = {}, ahora = Date.now(), titulo = '') {
  const n = Number(cfg.sesionN) || 1;
  const inicio = Number(cfg.sesionInicio) || ahora;
  const minutos = Math.max(1, Math.round((ahora - inicio) / 60000));
  const sesiones = [...(cfg.sesiones || []).filter((s) => s.n !== n), { n, titulo: String(titulo || cfg.ultimoTitulo || `Sesión ${n}`).slice(0, 60), inicio, fin: ahora, minutos }].slice(-60);
  return { ...cfg, sesiones, enSesion: false };
}

/** Empieza la siguiente sesión (al retomar) */
export function abrirSesion(cfg = {}, ahora = Date.now()) {
  if (cfg.enSesion) return cfg;
  const n = Math.max(Number(cfg.sesionN) || 0, ...(cfg.sesiones || []).map((s) => s.n)) + 1;
  return { ...cfg, sesionN: n, sesionInicio: ahora, enSesion: true };
}

/** Lo que el DM recibe como memoria de la campaña (va en el campo «resumen» del pedido, máx. 2500) */
export function memoriaParaDm(cfg = {}) {
  const partes = [];
  if (cfg.resumen) partes.push(cfg.resumen);
  if (cfg.pistas?.length) partes.push(`Pistas y encargos abiertos:\n${cfg.pistas.map((p) => `- ${p}`).join('\n')}`);
  if (cfg.pnj?.length) partes.push(`PNJ conocidos:\n${cfg.pnj.map((p) => `- ${p.nombre}: ${p.nota}`).join('\n')}`);
  if (cfg.sesiones?.length) partes.push(`Sesiones jugadas: ${cfg.sesiones.length}. Esta es la sesión ${cfg.sesionN || cfg.sesiones.length + 1}.`);
  return partes.join('\n\n').slice(0, 2500);
}

/** Aviso para el DM al empezar una sesión retomada: que repase lo anterior y retome la escena */
export function textoInicioSesion(cfg = {}) {
  return `Empieza la sesión ${cfg.sesionN || 2}. Haz un repaso breve (3 o 4 frases) de lo que pasó, recuerda las pistas abiertas y retoma la escena donde quedó el grupo.`;
}

/** Fecha corta en español: «26 dic» */
export function fechaCorta(ms) {
  if (!ms) return '';
  const d = new Date(ms);
  return `${d.getDate()} ${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][d.getMonth()]}`;
}
/** «2 h 10» */
export const duracionTexto = (min = 0) => (min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}` : `${min} min`);

// ---------- Fase 4: grupo, dificultad e hitos de la trama

export const MINIMO_JUGADORES = 2;
/** Jugadores de verdad (sin los personajes de prueba del DM) */
export const jugadoresDe = (participantes = []) => participantes.filter((p) => p.tipo === 'pj' && !p.datos?.prueba);
/** ¿Puede empezar el DM? Hace falta un mínimo de jugadores, salvo que el dueño (admin) active la prueba en solitario */
export const faltanJugadores = (participantes = [], cfg = {}) => (cfg.soloPrueba ? 0 : Math.max(0, MINIMO_JUGADORES - jugadoresDe(participantes).length));

/** El grupo y su presupuesto de combate (2024), para que el DM ajuste la dificultad */
export function contextoGrupo(participantes = [], cfg = {}) {
  const pjs = jugadoresDe(participantes);
  if (!pjs.length) return '';
  const niveles = pjs.map(nivelPj);
  const [b, m, a] = presupuestoGrupo(niveles);
  const recomendada = cfg.estilo === 'combate' ? 'Moderada a Alta' : cfg.estilo === 'rol' ? 'Baja a Moderada' : 'Moderada';
  return [
    `Grupo: ${pjs.length} personaje${pjs.length > 1 ? 's' : ''} de nivel ${niveles.join(', ')}.`,
    `Presupuesto de PX por combate (reglas 2024): Baja ${b} · Moderada ${m} · Alta ${a}. Usa ${recomendada}; el jefe final, Alta. Referencia: VD 1/4 = 50 PX, 1/2 = 100, 1 = 200, 2 = 450, 3 = 700, 5 = 1800, 8 = 3900, 10 = 5900, 13 = 10000, 17 = 18000. El programa no deja pasar de Alta.`,
    cfg.hitos?.length ? `Hitos ya cumplidos: ${cfg.hitos.map((h) => h.id).join(', ')}.` : '',
    cfg.trama?.titulo ? `La aventura tiene trama secreta: «${cfg.trama.titulo}».` : '',
  ].filter(Boolean).join('\n');
}

/** PX por personaje de un hito: lo que pide el DM, sin pasar del presupuesto «Moderada» de un personaje de ese nivel */
export function pxHito(px, nivel = 1) {
  const tope = PRESUPUESTO[Math.max(1, Math.min(20, Number(nivel) || 1)) - 1][1];
  return Math.max(0, Math.min(tope, Math.round(Number(px) || 0)));
}
/** Hitos nuevos (los que no estaban cumplidos) */
export const hitosNuevos = (pedidos = [], cfg = {}) => pedidos.filter((h, i, l) => h.id && !(cfg.hitos || []).some((x) => x.id === h.id) && l.findIndex((y) => y.id === h.id) === i);

// ---------- Diario de campaña: todo lo jugado, para leerlo fuera de la mesa (o bajarlo como texto)
/** Lo del diario, ordenado: sesiones, resumen, pistas, conocidos, hitos cumplidos y lugares visitados */
export function diarioDe(cfg = {}) {
  const lugares = [];
  for (const e of cfg.escenas || []) { const n = String(e?.nombre || '').trim(); if (n && !lugares.includes(n)) lugares.push(n); }
  return {
    sesiones: [...(cfg.sesiones || [])].sort((a, b) => a.n - b.n),
    sesionActual: cfg.enSesion === false ? null : Number(cfg.sesionN) || 1,
    resumen: cfg.resumen || '',
    pistas: cfg.pistas || [],
    pnj: cfg.pnj || [],
    hitos: (cfg.hitos || []).filter((h) => h?.texto || h?.id),
    pxTotal: (cfg.hitos || []).reduce((t, h) => t + (Number(h?.px) || 0), 0),
    lugares,
    final: cfg.terminada?.texto || (cfg.terminada ? 'La aventura terminó.' : ''),
    aventura: cfg.trama?.titulo || '',
  };
}
/** El diario en texto plano (para descargarlo) */
export function textoDiario(nombre = '', cfg = {}) {
  const d = diarioDe(cfg);
  const l = [`Diario de campaña: ${nombre || 'Campaña narrativa'}`];
  if (d.aventura) l.push(`Aventura: ${d.aventura}`);
  l.push('');
  if (d.sesiones.length) {
    l.push('Sesiones');
    d.sesiones.forEach((s) => l.push(`- Sesión ${s.n}: ${s.titulo || ''} (${fechaCorta(s.fin)}, ${duracionTexto(s.minutos)})`));
    l.push('');
  }
  if (d.resumen) l.push('Lo que pasó', d.resumen, '');
  if (d.hitos.length) { l.push(`Logros (${d.pxTotal} PX por personaje)`); d.hitos.forEach((h) => l.push(`- ${h.texto || h.id}${h.px ? ` · ${h.px} PX` : ''}`)); l.push(''); }
  if (d.pistas.length) { l.push('Pistas abiertas'); d.pistas.forEach((p) => l.push(`- ${p}`)); l.push(''); }
  if (d.pnj.length) { l.push('Conocidos'); d.pnj.forEach((p) => l.push(`- ${p.nombre}: ${p.nota || ''}`)); l.push(''); }
  if (d.lugares.length) l.push(`Lugares: ${d.lugares.join(', ')}`, '');
  if (d.final) l.push(`Final: ${d.final}`);
  return l.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
}
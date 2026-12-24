// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\composicion.js
// Composición del grupo: qué papel cubre cada personaje (tanque, daño, soporte, control, exploración, social)
// y qué le falta al grupo. Solo avisa y sugiere: nunca prohíbe (un grupo de cuatro magos es válido).
// Cada personaje publica sus papeles al entrar a la mesa (un objeto chico, de 0 a 3 por papel), calculados con
// su clase, su CA y PG, sus conjuros y sus habilidades. Las fichas viejas sin ese dato se leen por su clase.

export const PAPELES = [
  { k: 't', nombre: 'Tanque', que: 'aguanta golpes en primera línea y protege a los demás' },
  { k: 'd', nombre: 'Daño', que: 'acaba con los enemigos rápido' },
  { k: 's', nombre: 'Soporte', que: 'cura, levanta al caído y refuerza al grupo' },
  { k: 'c', nombre: 'Control', que: 'frena, encierra o duerme a los enemigos' },
  { k: 'e', nombre: 'Exploración', que: 've trampas, se mueve en silencio y encuentra el camino' },
  { k: 'so', nombre: 'Social', que: 'convence, engaña o intimida cuando hablar sirve más que pelear' },
];

// Lo que suele aportar cada clase (reglas de 2024), de 0 a 3
const BASE = {
  barbaro: { t: 3, d: 2, s: 0, c: 0, e: 1, so: 0 },
  guerrero: { t: 2, d: 3, s: 0, c: 1, e: 0, so: 0 },
  paladin: { t: 3, d: 2, s: 2, c: 0, e: 0, so: 2 },
  explorador: { t: 1, d: 3, s: 1, c: 1, e: 3, so: 0 },
  picaro: { t: 0, d: 3, s: 0, c: 0, e: 3, so: 2 },
  monje: { t: 1, d: 2, s: 0, c: 2, e: 2, so: 0 },
  bardo: { t: 0, d: 1, s: 3, c: 2, e: 1, so: 3 },
  clerigo: { t: 2, d: 1, s: 3, c: 1, e: 0, so: 1 },
  druida: { t: 1, d: 1, s: 2, c: 3, e: 2, so: 0 },
  hechicero: { t: 0, d: 3, s: 0, c: 2, e: 0, so: 2 },
  brujo: { t: 0, d: 3, s: 0, c: 1, e: 0, so: 2 },
  mago: { t: 0, d: 2, s: 0, c: 3, e: 1, so: 0 },
  artifice: { t: 1, d: 1, s: 2, c: 1, e: 1, so: 0 },
};
export const NOMBRE_CLASE = { barbaro: 'Bárbaro', guerrero: 'Guerrero', paladin: 'Paladín', explorador: 'Explorador', picaro: 'Pícaro', monje: 'Monje', bardo: 'Bardo', clerigo: 'Clérigo', druida: 'Druida', hechicero: 'Hechicero', brujo: 'Brujo', mago: 'Mago', artifice: 'Artífice' };
const LANZADORES = new Set(['mago', 'hechicero', 'brujo', 'bardo', 'clerigo', 'druida']);

const CURA = /curar heridas|palabra (curativa|sanadora)|plegaria de curaci|curaci[oó]n|sanar|aura de vitalidad|revivir|imposici[oó]n de manos|bayas?|cure wounds|healing word/i;
const APOYO = /bendici[oó]n|inspiraci[oó]n b[aá]rdica|\bayuda\b|escudo de la fe|gu[ií]a|heroísmo|bless|\baid\b/i;
const CONTROL = /telara|dormir|hipnot|inmoviliz|retener|enmara|grasa|nube de niebla|ralentiz|muro de|confusi|terror|miedo|orden imperiosa|destierro|tent[aá]culos|pesadez|sugesti[oó]n|silencio|oscuridad|aguanieve|tormenta|web|sleep|hold person|entangle|slow|command|banish/i;
const EXPLORA = ['Percepción', 'Sigilo', 'Supervivencia', 'Investigación', 'Juego de Manos'];
const SOCIAL = ['Persuasión', 'Engaño', 'Intimidación', 'Perspicacia', 'Interpretación'];

const tope = (n) => Math.max(0, Math.min(3, n));
// Mezcla de clases (multiclase): pesa cada una por sus niveles
function baseDeClases(clases) {
  const tot = clases.reduce((a, x) => a + (x.level || 1), 0) || 1;
  const r = { t: 0, d: 0, s: 0, c: 0, e: 0, so: 0 };
  clases.forEach((x) => { const b = BASE[x.classId] || { d: 1 }; Object.keys(r).forEach((k) => { r[k] += (b[k] || 0) * (x.level || 1) / tot; }); });
  Object.keys(r).forEach((k) => { r[k] = Math.round(r[k]); });
  return r;
}

// Papeles de un personaje a partir de su mazo (lo que calcula dndCalc)
export function papelesDe(d, cards = []) {
  const clases = (d?.clasesMc || []).length ? d.clasesMc : [{ classId: d?.cl?.id, level: d?.lvlTotal || 1 }];
  const p = baseDeClases(clases);
  const nombres = (cards || []).filter((c) => !c.hidden).map((c) => String(c.name || ''));
  const nivel = d?.lvlTotal || 1;
  if ((d?.ac || 0) >= 17) p.t += 1;
  if ((d?.hp || 0) / nivel >= 10) p.t += 1;
  if (nombres.some((n) => CURA.test(n))) p.s = Math.max(p.s + 1, 2);
  if (nombres.some((n) => APOYO.test(n))) p.s += 1;
  const nControl = nombres.filter((n) => CONTROL.test(n)).length;
  if (nControl) p.c = Math.max(p.c, nControl >= 2 ? 2 : 1) + (nControl >= 3 ? 1 : 0);
  const prof = d?.profSkills || new Set(); const exp = d?.expertSkills || new Set();
  const cuenta = (lista) => lista.filter((h) => prof.has?.(h)).length;
  const experto = (lista) => lista.some((h) => exp.has?.(h));
  if (cuenta(EXPLORA) >= 2) p.e = Math.max(p.e, 2);
  if (experto(EXPLORA)) p.e = 3;
  if (cuenta(SOCIAL) >= 2) p.so = Math.max(p.so, 2);
  if (experto(SOCIAL) || (d?.m?.CAR || 0) >= 3) p.so += 1;
  Object.keys(p).forEach((k) => { p[k] = tope(p[k]); });
  return p;
}

// Lo que ve la mesa de cada miembro: papeles publicados o, en fichas viejas, los de su clase (leída de «sub»)
const POR_NOMBRE = Object.fromEntries(Object.entries(NOMBRE_CLASE).map(([id, n]) => [n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), id]));
export function claseDe(p) {
  if (p?.datos?.clase) return p.datos.clase;
  const s = String(p?.datos?.sub || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const n = Object.keys(POR_NOMBRE).map((k) => [k, s.indexOf(k)]).filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1])[0];
  return n ? POR_NOMBRE[n[0]] : '';
}
export function papelesDeMiembro(p) {
  if (p?.datos?.papeles) return p.datos.papeles;
  const cl = claseDe(p);
  return { ...(BASE[cl] || { t: 0, d: 1, s: 0, c: 0, e: 0, so: 0 }) };
}

// El grupo: los personajes (jugadores y de prueba) que están en la mesa
export const miembrosDelGrupo = (participantes = []) => participantes.filter((p) => p.lado === 'grupo' && (p.tipo === 'pj' || p.datos?.prueba));

const SUGERENCIA = {
  t: 'Nadie aguanta en primera línea. Un guerrero, paladín o bárbaro ayuda; si no, peleen a distancia, usen puertas y pasillos y no se separen.',
  d: 'Poco daño: los combates van a durar más. Trucos de ataque, armas a distancia o un pícaro con Ataque Furtivo lo compensan.',
  s: 'Nadie cura. Lleven pociones de curación; alguien puede tomar la dote Iniciado en la Magia (Clérigo) o Sanador.',
  c: 'Sin control, los grupos grandes de enemigos se les vienen encima. Conjuros como Dormir, Telaraña o Grasa ayudan mucho.',
  e: 'Nadie con buena Percepción o Sigilo: trampas y emboscadas los van a sorprender. Avancen con cuidado y busquen trampas.',
  so: 'Nadie con Persuasión, Engaño o Intimidación: negociar va a costar. Dejen que hable el de más Carisma.',
};

export function resumenGrupo(miembros = []) {
  const filas = miembros.map((p) => ({ id: p.id, nombre: p.datos?.nombre || 'Sin nombre', clase: claseDe(p), papeles: papelesDeMiembro(p) }));
  const roles = PAPELES.map((r) => {
    const max = Math.max(0, ...filas.map((f) => f.papeles[r.k] || 0));
    const quienes = filas.filter((f) => (f.papeles[r.k] || 0) >= 2).map((f) => f.nombre);
    return { ...r, max, quienes, estado: max >= 2 ? 'bien' : max === 1 ? 'flojo' : 'falta', sugerencia: max >= 2 ? '' : SUGERENCIA[r.k] };
  });
  const avisos = [];
  const n = filas.length;
  if (n === 1) avisos.push('Juegas solo: suma personajes de prueba como aliados. Las campañas están pensadas para unos 4 personajes.');
  else if (n > 1 && n < 4) avisos.push(`Son ${n}: los encuentros pensados para 4 se les van a hacer duros. Descansen más seguido o sumen un aliado.`);
  else if (n > 6) avisos.push(`Son ${n}: los encuentros les van a resultar fáciles y los combates largos. El DM puede sumar enemigos.`);
  const clases = filas.map((f) => f.clase).filter(Boolean);
  if (n >= 2 && clases.length === n && new Set(clases).size === 1) {
    const cl = NOMBRE_CLASE[clases[0]] || clases[0];
    avisos.push(`Todos son ${cl}: se puede jugar así, pero van a compartir los mismos puntos débiles. Repartan conjuros y habilidades distintas.`);
  } else if (n >= 3 && clases.length === n && clases.every((c) => LANZADORES.has(c)) && roles[0].estado !== 'bien') {
    avisos.push('Todos son lanzadores: frágiles cuerpo a cuerpo. Mantengan la distancia y protejan al que tenga menos PG.');
  }
  return { filas, roles, avisos };
}
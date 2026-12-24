// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\estadosMazo.js
// Estados que activas en la mesa desde el modo mazo (Furia, Ataque Temerario, Arma Sagrada…):
// qué carta los activa, qué cambian mientras duran y cómo se ven. Los efectos se aplican solos a la CA,
// a las salvaciones y pruebas, y a las tiradas de armas. Las cartas del club se reconocen por su nombre.
//
// El ícono de cada estado es un SVG con su id (IconoEstado en ModoMazo.jsx), no un emoji.
//
// Efectos posibles (s = datos del personaje: mods, rageDmg, nivelDruida):
//   ca: n                 suma a la CA
//   danoFUE: n            suma al daño de los ataques con Fuerza (armas y golpe sin armas)
//   atqArma: n            suma a la tirada de ataque con armas
//   ventAtqFUE: true      Ventaja en los ataques con Fuerza
//   ventSalv: ['FUE']     Ventaja en esas salvaciones
//   ventPrueba: ['FUE']   Ventaja en esas pruebas de característica y sus habilidades
//   temp: n               PG temporales al activarlo
//   sinConjuros: true     no puedes lanzar conjuros ni concentrarte (al activarlo se suelta la Concentración)
//   ventAtq: true         Ventaja en todas tus tiradas de ataque · ventConj: true  Ventaja en ataques de conjuro
//   cdConj: n             suma a la CD de tus conjuros · vel: n  pies de velocidad · resist: ['fuego']  resistencias

export const ESTADOS = [
  {
    id: 'furia', carta: /^(furia|rage)$/i, nombre: 'Furia', aviso: 'En Furia', color: '#e0472f', dur: 'hasta 10 min',
    gastaUso: true, sinConjuros: true, corto: true,
    efectos: (s) => ({ danoFUE: s.rageDmg || 2, ventSalv: ['FUE'], ventPrueba: ['FUE'], resist: ['contundente', 'cortante', 'perforante'] }),
    texto: (s) => [`<b>+${s.rageDmg || 2}</b> al daño de tus ataques con Fuerza (ya sumado en tus tiradas)`, '<b>Ventaja</b> en pruebas y salvaciones de Fuerza', '<b>Resistencia</b> a daño contundente, cortante y perforante', 'No puedes lanzar conjuros ni concentrarte'],
    recordar: 'Se alarga cada turno si atacas a un enemigo, le fuerzas una salvación o usas tu Acción Adicional para extenderla. Termina si te pones armadura pesada o quedas Incapacitado.',
  },
  {
    id: 'temerario', carta: /^(ataque temerario|reckless attack)$/i, nombre: 'Ataque Temerario', aviso: 'Temerario', color: '#f08a2c', dur: 'hasta tu próximo turno', corto: true,
    efectos: () => ({ ventAtqFUE: true }),
    texto: () => ['<b>Ventaja</b> en tus ataques con Fuerza este turno', 'Los ataques contra ti tienen <b>Ventaja</b> hasta tu próximo turno'],
  },
  {
    id: 'arma-sagrada', carta: /^(arma sagrada|sacred weapon)$/i, nombre: 'Arma Sagrada', aviso: 'Arma Sagrada', color: '#f3c74a', dur: '10 min', corto: true,
    efectos: (s) => ({ atqArma: Math.max(1, s.mods?.CAR || 0) }),
    texto: (s) => [`<b>+${Math.max(1, s.mods?.CAR || 0)}</b> a tus ataques con armas (ya sumado en tus tiradas)`, 'Tu arma da luz brillante a 20 pies y puede hacer daño radiante'],
  },
  {
    id: 'cancion-espada', carta: /^(bladesong|canci[oó]n de la (espada|hoja))$/i, nombre: 'Canción de la Espada', aviso: 'Canción de la Espada', color: '#5ec8e8', dur: '1 min',
    gastaUso: true, corto: true,
    efectos: (s) => ({ ca: Math.max(1, s.mods?.INT || 0), vel: 10 }),
    texto: (s) => [`<b>+${Math.max(1, s.mods?.INT || 0)}</b> a la CA (ya sumado)`, '+10 pies de velocidad y Ventaja en Acrobacias', `Sumas <b>+${Math.max(1, s.mods?.INT || 0)}</b> a las salvaciones para mantener la Concentración`],
    recordar: 'Termina si quedas Incapacitado, te pones armadura o escudo, o atacas con un arma a dos manos.',
  },
  {
    id: 'hechiceria-innata', carta: /^(hechicer[ií]a innata|innate sorcery)$/i, nombre: 'Hechicería Innata', aviso: 'Hechicería Innata', color: '#c77dff', dur: '1 min',
    gastaUso: true, corto: true,
    efectos: () => ({ ventConj: true, cdConj: 1 }),
    texto: () => ['<b>+1</b> a la CD de tus conjuros de Hechicero (ya sumado)', '<b>Ventaja</b> en tus tiradas de ataque de conjuro'],
  },
  {
    id: 'forma-grande', carta: /^(forma grande|large form)$/i, nombre: 'Forma Grande', aviso: 'Forma Grande', color: '#b08850', dur: '10 min',
    gastaUso: true, corto: true,
    efectos: () => ({ ventPrueba: ['FUE'], vel: 10 }),
    texto: () => ['Eres <b>Grande</b> (si hay espacio)', '<b>Ventaja</b> en pruebas de Fuerza', '<b>+10 pies</b> de velocidad (ya sumado en la mesa)'],
  },
  {
    id: 'revelacion-celestial', carta: /^(revelaci[oó]n celestial|celestial revelation)$/i, nombre: 'Revelación Celestial', aviso: 'Revelación Celestial', color: '#ffe08a', dur: '1 min',
    gastaUso: true, corto: true,
    efectos: () => ({}),
    texto: (s) => [`Una vez en cada turno, <b>+${s.prof || 2}</b> de daño a un objetivo (radiante o necrótico según tu forma)`, 'Alas celestiales: vuelas a tu velocidad · Alma radiante o Manto necrótico: mira tu carta'],
  },
  {
    id: 'forma-salvaje', carta: /^(forma salvaje|wild shape)$/i, nombre: 'Forma Salvaje', aviso: 'Forma Salvaje', color: '#6fcf6b', dur: 'según tu nivel',
    gastaUso: true,
    efectos: (s) => ({ temp: s.nivelDruida || 0 }),
    texto: (s) => [`Ganas <b>${s.nivelDruida || 0} PG temporales</b> (ya aplicados)`, 'Usas las estadísticas de la bestia; conservas tu mente, tus PG y tus rasgos', 'No puedes lanzar conjuros (salvo con Conjuros Bestiales)'],
  },
  {
    id: 'esquivar', carta: /^(concentraci[oó]n del monje|monk'?s focus|defensa paciente|patient defense)$/i, nombre: 'Defensa Paciente', aviso: 'Esquivando', gastaUso: true, color: '#8fa8ff', dur: 'hasta tu próximo turno', corto: true,
    efectos: () => ({ ventSalv: ['DES'] }),
    texto: () => ['Los ataques contra ti tienen <b>Desventaja</b> (si ves al atacante)', '<b>Ventaja</b> en salvaciones de Destreza'],
    recordar: 'Defensa Paciente: Destrabarte y Esquivar como Acción Adicional por 1 punto de Concentración. Se pierde si quedas Incapacitado o tu velocidad baja a 0.',
  },
];

/** Estados que este mazo puede activar: solo los que da alguna de sus cartas (Furia, Defensa Paciente…). */
export function estadosDisponibles(cards) {
  return ESTADOS.map((e) => ({ ...e, card: e.carta ? (cards || []).find((c) => !c.hidden && e.carta.test(String(c.name || '').trim())) : null }))
    .filter((e) => !e.carta || e.card);
}

/** Suma los efectos de los estados activos. */
export function efectosActivos(activos, s) {
  const t = { ca: 0, danoFUE: 0, atqArma: 0, danoArma: 0, ventAtqFUE: [], ventAtq: [], ventConj: [], cdConj: 0, fuenteCd: '', vel: 0, resist: [], fuentesAtq: [], fuentesDano: [], ventSalv: {}, ventPrueba: {}, sinConjuros: null };
  (activos || []).forEach((a) => {
    const def = ESTADOS.find((e) => e.id === a.id);
    if (!def) return;
    const f = def.efectos(s) || {};
    t.ca += f.ca || 0;
    t.danoFUE += f.danoFUE || 0;
    t.atqArma += f.atqArma || 0;
    if (f.atqArma) t.fuentesAtq.push([def.nombre, f.atqArma]);
    if (f.ventAtq) t.ventAtq.push(def.nombre);
    if (f.ventConj) t.ventConj.push(def.nombre);
    if (f.cdConj) { t.cdConj += f.cdConj; t.fuenteCd = def.nombre; }
    t.vel += f.vel || 0;
    (f.resist || []).forEach((x) => { if (!t.resist.includes(x)) t.resist.push(x); });
    if (f.ventAtqFUE) t.ventAtqFUE.push(def.nombre);
    (f.ventSalv || []).forEach((ab) => { (t.ventSalv[ab] = t.ventSalv[ab] || []).push(def.nombre); });
    (f.ventPrueba || []).forEach((ab) => { (t.ventPrueba[ab] = t.ventPrueba[ab] || []).push(def.nombre); });
    if (def.sinConjuros && !t.sinConjuros) t.sinConjuros = def.nombre;
  });
  return t;
}

/** Suma un número fijo a una tirada de daño («1d12+3» → «1d12+3+2»), también en cada opción «a / b». */
export const sumarADano = (dmg, n) => (!n || !dmg ? dmg : String(dmg).split(' / ').map((p) => {
  if (/^\d+$/.test(p.trim())) return String(Number(p) + n); // número fijo: 3 → 5
  const m = p.match(/^(.*?)([+-−]\d+)$/); // «1d12+3» → «1d12+5»
  if (m && /d\d/.test(m[1])) { const t = Number(m[2].replace('−', '-')) + n; return `${m[1]}${t >= 0 ? '+' : ''}${t}`; }
  return `${p}${n >= 0 ? '+' : ''}${n}`;
}).join(' / '));

/** ¿La tirada de arma usa Fuerza? (desglose de armas: [['Fuerza', 3], …]; golpe sin armas: por su nota) */
export const usaFuerza = (r) => r?.grupo === 'Armas' && (r.desglose?.[0]?.[0] === 'Fuerza' || (!r.desglose && !/artes marciales/i.test(r.nota || '')));

/** Variables de color de un estado (rgba, sin color-mix: funciona en navegadores viejos). */
export function tinteEstado(hex) {
  const h = String(hex || '#e8c468').replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = (x) => `rgba(${r}, ${g}, ${b}, ${x})`;
  return { '--ef': `#${h}`, '--ef-bg': a(0.1), '--ef-bg2': a(0.2), '--ef-borde': a(0.55), '--ef-brillo': a(0.7) };
}
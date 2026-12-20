// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\dndCalc.js
import { SPECIES, CLASSES, SPELLS, WEAPONS, ARMORS, SKILLS, SLOTS, PACT, MASTERY_TEXT, ART_STYLE, BACKGROUNDS, ASI_LEVELS, featById, originFeatById, SPELLS_KNOWN, ARMOR_PROF, SPELL_COMPONENTS, FEATURE_REQS, FEATURE_USES, weaponProficient, FIGHTING_STYLES, fightingStyleLevel } from './dndData';
import { CLASS_SKILLS } from './dndClases';
import { eleccionesDe } from './dndElecciones';
import { SKILLS_EN } from './dndIngles';
import { cartasLiga, libroDe, libroEn, librosActivos, librosUsadosTexto } from './ligaT3';
import { SIEMPRE_PREPARADOS, CONJUROS_DE_RASGO } from './dndSiempre';
import { registrarDe, subclasePropia } from './clasePropia';
import { registrarEspecieDe } from './especiePropia';
import { efectosActivos, deTipo, numEfecto, esHabilidad, usosDe, textoEfecto } from './dndEfectos';

// Carta personalizada sin texto: sus efectos en palabras (con lo que eligió el jugador)
function textoEfectosCarta(c, d) {
  const l = (c.efectos || []).map((e, i) => {
    const el = d.eleccionesEf.find((x) => x.clave === `cc:${c.id}:${i}`);
    return textoEfecto(el?.valor ? { ...e, elegir: undefined, [el.campo]: el.valor } : e);
  });
  return l.length ? `<b>${l.join(' · ')}</b>` : '';
}

// Página del libro de donde sale una carta de otro libro (la guarda la entrada de la biblioteca)
function paginaCarta(c, ch, d) {
  if (c.kind === 'species') return ch.especiePropia?.pagina;
  if (c.kind === 'class') return ch.clasePropia?.pagina;
  if (c.kind === 'subclass') return d.sub?.propia ? ch.customSubclass?.pagina : ch.clasePropia?.pagina;
  return c.pagina;
}
// Texto sugerido para una carta de otro libro: solo lo que sale de los datos (efectos, números calculados) y la página.
// Lo demás lo escribe el jugador con su libro.
function sugerenciaCarta(c, d, pagina) {
  const l = [];
  if (/spellcasting|lanzamiento de conjuros|^magia$/i.test(c.name || '') && d.caster) {
    l.push(`Lanzas conjuros con <b>${d.castAbility}</b>: CD <b>{spellDC}</b> · ataque <b>{spellAtk}</b>.`); // se recalculan
  }
  const efectos = String(c.desc || '').trim();
  if (efectos && !c.edited) l.push(efectos);
  const lb = libroDe(c.libro);
  l.push(`<i>Detalle: ${lb?.abrev || lb?.name || 'su libro'}${Number(pagina) > 0 ? `, pág. ${pagina}` : ''}.</i>`);
  return l.join('<br>');
}

// Multiclase (PHB 2024): lo que se gana al entrar en otra clase que no sea la inicial
const MC_ARMADURA = { barbaro: ['escudo'], bardo: ['Ligera'], clerigo: ['Ligera', 'Media', 'escudo'], druida: ['Ligera', 'Media', 'escudo'], explorador: ['Ligera', 'Media', 'escudo'],
  guerrero: ['Ligera', 'Media', 'escudo'], paladin: ['Ligera', 'Media', 'escudo'], picaro: ['Ligera'], brujo: ['Ligera'] };
const MC_HABILIDADES = { bardo: 1, explorador: 1, picaro: 1 };
export const MC_MARCIALES = ['barbaro', 'guerrero', 'paladin', 'explorador'];
// Requisito: 13 o más en la característica principal (de la clase actual y de la nueva)
export const MC_REQUISITO = { barbaro: ['FUE'], bardo: ['CAR'], clerigo: ['SAB'], druida: ['SAB'], explorador: ['DES', 'SAB'], guerrero: [['FUE', 'DES']],
  monje: ['DES', 'SAB'], paladin: ['FUE', 'CAR'], picaro: ['DES'], hechicero: ['CAR'], brujo: ['CAR'], mago: ['INT'] };

const NOMBRE_CAR = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };

export const mod = (score) => Math.floor((Number(score || 10) - 10) / 2);
export const fmt = (n) => (n >= 0 ? `+${n}` : `${n}`);
// Clave estable para cada carta (no cambia al subir de nivel)
export const slug = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Clases añadidas por multiclase (solo si la opción está activada)
export const mcLista = (ch) => (ch?.multiclaseOn && Array.isArray(ch.multiclase) ? ch.multiclase : []);
const tier = (lvl, steps) => steps.findIndex((s) => lvl < s) === -1 ? steps.length : steps.findIndex((s) => lvl < s);

export function newCharacter() {
  return {
    id: 'pj_' + Date.now(),
    name: 'Nuevo personaje',
    speciesId: 'humano',
    classId: 'guerrero',
    level: 1,
    subclassId: '',
    useCustomSubclass: false,
    customSubclass: { name: '', castAbility: '', caster: '' },
    feats: {}, // { [nivel]: { id, abilities: ['INT'], spell: 'maleficio' } }
    // 'total' = scores son los números finales de la hoja · 'base' = sin bonos (se suman trasfondo y dotes)
    scoresAre: 'total',
    fightingStyle: '',
    scores: { FUE: 15, DES: 14, CON: 13, INT: 12, SAB: 10, CAR: 8 },
    hpOverride: '',
    skills: [],
    expertise: [],
    backgroundId: '',
    customBackground: '',
    // Trasfondo propio (si no está en la lista)
    customBg: { abilities: ['', '', ''], skills: ['', ''], tool: '', feat: '' },
    // Cómo se aplican las mejoras del trasfondo: '2-1', '1-1-1' o 'included' (ya sumadas a mano)
    bgBonus: { mode: '2-1', plus2: '', plus1: '' },
    bgSpells: { c1: '', c2: '', s1: '' }, // para Iniciado en la Magia
    armorId: 'ninguna',
    // Reglas de la Liga de Aventureros (El Café de Javier); desactivadas por defecto
    liga: { activa: false, mesa: 'regular', faccion: '', rango: 0, alineamiento: '', creacion: true, recomendacion: { patron: '', condicion: '' }, ciudad: '', secreto: '', bastion: { nombre: '', tipo: '' } },
    customArmor: { name: '', base: 12, dexMax: '' },
    shield: false,
    acBonus: 0,
    acOverride: '',
    spells: [],
    weapons: [],
    customWeapons: [],
    customSpells: [],
    customCards: [],
    overrides: {},
    hidden: [],
    art: {},
  };
}

// Personaje de ejemplo: Zazu (tomado del mazo v11)
export function zazuExample() {
  return {
    ...newCharacter(),
    id: 'pj_zazu',
    name: 'Zazu',
    speciesId: 'mediano',
    classId: 'picaro',
    level: 4,
    subclassId: 'embaucador',
    // Trasfondo Criminal: Juego de Manos, Sigilo, herramientas de ladrón y la dote Alerta (+2 a la iniciativa)
    backgroundId: 'criminal',
    bgBonus: { mode: 'included', plus2: '', plus1: '' }, // sus puntuaciones ya traen el trasfondo
    scoresAre: 'base',
    useCustomSubclass: false,
    // INT 13 + 1 de Tocado por las Hadas = 14
    scores: { FUE: 8, DES: 16, CON: 15, INT: 13, SAB: 13, CAR: 10 },
    feats: { 4: { id: 'toque-feerico', abilities: ['INT'], spell: 'maleficio' } },
    hpOverride: '31',
    // Como en su hoja: Pericia en Sigilo y Percepción
    skills: ['Sigilo', 'Investigación', 'Juego de Manos', 'Percepción'],
    expertise: ['Sigilo', 'Percepción'],
    armorId: 'tachonado',
    spells: ['mano-mago', 'ilusion-menor', 'impacto-certero', 'escudo', 'encontrar-familiar', 'detectar-magia', 'identificar'],
    weapons: ['espada-corta', 'daga', 'ballesta-mano'],
    masteries: ['espada-corta', 'daga'], // Pícaro: 2 maestrías (Vex y Nick)
    customCards: [
      { id: 'cc-vex-nick', name: 'Combo Vex + Nick', cost: '1A', tag: 'Maestrías D&D 2024', desc: '<b>1º Ataque:</b> Espada Corta o Ballesta de Mano (<b>+5</b>, <b>1d6+3</b>) &rarr; <b>Vex</b> te da <b>Ventaja</b> en el siguiente golpe.<br><b>2º Ataque (gratis):</b> Daga con <b>Nick</b> (<b>+5</b> con Ventaja, <b>1d4</b>) sin gastar BA.', req: 'Acción de Atacar con un arma Ligera y la daga en la otra mano. Requiere las maestrías Vex y Nick.', left: '2 ataques en 1A', right: '1d6+3 + 1d4' },
    ],
    // Como en el mazo v11: estas cartas existen pero no se muestran ni se imprimen
    hidden: ['cl_pericia', 'cl_jerga-de-ladrones', 'wpn_espada-corta', 'wpn_daga', 'wpn_ballesta-mano', 'feat_toque-feerico'],
  };
}

export function derive(ch) {
  registrarEspecieDe(ch); // especie propia del personaje (si la tiene), antes de leer SPECIES
  // Especie con su linaje aplicado (visión, velocidad, resistencias, conjuros y textos)
  const spBase = SPECIES[ch.speciesId] || SPECIES.humano;
  const lin = spBase.lineages?.[ch.lineage] || null;
  const sp = {
    ...spBase,
    darkvision: lin?.darkvision ?? spBase.darkvision,
    speed: lin?.speed ?? spBase.speed,
    resist: [...(spBase.resist || []), ...(lin?.resist || []), ...(lin?.dmg ? [lin.dmg] : [])],
    traits: spBase.traits.map((t) => (t.linaje && lin ? { ...t, desc: lin.desc || t.desc, right: lin.right || t.right, cost: lin.cost || t.cost, tagExtra: lin.name } : t)),
    lineageName: lin?.name || '',
  };
  // Dote de origen extra del humano (Versátil)
  const speciesFeat = ch.speciesId === 'humano' ? originFeatById(ch.speciesFeat) : null;
  registrarDe(ch); // clase propia del personaje (si la tiene), antes de leer CLASSES
  const cl = CLASSES[ch.classId] || CLASSES.guerrero;
  // Multiclase: ch.classId/ch.level es la clase inicial (y su nivel); ch.multiclase suma otras clases con su nivel.
  // lvl = nivel en la clase inicial · lvlTotal = nivel de personaje (competencia, trucos, rasgos de especie…)
  const lvl = Math.max(1, Math.min(20, Number(ch.level) || 1));
  const extrasMc = mcLista(ch)
    .filter((x) => x && CLASSES[x.classId] && x.classId !== ch.classId && Number(x.level) > 0)
    .filter((x, i, a) => a.findIndex((y) => y.classId === x.classId) === i)
    .map((x) => ({ ...x, level: Math.max(1, Math.min(19, Number(x.level) || 1)) }));
  const multi = extrasMc.length > 0;
  const lvlTotal = Math.min(20, lvl + extrasMc.reduce((t, x) => t + x.level, 0));
  const nv = (id) => (id === ch.classId ? lvl : extrasMc.find((x) => x.classId === id)?.level || 0);
  const subDeExtra = (x) => (x.level >= 3 ? (CLASSES[x.classId].subclasses || []).find((y) => y.id === x.subclassId) || (CLASSES[x.classId].subclasses || [])[0] || null : null);
  const prof = 2 + Math.floor((lvlTotal - 1) / 4);

  // Dotes y mejoras de característica de los niveles alcanzados
  const asiLevels = (ASI_LEVELS[ch.classId] || ASI_LEVELS.default).filter((l) => l <= lvl);
  const feats = asiLevels.map((level) => {
    const entry = (ch.feats || {})[level] || null;
    return { level, entry, feat: entry ? featById(entry.id) : null };
  });
  // Mejoras de las otras clases (por nivel de esa clase): se guardan como 'clase:nivel'
  extrasMc.forEach((x) => (ASI_LEVELS[x.classId] || ASI_LEVELS.default).filter((l) => l <= x.level).forEach((level) => {
    const clave = `${x.classId}:${level}`;
    const entry = (ch.feats || {})[clave] || null;
    feats.push({ level, clave, clase: x.classId, etiqueta: `${CLASSES[x.classId].name} ${level}`, entry, feat: entry ? featById(entry.id) : null });
  }));
  const scores = { ...ch.scores };
  // De dónde sale cada punto extra (para explicarlo en pantalla)
  const scoreSources = { FUE: [], DES: [], CON: [], INT: [], SAB: [], CAR: [] };
  const bump = (ab, n, max = 20, label = '') => {
    if (!ab || scores[ab] == null) return;
    const antes = Number(scores[ab]);
    scores[ab] = Math.min(max, antes + n);
    const real = scores[ab] - antes;
    if (real > 0) {
      const prev = scoreSources[ab].find((x) => x.label === label);
      if (prev) prev.n += real; else scoreSources[ab].push({ n: real, label });
    }
  };

  // Trasfondo: de la lista o propio
  const bgDef = BACKGROUNDS[ch.backgroundId] || null;
  const cb = ch.customBg || {};
  const bgInfo = {
    name: bgDef?.name || ch.customBackground || '',
    abilities: bgDef ? bgDef.abilities : (cb.abilities || []).filter(Boolean),
    skills: bgDef ? bgDef.skills : (cb.skills || []).filter(Boolean),
    tool: bgDef ? bgDef.tool : cb.tool || '',
    feat: originFeatById(bgDef ? bgDef.feat : cb.feat) || null,
  };
  const bb = ch.bgBonus || { mode: 'included' };
  if (bb.mode === '2-1') {
    const bgLabel = `Trasfondo ${bgInfo.name || 'propio'}`;
    if (bgInfo.abilities.includes(bb.plus2)) bump(bb.plus2, 2, 20, bgLabel);
    if (bgInfo.abilities.includes(bb.plus1) && bb.plus1 !== bb.plus2) bump(bb.plus1, 1, 20, bgLabel);
  } else if (bb.mode === '1-1-1') {
    bgInfo.abilities.forEach((ab) => bump(ab, 1, 20, `Trasfondo ${bgInfo.name || 'propio'}`));
  }
  feats.forEach(({ feat, entry, level, etiqueta }) => {
    if (!feat || !feat.abil) return;
    const fl = feat.asi ? `Mejora de ${etiqueta ? etiqueta : `nivel ${level}`}` : `${feat.name} (${etiqueta || `nivel ${level}`})`;
    const abs = (entry.abilities || []).filter(Boolean);
    if (feat.asi) abs.slice(0, 2).forEach((ab) => bump(ab, 1, 20, fl));
    else bump(abs[0], 1, feat.max || 20, fl);
  });
  if (nv('barbaro') >= 20) { bump('FUE', 4, 25, 'Campeón Primigenio'); bump('CON', 4, 25, 'Campeón Primigenio'); }
  if (nv('monje') >= 20) { bump('DES', 4, 25, 'Cuerpo y Mente'); bump('SAB', 4, 25, 'Cuerpo y Mente'); }
  // Efectos de rasgos de la clase propia y de cartas personalizadas (ver dndEfectos.js)
  // Dotes del club asignadas a una mejora por nivel: solo valen si ya llegaste a ese nivel
  const mejorasAlcanzadas = new Set(feats.map((x) => String(x.clave || x.level)));
  const cartasInactivas = new Set(Object.entries(ch.feats || {})
    .filter(([k, v]) => String(v?.id || '').startsWith('club:') && !mejorasAlcanzadas.has(String(k)))
    .map(([, v]) => v.id.slice(5)));
  const { activos: efectos, elecciones: eleccionesEf } = efectosActivos(ch, nv('propia'), lvlTotal, lvl, cartasInactivas);
  deTipo(efectos, 'car').forEach((x) => bump(x.e.ab, numEfecto(x.e.n, 1), numEfecto(x.e.max, 20) || 20, x.label));
  const efDesglose = { ca: [], pg: [], vel: [], init: [] };
  // Bonos de otras fuentes (dotes u objetos de libros que no están cargados): se suman sin tope
  const bonos = ch.bonos || {};
  Object.keys(scores).forEach((ab) => {
    const n = Number(bonos[ab]) || 0;
    if (!n) return;
    scores[ab] = Number(scores[ab]) + n;
    scoreSources[ab].push({ label: bonos.fuente ? `Otra fuente: ${bonos.fuente}` : 'Otra fuente', n });
  });
  // Base y total: si el jugador copió los totales de su hoja, esos mandan y la base se deduce
  const baseScores = {};
  Object.keys(scores).forEach((ab) => {
    const suma = scoreSources[ab].reduce((t, x) => t + x.n, 0);
    if (ch.scoresAre === 'total') {
      scores[ab] = Number(ch.scores[ab]) || 10;
      baseScores[ab] = scores[ab] - suma;
    } else {
      baseScores[ab] = Number(ch.scores[ab]) || 10;
    }
  });
  const m = Object.fromEntries(Object.entries(scores).map(([k, v]) => [k, mod(v)]));

  // Subclase: de la lista o escrita a mano
  const custom = ch.useCustomSubclass && lvl >= 3 ? ch.customSubclass : null;
  const subs = cl.subclasses || [];
  // La escrita a mano con rasgos se arma como una subclase más (sus rasgos salen como cartas)
  const sub = lvl < 3 ? null : ch.useCustomSubclass ? subclasePropia(ch.customSubclass) : subs.find((x) => x.id === ch.subclassId) || subs[0] || null;

  // Elecciones de clase (invocaciones, metamagias, maniobras, órdenes)
  const mapEleccion = (L, clase) => (e) => {
    const cuantas = e.cuantas(L);
    const tomadas = e.unica ? [ch.choices?.[e.key]].filter(Boolean) : (ch.choices?.[e.key] || []);
    const opciones = e.opciones.map((op) => ({
      ...op,
      bloqueo: op.min && L < op.min ? `desde nivel ${op.min}` : op.pacto && !tomadas.includes(op.pacto) ? `requiere ${e.opciones.find((x) => x.id === op.pacto)?.name}` : '',
    }));
    const elegidas = opciones.filter((op) => tomadas.includes(op.id) && !op.bloqueo).slice(0, cuantas);
    return clase ? { e, cuantas, opciones, elegidas, clase } : { e, cuantas, opciones, elegidas };
  };
  const elecciones = [
    ...eleccionesDe(ch.classId, sub?.id, lvl).map(mapEleccion(lvl)),
    ...extrasMc.flatMap((x) => eleccionesDe(x.classId, subDeExtra(x)?.id, x.level).map(mapEleccion(x.level, x.classId))),
  ];
  const dotesFlag = (k) => feats.reduce((t, x) => t + (Number(x.feat?.[k]) || (x.feat?.[k] === true ? 1 : 0)), 0);
  const elegida = (id) => elecciones.some((x) => x.elegidas.some((op) => op.id === id));
  const armasMarciales = elecciones.some((x) => x.elegidas.some((op) => op.armasMarciales)) || dotesFlag('armasMarciales') > 0 || deTipo(efectos, 'armas').length > 0;
  const bonoOrden = elecciones.flatMap((x) => x.elegidas.flatMap((op) => op.skillBonus || []));

  // Lanzamiento de conjuros (clase, subclase o subclase manual)
  let caster = cl.caster;
  let castAbility = cl.castAbility || '';
  if (!caster && sub?.caster) {
    caster = sub.caster;
    castAbility = sub.castAbility;
  }
  if (!caster && custom?.caster && custom.castAbility) {
    caster = custom.caster;
    castAbility = custom.castAbility;
  }
  // Sin clase lanzadora: la magia innata de la especie usa la característica elegida (o la mental más alta)
  const tieneMagiaInnata = (spBase.spells || []).length || (lin?.spells || []).length || bgInfo.feat?.magicInitiate || speciesFeat?.magicInitiate;
  if (!castAbility && tieneMagiaInnata) {
    castAbility = spBase.spellAbility || ch.lineageAbility || ['INT', 'SAB', 'CAR'].sort((a, b) => m[b] - m[a])[0];
  }
  let castMod = castAbility ? m[castAbility] : 0;
  let spellDC = 8 + prof + castMod;
  let spellAtk = prof + castMod;

  let slots = [];
  let maxSpellLevel = 0;
  let pactSlots = '';
  let pact = null;
  if (caster === 'pact') {
    const [n, l] = PACT[lvl - 1];
    pactSlots = `${n} de nivel ${l}`;
    pact = { n, lvl: l };
    maxSpellLevel = l;
  } else if (caster && SLOTS[caster]) {
    slots = SLOTS[caster][lvl - 1] || [];
    maxSpellLevel = slots.length;
  }
  // Multiclase: cada clase lanzadora con su característica y su lista; los espacios se combinan
  const lanzadores = [];
  if (caster) lanzadores.push({ classId: ch.classId, L: lvl, tipo: caster, ab: castAbility, list: cl.list || sub?.spellList || null, principal: true });
  extrasMc.forEach((x) => {
    const c2 = CLASSES[x.classId];
    const s2 = subDeExtra(x);
    const tipo = c2.caster || s2?.caster || null;
    if (tipo) lanzadores.push({ classId: x.classId, L: x.level, tipo, ab: c2.castAbility || s2?.castAbility, list: c2.list || s2?.spellList || (s2?.castAbility === 'INT' ? 'mago' : null) });
  });
  const maxPropio = (x) => (x.tipo === 'pact' ? PACT[x.L - 1][1] : (SLOTS[x.tipo]?.[x.L - 1] || []).length);
  lanzadores.forEach((x) => { x.max = maxPropio(x); });
  if (multi) {
    const noPacto = lanzadores.filter((x) => x.tipo !== 'pact');
    // Nivel de lanzador combinado (PHB 2024): completo + mitad (redondeo arriba) + tercio (redondeo abajo)
    const nivelLanzador = noPacto.reduce((t, x) => t + (x.tipo === 'full' ? x.L : x.tipo === 'half' ? Math.ceil(x.L / 2) : Math.floor(x.L / 3)), 0);
    slots = noPacto.length >= 2 ? (nivelLanzador ? SLOTS.full[nivelLanzador - 1] || [] : []) : noPacto.length === 1 ? SLOTS[noPacto[0].tipo]?.[noPacto[0].L - 1] || [] : [];
    const nb = nv('brujo');
    if (nb) { const [n, l] = PACT[nb - 1]; pactSlots = `${n} de nivel ${l}`; pact = { n, lvl: l }; } else { pactSlots = ''; pact = null; }
    maxSpellLevel = Math.max(0, ...lanzadores.map(maxPropio));
    if (!caster && lanzadores.length) {
      caster = lanzadores[0].tipo; castAbility = lanzadores[0].ab;
      castMod = m[castAbility]; spellDC = 8 + prof + castMod; spellAtk = prof + castMod;
    }
  }

  // Lista de conjuros para la subclase manual
  // (sin clase lanzadora no hay lista: la magia de la especie o de una dote ya sale sola, no abre la lista del Mago)
  const spellList = cl.list || sub?.spellList || (!caster ? null : castAbility === 'INT' ? 'mago' : castAbility === 'SAB' ? 'clerigo' : castAbility === 'CAR' ? 'bardo' : null);

  // PG
  const conM = m.CON;
  const draconicSorc = sub?.id === 'draconica';
  // Multiclase: las otras clases suman el promedio de su dado por nivel (el máximo solo en el nivel 1 de la inicial)
  const hpExtras = extrasMc.reduce((t, x) => t + x.level * (CLASSES[x.classId].hitDie / 2 + 1 + conM) + (x.classId === 'hechicero' && subDeExtra(x)?.id === 'draconica' ? x.level : 0), 0);
  const hpCalc = cl.hitDie + conM + (lvl - 1) * (cl.hitDie / 2 + 1 + conM) + (sp.hpPerLevel || 0) * lvlTotal + (draconicSorc ? lvl : 0) + hpExtras
    + (feats.reduce((t, x) => t + (x.feat?.hpPerLevel || 0), 0) + (bgInfo.feat?.hpPerLevel || 0) + (speciesFeat?.hpPerLevel || 0)) * lvlTotal;
  deTipo(efectos, 'pg').forEach((x) => efDesglose.pg.push([x.label, numEfecto(x.e.n, 1) * (x.e.porNivel ? x.nivel : 1)]));
  const hp = ch.hpOverride ? Number(ch.hpOverride) : hpCalc + dotesFlag('hpFlat') + (Number(bonos.pgNivel) || 0) * lvlTotal + efDesglose.pg.reduce((t, x) => t + x[1], 0);

  // CA
  const ca = ch.customArmor || {};
  const armor = ch.armorId === 'custom'
    ? { name: ca.name || 'Armadura propia', base: Number(ca.base) || 10, dexMax: ca.dexMax === '' || ca.dexMax == null ? 99 : Number(ca.dexMax) }
    : ARMORS[ch.armorId] || ARMORS.ninguna;
  let ac = armor.base + Math.min(m.DES, armor.dexMax === 2 && armor.type === 'Media' && dotesFlag('mediumDex3') ? 3 : armor.dexMax);
  if (ch.armorId === 'ninguna') {
    // Defensa sin armadura: si dos clases la dan, vale solo la de la clase con la que empezaste
    const sinArmadura = [ch.classId, ...extrasMc.map((x) => x.classId)].find((id) => id === 'barbaro' || id === 'monje'
      || (id === 'hechicero' && (id === ch.classId ? draconicSorc : subDeExtra(extrasMc.find((x) => x.classId === id))?.id === 'draconica')));
    if (sinArmadura === 'barbaro') ac = Math.max(ac, 10 + m.DES + m.CON);
    if (sinArmadura === 'monje' && !ch.shield) ac = Math.max(ac, 10 + m.DES + m.SAB);
    if (sinArmadura === 'hechicero') ac = Math.max(ac, 10 + m.DES + m.CAR);
  }
  // Armadura de Mago (13 + DES) solo mejora si no llevas armadura: cuánto subiría la CA (para el modo mazo)
  const acMagoDelta = ch.armorId === 'ninguna' ? Math.max(0, 13 + m.DES - ac) : 0;
  // Escudo: +2, más su bonificador si es mágico (+1, +2 o +3)
  if (ch.shield) ac += 2 + (Math.min(3, Math.max(0, Number(ch.shieldBonus) || 0)));
  // Estilo de combate (Guerrero nv 1, Paladín y Explorador nv 2)
  const daEstilo = (id, L) => fightingStyleLevel(id) && L >= fightingStyleLevel(id);
  const fightingStyle = daEstilo(ch.classId, lvl) || extrasMc.some((x) => daEstilo(x.classId, x.level)) ? ch.fightingStyle || '' : '';
  if (fightingStyle === 'defensa' && ch.armorId !== 'ninguna') ac += 1;
  ac += Number(bonos.ca) || 0;
  deTipo(efectos, 'ca').forEach((x) => {
    const vale = x.e.cuando === 'armadura' ? ch.armorId !== 'ninguna' : x.e.cuando === 'sinArmadura' ? ch.armorId === 'ninguna' : true;
    if (vale) efDesglose.ca.push([x.label, numEfecto(x.e.n, 1)]);
  });
  ac += efDesglose.ca.reduce((t, x) => t + x[1], 0);
  // Los bonos temporales o mágicos a la CA se ajustan en el modo mazo (−1 / +1 / +5)
  if (ch.acOverride !== '' && ch.acOverride != null) ac = Number(ch.acOverride);

  // Aprendiz de Todo (Bardo nv 2): suma media competencia a pruebas sin competencia, también la Iniciativa
  const jack = nv('bardo') >= 2 ? Math.floor(prof / 2) : 0;
  const alertFeat = bgInfo.feat?.initProf || speciesFeat?.initProf || feats.some((x) => x.feat?.initProf);
  deTipo(efectos, 'init').forEach((x) => { const n = numEfecto(x.e.n) + (x.e.prof && !alertFeat ? prof : 0); if (n) efDesglose.init.push([x.label, n]); });
  const initiative = m.DES + (alertFeat ? prof : jack) + (Number(bonos.init) || 0) + efDesglose.init.reduce((t, x) => t + x[1], 0);
  // De dónde sale el bonificador de Iniciativa (para explicarlo en la tirada)
  const initDesglose = [['Destreza', m.DES], ...(alertFeat ? [['Alerta (competencia)', prof]] : jack ? [['Aprendiz de Todo', jack]] : []), ...(Number(bonos.init) ? [[bonos.fuente || 'Otra fuente', Number(bonos.init)]] : []), ...efDesglose.init];

  // Conjuros otorgados por dotes (id -> nombre de la dote)
  const granted = new Map();
  feats.forEach(({ feat, entry }) => {
    if (!feat) return;
    (feat.spells || []).forEach((id) => granted.set(id, feat.name));
    if (feat.spellChoice && entry?.spell) granted.set(entry.spell, feat.name);
  });
  if (bgInfo.feat?.magicInitiate) ['c1', 'c2', 's1'].forEach((k) => { const id = ch.bgSpells?.[k]; if (id) granted.set(id, bgInfo.feat.name); });
  if (speciesFeat?.magicInitiate) ['c1', 'c2', 's1'].forEach((k) => { const id = ch.speciesSpells?.[k]; if (id && !granted.has(id)) granted.set(id, speciesFeat.name); });
  // Conjuros de la especie y del linaje (los de nivel 1+ se lanzan 1 vez gratis por Descanso Largo)
  // Alto elfo: su truco (Prestidigitación) se puede cambiar por otro truco de Mago
  const cambio = lin?.cantripSwap && ch.lineageCantrip && SPELLS.some((x) => x.id === ch.lineageCantrip && x.lvl === 0 && x.cls.includes(lin.cantripSwap)) ? ch.lineageCantrip : null;
  const linSpells = (lin?.spells || []).map(([id, nivel], i) => (i === 0 && cambio ? [cambio, nivel] : [id, nivel]));
  [...(spBase.spells || []), ...linSpells].forEach(([id, nivel]) => {
    if (lvlTotal >= nivel && !granted.has(id)) granted.set(id, linSpells.some((x) => x[0] === id) ? `${spBase.name} · ${lin.name}` : spBase.name);
  });
  // desdeEspacio: el conjuro llega cuando tienes espacios de ese nivel (por ejemplo, las dotes «Adept»)
  const conEspacio = (x) => !(Number(x.e.desdeEspacio) > maxSpellLevel);
  deTipo(efectos, 'conjuro').filter((x) => x.e.modo === 'gratis' && conEspacio(x) && SPELLS.some((s) => s.id === x.e.spell)).forEach((x) => { if (!granted.has(x.e.spell)) granted.set(x.e.spell, x.label); });
  // Invocaciones (y opciones parecidas) que dan un conjuro: no cuentan como preparados.
  // «voluntad» y «sinEspacio» se lanzan sin gastar espacio cuantas veces quieras; «1DL», 1 vez gratis por Descanso Largo.
  // especiales: id -> { fuente, modo } con modo «voluntad» (sin espacio), «rasgo» (lo pagas con el recurso del rasgo:
  // Concentración, Furia, puntos de hechicería, Forma Salvaje…) o «ritual» (solo como ritual)
  const especiales = new Map();
  const sumarEspecial = (id, fuente, modo) => { if (id && !granted.has(id) && !especiales.has(id) && SPELLS.some((s) => s.id === id)) especiales.set(id, { fuente, modo }); };
  elecciones.forEach((x) => x.elegidas.forEach((op) => {
    if (!op.conjuro || !SPELLS.some((s) => s.id === op.conjuro)) return;
    if (op.modoConjuro === '1DL') { if (!granted.has(op.conjuro)) granted.set(op.conjuro, op.name); } else sumarEspecial(op.conjuro, op.name, 'voluntad');
  }));

  deTipo(efectos, 'vel').forEach((x) => efDesglose.vel.push([x.label, numEfecto(x.e.n)]));
  const speed = sp.speed + (nv('monje') >= 2 ? 10 : 0) + (nv('barbaro') >= 5 ? 10 : 0) + dotesFlag('speedBonus') + (Number(bonos.vel) || 0) + efDesglose.vel.reduce((t, x) => t + x[1], 0);
  // Trepar, volar, nadar, excavar: si dos efectos dan la misma, vale la mayor
  const velocidades = {};
  deTipo(efectos, 'velEsp').forEach((x) => {
    const pies = x.e.igualVelocidad ? speed : numEfecto(x.e.n);
    if (x.e.modo && pies > (velocidades[x.e.modo] || 0)) velocidades[x.e.modo] = pies;
  });

  // Habilidades: competencia (las marcadas + las del trasfondo) y Pericia (solo si ya eres competente)
  const profSkills = new Set([...(ch.skills || []), ...bgInfo.skills]);
  // Las que dan los efectos (no cuentan para las que eliges)
  const efSkills = new Set([...deTipo(efectos, 'hab'), ...deTipo(efectos, 'pericia')].map((x) => x.e.skill).filter(esHabilidad));
  efSkills.forEach((x) => profSkills.add(x));
  const expertSkills = new Set((ch.expertise || []).filter((s) => profSkills.has(s)));
  deTipo(efectos, 'pericia').forEach((x) => { if (esHabilidad(x.e.skill)) expertSkills.add(x.e.skill); });
  // Trotamundos Feérico 3: Glamur de Otro Mundo suma SAB (mín. +1) a las pruebas de Carisma
  const exploradorMc = extrasMc.find((x) => x.classId === 'explorador');
  const glamur = ch.classId === 'explorador' ? ch.subclassId === 'trotamundos-feerico' && lvl >= 3 && !ch.useCustomSubclass : !!exploradorMc && subDeExtra(exploradorMc)?.id === 'trotamundos-feerico';
  const bonoGlamur = (ab) => (glamur && ab === 'CAR' ? Math.max(1, m.SAB) : 0);
  const skillBonus = (name) => {
    const ab = SKILLS.find((s) => s[0] === name)?.[1];
    if (!ab) return 0;
    const p = expertSkills.has(name) ? prof * 2 : profSkills.has(name) || dotesFlag('allSkills') ? prof : jack;
    return m[ab] + p + (bonoOrden.includes(name) ? Math.max(1, m.SAB) : 0) + bonoGlamur(ab);
  };
  // El mismo bonificador, explicado por partes: [['Destreza', 3], ['Pericia (competencia ×2)', 4]]
  const skillDesglose = (name) => {
    const ab = SKILLS.find((s) => s[0] === name)?.[1];
    if (!ab) return [];
    const out = [[NOMBRE_CAR[ab], m[ab]]];
    if (expertSkills.has(name)) out.push(['Pericia (competencia ×2)', prof * 2]);
    else if (profSkills.has(name) || dotesFlag('allSkills')) out.push(['Competencia', prof]);
    else if (jack) out.push(['Aprendiz de Todo', jack]);
    if (bonoOrden.includes(name)) out.push(['Orden (Sabiduría)', Math.max(1, m.SAB)]);
    if (bonoGlamur(ab)) out.push(['Glamur de Otro Mundo (Sabiduría)', bonoGlamur(ab)]);
    return out;
  };
  // Cuántas habilidades y pericias le tocan (para guiar al jugador)
  const clSkills = CLASS_SKILLS[ch.classId] || { n: 0, list: [] };
  const featIds = [bgInfo.feat?.id, speciesFeat?.id, ...feats.map((x) => x.feat?.id)].filter(Boolean);
  const contar = (id) => featIds.filter((x) => x === id).length;
  const skillBudget = {
    clase: clSkills.n + (nv('barbaro') >= 3 ? 1 : 0) + (glamur ? 1 : 0) + extrasMc.reduce((t, x) => t + (MC_HABILIDADES[x.classId] || 0), 0),
    especie: ch.speciesId === 'humano' || ch.speciesId === 'elfo' ? 1 : 0,
    dotes: contar('habil') * 3 + contar('experto-habilidades'),
  };
  skillBudget.total = skillBudget.clase + skillBudget.especie + skillBudget.dotes;
  const lp = nv('picaro'), lb = nv('bardo'), le = nv('explorador');
  const expertiseBudget = (lp ? (lp >= 6 ? 4 : 2) : 0)
    + (lb >= 9 ? 4 : lb >= 2 ? 2 : 0)
    + (le >= 9 ? 3 : le >= 2 ? 1 : 0)
    + (nv('mago') >= 2 ? 1 : 0)
    + contar('experto-habilidades');

  // Sentidos y resistencias que siempre tienes
  const senses = [sp.darkvision ? `Visión en la oscuridad ${sp.darkvision} p` : ''].filter(Boolean);
  const resist = [...(sp.resist || [])];
  // Sentidos de los efectos: si ya tienes el mismo, vale el alcance mayor
  deTipo(efectos, 'sentido').forEach((x) => {
    const nombre = String(x.e.texto || '').trim();
    const pies = numEfecto(x.e.n);
    if (!nombre) return;
    const i = senses.findIndex((s) => s.startsWith(nombre));
    if (i < 0) senses.push(`${nombre}${pies ? ` ${pies} p` : ''}`);
    else if (pies > numEfecto(senses[i].slice(nombre.length).replace(/[^\d]/g, ''))) senses[i] = `${nombre} ${pies} p`;
  });
  deTipo(efectos, 'resist').forEach((x) => { const t = String(x.e.texto || '').trim(); if (t && !resist.includes(t)) resist.push(t); });
  const herramientasExtra = [...new Set(deTipo(efectos, 'herr').map((x) => String(x.e.texto || '').trim()).filter(Boolean))];
  const idiomasExtra = [...new Set(deTipo(efectos, 'idioma').map((x) => String(x.e.texto || '').trim()).filter(Boolean))];

  // Salvaciones competentes (clase + dotes + rasgos)
  const saves = new Set(cl.saves);
  feats.forEach(({ feat, entry }) => { if (feat?.saveProf && entry?.abilities?.[0]) saves.add(entry.abilities[0]); });
  if (nv('picaro') >= 15) { saves.add('SAB'); saves.add('CAR'); }
  if (nv('monje') >= 14) ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'].forEach((x) => saves.add(x));
  deTipo(efectos, 'salv').forEach((x) => { if (x.e.ab) saves.add(x.e.ab); });

  const cantripDice = 1 + tier(lvlTotal, [5, 11, 17]);
  // Valores que usan los textos de las cartas. Con multiclase cada clase los calcula con su propio nivel.
  const valsDe = (lvl, classId = ch.classId, ab = castAbility) => {
    const castMod = ab ? m[ab] : 0;
    const spellDC = 8 + prof + castMod;
    const spellAtk = prof + castMod;
    return {
    level: lvl, prof, prof2: prof * 2, spellDC, spellAtk: fmt(spellAtk), castMod: fmt(castMod).replace('+', ''),
    sneak: `${Math.ceil(lvl / 2)}d6`,
    rageDmg: lvl < 9 ? 2 : lvl < 16 ? 3 : 4,
    rages: [2, 2, 3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 6, 6, 6, 6][lvl - 1],
    unarmoredBarb: 10 + m.DES + m.CON, unarmoredMonk: 10 + m.DES + m.SAB,
    martialDie: ['d6', 'd8', 'd10', 'd12'][tier(lvl, [5, 11, 17])],
    bardicDie: ['d6', 'd8', 'd10', 'd12'][tier(lvl, [5, 10, 15])],
    chaUses: Math.max(1, m.CAR),
    secondWind: lvl < 4 ? 2 : lvl < 10 ? 3 : 4,
    layOnHands: 5 * lvl, level5: 5 * lvl, level30: 30 * lvl, prof4: 4 + prof, nivelTotal: lvlTotal,
    favoredFoe: lvl < 5 ? 2 : lvl < 9 ? 3 : lvl < 13 ? 4 : 5,
    breathDC: 8 + m.CON + prof, breathDice: `${1 + tier(lvlTotal, [5, 11, 17])}d10`,
    beams: cantripDice, halfLevelUp: Math.ceil(lvl / 2),
    dcDES: 8 + prof + m.DES, dcSAB: 8 + prof + m.SAB,
    pactSlots,
    dcFUE: 8 + prof + m.FUE, dcCAR: 8 + prof + m.CAR,
    halfLevel: Math.max(1, Math.floor(lvl / 2)),
    brutalDice: lvl >= 17 ? '2d10' : '1d10',
    channel: classId === 'paladin' ? (lvl >= 11 ? 3 : 2) : lvl >= 18 ? 4 : lvl >= 6 ? 3 : 2,
    divineSpark: `${lvl >= 18 ? 4 : lvl >= 13 ? 3 : lvl >= 7 ? 2 : 1}d8 + ${Math.max(0, m.SAB)}`,
    SABn: Math.max(1, m.SAB), CARn: Math.max(1, m.CAR),
    wildShape: lvl >= 17 ? 4 : lvl >= 6 ? 3 : 2,
    landAid: lvl >= 14 ? '4d6' : lvl >= 10 ? '3d6' : '2d6',
    actionSurge: lvl >= 17 ? 2 : 1,
    attacks: lvl >= 20 ? 4 : lvl >= 11 ? 3 : 2,
    indomitable: lvl >= 17 ? 3 : lvl >= 13 ? 2 : 1,
    monkMove: lvl >= 18 ? 30 : lvl >= 14 ? 25 : lvl >= 10 ? 20 : lvl >= 6 ? 15 : 10,
    auraRange: lvl >= 18 ? 30 : 10, auraBonus: Math.max(1, m.CAR),
    metamagic: lvl >= 17 ? 6 : lvl >= 10 ? 4 : 2,
    invocations: lvl >= 18 ? 10 : lvl >= 15 ? 9 : lvl >= 12 ? 8 : lvl >= 9 ? 7 : lvl >= 7 ? 6 : lvl >= 5 ? 5 : lvl >= 2 ? 3 : 1,
    arcanum: lvl >= 17 ? '6 a 9' : lvl >= 15 ? '6 a 8' : lvl >= 13 ? '6 y 7' : '6',
    zealotDice: lvl >= 17 ? 7 : lvl >= 12 ? 6 : lvl >= 6 ? 5 : 4,
    dcMarcial: 8 + prof + Math.max(m.FUE, m.DES),
    supDice: lvl >= 15 ? 6 : lvl >= 7 ? 5 : 4, supDie: lvl >= 18 ? 'd12' : lvl >= 10 ? 'd10' : 'd8',
    psiDice: prof * 2, psiDie: lvl >= 17 ? 'd12' : lvl >= 11 ? 'd10' : lvl >= 5 ? 'd8' : 'd6',
    darkvision: sp.darkvision, breathType: lin?.dmg || 'tu tipo dracónico',
    INTn: Math.max(1, m.INT), masteries: masteryCount(classId, lvl, ch),
    moonCR: Math.max(1, Math.floor(lvl / 3)), moonTemp: 3 * lvl,
    beastHp: 5 * lvl + 5, feyDie: lvl >= 11 ? '1d6' : '1d4',
    healPool: 1 + lvl, wardHp: 2 * lvl + m.INT, portent: lvl >= 14 ? 3 : 2,
    FUE: fmt(m.FUE), DES: fmt(m.DES), CON: fmt(m.CON), INT: fmt(m.INT), SAB: fmt(m.SAB), CAR: fmt(m.CAR),
    };
  };
  const vals = valsDe(lvl);

  // Cuántos trucos y conjuros le tocan, y cuántos eligió (sin contar los que dan dotes o la especie)
  const tablaDe = (id, L, s2) => (SPELLS_KNOWN[id] && CLASSES[id].caster ? SPELLS_KNOWN[id](L) : s2?.caster === 'third' ? SPELLS_KNOWN.tercio(L) : null);
  let tabla = tablaDe(ch.classId, lvl, sub);
  // Multiclase: cada clase prepara sus conjuros como si fuera de una sola clase; aquí se suman los cupos
  const tablasMc = extrasMc.map((x) => ({ clase: x.classId, t: tablaDe(x.classId, x.level, subDeExtra(x)) })).filter((x) => x.t);
  if (tablasMc.length) {
    tabla = tablasMc.reduce((acc, x) => ({ trucos: acc.trucos + (x.t.trucos || 0), preparados: acc.preparados + (x.t.preparados || 0) }), { trucos: tabla?.trucos || 0, preparados: tabla?.preparados || 0 });
  }
  // Efectos que dan más trucos o conjuros preparados
  const cupoTrucos = deTipo(efectos, 'cupo').reduce((t, x) => t + numEfecto(x.e.trucos), 0);
  const cupoPrep = deTipo(efectos, 'cupo').reduce((t, x) => t + numEfecto(x.e.preparados), 0);
  if (tabla && (cupoTrucos || cupoPrep)) tabla = { ...tabla, trucos: Math.max(0, (tabla.trucos || 0) + cupoTrucos), preparados: Math.max(0, (tabla.preparados || 0) + cupoPrep) };
  // Conjuros siempre preparados por la clase o la subclase (cada clase con su propio nivel): no cuentan
  const siempre = new Map();
  // Conjuros que da un rasgo de clase o subclase y que no son «siempre preparados» normales (ver CONJUROS_DE_RASGO)
  const sumarRasgo = (clave, L) => (CONJUROS_DE_RASGO[clave] || []).forEach(([n, id, modo, fuente]) => {
    if (L < n || !SPELLS.some((x) => x.id === id)) return;
    if (modo === 'truco' || modo === 'gratis') { if (!granted.has(id)) granted.set(id, fuente); } else if (modo === 'siempre') { if (!granted.has(id) && !siempre.has(id)) siempre.set(id, fuente); } else sumarEspecial(id, fuente, modo);
  });
  const sumarSiempre = (clave, L, fuente) => (SIEMPRE_PREPARADOS[clave] || []).forEach(([n, ids]) => { if (L >= n) ids.forEach((id) => { if (!granted.has(id) && !siempre.has(id)) siempre.set(id, fuente); }); });
  [{ classId: ch.classId, L: lvl, s: sub, custom: ch.useCustomSubclass }, ...extrasMc.map((x) => ({ classId: x.classId, L: x.level, s: subDeExtra(x) }))].forEach(({ classId, L, s: sc, custom }) => {
    sumarSiempre(`base:${classId}`, L, CLASSES[classId].name);
    sumarRasgo(`base:${classId}`, L);
    if (sc && !custom && L >= 3) {
      sumarSiempre(sc.id, L, sc.name);
      sumarRasgo(sc.id, L);
      if (sc.id === 'tierra' && ch.choices?.terrenoTierra) sumarSiempre(`tierra:${ch.choices.terrenoTierra}`, L, sc.name);
    }
  });
  deTipo(efectos, 'conjuro').filter((x) => ['voluntad', 'rasgo', 'ritual'].includes(x.e.modo) && conEspacio(x)).forEach((x) => sumarEspecial(x.e.spell, x.label, x.e.modo));
  especiales.forEach(({ fuente }, id) => { if (!granted.has(id) && !siempre.has(id)) siempre.set(id, fuente); });
  deTipo(efectos, 'conjuro').filter((x) => !['gratis', 'voluntad', 'rasgo', 'ritual'].includes(x.e.modo) && conEspacio(x) && SPELLS.some((s) => s.id === x.e.spell)).forEach((x) => { if (!granted.has(x.e.spell) && !siempre.has(x.e.spell)) siempre.set(x.e.spell, x.label); });
  // Los conjuros propios (de otros libros) cuentan igual: trucos, libro del mago y preparados
  // Un conjuro propio con el mismo nombre (en español o inglés) que uno que ya tienes no se repite ni cuenta dos veces
  const normN = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const yaTienes = new Set([...(ch.spells || []), ...granted.keys(), ...siempre.keys()].map((id) => SPELLS.find((x) => x.id === id)).filter(Boolean).flatMap((x) => [normN(x.name), normN(x.en)]).filter(Boolean));
  const repetidos = new Set();
  const propiosCustom = (ch.customSpells || []).filter((x) => x?.name?.trim()).filter((x) => {
    const k = normN(x.name);
    if (yaTienes.has(k) || (x.en && yaTienes.has(normN(x.en)))) { repetidos.add(x.id); return false; }
    yaTienes.add(k); return true;
  }).map((x) => ({
    id: x.id, name: x.name.trim(), en: x.en || '', lvl: Math.max(0, Math.min(9, Number(x.lvl) || 0)), school: x.school || '', ritual: !!x.ritual,
    cls: Array.isArray(x.clases) ? x.clases : [], custom: true,
  }));
  const propios = [...(ch.spells || []).filter((id) => !granted.has(id) && !siempre.has(id)).map((id) => SPELLS.find((x) => x.id === id)).filter(Boolean), ...propiosCustom];
  // Clérigo, Druida, Paladín y Mago cambian sus conjuros preparados tras un Descanso Largo:
  // ch.spells es su lista (el libro, en el mago) y ch.prepared los que lleva preparados hoy
  const preparaEnDL = ['clerigo', 'druida', 'paladin', 'mago'].some((id) => nv(id) > 0) && !!tabla;
  const nivelados = propios.filter((x) => x.lvl > 0);
  const preparados = new Set(preparaEnDL && Array.isArray(ch.prepared)
    ? ch.prepared.filter((id) => nivelados.some((x) => x.id === id))
    : preparaEnDL ? nivelados.slice(0, tabla.preparados).map((x) => x.id) : nivelados.map((x) => x.id)); // sin elegir aún: los primeros que caben
  // Sabio de una escuela (subclases de Mago, también las del club): 2 conjuros gratis de esa escuela en nivel 3 y 1 más
  // por cada nivel de espacio nuevo. Suben el límite del libro, pero solo con conjuros de esa escuela.
  const ESC_EN = { Abjuration: 'Abjuración', Conjuration: 'Conjuración', Divination: 'Adivinación', Enchantment: 'Encantamiento', Evocation: 'Evocación', Illusion: 'Ilusión', Necromancy: 'Nigromancia', Transmutation: 'Transmutación' };
  const nvMago = nv('mago');
  const subMago = ch.classId === 'mago' ? sub : extrasMc.filter((x) => x.classId === 'mago').map((x) => subDeExtra(x))[0] || null;
  const rasgoSabio = nvMago >= 3 ? (subMago?.features || subMago?.rasgos || []).find((f) => /^Sabio de la |Savant$/i.test(f.name || '')) : null;
  const escuelaSabio = rasgoSabio ? (rasgoSabio.name.match(/^Sabio de la (\S+)/i)?.[1] || ESC_EN[rasgoSabio.name.replace(/\s*Savant$/i, '')] || '') : '';
  const cupoSabio = escuelaSabio ? 2 + Math.max(0, Math.min(9, Math.ceil(nvMago / 2)) - 2) : 0;
  // Cuáles son los gratis: los primeros de esa escuela que tengas en el libro, hasta el cupo
  const idsSabio = escuelaSabio ? nivelados.filter((x) => (x.cls?.includes('mago') || (x.custom && !x.cls?.length)) && x.school === escuelaSabio).slice(0, cupoSabio).map((x) => x.id) : [];
  const gratisSabio = idsSabio.length;
  const conjurosCuenta = tabla ? {
    trucos: tabla.trucos, preparados: tabla.preparados,
    trucosElegidos: propios.filter((x) => x.lvl === 0).length,
    preparadosElegidos: preparados.size,
    enLista: nivelados.length,
    libro: nvMago ? 4 + 2 * nvMago + gratisSabio : null, // 6 en nivel 1, +2 por nivel (+ los gratis del Sabio)
    sabio: escuelaSabio ? { escuela: escuelaSabio, cupo: cupoSabio, usados: gratisSabio, ids: idsSabio, nombres: idsSabio.map((id) => nivelados.find((x) => x.id === id)?.name || id) } : null,
    preparaEnDL,
  } : null;
  // Características sin tocar: siguen siendo el array estándar por defecto
  const scoresDefault = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'].map((a) => Number(ch.scores?.[a])).join() === '15,14,13,12,10,8';

  // Competencia con armaduras: clase + dotes + Orden Divina Protector
  const armorProf = new Set(ARMOR_PROF[ch.classId] || []);
  extrasMc.forEach((x) => (MC_ARMADURA[x.classId] || []).forEach((a) => armorProf.add(a)));
  if (featIds.includes('acorazado-ligero')) { armorProf.add('Ligera'); armorProf.add('escudo'); }
  if (featIds.includes('acorazado-moderado')) { armorProf.add('Media'); armorProf.add('escudo'); }
  if (featIds.includes('acorazado-pesado')) armorProf.add('Pesada');
  if (elegida('protector')) armorProf.add('Pesada');
  deTipo(efectos, 'armadura').forEach((x) => { if (x.e.a) armorProf.add(x.e.a); });
  // Pericia: el Bardo la gana en nivel 2, pero el Pícaro y el Explorador la conocen desde la lista
  const especieSkills = ch.speciesId === 'elfo' ? ['Perspicacia', 'Percepción', 'Supervivencia'] : ch.speciesId === 'humano' ? null : [];

  // Datos de cada clase (para multiclase): nivel, subclase, valores de sus cartas y su magia
  const clasesMc = [{ classId: ch.classId, cl, level: lvl, sub, principal: true }, ...extrasMc.map((x) => ({ classId: x.classId, cl: CLASSES[x.classId], level: x.level, sub: subDeExtra(x) }))];
  const magiaDe = (id) => lanzadores.find((x) => x.classId === id) || null;
  // Libros de esta partida y lo que el personaje usa de otros libros
  const libros = librosActivos(ch);
  const fueraDeLibros = [];
  const revisar = (nombre, libro, donde) => { if (libro && !libroEn(libro, libros)) fueraDeLibros.push({ nombre, libro, donde }); };
  if (ch.classId === 'propia' || nv('propia')) revisar(cl.propia ? cl.name : CLASSES.propia?.name, CLASSES.propia?.libro, 'clase');
  if (ch.speciesId === 'propia') revisar(sp.name, sp.libro, 'especie');
  if (ch.useCustomSubclass && sub?.propia) revisar(sub.name, sub.libro, 'subclase');
  if (!ch.backgroundId) revisar(bgInfo.name || 'Trasfondo propio', ch.customBg?.libro, 'trasfondo');
  (ch.customCards || []).filter((c) => !cartasInactivas.has(c.id)).forEach((c) => revisar(c.name, c.libro, 'carta'));
  (ch.customSpells || []).forEach((c) => revisar(c.name, c.libro, 'conjuro'));
  // Conjuros que se suman a la lista de tu clase (por ejemplo, los de una marca de dragón)
  const listaExtra = new Set(deTipo(efectos, 'listaExtra').flatMap((x) => x.e.spells || []));
  return { conjurosRepetidos: repetidos, poolPreparar: nivelados, especiales, listaExtra, libros, fueraDeLibros, cartasInactivas, eleccionesEf, velocidades, efectos, efDesglose, efSkills, herramientasExtra, idiomasExtra, siempre, multi, lvlTotal, nv, clasesMc, lanzadores, magiaDe, valsDe, armorProf, especieSkills, preparados, preparaEnDL, conjurosCuenta, scoresDefault, elecciones, elegida, armasMarciales, speciesFeat, lineage: lin, baseScores, profSkills, expertSkills, skillBudget, clSkills, expertiseBudget, jack, senses, resist, fightingStyle, scoreSources, pact, bgInfo, granted, initiative, sp, cl, sub, feats, scores, saves, asiLevels, lvl, m, prof, caster, castAbility, castMod, spellDC, spellAtk, slots, pactSlots, maxSpellLevel, spellList, hp, ac, acMagoDelta, armor, speed, skillBonus, skillDesglose, initDesglose, cantripDice, vals, custom, bonoGlamur };
}

export function fill(text, d) {
  if (!text) return '';
  return String(text)
    // Los valores con signo ya traen su "+": evita mostrar "++5" o "+ -1"
    .replace(/\+\s*\{spellAtk\}/g, '{spellAtk}')
    .replace(/\s*\+\s*\{castMod\}/g, () => fmt(d.castMod))
    .replace(/\{cantrip:(d\d+)\}/g, (_, die) => `${d.cantripDice}${die}`)
    .replace(/\{castMod0\}/g, () => Math.max(0, d.castMod))
    .replace(/\{(\w+)\}/g, (all, k) => (d.vals[k] !== undefined ? d.vals[k] : all))
    // Pulido de números ya rellenados, para que la carta se lea limpia:
    .replace(/(\d+d\d+)\s*\+\s*0(?![\d.,])/g, '$1') // «1d8 + 0» → «1d8»
    .replace(/\+\s*-\s*(\d)/g, '−$1') // «+-1» → «−1»
    .replace(/(^|[^\w.])(\d+) ?\+ ?(\d+) ?[×x] ?(\d+)(?![\w×])/g, (_, p, a, b, c) => `${p}${Number(a) + Number(b) * Number(c)}`) // «4 + 4 × 3» → «16»
    .replace(/(^|[^\w.+−-])(\d+(?: ?\+ ?\d+)+)(?![\w×.]|\s?[×x]\s?\d)/g, (_, p, suma) => `${p}${suma.split('+').reduce((t, n) => t + Number(n), 0)}`) // «CD 13+2» → «CD 15»
    .replace(/\b1((?:<\/b>)?) (criatura|dado|uso|milla|objetivo|aliado|punto|rayo)s\b/g, '1$1 $2')
    .replace(/\b(\d+) (\p{L}+)\(s\)/gu, (_, n, w) => `${n} ${w}${Number(n) === 1 ? '' : 's'}`);
}

// Maestría con armas: cuántas armas pueden usar su maestría según clase y nivel
export function masteryCount(classId, lvl, ch = null) {
  // La dote Maestro de Armas suma una maestría (también a clases sin Maestría)
  const extra = ch ? Object.entries(ch.feats || {}).filter(([nivel, f]) => Number(nivel) <= lvl && f?.id === 'maestro-armas').length : 0;
  return baseMastery(classId, lvl) + extra;
}
function baseMastery(classId, lvl) {
  switch (classId) {
    case 'guerrero': return lvl >= 16 ? 6 : lvl >= 10 ? 5 : lvl >= 4 ? 4 : 3;
    case 'barbaro': return lvl >= 10 ? 4 : lvl >= 4 ? 3 : 2;
    case 'picaro': case 'paladin': case 'explorador': return 2;
    default: return 0;
  }
}
// Armas con maestría elegida (si nunca se eligió, las primeras de la lista)
// Las maestrías se eligen por tipo de arma: no hace falta llevarla (como en la hoja de Shard)
export function masteredIds(ch, lvl) {
  // Multiclase: vale la clase que más maestrías da (cada una con su nivel)
  const n = Math.max(masteryCount(ch.classId, lvl, ch), ...mcLista(ch).filter((x) => x?.classId && x.classId !== ch.classId && Number(x.level) > 0).map((x) => baseMastery(x.classId, Number(x.level))));
  if (!n) return [];
  const existe = (id) => WEAPONS.some((w) => w.id === id) || (ch.customWeapons || []).some((w) => w.id === id && w.mastery);
  const llevadas = [...(ch.weapons || []), ...(ch.customWeapons || []).filter((w) => w.mastery).map((w) => w.id)];
  const elegidas = Array.isArray(ch.masteries) ? ch.masteries.filter(existe) : llevadas;
  return elegidas.slice(0, n);
}
// Armas cuya maestría puede elegir la clase (Bárbaro: solo cuerpo a cuerpo; todas: con competencia)
export function masteryOptions(ch) {
  const propias = (ch.customWeapons || []).filter((w) => w.mastery).map((w) => ({ ...w, custom: true }));
  const marcialMc = mcLista(ch).some((x) => MC_MARCIALES.includes(x?.classId) && Number(x.level) > 0);
  return [...WEAPONS, ...propias].filter((w) => (weaponProficient(ch.classId, w) || (marcialMc && w.cat === 'marcial')) && !(ch.classId === 'barbaro' && w.ranged && !w.thrown));
}

// Recuadro de requisitos al final de la carta
// (se guarda aparte en card.req para que editar el texto de la carta no lo borre)
const featureReq = (name, d) => fill(FEATURE_REQS[slug(name)] || '', d);

// Usos limitados: { n, rest } con n ya calculado
const featureUses = (name, d) => {
  const u = FEATURE_USES[slug(name)];
  if (!u) return null;
  const n = Number(fill(String(u.n), d));
  return n > 0 ? { n, rest: u.rest, ...(u.short ? { short: u.short } : {}) } : null;
};

const ACCION_LARGA = { '1A': 'Acción', BA: 'Acción Adicional', '1R': 'Reacción' };

// Qué dispara cada conjuro de reacción (para avisar que se usa fuera de tu turno)
const CUANDO_CONJURO = {
  escudo: 'cuando un ataque te impacta o te apunta Proyectil Mágico',
  contrahechizo: 'cuando ves a una criatura a 60 pies lanzar un conjuro',
  'represalia-infernal': 'cuando una criatura a 60 pies que ves te daña',
  'caida-pluma': 'cuando tú o criaturas a 60 pies caen',
};
// Rasgos y dotes cuyo texto no empieza por el disparador
const CUANDO_RASGO = {
  'Duelista Defensivo': 'cuando te impacta un ataque cuerpo a cuerpo',
  'Ramas del Árbol': 'cuando una criatura que ves empieza su turno a 30 pies',
  'Augurio Cósmico': 'cuando una criatura a 30 pies hace una tirada de d20',
  'Campo Protector': 'cuando tú o alguien a 30 pies recibe daño',
  'Desviar Ataques': 'cuando un ataque te impacta',
  'Caída Lenta': 'cuando caes',
  'Giro Seductor': 'cuando alguien supera una salvación contra Hechizado o Asustado',
  'Esquiva Sombría': 'cuando una criatura te ataca',
  'Restablecer el Equilibrio': 'cuando alguien a 60 pies va a tirar con Ventaja o Desventaja',
  'Torcer la Suerte': 'cuando otra criatura que ves hace una tirada de d20',
  'Salvaguarda Proyectada': 'cuando una criatura a 30 pies que ves recibe daño',
};
// Disparador de una reacción: el de las tablas o la primera frase «Cuando…/Al recibir…/Si…» de su texto
export function cuandoReaccion(c) {
  if (c.spellId && CUANDO_CONJURO[c.spellId]) return CUANDO_CONJURO[c.spellId];
  if (CUANDO_RASGO[c.name]) return CUANDO_RASGO[c.name];
  // «Reacción cuando…» / «Reacción al…» al inicio (conjuros de libros): se quita «Reacción» y se lee el resto
  const t = String(c.desc || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim().replace(/^Reacci[oó]n\s+(?=(cuando|al)\b)/i, '');
  const pre = String(c.desc || '').replace(/<[^>]+>/g, '').trim().match(/^Reacci[oó]n\s+((?:cuando|al)\b[^:]+):/i);
  if (pre) return pre[1].trim();
  const m = t.match(/(?:^|[.:]\s)((?:cuando|al recibir|al ser|si (?:tú|un|una|alguien|el|la))[^.:;]*?)(?=[,:;.]|$)/i);
  return m ? m[1].charAt(0).toLowerCase() + m[1].slice(1) : '';
}
function spellReq(s) {
  const parts = [];
  // Aunque sea gratis o a voluntad, lanzarlo sigue gastando tu Acción Adicional o tu Reacción
  if (s.t === 'BA' || s.t === '1R') parts.push(`Gasta tu <b>${ACCION_LARGA[s.t]}</b>${s.via || s.lvl === 0 ? ' (aunque sea gratis)' : ''}`);
  if (s.especial === 'rasgo') parts.push(`Lo lanzas como dice <b>${s.siempre}</b>`);
  else if (s.especial === 'ritual') parts.push(`<b>Solo como Ritual</b> (+10 min, sin espacio) · ${s.siempre}`);
  else if (s.lvl === 0 || s.especial === 'voluntad') parts.push(`A voluntad, sin gastar espacio${s.especial ? ` (${s.siempre})` : ''}`);
  else if (s.via) parts.push(`<b>1 vez gratis</b> por Descanso Largo (${s.via}); después, espacio de nivel ${s.lvl}+`);
  else parts.push(`Espacio de nivel ${s.lvl} o superior`);
  if (s.ritual && !s.especial) parts.push('o como Ritual (+10 min, sin espacio)');
  const comp = SPELL_COMPONENTS[s.id] || (s.c ? { c: s.c, m: s.m } : null);
  if (comp) {
    const notas = [];
    if (comp.c.includes('S')) notas.push('una mano libre');
    if (comp.c.includes('M')) notas.push(comp.m || 'foco o bolsa de componentes');
    parts.push(`${comp.c}${notas.length ? ` (${notas.join('; ')})` : ''}`);
  }
  if (/conc/i.test(s.d || '')) parts.push('Concentración');
  return parts.join(' · ');
}

// Concentración: duración del conjuro en rondas (1 min = 10 rondas de 6 s)
export function concDe(dur) {
  const m = String(dur || '').match(/^Conc\.\s*(\d+)\s*(rondas?|min|h|d[ií]as?)/i);
  if (!m) return null;
  const n = Number(m[1]);
  const u = m[2].toLowerCase();
  const rondas = u.startsWith('ronda') ? n : u === 'min' ? n * 10 : u === 'h' ? n * 600 : n * 14400;
  return { dur: `${n} ${u}`, rondas };
}

const subjectBase = (ch, d) => `${d.sp.art}, ${d.cl.art}`;
const artPrompt = (subject) => `${subject}. Estilo: ${ART_STYLE}.`;

// Ataque y daño de un arma según la clase, las características, el estilo y la maestría
export function weaponAttack(ch, d, w0, mastered = masteredIds(ch, d.lvl)) {
  // Armas propias antiguas: si dice "arrojadiza" (sin munición) se lanza con FUE, como la jabalina
  const w = w0.custom && !w0.thrown && /arrojadiza/i.test(w0.props || '') && !/munici/i.test(w0.props || '') ? { ...w0, thrown: true } : w0;
  const monkWeapon = d.nv('monje') > 0 && !w.ranged && (w.cat === 'simple' || w.light) && !w.heavy && !w.two;
  const ab = w.ranged && !w.thrown ? 'DES' : (w.finesse || monkWeapon) ? (d.m.DES >= d.m.FUE ? 'DES' : 'FUE') : 'FUE';
  const prof = weaponProficient(ch.classId, w) || (d.armasMarciales && w.cat === 'marcial') || (d.multi && w.cat === 'marcial' && d.clasesMc.some((x) => !x.principal && MC_MARCIALES.includes(x.classId)));
  const magic = Number(w.bonus) || 0;
  const archery = d.fightingStyle === 'arqueria' && w.ranged && !w.thrown ? 2 : 0;
  const hit = fmt(d.m[ab] + (prof ? d.prof : 0) + magic + archery);
  const desglose = [[NOMBRE_CAR[ab], d.m[ab]], ...(prof ? [['Competencia', d.prof]] : []), ...(magic ? [[`Arma +${magic}`, magic]] : []), ...(archery ? [['Arquería', 2]] : [])];
  // Artes Marciales: el monje usa el dado mayor entre el arma y su dado marcial
  let die = w.dmg;
  if (monkWeapon) {
    const caras = (x) => Number(String(x).split('d')[1]) || 0;
    const md = `1${d.vals.martialDie}`;
    if (caras(md) > caras(die) && /^1d/.test(die)) die = md;
  }
  const dm = d.m[ab] + magic;
  const dmg = `${die}${dm ? fmt(dm) : ''}`;
  const vers = w.vers ? `${w.vers}${dm ? fmt(dm) : ''}` : '';
  const notas = [];
  if (archery) notas.push('<b>Arquería:</b> +2 al ataque (ya incluido).');
  if (d.fightingStyle === 'duelo' && !w.ranged && !w.two) notas.push('<b>Duelo:</b> +2 al daño si es tu única arma en mano.');
  if (d.fightingStyle === 'gran-arma' && !w.ranged && (w.two || w.vers)) notas.push('<b>Armas Grandes:</b> los 1 y 2 del daño cuentan como 3 a dos manos.');
  if (d.fightingStyle === 'arrojadizas' && w.thrown) notas.push('<b>Armas Arrojadizas:</b> +2 al daño al lanzarla.');
  if (d.nv('barbaro') && ab === 'FUE') notas.push(`<b>En Furia:</b> +${d.valsDe(d.nv('barbaro'), 'barbaro').rageDmg} al daño.`);
  if (monkWeapon) notas.push('<b>Artes Marciales:</b> arma de monje; tras atacar, golpe sin armas como BA.');
  if (!prof) notas.push('No eres competente: no sumas tu bonificador de competencia.');
  const hasMastery = mastered.includes(w.id) && w.mastery && MASTERY_TEXT[w.mastery];
  // Texto de la maestría con los números de este personaje
  const cd = 8 + d.m[ab] + d.prof;
  const masteryText = !hasMastery ? '' : w.mastery === 'Topple'
    ? `al impactar, el objetivo hace una salvación de <b>CON CD ${cd}</b> o queda <b>Derribado</b>`
    : w.mastery === 'Graze'
      ? `si fallas, igual haces <b>${Math.max(0, d.m[ab] + magic)}</b> de daño ${w.type || ''} (tu modificador)`
      : MASTERY_TEXT[w.mastery];
  return { w, ab, prof, magic, hit, desglose, dmg, vers, notas, mastery: !!hasMastery, masteryText, cd, die, dm };
}

// Construye el mazo completo a partir del personaje
const TIPOS_DANO = [['necr', 'necrótico'], ['radiante', 'radiante'], ['rad.', 'radiante'], ['psíq', 'psíquico'], ['ácido', 'ácido'], ['acido', 'ácido'], ['contundente', 'contundente'], ['cortante', 'cortante'], ['perforante', 'perforante'], ['frío', 'frío'], ['frio', 'frío'], ['fuego', 'fuego'], ['fuerza', 'fuerza'], ['relámpago', 'relámpago'], ['trueno', 'trueno'], ['veneno', 'veneno'], ['rayo', 'relámpago']];
/** Tipo de daño de una tirada: primero lo que dice la etiqueta de la carta, si no el texto («1d4+1 de fuerza»). */
function tipoDano(etiqueta, texto) {
  const buscar = (t) => { for (const [k, v] of TIPOS_DANO) if (t.startsWith(k)) return v; return ''; };
  const e = String(etiqueta || '').toLowerCase().replace(/^[\s+×\d]+/, '');
  for (const [k, v] of TIPOS_DANO) if (e.includes(k)) return v;
  const t = String(texto || '').toLowerCase();
  const m = t.match(/\d*d\d+(?:\s*[+−-]\s*\d+)?\s+(?:de\s+)?(?:daño\s+)?(?:de\s+)?([a-záéíóúñ.]+)/);
  if (m && buscar(m[1])) return buscar(m[1]);
  const m2 = t.match(/daño (?:de )?([a-záéíóúñ]+)/);
  if (m2 && buscar(m2[1])) return buscar(m2[1]);
  if (/\brayo\b|relámpago/.test(t) && /daño/.test(t)) return '';
  return '';
}

// Formas de usar un arma que cambian el dado o el daño fijo: el jugador elige al preparar el daño
const sumarFijo = (dmg, n) => {
  const m = String(dmg).match(/^(.*?)([+-]\d+)?$/);
  const total = (Number(m[2]) || 0) + n;
  return `${m[1]}${total ? fmt(total) : ''}`;
};
function opcionesArma(a, d, escudo = false) {
  const w = a.w;
  const cuerpo = !w.ranged || w.thrown;
  const duelo = d.fightingStyle === 'duelo' && !w.ranged && !w.two;
  const gwf = d.fightingStyle === 'gran-arma' && !w.ranged;
  const op = [];
  if (a.vers) {
    op.push({ label: 'Una mano', dmg: a.dmg });
    if (duelo) op.push({ label: 'Una mano + Duelo', dmg: sumarFijo(a.dmg, 2), nota: 'sin otra arma en la otra mano' });
    // Con escudo la otra mano está ocupada: la versátil solo se usa a una mano
    if (!escudo) op.push({ label: 'Dos manos', dmg: a.vers, gwf });
  } else {
    op.push({ label: duelo ? 'Normal' : 'Ataque', dmg: a.dmg, gwf: gwf && w.two });
    if (duelo) op.push({ label: 'Duelo (+2)', dmg: sumarFijo(a.dmg, 2), nota: 'sin otra arma en la otra mano' });
  }
  if (w.thrown && d.fightingStyle === 'arrojadizas') op.push({ label: 'Lanzada (+2)', dmg: sumarFijo(a.dmg, 2) });
  // Ataque extra con un arma Ligera: sin el modificador al daño, salvo Combate con Dos Armas (o si es negativo)
  if (w.light && cuerpo !== false) {
    const extra = d.fightingStyle === 'dos-armas' || a.dm < 0 ? a.dmg : a.die;
    op.push({ label: 'Ataque extra (Ligera)', dmg: extra, nota: d.fightingStyle === 'dos-armas' ? 'Combate con Dos Armas: sumas el modificador' : 'sin tu modificador al daño' });
  }
  return op;
}

// ---------- Tipos de daño de un conjuro
// Devuelve { tipo } fijo, { tipos } para elegir (Orbe Cromático, Estallido Hechicero…), { partes } cuando hace
// dos daños distintos (Tormenta de Hielo: contundente + frío) o { azar } si el tipo sale de un dado (Descarga Caótica).
const TD = '(?:ácido|acido|frío|frio|fuego|relámpago|rayo|trueno|veneno|necrótico|necrotico|radiante|psíquico|psiquico|fuerza|contundente|cortante|perforante)';
const normTipo = (t) => ({ acido: 'ácido', frio: 'frío', rayo: 'relámpago', necrotico: 'necrótico', psiquico: 'psíquico' })[t] || t;
const ELEMENTALES = ['ácido', 'frío', 'fuego', 'relámpago', 'trueno', 'veneno'];
const TIPOS_CONJURO = {
  'aliento-dragon': { tipos: ['ácido', 'frío', 'fuego', 'relámpago', 'veneno'] },
  'conjurar-elemental': { tipos: ['relámpago', 'trueno', 'contundente', 'fuego', 'frío'] },
  'escudo-fuego': { tipos: ['fuego', 'frío'] },
  'descarga-caotica': { tipos: ['ácido', 'frío', 'fuego', 'fuerza', 'relámpago', 'veneno', 'psíquico', 'trueno'], azar: 'd8', dmg: '2d8+1d6' },
  'cuchillo-hielo': { partes: [{ dmg: '1d10', tipo: 'perforante' }, { dmg: '2d6', tipo: 'frío' }] },
  'tormenta-radiante': { partes: [{ dmg: '2d10', tipo: 'radiante' }, { dmg: '2d10', tipo: 'trueno' }] },
  'golpe-flamigero': { tipo: 'fuego y radiante' },
};
function listaTipos(trozo) {
  return [...new Set((String(trozo).match(new RegExp(TD, 'g')) || []).map(normTipo))];
}
function analizarDano(id, textoHtml) {
  if (TIPOS_CONJURO[id]) return TIPOS_CONJURO[id];
  const t = String(textoHtml || '').toLowerCase().replace(/\s+/g, ' ');
  const lista = `${TD}(?:\\s*,\\s*(?:de\\s+)?${TD})*(?:\\s+(?:o|y)\\s+(?:de\\s+)?${TD})?`;
  // "N dX de A, B o C" · "N dX radiante o necrótico" · "N dX + M dY de A"
  const pares = [...t.matchAll(new RegExp(`(\\d+d\\d+)(?:\\s*\\+\\s*\\d+(?!\\s*d))?\\s*(?:de\\s+)?(?:daño\\s+)?(?:de\\s+)?(${lista})`, 'g'))]
    .map((m) => ({ dmg: m[1], tipos: listaTipos(m[2]), y: /\sy\s/.test(m[2]) }));
  // Dos daños sumados con tipos distintos → partes
  if (pares.length >= 2 && /\d+d\d+[^.;:]*?\+\s*\d+d\d+/.test(t)) {
    const partes = pares.slice(0, 3).map((x) => (x.tipos.length > 1 && !x.y ? { dmg: x.dmg, tipo: '', tipos: x.tipos } : { dmg: x.dmg, tipo: x.tipos.join(' y ') }));
    if (new Set(partes.map((x) => x.tipo || x.tipos.join())).size > 1) return { partes };
  }
  // "del tipo que elijas (A, B o C)"
  const elige = t.match(/tipo que elijas\s*\(([^)]+)\)/);
  if (elige) return { tipos: listaTipos(elige[1]) };
  const p = pares[0];
  if (!p) return {};
  if (p.tipos.length > 1) return p.y ? { tipo: p.tipos.join(' y ') } : { tipos: p.tipos };
  return { tipo: p.tipos[0] || '' };
}
export { ELEMENTALES };

// Vista de «d» para una clase concreta (multiclase): sus valores, su nivel y su magia
function dDe(d, classId) {
  if (!classId || classId === d.clasesMc[0].classId) return d;
  const x = d.clasesMc.find((c) => c.classId === classId);
  const mg = d.magiaDe(classId);
  const ab = mg?.ab || d.castAbility;
  const castMod = ab ? d.m[ab] : 0;
  return { ...d, lvl: x.level, cl: x.cl, sub: x.sub, castAbility: ab, castMod, spellDC: 8 + d.prof + castMod, spellAtk: d.prof + castMod, vals: d.valsDe(x.level, classId, ab) };
}

export function buildDeck(ch) {
  const d = derive(ch);
  const cards = [];
  const bgName = d.bgInfo.name;
  const subclassName = d.lvl >= 3 ? (ch.useCustomSubclass ? ch.customSubclass.name || 'Subclase' : d.sub?.name || '') : '';

  // 1. Carta de héroe
  const featNames = [d.bgInfo.feat?.name, ...d.feats.filter((x) => x.feat && !x.feat.asi).map((x) => x.feat.name)].filter(Boolean);
  const statCells = Object.entries(d.m).map(([k, v]) => `<div class="hc-stat"><span>${k}</span><b>${fmt(v)}</b></div>`).join('');
  const expertiseOrSkills = [...d.profSkills];
  const skillTxt = expertiseOrSkills.length
    ? expertiseOrSkills.map((s) => `${s} ${fmt(d.skillBonus(s))}`).join(', ')
    : '—';
  const passive = 10 + d.skillBonus('Percepción');
  const slotTxt = d.caster === 'pact'
    ? `<b>Pacto:</b> ${d.pactSlots}`
    : d.slots.length
      ? d.slots.map((n, i) => `<b>Nv${i + 1}:</b> ${'○ '.repeat(n).trim()}`).join(' · ')
      : '';
  const sneak = d.nv('picaro') ? d.valsDe(d.nv('picaro'), 'picaro').sneak : '';
  // Multiclase con brujo y otra clase lanzadora: espacios normales y de pacto, por separado
  const slotTxtMc = d.multi && d.pact && d.slots.length ? `${d.slots.map((n, i) => `<b>Nv${i + 1}:</b> ${'○ '.repeat(n).trim()}`).join(' · ')} · <b>Pacto:</b> ${d.pactSlots}` : slotTxt;
  const magiaMc = d.multi && d.lanzadores.length > 1
    ? d.lanzadores.map((x) => `${CLASSES[x.classId].name}: CD <b>${8 + d.prof + d.m[x.ab]}</b> · Atq. <b>${fmt(d.prof + d.m[x.ab])}</b>`).join(' · ')
    : '';
  const magic = d.caster
    ? `<div class="hc-sec"><b>Magia${magiaMc ? '' : ` (${d.castAbility})`}:</b> ${magiaMc || `CD <b>${d.spellDC}</b> · Atq. <b>${fmt(d.spellAtk)}</b>`}${sneak ? ` · Furtivo <b>${sneak}</b>` : ''}<br>${slotTxtMc}</div>`
    : sneak ? `<div class="hc-sec"><b>Ataque Furtivo:</b> ${sneak}</div>` : '';
  const clasesTxt = d.clasesMc.map((x) => `${x.cl.name} ${x.level}`).join(' / ');
  const dadosGolpe = d.multi ? d.clasesMc.map((x) => `${x.level}d${x.cl.hitDie}`).join(' + ') : `${d.lvl}d${d.cl.hitDie}`;
  cards.push({
    key: 'hero', kind: 'hero', theme: 'hero',
    cost: `NV ${d.lvlTotal}`, costSub: d.multi ? 'Multiclase' : d.cl.name,
    name: ch.name,
    desc: `<div class="hc-grid">${statCells}</div>
      <div class="hc-sec"><b>Inic:</b> ${fmt(d.initiative)} · <b>Comp:</b> +${d.prof} · <b>Perc. pasiva:</b> ${passive} · <b>Vel:</b> ${d.speed} p</div>
      <div class="hc-sec"><b>Habilidades:</b> ${skillTxt}</div>
      ${d.senses.length || d.resist.length ? `<div class="hc-sec">${[d.sp.darkvision ? `<b>Visión osc.:</b> ${d.sp.darkvision} p` : '', d.resist.length ? `<b>Resist.:</b> ${d.resist.join(', ')}` : ''].filter(Boolean).join(' · ')}</div>` : ''}
      <div class="hc-sec"><b>Salvaciones:</b> ${[...d.saves].map((s) => `${s} ${fmt(d.m[s] + d.prof)}`).join(', ')} · <b>DG:</b> ${dadosGolpe} · <b>Armadura:</b> ${d.armor.name}${ch.shield ? ` + escudo${Number(ch.shieldBonus) ? ` +${ch.shieldBonus}` : ''}` : ''}</div>
      ${d.multi ? `<div class="hc-sec"><b>Clases:</b> ${clasesTxt}</div>` : ''}${magic}${featNames.length ? `<div class="hc-sec"><b>Dotes:</b> ${featNames.join(', ')}</div>` : ''}`,
    left: `CA ${d.ac} · ${d.speed}p`, right: `${d.hp} PG`,
    tag: `${d.sp.name}${subclassName ? ' · ' + subclassName : ''}${bgName ? ' · ' + bgName : ''}`,
    prompt: artPrompt(`Retrato heroico de ${ch.name}, ${subjectBase(ch, d)}, de cuerpo entero`),
  });

  // 2. Rasgos de especie
  d.sp.traits.filter((t) => !t.minLevel || d.lvlTotal >= t.minLevel).forEach((t) => cards.push({
    key: `sp_${slug(t.name)}`, kind: 'species', theme: 'species',
    cost: t.cost, costSub: d.sp.name, tag: `Rasgo de ${d.sp.name}${t.tagExtra ? ` · ${t.tagExtra}` : ''}`, name: t.name,
    desc: fill(t.desc, d), req: featureReq(t.name, d), uses: t.uses || featureUses(t.name, d), left: fill(t.left, d), right: fill(t.right, d), passive: t.cost === 'Pasiva',
    prompt: artPrompt(`${d.sp.art}, escena que muestra el rasgo "${t.name}"`),
  }));

  // 2b. Dote de origen del trasfondo
  if (d.bgInfo.feat) {
    const f = { ...d.bgInfo.feat.card, name: d.bgInfo.feat.name };
    cards.push({
      key: `bg_${slug(f.name)}`, kind: 'background', theme: 'custom',
      cost: f.cost, costSub: 'Trasfondo', tag: `Trasfondo${d.bgInfo.name ? ' · ' + d.bgInfo.name : ''}`, name: f.name,
      req: featureReq(f.name, d), uses: f.uses || featureUses(f.name, d), desc: fill(f.desc, d),
      left: fill(f.left, d), right: fill(f.right, d), passive: f.cost === 'Pasiva',
      prompt: artPrompt(`${subjectBase(ch, d)}, con pasado de ${(d.bgInfo.name || 'aventurero').toLowerCase()}`),
    });
  }

  // 2c. Dote de origen del humano (Versátil)
  if (d.speciesFeat) {
    const f = d.speciesFeat;
    cards.push({
      key: `spf_${slug(f.name)}`, kind: 'background', theme: 'custom',
      cost: f.card.cost, costSub: d.sp.name, tag: `Dote de origen · ${d.sp.name} (Versátil)`, name: f.name,
      req: featureReq(f.name, d), uses: f.uses || featureUses(f.name, d), desc: fill(f.card.desc, d),
      left: fill(f.card.left, d), right: fill(f.card.right, d), passive: f.card.cost === 'Pasiva',
      prompt: artPrompt(`${subjectBase(ch, d)}, representando la dote "${f.name}"`),
    });
  }

  // 3. Rasgos de clase
  d.cl.features.filter((f) => f.level <= d.lvl).forEach((f) => cards.push({
    key: `cl_${slug(f.name)}`, kind: 'class', theme: 'class', ...(d.multi ? { clase: ch.classId } : {}),
    cost: f.cost, costSub: d.cl.name, tag: d.multi ? `${d.cl.name} · Nv ${f.level}` : `Rasgo de clase · Nv ${f.level}`, name: f.name,
    desc: fill(f.desc, d), req: featureReq(f.name, d), uses: f.uses || featureUses(f.name, d), left: fill(f.left, d), right: fill(f.right, d), passive: f.cost === 'Pasiva',
    prompt: artPrompt(`${d.cl.art}, usando la habilidad "${f.name}" en plena acción`),
  }));

  // 3b. Elecciones de clase: una carta por cada opción elegida
  d.elecciones.forEach(({ e, elegidas, clase }) => {
    const dx = dDe(d, clase);
    elegidas.forEach((op) => cards.push({
      key: `el_${e.key}_${op.id}`, kind: 'class', theme: 'class', ...(d.multi ? { clase: clase || ch.classId } : {}),
      cost: op.cost, costSub: dx.cl.name, tag: e.titulo, name: op.name,
      desc: fill(op.desc, dx), req: featureReq(op.name, dx), uses: featureUses(op.name, dx), left: e.titulo, right: fill(op.right, dx), passive: op.cost === 'Pasiva',
      prompt: artPrompt(`${dx.cl.art}, usando "${op.name}"`),
    }));
  });

  // 4. Subclase (SRD)
  // Rasgos que mejoran un conjuro (p. ej. Mano de Mago del Embaucador) se escriben en la carta de ese conjuro
  const mergeNotes = {};
  const tieneConjuro = (id) => ch.spells.includes(id) || d.granted.has(id);
  if (d.sub) {
    d.sub.features.filter((f) => f.level <= d.lvl && f.mergeInto && tieneConjuro(f.mergeInto)).forEach((f) => { mergeNotes[f.mergeInto] = f; });
    d.sub.features.filter((f) => f.level <= d.lvl && !(f.mergeInto && tieneConjuro(f.mergeInto))).forEach((f) => cards.push({
      key: `sc_${slug(f.name)}`, kind: 'subclass', theme: 'subclass', ...(d.multi ? { clase: ch.classId } : {}),
      cost: f.cost, costSub: 'Subclase', tag: `${d.sub.name} · Nv ${f.level}`, name: f.name,
      desc: fill(f.desc, d), req: featureReq(f.name, d), uses: f.uses || featureUses(f.name, d), left: fill(f.left, d), right: fill(f.right, d), passive: f.cost === 'Pasiva',
      prompt: artPrompt(`${d.cl.art}, poder de ${d.sub.name}: "${f.name}"`),
    }));
  }

  // 4a. Multiclase: rasgos de las otras clases y sus subclases (cada una con su nivel)
  d.clasesMc.filter((x) => !x.principal).forEach((x) => {
    const dx = dDe(d, x.classId);
    x.cl.features.filter((f) => f.level <= x.level).forEach((f) => {
      // Rasgos repetidos (Ataque Extra, Estilo de Combate…) no se acumulan: queda la carta de la primera clase
      if (cards.some((c) => (c.kind === 'class' || c.kind === 'subclass') && c.name === f.name)) return;
      cards.push({
        key: `cl_${x.classId}_${slug(f.name)}`, kind: 'class', theme: 'class', clase: x.classId,
        cost: f.cost, costSub: x.cl.name, tag: `${x.cl.name} · Nv ${f.level}`, name: f.name,
        desc: fill(f.desc, dx), req: featureReq(f.name, dx), uses: f.uses || featureUses(f.name, dx), left: fill(f.left, dx), right: fill(f.right, dx), passive: f.cost === 'Pasiva',
        prompt: artPrompt(`${x.cl.art}, usando la habilidad "${f.name}" en plena acción`),
      });
    });
    if (x.sub) x.sub.features.filter((f) => f.level <= x.level).forEach((f) => cards.push({
      key: `sc_${x.classId}_${slug(f.name)}`, kind: 'subclass', theme: 'subclass', clase: x.classId,
      cost: f.cost, costSub: 'Subclase', tag: `${x.sub.name} · Nv ${f.level}`, name: f.name,
      desc: fill(f.desc, dx), req: featureReq(f.name, dx), uses: f.uses || featureUses(f.name, dx), left: fill(f.left, dx), right: fill(f.right, dx), passive: f.cost === 'Pasiva',
      prompt: artPrompt(`${x.cl.art}, poder de ${x.sub.name}: "${f.name}"`),
    }));
  });

  // 4b. Dotes de los niveles de mejora
  d.feats.forEach(({ level, feat, entry, etiqueta }) => {
    if (!feat || !feat.card) return;
    const abil = (entry?.abilities || []).find((a) => !Array.isArray(feat.abil) || feat.abil.includes(a)) || (Array.isArray(feat.abil) ? feat.abil.join(' o ') : '');
    const sub = (t) => fill(String(t || '').replace(/\{abil\}/g, abil), d);
    cards.push({
      key: `feat_${feat.id}`, aliases: feat.aliases || [], kind: 'feat', theme: feat.type === 'epic' ? 'subclass' : 'custom',
      cost: feat.card.cost, costSub: feat.type === 'epic' ? 'Don épico' : 'Dote', tag: `Dote · ${etiqueta || `Nivel ${level}`}`, name: feat.name,
      desc: sub(feat.card.desc), req: featureReq(feat.name, d), uses: featureUses(feat.name, d), left: sub(feat.card.left), right: sub(feat.card.right), passive: feat.card.cost === 'Pasiva',
      prompt: artPrompt(`${subjectBase(ch, d)}, representando la dote "${feat.name}"`),
    });
  });

  // 5. Conjuros (elegidos, otorgados por dotes y propios)
  const granted = d.granted;
  const spellIds = [...new Set([...ch.spells, ...granted.keys(), ...d.siempre.keys()])];
  // (los conjuros propios van aparte, en 5b)
  [...spellIds.map((id) => SPELLS.find((s) => s.id === id)).filter(Boolean)
    .map((s) => (granted.has(s.id) ? { ...s, via: granted.get(s.id) } : d.siempre.has(s.id) ? { ...s, siempre: d.siempre.get(s.id), especial: d.especiales.get(s.id)?.modo || '' } : s))]
    // Sin preparar: no van al mazo (el mago conserva sus rituales: Adepto de Rituales)
    .filter((s) => s.via || s.siempre || s.lvl === 0 || !SPELLS.some((x) => x.id === s.id) || d.preparados.has(s.id) || (ch.classId === 'mago' && s.ritual))
    .map((s) => (!s.via && !s.siempre && s.lvl > 0 && d.preparaEnDL && !d.preparados.has(s.id) ? { ...s, sinPreparar: true } : s))
    // Primero los de tu clase; los que vienen de dotes van aparte, al final
    .sort((a, b) => (a.via ? 1 : 0) - (b.via ? 1 : 0) || a.lvl - b.lvl)
    // Multiclase: cada conjuro se lanza con la característica de la clase que lo tiene en su lista
    .map((s) => {
      if (!d.multi || s.via || d.lanzadores.length < 2) return s;
      const lz = d.lanzadores.find((x) => x.list && (s.cls || []).includes(x.list) && (s.lvl === 0 || s.lvl <= (x.tipo === 'pact' ? PACT[x.L - 1][1] : (SLOTS[x.tipo]?.[x.L - 1] || []).length)))
        || d.lanzadores.find((x) => x.list && (s.cls || []).includes(x.list));
      return lz ? { ...s, claseMagia: lz.classId } : s;
    })
    .forEach((s) => cards.push({
      key: `spell_${s.id}`, kind: 'spell', theme: s.via ? 'granted' : s.lvl === 0 ? 'cantrip' : 'spell',
      spellId: s.id, spellLevel: s.lvl, via: s.via || '', ritual: !!s.ritual, conc: concDe(s.d), school: s.school, rango: s.r, ...(s.claseMagia ? { clase: s.claseMagia } : {}),
      cost: mergeNotes[s.id] ? mergeNotes[s.id].cost : s.t, costSub: s.via ? (s.lvl === 0 ? 'Truco' : '1 gratis') : s.especial === 'voluntad' ? 'A voluntad' : s.especial === 'rasgo' ? 'Por rasgo' : s.especial === 'ritual' ? 'Solo ritual' : s.siempre && s.lvl > 0 ? 'Siempre' : s.ritual ? 'Ritual' : s.lvl === 0 ? 'Truco' : `Nivel ${s.lvl}`,
      ...(s.siempre ? { siempre: s.siempre } : {}),
      tag: `${s.lvl === 0 ? 'Truco' : 'Nivel ' + s.lvl} · ${s.sinPreparar ? 'solo ritual' : s.via || (s.siempre ? s.siempre.split(':')[0] : '') || s.school}${s.claseMagia ? ` · ${CLASSES[s.claseMagia].name}` : ''}`, name: s.name, en: s.en || '', sinPreparar: !!s.sinPreparar,
      desc: fill(s.id === 'estallido' && d.elegida('explosion-agonica') ? s.desc.replace('<b>1d10 de fuerza</b>', `<b>1d10${fmt(d.m.CAR)} de fuerza</b> (Explosión Agónica)`) : s.desc, dDe(d, s.claseMagia)) + (mergeNotes[s.id] ? `<br><b>${mergeNotes[s.id].name}:</b> ${fill(mergeNotes[s.id].desc, d).replace(/^Tu <i>[^<]+<\/i> /, 'la mano ')}` : ''), req: spellReq(s), uses: s.via && s.lvl > 0 ? { n: 1, rest: 'DL', label: 'gratis' } : null, left: `${s.r} · ${s.d}`, right: fill(s.id === 'estallido' && d.elegida('explosion-agonica') ? `{beams}× 1d10${fmt(d.m.CAR)}` : s.right, dDe(d, s.claseMagia)),
      ...(mergeNotes[s.id] ? { right: fill(mergeNotes[s.id].right, d), merged: mergeNotes[s.id].name } : {}),
      prompt: artPrompt(`${ch.name}, ${d.sp.art}, lanzando el conjuro "${s.name}" de la escuela de ${s.school}, efectos mágicos visibles`),
    }));

  // 5b. Conjuros propios (de libros que no están cargados): carta y tirada como los demás
  (ch.customSpells || []).filter((s) => s?.name?.trim() && !d.conjurosRepetidos.has(s.id)).forEach((s) => {
    const lvl = Math.max(0, Math.min(9, Number(s.lvl) || 0));
    // Sin preparar no va al mazo (el mago conserva sus rituales, como con los del PHB)
    const sinPreparar = lvl > 0 && d.preparaEnDL && !d.preparados.has(s.id);
    if (sinPreparar && !(ch.classId === 'mago' && s.ritual)) return;
    // Los guardados antes de esta versión traen d (duración) y right (pie derecho) y no tienen «tipo»: su tirada sale del texto
    const dur = String(s.dur ?? s.d ?? '').trim();
    const auto = !s.tipo || s.tipo === 'auto';
    const libro = libroDe(s.libro);
    const dmg = s.dmg && !auto ? fill(String(s.dmg), d) : ''; // admite {castMod}, {prof}…
    const conc = s.conc ? concDe(`Conc. ${dur.replace(/^Conc\.\s*/i, '') || '1 min'}`) : concDe(dur);
    cards.push({
      key: `spell_${s.id}`, kind: 'spell', theme: lvl === 0 ? 'cantrip' : 'spell', custom: true, libro: s.libro || '',
      spellId: s.id, spellLevel: lvl, via: '', ritual: !!s.ritual, conc, school: s.school || '', rango: s.r || '',
      cost: s.t || '1A', costSub: lvl === 0 ? 'Truco' : s.ritual ? 'Ritual' : `Nivel ${lvl}`,
      tag: `${lvl === 0 ? 'Truco' : 'Nivel ' + lvl} · ${sinPreparar ? 'solo ritual' : libro?.abrev || s.school || 'propio'}`, name: s.name.trim(), en: s.en || '', sinPreparar,
      // Requisitos como en los conjuros del PHB: acción, espacio, ritual, componentes y concentración
      desc: fill(s.desc || '', d), req: spellReq({ id: s.id, t: s.t || '1A', lvl, ritual: !!s.ritual, c: s.c || '', m: s.m || '', d: s.conc || /^conc/i.test(dur) ? 'Conc.' : '' }), uses: null,
      left: [s.r, s.conc && !/^Conc/i.test(dur) ? `Conc. ${dur || '1 min'}` : dur].filter(Boolean).join(' · '),
      right: auto ? fill(s.right || '', d) : dmg ? `${dmg}${s.tipoDano ? ` ${s.tipoDano}` : ''}` : s.tipo === 'salvacion' ? `CD ${d.spellDC}` : fill(s.right || '', d),
      ...(auto ? {} : { conjuroPropio: { tipo: s.tipo, salva: s.salva || 'DES', dmg, tipoDano: s.tipoDano || '' } }),
      prompt: artPrompt(`${ch.name}, ${d.sp.art}, lanzando el conjuro "${s.name}", efectos mágicos visibles`),
    });
  });

  // 6. Armas (de la lista y propias)
  const mastered = masteredIds(ch, d.lvl);
  const weapons = [
    ...ch.weapons.map((id) => WEAPONS.find((w) => w.id === id)).filter(Boolean),
    ...(ch.customWeapons || []).map((w) => ({ ...w, custom: true })),
  ];
  const ataques = weapons.map((w) => weaponAttack(ch, d, w, mastered));
  ataques.forEach((a) => {
    const { w } = a;
    const mastery = a.mastery ? `<br><b>Maestría ${w.mastery}:</b> ${a.masteryText}.` : '';
    const notas = a.notas.length ? `<br>${a.notas.join('<br>')}` : '';
    const extra = w.notes ? `<br>${w.notes}` : '';
    cards.push({
      key: `wpn_${w.id}`, kind: 'weapon', theme: 'weapon', en: w.en || '', rango: `${w.props || ''}${/alcance/i.test(w.props || '') ? '' : ''}`, aDistancia: !!(w.ranged && !w.thrown),
      cost: '1A', costSub: 'Ataque', tag: `Arma${a.magic ? ` +${a.magic}` : ''}${w.cat ? ` ${w.cat}` : w.custom ? ' propia' : ''}${w.type ? ` · ${w.type}` : ''}`, name: w.name,
      desc: `Ataque <b>${a.hit}</b> (${a.ab}${a.prof ? '' : ', sin competencia'}) · Daño <b>${a.dmg}</b>${w.type ? ` ${w.type}` : ''}${a.vers ? (ch.shield ? ' (con escudo, solo a una mano)' : ` (<b>${a.vers}</b> a dos manos)`) : ''}${ch.shield && w.two ? ' <b>A dos manos:</b> no puedes usarla mientras lleves escudo.' : ''}.${w.props ? `<br><i>${w.props}.</i>` : ''}${mastery}${notas}${extra}`,
      req: a.mastery ? `Para usar ${w.mastery} debes atacar con esta arma.` : '',
      left: a.mastery ? `Maestría: ${w.mastery}` : (w.props || '').split(',')[0] || 'Arma', right: `${a.hit} · ${a.dmg}`,
      prompt: artPrompt(`${w.name} ornamentada sobre una mesa de taller arcano, detalle de metal y cuero`),
    });
  });

  // 6b. Liga de Aventureros (si el personaje juega con esas reglas): origen, poción y beneficios por rango
  cartasLiga(ch).forEach((c) => cards.push(c));

  // 7. Cartas personalizadas
  // (las dotes del club asignadas a una mejora que aún no alcanzas no salen) · sin texto: muestra sus efectos en palabras
  ch.customCards.filter((c) => !d.cartasInactivas.has(c.id)).forEach((c) => cards.push({
    key: `custom_${c.id}`, kind: 'custom', theme: 'custom', ...c, costSub: libroDe(c.libro)?.abrev || '', tag: c.tag,
    name: fill(c.name, d), desc: fill(c.desc || textoEfectosCarta(c, d), d), req: fill(c.req || (c.requisito?.nivel ? `Requiere nivel ${c.requisito.nivel}+` : ''), d), uses: c.usesN ? { n: c.usesN, rest: c.usesRest || 'DL' } : null, left: fill(c.left, d), right: fill(c.right, d),
    prompt: artPrompt(`${subjectBase(ch, d)}, representando "${c.name}"`),
  }));

  // Tiradas que usa el personaje (para el modo mazo): armas, sin armas y magia
  const rolls = [];
  ataques.forEach((a) => {
    const escudo = !!ch.shield;
    const op = opcionesArma(a, d, escudo);
    rolls.push({ key: `wpn_${a.w.id}`, grupo: 'Armas', name: a.w.name, hit: a.hit, desglose: a.desglose, dmg: a.dmg + (a.vers && !escudo ? ` / ${a.vers}` : ''), tipo: a.w.type || '',
      opciones: op.length > 1 ? op : undefined, gwf: op.length === 1 && op[0].gwf ? true : undefined,
      nota: [a.mastery ? `Maestría ${a.w.mastery}${a.w.mastery === 'Topple' ? ` (salv. CON CD ${a.cd})` : ''}` : '',
        a.vers ? (escudo ? 'solo a una mano (llevas escudo)' : 'una mano / dos manos') : '',
        escudo && a.w.two ? 'a dos manos: quítate el escudo para usarla' : '',
        a.prof ? '' : 'sin competencia'].filter(Boolean).join(' · ') });
  });
  if (d.nv('monje')) {
    const ab = d.m.DES >= d.m.FUE ? 'DES' : 'FUE';
    rolls.push({ grupo: 'Armas', name: 'Golpe sin armas', hit: fmt(d.m[ab] + d.prof), dmg: `1${d.valsDe(d.nv('monje'), 'monje').martialDie}${d.m[ab] ? fmt(d.m[ab]) : ''}`, tipo: 'contundente', nota: 'Artes Marciales' });
  } else {
    if (d.fightingStyle === 'sin-armas') rolls.push({ grupo: 'Armas', name: 'Golpe sin armas', hit: fmt(d.m.FUE + d.prof), dmg: `1d6${fmt(d.m.FUE)} / 1d8${fmt(d.m.FUE)}`, tipo: 'contundente', nota: 'Combate sin Armas (1d8 con las manos libres)',
      opciones: [{ label: 'Algo en las manos', dmg: `1d6${fmt(d.m.FUE)}` }, { label: 'Manos libres', dmg: `1d8${fmt(d.m.FUE)}` }] });
    else rolls.push({ grupo: 'Armas', name: 'Golpe sin armas', hit: fmt(d.m.FUE + d.prof), dmg: `${Math.max(0, 1 + d.m.FUE)}`, tipo: 'contundente', nota: `puñetazo o patada (1 ${fmt(d.m.FUE)} FUE)` });
  }
  if (d.nv('barbaro')) rolls.push({ key: ch.classId === 'barbaro' ? 'cl_furia' : 'cl_barbaro_furia', grupo: 'Extras al impactar', name: 'Furia', hit: 'en Furia', dmg: `+${d.valsDe(d.nv('barbaro'), 'barbaro').rageDmg}`, tipo: '', nota: 'ataques con Fuerza (armas cuerpo a cuerpo, arrojadas o sin armas)' });
  if (d.bonoGlamur('CAR')) rolls.push({ key: ch.classId === 'explorador' ? 'sc_golpes-temibles' : 'sc_explorador_golpes-temibles', grupo: 'Extras al impactar', name: 'Golpes Temibles', hit: '1 vez por turno', dmg: `+${d.valsDe(d.nv('explorador'), 'explorador').feyDie}`, tipo: 'psíquico', nota: 'con un arma; 1 vez por turno a cada criatura' });
  if (d.nv('picaro')) rolls.push({ key: ch.classId === 'picaro' ? 'cl_ataque-furtivo' : 'cl_picaro_ataque-furtivo', grupo: 'Extras al impactar', name: 'Ataque Furtivo', hit: '1 vez por turno', dmg: `+${d.valsDe(d.nv('picaro'), 'picaro').sneak}`, tipo: '', nota: 'con Ventaja o aliado a 5 pies' });
  const desgloseDe = (dx) => [[NOMBRE_CAR[dx.castAbility] || dx.castAbility, dx.castMod], ['Competencia', dx.prof]];
  const desgloseConjuro = desgloseDe(d);
  cards.filter((c) => c.kind === 'spell' && !(ch.hidden || []).includes(c.key)).forEach((c) => {
    const dS = dDe(d, c.clase);
    if (c.conjuroPropio) {
      // Conjuro propio: la tirada sale de lo que el jugador marcó (ataque, salvación o curación)
      const cp = c.conjuroPropio;
      if (cp.tipo === 'utilidad') return;
      const accion = { '1A': '', BA: 'Acción Adicional', '1R': 'Reacción' }[c.cost] ?? c.cost;
      const coste = c.spellLevel === 0 ? accion : [`Nv ${c.spellLevel}+`, accion].filter(Boolean).join(' · ');
      if (cp.tipo === 'curacion') { rolls.push({ key: c.key, nivel: c.spellLevel, coste, grupo: 'Curación', name: c.name, hit: 'sin tirada', dmg: cp.dmg, tipo: 'PG', nota: '' }); return; }
      rolls.push({ key: c.key, nivel: c.spellLevel, coste, grupo: c.spellLevel === 0 ? 'Trucos' : 'Conjuros', name: c.name,
        hit: cp.tipo === 'ataque' ? fmt(dS.spellAtk) : `salv. ${cp.salva} CD ${dS.spellDC}`, dmg: cp.dmg, tipo: cp.tipoDano, efecto: cp.dmg ? '' : 'ver carta', nota: '' });
      return;
    }
    const texto = String(c.desc || '').replace(/<[^>]+>/g, ' ');
    const dados = String(c.right || '').match(/\d*d\d+(?:\s*[+−-]\s*\d+(?![\d\s]*d))?/);
    if (c.spellId === 'impacto-certero') {
      rolls.push({ key: c.key, grupo: 'Trucos', name: c.name, hit: fmt(d.prof + dS.castMod), dmg: `dado del arma ${fmt(dS.castMod)}`, tipo: 'radiante o del arma', nota: 'ataque con arma usando INT' });
      return;
    }
    const ataque = /ataques? (?:cuerpo a cuerpo |a distancia )?de conjuro/i.test(texto) || /con ataque\s*\+/i.test(texto) || /(?:^|[\s(:.])ataque\s*[+−-]\s*\d/i.test(texto);
    const salvM = texto.match(/salvaci[oó]n de (FUE|DES|CON|INT|SAB|CAR|fuerza|destreza|constituci[oó]n|inteligencia|sabidur[ií]a|carisma)\b/i);
    const salv = salvM && [salvM[0], ({ fuerza: 'FUE', destreza: 'DES', constitución: 'CON', constitucion: 'CON', inteligencia: 'INT', sabiduría: 'SAB', sabiduria: 'SAB', carisma: 'CAR' })[salvM[1].toLowerCase()] || salvM[1]];
    const right = String(c.right || '').trim();
    // Coste corto: el grupo ya dice si es a voluntad o gasta espacio; solo se avisa lo que cambia
    const sp = SPELLS.find((x) => x.id === c.spellId);
    const accion = sp ? ({ '1A': 'Acción', BA: 'Acción Adicional', '1R': 'Reacción' }[sp.t] || sp.t) : '';
    const accionCorta = accion === 'Acción' ? '' : accion;
    const coste = c.spellLevel === 0
      ? accionCorta
      : [c.via ? `gratis 1/DL o Nv ${c.spellLevel}` : `Nv ${c.spellLevel}+`, accionCorta].filter(Boolean).join(' · ');
    const hit = ataque ? fmt(dS.spellAtk) : salv ? `salv. ${salv[1].toUpperCase().slice(0, 3)} CD ${dS.spellDC}` : '';
    const nota = c.via || '';
    // Sin dados de daño: conjuros de control o apoyo (Risa de Tasha, Perdición, Fuego Feérico, Bendición…)
    const esPenal = /^[−-]/.test(right);
    const an = analizarDano(c.spellId, texto);
    const extraDano = /^\+/.test(right) && !!dados && !/PG|CA\b/.test(right) && (!!tipoDano(right.replace(dados[0], ''), '') || /impact|golpe|daño/i.test(texto) || !!an.tipos || (!!an.tipo && an.tipo !== 'PG'));
    if (!dados || esPenal || (/^\+/.test(right) && !extraDano)) {
      if (!hit && !/^[+−-]/.test(right)) return; // utilidad pura (Detectar Magia, Luz…): solo en su carta
      rolls.push({ key: c.key, nivel: c.spellLevel, coste, grupo: c.spellLevel === 0 ? 'Trucos' : 'Conjuros', name: c.name,
        hit: hit || 'sin tirada', dmg: '', efecto: /^CD\b/.test(right) || !right ? ((String(c.desc || '').match(/<b>(?!CD)([A-ZÁÉÍÓÚÑ][^<]{2,18})<\/b>/) || [])[1] || 'ver carta') : right, tipo: '', nota });
      return;
    }
    const tipo = an.tipos?.length > 1 ? '' : an.tipo || tipoDano(right.replace(dados[0], ''), texto);
    // Conjuros que curan: van en su propio grupo, sin tirada de ataque
    const temp = /PG temporales/i.test(texto) && !/da[ñn]o/i.test(texto);
    if (temp || (/recuperan?\s*(<b>)?\s*(\d|todos)/i.test(texto) && !/da[ñn]o/i.test(texto))) {
      rolls.push({ key: c.key, nivel: c.spellLevel, coste, grupo: 'Curación', name: c.name, hit: 'sin tirada', dmg: dados[0].replace(/\s+/g, ''), tipo: temp ? 'PG temporales' : 'PG', nota: [String(c.left || '').split(' · ')[0], c.via || ''].filter(Boolean).join(' · ') });
      return;
    }
    // Varios proyectiles o rayos (Proyectil Mágico, Rayo Abrasador, Estallido Sobrenatural): cada uno tira su propio dado
    // Dos dados posibles según el objetivo (Doblar por los Difuntos: d8 ileso / d12 herido)
    const alt = right.match(/^(\d+)d(\d+)\s*\/\s*(\d*)d(\d+)/);
    const opcionesConjuro = alt ? [
      { label: 'Ileso', dmg: `${alt[1]}d${alt[2]}` },
      { label: 'Herido', dmg: `${alt[3] || alt[1]}d${alt[4]}` },
    ] : undefined;
    const multi = right.match(/^(\d+)\s*×/);
    const veces = multi ? Number(multi[1]) : 1;
    const nombreVez = /dardo/i.test(texto) ? 'Dardo' : /rayo/i.test(texto) ? 'Rayo' : 'Proyectil';
    rolls.push({
      key: c.key, nivel: c.spellLevel, coste,
      grupo: extraDano ? 'Extras al impactar' : c.spellLevel === 0 ? 'Trucos' : 'Conjuros', name: c.name,
      hit: hit || (extraDano ? 'al impactar' : 'automático'),
      dmg: an.partes ? an.partes.map((x) => x.dmg).join('+') : (extraDano ? '+' : '') + (an.dmg || dados[0].replace(/\s+/g, '')), tipo: an.partes ? an.partes.map((x) => x.tipo || 'a elegir').join(' + ') : tipo, nota,
      tipos: an.tipos?.length > 1 ? an.tipos : undefined, partes: an.partes, tipoAzar: an.azar,
      veces: veces > 1 ? veces : undefined, nombreVez: veces > 1 ? nombreVez : undefined, opciones: opcionesConjuro,
    });
  });

  // Cambios hechos a mano sobre cartas generadas (sus marcadores {…} se siguen recalculando)
  const overrides = ch.overrides || {};
  cards.forEach((c) => {
    const o = overrides[c.key];
    if (!o) return;
    ['name', 'cost', 'tag', 'desc', 'req', 'left', 'right'].forEach((f) => {
      if (o[f] != null && o[f] !== '') c[f] = fill(o[f], d);
    });
    if (o.usesN !== undefined && o.usesN !== '') c.uses = Number(o.usesN) > 0 ? { n: Number(o.usesN), rest: o.usesRest || 'DL' } : null;
    c.edited = true;
  });

  // Libro de cada carta (lo cargado de base es del PHB 2024) y usos que dependen de la competencia o un modificador
  const libroPropia = CLASSES.propia?.libro || '';
  cards.forEach((c) => {
    if (c.kind === 'hero' || c.kind === 'liga') c.libro = '';
    else if (c.kind === 'custom' || (c.kind === 'spell' && c.custom)) c.libro = c.libro || '';
    else if (c.kind === 'species') c.libro = d.sp.propia ? d.sp.libro || '' : 'phb';
    else if (c.kind === 'class') c.libro = (c.clase || ch.classId) === 'propia' ? libroPropia : 'phb';
    else if (c.kind === 'subclass') c.libro = c.clase && c.clase !== ch.classId ? (c.clase === 'propia' ? libroPropia : 'phb') : d.sub?.propia ? d.sub.libro || '' : ch.classId === 'propia' ? libroPropia : 'phb';
    else c.libro = c.libro || 'phb';
    c.fueraDeLibros = !!c.libro && !libroEn(c.libro, d.libros);
    if (c.uses && typeof c.uses.n === 'string') c.uses = usosDe(c.uses, d);
    // De otro libro: qué se puede sugerir con los datos (nunca texto del libro) y dónde leer el resto
    if (c.libro && c.libro !== 'phb' && c.kind !== 'spell') {
      c.sugerencia = sugerenciaCarta(c, d, paginaCarta(c, ch, d)); // con {spellDC}… para que se recalcule al usarla
      c.sugerenciaVista = fill(c.sugerencia, d);
      if (!String(c.desc || '').replace(/<[^>]+>/g, '').trim()) c.sinTexto = c.sugerenciaVista;
    }
  });
  const hidden = ch.hidden || [];
  cards.forEach((c) => { c.hidden = hidden.includes(c.key); });
  // Rasgos de libros que reemplazan uno de la clase (p. ej. Death Coil reemplaza a Imposición de Manos): esa carta no sale
  const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const reemplazados = new Set(deTipo(d.efectos, 'reemplaza').map((x) => norm(x.e.texto)).filter(Boolean));
  if (reemplazados.size) {
    const fuera = new Set(cards.filter((c) => (c.kind === 'class' || c.kind === 'subclass') && reemplazados.has(norm(c.name))).map((c) => c.key));
    for (let i = cards.length - 1; i >= 0; i--) if (fuera.has(cards[i].key)) cards.splice(i, 1);
    for (let i = rolls.length - 1; i >= 0; i--) if (fuera.has(rolls[i].key)) rolls.splice(i, 1);
  }
  // Reacciones: se usan también fuera de tu turno (1 por ronda; vuelve al empezar tu turno)
  cards.forEach((c) => { if (/^1R\b/.test(String(c.cost || ''))) c.reaccion = { cuando: cuandoReaccion(c) }; });
  // Ataques de conjuro: explicar el bonificador (característica de lanzamiento + competencia)
  if (d.caster) rolls.forEach((r) => {
    if (r.desglose || (r.grupo !== 'Trucos' && r.grupo !== 'Conjuros')) return;
    const dx = dDe(d, cards.find((c) => c.key === r.key)?.clase);
    if (r.hit === fmt(dx.spellAtk)) r.desglose = desgloseDe(dx);
  });
  rolls.forEach((r) => { if (r.key && /impacto-certero/.test(r.key) && !r.desglose) r.desglose = desgloseConjuro; });
  return { d, cards, rolls };
}

// Detecta cartas personalizadas que repiten una carta que la página ya genera
const norm = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\(.*?\)/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
export function duplicatedCustoms(ch, cards) {
  const generadas = cards.filter((c) => c.kind !== 'custom');
  const nombres = generadas.flatMap((c) => [c.name, ...(c.aliases || []), c.merged || ''].filter(Boolean).map((n) => ({ n: norm(n), card: c })));
  const res = {};
  (ch.customCards || []).forEach((cc) => {
    const n = norm(cc.name);
    if (n.length < 4) return;
    const hit = nombres.find((x) => x.n.length >= 4 && (n.includes(x.n) || x.n.includes(n)));
    if (hit) res[cc.id] = hit.card.name;
  });
  return res;
}

// Resumen en texto plano de todo lo calculado (para comparar con la hoja de Shard, D&D Beyond, etc.)
export function resumenTexto(ch) {
  const { d, cards, rolls } = buildDeck(ch);
  const limpio = (t) => String(t || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&rarr;/g, '→').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const L = [];
  const titulo = (t) => { L.push(''); L.push(`== ${t.toUpperCase()} ==`); };
  const sub = d.lvl >= 3 ? (ch.useCustomSubclass ? ch.customSubclass?.name : d.sub?.name) : '';
  const nombres = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };

  L.push(`${ch.name}`);
  L.push(d.multi
    ? `${d.sp.name} · Nivel ${d.lvlTotal} (multiclase: ${d.clasesMc.map((x) => `${x.cl.name} ${x.level}${x.principal ? (sub ? ` · ${sub}` : '') : x.sub ? ` · ${x.sub.name}` : ''}`).join(' / ')}) · Trasfondo: ${d.bgInfo.name || '—'}`
    : `${d.sp.name} · ${d.cl.name} nivel ${d.lvl}${sub ? ` (${sub})` : ''} · Trasfondo: ${d.bgInfo.name || '—'}`);
  if (d.lineage) L.push(`${d.sp.lineageLabel || 'Linaje'}: ${d.lineage.name}`);
  const librosTxt = librosUsadosTexto(cards, d);
  if (librosTxt) L.push(`Libros: ${librosTxt}`);
  if (d.speciesFeat) L.push(`Dote de especie (Versátil): ${d.speciesFeat.name}`);
  d.elecciones.forEach(({ e, elegidas, cuantas }) => L.push(`${e.titulo}${e.unica ? '' : ` (${elegidas.length}/${cuantas})`}: ${elegidas.map((x) => x.name).join(', ') || '—'}`));
  L.push(`Exportado desde Zazu · Taller de cartas · ${new Date().toLocaleString('es')}`);

  titulo('Combate');
  L.push(`CA ${d.ac} (${d.armor.name}${ch.shield ? ` + escudo${Number(ch.shieldBonus) ? ` +${ch.shieldBonus}` : ''}` : ''}${d.fightingStyle === 'defensa' ? ' + Defensa' : ''}${ch.acOverride !== '' && ch.acOverride != null ? ', escrita a mano' : ''})`);
  L.push(`Puntos de Golpe ${d.hp}${ch.hpOverride ? ' (escritos a mano)' : ' (calculados)'} · Dados de golpe ${d.multi ? d.clasesMc.map((x) => `${x.level}d${x.cl.hitDie}`).join(' + ') : `${d.lvl}d${d.cl.hitDie}`}`);
  L.push(`Iniciativa ${fmt(d.initiative)} · Velocidad ${d.speed} pies · Tamaño ${d.sp.size} · Competencia +${d.prof}`);
  if (d.senses.length) L.push(`Sentidos: ${d.senses.join(', ')}`);
  if (d.resist.length) L.push(`Resistencias: ${d.resist.join(', ')}`);
  if (Object.keys(d.velocidades || {}).length) L.push(`Otras velocidades: ${Object.entries(d.velocidades).map(([m, p]) => `${m} ${p} pies`).join(', ')}`);
  const herr = [d.bgInfo.tool ? `${d.bgInfo.tool} (trasfondo)` : '', ...(d.herramientasExtra || [])].filter(Boolean);
  if (herr.length) L.push(`Herramientas: ${herr.join(', ')}`);
  if (d.idiomasExtra?.length) L.push(`Idiomas extra: ${d.idiomasExtra.join(', ')}`);

  // Lo que siempre tienes (para recordarlo cuando te lanzan algo)
  const pasivas = cards.filter((c) => !c.hidden && ['species', 'class', 'subclass', 'background', 'feat', 'custom', 'liga'].includes(c.kind) && (!c.cost || c.cost === 'Pasiva'));
  if (pasivas.length) {
    titulo('Siempre activo');
    pasivas.forEach((c) => L.push(`- ${c.name}${[c.right, c.left].map(limpio).filter((x) => x && !/^siempre activo$/i.test(x)).length ? `: ${[c.right, c.left].map(limpio).filter((x) => x && !/^siempre activo$/i.test(x)).join(' · ')}` : ''}`));
  }

  titulo('Características');
  ABILITIES_ORDEN.forEach((a) => {
    const fuentes = (d.scoreSources[a] || []).map((x) => `+${x.n} ${x.label}`).join(', ');
    L.push(`${a} ${String(d.scores[a]).padStart(2)} (${fmt(d.m[a])})  base ${d.baseScores[a]}${fuentes ? ` · ${fuentes}` : ''}  — ${nombres[a]}`);
  });
  if (d.scoresDefault) L.push('¡OJO! Son los valores por defecto (15, 14, 13, 12, 10, 8): copia los de tu hoja en el paso 3.');
  L.push(`(Los números ${ch.scoresAre === 'total' ? 'se copiaron como totales de la hoja' : 'se escribieron como base sin bonos'}.)`);

  titulo('Salvaciones');
  const vSalv = ventajasEnSalvaciones(cards);
  L.push(ABILITIES_ORDEN.map((a) => `${a} ${fmt(d.m[a] + (d.saves.has(a) ? d.prof : 0))}${d.saves.has(a) ? '*' : ''}${vSalv.porCar[a].auto.length ? ' (V)' : ''}`).join('  '));
  L.push(`(* = competente${ABILITIES_ORDEN.some((a) => vSalv.porCar[a].auto.length) ? ' · (V) = con Ventaja siempre' : ''})`);
  lineasVentajaSalv(vSalv).forEach((x) => L.push(`- ${x}`));

  titulo('Habilidades');
  SKILLS.forEach(([n, ab]) => {
    const marca = d.expertSkills.has(n) ? '**' : d.profSkills.has(n) ? '* ' : '  ';
    const origen = d.bgInfo.skills.includes(n) ? ' (trasfondo)' : '';
    L.push(`${marca} ${fmt(d.skillBonus(n)).padStart(3)} ${n} / ${SKILLS_EN[n]} (${ab})${origen}`);
  });
  L.push('(* = competente, ** = pericia)');
  L.push(`Pasivas: Percepción ${10 + d.skillBonus('Percepción')} · Perspicacia ${10 + d.skillBonus('Perspicacia')} · Investigación ${10 + d.skillBonus('Investigación')}`);

  titulo('Tiradas');
  if (masteryCount(ch.classId, d.lvl, ch)) L.push(`Maestrías (${masteryCount(ch.classId, d.lvl, ch)}): ${masteredIds(ch, d.lvl).map((id) => { const w = WEAPONS.find((x) => x.id === id) || (ch.customWeapons || []).find((x) => x.id === id) || { name: id }; return `${w.name} (${w.mastery || '—'})${ch.weapons.includes(id) || (ch.customWeapons || []).some((x) => x.id === id) ? '' : ' [no la llevas]'}`; }).join(', ') || '—'}`);
  rolls.forEach((r) => L.push(`${r.grupo}: ${r.name} · golpe ${r.hit} · daño ${r.dmg}${r.tipo ? ` ${r.tipo}` : ''}${r.nota ? ` · ${r.nota}` : ''}`));

  if (d.caster) {
    titulo('Magia');
    L.push(`Característica ${d.castAbility} · CD ${d.spellDC} · Ataque de conjuro ${fmt(d.spellAtk)}`);
    if (d.caster === 'pact') L.push(`Espacios de pacto: ${d.pactSlots}`);
    else if (d.slots.length) L.push(`Espacios: ${d.slots.map((n, i) => `nivel ${i + 1}: ${n}`).join(' · ')}`);
    if (d.conjurosCuenta) {
      const k = d.conjurosCuenta;
      L.push(`Trucos: ${k.trucosElegidos} de ${k.trucos} · Conjuros preparados: ${k.preparadosElegidos} de ${k.preparados}${k.libro ? ` · Libro de conjuros: ${k.enLista} de ${k.libro}` : ''} (sin contar los de dotes y especie)`);
    }
  }
  const conjuros = cards.filter((c) => c.kind === 'spell');
  if (conjuros.length) {
    titulo('Conjuros');
    conjuros.forEach((c) => L.push(`${c.spellLevel === 0 ? 'Truco' : `Nv ${c.spellLevel}`} · ${c.name}${c.en ? ` / ${c.en}` : ''}${c.via ? ` (por ${c.via})` : ''}${c.sinPreparar ? ' [solo ritual]' : ''}${c.hidden ? ' [oculta]' : ''}`));
    const sinPrep = (ch.spells || []).filter((id) => !d.preparados.has(id)).map((id) => SPELLS.find((x) => x.id === id)).filter((x) => x && x.lvl > 0 && !(ch.classId === 'mago' && x.ritual));
    if (sinPrep.length) L.push(`En tu lista, sin preparar hoy: ${sinPrep.map((x) => `${x.name} / ${x.en}`).join(', ')}`);
  }

  // Dotes de otros libros (cartas del club) elegidas como dote de origen o en una mejora
  const cartaClub = (id) => (String(id || '').startsWith('club:') ? (ch.customCards || []).find((c) => `club:${c.id}` === id) : null);
  const origenClub = !ch.backgroundId ? cartaClub(ch.customBg?.feat) : null;
  const conLibro = (c) => `${c.name}${libroDe(c.libro)?.abrev ? ` · ${libroDe(c.libro).abrev}` : ''}`;
  if (d.bgInfo.feat || origenClub || d.speciesFeat || d.feats.some((x) => x.feat || cartaClub(x.entry?.id))) {
    titulo('Dotes');
    if (d.bgInfo.feat) L.push(`Origen: ${d.bgInfo.feat.name} (trasfondo)`);
    else if (origenClub) L.push(`Origen: ${conLibro(origenClub)} (trasfondo)`);
    if (d.speciesFeat) L.push(`Origen: ${d.speciesFeat.name} (especie)`);
    d.feats.forEach(({ level, entry, etiqueta }) => { const cc = cartaClub(entry?.id); if (cc) L.push(`${etiqueta || `Nivel ${level}`}: ${conLibro(cc)}`); });
    d.feats.forEach(({ level, feat, entry, etiqueta }) => { if (feat) L.push(`${etiqueta || `Nivel ${level}`}: ${feat.name}${entry?.abilities?.filter(Boolean).length ? ` (+1 ${entry.abilities.filter(Boolean).join(', +1 ')})` : ''}${entry?.spell ? ` · conjuro ${entry.spell}` : ''}`); });
  }

  titulo('Rasgos y cartas');
  cards.filter((c) => c.kind !== 'hero' && c.kind !== 'spell').forEach((c) => {
    const usos = c.uses ? ` · usos ${c.uses.n} por ${c.uses.rest === 'DC' ? 'descanso corto' : c.uses.rest === 'T' ? 'temporada' : 'descanso largo'}${c.uses.short ? ` (recupera ${c.uses.short} en corto)` : ''}` : '';
    const pies = [c.left, c.right].map(limpio).filter(Boolean).join(' | ');
    L.push(`- ${c.name} [${c.tag || c.kind}] · ${COSTE_TXT[c.cost] || c.cost || 'Pasiva'}${usos}${c.libro && c.libro !== 'phb' ? ` · ${libroDe(c.libro)?.abrev || c.libro}${c.pagina ? ` pág. ${c.pagina}` : ''}` : ''}${c.hidden ? ' [oculta]' : ''}`);
    L.push(`    ${limpio(c.desc || c.sinTexto)}`);
    if (pies) L.push(`    (${pies})`);
  });

  return L.join('\n') + '\n';
}
const ABILITIES_ORDEN = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
const COSTE_TXT = { '1A': 'Acción', BA: 'Acción adicional', '1R': 'Reacción', Gratis: 'Gratis', Pasiva: 'Pasiva', '1/Turno': '1 por turno' };

// Todas las dotes del personaje, con su origen (PHB y de otros libros): para la ficha
export function dotesDelPersonaje(ch, d) {
  const cartaClub = (id) => (String(id || '').startsWith('club:') ? (ch.customCards || []).find((c) => `club:${c.id}` === id) : null);
  const conLibro = (c) => `${c.name}${libroDe(c.libro)?.abrev ? ` · ${libroDe(c.libro).abrev}` : ''}`;
  const l = [];
  const origenClub = !ch.backgroundId ? cartaClub(ch.customBg?.feat) : null;
  if (d.bgInfo.feat) l.push(`${d.bgInfo.feat.name} (origen)`);
  else if (origenClub) l.push(`${conLibro(origenClub)} (origen)`);
  if (d.speciesFeat) l.push(`${d.speciesFeat.name} (especie)`);
  d.feats.forEach(({ level, feat, entry }) => {
    const cc = cartaClub(entry?.id);
    if (feat) l.push(`${feat.name} (nv ${level})`);
    else if (cc) l.push(`${conLibro(cc)} (nv ${level})`);
  });
  return l;
}

// Ventajas en tiradas de salvación que te dan tus propias cartas (especie, clase, subclase, dotes, libros…).
// Lee el texto de cada carta, así sirve también para las del club. Devuelve, por característica, las que
// aplican siempre (auto) y las que dependen de algo (cond: contra una condición, en Furia, para Concentración…),
// y aparte las que no nombran característica (general: contra Asustado, salvaciones de muerte…).
const AB_SALV = [['FUE', /\b(fuerza|fue)\b/], ['DES', /\b(destreza|des)\b/], ['CON', /\b(constituci[oó]n|con)\b/], ['INT', /\b(inteligencia|int)\b/], ['SAB', /\b(sabidur[ií]a|sab)\b/], ['CAR', /\b(carisma|car)\b/]];
export function ventajasEnSalvaciones(cards) {
  const porCar = Object.fromEntries(AB_SALV.map(([a]) => [a, { auto: [], cond: [] }]));
  const general = [];
  (cards || []).filter((c) => !c.hidden && !['spell', 'weapon', 'hero'].includes(c.kind)).forEach((c) => {
    const texto = String(c.desc || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
    texto.split(/(?<=[.;])\s+/).forEach((frase) => {
      const f = frase.toLowerCase();
      // «Ventaja» propia en salvaciones (no «Desventaja», ni la que das a otras criaturas)
      if (!/(^|[^a-zñ])ventaja/.test(f) || !/salvaci/.test(f)) return;
      const iV = f.search(/(^|[^a-zñ])ventaja/);
      if (/criaturas?|objetivo|enemigos|aliados|montura/.test(f.slice(0, iV + 1)) || /(^|[^a-zñ])ventaja (en (ataques|pruebas de carisma)|contra criaturas)/.test(f) && !/salvaci/.test(f.slice(iV, iV + 40))) return;
      const tramo = f.slice(iV, iV + 140);
      const abs = AB_SALV.filter(([, re]) => re.test(tramo.split(/[.;]/)[0])).map(([a]) => a);
      // Rasgos que se activan (Furia…) solo valen mientras están activos
      const activa = c.cost && !/^pasiva$/i.test(c.cost) ? `con ${c.name} activa` : '';
      const m = tramo.match(/(para (?:evitar|mantener)[^,;.]*|contra [^,;.]*?(?= y |[,;.]|$)|mientras [^,;.]*|durante [^,;.]*|de muerte)/);
      const cuando = m ? m[1].replace(/^de muerte$/, 'en las de muerte') : activa;
      const ya = (l) => l.some((x) => x.fuente === c.name && x.cuando === cuando);
      if (!abs.length) { if (cuando && !ya(general)) general.push({ fuente: c.name, cuando }); return; }
      abs.forEach((a) => { if (cuando) { if (!ya(porCar[a].cond)) porCar[a].cond.push({ fuente: c.name, cuando }); } else if (!porCar[a].auto.includes(c.name)) porCar[a].auto.push(c.name); });
    });
  });
  return { porCar, general };
}

// Las ventajas en salvaciones en frases cortas (para la ficha y el resumen)
const NOMBRE_SALV = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };
const yLista = (l) => l.join(', ').replace(/, ([^,]+)$/, ' y $1');
export function lineasVentajaSalv(v) {
  const porFuente = {};
  Object.entries(v.porCar).forEach(([a, x]) => x.auto.forEach((f) => { (porFuente[f] = porFuente[f] || []).push(NOMBRE_SALV[a]); }));
  return [
    ...Object.entries(porFuente).map(([f, abs]) => `Ventaja en salvaciones de ${yLista(abs)}: ${f}`),
    ...Object.entries(v.porCar).flatMap(([a, x]) => x.cond.map((c) => `Ventaja en salvaciones de ${NOMBRE_SALV[a]} ${c.cuando}: ${c.fuente}`)),
    ...v.general.map((c) => `Ventaja en salvaciones ${c.cuando}: ${c.fuente}`),
  ];
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\armarAuto.js
// «Armar automáticamente»: con la especie y la clase (y si se quiere, el trasfondo) arma un personaje de nivel 1
// completo y jugable según el Manual del Jugador 2024: compra de 27 puntos ordenada para la clase, un trasfondo que
// sube su característica principal, habilidades, pericias, elecciones de clase, equipo, maestrías, conjuros e idiomas.
// Después revisa con pendientesDe y completa lo que falte. Sin React: se prueba solo (pruebas/cartas).
import { newCharacter, buildDeck, masteryCount } from './dndCalc';
import { pendientesDe } from './revisar';
import { SPECIES, BACKGROUNDS, SPELLS, SKILLS, WEAPONS } from '../datos/dndData';
import { CLASSES, CLASS_SKILLS } from '../datos/dndClases';

// Características por importancia (la primera recibe 15, luego 14, 13, 12, 10 y 8)
const PRIORIDAD = {
  barbaro: ['FUE', 'CON', 'DES', 'SAB', 'CAR', 'INT'], bardo: ['CAR', 'DES', 'CON', 'SAB', 'INT', 'FUE'],
  clerigo: ['SAB', 'CON', 'FUE', 'DES', 'CAR', 'INT'], druida: ['SAB', 'CON', 'DES', 'INT', 'CAR', 'FUE'],
  explorador: ['DES', 'SAB', 'CON', 'FUE', 'INT', 'CAR'], guerrero: ['FUE', 'CON', 'DES', 'SAB', 'CAR', 'INT'],
  monje: ['DES', 'SAB', 'CON', 'FUE', 'INT', 'CAR'], paladin: ['FUE', 'CAR', 'CON', 'SAB', 'DES', 'INT'],
  picaro: ['DES', 'CON', 'SAB', 'INT', 'CAR', 'FUE'], hechicero: ['CAR', 'CON', 'DES', 'SAB', 'INT', 'FUE'],
  brujo: ['CAR', 'CON', 'DES', 'SAB', 'INT', 'FUE'], mago: ['INT', 'CON', 'DES', 'SAB', 'CAR', 'FUE'],
};
const COMPRA = [15, 14, 13, 12, 10, 8];
// El trasfondo que mejor le va a cada clase (sube su característica principal)
export const TRASFONDO_DE = {
  barbaro: 'soldado', bardo: 'artista', clerigo: 'acolito', druida: 'guia', explorador: 'vagabundo', guerrero: 'soldado',
  monje: 'marinero', paladin: 'noble', picaro: 'criminal', hechicero: 'charlatan', brujo: 'ermitano', mago: 'sabio',
};
// Habilidades preferidas (las de la clase, en este orden; si sobran lugares, cualquiera)
const HABILIDADES = {
  barbaro: ['Percepción', 'Atletismo', 'Supervivencia', 'Intimidación'], bardo: ['Persuasión', 'Engaño', 'Perspicacia', 'Percepción', 'Interpretación'],
  clerigo: ['Perspicacia', 'Medicina', 'Persuasión', 'Religión'], druida: ['Percepción', 'Naturaleza', 'Medicina', 'Supervivencia'],
  explorador: ['Percepción', 'Sigilo', 'Supervivencia', 'Naturaleza', 'Investigación'], guerrero: ['Atletismo', 'Percepción', 'Intimidación', 'Supervivencia'],
  monje: ['Acrobacias', 'Perspicacia', 'Sigilo', 'Atletismo'], paladin: ['Atletismo', 'Persuasión', 'Perspicacia', 'Intimidación'],
  picaro: ['Sigilo', 'Percepción', 'Acrobacias', 'Investigación', 'Engaño', 'Perspicacia', 'Juego de Manos'],
  hechicero: ['Arcanos', 'Persuasión', 'Perspicacia', 'Intimidación'], brujo: ['Engaño', 'Arcanos', 'Intimidación', 'Investigación'],
  mago: ['Arcanos', 'Investigación', 'Historia', 'Perspicacia'],
};
const PERICIA = ['Sigilo', 'Percepción', 'Persuasión', 'Engaño', 'Acrobacias', 'Investigación', 'Supervivencia'];
// Equipo de partida: armadura, escudo y armas (en orden: las primeras reciben la maestría)
const EQUIPO = {
  barbaro: { armor: 'ninguna', weapons: ['gran-hacha', 'jabalina', 'hacha-mano'] },
  bardo: { armor: 'cuero', weapons: ['estoque', 'daga'] },
  clerigo: { armor: 'mallas', shield: true, weapons: ['maza', 'ballesta-ligera'] },
  druida: { armor: 'cuero', shield: true, weapons: ['baston', 'honda'] },
  explorador: { armor: 'tachonado', weapons: ['arco-largo', 'espada-corta', 'daga'] },
  guerrero: { armor: 'mallas', shield: true, weapons: ['espada-larga', 'jabalina', 'ballesta-ligera'], estilo: 'defensa' },
  monje: { armor: 'ninguna', weapons: ['lanza', 'dardo'] },
  paladin: { armor: 'mallas', shield: true, weapons: ['espada-larga', 'jabalina'] },
  picaro: { armor: 'cuero', weapons: ['estoque', 'arco-corto', 'daga'] },
  hechicero: { armor: 'ninguna', weapons: ['daga', 'ballesta-ligera'] },
  brujo: { armor: 'cuero', weapons: ['daga', 'ballesta-ligera'] },
  mago: { armor: 'ninguna', weapons: ['baston', 'daga'] },
};
// Elecciones de clase preferidas (si no está, la primera que se pueda)
const ELECCION = { ordenDivina: ['protector'], ordenPrimigenia: ['guardian', 'mago'], invocaciones: ['armadura-sombras', 'explosion-agonica', 'estallido-repulsor'] };
// Conjuros preferidos por lista (trucos y de nivel 1); si no alcanzan, cualquiera de la lista
const CONJUROS = {
  bardo: [['burla-cruel', 'mano-mago', 'luz', 'mensaje'], ['palabra-curativa', 'dormir', 'risa-horrible', 'hechizar-persona', 'onda-atronadora']],
  clerigo: [['llama-sagrada', 'orientacion', 'taumaturgia', 'luz'], ['palabra-curativa', 'bendicion', 'escudo-fe', 'rayo-guia', 'curar-heridas', 'orden-imperiosa']],
  druida: [['latigo-espinas', 'producir-llama', 'orientacion', 'artesania-druidica'], ['enmaranar', 'palabra-curativa', 'curar-heridas', 'fuego-feerico', 'nube-niebla']],
  hechicero: [['descarga-fuego', 'rayo-escarcha', 'mano-mago', 'mensaje', 'luz'], ['proyectil-magico', 'escudo', 'manos-ardientes', 'dormir']],
  brujo: [['estallido', 'guarda-cuchillas', 'mano-mago', 'mensaje'], ['maleficio', 'armadura-agathys', 'retirada-expeditiva', 'hechizar-persona']],
  mago: [['rayo-escarcha', 'descarga-fuego', 'mano-mago', 'luz', 'mensaje'], ['proyectil-magico', 'escudo', 'armadura-mago', 'dormir', 'manos-ardientes', 'detectar-magia', 'caida-pluma', 'identificar']],
  paladin: [[], ['bendicion', 'curar-heridas', 'favor-divino', 'heroismo', 'escudo-fe', 'orden-imperiosa']],
  explorador: [[], ['marca-cazador', 'curar-heridas', 'enmaranar', 'golpe-atrapador', 'alarma']],
};
const LINAJE = { elfo: { mago: 'alto', hechicero: 'alto', brujo: 'drow', picaro: 'drow' }, gnomo: { mago: 'bosque' }, tiflin: { brujo: 'infernal' } };
const IDIOMAS = { elfo: 'Élfico', enano: 'Enano', mediano: 'Mediano', gnomo: 'Gnomo', orco: 'Orco', goliat: 'Gigante', draconido: 'Dracónico', tiflin: 'Infernal', aasimar: 'Celestial' };
const IDIOMAS_COMUNES = ['Élfico', 'Enano', 'Mediano', 'Gnomo', 'Goblin', 'Orco', 'Dracónico'];
const SILABAS = [['Ka', 'Mi', 'To', 'Lu', 'Ar', 'Ve', 'Sa', 'Ny', 'Bra', 'Eli', 'Dor', 'Ze'], ['ra', 'len', 'vin', 'dor', 'li', 'mar', 'ris', 'then', 'go', 'wen', 'bas', 'ka'], ['', 'a', 'el', 'on', 'is', 'ia', 'or', 'ar']];

const elegir = (lista, n, ya = []) => { const out = []; for (const x of lista) { if (out.length >= n) break; if (!ya.includes(x) && !out.includes(x)) out.push(x); } return out; };
export function nombreAlAzar(azar = Math.random) {
  const s = (l) => l[Math.floor(azar() * l.length)];
  return `${s(SILABAS[0])}${s(SILABAS[1])}${s(SILABAS[2])}`;
}
// Conjuros de una lista y nivel (preferidos primero)
function deLista(lista, lvl, preferidos = []) {
  const todos = SPELLS.filter((x) => x.lvl === lvl && (x.cls || []).includes(lista)).map((x) => x.id);
  return [...preferidos.filter((id) => todos.includes(id)), ...todos.filter((id) => !preferidos.includes(id))];
}

/**
 * Personaje de nivel 1 listo para jugar.
 * @returns { ch, pendientes } · pendientes: lo que no se pudo completar solo (normalmente, nada)
 */
export function armarAutomatico({ speciesId, classId, backgroundId = '', lineage = '', nombre = '', azar = Math.random } = {}) {
  if (!SPECIES[speciesId] || !CLASSES[classId]) throw new Error('Elige una especie y una clase.');
  const bg = BACKGROUNDS[backgroundId] ? backgroundId : TRASFONDO_DE[classId] || 'soldado';
  const prio = PRIORIDAD[classId] || PRIORIDAD.guerrero;
  const scores = Object.fromEntries(prio.map((a, i) => [a, COMPRA[i]]));
  const enBg = prio.filter((a) => BACKGROUNDS[bg].abilities.includes(a));
  const sp = SPECIES[speciesId];
  const lins = sp.lineages ? Object.keys(sp.lineages) : [];
  const lin = lins.includes(lineage) ? lineage : lins.includes(LINAJE[speciesId]?.[classId]) ? LINAJE[speciesId][classId] : lins[0] || '';
  const eq = EQUIPO[classId] || EQUIPO.guerrero;
  const mental = prio.find((a) => ['INT', 'SAB', 'CAR'].includes(a));
  let ch = {
    ...newCharacter(),
    name: (nombre || '').trim() || nombreAlAzar(azar),
    speciesId, classId, level: 1, subclassId: '', lineage: lin,
    lineageAbility: CLASSES[classId].castAbility || mental,
    speciesFeat: speciesId === 'humano' ? 'alerta' : '',
    backgroundId: bg, bgBonus: { mode: '2-1', plus2: enBg[0] || '', plus1: enBg[1] || '' },
    scoreMethod: 'compra', scoresAre: 'base', scores, libros: [], useCustomSubclass: false,
    armorId: eq.armor, shield: !!eq.shield, weapons: [...eq.weapons], fightingStyle: eq.estilo || '',
    skills: [...BACKGROUNDS[bg].skills], expertise: [], choices: {}, elecEf: {}, spells: [],
    idiomas: [...new Set([IDIOMAS[speciesId], ...IDIOMAS_COMUNES].filter(Boolean))],
    autoArmado: true,
  };
  ch.masteries = ch.weapons.slice(0, masteryCount(classId, 1, ch));

  for (let vuelta = 0; vuelta < 12; vuelta++) {
    const { d } = buildDeck(ch);
    const cambio = {};
    // Elecciones de clase (Orden Divina, invocaciones…)
    (d.elecciones || []).filter((x) => x.elegidas.length < x.cuantas).forEach((x) => {
      const libres = x.opciones.filter((op) => !op.bloqueo).map((op) => op.id);
      const ya = x.elegidas.map((op) => op.id);
      const toma = [...ya, ...elegir([...(ELECCION[x.e.key] || []).filter((id) => libres.includes(id)), ...libres], x.cuantas - ya.length, ya)];
      cambio.choices = { ...(cambio.choices || ch.choices || {}), [x.e.key]: x.e.unica ? toma[0] : toma };
    });
    // Lo que dan rasgos y dotes (un tipo de daño, una habilidad…): la primera opción
    const ef = (d.eleccionesEf || []).filter((x) => !x.valor && Array.isArray(x.opciones) && x.opciones.length);
    if (ef.length) cambio.elecEf = { ...(ch.elecEf || {}), ...Object.fromEntries(ef.map((x) => [x.clave, x.opciones[0][0]])) };
    // Habilidades: las del trasfondo más las que dé el presupuesto (clase, especie, Hábil)
    const bgSk = d.bgInfo?.skills || [];
    const propias = (ch.skills || []).filter((x) => !bgSk.includes(x));
    const faltan = (d.skillBudget?.total || 0) - propias.length;
    if (faltan > 0) {
      const deClase = CLASS_SKILLS[classId]?.list || [];
      const orden = [...(HABILIDADES[classId] || []).filter((x) => deClase.includes(x)), ...deClase, ...SKILLS.map(([n]) => n)];
      cambio.skills = [...ch.skills, ...elegir(orden, faltan, [...ch.skills, ...(d.especieSkills || [])])];
    }
    const skillsYa = cambio.skills || ch.skills;
    if (d.expertiseBudget && (ch.expertise || []).length < d.expertiseBudget) {
      cambio.expertise = [...(ch.expertise || []), ...elegir([...PERICIA, ...skillsYa].filter((x) => skillsYa.includes(x)), d.expertiseBudget - (ch.expertise || []).length, ch.expertise || [])];
    }
    // Conjuros de la clase: trucos, preparados y el libro del mago
    const cc = d.conjurosCuenta;
    const lista = CLASSES[classId].list;
    if (cc && lista) {
      const pref = CONJUROS[classId] || [[], []];
      const ya = ch.spells || [];
      const nivel0 = ya.filter((id) => SPELLS.find((s) => s.id === id)?.lvl === 0);
      const nivel1 = ya.filter((id) => (SPELLS.find((s) => s.id === id)?.lvl || 0) > 0);
      const otrosYa = [...Object.values(ch.bgSpells || {}), ...Object.values(ch.speciesSpells || {})];
      const trucos = cc.trucos > cc.trucosElegidos ? elegir(deLista(lista, 0, pref[0]), cc.trucos - cc.trucosElegidos, [...nivel0, ...otrosYa]) : [];
      const cuantos1 = cc.libro ? Math.max(0, cc.libro - cc.enLista) : Math.max(0, cc.preparados - cc.preparadosElegidos);
      const de1 = cuantos1 ? elegir(deLista(lista, 1, pref[1]), cuantos1, [...nivel1, ...otrosYa]) : [];
      if (trucos.length || de1.length) cambio.spells = [...ya, ...trucos, ...de1];
      // El mago prepara del libro: los primeros de su lista preferida
      if (cc.libro) {
        const libro = [...nivel1, ...de1];
        const prep = Array.isArray(ch.prepared) ? ch.prepared : [];
        if (prep.length < cc.preparados) cambio.prepared = [...prep, ...elegir(libro, cc.preparados - prep.length, prep)];
      }
    }
    // Iniciado en la Magia (del trasfondo o de la dote de humano): 2 trucos y un conjuro de nivel 1 de su lista
    const iniciado = (feat, campo) => {
      if (!feat?.magicInitiate) return;
      const actual = ch[campo] || {};
      if (actual.c1 && actual.c2 && actual.s1) return;
      const pref = CONJUROS[feat.magicInitiate] || [[], []];
      // Distintos de los que ya tiene por su clase (si no, ocuparían dos lugares con el mismo conjuro)
      const evitar = [...(cambio.spells || ch.spells || []), ...Object.values(cambio.bgSpells || ch.bgSpells || {}), ...Object.values(cambio.speciesSpells || ch.speciesSpells || {})];
      const [c1, c2] = deLista(feat.magicInitiate, 0, pref[0]).filter((id) => !evitar.includes(id));
      const [s1] = deLista(feat.magicInitiate, 1, pref[1]).filter((id) => !evitar.includes(id));
      cambio[campo] = { c1: actual.c1 || c1 || '', c2: actual.c2 || c2 || '', s1: actual.s1 || s1 || '' };
    };
    iniciado(d.bgInfo?.feat, 'bgSpells');
    iniciado(d.speciesFeat, 'speciesSpells');
    // Idiomas
    if ((d.idiomasElegidos || []).length < (d.idiomasCuantos || 0)) cambio.idiomas = [...new Set([...(ch.idiomas || []), ...IDIOMAS_COMUNES, 'Común de Signos', 'Primordial', 'Silvano'])];
    if (!Object.keys(cambio).length) break;
    ch = { ...ch, ...cambio };
  }
  // Armadura que no puede llevar (sin competencia o sin la Fuerza mínima): la mejor que sí
  {
    const { d } = buildDeck(ch);
    const prof = d.armorProf || new Set();
    if (ch.shield && !prof.has('escudo')) ch = { ...ch, shield: false };
    if (ch.armorId === 'mallas' && (!prof.has('Pesada') || Number(d.scores?.FUE) < 13)) ch = { ...ch, armorId: prof.has('Media') ? 'escamas' : prof.has('Ligera') ? 'tachonado' : 'ninguna' };
    if (ch.armorId === 'escamas' && Number(d.scores?.DES) >= 16 && prof.has('Ligera')) ch = { ...ch, armorId: 'tachonado' };
  }
  // Solo armas que existen (por si cambia la lista)
  ch = { ...ch, weapons: ch.weapons.filter((id) => WEAPONS.some((w) => w.id === id)) };
  const { d } = buildDeck(ch);
  return { ch, pendientes: pendientesDe(ch, d).map(([t]) => t) };
}
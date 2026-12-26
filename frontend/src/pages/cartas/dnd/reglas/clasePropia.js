// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\clasePropia.js
// «Clase propia»: una clase que escribe el club (por ejemplo, el Artificer de otro libro).
// La definición vive en el personaje (ch.clasePropia) y se registra como la clase 'propia' antes de calcular,
// así funciona en todo el sistema: clase principal, multiclase, espacios de conjuro, modo mazo, ficha y Club.
import { CLASSES, CLASS_SKILLS, ASI_LEVELS, SPELLS_KNOWN } from '../datos/dndClases';
import { SPELLS, WEAPON_PROF, ARMOR_PROF } from '../datos/dndData';
import { textoEfecto, agruparConjuros } from './dndEfectos';

export const ID_PROPIA = 'propia';

export const CLASE_PROPIA_VACIA = {
  name: 'Clase propia',
  libro: '',
  hitDie: 8,
  saves: ['CON', 'INT'],
  armas: 'simples', // 'simples' | 'marciales'
  armaduras: ['Ligera'], // 'Ligera' | 'Media' | 'Pesada' | 'escudo'
  hab: { n: 2, lista: [] }, // lista vacía = cualquiera
  caster: '', // '' | 'full' | 'half' | 'third'
  castAbility: 'INT',
  trucos: 0, // trucos en nivel 1
  trucosSuben: [4, 10], // niveles en los que gana un truco más
  conjuros: [], // ids de conjuros cargados que son de esta clase
  asi: [4, 8, 12, 16, 19],
  subclase: 'Subclase propia',
  art: '',
  rasgos: [], // { id, level, name, cost, desc, left, right, uses: { n, rest } | null, sub: bool }
};

const PREP_FULL = [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22];
const PREP_HALF = [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15];
const PREP_THIRD = [0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13];

// Sin texto: la carta muestra sus efectos en palabras (cada jugador escribe el texto con su libro)
export const textoORasgo = (r) => {
  // Varios conjuros siempre preparados por nivel: por nivel, no en una lista corrida
  const agrupado = agruparConjuros(r.desc || '', r.efectos, r.level);
  if (agrupado !== (r.desc || '')) return agrupado;
  return r.desc || ((r.efectos || []).length ? `<b>${r.efectos.map(textoEfecto).join(' · ')}</b>` : '');
};
const rasgo = (r) => ({ level: Number(r.level) || 1, name: r.name || 'Rasgo', cost: r.cost || 'Pasiva', desc: textoORasgo(r), left: r.left || '', right: r.right || '', ...(r.uses?.n ? { uses: { n: Number.isFinite(Number(r.uses.n)) ? Number(r.uses.n) : r.uses.n, rest: r.uses.rest === 'DC' ? 'DC' : 'DL' } } : {}) });

let firmaActual = '';

// Registra (o actualiza) la clase 'propia' con la definición dada. Barato: solo rehace si cambió.
export function registrarClasePropia(def) {
  const x = { ...CLASE_PROPIA_VACIA, ...(def || {}) };
  const firma = JSON.stringify(x);
  if (firma === firmaActual && CLASSES[ID_PROPIA]) return;
  firmaActual = firma;
  const caster = ['full', 'half', 'third'].includes(x.caster) ? x.caster : null;
  CLASSES[ID_PROPIA] = {
    name: x.name?.trim() || 'Clase propia',
    propia: true,
    libro: x.libro || '',
    hitDie: [6, 8, 10, 12].includes(Number(x.hitDie)) ? Number(x.hitDie) : 8,
    saves: (x.saves || []).slice(0, 2),
    caster,
    castAbility: caster ? x.castAbility || 'INT' : undefined,
    list: caster ? ID_PROPIA : null,
    armor: [...(x.armaduras || [])].map((a) => (a === 'escudo' ? '+ escudo' : a.toLowerCase())).join(', ') || 'Sin armadura',
    art: x.art || `aventurero de ${x.name || 'una clase poco común'}, con herramientas y equipo propios`,
    features: (x.rasgos || []).filter((r) => !r.sub).map(rasgo).sort((a, b) => a.level - b.level),
    subclasses: [{ id: 'propia-sub', name: x.subclase?.trim() || 'Subclase propia', features: (x.rasgos || []).filter((r) => r.sub).map(rasgo).sort((a, b) => a.level - b.level) }],
  };
  CLASS_SKILLS[ID_PROPIA] = { n: Math.max(0, Number(x.hab?.n) || 0), list: x.hab?.lista?.length ? x.hab.lista : CLASS_SKILLS.bardo.list };
  ASI_LEVELS[ID_PROPIA] = (x.asi || []).map(Number).filter((n) => n >= 1 && n <= 20).sort((a, b) => a - b);
  WEAPON_PROF[ID_PROPIA] = x.armas === 'marciales' ? 'simples y marciales' : 'simples';
  ARMOR_PROF[ID_PROPIA] = [...(x.armaduras || [])];
  const trucos = Math.max(0, Number(x.trucos) || 0);
  const suben = Array.isArray(x.trucosSuben) ? x.trucosSuben : [4, 10];
  const tr = (l) => (trucos ? trucos + suben.filter((n) => l >= Number(n)).length : 0);
  if (caster) SPELLS_KNOWN[ID_PROPIA] = (l) => ({ trucos: tr(l), preparados: (caster === 'full' ? PREP_FULL : caster === 'half' ? PREP_HALF : PREP_THIRD)[l - 1] });
  else delete SPELLS_KNOWN[ID_PROPIA];
  // Marca la lista de conjuros: cada conjuro elegido lleva 'propia' en su lista de clases
  const ids = new Set(x.conjuros || []);
  SPELLS.forEach((s) => {
    const tiene = s.cls.includes(ID_PROPIA);
    if (ids.has(s.id) && !tiene) s.cls.push(ID_PROPIA);
    else if (!ids.has(s.id) && tiene) s.cls.splice(s.cls.indexOf(ID_PROPIA), 1);
  });
}

// Subclase escrita a mano para una clase cargada (ch.customSubclass con rasgos): se arma como una subclase más
export function subclasePropia(cs) {
  if (!cs || !(cs.rasgos || []).length) return null;
  return {
    id: 'propia-sub', propia: true, name: cs.name?.trim() || 'Subclase propia', libro: cs.libro || '',
    // lista: de qué clase saca sus conjuros (por ejemplo, un Monje que usa la lista del Hechicero)
    ...(cs.caster && cs.castAbility ? { caster: cs.caster, castAbility: cs.castAbility, ...(cs.lista ? { spellList: cs.lista } : {}) } : {}),
    features: cs.rasgos.map(rasgo).sort((a, b) => a.level - b.level),
  };
}

// La que corresponde a un personaje (la suya, o la vacía si no la definió)
export const registrarDe = (ch) => registrarClasePropia(ch?.clasePropia);

registrarClasePropia(null);
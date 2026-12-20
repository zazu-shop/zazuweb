// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\datos\bandasPregeneradas.js
// Bandas pregeneradas: una por facción, de 700 ducados o menos, armadas solo con lo que permite la armería
// de cada compendio (costes y límites revisados). Las unidades salen del catálogo de la facción; aquí solo
// se elige su equipo, cuántas van y qué armadura llevan. Al elegir una se copia como banda propia editable.
import { arma, FACCIONES } from './faccionesTrench';
import { bandaEjemplo, nuevaBanda, unidadDesde } from '../trenchCalc';

// ---------- Armería común (perfiles del reglamento; el coste va en cada facción porque puede cambiar)
const A = {
  rifle: () => arma('Bolt-Action Rifle', 'dist', '24"', { nota: 'A 2 manos' }),
  semiauto: () => arma('Semi-Automatic Rifle', 'dist', '24"', { keywords: ['ASSAULT'], nota: 'A 2 manos' }),
  mosquete: () => arma('Musket', 'dist', '18"', { herida: -1, nota: 'A 2 manos' }),
  pistola: () => arma('Pistol', 'dist', '12"/Melé', { keywords: ['PISTOL'], nota: 'A 1 mano; sirve en melé' }),
  escopeta: () => arma('Shotgun', 'dist', '12"', { mod: 1, keywords: ['SHOTGUN'], nota: 'A 2 manos' }),
  francotirador: () => arma('Sniper Rifle', 'dist', '48"', { mod: 1, keywords: ['CRITICAL', 'RISKY'], nota: "Bull's Eye: con crítico, la herida ignora la armadura" }),
  lanzallamas: () => arma('Flamethrower', 'dist', '8"', { herida: -1, keywords: ['FIRE', 'FLAMETHROWER', 'IGNORE ARMOUR'], nota: 'A 2 manos' }),
  arcabuz: () => arma('Arquebus', 'dist', '18"/Melé', { keywords: ['CUMBERSOME'], nota: 'A 2 manos; sirve en melé' }),
  frag: () => arma('Frag Grenades', 'dist', '8"', { keywords: ['ASSAULT', 'BLAST 2"', 'FUMBLE', 'IGNORE COVER', 'IGNORE LONG RANGE', 'SHRAPNEL'], nota: 'Granada' }),
  incendiaria: () => arma('Incendiary Grenades', 'dist', '8"', { keywords: ['ASSAULT', 'FIRE', 'FUMBLE', 'IGNORE COVER', 'IGNORE LONG RANGE'], nota: 'Granada; con crítico, la herida ignora la armadura' }),
  espada: () => arma('Sword/Axe', 'mele', 'Melé', { keywords: ['CRITICAL'], nota: 'A 1 mano' }),
  maza: () => arma('Trench Club', 'mele', 'Melé', { nota: 'A 1 mano' }),
  cuchillo: () => arma('Trench Knife', 'mele', 'Melé', { mod: -1, nota: 'A 1 mano' }),
  martillo: () => arma('Great Hammer/Maul', 'mele', 'Melé', { keywords: ['HEAVY'], nota: '+1 al resultado de herida; a 2 manos' }),
  mandoble: () => arma('Great Sword/Axe', 'mele', 'Melé', { herida: 1, keywords: ['CRITICAL', 'HEAVY'], nota: 'A 2 manos' }),
  bayoneta: () => arma('Bayonet', 'mele', 'Melé', { keywords: ['CUMBERSOME'], nota: 'Montada en el rifle' }),
  flagelo: () => arma('Flail/Scourge', 'mele', 'Melé', { mod: 1, nota: 'A 1 mano; sin el +1D como arma de la otra mano' }),
  desarmado: () => arma('Sin arma', 'mele', 'Melé', { mod: -1, nota: 'Ataque sin arma' }),
};
// Armaduras y escudos: cuánto suman a la armadura del perfil
const ARMADURA = { estandar: ['Standard Armour', -1], reforzada: ['Reinforced Armour', -2] };
const ESCUDO = ['Trench Shield', -1];

// Unidad: { id del catálogo, n (cuántas), equipo: [[arma, coste]], armadura: 'estandar'|'reforzada', escudo: coste, extra: coste }
function armarUnidad(factionId, { id, n = 1, nombre, equipo = [], armadura = '', escudo = 0, armas, tag }) {
  const base = (FACCIONES[factionId].unidades || []).find((x) => x.id === id);
  if (!base) throw new Error(`Unidad ${id} no está en ${factionId}`);
  const u = unidadDesde(base);
  const piezas = [];
  let coste = base.cost;
  let arm = Number(base.armadura) || 0;
  u.armas = armas ? armas.map((f) => f()) : equipo.map(([f]) => f());
  equipo.forEach(([f, c]) => { coste += c; piezas.push(f().name); });
  if (armadura) { const [nombreA, valor] = ARMADURA[armadura]; coste += armadura === 'estandar' ? 15 : 40; arm += valor; piezas.push(nombreA); }
  if (escudo) { coste += escudo; arm += ESCUDO[1]; piezas.push(ESCUDO[0]); }
  return { ...u, name: nombre || base.name, cost: coste, count: n, armadura: arm, tag: tag || base.tag || '', equipo: piezas };
}

// ---------- Las bandas
export const BANDAS_PREGENERADAS = [
  {
    id: 'pg-antioquia', factionId: 'new-antioch', name: 'Pelotón de Asalto de Antioquía', estilo: 'equilibrada',
    desc: 'Línea de fusileros con bayoneta, un francotirador que castiga a distancia y tropas de choque para limpiar trincheras. Buena para aprender.',
    unidades: [
      { id: 'lieutenant', equipo: [[A.pistola, 6], [A.espada, 4]], armadura: 'reforzada', tag: 'Líder' },
      { id: 'sniper-priest', equipo: [[A.francotirador, 35], [A.cuchillo, 1]], armadura: 'estandar' },
      { id: 'trench-cleric', equipo: [[A.espada, 4]], armadura: 'estandar', escudo: 10 },
      { id: 'yeoman', n: 4, equipo: [[A.rifle, 10], [A.bayoneta, 2]], armadura: 'estandar' },
      { id: 'shocktrooper', n: 2, equipo: [[A.martillo, 10]], armadura: 'estandar' },
    ],
  },
  {
    id: 'pg-peregrinos', factionId: 'trench-pilgrims', name: 'Procesión de los Fieles', estilo: 'melé',
    desc: 'Muchos peregrinos con fusil para avanzar en masa y un Comulgante que encabeza la carga con su martillo. Aguanta bien las bajas.',
    unidades: [
      { id: 'war-prophet', equipo: [[A.pistola, 6], [A.espada, 4]], armadura: 'estandar', tag: 'Líder' },
      { id: 'castigator', equipo: [[A.pistola, 6], [A.flagelo, 5]], armadura: 'estandar' },
      { id: 'communicant', equipo: [[A.martillo, 10]], armadura: 'estandar' },
      { id: 'trench-pilgrim', n: 5, equipo: [[A.rifle, 10], [A.bayoneta, 2]], armadura: 'estandar' },
      { id: 'trench-pilgrim', n: 1, nombre: 'Trench Pilgrim (martillo)', equipo: [[A.martillo, 10]], armadura: 'estandar' },
    ],
  },
  {
    id: 'pg-sultanato', factionId: 'iron-sultanate', name: 'Guardia del Muro de Hierro', estilo: 'resistente',
    desc: 'Jenízaros con armadura reforzada y mandoble como yunque, y azebs con mosquete que cubren el avance. El alquimista quema a quien se esconda.',
    unidades: [
      { id: 'yuzbasi', equipo: [[A.pistola, 6], [A.espada, 4]], armadura: 'reforzada', tag: 'Líder' },
      { id: 'jabirean-alchemist', equipo: [[A.pistola, 6], [A.incendiaria, 10]], armadura: 'estandar' },
      { id: 'janissary', n: 2, equipo: [[A.mandoble, 12]], armadura: 'reforzada' },
      { id: 'azeb', n: 5, equipo: [[A.mosquete, 5], [A.bayoneta, 2]], armadura: 'estandar' },
    ],
  },
  {
    id: 'pg-herejes', factionId: 'heretic-legion', name: 'Legión del Abismo', estilo: 'distancia',
    desc: 'Soldados herejes con fusil y un lanzallamas, guiados por un sacerdote que mueve las piezas del rival. Los desgraciados hacen de carne de cañón.',
    unidades: [
      { id: 'heretic-priest', equipo: [[A.pistola, 6], [A.espada, 4]], armadura: 'reforzada', tag: 'Líder' },
      { id: 'chorister', equipo: [[A.espada, 4]], armadura: 'estandar', escudo: 10 },
      { id: 'heretic-trooper', n: 6, equipo: [[A.rifle, 10], [A.bayoneta, 2]], armadura: 'estandar' },
      { id: 'heretic-trooper', n: 1, nombre: 'Heretic Trooper (lanzallamas)', equipo: [[A.lanzallamas, 30]], armadura: 'estandar' },
      { id: 'wretched', n: 2, equipo: [[A.maza, 3]] },
    ],
  },
  {
    id: 'pg-corte', factionId: 'court', name: 'Séquito de la Serpiente', estilo: 'melé',
    desc: 'Un Pretor volador y un Caballero Infernal rompen la línea; los Yoke Fiends disparan arcabuces y la langosta cae desde arriba.',
    unidades: [
      { id: 'praetor', equipo: [[A.pistola, 6], [A.espada, 4]], armadura: 'reforzada', tag: 'Líder' },
      { id: 'hell-knight', equipo: [[A.mandoble, 12]] },
      { id: 'pit-locust', armas: [() => arma('Insectile Stingers', 'mele', 'Melé', { keywords: ['CLEAVE 2', 'SHRAPNEL'], nota: 'Ataque sin arma' })] },
      { id: 'yoke-fiend', n: 4, equipo: [[A.arcabuz, 8]], armadura: 'estandar' },
      { id: 'wretch', n: 3, equipo: [[A.maza, 3]] },
    ],
  },
];

// La del Grial Negro es la banda de ejemplo de siempre (699 ducados)
const GRIAL = {
  id: 'pg-grial', factionId: 'grial-negro', name: 'Culto del Grial Negro', estilo: 'resistente',
  desc: 'Un Señor de los Tumores y un Caballero de la Plaga al frente, una amalgama que dispara y una nube de siervos y heraldos voladores.',
};
BANDAS_PREGENERADAS.splice(4, 0, GRIAL);

export const ESTILOS_BANDA = {
  equilibrada: 'Equilibrada',
  distancia: 'A distancia',
  'melé': 'Cuerpo a cuerpo',
  resistente: 'Resistente',
};

// Banda lista para editar: id propio, sin cuenta, con su facción y unidades
export function crearBandaPregenerada(p) {
  const b = p.id === 'pg-grial' ? bandaEjemplo() : nuevaBanda();
  b.id = 'tc_' + Date.now() + Math.random().toString(36).slice(2, 6);
  b.name = p.name;
  b.factionId = p.factionId;
  b.pregenerada = p.id;
  if (p.unidades) b.units = p.unidades.map((x) => armarUnidad(p.factionId, x));
  return b;
}
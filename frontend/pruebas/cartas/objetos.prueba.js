// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\objetos.prueba.js
// Objetos mágicos del Baúl: catálogo (SRD 5.2.1 y libros 2024), lo que dice la Liga T3 de cada uno, sus bonos en
// la ficha, sus cartas en el mazo y la criatura que invoca la Campanilla del magen.
import { newCharacter, buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { OBJETOS_MAGICOS, objetoCatalogo, buscarObjetos, ligaObjeto, textoSintonia, motivoSinSintonia } from '../../src/pages/cartas/dnd/datos/objetosMagicos';
import { objetoDesdeCatalogo, cartasObjetos, sintonizados } from '../../src/pages/cartas/dnd/reglas/baul';
import { companeroDe, nuevoCompanero } from '../../src/pages/cartas/dnd/reglas/companeros';

export default function probar() {
  let total = 0; const problemas = [];
  const igual = (que, a, b) => { total++; if (JSON.stringify(a) !== JSON.stringify(b)) problemas.push(`${que}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`); };

  // Catálogo bien formado
  const ids = new Set();
  const RAR = ['C', 'PC', 'R', 'MR', 'L', 'A', 'V']; const TIP = ['M', 'Ar', 'Es', 'W', 'An', 'Va', 'Ba', 'Vi', 'Po', 'Pe'];
  OBJETOS_MAGICOS.forEach((o) => {
    total++;
    if (ids.has(o.id)) problemas.push(`id repetido: ${o.id}`);
    ids.add(o.id);
    if (!RAR.includes(o.rareza) || !TIP.includes(o.tipo) || !o.desc || !o.nombre || !o.en) problemas.push(`${o.id}: datos incompletos`);
    if (o.c && !['1A', 'BA', 'R', 'Gratis'].includes(o.c[0])) problemas.push(`${o.id}: coste raro ${o.c[0]}`);
    if (o.c && o.c[2] && !['DL', 'X', 'C'].includes(o.c[2])) problemas.push(`${o.id}: recarga rara ${o.c[2]}`);
  });
  igual('NF tiene sus 8 objetos', OBJETOS_MAGICOS.filter((o) => o.libro === 'nf').length, 8);
  igual('buscar en español', buscarObjetos('campanilla')[0]?.id, 'magen-handbell');
  igual('buscar en inglés sin tildes', buscarObjetos('cloak of prot')[0]?.id, 'cloak-of-protection');

  // Sintonía por clase
  igual('texto sintonía clases', textoSintonia('bardo|clerigo|druida'), 'Requiere sintonía de Bardo, Clérigo o Druida');
  igual('lanzador sin magia', motivoSinSintonia('lanzador', { clases: ['guerrero'], lanzador: false }) !== '', true);
  igual('mago puede Túnica del archimago', motivoSinSintonia('hechicero|brujo|mago', { clases: ['mago'] }), '');
  igual('guerrero no', motivoSinSintonia('paladin', { clases: ['guerrero'] }) !== '', true);

  // Liga T3: vetos e ítems de inicio restringidos
  const L = (id) => ligaObjeto({ cat: id });
  igual('Cables goblin vetados', L('goblin-jumper-cables').veto, true);
  igual('Disparo repetidor vetado', L('repeating-shot').veto, true);
  igual('Enspelled escrito a mano vetado', ligaObjeto({ nombre: 'Enspelled Staff' }).veto, true);
  igual('Capa de protección: restringida (CA)', L('cloak-of-protection').inicio, 'restringido');
  igual('Guanteletes de ogro: restringidos (19)', L('gauntlets-of-ogre-power').inicio, 'restringido');
  igual('Escoba voladora: restringida (vuelo)', L('broom-of-flying').inicio, 'restringido');
  igual('Botas aladas: restringidas', L('winged-boots').inicio, 'restringido');
  igual('Adamantina: restringida', L('adamantine-armor').inicio, 'restringido');
  igual('Túnica de objetos útiles: restringida', L('robe-of-useful-items').inicio, 'restringido');
  igual('Bolsa de contención: vale de inicio', L('bag-of-holding').inicio, 'si');
  igual('Poción de curación: común de inicio', L('potion-of-healing').inicio, 'si');
  igual('Poción de curación: en la tienda', L('potion-of-healing').notas.some((n) => /tienda/.test(n)), true);
  igual('Anillo de protección: solo botín', L('ring-of-protection').inicio, 'no');
  igual('Escudo +1: pide competencia', L('shield-1').notas.some((n) => /competencia con escudos/.test(n)), true);
  igual('Escrito a mano con CA: restringido', ligaObjeto({ nombre: 'Capa rara', rareza: 'PC', bonos: { ca: 1 } }).inicio, 'restringido');

  // Del catálogo al baúl
  const capa = objetoDesdeCatalogo(objetoCatalogo('cloak-of-protection'));
  igual('capa: sintonía y bonos', [capa.sintonia, capa.bonos.ca, capa.bonos.salv], [true, 1, 1]);
  const amuleto = objetoDesdeCatalogo(objetoCatalogo('amulet-of-health'));
  igual('amuleto: CON 19', amuleto.car, { ab: 'CON', modo: 'fija', n: 19 });
  const ioun = objetoDesdeCatalogo(objetoCatalogo('ioun-stone-agility'));
  igual('Ioun agilidad: +2 hasta 20', ioun.car, { ab: 'DES', modo: 'suma', n: 2, tope: 20 });

  // Bonos en la ficha
  const base = { ...newCharacter(), classId: 'mago', level: 5, scores: { FUE: 8, DES: 14, CON: 14, INT: 16, SAB: 10, CAR: 8 } };
  const d0 = buildDeck(base).d;
  const varita = { ...objetoDesdeCatalogo(objetoCatalogo('wand-of-the-war-mage-2')), sintonizado: true };
  const d1 = buildDeck({ ...base, baul: { objetos: [varita] } }).d;
  igual('Varita del mago de guerra: +2 al ataque', d1.spellAtk - d0.spellAtk, 2);
  igual('Varita del mago de guerra: no a la CD', d1.spellDC - d0.spellDC, 0);
  const sinSint = buildDeck({ ...base, baul: { objetos: [{ ...varita, sintonizado: false }] } }).d;
  igual('sin sintonizar no suma', sinSint.spellAtk, d0.spellAtk);
  const brazales = { ...objetoDesdeCatalogo(objetoCatalogo('bracers-of-defense')), sintonizado: true };
  igual('Brazales sin armadura: +2', buildDeck({ ...base, baul: { objetos: [brazales] } }).d.ac - d0.ac, 2);
  const guerrero = { ...newCharacter(), classId: 'guerrero', level: 3, armorId: 'mallas', scores: { FUE: 15, DES: 12, CON: 14, INT: 8, SAB: 10, CAR: 8 } };
  const g0 = buildDeck(guerrero).d;
  igual('Brazales con armadura: nada', buildDeck({ ...guerrero, baul: { objetos: [brazales] } }).d.ac, g0.ac);
  const escudo1 = objetoDesdeCatalogo(objetoCatalogo('shield-1'));
  igual('Escudo +1 sin escudo: nada', buildDeck({ ...guerrero, baul: { objetos: [escudo1] } }).d.ac, g0.ac);
  const ge = buildDeck({ ...guerrero, shield: true }).d;
  igual('Escudo +1 embrazado: +1', buildDeck({ ...guerrero, shield: true, baul: { objetos: [escudo1] } }).d.ac - ge.ac, 1);
  // Liga: un mago con escudo +1 (sin competencia) no usa su magia
  const magoEsc = { ...base, shield: true, liga: { activa: true } };
  const me0 = buildDeck(magoEsc).d; const me1 = buildDeck({ ...magoEsc, baul: { objetos: [escudo1] } }).d;
  igual('Liga: escudo +1 sin competencia no suma', me1.ac, me0.ac);
  igual('Liga: lo marca', me1.objetosSinComp.map((o) => o.cat), ['shield-1']);
  igual('Sin Liga sí suma', buildDeck({ ...base, shield: true, baul: { objetos: [escudo1] } }).d.ac - buildDeck({ ...base, shield: true }).d.ac, 1);

  // Cartas del mazo
  const campana = objetoDesdeCatalogo(objetoCatalogo('magen-handbell'));
  const pociones = { ...objetoDesdeCatalogo(objetoCatalogo('potion-of-healing')), cant: 3 };
  const capaNo = objetoDesdeCatalogo(objetoCatalogo('cloak-of-protection')); // pide sintonía y no está sintonizada
  const cs = cartasObjetos({ objetos: [campana, pociones, capaNo, { id: 'x', nombre: 'Llave rara', magico: true, nota: '' }] });
  igual('sale una carta por objeto que funciona', cs.map((c) => c.name), ['Campanilla del magen', 'Poción de curación']);
  igual('campanilla: Acción, 1 uso a mano', [cs[0].cost, cs[0].uses], ['1A', { n: 1, rest: 'X' }]);
  igual('campanilla invoca', cs[0].invoca, 'magen-terrano');
  igual('poción: por cantidad, cura', [cs[1].objeto.porCantidad, cs[1].objeto.cant, cs[1].cura, cs[1].uses], [true, 3, '2d4+2', undefined]);
  const broche = cartasObjetos({ objetos: [{ ...objetoDesdeCatalogo(objetoCatalogo('brooch-of-the-elements')), sintonizado: true }] })[0];
  igual('broche: Reacción con 3 cargas', [broche.cost, broche.uses], ['1R', { n: 3, rest: 'DL' }]);
  const mazo = buildDeck({ ...base, baul: { objetos: [campana] } }).cards;
  igual('la carta entra al mazo', mazo.some((c) => c.kind === 'item' && c.name === 'Campanilla del magen'), true);

  // Magen terrano
  const def = companeroDe(cs[0]);
  igual('companeroDe: magen', def?.id, 'magen-terrano');
  const ficha = def.calc({});
  igual('magen: CA 21, 121 PG', [ficha.ca, ficha.pg], [21, 121]);
  const cp = nuevoCompanero(def, cs[0], '', '', ficha, 0);
  igual('magen puede enloquecer', [cp.berserk, cp.loco], [true, false]);
  igual('diapasón invoca remolino', companeroDe(cartasObjetos({ objetos: [objetoDesdeCatalogo(objetoCatalogo('fork-of-eddy-summoning'))] })[0])?.id, 'remolino-arcano');

  // Sintonía compartida con compañeros (Liga)
  igual('sintonía + compañeros', sintonizados({ objetos: [{ magico: true, sintonia: true, sintonizado: true }], sintoniaComp: 1 }), 2);
  return { nombre: 'Objetos mágicos', total, problemas };
}
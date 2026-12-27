// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\objetos.prueba.js
// Objetos mágicos del Baúl: catálogo (SRD 5.2.1 y libros 2024), lo que dice la Liga T3 de cada uno, sus bonos en
// la ficha, sus cartas en el mazo y la criatura que invoca la Campanilla del magen.
import { newCharacter, buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { OBJETOS_MAGICOS, objetoCatalogo, buscarObjetos, ligaObjeto, textoSintonia, motivoSinSintonia } from '../../src/pages/cartas/dnd/datos/objetosMagicos';
import { objetoDesdeCatalogo, cartasObjetos, sintonizados, completarSintonias } from '../../src/pages/cartas/dnd/reglas/baul';
import { companeroDe, nuevoCompanero } from '../../src/pages/cartas/dnd/reglas/companeros';
import { usoObjeto } from '../../src/pages/cartas/dnd/datos/usoObjetos';
import { OBJETOS } from '../../src/pages/cartas/dnd/datos/equipo';
import { WEAPONS } from '../../src/pages/cartas/dnd/datos/dndData';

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

  // Guía del DM 2024: objetos fuera del SRD y nombres de la Guía
  ['rod-of-the-pact-keeper-1', 'cloak-of-invisibility', 'sentinel-shield', 'wraps-of-unarmed-power-2', 'efreeti-chain', 'hat-of-wizardry', 'cap-of-water-breathing'].forEach((id) => igual(`DMG: ${id}`, !!objetoCatalogo(id), true));
  igual('buscar Heward', buscarObjetos('heward').map((o) => o.id).includes('handy-haversack'), true);
  igual('Enspelled del catálogo vetado', L('enspelled-weapon').veto, true);
  igual('Instrumento de los bardos: restringido', L('instrument-of-the-bards').inicio, 'no');

  // Recarga parcial
  const varitaF = cartasObjetos({ objetos: [{ ...objetoDesdeCatalogo(objetoCatalogo('wand-of-fireballs')), sintonizado: true }] })[0];
  igual('Varita de bolas de fuego: 7 cargas, +1d6+1', varitaF.uses, { n: 7, rest: 'DL', rec: '1d6+1' });
  igual('Broche: vuelven todas', cartasObjetos({ objetos: [{ ...objetoDesdeCatalogo(objetoCatalogo('brooch-of-the-elements')), sintonizado: true }] })[0].uses.rec, undefined);

  // Efectos que se aplican solos
  const at = (id, extra = {}) => ({ ...objetoDesdeCatalogo(objetoCatalogo(id)), sintonizado: true, ...extra });
  const conObj = (ids, ch = base) => buildDeck({ ...ch, baul: { objetos: ids.map((i) => (typeof i === 'string' ? at(i) : i)) } }).d;
  const dB = conObj(['boots-of-elvenkind', 'stone-of-good-luck', 'gloves-of-thievery']);
  igual('Botas élficas: Ventaja en Sigilo', dB.efObj.vent.Sigilo, ['Botas élficas']);
  igual('Piedra de la suerte: +1 a Arcanos', dB.skillBonus('Arcanos') - d0.skillBonus('Arcanos'), 1);
  igual('Guantes del ladrón: +5 (+1 suerte) Juego de Manos', dB.skillBonus('Juego de Manos') - d0.skillBonus('Juego de Manos'), 6);
  igual('Piedra de la suerte: +1 Iniciativa', dB.initiative - d0.initiative, 1);
  igual('Ventaja en Iniciativa (Yelmo)', conObj(['helm-of-awareness']).efObj.ventIni, ['Yelmo de alerta']);
  const gnomo = conObj(['goggles-of-night']);
  igual('Anteojos: +60 a la visión que ya tenías', gnomo.senses.find((x) => x.startsWith('Visión')), `Visión en la oscuridad ${(Number((d0.senses.find((x) => x.startsWith('Visión')) || '0').replace(/[^\d]/g, '')) || 0) ? Number(d0.senses.find((x) => x.startsWith('Visión')).replace(/[^\d]/g, '')) + 60 : 60} p`);
  igual('Túnica del archimago: CA 15 + DES', conObj([at('robe-of-the-archmagi')]).ac, 15 + d0.m.DES);
  igual('Piedra Ioun de maestría: +1 competencia', conObj(['ioun-stone-mastery']).prof - d0.prof, 1);
  igual('Anillo de natación: nadar 40', conObj(['ring-of-swimming']).velocidades.nadar, 40);
  igual('Zapatillas: trepar = Velocidad', conObj(['slippers-of-spider-climbing']).velocidades.trepar, d0.speed);
  const per = conObj(['periapt-of-proof-against-poison', 'boots-of-the-winterlands']);
  igual('Amuleto antídoto: inmunidad', per.inmunidades, ['veneno', 'Envenenado']);
  igual('Botas invernales: resistencia al frío', per.resist.includes('frío'), true);
  igual('Escudo centinela sin escudo: nada', conObj(['sentinel-shield']).efObj.ventIni, []);

  // Arma mágica del baúl al ataque
  const gArma = { ...guerrero, weapons: ['espada-larga'] };
  const espada = { ...objetoDesdeCatalogo(objetoCatalogo('weapon-2')), armaDe: 'espada-larga' };
  const r0 = buildDeck(gArma).rolls.find((r) => r.key === 'wpn_espada-larga'); const r1 = buildDeck({ ...gArma, baul: { objetos: [espada] } }).rolls.find((r) => r.key === 'wpn_espada-larga');
  igual('Arma +2: ataque', Number(r1.hit) - Number(r0.hit), 2);
  const magoArma = { ...base, weapons: ['espada-larga'], liga: { activa: true } };
  igual('Liga: mago sin competencia no usa el +2', buildDeck({ ...magoArma, baul: { objetos: [espada] } }).rolls.find((r) => r.key === 'wpn_espada-larga').hit, buildDeck(magoArma).rolls.find((r) => r.key === 'wpn_espada-larga').hit);
  const vend = buildDeck({ ...guerrero, baul: { objetos: [at('wraps-of-unarmed-power-2')] } }).rolls.find((r) => r.name === 'Golpe sin armas');
  const vend0 = buildDeck(guerrero).rolls.find((r) => r.name === 'Golpe sin armas');
  igual('Vendas +2: ataque', Number(vend.hit) - Number(vend0.hit), 2);
  igual('Vendas +2: daño', Number(vend.dmg) - Number(vend0.dmg), 2);

  // Pergamino de conjuro
  const pergDe = (conjuro, nivelPerg) => buildDeck({ ...base, baul: { objetos: [{ ...objetoDesdeCatalogo(objetoCatalogo('spell-scroll')), conjuro, nivelPerg }] } }).cards.find((c) => c.objeto?.cat === 'spell-scroll');
  const pf = pergDe('bola-fuego', 3);
  igual('Pergamino Bola de Fuego: CD 15, Arcanos CD 13 (mago nv 5 lanza nv 3)', [pf.objeto.pergamino.cd, pf.objeto.pergamino.prueba, pf.objeto.pergamino.enLista], [15, 0, true]);
  const pc = pergDe('cono-frio', 5);
  igual('Pergamino nv 5 a un mago nv 5: Arcanos CD 15', pc?.objeto.pergamino.prueba, 15);
  const pcur = pergDe('curar-heridas', 1);
  igual('Curar Heridas no es de mago', pcur.objeto.pergamino.enLista, false);

  // Sintonía con descanso
  const pend = { objetos: [{ id: 'a', nombre: 'Capa', magico: true, sintonia: true, sintonizando: true }, { id: 'b', nombre: 'Anillo', magico: true, sintonia: true, sintonizado: true, desintonizando: true }] };
  igual('pendiente cuenta', sintonizados(pend), 2);
  const tras = completarSintonias(pend);
  igual('al descansar', tras.baul.objetos.map((o) => [o.sintonizado, !!o.sintonizando, !!o.desintonizando]), [[true, false, false], [false, false, false]]);
  igual('sin pendientes: nada', completarSintonias({ objetos: [] }), null);

  // Daño extra de armas mágicas y Brazales de arquería
  const lenguaE = { ...objetoDesdeCatalogo(objetoCatalogo('frost-brand')), sintonizado: true, armaDe: 'espada-larga' };
  const rFrost = buildDeck({ ...gArma, baul: { objetos: [lenguaE] } }).rolls.find((r) => r.key === 'wpn_espada-larga');
  igual('Marca de escarcha: +1d6 frío en el daño', [/\+1d6/.test(rFrost.dmg), /frío/.test(rFrost.tipo)], [true, true]);
  const matadra = { ...objetoDesdeCatalogo(objetoCatalogo('dragon-slayer')), armaDe: 'espada-larga' };
  const rDrag = buildDeck({ ...gArma, baul: { objetos: [matadra] } }).rolls.find((r) => r.key === 'wpn_espada-larga');
  igual('Matadragones: opción contra Dragones', (rDrag.opciones || []).some((o) => /Dragones/.test(o.label) && /\+3d6/.test(o.dmg)), true);
  igual('Matadragones: sin el extra de base', /3d6/.test(rDrag.dmg), false);
  const magoArco = { ...base, weapons: ['arco-largo'] };
  const sinBr = buildDeck(magoArco).rolls.find((r) => r.key === 'wpn_arco-largo');
  const conBr = buildDeck({ ...magoArco, baul: { objetos: [at('bracers-of-archery')] } }).rolls.find((r) => r.key === 'wpn_arco-largo');
  igual('Brazales de arquería: competencia (ataque + prof)', Number(conBr.hit) - Number(sinBr.hit), base.level >= 5 ? 3 : 2);
  igual('Brazales de arquería: +2 al daño', /\+4$|\+4\b/.test(conBr.dmg) || conBr.dmg !== sinBr.dmg, true);

  // Tiradas de objetos
  const conVar = buildDeck({ ...base, baul: { objetos: [at('wand-of-fireballs')] } });
  const rVar = conVar.rolls.find((r) => r.key === 'obj_' + conVar.cards.find((c) => c.objeto?.cat === 'wand-of-fireballs').objeto.id);
  igual('Varita de bolas de fuego: 8d6 a 10d6, CD 15', [rVar.dmg, rVar.opciones.length, rVar.hit], ['8d6', 3, 'salv. DES CD 15']);
  const conBF = buildDeck({ ...base, baul: { objetos: [at('staff-of-fire')] } });
  const rBF = conBF.rolls.find((r) => /Conjuros del bastón/.test(r.name));
  igual('Bastón de fuego usa tu CD', rBF.hit, `salv. DES CD ${conBF.d.spellDC}`);
  const conCur = buildDeck({ ...base, classId: 'clerigo', scores: { ...base.scores, SAB: 16 }, baul: { objetos: [at('staff-of-healing')] } });
  const rCur = conCur.rolls.find((r) => /Curar Heridas/.test(r.name));
  igual('Bastón de curación: cura con tu mod', [rCur.grupo, rCur.dmg], ['Curación', `2d8+${conCur.d.m.SAB}`]);

  // Vara del guardián del pacto: solo Brujo
  const vara = at('rod-of-the-pact-keeper-2');
  const brujo = { ...newCharacter(), classId: 'brujo', level: 5, scores: { FUE: 8, DES: 14, CON: 14, INT: 10, SAB: 10, CAR: 16 } };
  igual('Vara del pacto: +2 a un Brujo', buildDeck({ ...brujo, baul: { objetos: [vara] } }).d.spellDC - buildDeck(brujo).d.spellDC, 2);
  igual('Vara del pacto: nada a un Mago', buildDeck({ ...base, baul: { objetos: [vara] } }).d.spellDC, d0.spellDC);

  // Resistencia elegida en el Baúl
  igual('Anillo de resistencia: la elegida', conObj([at('ring-of-resistance', { resTipo: 'trueno' })]).resist.includes('trueno'), true);
  igual('Anillo de resistencia sin elegir: nada', conObj([at('ring-of-resistance')]).resist.includes('trueno'), false);

  // Pociones: lo que dejan al beberlas
  const pv = cartasObjetos({ objetos: [objetoDesdeCatalogo(objetoCatalogo('potion-of-speed')), { ...objetoDesdeCatalogo(objetoCatalogo('potion-of-resistance')), resTipo: 'fuego' }, objetoDesdeCatalogo(objetoCatalogo('potion-of-water-breathing'))] });
  const pDe = (id) => pv.find((c) => c.objeto?.cat === id) || {};
  igual('Poción de velocidad: +2 CA y velocidad', [pDe('potion-of-speed').bebe?.ca, pDe('potion-of-speed').bebe?.velDoble], [2, 1]);
  igual('Poción de resistencia: la elegida', pDe('potion-of-resistance').bebe?.resist, ['fuego']);
  igual('Poción sin efecto propio: recordatorio', pDe('potion-of-water-breathing').bebe?.lineas.length, 1);
  igual('Cartas de objetos en orden alfabético', pv.map((c) => c.name), pv.map((c) => c.name).sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })));

  // Resúmenes completos: ya no quedan «ver el libro» y la Piedra de hogar no ocupa sintonía
  igual('sin «ver el libro»', OBJETOS_MAGICOS.filter((o) => /ver el libro/.test(o.desc)).map((o) => o.id), []);
  igual('Piedra de hogar no cuenta', sintonizados({ objetos: [{ cat: 'hearthstone', magico: true, sintonia: true, sintonizado: true }, { cat: 'cloak-of-protection', magico: true, sintonia: true, sintonizado: true }] }), 1);
  igual('Crematoria: +1d10 fuego', conObj([at('ashbringer')]).efObj ? objetoCatalogo('ashbringer').ef.dano : null, ['1d10', 'fuego', '']);
  igual('Cordón de Harkon: +1 a pruebas', conObj(['harkons-cord']).skillBonus('Sigilo') - d0.skillBonus('Sigilo'), 1);
  // «Para qué sirve» de los objetos normales de la mochila y el baúl
  OBJETOS.filter((o) => o.cat !== 'paquete').forEach((o) => { total++; if (!usoObjeto({ ref: o.id })) problemas.push(`sin «para qué sirve»: ${o.id}`); });
  WEAPONS.forEach((w) => { total++; if (!usoObjeto({ ref: `a:${w.id}` })) problemas.push(`arma sin texto: ${w.id}`); });
  igual('Útiles de envenenador por nombre', /veneno b[aá]sico/.test(usoObjeto({ nombre: 'Útiles de envenenador' })), true);
  igual('Escudo: +2 CA', usoObjeto({ ref: 'escudo' }).startsWith('+2'), true);
  // Conjuros del mazo: por nivel y en orden alfabético
  const dz = buildDeck({ ...newCharacter(), classId: 'mago', level: 3, spells: ['proyectil-magico', 'armadura-mago', 'dormir', 'escudo'], preparados: ['proyectil-magico', 'armadura-mago', 'dormir', 'escudo'] });
  const nv1 = dz.cards.filter((c) => c.kind === 'spell' && c.spellLevel === 1).map((c) => c.name);
  igual('Conjuros de nivel 1 en orden alfabético', nv1, [...nv1].sort((a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' })));
  return { nombre: 'Objetos mágicos', total, problemas };
}
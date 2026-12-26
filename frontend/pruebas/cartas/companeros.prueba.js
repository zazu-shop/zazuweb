// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\companeros.prueba.js
// Compañeros e invocaciones (familiar, corcel, espíritu bestial, compañero primigenio, vestigio) y el deck definitivo.
import { COMPANEROS, companeroDe, nuevoCompanero, fichaSrd } from '../../src/pages/cartas/dnd/reglas/companeros';
import { recetasBase, cartasDe, problemasDe } from '../../src/pages/cartas/dnd/reglas/mazoCompleto';
import { SPELLS } from '../../src/pages/cartas/dnd/datos/dndData';
import { derive, newCharacter, buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { agruparConjuros } from '../../src/pages/cartas/dnd/reglas/dndEfectos';
import { ESTADOS, efectosActivos } from '../../src/pages/cartas/dnd/reglas/estadosMazo';

export default function probar() {
  let total = 0; const problemas = [];
  const igual = (nombre, real, esperado) => { total++; if (JSON.stringify(real) !== JSON.stringify(esperado)) problemas.push(`${nombre}: da ${JSON.stringify(real)}, se esperaba ${JSON.stringify(esperado)}`); };
  const ok = (nombre, v) => { total++; if (!v) problemas.push(nombre); };
  const def = (id) => COMPANEROS.find((x) => x.id === id);
  const ctx = { prof: 2, spellAtk: 5, spellDC: 13, mods: { SAB: 3, CAR: 3 }, niveles: { explorador: 3, brujo: 5 }, nivel: 5 };

  COMPANEROS.filter((x) => x.spell).forEach((x) => ok(`El conjuro ${x.spell} existe`, SPELLS.some((s) => s.id === x.spell)));
  igual('Encontrar Familiar → familiar', companeroDe({ kind: 'spell', spellId: 'encontrar-familiar' })?.id, 'familiar');
  igual('Compañero Primigenio (carta de subclase)', companeroDe({ kind: 'subclass', name: 'Compañero Primigenio' })?.id, 'primigenio');
  igual('Vestige Companion (carta del club)', companeroDe({ kind: 'subclass', name: 'Vestige Companion' })?.id, 'vestigio');
  igual('Bola de Fuego no invoca', companeroDe({ kind: 'spell', spellId: 'bola-fuego' }), null);

  const corcel = def('corcel').calc({ ...ctx, nivelConjuro: 2 }, 'Infernal');
  igual('Corcel nv 2: CA, PG, sin vuelo', [corcel.ca, corcel.pg, corcel.vel], [12, 25, '60 pies']);
  igual('Corcel infernal: necrótico, ataque de conjuro', [corcel.ataques[0].hit, corcel.ataques[0].dmg, corcel.ataques[0].tipo], ['+5', '1d8+2', 'necrótico']);
  igual('Corcel nv 4 vuela', def('corcel').calc({ ...ctx, nivelConjuro: 4 }, 'Celestial').vel, '60 pies, vuelo 60');
  const bestia = def('bestia').calc({ ...ctx, nivelConjuro: 3 }, 'Aire');
  igual('Espíritu bestial de aire nv 3', [bestia.ca, bestia.pg, bestia.ataques[0].dmg], [14, 25, '1d8+7']);
  const prim = def('primigenio').calc(ctx, 'Tierra');
  igual('Compañero primigenio (explorador 3, SAB +3)', [prim.ca, prim.pg, prim.ataques[0].dmg], [16, 20, '1d8+5']);
  const ves = def('vestigio').calc(ctx, 'Infernal');
  igual('Vestigio (brujo 5, CAR +3)', [ves.ca, ves.pg, ves.ataques[0].dmg, ves.ataques[0].tipo], [16, 24, '1d6+6', 'fuego']);
  const cp = nuevoCompanero(def('vestigio'), { key: 'sc_x', name: 'Vestige Companion' }, '', 'Infernal', ves);
  igual('Compañero nuevo: PG llenos', [cp.pg, cp.pgMax, cp.conc], [24, 24, false]);
  ok('Los de «Invocar…» son de concentración', nuevoCompanero(def('bestia'), null, '', 'Aire', bestia).conc === true);
  const owl = fichaSrd({ n: 'Owl', ca: 11, pg: 1, vel: 5, vuelo: 60, a: [['Talons', 3, '1', 'cortante']] }, 'Owl');
  igual('Familiar búho desde el SRD', [owl.ca, owl.pg, owl.vel, owl.ataques[0].hit], [11, 1, '5 pies, vuelo 60', '+3']);

  // ---------- Deck definitivo
  const cartas = cartasDe(recetasBase());
  ok(`Deck definitivo con todo (${cartas.length} cartas)`, cartas.length > 800);
  ok('Trae todos los conjuros', SPELLS.every((s) => cartas.some((c) => c.spellId === s.id)));
  ok('Sin repetidas', new Set(cartas.map((c) => c.uid)).size === cartas.length);
  igual('Ninguna carta con marcadores sin llenar', cartas.filter((c) => problemasDe(c, true).includes('marcador sin llenar')).map((c) => c.name), []);
  igual('Ninguna carta sin texto', cartas.filter((c) => problemasDe(c, true).includes('sin texto')).map((c) => c.name), []);

  // ---------- Habilidades que dan las subclases y especies de los libros aunque la entrada no traiga el efecto
  const canto = { ...newCharacter(), classId: 'mago', level: 3, useCustomSubclass: true, libros: null,
    customSubclass: { name: 'Bladesinger', libro: 'hof', rasgos: [{ id: 'r1', level: 3, name: 'Training in War and Song', desc: '', efectos: [] }] } };
  const dc = derive(canto);
  const el = dc.eleccionesEf.find((x) => x.e.t === 'hab');
  igual('Bladesinger: pide una habilidad', el?.opciones.map((x) => x[0]), ['Acrobacias', 'Atletismo', 'Interpretación', 'Persuasión']);
  const conAcro = derive({ ...canto, elecEf: { [el.clave]: 'Acrobacias' } });
  ok('Bladesinger: Acrobacias elegida queda con competencia', conAcro.profSkills.has('Acrobacias'));
  const yaTiene = derive({ ...canto, customSubclass: { ...canto.customSubclass, rasgos: [{ ...canto.customSubclass.rasgos[0], efectos: [{ t: 'hab', skill: 'Atletismo' }] }] } });
  igual('Si la entrada ya trae su habilidad, no se repite', yaTiene.eleccionesEf.filter((x) => x.e.t === 'hab').length, 0);
  const bm = derive({ ...newCharacter(), classId: 'guerrero', subclassId: 'maestro-batalla', level: 3 });
  const g1 = derive({ ...newCharacter(), classId: 'guerrero', subclassId: 'campeon', level: 3 });
  igual('Maestro de Batalla: una habilidad más (Estudiante de la Guerra)', bm.skillBudget.clase - g1.skillBudget.clase, 1);

  // ---------- Bladesinger: armas marciales y la Canción con INT
  const seren = { ...canto, weapons: ['daga', 'estoque', 'baston'], scoresAre: 'total', scores: { FUE: 8, DES: 16, CON: 15, INT: 17, SAB: 8, CAR: 8 },
    customSubclass: { ...canto.customSubclass, rasgos: [...canto.customSubclass.rasgos, { id: 'r2', level: 3, name: 'Bladesong', cost: 'BA', desc: 'x', uses: { n: 3, rest: 'DL' }, efectos: [] }] } };
  const ds = buildDeck(seren);
  const est = ds.rolls.find((r) => r.key === 'wpn_estoque');
  ok('Bladesinger: estoque con competencia', est && !/sin competencia/.test(est.nota || ''));
  const bas = ds.rolls.find((r) => r.key === 'wpn_baston');
  igual('Canción: el bastón ataca y daña con INT', [bas?.conInt?.hit, bas?.conInt?.dmg?.split(' / ')[0]], ['+5', '1d6+3']);
  ok('Sin la Canción el bastón sigue con FUE', bas?.desglose?.[0]?.[0] === 'Fuerza');
  ok('La daga (DES 16 = INT 17) no cambia', !ds.rolls.find((r) => r.key === 'wpn_daga')?.conInt);
  const efC = efectosActivos([{ id: 'cancion-espada' }], { mods: { INT: 3 } });
  igual('Canción: INT a las armas, +3 a la Concentración, Ventaja en Acrobacias', [efC.armaCon, efC.concBono, efC.ventHab.Acrobacias?.length], ['INT', 3, 1]);
  // ---------- Forma de Pavor (Undead Patron)
  const fp = ESTADOS.find((e) => e.id === 'forma-pavor');
  ok('Forma de Pavor se reconoce por su carta', fp?.carta.test('Form of Dread'));
  igual('Forma de Pavor: 1d10 + nivel de Brujo', fp?.efectos({ niveles: { brujo: 5 } }).tempDados, '1d10+5');
  // ---------- Explosión Agónica en el truco elegido
  const vela = (extra) => buildDeck({ ...newCharacter(), classId: 'brujo', level: 3, spells: ['estallido', 'toque-helado'], scoresAre: 'total', scores: { FUE: 8, DES: 14, CON: 14, INT: 10, SAB: 10, CAR: 16 }, choices: { invocaciones: ['explosion-agonica'], ...extra } });
  const v1 = vela({}); const v2 = vela({ agonicaTruco: 'toque-helado' });
  igual('Explosión Agónica: por defecto al Estallido', [v1.rolls.find((r) => r.name === 'Estallido Sobrenatural')?.dmg, v1.rolls.find((r) => r.name === 'Toque Helado')?.dmg], ['1d10+3', '1d10']);
  igual('Explosión Agónica elegida en Toque Helado', [v2.rolls.find((r) => r.name === 'Estallido Sobrenatural')?.dmg, v2.rolls.find((r) => r.name === 'Toque Helado')?.dmg], ['1d10', '1d10+3']);
  // ---------- Conjuros siempre preparados por nivel
  const ef = [['perdicion', 0], ['ceguera-sordera', 0], ['fuerza-fantasmal', 0], ['hablar-muertos', 5]].map(([spell, desdeNivel]) => ({ t: 'conjuro', spell, modo: 'siempre', desdeNivel }));
  const txt = agruparConjuros('', ef, 3);
  ok('Undead Spells: agrupados por nivel', /<b>Nivel 3:<\/b>[^<]*Perdición/.test(txt) && /<b>Nivel 5:<\/b>/.test(txt));
  igual('Texto escrito a mano: se respeta', agruparConjuros('Mi texto', ef, 3), 'Mi texto');

  // ---------- Modos que se activan desde su carta
  [['Forma Estelar', 'forma-estelar'], ['Defensa Superior', 'defensa-superior'], ['Atleta Sin Par', 'atleta-sin-par'], ['Voto de Enemistad', 'voto-enemistad'], ['Alas de Dragón', 'alas-dragon'], ['Furia de los Dioses', 'furia-dioses'], ['Shape-Shifter', 'cambiaformas'], ['Cambiaformas', 'cambiaformas']]
    .forEach(([n, id]) => igual(`«${n}» se activa`, ESTADOS.find((e) => e.carta.test(n))?.id, id));
  const efD = efectosActivos([{ id: 'defensa-superior' }, { id: 'atleta-sin-par' }], { mods: {} });
  ok('Defensa Superior: resiste todo menos fuerza', efD.resist.includes('cortante') && !efD.resist.includes('fuerza'));
  ok('Atleta Sin Par: Ventaja en Atletismo', efD.ventHab.Atletismo?.length === 1);
  const efCam = efectosActivos([{ id: 'cambiaformas' }], { mods: {} });
  ok('Shape-Shifter: Ventaja en pruebas de CAR', JSON.stringify(efCam.ventPrueba || {}).includes('CAR'));

  return { nombre: 'Compañeros y deck definitivo', total, problemas };
}
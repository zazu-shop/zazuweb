// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\companeros.prueba.js
// Compañeros e invocaciones (familiar, corcel, espíritu bestial, compañero primigenio, vestigio) y el deck definitivo.
import { COMPANEROS, companeroDe, nuevoCompanero, fichaSrd } from '../../src/pages/cartas/dnd/reglas/companeros';
import { recetasBase, cartasDe, problemasDe } from '../../src/pages/cartas/dnd/reglas/mazoCompleto';
import { SPELLS } from '../../src/pages/cartas/dnd/datos/dndData';
import { derive, newCharacter } from '../../src/pages/cartas/dnd/reglas/dndCalc';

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

  return { nombre: 'Compañeros y deck definitivo', total, problemas };
}
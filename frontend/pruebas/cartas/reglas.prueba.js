// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\reglas.prueba.js
// Reglas sueltas con resultado conocido: vetos de la Liga, condiciones, reservas de clase, baúl y espacios.
import { newCharacter, buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { prohibidoLiga, librosActivos } from '../../src/pages/cartas/dnd/datos/ligaT3';
import { ajustarTirada } from '../../src/pages/cartas/dnd/reglas/condiciones';
import { reservasDe, costeDe } from '../../src/pages/cartas/dnd/reglas/recursos';
import { nivelPorXp, objetosActivos } from '../../src/pages/cartas/dnd/reglas/baul';
import { recuperables } from '../../src/pages/cartas/dnd/reglas/recuperarEspacios';
import { conjurosSinPreparar } from '../../src/pages/cartas/dnd/exportar/resumen';
import { SPELLS } from '../../src/pages/cartas/dnd/datos/dndData';

export default function probar() {
  let total = 0; const problemas = [];
  const igual = (nombre, real, esperado) => { total++; if (JSON.stringify(real) !== JSON.stringify(esperado)) problemas.push(`${nombre}: da ${JSON.stringify(real)}, se esperaba ${JSON.stringify(esperado)}`); };

  // Liga: vetos
  igual('Buenas Bayas vetada', !!prohibidoLiga({ name: 'Goodberry' }, 'conjuro'), true);
  igual('House Cannith Heir vetado', !!prohibidoLiga({ name: 'House Cannith Heir' }, 'trasfondo'), true);
  igual('House Agent permitido', prohibidoLiga({ name: 'House Agent' }, 'trasfondo'), '');
  igual('Don Oscuro vetado', !!prohibidoLiga({ name: 'Echoing Soul', tag: 'Dote de Don Oscuro (Dark Gift)' }, 'carta'), true);
  igual('Haunted One permitido', prohibidoLiga({ name: 'Haunted One' }, 'trasfondo'), '');
  igual('2024 libre: todos los libros', librosActivos({}).has('2014'), true);
  igual('Liga: sin 2014', librosActivos({ liga: { activa: true }, libros: ['2014'] }).has('2014'), false);

  // Condiciones
  igual('Envenenado + Invisible se anulan', ajustarTirada({ tipo: 'golpe', titulo: 'Espada', golpe: 5 }, ['envenenado', 'invisible']).ventaja, 'normal');
  igual('Cansancio 2 resta 4', ajustarTirada({ tipo: 'golpe', titulo: 'Espada', golpe: 5 }, [], 2).golpe, 1);
  igual('Apresado: desventaja en salvación de DES', ajustarTirada({ tipo: 'golpe', titulo: 'Salvación de Destreza', prueba: 'Tirada de salvación', golpe: 2 }, ['apresado']).ventaja, 'desventaja');

  // Reservas de clase
  const monje = buildDeck({ ...newCharacter(), classId: 'monje', level: 5 });
  const res = reservasDe(monje.cards);
  igual('Monje 5 tiene 5 puntos', res.monje?.card.uses.n, 5);
  igual('Golpe Aturdidor cuesta 1 punto', costeDe(monje.cards.find((c) => c.name === 'Golpe Aturdidor'), res), { reserva: 'monje', n: 1 });

  // Baúl y espacios
  igual('900 XP es nivel 3', nivelPorXp(900), 3);
  igual('Objeto sin sintonizar no suma', objetosActivos({ objetos: [{ magico: true, sintonia: true, sintonizado: false, bonos: { ca: 1 } }] }).length, 0);
  igual('Recuperables hasta nivel 2', recuperables([4, 3, 2], { 1: 2, 3: 1 }, 2), [{ nivel: 1, gastados: 2 }]);
  const conAnillo = buildDeck({ ...newCharacter(), classId: 'mago', level: 5, baul: { objetos: [{ nombre: 'Anillo', magico: true, sintonia: true, sintonizado: true, bonos: { ca: 1 } }] } }).d.ac;
  igual('Anillo de Protección +1 CA', conAnillo - buildDeck({ ...newCharacter(), classId: 'mago', level: 5 }).d.ac, 1);

  // Ficha: los conjuros sin preparar van aparte y nunca se repiten con la lista principal
  const de = (cl, L, n) => SPELLS.filter((x) => x.cls.includes(cl) && x.lvl === L).slice(0, n).map((x) => x.id);
  const sinRepetir = (ch) => {
    const { d, cards } = buildDeck(ch);
    const principal = new Set(cards.filter((c) => c.kind === 'spell' && !c.sinPreparar).map((c) => c.name));
    return conjurosSinPreparar(ch, d, cards).filter((x) => principal.has(x.name)).length;
  };
  for (const [cl, sub] of [['mago', ''], ['clerigo', 'vida'], ['druida', 'tierra'], ['paladin', 'devocion']]) {
    for (const L of [3, 9, 17, 20]) {
      const lista = [...de(cl, 1, 8), ...de(cl, 2, 5), ...de(cl, 3, 5), ...de(cl, 5, 3)];
      igual(`Sin repetir: ${cl} ${L}`, sinRepetir({ ...newCharacter(), classId: cl, subclassId: sub, level: L, spells: lista, prepared: lista.slice(0, 3) }), 0);
    }
  }
  const bardo = buildDeck({ ...newCharacter(), classId: 'bardo', level: 9, spells: de('bardo', 1, 6) });
  igual('Bardo: sin bloque «sin preparar»', conjurosSinPreparar({ classId: 'bardo' }, bardo.d, bardo.cards).length, 0);
  const libro20 = [...de('mago', 1, 10), ...de('mago', 2, 6), ...de('mago', 3, 6)];
  const m1 = libro20.find((id) => SPELLS.find((x) => x.id === id).lvl === 1 && SPELLS.find((x) => x.id === id).t === '1A');
  const d3 = libro20.filter((id) => SPELLS.find((x) => x.id === id).lvl === 3).slice(0, 2);
  const mago20 = { ...newCharacter(), classId: 'mago', level: 20, spells: libro20, prepared: [], magoAlto: { maestria1: m1, distintivos: d3 } };
  const r20 = buildDeck(mago20);
  igual('Mago 20: Maestría y Distintivos siempre preparados', [m1, ...d3].map((id) => r20.d.siempre.has(id)), [true, true, true]);
  igual('Mago 20: no salen como «sin preparar»', conjurosSinPreparar(mago20, r20.d, r20.cards).some((x) => [m1, ...d3].includes(x.id)), false);
  igual('Mago 20: siguen contando en el libro', r20.d.conjurosCuenta.enLista, libro20.length);
  igual('Mago 17: Maestría todavía no aplica', buildDeck({ ...mago20, level: 17 }).d.siempre.has(m1), false);
  // Herramientas de la clase y de las dotes de origen
  const bardoArt = buildDeck({ ...newCharacter(), classId: 'bardo', level: 2, speciesId: 'humano', speciesFeat: 'artesano', backgroundId: 'artista' }).d;
  igual('Bardo artista humano (Artesano): instrumentos del bardo, de Músico y herramientas de Artesano', ['bardo', 'dote Músico', 'dote Artesano'].map((t) => bardoArt.herramientasExtra.some((h) => h.includes(t))), [true, true, true]);
  igual('Pícaro: herramientas de ladrón', buildDeck({ ...newCharacter(), classId: 'picaro', level: 1 }).d.herramientasExtra.some((h) => /ladrón/.test(h)), true);
  return { nombre: 'Reglas sueltas', total, problemas };
}

// Detalles de las cartas: SRD traducido o resumen propio
{
  const { detalleDe } = await import('../../src/pages/cartas/dnd/datos/detalles.js');
  const ok = (c, m) => { if (!c) throw new Error(m); };
  ok(detalleDe({ spellId: 'palabra-curativa' })?.fuente === 'srd', 'Palabra Curativa con texto del SRD');
  ok(detalleDe({ spellId: 'guarda-cuchillas' })?.fuente === 'resumen', 'Guarda de Cuchillas como resumen propio');
  ok(/d6/.test(detalleDe({ key: 'cl_inspiracion-bardica' }, ['bardo'])?.texto || ''), 'Inspiración Bárdica tiene detalle');
  ok(detalleDe({ key: 'cl_no-existe' }, ['bardo']) === null, 'carta sin detalle da null');
  for (const sp of SPELLS) ok(detalleDe({ spellId: sp.id })?.texto, `conjuro ${sp.id} sin detalles`);
  ok(/12d6/.test(detalleDe({ spellId: 'rociada-prismatica' })?.texto || ''), 'Rociada Prismática con su tabla');
  const { detalleDeCarta } = await import('../../src/pages/cartas/dnd/datos/detalles.js');
  const { conSaltos } = await import('../../src/pages/cartas/comun/saltos.js');
  const dm = detalleDeCarta({ key: 'sp_dual-mind', name: 'Dual Mind', cost: 'Pasiva', right: 'Ventaja SAB/CAR', lib: 'EFA', desc: 'Ventaja en salvaciones de <b>SAB</b> y <b>CAR</b>.' });
  ok(dm?.fuente === 'carta' && /SAB/.test(dm.texto) && /Pasiva/.test(dm.texto), 'rasgo de la biblioteca: detalle desde su carta');
  ok(/<br>/.test(detalleDeCarta({ desc: 'Primera línea\nSegunda línea' }).texto), 'el detalle respeta los saltos de línea');
  ok(conSaltos('uno\ndos\n\ntres') === 'uno<br>dos<br><br>tres' && conSaltos('<p>a</p>\n<p>b</p>') === '<p>a</p><p>b</p>', 'conSaltos: saltos escritos sí, los del formato HTML no');
  // Lo cargado de otros libros (biblioteca del club): resumen con nuestras palabras para cada entrada
  const { LIBROS_DET } = await import('../../src/pages/cartas/dnd/datos/detallesLibros.js');
  for (const [lb, lib] of Object.entries(LIBROS_DET)) for (const [k, e] of Object.entries(lib)) {
    ok(/^<p><i>[^<]+<\/i><\/p><p>/.test(e.texto) && e.texto.replace(/<[^>]+>/g, '').length > 40, `${lb}/${k}: detalle vacío o sin cabecera`);
    ok(!e.padre || lib[e.padre], `${lb}/${k}: su especie o subclase no tiene detalle`);
  }
  const kal = detalleDe({ key: 'sp_dual-mind', kind: 'species', name: 'Dual Mind', costSub: 'Kalashtar', libro: 'efa', desc: 'x' });
  ok(kal?.fuente === 'resumen' && /Rasgo de Kalashtar/.test(kal.texto) && /Sobre Kalashtar/.test(kal.texto), 'Dual Mind: resumen del libro con su especie');
  ok(/Sobre Grave Domain/.test(detalleDe({ key: 'sc_path-to-the-grave', kind: 'subclass', name: 'Path to the Grave', tag: 'Grave Domain · Nv 3', libro: 'rhw' })?.texto || ''), 'rasgo de subclase del club con detalle');
  ok(/Dote general/.test(detalleDe({ key: 'feat_club-cold-caster', name: 'Cold Caster', libro: 'phb' })?.texto || ''), 'dote del club marcada como PHB: se encuentra igual');
  ok(/Nivel 1 · Evocación/.test(detalleDe({ key: 'spell_x', kind: 'spell', custom: true, spellId: 'x', name: 'Frost Nova', libro: 'wow' })?.texto || ''), 'conjuro del club con detalle');
  ok(/Sobre Sorrow Knight/.test(detalleDe({ key: 'sc_despairing-strikes', kind: 'subclass', name: 'Despairing Strikes', tag: 'Sorrow Knight · Nv 3', libro: 'ddbd' })?.texto || ''), 'Sorrow Knight (Drops): rasgo con detalle');
  ok(/Sobre Circle of Vermin/.test(detalleDe({ key: 'sc_vermin-companions', kind: 'subclass', name: 'Vermin Companions', tag: 'Circle of Vermin · Nv 3', libro: 'ddbd' })?.texto || ''), 'Circle of Vermin (Drops): rasgo con detalle');
  ok(/Nivel 4 · Conjuración/.test(detalleDe({ key: 'spell_cv', kind: 'spell', custom: true, spellId: 'cv', name: 'Conjure Vermin', libro: 'ddbd' })?.texto || ''), 'Conjure Vermin (Drops) con detalle');
  ok(/Nivel 3 · Conjuración/.test(detalleDe({ key: 'spell_cf', kind: 'spell', custom: true, spellId: 'cf', name: 'Chilling Fog', libro: 'ddbd' })?.texto || ''), 'Chilling Fog (Drops) con detalle');
  ok(/Nivel 3 · Nigromancia/.test(detalleDe({ key: 'spell_bd', kind: 'spell', custom: true, spellId: 'bd', name: 'Bolster from Death', libro: 'ddbd' })?.texto || ''), 'Bolster from Death (Drops) con detalle');
  const bg = detalleDe({ key: 'bg_alert', kind: 'background', name: 'Alerta', featId: 'alerta', trasfondo: { name: 'Ice Fisher', abilities: [], skills: [] }, libro: 'hof' });
  ok(/Diez Ciudades/.test(bg?.texto || ''), 'trasfondo del club: dote del PHB + trasfondo del libro');
  ok(/Shadowmoor/.test(detalleDe({ key: 'bg_shadowmoor-hexer', kind: 'background', name: 'Shadowmoor Hexer', trasfondo: { name: 'Shadowmoor Expert', abilities: [], skills: [] }, libro: 'lfl', desc: '' })?.texto || ''), 'trasfondo y dote del club');
  console.log('  ✔ detalles de cartas (todos los conjuros)');
}

// Detalles de especies, dotes de origen y trasfondos
{
  const { detalleDe } = await import('../../src/pages/cartas/dnd/datos/detalles.js');
  const { SPECIES, BACKGROUNDS } = await import('../../src/pages/cartas/dnd/datos/dndData.js');
  const ok = (c, m) => { if (!c) throw new Error(m); };
  for (const sp of Object.keys(SPECIES)) for (const bg of Object.keys(BACKGROUNDS)) {
    const { cards } = buildDeck({ ...newCharacter(), classId: 'guerrero', level: 5, speciesId: sp, backgroundId: bg });
    cards.filter((c) => /^(sp_|bg_|spf_)/.test(c.key)).forEach((c) => ok(detalleDe(c), `${sp}/${bg}: ${c.key} sin detalles`));
  }
  const { cards } = buildDeck({ ...newCharacter(), classId: 'bardo', level: 2, speciesId: 'humano', backgroundId: 'soldado' });
  ok(/Atletismo y Intimidación/.test(detalleDe(cards.find((c) => c.key.startsWith('bg_'))).texto), 'la dote del trasfondo trae el trasfondo');
  ok(detalleDe(cards.find((c) => c.key === 'sp_ingenioso')).fuente === 'srd', 'Ingenioso del SRD');
  console.log('  ✔ detalles de especies y trasfondos');
}

// Detalles de las 12 clases: todos sus rasgos, subclases y elecciones; y ninguna clase toma prestado el texto de otra
{
  const { detalleDe } = await import('../../src/pages/cartas/dnd/datos/detalles.js');
  const { CLASSES } = await import('../../src/pages/cartas/dnd/datos/dndData.js');
  const { ELECCIONES } = await import('../../src/pages/cartas/dnd/datos/dndElecciones.js');
  const ok = (c, m) => { if (!c) throw new Error(m); };
  for (const [cls, def] of Object.entries(CLASSES)) {
    if (cls === 'propia') continue;
    for (const sub of def.subclasses || []) {
      const { cards } = buildDeck({ ...newCharacter(), classId: cls, level: 20, subclassId: sub.id, speciesId: 'humano', backgroundId: 'sabio' });
      cards.filter((c) => /^(cl|sc)_/.test(c.key)).forEach((c) => ok(detalleDe(c, [cls]), `${cls}/${sub.name}: ${c.key} sin detalles`));
    }
  }
  for (const es of Object.values(ELECCIONES)) for (const e of es) for (const o of e.opciones) ok(detalleDe({ key: `el_${e.key}_${o.id}` }), `elección ${e.key}/${o.id} sin detalles`);
  // La Pericia del pícaro (nivel 1 y 6) no es la del bardo
  const pi = buildDeck({ ...newCharacter(), classId: 'picaro', level: 6, speciesId: 'humano', backgroundId: 'sabio' }).cards;
  ok(/Juego de Manos y Sigilo/.test(detalleDe(pi.find((c) => c.key === 'cl_pericia'), ['picaro']).texto), 'la Pericia del pícaro es la suya');
  console.log('  ✔ detalles de las 12 clases');
}
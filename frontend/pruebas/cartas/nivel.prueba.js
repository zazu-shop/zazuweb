// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\nivel.prueba.js
// Subir y bajar de nivel sin romper nada: cada clase y subclase, con conjuros de todos los niveles marcados,
// dotes en todas las mejoras y elecciones de clase, se lleva del 20 al 1 y de vuelta al 20.
// En cada paso: el mazo se arma, los números son números, no quedan conjuros de un nivel que no lanzas
// y el resumen sale entero. Al volver al 20 el personaje tiene lo mismo que al principio (no se perdió nada).
import { newCharacter, buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { resumenTexto } from '../../src/pages/cartas/dnd/exportar/resumen';
import { CLASSES, SPELLS } from '../../src/pages/cartas/dnd/datos/dndData';
import { ELECCIONES } from '../../src/pages/cartas/dnd/datos/dndElecciones';
import { pendientesDe, antesDe, dotesTomadas, motivoDote, motivoEleccion, faltasDotes } from '../../src/pages/cartas/dnd/reglas/revisar';
import { featById } from '../../src/pages/cartas/dnd/datos/dndData';
import { cambiosConjurosLiga, reglasPropias } from '../../src/pages/cartas/dnd/reglas/revisar';
import { revisarReglasClub } from '../../src/pages/cartas/dnd/reglas/bibliotecaTipos';

const malo = (t) => /\{[a-zA-Z:]+\}|undefined|NaN|\[object/.test(String(t));

export default function probar() {
  let total = 0; const problemas = [];
  const ids = Object.keys(CLASSES).filter((id) => id !== 'propia');
  const firma = (r) => r.cards.map((c) => c.key).sort().join(',');
  for (const cl of ids) for (const sub of CLASSES[cl].subclasses.slice(0, 2)) {
    const choices = {};
    (ELECCIONES[cl] || []).forEach((e) => { choices[e.key] = e.unica ? e.opciones[0].id : e.opciones.map((o) => o.id); });
    const lista = SPELLS.filter((s) => s.cls.includes(CLASSES[cl].list || 'x')).map((s) => s.id);
    const base = {
      ...newCharacter(), classId: cl, subclassId: sub.id, speciesId: 'humano', backgroundId: 'sabio', choices, spells: lista,
      prepared: lista.filter((id) => SPELLS.find((s) => s.id === id).lvl > 0).slice(0, 40),
      feats: Object.fromEntries([4, 6, 8, 10, 12, 14, 16, 19].map((l) => [l, { id: l === 19 ? 'don-fortaleza' : 'asi', abilities: ['CON', 'DES'] }])),
      weapons: ['espada-larga', 'daga'],
    };
    const niveles = [20, 17, 12, 9, 5, 3, 2, 1, 2, 3, 4, 5, 7, 11, 15, 20];
    let primera = null;
    for (const lvl of niveles) {
      const ch = { ...base, level: lvl };
      const id = `${cl}/${sub.id}/${lvl}`;
      total++;
      let r;
      try { r = buildDeck(ch); } catch (e) { problemas.push(`${id} se rompe: ${e.message}`); continue; }
      const { d, cards, rolls } = r;
      if (d.lvl !== lvl) problemas.push(`${id} nivel ${d.lvl}`);
      if (![d.hp, d.ac, d.speed, d.prof, d.initiative].every(Number.isFinite) || d.hp <= 0) problemas.push(`${id} números raros (PG ${d.hp})`);
      const altos = cards.filter((c) => c.kind === 'spell' && !c.via && !c.siempre && d.caster && d.maxSpellLevel && c.spellLevel > d.maxSpellLevel);
      if (altos.length) problemas.push(`${id} conjuros de un nivel que no lanza: ${altos.slice(0, 3).map((c) => c.name).join(', ')}`);
      if (d.conjurosCuenta && d.conjurosCuenta.preparadosElegidos > lista.length) problemas.push(`${id} preparados imposibles`);
      cards.forEach((c) => ['name', 'desc', 'left', 'right'].forEach((k) => { if (c[k] != null && malo(c[k])) problemas.push(`${id} ${c.key}.${k}`); }));
      rolls.forEach((x) => { if (malo(JSON.stringify(x))) problemas.push(`${id} tirada ${x.name}`); });
      try { if (malo(resumenTexto(ch).replace(/\{[a-z]+\}/g, ''))) problemas.push(`${id} resumen`); } catch (e) { problemas.push(`${id} resumen se rompe: ${e.message}`); }
      try { pendientesDe(ch, d); } catch (e) { problemas.push(`${id} pendientes se rompe: ${e.message}`); }
      if (lvl === 20) { if (primera == null) primera = firma(r); else if (firma(r) !== primera) problemas.push(`${id} al volver al 20 cambió el mazo`); }
    }
  }
  // Multiclase: aunque se escriba de más, el nivel total no pasa de 20
  for (const [a, b] of [['guerrero', 'mago'], ['clerigo', 'brujo'], ['picaro', 'explorador']]) {
    total++;
    const ch = { ...newCharacter(), classId: a, subclassId: CLASSES[a].subclasses[0].id, level: 18, multiclaseOn: true, multiclase: [{ classId: b, level: 9, subclassId: CLASSES[b].subclasses[0].id }] };
    try {
      const { d } = buildDeck(ch);
      if (d.lvlTotal > 20 || d.prof > 6) problemas.push(`${a}/${b} nivel total ${d.lvlTotal}`);
    } catch (e) { problemas.push(`${a}/${b} se rompe: ${e.message}`); }
  }
  // Dotes según las reglas 2024: no se repiten (salvo las repetibles) y piden sus requisitos
  const casos = [
    // [clase, puntuaciones, dotes, clave a revisar, ¿vale?]
    ['mago', { FUE: 8 }, { 4: { id: 'maestro-armas-pesadas' } }, 4, false], // pide FUE 13
    ['guerrero', { FUE: 15 }, { 4: { id: 'maestro-armas-pesadas' } }, 4, true],
    ['guerrero', {}, { 4: { id: 'centinela' }, 6: { id: 'centinela' } }, 6, false], // repetida
    ['guerrero', {}, { 4: { id: 'asi' }, 6: { id: 'asi' } }, 6, true], // repetible
    ['guerrero', {}, { 4: { id: 'habil' }, 6: { id: 'habil' } }, 6, true], // repetible
    ['guerrero', {}, { 4: { id: 'alerta' } }, 4, true],
    ['mago', {}, { 4: { id: 'maestro-escudo' } }, 4, false], // sin escudos
    ['guerrero', {}, { 4: { id: 'lanzador-guerra' } }, 4, false], // no lanza conjuros
    ['clerigo', {}, { 4: { id: 'lanzador-guerra' } }, 4, true],
    ['mago', {}, { 4: { id: 'acorazado-pesado' } }, 4, false], // pide armadura media
  ];
  for (const [cl, sc, feats, clave, vale] of casos) {
    total++;
    const ch = { ...newCharacter(), classId: cl, level: 8, backgroundId: 'soldado', scores: { ...newCharacter().scores, ...sc }, feats };
    const { d } = buildDeck(ch);
    const m = motivoDote(featById(feats[clave].id), antesDe(ch, clave), dotesTomadas(d, clave));
    if (!!m === vale) problemas.push(`dote ${feats[clave].id} en ${cl} nivel ${clave}: ${vale ? `debería valer (${m})` : 'no debería valer'}`);
  }
  // Acorazado Moderado (nivel 4) da armadura media: con eso, Fuertemente Acorazado vale en el 8
  total++;
  {
    const ch = { ...newCharacter(), classId: 'mago', level: 8, backgroundId: 'sabio', feats: { 4: { id: 'acorazado-moderado', abilities: ['FUE'] }, 8: { id: 'acorazado-pesado', abilities: ['FUE'] } } };
    const { d } = buildDeck(ch);
    const m = motivoDote(featById('acorazado-pesado'), antesDe(ch, 8), dotesTomadas(d, 8));
    if (m) problemas.push(`Fuertemente Acorazado tras Moderado debería valer (${m})`);
  }
  // Estilo de Combate como dote: pide el rasgo; un estilo que ya tienes no vale; el segundo estilo se aplica
  {
    total += 4;
    const mago = { ...newCharacter(), classId: 'mago', level: 8, feats: { 4: { id: 'estilo-combate', estilo: 'defensa' } } };
    if (!motivoDote(featById('estilo-combate'), antesDe(mago, 4), [])) problemas.push('Estilo de Combate en un mago debería pedir el rasgo');
    const g = { ...newCharacter(), classId: 'guerrero', level: 8, armorId: 'cota-mallas', fightingStyle: 'defensa', feats: { 4: { id: 'estilo-combate', estilo: 'defensa' }, 6: { id: 'estilo-combate', estilo: 'arqueria' } } };
    const { d } = buildDeck(g);
    if (!motivoEleccion(featById('estilo-combate'), g.feats[4], d, 4)) problemas.push('Defensa repetida como dote debería avisar');
    if (motivoEleccion(featById('estilo-combate'), g.feats[6], d, 6)) problemas.push('Arquería como segundo estilo debería valer');
    if (!d.estilos.has('arqueria')) problemas.push('el estilo de la dote no se aplica');
  }
  // Adepto Elemental: repetible con otro tipo de daño
  {
    total += 2;
    const ch = { ...newCharacter(), classId: 'mago', level: 8, feats: { 4: { id: 'adepto-elemental', tipo: 'fuego', abilities: ['INT'] }, 8: { id: 'adepto-elemental', tipo: 'fuego', abilities: ['INT'] } } };
    const { d } = buildDeck(ch);
    if (!faltasDotes(d, ch).some((x) => /otro tipo de daño/.test(x))) problemas.push('Adepto Elemental con el mismo tipo debería avisar');
    const ok = { ...ch, feats: { ...ch.feats, 8: { ...ch.feats[8], tipo: 'frío' } } };
    if (faltasDotes(buildDeck(ok).d, ok).some((x) => /Adepto/.test(x))) problemas.push('Adepto Elemental con otro tipo debería valer');
  }
  // Dote del club con requisitos cargados
  {
    total += 2;
    const card = { id: 'x1', name: 'Dote del club', kind: 'custom', requisito: { nivel: 4, car: ['FUE'] } };
    const flojo = { ...newCharacter(), classId: 'mago', level: 4, scores: { ...newCharacter().scores, FUE: 8 }, customCards: [card], feats: { 4: { id: 'club:x1' } } };
    if (!faltasDotes(buildDeck(flojo).d, flojo).some((x) => /FUE 13/.test(x))) problemas.push('dote del club debería pedir FUE 13');
    const fuerte = { ...flojo, classId: 'guerrero', scores: { ...flojo.scores, FUE: 15 } };
    if (faltasDotes(buildDeck(fuerte).d, fuerte).some((x) => /no vale/.test(x))) problemas.push('dote del club con FUE 15 debería valer');
  }
  // Reglas 2024 del personaje: idiomas, armadura pesada, Sigilo, multiclase, cambios de conjuros en la Liga, club
  {
    total += 9;
    const pic = { ...newCharacter(), classId: 'picaro', level: 1 };
    const dp = buildDeck(pic).d;
    if (dp.idiomasCuantos !== 3 || !dp.idiomas.includes('Común') || !dp.idiomas.includes('Jerga de Ladrones')) problemas.push(`pícaro: idiomas ${dp.idiomasCuantos} ${dp.idiomas}`);
    if (!pendientesDe(pic, dp).some(([t]) => /Idiomas/.test(t))) problemas.push('faltan idiomas y no se avisa');
    const exp = buildDeck({ ...newCharacter(), classId: 'explorador', level: 2 }).d;
    if (exp.idiomasCuantos !== 4) problemas.push(`explorador nv2: ${exp.idiomasCuantos} idiomas (deben ser 4)`);
    const pl = { ...newCharacter(), classId: 'guerrero', level: 1, armorId: 'placas', scores: { ...newCharacter().scores, FUE: 10 } };
    const dl = buildDeck(pl).d; const df = buildDeck({ ...pl, scores: { ...pl.scores, FUE: 15 } }).d;
    if (!dl.armaduraLenta || dl.speed !== df.speed - 10) problemas.push(`placas con FUE 10: velocidad ${dl.speed} vs ${df.speed}`);
    if (!dl.desvHab?.Sigilo) problemas.push('placas sin desventaja en Sigilo');
    const mc = { ...newCharacter(), classId: 'guerrero', level: 3, scores: { FUE: 15, DES: 10, CON: 14, INT: 8, SAB: 12, CAR: 10 }, multiclaseOn: true, multiclase: [{ classId: 'mago', level: 1 }] };
    if (!pendientesDe(mc, buildDeck(mc).d).some(([t]) => /Multiclase/.test(t))) problemas.push('multiclase a mago sin INT 13 debería avisar');
    const bardo = { ...newCharacter(), classId: 'bardo', level: 5, liga: { activa: true }, spells: ['palabra-curativa', 'dormir', 'burla-cruel'], baseLiga: { level: 4, spells: ['palabra-curativa', 'dormir', 'burla-cruel', 'hechizar-persona', 'ola-atronadora'] } };
    const bd = buildDeck(bardo).d;
    if (!cambiosConjurosLiga(bardo, bd)) problemas.push('bardo que cambia 2 conjuros en un nivel debería avisar en la Liga');
    if (cambiosConjurosLiga({ ...bardo, spells: [...bardo.spells, 'ola-atronadora'] }, bd)) problemas.push('bardo que cambia 1 conjuro en un nivel debería valer');
    if (!revisarReglasClub('clase', { hitDie: 7, saves: ['FUE'], hab: { n: 2 }, asi: [4, 8, 12, 16, 19] }).length || revisarReglasClub('trasfondo', { abilities: ['FUE', 'DES', 'CON'], skills: ['Atletismo', 'Sigilo'], tool: 'Dados', feat: 'alerta' }).length) problemas.push('revisión de reglas del club');
  }
  {
    total += 2;
    const raro = { ...newCharacter(), backgroundId: '', customBackground: 'Del club', customBg: { abilities: ['FUE', 'DES', ''], skills: ['Atletismo'], tool: '', feat: '' } };
    if (!reglasPropias(raro, buildDeck(raro).d).some((t) => /Trasfondo/.test(t))) problemas.push('trasfondo propio incompleto debería avisar en pendientes');
    const nuevo = newCharacter();
    if (reglasPropias(nuevo, buildDeck(nuevo).d).length) problemas.push(`personaje nuevo no debería tener avisos de contenido propio: ${reglasPropias(nuevo, buildDeck(nuevo).d)}`);
  }
  return { nombre: 'Subir y bajar de nivel', total, problemas };
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\pregenerados.prueba.js
// Cada pregenerado en nivel 1 (Rookie), 2 y 3: habilidades, pericias, trucos, conjuros y elecciones exactos,
// sin conjuros sueltos, solo con el PHB y sin avisos de las reglas de la Liga.
import { buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { PREGENERADOS, crearDesdePregenerado } from '../../src/pages/cartas/dnd/datos/pregenerados';
import { BACKGROUNDS } from '../../src/pages/cartas/dnd/datos/dndData';
import { avisosLiga } from '../../src/pages/cartas/dnd/datos/ligaT3';

export default function probar() {
  let total = 0; const problemas = [];
  for (const nivel of [1, 2, 3]) for (const p of PREGENERADOS) {
    total++;
    const ch = crearDesdePregenerado(p, { nivel, liga: { mesa: nivel === 1 ? 'rookies' : 'regular' } });
    const { d } = buildDeck(ch);
    const id = `${p.id} nv${nivel}`;
    const bgSk = BACKGROUNDS[ch.backgroundId]?.skills || [];
    const propias = (ch.skills || []).filter((s) => !bgSk.includes(s)).length;
    if (propias !== d.skillBudget.total) problemas.push(`${id}: habilidades ${propias} de ${d.skillBudget.total}`);
    if ((ch.expertise || []).length !== d.expertiseBudget) problemas.push(`${id}: pericias ${(ch.expertise || []).length} de ${d.expertiseBudget}`);
    const cc = d.conjurosCuenta;
    if (cc) {
      if (cc.trucosElegidos !== cc.trucos) problemas.push(`${id}: trucos ${cc.trucosElegidos} de ${cc.trucos}`);
      if (cc.preparadosElegidos > cc.preparados) problemas.push(`${id}: preparados ${cc.preparadosElegidos} de ${cc.preparados}`);
      if (cc.libro && cc.enLista > cc.libro) problemas.push(`${id}: libro ${cc.enLista} de ${cc.libro}`);
    }
    const sueltos = (ch.spells || []).filter((x) => !d.granted.has(x) && !d.siempre.has(x));
    if (!d.caster && !(d.lanzadores || []).length && sueltos.length) problemas.push(`${id}: conjuros sin fuente ${sueltos}`);
    d.elecciones.forEach((x) => { if (x.elegidas.length < x.cuantas) problemas.push(`${id}: ${x.e.key} ${x.elegidas.length} de ${x.cuantas}`); });
    if ([...d.libros].join() !== 'phb') problemas.push(`${id}: libros ${[...d.libros]}`);
    const avisos = avisosLiga({ ...ch, liga: { ...ch.liga, faccion: 'edin', alineamiento: 'Neutral bueno' } }, d).filter((a) => !/sugerencia/.test(a));
    avisos.forEach((a) => problemas.push(`${id}: Liga · ${a}`));
  }
  return { nombre: 'Pregenerados', total, problemas };
}
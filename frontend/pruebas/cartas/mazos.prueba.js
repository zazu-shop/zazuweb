// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\mazos.prueba.js
// Arma miles de mazos (las 12 clases × sus subclases × especies × linajes × niveles 1, 3, 5, 11 y 20)
// y revisa que ninguna carta quede con un valor sin calcular ({…}, undefined, NaN) y que no se repitan claves.
import { newCharacter, buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { resumenTexto } from '../../src/pages/cartas/dnd/exportar/resumen';
import { CLASSES, SPECIES, SPELLS, FEATS } from '../../src/pages/cartas/dnd/datos/dndData';
import { ELECCIONES } from '../../src/pages/cartas/dnd/datos/dndElecciones';

const malo = (t) => /\{[a-zA-Z:]+\}|undefined|NaN|\[object/.test(String(t));

export default function probar() {
  let total = 0; const problemas = [];
  const dotes = FEATS.filter((f) => f.type !== 'epic');
  let fi = 0;
  for (const cl of Object.keys(CLASSES)) for (const sub of CLASSES[cl].subclasses) for (const sp of Object.keys(SPECIES)) {
    for (const lin of Object.keys(SPECIES[sp].lineages || { '': 1 })) for (const lvl of [1, 3, 5, 11, 20]) {
      const choices = {};
      (ELECCIONES[cl] || []).forEach((e) => { choices[e.key] = e.unica ? e.opciones[total % e.opciones.length].id : e.opciones.map((o) => o.id); });
      const ch = {
        ...newCharacter(), classId: cl, subclassId: sub.id, speciesId: sp, lineage: lin, level: lvl, backgroundId: 'sabio', choices,
        speciesFeat: 'iniciado-druida', speciesSpells: { c1: 'artesania-druidica', c2: 'resistencia', s1: 'enmaranar' },
        feats: { 4: { id: dotes[fi++ % dotes.length].id, abilities: ['FUE', 'DES'], spell: '' }, 19: { id: 'don-fortaleza', abilities: ['CON'] } },
        spells: SPELLS.filter((s) => s.cls.includes(CLASSES[cl].list || 'mago')).slice(0, 25).map((s) => s.id),
        weapons: ['espada-larga', 'arco-largo', 'jabalina'],
      };
      const { cards, rolls, d } = buildDeck(ch);
      total++;
      const id = `${cl}/${sub.id}/${sp}${lin ? `/${lin}` : ''}/${lvl}`;
      cards.forEach((c) => ['name', 'desc', 'left', 'right', 'req', 'cost', 'tag'].forEach((k) => { if (c[k] != null && malo(c[k])) problemas.push(`${id} ${c.key}.${k}: ${String(c[k]).slice(0, 100)}`); }));
      rolls.forEach((r) => { if (malo(JSON.stringify(r))) problemas.push(`${id} tirada ${r.name}`); });
      if (malo(resumenTexto(ch).replace(/\{[a-z]+\}/g, ''))) problemas.push(`${id} resumen`);
      if (![d.hp, d.ac, d.speed].every(Number.isFinite)) problemas.push(`${id} PG/CA/velocidad no numéricos`);
      const claves = new Set();
      cards.forEach((c) => { if (claves.has(c.key)) problemas.push(`${id} clave repetida ${c.key}`); claves.add(c.key); });
    }
  }
  return { nombre: 'Mazos de una clase', total, problemas };
}
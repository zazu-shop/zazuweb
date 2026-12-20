// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\multiclase.prueba.js
// Todas las parejas de clases en varios repartos de nivel, más casos con resultado conocido (espacios, PG).
import { newCharacter, buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { resumenTexto } from '../../src/pages/cartas/dnd/exportar/resumen';
import { CLASSES, SPELLS } from '../../src/pages/cartas/dnd/datos/dndData';

const malo = (t) => /\{[a-zA-Z:]+\}|undefined|NaN|\[object/.test(String(t));

export default function probar() {
  let total = 0; const problemas = [];
  const ids = Object.keys(CLASSES).filter((id) => id !== 'propia');
  for (const a of ids) for (const b of ids) if (a !== b) for (const [la, lb] of [[1, 1], [3, 2], [5, 3], [2, 5], [10, 10], [17, 3]]) {
    const subA = CLASSES[a].subclasses[total % CLASSES[a].subclasses.length].id;
    const subB = CLASSES[b].subclasses[total % CLASSES[b].subclasses.length].id;
    const ch = {
      ...newCharacter(), classId: a, subclassId: subA, level: la, multiclaseOn: true, multiclase: [{ classId: b, level: lb, subclassId: subB }], speciesId: 'humano', backgroundId: 'sabio',
      spells: SPELLS.filter((s) => s.cls.includes(CLASSES[a].list || 'x') || s.cls.includes(CLASSES[b].list || 'x')).slice(0, 30).map((s) => s.id),
      feats: { 4: { id: 'mejora-caracteristica', abilities: ['FUE', 'DES'] }, [`${b}:4`]: { id: 'alerta', abilities: [] } }, weapons: ['espada-larga', 'arco-largo'],
    };
    const { cards, rolls, d } = buildDeck(ch); total++;
    const id = `${a}${la}/${b}${lb}`;
    cards.forEach((c) => ['name', 'desc', 'left', 'right', 'req', 'cost', 'tag'].forEach((k) => { if (c[k] != null && malo(c[k])) problemas.push(`${id} ${c.key}.${k}`); }));
    rolls.forEach((r) => { if (malo(JSON.stringify(r))) problemas.push(`${id} tirada ${r.name}`); });
    if (malo(resumenTexto(ch).replace(/\{[a-z]+\}/g, ''))) problemas.push(`${id} resumen`);
    if (![d.hp, d.ac, d.speed, d.prof].every(Number.isFinite)) problemas.push(`${id} números`);
    if (d.lvlTotal !== Math.min(20, la + lb)) problemas.push(`${id} nivel total`);
  }
  // Resultados conocidos (PHB 2024)
  const caso = (nombre, ch, esperado, f) => {
    total++;
    const r = f(buildDeck({ ...newCharacter(), speciesId: 'humano', multiclaseOn: true, ...ch }));
    if (JSON.stringify(r) !== JSON.stringify(esperado)) problemas.push(`${nombre}: da ${JSON.stringify(r)}, se esperaba ${JSON.stringify(esperado)}`);
  };
  caso('Mago 3 / Clérigo 2: espacios de lanzador 5', { classId: 'mago', level: 3, multiclase: [{ classId: 'clerigo', level: 2 }] }, [4, 3, 2], ({ d }) => d.slots);
  caso('Paladín 5 / Hechicero 3: lanzador 6', { classId: 'paladin', level: 5, multiclase: [{ classId: 'hechicero', level: 3 }] }, [4, 3, 3], ({ d }) => d.slots);
  caso('Explorador 4 / Pícaro 2: PG', { classId: 'explorador', level: 4, multiclase: [{ classId: 'picaro', level: 2 }], scores: { FUE: 10, DES: 16, CON: 10, INT: 12, SAB: 14, CAR: 12 } }, 38, ({ d }) => d.hp);
  return { nombre: 'Multiclase', total, problemas };
}
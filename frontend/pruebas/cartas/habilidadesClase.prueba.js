// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\habilidadesClase.prueba.js
// Cuántas habilidades da la clase en su recuadro: Bardo del Colegio del Conocimiento (nivel 3) suma 3 a las 3 de la
// clase; la multiclase va aparte (sale de la otra clase). Y el diario se limpia antes de guardarse.
import { derive, newCharacter } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { limpiarDiario } from '../../src/pages/cartas/dnd/mazo/Diario';
import { resumenTexto } from '../../src/pages/cartas/dnd/exportar/resumen';

export default function probar() {
  let total = 0; const problemas = [];
  const igual = (n, a, b) => { total++; if (JSON.stringify(a) !== JSON.stringify(b)) problemas.push(`${n}: da ${JSON.stringify(a)}, se esperaba ${JSON.stringify(b)}`); };
  const bardo = (level, sub) => derive({ ...newCharacter(), speciesId: 'humano', classId: 'bardo', subclassId: sub, level });
  const enRecuadro = (d) => Math.max(d.clSkills.n, d.skillBudget.clase - (d.skillBudget.mc || 0));
  igual('Bardo 2: 3 de la clase', enRecuadro(bardo(2, 'conocimiento')), 3);
  igual('Bardo 3 del Conocimiento: 3 + 3', enRecuadro(bardo(3, 'conocimiento')), 6);
  igual('Bardo 3 del Valor: 3', enRecuadro(bardo(3, 'valor')), 3);
  igual('Humano: 1 más por Hábil (total 7 con el Conocimiento)', bardo(3, 'conocimiento').skillBudget.total, 7);
  igual('Diario: sin vacías, recortado', limpiarDiario([{ id: 'a', fecha: 'x', texto: '  hola ' }, { id: 'b', texto: '   ' }, { texto: 'sin id' }]).map((e) => e.texto), ['hola']);
  const txt = resumenTexto({ ...newCharacter(), diario: [{ id: 'a', fecha: '2026-12-30T12:00:00Z', texto: 'Llegamos al faro.' }] });
  igual('El resumen trae el diario', /== DIARIO ==[\s\S]*Llegamos al faro\./.test(txt), true);
  return { nombre: 'Habilidades de la clase y diario', total, problemas };
}

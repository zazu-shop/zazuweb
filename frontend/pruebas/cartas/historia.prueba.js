// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\historia.prueba.js
// Historia del personaje: se limpia con sus topes y sale en el resumen exportado y en la ficha.
import { limpiarHistoria, TOPES_HISTORIA } from '../../src/pages/cartas/dnd/reglas/historia';
import { resumenTexto } from '../../src/pages/cartas/dnd/exportar/resumen';
import { fichaHtml } from '../../src/pages/cartas/dnd/exportar/fichaDnd';
import { newCharacter } from '../../src/pages/cartas/dnd/reglas/dndCalc';

export default function probar() {
  let total = 0; const problemas = [];
  const igual = (n, a, b) => { total++; if (JSON.stringify(a) !== JSON.stringify(b)) problemas.push(`${n}: da ${JSON.stringify(a)}, se esperaba ${JSON.stringify(b)}`); };
  const ok = (n, v) => { total++; if (!v) problemas.push(n); };
  igual('Vacía → null', [limpiarHistoria(null), limpiarHistoria({ texto: '   ' })], [null, null]);
  igual('Limpia espacios y saltos de más', limpiarHistoria({ texto: 'Uno  \n\n\n\nDos\r\n', apariencia: ' alta ' }), { apariencia: 'alta', texto: 'Uno\n\nDos' });
  igual('Respeta el tope', limpiarHistoria({ texto: 'x'.repeat(9000) }).texto.length, TOPES_HISTORIA.texto);
  const ch = { ...newCharacter(), name: 'Lirio', historia: { apariencia: 'Ojos grises', texto: 'Nació en el puerto.\n\nHuyó de <b>casa</b>.' } };
  const txt = resumenTexto(ch);
  ok('El resumen trae la historia', /== SU HISTORIA ==/.test(txt) && txt.includes('Apariencia: Ojos grises') && txt.includes('Nació en el puerto.'));
  const html = fichaHtml(ch);
  ok('La ficha trae la historia y escapa el HTML', html.includes('<h2>Su historia</h2>') && html.includes('&lt;b&gt;casa&lt;/b&gt;') && !html.includes('<b>casa</b>'));
  ok('Sin historia no sale la sección', !fichaHtml({ ...ch, historia: null }).includes('Su historia'));
  return { nombre: 'Historia del personaje', total, problemas };
}

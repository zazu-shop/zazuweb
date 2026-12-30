// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\queHace.prueba.js
// «¿Qué hace?» de los conjuros en el editor: todos tienen texto, los números del personaje quedan puestos (sin {…})
// y el HTML del club no puede meter etiquetas peligrosas.
import { SPELLS } from '../../src/pages/cartas/dnd/datos/dndData';
import { fichaConjuro, derive } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { htmlSeguro } from '../../src/pages/cartas/dnd/editor/QueHaceConjuro';
import { PREGENERADOS, crearDesdePregenerado } from '../../src/pages/cartas/dnd/datos/pregenerados';

export default function probar() {
  const problemas = []; let total = 0;
  const ok = (nombre, cond, info = '') => { total++; if (!cond) problemas.push(`${nombre}${info ? `: ${info}` : ''}`); };
  const bardo = crearDesdePregenerado(PREGENERADOS.find((e) => e.id === 'pg-lirio'), { nivel: 3 });
  const d = derive(bardo);
  const sinTexto = SPELLS.filter((s) => !fichaConjuro(s, d).texto.replace(/<[^>]+>/g, '').trim());
  ok('Todos los conjuros tienen «qué hace»', !sinTexto.length, sinTexto.slice(0, 8).map((s) => s.name).join(', '));
  const conLlaves = SPELLS.filter((s) => /\{[^}]+\}/.test(fichaConjuro(s, d).texto));
  ok('Sin {…} sin rellenar', !conLlaves.length, conLlaves.slice(0, 6).map((s) => `${s.name}: ${fichaConjuro(s, d).texto.match(/\{[^}]+\}/)[0]}`).join(' · '));
  const burla = fichaConjuro(SPELLS.find((s) => s.id === 'burla-cruel'), d);
  ok('Burla Cruel trae la CD del personaje', burla.texto.includes(`CD ${d.spellDC}`), burla.texto);
  ok('Burla Cruel: tiempo, alcance y componentes', burla.tiempo === 'Acción' && burla.alcance === '60 pies' && burla.componentes.startsWith('V'), JSON.stringify(burla));
  const conc = SPELLS.filter((s) => fichaConjuro(s, d).conc).length;
  ok('Hay conjuros de concentración marcados', conc > 30, String(conc));
  ok('Sin personaje, los números quedan como …', !/\{/.test(fichaConjuro(SPELLS.find((s) => s.id === 'burla-cruel')).texto));
  ok('HTML seguro: deja <b> y <br>', htmlSeguro('<b>CD 13</b><br>x') === '<b>CD 13</b><br>x');
  ok('HTML seguro: escapa scripts y atributos', !/<script|<img|<b /i.test(htmlSeguro('<img src=x onerror=alert(1)><script>alert(1)</script><b onclick="x">y</b>')));
  return { nombre: 'Qué hace cada conjuro', total, problemas };
}

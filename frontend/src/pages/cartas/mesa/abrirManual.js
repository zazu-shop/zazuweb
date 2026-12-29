// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\abrirManual.js
import { abrirPestana } from '../../../lib/abrirPestana';
// Abre el manual del jugador en una ventana aparte, para tenerlo a la mano mientras se juega (si el navegador no
// deja abrir ventanas, se abre en una pestaña). Está aparte del manual para no cargarlo hasta que se abra.
export function abrirManual(capitulo = '') {
  const url = `/manual-mesa${capitulo ? `#${capitulo}` : ''}`;
  const w = abrirPestana(url, 'zazu-manual-mesa', 'width=1120,height=860,menubar=no,toolbar=no');
  if (w) w.focus(); else if (!abrirPestana(url, '_blank', 'noopener')) window.location.assign(url);
}

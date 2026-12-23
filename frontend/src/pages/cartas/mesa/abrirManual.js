// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\abrirManual.js
// Abre el manual del jugador en una ventana aparte, para tenerlo a la mano mientras se juega (si el navegador no
// deja abrir ventanas, se abre en una pestaña). Está aparte del manual para no cargarlo hasta que se abra.
export function abrirManual(capitulo = '') {
  const url = `/manual-mesa${capitulo ? `#${capitulo}` : ''}`;
  const w = window.open(url, 'zazu-manual-mesa', 'width=1120,height=860,menubar=no,toolbar=no');
  if (w) w.focus(); else window.open(url, '_blank', 'noopener');
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\cargaSegura.js
// Lo que necesitan las páginas de cartas al cargarse aparte del resto del sitio:
// 1) La fuente Raleway con un <link> propio: si Google Fonts no responde (bloqueadores, red lenta),
//    se usa la fuente de respaldo y la página sigue funcionando. Antes iba como @import dentro del CSS
//    y un fallo ahí impedía abrir la página.
// 2) Si tras subir una versión nueva a Vercel el navegador pide un archivo que ya no existe, la página
//    se recarga una sola vez (en vez de quedar en blanco).
const FUENTE = 'https://fonts.googleapis.com/css2?family=Raleway:ital,wght@0,400;0,500;0,600;0,700;1,500&display=swap';

export function prepararCarga() {
  if (typeof document === 'undefined' || document.getElementById('zc-fuente-raleway')) return;
  const link = document.createElement('link');
  link.id = 'zc-fuente-raleway';
  link.rel = 'stylesheet';
  link.href = FUENTE;
  document.head.appendChild(link);
  window.addEventListener('vite:preloadError', (e) => {
    try {
      if (sessionStorage.getItem('zc-recargada')) return; // ya se intentó: no recargar en bucle
      sessionStorage.setItem('zc-recargada', '1');
    } catch { /* sin almacenamiento: igual se recarga una vez */ }
    e.preventDefault();
    window.location.reload();
  });
}

/** Para lazy(): si el archivo no llega, se recarga la página una vez (versión nueva publicada). */
export const importarSeguro = (cargar) => () => cargar().catch((err) => {
  let ya = false;
  try { ya = !!sessionStorage.getItem('zc-recargada'); sessionStorage.setItem('zc-recargada', '1'); } catch { /* nada */ }
  if (!ya) window.location.reload();
  throw err;
});

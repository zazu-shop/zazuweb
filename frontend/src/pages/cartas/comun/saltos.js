// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\saltos.js
// Textos de cartas escritos a mano (propias, de la biblioteca del club, importadas en .json): el salto de línea
// que escribió la persona se respeta en pantalla. Los saltos entre etiquetas HTML (formato del código) no cuentan.
export function conSaltos(html) {
  const t = String(html || '');
  if (!t.includes('\n')) return t;
  return t.replace(/\r\n?/g, '\n').replace(/>\s*\n\s*</g, '><').replace(/\n{2,}/g, '<br><br>').replace(/\n/g, '<br>');
}
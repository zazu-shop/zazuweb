// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\historia.js
// La historia del personaje (ch.historia = { apariencia, personalidad, texto }): topes y limpieza. La usan el editor
// (editor/HistoriaPersonaje.jsx), el modo mazo y lo que se exporta (ficha y resumen).
export const TOPES_HISTORIA = { apariencia: 300, personalidad: 400, texto: 6000 };

/** Deja la historia limpia (sin espacios de más, con sus topes); null si está vacía */
export function limpiarHistoria(h) {
  if (!h || typeof h !== 'object') return null;
  const o = {};
  Object.entries(TOPES_HISTORIA).forEach(([k, tope]) => {
    const v = String(h[k] || '').replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, tope);
    if (v) o[k] = v;
  });
  return Object.keys(o).length ? o : null;
}

// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\SelectorPuntos.jsx
// Selector de puntuación (1 a max): evita teclear y borrar números
export default function SelectorPuntos({ valor, max, min = 1, etiqueta, onCambio, className = '', opciones: lista, texto }) {
  const v = Number(valor) || 10;
  let opciones = lista || Array.from({ length: Math.max(max, v) - min + 1 }, (_, i) => i + min);
  if (!opciones.includes(v)) opciones = [...opciones, v].sort((a, b) => b - a); // valor fuera de la lista: se conserva visible
  return (
    <select className={`zc-score-sel ${className}`} value={v} aria-label={etiqueta} onChange={(e) => onCambio(Number(e.target.value))}>
      {opciones.map((n) => <option key={n} value={n}>{texto ? texto(n) : n}</option>)}
    </select>
  );
}

// Métodos para la base de nivel 1 (reglas 2024)
export const ARRAY_ESTANDAR = [15, 14, 13, 12, 10, 8];
export const COSTO_PUNTOS = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };

// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\temporadas.js
// Temporadas de la Liga que existieron (para reconocer personajes de una anterior). No cambia con la temporada:
// al lanzar una nueva, se agrega una línea aquí.
export const TEMPORADAS = [
  { id: 'liga-t3', nombre: 'Temporada 3 · Los Ecos del Vacío' },
];
// Los personajes de antes de guardar la temporada son todos de la T3 (la primera con este editor)
export const temporadaDe = (liga) => liga?.temporada || 'liga-t3';
export const nombreTemporada = (id) => TEMPORADAS.find((t) => t.id === id)?.nombre || id;

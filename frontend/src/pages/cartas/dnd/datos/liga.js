// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\liga.js
// LA TEMPORADA ACTIVA de la Liga de Aventureros. Todo el sitio (editor, cartas, ficha, mazo, página de la temporada)
// importa de aquí, nunca de ligaT3.js directo.
//
// Para pasar a otra temporada:
//   1. Copia ligaT3.js como ligaT4.js y cambia sus datos (y las cartas o avisos propios de esa temporada).
//   2. Pon sus retratos y mapa en liga/imagenesT4/ y crea liga/imagenesT4.js (como liga/imagenes.js).
//   3. Cambia las dos líneas de abajo para que apunten a la T4.
// Los personajes guardan con qué temporada se crearon (liga.temporada): los de la anterior se marcan, no se rompen.
export * from './ligaT3';
export { FONDO_MAPA, RETRATOS } from '../liga/imagenes';
export * from './libros';
export * from './temporadas';

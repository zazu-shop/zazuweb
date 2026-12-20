// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\etiquetas.js
// Nombre en el selector de personajes (D&D) y de bandas (Trench): «(ejemplo)» y «•» si hay cambios sin subir.
export const etiqueta = (x) => `${x.name}${x.isExample ? ' (ejemplo)' : ''}${x.dirty && x.cloudId ? ' •' : ''}`;

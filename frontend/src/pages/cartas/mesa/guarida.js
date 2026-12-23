// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\guarida.js
// Acciones de la guarida (sin React): el DM las escribe para la escena y, en combate, la guarida juega en la
// iniciativa 20 y pierde los empates. Es una ficha especial (datos.guarida) sin lugar en el mapa, con «orden» muy
// alto: así el paso de turno de siempre (iniciativa, orden, id) la pone detrás de todo el que también sacó 20.
export const ORDEN_GUARIDA = 999999;
export const INICIATIVA_GUARIDA = 20;
export const esGuarida = (p) => !!p?.datos?.guarida;

// «Nombre: texto» (o «Nombre. texto»), una por línea
export function leerAcciones(txt) {
  return String(txt || '').split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = /^([^:.]{1,60})[:.]\s*(.*)$/.exec(l);
    return m ? { n: m[1].trim(), t: m[2].trim() } : { n: l.slice(0, 60), t: '' };
  });
}
export const textoAcciones = (l = []) => l.map((a) => (a.t ? `${a.n}: ${a.t}` : a.n)).join('\n');

// Ficha de la guarida para agregarla a la mesa
export const fichaGuarida = (g) => ({
  lado: 'neutral', orden: ORDEN_GUARIDA, pos: {},
  datos: { nombre: g?.nombre ? `Guarida: ${g.nombre}` : 'Guarida', guarida: true, icono: 'escena', salud: 'Ileso', condiciones: [] },
  secreto: { pg: 1, pgMax: 1, ca: 0 },
});
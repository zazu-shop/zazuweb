// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\especiePropia.js
// «Especie propia»: una especie de otro libro que escribe el club. Vive en el personaje (ch.especiePropia)
// y se registra como la especie 'propia' antes de calcular, igual que la clase propia.
import { SPECIES } from '../datos/dndData';
import { textoORasgo } from './clasePropia';

export const ID_ESPECIE_PROPIA = 'propia';

export const ESPECIE_PROPIA_VACIA = {
  name: 'Especie propia',
  libro: '',
  size: 'Mediano',
  speed: 30,
  darkvision: 0,
  art: '',
  rasgos: [], // { id, level, name, cost, desc, left, right, uses, efectos }
};

let firmaActual = '';

export function registrarEspeciePropia(def) {
  const x = { ...ESPECIE_PROPIA_VACIA, ...(def || {}) };
  const firma = JSON.stringify(x);
  if (firma === firmaActual && SPECIES[ID_ESPECIE_PROPIA]) return;
  firmaActual = firma;
  const nombre = x.name?.trim() || 'Especie propia';
  SPECIES[ID_ESPECIE_PROPIA] = {
    name: nombre,
    propia: true,
    libro: x.libro || '',
    size: x.size || 'Mediano',
    speed: Math.max(0, Number(x.speed) || 30),
    darkvision: Math.max(0, Number(x.darkvision) || 0),
    resist: [],
    art: x.art || `aventurero de la especie ${nombre}, rasgos poco comunes`,
    traits: (x.rasgos || [])
      .map((r) => ({
        name: r.name || 'Rasgo', cost: r.cost || 'Pasiva', desc: textoORasgo(r), left: r.left || '', right: r.right || '',
        ...(Number(r.level) > 1 ? { minLevel: Number(r.level) } : {}),
        ...(r.uses?.n ? { uses: { n: Number.isFinite(Number(r.uses.n)) ? Number(r.uses.n) : r.uses.n, rest: r.uses.rest === 'DC' ? 'DC' : 'DL' } } : {}),
      }))
      .sort((a, b) => (a.minLevel || 1) - (b.minLevel || 1)),
  };
}

export const registrarEspecieDe = (ch) => registrarEspeciePropia(ch?.especiePropia);

registrarEspeciePropia(null);

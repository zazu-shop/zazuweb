// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\baul.js
// Datos y cuentas del baúl del personaje: experiencia (tabla del PHB 2024), monedas y objetos.

// XP total necesaria para cada nivel (índice 0 = nivel 1)
export const XP_NIVEL = [0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000, 85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000];

// Monedas de mayor a menor valor; «po» = valor en piezas de oro
export const MONEDAS = [
  { id: 'pp', abrev: 'pp', nombre: 'Piezas de platino', po: 10 },
  { id: 'po', abrev: 'po', nombre: 'Piezas de oro', po: 1 },
  { id: 'pe', abrev: 'pe', nombre: 'Piezas de electro', po: 0.5 },
  { id: 'pa', abrev: 'pa', nombre: 'Piezas de plata', po: 0.1 },
  { id: 'pc', abrev: 'pc', nombre: 'Piezas de cobre', po: 0.01 },
];

// Oro inicial si se elige «solo oro» (opción B) en el equipo de clase (PHB 2024); el trasfondo da 50 po en su opción B
export const ORO_CLASE = { barbaro: 75, bardo: 90, clerigo: 110, druida: 50, guerrero: 155, monje: 50, paladin: 150, explorador: 150, picaro: 100, hechicero: 50, brujo: 100, mago: 55 };
export const ORO_TRASFONDO = 50;

export const baulVacio = () => ({ xp: 0, monedas: { pp: 0, po: 0, pe: 0, pa: 0, pc: 0 }, objetos: [] });

export function nivelPorXp(xp) {
  let n = 1;
  XP_NIVEL.forEach((min, i) => { if ((Number(xp) || 0) >= min) n = i + 1; });
  return n;
}

export const totalEnOro = (monedas = {}) => MONEDAS.reduce((t, m) => t + (Number(monedas[m.id]) || 0) * m.po, 0);

// «1.250 XP · 37 po, 5 pa · Poción de curación ×2, Cuerda (15 m)» para la ficha y el resumen
export function baulTexto(baul) {
  if (!baul) return null;
  const xp = Number(baul.xp) || 0;
  const monedas = MONEDAS.filter((m) => Number(baul.monedas?.[m.id]) > 0).map((m) => `${Number(baul.monedas[m.id]).toLocaleString('es')} ${m.abrev}`);
  const objetos = (baul.objetos || []).filter((o) => o.nombre).map((o) => `${o.nombre}${o.cant > 1 ? ` ×${o.cant}` : ''}${o.nota ? ` (${o.nota})` : ''}`);
  if (!xp && !monedas.length && !objetos.length) return null;
  return { xp, monedas, objetos };
}

// ---------- Objetos mágicos
// Un objeto del baúl puede ser mágico: { magico: true, sintonia: bool, sintonizado: bool, bonos: { ca, salv, conj } }
// Sus bonos valen si no pide sintonía o si está sintonizado (máximo 3 sintonizados a la vez).
export const MAX_SINTONIA = 3;
export const sintonizados = (baul) => (baul?.objetos || []).filter((o) => o.magico && o.sintonia && o.sintonizado).length;
export function objetosActivos(baul) {
  return (baul?.objetos || []).filter((o) => o.magico && (!o.sintonia || o.sintonizado))
    .map((o) => ({ nombre: o.nombre || 'Objeto mágico', ca: Number(o.bonos?.ca) || 0, salv: Number(o.bonos?.salv) || 0, conj: Number(o.bonos?.conj) || 0,
      // Característica: «queda en» N (Guanteletes de Fuerza de Ogro: FUE 19; Cinturón de Fuerza de Gigante) o «suma» N hasta un tope
      ...(o.car?.ab && Number(o.car.n) > 0 ? { car: { ab: o.car.ab, modo: o.car.modo === 'suma' ? 'suma' : 'fija', n: Number(o.car.n), tope: Number(o.car.tope) || 30 } } : {}) }));
}
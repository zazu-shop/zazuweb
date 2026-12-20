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
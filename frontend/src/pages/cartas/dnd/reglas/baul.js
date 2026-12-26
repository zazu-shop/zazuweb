// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\baul.js
// Datos y cuentas del baúl del personaje: experiencia (tabla del PHB 2024), monedas y objetos.
import { objetoCatalogo, RAREZAS, TIPOS_OBJ, COSTES_OBJ } from '../datos/objetosMagicos';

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
// Un objeto del baúl puede ser mágico: { magico: true, sintonia: bool, sintonizado: bool, bonos: { ca, salv, conj, atq }, cat }
// (cat = id del catálogo de objetos mágicos). Sus bonos valen si no pide sintonía o si está sintonizado.
// Máximo 3 sintonizados (el Artífice sube a 4, 5 y 6 en los niveles 10, 14 y 18). En la Liga, los familiares y
// las invocaciones gastan de los mismos espacios (baul.sintoniaComp).
export const MAX_SINTONIA = 3;
export const maxSintonia = (nivelArtifice = 0) => (nivelArtifice >= 18 ? 6 : nivelArtifice >= 14 ? 5 : nivelArtifice >= 10 ? 4 : MAX_SINTONIA);
export const sintonizados = (baul) => (baul?.objetos || []).filter((o) => o.magico && o.sintonia && o.sintonizado).length + (Math.max(0, Number(baul?.sintoniaComp) || 0));
export function objetosActivos(baul) {
  return (baul?.objetos || []).filter((o) => o.magico && (!o.sintonia || o.sintonizado))
    .map((o) => {
      const cat = o.cat ? objetoCatalogo(o.cat) : null;
      return { id: o.id, cat: o.cat || '', nombre: o.nombre || 'Objeto mágico', ca: Number(o.bonos?.ca) || 0, salv: Number(o.bonos?.salv) || 0, conj: Number(o.bonos?.conj) || 0, atq: Number(o.bonos?.atq) || 0,
        // Dónde vale la CA: el escudo mágico solo si embrazas escudo; la armadura mágica solo si llevas armadura; los brazales sin ninguna
        cuando: cat ? (cat.tipo === 'Es' ? 'escudo' : cat.tipo === 'Ar' ? 'armadura' : cat.id === 'bracers-of-defense' ? 'sinArmadura' : '') : '',
        comp: cat?.comp || '',
        // Característica: «queda en» N (Guanteletes de Fuerza de Ogro: FUE 19; Cinturón de Fuerza de Gigante) o «suma» N hasta un tope
        ...(o.car?.ab && Number(o.car.n) > 0 ? { car: { ab: o.car.ab, modo: o.car.modo === 'suma' ? 'suma' : 'fija', n: Number(o.car.n), tope: Number(o.car.tope) || 30 } } : {}) };
    });
}

/** Un objeto del baúl a partir del catálogo: rellena sintonía, bonos, característica y nota. */
export function objetoDesdeCatalogo(cat, cant = 1) {
  const b = { ca: cat.ca || 0, salv: cat.salv || 0, conj: cat.conj || 0, atq: cat.atq || 0 };
  return {
    id: `o${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, cat: cat.id, nombre: cat.nombre, cant: Math.max(1, Number(cant) || 1), nota: '',
    magico: true, sintonia: !!cat.sint, sintonizado: false,
    ...(Object.values(b).some(Boolean) ? { bonos: b } : {}),
    ...(cat.car ? { car: { ab: cat.car[0], modo: cat.car[1], n: cat.car[2], ...(cat.car[1] === 'suma' ? { tope: cat.car[3] || 30 } : {}) } } : {}),
  };
}

/**
 * Cartas del mazo para los objetos mágicos del baúl que funcionan ahora (sin sintonía o sintonizados).
 * Los del catálogo traen su resumen, su coste y sus usos; los escritos a mano solo salen si tienen nota.
 */
export function cartasObjetos(baul) {
  const out = [];
  (baul?.objetos || []).filter((o) => o.magico && (!o.sintonia || o.sintonizado)).forEach((o) => {
    const cat = o.cat ? objetoCatalogo(o.cat) : null;
    if (!cat && !String(o.nota || '').trim()) return;
    const [coste, n, rec] = cat?.c || ['Pasiva', null, ''];
    const consumible = rec === 'C';
    // Pociones, munición, polvos…: un uso por unidad, que se descuenta del baúl. Los de varias cargas (Collar de
    // Bolas de Fuego, Carillón) llevan sus cargas en la carta y no vuelven con el descanso.
    const porCantidad = consumible && (Number(n) || 1) === 1;
    const usos = porCantidad ? 0 : Number(n) || 0;
    const rareza = cat ? RAREZAS[cat.rareza] : 'Objeto mágico';
    out.push({
      key: `obj_${o.id}`, kind: 'item', theme: 'item', cost: coste === 'R' ? '1R' : coste, costSub: cat ? (cat.c ? 'Objeto' : 'Pasiva') : 'Objeto',
      tag: `Objeto mágico · ${rareza}${cat ? ` · ${ABREV_LIBRO[cat.libro] || ''}` : ''}${o.sintonia ? ' · sintonizado' : ''}`.replace(' ·  ·', ' ·'), dibujo: dibujoObjeto(cat, o.nombre), name: o.nombre || cat?.nombre || 'Objeto mágico', en: cat?.en || '',
      desc: cat ? `${cat.desc}${o.nota ? `<br><i>${esc(o.nota)}</i>` : ''}` : esc(o.nota),
      left: cat ? `${TIPOS_OBJ[cat.tipo]}${consumible ? ' · consumible' : ''}` : 'Objeto mágico',
      right: cat ? `${COSTES_OBJ[coste] || 'Pasiva'}${rec === 'X' ? ' · recarga a mano' : rec === 'DL' && n ? ' · al amanecer' : ''}` : 'Baúl',
      passive: !cat?.c, objeto: { id: o.id, cat: cat?.id || '', consumible, porCantidad, cant: Math.max(1, Number(o.cant) || 1), recarga: rec || '' },
      ...(usos ? { uses: { n: usos, rest: consumible ? 'C' : rec === 'X' ? 'X' : 'DL' } } : {}),
      ...(cat?.inv ? { invoca: cat.inv } : {}), ...(cat?.cura ? { cura: cat.cura } : {}),
      prompt: '',
    });
  });
  return out;
}
const ABREV_LIBRO = { srd: 'DMG', dmg: 'DMG', nf: 'NF', efa: 'EFA', lfl: 'LFL', au: 'AU', hof: 'HoF', rhw: 'RHW', wow: 'WoW', aif: 'AiF' };
// Dibujo de la carta según lo que es el objeto (ids de los glifos del arte vectorial)
const DIBUJO_NOMBRE = [[/campan|bell|carill|chime/i, 'campana'], [/bota|zapat|herradur|boot|slipper/i, 'botas'], [/m[aá]scara|mask/i, 'mascara'], [/libro|tomo|manual|bestiario|l[eé]xico|tome|book/i, 'libro'],
  [/bola de cristal|orbe|crystal ball|orb/i, 'bola-cristal'], [/llave|chatelaine|key/i, 'llave'], [/pluma|quill|feather/i, 'pluma'], [/br[uú]jula|compass/i, 'brujula'], [/cuerda|grillete|cadena|bandas|rope|shackle|manacle/i, 'cadena'],
  [/capa|alas|cloak|wings|cape/i, 'alas'], [/corona|diadema|yelmo|circlet|crown|helm/i, 'corona'], [/ojos|lente|anteojos|eyes|goggles/i, 'ojo'], [/bolsa|mochila|carcaj|bag|haversack|quiver|agujero/i, 'cofre'],
  [/amuleto|collar|broche|talism|relicario|periapt|brooch|necklace|amulet/i, 'estrella'], [/cuerno|flauta|horn|pipes|instrument/i, 'musica'], [/piedra|gema|perla|stone|gem|pearl|ioun/i, 'estrella'], [/fuego|llama|flame|fire/i, 'fuego']];
export function dibujoObjeto(cat, nombre = '') {
  const n = `${cat?.nombre || nombre} ${cat?.en || ''}`;
  const porNombre = DIBUJO_NOMBRE.find(([re]) => re.test(n))?.[1];
  if (porNombre) return porNombre;
  return { Po: 'pocion', Pe: 'pluma', Ba: 'baston', Va: 'baston', Vi: 'baston', Es: 'escudo', Ar: 'escudo', W: 'espada', An: 'estrella' }[cat?.tipo] || 'cofre';
}
const esc = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
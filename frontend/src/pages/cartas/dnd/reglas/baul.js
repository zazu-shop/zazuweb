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
// Cuentan los sintonizados y los que se están sintonizando (la sintonía se completa al terminar un descanso corto)
export const sintonizados = (baul) => {
  const l = (baul?.objetos || []).filter((o) => o.magico && o.sintonia && (o.sintonizado || o.sintonizando));
  // Una Piedra de hogar (WoW) no ocupa espacio de sintonía
  const libres = Math.min(1, l.filter((o) => o.cat && objetoCatalogo(o.cat)?.noCuenta).length);
  return l.length - libres + Math.max(0, Number(baul?.sintoniaComp) || 0);
};
/** Al terminar un descanso: los que esperaban quedan sintonizados y los que se dejaban, sueltos. null si no cambia nada. */
export function completarSintonias(baul) {
  const objs = baul?.objetos || [];
  if (!objs.some((o) => o.sintonizando || o.desintonizando)) return null;
  const listos = objs.filter((o) => o.sintonizando).map((o) => o.nombre);
  const sueltos = objs.filter((o) => o.desintonizando).map((o) => o.nombre);
  return {
    baul: { ...baul, objetos: objs.map((o) => (o.sintonizando ? { ...o, sintonizado: true, sintonizando: false } : o.desintonizando ? { ...o, sintonizado: false, desintonizando: false } : o)) },
    texto: [listos.length ? `Sintonizado: ${listos.join(', ')}` : '', sueltos.length ? `Sin sintonía: ${sueltos.join(', ')}` : ''].filter(Boolean).join(' · '),
  };
}
export function objetosActivos(baul) {
  return (baul?.objetos || []).filter((o) => o.magico && (!o.sintonia || o.sintonizado))
    .map((o) => {
      const cat = o.cat ? objetoCatalogo(o.cat) : null;
      return { id: o.id, cat: o.cat || '', nombre: o.nombre || 'Objeto mágico', ca: Number(o.bonos?.ca) || 0, salv: Number(o.bonos?.salv) || 0, conj: Number(o.bonos?.conj) || 0, atq: Number(o.bonos?.atq) || 0,
        // Dónde vale la CA: el escudo mágico solo si embrazas escudo; la armadura mágica solo si llevas armadura; los brazales sin ninguna
        cuando: cat ? (cat.tipo === 'Es' ? 'escudo' : cat.tipo === 'Ar' ? 'armadura' : cat.id === 'bracers-of-defense' ? 'sinArmadura' : '') : '',
        comp: cat?.comp || '', soloLista: cat?.conjLista || '', ef: cat?.ef || null, resTipo: o.resTipo || '', armaDe: o.armaDe || '', arma: Number(cat?.arma) || 0, desc: cat?.desc || '',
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
  [...(baul?.objetos || [])].sort((a, b) => String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es', { sensitivity: 'base' })).filter((o) => o.magico && (!o.sintonia || o.sintonizado)).forEach((o) => {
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
      right: cat ? `${COSTES_OBJ[coste] || 'Pasiva'}${rec === 'X' ? ' · recarga a mano' : rec === 'DL' && n ? ` · ${cat.c[3] ? `+${cat.c[3]}` : 'todas'} al amanecer` : ''}` : 'Baúl',
      passive: !cat?.c, objeto: { id: o.id, cat: cat?.id || '', consumible, porCantidad, cant: Math.max(1, Number(o.cant) || 1), recarga: rec || '' },
      ...(usos ? { uses: { n: usos, rest: consumible ? 'C' : rec === 'X' ? 'X' : 'DL', ...(rec === 'DL' && cat?.c?.[3] ? { rec: cat.c[3] } : {}) } } : {}),
      ...(cat?.inv ? { invoca: cat.inv } : {}), ...(cat?.cura ? { cura: cat.cura } : {}),
      // Pociones: lo que dejan al beberlas (las que no tienen efecto propio, al menos como recordatorio)
      ...(cat?.tipo === 'Po' && !cat.cura ? { bebe: { ...(cat.bebe || { lineas: [cat.desc] }), ...(cat.bebe?.resElige && o.resTipo ? { resist: [o.resTipo] } : {}) } } : {}),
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
/**
 * Junta lo que hacen solos los objetos activos (ver EFECTOS en el catálogo) para la ficha y el modo mazo.
 * ctx: { shield } (lo que solo vale con el escudo embrazado).
 */
const cat0 = (o) => (o.cat ? objetoCatalogo(o.cat) : null);
export function juntarEfectos(objetos, ctx = {}) {
  const r = { res: [], inm: [], inmCond: [], vent: {}, ventSi: {}, ventIni: [], prueba: [], hab: {}, habSi: {}, vision: [], sentidos: [], vel: {}, velMin: 0, caBase: [], prof: [], sinArmas: [], idiomas: [] };
  const mas = (obj, k, v) => { (obj[k] = obj[k] || []).push(v); };
  (objetos || []).forEach((o) => {
    const e = o.ef;
    if (!e || (e.cuando === 'escudo' && !ctx.shield)) return;
    (e.res || []).forEach((t) => { if (!r.res.includes(t)) r.res.push(t); });
    // Armadura y Anillo de resistencia, Cota de escamas de dragón: el tipo elegido en el Baúl (las pociones van al beberlas)
    if (e.resElige && o.resTipo && cat0(o)?.tipo !== 'Po' && !r.res.includes(o.resTipo)) r.res.push(o.resTipo);
    (e.inm || []).forEach((t) => { if (!r.inm.includes(t)) r.inm.push(t); });
    (e.inmCond || []).forEach((t) => { if (!r.inmCond.includes(t)) r.inmCond.push(t); });
    (e.vent || []).forEach((h) => mas(r.vent, h, o.nombre));
    (e.ventSi || []).forEach(([h, cuando]) => mas(r.ventSi, h, { fuente: o.nombre, cuando }));
    if (e.ventIni) r.ventIni.push(o.nombre);
    if (e.prueba) r.prueba.push([o.nombre, e.prueba]);
    Object.entries(e.hab || {}).forEach(([h, n]) => mas(r.hab, h, [o.nombre, n]));
    (e.habSi || []).forEach(([h, n, cuando]) => mas(r.habSi, h, { fuente: o.nombre, n, cuando }));
    if (e.vision) r.vision.push({ n: e.vision, suma: e.visionSuma || 0, fuente: o.nombre });
    if (e.sentido) r.sentidos.push({ nombre: e.sentido[0], n: e.sentido[1], fuente: o.nombre });
    Object.entries(e.vel || {}).forEach(([m, n]) => { const prev = r.vel[m]; if (prev == null || n === 'igual' || (prev !== 'igual' && n > prev)) r.vel[m] = n; });
    if (e.velMin) r.velMin = Math.max(r.velMin, e.velMin);
    if (e.caBase) r.caBase.push([o.nombre, e.caBase]);
    if (e.prof) r.prof.push([o.nombre, e.prof]);
    if (e.sinArmas) r.sinArmas.push([o.nombre, e.sinArmas]);
    if (e.idioma && !r.idiomas.includes(e.idioma)) r.idiomas.push(e.idioma);
  });
  return r;
}
const esc = (t) => String(t || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
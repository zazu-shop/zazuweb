// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\mochila.js
// Mochila: lo que el personaje lleva encima (distinto del baúl, que es lo que guarda).
// Cuenta el peso de la armadura, el escudo, las armas y todo lo de la mochila contra su capacidad de carga
// (Fuerza × 15 lb; × 2 si es Grande o tiene Complexión Poderosa). Pasada la capacidad no se puede cargar más.
// Se guarda en el personaje: ch.mochila = { items: [{ id, ref, nombre, cant, peso, cat, nota, elegir }], inicial }
import { OBJETOS, PAQUETES, ELEGIBLES, EQUIPO_CLASE, EQUIPO_TRASFONDO, ORO_TRASFONDO_B, PESO_ARMA, PESO_ARMADURA, PESO_ESCUDO, PRECIO_ARMA, PRECIO_ARMADURA, PRECIO_ESCUDO, objetoDe, opcionesElegible } from '../datos/equipo';
import { WEAPONS, ARMORS, BACKGROUNDS } from '../datos/dndData';

export const mochilaVacia = () => ({ items: [], inicial: null });
// Para la ficha impresa y el resumen: «Mochila 82 de 225 lb» y la lista de lo que lleva
export function mochilaTexto(ch, d) {
  const items = ch?.mochila?.items || [];
  const c = cargaDe(ch, d);
  if (!items.length && !c.puesto.length) return null;
  return {
    carga: `${fmtLb(c.total)} de ${fmtLb(c.lb)}${c.excedido ? ' (sobrecargado)' : ''}`,
    objetos: items.map((x) => `${x.nombre}${x.cant > 1 ? ` ×${x.cant}` : ''}${x.nota ? ` (${x.nota})` : ''}`),
  };
}
const n_ = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const redondear = (x) => Math.round((Number(x) || 0) * 100) / 100;
export const fmtLb = (x) => `${redondear(x).toLocaleString('es', { maximumFractionDigits: 2 })} lb`;

// ---------- Capacidad de carga
const MULT_TAMANO = { diminuto: 0.5, pequeno: 1, mediano: 1, grande: 2, enorme: 4, gargantuesco: 8 };
const ORDEN = ['diminuto', 'pequeno', 'mediano', 'grande', 'enorme', 'gargantuesco'];
export function capacidadDe(d) {
  const fue = Number(d?.scores?.FUE) || 10;
  let t = ORDEN.find((k) => n_(d?.sp?.size).startsWith(k)) || 'mediano';
  // Complexión Poderosa (goliat) y rasgos parecidos: cuentas como un tamaño mayor para cargar
  const rasgos = JSON.stringify([d?.sp?.traits || [], d?.sp?.rasgos || []]);
  const poderosa = /capacidad de carga/i.test(rasgos) && /tama[nñ]o mayor/i.test(rasgos);
  if (poderosa) t = ORDEN[Math.min(ORDEN.length - 1, ORDEN.indexOf(t) + 1)];
  const lb = fue * 15 * MULT_TAMANO[t];
  const motivo = `FUE ${fue} × 15${MULT_TAMANO[t] !== 1 ? ` × ${MULT_TAMANO[t]}` : ''}${poderosa ? ' (Complexión Poderosa)' : t === 'grande' ? ' (Grande)' : ''}`;
  return { lb, motivo };
}

// ---------- Lo que llevas puesto: armadura, escudo y armas del personaje (una de cada una)
export function pesoPuesto(ch) {
  const out = [];
  const arm = ch?.armorId && ch.armorId !== 'ninguna' ? ch.armorId : '';
  if (arm) out.push({ nombre: arm === 'propia' ? (ch.customArmor?.name || 'Armadura propia') : ARMORS[arm]?.name || arm, peso: arm === 'propia' ? Number(ch.customArmor?.peso) || 0 : PESO_ARMADURA[arm] || 0, tipo: 'armadura' });
  if (ch?.shield) out.push({ nombre: 'Escudo', peso: PESO_ESCUDO, tipo: 'escudo' });
  (ch?.weapons || []).forEach((id) => { const w = WEAPONS.find((x) => x.id === id); if (w) out.push({ nombre: w.name, peso: PESO_ARMA[id] ?? 0, tipo: 'arma' }); });
  (ch?.customWeapons || []).forEach((w) => out.push({ nombre: w.name || 'Arma propia', peso: Number(w.peso) || 0, tipo: 'arma' }));
  return out;
}
export const pesoItems = (items = []) => redondear(items.reduce((t, x) => t + (Number(x.peso) || 0) * (Number(x.cant) || 0), 0));
export function cargaDe(ch, d) {
  const puesto = pesoPuesto(ch);
  const fijo = redondear(puesto.reduce((t, x) => t + x.peso, 0));
  const enMochila = pesoItems(ch?.mochila?.items);
  const cap = capacidadDe(d);
  const total = redondear(fijo + enMochila);
  return { puesto, fijo, enMochila, total, ...cap, libre: redondear(cap.lb - total), excedido: total > cap.lb };
}
// ¿Cabe? Devuelve '' si cabe o el mensaje de por qué no
export function noCabe(carga, pesoNuevo) {
  const p = redondear(pesoNuevo);
  if (p <= 0 || carga.total + p <= carga.lb) return '';
  return `Ya no puedes cargar más en la mochila: llevarías ${fmtLb(carga.total + p)} y tu capacidad es ${fmtLb(carga.lb)}. Deja algo en el baúl primero.`;
}

// ---------- Objetos de la mochila
let sec = 0;
const nuevoId = () => `m${Date.now().toString(36)}${(sec++).toString(36)}`;
// Un objeto del catálogo (o arma/armadura) como línea de la mochila
export function itemDe(ref, cant = 1, nota = '') {
  if (ref.startsWith('a:')) {
    const id = ref.slice(2); const w = WEAPONS.find((x) => x.id === id);
    return { id: nuevoId(), ref, nombre: w?.name || id, cant, peso: PESO_ARMA[id] ?? 0, cat: 'arma', nota };
  }
  if (ref.startsWith('r:')) {
    const id = ref.slice(2);
    return { id: nuevoId(), ref, nombre: ARMORS[id]?.name || id, cant, peso: PESO_ARMADURA[id] || 0, cat: 'armadura', nota };
  }
  if (ref === 'escudo') return { id: nuevoId(), ref, nombre: 'Escudo', cant, peso: PESO_ESCUDO, cat: 'armadura', nota };
  if (ref.startsWith('elegir:')) {
    const k = ref.slice(7); const op = opcionesElegible(k)[0];
    return op ? { ...itemDe(op.id, cant, nota), elegir: k } : null;
  }
  const x = objetoDe(ref);
  return x ? { id: nuevoId(), ref, nombre: x.name, cant, peso: x.peso, cat: x.cat, nota } : null;
}
// Abre los paquetes en su contenido (cada cosa queda suelta, para gastarla o dejarla en el baúl)
export function abrir(ref, cant = 1, nota = '') {
  if (PAQUETES[ref]) return PAQUETES[ref].flatMap(([r, n]) => abrir(r, n * cant, ''));
  const it = itemDe(ref, cant, nota);
  return it ? [it] : [];
}
// Junta líneas iguales (mismo objeto, misma elección y misma nota)
export function juntar(items) {
  const out = [];
  items.forEach((x) => {
    const igual = out.find((y) => y.ref === x.ref && (y.nota || '') === (x.nota || '') && !y.elegir && !x.elegir && !y.propio && !x.propio);
    if (igual) igual.cant += x.cant; else out.push({ ...x });
  });
  return out;
}
// Cambia lo elegido en una línea «elige cuál» (instrumento, herramientas, símbolo)
export const elegirEn = (it, ref) => ({ ...itemDe(ref, it.cant, it.nota), id: it.id, elegir: it.elegir });

// Un objeto del baúl vuelto línea de la mochila (peso guardado al dejarlo, o el del catálogo por nombre)
export function itemDelBaul(o) {
  const m = o?.mochila;
  const delCat = !m ? catalogo().find((x) => n_(x.nombre) === n_(o?.nombre) && x.cat !== 'paquete') : null;
  const nota = String(o?.nota || '').replace(/\s*·?\s*[\d.,]+ lb c\/u$/, '');
  return { id: nuevoId(), ref: m?.ref || delCat?.ref || '', nombre: o?.nombre || 'Objeto', cant: Math.max(1, Number(o?.cant) || 1), peso: Number(m?.peso ?? delCat?.peso ?? 0) || 0, cat: m?.cat || delCat?.cat || 'propio', nota, ...(m || delCat ? {} : { propio: true }) };
}

// Catálogo para buscar: objetos, paquetes, armas y armaduras
export function catalogo() {
  return [
    ...OBJETOS.map((x) => ({ ref: x.id, nombre: x.name, en: x.en, peso: x.peso, precio: x.precio, cat: x.cat })),
    ...WEAPONS.map((w) => ({ ref: `a:${w.id}`, nombre: w.name, en: w.en || '', peso: PESO_ARMA[w.id] ?? 0, cat: 'arma' })),
    ...Object.entries(ARMORS).filter(([k]) => k !== 'ninguna').map(([k, a]) => ({ ref: `r:${k}`, nombre: a.name, en: '', peso: PESO_ARMADURA[k] || 0, cat: 'armadura' })),
    { ref: 'escudo', nombre: 'Escudo', en: 'Shield', peso: PESO_ESCUDO, cat: 'armadura' },
  ];
}
export const pesoDeRef = (ref, cant = 1) => redondear(abrir(ref, cant).reduce((t, x) => t + x.peso * x.cant, 0));

// ---------- Equipo inicial (opciones A/B/C de la clase y A/B del trasfondo)
const nombreLinea = ([ref, n = 1, nota]) => {
  if (ref === '$') return `${n} po`;
  const base = ref === 'herr' ? 'Herramienta del trasfondo'
    : ref.startsWith('elegir:') ? ELEGIBLES[ref.slice(7)]?.nombre || ref
      : ref.startsWith('a:') ? WEAPONS.find((w) => w.id === ref.slice(2))?.name || ref
        : ref.startsWith('r:') ? ARMORS[ref.slice(2)]?.name || ref
          : ref === 'escudo' ? 'Escudo' : objetoDe(ref)?.name || ref;
  return `${n > 1 ? `${n} × ` : ''}${base}${nota ? ` (${nota})` : ''}`;
};
export const textoOpcion = (lineas = []) => lineas.map(nombreLinea).join(', ');
export function opcionesClase(classId) {
  const e = EQUIPO_CLASE[classId];
  return e ? Object.entries(e).map(([k, l]) => ({ k, texto: textoOpcion(l), lineas: l })) : [];
}
export function opcionesTrasfondo(ch) {
  const l = EQUIPO_TRASFONDO[ch?.backgroundId];
  return [...(l ? [{ k: 'A', texto: textoOpcion(l), lineas: l }] : []), { k: 'B', texto: `${ORO_TRASFONDO_B} po`, lineas: [['$', ORO_TRASFONDO_B]] }];
}
// La herramienta del trasfondo como objeto (o una «elige cuál»)
function herramientaTrasfondo(ch) {
  const t = n_(ch?.backgroundId ? BACKGROUNDS[ch.backgroundId]?.tool : ch?.customBg?.tool);
  if (!t) return null;
  if (/juego/.test(t)) return 'elegir:juego';
  if (/instrumento/.test(t)) return 'elegir:instrumento';
  if (/artesano/.test(t)) return 'elegir:artesano';
  const x = OBJETOS.find((o) => n_(o.name) === t || n_(o.en) === t);
  return x ? x.id : null;
}

// Lo que da el equipo inicial elegido: armas al personaje (la primera de cada una), armadura y escudo puestos
// si no llevas otra, y lo demás a la mochila; el oro va al baúl.
export function equipoInicial(ch, opClase, opTras) {
  const clase = opClase ? (EQUIPO_CLASE[ch.classId]?.[opClase] || []) : [];
  const tras = opTras ? (opcionesTrasfondo(ch).find((x) => x.k === opTras)?.lineas || []) : [];
  const weapons = [...(ch.weapons || [])];
  let armorId = ch.armorId || 'ninguna';
  let shield = !!ch.shield;
  let oro = 0;
  const items = [];
  const armasNuevas = new Set();
  [...clase, ...tras].forEach(([ref0, n = 1, nota = '']) => {
    const ref = ref0 === 'herr' ? herramientaTrasfondo(ch) : ref0;
    if (!ref) return;
    if (ref === '$') { oro += n; return; }
    if (ref.startsWith('a:')) {
      const id = ref.slice(2);
      let resto = n;
      if (!weapons.includes(id) && !armasNuevas.has(id)) { weapons.push(id); armasNuevas.add(id); resto -= 1; }
      if (resto > 0) items.push(itemDe(ref, resto, nota));
      return;
    }
    if (ref.startsWith('r:')) {
      const id = ref.slice(2);
      if (armorId === 'ninguna' || armorId === id) armorId = id; else items.push(itemDe(ref, 1, nota));
      return;
    }
    if (ref === 'escudo') { if (shield) items.push(itemDe('escudo', 1, nota)); shield = true; return; }
    items.push(...abrir(ref, n, nota));
  });
  return { weapons, armorId, shield, oro, items: items.filter(Boolean) };
}

// ---------- Vender (PHB 2024: lo usado se vende a la mitad de su precio)
const EN_PC = { pp: 1000, po: 100, pe: 50, pa: 10, pc: 1 };
// «25 po» → 2500 pc; «1 po / 20» (munición) → 5 pc cada una
export function precioEnPc(texto) {
  const m = String(texto || '').replace(/\./g, '').match(/([\d,]+)\s*(pp|po|pe|pa|pc)(?:\s*\/\s*(\d+))?/i);
  if (!m) return 0;
  const n = Number(m[1].replace(',', '.')) * EN_PC[m[2].toLowerCase()];
  return m[3] ? n / Number(m[3]) : n;
}
// Precio del libro de una línea de la mochila (o de algo del baúl con el mismo nombre), en piezas de cobre
export function precioDe(it) {
  let ref = it?.ref || '';
  if (!ref) ref = catalogo().find((c) => n_(c.nombre) === n_(it?.nombre) && c.cat !== 'paquete')?.ref || '';
  if (ref.startsWith('a:')) return precioEnPc(PRECIO_ARMA[ref.slice(2)]);
  if (ref.startsWith('r:')) return precioEnPc(PRECIO_ARMADURA[ref.slice(2)]);
  if (ref === 'escudo') return precioEnPc(PRECIO_ESCUDO);
  return precioEnPc(objetoDe(ref)?.precio);
}
// Piezas de cobre a monedas (en oro, plata y cobre) sumadas a las del baúl
export function sumarMonedas(monedas = {}, pc) {
  let resto = Math.max(0, Math.round(pc));
  const po = Math.floor(resto / 100); resto -= po * 100;
  const pa = Math.floor(resto / 10); resto -= pa * 10;
  return { ...monedas, po: (Number(monedas.po) || 0) + po, pa: (Number(monedas.pa) || 0) + pa, pc: (Number(monedas.pc) || 0) + resto };
}
export const textoMonedas = (pc) => {
  const po = Math.floor(pc / 100); const pa = Math.floor((pc % 100) / 10); const c = Math.round(pc % 10);
  return [po ? `${po.toLocaleString('es')} po` : '', pa ? `${pa} pa` : '', c ? `${c} pc` : ''].filter(Boolean).join(' ') || '0 pc';
};
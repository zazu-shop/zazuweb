// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\botin.js
// Botín (sin React): el DM arma monedas y objetos y los da. Las monedas se reparten en partes iguales entre los que
// elija (lo que no se divide exacto va al primero); cada objeto va a quien le asigne. Al jugador le llega a su Baúl.
export const MONEDAS_BOTIN = ['pp', 'po', 'pe', 'pa', 'pc'];
const n = (v) => Math.max(0, Math.floor(Number(v) || 0));

// { monedas: {po: 30…}, objetos: [{ nombre, cant, sintonia, nota, para }] } y los que reciben monedas → por jugador
export function repartirBotin({ monedas = {}, objetos = [] } = {}, reciben = []) {
  const por = Object.fromEntries(reciben.map((id) => [id, { monedas: {}, objetos: [] }]));
  if (reciben.length) {
    MONEDAS_BOTIN.forEach((k) => {
      const total = n(monedas[k]); if (!total) return;
      const cada = Math.floor(total / reciben.length); const sobra = total - cada * reciben.length;
      reciben.forEach((id, i) => { const v = cada + (i === 0 ? sobra : 0); if (v) por[id].monedas[k] = v; });
    });
  }
  objetos.filter((o) => String(o.nombre || '').trim()).forEach((o) => {
    const id = o.para || reciben[0]; if (!id) return;
    if (!por[id]) por[id] = { monedas: {}, objetos: [] };
    por[id].objetos.push({ nombre: o.nombre.trim(), cant: Math.max(1, n(o.cant) || 1), nota: o.nota || '', ...(o.sintonia ? { sintonia: true } : {}) });
  });
  return Object.fromEntries(Object.entries(por).filter(([, v]) => Object.keys(v.monedas).length || v.objetos.length));
}

// Suma lo recibido al Baúl: monedas sumadas; objetos iguales (mismo nombre, sin sintonía) juntan su cantidad
export function sumarAlBaul(baul, recibido, nuevoId = () => `o${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`) {
  const b = { xp: 0, monedas: {}, objetos: [], ...(baul || {}) };
  const monedas = { ...b.monedas };
  Object.entries(recibido?.monedas || {}).forEach(([k, v]) => { monedas[k] = (Number(monedas[k]) || 0) + n(v); });
  const objetos = (b.objetos || []).map((x) => ({ ...x })); // copias: no se toca el Baúl de antes
  (recibido?.objetos || []).forEach((o) => {
    const igual = !o.sintonia && objetos.find((x) => !x.sintonia && String(x.nombre).toLowerCase() === o.nombre.toLowerCase());
    if (igual) Object.assign(igual, { cant: (Number(igual.cant) || 1) + o.cant });
    else objetos.push({ id: nuevoId(), nombre: o.nombre, cant: o.cant, nota: o.nota || '', ...(o.sintonia ? { sintonia: true, sintonizado: false } : {}) });
  });
  return { ...b, monedas, objetos };
}

// «30 po, 5 pp y Espada +1»
export function textoBotin(r) {
  const m = MONEDAS_BOTIN.filter((k) => r.monedas?.[k]).map((k) => `${r.monedas[k]} ${k}`);
  const o = (r.objetos || []).map((x) => (x.cant > 1 ? `${x.cant} × ${x.nombre}` : x.nombre));
  const l = [...m, ...o];
  return l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : l[0] || 'nada';
}

// ---------- Comprar y vender (modo narrativo: el mercader lo interpreta el DM, el Baúl lo lleva cada jugador)
const VALOR_PC = { pp: 1000, po: 100, pe: 50, pa: 10, pc: 1 };
const sinT = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
/** Todo el dinero del Baúl en piezas de cobre */
export const totalPc = (monedas = {}) => Object.entries(VALOR_PC).reduce((t, [k, v]) => t + n(monedas[k]) * v, 0);

/**
 * Paga un precio (en po) con lo que hay en el Baúl y da el cambio en po, pa y pc. Las de platino se conservan si
 * alcanza sin ellas. Devuelve { ok, baul, motivo }.
 */
export function pagarDelBaul(baul, precioPo) {
  const b = { xp: 0, monedas: {}, objetos: [], ...(baul || {}) };
  const precio = Math.round(Math.max(0, Number(precioPo) || 0) * 100);
  const total = totalPc(b.monedas);
  if (precio > total) return { ok: false, baul: b, motivo: `no alcanza el dinero: cuesta ${precio / 100} po y hay ${Math.floor(total / 100)} po en el Baúl` };
  const m = b.monedas || {};
  const platino = n(m.pp) * VALOR_PC.pp;
  let resto = total - precio;
  const pp = resto - platino >= 0 ? n(m.pp) : Math.floor(resto / VALOR_PC.pp);
  resto -= pp * VALOR_PC.pp;
  const po = Math.floor(resto / 100); resto -= po * 100;
  const pa = Math.floor(resto / 10); const pc = resto - pa * 10;
  return { ok: true, baul: { ...b, monedas: { pp, po, pe: 0, pa, pc } } };
}

/** Compra: paga y suma el objeto. { ok, baul, motivo } */
export function comprarEnBaul(baul, { objeto, precio, cant = 1 }) {
  const pago = pagarDelBaul(baul, precio);
  if (!pago.ok) return pago;
  return { ok: true, baul: sumarAlBaul(pago.baul, { objetos: [{ nombre: String(objeto).trim().slice(0, 60), cant: Math.max(1, n(cant) || 1) }] }) };
}

/** Venta: quita el objeto (uno) y suma las monedas. { ok, baul, motivo, nombre } */
export function venderDeBaul(baul, { objeto, precio }) {
  const b = { xp: 0, monedas: {}, objetos: [], ...(baul || {}) };
  const q = sinT(objeto);
  const objs = b.objetos || [];
  const exacto = objs.findIndex((o) => sinT(o.nombre) === q);
  const i = exacto >= 0 ? exacto : objs.findIndex((o) => q && (sinT(o.nombre).includes(q) || q.includes(sinT(o.nombre))));
  if (i < 0) return { ok: false, baul: b, motivo: `«${objeto}» no está en el Baúl` };
  const o = b.objetos[i];
  const objetos = b.objetos.map((x) => ({ ...x }));
  if ((o.cant || 1) > 1) objetos[i].cant = o.cant - 1; else objetos.splice(i, 1);
  const pc = Math.round(Math.max(0, Number(precio) || 0) * 100);
  const monedas = { ...b.monedas, po: n(b.monedas?.po) + Math.floor(pc / 100), pa: n(b.monedas?.pa) + Math.floor((pc % 100) / 10), pc: n(b.monedas?.pc) + (pc % 10) };
  return { ok: true, baul: { ...b, objetos, monedas }, nombre: o.nombre };
}
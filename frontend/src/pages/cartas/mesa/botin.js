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
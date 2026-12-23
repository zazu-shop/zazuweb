// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\duraciones.js
// Duración de los estados en combate (sin React): cuánto dura una condición que el DM pone (N rondas, un minuto,
// hasta el inicio o el final del próximo turno de alguien) y la salvación «al final de cada uno de sus turnos».
// Se guardan en el estado de la mesa (estado.duraciones) y el DM las descuenta solo al cambiar el turno.
//
// Cada duración: { id, obj, cond, r, cuenta: 'inicio' | 'final', de, desde, salv: { car, cd } | null }
//   obj    = la ficha afectada · cond = la condición (id de CONDICIONES)
//   r      = cuántas veces falta que llegue ese momento (0 = solo salvación, sin final fijo)
//   cuenta = se descuenta al empezar o al terminar el turno de «de»
//   desde  = el turno en que se puso: ese mismo turno no cuenta (así «hasta el final de su próximo turno» no se
//            acaba en el turno en que se aplicó)

export const OPCIONES_DURACION = [
  { k: '', t: 'Hasta quitarla' },
  { k: 'r1', t: '1 ronda', r: 1, cuenta: 'inicio', quien: 'aplica' },
  { k: 'r2', t: '2 rondas', r: 2, cuenta: 'inicio', quien: 'aplica' },
  { k: 'r3', t: '3 rondas', r: 3, cuenta: 'inicio', quien: 'aplica' },
  { k: 'r10', t: '1 minuto', r: 10, cuenta: 'inicio', quien: 'aplica' },
  { k: 'ini', t: 'Hasta el inicio de su próximo turno', r: 1, cuenta: 'inicio', quien: 'objetivo' },
  { k: 'fin', t: 'Hasta el final de su próximo turno', r: 1, cuenta: 'final', quien: 'objetivo' },
];
export const CARACTERISTICAS = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];

let n = 0;
const nuevoId = () => `d${Date.now().toString(36)}${(n++).toString(36)}`;

// Una duración nueva, o null si no tiene ni final ni salvación (la condición queda hasta que la quiten)
export function nuevaDuracion({ obj, cond, opcion = '', aplicaId = null, clave = '', salv = null }) {
  const o = OPCIONES_DURACION.find((x) => x.k === opcion) || OPCIONES_DURACION[0];
  const conSalv = salv && CARACTERISTICAS.includes(salv.car) && Number(salv.cd) > 0 ? { car: salv.car, cd: Number(salv.cd) } : null;
  if (!o.r && !conSalv) return null;
  return {
    id: nuevoId(), obj, cond, r: o.r || 0, cuenta: o.cuenta || 'inicio',
    de: o.quien === 'objetivo' ? obj : (aplicaId || obj), desde: clave, salv: conSalv,
  };
}

// La lista sin las duraciones de esa condición en esa ficha (al quitarla a mano)
export const quitarDuracion = (lista = [], obj, cond) => lista.filter((d) => !(d.obj === obj && d.cond === cond));
// Poner o reemplazar la duración de una condición
export const ponerDuracion = (lista = [], d) => (d ? [...quitarDuracion(lista, d.obj, d.cond), d] : lista);

// Cambió el turno: terminan = fichas cuyo turno acaba de terminar (en el turno «claveTermina»), empiezan = fichas
// cuyo turno empieza. Devuelve la lista nueva, las que vencen y las salvaciones que hay que tirar ahora.
export function avanzarDuraciones(lista = [], { terminan = [], empiezan = [], claveTermina = '' } = {}) {
  const fin = new Set(terminan); const ini = new Set(empiezan);
  const queda = []; const vencen = []; const salvaciones = [];
  for (const d of lista) {
    let r = d.r;
    if (r > 0) {
      if (d.cuenta === 'final' && fin.has(d.de) && d.desde !== claveTermina) r -= 1;
      if (d.cuenta === 'inicio' && ini.has(d.de)) r -= 1;
    }
    if (d.r > 0 && r <= 0) { vencen.push(d); continue; }
    if (d.salv && fin.has(d.obj)) salvaciones.push(d);
    queda.push(r === d.r ? d : { ...d, r });
  }
  return { lista: queda, vencen, salvaciones };
}

// Texto corto para mostrar cuánto le queda
export function textoDuracion(d, nombreDe = () => '') {
  if (!d) return '';
  const partes = [];
  if (d.r > 0) {
    if (d.de === d.obj && d.r === 1) partes.push(d.cuenta === 'final' ? 'hasta el final de su turno' : 'hasta el inicio de su turno');
    else if (d.r === 1) partes.push(`hasta el turno de ${nombreDe(d.de) || 'quien la puso'}`);
    else partes.push(`${d.r} rondas`);
  }
  if (d.salv) partes.push(`salvación de ${d.salv.car} CD ${d.salv.cd} al final de cada turno`);
  return partes.join(' · ');
}
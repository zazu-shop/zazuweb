// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\busMesa.js
// Canal interno entre el modo mazo (incrustado en la mesa) y la mesa, sin pasar props por toda la página:
//   modo mazo → mesa: «publicar» (PG, CA, estados, espacios) y «tirada» (texto de cada tirada)
//   mesa → modo mazo: «orden» (daño, curación o condición que aplica el DM). Las órdenes esperan en cola
//   hasta que el modo mazo esté escuchando, para no perder ninguna.
const oyentes = {};
const cola = { orden: [] };
const ultimos = {}; // último valor de cada aviso, para quien se suma tarde (p. ej. si el panel está abierto)
export const ultimo = (evento) => ultimos[evento];

export function emitir(evento, dato) {
  ultimos[evento] = dato;
  const l = oyentes[evento] || [];
  if (!l.length && cola[evento]) { cola[evento].push(dato); return; }
  l.forEach((f) => f(dato));
}
export function escuchar(evento, f) {
  (oyentes[evento] = oyentes[evento] || []).push(f);
  if (cola[evento]?.length) { const pendientes = cola[evento].splice(0); pendientes.forEach((d) => f(d)); }
  return () => { oyentes[evento] = (oyentes[evento] || []).filter((x) => x !== f); };
}
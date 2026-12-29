// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\lib\tallerReglas.js
// Qué está libre en el Taller para una cuenta (sin React ni Supabase: se prueba solo). El estado viene de la
// función taller_estado() de la base. Gratis siempre: crear personajes, ficha, resumen 5 personajes en la nube y 3 mazos impresos.
// Con el pase de extras de un personaje: su arte propio, carta especial, reversos, pixel art y su mazo impreso.
// El pase del mes y el administrador: todo libre.
export const CUPOS_GRATIS = 5;
export const MAZOS_GRATIS = 3;

export const precioTexto = (n) => {
  const v = Number(n) || 0;
  return `S/ ${Number.isInteger(v) ? v : v.toFixed(2).replace('.', ',')}`;
};
export const horasTexto = (min = 0) => {
  const m = Math.round(Number(min) || 0);
  if (m < 0) return `${m} min`;
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
};

/** Qué puede hacer esta cuenta con este personaje (id del mazo en la nube; vacío si no está guardado) */
// origenId: si es una versión narrativa, el id de su original (el pase del original vale para ella, como en la base)
export function quePuede(estado = {}, personajeId = '', origenId = '') {
  const todo = !!(estado.admin || estado.pase_activo);
  const conPase = todo || (!!personajeId && (estado.pases || []).includes(personajeId)) || (!!origenId && (estado.pases || []).includes(origenId));
  const impresos = estado.impresos || [];
  return {
    arte: conPase,
    especial: conPase,
    reversos: conPase,
    pixel: conPase,
    imprimir: conPase || (!!personajeId && impresos.includes(personajeId)) || impresos.length < MAZOS_GRATIS,
    nuevoEnNube: todo || (Number(estado.personajes_nube) || 0) < CUPOS_GRATIS + (Number(estado.cupos_extra) || 0),
  };
}

/** Música de 8 bits completa (todos los temas y sus variaciones): con cualquier cosa pagada del Taller que siga
 *  vigente (pase del mes, horas, lugares extra o pases de extras de un personaje). Sin eso, los temas básicos. */
export function musicaPagada(estado = null) {
  if (!estado) return false;
  return !!(estado.admin || estado.pase_activo || Number(estado.minutos) > 0 || Number(estado.cupos_extra) > 0 || (estado.pases || []).length > 0);
}
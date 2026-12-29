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

/** «Armar automáticamente» un personaje: 2 veces gratis por cuenta (la base lleva la cuenta, ver
 *  supabase/migrations_armado.sql); sin límite con el pase del mes o siendo admin. Sin sesión no se puede. */
export const ARMADOS_GRATIS = 2;
export function armadoAuto(estado = null, esAdmin = false, conSesion = !!estado) {
  const ilimitado = !!(esAdmin || estado?.admin || estado?.pase_activo);
  // Con sesión pero sin estado todavía (cargando): se muestra abierto y la base decide al usarlo
  const quedan = ilimitado ? Infinity : !conSesion ? 0 : Math.max(0, ARMADOS_GRATIS - (Number(estado?.armados) || 0));
  return { ilimitado, quedan, puede: ilimitado || quedan > 0, sesion: !!(conSesion || esAdmin) };
}
export const puedeArmarAuto = (estado = null, esAdmin = false) => armadoAuto(estado, esAdmin).puede;

/** Imprimir un mapa en alta calidad (A3/A2, sin marca, versión del DM, fichas de PNJ y monstruos): con el pase del
 *  mes o siendo admin, siempre; si no, el mapa debe estar desbloqueado con un token (ver supabase/migrations_mapas.sql).
 *  Sin eso se imprime gratis en A4, con marca y en calidad de pantalla. */
export function impresionMapa(estado = null, esAdmin = false, mapaId = '') {
  const porPase = !!(esAdmin || estado?.admin || estado?.pase_activo);
  const desbloqueado = porPase || (!!mapaId && (estado?.mapas || []).includes(mapaId));
  const tokens = Math.max(0, Number(estado?.tokens_mapa) || 0);
  return { alta: desbloqueado, porPase, desbloqueado, tokens, puedeDesbloquear: !desbloqueado && tokens > 0 };
}


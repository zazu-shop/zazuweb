// Ruta sugerida: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\validarAccionTactica.js
import { PIES, tamanoCasillas } from './reglasTablero';
// Ajusta el nombre si tu dndAlcance_2.js se llama dndAlcance.js en el proyecto
import { parsearAlcance } from '../comun/dndAlcance'; // ej. retorna { corto, largo, esToque, esPersonal }

/**
 * Distancia en pies entre dos fichas en el mismo nivel táctico.
 * Respeta la regla de diagonales configurada en el nivel ('normal' | 'alterno' | 'doble').
 */
export function distanciaEntreFichas(atacante, objetivo, reglaDiagonales = 'normal') {
  if (!atacante?.pos || !objetivo?.pos) return Infinity;
  if (atacante.pos.tn !== objetivo.pos.tn) return Infinity;

  const sA = tamanoCasillas(atacante);
  const sB = tamanoCasillas(objetivo);

  // Distancia mínima entre las cajas (bounding boxes) de ambas fichas
  const dx = Math.max(0, atacante.pos.tx - (objetivo.pos.tx + sB - 1), objetivo.pos.tx - (atacante.pos.tx + sA - 1));
  const dy = Math.max(0, atacante.pos.ty - (objetivo.pos.ty + sB - 1), objetivo.pos.ty - (atacante.pos.ty + sA - 1));

  if (reglaDiagonales === 'doble') return (dx + dy) * PIES;
  if (reglaDiagonales === 'alterno') {
    const diag = Math.min(dx, dy);
    const recto = Math.abs(dx - dy);
    const costoDiag = Math.floor(diag / 2) * 15 + (diag % 2) * 5; // 5, 10, 5, 10...
    return recto * PIES + costoDiag;
  }
  // 'normal' (5 pies también en diagonal)
  return Math.max(dx, dy) * PIES;
}

/**
 * Valida si un participante puede declarar un ataque/conjuro sobre un objetivo.
 */
export function validarAtaqueTactico({
  atacante,
  objetivo,
  accion, // { nombre, alcance: '5 pies'|'30/120 pies'|'Toque'|..., tipo }
  combate,
  turnoIds,
  esDm,
  nv,
}) {
  if (!atacante || !objetivo) return { ok: false, motivo: 'Elige un atacante y un objetivo en el mapa.' };
  if (atacante.id === objetivo.id) return { ok: false, motivo: 'No puedes atacarte a ti mismo.' };
  if (combate && !esDm && !turnoIds?.has(atacante.id)) {
    return { ok: false, motivo: `No es el turno de ${atacante.datos?.nombre || 'esta ficha'}.` };
  }
  if (atacante.pos?.tn !== objetivo.pos?.tn) {
    return { ok: false, motivo: 'El objetivo está en otro nivel del mapa.' };
  }

  const dist = distanciaEntreFichas(atacante, objetivo, nv?.diagonales || 'normal');
  const alc = parsearAlcance ? parsearAlcance(accion?.alcance) : { corto: 5, largo: 5 };

  if (alc.esPersonal) return { ok: true, distancia: 0, desventaja: false };
  const maxCorto = alc.corto ?? 5;
  const maxLargo = alc.largo ?? maxCorto;

  if (dist > maxLargo) {
    return {
      ok: false,
      distancia: dist,
      motivo: `Fuera de alcance (${dist} pies; máximo ${maxLargo} pies).`,
    };
  }

  return {
    ok: true,
    distancia: dist,
    // En D&D 2024: más allá del alcance normal (corto) tienes desventaja
    desventaja: dist > maxCorto,
    notaAlcance: dist > maxCorto ? `Alcance largo (${dist}/${maxLargo} pies): desventaja` : `${dist} pies`,
  };
}
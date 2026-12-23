// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\conjurosNpd.js
// Conjuros de los NPC (sin React): espacios por nivel, como un lanzador de conjuros, y concentración.
//   · Espacios: la ficha guarda cuántos tiene de cada nivel (esp: [4, 3, 2] = 4 de nivel 1, 3 de nivel 2…); al
//     lanzar se gasta el más bajo que sirva (el del conjuro o uno mayor). Los gastados viven en estado.usosNpd.
//   · Concentración: al recibir daño tira una salvación de CON con CD 10 o la mitad del daño (la mayor, hasta 30);
//     si falla o cae a 0 PG, la pierde y desaparece el área que la necesitaba.

export const FREC_ESPACIOS = 'Slots';
export const esConcentracion = (s) => /conc/i.test(String(s?.d || ''));
export const cdConcentracion = (dano) => Math.min(30, Math.max(10, Math.floor((Number(dano) || 0) / 2)));

// Lee «4,3,2» (o «4 3 2») como espacios por nivel
export const leerEspacios = (txt) => String(txt || '').split(/[\s,;/]+/).map((x) => Math.max(0, Math.floor(Number(x) || 0))).slice(0, 9).filter((_, i, l) => l.slice(i).some((v) => v > 0));

// Espacios que le quedan por nivel (1..9) según los gastados en sus usos
export const espaciosLibres = (esp = [], usos = {}) => esp.map((n, i) => Math.max(0, n - (Number(usos[`esp:${i + 1}`]) || 0)));

// El nivel de espacio que se gasta para un conjuro de ese nivel (el más bajo libre que sirva), o null
export function espacioPara(nivel, esp = [], usos = {}) {
  const libres = espaciosLibres(esp, usos);
  for (let i = Math.max(1, nivel) - 1; i < libres.length; i++) if (libres[i] > 0) return i + 1;
  return null;
}

// Salvación de concentración del NPC tras recibir daño
export function salvarConcentracion({ dano, mod = 0, d20, pg = 1 }) {
  const cd = cdConcentracion(dano);
  if (pg <= 0) return { cd, total: null, ok: false, cae: true };
  const total = d20 + mod;
  return { cd, total, ok: total >= cd, cae: false };
}

// Descanso largo: se reponen los conjuros por día y los espacios (las legendarias y recargas siguen su curso)
export const reponerDelDia = (usos = {}) => Object.fromEntries(Object.entries(usos).filter(([k]) => !k.startsWith('conj:') && !k.startsWith('esp:')));
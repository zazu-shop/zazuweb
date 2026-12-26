// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\musicaMesa.js
// Qué música suena en la mesa. En orden:
//   1. El DM la apagó para toda la mesa (estado.musica = 'off'): silencio.
//   2. En combate: «Combate contra un jefe» si pelea un jefe, si no «Combate».
//   3. El DM eligió un tema para la partida (estado.musica = id): ese.
//   4. El lugar (el nivel del mapa) tiene su música elegida en el editor (nivel.musica = id u 'off').
//   5. Automática: según el ambiente del lugar, y de noche en exteriores, «Noche».
import { AMBIENTES_EXTERIORES } from './reglasTablero';
import { esJefe } from './motorDm';
import { fuera } from './reglasMesa';
import { esGuarida } from './guarida';

export const MUSICA_DE_AMBIENTE = {
  neutro: 'pueblo', taberna: 'taberna', madera: 'taberna', carpa: 'taberna', bosque: 'bosque', jardin: 'bosque', campo: 'bosque', nieve: 'nieve',
  playa: 'puerto', mar: 'barco', isla: 'puerto', puerto: 'puerto', castillo: 'castillo', cripta: 'cripta', cueva: 'subterraneo', pantano: 'pantano',
  halloween: 'mansion', ciudad: 'pueblo', feria: 'mercado', navidad: 'pueblo', desierto: 'desierto', volcan: 'volcan', feerico: 'feywild',
};

// Un lugar con trono: al entrar suenan las trompetas antes de la marcha del castillo
export const tieneTrono = (nv) => (nv?.obj || []).some((o) => o.k === 'trono');

export function temaMusica({ estado = {}, participantes = [], nivel = null, secretos = {} }) {
  if (estado.musica === 'off') return null;
  if (estado.modo === 'combate') {
    const jefe = participantes.some((p) => p.lado === 'enemigo' && p.iniciativa != null && !fuera(p) && esJefe(p, secretos[p.id]));
    return jefe ? 'jefe' : 'combate';
  }
  if (estado.musica) return estado.musica;
  if (nivel?.musica === 'off') return null;
  if (nivel?.musica) return nivel.musica;
  const amb = nivel?.ambiente || 'neutro';
  if (/noche/i.test(estado.hora || '') && AMBIENTES_EXTERIORES.includes(amb)) return 'noche';
  return MUSICA_DE_AMBIENTE[amb] || 'pueblo';
}

// Golpes que traen los eventos nuevos de la crónica: 20 o 1 natural solo en tiradas de ataque
// (las salvaciones contra muerte suenan en el mazo de quien la tira)
export function golpesDeEventos(nuevos = []) {
  const r = [];
  nuevos.forEach((e) => {
    const a = e.datos?.ataque; if (!a) return;
    const t = e.datos?.tiro;
    if (e.tipo === 'tirada') {
      if (t?.tipo === 'golpe' && t.nat20) r.push('critico');
      else if (t?.tipo === 'golpe' && t.nat1) r.push('pifia');
    } else if (a.critico) r.push('critico');
    else if (a.pifia) r.push('pifia');
  });
  return r;
}

// Cómo terminó un combate, mirando a los que quedan: victoria si no queda enemigo en pie, derrota si cayó todo el grupo
export function finalDeCombate(participantes = []) {
  const grupo = participantes.filter((p) => p.lado === 'grupo' && (p.tipo === 'pj' || p.datos?.prueba) && p.pos?.tn);
  const enemigos = participantes.filter((p) => p.lado === 'enemigo' && !p.oculto && p.pos?.tn && !esGuarida(p));
  if (grupo.length && grupo.every(fuera)) return 'derrota';
  if (enemigos.length && enemigos.every(fuera)) return 'victoria';
  return null;
}
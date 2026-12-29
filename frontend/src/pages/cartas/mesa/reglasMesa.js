// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\reglasMesa.js
// Reglas del modo mesa, sin React: distancias en la cuadrícula gruesa, rutas con ataques de oportunidad,
// alcance de armas y conjuros, salud que ven los jugadores e iniciativa.
//
// El campo es una cuadrícula de casillas de 15 pies: a lo largo, las franjas de cada lado (retaguardia → vanguardia
// del grupo, vanguardia → retaguardia enemiga); a lo ancho, los carriles. La distancia se cuenta en casillas,
// tomando la mayor de las dos direcciones (como las diagonales de las reglas de 2024 en cuadrícula).

import { ICONO_CLASE } from './npdGenericos';
import { papelesDe } from './composicion';

export const PIES_CASILLA = 15;
const INCAPACITA = ['incapacitado', 'inconsciente', 'paralizado', 'petrificado', 'aturdido'];

export const columnas = (estado) => 2 * (Number(estado?.franjas) || 3);
export const filas = (estado) => Math.max(1, Number(estado?.carriles) || 3);
export const clave = (c, r) => `${c},${r}`;

// Nombre de cada columna: «Retaguardia del grupo» … «Retaguardia enemiga»
export function nombreColumna(c, estado) {
  const F = Number(estado?.franjas) || 3;
  const nombres = F === 4 ? ['Retaguardia', 'Apoyo', 'Centro', 'Vanguardia'] : F === 2 ? ['Retaguardia', 'Vanguardia'] : ['Retaguardia', 'Centro', 'Vanguardia'];
  return c < F ? { nombre: nombres[c], lado: 'grupo' } : { nombre: nombres[2 * F - 1 - c], lado: 'enemigo' };
}
export function nombreCarril(r, estado) {
  const n = filas(estado);
  if (n === 1) return 'Único carril';
  if (n === 3) return ['Izquierda', 'Centro', 'Derecha'][r];
  if (n === 5) return ['Extremo izq.', 'Izquierda', 'Centro', 'Derecha', 'Extremo der.'][r];
  return `Carril ${r + 1}`;
}

export const tienePos = (p) => Number.isInteger(p?.pos?.c) && Number.isInteger(p?.pos?.r);
export const hostiles = (a, b) => (a === 'grupo' && b === 'enemigo') || (a === 'enemigo' && b === 'grupo');
export const fuera = (p) => p.datos?.caido || INCAPACITA.some((c) => (p.datos?.condiciones || []).includes(c));

// Distancia entre dos participantes (en pies). La altura de vuelo cuenta como otra dirección.
export function distancia(a, b) {
  if (!tienePos(a) || !tienePos(b)) return null;
  const casillas = Math.max(Math.abs(a.pos.c - b.pos.c), Math.abs(a.pos.r - b.pos.r));
  const plano = casillas * PIES_CASILLA;
  const alto = Math.abs((Number(a.datos?.altura) || 0) - (Number(b.datos?.altura) || 0));
  return Math.max(plano, alto);
}
export function textoDistancia(pies) {
  if (pies == null) return 'sin ubicar';
  return pies === 0 ? 'cuerpo a cuerpo' : `${pies} pies`;
}

// «60 pies» → 60 · «Toque» → 5 · «Personal» → 0 · «Munición 80/320» → 80 (largo 320) · «Alcance» → 10
export function rangoPies(texto, { arma = false } = {}) {
  const t = String(texto || '').toLowerCase();
  const par = t.match(/(\d+)\s*\/\s*(\d+)/);
  if (par) return { pies: Number(par[1]), largo: Number(par[2]) };
  if (arma) return { pies: /alcance|reach/.test(t) ? 10 : 5, largo: 0 };
  if (/toque|touch/.test(t)) return { pies: 5, largo: 0 };
  if (/personal|self|uno mismo/.test(t)) return { pies: 0, largo: 0, personal: true };
  const n = t.match(/(\d[\d.]*)\s*(pies|ft|feet)/);
  if (n) return { pies: Number(n[1].replace('.', '')), largo: 0 };
  const millas = t.match(/(\d+)\s*milla/);
  if (millas) return { pies: Number(millas[1]) * 5280, largo: 0 };
  return null;
}

// Armas y conjuros del mazo con su alcance (para saber qué llega a un objetivo)
export function alcancesDe(cards) {
  return (cards || []).filter((c) => !c.hidden && (c.kind === 'weapon' || c.kind === 'spell')).map((c) => {
    const r = rangoPies(c.rango, { arma: c.kind === 'weapon' });
    if (!r || r.personal) return null;
    return { key: c.key, nombre: c.name, tipo: c.kind === 'weapon' ? 'arma' : 'conjuro', pies: r.pies, largo: r.largo, nivel: c.spellLevel ?? null };
  }).filter(Boolean).slice(0, 40);
}
// Qué llega a esa distancia: llega · con desventaja (alcance largo) · no llega (y cuánto falta)
export function queLlega(alcances, pies) {
  return (alcances || []).map((a) => {
    const alcance = Math.max(5, a.pies);
    if (pies <= alcance || (pies === 0)) return { ...a, llega: 'si' };
    if (a.largo && pies <= a.largo) return { ...a, llega: 'largo' };
    return { ...a, llega: 'no', falta: pies - alcance };
  });
}

// Lo que ven los jugadores de un NPD en lugar de sus PG
export function salud(pg, max) {
  if (!max) return 'Ileso';
  if (pg <= 0) return 'Caído';
  const pct = pg / max;
  if (pct >= 1) return 'Ileso';
  if (pct >= 0.5) return 'Herido';
  if (pct > 0.25) return 'Malherido';
  return 'A punto de caer';
}
export const pctSalud = { Ileso: 100, Herido: 70, Malherido: 40, 'A punto de caer': 15, 'Caído': 0 };

// «2d8+4», «3d6», «1d4-1» o «1» → { total, texto }. En crítico se duplican los dados, no el fijo.
export function tirarDados(expr, critico = false) {
  const t = String(expr || '0').replace(/\s/g, '').replace('−', '-');
  let total = 0; const partes = [];
  for (const m of t.matchAll(/([+-]?)(\d*)d(\d+)|([+-]?)(\d+)/g)) {
    if (m[3]) {
      const n = (Number(m[2]) || 1) * (critico ? 2 : 1);
      const signo = m[1] === '-' ? -1 : 1;
      const dados = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * Number(m[3])));
      total += signo * dados.reduce((a, b) => a + b, 0); partes.push(`[${dados.join('+')}]`);
    } else if (m[5]) { const v = (m[4] === '-' ? -1 : 1) * Number(m[5]); total += v; partes.push(String(v)); }
  }
  return { total: Math.max(0, total), texto: partes.join(' ') };
}

export const tirarD20 = (desventaja = false) => {
  const a = 1 + Math.floor(Math.random() * 20);
  if (!desventaja) return { usado: a, dados: [a] };
  const b = 1 + Math.floor(Math.random() * 20);
  return { usado: Math.min(a, b), dados: [a, b] };
};

// Criaturas hostiles en una casilla que pueden reaccionar (no caídas ni incapacitadas)
export function amenazas(c, r, participantes, miLado, yoId) {
  return participantes.filter((p) => p.id !== yoId && tienePos(p) && p.pos.c === c && p.pos.r === r && hostiles(miLado, p.lado) && !fuera(p) && !p.datos?.reaccion);
}

// Rutas de una casilla a otra. Devuelve hasta dos: la más corta y la que menos ataques de oportunidad provoca.
// Pisar una casilla difícil cuesta el doble; las bloqueadas no se pueden cruzar. Salir de una casilla con un
// enemigo provoca su ataque de oportunidad (salvo con Destrabarse). Teletransporte: línea recta, sin ataques.
export function rutas({ desde, hasta, estado, participantes, yo, velocidad = 30, destrabarse = false }) {
  const C = columnas(estado);
  const R = filas(estado);
  const celdas = estado?.celdas || {};
  const valida = (c, r) => c >= 0 && r >= 0 && c < C && r < R && celdas[clave(c, r)] !== 'bloqueada';
  if (!valida(hasta.c, hasta.r)) return [];
  const amen = (c, r) => (destrabarse ? [] : amenazas(c, r, participantes, yo.lado, yo.id));
  const buscar = (prioridad) => {
    // Dijkstra con costo en dos partes: [ataques, pies] o [pies, ataques]
    const mejor = new Map();
    const cola = [{ c: desde.c, r: desde.r, pies: 0, oa: [], camino: [[desde.c, desde.r]] }];
    const peso = (x) => (prioridad === 'segura' ? x.oa.length * 100000 + x.pies : x.pies * 100 + x.oa.length);
    while (cola.length) {
      cola.sort((a, b) => peso(a) - peso(b));
      const x = cola.shift();
      const k = clave(x.c, x.r);
      if (mejor.has(k) && peso(mejor.get(k)) <= peso(x)) continue;
      mejor.set(k, x);
      if (x.c === hasta.c && x.r === hasta.r) continue;
      const salir = amen(x.c, x.r); // quienes te atacan al dejar esta casilla
      for (let dc = -1; dc <= 1; dc++) for (let dr = -1; dr <= 1; dr++) {
        if (!dc && !dr) continue;
        const c = x.c + dc; const r = x.r + dr;
        if (!valida(c, r)) continue;
        const costo = PIES_CASILLA * (celdas[clave(c, r)] === 'dificil' ? 2 : 1);
        const oa = [...x.oa, ...salir.filter((p) => !x.oa.some((o) => o.id === p.id))];
        cola.push({ c, r, pies: x.pies + costo, oa, camino: [...x.camino, [c, r]] });
      }
    }
    return mejor.get(clave(hasta.c, hasta.r)) || null;
  };
  const lista = [];
  const corta = buscar('corta');
  const segura = buscar('segura');
  const describir = (x, nombre) => ({
    nombre, pies: x.pies, camino: x.camino, ataques: x.oa.map((p) => p.datos?.nombre || 'Enemigo'), atacantes: x.oa.map((p) => p.id),
    alcanza: x.pies <= velocidad ? 'si' : x.pies <= velocidad * 2 ? 'corriendo' : 'no',
  });
  if (corta) lista.push(describir(corta, corta.oa.length ? 'La más corta' : 'Directa'));
  if (segura && corta && (segura.oa.length < corta.oa.length)) lista.push(describir(segura, 'Rodeando'));
  const recta = Math.max(Math.abs(desde.c - hasta.c), Math.abs(desde.r - hasta.r)) * PIES_CASILLA;
  lista.push({ nombre: 'Teletransporte (Paso Brumoso y similares)', pies: recta, camino: [[desde.c, desde.r], [hasta.c, hasta.r]], ataques: [], atacantes: [], alcanza: 'magia', magia: true });
  return lista;
}

// Casilla libre para colocar a alguien al empezar el combate
export function casillaInicial(p, estado, indice) {
  const F = Number(estado?.franjas) || 3;
  const R = filas(estado);
  const r = indice % R;
  if (p.lado === 'grupo') return { c: F - 1 - (Math.floor(indice / R) % F), r };
  return { c: F + (Math.floor(indice / R) % F), r };
}

// Orden de iniciativa: de mayor a menor; los NPD de un mismo grupo van juntos (una sola entrada)
export function ordenIniciativa(participantes) {
  const vistos = new Set();
  return participantes.filter((p) => p.iniciativa != null)
    .sort((a, b) => b.iniciativa - a.iniciativa || (a.orden || 0) - (b.orden || 0) || String(a.id).localeCompare(String(b.id)))
    .filter((p) => { const k = p.grupo || p.id; if (vistos.has(k)) return false; vistos.add(k); return true; });
}

// Lo que un PJ publica en la mesa a partir de su mazo (lo fijo; los PG y estados llegan del modo mazo)
export function publicoDePj(ch, d, cards) {
  return {
    nombre: ch.name || 'Sin nombre',
    sub: `${d.multi ? d.clasesMc.map((x) => `${x.cl.name} ${x.level}`).join(' / ') : `${d.cl.name} ${d.lvlTotal}`}`,
    nivel: d.lvlTotal || 1,
    especie: d.sp?.name || '',
    // Solo arte guardado en la cuenta (una dirección corta), nunca la imagen entera
    arte: [ch.art?.hero, ch.art?.full_hero].find((a) => /^https?:/.test(String(a || ''))) || '',
    icono: ICONO_CLASE[ch.classId] || 'humanoide',
    velocidad: Number(d.speed) || 30,
    iniMod: Number(d.initiative) || 0,
    pgMax: d.hp || 0,
    ca: d.ac || 10,
    // Percepción pasiva: la mesa la usa para notar trampas y secretos al pasar cerca
    pasiva: 10 + (Number(d.skillBonus?.('Percepción')) || 0),
    alcances: alcancesDe(cards),
    // Para «Composición del grupo»: su clase principal y qué papeles cubre (0 a 3 cada uno)
    clase: ch.classId || '',
    papeles: papelesDe(d, cards),
  };
}
// ---------- Enemigos repetidos: «Esqueleto 1», «Esqueleto 2»… para que la mesa los distinga
// Devuelve las fichas nuevas con su número y las que ya estaban y hay que renombrar (la primera, sin número)
const baseNombre = (s) => String(s || '').trim().replace(/\s+\d+$/, '');
const numeroNombre = (s) => { const m = String(s || '').trim().match(/\s(\d+)$/); return m ? Number(m[1]) : 0; };
export function numerarRepetidos(existentes, nuevas) {
  const out = (nuevas || []).map((f) => ({ ...f, datos: { ...(f.datos || {}) } }));
  const renombrar = [];
  const claves = new Set(out.map((f) => baseNombre(f.datos.nombre).toLowerCase()).filter(Boolean));
  for (const k of claves) {
    const ya = (existentes || []).filter((p) => p.tipo !== 'pj' && baseNombre(p.datos?.nombre).toLowerCase() === k);
    const nv = out.filter((f) => baseNombre(f.datos.nombre).toLowerCase() === k);
    if (ya.length + nv.length < 2) continue;
    const usados = new Set(ya.map((p) => numeroNombre(p.datos?.nombre)).filter(Boolean));
    let max = Math.max(0, ...usados, ...nv.map((f) => numeroNombre(f.datos.nombre)));
    ya.filter((p) => !numeroNombre(p.datos?.nombre)).forEach((p) => { max += 1; usados.add(max); renombrar.push({ id: p.id, nombre: `${baseNombre(p.datos?.nombre)} ${max}` }); });
    nv.forEach((f) => {
      const n0 = numeroNombre(f.datos.nombre);
      if (n0 && !usados.has(n0)) { usados.add(n0); return; }
      max += 1; usados.add(max); f.datos.nombre = `${baseNombre(f.datos.nombre)} ${max}`;
    });
  }
  return { nuevas: out, renombrar };
}

// ---------- Quién entra a la iniciativa: los jugadores y los NPD a la vista que están en un piso con jugadores.
// Los ocultos (emboscadas que aún no se ven) y los que esperan en otra parte del mapa no tiran: se suman al
// aparecer. Sin nadie ubicado en el mapa, entran todos los que están a la vista.
// Los NPD que no son enemigos (la posadera, un mensajero, un aliado) no tiran iniciativa salvo que el DM los sume
// con «incluir» (ids); así el combate empieza solo con quienes pelean.
export function entranAlCombate(participantes, incluir = null, nivel = '') {
  const lista = participantes || [];
  // Con «nivel» (grupo separado: la pelea es en un mapa) solo entran los de ese mapa, personajes incluidos
  const pisos = nivel ? new Set([nivel]) : new Set(lista.filter((p) => p.tipo === 'pj' && p.pos?.tn).map((p) => p.pos.tn));
  return lista.filter((p) => {
    if (p.tipo === 'pj') return !nivel || !p.pos?.tn || p.pos.tn === nivel;
    if (p.oculto) return false;
    // Los aliados (NPD buenos) entran solo si el DM los suma; los personajes de prueba hacen de jugadores: entran siempre
    if (p.lado !== 'enemigo' && !p.datos?.prueba && !(incluir && incluir.has(p.id))) return false;
    if (!pisos.size || !p.pos?.tn) return true;
    return pisos.has(p.pos.tn);
  });
}
// Los que podrían sumarse al combate pero no pelean por defecto (neutrales y aliados del DM, a la vista y en el piso)
export function fueraDelCombate(participantes) {
  const todos = entranAlCombate(participantes, new Set((participantes || []).map((p) => p.id)));
  return todos.filter((p) => p.tipo !== 'pj' && p.lado !== 'enemigo' && !p.datos?.guarida);
}
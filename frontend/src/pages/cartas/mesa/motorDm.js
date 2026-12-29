// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\motorDm.js
// Motor de decisiones del DM automático (sin React): qué hace cada enemigo en su turno, qué acción de guarida
// usa, cuándo empieza y termina un combate, qué disparadores del guion se activan y qué cuenta el narrador.
// Solo decide: quien ejecuta (useMotorDm) escribe en la mesa con las mismas acciones que usa el DM a mano.
import { rutasT, distanciaT, tienePosT, coberturaT, tieneLineaVision, tamanoCasillas, transitable, PIES } from './reglasTablero';
import { hostiles, fuera, pctSalud } from './reglasMesa';
import { leerSalvacion } from './grupal';
import { esGuarida } from './guarida';
import { nieblaContra } from './invocaciones';

// ---------- Azar con semilla (para que las pruebas den siempre lo mismo)
export function azar(semilla = Date.now()) {
  let s = (Number(semilla) >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
export const elegir = (lista, rng = Math.random) => (lista.length ? lista[Math.floor(rng() * lista.length) % lista.length] : null);

// ---------- Quién es quién
const vivo = (p) => !fuera(p) && !esGuarida(p);
export const enMapa = (p, tn) => tienePosT(p) && (!tn || p.pos.tn === tn);
// Los rivales de alguien en su mismo piso, visibles y en pie
export function rivalesDe(yo, participantes) {
  return participantes.filter((o) => o.id !== yo.id && hostiles(yo.lado, o.lado) && vivo(o) && !o.oculto && enMapa(o, yo.pos?.tn));
}
export const pies = (a, b) => distanciaT(a, b)?.pies ?? Infinity;
const pct = (p) => pctSalud[p.datos?.salud] ?? (p.tipo === 'pj' && p.datos?.pgMax ? (100 * (p.datos.pg ?? p.datos.pgMax)) / p.datos.pgMax : 100);
// Un jefe no huye ni se rinde: lo dice su guion, su nombre o su tamaño
export const esJefe = (p, secreto) => !!(secreto?.jefe || p.datos?.jefe) || /\b(jefe|señor|señora|reina|rey|dragón|dragon|liche|campeón)\b/i.test(p.datos?.nombre || '');

// ---------- Armas: [nombre, bonificador, daño, nota, alcance, distancia, distancia larga, tipo]
export function armasDe(ataques = []) {
  const l = (ataques || []).filter((a) => Array.isArray(a) && a[0] && /\d+d\d+|^\d+$/.test(String(a[2] || '')));
  return {
    // Cuerpo a cuerpo: las de alcance y las arrojadizas (daga, jabalina); un arco no
    cuerpo: l.filter((a) => !(Number(a[5]) > 0) || Number(a[5]) <= 30).sort((x, y) => Number(y[1]) - Number(x[1]))[0] || null,
    distancia: l.filter((a) => Number(a[5]) > 0).sort((x, y) => Number(y[1]) - Number(x[1]))[0] || null,
  };
}
const alcanceDe = (a) => Math.max(PIES, Number(a?.[4]) || PIES);

// ---------- Elegir objetivo: cerca, débil, concentrado y el mismo de antes (sin cambiar a cada rato)
export function puntuar(yo, o, rng = Math.random) {
  const d = pies(yo, o);
  let s = d / PIES + pct(o) / 25 + rng() * 1.5;
  if (o.datos?.conc) s -= 2; // romperle la concentración vale la pena
  if (yo.datos?.foco === o.id) s -= 1.5;
  if (o.datos?.caido) s += 50;
  return s;
}
export function elegirObjetivo(yo, rivales, rng = Math.random) {
  return [...rivales].map((o) => ({ o, s: puntuar(yo, o, rng) })).sort((a, b) => a.s - b.s)[0]?.o || null;
}

// Casillas desde donde yo (con mi tamaño) quedo a «alcance» pies de un objetivo
function casillasJunto(nv, yo, obj, alcance) {
  const s = tamanoCasillas(yo); const so = tamanoCasillas(obj); const r = Math.max(1, Math.round(alcance / PIES));
  const l = [];
  for (let y = obj.pos.ty - r - s + 1; y <= obj.pos.ty + so - 1 + r; y++) {
    for (let x = obj.pos.tx - r - s + 1; x <= obj.pos.tx + so - 1 + r; x++) {
      if (x < 0 || y < 0 || x >= nv.w || y >= nv.h) continue;
      const dx = Math.max(0, x - (obj.pos.tx + so - 1), obj.pos.tx - (x + s - 1));
      const dy = Math.max(0, y - (obj.pos.ty + so - 1), obj.pos.ty - (y + s - 1));
      if (Math.max(dx, dy) > r || (dx === 0 && dy === 0)) continue;
      if (!transitable(nv, x, y)) continue;
      l.push([x, y]);
    }
  }
  return l;
}
const rutaReal = (nv, yo, x, y, participantes) => (rutasT({ nv, p: yo, hasta: { x, y }, participantes }) || []).filter((r) => !r.magia).sort((a, b) => (a.atacantes.length - b.atacantes.length) || (a.pies - b.pies))[0] || null;

// Lo más lejos que llego por un camino sin pasarme de «tope» pies (búsqueda binaria sobre el camino)
export function hastaDonde(nv, yo, camino, participantes, tope) {
  let lo = 0; let hi = camino.length - 1; let mejor = null;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (m === 0) { lo = 1; continue; }
    const [x, y] = camino[m];
    const r = rutaReal(nv, yo, x, y, participantes);
    if (r && r.pies <= tope) { mejor = { x, y, ...r }; lo = m + 1; } else hi = m - 1;
  }
  // Si la casilla «mejor» está ocupada (no se puede terminar ahí), se prueba hacia atrás
  return mejor;
}

// ---------- El turno de un NPD
// Devuelve { accion, objetivo, mover: {x, y, pies, camino, atacantes}|null, corre, golpes: [{arma, objetivoId}], texto }
// accion: 'atacar' | 'acercarse' | 'huir' | 'esperar' | 'nada'
export function planTurno({ yo, participantes, nv, ataques, nAtaques = 1, velocidad = 30, usado = 0, secreto = null, rng = Math.random }) {
  if (!yo || !tienePosT(yo) || !nv || fuera(yo)) return { accion: 'nada', golpes: [], mover: null, texto: '' };
  const cond = yo.datos?.condiciones || [];
  const vel = cond.includes('agarrado') || cond.includes('apresado') ? 0 : Math.max(0, velocidad - usado);
  const rivales = rivalesDe(yo, participantes);
  if (!rivales.length) return { accion: 'esperar', golpes: [], mover: null, texto: 'no ve a nadie contra quien pelear' };
  const { cuerpo, distancia } = armasDe(ataques);
  const n = Math.max(1, Number(nAtaques) || 1);

  // Huir: malherido, no es jefe y la suerte no lo acompaña
  if (pct(yo) <= 15 && !esJefe(yo, secreto) && !yo.datos?.noHuye && rng() < 0.35 && vel > 0) {
    const huida = planHuida(nv, yo, rivales, participantes, vel);
    if (huida) return { accion: 'huir', golpes: [], mover: huida, corre: true, texto: 'intenta escapar' };
  }

  const objetivo = elegirObjetivo(yo, rivales, rng);
  const dObj = pies(yo, objetivo);
  const cobertura = coberturaT(nv, yo, objetivo, participantes);
  const pegado = rivales.some((o) => pies(yo, o) <= PIES && !(o.datos?.condiciones || []).includes('cegado'));

  // A distancia: si tiene con qué, no está pegado a nadie (o no tiene arma de cuerpo) y lo ve
  const prefiereLejos = distancia && (!cuerpo || (!pegado && Number(distancia[1]) >= Number(cuerpo[1]) - 1));
  if (prefiereLejos) {
    const corto = Number(distancia[5]) || 30; const largo = Number(distancia[6]) || corto;
    const ve = cobertura?.nivel !== 'total' && tieneLineaVision(nv, yo.pos.tx, yo.pos.ty, objetivo.pos.tx, objetivo.pos.ty);
    if (ve && dObj <= largo) return { accion: 'atacar', objetivo, mover: null, golpes: Array.from({ length: n }, () => ({ arma: distancia, objetivoId: objetivo.id, desventaja: dObj > corto || pegado || !!nieblaContra(yo, objetivo, participantes, () => nv) })), texto: `dispara a ${objetivo.datos?.nombre}` };
    // Acercarse hasta tenerlo a tiro (o verlo)
    const r = rutaReal(nv, yo, objetivo.pos.tx, objetivo.pos.ty, participantes) || null;
    const camino = r?.camino || [];
    for (let i = 1; i < camino.length; i++) {
      const [x, y] = camino[i];
      const fantasma = { ...yo, pos: { ...yo.pos, tx: x, ty: y } };
      if (pies(fantasma, objetivo) <= corto && tieneLineaVision(nv, x, y, objetivo.pos.tx, objetivo.pos.ty)) {
        const m = rutaReal(nv, yo, x, y, participantes);
        if (m && m.pies <= vel) return { accion: 'atacar', objetivo, mover: { x, y, ...m }, golpes: Array.from({ length: n }, () => ({ arma: distancia, objetivoId: objetivo.id })), texto: `busca tiro contra ${objetivo.datos?.nombre}` };
        break;
      }
    }
    if (!cuerpo) {
      const m = camino.length ? hastaDonde(nv, yo, camino, participantes, vel) : null;
      return { accion: 'acercarse', objetivo, mover: m, golpes: [], texto: `se acerca a ${objetivo.datos?.nombre}` };
    }
  }

  if (!cuerpo) return { accion: 'esperar', golpes: [], mover: null, texto: 'no tiene con qué atacar' };
  const alc = alcanceDe(cuerpo);
  if (dObj <= alc) return { accion: 'atacar', objetivo, mover: null, golpes: Array.from({ length: n }, () => ({ arma: cuerpo, objetivoId: objetivo.id })), texto: `ataca a ${objetivo.datos?.nombre}` };

  // Moverse al lado del objetivo: la casilla con menos ataques de oportunidad y menos pies
  const destinos = casillasJunto(nv, yo, objetivo, alc)
    .map(([x, y]) => { const r = rutaReal(nv, yo, x, y, participantes); return r ? { x, y, ...r } : null; })
    .filter(Boolean).sort((a, b) => (a.atacantes.length - b.atacantes.length) * 100 + (a.pies - b.pies));
  const llega = destinos.find((d) => d.pies <= vel);
  if (llega) return { accion: 'atacar', objetivo, mover: llega, golpes: Array.from({ length: n }, () => ({ arma: cuerpo, objetivoId: objetivo.id })), texto: `carga contra ${objetivo.datos?.nombre}` };
  // No llega: corre (sin atacar) lo más que pueda hacia él, o hacia otro rival que sí alcance
  const otro = rivales.filter((o) => o.id !== objetivo.id).map((o) => casillasJunto(nv, yo, o, alc).map(([x, y]) => { const r = rutaReal(nv, yo, x, y, participantes); return r && r.pies <= vel ? { x, y, o, ...r } : null; }).filter(Boolean)[0]).filter(Boolean)[0];
  if (otro) return { accion: 'atacar', objetivo: otro.o, mover: otro, golpes: Array.from({ length: n }, () => ({ arma: cuerpo, objetivoId: otro.o.id })), texto: `se lanza sobre ${otro.o.datos?.nombre}` };
  const base = destinos[0] || null;
  const m = base ? hastaDonde(nv, yo, base.camino, participantes, vel * 2) : null;
  return { accion: 'acercarse', objetivo, mover: m, corre: !!m && m.pies > vel, golpes: [], texto: `corre hacia ${objetivo.datos?.nombre}` };
}

// Huir: la casilla alcanzable que deja más lejos al rival más cercano
function planHuida(nv, yo, rivales, participantes, vel) {
  const r = Math.max(1, Math.floor((vel * 2) / PIES));
  let mejor = null;
  for (let k = 0; k < 24; k++) {
    const ang = (k / 24) * Math.PI * 2;
    const x = Math.round(yo.pos.tx + Math.cos(ang) * r); const y = Math.round(yo.pos.ty + Math.sin(ang) * r);
    if (x < 0 || y < 0 || x >= nv.w || y >= nv.h || !transitable(nv, x, y)) continue;
    const ruta = rutaReal(nv, yo, x, y, participantes);
    if (!ruta || ruta.pies > vel * 2) continue;
    const fantasma = { ...yo, pos: { ...yo.pos, tx: x, ty: y } };
    const lejos = Math.min(...rivales.map((o) => pies(fantasma, o)));
    if (!mejor || lejos > mejor.lejos) mejor = { x, y, lejos, ...ruta };
  }
  return mejor && mejor.lejos > Math.min(...rivales.map((o) => pies(yo, o))) ? mejor : null;
}

// ---------- Guarida: una acción distinta a la del turno anterior; las que piden salvación primero
export function elegirAccionGuarida(acciones = [], anterior = '', rng = Math.random) {
  const libres = acciones.filter((a) => a.n !== anterior);
  const l = libres.length ? libres : acciones;
  const conSalv = l.filter((a) => leerSalvacion(a.t));
  return elegir(conSalv.length && rng() < 0.75 ? conSalv : l, rng);
}

// ---------- Fuera de combate: qué despierta una pelea
// Enemigos visibles con línea de visión a un jugador a 60 pies o menos (en su mismo piso)
export function enemigosALaVista(participantes, nivelDe, radio = 60) {
  const pjs = participantes.filter((p) => p.tipo === 'pj' && vivo(p) && tienePosT(p));
  return participantes.filter((e) => e.lado === 'enemigo' && vivo(e) && !e.oculto && tienePosT(e) && !e.datos?.noCombatiente && pjs.some((p) => {
    if (p.pos.tn !== e.pos.tn || pies(p, e) > radio) return false;
    const nv = nivelDe(p.pos.tn);
    return !!nv && tieneLineaVision(nv, p.pos.tx, p.pos.ty, e.pos.tx, e.pos.ty);
  }));
}
// Ocultos que un jugador destapa al pasar pegado (a 10 pies): una emboscada
export function emboscadosCerca(participantes, radio = 10) {
  const pjs = participantes.filter((p) => p.tipo === 'pj' && vivo(p) && tienePosT(p));
  return participantes.filter((e) => e.lado === 'enemigo' && e.oculto && vivo(e) && tienePosT(e) && pjs.some((p) => p.pos.tn === e.pos.tn && pies(p, e) <= radio));
}
// Los que pelean ahora (los que tienen iniciativa)
export const enCombate = (participantes) => participantes.filter((p) => p.iniciativa != null && !esGuarida(p));
// Curar al aliado caído: la cura que llega (la de acción adicional primero) para el caído más cercano.
// Máximo de curas por combate para que no gaste lo que no tiene (no lleva la cuenta de espacios de conjuro).
export function elegirCura(yo, participantes, curas = [], usadas = 0, max = 2) {
  if (!curas?.length || usadas >= max || !tienePosT(yo)) return null;
  const caidos = participantes.filter((p) => p.id !== yo.id && !hostiles(yo.lado, p.lado) && p.lado === yo.lado && p.datos?.caido && enMapa(p, yo.pos.tn))
    .sort((a, b) => pies(yo, a) - pies(yo, b));
  const orden = [...curas].sort((a, b) => (b.adicional - a.adicional) || (b.alcance - a.alcance));
  for (const p of caidos) {
    const cura = orden.find((c) => pies(yo, p) <= c.alcance);
    if (cura) return { cura, objetivo: p };
  }
  return null;
}
// Tras una derrota el grupo despierta en la entrada: nadie empieza una pelea mientras sigan ahí (3 casillas)
export function enTregua(tregua, participantes) {
  if (!tregua) return false;
  const pjs = participantes.filter((p) => p.tipo === 'pj' && vivo(p) && tienePosT(p));
  return !pjs.some((p) => p.pos.tn !== tregua.tn || Math.max(Math.abs(p.pos.tx - tregua.x), Math.abs(p.pos.ty - tregua.y)) > 3);
}
// Victoria: en la pelea no queda ningún enemigo en pie. Derrota: todos los jugadores caídos.
export function finDeCombate(participantes) {
  const dentro = enCombate(participantes);
  if (!dentro.length) return null;
  const pjs = participantes.filter((p) => p.tipo === 'pj' && tienePosT(p));
  // Derrota: cayeron todos los jugadores y no queda en pie ningún aliado que pelee (personajes de prueba, NPD del grupo)
  const aliados = dentro.filter((p) => p.tipo !== 'pj' && p.lado === 'grupo');
  if (pjs.length && pjs.every((p) => fuera(p)) && !aliados.some(vivo)) return 'derrota';
  const enemigos = participantes.filter((p) => p.lado === 'enemigo' && !esGuarida(p) && (p.iniciativa != null || (!p.oculto && tienePosT(p) && pjs.some((q) => q.pos.tn === p.pos.tn))));
  if (!enemigos.some(vivo)) return 'victoria';
  return null;
}

// ---------- Guion de la escena: disparadores por zona
// { id, nivel, x, y, r (casillas), texto, prueba?: { que, cd, exito, fallo, efecto }, revela?: true | [nombres],
//   combate?: true, mision?: índice de paso, una?: true (por defecto) }
export function disparadoresActivos(guion, participantes, hechos = []) {
  const hecho = new Set(hechos);
  const pjs = participantes.filter((p) => p.tipo === 'pj' && vivo(p) && tienePosT(p));
  return (guion?.disparadores || []).filter((d) => !hecho.has(d.id) && pjs.some((p) => p.pos.tn === d.nivel && Math.max(Math.abs(p.pos.tx - d.x), Math.abs(p.pos.ty - d.y)) <= (d.r ?? 2)));
}
// Al lado de un personaje con algo que decir (neutral o aliado): sus frases, una vez cada una
export function charlasCerca(guion, participantes, hechos = []) {
  const hecho = new Set(hechos);
  const pjs = participantes.filter((p) => p.tipo === 'pj' && vivo(p) && tienePosT(p));
  const out = [];
  Object.entries(guion?.dialogos || {}).forEach(([nombre, lineas]) => {
    const npc = participantes.find((p) => p.tipo !== 'pj' && !p.oculto && vivo(p) && tienePosT(p) && p.lado !== 'enemigo' && (p.datos?.nombre || '').toLowerCase() === nombre.toLowerCase());
    if (!npc || !pjs.some((p) => p.pos.tn === npc.pos.tn && pies(p, npc) <= 10)) return;
    const i = (lineas || []).findIndex((_, k) => !hecho.has(`charla:${nombre}:${k}`));
    if (i >= 0) out.push({ id: `charla:${nombre}:${i}`, npc, texto: lineas[i] });
  });
  return out;
}
// Salida de la escena: un jugador llega a ella (a 1 casilla) y ya no hay enemigos en pie en ese piso
export function salidaAlcanzada(guion, participantes) {
  const s = guion?.salida;
  if (!s) return null;
  const pjs = participantes.filter((p) => p.tipo === 'pj' && vivo(p) && tienePosT(p));
  const quien = pjs.find((p) => p.pos.tn === s.nivel && Math.max(Math.abs(p.pos.tx - s.x), Math.abs(p.pos.ty - s.y)) <= 1);
  if (!quien) return null;
  const quedan = participantes.some((e) => e.lado === 'enemigo' && vivo(e) && !e.oculto && tienePosT(e) && e.pos.tn === s.nivel && !e.datos?.noCombatiente);
  return quedan ? { bloqueada: true, quien } : { quien };
}

// ---------- Narrador: frases variadas con {nombre}, {objetivo}, {lugar}…
const FRASES = {
  combate: [
    '¡Las armas salen de sus vainas! {quien} se lanza al ataque.',
    'El aire se tensa. {quien} da la señal y empieza la pelea.',
    'No hay tiempo para palabras: {quien} carga contra el grupo.',
    'Un grito rompe el silencio. ¡A las armas!',
  ],
  emboscada: [
    '¡Una emboscada! {quien} salta desde las sombras.',
    'Algo se mueve donde no debía: {quien} estaba esperándolos.',
    'Demasiado tarde para retroceder: {quien} sale de su escondite.',
  ],
  cae: [
    '{nombre} se desploma y no vuelve a levantarse.',
    '{nombre} cae con un último gemido.',
    'El golpe es definitivo: {nombre} queda tendido en el suelo.',
    '{nombre} se derrumba entre el polvo.',
  ],
  caePj: [
    '¡{nombre} cae! Sus compañeros tienen que reaccionar rápido.',
    '{nombre} se desploma, aferrado a la vida por un hilo.',
  ],
  jefeHerido: [
    '{nombre} ruge de furia: la herida lo vuelve más peligroso.',
    '{nombre} tambalea, pero sus ojos arden con odio.',
  ],
  huye: [
    '{nombre} da media vuelta e intenta escapar.',
    'El miedo vence a {nombre}, que retrocede a toda prisa.',
  ],
  victoria: [
    'El último enemigo cae. Por un momento solo se oye la respiración agitada del grupo.',
    'Silencio. La pelea terminó y el grupo sigue en pie.',
    'La batalla está ganada. Toca curar heridas y revisar el lugar.',
  ],
  derrota: [
    'Todos han caído. Los enemigos los dan por muertos y se vuelven a lo suyo.',
    'La oscuridad se cierra sobre el grupo. Nadie se molesta en rematarlos.',
  ],
  despiertan: [
    'Horas después, el grupo despierta donde entró, magullado pero vivo (1 PG). Pueden descansar, curarse y volver a intentarlo cuando avancen.',
    'Despiertan con el cuerpo molido y 1 PG, de vuelta en la entrada. Nada los persigue mientras se quedan ahí: cuando avancen, la pelea sigue.',
  ],
  guarida: [
    'El lugar mismo se rebela: {accion}.',
    'La guarida despierta: {accion}.',
  ],
  bloqueada: [
    'El camino sigue más allá, pero todavía hay enemigos en pie.',
    'Nadie avanza mientras queden enemigos a sus espaldas.',
  ],
  esperaIni: [
    'Todos tiran iniciativa: el destino decide quién actúa primero.',
  ],
};
export function frase(tipo, datos = {}, rng = Math.random) {
  const t = elegir(FRASES[tipo] || [], rng) || '';
  return t.replace(/\{(\w+)\}/g, (_, k) => (datos[k] ?? ''));
}
export const TIPOS_FRASE = Object.keys(FRASES);

// ---------- Tiempos (milisegundos): lo justo para que los jugadores vean lo que pasa
export const PAUSA = { turno: 1400, golpe: 900, pasar: 1300, resolver: 900, grupal: 1200, combate: 1500, disparador: 600, iniFaltante: 45000, ausente: 8000, ausenteIni: 4000 };
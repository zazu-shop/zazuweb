// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\dmIa\escena.js
// DM IA (sin React): lo que el DM pide sobre el mapa. Crear el lugar con una semilla nueva y poner al grupo en la
// entrada, decidir dónde va cada PNJ, criatura o trampa («en la Herrería», «cerca de Juanita»), y contarle al DM
// en pocas líneas dónde está cada personaje y quién tiene al lado (10 pies = 2 casillas).
import { generarLugar, lugarEn, libresCerca, nuevaSemilla, TIPOS_LUGAR, tipoDeLugar } from './generador';
import { ponerObjeto, OBJETOS } from '../reglasTablero';
import { TODOS_NPD } from '../npdGenericos';
import { pxDe, presupuestoGrupo, nivelPj } from '../encuentros';

const sinTildes = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const CERCA = 2; // casillas: 10 pies

/** Distancia en casillas (como el mapa: la diagonal cuenta 1) */
export const casillas = (a, b) => Math.max(Math.abs(a.tx - b.tx), Math.abs(a.ty - b.ty));
const enNivel = (p, nv) => !!nv && p?.pos?.tn === nv.id && p.pos.tx != null;

/** Nombres en español frecuentes → la criatura del SRD (que viene en inglés) */
const SRD_ES = {
  goblin: 'Goblin Warrior', 'jefe goblin': 'Goblin Boss', esqueleto: 'Skeleton', zombi: 'Zombie', zombie: 'Zombie', lobo: 'Wolf', orco: 'Orc',
  bandido: 'Bandit', 'capitan bandido': 'Bandit Captain', guardia: 'Guard', cultista: 'Cultist', fanatico: 'Cultist Fanatic', ogro: 'Ogre',
  necrofago: 'Ghoul', fantasma: 'Ghost', sombra: 'Shadow', arana: 'Giant Spider', 'arana gigante': 'Giant Spider', rata: 'Giant Rat',
  'rata gigante': 'Giant Rat', kobold: 'Kobold Warrior', gnoll: 'Gnoll Warrior', hobgoblin: 'Hobgoblin Warrior', osgo: 'Bugbear Warrior',
  troll: 'Troll', trol: 'Troll', huargo: 'Worg', mimico: 'Mimic', momia: 'Mummy', espectro: 'Specter', diablillo: 'Imp', murcielago: 'Bat',
  oso: 'Brown Bear', jabali: 'Boar', caballero: 'Knight', mago: 'Mage', sacerdote: 'Priest', acolito: 'Priest Acolyte', espia: 'Spy',
  explorador: 'Scout', pirata: 'Pirate', berserker: 'Berserker', harpia: 'Harpy', gargola: 'Gargoyle', tumulario: 'Wight', estirge: 'Stirge',
};

/** Busca la criatura por su nombre: primero los PNJ en español, luego el SRD. srd = lista SRD_MONSTRUOS (puede faltar). */
export function buscarCriatura(nombre, { enemigo = false, srd = [] } = {}) {
  const q = sinTildes(nombre).replace(/s$/, '');
  const exacta = (lista, campo = 'n') => lista.find((x) => sinTildes(x[campo]) === q || sinTildes(x[campo]) === `${q}s`);
  const parcial = (lista) => lista.find((x) => sinTildes(x.n).startsWith(q)) || lista.find((x) => q.length > 3 && sinTildes(x.n).includes(q));
  const ingles = SRD_ES[q] || SRD_ES[sinTildes(nombre)];
  // Si el SRD está cargado y la criatura está ahí, se usa su ficha completa (ataques, rasgos)
  return (ingles && srd.find((x) => x.n === ingles))
    || exacta(TODOS_NPD)
    || exacta(srd)
    || parcial(TODOS_NPD)
    || parcial(srd)
    || TODOS_NPD.find((x) => x.id === (enemigo ? 'bandido' : 'aldeano'))
    || TODOS_NPD[0];
}

/** Percepción pasiva de una criatura: la de su ficha («Percepción pasiva 12») o 10 + su modificador de Sabiduría */
export function pasivaDe(base = {}) {
  const m = /Percepci[oó]n pasiva\s+(\d+)/i.exec(String(base.sent || ''));
  if (m) return Number(m[1]);
  const sab = base.car?.SAB;
  const mod = Array.isArray(sab) ? Number(sab[1]) : Number.isFinite(Number(sab)) ? Math.floor((Number(sab) - 10) / 2) : 0;
  return 10 + (Number.isFinite(mod) ? mod : 0);
}

/**
 * Dificultad según el grupo (reglas 2024): los enemigos que pide el DM de una vez no pasan del presupuesto «Alta»
 * del grupo (por cantidad y nivel de los personajes). Si se pasa, se quitan criaturas repetidas hasta que entre.
 * @returns {{ pedidos: object[], px: number, tope: number, recortado: boolean }}
 */
export function limitarPorDificultad(pedidos = [], pjs = [], { srd = [], enemigos = [] } = {}) {
  const niveles = pjs.map(nivelPj);
  const [, moderada, alta] = presupuestoGrupo(niveles.length ? niveles : [1]);
  // Los enemigos que ya están en pie en la escena también cuentan (si no, varios @pon seguidos sumarían sin tope)
  const yaHay = pxEnPie(enemigos);
  const tope = Math.max(0, alta - yaHay);
  const out = pedidos.map((q) => ({ ...q, _px: q.enemigo ? pxDe(buscarCriatura(q.criatura, { enemigo: true, srd })) : 0 }));
  const total = () => out.reduce((t, q) => t + q._px * q.cantidad, 0);
  let recortado = false;
  // 1) Menos criaturas repetidas (de la más cara a la más barata)
  for (let guard = 0; total() > tope && guard < 40; guard++) {
    const q = [...out].filter((x) => x.enemigo && x.cantidad > 1).sort((a, b) => b._px - a._px)[0];
    if (!q) break;
    q.cantidad -= 1; recortado = true;
  }
  // 2) Si aún se pasa, fuera las criaturas sueltas más caras (un dragón contra nivel 1 no entra)
  for (let guard = 0; total() > tope && guard < 10; guard++) {
    const q = [...out].filter((x) => x.enemigo && x.cantidad > 0 && x._px > 0).sort((a, b) => b._px - a._px)[0];
    if (!q) break;
    q.cantidad = 0; recortado = true;
  }
  return { pedidos: out.filter((q) => q.cantidad > 0).map(({ _px, ...q }) => q), px: total(), tope, moderada, recortado, yaHay };
}

/** PX de los enemigos en pie (por su VD, que va en el subtítulo de la ficha: «Humanoide · VD 1/4») */
export function pxEnPie(participantes = []) {
  return participantes.filter((p) => p.tipo !== 'pj' && p.lado === 'enemigo' && !p.datos?.caido)
    .reduce((t, p) => { const m = /VD\s*([\d/]+)/.exec(String(p.datos?.sub || '')); return t + (m ? pxDe({ cr: m[1] }) : 0); }, 0);
}

/** «foso», «red», «guadaña»… → el objeto trampa del tablero */
const TRAMPAS = { trampa: 'trampa', foso: 'foso', pozo: 'foso', dardos: 'dardos', dardo: 'dardos', guadana: 'guadana', hoja: 'guadana', red: 'redtrampa',
  bloque: 'bloque', roca: 'bloque', runa: 'runa', gas: 'gas', veneno: 'gas', glifo: 'glifo', cuerda: 'cuerda', placa: 'placa', alarma: 'alarma',
  campanas: 'alarma', pinchos: 'pinchos', puas: 'pinchos', estacas: 'pinchos' };
export const trampaDe = (tipo) => { const k = TRAMPAS[sinTildes(tipo).split(/\s+/)[0]] || 'trampa'; return OBJETOS[k] ? k : 'trampa'; };

/**
 * Lugar nuevo: genera el mapa y dice dónde va cada personaje (cerca de la entrada).
 * @returns {{ nv: object, posiciones: { id: string, pos: { tn, tx, ty } }[] }}
 */
/** ¿La @escena pedida es el lugar donde ya está el grupo? (mismo tipo y mismo nombre, y el mapa existe) */
export function mismaEscena(actual, pedida, tactico) {
  if (!actual || !pedida || !(tactico?.niveles || []).some((l) => l.gen)) return false;
  const tipo = tipoDeLugar(pedida.tipo) || 'mazmorra';
  return actual.tipo === tipo && sinTildes(actual.nombre) === sinTildes(pedida.nombre || '');
}

export function crearEscena({ tipo, nombre = '', semilla = nuevaSemilla() }, pjs = []) {
  const nv = generarLugar(tipoDeLugar(tipo) || 'mazmorra', semilla, { nombre });
  const sitios = libresCerca(nv, nv.entrada.x, nv.entrada.y, pjs.length);
  const posiciones = pjs.map((p, i) => (sitios[i] ? { id: p.id, pos: { tn: nv.id, tx: sitios[i].x, ty: sitios[i].y } } : null)).filter(Boolean);
  return { nv, posiciones };
}

/** Punto de partida para «donde»: una zona por su nombre, «cerca de X» o, si no se entiende, la zona más lejos de la entrada */
export function puntoDe(nv, donde = '', participantes = []) {
  const d = sinTildes(donde);
  const cerca = /^(cerca|junto|al lado)\s+(de|a)\s+(?:la |el |los |las )?(.+)$/.exec(d);
  if (cerca) {
    const n = cerca[3].trim();
    const p = participantes.find((x) => enNivel(x, nv) && sinTildes(x.datos?.nombre).startsWith(n))
      || participantes.find((x) => enNivel(x, nv) && n.startsWith(sinTildes(x.datos?.nombre).split(' ')[0]));
    if (p) return { x: p.pos.tx, y: p.pos.ty, lugar: lugarEn(nv, p.pos.tx, p.pos.ty) };
  }
  const zona = d.replace(/^(en|dentro de|hacia)\s+/, '').replace(/^(la|el|los|las)\s+/, '');
  const lugares = nv.lugares || [];
  const l = zona && (lugares.find((q) => sinTildes(q.nombre) === zona) || lugares.find((q) => sinTildes(q.nombre).includes(zona) || zona.includes(sinTildes(q.nombre))));
  const elegido = l || [...lugares].sort((a, b) => dist2(b, nv.entrada) - dist2(a, nv.entrada))[0];
  if (!elegido) return { x: Math.floor(nv.w / 2), y: Math.floor(nv.h / 2), lugar: null };
  return { x: elegido.x + Math.floor(elegido.w / 2), y: elegido.y + Math.floor(elegido.h / 2), lugar: elegido };
}
const dist2 = (l, e) => (e ? (l.x + l.w / 2 - e.x) ** 2 + (l.y + l.h / 2 - e.y) ** 2 : 0);

const ocupadasDe = (nv, participantes) => new Set(participantes.filter((p) => enNivel(p, nv)).map((p) => `${p.pos.tx},${p.pos.ty}`));

/**
 * Filas para agregar los PNJ o criaturas que pidió el DM, ya ubicadas en el mapa.
 * filasDe(base, opciones) es filasNpd (se pasa para no atar este archivo a los sprites en las pruebas).
 */
export function colocarCriaturas(nv, pedidos = [], participantes = [], { srd = [], filasDe }) {
  const ocupadas = ocupadasDe(nv, participantes);
  const filas = [];
  for (const q of pedidos) {
    // Un PNJ con nombre que ya está en la escena no se duplica (el modelo a veces repite el @pon)
    if (q.nombre && participantes.some((p) => p.tipo !== 'pj' && enNivel(p, nv) && !p.datos?.caido && sinTildes(p.datos?.nombre) === sinTildes(q.nombre))) continue;
    const base = buscarCriatura(q.criatura, { enemigo: q.enemigo, srd });
    const { x, y } = puntoDe(nv, q.donde, participantes);
    const sitios = libresCerca(nv, x, y, q.cantidad, ocupadas);
    sitios.forEach((s) => ocupadas.add(`${s.x},${s.y}`));
    const nombre = q.nombre && sinTildes(q.nombre) !== sinTildes(q.criatura) ? q.nombre : '';
    const lote = filasDe(base, { cantidad: q.cantidad, nombre: nombre || undefined, lado: q.enemigo ? 'enemigo' : 'neutral', oculto: q.oculto });
    const pasiva = pasivaDe(base);
    lote.forEach((f, i) => filas.push({ ...f, secreto: { ...(f.secreto || {}), pasiva }, pos: sitios[i] ? { tn: nv.id, tx: sitios[i].x, ty: sitios[i].y } : {} }));
  }
  return filas;
}

/** Pone las trampas pedidas en el nivel (los jugadores no las ven: son objetos solo del DM) */
export function ponerTrampas(nv, pedidos = [], participantes = []) {
  let out = nv;
  const ocupadas = ocupadasDe(nv, participantes);
  for (const t of pedidos) {
    const k = trampaDe(t.tipo);
    const { x, y, lugar } = puntoDe(out, t.donde, participantes);
    // La misma trampa en la misma zona ya está (orden repetida): no se pone otra
    if (lugar && (out.obj || []).some((o) => o.k === k && lugarEn(out, o.x, o.y)?.id === lugar.id)) continue;
    const [s] = libresCerca(out, x, y, 4, ocupadas).slice(-1); // no justo en el centro: un poco al lado
    if (!s) continue;
    ocupadas.add(`${s.x},${s.y}`);
    out = ponerObjeto(out, k, s.x, s.y);
  }
  return out;
}

/** Nivel donde está la mayoría del grupo */
export function nivelDelGrupoIa(tactico, pjs = []) {
  const niveles = tactico?.niveles || [];
  const cuenta = new Map();
  for (const p of pjs) if (p.pos?.tn) cuenta.set(p.pos.tn, (cuenta.get(p.pos.tn) || 0) + 1);
  const [mejor] = [...cuenta.entries()].sort((a, b) => b[1] - a[1])[0] || [];
  return niveles.find((n) => n.id === mejor) || niveles[0] || null;
}

const ladoTexto = (p) => (p.tipo === 'pj' ? 'jugador' : p.lado === 'enemigo' ? 'enemigo' : p.lado === 'aliado' ? 'aliado' : 'PNJ');

/** El mapa en pocas líneas para el DM: el lugar, sus zonas, dónde está cada personaje y quién tiene a 10 pies */
export function contextoMapa(tactico, participantes = [], secretos = {}) {
  const pjs = participantes.filter((p) => p.tipo === 'pj');
  const nv = nivelDelGrupoIa(tactico, pjs);
  if (!nv) return 'Mapa: aún no hay. Cuando el grupo llegue a un lugar, usa @escena.';
  const tipo = nv.gen?.tipo ? ` (${TIPOS_LUGAR[nv.gen.tipo]?.nombre || nv.gen.tipo})` : '';
  const zonas = (nv.lugares || []).map((l) => l.nombre);
  const otros = participantes.filter((p) => p.tipo !== 'pj' && enNivel(p, nv) && !p.datos?.caido);
  const lineas = pjs.filter((p) => enNivel(p, nv)).map((p) => {
    const l = lugarEn(nv, p.pos.tx, p.pos.ty);
    const junto = participantes.filter((o) => o.id !== p.id && enNivel(o, nv) && !o.oculto && casillas(p.pos, o.pos) <= CERCA)
      .map((o) => `${o.datos?.nombre} (${ladoTexto(o)}${o.tipo !== 'pj' && secretos[o.id]?.pasiva ? `, Percepción pasiva ${secretos[o.id].pasiva}` : ''})`);
    return `- ${p.datos?.nombre}: ${l ? `en ${l.nombre}` : 'de camino'}${junto.length ? `; a 10 pies: ${junto.join(', ')}` : ''}`;
  });
  const visibles = otros.filter((o) => !o.oculto).slice(0, 16).map((o) => { const l = lugarEn(nv, o.pos.tx, o.pos.ty); return `${o.datos?.nombre} (${ladoTexto(o)}${l ? `, ${l.nombre}` : ''})`; });
  const ocultos = otros.filter((o) => o.oculto).slice(0, 10).map((o) => { const l = lugarEn(nv, o.pos.tx, o.pos.ty); return `${o.datos?.nombre}${l ? ` en ${l.nombre}` : ''}`; });
  return [
    `Mapa: ${nv.nombre}${tipo}. Zonas: ${zonas.join(', ') || '—'}.`,
    lineas.length ? `Dónde está cada uno:\n${lineas.join('\n')}` : '',
    visibles.length ? `A la vista: ${visibles.join(' · ')}` : '',
    ocultos.length ? `Escondidos (los jugadores no los ven aún): ${ocultos.join(' · ')}` : '',
  ].filter(Boolean).join('\n');
}

/** A quién le habla un jugador: el PNJ visible más cercano a 10 pies que no sea enemigo ('' si no hay) */
export function pnjCercano(tactico, yo, participantes = []) {
  if (!yo?.pos?.tn) return '';
  const nv = (tactico?.niveles || []).find((n) => n.id === yo.pos.tn);
  if (!nv) return '';
  const cerca = participantes
    .filter((o) => o.tipo !== 'pj' && o.lado !== 'enemigo' && !o.oculto && !o.datos?.caido && enNivel(o, nv) && casillas(yo.pos, o.pos) <= CERCA)
    .sort((a, b) => casillas(yo.pos, a.pos) - casillas(yo.pos, b.pos));
  return cerca[0]?.datos?.nombre || '';
}

/** El participante que habla como PNJ (por su nombre), para que su ficha brille */
export function participanteDe(nombre, participantes = []) {
  const n = sinTildes(nombre);
  if (!n) return null;
  return participantes.find((p) => p.tipo !== 'pj' && sinTildes(p.datos?.nombre) === n)
    || participantes.find((p) => p.tipo !== 'pj' && sinTildes(p.datos?.nombre).startsWith(n.split(' ')[0])) || null;
}

/** Lo que pasó en la ronda (para que el DM lo narre): las notas de la crónica desde la última vez */
export function resumenRonda(eventos = [], ronda = 0, { fin = false } = {}) {
  let desde = 0;
  for (let i = eventos.length - 1; i >= 0; i--) if (['ia-ronda', 'ia-dm'].includes(eventos[i].tipo)) { desde = i + 1; break; }
  const hechos = eventos.slice(desde)
    .filter((e) => e.visibilidad !== 'dm' && !String(e.tipo).startsWith('ia-') && !['orden', 'tirada'].includes(e.tipo) && e.texto)
    .map((e) => String(e.texto).replace(/\s+/g, ' ').slice(0, 160));
  const cuerpo = hechos.slice(-12).join('\n') || '(sin novedades)';
  return `${fin ? 'Fin del combate.' : `Fin de la ronda ${ronda}.`} Lo que pasó:\n${cuerpo}`.slice(0, 1400);
}
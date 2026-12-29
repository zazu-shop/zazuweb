// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\dmIa\directivas.js
// DM IA (sin React): leer lo que pide el DM al final de su respuesta (líneas que empiezan con @), armar el
// contexto compacto que se le manda y el historial de la conversación a partir de la crónica de la mesa.
// El DM nunca tira ni suma: pide; la app tira con la ficha real y le devuelve el resultado ya resuelto.
import { TEMAS_MUSICA } from '../../comun/retro/musica8bit';

export const HABILIDADES = ['Acrobacias', 'Atletismo', 'Arcanos', 'Engaño', 'Historia', 'Perspicacia', 'Intimidación', 'Investigación', 'Medicina', 'Naturaleza', 'Percepción', 'Interpretación', 'Persuasión', 'Religión', 'Juego de Manos', 'Sigilo', 'Supervivencia', 'Trato con Animales'];
const CAR = { fue: 'FUE', fuerza: 'FUE', des: 'DES', destreza: 'DES', con: 'CON', constitucion: 'CON', int: 'INT', inteligencia: 'INT', sab: 'SAB', sabiduria: 'SAB', car: 'CAR', carisma: 'CAR' };
const sinTildes = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Nombres en inglés o variantes que a veces usa el modelo
const HAB_ALIAS = { perception: 'Percepción', stealth: 'Sigilo', athletics: 'Atletismo', acrobatics: 'Acrobacias', arcana: 'Arcanos', deception: 'Engaño',
  history: 'Historia', insight: 'Perspicacia', intimidation: 'Intimidación', investigation: 'Investigación', medicine: 'Medicina', nature: 'Naturaleza',
  performance: 'Interpretación', persuasion: 'Persuasión', religion: 'Religión', 'sleight of hand': 'Juego de Manos', survival: 'Supervivencia',
  'animal handling': 'Trato con Animales', 'juego de mano': 'Juego de Manos', 'trato animal': 'Trato con Animales', enganar: 'Engaño', esconderse: 'Sigilo',
  strength: 'fuerza', dexterity: 'destreza', constitution: 'constitucion', intelligence: 'inteligencia', wisdom: 'sabiduria', charisma: 'carisma' };

/** «Sigilo» → 'h:Sigilo' · «Destreza» → 'c:DES' (o 's:DES' si es salvación) · null si no se entiende */
export function queDe(texto, tipo = 'prueba') {
  const t0 = sinTildes(texto).replace(/^(salvacion|prueba|tirada|chequeo|check)\s+(de\s+)?/, '').replace(/[().]/g, '').trim();
  const t = sinTildes(HAB_ALIAS[t0] || t0);
  const h = HABILIDADES.find((x) => sinTildes(x) === t);
  if (h && tipo !== 'salvacion') return `h:${h}`;
  const c = CAR[t] || CAR[t.slice(0, 3)];
  if (c) return `${tipo === 'salvacion' ? 's' : 'c'}:${c}`;
  return null;
}

// a=b c="d e" → { a: 'b', c: 'd e' }
// Un valor sin comillas puede tener espacios («que=Juego de Manos cd=12»): llega hasta la próxima clave=
function pares(resto0) {
  // Comentarios entre paréntesis al final («cd=13 (cd=?)», «(para no resbalar)»): no son parte de la orden
  let resto = String(resto0);
  while (/\s*\([^()]*\)\s*$/.test(resto)) resto = resto.replace(/\s*\([^()]*\)\s*$/, '');
  const out = {};
  const re = /(\w+)\s*=\s*(?:"([^"]*)"|«([^»]*)»|((?:(?!\s+\w+\s*=).)+))/g;
  let m;
  while ((m = re.exec(resto))) out[m[1].toLowerCase()] = String(m[2] ?? m[3] ?? m[4] ?? '').trim().replace(/[`*]+$/, '');
  return out;
}

const ORDENES = 'presentes|tirada|grupo|ambiente|pnj|escena|pon|trampa|marca|combate|hostil|hito|fin|dano|daño|cura|estado|descanso|botin|botín|ataque|inspiracion|inspiración|cansancio|compra|venta';
// Una orden puede venir con adornos de formato («- @tirada …», «`@tirada …`», «**@pnj …**») o al final de una frase
const RE_ORDEN = new RegExp(`(^|\\s)[-*>\`_\\s]*@(${ORDENES})\\b(.*)$`, 'i');
/** Separa una línea en la parte de narración y la orden que trae (si trae) */
export function partirLinea(linea) {
  const m = RE_ORDEN.exec(linea);
  // Una línea que empieza con una @orden desconocida tampoco es narración (se descarta)
  if (!m) return /^[\s\-*>`_]*@[a-záéíóúñ]+\b/i.test(linea) ? { narr: '', orden: { cmd: '?', resto: '' } } : { narr: linea, orden: null };
  const narr = linea.slice(0, m.index).replace(/[\s`*_-]+$/, '');
  return { narr, orden: { cmd: m[2].toLowerCase(), resto: m[3].replace(/^[`*_\s]+|[`*_\s]+$/g, '') } };
}
/** El texto sin las órdenes (para mostrar en vivo y leer en voz alta) */
export function sinOrdenes(texto = '') {
  return String(texto).split('\n').map((l) => partirLinea(l)).filter((x) => x.narr.trim() || !x.orden).map((x) => x.narr).join('\n')
    .replace(/(^|\n)\s*@\w*\s*$/, '$1') // una orden a medio escribir al final (en vivo)
    .trim();
}
/** Sin formato de markdown: el chat y la voz muestran texto limpio */
const limpiarFormato = (t) => t.replace(/\*\*|__|`/g, '').replace(/^#{1,6}\s+/gm, '').replace(/^\s*[-*]\s+(?=\S)/gm, '• ');

/**
 * «Thorin=Noble, Aldeano x2, Bandido x2 enemigo, Sombra oculto» → pedidos como los de @pon. «nadie» → [].
 * Como mucho 8 grupos de hasta 6.
 */
export function presentesDe(resto = '') {
  // Sin comentarios entre paréntesis («Thorin=Noble (Thorin permanece en la plaza)», visto en el piloto)
  const t = String(resto).replace(/\([^)]*\)?/g, ' ').replace(/["«»“”]/g, '').replace(/\s+/g, ' ').trim();
  if (!t || /^(nadie|ninguno|vacio|vacío|-)$/i.test(t)) return [];
  const lista = [];
  for (const parte0 of t.split(/\s*[,;]\s*/)) {
    let parte = parte0.trim();
    if (!parte) continue;
    const enemigo = /\b(enemigos?|hostiles?)\b/i.test(parte);
    const oculto = /\b(ocultos?|escondidos?)\b/i.test(parte);
    parte = parte.replace(/\b(enemigos?|hostiles?|ocultos?|escondidos?|pnj|aliados?|neutral(es)?)\b/gi, ' ');
    const mc = /\bx\s*(\d+)\b|\((\d+)\)|^(\d+)\s+/i.exec(parte);
    const cantidad = Math.max(1, Math.min(6, Number(mc?.[1] || mc?.[2] || mc?.[3]) || 1));
    parte = parte.replace(/\bx\s*\d+\b|\(\d+\)|^\d+\s+/gi, ' ').replace(/\s+/g, ' ').trim();
    const [a, b] = parte.split(/\s*[=:]\s*/);
    // «Thorin=pnj» (o «=enemigo»): el lado se quitó arriba y queda solo el nombre
    const soloNombre = b !== undefined && !b.trim() && /[=:]/.test(parte0);
    const nombre = soloNombre ? a.trim().slice(0, 40) : b ? a.trim().slice(0, 40) : '';
    const criatura = soloNombre ? (enemigo ? 'Bandido' : 'Aldeano') : (b || a || '').trim().slice(0, 40);
    if (!criatura) continue;
    lista.push({ nombre, criatura, enemigo, donde: '', cantidad, oculto });
    if (lista.length >= 8) break;
  }
  return lista;
}

/**
 * Separa la narración de las órdenes del DM.
 * @returns {{ narracion: string, tiradas: object[], grupos: object[], ambiente: string, pnj: string }}
 */
/** Las líneas del texto con cada orden en la suya (dos órdenes pegadas se separan; visto en el piloto) */
export function separarOrdenes(texto = '') {
  const reOrden = new RegExp(`@(?:${ORDENES})\\b`, 'gi');
  return String(texto).split('\n').flatMap((l) => {
    const pos = [...l.matchAll(reOrden)].map((m) => m.index);
    if (pos.length < 2) return [l];
    return pos.map((p0, k) => (k ? l.slice(p0, pos[k + 1]) : l.slice(0, pos[1]))).map((x) => x.trimEnd());
  });
}
/** El comando de una línea de orden («tirada», «pon»…) o '' si es narración */
export function ordenDeLinea(linea = '') {
  const { orden } = partirLinea(linea);
  return orden ? sinTildes(orden.cmd).replace('ñ', 'n') : '';
}

export function leerDirectivas(texto = '') {
  const tiradas = [];
  const grupos = [];
  let ambiente = '';
  let pnj = '';
  let escena = null;
  let combate = false;
  const pon = [];
  const trampas = [];
  const marcas = []; // lugares destacados del mapa («El gran sauce»)
  let presentes = null; // quiénes hay en la escena según el DM (@presentes): el programa agrega a los que faltan
  const hostiles = [];
  const hitos = [];
  let fin = null;
  const danos = [];
  const curas = [];
  const estados = [];
  let descanso = null;
  let descansoQuien = 'todos';
  const botines = [];
  const ataques = [];
  const inspiraciones = [];
  const cansancios = [];
  const tratos = [];
  const narr = [];
  // Dos órdenes pegadas en la misma línea («cd=12@presentes …», visto en el piloto): cada una a su línea
  for (const linea of separarOrdenes(texto)) {
    const { narr: antes, orden } = partirLinea(linea);
    if (!orden) { narr.push(linea); continue; }
    if (antes.trim()) narr.push(antes);
    const cmd = sinTildes(orden.cmd).replace('ñ', 'n');
    const { resto } = orden;
    const p = pares(resto);
    if (cmd === 'tirada') {
      const tipo = ['prueba', 'salvacion', 'ataque', 'iniciativa'].includes(sinTildes(p.tipo)) ? sinTildes(p.tipo) : 'prueba';
      const cdOculta = p.cd === '?' ? Number(p.cdoculta) || null : null;
      const n = Number(p.cd);
      const cd = cdOculta || (n > 0 ? Math.min(30, Math.round(n)) : null);
      const que = tipo === 'iniciativa' ? 'iniciativa' : queDe(p.que, tipo);
      if (que && (cd || tipo === 'iniciativa')) tiradas.push({ quien: String(p.quien || 'todos'), tipo, que, cd: tipo === 'iniciativa' ? null : cd, oculta: !!cdOculta });
    } else if (cmd === 'grupo') {
      const que = queDe(p.que, 'prueba');
      const n = Number(p.cd);
      const cd = n > 0 ? Math.min(30, Math.round(n)) : null;
      if (que && cd) grupos.push({ que, cd });
    } else if (cmd === 'ambiente') {
      ambiente = resto.trim().slice(0, 40);
    } else if (cmd === 'pnj') {
      pnj = String(p.nombre || resto).replace(/\s+habla\s*$/i, '').trim().slice(0, 40);
    } else if (cmd === 'escena') {
      if (p.tipo && !escena) escena = { tipo: sinTildes(p.tipo).slice(0, 20), nombre: String(p.nombre || '').trim().slice(0, 40), quien: /^(todos|grupo|el grupo)$/i.test(String(p.quien || '').trim()) ? '' : String(p.quien || '').trim().slice(0, 120) };
    } else if (cmd === 'pon' && /^(marca|lugar|objeto|sitio)$/.test(sinTildes(p.tipo))) {
      // El modelo a veces «pone» un lugar como si fuera alguien (@pon criatura=Arbol tipo=marca): va como lugar destacado
      const nombre = String(p.nombre || p.criatura || '').replace(/"/g, '').trim().slice(0, 40);
      if (nombre && marcas.length < 3) marcas.push({ nombre, tipo: sinTildes(p.criatura || '').slice(0, 20), donde: String(p.donde || '').trim().slice(0, 50) });
    } else if (cmd === 'pon') {
      const criatura = String(p.criatura || p.nombre || '').trim().slice(0, 40);
      if (criatura && pon.length < 8) {
        pon.push({
          nombre: String(p.nombre || '').trim().slice(0, 40),
          criatura,
          enemigo: ['enemigo', 'enemigos', 'hostil', 'monstruo'].includes(sinTildes(p.tipo)),
          donde: String(p.donde || '').trim().slice(0, 50),
          cantidad: Math.max(1, Math.min(6, Math.round(Number(p.cantidad) || 1))),
          oculto: ['si', 'sí', 'true', '1'].includes(sinTildes(p.oculto)),
        });
      }
    } else if (cmd === 'presentes') {
      presentes = presentesDe(resto);
    } else if (cmd === 'marca') {
      const nombre = String(p.nombre || '').replace(/"/g, '').trim().slice(0, 40);
      if (nombre && marcas.length < 3) marcas.push({ nombre, tipo: sinTildes(p.tipo || '').slice(0, 20), donde: String(p.donde || '').trim().slice(0, 50) });
    } else if (cmd === 'trampa') {
      if (trampas.length < 4) trampas.push({ tipo: sinTildes(p.tipo || 'trampa').slice(0, 20), donde: String(p.donde || '').trim().slice(0, 50) });
    } else if (cmd === 'combate') {
      combate = true;
    } else if (cmd === 'hostil') {
      String(resto).replace(/^\s*nombre\s*=\s*/i, '').replace(/"/g, '').split(/\s*,\s*|\s+y\s+/).map((x) => x.trim().slice(0, 40)).filter(Boolean).slice(0, 8).forEach((n) => hostiles.push(n));
    } else if (cmd === 'hito') {
      const px = Math.max(0, Math.round(Number(p.px) || 0));
      if (p.id || p.texto) hitos.push({ id: String(p.id || p.texto).slice(0, 12), px, texto: String(p.texto || '').trim().slice(0, 160) });
    } else if (cmd === 'fin') {
      fin = { texto: String(p.texto || resto).trim().slice(0, 300) };
    } else if (cmd === 'dano' || cmd === 'cura') {
      // @dano quien=Mira dados=2d6 tipo=contundente  ·  @cura quien=Tadeo cantidad=8
      const dados = dadosDe(p.dados || p.cantidad || '');
      if (dados && (cmd === 'dano' ? danos : curas).length < 6) (cmd === 'dano' ? danos : curas).push({ quien: String(p.quien || 'todos').slice(0, 80), dados, tipo: String(p.tipo || '').slice(0, 20), motivo: String(p.motivo || p.por || '').slice(0, 60) });
    } else if (cmd === 'estado') {
      const id = condicionDe(p.estado || p.condicion || p.cual || '');
      if (id && estados.length < 6) estados.push({ quien: String(p.quien || 'todos').slice(0, 80), id, on: !['no', 'quitar', 'false', '0', 'fin'].includes(sinTildes(p.on || p.poner || 'si')) });
    } else if (cmd === 'descanso') {
      const t = sinTildes(p.tipo || resto);
      descanso = t.startsWith('lar') ? 'largo' : t.startsWith('cor') ? 'corto' : null;
      if (p.quien) descansoQuien = String(p.quien).slice(0, 80);
    } else if (cmd === 'botin') {
      // @botin quien=Mira oro=30 objeto="Poción de curación"  (objeto puede repetirse separado por comas)
      const oro = Math.max(0, Math.round(Number(p.oro ?? p.po) || 0));
      const plata = Math.max(0, Math.round(Number(p.plata ?? p.pp) || 0));
      const objetos = String(p.objeto || p.objetos || '').split(/\s*,\s*/).map((x) => x.trim().slice(0, 60)).filter(Boolean).slice(0, 3);
      if ((oro || plata || objetos.length) && botines.length < 4) botines.push({ quien: String(p.quien || 'todos').slice(0, 80), oro, plata, objetos });
    } else if (cmd === 'ataque') {
      // @ataque quien=Mira con="Hacha de mano" objetivo="Goblin 2": abre esa carta del mazo de Mira contra ese objetivo
      const con = String(p.con || p.arma || p.conjuro || '').replace(/"/g, '').trim().slice(0, 60);
      if (p.quien && con && ataques.length < 4) ataques.push({ quien: String(p.quien).slice(0, 80), con, objetivo: String(p.objetivo || p.contra || '').replace(/"/g, '').trim().slice(0, 40) });
    } else if (cmd === 'inspiracion') {
      if (p.quien && inspiraciones.length < 4) inspiraciones.push({ quien: String(p.quien).slice(0, 80), motivo: String(p.motivo || '').trim().slice(0, 120) });
    } else if (cmd === 'cansancio') {
      // @cansancio quien=todos niveles=1  (negativo para quitar)
      const nv = Math.max(-6, Math.min(6, Math.round(Number(p.niveles ?? p.nivel ?? p.cantidad ?? 1) || 0)));
      if (nv && cansancios.length < 4) cansancios.push({ quien: String(p.quien || 'todos').slice(0, 80), niveles: nv });
    } else if (cmd === 'compra' || cmd === 'venta') {
      // @compra quien=Mira objeto="Cuerda de cáñamo" precio=1  ·  @venta quien=Mira objeto="Daga" precio=1
      const objeto = String(p.objeto || '').replace(/"/g, '').trim().slice(0, 60);
      const precio = Math.max(0, Math.min(100000, Number(String(p.precio ?? p.po ?? '').replace(',', '.')) || 0));
      if (p.quien && objeto && tratos.length < 4) tratos.push({ tipo: cmd, quien: String(p.quien).slice(0, 80), objeto, precio: Math.round(precio * 100) / 100, cant: Math.max(1, Math.min(50, Math.round(Number(p.cantidad) || 1))) });
    }
  }
  return { narracion: limpiarFormato(narr.join('\n')).replace(/\n{3,}/g, '\n\n').trim(), tiradas, grupos, ambiente, pnj, escena, pon, trampas, marcas, presentes, combate, hostiles, hitos, fin, danos, curas, estados, descanso, descansoQuien, ataques, inspiraciones, cansancios, tratos, botines };
}

/** Quiénes deben tirar: «todos», «voluntarios» (los que se sumen) o nombres separados por comas */
export function destinatarios(quien, pjs = []) {
  const q = sinTildes(quien);
  if (!q || ['todos', 'grupo', 'voluntarios', 'everyone', 'all'].includes(q)) return pjs;
  const nombres = q.split(/\s*,\s*|\s+y\s+/).map((x) => x.trim()).filter(Boolean);
  return pjs.filter((p) => nombres.some((n) => sinTildes(p.datos?.nombre).startsWith(n) || n.startsWith(sinTildes(p.datos?.nombre).split(' ')[0])));
}

/** Estado de la mesa en pocas líneas (lo que el DM necesita saber, sin datos ocultos de nadie) */
export function contextoMesa({ pjs = [], pendiente = null, ambientes = [], minutos = 0, config = {} } = {}) {
  const lineas = pjs.map((p) => {
    const d = p.datos || {};
    const conds = (d.condiciones || []).join(', ');
    const ds = descansoDe(d.especie);
    return `- ${d.nombre}: ${d.especie ? `${d.especie} ` : ''}${d.sub || ''} · PG ${d.pg ?? d.pgMax ?? '?'}/${d.pgMax ?? '?'} · CA ${d.ca ?? '?'}${conds ? ` · ${conds}` : ''}${d.caido ? ' · CAÍDO' : ''}${ds ? ` · ${ds.texto}` : ''}`;
  });
  return [
    `Personajes de los jugadores:\n${lineas.join('\n') || '- (nadie aún)'}`,
    `Tiempo jugado: ${minutos} min de la sesión (${config.duracion || '2-3h'}).`,
    pendiente ? `Esperando tiradas: ${pendiente}` : '',
    // Unos pocos de ejemplo (no la lista entera en cada turno: son tokens que se pagan siempre); el programa
    // busca el más parecido a lo que escriba el DM
    ambientes.length ? `Sonidos ambientales (ejemplos; con @ambiente basta 1 o 2 palabras del lugar, el programa busca el más parecido): ${ambientes.slice(0, 12).join(', ')}` : '',
  ].filter(Boolean).join('\n');
}

/**
 * Historial para el DM a partir de la crónica: lo que dijeron los jugadores, lo que respondió el DM y los
 * resultados de tiradas. Los eventos ocultos (visibilidad 'dm') nunca entran.
 */
export function historialDe(eventos = [], max = 24) {
  const out = [];
  for (const e of eventos) {
    if (e.visibilidad === 'dm') continue;
    if (e.tipo === 'ia-dm') out.push({ role: 'assistant', content: e.datos?.crudo || e.texto });
    else if (e.tipo === 'ia-jug') out.push({ role: 'user', content: `${e.datos?.de || 'Jugador'}${e.datos?.a ? ` (a ${e.datos.a})` : ''}: ${e.texto}` });
    else if (e.tipo === 'ia-res') out.push({ role: 'user', content: `[Resultado del programa] ${e.texto}` });
    else if (e.tipo === 'ia-ronda') out.push({ role: 'user', content: `[Resumen del programa] ${e.texto}` });
    else if (e.tipo === 'ia-sesion') out.push({ role: 'user', content: `[Aviso del programa] ${e.texto}` });
  }
  // Mensajes seguidos del mismo rol se juntan (el modelo responde mejor así)
  const juntos = [];
  for (const m of out) {
    const ult = juntos.at(-1);
    if (ult && ult.role === m.role) ult.content += `\n${m.content}`; else juntos.push({ ...m });
  }
  return juntos.slice(-max);
}

/** ¿Hay algo nuevo de los jugadores (o resultados) que el DM aún no respondió? */
export function hayPendiente(eventos = []) {
  for (let i = eventos.length - 1; i >= 0; i--) {
    const e = eventos[i];
    if (e.tipo === 'ia-dm') return false;
    if (['ia-jug', 'ia-res', 'ia-ronda', 'ia-sesion'].includes(e.tipo)) return true;
  }
  return false;
}

/** Quién llama al DM: el dueño si está conectado; si no, el jugador presente con el id más bajo (todos eligen igual). */
export function quienRelevo(duenoId, presentes = [], participantes = null) {
  // Con la lista de la mesa, solo cuentan los que juegan (con personaje) y el dueño: un curioso conectado sin
  // ficha no puede llevar la mesa
  const juegan = participantes ? new Set(participantes.filter((p) => p.tipo === 'pj' && p.user_id).map((p) => p.user_id)) : null;
  const uids = [...new Set(presentes.map((p) => p?.uid).filter((u) => u && (!juegan || u === duenoId || juegan.has(u))))].sort();
  if (uids.includes(duenoId)) return duenoId;
  return uids[0] || null;
}

// ---------- Música y pedidos de tiradas
export const temasAmbiente = () => TEMAS_MUSICA.filter((t) => ['escenas', 'momentos'].includes(t.grupo) && !t.base && !['combate', 'jefe'].includes(t.id));
// Palabras que el DM (o el tipo de lugar del mapa) usa para un sonido con otro nombre
const SINONIMOS_AMBIENTE = { aldea: 'pueblo', villa: 'pueblo', granja: 'pueblo', posada: 'taberna', mazmorra: 'subterraneo', cueva: 'subterraneo', caverna: 'subterraneo',
  catacumbas: 'cripta', tumba: 'cripta', fortaleza: 'castillo', iglesia: 'templo', puerto_: 'puerto', fragua: 'forja', herreria: 'forja', mar: 'barco' };
export function temaDeAmbiente(texto) {
  const q0 = sinTildes(texto);
  if (!q0) return '';
  const q = SINONIMOS_AMBIENTE[q0] || q0;
  const l = temasAmbiente();
  return (l.find((t) => t.id === q) || l.find((t) => sinTildes(t.nombre) === q) || l.find((t) => sinTildes(t.nombre).includes(q) || q.includes(t.id)))?.id || '';
}

/** Último pedido de tiradas sin resolver (evento 'ia-pedido' sin su 'ia-res' después). */
export function pedidoAbierto(eventos = []) {
  for (let i = eventos.length - 1; i >= 0; i--) {
    const e = eventos[i];
    if (e.tipo === 'ia-res' || e.tipo === 'ia-dm') return null;
    if (e.tipo === 'ia-pedido') return e;
  }
  return null;
}

/** Resultado de un pedido: quién tiró cuánto y si pasa. cd puede faltar (CD oculta que este navegador no conoce). */
export function resolverPedido(pedido, eventos = [], participantes = [], cd = null) {
  const d = pedido?.datos || {};
  const filas = (d.ids || []).map((id) => {
    const e = [...eventos].reverse().find((x) => x.id > pedido.id && x.tipo === 'tirada' && x.datos?.tiro?.deId === id && x.datos.tiro.titulo === d.texto && x.datos.tiro.total != null);
    const total = e ? Number(e.datos.tiro.total) : null;
    const lim = cd ?? d.cd;
    return { id, nombre: participantes.find((p) => p.id === id)?.datos?.nombre || '?', total, pasa: total == null || lim == null ? null : total >= lim };
  });
  const tiraron = filas.filter((f) => f.total != null).length;
  const pasan = filas.filter((f) => f.pasa).length;
  return { filas, listo: filas.length > 0 && tiraron === filas.length, tiraron, pasan, grupoPasa: d.grupo ? pasan * 2 >= filas.length : null };
}

export function textoResultado(pedido, r, cd = null) {
  const d = pedido.datos || {};
  const lim = cd ?? d.cd;
  const partes = r.filas.map((f) => (f.total == null ? `${f.nombre} no tiró` : `${f.nombre} ${f.total}${f.pasa == null ? '' : f.pasa ? ' (éxito)' : ' (fallo)'}`));
  return `${d.texto}${lim ? ` CD ${lim}` : ''}: ${partes.join(', ')}.${d.grupo ? ` Prueba de grupo: ${r.grupoPasa ? 'el grupo lo consigue' : 'el grupo falla'}.` : ''}`;
}


/**
 * El texto del DM tal como se guarda en la crónica (lo leen todos los navegadores de la mesa): sin lo que los
 * jugadores no deben ver. Las trampas, las criaturas escondidas y las CD ocultas quedan sin detalle; el DM igual
 * las conoce porque el programa se las cuenta en el contexto del mapa.
 */
export function crudoSeguro(texto = '') {
  return String(texto).split('\n').map((l) => {
    const t = l.trim();
    if (!t.startsWith('@')) return l;
    const cmd = sinTildes(t.slice(1).split(/\s+/)[0]);
    if (cmd === 'trampa') return '@trampa (puesta)';
    if (cmd === 'pon' && /oculto\s*=\s*"?(si|sí|true|1)\b/i.test(t)) return '@pon (escondido)';
    // En la lista de presentes, los escondidos no quedan con su nombre
    if (cmd === 'presentes') return t.split(/\s*[,;]\s*/).map((x) => (/\b(ocultos?|escondidos?)\b/i.test(x) ? '(alguien escondido)' : x)).join(', ');
    // CD oculta: «cd=? cdoculta=15» → el número no se guarda
    if (cmd === 'tirada' || cmd === 'grupo') return t.replace(/\bcdoculta\s*=\s*"?\d+"?/i, 'cdoculta=?');
    return l;
  }).join('\n').slice(0, 4000);
}

/**
 * Seguimiento de los jugadores: quién habló último y quién lleva rato sin participar (para que el DM reparta el
 * protagonismo). Solo cuenta lo que los jugadores dijeron; los personajes de prueba no.
 */
export function protagonismo(eventos = [], participantes = [], ventana = 10) {
  const pjs = participantes.filter((p) => p.tipo === 'pj' && !p.datos?.prueba);
  if (pjs.length < 2) return '';
  const dichos = eventos.filter((e) => e.tipo === 'ia-jug' && e.datos?.deId).slice(-ventana);
  if (dichos.length < Math.min(6, ventana)) return '';
  const callados = pjs.filter((p) => !dichos.some((e) => e.datos.deId === p.id) && !p.datos?.caido).map((p) => p.datos?.nombre);
  const ult = dichos.at(-1)?.datos?.de;
  return [
    ult ? `Último en hablar: ${ult}.` : '',
    callados.length ? `Llevan rato sin participar: ${callados.join(', ')}. Dales una oportunidad (pregúntales qué hacen o pon algo frente a ellos).` : '',
  ].filter(Boolean).join(' ');
}

// ---------- Daño, curación, estados, descansos y botín que pide el DM (los aplica el mazo de cada jugador)
/** «2d6+1» → { n: 2, caras: 6, mas: 1 } · «8» → { n: 0, caras: 0, mas: 8 } · null si no se entiende. Con topes. */
export function dadosDe(texto) {
  const t = sinTildes(texto).replace(/\s+/g, '');
  const m = /^(\d{1,2})?d(\d{1,3})([+-]\d{1,3})?$/.exec(t);
  if (m) {
    const caras = Number(m[2]);
    if (![4, 6, 8, 10, 12, 20].includes(caras)) return null;
    return { n: Math.min(20, Number(m[1] || 1)), caras, mas: Number(m[3] || 0) };
  }
  const k = /^\d{1,3}$/.test(t) ? Number(t) : NaN;
  return k > 0 ? { n: 0, caras: 0, mas: Math.min(200, k) } : null;
}
/** Tira los dados (azar inyectable para las pruebas). Nunca menos de 0. */
export function tirarDados(d, azar = Math.random) {
  let total = d.mas || 0;
  for (let i = 0; i < (d.n || 0); i++) total += 1 + Math.floor(azar() * d.caras);
  return Math.max(0, total);
}
export const textoDados = (d) => (d.n ? `${d.n}d${d.caras}${d.mas ? (d.mas > 0 ? `+${d.mas}` : d.mas) : ''}` : String(d.mas));

const COND_ALIAS = { agarrado: 'agarrado', apresado: 'apresado', restringido: 'apresado', asustado: 'asustado', aterrado: 'asustado', aturdido: 'aturdido',
  cegado: 'cegado', ciego: 'cegado', derribado: 'derribado', tumbado: 'derribado', 'en el suelo': 'derribado', ensordecido: 'ensordecido', sordo: 'ensordecido',
  envenenado: 'envenenado', hechizado: 'hechizado', encantado: 'hechizado', incapacitado: 'incapacitado', inconsciente: 'inconsciente', invisible: 'invisible',
  paralizado: 'paralizado', petrificado: 'petrificado', poisoned: 'envenenado', frightened: 'asustado', charmed: 'hechizado', prone: 'derribado', stunned: 'aturdido',
  blinded: 'cegado', grappled: 'agarrado', restrained: 'apresado', unconscious: 'inconsciente', paralyzed: 'paralizado' };
/** «Envenenada», «poisoned» → 'envenenado' (o '' si no es una condición) */
export function condicionDe(texto) {
  const t = sinTildes(texto).replace(/a$/, 'o');
  return COND_ALIAS[t] || COND_ALIAS[sinTildes(texto)] || '';
}

// Tope de oro por botín según el nivel del grupo (tramos de juego): que el DM no regale una fortuna
export const topeOro = (nivel = 1) => (nivel <= 4 ? 150 : nivel <= 10 ? 1500 : nivel <= 16 ? 15000 : 60000);

/**
 * Descanso largo según la especie (reglas 2024). Lo normal: 8 horas, al menos 6 durmiendo (inconsciente).
 * Elfos (Trance): lo terminan en 4 horas de meditación, conscientes. Forjados (Warforged, Sentry's Rest) y
 * autognomos: en 6 horas inmóviles, conscientes. Ninguno de ellos puede ser dormido por magia.
 * @returns {{ horas: number, texto: string } | null} null si es el descanso normal
 */
export function descansoDe(especie = '') {
  const e = sinTildes(especie);
  if (/\b(elf|elfo|elfa|drow|eladrin|shadar|alto elfo|elfo del bosque|elfo oscuro|elfo astral)/.test(e)) return { horas: 4, texto: 'descanso largo en 4 h de trance (consciente, puede vigilar)' };
  if (/warforged|forjado|autognom/.test(e)) return { horas: 6, texto: 'descanso largo en 6 h inmóvil (consciente, puede vigilar)' };
  if (/thri.?kreen/.test(e)) return { horas: 8, texto: 'no duerme: descansa consciente' };
  return null;
}

// ¿El DM está frenado por el tope de gasto? El último aviso de tope, si es más nuevo que la última respuesta del DM
// y no es una ampliación. Pasado el día (de Lima) se vuelve a intentar solo: el aviso viejo ya no frena.
export function bloqueoDe(eventos = []) {
  let i = eventos.length - 1;
  for (; i >= 0; i--) { const t = eventos[i].tipo; if (t === 'ia-dm' || t === 'ia-tope') break; }
  const e = eventos[i];
  if (!e || e.tipo !== 'ia-tope' || e.datos?.ampliado) return null;
  const dia = (x) => (x ? new Date(new Date(x).getTime() - 5 * 3600000).toISOString().slice(0, 10) : ''); // día de Lima, como la base
  if (e.created_at && dia(e.created_at) !== dia(Date.now()) && e.datos?.cual === 'dia') return null;
  return { cual: e.datos?.cual || 'dia', quedaMes: Number(e.datos?.quedaMes) || 0, texto: e.texto };
}
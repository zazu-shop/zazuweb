// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\dmIa\escena.js
// DM IA (sin React): lo que el DM pide sobre el mapa. Crear el lugar con una semilla nueva y poner al grupo en la
// entrada, decidir dónde va cada PNJ, criatura o trampa («en la Herrería», «cerca de Juanita»), y contarle al DM
// en pocas líneas dónde está cada personaje y quién tiene al lado (10 pies = 2 casillas).
import { generarLugar, lugarEn, libresCerca, nuevaSemilla, TIPOS_LUGAR, tipoDeLugar } from './generador';
import { ponerObjeto, OBJETOS, celda, PISABLE } from '../reglasTablero';
import { TODOS_NPD } from '../npdGenericos';
import { pxDe, presupuestoGrupo, nivelPj } from '../encuentros';
import { separarOrdenes, ordenDeLinea } from './directivas';

const sinTildes = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const CERCA = 2; // casillas: 10 pies

/** Distancia en casillas (como el mapa: la diagonal cuenta 1) */
export const casillas = (a, b) => Math.max(Math.abs(a.tx - b.tx), Math.abs(a.ty - b.ty));
const enNivel = (p, nv) => !!nv && p?.pos?.tn === nv.id && p.pos.tx != null;

/** Nombres en español frecuentes → la criatura del SRD (que viene en inglés) */
const SRD_ES = {
  goblin: 'Goblin Warrior', 'jefe goblin': 'Goblin Boss', esqueleto: 'Skeleton', zombi: 'Zombie', zombie: 'Zombie', lobo: 'Wolf', orco: 'Orc',
  bandido: 'Bandit', encapuchado: 'Bandit', encapuchada: 'Bandit', asaltante: 'Bandit', maleante: 'Bandit', salteador: 'Bandit', 'capitan bandido': 'Bandit Captain', guardia: 'Guard', cultista: 'Cultist', fanatico: 'Cultist Fanatic', ogro: 'Ogre',
  necrofago: 'Ghoul', fantasma: 'Ghost', sombra: 'Shadow', arana: 'Giant Spider', 'arana gigante': 'Giant Spider', rata: 'Giant Rat',
  'rata gigante': 'Giant Rat', kobold: 'Kobold Warrior', gnoll: 'Gnoll Warrior', hobgoblin: 'Hobgoblin Warrior', osgo: 'Bugbear Warrior',
  troll: 'Troll', trol: 'Troll', huargo: 'Worg', mimico: 'Mimic', momia: 'Mummy', espectro: 'Specter', diablillo: 'Imp', murcielago: 'Bat',
  oso: 'Brown Bear', jabali: 'Boar', caballero: 'Knight', mago: 'Mage', sacerdote: 'Priest', acolito: 'Priest Acolyte', espia: 'Spy',
  explorador: 'Scout', pirata: 'Pirate', berserker: 'Berserker', harpia: 'Harpy', gargola: 'Gargoyle', tumulario: 'Wight', estirge: 'Stirge',
};

// Respaldo cuando el DM narra enemigos pero se olvida de ponerlos (@pon): se buscan en su texto los nombres de
// criaturas conocidas («tres lobos espectrales», «un goblin», «dos esqueletos») y su cantidad
const NUMEROS = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, varios: 3, varias: 3, unos: 2, unas: 2, par: 2 };
const NO_ENEMIGOS = new Set(['aldeano', 'posadero', 'guardia', 'mercader', 'campesino', 'nino', 'sacerdote', 'acolito', 'explorador', 'caballero', 'mago',
  // Palabras comunes que también son criaturas: «salen de la sombra», «la niebla» (piloto)
  'sombra', 'niebla', 'sapo', 'rata']);
/** [{ criatura, cantidad, enemigo: true, donde: '', nombre: '', oculto: false }] (como los @pon) · como mucho 3 grupos */
export function enemigosDeNarracion(texto = '') {
  const t = ` ${sinTildes(texto).replace(/[^a-z0-9ñ ]+/g, ' ')} `;
  const nombres = [...new Set([...Object.keys(SRD_ES), ...TODOS_NPD.map((x) => sinTildes(x.n))])]
    .filter((n) => n.length > 2 && !NO_ENEMIGOS.has(n))
    .sort((a, b) => b.length - a.length); // «jefe goblin» antes que «goblin»
  const vistos = []; const usados = [];
  for (const n of nombres) {
    const plural = n.endsWith('z') ? `${n.slice(0, -1)}ces` : /[aeiou]$/.test(n) ? `${n}s` : `${n}es`;
    const re = new RegExp(`(?:\\b(\\d+|${Object.keys(NUMEROS).join('|')})\\s+(?:[a-zñ]+\\s+)?)?\\b(${n.replace(/ /g, '\\s+')}|${plural.replace(/ /g, '\\s+')})\\b`);
    const m = re.exec(t);
    if (!m || usados.some((u) => u.includes(n))) continue;
    usados.push(n);
    const cant = m[1] ? (Number(m[1]) || NUMEROS[m[1]] || 1) : (m[2] === plural ? 2 : 1);
    vistos.push({ criatura: n, cantidad: Math.max(1, Math.min(6, cant)), enemigo: true, donde: '', nombre: '', oculto: false });
    if (vistos.length >= 3) break;
  }
  return vistos;
}

// Respaldo cuando el DM presenta gente del lugar y se olvida de ponerla (@pon): «Es el alcalde, Thorin», «la posadera
// Marta», «Bran, el herrero», «los aldeanos». Cada rol va a su PNJ genérico; si tiene nombre propio, lo lleva.
const ROLES_PNJ = [
  [['alcalde', 'alcaldesa', 'senor del pueblo', 'senora del pueblo', 'burgomaestre', 'regidor', 'regidora', 'noble', 'baron', 'baronesa', 'conde', 'condesa'], 'Noble'],
  [['posadero', 'posadera', 'tabernero', 'tabernera', 'mesonero', 'mesonera'], 'Posadero'],
  [['herrero', 'herrera', 'forjador', 'forjadora'], 'Herrero'],
  [['mercader', 'comerciante', 'vendedor', 'vendedora', 'tendero', 'tendera', 'buhonero', 'buhonera'], 'Mercader'],
  [['granjero', 'granjera', 'campesino', 'campesina', 'pastor', 'pastora'], 'Granjero'],
  [['pescador', 'pescadora'], 'Pescador'],
  [['lenador', 'lenadora'], 'Leñador'],
  [['cazador', 'cazadora'], 'Cazador'],
  [['anciano', 'anciana', 'abuelo', 'abuela', 'curandera', 'curandero', 'sabio', 'sabia'], 'Anciano'],
  [['nino', 'chico', 'muchacho', 'chiquillo'], 'Niño'],
  [['nina', 'chica', 'muchacha', 'chiquilla'], 'Niña'],
  [['mendigo', 'mendiga', 'vagabundo', 'vagabunda'], 'Mendigo'],
  [['capitan de la guardia', 'capitana de la guardia', 'capitan', 'capitana', 'sargento'], 'Capitán de la guardia'],
  [['guardia', 'guardias', 'soldado', 'soldados', 'centinela', 'centinelas', 'alguacil'], 'Guardia de la ciudad'],
  [['sacerdote', 'sacerdotisa', 'clerigo', 'clériga', 'monje', 'abad'], 'Monje de convento'],
  [['monja', 'abadesa', 'priora'], 'Monja'],
  [['druida'], 'Druida del bosque'],
  [['aldeano', 'aldeana', 'aldeanos', 'aldeanas', 'lugareno', 'lugarena', 'lugarenos', 'lugarenas', 'pueblerino', 'pueblerinos', 'vecino', 'vecinos'], 'Aldeano'],
];
const PLURAL_PNJ = /(?:os|as|es)$/;
const NO_NOMBRE = new Set(['El', 'La', 'Los', 'Las', 'Un', 'Una', 'Es', 'Su', 'Sus', 'Tu', 'Que', 'Se', 'Con', 'Y', 'Pero', 'Cada', 'Ellos', 'Ella', 'Él', 'Dm', 'Qué']);
const llano = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // sin tildes, con mayúsculas
/** [{ criatura, cantidad, enemigo: false, donde: '', nombre, oculto: false }] (como los @pon de tipo pnj) · como mucho 3 */
export function pnjDeNarracion(texto = '') {
  // Lo dicho entre comillas es diálogo («¡Forjador de hierro!» es como llaman al jugador): no cuenta
  const sinDialogo = String(texto).replace(/«[^»]*»|“[^”]*”|"[^"]*"/g, ' … ');
  const t = llano(sinDialogo);
  const vistos = [];
  for (const [palabras, criatura] of ROLES_PNJ) {
    const alt = palabras.map((w) => w.replace(/ /g, '\\s+')).sort((a, b) => b.length - a.length).join('|');
    // «La casa del alcalde», «la tienda del herrero»: nombran un lugar, no a la persona
    const LUGARES_DE = '(casa|hogar|tienda|despacho|oficina|puerta|taller|granja|herreria|cuarto|habitacion|estudio|patio|jardin|huerto|choza|cabana|establo|granero|molino)';
    // vale si el texto antes del rol termina en «casa del» (rol solo) o en «casa» (cuando la coincidencia empieza por «del»)
    const dePosesion = (i) => new RegExp(`\\b${LUGARES_DE}\\s+(de\\s+la|del|de)\\s*$`, 'i').test(t.slice(0, i)) || new RegExp(`\\b${LUGARES_DE}\\s*$`, 'i').test(t.slice(0, i));
    const m = [...t.matchAll(new RegExp(`\\b(el|la|los|las|al|del|un|una|unos|unas)\\s+(${alt})\\b`, 'gi'))].find((x) => !dePosesion(x.index))
      || [...t.matchAll(new RegExp(`\\b(${alt})\\b`, 'gi'))].find((x) => !dePosesion(x.index));
    if (!m) continue;
    const rol = (m[2] || m[1]).toLowerCase();
    const fin = m.index + m[0].length;
    // Nombre propio pegado al rol: «el alcalde, Thorin» / «el alcalde Thorin» / «Thorin, el alcalde»
    let nombre = '';
    const tras = /^\s*,?\s*([A-Z][a-z]{2,})(?:\s+(?:de|del)\s+[A-Z][a-z]+)?/.exec(t.slice(fin));
    const antes = /([A-Z][a-z]{2,}),\s*$/.exec(t.slice(0, m.index));
    if (tras && !NO_NOMBRE.has(tras[1])) nombre = tras[0].replace(/^\s*,?\s*/, '');
    else if (antes && !NO_NOMBRE.has(antes[1])) nombre = antes[1];
    // El nombre se toma del texto original (con sus tildes)
    if (nombre) {
      const i = llano(sinDialogo).indexOf(nombre);
      if (i >= 0) nombre = sinDialogo.slice(i, i + nombre.length);
    }
    const plural = !nombre && PLURAL_PNJ.test(rol) && !/^(?:el|la|un|una)$/i.test(m[1] || '');
    // ¿Está ahí haciendo algo? (habla, te recibe, mira…) en la misma frase, o hay diálogo en la narración
    const ini = Math.max(t.lastIndexOf('.', m.index), t.lastIndexOf('!', m.index), t.lastIndexOf('?', m.index)) + 1;
    const finF = (() => { const r = /[.!?]/g; r.lastIndex = fin; const x = r.exec(t); return x ? x.index : t.length; })();
    const actua = new RegExp(`\\b(?:${ACTUA})\\b`).test(sinTildes(t.slice(ini, finF)));
    vistos.push({ criatura, cantidad: plural ? 2 : 1, enemigo: false, donde: '', nombre, oculto: false, actua });
    if (vistos.length >= 3) break;
  }
  return vistos;
}

/**
 * De la lista de presentes que dio el DM, los que faltan en el mapa (solo la cantidad que falta). Cuenta a los que
 * ya están en ese nivel y a los pedidos con @pon en la misma respuesta. Nunca quita a nadie.
 */
export function faltantes(lista = [], participantes = [], nv = null, yaPedidos = []) {
  // Los caídos cuentan (si el DM vuelve a nombrar a los bandidos muertos, no reviven); un PNJ con nombre que ya
  // existe en otro mapa no se duplica (traerConocidos lo trae si allá no queda nadie del grupo)
  const vivos = participantes.filter((p) => p.tipo !== 'pj' && enNivel(p, nv));
  const enOtro = (q) => q.nombre && participantes.some((p) => p.tipo !== 'pj' && !enNivel(p, nv) && sinTildes(p.datos?.nombre) === sinTildes(q.nombre));
  const singular = (t) => sinTildes(t).replace(/(?<=[a-z]{3})(es|s)$/, '');
  const esDe = (q, nombre, pedido) => {
    const n = sinTildes(nombre);
    if (q.nombre) { const k = sinTildes(q.nombre); return n === k || n.startsWith(`${k} `); }
    const c = singular(q.criatura);
    return (!!pedido && singular(pedido) === c) || n.startsWith(c);
  };
  const out = [];
  for (const q of lista) {
    const hay = vivos.filter((p) => esDe(q, p.datos?.nombre, p.datos?.pedido)).length
      + yaPedidos.filter((y) => esDe(q, y.nombre || y.criatura, y.criatura)).reduce((s, y) => s + (y.cantidad || 1), 0);
    const falta = Math.min(6, (q.cantidad || 1) - hay);
    if (falta > 0 && !enOtro(q)) out.push({ ...q, cantidad: falta });
  }
  return out;
}

function rolGenerico(q, nombre) {
  const r = ROLES_PNJ.find(([ws]) => ws.includes(q) || ws.includes(sinTildes(nombre)));
  return r ? TODOS_NPD.find((x) => sinTildes(x.n) === sinTildes(r[1])) || null : null;
}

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
    // Un rol con otro nombre («Alcalde», «Posadera»): su PNJ genérico (si no, terminaba como aldeano cualquiera)
    || rolGenerico(q, nombre)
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
// Palabras que cuentan para comparar nombres de lugares («La plaza de Valmar» ≈ «Valmar»)
const VACIAS = new Set(['el', 'la', 'los', 'las', 'de', 'del', 'en', 'y', 'un', 'una', 'al', 'plaza', 'centro', 'pueblo', 'aldea', 'villa', 'ciudad',
  'lugar', 'sala', 'zona', 'camara', 'entrada', 'fondo', 'interior', 'norte', 'sur', 'este', 'oeste', 'gran', 'viejo', 'vieja', 'antiguo', 'antigua',
  'taberna', 'posada', 'cueva', 'caverna', 'bosque', 'cripta', 'mazmorra', 'castillo', 'torre', 'templo', 'pozo', 'camino', 'sendero', 'claro']);
const clavesLugar = (t) => sinTildes(t).replace(/[^a-z0-9ñ ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !VACIAS.has(w));
/** El mismo lugar con otras palabras: mismo tipo y el nombre coincide, uno contiene al otro o comparten una palabra propia */
export function mismoLugar(a, b) {
  if (!a || !b) return false;
  const ta = tipoDeLugar(a.tipo) || 'mazmorra'; const tb = tipoDeLugar(b.tipo) || 'mazmorra';
  if (ta !== tb) return false;
  const na = sinTildes(a.nombre); const nb = sinTildes(b.nombre);
  if (na === nb || (na && nb && (na.includes(nb) || nb.includes(na)))) return true;
  // Las palabras propias del nombre más corto están todas en el otro («Valmar» ⊂ «La plaza de Valmar»)
  const [corto, largo] = [clavesLugar(a.nombre), clavesLugar(b.nombre)].sort((x, y) => x.length - y.length);
  const set = new Set(largo);
  return corto.length > 0 && corto.every((w) => set.has(w));
}
export function mismaEscena(actual, pedida, tactico) {
  if (!actual || !pedida || !(tactico?.niveles || []).some((l) => l.gen)) return false;
  return mismoLugar(actual, pedida);
}
/** Si el grupo vuelve a un lugar donde ya estuvo, la escena guardada (misma semilla = el mismo mapa) */
export function escenaVisitada(escenas = [], pedida = null) {
  if (!pedida) return null;
  return [...escenas].reverse().find((e) => e?.semilla && mismoLugar(e, pedida)) || null;
}

// Respaldo cuando el DM lleva al grupo a otro sitio y se olvida de @escena: «Al llegar al fondo del pozo…»,
// «Entras en la taberna», «Bajáis a la cripta». Solo frases sobre el grupo (tú/ustedes/vosotros o «al llegar…»).
const SITIOS = [
  [['taberna', 'posada', 'meson', 'cantina'], 'taberna'],
  [['cripta', 'catacumba', 'catacumbas', 'tumba', 'mausoleo', 'osario', 'panteon'], 'cripta'],
  [['cueva', 'caverna', 'gruta', 'mina', 'pozo', 'tunel', 'tuneles', 'subterraneo', 'galeria'], 'cueva'],
  [['mazmorra', 'calabozo', 'sotano', 'alcantarilla', 'cloaca', 'cloacas', 'camara', 'sala', 'ruinas', 'guarida'], 'mazmorra'],
  [['castillo', 'fortaleza', 'torre', 'palacio', 'templo', 'mansion', 'monasterio', 'capilla'], 'castillo'],
  [['bosque', 'claro', 'selva', 'pantano', 'arboleda', 'camino', 'sendero'], 'bosque'],
  [['aldea', 'pueblo', 'villa', 'ciudad', 'mercado', 'puerto'], 'aldea'],
];
// Verbos de llegada. Los de «tú/vosotros» y «al llegar…» son del grupo; los de tercera persona solo cuentan si
// en la misma frase está el nombre de un personaje o «el grupo/ustedes» («los guardias entran en la taberna» no).
const V_GRUPO = 'al (?:llegar|entrar|bajar|descender|cruzar|salir|subir)|llegas|entras|bajas|desciendes|te adentras|te lanzas|te metes|subes|cruzas|emerges|sales|llegais|entrais|bajais|descendeis|os adentrais|subis|cruzais|emergeis|salis';
// También gerundios y «se lanza / se mete / sube» (visto en el piloto: «Mira se lanza por la escalera del pozo»)
const V_TERCERA = 'llegan|entran|bajan|descienden|se adentran|se lanzan|se meten|suben|trepan|cruzan|emergen|salen|llega|entra|baja|desciende|se adentra|se lanza|se mete|se desliza|sube|trepa|cruza|emerge|sale|bajando|descendiendo|entrando|subiendo|adentrandose';
const GRUPO_PAL = /\b(ustedes|vosotros|el grupo|los aventureros|los heroes|todos|juntos|ambos|los dos|los tres|los cuatro)\b/;
/** { tipo, nombre, quien } o null · quien: nombres de los personajes que van (separados por coma) o '' = todos */
export function escenaDeNarracion(texto = '', actual = null, pjs = []) {
  const t = sinTildes(String(texto).replace(/«[^»]*»|“[^”]*”|"[^"]*"/g, ' … '));
  const alt = SITIOS.flatMap(([ws]) => ws).sort((a, b) => b.length - a.length).join('|');
  const re = new RegExp(`\\b(${V_GRUPO}|${V_TERCERA})\\b[^.!?;]{0,40}?\\b(${alt})\\b`, 'g');
  const nombres = pjs.map((p) => sinTildes(String(p.datos?.nombre || '').split(' ')[0])).filter((n) => n.length > 1);
  let hallado = null;
  for (const m of t.matchAll(re)) {
    const frase = t.slice(Math.max(t.lastIndexOf('.', m.index), t.lastIndexOf('!', m.index), t.lastIndexOf('?', m.index), t.lastIndexOf(';', m.index)) + 1, m.index);
    // Quién: en plural, todos los nombrados en la frase; en singular, el nombrado más cerca del verbo
    const pos = pjs.map((p, k) => (nombres[k] ? frase.search(new RegExp(`\\b${nombres[k]}\\b`)) : -1));
    const tercera = new RegExp(`^(?:${V_TERCERA})$`).test(m[1]);
    const singular = tercera && !/n$/.test(m[1]);
    const cerca = Math.max(...pos);
    const van = pjs.filter((p, k) => pos[k] >= 0 && (!singular || pos[k] === cerca)).map((p) => p.datos?.nombre);
    if (tercera && !van.length && !GRUPO_PAL.test(frase)) continue; // otros que entran: no es el grupo
    hallado = { sitio: m[2], quien: GRUPO_PAL.test(frase) ? '' : van.join(', ') }; // el último lugar al que llegan
  }
  if (!hallado) return null;
  const tipo = SITIOS.find(([ws]) => ws.includes(hallado.sitio))[1];
  if (actual && (tipoDeLugar(actual.tipo) || 'mazmorra') === tipo) return null; // sigue en el mismo tipo de lugar
  const Nom = hallado.sitio.charAt(0).toUpperCase() + hallado.sitio.slice(1);
  return { tipo, nombre: `${Nom}${actual?.nombre ? ` de ${actual.nombre}` : ''}`.slice(0, 40), quien: hallado.quien };
}

// El jugador dice adónde va («bajo yo solo por el pozo», «entramos a la cueva») y el DM lo narra sin @escena (o con
// el tipo del lugar donde ya están: «@escena tipo=aldea nombre="Pozo"»): visto en el piloto
const MOV_YO = 'bajo|entro|desciendo|me meto|me adentro|subo|salgo|voy|corro|me lanzo|me deslizo|cruzo|vuelvo|regreso';
const MOV_NOS = 'bajamos|entramos|descendemos|nos metemos|nos adentramos|subimos|salimos|vamos|corremos|cruzamos|volvemos|regresamos';
const MOV_NARRA = /\b(desciend|descender|baja|bajar|bajando|entra|entrar|entrando|adentr|avanza|llega|llegar|corre|se mete|se lanza|cruza|sube|subir|trepa|se desliza|emerge|sale|salir|camina|siguen|sigue)/;
const NIEGA = /\b(no puedes|no pueden|te detiene|los detiene|os detiene|te impide|les impide|bloquead|cerrad[oa] con llave|no hay forma|imposible)\b/;
/** { tipo, nombre, quien } o null */
export function escenaDeJugador(jugador = '', narracion = '', { quien = '', pjs = [], lugar = null } = {}) {
  const j = sinTildes(jugador);
  const alt = SITIOS.flatMap(([ws]) => ws).sort((a, b) => b.length - a.length).join('|');
  const m = new RegExp(`\\b(${MOV_YO}|${MOV_NOS})\\b[^.!?]{0,40}?\\b(${alt})\\b`).exec(j);
  if (!m) return null;
  const tipo = SITIOS.find(([ws]) => ws.includes(m[2]))[1];
  if (lugar && (tipoDeLugar(lugar.tipo) || 'mazmorra') === tipo) return null; // ya están en un lugar así
  const n = sinTildes(narracion);
  if (NIEGA.test(n) || !MOV_NARRA.test(n)) return null; // el DM no lo dejó o no lo narró
  const plural = new RegExp(`^(?:${MOV_NOS})$`).test(m[1]);
  const primera = (t) => sinTildes(t).split(/\s+/)[0] || '';
  const actor = pjs.find((p) => primera(p.datos?.nombre) === primera(quien));
  // Un nombre propio después del sitio («al mercado de Robledo»): el lugar se llama así
  const propio = new RegExp(`\\b${m[2]}\\s+(?:de|del)\\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]{2,})`, 'i').exec(String(jugador).normalize('NFC'));
  const Cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
  const nombre = m[2] === 'pozo' ? 'Fondo del pozo'
    : propio && /^[A-ZÁÉÍÓÚÑ]/.test(propio[1]) ? (tipo === 'aldea' ? propio[1] : `${Cap(m[2])} de ${propio[1]}`)
      : `${Cap(m[2])}${lugar?.nombre ? ` de ${lugar.nombre}` : ''}`;
  return { tipo, nombre: nombre.slice(0, 40), quien: plural ? '' : (actor?.datos?.nombre || quien || '') };
}

// Al entrar a un lugar oscuro del que salían ruidos («se oyen chillidos y huesos que crujen») y el DM no pone a nadie:
// las criaturas van ocultas (el DM las ve en el mapa y decide cuándo aparecen)
const AMENAZAS = [[/chillid|chillan|chirrid/, 'rata gigante', 3], [/grunid|aullid|aullan|grunen/, 'lobo', 2], [/zumbid/, 'estirge', 3],
  [/gemid|lamentos|arrastrar de pies/, 'zombi', 2], [/risas|voces|cuchicheos|murmullos de hombres/, 'bandido', 2]];
export function amenazasDe(texto = '') {
  const t = sinTildes(texto);
  const r = AMENAZAS.find(([re]) => re.test(t));
  return r ? [{ criatura: r[1], cantidad: r[2], enemigo: true, donde: '', nombre: '', oculto: true }] : [];
}

export const MAX_NIVELES_IA = 3; // mapas abiertos a la vez (cada uno pesa 2 a 5 KB en el estado de la mesa, que viaja en cada cambio)

/**
 * Mueve a los personajes (todos o los de «quienes») al lugar pedido, sin borrar los otros mapas:
 * - si ya hay un mapa abierto de ese lugar, van ahí (se juntan con quien esté);
 * - si estuvieron antes, el mapa vuelve como era (misma semilla) con sus lugares destacados;
 * - si no, uno nuevo.
 * Los aliados van con ellos si en su mapa no queda ningún personaje. Los mapas sin personajes se guardan (con sus
 * PNJ, por si vuelven) hasta MAX_NIVELES_IA; los más viejos se cierran y su gente se borra.
 * @returns null si ya están todos ahí · { tactico, destino, posiciones, borrar, esc, escenas, cambioCombate }
 */
export function moverAEscena({ tactico, escenas = [], pedida, participantes = [], quienes = null, modo = '' }) {
  if (!pedida?.tipo) return null;
  const niveles = [...(tactico?.niveles || [])];
  const pjs = participantes.filter((p) => p.tipo === 'pj');
  const movers = quienes?.length ? pjs.filter((p) => quienes.includes(p.id)) : pjs;
  if (!movers.length) return null;
  // Si otra parte del grupo está en un lugar del mismo tipo y el nombre comparte una palabra («Pozo de Valmar» y
  // «Fondo del pozo»), es ahí: se juntan en vez de abrir otro mapa (visto en el piloto)
  const palabras = (t) => sinTildes(t).replace(/[^a-z0-9ñ ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !['el', 'la', 'los', 'las', 'del', 'de'].includes(w));
  const comparte = (a, b) => { const k = new Set(palabras(a)); return palabras(b).some((w) => k.has(w)); };
  const tipoP = tipoDeLugar(pedida.tipo) || 'mazmorra';
  let destino = niveles.find((l) => l.gen && mismoLugar({ tipo: l.gen.tipo, nombre: l.nombre }, pedida))
    || niveles.find((l) => l.gen && (tipoDeLugar(l.gen.tipo) || 'mazmorra') === tipoP && comparte(l.nombre, pedida.nombre)
      && participantes.some((p) => p.tipo === 'pj' && p.pos?.tn === l.id && !(quienes || []).includes(p.id)));
  if (destino && movers.every((p) => p.pos?.tn === destino.id)) return null;
  const visita = destino ? null : escenaVisitada(escenas, pedida);
  if (!destino) {
    const { nv } = crearEscena(visita ? { tipo: visita.tipo, nombre: visita.nombre, semilla: visita.semilla } : pedida, []);
    destino = visita?.marcas?.length ? ponerMarcas(nv, visita.marcas, []) : nv;
  }
  const quedanEn = (tn) => pjs.some((p) => p.pos?.tn === tn && !movers.includes(p));
  const deMovers = new Set(movers.map((p) => p.pos?.tn).filter(Boolean));
  const aliados = participantes.filter((p) => p.tipo !== 'pj' && p.lado === 'aliado' && !p.datos?.caido
    && (!p.pos?.tn || (deMovers.has(p.pos.tn) && !quedanEn(p.pos.tn))));
  const van = [...movers, ...aliados];
  const ocupadas = ocupadasDe(destino, participantes.filter((p) => !van.includes(p)));
  const sitios = libresCerca(destino, destino.entrada.x, destino.entrada.y, van.length, ocupadas);
  const posiciones = van.map((p, i) => (sitios[i] ? { id: p.id, pos: { tn: destino.id, tx: sitios[i].x, ty: sitios[i].y } } : null)).filter(Boolean);
  // El destino queda al final (el más reciente); se cierran los mapas vacíos más viejos si sobran
  const orden = [...niveles.filter((l) => l.id !== destino.id), destino];
  const conPj = new Set([...pjs.filter((p) => !movers.includes(p)).map((p) => p.pos?.tn), destino.id]);
  const cerrar = new Set();
  for (const l of orden) if (orden.length - cerrar.size > MAX_NIVELES_IA && !conPj.has(l.id)) cerrar.add(l.id);
  const abiertos = orden.filter((l) => !cerrar.has(l.id));
  const vanIds = new Set(van.map((p) => p.id));
  const borrar = participantes.filter((p) => p.tipo !== 'pj' && !vanIds.has(p.id) && (cerrar.has(p.pos?.tn) || (p.pos?.tn && !abiertos.some((l) => l.id === p.pos.tn)))).map((p) => p.id);
  const esc = { tipo: destino.gen.tipo, semilla: destino.gen.semilla, nombre: destino.nombre };
  const previa = escenas.find((e) => e?.semilla === esc.semilla);
  if (previa?.marcas) esc.marcas = previa.marcas;
  const escenas2 = [...escenas.filter((e) => e?.semilla !== esc.semilla).slice(-19), esc];
  // El combate sigue si hay personajes peleando en un mapa del que no se fueron todos
  const enCombate = participantes.filter((p) => p.tipo === 'pj' && p.iniciativa != null).map((p) => p.pos?.tn);
  const sigueCombate = modo === 'combate' && enCombate.some((tn) => tn && tn !== destino.id && quedanEn(tn));
  return { tactico: { ...(tactico || {}), niveles: abiertos }, destino, posiciones, borrar, esc, escenas: escenas2, sigueCombate };
}

/**
 * PNJ con nombre de la lista de presentes que están en otro mapa donde ya no hay nadie del grupo (Thorin baja al
 * pozo con ellos): se traen junto al personaje que actuó. Los que están con otra parte del grupo se quedan.
 * @returns [{ id, pos }]
 */
export function traerConocidos(lista = [], participantes = [], nv = null, cercaId = null) {
  if (!nv) return [];
  const conPj = new Set(participantes.filter((p) => p.tipo === 'pj').map((p) => p.pos?.tn).filter(Boolean));
  const quienes = lista.filter((q) => q.nombre).map((q) => participantes.find((p) => p.tipo !== 'pj' && !p.datos?.caido && p.pos?.tn && p.pos.tn !== nv.id
    && !conPj.has(p.pos.tn) && sinTildes(p.datos?.nombre) === sinTildes(q.nombre))).filter(Boolean);
  if (!quienes.length) return [];
  const ref0 = participantes.find((p) => p.id === cercaId && enNivel(p, nv));
  const x0 = ref0 ? ref0.pos.tx : nv.entrada?.x ?? 1; const y0 = ref0 ? ref0.pos.ty : nv.entrada?.y ?? 1;
  const sitios = libresCerca(nv, x0, y0, quienes.length, ocupadasDe(nv, participantes));
  return quienes.map((p, i) => (sitios[i] ? { id: p.id, pos: { tn: nv.id, tx: sitios[i].x, ty: sitios[i].y } } : null)).filter(Boolean);
}

/** Guarda en la lista de escenas los lugares destacados de un mapa (vuelven si el grupo regresa) */
export function guardarMarcas(escenas = [], nv, marcas = []) {
  if (!nv?.gen?.semilla || !marcas.length) return escenas;
  return escenas.map((e) => {
    if (e?.semilla !== nv.gen.semilla) return e;
    const ya = e.marcas || [];
    const nuevas = marcas.filter((m) => !ya.some((x) => sinTildes(x.nombre) === sinTildes(m.nombre)));
    return nuevas.length ? { ...e, marcas: [...ya, ...nuevas].slice(-4) } : e;
  });
}

/**
 * Corrige lo que el piloto mostró que el modelo hace mal, antes de que la mesa lo use:
 * - pone a los personajes de los jugadores en @presentes o @pon (crearía PNJ con su nombre);
 * - pide tiradas a un PNJ (le tocaba tirar al jugador): las de PNJ las decide el DM; queda una sola tirada;
 * - un jugador ataca fuera de combate y el DM no pone @combate: empieza igual.
 */
export function completarDirectivas(dir0, { participantes = [], modo = '', jugador = '', quien = '', anterior = '', ronda = false, memoria = [], lugar = null } = {}) {
  // El diálogo va entre «…» (así lo lee la voz del PNJ): “…” se pasa a «…». Y fuera la lista de opciones entre
  // paréntesis («(Puedes inspeccionar el pozo, hablar…)»), que la regla prohíbe y el modelo a veces pone igual
  const narr0 = String(dir0.narracion || '').replace(/“([^”]*)”/g, '«$1»')
    .replace(/\s*\((?:puedes|podrias|podrías|opciones|por ejemplo)[^)]*\)/gi, '').trim();
  const dir = { ...dir0, narracion: narr0 };
  // Entrar a una casa dentro del pueblo («@escena tipo=aldea nombre="Casa del alcalde"») no es otro pueblo: es un
  // interior (el mapa de habitaciones es el de la taberna)
  let { escena } = dir0;
  if (escena && /^(la |el )?(casa|hogar|tienda|herreria|botica|despacho|oficina|choza|cabana|granero|establo|molino|ayuntamiento|alcaldia)\b/.test(sinTildes(escena.nombre))
    && ['aldea', 'pueblo', 'villa', 'ciudad', 'bosque'].includes(sinTildes(escena.tipo))) escena = { ...escena, tipo: 'taberna' };

  const pjs = participantes.filter((p) => p.tipo === 'pj');
  const primera = (t) => sinTildes(t).split(/\s+/)[0] || '';
  // El jugador dijo adónde va y el DM lo narró sin @escena, o con el tipo del lugar donde ya están (sin pedir tirada)
  // Una tirada para lograr el paso (Atletismo para bajar) lo deja para la respuesta siguiente; una de Percepción no
  const paraPasar = (dir0.tiradas || []).some((t) => /atletismo|acrobacia|trepar|escalar|fuerza|destreza|salt/.test(sinTildes(`${t.que || ''} ${t.tipo || ''}`)));
  const movJ = paraPasar ? null : escenaDeJugador(jugador, narr0, { quien, pjs, lugar });
  if (movJ && (!escena || (lugar && (tipoDeLugar(escena.tipo) || 'mazmorra') === (tipoDeLugar(lugar.tipo) || 'mazmorra')))) escena = movJ;
  const esPj = (n) => { const k = primera(n); return !!k && pjs.some((p) => primera(p.datos?.nombre) === k); };
  // Lugares u objetos puestos como si fueran alguien («Sauce Lúgubre» como PNJ, bandidos llamados «Entrada al túnel»)
  const esCosa = (q) => [q.nombre, q.criatura].some((t) => LUGAR_COMO_ALGUIEN.test(sinTildes(t))) || esObjeto(q);
  const esObjeto = (q) => /^(objeto|item|cosa|tesoro|botin)$/.test(sinTildes(q.criatura));
  const marcas = [...dir.marcas];
  for (const q of [...dir.pon, ...(dir.presentes || [])]) {
    const k = objetoDeMarca(q.criatura, q.nombre);
    if (esCosa(q) && !esObjeto(q) && k && q.nombre && marcas.length < 3 && !marcas.some((m) => sinTildes(m.nombre) === sinTildes(q.nombre))) marcas.push({ nombre: q.nombre, tipo: sinTildes(q.criatura), donde: q.donde || '' });
  }
  // Gente del pueblo marcada «enemigo» sin pelea a la vista (la posadera de la taberna): queda neutral
  const hayPelea = modo === 'combate' || dir.combate || dir.hostiles.length > 0 || (dir.ataques || []).length > 0;
  const calmo = (q) => (q.enemigo && !hayPelea && esDelPueblo(q.criatura) ? { ...q, enemigo: false } : q);
  // Un PNJ nuevo con nombre puesto en otro sitio que la escena (Marta «donde=taberna» en la casa del alcalde) y que
  // la narración no nombra: no está aquí. Tampoco va en la lista de presentes.
  const narrT = sinTildes(dir.narracion);
  const existe = (n) => participantes.some((p) => p.tipo !== 'pj' && primera(p.datos?.nombre) === primera(n));
  const tipoAqui = tipoDeLugar(escena?.tipo) || tipoDeLugar(lugar?.tipo) || '';
  const sitioDe = (donde) => { const w = sinTildes(donde); const r = SITIOS.find(([ws]) => ws.some((x) => new RegExp(`\\b${x}\\b`).test(w))); return r ? r[1] : ''; };
  const enOtroSitio = (q) => !!q.nombre && !existe(q.nombre) && !narrT.includes(primera(q.nombre)) && primera(q.nombre) !== primera(dir.pnj)
    && !!tipoAqui && !!sitioDe(q.donde) && sitioDe(q.donde) !== tipoAqui;
  const fuera = new Set(dir.pon.filter(enOtroSitio).map((q) => primera(q.nombre)));
  const pon = dir.pon.filter((q) => !esPj(q.nombre) && !esPj(q.criatura) && !esCosa(q) && !enOtroSitio(q)).map(calmo);
  const presentes = dir.presentes ? dir.presentes.filter((q) => !esPj(q.nombre) && !esPj(q.criatura) && !esCosa(q) && !fuera.has(primera(q.nombre))).map(calmo) : null;
  // Compra o venta al revés: lo dice el jugador («le compro…»)
  const jug = sinTildes(jugador);
  const tratos = (dir.tratos || []).map((t) => (t.tipo === 'venta' && /\bcompr/.test(jug) && !/\bvend/.test(jug) ? { ...t, tipo: 'compra' }
    : t.tipo === 'compra' && /\bvend/.test(jug) && !/\bcompr/.test(jug) ? { ...t, tipo: 'venta' } : t));
  // Habla un PNJ («…» en la narración) sin @pnj: si nombra a uno solo de los que están, es él (su voz)
  let { pnj } = dir;
  const tnActor = pjs.find((p) => quien && primera(p.datos?.nombre) === primera(quien))?.pos?.tn;
  const unSoloPnj = participantes.filter((p) => p.tipo !== 'pj' && !p.datos?.caido && p.datos?.nombre && p.lado !== 'enemigo' && (!tnActor || p.pos?.tn === tnActor));
  if (!pnj && (/«[^»]{8,}»/.test(dir.narracion || '') || /(^|\n)\s*—[^—\n]{8,}/.test(dir.narracion || ''))) {
    const narr = sinTildes(dir.narracion);
    const conNombre = [...new Set([...participantes.filter((p) => p.tipo !== 'pj' && !p.datos?.caido).map((p) => p.datos?.nombre), ...(presentes || []).map((q) => q.nombre)]
      .filter((n) => n && n.length > 2 && new RegExp(`\\b${sinTildes(n).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(narr)))];
    if (conNombre.length === 1) pnj = conNombre[0];
    // Sin nombre en la narración: si en la escena hay un solo PNJ con nombre, el que habla es él
    else if (!conNombre.length && unSoloPnj.length === 1) pnj = unSoloPnj[0].datos.nombre;
  }
  // Un PNJ con nombre que la narración presenta («el alcalde Thorin…») y no está en la lista: se agrega
  // Y uno sin nombre que actúa en la escena («el alcalde te recibe en su casa»), si no hay ya alguien de ese tipo
  const presentes2 = presentes ? [...presentes, ...pnjDeNarracion(dir.narracion).filter((q) => (q.nombre ? !esPj(q.nombre)
    && !presentes.some((x) => sinTildes(x.nombre) === sinTildes(q.nombre))
    : q.actua && !presentes.some((x) => sinTildes(x.criatura) === sinTildes(q.criatura)) && !pon.some((x) => sinTildes(x.criatura) === sinTildes(q.criatura))))]
    .map(({ actua, ...q }) => q) : null;
  // Atacar a un PNJ que no era enemigo (@ataque sin @hostil): se vuelve hostil, si no el combate no lo incluye
  const hostiles = [...dir.hostiles];
  for (const a of dir.ataques || []) {
    const obj = participantes.find((p) => p.tipo !== 'pj' && p.lado !== 'enemigo' && !p.datos?.caido && primera(p.datos?.nombre) && primera(a.objetivo) === primera(p.datos?.nombre));
    if (obj && !hostiles.some((h) => primera(h) === primera(obj.datos.nombre))) hostiles.push(obj.datos.nombre);
  }
  const paraPj = (t) => t.tipo === 'iniciativa' || !t.quien || /^(todos|grupo|voluntarios|el grupo)$/.test(sinTildes(t.quien))
    || String(t.quien).split(/\s*,\s*|\s+y\s+/).some((n) => esPj(n));
  // Fuera de combate, una «tirada de ataque» es el combate que empieza (los ataques los lleva la mesa con las cartas);
  // al resumen de ronda se responde narrando, sin tiradas
  const atacaFuera = modo !== 'combate' && dir.tiradas.some((t) => t.tipo === 'ataque');
  const tiradas = ronda ? [] : dir.tiradas.filter(paraPj).filter((t) => !(atacaFuera && t.tipo === 'ataque')).slice(0, 1);
  const combate = dir.combate || hostiles.length > dir.hostiles.length || (modo !== 'combate' && ((dir.ataques || []).length > 0 || atacaFuera));
  // Empieza un combate y no hay enemigos: se sacan de esta narración y de la anterior («dos figuras encapuchadas»)
  const hayEnemigo = [...pon, ...(presentes || [])].some((q) => q.enemigo) || hostiles.length > 0
    || participantes.some((p) => p.tipo !== 'pj' && p.lado === 'enemigo' && !p.datos?.caido);
  if (combate && modo !== 'combate' && !hayEnemigo) pon.push(...enemigosDeNarracion(`${dir.narracion || ''} ${anterior}`));
  // Compra que el DM narró sin @compra: la que pidió el jugador («le compro … por 1 po») si el DM la aceptó
  if (!tratos.length && quien && /\b(entrega|te da|aqui tienes|toma|te la|te lo|cobr|vend)/.test(sinTildes(dir.narracion))) {
    const mc = /\bcompr\S*\s+(?:a\s+\S+\s+)?(?:una?|el|la|los|las|unos|unas)?\s*(.+?)\s+por\s+(\d+(?:[.,]\d+)?)\s*(?:po|piezas? de oro|monedas? de oro|oro)\b/i.exec(String(jugador));
    if (mc) tratos.push({ tipo: 'compra', quien, objeto: mc[1].trim().slice(0, 60), precio: Number(mc[2].replace(',', '.')), cant: 1 });
  }
  // Un PNJ conocido que actúa o habla en la narración («Thorin examina la carta») está en la escena: si no está en el
  // mapa (o está en otro sin el grupo), va con ellos. Los que solo se nombran («enséñaselo a Thorin») no.
  const yaLista = new Set([...(presentes2 || []), ...pon].map((q) => sinTildes(q.nombre)).filter(Boolean));
  const conocidos = conocidosEnNarracion(dir.narracion, [
    ...participantes.filter((p) => p.tipo !== 'pj' && !p.datos?.caido).map((p) => ({ nombre: p.datos?.nombre })),
    ...memoria.map((x) => ({ nombre: x.nombre, nota: x.nota })),
  ]).filter((q) => !esPj(q.nombre) && !yaLista.has(sinTildes(q.nombre)));
  // Algo que encuentran y el DM no entregó («encuentras una nota garabateada»): va al inventario del que lo encontró
  const botines = [...(dir.botines || [])];
  if (!botines.length) {
    const hallo = /\b(encuentr|descubr|halla|revela|contiene|dentro|recoge|tomas|consigues)/.test(sinTildes(dir.narracion));
    const cosas = !hallo ? [] : [...dir.pon, ...(dir.presentes || [])].filter(esObjeto).map((q) => String(q.nombre || '').trim()).filter(Boolean);
    const obj = [...cosas];
    for (const o of objetosDeNarracion(dir.narracion)) if (!obj.some((x) => sinTildes(x).split(' ')[0] === sinTildes(o).split(' ')[0])) obj.push(o);
    obj.splice(3);
    if (obj.length) botines.push({ quien: quien || 'todos', oro: 0, plata: 0, objetos: obj });
  }
  // Lugar nuevo: oscuro y con ruidos sin nadie puesto → criaturas ocultas; con gente (mercado, «los aldeanos») sin
  // nadie puesto → la gente del lugar
  const lugarNuevo = !!escena && !(lugar && mismoLugar(escena, lugar));
  const hayEnemigo2 = [...pon, ...(presentes2 || [])].some((q) => q.enemigo) || hostiles.length > 0;
  let presentes3 = presentes2;
  if (lugarNuevo && !hayEnemigo2 && ['cueva', 'cripta', 'mazmorra'].includes(tipoDeLugar(escena.tipo))) {
    const vistos = enemigosDeNarracion(dir.narracion);
    pon.push(...(vistos.length ? vistos : amenazasDe(`${anterior} ${dir.narracion}`)));
  }
  const hayGente = [...pon, ...(presentes2 || []), ...conocidos].some((q) => !q.enemigo);
  if (lugarNuevo && !hayGente && ['aldea', 'taberna'].includes(tipoDeLugar(escena.tipo))) {
    const n = sinTildes(dir.narracion);
    const gente = [];
    if (/\b(mercado|puestos?|tenderetes?|vendedor(es)?|comerciantes?|mercaderes)\b/.test(n)) gente.push({ criatura: 'Mercader', cantidad: 1 });
    if (/\b(aldeanos|lugarenos|vecinos|gente|parroquianos|clientes|campesinos|bullicio)\b/.test(n)) gente.push({ criatura: 'Aldeano', cantidad: 2 });
    if (gente.length) presentes3 = [...(presentes2 || []), ...gente.map((g) => ({ nombre: '', enemigo: false, donde: '', oculto: false, ...g }))];
  }
  // Respondió solo con órdenes: una línea para que la crónica no quede vacía
  const narracion = (dir.narracion || '').trim() ? dir.narracion
    : combate ? '¡Los enemigos se lanzan al ataque! Empieza el combate.'
      : escena ? `Llegan a ${escena.nombre || 'un nuevo lugar'}.` : dir.narracion;
  return { ...dir, escena, narracion, pon, presentes: presentes3, conocidos, botines, marcas, tratos, pnj, tiradas, combate, hostiles };
}

// Verbos de alguien que está ahí: habla, mira, toma algo, se acerca
const ACTUA = 'dice|responde|pregunta|contesta|exclama|susurra|grita|murmura|examina|lee|toma|coge|mira|observa|asiente|niega|sonrie|frunce|suspira|se acerca|te recibe|los recibe|te mira|abre|guarda|entrega|levanta|se levanta|se vuelve|camina|espera';
/** Nombres de [{ nombre, nota }] que actúan o hablan en la narración: [{ nombre, criatura }] (como mucho 3) */
export function conocidosEnNarracion(texto = '', gente = []) {
  const t = sinTildes(String(texto));
  const out = [];
  for (const g of gente) {
    const n = sinTildes(g.nombre || '').trim();
    if (n.length < 3 || out.some((x) => sinTildes(x.nombre) === n)) continue;
    const e = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const actua = new RegExp(`\\b${e}\\b[^.!?«»]{0,30}?\\b(?:${ACTUA})\\b|»[^«.!?]{0,15}\\b(?:dice|responde|pregunta|exclama|susurra|grita)\\s+${e}\\b`).test(t);
    if (!actua) continue;
    const rol = pnjDeNarracion(`el ${g.nota || ''}`)[0]?.criatura;
    out.push({ nombre: g.nombre, criatura: rol || 'Aldeano', enemigo: false, donde: '', cantidad: 1, oculto: false });
    if (out.length >= 3) break;
  }
  return out;
}

// Cosas que importan para la historia o se usan (no oro ni basura)
const OBJETOS_PISTA = 'carta|nota|mapa|llave|amuleto|pergamino|diario|insignia|medallon|anillo|libro|documento|colgante|sello|tablilla|hoja de papel|hoja de pergamino|papel|daga|frasco|pocion|vial|gema';
const HALLAR = 'no\\s+(?:encuentras|encuentra|encuentran|hay)|encuentras|encuentra|encuentran|descubres|descubre|descubren|hallas|halla|recoges|recoge|tomas|consigues|te entrega|te da|les entrega|les da|revelando|revela|contiene|dentro hay|dentro lleva|dentro encuentras';
/** «Encuentras una nota garabateada…» sin @botin → ['Nota garabateada'] (como mucho 3, de la frase del hallazgo) */
export function objetosDeNarracion(texto = '') {
  const t = sinTildesConCase(String(texto).replace(/«[^»]*»/g, ' '));
  const out = [];
  for (const h of t.matchAll(new RegExp(`\\b(${HALLAR})\\b([^.!?]{0,160})`, 'gi'))) {
    if (/^no\s/i.test(h[1])) continue; // «no encuentras ninguna llave»
    const re = new RegExp(`\\b(?:un|una|el|la|unos|unas|tres|dos)\\s+(?:pequen[oa]\\s+|viej[oa]\\s+|trozo de\\s+|pedazo de\\s+)?(${OBJETOS_PISTA})((?:\\s+(?!(?:y|e|o|u|de|del|con|que|en|a|al|un|una|unos|unas|cuyo|cuya|lleno|llena)\\b)[a-záéíóúñ]+){0,2})`, 'gi');
    for (const m of h[2].matchAll(re)) {
      const resto = m[2];
      const frase = `${m[1]}${resto}`.trim();
      const nombre = frase.charAt(0).toUpperCase() + frase.slice(1);
      if (!out.some((x) => sinTildes(x).split(' ')[0] === sinTildes(nombre).split(' ')[0])) out.push(nombre.slice(0, 40));
      if (out.length >= 3) return out;
    }
  }
  return out;
}
const sinTildesConCase = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const LUGAR_COMO_ALGUIEN = /^(el |la |los |las )?(sauce|arbol|roble|estatua|monolito|altar|fuente|portal|pozo|ruinas|cristal|hoguera|penasco|marca|entrada|tunel|puerta|pasaje|camino|grieta|losa)\b/;
const esDelPueblo = (criatura) => { const c = sinTildes(criatura); return ROLES_PNJ.some(([ws, gen]) => ws.includes(c) || ws.includes(c.replace(/s$/, '')) || sinTildes(gen) === c); };

/**
 * Un lugar destacado que la narración describe y el DM no marcó: «el viejo sauce», «la gran estatua», «el Sauce
 * Lúgubre». Uno como mucho, y solo si en el mapa no hay ya uno de ese tipo con nombre.
 */
export function marcaDeNarracion(texto = '', nv = null) {
  const t = String(texto).replace(/«[^»]*»/g, ' ');
  const NOMBRES = 'sauce|árbol|arbol|roble|estatua|monolito|altar|fuente|portal|pozo|cristal|hoguera|peñasco|penasco';
  const propio = new RegExp(`\\b(${NOMBRES.split('|').map((w) => w[0].toUpperCase() + w.slice(1)).join('|')})\\s+([A-ZÁÉÍÓÚÑ][a-záéíóúñ]{3,})`).exec(t);
  const adj = new RegExp(`\\b(?:el|la|un|una|del|al)\\s+(viej[oa]|gran|enorme|antigu[oa]|imponente|majestuos[oa])\\s+(${NOMBRES})\\b`, 'i').exec(t);
  const m = propio ? { nombre: `${propio[1]} ${propio[2]}`, tipo: propio[1] } : adj ? { nombre: `${adj[2].charAt(0).toUpperCase()}${adj[2].slice(1)} ${adj[1]}`, tipo: adj[2] } : null;
  if (!m) return [];
  const k = objetoDeMarca(m.tipo, m.nombre);
  if (!k || (nv?.obj || []).some((o) => o.nombre && (o.k === k || sinTildes(o.nombre) === sinTildes(m.nombre)))) return [];
  return [{ nombre: m.nombre, tipo: sinTildes(m.tipo), donde: '' }];
}

/**
 * La respuesta del DM como queda en el historial, con lo que el programa corrigió: así el modelo ve en sus
 * respuestas anteriores la forma correcta (y no repite, por ejemplo, a los jugadores en @presentes). Se rehacen
 * las órdenes que el programa revisa; las demás van tal cual. Cada orden en su línea.
 */
export function crudoCorregido(texto = '', dir) {
  const REHECHAS = new Set(['pon', 'presentes', 'escena', 'marca', 'combate', 'hostil', 'pnj', 'botin', 'compra', 'venta', 'tirada']);
  const lineas = separarOrdenes(texto);
  const otras = lineas.filter((l) => { const c = ordenDeLinea(l); return c && !REHECHAS.has(c); }).map((l) => l.trim().replace(/^.*?(@)/, '$1'));
  // La tirada que quedó: su línea original (no se pierde cómo la pidió)
  const tirada = dir.tiradas[0] ? lineas.find((l) => ordenDeLinea(l) === 'tirada' && sinTildes(l).includes(sinTildes(String(dir.tiradas[0].quien || '').split(/\s*,\s*/)[0]))) : null;
  const q = (v) => String(v ?? '').replace(/"/g, '');
  const lugar = (x) => `${x.nombre ? `${q(x.nombre)}=` : ''}${q(x.criatura)}${x.cantidad > 1 ? ` x${x.cantidad}` : ''}${x.enemigo ? ' enemigo' : ''}${x.oculto ? ' oculto' : ''}`;
  const presentes = dir.presentes || dir.conocidos?.length ? [...(dir.presentes || []), ...(dir.conocidos || [])] : null;
  const ordenes = [
    dir.escena && `@escena tipo=${dir.escena.tipo} nombre="${q(dir.escena.nombre)}"${dir.escena.quien ? ` quien="${q(dir.escena.quien)}"` : ''}`,
    dir.pnj && `@pnj nombre="${q(dir.pnj)}" habla`,
    ...dir.pon.map((x) => `@pon${x.nombre ? ` nombre="${q(x.nombre)}"` : ''} criatura="${q(x.criatura)}" tipo=${x.enemigo ? 'enemigo' : 'pnj'}${x.donde ? ` donde="${q(x.donde)}"` : ''}${x.cantidad > 1 ? ` cantidad=${x.cantidad}` : ''}${x.oculto ? ' oculto=si' : ''}`),
    ...dir.marcas.map((x) => `@marca nombre="${q(x.nombre)}"${x.tipo ? ` tipo=${q(x.tipo)}` : ''}${x.donde ? ` donde="${q(x.donde)}"` : ''}`),
    tirada && tirada.trim().replace(/^.*?(@)/, '$1'),
    ...otras,
    ...(dir.botines || []).map((b) => `@botin quien="${q(b.quien)}"${b.oro ? ` oro=${b.oro}` : ''}${b.objetos?.length ? ` objeto="${q(b.objetos.join(', '))}"` : ''}`),
    ...(dir.tratos || []).map((t) => `@${t.tipo} quien="${q(t.quien)}" objeto="${q(t.objeto)}" precio=${t.precio}${t.cant > 1 ? ` cantidad=${t.cant}` : ''}`),
    ...dir.hostiles.map((h) => `@hostil nombre="${q(h)}"`),
    dir.combate && '@combate',
    presentes && `@presentes ${presentes.map(lugar).join(', ') || 'nadie'}`,
  ].filter(Boolean);
  return [dir.narracion || '', '', ...ordenes].join('\n').trim();
}

/** El mapa del que se habla: el del personaje que actuó; si no, donde está la mayor parte del grupo */
export function nivelFoco(tactico, participantes = [], quienId = null) {
  const yo = quienId && participantes.find((p) => p.id === quienId && p.tipo === 'pj');
  return (yo?.pos?.tn && (tactico?.niveles || []).find((l) => l.id === yo.pos.tn)) || nivelDelGrupoIa(tactico, participantes.filter((p) => p.tipo === 'pj'));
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
    // datos.pedido: con qué palabra lo pidió el DM («aldeano»), para reconocerlo en la próxima lista de presentes
    lote.forEach((f, i) => filas.push({ ...f, datos: { ...(f.datos || {}), pedido: sinTildes(q.criatura) }, secreto: { ...(f.secreto || {}), pasiva }, pos: sitios[i] ? { tn: nv.id, tx: sitios[i].x, ty: sitios[i].y } : {} }));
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

// Lugares destacados: qué objeto grande corresponde a lo que nombra el DM («el gran sauce» → un sauce de 5×5)
const MARCAS = [
  [/sauce/, 'sauce'], [/arbol muerto|arbol seco|arbol marchit/, 'arbolmuerto'], [/arbol|roble|fresno|tejo|ceiba|haya|olmo|pino/, 'arbolgrande'],
  [/estatua|coloso/, 'estatuagrande'], [/monolito|menhir|obelisco|piedra erguida|megalito/, 'monolito'], [/altar/, 'altarmayor'],
  [/fuente/, 'fuentegrande'], [/portal|arco de piedra/, 'portalgrande'], [/pozo/, 'pozoantiguo'], [/ruina|derruid/, 'ruinas'],
  [/cristal/, 'cristalgrande'], [/hoguera|pira/, 'fogatagrande'], [/penasco|roca|piedra/, 'penasco'],
];
const RELLENO = new Set(['arbol', 'arbusto', 'roca', 'tronco', 'seto', 'hongos', 'escombros', 'palmera', 'heno']);
/** El objeto para un lugar destacado, por su tipo o por su nombre; '' si no se reconoce */
export function objetoDeMarca(tipo = '', nombre = '') {
  for (const t of [sinTildes(tipo), sinTildes(nombre)]) {
    if (!t) continue;
    const m = MARCAS.find(([re]) => re.test(t));
    if (m) return m[1];
  }
  return '';
}
/**
 * Pone lugares destacados en el mapa (como mucho 3): un objeto grande con su nombre en una cinta. Si ya hay uno con
 * ese nombre, no se repite. Va en la zona pedida (o la más lejana de la entrada) sin tapar a nadie.
 */
export function ponerMarcas(nv, marcas = [], participantes = []) {
  let out = nv;
  for (const mq of marcas.slice(0, 3)) {
    const k = objetoDeMarca(mq.tipo, mq.nombre);
    if (!k || !OBJETOS[k]) continue;
    if ((out.obj || []).some((o) => o.nombre && sinTildes(o.nombre) === sinTildes(mq.nombre))) continue;
    const { w, h } = OBJETOS[k];
    const { x, y } = puntoDe(out, mq.donde, participantes);
    const fichas = participantes.filter((p) => enNivel(p, out));
    const cabe = (x0, y0) => x0 >= 1 && y0 >= 1 && x0 + w < out.w && y0 + h < out.h
      && !fichas.some((p) => p.pos.tx >= x0 - 1 && p.pos.tx <= x0 + w && p.pos.ty >= y0 - 1 && p.pos.ty <= y0 + h)
      && !(out.entrada && out.entrada.x >= x0 - 1 && out.entrada.x <= x0 + w && out.entrada.y >= y0 - 1 && out.entrada.y <= y0 + h)
      && Array.from({ length: w * h }, (_, i) => celda(out, x0 + (i % w), y0 + Math.floor(i / w))).every((c) => c === ' ' || PISABLE.has(c))
      // solo tapa vegetación y piedras sueltas; no otro lugar destacado, ni cofres, puertas o fogatas
      && !(out.obj || []).some((o) => !RELLENO.has(o.k) && !OBJETOS[o.k]?.suelo && o.x < x0 + w && x0 < o.x + o.w && o.y < y0 + h && y0 < o.y + o.h);
    let sitio = null;
    for (let r = 0; r <= 8 && !sitio; r++) {
      for (let dy = -r; dy <= r && !sitio; dy++) for (let dx = -r; dx <= r && !sitio; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x0 = x - Math.floor(w / 2) + dx; const y0 = y - Math.floor(h / 2) + dy;
        if (cabe(x0, y0)) sitio = { x: x0, y: y0 };
      }
    }
    if (!sitio) continue;
    out = ponerObjeto(out, k, sitio.x, sitio.y);
    out = { ...out, obj: out.obj.map((o) => (o.k === k && o.x === sitio.x && o.y === sitio.y && !o.nombre ? { ...o, nombre: mq.nombre } : o)) };
  }
  return out;
}

const marcasDe = (nv) => (nv.obj || []).filter((o) => o.nombre).map((o) => { const l = lugarEn(nv, o.x, o.y); return `${o.nombre}${l ? ` (en ${l.nombre})` : ''}`; });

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
export function contextoMapa(tactico, participantes = [], secretos = {}, quienId = null) {
  const pjs = participantes.filter((p) => p.tipo === 'pj');
  const nv = nivelFoco(tactico, participantes, quienId);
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
    `Mapa: ${nv.nombre}${tipo}. Zonas: ${zonas.join(', ') || '—'}. Si en tu respuesta el grupo se va a otro lugar (entra, baja, sale, viaja), usa @escena en esa misma respuesta.`,
    separadoDe(tactico, pjs, nv),
    lineas.length ? `Dónde está cada uno:\n${lineas.join('\n')}` : '',
    visibles.length ? `A la vista: ${visibles.join(' · ')}` : '',
    ocultos.length ? `Escondidos (los jugadores no los ven aún): ${ocultos.join(' · ')}` : '',
    marcasDe(nv).length ? `Lugares destacados en el mapa: ${marcasDe(nv).join(' · ')}` : 'Lugares destacados en el mapa: ninguno (si la escena tiene uno importante, ponlo con @marca).',
  ].filter(Boolean).join('\n');
}

/** Si el grupo está en varios lugares, una línea para el DM con quién está dónde ('' si están juntos) */
function separadoDe(tactico, pjs, nv) {
  const lejos = pjs.filter((p) => p.pos?.tn && p.pos.tn !== nv.id);
  if (!lejos.length) return '';
  const porNivel = new Map();
  for (const p of lejos) { const l = (tactico?.niveles || []).find((x) => x.id === p.pos.tn); const k = l?.nombre || 'otro lugar'; porNivel.set(k, [...(porNivel.get(k) || []), p.datos?.nombre]); }
  const aqui = pjs.filter((p) => p.pos?.tn === nv.id).map((p) => p.datos?.nombre);
  return `GRUPO SEPARADO: ${aqui.join(', ') || 'nadie'} en ${nv.nombre}; ${[...porNivel].map(([k, ns]) => `${ns.join(', ')} en ${k}`).join('; ')}. Cada parte solo ve y oye lo de su lugar: narra cada una por separado y no mezcles lo que pasa. Para mover solo a una parte: @escena ... quien=<nombres>.`;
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
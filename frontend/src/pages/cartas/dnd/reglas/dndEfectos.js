// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\dndEfectos.js
// Efectos que suman a los cálculos: los traen los rasgos de la clase, subclase o especie propia (al llegar a su nivel)
// y las cartas personalizadas (dotes). Cada efecto es un objeto pequeño { t: tipo, ...datos } elegido de un menú fijo.
// Un efecto puede ser «a elegir» (e.elegir): el libro da opciones y cada jugador escoge la suya en su personaje.
import { efectosQueFaltan } from '../datos/efectosLibros';
import { SKILLS, SPELLS } from '../datos/dndData';

export const ABS = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
export const DANOS = ['ácido', 'contundente', 'cortante', 'perforante', 'frío', 'fuego', 'fuerza', 'necrótico', 'psíquico', 'radiante', 'relámpago', 'trueno', 'veneno'];
export const SENTIDOS = ['Visión en la oscuridad', 'Vista ciega', 'Sentido de temblores', 'Visión verdadera'];
export const ARMADURAS_EF = [['Ligera', 'armadura ligera'], ['Media', 'armadura media'], ['Pesada', 'armadura pesada'], ['escudo', 'escudos']];
export const ESCUELAS = ['Abjuración', 'Adivinación', 'Conjuración', 'Encantamiento', 'Evocación', 'Ilusión', 'Nigromancia', 'Transmutación'];
export const MODOS_VEL = [['trepar', 'Trepar'], ['volar', 'Volar'], ['nadar', 'Nadar'], ['excavar', 'Excavar']];

// Menú de efectos (en el orden en que se muestra)
export const TIPOS_EFECTO = [
  { t: 'car', nombre: 'Sube una característica', base: { ab: 'INT', n: 1, max: 20 } },
  { t: 'ca', nombre: 'Suma a la CA', base: { n: 1, cuando: 'siempre' } },
  // Defensa sin armadura propia: CA base 10 + DES + otra característica (como el bárbaro o el Esplendor del genio)
  { t: 'caSinArmadura', nombre: 'CA sin armadura (10 + DES + otra)', base: { ab: 'CAR', escudo: true } },
  { t: 'vel', nombre: 'Suma a la velocidad', base: { n: 5 } },
  { t: 'velEsp', nombre: 'Velocidad de trepar, volar o nadar', base: { modo: 'trepar', n: 30, igualVelocidad: true } },
  { t: 'init', nombre: 'Suma a la iniciativa', base: { n: 0, prof: true } },
  { t: 'pg', nombre: 'PG extra', base: { n: 1, porNivel: true } },
  { t: 'salv', nombre: 'Competencia en una salvación', base: { ab: 'SAB' } },
  { t: 'hab', nombre: 'Competencia en una habilidad', base: { skill: 'Arcanos' } },
  { t: 'pericia', nombre: 'Pericia en una habilidad', base: { skill: 'Arcanos' } },
  { t: 'armadura', nombre: 'Competencia con armadura', base: { a: 'Media' } },
  { t: 'armas', nombre: 'Competencia con armas marciales', base: {} },
  { t: 'herr', nombre: 'Competencia con herramientas', base: { texto: '' } },
  { t: 'idioma', nombre: 'Idioma', base: { texto: '' } },
  { t: 'resist', nombre: 'Resistencia a un daño', base: { texto: 'fuego' } },
  { t: 'sentido', nombre: 'Sentido', base: { texto: 'Visión en la oscuridad', n: 60 } },
  { t: 'conjuro', nombre: 'Conjuro', base: { spell: '', modo: 'siempre' } },
  { t: 'cupo', nombre: 'Más trucos o preparados', base: { trucos: 1, preparados: 0 } },
  { t: 'listaExtra', nombre: 'Amplía tu lista de conjuros', base: { spells: [] } },
  { t: 'reemplaza', nombre: 'Reemplaza un rasgo de la clase', base: { texto: '' } },
];
export const nuevoEfecto = (t) => ({ t, ...(TIPOS_EFECTO.find((x) => x.t === t)?.base || {}) });

// Qué campo se elige en cada tipo, y si las opciones son una lista cerrada
export const CAMPO_ELEGIBLE = { car: 'ab', salv: 'ab', hab: 'skill', pericia: 'skill', armadura: 'a', resist: 'texto', herr: 'texto', idioma: 'texto', conjuro: 'spell' };
const TODAS = {
  car: () => ABS, salv: () => ABS, hab: () => SKILLS.map(([n]) => n), pericia: () => SKILLS.map(([n]) => n),
  armadura: () => ARMADURAS_EF.map(([k]) => k), resist: () => DANOS,
};

// Herramientas e idiomas del PHB 2024 (para elegir de una lista; también se puede escribir otro)
export const HERRAMIENTAS_ARTESANO = [
  'Suministros de alquimista', 'Suministros de cervecero', 'Útiles de caligrafía', 'Herramientas de carpintero', 'Herramientas de cartógrafo',
  'Herramientas de zapatero', 'Utensilios de cocinero', 'Herramientas de soplador de vidrio', 'Herramientas de joyero', 'Herramientas de peletero',
  'Herramientas de albañil', 'Útiles de pintor', 'Herramientas de alfarero', 'Herramientas de herrero', 'Herramientas de manitas',
  'Herramientas de tejedor', 'Herramientas de tallista',
];
export const HERRAMIENTAS = [
  ...HERRAMIENTAS_ARTESANO,
  'Útiles de disfraz', 'Útiles de falsificación', 'Útiles de herborista', 'Herramientas de navegante', 'Útiles de envenenador', 'Herramientas de ladrón',
  'Juego de dados', 'Juego de ajedrez de dragones', 'Juego de naipes', 'Juego de las tres dragonas',
  'Gaita', 'Tambor', 'Dulcémele', 'Flauta', 'Cuerno', 'Laúd', 'Lira', 'Flauta de pan', 'Chirimía', 'Viola',
];
export const IDIOMAS = [
  'Común', 'Lenguaje de signos común', 'Dracónico', 'Enano', 'Élfico', 'Gigante', 'Gnómico', 'Goblin', 'Mediano', 'Orco',
  'Abisal', 'Celestial', 'Habla profunda', 'Druídico', 'Infernal', 'Primordial', 'Silvano', 'Jerga de ladrones', 'Infracomún',
];

// Opciones de un efecto a elegir: [[valor, etiqueta]] · null = texto libre (herramienta o idioma a elegir)
export function opcionesDe(e) {
  if (!e?.elegir) return [];
  if (e.t === 'conjuro') {
    const f = Array.isArray(e.elegir) ? { ids: e.elegir } : e.elegir;
    return SPELLS.filter((s) => (f.ids ? f.ids.includes(s.id) : true)
      && (f.nivel == null || f.nivel === '' || s.lvl === Number(f.nivel))
      && (!f.escuelas?.length || f.escuelas.includes(s.school))
      && (!f.clase || s.cls.includes(f.clase)))
      .sort((a, b) => a.lvl - b.lvl || a.name.localeCompare(b.name, 'es'))
      .map((s) => [s.id, s.name]);
  }
  if ((e.t === 'herr' || e.t === 'idioma') && !Array.isArray(e.elegir)) return null;
  const lista = Array.isArray(e.elegir) && e.elegir.length ? e.elegir : TODAS[e.t]?.() || [];
  return lista.map((v) => [v, e.t === 'armadura' ? ARMADURAS_EF.find((x) => x[0] === v)?.[1] || v : v]);
}

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Math.trunc(Number(v)) : d);
const signo = (n) => (n >= 0 ? `+${n}` : `${n}`);
const nombreConjuro = (id) => SPELLS.find((s) => s.id === id)?.name || id || '(sin elegir)';
const o = (l) => (l.length <= 1 ? l.join('') : `${l.slice(0, -1).join(', ')} o ${l[l.length - 1]}`);

function textoEleccion(e) {
  if (e.t === 'conjuro') {
    const f = Array.isArray(e.elegir) ? { ids: e.elegir } : e.elegir || {};
    if (f.ids) return `un conjuro entre ${o(f.ids.map(nombreConjuro))}`;
    return `un conjuro${f.nivel === 0 || f.nivel === '0' ? ' (truco)' : f.nivel ? ` de nivel ${f.nivel}` : ''}${f.escuelas?.length ? ` de ${o(f.escuelas)}` : ''}${f.clase ? ` de la lista de ${f.clase}` : ''}`;
  }
  const ops = opcionesDe(e);
  if (ops === null) return e.t === 'idioma' ? 'un idioma' : 'una herramienta';
  const todas = (TODAS[e.t]?.() || []).length === ops.length;
  return todas ? 'la que elijas' : o(ops.map((x) => x[1]));
}

// El efecto en palabras: «+1 CA sin armadura», «Pericia en Arcanos», «+1 a FUE, DES o CON (a elegir)»
export function textoEfecto(e) {
  let t = textoBase(e);
  if (Number(e?.desdeNivel) > 1) t += ` (desde nivel ${e.desdeNivel})`;
  if (Number(e?.desdeEspacio) > 0) t += ` (con espacios de nivel ${e.desdeEspacio})`;
  return t;
}
function textoBase(e) {
  if (e?.elegir && e[CAMPO_ELEGIBLE[e.t]] === undefined) {
    const que = textoEleccion(e);
    switch (e.t) {
      case 'car': return `${signo(num(e.n, 1))} a ${que} (a elegir)`;
      case 'salv': return `Competencia en salvación: ${que} (a elegir)`;
      case 'hab': return `Competencia en ${que} (a elegir)`;
      case 'pericia': return `Pericia en ${que} (a elegir)`;
      case 'armadura': return `Competencia con ${que} (a elegir)`;
      case 'resist': return `Resistencia a ${que} (a elegir)`;
      case 'herr': return `Herramientas: ${que} (a elegir)`;
      case 'idioma': return `Idioma: ${que} (a elegir)`;
      case 'conjuro': return `${que[0].toUpperCase()}${que.slice(1)} ${modoConjuroTexto(e.modo)} (a elegir)`;
      default: break;
    }
  }
  switch (e?.t) {
    case 'car': return `${signo(num(e.n, 1))} ${e.ab}${num(e.max, 20) !== 20 ? ` (máx. ${num(e.max, 20)})` : ''}`;
    case 'ca': return `${signo(num(e.n, 1))} CA${e.cuando === 'armadura' ? ' con armadura' : e.cuando === 'sinArmadura' ? ' sin armadura' : ''}`;
    case 'caSinArmadura': return `Sin armadura: CA 10 + DES + ${e.ab || 'CAR'}${e.escudo === false ? ' (sin escudo)' : ''}`;
    case 'vel': return `${signo(num(e.n))} pies de velocidad`;
    case 'velEsp': return `Velocidad de ${(MODOS_VEL.find((x) => x[0] === e.modo)?.[1] || e.modo).toLowerCase()} ${e.igualVelocidad ? 'igual a tu velocidad' : `${num(e.n)} pies`}`;
    case 'init': return `Iniciativa${num(e.n) ? ` ${signo(num(e.n))}` : ''}${e.prof ? ' + competencia' : ''}`;
    case 'pg': return `${signo(num(e.n, 1))} PG${e.porNivel ? ' por nivel' : ''}`;
    case 'salv': return `Competencia en salvación de ${e.ab}`;
    case 'hab': return `Competencia en ${e.skill}`;
    case 'pericia': return `Pericia en ${e.skill}`;
    case 'armadura': return `Competencia con ${ARMADURAS_EF.find((x) => x[0] === e.a)?.[1] || e.a}`;
    case 'armas': return 'Competencia con armas marciales';
    case 'herr': return `Herramientas: ${e.texto || '—'}`;
    case 'idioma': return `Idioma: ${e.texto || '—'}`;
    case 'resist': return `Resistencia a ${e.texto}`;
    case 'sentido': return `${e.texto} ${num(e.n)} p`;
    case 'conjuro': return `${nombreConjuro(e.spell)} ${modoConjuroTexto(e.modo)}`;
    case 'listaExtra': return `Amplía tu lista de conjuros: ${(e.spells || []).map(nombreConjuro).join(', ') || '—'}`;
    case 'reemplaza': return `Reemplaza el rasgo «${e.texto || '—'}» de la clase (su carta no sale)`;
    case 'cupo': return [num(e.trucos) ? `${signo(num(e.trucos))} trucos` : '', num(e.preparados) ? `${signo(num(e.preparados))} preparados` : ''].filter(Boolean).join(', ') || 'Sin cambio';
    default: return '';
  }
}

// Valor que cambia con el nivel de la clase: «3=d8;10=d10;15=d12» → el del mayor nivel alcanzado (o el primero)
export const esEscala = (t) => /^\s*\d+\s*=/.test(String(t || ''));
export function escalaPorNivel(t, nivel) {
  const pares = String(t).split(/[;,]/).map((x) => x.split('=').map((y) => y.trim())).filter(([a, b]) => Number(a) > 0 && b !== undefined).sort((a, b) => Number(a[0]) - Number(b[0]));
  if (!pares.length) return '';
  const n = Number(nivel) || 1;
  return (pares.filter(([a]) => Number(a) <= n).pop() || pares[0])[1];
}
// Usos de una carta: un número, tu competencia ('prof'), el modificador de una característica (mín. 1)
// o una escala por nivel de clase («3=3;10=4;15=5»: 3 usos, 4 desde el nivel 10, 5 desde el 15)
export function usosDe(u, d) {
  if (!u) return null;
  const n = u.n === 'prof' ? d.prof : ABS.includes(u.n) ? Math.max(1, d.m[u.n]) : esEscala(u.n) ? Number(escalaPorNivel(u.n, d.vals?.level ?? d.lvl)) : Number(u.n);
  if (!(n > 0)) return null;
  return { ...u, n, ...(u.n === 'prof' || ABS.includes(u.n) ? { segun: u.n } : {}) };
}
export const textoUsos = (u) => (!u?.n ? 'sin límite' : `${u.n === 'prof' ? 'competencia' : ABS.includes(u.n) ? `mod. ${u.n}` : esEscala(u.n) ? String(u.n).replace(/\s*(\d+)\s*=\s*([^;,]+)[;,]?/g, '$2 (nv $1) ').trim() : u.n}/${u.rest || 'DL'}`);

// Efectos que valen ahora. Devuelve:
//  activos: [{ e, label, nivel }] (nivel = cuánto vale «por nivel» para ese efecto) · solo los ya resueltos
//  elecciones: [{ clave, label, e, campo, opciones, valor }] · los efectos a elegir (elegidos o no)
// lvl = nivel en la clase inicial (para la subclase escrita a mano) · inactivas = cartas asignadas a una mejora aún no alcanzada
export function efectosActivos(ch, nvPropia, lvlTotal, lvl = lvlTotal, inactivas = new Set()) {
  const crudos = [];
  const rasgosDe = (pref, lista, nivelActual, nombre) => (lista || []).forEach((r) => {
    if (nivelActual < (Number(r.level) || 1)) return;
    (r.efectos || []).forEach((e, i) => crudos.push({ e, clave: `${pref}:${r.id}:${i}`, label: `${r.name} (${nombre}${Number(r.level) > 1 ? ` ${r.level}` : ''})`, nivel: nivelActual }));
    // Lo que el libro da y la entrada del club no trae cargado (habilidades a elegir de subclases y especies)
    efectosQueFaltan(nombre, r).forEach((e, i) => crudos.push({ e, clave: `${pref}:${r.id}:lib${i}`, label: `${r.name} (${nombre}${Number(r.level) > 1 ? ` ${r.level}` : ''})`, nivel: nivelActual }));
  });
  if (ch.speciesId === 'propia' && ch.especiePropia) rasgosDe('ep', ch.especiePropia.rasgos, lvlTotal, ch.especiePropia.name || 'Especie propia');
  if (ch.useCustomSubclass && lvl >= 3 && ch.customSubclass) rasgosDe('sc', ch.customSubclass.rasgos, lvl, ch.customSubclass.name || 'Subclase');
  const cp = ch.clasePropia;
  if (cp && nvPropia > 0) rasgosDe('cp', cp.rasgos, nvPropia, cp.name || 'Clase propia');
  (ch.customCards || []).filter((c) => !inactivas.has(c.id)).forEach((c) => (c.efectos || []).forEach((e, i) => crudos.push({ e, clave: `cc:${c.id}:${i}`, label: c.name || 'Carta personalizada', nivel: lvlTotal })));

  const activos = [];
  const elecciones = [];
  // desdeNivel: el efecto empieza en ese nivel. En rasgos de clase o subclase cuenta el nivel de esa clase
  // (los conjuros de subclase por nivel); en especies y dotes, el nivel de personaje.
  crudos.filter((x) => x.e && TIPOS_EFECTO.some((t) => t.t === x.e.t) && !(Number(x.e.desdeNivel) > x.nivel)).forEach((x) => {
    const campo = CAMPO_ELEGIBLE[x.e.t];
    if (!x.e.elegir || !campo) { activos.push(x); return; }
    const opciones = opcionesDe(x.e);
    const elegido = ch.elecEf?.[x.clave];
    const valido = opciones === null ? typeof elegido === 'string' && elegido.trim() !== '' : opciones.some((op) => op[0] === elegido);
    elecciones.push({ clave: x.clave, label: x.label, e: x.e, campo, opciones, valor: valido ? elegido : '' });
    if (valido) {
      const { elegir, ...resto } = x.e;
      activos.push({ ...x, e: { ...resto, [campo]: opciones === null ? elegido.trim() : elegido } });
    }
  });
  return { activos, elecciones };
}

// Ayudas para el motor de cálculo
export const deTipo = (lista, t) => lista.filter((x) => x.e.t === t);
export const sumaDe = (lista, t, filtro = () => true) => deTipo(lista, t).filter(filtro).reduce((s, x) => s + num(x.e.n), 0);
export const esHabilidad = (s) => SKILLS.some((x) => x[0] === s);
export { num as numEfecto };

// Cómo se lanza un conjuro que da un rasgo (ninguno cuenta en tus límites de trucos o preparados)
export const MODOS_CONJURO = [
  ['siempre', 'Siempre preparado (no cuenta)'],
  ['gratis', '1 vez gratis por descanso largo'],
  ['voluntad', 'A voluntad, sin gastar espacio'],
  ['rasgo', 'Sin espacio, pagando el recurso del rasgo'],
  ['ritual', 'Solo como ritual'],
];
// Texto de una carta cuyos efectos son varios conjuros «siempre preparados» por nivel (Undead Spells, Oath Spells…):
// si su texto es la lista corrida que arma la página («A (siempre preparado) · B (siempre preparado) (desde nivel 5)»),
// se reordena por nivel. Si el texto lo escribió alguien a mano, se deja como está.
export function agruparConjuros(desc, efectos, nivelRasgo = 1) {
  const conj = (efectos || []).filter((e) => e.t === 'conjuro' && e.spell && (e.modo || 'siempre') === 'siempre');
  const plano = String(desc || '').replace(/<[^>]+>/g, '');
  if (conj.length < 3 || (plano.trim() && (plano.match(/\(siempre preparado\)/g) || []).length < 2)) return desc;
  const porNivel = {};
  conj.forEach((e) => { const L = Math.max(Number(e.desdeNivel) || 0, Number(nivelRasgo) || 1); (porNivel[L] = porNivel[L] || []).push(nombreConjuro(e.spell)); });
  const otros = (efectos || []).filter((e) => !conj.includes(e)).map(textoEfecto);
  return ['Al alcanzar cada nivel de la clase, tienes <b>siempre preparados</b> estos conjuros (no cuentan en tus preparados):',
    ...Object.keys(porNivel).map(Number).sort((a, b) => a - b).map((L) => `<b>Nivel ${L}:</b> ${porNivel[L].join(', ')}.`),
    ...(otros.length ? [otros.join(' · ')] : [])].join('<br>');
}
export function modoConjuroTexto(modo) {
  return ({ gratis: '(1 vez gratis por descanso largo)', voluntad: '(a voluntad, sin espacio)', rasgo: '(sin espacio, con el recurso del rasgo)', ritual: '(solo como ritual)' })[modo] || '(siempre preparado)';
}

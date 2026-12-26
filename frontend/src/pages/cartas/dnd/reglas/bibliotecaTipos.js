// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\bibliotecaTipos.js
// Cómo se guarda, se compara y se resume cada tipo de la biblioteca del club:
// clase, subclase (de una clase cargada), especie, trasfondo, dote (carta personalizada) y conjuro.
import { limpiarAlLanzar, textoAlLanzar } from './alLanzar';
import { CLASSES, SPELLS, ORIGIN_FEATS } from '../datos/dndData';
import { CLASE_PROPIA_VACIA } from './clasePropia';
import { ESPECIE_PROPIA_VACIA } from './especiePropia';
import { ESCUELAS, textoEfecto } from './dndEfectos';
import { claveNombre, diffCampos, diffClase, esVacia as claseVacia, firmaDatos, limpiarClase, normRasgo, resumenClase } from './bibliotecaDiff';

const txt = (v, max = 4000) => String(v ?? '').slice(0, max);
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const efectos = (l) => (Array.isArray(l) ? l.filter((e) => e && e.t) : []);
const rasgos = (l) => (Array.isArray(l) ? l.map(normRasgo) : []);
const nombreConjuro = (id) => SPELLS.find((s) => s.id === id)?.name || id;
const NOM_LANZ = { full: 'completo', half: 'medio', third: 'tercio' };

// Común a todos: firma (para saber si hay cambios sin publicar) y lo que queda en el personaje al usarla
function armar(a0) {
  // La página del libro se conserva en todos los tipos (para comprobar la entrada)
  const a = { ...a0, limpiar: (d) => ({ ...a0.limpiar(d), ...(Number(d?.pagina) > 0 ? { pagina: Math.trunc(Number(d.pagina)) } : {}) }) };
  const base = {
    nombre: (d) => String(d?.name || '').trim(),
    libro: (d) => d?.libro || '',
    paraClase: '',
    firma: (d) => firmaDatos(a.limpiar(d)),
    importar: (item) => ({ ...a.vacio, ...a.limpiar(item.datos), bib: { id: item.id, version: item.version, firma: firmaDatos(a.limpiar(item.datos)) } }),
    vacia: (d) => !d || !String(d.name || '').trim(),
  };
  return { ...base, ...a };
}

// --- Clase ------------------------------------------------------------------------------------------
export const TIPO_CLASE = armar({
  tipo: 'clase', titulo: 'Clases', una: 'una clase', vacio: CLASE_PROPIA_VACIA,
  limpiar: limpiarClase,
  diff: diffClase,
  resumen: resumenClase,
  vacia: claseVacia,
  importar: (item) => {
    const datos = { ...limpiarClase(item.datos), ...(Number(item.datos?.pagina) > 0 ? { pagina: Number(item.datos.pagina) } : {}) };
    return { ...CLASE_PROPIA_VACIA, ...datos, conjuros: (datos.conjuros || []).filter((id) => SPELLS.some((s) => s.id === id)), bib: { id: item.id, version: item.version, firma: firmaDatos(datos) } };
  },
});

// --- Especie ----------------------------------------------------------------------------------------
const limpiarEspecie = (d) => {
  const x = { ...ESPECIE_PROPIA_VACIA, ...(d || {}) };
  return { name: txt(x.name, 40).trim(), libro: x.libro || '', size: x.size || 'Mediano', speed: num(x.speed, 30), darkvision: num(x.darkvision), art: x.art?.startsWith?.('data:') ? '' : txt(x.art, 300), rasgos: rasgos(x.rasgos) };
};
export const TIPO_ESPECIE = armar({
  tipo: 'especie', titulo: 'Especies', una: 'una especie', vacio: ESPECIE_PROPIA_VACIA,
  limpiar: limpiarEspecie,
  vacia: (d) => !d || (!(d.rasgos || []).length && (!d.name || d.name === ESPECIE_PROPIA_VACIA.name)),
  diff: (a, b) => diffCampos(limpiarEspecie(a), limpiarEspecie(b), [
    { k: 'name', label: 'Nombre' }, { k: 'libro', label: 'Libro' }, { k: 'size', label: 'Tamaño' },
    { k: 'speed', label: 'Velocidad', fmt: (v) => `${v} pies` }, { k: 'darkvision', label: 'Visión en la oscuridad', fmt: (v) => (v ? `${v} pies` : 'no') },
    { k: 'rasgos', tipo: 'rasgos' },
  ]),
  resumen: (d) => { const x = limpiarEspecie(d); return [x.size, `${x.speed} pies`, x.darkvision ? `visión ${x.darkvision} p` : '', `${x.rasgos.length} rasgos`].filter(Boolean).join(' · '); },
});

// --- Subclase (de una clase cargada) ---------------------------------------------------------------
const limpiarSub = (d) => ({
  name: txt(d?.name, 40).trim(), libro: d?.libro || '',
  caster: d?.caster && d?.castAbility ? d.caster : '', castAbility: d?.caster ? d?.castAbility || '' : '', lista: d?.caster && d?.lista ? d.lista : '',
  rasgos: rasgos(d?.rasgos),
});
const lanzSub = (_v, x) => (x.caster ? `tercio de lanzador (${x.castAbility})` : 'no');
// classId: una de las 12 clases, o «club:<clave>» para una clase de la biblioteca (nombreClase = su nombre)
export function tipoSubclase(classId, nombreClase) {
  const clase = (!String(classId).startsWith('club:') && CLASSES[classId]?.name) || nombreClase || String(classId).replace(/^club:/, '');
  return armar({
    tipo: 'subclase', paraClase: classId, titulo: `Subclases de ${clase}`, una: `una subclase de ${clase}`,
    vacio: { name: '', libro: '', caster: '', castAbility: '', rasgos: [] },
    limpiar: limpiarSub,
    vacia: (d) => !d || (!String(d.name || '').trim() && !(d.rasgos || []).length),
    diff: (a, b) => diffCampos(limpiarSub(a), limpiarSub(b), [
      { k: 'name', label: 'Nombre' }, { k: 'libro', label: 'Libro' }, { k: 'caster', label: 'Lanza conjuros', fmt: lanzSub }, { k: 'lista', label: 'Lista de conjuros', fmt: (v) => CLASSES[v]?.name || (v ? v : 'según su característica') },
      { k: 'rasgos', tipo: 'rasgos' },
    ]),
    resumen: (d) => { const x = limpiarSub(d); return [`${clase}`, x.caster ? `tercio de lanzador (${x.castAbility})` : '', `${x.rasgos.length} rasgos`].filter(Boolean).join(' · '); },
  });
}

// --- Trasfondo ------------------------------------------------------------------------------------
const nombreDote = (id) => ORIGIN_FEATS.find((f) => f.id === id)?.name || id || '—';
// La dote de origen puede ser del PHB (feat) o una dote del club (featClub: { nombre, bib })
const limpiarTrasfondo = (d) => ({
  name: txt(d?.name, 40).trim(), libro: d?.libro || '',
  abilities: (d?.abilities || []).filter(Boolean).slice(0, 3), skills: (d?.skills || []).filter(Boolean).slice(0, 2),
  tool: txt(d?.tool, 80), feat: String(d?.feat || '').startsWith('club:') ? '' : d?.feat || '',
  ...(d?.featClub?.nombre ? { featClub: { nombre: txt(d.featClub.nombre, 60), bib: d.featClub.bib || '' } } : {}),
});
export const TIPO_TRASFONDO = armar({
  tipo: 'trasfondo', titulo: 'Trasfondos', una: 'un trasfondo', vacio: { name: '', libro: '', abilities: ['', '', ''], skills: ['', ''], tool: '', feat: '' },
  limpiar: limpiarTrasfondo,
  diff: (a, b) => diffCampos(limpiarTrasfondo(a), limpiarTrasfondo(b), [
    { k: 'name', label: 'Nombre' }, { k: 'libro', label: 'Libro' }, { k: 'abilities', label: 'Características', tipo: 'lista' },
    { k: 'skills', label: 'Habilidades', tipo: 'lista' }, { k: 'tool', label: 'Herramienta' }, { k: 'feat', label: 'Dote de origen', fmt: nombreDote }, { k: 'featClub', label: 'Dote de origen del club', fmt: (v) => v?.nombre || '' },
  ]),
  resumen: (d) => { const x = limpiarTrasfondo(d); return [x.abilities.join('/'), x.skills.join(' y '), x.tool, x.feat ? `dote ${nombreDote(x.feat)}` : x.featClub ? `dote ${x.featClub.nombre} (del club)` : ''].filter(Boolean).join(' · '); },
});

// --- Dote (o cualquier carta personalizada) ----------------------------------------------------------
const CARS = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
const limpiarRequisito = (r) => {
  if (!r || typeof r !== 'object') return null;
  const x = {
    ...(Number(r.nivel) > 0 ? { nivel: Math.min(20, Math.trunc(Number(r.nivel))) } : {}),
    ...(Array.isArray(r.car) && r.car.filter((a) => CARS.includes(a)).length ? { car: [...new Set(r.car.filter((a) => CARS.includes(a)))] } : {}),
    ...(r.magia ? { magia: true } : {}),
    ...(['Ligera', 'Media', 'Pesada', 'escudo'].includes(r.armadura) ? { armadura: r.armadura } : {}),
    ...(r.repetible ? { repetible: true } : {}),
  };
  return Object.keys(x).length ? x : null;
};
const textoRequisitoClub = (v) => [v?.nivel ? `nivel ${v.nivel}+` : '', v?.car ? `${v.car.join(' o ')} 13+` : '', v?.magia ? 'lanzar conjuros' : '', v?.armadura ? `armadura ${v.armadura.toLowerCase()}` : '', v?.repetible ? 'repetible' : ''].filter(Boolean).join(', ') || 'ninguno';
const limpiarDote = (d) => ({
  name: txt(d?.name, 60).trim(), libro: d?.libro || '', cost: txt(d?.cost, 20), tag: txt(d?.tag, 60), desc: txt(d?.desc),
  req: txt(d?.req, 300), usesN: !d?.usesN ? '' : Number.isFinite(Number(d.usesN)) ? num(d.usesN) : String(d.usesN), usesRest: d?.usesN ? d?.usesRest || 'DL' : '',
  // Requisitos de la dote (reglas 2024): nivel mínimo, una característica en 13+, lanzar conjuros, entrenamiento
  // con armadura, y si se puede repetir. La app los usa para validar la mejora de nivel donde se elige.
  ...(limpiarRequisito(d?.requisito) ? { requisito: limpiarRequisito(d.requisito) } : {}),
  left: txt(d?.left, 60), right: txt(d?.right, 60), efectos: efectos(d?.efectos),
});
export const TIPO_DOTE = armar({
  tipo: 'dote', titulo: 'Dotes y cartas', una: 'una dote o carta', vacio: { name: '', cost: 'Pasiva', tag: 'Dote', desc: '', left: '', right: '' },
  limpiar: limpiarDote,
  diff: (a, b) => diffCampos(limpiarDote(a), limpiarDote(b), [
    { k: 'name', label: 'Nombre' }, { k: 'libro', label: 'Libro' }, { k: 'tag', label: 'Etiqueta' }, { k: 'cost', label: 'Coste' },
    { k: 'desc', label: 'Texto', tipo: 'texto' }, { k: 'req', label: 'Requisito', tipo: 'texto' },
    { k: 'usesN', label: 'Usos', fmt: (v, x) => (v ? `${v === 'prof' ? 'competencia' : v}/${x.usesRest}` : 'sin límite') },
    { k: 'requisito', label: 'Requisito', fmt: textoRequisitoClub },
    { k: 'left', label: 'Pie izquierdo' }, { k: 'right', label: 'Pie derecho' }, { k: 'efectos', label: 'Efectos', tipo: 'efectos' },
  ]),
  resumen: (d) => { const x = limpiarDote(d); return [x.tag, x.requisito ? textoRequisitoClub(x.requisito) : '', x.cost, x.efectos.length ? x.efectos.map(textoEfecto).join(', ') : ''].filter(Boolean).join(' · '); },
});

// --- Conjuro --------------------------------------------------------------------------------------
const limpiarConjuro = (d) => ({
  name: txt(d?.name, 60).trim(), libro: d?.libro || '', lvl: Math.max(0, Math.min(9, num(d?.lvl))), t: txt(d?.t, 20), r: txt(d?.r, 40),
  dur: txt(d?.dur ?? d?.d, 40), conc: !!d?.conc, ritual: !!d?.ritual, ...(ESCUELAS.includes(d?.school) ? { school: d.school } : {}), tipo: d?.tipo || 'auto', salva: d?.salva || 'DES',
  dmg: txt(d?.dmg, 40), tipoDano: txt(d?.tipoDano, 30), desc: txt(d?.desc),
  // Componentes (V, S, M) y material solo si tiene costo o se consume (si no, basta un foco)
  ...(d?.c ? { c: txt(d.c, 12) } : {}), ...(d?.m ? { m: txt(d.m, 120) } : {}), ...(d?.right ? { right: txt(d.right, 60) } : {}),
  // Clases que tienen el conjuro en su lista (ids del generador: 'mago', 'clerigo'…; 'artificer' para la del club)
  ...(Array.isArray(d?.clases) && d.clases.length ? { clases: d.clases.map((c) => txt(c, 30)).filter(Boolean).slice(0, 15) } : {}),
  // Lo que hace solo al lanzarlo (PG temporales, velocidad, ventajas, zona o invocación en la mesa)
  ...(limpiarAlLanzar(d?.alLanzar) ? { alLanzar: limpiarAlLanzar(d.alLanzar) } : {}),
});
const NOM_TIPO = { ataque: 'ataque de conjuro', salvacion: 'salvación', curacion: 'curación', utilidad: 'utilidad', auto: 'leída del texto' };
export const TIPO_CONJURO = armar({
  tipo: 'conjuro', titulo: 'Conjuros', una: 'un conjuro', vacio: { name: '', lvl: 1, t: '1A', r: '60 pies', dur: 'Instantáneo', conc: false, ritual: false, tipo: 'ataque', salva: 'DES', dmg: '', tipoDano: '', desc: '', libro: '' },
  limpiar: limpiarConjuro,
  diff: (a, b) => diffCampos(limpiarConjuro(a), limpiarConjuro(b), [
    { k: 'name', label: 'Nombre' }, { k: 'libro', label: 'Libro' }, { k: 'lvl', label: 'Nivel', fmt: (v) => (v ? `nivel ${v}` : 'truco') },
    { k: 't', label: 'Tiempo' }, { k: 'r', label: 'Alcance' }, { k: 'dur', label: 'Duración' },
    { k: 'school', label: 'Escuela' }, { k: 'c', label: 'Componentes' }, { k: 'm', label: 'Material' }, { k: 'conc', label: 'Concentración', fmt: (v) => (v ? 'sí' : 'no') }, { k: 'ritual', label: 'Ritual', fmt: (v) => (v ? 'sí' : 'no') },
    { k: 'tipo', label: 'Cómo funciona', fmt: (v) => NOM_TIPO[v] || v }, { k: 'salva', label: 'Salvación' },
    { k: 'dmg', label: 'Daño o curación' }, { k: 'tipoDano', label: 'Tipo de daño' }, { k: 'desc', label: 'Texto', tipo: 'texto' },
    { k: 'clases', label: 'Clases', tipo: 'lista' },
    { k: 'alLanzar', label: 'Al lanzarlo', fmt: (v) => (v ? textoAlLanzar(v).map((t) => t.replace(/<[^>]+>/g, '')).join(' · ') : 'nada automático') },
  ]),
  resumen: (d) => { const x = limpiarConjuro(d); return [x.lvl ? `Nivel ${x.lvl}` : 'Truco', x.t, x.r, NOM_TIPO[x.tipo], x.dmg ? `${x.dmg} ${x.tipoDano}` : '', x.conc ? 'conc.' : ''].filter(Boolean).join(' · '); },
});

export { nombreConjuro, NOM_LANZ };

// Para el importador: el adaptador de cada tipo (las subclases necesitan su clase)
export function tipoDe(tipo, paraClase) {
  if (tipo === 'clase') return TIPO_CLASE;
  if (tipo === 'especie') return TIPO_ESPECIE;
  if (tipo === 'subclase') {
    if (String(paraClase || '').startsWith('club:') && claveNombre(paraClase.slice(5))) return tipoSubclase(`club:${claveNombre(paraClase.slice(5))}`, paraClase.slice(5).trim());
    return CLASSES[paraClase] && paraClase !== 'propia' ? tipoSubclase(paraClase) : null;
  }
  if (tipo === 'trasfondo') return TIPO_TRASFONDO;
  if (tipo === 'dote') return TIPO_DOTE;
  if (tipo === 'conjuro') return TIPO_CONJURO;
  return null;
}

// ---------------------------------------------------------------------------------------------------
// Revisión de reglas (PHB 2024) de lo que trae la biblioteca: no bloquea, avisa lo que no cuadra.
// tipo: 'especie' | 'clase' | 'subclase' | 'trasfondo' | 'dote' · datos: lo ya limpiado
export function revisarReglasClub(tipo, datos) {
  const a = [];
  const d = datos || {};
  const efectosDe = (l) => (l || []).flatMap((r) => r.efectos || []);
  if (tipo === 'especie') {
    if (!(d.rasgos || []).length) a.push('no tiene rasgos');
    if (!['Pequeño', 'Mediano', 'Mediano o Pequeño', 'Pequeño o Mediano', 'Grande'].includes(d.size)) a.push(`tamaño «${d.size}» poco común`);
    if (Number(d.speed) < 25 || Number(d.speed) > 35) a.push(`velocidad ${d.speed} pies (en 2024 casi todas tienen 30)`);
    if (efectosDe(d.rasgos).some((e) => e.t === 'car')) a.push('sube características: en 2024 eso lo da el trasfondo, no la especie');
  }
  if (tipo === 'clase') {
    if (![6, 8, 10, 12].includes(Number(d.hitDie))) a.push(`dado de golpe d${d.hitDie} (debe ser d6, d8, d10 o d12)`);
    if (new Set(d.saves || []).size !== 2) a.push('debe tener exactamente 2 salvaciones con competencia');
    if (!(Number(d.hab?.n) >= 2 && Number(d.hab?.n) <= 4)) a.push('las clases eligen entre 2 y 4 habilidades');
    if (d.caster && !d.castAbility) a.push('lanza conjuros pero no dice con qué característica');
    const asi = (d.asi || []).map(Number);
    if (![4, 8, 12, 16, 19].every((n) => asi.includes(n))) a.push('le faltan mejoras de característica en 4, 8, 12, 16 o 19');
  }
  if (tipo === 'subclase') {
    const niveles = (d.rasgos || []).map((r) => Number(r.level) || 0);
    if (!niveles.length) a.push('no tiene rasgos');
    else if (!niveles.includes(3)) a.push('en 2024 las subclases dan sus primeros rasgos en el nivel 3');
    if (niveles.some((n) => n > 0 && n < 3)) a.push(`empieza en nivel ${Math.min(...niveles.filter((n) => n > 0))}, antes que las del Manual (la app la deja elegir desde ese nivel)`);
  }
  if (tipo === 'trasfondo') {
    if (new Set((d.abilities || []).filter(Boolean)).size !== 3) a.push('debe ofrecer 3 características distintas');
    if (new Set((d.skills || []).filter(Boolean)).size !== 2) a.push('debe dar 2 habilidades');
    if (!String(d.tool || '').trim()) a.push('le falta la herramienta');
    if (!d.feat && !d.featClub?.nombre) a.push('le falta la dote de origen');
  }
  if (tipo === 'dote') {
    if (/general/i.test(d.tag || '') && !(Number(d.requisito?.nivel) >= 4)) a.push('una dote general pide nivel 4+: márcalo en sus requisitos');
    // Don épico (Epic Boon), no los «Dones Oscuros» de Ravenloft, que da un trasfondo
    if (/(épic|epic)/i.test(d.tag || '') && !(Number(d.requisito?.nivel) >= 19)) a.push('un don épico pide nivel 19+');
  }
  return a;
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\trenchCalc.js
// Lógica de Trench Crusade: banda → cartas (unidades, reglas, glosario, counters) y tiradas de dados.
// En Trench Crusade solo se usan d6: se tiran 2d6 y cada +D/-D agrega un dado (se suman los 2 más altos o los 2 más bajos).
import { CATEGORIAS, GRUPOS_GLOSARIO, KEYWORDS, FACCIONES, COUNTERS, REGLAS_BASE, EJEMPLO_GRIAL, INJURY, formato, VARIANTES, MERCENARIOS, SIN_MERCENARIOS, arma } from './datos/trenchData';
import { arteTC } from './trenchArte';

export const fmtD = (n) => (n > 0 ? `+${n}D` : n < 0 ? `${n}D` : '0D');
const fmtN = (n) => (n > 0 ? `+${n}` : `${n}`);
const uid = () => Math.random().toString(36).slice(2, 9);
const clonar = (x) => JSON.parse(JSON.stringify(x));

export function nuevaBanda() {
  return {
    id: 'tc_' + Date.now(),
    juego: 'trench',
    name: 'Nueva banda',
    factionId: 'grial-negro',
    ducadosMax: 700,
    units: [],
    keywordsExtra: {}, // palabras propias: { NOMBRE: { grupo, cuando, desc } }
    counters: null, // null = los de la facción; si se editan se guardan aquí ({ id, name, amenazas: [...] })
    reglas: null, // reglas de facción propias: [{ name, desc }] (null = las de la facción)
    variante: '',
    hidden: [],
    art: {},
  };
}

// Banda de ejemplo: la del generador inicial (Cult of the Black Grail)
export function bandaEjemplo() {
  const b = nuevaBanda();
  b.name = 'Culto del Grial Negro';
  b.id = 'tc_ejemplo';
  b.units = EJEMPLO_GRIAL.map((u) => unidadDesde(u));
  return b;
}

export function unidadDesde(base) {
  return { ...clonar(base), uid: uid(), baseId: base.id || null, count: 1 };
}

export function unidadVacia() {
  return {
    uid: uid(), baseId: null, count: 1, name: 'Nueva unidad', cat: 'tropa', cost: 0, tag: '', base: '25mm', arte: 'tcThrall',
    mov: '6" Inf', rango: 0, mele: 0, armadura: 0, keywords: [], armas: [nuevaArma()], habilidades: [],
  };
}

export function nuevaArma() {
  return { name: 'Arma', tipo: 'mele', alcance: 'Melé', mod: 0, herida: 0, auto: false, sinHerida: false, marcas: 0, keywords: [], nota: '' };
}

export const faccionDe = (banda) => FACCIONES[banda.factionId] || FACCIONES.personalizada;
export const keywordsDe = (banda) => ({ ...KEYWORDS, ...(banda.keywordsExtra || {}) });
export const countersDe = (banda) => banda.counters || COUNTERS[banda.factionId] || [];
// Reglas de la facción como lista { name, desc } (las bandas viejas guardaban HTML: se ignora)
export const reglasDe = (banda) => (Array.isArray(banda.reglas) ? banda.reglas : faccionDe(banda).reglas || []);
// ---------- Variantes y mercenarios
export const varianteDe = (banda) => (VARIANTES[banda.factionId] || []).find((v) => v.name === banda.variante) || null;
export const reglasVarianteDe = (banda) => varianteDe(banda)?.reglas || [];

// Aplica los cambios de una variante a una unidad del catálogo base
function aplicarCambio(base, c = {}, todos = {}) {
  const x = clonar(base);
  ['limite', 'cost', 'name', 'mov', 'rango', 'mele', 'armadura', 'sinRango', 'keywords', 'armas'].forEach((k) => { if (c[k] !== undefined) x[k] = clonar(c[k]); });
  if (todos.keywords) x.keywords = [...new Set([...(x.keywords || []), ...todos.keywords])];
  if (c.quitaHab) x.habilidades = x.habilidades.filter((h) => !c.quitaHab.includes(h.name));
  if (c.mas) x.habilidades = [...x.habilidades, ...c.mas.map(([name, desc]) => ({ name, desc }))];
  if (c.nota) x.habilidades = [...x.habilidades, { name: 'Variante', desc: c.nota }];
  if (c.sinRango === false && !x.armas.some((a) => a.tipo === 'dist')) x.armas = [arma('Arma a distancia', 'dist', '24"', { nota: 'renómbrala con tu arma de la armería' }), ...x.armas];
  return x;
}

// Catálogo de la banda: unidades de la facción con los cambios de la variante + unidades propias de la variante
export function catalogoDe(banda) {
  const f = faccionDe(banda);
  const v = varianteDe(banda);
  if (!v) return f.unidades || [];
  const fuera = (v.quita || []).filter((id) => !(v.conservar || []).includes(id));
  const base = (f.unidades || []).filter((x) => !fuera.includes(x.id)).map((x) => ({ ...aplicarCambio(x, v.cambia?.[x.id], v.todos), cambiada: !!v.cambia?.[x.id] }));
  const propias = (v.unidades || []).map((x) => ({ ...aplicarCambio(x, v.cambia?.[x.id], v.todos), deVariante: true }));
  return [...base, ...propias];
}

// Mercenarios que puede contratar la banda (se pagan con Gloria)
export function mercenariosDe(banda) {
  const v = varianteDe(banda);
  const veto = v ? SIN_MERCENARIOS[v.id] : null;
  if (veto === true) return [];
  return MERCENARIOS.filter((m) => m.facciones.includes(banda.factionId) && !(Array.isArray(veto) && veto.includes(m.id)));
}

export const marcaDe = (banda) => banda.marcaEnemiga ?? faccionDe(banda).marcaEnemiga ?? '';

// Counter → HTML de la carta (los viejos traían HTML en `desc`)
export function counterHtml(c) {
  if (!c.amenazas) return c.desc || '';
  return c.amenazas.filter((a) => a.nombre || a.efecto).map((a) => `<p><b>${formato(a.nombre)}</b>${a.quien ? ` (<i>${formato(a.quien)}</i>)` : ''} · ${a.contra ? `<b>Counter a ${formato(a.contra)}:</b> ` : ''}${formato(a.efecto)}${a.solucion ? ` <b>Solución:</b> ${formato(a.solucion)}` : ''}</p>`).join('');
}

// Palabras que usa una unidad (propias + de sus armas)
const palabrasUnidad = (u) => [...new Set([...(u.keywords || []), ...(u.armas || []).flatMap((a) => a.keywords || [])])];

// Ducados y modelos
export function totales(banda) {
  const ducados = banda.units.reduce((t, u) => t + (Number(u.cost) || 0) * (Number(u.count) || 1), 0);
  const modelos = banda.units.reduce((t, u) => t + (Number(u.count) || 1), 0);
  const gloria = banda.units.reduce((t, u) => t + (Number(u.gloria) || 0) * (Number(u.count) || 1), 0);
  return { ducados, modelos, gloria, max: Number(banda.ducadosMax) || 0 };
}

// Grupos de glosario que se usan en la banda, con quién usa cada palabra
function glosarioUsado(banda) {
  const kw = keywordsDe(banda);
  const quien = {};
  banda.units.forEach((u) => palabrasUnidad(u).forEach((p) => { (quien[p] = quien[p] || []).push(u.name); }));
  return GRUPOS_GLOSARIO.map((g) => ({
    ...g,
    entradas: Object.keys(quien).filter((p) => kw[p]?.grupo === g.grupo).map((p) => ({ p, ...kw[p], quien: [...new Set(quien[p])] })),
  })).filter((g) => g.entradas.length);
}

// Referencias de glosario de una unidad: "[G1] Tough, Fear · [G3] Blast"
function refsUnidad(u, grupos, kw) {
  const pal = palabrasUnidad(u);
  return grupos
    .map((g) => ({ id: g.id, ps: pal.filter((p) => kw[p]?.grupo === g.grupo) }))
    .filter((x) => x.ps.length);
}
const titulo = (p) => p.toLowerCase().replace(/(^|[\s/-])([a-záéíóú])/g, (m, a, b) => a + b.toUpperCase());
// Palabra clave tocable en el modo mazo (muestra su significado); impresa se ve igual que el texto
const kwSpan = (p) => `<span class="tc-kw" data-kw="${String(p).replace(/"/g, '&quot;')}">${titulo(p)}</span>`;

// ---------- Cartas
export function buildBanda(banda) {
  const f = faccionDe(banda);
  const kw = keywordsDe(banda);
  const grupos = glosarioUsado(banda);
  const cards = [];

  banda.units.forEach((u) => {
    const cat = CATEGORIAS[u.cat] || CATEGORIAS.tropa;
    const refs = refsUnidad(u, grupos, kw);
    const armas = (u.armas || []).map((a) => {
      const det = [
        a.alcance && a.alcance !== 'Melé' ? a.alcance : 'melé',
        a.mod ? `${fmtD(a.mod)} impactar` : '',
        a.herida ? `${fmtD(a.herida)} herir` : '',
      ].filter(Boolean).join(' · ');
      const kws = (a.keywords || []).length ? ` [<i>${a.keywords.map(kwSpan).join(', ')}</i>]` : '';
      return `<b>${a.name} (${det}):</b>${a.auto && !/auto/i.test(a.nota || '') ? ' Impacto auto.' : ''}${kws}${a.nota ? ` ${a.nota}.` : ''}`;
    });
    const habs = (u.habilidades || []).map((h) => `<b>${h.name}:</b> ${h.desc}`);
    const stats = `<div class="tc-stats"><div><span>Mov</span><b>${u.mov}</b></div><div><span>Rango</span><b>${u.sinRango ? 'N/A' : fmtD(Number(u.rango) || 0)}</b></div><div><span>Melé</span><b>${fmtD(Number(u.mele) || 0)}</b></div><div><span>Arm</span><b>${Number(u.armadura) || 0}</b></div></div>`;
    const ref = refs.length ? `<div class="tc-ref"><b>Ver Glosario:</b> ${refs.map((r) => `<b>[${r.id}]</b> <i>${r.ps.map(kwSpan).join(', ')}</i>`).join(' · ')}</div>` : '';
    const n = Number(u.count) || 1;
    cards.push({
      key: `u_${u.uid}`, kind: 'unidad', uid: u.uid, theme: cat.theme,
      cost: u.gloria ? `${u.gloria}G` : `${u.cost}d`, costSub: u.gloria ? 'Mercenario' : cat.name,
      tag: [u.tag, u.base].filter(Boolean).join(' · ') + (n > 1 ? ` · ×${n}` : ''),
      name: u.name, svg: arteTC(u.arte), arte: u.arte,
      desc: stats + `<div class="tc-body">${[...armas, ...habs].join('<br>')}</div>` + ref,
      left: `Base ${u.base}${refs.length ? ' · ' + refs.map((r) => `[${r.id}]`).join('') : ''}`,
      right: Number(u.armadura) ? `Armour ${u.armadura}` : (u.keywords || []).includes('CORPULENT') ? '-2 Injury Dice' : (u.keywords || []).includes('UNDEAD FORTITUDE') ? '-1 Injury Dice' : (u.keywords || []).includes('FLYING') ? `${u.mov}` : 'Armour 0',
    });
  });

  // Facción: descripción y reglas propias (carta F) + reglas de dados comunes [G0]
  const reglas = reglasDe(banda).filter((r) => r.name || r.desc);
  cards.push({
    key: 'faccion', kind: 'regla', theme: 'tc-regla', cost: 'F', costSub: 'Facción', tag: [f.bando, banda.variante].filter(Boolean).join(' · ') || 'Facción',
    name: f.es === 'Personalizada' ? banda.name : f.es, svg: arteTC(f.arte),
    // La descripción solo entra si las reglas son cortas (en el modo mazo se ve siempre)
    desc: `<div class="tc-body">${f.descripcion && banda.factionId !== 'personalizada' && reglas.reduce((t, r) => t + r.name.length + r.desc.length, 0) + f.descripcion.length < 520 ? `<i>${f.descripcion}</i>` : ''}${reglas.map((r) => `<br><b>${formato(r.name)}:</b> ${formato(r.desc)}`).join('')}</div>`.replace('<div class="tc-body"><br>', '<div class="tc-body">'),
    left: f.name.length > 26 ? f.es : f.name, right: marcaDe(banda) ? `Marca: ${marcaDe(banda)}` : `${reglas.length} reglas`,
  });
  // Variante de banda: sus reglas van en cartas V propias (se reparten si son largas)
  const v = varianteDe(banda);
  if (v) {
    const trozos = [[]];
    let largo = 0;
    v.reglas.forEach((r) => {
      const n = r.name.length + r.desc.replace(/\*\*|_/g, '').length;
      if (largo + n > 560 && trozos[trozos.length - 1].length) { trozos.push([]); largo = 0; }
      trozos[trozos.length - 1].push(r);
      largo += n;
    });
    trozos.forEach((rs, i) => cards.push({
      key: `variante${i ? '_' + (i + 1) : ''}`, kind: 'regla', theme: 'tc-regla', cost: 'V', costSub: trozos.length > 1 ? `${i + 1}/${trozos.length}` : 'Variante',
      tag: `Variante de ${f.es}`, name: v.es || v.name, svg: arteTC(f.arte),
      desc: `<div class="tc-body">${rs.map((r) => `<b>${formato(r.name)}:</b> ${formato(r.desc)}`).join('<br>')}</div>`,
      left: v.name.length > 30 ? 'Variante' : v.name, right: `${v.reglas.length} reglas`,
    }));
  }
  cards.push({
    key: 'g0', kind: 'regla', theme: 'tc-regla', cost: 'G0', costSub: 'Dados', tag: 'Reglas Base · d6', name: 'Dados, impacto y heridas', svg: arteTC('dado'),
    desc: `<div class="tc-body">${REGLAS_BASE.map((r, i) => `<b>${i + 1}. ${r.name}:</b> ${formato(r.desc)}`).join('<br>')}</div>`,
    left: '7+ Impacto · Ver [G5]', right: '2d6 ± D',
  });
  // Glosario [G1]…[G4] según las palabras que usa la banda. Si un grupo tiene mucho texto se reparte
  // en varias cartas (G1, G1 2/2…) para que la letra no quede diminuta.
  const MAX_TEXTO = 620;
  const partes = grupos.flatMap((g) => {
    const trozos = [[]];
    let largo = 0;
    g.entradas.forEach((e) => {
      const n = e.p.length + e.cuando.length + e.desc.replace(/<[^>]+>/g, '').length + e.quien.join(', ').length;
      if (largo + n > MAX_TEXTO && trozos[trozos.length - 1].length) { trozos.push([]); largo = 0; }
      trozos[trozos.length - 1].push(e);
      largo += n;
    });
    return trozos.map((entradas, i) => ({ ...g, entradas, parte: trozos.length > 1 ? `${i + 1}/${trozos.length}` : '' }));
  });
  const totalG = partes.length + 1;
  partes.forEach((g, i) => {
    cards.push({
      key: `g_${g.id}${g.parte ? '_' + g.parte.split('/')[0] : ''}`, kind: 'glosario', layout: 'glosario', theme: 'tc-glosario', kws: g.entradas.map((e) => e.p), cost: g.id, costSub: g.parte || 'Glosario', tag: g.tag,
      name: `Glosario [${g.id}]: ${g.name}`, svg: arteTC('tcGlossary'),
      desc: `<div class="tc-glossary">${g.entradas.map((e) => `<p><b>${e.p}</b>${e.quien.length && e.quien.length < banda.units.length ? ` (<i>${e.quien.join(', ')}</i>)` : e.quien.length > 1 ? ' (<i>Toda la banda</i>)' : ''} · <b>${e.cuando}:</b> ${e.desc}</p>`).join('')}</div>`,
      left: g.left, right: `Glosario ${i + 1}/${totalG}`,
    });
  });
  cards.push({ key: 'g_G5', kind: 'glosario', layout: 'glosario', theme: 'tc-glosario', cost: 'G5', costSub: 'Glosario', tag: INJURY.tag, name: `Glosario [G5]: ${INJURY.name}`, svg: arteTC('tcGlossary'), desc: `<div class="tc-glossary">${INJURY.desc}${defensasHtml(banda, kw)}</div>`, left: INJURY.left, right: `Glosario ${totalG}/${totalG}` });

  // Counters [C1]…
  const cs = countersDe(banda);
  cs.forEach((c, i) => {
    cards.push({ key: `c_${c.id}`, kind: 'counter', layout: 'glosario', theme: 'tc-counter', cost: c.id, costSub: 'Counter', tag: c.tag || 'Amenazas', name: `Counter [${c.id}]: ${c.name}`, svg: arteTC('tcCounter'), desc: `<div class="tc-glossary">${counterHtml(c)}</div>`, left: c.left || 'Peligro', right: `Counter ${i + 1}/${cs.length}` });
  });

  const hidden = banda.hidden || [];
  cards.forEach((c) => { c.hidden = hidden.includes(c.key); });
  return { cards, grupos, tot: totales(banda), rolls: tiradasBanda(banda) };
}

// Cómo se salvan las unidades de esta banda (parte de la carta [G5])
function defensasHtml(banda, kw) {
  const lineas = [];
  const con = (p) => banda.units.filter((u) => palabrasUnidad(u).includes(p)).map((u) => u.name);
  const arm = banda.units.filter((u) => Number(u.armadura)).map((u) => `${u.name} <b>${u.armadura}</b>`);
  if (arm.length) lineas.push(`• <b>Armadura:</b> Resta al resultado (${arm.join(', ')}).`);
  [['TOUGH', 'La 1ª vez que sacan <b>9+</b>, no mueren; quedan <i>Down</i>.'], ['CORPULENT', 'El rival tira <b>-2 Injury Dice</b>.'], ['UNDEAD FORTITUDE', 'El rival tira <b>-1 Injury Dice</b> (salvo <i>FIRE</i>).'], ['COMBAT HELMET', 'Anula la marca extra de <i>Shrapnel</i>.']]
    .forEach(([p, t]) => { const q = con(p); if (q.length && kw[p]) lineas.push(`• <b>${titulo(p)}</b> (<i>${q.join(', ')}</i>): ${t}`); });
  return lineas.length ? `<p><b>CÓMO SE SALVAN TUS UNIDADES:</b><br>${lineas.join('<br>')}</p>` : '';
}

// ---------- Tiradas por unidad y arma (para el modo mazo)
export function tiradasBanda(banda) {
  const kw = keywordsDe(banda);
  return banda.units.map((u) => ({
    uid: u.uid, name: u.name, armadura: Number(u.armadura) || 0, keywords: u.keywords || [], habs: (u.habilidades || []).map((h) => h.name),
    armas: (u.armas || []).map((a, i) => {
      const base = a.tipo === 'dist' ? Number(u.rango) || 0 : Number(u.mele) || 0;
      const heridaKw = (a.keywords || []).reduce((t, p) => t + (kw[p]?.dados?.herida || 0), 0);
      return {
        id: `${u.uid}_${i}`, name: a.name, tipo: a.tipo, alcance: a.alcance, keywords: a.keywords || [], nota: a.nota,
        impacto: base + (Number(a.mod) || 0), // dados para impactar (stat de la unidad + arma)
        herida: (Number(a.herida) || 0) || heridaKw, auto: !!a.auto, sinHerida: !!a.sinHerida, marcas: Number(a.marcas) || 0,
        horda: (u.keywords || []).includes('OVERWHELMING HORDE') && a.tipo === 'mele',
        infecta: (a.keywords || []).includes('INFECTION'), infectaCritico: (a.keywords || []).includes('SEMI-SENTIENT BULLETS'), metralla: (a.keywords || []).includes('SHRAPNEL'),
        ignoraArmadura: (a.keywords || []).includes('IGNORE ARMOUR'),
        ignoraCobertura: (a.keywords || []).includes('IGNORE COVER'), ignoraLejos: (a.keywords || []).includes('IGNORE LONG RANGE'),
        critico2: (a.keywords || []).includes('CRITICAL'), arriesgada: (a.keywords || []).includes('RISKY'),
      };
    }),
  }));
}

// ---------- Dados: 2d6 con +D/-D (se suman los 2 más altos o los 2 más bajos) y un número fijo.
// keep = 3 para la tirada Bloodbath (3d6, se suman los 3).
const d6 = () => 1 + Math.floor(Math.random() * 6);
export function tirarTC(netD = 0, fijo = 0, keep = 2) {
  const n = keep + Math.abs(netD);
  const dados = Array.from({ length: n }, () => d6());
  const orden = dados.map((v, i) => ({ v, i })).sort((a, b) => (netD < 0 ? a.v - b.v : b.v - a.v));
  const usados = new Set(orden.slice(0, keep).map((x) => x.i));
  const suma = dados.filter((_, i) => usados.has(i)).reduce((t, v) => t + v, 0);
  return { dados, usados: [...usados], suma, fijo, total: suma + fijo, netD };
}

export const describirD = (netD, keep = 2) => (netD > 0 ? `${keep + netD}d6, suma los ${keep} más altos` : netD < 0 ? `${keep - netD}d6, suma los ${keep} más bajos` : `${keep}d6`);
export { fmtN };

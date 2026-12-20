// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\bibliotecaDiff.js
// Biblioteca del club: limpiar una clase propia antes de publicarla, detectar nombres parecidos
// («Artífice» / «Artificer (EFA)») y listar en palabras qué cambia entre dos versiones.
import { CLASE_PROPIA_VACIA } from './clasePropia';
import { textoEfecto } from './dndEfectos';

const CAMPOS = Object.keys(CLASE_PROPIA_VACIA);
const NOM_LANZ = { '': 'No lanza', full: 'Completo', half: 'Medio', third: 'Tercio' };
const NOM_ARMAS = { simples: 'Simples', marciales: 'Simples y marciales' };

// Igual que bib_clave() en el servidor
export function claveNombre(t) {
  return String(t || '')
    .replace(/\([^)]*\)/g, '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

// Un rasgo por nivel, solo con sus campos
export const normRasgo = (r) => ({
  id: r.id || `r${Number(r.level) || 1}_${claveNombre(r.name).replace(/ /g, '-')}`, level: Number(r.level) || 1, name: r.name || '', cost: r.cost || 'Pasiva', desc: r.desc || '',
  left: r.left || '', right: r.right || '', uses: r.uses?.n ? { n: Number.isFinite(Number(r.uses.n)) ? Number(r.uses.n) : r.uses.n, rest: r.uses.rest || 'DL' } : null, sub: !!r.sub,
  ...(r.efectos?.length ? { efectos: r.efectos } : {}),
});

// Solo los campos de la clase, sin el vínculo a la biblioteca ni imágenes pegadas
export function limpiarClase(def) {
  const d = { ...CLASE_PROPIA_VACIA, ...(def || {}) };
  const out = {};
  for (const k of CAMPOS) out[k] = d[k];
  if (typeof out.art === 'string' && out.art.startsWith('data:')) out.art = '';
  out.name = String(out.name || '').trim().slice(0, 40);
  out.rasgos = (out.rasgos || []).map(normRasgo);
  return out;
}

// Firma corta y estable para saber si hay cambios sin publicar
function ordenado(v) {
  if (Array.isArray(v)) return v.map(ordenado);
  if (v && typeof v === 'object') return Object.keys(v).sort().reduce((o, k) => { o[k] = ordenado(v[k]); return o; }, {});
  return v;
}
export function firmaClase(def) {
  return firmaDatos(limpiarClase(def));
}
export function firmaDatos(datos) {
  const s = JSON.stringify(ordenado(datos));
  let h = 5381;
  for (let i = 0; i < s.length; i += 1) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

// ¿La clase es la plantilla vacía? (entonces no tiene sentido comparar, solo resumir)
export function esVacia(def) {
  const d = limpiarClase(def);
  return !d.rasgos.length && !d.conjuros.length && (!d.name || d.name === CLASE_PROPIA_VACIA.name);
}

// Parecido entre nombres (0..1) por trigramas, como pg_trgm
function trigramas(s) {
  const t = `  ${s} `;
  const set = new Set();
  for (let i = 0; i < t.length - 2; i += 1) set.add(t.slice(i, i + 3));
  return set;
}
export function parecido(a, b) {
  const x = claveNombre(a);
  const y = claveNombre(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  if (x.length >= 4 && y.length >= 4 && (x.includes(y) || y.includes(x))) return 0.9;
  const A = trigramas(x);
  const B = trigramas(y);
  let comunes = 0;
  A.forEach((g) => { if (B.has(g)) comunes += 1; });
  return comunes / (A.size + B.size - comunes);
}
// Entradas publicadas que podrían ser la misma (de más a menos parecida)
export function parecidas(nombre, lista, umbral = 0.45) {
  return (lista || [])
    .map((e) => ({ ...e, parecido: parecido(nombre, e.nombre) }))
    .filter((e) => e.parecido >= umbral)
    .sort((a, b) => b.parecido - a.parecido);
}

// Diferencias en palabras. Cada línea: { campo, tipo: '+' | '-' | '~', texto }
export function diffClase(antes, despues, nombreConjuro = (id) => id) {
  const a = limpiarClase(antes);
  const b = limpiarClase(despues);
  const out = [];
  const cambio = (campo, va, vb) => { if (va !== vb) out.push({ campo, tipo: '~', texto: `${va || '—'} → ${vb || '—'}` }); };
  const lista = (campo, la, lb, fmt = (x) => x) => {
    const sa = new Set(la);
    const sb = new Set(lb);
    const mas = lb.filter((x) => !sa.has(x));
    const menos = la.filter((x) => !sb.has(x));
    if (mas.length) out.push({ campo, tipo: '+', texto: mas.map(fmt).join(', ') });
    if (menos.length) out.push({ campo, tipo: '-', texto: menos.map(fmt).join(', ') });
  };

  cambio('Nombre', a.name, b.name);
  cambio('Libro', a.libro, b.libro);
  cambio('Dado de golpe', `d${a.hitDie}`, `d${b.hitDie}`);
  cambio('Salvaciones', [...a.saves].sort().join(' y '), [...b.saves].sort().join(' y '));
  cambio('Armas', NOM_ARMAS[a.armas] || a.armas, NOM_ARMAS[b.armas] || b.armas);
  lista('Armaduras', a.armaduras, b.armaduras);
  cambio('Habilidades a elegir', String(a.hab?.n ?? 0), String(b.hab?.n ?? 0));
  lista('Lista de habilidades', a.hab?.lista || [], b.hab?.lista || []);
  cambio('Mejoras de característica', a.asi.join(', '), b.asi.join(', '));
  cambio('Lanzador', NOM_LANZ[a.caster], NOM_LANZ[b.caster]);
  if (a.caster || b.caster) {
    cambio('Característica de conjuros', a.castAbility, b.castAbility);
    cambio('Trucos en nivel 1', String(a.trucos), String(b.trucos));
    cambio('Gana trucos en', (a.trucosSuben || [4, 10]).join(', '), (b.trucosSuben || [4, 10]).join(', '));
    lista('Lista de conjuros', a.conjuros, b.conjuros, nombreConjuro);
  }
  cambio('Subclase', a.subclase, b.subclase);

  diffRasgos(a.rasgos, b.rasgos, out);
  return out;
}

// Resumen corto para ver una clase sin compararla
export function resumenClase(def) {
  const d = limpiarClase(def);
  const partes = [`d${d.hitDie}`, `salv. ${d.saves.join('/')}`, d.caster ? `lanzador ${NOM_LANZ[d.caster].toLowerCase()} (${d.castAbility})` : 'no lanza'];
  if (d.conjuros.length) partes.push(`${d.conjuros.length} conjuros en su lista`);
  partes.push(`${d.rasgos.length} rasgos`);
  return partes.join(' · ');
}

// Rasgos por nivel (clase, subclase, especie): se emparejan por id (copias de la biblioteca) o por nivel + nombre
export function diffRasgos(raLista, rbLista, out) {
  const ra_ = (raLista || []).map(normRasgo);
  const rb_ = (rbLista || []).map(normRasgo);
  const clave = (r) => `${r.level}|${claveNombre(r.name)}`;
  const usados = new Set();
  const buscar = (r) => rb_.find((x) => !usados.has(x) && x.id && x.id === r.id) || rb_.find((x) => !usados.has(x) && clave(x) === clave(r));
  const etq = (r) => `Nv ${r.level} ${r.name}${r.sub ? ' (subclase)' : ''}`;
  for (const ra of ra_) {
    const rb = buscar(ra);
    if (!rb) { out.push({ campo: 'Rasgo', tipo: '-', texto: etq(ra) }); continue; }
    usados.add(rb);
    const que = [];
    if (ra.level !== rb.level) que.push(`nivel ${ra.level} → ${rb.level}`);
    if (claveNombre(ra.name) !== claveNombre(rb.name)) que.push(`nombre «${ra.name}» → «${rb.name}»`);
    if (ra.desc.trim() !== rb.desc.trim()) que.push('texto');
    if (ra.cost !== rb.cost) que.push(`coste ${ra.cost} → ${rb.cost}`);
    const us = (r) => (r.uses ? `${r.uses.n}/${r.uses.rest}` : 'sin usos');
    if (us(ra) !== us(rb)) que.push(`usos ${us(ra)} → ${us(rb)}`);
    if (ra.left !== rb.left || ra.right !== rb.right) que.push('pies de carta');
    if (ra.sub !== rb.sub) que.push(rb.sub ? 'pasa a subclase' : 'deja de ser de subclase');
    if (JSON.stringify(ra.efectos || []) !== JSON.stringify(rb.efectos || [])) {
      const ta = (ra.efectos || []).map(textoEfecto);
      const tb = (rb.efectos || []).map(textoEfecto);
      const mas = tb.filter((x) => !ta.includes(x));
      const menos = ta.filter((x) => !tb.includes(x));
      const partes = [mas.length ? `agrega «${mas.join('», «')}»` : '', menos.length ? `quita «${menos.join('», «')}»` : ''].filter(Boolean);
      que.push(`efectos (${partes.join('; ') || 'cambian'})`);
    }
    if (que.length) out.push({ campo: 'Rasgo', tipo: '~', texto: `${etq(rb)}: ${que.join(', ')}`, antes: ra.desc, despues: rb.desc });
  }
  rb_.filter((r) => !usados.has(r)).forEach((r) => out.push({ campo: 'Rasgo', tipo: '+', texto: etq(r) }));
}

// Diferencias de cualquier entrada. campos: [{ k, label, tipo: 'valor' | 'texto' | 'lista' | 'efectos' | 'rasgos', fmt }]
export function diffCampos(a, b, campos) {
  const out = [];
  for (const c of campos) {
    const va = a?.[c.k];
    const vb = b?.[c.k];
    if (c.tipo === 'rasgos') { diffRasgos(va, vb, out); continue; }
    if (c.tipo === 'lista' || c.tipo === 'efectos') {
      const f = c.tipo === 'efectos' ? textoEfecto : c.fmt || ((x) => x);
      const la = (va || []).filter((x) => x !== '' && x != null).map(f);
      const lb = (vb || []).filter((x) => x !== '' && x != null).map(f);
      const mas = lb.filter((x) => !la.includes(x));
      const menos = la.filter((x) => !lb.includes(x));
      if (mas.length) out.push({ campo: c.label, tipo: '+', texto: mas.join(', ') });
      if (menos.length) out.push({ campo: c.label, tipo: '-', texto: menos.join(', ') });
      continue;
    }
    const fa = c.fmt ? c.fmt(va, a) : va;
    const fb = c.fmt ? c.fmt(vb, b) : vb;
    const sa = String(fa ?? '').trim();
    const sb = String(fb ?? '').trim();
    if (sa === sb) continue;
    if (c.tipo === 'texto') out.push({ campo: c.label, tipo: '~', texto: 'cambia el texto', antes: sa, despues: sb });
    else out.push({ campo: c.label, tipo: '~', texto: `${sa || '—'} → ${sb || '—'}` });
  }
  return out;
}

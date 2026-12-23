// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\encuentros.js
// Armar encuentros con las reglas de 2024: PX de cada criatura por su VD y el presupuesto de PX por
// personaje según la dificultad (Baja, Moderada, Alta). En 2024 ya no hay multiplicador por cantidad.
// También: leer el tipo, el tamaño y el VD de una ficha para filtrar el bestiario.

// PX por Valor de Desafío
export const PX_VD = {
  0: 10, '1/8': 25, '1/4': 50, '1/2': 100, 1: 200, 2: 450, 3: 700, 4: 1100, 5: 1800, 6: 2300, 7: 2900, 8: 3900, 9: 5000, 10: 5900,
  11: 7200, 12: 8400, 13: 10000, 14: 11500, 15: 13000, 16: 15000, 17: 18000, 18: 20000, 19: 22000, 20: 25000, 21: 33000,
  22: 41000, 23: 50000, 24: 62000, 25: 75000, 26: 90000, 27: 105000, 28: 120000, 29: 135000, 30: 155000,
};

// Presupuesto de PX por personaje: [Baja, Moderada, Alta] para los niveles 1 a 20
export const PRESUPUESTO = [
  [50, 75, 100], [100, 150, 200], [150, 225, 400], [250, 375, 500], [500, 750, 1100],
  [600, 1000, 1400], [750, 1300, 1700], [1000, 1700, 2100], [1300, 2000, 2600], [1600, 2300, 3100],
  [1900, 2900, 4100], [2200, 3700, 4700], [2600, 4200, 5400], [2900, 4900, 6200], [3300, 5400, 7800],
  [3800, 6100, 9800], [4500, 7200, 11700], [5000, 8700, 14200], [5500, 10700, 17200], [6400, 13200, 22000],
];
export const DIFICULTADES = ['Baja', 'Moderada', 'Alta'];

export const valorVd = (cr) => {
  const s = String(cr ?? '');
  if (!s) return null;
  if (s.includes('/')) { const [a, b] = s.split('/').map(Number); return b ? a / b : null; }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};

// PX de una criatura (las que no pelean, como un plebeyo con «noCombatiente», valen igual: el DM decide)
export const pxDe = (base) => {
  if (base?.px != null) return Number(base.px) || 0;
  const cr = String(base?.cr ?? '').trim();
  return PX_VD[cr] ?? 0;
};

// Nivel de un personaje en la mesa: datos.nivel; si no, su subtítulo («Bárbaro 3», «Guerrero 2 / Mago 1»
// suma 3, o «… · Nivel 3»)
export const nivelPj = (p) => {
  const sub = String(p?.datos?.sub || '');
  const n = Number(p?.datos?.nivel) || Number(/Nivel\s+(\d+)/i.exec(sub)?.[1]) || (sub.match(/\b\d{1,2}\b/g) || []).reduce((s, x) => s + Number(x), 0);
  return Math.max(1, Math.min(20, n || 1));
};

// Presupuesto total del grupo: suma por personaje (cada uno según su nivel)
export function presupuestoGrupo(niveles) {
  const t = [0, 0, 0];
  niveles.forEach((nv) => { const fila = PRESUPUESTO[Math.max(1, Math.min(20, Number(nv) || 1)) - 1]; fila.forEach((x, i) => { t[i] += x; }); });
  return t;
}

// Dificultad de un encuentro: total de PX contra el presupuesto del grupo
// → { px, presupuesto: [b, m, a], nivel: 'Trivial' | 'Baja' | 'Moderada' | 'Alta' | 'Más que alta', pct }
export function dificultad(items, niveles) {
  const px = items.reduce((s, it) => s + pxDe(it.base) * (Number(it.cant) || 1), 0);
  const presupuesto = presupuestoGrupo(niveles);
  const [b, m, a] = presupuesto;
  const nivel = !px ? '—' : px > a ? 'Más que alta' : px > m ? 'Alta' : px > b ? 'Moderada' : px >= b * 0.5 ? 'Baja' : 'Trivial';
  return { px, presupuesto, nivel, pct: a ? Math.min(1.25, px / a) : 0 };
}

// «Grande · dragón (cromático), caótico malvado» → tamaño «Grande», tipo «dragón»
const TAMANOS = ['Diminuto', 'Pequeño', 'Mediano', 'Grande', 'Enorme', 'Gargantuesco'];
export const tamanoDe = (base) => {
  const t = String(base?.t || '');
  return TAMANOS.find((x) => t.startsWith(x)) || (t.includes('·') ? t.split('·')[0].trim().split(/\s|,/)[0] : '');
};
export const tipoDe = (base) => {
  const t = String(base?.t || '');
  const resto = t.includes('·') ? t.split('·').slice(1).join('·') : t;
  const t1 = resto.split(/[,(]/)[0].trim().toLowerCase();
  if (t1.startsWith('enjambre')) return 'enjambre';
  return t1 || 'otro';
};
export const ORDEN_TAMANOS = TAMANOS;

// Búsqueda en español e inglés, sin tildes
export const sinTildes = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Filtrar y ordenar una lista de criaturas
export function filtrar(lista, { q = '', tipo = '', tam = '', vdMin = '', vdMax = '', mov = '', orden = 'vd' } = {}) {
  const palabras = sinTildes(q).split(/\s+/).filter(Boolean);
  const min = valorVd(vdMin); const max = valorVd(vdMax);
  const r = lista.filter((x) => {
    if (palabras.length) { const h = sinTildes(`${x.n} ${x.t} ${x.en || ''} ${x.g || ''}`); if (!palabras.every((w) => h.includes(w))) return false; }
    if (tipo && tipoDe(x) !== tipo) return false;
    if (tam && tamanoDe(x) !== tam) return false;
    const v = valorVd(x.cr);
    if (min != null && (v == null || v < min)) return false;
    if (max != null && (v == null || v > max)) return false;
    if (mov === 'vuela' && !x.vuelo) return false;
    if (mov === 'nada' && !x.nado) return false;
    return true;
  });
  const vd = (x) => valorVd(x.cr) ?? -1;
  return r.sort(orden === 'nombre' ? (a, b) => a.n.localeCompare(b.n) : orden === 'pg' ? (a, b) => b.pg - a.pg || a.n.localeCompare(b.n) : (a, b) => vd(a) - vd(b) || a.n.localeCompare(b.n));
}
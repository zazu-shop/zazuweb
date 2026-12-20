// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\trench.prueba.js
// Bandas pregeneradas de Trench Crusade: 700 ducados o menos, un solo líder, límites del catálogo respetados
// y cartas sin valores sin calcular. También arma cada banda con cada variante de su facción.
import { buildBanda, catalogoDe } from '../../src/pages/cartas/trench/trenchCalc';
import { BANDAS_PREGENERADAS, crearBandaPregenerada } from '../../src/pages/cartas/trench/datos/bandasPregeneradas';
import { FACCIONES } from '../../src/pages/cartas/trench/datos/trenchData';
import { VARIANTES } from '../../src/pages/cartas/trench/datos/variantesTrench';

const malo = (t) => /undefined|NaN|\[object/.test(String(t));
// «0-2» → 2 · «1 (obligatorio)» → 1 · «Cualquiera» → sin tope
const tope = (limite) => { const m = String(limite || '').match(/^(?:\d+-)?(\d+)/); return m ? Number(m[1]) : Infinity; };

export default function probar() {
  let total = 0; const problemas = [];
  const facciones = new Set();
  for (const p of BANDAS_PREGENERADAS) {
    total++;
    const b = crearBandaPregenerada(p);
    facciones.add(p.factionId);
    const { cards, tot } = buildBanda(b);
    if (tot.ducados > 700) problemas.push(`${p.id}: ${tot.ducados} ducados`);
    const lideres = b.units.filter((u) => (u.keywords || []).includes('LEADER')).reduce((t, u) => t + (Number(u.count) || 1), 0);
    if (lideres !== 1) problemas.push(`${p.id}: ${lideres} líderes`);
    const porId = {};
    b.units.forEach((u) => { porId[u.baseId] = (porId[u.baseId] || 0) + (Number(u.count) || 1); });
    const cat = catalogoDe(b);
    Object.entries(porId).forEach(([id, n]) => {
      const base = cat.find((x) => x.id === id);
      if (!base) { if (p.unidades) problemas.push(`${p.id}: ${id} no está en el catálogo`); } // la del Grial es el ejemplo armado a mano
      else if (n > tope(base.limite)) problemas.push(`${p.id}: ${n} × ${base.name} (límite ${base.limite})`);
    });
    cards.forEach((c) => ['name', 'desc', 'cost', 'tag'].forEach((k) => { if (c[k] != null && malo(c[k])) problemas.push(`${p.id} ${c.key}.${k}`); }));
    for (const v of VARIANTES[p.factionId] || []) {
      total++;
      const r = buildBanda({ ...b, variante: v.name });
      if (!Number.isFinite(r.tot.ducados)) problemas.push(`${p.id} con ${v.name}: ducados`);
    }
  }
  Object.keys(FACCIONES).filter((id) => FACCIONES[id].unidades?.length && !facciones.has(id)).forEach((id) => problemas.push(`Sin banda pregenerada: ${id}`));
  return { nombre: 'Bandas de Trench', total, problemas };
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\estructuraCampana.js
// Estructura de una campaña en el modo creativo: escenarios (los capítulos, cada uno una escena de la mesa)
// y, dentro de cada escenario, sus lugares (los mapas: cada lugar es un nivel de la escena, enlazado con
// los demás por puertas y escaleras). Ej.: «Pueblo de la vaca» → casa de Pepita, patio, granero.

// Los niveles de una escena tal como están ahora: la que se juega vive en la mesa; las visitadas, en lo guardado
export const nivelesDeEscena = (esc, { actual, tactico, guardadas = {} } = {}) =>
  (esc.id === actual && tactico ? tactico.niveles : guardadas[esc.id]?.niveles || esc.niveles || []).filter(Boolean);

// La campaña como plan editable: [{ id, nombre, lugares: [{ id, nombre }] }]
export function planDeCampana(camp, ctx = {}) {
  return (camp?.escenas || []).map((e) => ({
    id: e.id,
    nombre: e.nombre,
    lugares: nivelesDeEscena(e, ctx).map((n) => ({ id: n.id, nombre: n.nombre })),
  }));
}

// Limpia un plan escrito por el DM: sin nombres vacíos, cada escenario con al menos un lugar
export function limpiarPlan(plan) {
  return (plan || [])
    .map((s, i) => ({
      ...s,
      nombre: String(s.nombre || '').trim().slice(0, 60) || `Escenario ${i + 1}`,
      lugares: (s.lugares || []).map((l) => ({ ...l, nombre: String(l.nombre || '').trim().slice(0, 40) })).filter((l) => l.nombre || l.id),
    }))
    .map((s) => ({ ...s, lugares: s.lugares.length ? s.lugares.map((l, j) => ({ ...l, nombre: l.nombre || `Lugar ${j + 1}` })) : [{ nombre: 'Primer lugar' }] }));
}

// Quita de un nivel las escaleras o puertas que llevaban a un lugar que ya no existe
const sinEnlacesA = (nv, quitados) => (nv.obj || []).some((o) => o.a && quitados.has(o.a))
  ? { ...nv, obj: nv.obj.map((o) => (o.a && quitados.has(o.a) ? { ...o, a: '' } : o)) }
  : nv;

// Aplica el plan a la campaña. crearNivel(nombre, id) da un mapa en blanco; nuevoId(pref) da un id único.
// Devuelve la campaña nueva, los mapas guardados, el mapa de la escena que se juega y los lugares que se quitaron.
// La escena que se juega no se puede quitar (se juega ahí); si el plan la deja fuera, se conserva al final.
export function aplicarPlan(camp, planCrudo, { actual, tactico, guardadas = {} }, crearNivel, nuevoId) {
  const plan = limpiarPlan(planCrudo);
  if (actual && !plan.some((s) => s.id === actual)) {
    const esc = camp.escenas.find((e) => e.id === actual);
    if (esc) plan.push(...planDeCampana({ escenas: [esc] }, { actual, tactico, guardadas }));
  }
  const ctx = { actual, tactico, guardadas };
  const quitados = new Set();
  const guardadasN = { ...guardadas };
  let tacticoN = tactico;
  const previas = new Map(camp.escenas.map((e) => [e.id, e]));
  const escenas = plan.map((s) => {
    const prev = s.id ? previas.get(s.id) : null;
    const id = prev ? prev.id : nuevoId('e');
    const antes = prev ? nivelesDeEscena(prev, ctx) : [];
    const porId = new Map(antes.map((n) => [n.id, n]));
    const niveles = s.lugares.map((l) => {
      const n = l.id && porId.get(l.id);
      return n ? (n.nombre === l.nombre ? n : { ...n, nombre: l.nombre }) : crearNivel(l.nombre, nuevoId(`${id}-n`));
    });
    const quedan = new Set(niveles.map((n) => n.id));
    antes.forEach((n) => { if (!quedan.has(n.id)) quitados.add(n.id); });
    const base = prev || { id, resumen: '', secretos: [], npcs: [] };
    const esc = { ...base, nombre: s.nombre, niveles };
    if (id === actual && tactico) tacticoN = { ...tactico, niveles };
    else if (guardadasN[id]) guardadasN[id] = { ...guardadasN[id], niveles };
    return esc;
  });
  // Los escenarios que el plan quitó: fuera sus mapas guardados y sus lugares
  const ids = new Set(escenas.map((e) => e.id));
  camp.escenas.forEach((e) => {
    if (ids.has(e.id)) return;
    nivelesDeEscena(e, ctx).forEach((n) => quitados.add(n.id));
    delete guardadasN[e.id];
  });
  if (quitados.size) {
    escenas.forEach((e) => { e.niveles = e.niveles.map((n) => sinEnlacesA(n, quitados)); });
    if (tacticoN) tacticoN = { ...tacticoN, niveles: tacticoN.niveles.map((n) => sinEnlacesA(n, quitados)) };
    Object.keys(guardadasN).forEach((k) => { guardadasN[k] = { ...guardadasN[k], niveles: (guardadasN[k].niveles || []).map((n) => sinEnlacesA(n, quitados)) }; });
    escenas.forEach((e) => { e.npcs = (e.npcs || []).filter((n) => !n.nivel || !quitados.has(n.nivel)); });
  }
  return { def: { ...camp, escenas }, guardadas: guardadasN, tactico: tacticoN, quitados };
}

// Cuenta para el resumen: «3 escenarios · 14 lugares»
export function resumenPlan(plan) {
  const s = plan.length;
  const l = plan.reduce((t, x) => t + x.lugares.length, 0);
  return `${s} escenario${s === 1 ? '' : 's'} · ${l} lugar${l === 1 ? '' : 'es'}`;
}
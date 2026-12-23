// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\legendarias.js
// Jefes en combate (sin React): acciones legendarias y recargas. Los usos de cada NPC viven en el estado de la mesa
// (estado.usosNpd[id] = { leg: usadas esta ronda, 'rec:<acción>': número mínimo del d6 para recargar, 'conj:<x>': … }).
//   · Al empezar su turno, el jefe recupera sus acciones legendarias y tira la recarga de lo que gastó.
//   · Al terminar el turno de un jugador, el DM puede gastar una acción legendaria de cada jefe que le quede.

export const tirarD6 = () => 1 + Math.floor(Math.random() * 6);

// Empieza el turno de estas fichas: devuelve los usos nuevos y las recargas tiradas (para la crónica)
export function reponerAlEmpezar(usosNpd = {}, empiezan = [], d6 = tirarD6) {
  let cambio = false;
  const nuevos = { ...usosNpd };
  const recargas = [];
  for (const id of empiezan) {
    const u = nuevos[id];
    if (!u) continue;
    const v = { ...u };
    if (v.leg) { v.leg = 0; cambio = true; }
    Object.keys(v).filter((k) => k.startsWith('rec:') && Number(v[k]) > 0).forEach((k) => {
      const min = Number(v[k]); const d = d6();
      const ok = d >= min;
      recargas.push({ id, accion: k.slice(4), d, min, ok });
      if (ok) v[k] = 0;
      cambio = true;
    });
    nuevos[id] = v;
  }
  return { usosNpd: cambio ? nuevos : usosNpd, recargas };
}

// Jefes que todavía pueden usar una acción legendaria esta ronda (vivos, en el mapa, fuera de su turno)
export function legendariasPendientes(npds = [], fichaDe = () => null, usosNpd = {}, enTurno = new Set()) {
  return npds.map((p) => {
    if (p.datos?.caido || enTurno.has(p.id)) return null;
    const f = fichaDe(p);
    if (!f?.leg?.length) return null;
    const max = Number(f.legUsos) || 3;
    const quedan = max - (Number(usosNpd[p.id]?.leg) || 0);
    return quedan > 0 ? { id: p.id, nombre: p.datos?.nombre || f.n, quedan, max, opciones: f.leg.map((a) => { const m = /costs?\s*(\d)|cuesta\s*(\d)/i.exec(`${a.n} ${a.t || ''}`); return { n: a.n, t: a.t, coste: Number(m?.[1] || m?.[2]) || 1 }; }) } : null;
  }).filter(Boolean);
}
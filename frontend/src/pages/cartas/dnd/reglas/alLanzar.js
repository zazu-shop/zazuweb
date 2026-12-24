// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\alLanzar.js
// Lo que hace un conjuro del club al lanzarlo, para que el modo mazo y la mesa lo apliquen solos.
// Se guarda en el conjuro (campo alLanzar) y llega desde la biblioteca:
//   temp, tempNivel        PG temporales (y cuántos más por cada nivel de espacio por encima del suyo)
//   terminaSinTemp         el efecto termina cuando te quedas sin esos PG temporales
//   vel                    pies que suma a tu velocidad
//   ventSalv: ['FUE']      ventaja en esas salvaciones
//   resist: ['fuego']      resistencias tuyas mientras dura
//   extra: { dmg, nivel, tipo, cuando }   daño extra al impactar (Extras al impactar), dado extra por nivel
//   zona: { desvDistancia, resist, nivelPies }   el área queda puesta en la mesa (emanación que te sigue o zona
//                          fija): desventaja a distancia contra quien está dentro (salvo tus aliados) y
//                          resistencias para todos los de dentro; crece nivelPies por cada nivel por encima
//   invoca: { nombre, casillas, sigue, cobertura, dano, nivel, tipo, salva, cond, mitad }
//                          una criatura o enjambre en el mapa: se mueve contigo (sigue = pies), te da cobertura
//                          (+CA) a 5 pies y muerde a los enemigos que entran en su espacio o empiezan su turno al lado

const CAR = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
const num = (v, max = 999) => Math.max(0, Math.min(max, Math.trunc(Number(v) || 0)));
const txt = (v, n = 30) => String(v ?? '').replace(/<[^>]*>/g, '').trim().slice(0, n);
const dados = (v) => (/^\d*d\d+([+-]\d+)?$/i.test(String(v || '').replace(/\s+/g, '')) ? String(v).replace(/\s+/g, '').toLowerCase() : '');
const lista = (v, n = 6) => (Array.isArray(v) ? v : String(v || '').split(/[,;]/)).map((x) => txt(x).toLowerCase()).filter(Boolean).slice(0, n);

/** Deja solo lo que el motor entiende (para guardar o importar). null si no queda nada. */
export function limpiarAlLanzar(a) {
  if (!a || typeof a !== 'object') return null;
  const o = {};
  if (num(a.temp)) { o.temp = num(a.temp); if (num(a.tempNivel)) o.tempNivel = num(a.tempNivel); if (a.terminaSinTemp) o.terminaSinTemp = true; }
  if (num(a.vel, 120)) o.vel = num(a.vel, 120);
  const vs = (Array.isArray(a.ventSalv) ? a.ventSalv : []).map((x) => String(x).toUpperCase()).filter((x) => CAR.includes(x));
  if (vs.length) o.ventSalv = [...new Set(vs)];
  const rs = lista(a.resist); if (rs.length) o.resist = rs;
  if (a.extra && dados(a.extra.dmg)) {
    o.extra = { dmg: dados(a.extra.dmg), ...(dados(a.extra.nivel) ? { nivel: dados(a.extra.nivel) } : {}), tipo: txt(a.extra.tipo), cuando: txt(a.extra.cuando, 40) || '1 vez por ronda' };
  }
  if (a.zona && typeof a.zona === 'object') {
    const z = { ...(a.zona.desvDistancia ? { desvDistancia: true } : {}), ...(lista(a.zona.resist).length ? { resist: lista(a.zona.resist) } : {}), ...(num(a.zona.nivelPies, 60) ? { nivelPies: num(a.zona.nivelPies, 60) } : {}) };
    if (z.desvDistancia || z.resist) o.zona = z;
  }
  if (a.invoca && typeof a.invoca === 'object') {
    const i = a.invoca;
    o.invoca = {
      nombre: txt(i.nombre, 40) || 'Invocación', casillas: Math.max(1, Math.min(4, num(i.casillas) || 1)), sigue: num(i.sigue, 120),
      ...(num(i.cobertura, 5) ? { cobertura: num(i.cobertura, 5) } : {}),
      ...(dados(i.dano) ? { dano: dados(i.dano), ...(dados(i.nivel) ? { nivel: dados(i.nivel) } : {}), tipo: txt(i.tipo), salva: CAR.includes(String(i.salva).toUpperCase()) ? String(i.salva).toUpperCase() : 'DES', ...(i.cond ? { cond: txt(i.cond).toLowerCase() } : {}), mitad: i.mitad !== false } : {}),
    };
  }
  return Object.keys(o).length ? o : null;
}

/** «2d6» + n × «1d6» → «4d6» (mismo dado); con dados distintos, «2d6+1d8». */
export function sumarDados(base, extra, n) {
  if (!n || !extra) return base;
  const b = String(base).match(/^(\d*)d(\d+)(.*)$/i); const e = String(extra).match(/^(\d*)d(\d+)$/i);
  if (b && e && b[2] === e[2]) return `${(Number(b[1]) || 1) + (Number(e[1]) || 1) * n}d${b[2]}${b[3] || ''}`;
  return [base, ...Array.from({ length: n }, () => extra)].join('+');
}

/** Valores a un nivel de espacio: n = niveles por encima del nivel del conjuro. */
export function alNivel(a, n = 0) {
  if (!a) return null;
  n = Math.max(0, Math.trunc(n) || 0);
  return {
    ...a,
    ...(a.temp ? { temp: a.temp + (a.tempNivel || 0) * n } : {}),
    ...(a.extra ? { extra: { ...a.extra, dmg: sumarDados(a.extra.dmg, a.extra.nivel, n) } } : {}),
    ...(a.invoca?.dano ? { invoca: { ...a.invoca, dano: sumarDados(a.invoca.dano, a.invoca.nivel, n) } } : {}),
    ...(a.zona ? { zona: { ...a.zona, masPies: (a.zona.nivelPies || 0) * n } } : {}),
  };
}

const NOM = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };
const y = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : l[0] || '');

/** Líneas cortas de lo que hace (para la lista de Efectos del modo mazo y el editor). */
export function textoAlLanzar(a) {
  if (!a) return [];
  const l = [];
  if (a.temp) l.push(`<b>${a.temp} PG temporales</b>${a.terminaSinTemp ? ' (termina si los pierdes)' : ''}`);
  if (a.vel) l.push(`<b>+${a.vel} pies</b> de velocidad`);
  if (a.ventSalv?.length) l.push(`<b>Ventaja</b> en salvaciones de ${y(a.ventSalv.map((x) => NOM[x] || x))}`);
  if (a.resist?.length) l.push(`<b>Resistencia</b> a ${y(a.resist)}`);
  if (a.extra) l.push(`<b>+${a.extra.dmg}${a.extra.tipo ? ` ${a.extra.tipo}` : ''}</b> al impactar (${a.extra.cuando})`);
  if (a.zona) l.push([a.zona.desvDistancia ? '<b>Desventaja</b> a distancia contra quien está dentro (salvo tus aliados)' : '', a.zona.resist?.length ? `todos dentro tienen <b>resistencia</b> a ${y(a.zona.resist)}` : ''].filter(Boolean).join(' · '));
  if (a.invoca) {
    const i = a.invoca;
    l.push(`<b>${i.nombre}</b> en el mapa${i.sigue ? `: lo mueves ${i.sigue} pies al moverte` : ''}${i.cobertura ? ` · +${i.cobertura} CA (cobertura) a 5 pies de él` : ''}`);
    if (i.dano) l.push(`Al entrar en su espacio o empezar el turno a 5 pies: salvación de ${NOM[i.salva] || i.salva}, <b>${i.dano}${i.tipo ? ` ${i.tipo}` : ''}</b>${i.mitad ? ' (mitad si la supera)' : ''}${i.cond ? ` y ${i.cond}` : ''}`);
  }
  return l;
}

/** Efecto que queda sobre ti al lanzarlo (va a «buffs» del modo mazo). null si no deja nada encima. */
export function buffDeConjuro(c, a, n = 0) {
  const v = alNivel(a, n);
  if (!v) return null;
  const sobreTi = v.vel || v.ventSalv?.length || v.resist?.length || v.extra || v.terminaSinTemp || v.zona || v.invoca;
  if (!sobreTi) return null;
  return {
    key: c.key, name: c.name, conc: !!c.conc, dur: String(c.left || '').split(' · ').slice(-1)[0] || '',
    ...(v.vel ? { vel: v.vel } : {}), ...(v.ventSalv?.length ? { ventSalv: v.ventSalv } : {}), ...(v.resist?.length ? { resist: v.resist } : {}),
    ...(v.extra ? { extra: v.extra } : {}), ...(v.terminaSinTemp ? { terminaSinTemp: true } : {}),
    lineas: textoAlLanzar(v).filter((t) => !/PG temporales/.test(t)),
  };
}

/** Tirada de «Extras al impactar» de un efecto activo (Bolster from Death: +2d6 necrótico 1 vez por ronda). */
export const tiradaExtraDe = (b) => (b?.extra ? { key: `buff-${b.key}`, grupo: 'Extras al impactar', name: b.name, hit: b.extra.cuando, dmg: `+${b.extra.dmg}`, tipo: b.extra.tipo || '', nota: 'mientras dure el conjuro' } : null);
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
export function alNivel(a, n = 0, nivelAbs = 0) {
  if (!a) return null;
  n = Math.max(0, Math.trunc(n) || 0);
  // porNivel: valores fijos desde un nivel de espacio (Arma Mágica: +2 con espacio de nivel 4, +3 con el de 6)
  const fijo = Object.entries(a.porNivel || {}).filter(([k]) => nivelAbs >= Number(k)).sort((x, y) => Number(x[0]) - Number(y[0])).pop()?.[1] || {};
  return {
    ...a, ...fijo,
    ...(a.hpMax ? { hpMax: a.hpMax + (a.hpMaxNivel || 0) * n } : {}),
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
  if (a.tempTurno) l.push(`<b>${a.tempTurno} PG temporales</b> al inicio de cada uno de tus turnos`);
  if (a.hpMax) l.push(`<b>+${a.hpMax} PG máximos</b> (y actuales)`);
  if (a.atqArma || a.danoArma) l.push(`<b>+${a.atqArma || 0}</b> al ataque${a.danoArma ? ` y <b>+${a.danoArma}</b> al daño` : ''} con armas (ya sumado)`);
  if (a.ventAtq) l.push('<b>Ventaja</b> en tus tiradas de ataque');
  if (a.ventPrueba?.length) l.push(`<b>Ventaja</b> en pruebas de ${y(a.ventPrueba.map((x) => NOM[x] || x))}`);
  if (a.inmune?.length) l.push(`<b>Inmune</b> a ${y(a.inmune)}`);
  (a.notas || []).forEach((t) => l.push(t));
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
  const v = alNivel(a, n, (c.spellLevel || 0) + n);
  if (!v) return null;
  const sobreTi = v.vel || v.ventSalv?.length || v.resist?.length || v.extra || v.terminaSinTemp || v.zona || v.invoca
    || v.atqArma || v.danoArma || v.ventAtq || v.ventPrueba?.length || v.hpMax || v.tempTurno || v.notas?.length || v.inmune?.length || v.hastaTurno || v.shillelagh;
  if (!sobreTi) return null;
  return {
    key: c.key, name: c.name, conc: !!c.conc, dur: String(c.left || '').split(' · ').slice(-1)[0] || '',
    ...(v.vel ? { vel: v.vel } : {}), ...(v.ventSalv?.length ? { ventSalv: v.ventSalv } : {}), ...(v.resist?.length ? { resist: v.resist } : {}),
    ...(v.extra ? { extra: v.extra } : {}), ...(v.terminaSinTemp ? { terminaSinTemp: true } : {}),
    ...(v.atqArma ? { atqArma: v.atqArma } : {}), ...(v.danoArma ? { danoArma: v.danoArma } : {}), ...(v.ventAtq ? { ventAtq: true } : {}),
    ...(v.ventPrueba?.length ? { ventPrueba: v.ventPrueba } : {}), ...(v.hpMax ? { hpMax: v.hpMax } : {}), ...(v.tempTurno ? { tempTurno: v.tempTurno } : {}),
    ...(v.hastaTurno ? { hastaTurno: true } : {}), ...(v.shillelagh ? { shillelagh: true } : {}),
    lineas: textoAlLanzar(v).filter((t) => !/PG temporales<\/b>(?! al inicio)/.test(t)),
  };
}

/** Tirada de «Extras al impactar» de un efecto activo (Bolster from Death: +2d6 necrótico 1 vez por ronda). */
export const tiradaExtraDe = (b) => (b?.extra ? { key: `buff-${b.key}`, grupo: 'Extras al impactar', name: b.name, hit: b.extra.cuando, dmg: `+${b.extra.dmg}`, tipo: b.extra.tipo || '', nota: 'mientras dure el conjuro' } : null);

// ---------- Conjuros del Manual del Jugador que dejan un efecto sobre quien los recibe.
// Mismo formato que alLanzar (el modo mazo los aplica igual). aliado: se pregunta si va sobre ti o sobre otro.
// tempDados: PG temporales que se tiran al lanzarlo · tempTurno: 'castMod' = tu modificador de aptitud mágica
// hastaTurno: termina al empezar tu próximo turno · notas: lo que no se calcula solo (se ve en Efectos)
const BPS = ['contundente', 'cortante', 'perforante'];
const TODAS = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
export const ALLANZAR_PHB = {
  escudo: { hastaTurno: true },
  shillelagh: { shillelagh: true, notas: ['Garrote o bastón: ataque y daño con tu aptitud mágica; dado d8 (d10 en nv 5, d12 en 11, 2d6 en 17)', 'Termina si sueltas el arma o lo vuelves a lanzar'] },
  acelerar: { ventSalv: ['DES'], velDoble: true, notas: ['Una acción extra cada turno (solo Atacar con un ataque, Correr, Destrabarse, Esconderse o Usar un objeto)', 'Al terminar: Incapacitado hasta el final de tu próximo turno'] },
  'favor-divino': { extra: { dmg: '1d4', tipo: 'radiante', cuando: 'cada impacto con arma' } },
  heroismo: { aliado: true, tempTurno: 'castMod', inmune: ['Asustado'] },
  ayuda: { aliado: true, hpMax: 5, hpMaxNivel: 5 },
  // Festín de Héroes: +2d10 PG máximos (y actuales) por 24 h; se tiran al lanzarlo (hpMaxDados)
  'festin-heroes': { aliado: true, hpMaxDados: '2d10', inmune: ['Envenenado', 'Asustado'], ventSalv: ['SAB'] },
  'falsa-vida': { tempDados: '2d4+4', tempNivel: 5 },
  'zancada-prodigiosa': { aliado: true, vel: 10 },
  'retirada-expeditiva': { notas: ['Puedes <b>Correr</b> como Acción Adicional mientras dure'] },
  saltar: { aliado: true, notas: ['Una vez en cada turno, saltas hasta <b>30 pies</b> gastando 10 de movimiento'] },
  desplazamiento: { notas: ['Los ataques contra ti tienen <b>Desventaja</b> (salvo de quien no depende de la vista)'] },
  'piel-piedra': { aliado: true, resist: BPS },
  'arma-magica': { aliado: true, atqArma: 1, danoArma: 1, porNivel: { 4: { atqArma: 2, danoArma: 2 }, 6: { atqArma: 3, danoArma: 3 } } },
  'arma-elemental': { aliado: true, atqArma: 1, extra: { dmg: '1d4', tipo: 'elemental (elige)', cuando: 'cada impacto con el arma' }, porNivel: { 5: { atqArma: 2, extra: { dmg: '2d4', tipo: 'elemental (elige)', cuando: 'cada impacto con el arma' } }, 7: { atqArma: 3, extra: { dmg: '3d4', tipo: 'elemental (elige)', cuando: 'cada impacto con el arma' } } } },
  'agrandar-reducir': { aliado: true, ventSalv: ['FUE'], ventPrueba: ['FUE'], extra: { dmg: '1d4', tipo: '', cuando: 'cada impacto con arma (agrandado)' }, notas: ['Si es Reducir: Desventaja en FUE y −1d4 al daño con armas'] },
  'manto-cruzado': { extra: { dmg: '1d4', tipo: 'radiante', cuando: 'cada impacto con arma (tú y aliados a 30 pies)' } },
  'mortaja-espiritual': { extra: { dmg: '1d8', tipo: 'radiante, necrótico o frío', cuando: 'cada impacto a 10 pies' }, porNivel: { 5: { extra: { dmg: '2d8', tipo: 'radiante, necrótico o frío', cuando: 'cada impacto a 10 pies' } }, 7: { extra: { dmg: '3d8', tipo: 'radiante, necrótico o frío', cuando: 'cada impacto a 10 pies' } }, 9: { extra: { dmg: '4d8', tipo: 'radiante, necrótico o frío', cuando: 'cada impacto a 10 pies' } } }, notas: ['Quien recibe ese daño no recupera PG hasta tu próximo turno'] },
  volar: { aliado: true, notas: ['Velocidad de <b>vuelo 60 pies</b>'] },
  'proteccion-bien-mal': { aliado: true, notas: ['Aberraciones, celestiales, elementales, feéricos, infernales y muertos vivientes te atacan con <b>Desventaja</b>', 'No te pueden hechizar, asustar ni poseer esos tipos'] },
  'custodia-muerte': { aliado: true, notas: ['La primera vez que fueras a caer a 0 PG, quedas en <b>1 PG</b> y el conjuro termina'] },
  'libertad-movimiento': { aliado: true, notas: ['El terreno difícil no te frena, la magia no te paraliza ni te apresa', 'Escapar de un agarre o de esposas te cuesta 5 pies de movimiento'] },
  'escudo-fuego': { notas: ['Escudo cálido: <b>Resistencia al frío</b> · escudo frío: <b>Resistencia al fuego</b>', 'Quien te pega cuerpo a cuerpo recibe <b>2d8</b> de fuego o de frío'] },
  'invisibilidad-mayor': { aliado: true, ventAtq: true, notas: ['Los ataques contra ti tienen <b>Desventaja</b> si no te ven'] },
  'faro-esperanza': { aliado: true, ventSalv: ['SAB'], notas: ['Ventaja en salvaciones contra muerte', 'Las curaciones que recibes dan el <b>máximo</b> de sus dados'] },
  'aura-sagrada': { aliado: true, ventSalv: TODAS, notas: ['Los ataques contra ti tienen <b>Desventaja</b>', 'Si un infernal o muerto viviente te acierta cuerpo a cuerpo, salvación de CON o queda Cegado'] },
  presciencia: { aliado: true, ventAtq: true, ventSalv: TODAS, ventPrueba: TODAS, notas: ['Los ataques contra ti tienen <b>Desventaja</b>'] },
  'pasar-sin-rastro': { notas: ['Tú y los aliados a 30 pies tienen <b>+10 a Sigilo</b> y no dejan rastro'] },
  santuario: { aliado: true, notas: ['Quien quiera atacarte o afectarte con un conjuro debe superar una salvación de SAB o elegir otro objetivo', 'Termina si atacas, lanzas un conjuro que afecta a un enemigo o haces daño'] },
};

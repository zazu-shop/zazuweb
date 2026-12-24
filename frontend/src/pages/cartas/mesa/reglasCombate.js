// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\reglasCombate.js
// Combate en la mesa con las reglas del modo mazo: a quién puedes apuntar (lo que tu personaje ve), distancia,
// cobertura, ventaja y desventaja (flanqueo, ataques por la espalda, estados del objetivo, atacar a distancia con
// un enemigo pegado, alcance largo) y la economía del turno (acción, acción adicional, reacción, ataques).
import { hostiles, rangoPies } from './reglasMesa';
import { distanciaT, tienePosT, coberturaT, casillasVisiblesT, luzDe, radioLuz, ocupa, claveTurno } from './reglasTablero';
import { nieblaContra, coberturaInvoca, mejorCobertura } from './invocaciones';

const NOMBRE_COND = { cegado: 'Cegado', paralizado: 'Paralizado', aturdido: 'Aturdido', inconsciente: 'Inconsciente', apresado: 'Apresado', petrificado: 'Petrificado', derribado: 'Derribado', invisible: 'Invisible' };
export const fueraDeJuego = (p) => !!p?.datos?.caido || (p?.datos?.condiciones || []).some((c) => ['inconsciente', 'incapacitado', 'paralizado', 'aturdido', 'petrificado'].includes(c));

// Lo que mi personaje puede elegir como objetivo: mismo piso, visible y no oculto
export function objetivosDe({ yo, participantes, estado, nivelDe, flanqueados = new Set() }) {
  if (!yo || !tienePosT(yo)) return [];
  const nv = nivelDe(yo.pos.tn);
  if (!nv) return [];
  const vistas = estado.sinNiebla ? null : casillasVisiblesT(nv, yo, { radio: radioLuz(luzDe(nv, estado.hora)), diagonales: nv.diagonales || 'normal' });
  const pegado = participantes.some((o) => o.id !== yo.id && hostiles(yo.lado, o.lado) && !o.oculto && !fueraDeJuego(o) && !(o.datos?.condiciones || []).includes('cegado') && tienePosT(o) && o.pos.tn === yo.pos.tn && (distanciaT(yo, o)?.pies ?? 99) <= 5); // pegado: te ve y puede actuar
  return participantes
    .filter((p) => p.id !== yo.id && !p.oculto && tienePosT(p) && p.pos.tn === yo.pos.tn)
    // Un enemigo caído ya no es objetivo (un aliado caído sí: se le puede curar)
    .filter((p) => !(hostiles(yo.lado, p.lado) && p.datos?.caido))
    .filter((p) => !vistas || ocupa(p).some(([x, y]) => vistas.has(`${x},${y}`)))
    .map((p) => {
      const conds = p.datos?.condiciones || [];
      const foco = p.datos?.foco && p.datos.foco !== yo.id ? participantes.find((x) => x.id === p.datos.foco) : null;
      return {
        id: p.id, nombre: p.datos?.nombre || '?', lado: p.lado, hostil: hostiles(yo.lado, p.lado), caido: !!p.datos?.caido,
        pies: distanciaT(yo, p)?.pies ?? 0,
        cob: estado.sinCobertura ? null : mejorCobertura(coberturaT(nv, yo, p, participantes), coberturaInvoca(p)),
        // Dentro de una zona del club (Chilling Fog): desventaja si le disparas desde fuera de su bando
        niebla: nieblaContra(yo, p, participantes, nivelDe),
        flanqueado: !!estado.flanqueo && flanqueados.has(p.id),
        espalda: !!estado.espalda && !!foco && !p.datos?.caido, focoNombre: foco?.datos?.nombre || '',
        conds, pegado,
      };
    })
    .sort((a, b) => (b.hostil - a.hostil) || a.pies - b.pies);
}

// Alcance de una carta: { pies, largo, distancia } (distancia = arma a distancia o conjuro de más de 5 pies)
export function alcanceCarta(c) {
  const r = rangoPies(c?.rango, { arma: c?.kind === 'weapon' });
  if (!r || r.personal) return { pies: 5, largo: 0, distancia: false, toque: true };
  return { pies: Math.max(5, r.pies), largo: r.largo || 0, distancia: r.pies > 10 };
}

// Ventaja o desventaja de un ataque contra ese objetivo, con los motivos
export function modoAtaque(obj, alc) {
  const pro = []; const contra = [];
  if (!obj) return { modo: 'normal', pro, contra, llega: 'si' };
  const llega = obj.pies <= alc.pies ? 'si' : alc.largo && obj.pies <= alc.largo ? 'largo' : 'no';
  // Sin tirada de ataque (conjuro de salvación) no hay ventaja ni desventaja del que lanza
  if (alc.ataque === false) return { modo: 'normal', pro, contra, llega };
  if (alc.distancia && obj.pegado && !alc.sinDesvPegado) contra.push('disparas con un enemigo a 5 pies');
  if (llega === 'largo') contra.push(`alcance largo (más de ${alc.pies} pies)`);
  if (alc.distancia && obj.niebla) contra.push(`está dentro de ${obj.niebla}`);
  if (!alc.distancia && obj.flanqueado) pro.push('flanqueado');
  if (obj.espalda) pro.push(`está pendiente de ${obj.focoNombre}`);
  obj.conds.forEach((c) => {
    if (c === 'derribado') (obj.pies <= 5 && !alc.distancia ? pro : contra).push('derribado');
    else if (c === 'invisible') contra.push('invisible');
    else if (NOMBRE_COND[c]) pro.push(NOMBRE_COND[c].toLowerCase());
  });
  if (obj.cob?.ca) contra.push(`${obj.cob.texto} (+${obj.cob.ca} CA)`);
  const v = pro.length > 0; const d = contra.filter((t) => !/CA\)$/.test(t)).length > 0;
  return { modo: v && !d ? 'ventaja' : d && !v ? 'desventaja' : 'normal', pro, contra, llega };
}

// Qué gasta una carta en el turno: 'a' acción, 'b' acción adicional, 'r' reacción, null nada
export function costeDe(c) {
  const t = `${c?.cost || ''} ${c?.costSub || ''}`;
  if (/^BA\b|adicional/i.test(t)) return 'b';
  if (/^1R\b|reacci/i.test(t)) return 'r';
  if (/pasiva|dote|gratis/i.test(c?.cost || '')) return null;
  return 'a';
}
export const NOMBRE_COSTE = { a: 'Acción', b: 'Acción adicional', r: 'Reacción' };

// Ataques por acción de Atacar: PJ según sus cartas (Ataque Extra), monstruos según su línea de ataque
export function ataquesPorAccionPj(cards = []) {
  const n = cards.map((c) => c.name || '').join(' | ');
  if (/tres ataques extra|three extra attacks/i.test(n)) return 4;
  if (/dos ataques extra|two extra attacks/i.test(n)) return 3;
  if (/ataque extra|extra attack/i.test(n)) return 2;
  return 1;
}
export function ataquesPorAccionNpd(secreto) {
  if (Number(secreto?.ataquesAccion) > 0) return Number(secreto.ataquesAccion);
  const atq = String(secreto?.atq || '');
  const x = /×\s*(\d)/.exec(atq);
  if (x) return Number(x[1]);
  return /multiataque/i.test(atq) ? 2 : 1;
}

// Economía del turno guardada en la ficha: vale solo para el turno en curso
export const econDe = (p, estado) => (p?.datos?.econ?.k === claveTurno(estado) ? p.datos.econ : { k: claveTurno(estado), a: 0, b: 0, at: 0 });

// ---------- Apoyo a los aliados: cartas que dan un dado extra a sus tiradas de d20
// persistente: se suma a todas sus tiradas mientras dure (Bendición); si no, a la próxima (Inspiración, Guía)
export const APOYOS = [
  { re: /^(bendici[oó]n|bless)$/i, nombre: 'Bendición', caras: 4, persistente: true, max: 3, alcance: 30, cuando: 'ataques y salvaciones' },
  { re: /inspiraci[oó]n b[aá]rdica|bardic inspiration/i, nombre: 'Inspiración Bárdica', caras: null, max: 1, alcance: 60, cuando: 'una tirada de d20' },
  // En la página el truco se llama «Orientación» (Guidance)
  { re: /^(gu[ií]a|orientaci[oó]n|guidance)$/i, nombre: 'Orientación', caras: 4, max: 1, alcance: 5, cuando: 'una prueba de característica' },
  // Resistencia (2024) ya no da un dado a la salvación: resta 1d4 al daño de un tipo (va en el texto de su carta)
];
// El dado de Inspiración Bárdica sale del texto de la carta (d6, d8, d10, d12)
export function apoyoDe(c) {
  if (!c) return null;
  const a = APOYOS.find((x) => x.re.test(String(c.name || '').trim()));
  if (!a) return null;
  const caras = a.caras || Number((/\bd(6|8|10|12)\b/i.exec(`${c.text || ''} ${c.foot || ''} ${c.costSub || ''}`) || [])[1]) || 6;
  return { ...a, caras };
}
// Curación: tirada de PG o rasgo de puntos (Imposición de Manos)
export const esCuracionPorPuntos = (c) => /imposici[oó]n de manos|lay on hands/i.test(String(c?.name || ''));
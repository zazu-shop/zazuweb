// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\recursos.js
// Reservas de clase (puntos de hechicería, puntos del monje, Canalizar Divinidad, Inspiración Bárdica,
// Forma Salvaje, dados de superioridad, Imposición de Manos) y las cartas que las gastan, recargan o convierten.
//
// · La reserva es una carta con usos (Fuente de Magia, Concentración del Monje…): sus usos SON los puntos.
// · costeDe(carta) dice qué reserva gasta otra carta y cuánto (Golpe Aturdidor → 1 punto del monje).
// · recargaDe(carta) dice qué devuelve (Metabolismo Asombroso → todos los puntos del monje).
// · conversionesDe(carta) ofrece cambiar una cosa por otra (Fuente de Magia: espacio ⇄ puntos).

const n_ = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/<[^>]+>/g, ' ').toLowerCase().replace(/\s+/g, ' ').trim();

export const RESERVAS = [
  { id: 'hechiceria', re: /^(fuente de magia|font of magic)$/, uno: 'punto de hechicería', varios: 'puntos de hechicería', corto: 'pts' },
  { id: 'monje', re: /^(concentracion del monje|monk'?s focus)$/, uno: 'punto de concentración', varios: 'puntos de concentración', corto: 'pts' },
  { id: 'canalizar', re: /^(canalizar divinidad|channel divinity)$/, uno: 'uso de Canalizar Divinidad', varios: 'usos de Canalizar Divinidad', corto: 'usos' },
  { id: 'inspiracion', re: /^(inspiracion bardica|bardic inspiration)$/, uno: 'Inspiración Bárdica', varios: 'Inspiraciones Bárdicas', corto: 'usos' },
  { id: 'forma', re: /^(forma salvaje|wild shape)$/, uno: 'uso de Forma Salvaje', varios: 'usos de Forma Salvaje', corto: 'usos' },
  { id: 'superioridad', re: /^(superioridad en combate|combat superiority)$/, uno: 'dado de superioridad', varios: 'dados de superioridad', corto: 'dados' },
  { id: 'imposicion', re: /^(imposicion de manos|lay on hands)$/, uno: 'PG de la reserva', varios: 'PG de la reserva', corto: 'PG' },
  { id: 'psionico', re: /^(poder psionico|psionic power)$/, uno: 'dado psiónico', varios: 'dados psiónicos', corto: 'dados' },
  { id: 'dioses', re: /^(guerrero de los dioses|warrior of the gods)$/, uno: 'd12 de curación', varios: 'd12 de curación', corto: 'd12' },
];
export const nombreReserva = (r, n) => (n === 1 ? r.uno : r.varios);

// { hechiceria: { def, card }, … } con las reservas que tiene este personaje
export function reservasDe(cards) {
  const out = {};
  cards.forEach((c) => {
    if (c.hidden || !c.uses) return;
    const r = RESERVAS.find((x) => x.re.test(n_(c.name)));
    if (r && !out[r.id]) out[r.id] = { def: r, card: c };
  });
  return out;
}
const esReserva = (c) => RESERVAS.some((x) => x.re.test(n_(c?.name)));

// ¿A qué reserva van los «puntos»? Hechicero o monje (si tiene los dos, lo dice el texto)
function reservaDePuntos(c, res) {
  const txt = n_(`${c.name} ${c.desc} ${c.tag || ''}`);
  if (res.hechiceria && (!res.monje || /hechicer|metamagia|sorcer/.test(txt))) return 'hechiceria';
  if (res.monje) return 'monje';
  return res.hechiceria ? 'hechiceria' : null;
}

// Coste de una carta en una reserva:
//   { reserva, n }                 gasta n al usarla
//   { reserva, min, max }          el jugador elige cuánto (Metamagia, Bastión de la Ley…)
//   { reserva, n, alternativa }    otra forma de pagarla cuando ya usaste su vez gratis (1/DL o 3 puntos)
//   { reserva, n, opcional }       se puede gastar además (Desviar Ataques: «si llega a 0, gasta 1 punto»)
export function costeDe(c, res) {
  if (!c || esReserva(c) || c.kind === 'spell' || c.kind === 'hero') return null;
  const cost = n_(c.cost); const izq = n_(c.left); const der = n_(c.right); const txt = n_(c.desc);
  const con = (reserva, extra) => (reserva && res[reserva] ? { reserva, ...extra } : null);

  // Usos propios con alternativa: «1/DL o 3 puntos», «(o 3 puntos de hechicería)», «1/DL o un dado de superioridad»
  let m = txt.match(/\bo (\d+) puntos( de hechiceria)?\b/);
  if (m && /\b1\/dl\b|\(o \d+ puntos/.test(`${izq} ${txt}`)) return con(reservaDePuntos(c, res), { n: Number(m[1]), alternativa: true });
  if (/o un dado de superioridad/.test(txt)) return con('superioridad', { n: 1, alternativa: true });
  // Dados psiónicos (Guerrero Psiónico, Cuchilla Psíquica): «1/DC o un dado», «Gasta un dado», pie «Dado»
  if (res.psionico) {
    if (/\b1\/d[lc]\b o (gasta )?un dado\b/.test(txt)) return con('psionico', { n: 1, alternativa: true });
    if (/\bgasta un dado\b/.test(txt) || izq === 'dado') return con('psionico', { n: 1 });
  }

  // Puntos fijos: «1 punto», «3 puntos»
  m = cost.match(/^(\d+) puntos?$/) || izq.match(/^(\d+) puntos?$/);
  if (m) return con(reservaDePuntos(c, res), { n: Number(m[1]) });
  // Puntos a elegir: Metamagia, Hechicería Psiónica, Revelación en la Carne, Bastión de la Ley («Gasta 1–5 puntos»)
  if (cost === 'puntos' || izq === 'puntos' || der === 'puntos') {
    const r = txt.match(/(\d+)\s*[–-]\s*(\d+) puntos/);
    return con(reservaDePuntos(c, res), { min: r ? Number(r[1]) : 1, max: r ? Number(r[2]) : 6 });
  }
  // Maniobras: «1 dado»
  if (/^1 dado$/.test(cost)) return con('superioridad', { n: 1 });
  // Canalizar Divinidad
  if (cost === 'canalizar' || /^canalizar div/.test(izq)) return con('canalizar', { n: 1 });
  // Forma Salvaje gastada por otra carta
  if ((izq === 'forma salvaje' || cost === 'forma salvaje') && /gasta (un uso de )?forma salvaje|gasta un espacio o un uso de forma salvaje/.test(txt)) return con('forma', { n: 1 });
  // Inspiración Bárdica gastada por otra carta
  if (/gasta (tu |una? )?inspiracion( bardica)?\b/.test(txt)) return con('inspiracion', { n: 1 });
  // Gasto opcional dentro del texto: «si llega a 0, gasta 1 punto», «si fallas una, gasta 1 punto»
  m = txt.match(/gasta (\d+) punto/);
  if (m) return con(reservaDePuntos(c, res), { n: Number(m[1]), opcional: true });
  return null;
}

// Cartas que devuelven parte de una reserva (gastan su propio uso)
export function recargaDe(c, res) {
  const k = n_(c?.name);
  if (/^(metabolismo asombroso|uncanny metabolism)$/.test(k) && res.monje) return { reserva: 'monje', todo: true, texto: 'recuperas todos tus puntos' };
  if (/^(restauracion hechicera|sorcerous restoration)$/.test(k) && res.hechiceria) {
    const n = Number(String(c.right || '').match(/(\d+)/)?.[1] || String(c.desc || '').match(/recuperas (\d+)/)?.[1] || 0);
    return n ? { reserva: 'hechiceria', n, texto: `recuperas ${n} puntos` } : null;
  }
  return null;
}

// Al tirar Iniciativa: Concentración Perfecta (monje 15) e Inspiración Superior (bardo 18) suben la reserva a un mínimo
export function alTirarIniciativa(cards, res) {
  const out = [];
  const tiene = (re) => cards.some((c) => !c.hidden && re.test(n_(c.name)));
  if (res.monje && tiene(/^(concentracion perfecta|perfect focus)$/)) out.push({ reserva: 'monje', minimo: 4, rasgo: 'Concentración Perfecta' });
  if (res.inspiracion && tiene(/^(inspiracion superior|superior inspiration)$/)) out.push({ reserva: 'inspiracion', minimo: 2, rasgo: 'Inspiración Superior' });
  return out;
}

// Crear espacios con puntos de hechicería (PHB 2024): coste por nivel; máximo nivel 5
export const PUNTOS_POR_ESPACIO = { 1: 2, 2: 3, 3: 5, 4: 6, 5: 7 };

// Conversiones que ofrece una carta
//   'espacio-a-puntos'  gastas un espacio y ganas tantos puntos como su nivel (Fuente de Magia)
//   'puntos-a-espacio'  pagas puntos y ganas un espacio que dura hasta el Descanso Largo (Fuente de Magia)
//   'espacio-a-uso'     gastas un espacio y recuperas un uso de la reserva (Fuente de Inspiración, Resurgimiento Salvaje)
//   'uso-a-espacio'     gastas un uso de la reserva y recuperas un espacio de nivel 1 (Resurgimiento Salvaje, 1/DL)
export function conversionesDe(c, res) {
  const k = n_(c?.name);
  if (/^(fuente de magia|font of magic)$/.test(k) && res.hechiceria) return { reserva: 'hechiceria', tipos: ['espacio-a-puntos', 'puntos-a-espacio'] };
  if (/^(fuente de inspiracion|font of inspiration)$/.test(k) && res.inspiracion) return { reserva: 'inspiracion', tipos: ['espacio-a-uso'] };
  if (/^(resurgimiento salvaje|wild resurgence)$/.test(k) && res.forma) return { reserva: 'forma', tipos: ['espacio-a-uso', 'uso-a-espacio'], soloSinUsos: true };
  return null;
}
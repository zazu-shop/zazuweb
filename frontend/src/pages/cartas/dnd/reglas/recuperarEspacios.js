// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\recuperarEspacios.js
// Rasgos que devuelven espacios de conjuro gastados (modo mazo).
// Cada uno dice qué espacios toca, cuántos niveles se pueden recuperar y hasta qué nivel.
//   tipo 'espacios' → espacios normales: se reparte un total de niveles entre los gastados
//   tipo 'pacto'    → espacios de Magia de Pacto: se recupera una cantidad

const n_ = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
// Primer número en negrita del texto («<b>3</b>» o «<b>3 niveles</b>»): ya viene calculado con el nivel del personaje
const numeroDe = (c) => Number(String(c?.desc || '').match(/<b>\s*(\d+)/)?.[1] || String(c?.right || '').match(/^(\d+)/)?.[1] || 0);

export const RECUPERAN = [
  {
    // Mago · nivel 1
    re: /^(recuperacion arcana|arcane recovery)$/,
    datos: (c) => ({ tipo: 'espacios', niveles: numeroDe(c), maxNivel: 5, cuando: 'al terminar un Descanso Corto' }),
  },
  {
    // Druida · Círculo de la Tierra
    re: /^(recuperacion natural|natural recovery)$/,
    datos: (c) => ({ tipo: 'espacios', niveles: numeroDe(c), maxNivel: 5, cuando: 'en un Descanso Corto' }),
  },
  {
    // Brujo · nivel 2 (con Maestro Sobrenatural, todos)
    re: /^(astucia magica|magical cunning)$/,
    datos: (c, { cards, pact }) => {
      const todos = cards.some((x) => /^(maestro sobrenatural|eldritch master)$/.test(n_(x.name)));
      return { tipo: 'pacto', cantidad: todos ? (pact?.n || 0) : Math.ceil((pact?.n || 0) / 2), todos, cuando: 'con 1 minuto de rito' };
    },
  },
];

// ¿Esta carta recupera espacios? Devuelve su configuración o null
export function recuperacionDe(card, ctx) {
  if (!card) return null;
  const k = n_(card.name);
  const r = RECUPERAN.find((x) => x.re.test(k));
  return r ? { ...r.datos(card, ctx), card } : null;
}

// Adivinación Experta (Adivino, nivel 6): al lanzar una Adivinación de nivel 2+ con un espacio,
// recuperas un espacio gastado de nivel menor que ese conjuro (máximo nivel 5).
export function adivinacionExperta(cards, conjuro, nivelGastado) {
  if (!conjuro || conjuro.kind !== 'spell' || !nivelGastado || nivelGastado < 2) return null;
  if (!/^adivinaci[oó]n$|^divination$/i.test(String(conjuro.school || '').trim())) return null;
  const rasgo = cards.find((x) => /^(adivinacion experta|expert divination)$/.test(n_(x.name)));
  if (!rasgo) return null;
  return { tipo: 'uno', maxNivel: Math.min(5, nivelGastado - 1), card: rasgo, cuando: `por lanzar ${conjuro.name}` };
}

// Espacios normales que se pueden recuperar ahora: [{ nivel, gastados }] (solo niveles permitidos y con algo gastado)
export function recuperables(slots, usados, maxNivel) {
  const out = [];
  for (let L = 1; L <= Math.min(maxNivel, slots.length); L++) {
    const g = Math.min(slots[L - 1], usados?.[L] || 0);
    if (g > 0) out.push({ nivel: L, gastados: g });
  }
  return out;
}

// ¿Hay algo que recuperar? (para habilitar el botón de la carta)
export function puedeRecuperar(rec, { slots, usados, pactUsed }) {
  if (!rec) return false;
  if (rec.tipo === 'pacto') return (pactUsed || 0) > 0;
  const lista = recuperables(slots, usados, rec.maxNivel);
  if (rec.tipo === 'uno') return lista.length > 0;
  return lista.some((x) => x.nivel <= rec.niveles);
}
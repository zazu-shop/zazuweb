// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\companeros.js
// Compañeros e invocaciones del modo mazo: familiar, corcel, espíritus de «Invocar…», el compañero del Señor de
// las Bestias, el vestigio del Patrón Vestigio y cualquier otra criatura que el jugador anote a mano.
// Cada definición calcula la ficha con los números del personaje (competencia, ataque de conjuro, nivel de clase
// y nivel del espacio). Lo que no está en el SRD se deja con su fórmula del libro o para completar a mano.

const fmt = (n) => (n >= 0 ? `+${n}` : `${n}`);
const sumar = (dado, n) => (n ? `${dado}${fmt(n)}` : dado);

// Formas del familiar (SRD 5.2.1; nombre del SRD → nombre en español). Las del Pacto de la Cadena van aparte.
export const FORMAS_FAMILIAR = [['Bat', 'Murciélago'], ['Cat', 'Gato'], ['Frog', 'Rana'], ['Hawk', 'Halcón'], ['Lizard', 'Lagarto'], ['Octopus', 'Pulpo'], ['Owl', 'Búho'], ['Rat', 'Rata'], ['Raven', 'Cuervo'], ['Spider', 'Araña'], ['Weasel', 'Comadreja']];
export const FORMAS_CADENA = [['Imp', 'Diablillo'], ['Pseudodragon', 'Pseudodragón'], ['Quasit', 'Quasit'], ['Skeleton', 'Esqueleto'], ['Sprite', 'Duendecillo'], ['Venomous Snake', 'Serpiente venenosa']];

// ctx: { prof, spellAtk, spellDC, mods, niveles: { clase: nivel }, nivel (total), nivelConjuro }
export const COMPANEROS = [
  {
    id: 'familiar', spell: 'encontrar-familiar', nombre: 'Familiar', srd: true,
    tipos: ['Celestial', 'Feérico', 'Infernal'],
    nota: 'Actúa en su propio turno y tira su Iniciativa. No puede atacar (salvo con el Pacto de la Cadena, usando su Reacción). Puede entregar tus conjuros de Toque a 100 pies.',
  },
  {
    id: 'corcel', spell: 'encontrar-corcel', nombre: 'Corcel de otro mundo',
    tipos: ['Celestial', 'Feérico', 'Infernal'],
    calc: (ctx, tipo) => {
      const n = ctx.nivelConjuro || 2;
      const dano = { Celestial: 'radiante', Feérico: 'psíquico', Infernal: 'necrótico' }[tipo] || 'radiante';
      const extra = { Celestial: 'Toque sanador (Acción Adicional, 1/DL): una criatura a 5 pies recupera 2d8 + ' + n + ' PG.', Feérico: 'Paso feérico (Acción Adicional, 1/DL): se teletransporta con su jinete hasta 60 pies.', Infernal: `Mirada aciaga (Acción Adicional, 1/DL): salvación de SAB CD ${ctx.spellDC} o Asustada hasta el final de tu próximo turno.` }[tipo];
      return {
        ca: 10 + n, pg: 5 + 10 * n, vel: `60 pies${n >= 4 ? ', vuelo 60' : ''}`,
        ataques: [{ n: 'Golpe de otro mundo', hit: fmt(ctx.spellAtk), dmg: sumar('1d8', n), tipo: dano }],
        rasgos: ['Comparte tu Iniciativa; mientras lo montas es una montura controlada.', 'Vínculo vital: cuando recuperas PG con un conjuro de nivel 1+, él recupera lo mismo si está a 5 pies.', extra],
      };
    },
  },
  {
    id: 'bestia', spell: 'invocar-bestia', nombre: 'Espíritu bestial', conc: true,
    tipos: ['Tierra', 'Mar', 'Aire'],
    calc: (ctx, tipo) => {
      const n = ctx.nivelConjuro || 2;
      return {
        ca: 11 + n, pg: (tipo === 'Aire' ? 20 : 30) + 5 * Math.max(0, n - 2),
        vel: { Tierra: '30 pies, trepar 30', Mar: '30 pies, nadar 30', Aire: '30 pies, vuelo 60' }[tipo],
        ataques: [{ n: 'Desgarrar', hit: fmt(ctx.spellAtk), dmg: sumar('1d8', 4 + n), tipo: 'perforante', veces: Math.floor(n / 2) }],
        rasgos: [`Ataca ${Math.floor(n / 2)} ${Math.floor(n / 2) === 1 ? 'vez' : 'veces'} por acción.`, { Tierra: 'Tierra: Ventaja en ataques si un aliado está a 5 pies del objetivo.', Mar: 'Mar: respira bajo el agua; Ventaja si un aliado está a 5 pies del objetivo.', Aire: 'Aire: no provoca ataques de oportunidad al volar fuera del alcance.' }[tipo], 'Actúa justo después de ti; si no le ordenas nada, Esquiva.'],
      };
    },
  },
  {
    id: 'primigenio', rasgo: /^(compa[nñ]ero primigenio|primal companion)$/i, nombre: 'Compañero primigenio', clase: 'explorador',
    tipos: ['Tierra', 'Mar', 'Cielo'],
    calc: (ctx, tipo) => {
      const nv = ctx.niveles?.explorador || ctx.nivel;
      const sab = ctx.mods?.SAB || 0;
      return {
        ca: 13 + sab, pg: 5 + 5 * nv,
        vel: { Tierra: '40 pies, trepar 40', Mar: '5 pies, nadar 60', Cielo: '10 pies, vuelo 60' }[tipo],
        ataques: [{ n: 'Golpe de la bestia', hit: fmt(ctx.spellAtk), dmg: sumar('1d8', 2 + sab), tipo: tipo === 'Mar' ? 'perforante o contundente' : tipo === 'Cielo' ? 'cortante' : 'perforante, cortante o contundente' }],
        rasgos: ['Actúa en tu turno. Con tu Acción Adicional le ordenas atacar (o cambias uno de tus ataques por el suyo); si no, Esquiva.', 'Suma tu competencia a sus pruebas y salvaciones.', 'Si cae, una acción de Magia y un espacio de conjuro lo traen de vuelta.'],
      };
    },
  },
  {
    id: 'vestigio', rasgo: /^(vestige companion|compa[nñ]ero (del )?vestigio|vestigio compa[nñ]ero)$/i, nombre: 'Vestigio', clase: 'brujo',
    tipos: ['Celestial', 'Infernal', 'Muerto viviente'],
    calc: (ctx, tipo) => {
      const nv = ctx.niveles?.brujo || ctx.nivel;
      const car = ctx.mods?.CAR || 0;
      const dano = { Celestial: 'radiante', Infernal: 'fuego', 'Muerto viviente': 'necrótico' }[tipo];
      const poder = { Celestial: 'Poder divino (Acción Adicional, 1/día): una criatura que toca recupera 2d8 + CAR PG y se libra de Cegado, Ensordecido o Envenenado.', Infernal: 'Poder divino (Acción Adicional, 1/día): si estáis a 60 pies, intercambiáis lugares.', 'Muerto viviente': 'Poder divino (Acción Adicional, 1/día): maldice a una criatura a 30 pies 1 minuto (Desventaja en ataques contra ti y el vestigio).' }[tipo];
      return {
        ca: 13 + car, pg: 4 + 4 * nv, vel: '5 pies, vuelo 30 (flota)',
        ataques: [{ n: 'Golpe del vestigio', hit: fmt(ctx.spellAtk), dmg: sumar('1d6', 3 + car), tipo: dano, nota: 'cuerpo a cuerpo 5 pies o a distancia 60 pies' }],
        rasgos: [`Resistencia a ${dano}; inmune a Hechizado, Asustado y Derribado.`, 'Actúa en tu turno; solo Esquiva salvo que le ordenes otra acción con una Acción Adicional. Puedes cambiar uno de tus ataques por su golpe.', poder],
      };
    },
  },
  // Espíritus de «Invocar…» del PHB 2024 (no están en el SRD): se anotan con la ficha del libro, a mano
  ...[['invocar-feerico', 'Espíritu feérico', ['Furioso', 'Alegre', 'Travieso']], ['invocar-no-muerto', 'Espíritu no muerto', ['Fantasmal', 'Pútrido', 'Esquelético']],
    ['invocar-aberracion', 'Espíritu aberrante', ['Contemplador', 'Esclavo', 'Engendro estelar']], ['invocar-constructo', 'Espíritu constructo', ['Arcilla', 'Metal', 'Piedra']],
    ['invocar-elemental', 'Espíritu elemental', ['Aire', 'Tierra', 'Fuego', 'Agua']], ['invocar-celestial', 'Espíritu celestial', ['Vengador', 'Defensor']],
    ['invocar-draconico', 'Espíritu dracónico', ['Cromático', 'Gema', 'Metálico']], ['invocar-infernal', 'Espíritu infernal', ['Demonio', 'Diablo', 'Yugoloth']],
  ].map(([spell, nombre, tipos]) => ({ id: spell, spell, nombre, tipos, conc: true, manual: true, nota: 'Copia CA, PG y ataque de la ficha del libro para este nivel de espacio; el ataque usa tu bonificador de ataque de conjuro.' })),
];

/** La definición de compañero que corresponde a una carta (conjuro por id, rasgo por nombre). */
export function companeroDe(card) {
  if (!card) return null;
  if (card.kind === 'spell') return COMPANEROS.find((x) => x.spell && x.spell === card.spellId) || null;
  return COMPANEROS.find((x) => x.rasgo && x.rasgo.test(String(card.name || '').trim())) || null;
}

/** La ficha de un familiar a partir del monstruo del SRD. */
export function fichaSrd(m, nombre) {
  if (!m) return null;
  const vel = [`${m.vel || 0} pies`, m.vuelo ? `vuelo ${m.vuelo}` : '', m.nado ? `nadar ${m.nado}` : '', m.trepar ? `trepar ${m.trepar}` : ''].filter(Boolean).join(', ');
  return {
    ca: m.ca, pg: m.pg, vel,
    ataques: (m.a || []).map(([n, bono, dmg, tipo]) => ({ n, hit: fmt(Number(bono) || 0), dmg: String(dmg), tipo })),
    rasgos: [nombre !== m.n ? `Ficha del SRD: ${m.n}${m.sent ? ` · ${m.sent}` : ''}` : m.sent || ''].filter(Boolean),
  };
}

let sec = 0;
/** Un compañero nuevo para el estado del modo mazo. */
export function nuevoCompanero(def, card, forma, tipo, ficha, nivelConjuro = 0) {
  return {
    uid: `cp${Date.now().toString(36)}${(sec++).toString(36)}`,
    key: card?.key || '', de: card?.name || '', defId: def?.id || 'manual',
    nombre: `${def?.nombre || 'Criatura'}${forma ? ` · ${forma}` : ''}`, tipo: tipo || '',
    ca: Number(ficha?.ca) || 10, pgMax: Math.max(1, Number(ficha?.pg) || 1), pg: Math.max(1, Number(ficha?.pg) || 1),
    vel: ficha?.vel || '', ataques: ficha?.ataques || [], rasgos: [...(ficha?.rasgos || []), def?.nota || ''].filter(Boolean),
    conc: !!def?.conc, nivelConjuro,
  };
}
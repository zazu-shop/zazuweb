// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\libros.js
// Libros de D&D 2024 y qué libros usa un personaje. No dependen de la temporada de la Liga (solo saben que la Liga
// no permite los «soloGeneral»), así que no se copian al crear una temporada nueva.

// Libros de D&D 2024 (para marcar de dónde sale una carta o conjuro propio). abrev = lo que se ve en la carta.
export const LIBROS = [
  { id: 'phb', name: "Player's Handbook (2024)", abrev: 'PHB' },
  { id: 'hof', name: 'Heroes of Faerún', abrev: 'HoF' },
  { id: 'abh', name: "Astarion's Book of Hungers", abrev: 'ABH' },
  { id: 'efa', name: 'Eberron: Forge of the Artificer', abrev: 'EFA' },
  { id: 'lfl', name: 'Lorwyn: First Light', abrev: 'LFL' },
  { id: 'rhw', name: 'Ravenloft: The Horrors Within', abrev: 'RHW' },
  { id: 'au', name: 'Arcana Unleashed', abrev: 'AU' },
  { id: 'wow', name: 'Dungeons & Dragons: World of Warcraft', abrev: 'WoW' },
  { id: 'ddbd', name: 'D&D Beyond Drops', abrev: 'DDB' }, // contenido digital mensual de D&D Beyond (Sorrow Knight…); el club lo permite en la Liga
  // Solo en D&D 2024 libre: la Liga no los permite (con la Liga activa no se ofrecen y lo que los use queda marcado)
  { id: '2014', name: 'Libros de 2014', abrev: '2014', soloGeneral: true },
  { id: 'otro', name: 'Otro / casero', abrev: '' },
];
// Ya no hay libros vetados en todas las partidas: lo de 2014 se permite en D&D 2024 libre y solo lo frena la Liga.
export const LIBROS_NO_PERMITIDOS = [];
// Libros solo para el DM (aventuras, lugares, monstruos): sin opciones de personaje, así que no se ofrecen para marcar.
// Se reconocen por si algo viejo los nombra.
export const LIBROS_DM = [
  { id: 'aif', name: 'Adventures in Faerûn', abrev: 'AiF' },
  // Netheril's Fall: aventura, lugares, anomalías, objetos mágicos (apéndice A) y bestiario. Sin especies, clases,
  // subclases, trasfondos, dotes ni conjuros: sus objetos los da el DM y se anotan en el Baúl.
  { id: 'nf', name: "Netheril's Fall", abrev: 'NF' },
];
// Una entrada puede ser de varios libros a la vez («abh,rhw»: el Dhampir sale en los dos). Basta con marcar uno.
export const partesLibro = (id) => String(id || '').split(',').map((x) => x.trim()).filter(Boolean);
const unLibro = (id) => LIBROS.find((l) => l.id === id) || LIBROS_DM.find((l) => l.id === id) || LIBROS_NO_PERMITIDOS.find((l) => l.id === id) || null;
export const libroDe = (id) => {
  const p = partesLibro(id);
  if (p.length < 2) return unLibro(p[0]);
  const ls = p.map(unLibro);
  if (ls.some((l) => !l)) return null;
  return { id: p.join(','), name: ls.map((l) => l.name).join(' / '), abrev: ls.map((l) => l.abrev).filter(Boolean).join('/') };
};
// ¿Está en los libros de la partida? (con uno de sus libros basta)
export const libroEn = (id, libros) => partesLibro(id).some((l) => libros?.has(l));
// Primer libro de la entrada que se puede marcar (para «Agregar ese libro»)
export const libroParaMarcar = (id) => partesLibro(id).find((l) => LIBROS.some((x) => x.id === l)) || '';
// Opciones de un selector de libro: los marcables, más el valor actual si es uno compartido
export const opcionesLibro = (actual) => (actual && !LIBROS.some((l) => l.id === actual) && libroDe(actual) ? [...LIBROS, libroDe(actual)] : LIBROS);

// Libros que ya usa un personaje (para los que se crearon antes de elegir libros: no se les oculta nada)
export function librosUsados(ch) {
  const s = new Set();
  const add = (l) => partesLibro(l).forEach((x) => { if (x !== 'phb' && LIBROS.some((y) => y.id === x)) s.add(x); });
  const mc = ch?.multiclaseOn && (ch.multiclase || []).some((x) => x?.classId === 'propia');
  if (ch?.classId === 'propia' || mc) add(ch.clasePropia?.libro);
  if (ch?.speciesId === 'propia') add(ch.especiePropia?.libro);
  if (ch?.useCustomSubclass) add(ch.customSubclass?.libro);
  if (!ch?.backgroundId) add(ch?.customBg?.libro);
  (ch?.customCards || []).forEach((c) => add(c.libro));
  (ch?.customSpells || []).forEach((c) => add(c.libro));
  return s;
}
// «PHB · ABH (Dhampir, Bloodlust)»: de qué libros salen las cartas (para que el DM lo revise)
export function librosUsadosTexto(cards, d) {
  const por = new Map();
  cards.filter((c) => c.libro && !c.hidden).forEach((c) => { if (!por.has(c.libro)) por.set(c.libro, new Set()); if (c.libro !== 'phb') por.get(c.libro).add(c.name); });
  if ([...por.keys()].every((l) => l === 'phb')) return '';
  return [...por.entries()].map(([l, n]) => `${libroDe(l)?.abrev || l}${n.size ? ` (${[...n].slice(0, 8).join(', ')}${n.size > 8 ? '…' : ''})` : ''}${d.libros && !libroEn(l, d.libros) ? ' [no está en los libros de la partida]' : ''}`).join(' · ');
}

// Libros que se pueden marcar según las reglas: con la Liga no aparecen los que solo valen en D&D 2024 libre
export const librosDelModo = (ch) => LIBROS.filter((l) => !(ch?.liga?.activa && l.soloGeneral));

// Libros de esta partida. El PHB 2024 siempre.
// · D&D 2024 libre: todos, salvo que el jugador haya elegido cuáles usa su mesa.
// · Liga: los que marcó el jugador (o los que el personaje ya usa), nunca los que la Liga no permite.
export function librosActivos(ch) {
  const liga = !!ch?.liga?.activa;
  const elegidos = Array.isArray(ch?.libros) ? ch.libros : liga ? [...librosUsados(ch)] : LIBROS.map((l) => l.id);
  return new Set(['phb', ...elegidos].filter((l) => !(liga && LIBROS.find((x) => x.id === l)?.soloGeneral)));
}

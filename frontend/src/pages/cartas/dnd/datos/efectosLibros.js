// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\efectosLibros.js
// Efectos que dan los rasgos de los libros del club aunque su entrada en la biblioteca no los traiga cargados
// (por ejemplo, «ganas competencia en una de estas habilidades»). Se suman solos al rasgo, salvo que el rasgo ya
// tenga un efecto de ese mismo tipo. Clave: nombre de la subclase o especie + nombre del rasgo, en minúsculas y sin
// espacios ni tildes (igual que las claves de detallesLibros).
const elige = (...l) => ({ t: 'hab', skill: l[0], elegir: l });
const fija = (skill) => ({ t: 'hab', skill });

export const EFECTOS_LIBRO = {
  // ---------- Subclases (HoF y AU)
  // Bladesinger: armas marciales cuerpo a cuerpo de una mano (la página habilita las marciales) y una habilidad
  bladesingertraininginwarandsong: [{ t: 'armas' }, elige('Acrobacias', 'Atletismo', 'Interpretación', 'Persuasión')],
  collegeofthemoonprimallore: [elige('Trato con Animales', 'Perspicacia', 'Medicina', 'Naturaleza', 'Percepción', 'Supervivencia')],
  knowledgedomainblessingsofknowledge: [elige('Arcanos', 'Historia', 'Naturaleza', 'Religión'), elige('Historia', 'Arcanos', 'Naturaleza', 'Religión'),
    { t: 'pericia', skill: 'Arcanos', elegir: ['Arcanos', 'Historia', 'Naturaleza', 'Religión'] }, { t: 'pericia', skill: 'Historia', elegir: ['Historia', 'Arcanos', 'Naturaleza', 'Religión'] }],
  banneretknightlyenvoy: [elige('Perspicacia', 'Intimidación', 'Interpretación', 'Persuasión')],
  oathofthenoblegeniesgeniessplendor: [{ t: 'caSinArmadura', ab: 'CAR', escudo: true }, elige('Acrobacias', 'Intimidación', 'Interpretación', 'Persuasión')],
  arcanearcherarcanearcherlore: [fija('Arcanos'), fija('Naturaleza')],
  enchanterenchantingconversationalist: [elige('Engaño', 'Intimidación', 'Persuasión')],
  // ---------- Especies (EFA, RHW y WoW)
  shifterbestialinstincts: [elige('Acrobacias', 'Atletismo', 'Intimidación', 'Supervivencia')],
  warforgedspecializeddesign: [{ t: 'hab', skill: 'Atletismo', elegir: true }],
  khoravarskillversatility: [{ t: 'hab', skill: 'Perspicacia', elegir: true }],
  lupinwerewolfinstincts: [elige('Percepción', 'Sigilo', 'Supervivencia')],
  rebornknowledgefromapastlife: [{ t: 'hab', skill: 'Historia', elegir: true }],
  'bloodelfsindoreikeensenses': [elige('Perspicacia', 'Percepción', 'Supervivencia')],
  'nightelfkaldoreikeensenses': [elige('Perspicacia', 'Percepción', 'Supervivencia')],
  'nightborneshaldoreikeensenses': [elige('Perspicacia', 'Percepción', 'Supervivencia')],
  'voidelfrendoreikeensenses': [elige('Perspicacia', 'Percepción', 'Supervivencia')],
  haranirgiftoftheworldtrees: [fija('Naturaleza'), fija('Supervivencia')],
};
export const claveLibro = (...partes) => partes.map((t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')).join('');
// Los efectos que le faltan a un rasgo (los de un tipo que el rasgo ya tiene no se repiten)
export function efectosQueFaltan(entidad, rasgo) {
  const sug = EFECTOS_LIBRO[claveLibro(entidad, rasgo?.name)] || [];
  const tiene = new Set((rasgo?.efectos || []).map((e) => e.t));
  return sug.filter((e) => !tiene.has(e.t));
}

// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\revisar.js
// Lo que le falta elegir a un personaje (para el paso «Resumen» del editor y el resumen en texto).
// Recibe el personaje y lo calculado por buildDeck (d). Cada falta es un texto corto y el paso del editor donde se arregla.
import { buildDeck, MC_REQUISITO } from './dndCalc';
import { REPETIBLES, REQUISITOS_DOTE, SPELLS } from '../datos/dndData';
import { revisarReglasClub } from './bibliotecaTipos';

// Nivel de una mejora por su clave (4, o 'guerrero:4' en multiclase)
const nivelDeClave = (k) => Number(String(k).split(':').pop()) || 0;

// El personaje tal como estaba al llegar a esa mejora: sin ella ni las de su nivel en adelante
// (así un requisito no se cumple con lo que da la propia dote ni con mejoras posteriores)
export function antesDe(ch, clave) {
  const L = nivelDeClave(clave);
  const feats = Object.fromEntries(Object.entries(ch.feats || {}).filter(([k]) => nivelDeClave(k) < L));
  try { return buildDeck({ ...ch, feats }).d; } catch { return null; }
}

// Dotes que el personaje ya tiene fuera de esa mejora (trasfondo, especie y las demás mejoras).
// Las del club se cuentan por su clave ('club:<id>')
export const dotesTomadas = (d, clave) => [d.bgInfo?.feat?.id, d.speciesFeat?.id,
  ...(d.feats || []).filter((x) => String(x.clave || x.level) !== String(clave)).map((x) => x.feat?.id || x.entry?.id)].filter(Boolean);

// La elección dentro de una dote repetible: otro tipo de daño (Adepto Elemental) u otro estilo (Estilo de Combate)
export function motivoEleccion(feat, entry, d, clave) {
  if (!feat || !entry) return '';
  const otras = (d.feats || []).filter((x) => String(x.clave || x.level) !== String(clave) && x.feat?.id === feat.id).map((x) => x.entry || {});
  if (feat.id === 'adepto-elemental' && entry.tipo && otras.some((o) => o.tipo === entry.tipo)) return `ya tienes Adepto Elemental con ${entry.tipo}: elige otro tipo de daño`;
  if (feat.id === 'estilo-combate' && entry.estilo && (entry.estilo === d.fightingStyle || otras.some((o) => o.estilo === entry.estilo))) return 'ya tienes ese estilo de combate: elige otro';
  return '';
}

// Liga (reglas 2024): al subir de nivel cambias 1 truco por nivel; el Bardo, el Hechicero y el Brujo también 1 conjuro
// por nivel; el libro del Mago no pierde conjuros. Compara con la lista guardada al llegar a su nivel (baseLiga).
export function cambiosConjurosLiga(ch, d) {
  const base = ch.baseLiga;
  if (!base || !Array.isArray(base.spells)) return '';
  const ganados = Math.max(0, (d.lvlTotal || 0) - Number(base.level || 0));
  const ahora = new Set(ch.spells || []);
  const quitados = base.spells.filter((id) => !ahora.has(id)).map((id) => SPELLS.find((x) => x.id === id)).filter(Boolean);
  const trucos = quitados.filter((x) => x.lvl === 0).length;
  const conjuros = quitados.filter((x) => x.lvl > 0).length;
  const clase = ch.classId;
  const avisos = [];
  if (trucos > ganados) avisos.push(`cambiaste ${trucos} truco${trucos > 1 ? 's' : ''} y te ${ganados === 1 ? 'toca 1' : `tocan ${ganados}`}`);
  if (clase === 'mago' && conjuros) avisos.push(`quitaste ${conjuros} conjuro${conjuros > 1 ? 's' : ''} de tu libro (el libro no pierde conjuros)`);
  else if (['bardo', 'hechicero', 'brujo'].includes(clase) && conjuros > ganados) avisos.push(`cambiaste ${conjuros} conjuro${conjuros > 1 ? 's' : ''} y te ${ganados === 1 ? 'toca 1' : `tocan ${ganados}`}`);
  return avisos.length ? `Liga: ${avisos.join('; ')} desde que llegaste al nivel ${base.level}. El DM puede pedirte que lo deshagas.` : '';
}

// Especie, clase, subclase y trasfondo propios o del club: lo que no cuadra con las reglas 2024
export function reglasPropias(ch, d) {
  const out = [];
  const poner = (que, nombre, l) => { if (l.length) out.push(`${que} «${nombre || 'propia'}» (reglas 2024): ${l.join('; ')}`); };
  if (ch.speciesId === 'propia' && ch.especiePropia) poner('Especie', ch.especiePropia.name, revisarReglasClub('especie', ch.especiePropia));
  if ((ch.classId === 'propia' || (ch.multiclase || []).some((x) => x.classId === 'propia')) && ch.clasePropia) poner('Clase', ch.clasePropia.name, revisarReglasClub('clase', ch.clasePropia));
  if (ch.useCustomSubclass && ch.customSubclass && (d.lvl || 0) >= 3) poner('Subclase', ch.customSubclass.name, revisarReglasClub('subclase', ch.customSubclass));
  if (!ch.backgroundId && ch.customBg && (ch.customBackground || ch.customBg.name)) poner('Trasfondo', ch.customBackground || ch.customBg.name, revisarReglasClub('trasfondo', ch.customBg));
  return out;
}

// Requisitos de una dote del club (cargados en la biblioteca: nivel, característica 13+, lanzar conjuros, armadura, repetible)
export const requisitoClub = (c) => (c?.requisito ? { ...c.requisito } : null);

// Por qué no se puede tomar una dote en una mejora ('' = se puede). Reglas 2024: una vez salvo «Repetible»,
// y los requisitos de característica (13+), de lanzar conjuros o de entrenamiento con armadura
export function motivoDote(feat, dAntes, tomadas, reqClub = null, nivelMejora = 0) {
  if (!feat || feat.asi) return '';
  const repetible = reqClub ? !!reqClub.repetible : REPETIBLES.has(feat.id);
  if (tomadas.includes(feat.id) && !repetible) return 'ya la tienes y no es repetible';
  const r = reqClub || REQUISITOS_DOTE[feat.id];
  if (r?.nivel && nivelMejora && nivelMejora < r.nivel) return `pide nivel ${r.nivel}+`;
  if (!r || !dAntes) return '';
  if (r.car && !r.car.some((a) => Number(dAntes.scores?.[a]) >= 13)) return `pide ${r.car.join(' o ')} 13 o más`;
  if (r.magia && !dAntes.caster && !(dAntes.lanzadores || []).length) return 'pide el rasgo de lanzar conjuros de una clase';
  if (r.estilo && !dAntes.rasgoEstilo) return 'pide el rasgo Estilo de Combate (guerrero, paladín o explorador)';
  if (r.armadura && !dAntes.armorProf?.has(r.armadura)) return r.armadura === 'escudo' ? 'pide entrenamiento con escudos' : `pide entrenamiento con armadura ${r.armadura.toLowerCase()}`;
  return '';
}

// Mejoras de característica y dotes de los niveles alcanzados: sin elegir, sin repartir el +1 o sin su conjuro
export function faltasDotes(d, ch = null) {
  const f = [];
  (d.feats || []).forEach(({ level, clave, entry, feat, etiqueta }) => {
    const donde = etiqueta || `Nivel ${level}`;
    if (!entry?.id) { f.push(`${donde}: falta elegir la mejora de característica o una dote`); return; }
    if (!feat) {
      // Dote del club: solo sus requisitos cargados y que no se repita
      const cc = ch && String(entry.id).startsWith('club:') ? (ch.customCards || []).find((c) => `club:${c.id}` === entry.id) : null;
      if (cc) { const m = motivoDote({ id: entry.id, name: cc.name }, antesDe(ch, clave || level), dotesTomadas(d, clave || level), requisitoClub(cc) || { repetible: false }, level); if (m) f.push(`${donde}: ${cc.name} no vale (${m}); elige otra`); }
      return;
    }
    if (ch && !feat.asi) { const m = motivoDote(feat, antesDe(ch, clave || level), dotesTomadas(d, clave || level)); if (m) f.push(`${donde}: ${feat.name} no vale (${m}); elige otra`); }
    const abs = (entry.abilities || []).filter(Boolean);
    if (feat.asi && !abs.length) f.push(`${donde}: la mejora de característica está sin repartir (+2 a una o +1 a dos)`);
    else if (!feat.asi && Array.isArray(feat.abil) && feat.abil.length > 1 && !abs.length) f.push(`${donde}: ${feat.name}, falta elegir el +1 (${feat.abil.join(', ')})`);
    const me = motivoEleccion(feat, entry, d, clave || level);
    if (me) f.push(`${donde}: ${feat.name}, ${me}`);
    if (feat.id === 'adepto-elemental' && !entry.tipo) f.push(`${donde}: Adepto Elemental, falta elegir el tipo de daño`);
    if (feat.id === 'estilo-combate' && !entry.estilo) f.push(`${donde}: Estilo de Combate, falta elegir el estilo`);
    if (feat.magicInitiate && !(entry.mi?.c1 && entry.mi?.c2 && entry.mi?.s1)) f.push(`${donde}: ${feat.name}, faltan sus 2 trucos y su conjuro de nivel 1`);
    if (feat.spellChoice && !entry.spell) f.push(`${donde}: ${feat.name}, falta elegir el conjuro de nivel ${feat.spellChoice.lvl}${feat.spellChoice.schools?.length ? ` (${feat.spellChoice.schools.join(' o ')})` : ''}`);
  });
  return f;
}

// Todo lo pendiente, en una lista: [texto, paso del editor]
export function pendientesDe(ch, d) {
  const p = [];
  if (d.sp?.lineages && !d.lineage) p.push(['Falta el linaje de la especie', 0]);
  if (!ch.backgroundId && !ch.customBackground && !ch.customBg?.name) p.push(['Falta el trasfondo', 0]);
  if (d.lvl >= 3 && !d.sub && !ch.useCustomSubclass) p.push(['Falta la subclase', 1]);
  (d.elecciones || []).filter((x) => x.elegidas.length < x.cuantas).forEach((x) => p.push([`${x.e.titulo}: ${x.elegidas.length} de ${x.cuantas}`, 1]));
  const sinElegir = (d.eleccionesEf || []).filter((x) => !x.valor);
  if (sinElegir.length) p.push([`Lo que dan tus rasgos y dotes: falta${sinElegir.length > 1 ? 'n' : ''} ${sinElegir.length} (${sinElegir.map((x) => x.label).join(', ')})`, 2]);
  faltasDotes(d, ch).forEach((t) => p.push([t, 2]));
  if (ch.liga?.activa && cambiosConjurosLiga(ch, d)) p.push([cambiosConjurosLiga(ch, d), 3]);
  reglasPropias(ch, d).forEach((t) => p.push([t, 0]));
  // Multiclase sin el 13 en la característica principal (de la clase inicial y de cada una añadida)
  if (d.multi) {
    const falta = (id) => (MC_REQUISITO[id] || []).filter((r) => (Array.isArray(r) ? !r.some((a) => Number(d.scores[a]) >= 13) : Number(d.scores[r]) < 13)).map((r) => (Array.isArray(r) ? r.join(' o ') : r)).join(' y ');
    d.clasesMc.forEach((x) => { const f = falta(x.classId); if (f) p.push([`Multiclase: ${x.cl.name} pide 13 en ${f}`, 1]); });
  }
  if ((d.idiomasElegidos || []).length < (d.idiomasCuantos || 0)) p.push([`Idiomas: ${(d.idiomasElegidos || []).length} de ${d.idiomasCuantos} elegidos`, 0]);
  const bgSk = d.bgInfo?.skills || [];
  const propias = (ch.skills || []).filter((x) => !bgSk.includes(x));
  if (d.skillBudget && propias.length < d.skillBudget.total) p.push([`Habilidades: ${propias.length} de ${d.skillBudget.total} elegidas`, 2]);
  if (d.expertiseBudget && [...(d.expertSkills || [])].length < d.expertiseBudget) p.push([`Pericias: ${[...d.expertSkills].length} de ${d.expertiseBudget}`, 2]);
  const cc = d.conjurosCuenta;
  if (cc) {
    if (cc.trucosElegidos < cc.trucos) p.push([`Trucos: ${cc.trucosElegidos} de ${cc.trucos}`, 3]);
    if (cc.preparadosElegidos < cc.preparados) p.push([`Conjuros preparados: ${cc.preparadosElegidos} de ${cc.preparados}`, 3]);
    if (cc.libro && cc.enLista < cc.libro) p.push([`Libro de conjuros: ${cc.enLista} de ${cc.libro}`, 3]);
  }
  return p;
}
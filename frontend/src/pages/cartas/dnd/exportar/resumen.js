// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\exportar\resumen.js
// Resumen en texto (.txt) del personaje y la lista de sus dotes (también para la ficha PDF).
import { SKILLS, SPELLS, WEAPONS } from '../datos/dndData';
import { SKILLS_EN } from '../datos/dndIngles';
import { libroDe, librosUsadosTexto } from '../datos/liga';
import { buildDeck, fmt, masteredIds, masteryCount } from '../reglas/dndCalc';
import { ventajasEnSalvaciones, lineasVentajaSalv } from '../reglas/ventajas';
import { baulTexto } from '../reglas/baul';
import { mochilaTexto } from '../reglas/mochila';
import { pendientesDe } from '../reglas/revisar';
import { limpiarHistoria } from '../reglas/historia';

// Resumen en texto plano de todo lo calculado (para comparar con la hoja de Shard, D&D Beyond, etc.)
export function resumenTexto(ch) {
  const { d, cards, rolls } = buildDeck(ch);
  const limpio = (t) => String(t || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&rarr;/g, '→').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const L = [];
  const titulo = (t) => { L.push(''); L.push(`== ${t.toUpperCase()} ==`); };
  const sub = d.lvl >= 3 ? (ch.useCustomSubclass ? ch.customSubclass?.name : d.sub?.name) : '';
  const nombres = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };

  L.push(`${ch.name}`);
  L.push(d.multi
    ? `${d.sp.name} · Nivel ${d.lvlTotal} (multiclase: ${d.clasesMc.map((x) => `${x.cl.name} ${x.level}${x.principal ? (sub ? ` · ${sub}` : '') : x.sub ? ` · ${x.sub.name}` : ''}`).join(' / ')}) · Trasfondo: ${d.bgInfo.name || '—'}`
    : `${d.sp.name} · ${d.cl.name} nivel ${d.lvl}${sub ? ` (${sub})` : ''} · Trasfondo: ${d.bgInfo.name || '—'}`);
  if (d.lineage) L.push(`${d.sp.lineageLabel || 'Linaje'}: ${d.lineage.name}`);
  const librosTxt = librosUsadosTexto(cards, d);
  if (librosTxt) L.push(`Libros: ${librosTxt}`);
  if (d.speciesFeat) L.push(`Dote de especie (Versátil): ${d.speciesFeat.name}`);
  d.elecciones.forEach(({ e, elegidas, cuantas }) => L.push(`${e.titulo}${e.unica ? '' : ` (${elegidas.length}/${cuantas})`}: ${elegidas.map((x) => x.name).join(', ') || '—'}`));
  L.push(`Exportado desde Zazu · Taller de cartas · ${new Date().toLocaleString('es')}`);
  // Lo que falta elegir: arriba, para que se vea antes de jugar
  const faltan = pendientesDe(ch, d);
  if (faltan.length) {
    titulo('Por completar');
    faltan.forEach(([t]) => L.push(`- ${t}`));
  }

  titulo('Combate');
  L.push(`CA ${d.ac} (${d.armor.name}${ch.shield ? ` + escudo${Number(ch.shieldBonus) ? ` +${ch.shieldBonus}` : ''}` : ''}${d.estilos?.has('defensa') ? ' + Defensa' : ''}${ch.acOverride !== '' && ch.acOverride != null ? ', escrita a mano' : ''})`);
  L.push(`Puntos de Golpe ${d.hp}${ch.hpOverride ? ' (escritos a mano)' : ' (calculados)'} · Dados de golpe ${d.multi ? d.clasesMc.map((x) => `${x.level}d${x.cl.hitDie}`).join(' + ') : `${d.lvl}d${d.cl.hitDie}`}`);
  L.push(`Iniciativa ${fmt(d.initiative)} · Velocidad ${d.speed} pies · Tamaño ${d.sp.size} · Competencia +${d.prof}`);
  if (d.senses.length) L.push(`Sentidos: ${d.senses.join(', ')}`);
  if (d.resist.length) L.push(`Resistencias: ${d.resist.join(', ')}`);
  if (Object.keys(d.velocidades || {}).length) L.push(`Otras velocidades: ${Object.entries(d.velocidades).map(([m, p]) => `${m} ${p} pies`).join(', ')}`);
  const herr = [d.bgInfo.tool ? `${d.bgInfo.tool} (trasfondo)` : '', ...(d.herramientasExtra || [])].filter(Boolean);
  if (herr.length) L.push(`Herramientas: ${herr.join(', ')}`);
  if (d.idiomas?.length) L.push(`Idiomas: ${d.idiomas.join(', ')}`);

  // Lo que siempre tienes (para recordarlo cuando te lanzan algo)
  const pasivas = cards.filter((c) => !c.hidden && ['species', 'class', 'subclass', 'background', 'feat', 'custom', 'liga'].includes(c.kind) && (!c.cost || c.cost === 'Pasiva'));
  if (pasivas.length) {
    titulo('Siempre activo');
    pasivas.forEach((c) => L.push(`- ${c.name}${[c.right, c.left].map(limpio).filter((x) => x && !/^siempre activo$/i.test(x)).length ? `: ${[c.right, c.left].map(limpio).filter((x) => x && !/^siempre activo$/i.test(x)).join(' · ')}` : ''}`));
  }

  titulo('Características');
  ABILITIES_ORDEN.forEach((a) => {
    const fuentes = (d.scoreSources[a] || []).map((x) => `+${x.n} ${x.label}`).join(', ');
    L.push(`${a} ${String(d.scores[a]).padStart(2)} (${fmt(d.m[a])})  base ${d.baseScores[a]}${fuentes ? ` · ${fuentes}` : ''}  — ${nombres[a]}`);
  });
  if (d.scoresDefault) L.push('¡OJO! Son los valores por defecto (15, 14, 13, 12, 10, 8): copia los de tu hoja en el paso 3.');
  L.push(`(Los números ${ch.scoresAre === 'total' ? 'se copiaron como totales de la hoja' : 'se escribieron como base sin bonos'}.)`);

  titulo('Salvaciones');
  const vSalv = ventajasEnSalvaciones(cards);
  L.push(ABILITIES_ORDEN.map((a) => `${a} ${fmt(d.m[a] + (d.saves.has(a) ? d.prof : 0) + (d.bonoSalv?.n || 0))}${d.saves.has(a) ? '*' : ''}${vSalv.porCar[a].auto.length ? ' (V)' : ''}`).join('  '));
  L.push(`(* = competente${ABILITIES_ORDEN.some((a) => vSalv.porCar[a].auto.length) ? ' · (V) = con Ventaja siempre' : ''})`);
  lineasVentajaSalv(vSalv).forEach((x) => L.push(`- ${x}`));

  titulo('Habilidades');
  SKILLS.forEach(([n, ab]) => {
    const marca = d.expertSkills.has(n) ? '**' : d.profSkills.has(n) ? '* ' : '  ';
    const origen = d.bgInfo.skills.includes(n) ? ' (trasfondo)' : '';
    L.push(`${marca} ${fmt(d.skillBonus(n)).padStart(3)} ${n} / ${SKILLS_EN[n]} (${ab})${origen}`);
  });
  L.push('(* = competente, ** = pericia)');
  L.push(`Pasivas: Percepción ${10 + d.skillBonus('Percepción')} · Perspicacia ${10 + d.skillBonus('Perspicacia')} · Investigación ${10 + d.skillBonus('Investigación')}`);

  titulo('Tiradas');
  if (masteryCount(ch.classId, d.lvl, ch)) L.push(`Maestrías (${masteryCount(ch.classId, d.lvl, ch)}): ${masteredIds(ch, d.lvl).map((id) => { const w = WEAPONS.find((x) => x.id === id) || (ch.customWeapons || []).find((x) => x.id === id) || { name: id }; return `${w.name} (${w.mastery || '—'})${ch.weapons.includes(id) || (ch.customWeapons || []).some((x) => x.id === id) ? '' : ' [no la llevas]'}`; }).join(', ') || '—'}`);
  // Sin «golpe» ni «daño» vacíos: Orientación o Escudo de Fe no tiran nada
  rolls.forEach((r) => {
    const golpe = r.hit && !/^sin tirada$/i.test(String(r.hit).trim()) ? `golpe ${r.hit}` : '';
    const dano = String(r.dmg ?? '').trim() ? `${/PG/.test(r.dmg) ? 'cura' : 'daño'} ${r.dmg}${r.tipo ? ` ${r.tipo}` : ''}` : '';
    L.push([`${r.grupo}: ${r.name}`, golpe, dano, r.nota || ''].filter(Boolean).join(' · ') + (!golpe && !dano ? ' · sin tirada (efecto)' : ''));
  });

  if (d.caster) {
    titulo('Magia');
    L.push(`Característica ${d.castAbility} · CD ${d.spellDC} · Ataque de conjuro ${fmt(d.spellAtk)}`);
    if (d.caster === 'pact') L.push(`Espacios de pacto: ${d.pactSlots}`);
    else if (d.slots.length) L.push(`Espacios: ${d.slots.map((n, i) => `nivel ${i + 1}: ${n}`).join(' · ')}`);
    if (d.conjurosCuenta) {
      const k = d.conjurosCuenta;
      L.push(`Trucos: ${k.trucosElegidos} de ${k.trucos} · Conjuros preparados: ${k.preparadosElegidos} de ${k.preparados}${k.libro ? ` · Libro de conjuros: ${k.enLista} de ${k.libro}` : ''} (sin contar los de dotes y especie)`);
    }
  }
  const conjuros = cards.filter((c) => c.kind === 'spell' && !c.sinPreparar);
  const reserva = conjurosSinPreparar(ch, d, cards);
  if (conjuros.length || reserva.length) {
    titulo('Conjuros');
    conjuros.forEach((c) => L.push(`${c.spellLevel === 0 ? 'Truco' : `Nv ${c.spellLevel}`} · ${c.name}${c.en ? ` / ${c.en}` : ''}${c.via ? ` (por ${c.via})` : ''}${c.hidden ? ' [oculta]' : ''}`));
    if (reserva.length) {
      L.push(`${reserva.titulo}:`);
      reserva.forEach((x) => L.push(`  Nv ${x.lvl} · ${x.name}${x.en ? ` / ${x.en}` : ''}${x.ritual && x.comoRitual ? ' [ritual: lo puedes lanzar sin prepararlo]' : ''}`));
    }
  }

  // Dotes de otros libros (cartas del club) elegidas como dote de origen o en una mejora
  const cartaClub = (id) => (String(id || '').startsWith('club:') ? (ch.customCards || []).find((c) => `club:${c.id}` === id) : null);
  const origenClub = !ch.backgroundId ? cartaClub(ch.customBg?.feat) : null;
  const conLibro = (c) => `${c.name}${libroDe(c.libro)?.abrev ? ` · ${libroDe(c.libro).abrev}` : ''}`;
  if (d.bgInfo.feat || origenClub || d.speciesFeat || d.feats.some((x) => x.feat || cartaClub(x.entry?.id))) {
    titulo('Dotes');
    if (d.bgInfo.feat) L.push(`Origen: ${d.bgInfo.feat.name} (trasfondo)`);
    else if (origenClub) L.push(`Origen: ${conLibro(origenClub)} (trasfondo)`);
    if (d.speciesFeat) L.push(`Origen: ${d.speciesFeat.name} (especie)`);
    d.feats.forEach(({ level, entry, etiqueta }) => { const cc = cartaClub(entry?.id); if (cc) L.push(`${etiqueta || `Nivel ${level}`}: ${conLibro(cc)}`); });
    d.feats.forEach(({ level, feat, entry, etiqueta }) => { if (feat) L.push(`${etiqueta || `Nivel ${level}`}: ${feat.name}${entry?.abilities?.filter(Boolean).length ? ` (+1 ${entry.abilities.filter(Boolean).join(', +1 ')})` : ''}${entry?.spell ? ` · conjuro ${entry.spell}` : ''}`); });
  }

  titulo('Rasgos y cartas');
  cards.filter((c) => c.kind !== 'hero' && c.kind !== 'spell').forEach((c) => {
    const usos = c.uses ? ` · usos ${c.uses.n} por ${c.uses.rest === 'DC' ? 'descanso corto' : c.uses.rest === 'T' ? 'temporada' : 'descanso largo'}${c.uses.short ? ` (recupera ${c.uses.short} en corto)` : ''}` : '';
    const pies = [c.left, c.right].map(limpio).filter(Boolean).join(' | ');
    L.push(`- ${c.name} [${c.tag || c.kind}] · ${COSTE_TXT[c.cost] || c.cost || 'Pasiva'}${usos}${c.libro && c.libro !== 'phb' ? ` · ${libroDe(c.libro)?.abrev || c.libro}${c.pagina ? ` pág. ${c.pagina}` : ''}` : ''}${c.hidden ? ' [oculta]' : ''}`);
    L.push(`    ${limpio(c.desc || c.sinTexto)}`);
    if (pies) L.push(`    (${pies})`);
  });

  const mochila = mochilaTexto(ch, d);
  if (mochila) {
    titulo('Mochila');
    L.push(`Carga: ${mochila.carga}`);
    mochila.objetos.forEach((o) => L.push(`- ${o}`));
  }
  const baul = baulTexto(ch.baul);
  if (baul) {
    titulo('Baúl');
    if (baul.xp) L.push(`Experiencia: ${baul.xp.toLocaleString('es')} XP`);
    if (baul.monedas.length) L.push(`Monedas: ${baul.monedas.join(', ')}`);
    baul.objetos.forEach((o) => L.push(`- ${o}`));
  }

  const historia = limpiarHistoria(ch.historia);
  if (historia) {
    titulo('Su historia');
    if (historia.apariencia) L.push(`Apariencia: ${historia.apariencia}`);
    if (historia.personalidad) L.push(`Personalidad: ${historia.personalidad}`);
    if (historia.texto) { if (historia.apariencia || historia.personalidad) L.push(''); L.push(historia.texto); }
  }
  const diario = (Array.isArray(ch.diario) ? ch.diario : []).filter((e) => e?.texto);
  if (diario.length) {
    titulo('Diario');
    diario.forEach((e) => { const f = new Date(e.fecha); L.push(`— ${Number.isNaN(f.getTime()) ? '' : f.toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' })}`); L.push(String(e.texto).trim()); L.push(''); });
  }

  return L.join('\n') + '\n';
}
const ABILITIES_ORDEN = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
const COSTE_TXT = { '1A': 'Acción', BA: 'Acción adicional', '1R': 'Reacción', Gratis: 'Gratis', Pasiva: 'Pasiva', '1/Turno': '1 por turno' };

// Todas las dotes del personaje, con su origen (PHB y de otros libros): para la ficha
// Conjuros de tu lista (el libro, en el mago) que hoy no llevas preparados. Solo para quien prepara tras un
// Descanso Largo (Clérigo, Druida, Paladín, Mago). Nunca repite lo que ya está en la lista principal: quedan fuera
// los trucos, los siempre preparados (de la clase, la subclase, Maestría en Conjuros, Conjuros Distintivos…),
// los que da una dote o la especie y cualquiera con el mismo nombre que un conjuro que ya tienes.
export function conjurosSinPreparar(ch, d, cards) {
  const vacio = Object.assign([], { titulo: '' });
  if (!d.preparaEnDL) return vacio;
  const norm = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const yaListados = new Set(cards.filter((c) => c.kind === 'spell' && !c.sinPreparar).flatMap((c) => [String(c.key).replace(/^spell_/, ''), norm(c.name), norm(c.en)]).filter(Boolean));
  const esMago = d.nv('mago') > 0;
  const lista = (d.poolPreparar || [])
    .filter((x) => x.lvl > 0 && !d.preparados.has(x.id) && !d.siempre.has(x.id) && !d.granted.has(x.id))
    .filter((x) => !yaListados.has(x.id) && !yaListados.has(norm(x.name)) && !(x.en && yaListados.has(norm(x.en))))
    .map((x) => ({ ...x, en: x.en || SPELLS.find((s) => s.id === x.id)?.en || '', comoRitual: esMago && x.ritual && (x.custom || (x.cls || []).includes('mago')) }))
    .sort((a, b) => a.lvl - b.lvl || a.name.localeCompare(b.name, 'es'));
  return Object.assign(lista, { titulo: esMago ? 'Libro de conjuros, sin preparar hoy' : 'En tu lista, sin preparar hoy' });
}

export function dotesDelPersonaje(ch, d) {
  const cartaClub = (id) => (String(id || '').startsWith('club:') ? (ch.customCards || []).find((c) => `club:${c.id}` === id) : null);
  const conLibro = (c) => `${c.name}${libroDe(c.libro)?.abrev ? ` · ${libroDe(c.libro).abrev}` : ''}`;
  const l = [];
  const origenClub = !ch.backgroundId ? cartaClub(ch.customBg?.feat) : null;
  if (d.bgInfo.feat) l.push(`${d.bgInfo.feat.name} (origen)`);
  else if (origenClub) l.push(`${conLibro(origenClub)} (origen)`);
  if (d.speciesFeat) l.push(`${d.speciesFeat.name} (especie)`);
  d.feats.forEach(({ level, feat, entry }) => {
    const cc = cartaClub(entry?.id);
    if (feat) l.push(`${feat.name} (nv ${level})`);
    else if (cc) l.push(`${conLibro(cc)} (nv ${level})`);
  });
  return l;
}


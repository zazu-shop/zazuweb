// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\pregenerados.js
// Personajes pregenerados (nivel 3). Solo PHB 2024 y compra de 27 puntos: sirven en D&D 2024 y en la Liga.
// Cada uno trae su rol y etiquetas para los filtros de la galería. Las puntuaciones son la BASE de la compra
// de puntos; el trasfondo suma +2/+1 (bgBonus). Los nombres e historias son propios del Taller.
import { zazuExample, newCharacter, buildDeck, masteryCount } from '../reglas/dndCalc';
import { SPELLS, BACKGROUNDS } from './dndData';
import { LIGA, prohibidoLiga } from './liga';

// Filtros de la galería (en este orden)
export const ESTILOS = [
  { id: 'cuerpo', nombre: 'Cuerpo a cuerpo' },
  { id: 'distancia', nombre: 'A distancia' },
  { id: 'tanque', nombre: 'Tanque' },
  { id: 'sigilo', nombre: 'Sigilo' },
  { id: 'magia', nombre: 'Magia' },
  { id: 'apoyo', nombre: 'Apoyo y curación' },
  { id: 'control', nombre: 'Control' },
  { id: 'social', nombre: 'Social' },
];

// libros: [] = solo el PHB marcado (el jugador suma otros libros si su mesa los usa)
const base = { scoreMethod: 'compra', scoresAre: 'base', level: 3, useCustomSubclass: false, libros: [] };

export const PREGENERADOS = [
  {
    id: 'pg-zazu', rol: 'Pícaro embaucador', dificultad: 'Media', estilos: ['sigilo', 'distancia', 'magia'],
    resumen: 'Ataca desde las sombras con Vex y Nick y se escabulle con trucos de mago.',
    // El ejemplo de siempre, ajustado a nivel 3 al crearlo
    // Como pregenerado sigue las reglas de la casa: compra de 27 puntos (DES 17, CON 15 con el trasfondo)
    // y las 4 habilidades de clase del pícaro (su hoja original traía 2)
    personaje: () => ({
      ...zazuExample(), ...base, hpOverride: '', level: 4,
      bgBonus: { mode: '2-1', plus2: 'DES', plus1: 'CON' },
      scores: { FUE: 8, DES: 15, CON: 14, INT: 13, SAB: 12, CAR: 10 },
      skills: ['Sigilo', 'Investigación', 'Juego de Manos', 'Percepción', 'Acrobacias', 'Perspicacia'],
    }),
  },
  {
    id: 'pg-brakka', rol: 'Bárbaro', dificultad: 'Fácil', estilos: ['cuerpo', 'tanque'],
    resumen: 'Entra en Furia, aguanta los golpes de todos y parte escudos con su gran hacha.',
    personaje: () => ({
      ...base, name: 'Brakka Rompemuros', speciesId: 'goliat', lineage: 'piedra', classId: 'barbaro', subclassId: 'berserker',
      backgroundId: 'soldado', bgBonus: { mode: '2-1', plus2: 'FUE', plus1: 'CON' },
      scores: { FUE: 15, DES: 13, CON: 14, INT: 8, SAB: 12, CAR: 10 },
      skills: ['Percepción', 'Supervivencia', 'Trato con Animales'],
      armorId: 'ninguna', weapons: ['gran-hacha', 'jabalina'], masteries: ['gran-hacha', 'jabalina'],
    }),
  },
  {
    id: 'pg-tadeo', rol: 'Guerrero', dificultad: 'Fácil', estilos: ['cuerpo', 'tanque'],
    resumen: 'Escudo, cota de mallas y espada: la muralla que protege al grupo y nunca se rinde.',
    personaje: () => ({
      ...base, name: 'Tadeo Escudoférreo', speciesId: 'humano', speciesFeat: 'duro-origen', classId: 'guerrero', subclassId: 'campeon',
      backgroundId: 'guardia', bgBonus: { mode: '2-1', plus2: 'FUE', plus1: 'SAB' },
      scores: { FUE: 15, DES: 10, CON: 14, INT: 8, SAB: 12, CAR: 13 },
      skills: ['Intimidación', 'Perspicacia', 'Supervivencia'], fightingStyle: 'defensa',
      armorId: 'mallas', shield: true, weapons: ['espada-larga', 'jabalina', 'ballesta-ligera'], masteries: ['espada-larga', 'jabalina', 'ballesta-ligera'],
    }),
  },
  {
    id: 'pg-ilwen', rol: 'Explorador', dificultad: 'Fácil', estilos: ['distancia', 'sigilo'],
    resumen: 'Arquera del bosque: marca a su presa y la persigue flecha tras flecha.',
    personaje: () => ({
      ...base, name: 'Ilwen Hojaverde', speciesId: 'elfo', lineage: 'silvano', classId: 'explorador', subclassId: 'cazador',
      backgroundId: 'vagabundo', bgBonus: { mode: '2-1', plus2: 'DES', plus1: 'SAB' },
      scores: { FUE: 12, DES: 15, CON: 13, INT: 10, SAB: 14, CAR: 8 },
      skills: ['Naturaleza', 'Supervivencia', 'Investigación', 'Percepción'], expertise: ['Supervivencia'], fightingStyle: 'arqueria',
      armorId: 'tachonado', weapons: ['arco-largo', 'espada-corta'], masteries: ['arco-largo', 'espada-corta'],
      spells: ['marca-cazador', 'curar-heridas', 'enmaranar', 'golpe-atrapador', 'alarma'],
    }),
  },
  {
    id: 'pg-kael', rol: 'Monje', dificultad: 'Media', estilos: ['cuerpo', 'sigilo'],
    resumen: 'Puños rápidos y Ráfaga de Golpes: se mete entre los enemigos y sale sin un rasguño.',
    personaje: () => ({
      ...base, name: 'Kael Vientofirme', speciesId: 'orco', classId: 'monje', subclassId: 'mano-abierta',
      backgroundId: 'marinero', bgBonus: { mode: '2-1', plus2: 'DES', plus1: 'SAB' },
      scores: { FUE: 12, DES: 15, CON: 13, INT: 10, SAB: 14, CAR: 8 },
      skills: ['Atletismo', 'Sigilo'],
      armorId: 'ninguna', weapons: ['lanza', 'dardo'],
    }),
  },
  {
    id: 'pg-valeria', rol: 'Paladín', dificultad: 'Media', estilos: ['cuerpo', 'tanque', 'apoyo'],
    resumen: 'Golpe Divino, aura de protección e Imposición de Manos: castiga al mal y sostiene al grupo.',
    personaje: () => ({
      ...base, name: 'Valeria Albaluz', speciesId: 'aasimar', classId: 'paladin', subclassId: 'devocion',
      backgroundId: 'noble', bgBonus: { mode: '2-1', plus2: 'FUE', plus1: 'CAR' },
      scores: { FUE: 15, DES: 10, CON: 13, INT: 8, SAB: 12, CAR: 14 },
      skills: ['Atletismo', 'Perspicacia', 'Percepción', 'Medicina', 'Intimidación'], fightingStyle: 'defensa',
      armorId: 'mallas', shield: true, weapons: ['espada-larga', 'jabalina'], masteries: ['espada-larga', 'jabalina'],
      spells: ['bendicion', 'curar-heridas', 'heroismo', 'favor-divino'],
    }),
  },
  {
    id: 'pg-mirela', rol: 'Clériga de la Vida', dificultad: 'Fácil', estilos: ['apoyo', 'tanque', 'magia'],
    resumen: 'La sanadora del grupo: cura de lejos, bendice a todos y aguanta en primera fila con armadura pesada.',
    personaje: () => ({
      ...base, name: 'Mirela Caminasol', speciesId: 'enano', classId: 'clerigo', subclassId: 'vida',
      backgroundId: 'acolito', bgBonus: { mode: '2-1', plus2: 'SAB', plus1: 'CAR' },
      bgSpells: { c1: 'luz', c2: 'taumaturgia', s1: 'santuario' },
      scores: { FUE: 13, DES: 10, CON: 14, INT: 8, SAB: 15, CAR: 12 },
      skills: ['Medicina', 'Persuasión'], choices: { ordenDivina: 'protector' },
      armorId: 'mallas', shield: true, weapons: ['maza'],
      spells: ['llama-sagrada', 'orientacion', 'palabra-radiante', 'palabra-curativa', 'rayo-guia', 'escudo-fe', 'orden-imperiosa', 'arma-espiritual', 'plegaria-curacion'],
    }),
  },
  {
    id: 'pg-tomas', rol: 'Druida de la Tierra', dificultad: 'Media', estilos: ['magia', 'control', 'apoyo'],
    resumen: 'Enreda, cura y convierte el campo de batalla en su terreno; la naturaleza pelea a su lado.',
    personaje: () => ({
      ...base, name: 'Tomás Raízhonda', speciesId: 'humano', speciesFeat: 'alerta', classId: 'druida', subclassId: 'tierra',
      backgroundId: 'granjero', bgBonus: { mode: '2-1', plus2: 'SAB', plus1: 'CON' },
      scores: { FUE: 8, DES: 13, CON: 14, INT: 12, SAB: 15, CAR: 10 },
      skills: ['Percepción', 'Medicina', 'Supervivencia'], choices: { ordenPrimigenia: 'mago', terrenoTierra: 'templado' },
      armorId: 'cuero', shield: true, weapons: ['baston', 'honda'],
      spells: ['latigo-espinas', 'producir-llama', 'enmaranar', 'palabra-curativa', 'curar-heridas', 'fuego-feerico', 'nube-niebla', 'rayo-luna'],
    }),
  },
  {
    id: 'pg-lirio', rol: 'Bardo del Conocimiento', dificultad: 'Media', estilos: ['apoyo', 'social', 'magia', 'control'],
    resumen: 'Inspira a sus aliados, corta los golpes enemigos con palabras y sabe un poco de todo.',
    personaje: () => ({
      ...base, name: 'Lirio Cantavientos', speciesId: 'mediano', classId: 'bardo', subclassId: 'conocimiento',
      backgroundId: 'artista', bgBonus: { mode: '2-1', plus2: 'CAR', plus1: 'DES' },
      scores: { FUE: 8, DES: 14, CON: 13, INT: 10, SAB: 12, CAR: 15 },
      skills: ['Persuasión', 'Engaño', 'Perspicacia', 'Arcanos', 'Historia', 'Percepción'], expertise: ['Persuasión', 'Interpretación'],
      armorId: 'cuero', weapons: ['estoque', 'ballesta-mano'],
      spells: ['burla-cruel', 'mano-mago', 'palabra-curativa', 'risa-horrible', 'dormir', 'hechizar-persona', 'heroismo', 'invisibilidad'],
    }),
  },
  {
    id: 'pg-nyx', rol: 'Hechicera dracónica', dificultad: 'Media', estilos: ['distancia', 'magia'],
    resumen: 'Fuego en las venas: lanza conjuros dos veces más rápido con Metamagia y no se queda sin poder.',
    personaje: () => ({
      ...base, name: 'Nyx Brasavelada', speciesId: 'draconido', lineage: 'rojo', classId: 'hechicero', subclassId: 'draconica',
      backgroundId: 'charlatan', bgBonus: { mode: '2-1', plus2: 'CAR', plus1: 'CON' },
      scores: { FUE: 8, DES: 13, CON: 14, INT: 10, SAB: 12, CAR: 15 },
      skills: ['Arcanos', 'Intimidación', 'Percepción', 'Persuasión', 'Perspicacia'], choices: { metamagia: ['rapido', 'gemelo'] },
      armorId: 'ninguna', weapons: ['daga', 'ballesta-ligera'],
      spells: ['descarga-fuego', 'rayo-escarcha', 'mano-mago', 'mensaje', 'proyectil-magico', 'escudo', 'manos-ardientes', 'rayo-abrasador', 'paso-brumoso', 'dormir'],
    }),
  },
  {
    id: 'pg-corvin', rol: 'Brujo infernal', dificultad: 'Media', estilos: ['distancia', 'magia'],
    resumen: 'Explosiones sobrenaturales que empujan a sus enemigos y un pacto que lo cura al derribarlos.',
    personaje: () => ({
      ...base, name: 'Corvin Tintanegra', speciesId: 'tiflin', lineage: 'infernal', classId: 'brujo', subclassId: 'infernal',
      backgroundId: 'ermitano', bgBonus: { mode: '2-1', plus2: 'CAR', plus1: 'CON' },
      scores: { FUE: 8, DES: 13, CON: 14, INT: 10, SAB: 12, CAR: 15 },
      skills: ['Engaño', 'Intimidación'], choices: { invocaciones: ['explosion-agonica', 'estallido-repulsor', 'armadura-sombras'] },
      armorId: 'cuero', weapons: ['daga', 'ballesta-ligera'],
      spells: ['estallido', 'guarda-cuchillas', 'maleficio', 'armadura-agathys', 'retirada-expeditiva', 'inmovilizar-persona'],
    }),
  },
  {
    id: 'pg-elowen', rol: 'Maga evocadora', dificultad: 'Media', estilos: ['distancia', 'magia', 'control'],
    resumen: 'Bolas de fuego en miniatura, escudos mágicos y un libro que crece con cada aventura.',
    personaje: () => ({
      ...base, name: 'Elowen Tinta', speciesId: 'gnomo', lineage: 'roca', classId: 'mago', subclassId: 'evocador',
      backgroundId: 'sabio', bgBonus: { mode: '2-1', plus2: 'INT', plus1: 'CON' },
      bgSpells: { c1: 'luz', c2: 'mensaje', s1: 'detectar-magia' },
      scores: { FUE: 8, DES: 14, CON: 13, INT: 15, SAB: 12, CAR: 10 },
      skills: ['Investigación', 'Perspicacia'], expertise: ['Arcanos'],
      armorId: 'ninguna', weapons: ['baston', 'daga'],
      spells: ['rayo-escarcha', 'descarga-fuego', 'mano-mago', 'proyectil-magico', 'escudo', 'armadura-mago', 'manos-ardientes', 'dormir', 'encontrar-familiar', 'identificar', 'ola-atronadora', 'orbe-cromatico', 'caida-pluma', 'paso-brumoso', 'rayo-abrasador'],
      prepared: ['proyectil-magico', 'escudo', 'armadura-mago', 'manos-ardientes', 'paso-brumoso', 'rayo-abrasador'],
    }),
  },
];

// Todos siguen las reglas de la casa (compra de 27 puntos, solo PHB, sin vetos de la Liga)
export const aptoLiga = () => true;

// Reglas de la casa aplicadas a cualquier pregenerado, en cualquier modo: fuera lo vetado por la Liga
// (Buenas Bayas, Púas Plateadas, Aura de Evasión, contenido de 2014…). En otra mesa se edita fácil.
function sinVetos(ch) {
  const vetado = (id) => LIGA.conjurosProhibidos.includes(id) || !!prohibidoLiga({ name: SPELLS.find((x) => x.id === id)?.name || id }, 'conjuro');
  const quitar = (l) => (Array.isArray(l) ? l.filter((id) => !vetado(id)) : l);
  return {
    ...ch,
    spells: quitar(ch.spells), prepared: quitar(ch.prepared),
    customCards: (ch.customCards || []).filter((c) => !prohibidoLiga(c, 'carta')),
    customSpells: (ch.customSpells || []).filter((c) => !prohibidoLiga(c, 'conjuro')),
  };
}

// Copia de un pregenerado como personaje nuevo (sin guardar), al nivel pedido
export function crearDesdePregenerado(p, { nivel = 3, liga = null } = {}) {
  let ch = sinVetos({ ...newCharacter(), ...p.personaje(), id: `pj_${Date.now()}`, isExample: false, pregenerado: p.id, art: { ...(p.arte || {}) } });
  if (liga) ch.liga = { ...ch.liga, ...liga, activa: true, temporada: ch.liga?.temporada || LIGA.id };
  if (nivel !== ch.level) ch = ajustarANivel(ch, nivel);
  // Idiomas: el de su especie primero y luego los más comunes (se pueden cambiar en el editor)
  if (!ch.idiomas?.length) {
    const deEspecie = { elfo: 'Élfico', enano: 'Enano', mediano: 'Mediano', gnomo: 'Gnomo', orco: 'Orco', goliat: 'Gigante', draconido: 'Dracónico', tiflin: 'Infernal', aasimar: 'Celestial' }[ch.speciesId];
    ch.idiomas = [...new Set([deEspecie, 'Élfico', 'Enano', 'Mediano', 'Gnomo', 'Goblin'].filter(Boolean))].slice(0, 4);
  }
  return ch;
}

// Baja o sube el nivel y recorta lo que ya no le toca (conjuros, habilidades, pericias, maestrías, dotes)
export function ajustarANivel(ch0, nivel) {
  let ch = { ...ch0, level: nivel, hpOverride: '' };
  ch.feats = Object.fromEntries(Object.entries(ch.feats || {}).filter(([n]) => Number(n) <= nivel));
  const nivelDe = (id) => SPELLS.find((x) => x.id === id)?.lvl ?? 99;
  const bgSk = BACKGROUNDS[ch.backgroundId]?.skills || [];
  const sinEste = (lista, quitar) => (Array.isArray(lista) ? lista.filter((id) => !quitar.includes(id)) : lista);
  for (let i = 0; i < 40; i++) {
    const { d } = buildDeck(ch);
    const cc = d.conjurosCuenta;
    const spells = [...(ch.spells || [])];
    const sinNivel = spells.filter((id) => nivelDe(id) > 0 && nivelDe(id) > (d.maxSpellLevel || 0));
    if (sinNivel.length) { ch = { ...ch, spells: spells.filter((id) => !sinNivel.includes(id)), prepared: sinEste(ch.prepared, sinNivel) }; continue; }
    if (cc && cc.trucosElegidos > cc.trucos) { const t = spells.filter((id) => nivelDe(id) === 0).pop(); ch = { ...ch, spells: spells.filter((id) => id !== t) }; continue; }
    if (cc?.libro && cc.enLista > cc.libro) { const t = spells.filter((id) => nivelDe(id) > 0).pop(); ch = { ...ch, spells: spells.filter((id) => id !== t), prepared: sinEste(ch.prepared, [t]) }; continue; }
    if (cc && cc.preparadosElegidos > cc.preparados) {
      if (Array.isArray(ch.prepared) && ch.prepared.length) ch = { ...ch, prepared: ch.prepared.slice(0, -1) };
      else { const t = spells.filter((id) => nivelDe(id) > 0).pop(); ch = { ...ch, spells: spells.filter((id) => id !== t) }; }
      continue;
    }
    // Sin lanzar conjuros todavía (Embaucador o Caballero Arcano antes del nivel 3): fuera los que no vienen de ningún lado
    if (!d.caster && !(d.lanzadores || []).length) {
      const sueltos = spells.filter((id) => !d.granted.has(id) && !d.siempre.has(id));
      if (sueltos.length) { ch = { ...ch, spells: spells.filter((id) => !sueltos.includes(id)), prepared: sinEste(ch.prepared, sueltos) }; continue; }
    }
    const propias = (ch.skills || []).filter((x) => !bgSk.includes(x));
    if (propias.length > d.skillBudget.total) { const t = propias[propias.length - 1]; ch = { ...ch, skills: ch.skills.filter((x) => x !== t), expertise: (ch.expertise || []).filter((x) => x !== t) }; continue; }
    if ((ch.expertise || []).length > d.expertiseBudget) { ch = { ...ch, expertise: ch.expertise.slice(0, d.expertiseBudget) }; continue; }
    const maxM = masteryCount(ch.classId, nivel, ch);
    if ((ch.masteries || []).length > maxM) { ch = { ...ch, masteries: ch.masteries.slice(0, maxM) }; continue; }
    break;
  }
  return ch;
}

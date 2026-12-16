// Dotes que se pueden tomar en los niveles de Mejora de Característica (4, 8, 12, 16, 19…).
// Las del SRD 5.2 más algunas populares del manual, resumidas con palabras propias.
//
// abil: características entre las que se elige el +1 (o +2/+1+1 en la mejora normal)
// spells: conjuros que otorga siempre · spellChoice: conjuro a elegir (nivel y escuelas)
// hpPerLevel: PG extra por nivel

const ALL = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
const MENTAL = ['INT', 'SAB', 'CAR'];

export const FEATS = [
  { id: 'asi', name: 'Mejora de Característica', type: 'general', abil: ALL, asi: true,
    desc: '+2 a una característica, o +1 a dos características (máximo 20).' },

  // ---- Generales (nivel 4+)
  { id: 'toque-feerico', name: 'Tocado por las Hadas', aliases: ['Toque Feérico', 'Fey Touched'], type: 'general', abil: MENTAL,
    spells: ['paso-brumoso'], spellChoice: { lvl: 1, schools: ['Adivinación', 'Encantamiento'] },
    card: { cost: 'Dote', desc: 'Aprendes <b>Paso Brumoso</b> y un conjuro de nivel 1 de Adivinación o Encantamiento. Puedes lanzar cada uno <b>1 vez gratis</b> por Descanso Largo, o con tus espacios.', left: '1 gratis c/u por DL', right: '+1 {abil}' } },
  { id: 'toque-sombrio', name: 'Tocado por las Sombras', aliases: ['Toque Sombrío', 'Shadow Touched'], type: 'general', abil: MENTAL,
    spells: ['invisibilidad'], spellChoice: { lvl: 1, schools: ['Ilusión', 'Nigromancia'] },
    card: { cost: 'Dote', desc: 'Aprendes <b>Invisibilidad</b> y un conjuro de nivel 1 de Ilusión o Nigromancia. Puedes lanzar cada uno <b>1 vez gratis</b> por Descanso Largo, o con tus espacios.', left: '1 gratis c/u por DL', right: '+1 {abil}' } },
  { id: 'lanzador-guerra', name: 'Lanzador de Guerra', type: 'general', abil: MENTAL,
    card: { cost: 'Pasiva', desc: '<b>Ventaja</b> en salvaciones de CON para mantener Concentración. Puedes lanzar un conjuro como <b>ataque de oportunidad</b> y hacer componentes somáticos con las manos ocupadas.', left: 'Concentración', right: 'Ventaja CON' } },
  { id: 'resiliente', name: 'Resiliente', type: 'general', abil: ALL, saveProf: true,
    card: { cost: 'Pasiva', desc: 'Ganas competencia en las <b>salvaciones de {abil}</b>.', left: 'Salvaciones', right: '+1 {abil}' } },
  { id: 'centinela', name: 'Centinela', type: 'general', abil: ['FUE', 'DES'],
    card: { cost: '1R', desc: 'Ataque de oportunidad si un enemigo a 5 pies se <b>Destraba</b> o ataca a otro. Si impactas con uno, su <b>velocidad queda en 0</b> este turno.', left: 'Reacción', right: 'Velocidad 0' } },
  { id: 'maestro-armas-asta', name: 'Maestro de Armas de Asta', type: 'general', abil: ['FUE', 'DES'],
    card: { cost: 'BA', desc: 'Tras atacar con bastón, lanza, guja, alabarda o pica, haces un ataque extra con el otro extremo: <b>1d4</b> contundente. Ataque de oportunidad cuando entran en tu alcance.', left: 'Tras atacar', right: '+1d4' } },
  { id: 'maestro-armas-pesadas', name: 'Maestro de Armas Pesadas', type: 'general', abil: ['FUE'],
    card: { cost: 'Pasiva', desc: 'Al impactar con un arma Pesada en la acción de Atacar, sumas <b>+{prof}</b> al daño. Tras un crítico o derribar a alguien, haces un <b>ataque extra</b> como BA.', left: 'Arma pesada', right: '+{prof} daño' } },
  { id: 'tirador-experto', name: 'Tirador Experto', type: 'general', abil: ['DES'],
    card: { cost: 'Pasiva', desc: 'Tus ataques a distancia ignoran la <b>cobertura media y tres cuartos</b>, no tienen Desventaja a largo alcance ni con enemigos a 5 pies.', left: 'A distancia', right: 'Sin penalizar' } },
  { id: 'experto-ballestas', name: 'Experto en Ballestas', type: 'general', abil: ['DES'],
    card: { cost: 'Pasiva', desc: 'Ignoras la propiedad <b>Recarga</b> de las ballestas y no tienes Desventaja con enemigos a 5 pies. Al atacar con dos armas, sumas tu mod. al daño de la ballesta ligera extra.', left: 'Ballestas', right: 'Sin recarga' } },
  { id: 'combatiente-dos-armas', name: 'Combatiente con Dos Armas', type: 'general', abil: ['FUE', 'DES'],
    card: { cost: 'BA', desc: 'Al atacar con un arma Ligera, puedes hacer un ataque extra como BA con otra arma que no sea a dos manos. Desenvainas o guardas dos armas a la vez.', left: 'Dos armas', right: 'Ataque extra' } },
  { id: 'veloz', name: 'Veloz', type: 'general', abil: ['DES', 'CON'],
    card: { cost: 'Pasiva', desc: 'Tu velocidad aumenta <b>10 pies</b>. Al Correr ignoras terreno difícil, y los ataques de oportunidad contra ti tienen <b>Desventaja</b>.', left: 'Movimiento', right: '+10 pies' } },
  { id: 'observador', name: 'Observador', type: 'general', abil: ['INT', 'SAB'],
    card: { cost: 'BA', desc: 'Ganas <b>Pericia</b> en Perspicacia, Investigación o Percepción, y puedes hacer la acción de <b>Buscar</b> como Acción Adicional.', left: 'Buscar · BA', right: 'Pericia' } },
  { id: 'experto-habilidades', name: 'Experto en Habilidades', type: 'general', abil: ALL,
    card: { cost: 'Pasiva', desc: 'Ganas competencia en <b>una habilidad</b> y <b>Pericia</b> en otra en la que ya seas competente.', left: 'Habilidades', right: '+1 {abil}' } },
  { id: 'lider-inspirador', name: 'Líder Inspirador', type: 'general', abil: ['SAB', 'CAR'],
    card: { cost: 'Gratis', desc: 'Tras un descanso, hasta 6 aliados ganan <b>{level} + mod. de {abil}</b> PG temporales.', left: 'Tras descanso', right: 'PG temp' } },
  { id: 'agarrador', name: 'Agarrador', type: 'general', abil: ['FUE', 'DES'],
    card: { cost: 'Pasiva', desc: 'Al impactar con un golpe sin armas puedes dañar y <b>agarrar</b> a la vez (1/turno). Tienes <b>Ventaja</b> en ataques contra quien tienes agarrado.', left: 'Agarre', right: 'Ventaja' } },
  { id: 'duro', name: 'Duro', type: 'general', abil: null, hpPerLevel: 2,
    card: { cost: 'Pasiva', desc: 'Tus PG máximos aumentan en <b>2 por nivel</b> (ya incluido).', left: 'PG máximos', right: '+2/nivel' } },
  { id: 'afortunado', name: 'Afortunado', type: 'general', abil: null,
    card: { cost: 'Gratis', desc: 'Tienes <b>{prof} puntos de suerte</b> por Descanso Largo: gasta uno para tener <b>Ventaja</b> en una tirada d20, o imponer Desventaja a un ataque contra ti.', left: '{prof}/DL', right: 'Ventaja' } },

  // ---- Dones épicos (nivel 19)
  { id: 'don-combate', name: 'Don de Proeza en Combate', type: 'epic', abil: ALL, max: 30,
    card: { cost: '1/Turno', desc: 'Cuando fallas un ataque, puedes <b>impactar</b> en su lugar. 1 vez por turno.', left: 'Don épico', right: 'Impacto seguro' } },
  { id: 'don-viaje', name: 'Don de Viaje Dimensional', type: 'epic', abil: ALL, max: 30,
    card: { cost: 'Gratis', desc: 'Tras usar la acción de Atacar o Magia, puedes <b>teletransportarte 30 pies</b> a un espacio que veas.', left: 'Don épico', right: '30 pies' } },
  { id: 'don-destino', name: 'Don del Destino', type: 'epic', abil: ALL, max: 30,
    card: { cost: 'Gratis', desc: 'Cuando alguien a 60 pies hace una tirada d20, puedes sumar o restar <b>2d4</b>. 1 vez por iniciativa o descanso.', left: 'Don épico', right: '±2d4' } },
  { id: 'don-recordar', name: 'Don de Recordar Conjuros', type: 'epic', abil: MENTAL, max: 30,
    card: { cost: 'Gratis', desc: 'Puedes lanzar un conjuro de nivel 1–4 <b>sin gastar el espacio</b>. 1 vez por Descanso Largo.', left: 'Don épico', right: 'Espacio gratis' } },
  { id: 'don-vision', name: 'Don de la Visión Verdadera', type: 'epic', abil: ALL, max: 30,
    card: { cost: 'Pasiva', desc: 'Tienes <b>Visión verdadera a 60 pies</b>.', left: 'Don épico', right: 'Visión verdadera' } },
  { id: 'don-irresistible', name: 'Don de Ofensiva Irresistible', type: 'epic', abil: ['FUE', 'DES'], max: 30,
    card: { cost: 'Pasiva', desc: 'Tu daño contundente, cortante y perforante <b>ignora la Resistencia</b>. Con un 20 natural, sumas tu característica mejorada al daño.', left: 'Don épico', right: 'Sin resistencias' } },
];

export const featById = (id) => FEATS.find((f) => f.id === id);

// ---------------------------------------------------------------------------
// DOTES DE ORIGEN (las da el trasfondo en nivel 1)
// magicInitiate: lista de la que se eligen 2 trucos y 1 conjuro de nivel 1
// ---------------------------------------------------------------------------
export const ORIGIN_FEATS = [
  { id: 'alerta', name: 'Alerta', initProf: true,
    card: { cost: 'Pasiva', desc: 'Sumas tu <b>bonificador de competencia (+{prof})</b> a la Iniciativa (ya incluido). Tras tirar Iniciativa puedes <b>intercambiarla</b> con un aliado voluntario.', left: 'Dote de origen', right: 'Inic. +{prof}' } },
  { id: 'artesano', name: 'Artesano',
    card: { cost: 'Pasiva', desc: 'Competencia con <b>3 herramientas de artesano</b>, <b>20% de descuento</b> en objetos no mágicos y fabricas equipo rápido durante un Descanso Largo.', left: 'Dote de origen', right: '−20% compras' } },
  { id: 'sanador', name: 'Sanador',
    card: { cost: '1A', desc: 'Con un botiquín estabilizas y curas <b>1 dado de golpe + {prof}</b> PG a una criatura. Al curar, repites los 1 de los dados.', left: 'Dote de origen', right: 'Curación' } },
  { id: 'afortunado-origen', name: 'Afortunado',
    card: { cost: 'Gratis', desc: 'Tienes <b>{prof} puntos de suerte</b> por Descanso Largo: gasta uno para tener <b>Ventaja</b> en una tirada d20, o imponer Desventaja a un ataque contra ti.', left: 'Dote de origen', right: '{prof}/DL' } },
  { id: 'iniciado-clerigo', name: 'Iniciado en la Magia (Clérigo)', magicInitiate: 'clerigo',
    card: { cost: 'Dote', desc: 'Aprendes <b>2 trucos</b> y <b>1 conjuro de nivel 1</b> de Clérigo (ya agregados). El de nivel 1 lo lanzas <b>1 vez gratis</b> por DL o con espacios.', left: 'Dote de origen', right: '1 gratis/DL' } },
  { id: 'iniciado-druida', name: 'Iniciado en la Magia (Druida)', magicInitiate: 'druida',
    card: { cost: 'Dote', desc: 'Aprendes <b>2 trucos</b> y <b>1 conjuro de nivel 1</b> de Druida (ya agregados). El de nivel 1 lo lanzas <b>1 vez gratis</b> por DL o con espacios.', left: 'Dote de origen', right: '1 gratis/DL' } },
  { id: 'iniciado-mago', name: 'Iniciado en la Magia (Mago)', magicInitiate: 'mago',
    card: { cost: 'Dote', desc: 'Aprendes <b>2 trucos</b> y <b>1 conjuro de nivel 1</b> de Mago (ya agregados). El de nivel 1 lo lanzas <b>1 vez gratis</b> por DL o con espacios.', left: 'Dote de origen', right: '1 gratis/DL' } },
  { id: 'musico', name: 'Músico',
    card: { cost: 'Gratis', desc: 'Competencia con <b>3 instrumentos</b>. Tras un descanso, tocas para dar <b>Inspiración Heroica</b> a {prof} aliados.', left: 'Dote de origen', right: 'Inspiración' } },
  { id: 'atacante-salvaje', name: 'Atacante Salvaje',
    card: { cost: '1/Turno', desc: 'Una vez por turno, al impactar con un arma, puedes <b>tirar dos veces</b> los dados de daño del arma y usar el resultado que prefieras.', left: 'Dote de origen', right: 'Mejor de 2' } },
  { id: 'habil', name: 'Hábil',
    card: { cost: 'Pasiva', desc: 'Ganas competencia en <b>3 habilidades o herramientas</b> de tu elección (márcalas en el paso 3).', left: 'Dote de origen', right: '+3 comp.' } },
  { id: 'pendenciero', name: 'Pendenciero',
    card: { cost: 'Pasiva', desc: 'Tus golpes sin armas hacen <b>1d4 + FUE</b>. Repites los 1 en el daño sin armas, y al impactar puedes <b>empujar 5 pies</b> una vez por turno.', left: 'Dote de origen', right: '1d4+FUE' } },
  { id: 'duro-origen', name: 'Duro', hpPerLevel: 2,
    card: { cost: 'Pasiva', desc: 'Tus PG máximos aumentan en <b>2 por nivel</b> (ya incluido).', left: 'Dote de origen', right: '+2/nivel' } },
];

export const originFeatById = (id) => ORIGIN_FEATS.find((f) => f.id === id);
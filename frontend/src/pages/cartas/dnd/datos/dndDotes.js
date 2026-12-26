// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\dndDotes.js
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

  // ---- Estilo de combate (reglas 2024): para quien ya tiene el rasgo Estilo de Combate. Se repite con otro estilo.
  { id: 'estilo-combate', name: 'Estilo de Combate', type: 'estilo', abil: null,
    card: { cost: 'Pasiva', desc: '{estilo}', left: 'Estilo de combate', right: '{estiloNombre}' } },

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
    card: { cost: '1R', desc: 'Puedes hacer un ataque de oportunidad (reacción) cuando un enemigo a 5 pies se <b>Destraba</b> o impacta a otro objetivo que no seas tú. Si impactas con un ataque de oportunidad, su <b>velocidad queda en 0</b> el resto del turno.', left: 'Reacción', right: 'Velocidad 0' } },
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
  { id: 'veloz', name: 'Veloz', type: 'general', abil: ['DES', 'CON'], speedBonus: 10,
    card: { cost: 'Pasiva', desc: 'Tu velocidad aumenta <b>10 pies</b> (ya incluido). Al Correr ignoras terreno difícil, y los ataques de oportunidad contra ti tienen <b>Desventaja</b>.', left: 'Movimiento', right: '+10 pies' } },
  { id: 'observador', name: 'Observador', type: 'general', abil: ['INT', 'SAB'],
    card: { cost: 'BA', desc: 'Ganas <b>Pericia</b> en Perspicacia, Investigación o Percepción, y puedes hacer la acción de <b>Buscar</b> como Acción Adicional.', left: 'Buscar · BA', right: 'Pericia' } },
  { id: 'experto-habilidades', name: 'Experto en Habilidades', type: 'general', abil: ALL,
    card: { cost: 'Pasiva', desc: 'Ganas competencia en <b>una habilidad</b> y <b>Pericia</b> en otra en la que ya seas competente.', left: 'Habilidades', right: '+1 {abil}' } },
  { id: 'lider-inspirador', name: 'Líder Inspirador', type: 'general', abil: ['SAB', 'CAR'],
    card: { cost: 'Gratis', desc: 'Tras un descanso, hasta 6 aliados ganan <b>{level} + mod. de {abil}</b> PG temporales.', left: 'Tras descanso', right: 'PG temp' } },
  { id: 'agarrador', name: 'Agarrador', type: 'general', abil: ['FUE', 'DES'],
    card: { cost: 'Pasiva', desc: 'Al impactar con un golpe sin armas puedes dañar y <b>agarrar</b> a la vez (1/turno). Tienes <b>Ventaja</b> en ataques contra quien tienes agarrado.', left: 'Agarre', right: 'Ventaja' } },
  { id: 'actor', name: 'Actor', type: 'general', abil: ['CAR'],
    card: { cost: 'Pasiva', desc: '<b>Ventaja</b> en Engaño e Interpretación para hacerte pasar por otro, y puedes imitar voces y sonidos (Perspicacia CD {dcCAR} para notarlo).', left: 'Disfraz', right: 'Imitar' } },
  { id: 'atleta', name: 'Atleta', type: 'general', abil: ['FUE', 'DES'],
    card: { cost: 'Pasiva', desc: 'Ganas velocidad de trepar igual a tu velocidad, te levantas con solo <b>5 pies</b> de movimiento y saltas con carrerilla de solo 5 pies.', left: 'Movimiento', right: 'Trepar' } },
  { id: 'cargador', name: 'Cargador', type: 'general', abil: ['FUE', 'DES'],
    card: { cost: 'Gratis', desc: 'Al Correr tu velocidad sube 10 pies. Si te mueves 10 pies en línea recta y luego impactas cuerpo a cuerpo: <b>+1d8</b> al daño o empujas 10 pies (1/turno).', left: 'Tras correr', right: '+1d8' } },
  { id: 'chef', name: 'Chef', type: 'general', abil: ['CON', 'SAB'],
    card: { cost: 'Gratis', desc: 'En un Descanso Corto cocinas: tú y hasta {prof4} comensales recuperan <b>1d8</b> PG extra al gastar dados de golpe. Tras un Descanso Largo preparas <b>{prof}</b> golosinas (duran 8 h): comer una es una Acción Adicional y da <b>{prof}</b> PG temporales. Competencia con utensilios de cocinero.', left: 'Descansos', right: '+1d8 PG' } },
  { id: 'aplastador', name: 'Aplastador', type: 'general', abil: ['FUE', 'CON'],
    card: { cost: '1/Turno', desc: 'Al impactar con daño contundente, mueves al objetivo <b>5 pies</b>. Con un crítico, los ataques contra él tienen Ventaja hasta tu próximo turno.', left: 'Contundente', right: 'Empujar 5' } },
  { id: 'duelista-defensivo', name: 'Duelista Defensivo', type: 'general', abil: ['DES'],
    card: { cost: '1R', desc: 'Con un arma Sutil en la mano, cuando te impactan cuerpo a cuerpo sumas <b>+{prof} a la CA</b> contra ese ataque y los demás hasta tu próximo turno.', left: 'Reacción', right: '+{prof} CA' } },
  { id: 'resistente', name: 'Resistente', type: 'general', abil: ['CON'],
    card: { cost: 'BA', desc: '<b>Ventaja</b> en las salvaciones de muerte, y como Acción Adicional gastas un dado de golpe para curarte.', left: 'Supervivencia', right: 'Curarse · BA' } },
  { id: 'adepto-elemental', name: 'Adepto Elemental', type: 'general', abil: MENTAL,
    card: { cost: 'Pasiva', desc: 'Elige ácido, frío, fuego, rayo o trueno: tus conjuros ignoran la Resistencia a ese daño, y cuando tiras su daño, cada dado que saque <b>1</b> cuenta como <b>2</b>.', left: 'Conjuros', right: 'Sin resistencia' } },
  { id: 'acorazado-pesado', name: 'Fuertemente Acorazado', type: 'general', abil: ['FUE', 'CON'],
    card: { cost: 'Pasiva', desc: 'Ganas competencia con la <b>armadura pesada</b>.', left: 'Armadura', right: 'Pesada' } },
  { id: 'maestro-armadura-pesada', name: 'Maestro de Armadura Pesada', type: 'general', abil: ['FUE', 'CON'],
    card: { cost: 'Pasiva', desc: 'Con armadura pesada, reduces en <b>{prof}</b> el daño contundente, cortante y perforante que recibes.', left: 'Armadura pesada', right: '−{prof} daño' } },
  { id: 'mente-aguda', name: 'Mente Aguda', type: 'general', abil: ['INT'],
    card: { cost: 'BA', desc: 'Competencia (o Pericia) en una habilidad de INT, y puedes hacer la acción de <b>Estudiar</b> como Acción Adicional.', left: 'Estudiar · BA', right: 'Saber' } },
  { id: 'acorazado-ligero', name: 'Ligeramente Acorazado', type: 'general', abil: ['FUE', 'DES'],
    card: { cost: 'Pasiva', desc: 'Ganas competencia con <b>armadura ligera</b> y <b>escudos</b>.', left: 'Armadura', right: 'Ligera' } },
  { id: 'asesino-magos', name: 'Asesino de Magos', type: 'general', abil: ['FUE', 'DES'],
    card: { cost: 'Pasiva', desc: 'Quien dañes tiene Desventaja para mantener Concentración. 1 vez por DC, si fallas una salvación de INT, SAB o CAR, puedes superarla.', left: 'Contra magos', right: 'Rompe Conc.' } },
  { id: 'entrenamiento-marcial', name: 'Entrenamiento con Armas Marciales', type: 'general', abil: ['FUE', 'DES'], armasMarciales: true,
    card: { cost: 'Pasiva', desc: 'Ganas competencia con <b>armas marciales</b> (ya incluido en tus ataques).', left: 'Armas', right: 'Marciales' } },
  { id: 'maestro-armadura-media', name: 'Maestro de Armadura Media', type: 'general', abil: ['FUE', 'DES'], mediumDex3: true,
    card: { cost: 'Pasiva', desc: 'Con armadura media sumas hasta <b>+3 de DES</b> a la CA (ya incluido).', left: 'Armadura media', right: 'DES máx. +3' } },
  { id: 'acorazado-moderado', name: 'Moderadamente Acorazado', type: 'general', abil: ['FUE', 'DES'],
    card: { cost: 'Pasiva', desc: 'Ganas competencia con la <b>armadura media</b>.', left: 'Armadura', right: 'Media' } },
  { id: 'combatiente-montado', name: 'Combatiente Montado', type: 'general', abil: ['FUE', 'DES', 'SAB'],
    card: { cost: 'Pasiva', desc: 'Montado, tienes Ventaja contra criaturas a pie más pequeñas que tu montura; tu montura evita daño con salvaciones de DES y puedes desviar ataques hacia ti.', left: 'Montado', right: 'Ventaja' } },
  { id: 'perforador', name: 'Perforador', type: 'general', abil: ['FUE', 'DES'],
    card: { cost: '1/Turno', desc: 'Una vez por turno, al impactar con daño perforante, puedes <b>volver a tirar uno de los dados de daño</b> (te quedas con el nuevo resultado). Si es un crítico con daño perforante, tiras <b>un dado de daño extra</b>.', left: 'Perforante', right: 'Repetir dado' } },
  { id: 'envenenador', name: 'Envenenador', type: 'general', abil: ['DES', 'INT'],
    card: { cost: 'BA', desc: 'Tu daño de veneno ignora la Resistencia. Con útiles de envenenador preparas <b>{prof}</b> dosis en 1 hora. Como Acción Adicional untas un arma o munición: al impactar, salvación de CON <b>CD {dcDES}</b> o <b>2d8 de veneno</b> y Envenenado hasta el final de tu próximo turno.', left: 'Veneno', right: '2d8 veneno' } },
  { id: 'lanzador-rituales', name: 'Lanzador de Rituales', type: 'general', abil: MENTAL,
    card: { cost: 'Ritual', desc: 'Conoces <b>{prof} conjuros rituales</b> de nivel 1 y puedes lanzar uno de ellos rápidamente (sin los 10 min extra) 1 vez por DL.', left: 'Rituales', right: '{prof} rituales' } },
  { id: 'maestro-escudo', name: 'Maestro del Escudo', type: 'general', abil: ['FUE'],
    card: { cost: 'Gratis', desc: 'Al atacar, puedes golpear con el escudo: salvación de FUE <b>CD {dcFUE}</b> o lo empujas 5 pies o cae Derribado. Si superas una salvación de DES, no recibes daño.', left: 'Con escudo', right: 'Empujón' } },
  { id: 'acechador', name: 'Acechador', type: 'general', abil: ['DES'],
    card: { cost: 'Pasiva', desc: 'Visión ciega a 10 pies, fallar un ataque no revela tu posición y tienes Ventaja en Sigilo con luz tenue.', left: 'Sigilo', right: 'Oculto' } },
  { id: 'cortador', name: 'Cortador', type: 'general', abil: ['FUE', 'DES'],
    card: { cost: '1/Turno', desc: 'Al impactar con daño cortante, su velocidad baja <b>10 pies</b>. Con un crítico, tiene Desventaja en sus ataques.', left: 'Cortante', right: '−10 pies' } },
  { id: 'francotirador-conjuros', name: 'Francotirador de Conjuros', type: 'general', abil: MENTAL,
    card: { cost: 'Pasiva', desc: 'Tus conjuros de ataque ignoran la cobertura media y tres cuartos, no tienen Desventaja a 5 pies y su alcance sube <b>60 pies</b>.', left: 'Conjuros', right: '+60 pies' } },
  { id: 'telequinetico', name: 'Telequinético', type: 'general', abil: MENTAL, spells: ['mano-mago'],
    card: { cost: 'BA', desc: 'Conoces <i>Mano de Mago</i> invisible. Como BA empujas o atraes 5 pies a una criatura a 30 pies (salvación de FUE <b>CD {spellDC}</b>).', left: 'Empuje · BA', right: '5 pies' } },
  { id: 'telepatico', name: 'Telepático', type: 'general', abil: MENTAL, spells: ['detectar-pensamientos'],
    card: { cost: 'Pasiva', desc: 'Hablas telepáticamente a 60 pies y lanzas <i>Detectar Pensamientos</i> 1 vez gratis por DL.', left: 'Telepatía', right: '60 pies' } },
  { id: 'maestro-armas', name: 'Maestro de Armas', type: 'general', abil: ['FUE', 'DES'],
    card: { cost: 'Pasiva', desc: 'Puedes usar la propiedad de <b>maestría</b> de un tipo de arma más con la que seas competente; la cambias tras un Descanso Largo.', left: 'Maestría', right: '+1 maestría' } },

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
  { id: 'don-energia', name: 'Don de Resistencia a la Energía', type: 'epic', abil: ALL, max: 30,
    card: { cost: '1R', desc: 'Resistencia a <b>dos tipos de daño</b> a tu elección. Al recibir uno de ellos, rediriges <b>2d12</b> de ese daño a una criatura a 60 pies (salvación de DES).', left: 'Don épico', right: '2 resistencias' } },
  { id: 'don-fortaleza', name: 'Don de Fortaleza', type: 'epic', abil: ALL, max: 30, hpFlat: 40,
    card: { cost: 'Pasiva', desc: 'Tus PG máximos aumentan en <b>40</b> (ya incluido). Al recuperar PG, 1 vez por turno sumas tu mod. de CON.', left: 'Don épico', right: '+40 PG' } },
  { id: 'don-recuperacion', name: 'Don de Recuperación', type: 'epic', abil: ALL, max: 30,
    card: { cost: 'Gratis', desc: 'Una vez por Descanso Largo, cuando bajarías a 0 PG sin morir, quedas con la <b>mitad de tus PG máximos</b>. Además tienes una reserva de <b>10d10</b>: como Acción Adicional gastas los dados que quieras y te curas lo que salga.', left: 'Don épico', right: 'No caer' } },
  { id: 'don-habilidad', name: 'Don de Habilidad', type: 'epic', abil: ALL, max: 30, allSkills: true,
    card: { cost: 'Pasiva', desc: 'Ganas competencia en <b>todas las habilidades</b> (ya incluido) y Pericia en una.', left: 'Don épico', right: 'Todas' } },
  { id: 'don-velocidad', name: 'Don de Velocidad', type: 'epic', abil: ALL, max: 30, speedBonus: 30,
    card: { cost: 'BA', desc: 'Tu velocidad aumenta <b>30 pies</b> (ya incluido) y como BA te Destrabas, ignorando ataques de oportunidad.', left: 'Don épico', right: '+30 pies' } },
  { id: 'don-espiritu-nocturno', name: 'Don del Espíritu Nocturno', type: 'epic', abil: ALL, max: 30,
    card: { cost: 'BA', desc: 'En luz tenue u oscuridad te vuelves <b>Invisible</b> como BA y tienes Resistencia a todo daño salvo psíquico y radiante.', left: 'Don épico', right: 'Invisible' } },

];

// Duro y Afortunado son dotes de origen en 2024 (no generales). Los personajes que ya las tenían como
// «generales» en una mejora siguen funcionando: se leen como la de origen.
const ALIAS_DOTE = { duro: 'duro-origen', afortunado: 'afortunado-origen' };
// Una mejora de nivel puede ser cualquier dote para la que cumplas: general, épica o de origen
export const featById = (id) => FEATS.find((f) => f.id === id) || ORIGIN_FEATS.find((f) => f.id === (ALIAS_DOTE[id] || id));
// Dotes de origen que se pueden tomar en una mejora de nivel: todas. Hábil se repite; Iniciado en la Magia se
// repite con otra lista (Clérigo, Druida o Mago son dotes distintas, así que basta con no repetir la misma)
export const ORIGEN_EN_MEJORA = () => true;
export const ORIGEN_REPETIBLE = new Set(['habil']);

// Reglas 2024: una dote se toma una sola vez salvo que diga «Repetible»
// (Mejora de Característica, Adepto Elemental con otro tipo de daño, Iniciado en la Magia con otra lista, Hábil)
export const REPETIBLES = new Set(['asi', 'adepto-elemental', 'habil', 'estilo-combate']);
// Tipos de daño de Adepto Elemental (se elige uno cada vez)
export const TIPOS_ADEPTO = ['ácido', 'frío', 'fuego', 'rayo', 'trueno'];
// Requisitos de las dotes generales (además de nivel 4+; los dones épicos piden nivel 19+):
// car: una de esas características en 13 o más · magia: rasgo Lanzamiento de conjuros o Magia del Pacto
// armadura: entrenamiento previo con ese tipo de armadura ('escudo' = con escudos)
export const REQUISITOS_DOTE = {
  'estilo-combate': { estilo: true },
  'lanzador-guerra': { magia: true }, centinela: { car: ['FUE', 'DES'] }, 'maestro-armas-asta': { car: ['FUE', 'DES'] },
  'maestro-armas-pesadas': { car: ['FUE'] }, 'tirador-experto': { car: ['DES'] }, 'experto-ballestas': { car: ['DES'] },
  'combatiente-dos-armas': { car: ['FUE', 'DES'] }, veloz: { car: ['DES', 'CON'] }, observador: { car: ['INT', 'SAB'] },
  'lider-inspirador': { car: ['SAB', 'CAR'] }, agarrador: { car: ['FUE', 'DES'] }, actor: { car: ['CAR'] }, atleta: { car: ['FUE', 'DES'] },
  cargador: { car: ['FUE', 'DES'] }, aplastador: { car: ['FUE', 'CON'] }, 'duelista-defensivo': { car: ['DES'] },
  'adepto-elemental': { magia: true }, 'acorazado-pesado': { armadura: 'Media' }, 'maestro-armadura-pesada': { armadura: 'Pesada' },
  'mente-aguda': { car: ['INT'] }, 'maestro-armadura-media': { armadura: 'Media' }, 'acorazado-moderado': { armadura: 'Ligera' },
  perforador: { car: ['FUE', 'DES'] }, 'lanzador-rituales': { car: ['INT', 'SAB', 'CAR'] }, 'maestro-escudo': { armadura: 'escudo' },
  acechador: { car: ['DES'] }, cortador: { car: ['FUE', 'DES'] }, 'francotirador-conjuros': { magia: true }, 'don-recordar': { magia: true },
};
// Texto corto del requisito, para la lista («FUE o DES 13», «armadura media»…)
export function textoRequisito(id) {
  const r = REQUISITOS_DOTE[id];
  if (!r) return '';
  if (r.car) return `${r.car.join(' o ')} 13`;
  if (r.magia) return 'lanzar conjuros';
  if (r.estilo) return 'rasgo Estilo de Combate';
  if (r.armadura) return r.armadura === 'escudo' ? 'entrenamiento con escudos' : `armadura ${r.armadura.toLowerCase()}`;
  return '';
}

// ---------------------------------------------------------------------------
// DOTES DE ORIGEN (las da el trasfondo en nivel 1)
// magicInitiate: lista de la que se eligen 2 trucos y 1 conjuro de nivel 1
// ---------------------------------------------------------------------------
export const ORIGIN_FEATS = [
  { id: 'alerta', name: 'Alerta', initProf: true,
    card: { cost: 'Pasiva', desc: 'Sumas tu <b>bonificador de competencia (+{prof})</b> a la Iniciativa (ya incluido). Tras tirar Iniciativa puedes <b>intercambiarla</b> con un aliado voluntario.', left: 'Dote de origen', right: 'Inic. +{prof}' } },
  { id: 'artesano', name: 'Artesano', tools: 'Tres herramientas de artesano (dote Artesano)',
    card: { cost: 'Pasiva', desc: 'Competencia con <b>3 herramientas de artesano</b>, <b>20% de descuento</b> en objetos no mágicos y fabricas equipo rápido durante un Descanso Largo.', left: 'Dote de origen', right: '−20% compras' } },
  { id: 'sanador', name: 'Sanador',
    card: { cost: '1A', desc: '<b>Médico de batalla</b> (acción de Usar): gastas un uso de tu botiquín y atiendes a una criatura a 5 pies. Ella gasta uno de sus dados de golpe, tú lo tiras y recupera lo que salga <b>+ {prof}</b> PG.<br><b>Curación segura:</b> cuando tiras un dado para curar (con esta dote o con un conjuro) y sale <b>1</b>, puedes volver a tirarlo y te quedas con el nuevo resultado.', left: '5 pies · botiquín', right: 'Dado de golpe + {prof}' } },
  { id: 'afortunado-origen', name: 'Afortunado',
    card: { cost: 'Gratis', desc: 'Tienes <b>{prof} puntos de suerte</b> por Descanso Largo: gasta uno para tener <b>Ventaja</b> en una tirada d20, o imponer Desventaja a un ataque contra ti.', left: 'Dote de origen', right: '{prof}/DL' } },
  { id: 'iniciado-clerigo', name: 'Iniciado en la Magia (Clérigo)', magicInitiate: 'clerigo',
    card: { cost: 'Dote', desc: 'Aprendes <b>2 trucos</b> y <b>1 conjuro de nivel 1</b> de Clérigo (ya agregados). El de nivel 1 lo lanzas <b>1 vez gratis</b> por DL o con espacios.', left: 'Dote de origen', right: '1 gratis/DL' } },
  { id: 'iniciado-druida', name: 'Iniciado en la Magia (Druida)', magicInitiate: 'druida',
    card: { cost: 'Dote', desc: 'Aprendes <b>2 trucos</b> y <b>1 conjuro de nivel 1</b> de Druida (ya agregados). El de nivel 1 lo lanzas <b>1 vez gratis</b> por DL o con espacios.', left: 'Dote de origen', right: '1 gratis/DL' } },
  { id: 'iniciado-mago', name: 'Iniciado en la Magia (Mago)', magicInitiate: 'mago',
    card: { cost: 'Dote', desc: 'Aprendes <b>2 trucos</b> y <b>1 conjuro de nivel 1</b> de Mago (ya agregados). El de nivel 1 lo lanzas <b>1 vez gratis</b> por DL o con espacios.', left: 'Dote de origen', right: '1 gratis/DL' } },
  { id: 'musico', name: 'Músico', tools: 'Tres instrumentos musicales (dote Músico)',
    card: { cost: 'Gratis', desc: 'Competencia con <b>3 instrumentos</b>. Al terminar un descanso, tocas para dar <b>Inspiración Heroica</b> (repetir una tirada de d20) a <b>{prof}</b> aliados.', left: 'Dote de origen', right: 'Inspiración' } },
  { id: 'atacante-salvaje', name: 'Atacante Salvaje',
    card: { cost: '1/Turno', desc: 'Una vez por turno, al impactar con un arma, puedes <b>tirar dos veces</b> los dados de daño del arma y usar el resultado que prefieras.', left: 'Dote de origen', right: 'Mejor de 2' } },
  { id: 'habil', name: 'Hábil',
    card: { cost: 'Pasiva', desc: 'Ganas competencia en <b>3 habilidades o herramientas</b> de tu elección (márcalas en el paso 3).', left: 'Dote de origen', right: '+3 comp.' } },
  { id: 'pendenciero', name: 'Pendenciero',
    card: { cost: 'Pasiva', desc: 'Tus golpes sin armas hacen <b>1d4 + FUE</b>. Si su dado de daño sale <b>1</b>, puedes volver a tirarlo y te quedas con el nuevo resultado. Eres competente con <b>armas improvisadas</b>. Una vez por turno, al impactar un golpe sin armas en la acción de Atacar, puedes hacer el daño y además <b>empujar 5 pies</b> al objetivo.', left: 'Dote de origen', right: '1d4+FUE' } },
  { id: 'duro-origen', name: 'Duro', hpPerLevel: 2,
    card: { cost: 'Pasiva', desc: 'Tus PG máximos aumentan en <b>2 por nivel</b> (ya incluido).', left: 'Dote de origen', right: '+2/nivel' } },
];

export const originFeatById = (id) => ORIGIN_FEATS.find((f) => f.id === id);
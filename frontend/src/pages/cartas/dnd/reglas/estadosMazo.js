// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\estadosMazo.js
// Estados que activas en la mesa desde el modo mazo (Furia, Ataque Temerario, Arma Sagrada…):
// qué carta los activa, qué cambian mientras duran y cómo se ven. Los efectos se aplican solos a la CA,
// a las salvaciones y pruebas, y a las tiradas de armas. Las cartas del club se reconocen por su nombre.
//
// El ícono de cada estado es un SVG con su id (IconoEstado en ModoMazo.jsx), no un emoji.
//
// Efectos posibles (s = datos del personaje: mods, rageDmg, nivelDruida):
//   ca: n                 suma a la CA
//   danoFUE: n            suma al daño de los ataques con Fuerza (armas y golpe sin armas)
//   atqArma: n            suma a la tirada de ataque con armas
//   ventAtqFUE: true      Ventaja en los ataques con Fuerza
//   ventSalv: ['FUE']     Ventaja en esas salvaciones
//   ventPrueba: ['FUE']   Ventaja en esas pruebas de característica y sus habilidades
//   temp: n               PG temporales al activarlo
//   sinConjuros: true     no puedes lanzar conjuros ni concentrarte (al activarlo se suelta la Concentración)
//   ventAtq: true         Ventaja en todas tus tiradas de ataque · ventConj: true  Ventaja en ataques de conjuro
//   cdConj: n             suma a la CD de tus conjuros · vel: n  pies de velocidad · resist: ['fuego']  resistencias

// Modos que solo hay que recordar mientras duran (sin números que cambien): nombre, carta, color, duración y textos.
// gastaUso 'auto': gasta un uso de la carta si los tiene; si no, el recurso que pida (Canalizar, Forma Salvaje, puntos…)
const modo = (id, carta, nombre, color, dur, texto, efectos = () => ({})) => ({ id, carta, nombre, aviso: nombre, color, dur, gastaUso: 'auto', corto: true, efectos, texto });
const MODOS = [
  modo('furia-dioses', /^(furia de los dioses|rage of the gods)$/i, 'Furia de los Dioses', '#f2c14e', '1 min', () => ['Velocidad de <b>vuelo</b> igual a tu velocidad y puedes flotar', '<b>Resistencia</b> a necrótico, psíquico y radiante (ya sumada)', 'Gasta una Furia para que un aliado a 30 pies que caiga a 0 PG quede a tantos PG como tu nivel de Bárbaro'],
    () => ({ resist: ['necrótico', 'psíquico', 'radiante'] })),
  modo('corona-luz', /^(corona de luz|corona of light)$/i, 'Corona de Luz', '#ffd76a', '1 min', () => ['Emites luz brillante 60 pies y tenue 30 más', 'Tus enemigos en la luz tienen <b>Desventaja</b> en salvaciones contra tus conjuros de fuego o radiante']),
  modo('forma-estelar', /^(forma estelar|starry form)$/i, 'Forma Estelar', '#9fc8ff', '10 min', (s) => [`<b>Arquero:</b> al entrar y como Acción Adicional, ataque de conjuro a 60 pies: 1d8 + ${s.mods?.SAB || 0} radiante`, `<b>Cáliz:</b> al curar con un conjuro, tú u otra criatura a 30 pies recupera 1d8 + ${s.mods?.SAB || 0} más`, '<b>Dragón:</b> en pruebas de INT o SAB y en salvaciones de Concentración, un 9 o menos en el d20 cuenta como 10']),
  modo('defensa-superior', /^(defensa superior|superior defense)$/i, 'Defensa Superior', '#c9d4e8', '1 min', () => ['<b>Resistencia</b> a todo el daño excepto de fuerza (ya sumada)'],
    () => ({ resist: ['ácido', 'contundente', 'cortante', 'frío', 'fuego', 'necrótico', 'perforante', 'psíquico', 'radiante', 'relámpago', 'trueno', 'veneno'] })),
  modo('manto-sombras', /^(manto de sombras|cloak of shadows)$/i, 'Manto de Sombras', '#7a6ca8', '1 min', () => ['Eres <b>Invisible</b> en luz tenue u oscuridad', 'Puedes atravesar criaturas y objetos (terreno difícil); termina en luz brillante']),
  modo('sintonia-elemental', /^(sinton[ií]a elemental|elemental attunement)$/i, 'Sintonía Elemental', '#5fd0c0', '10 min', () => ['Golpes sin armas con <b>alcance +10 pies</b>', 'Su daño puede ser de ácido, frío, fuego, relámpago o trueno', 'Al impactar puedes empujar o atraer 10 pies (salvación de FUE)']),
  modo('nimbo-sagrado', /^(nimbo sagrado|holy nimbus)$/i, 'Nimbo Sagrado', '#ffe9a8', '10 min', (s) => [`Aura de luz: los enemigos que empiezan su turno en ella reciben <b>${s.mods?.CAR || 0} + competencia</b> de daño radiante`, '<b>Ventaja</b> en salvaciones contra infernales y muertos vivientes', 'Luz brillante 30 pies']),
  modo('atleta-sin-par', /^(atleta sin par|peerless athlete)$/i, 'Atleta Sin Par', '#f0b860', '1 hora', () => ['<b>Ventaja</b> en Atletismo y Acrobacias (ya marcada)', 'Saltas 10 pies más (largo y alto)'],
    () => ({ ventHab: ['Atletismo', 'Acrobacias'] })),
  modo('leyenda-viviente', /^(leyenda viviente|living legend)$/i, 'Leyenda Viviente', '#f7d36b', '10 min', () => ['<b>Ventaja</b> en pruebas de Carisma (ya marcada)', '1 vez por turno, si fallas un ataque con arma puedes hacer que impacte', 'Si fallas una salvación, puedes usar tu Reacción para repetirla'],
    () => ({ ventPrueba: ['CAR'] })),
  modo('campeon-ancestral', /^(campe[oó]n ancestral|elder champion)$/i, 'Campeón Ancestral', '#86c46a', '1 min', () => ['Al empezar tu turno recuperas <b>10 PG</b>', 'Tus conjuros de Paladín de 1 acción se lanzan como Acción Adicional', 'Los enemigos a 10 pies tienen <b>Desventaja</b> en salvaciones contra tus conjuros y Canalizar Divinidad']),
  modo('voto-enemistad', /^(voto de enemistad|vow of enmity)$/i, 'Voto de Enemistad', '#e0574a', '1 min', () => ['<b>Ventaja</b> en tus ataques contra la criatura elegida (solo contra ella)', 'Si cae a 0 PG antes de que termine, puedes pasar el voto a otra criatura']),
  modo('angel-vengador', /^([aá]ngel vengador|avenging angel)$/i, 'Ángel Vengador', '#d0c3ff', '10 min', (s) => ['Velocidad de <b>vuelo 60 pies</b> y puedes flotar', `Aura de 30 pies: los enemigos que entran o empiezan su turno en ella hacen salvación de SAB CD ${s.spellDC || 10} o quedan Asustados 1 min`]),
  modo('velo-naturaleza', /^(velo de la naturaleza|nature'?s veil)$/i, 'Velo de la Naturaleza', '#6bbf7a', 'hasta tu próximo turno', () => ['Eres <b>Invisible</b> hasta el final de tu próximo turno']),
  modo('alas-dragon', /^(alas de drag[oó]n|dragon wings)$/i, 'Alas de Dragón', '#e07a4a', '1 hora', () => ['Velocidad de <b>vuelo 60 pies</b>']),
  modo('trance-orden', /^(trance del orden|trance of order|clockwork cavalcade)$/i, 'Trance del Orden', '#c8b26a', '1 min', () => ['Los ataques contra ti <b>no tienen Ventaja</b>', 'En tus ataques, pruebas y salvaciones, un 9 o menos en el d20 cuenta como 10']),
  modo('majestad-inquebrantable', /^(majestad inquebrantable|unbreakable majesty)$/i, 'Majestad Inquebrantable', '#e8a8d8', '1 min', (s) => [`La primera vez que alguien te ataca en su turno, salvación de CAR CD ${s.spellDC || 10} o elige otro objetivo`]),
  modo('manto-majestad', /^(manto de majestad|mantle of majesty)$/i, 'Manto de Majestad', '#e8a8d8', '1 min', () => ['Como Acción Adicional cada turno puedes lanzar <i>Orden Imperiosa</i> sin gastar espacio', 'Las criaturas Hechizadas por ti fallan solas esa salvación']),
  modo('revelacion-carne', /^(revelaci[oó]n en la carne|revelation in flesh)$/i, 'Revelación en la Carne', '#b07ad8', '10 min', () => ['Por cada punto de hechicería gastado, un cambio: ver lo invisible a 60 pies · vuelo igual a tu velocidad · nadar el doble y respirar bajo el agua · atravesar espacios de 1 pulgada']),
  // Rasgos con duración que también conviene recordar mientras duran
  modo('invocar-duplicidad', /^(invocar duplicidad|invoke duplicity)$/i, 'Duplicidad', '#b58be8', '1 min', () => ['Tu duplicado ilusorio está a 30 pies o menos; lo mueves hasta 30 pies con tu Acción Adicional', 'Puedes lanzar conjuros como si estuvieras en su espacio', '<b>Ventaja</b> en tus ataques contra criaturas a 5 pies del duplicado si tú también estás a 5 pies de ellas']),
  modo('santuario-natural', /^(santuario natural|nature'?s sanctuary)$/i, 'Santuario Natural', '#7cc576', '1 min', () => ['Árboles espectrales en un cubo de 15 pies: <b>cobertura media</b> para ti y tus aliados dentro', 'Tus aliados dentro tienen tu Resistencia del Círculo de la Tierra', 'Como Acción Adicional puedes moverlo 60 pies']),
  modo('ira-mar', /^(ira del mar|wrath of the sea)$/i, 'Ira del Mar', '#4fb3d9', '10 min', (s) => ['Aura de bruma de 5 pies a tu alrededor', `Como Acción Adicional: una criatura en el aura hace salvación de CON CD ${s.spellDC || 10} o recibe daño de frío y es empujada 15 pies`]),
  modo('sentido-sismico', /^(afinidad con la piedra|stonecunning)$/i, 'Sentido Sísmico', '#b08a5a', '10 min', () => ['<b>Sentido Sísmico 60 pies</b>: percibes a las criaturas que tocan el mismo suelo que tú, aunque no las veas']),
  modo('vuelo-draconico', /^(vuelo drac[oó]nico|draconic flight)$/i, 'Vuelo Dracónico', '#e0904a', '10 min', () => ['Velocidad de <b>vuelo</b> igual a tu velocidad', 'Al terminar, si estás en el aire, caes salvo que algo te sostenga']),
  modo('duelista-defensivo', /^(duelista defensivo|defensive duelist)$/i, 'Duelista Defensivo', '#c9d4e8', 'hasta tu próximo turno', (s) => [`<b>+${s.prof || 2}</b> a la CA contra el ataque que te impactó y los demás cuerpo a cuerpo hasta tu próximo turno (ya sumado)`, 'Necesitas un arma Sutil en la mano'],
    (s) => ({ ca: s.prof || 2 })),
  modo('presencia-fervorosa', /^(presencia fervorosa|zealous presence)$/i, 'Presencia Fervorosa', '#f0a05a', 'hasta tu próximo turno', () => ['Tú y hasta 10 criaturas elegidas a 60 pies tienen <b>Ventaja</b> en ataques y salvaciones hasta el inicio de tu próximo turno']),
  // Changeling (EFA): mientras dura el cambio de aspecto, Ventaja en todas las pruebas de Carisma y sus habilidades
  modo('cambiaformas', /^(shape-?shifter|cambia ?formas|cambiar de forma)$/i, 'Otro aspecto', '#9b8fd9', 'hasta que vuelvas', () => ['<b>Ventaja</b> en pruebas de Carisma: Engaño, Intimidación, Interpretación y Persuasión (ya marcada)', 'Tu cara, cuerpo y voz son otros; tus estadísticas y tu ropa no cambian', 'Vuelves a tu aspecto con otra acción'],
    () => ({ ventPrueba: ['CAR'] })),
  // Rasgos de los libros del club que te dan un estado mientras duran
  modo('ira-salvaje', /^(wrath of the wild|ira de lo salvaje|ira salvaje)$/i, 'Ira de lo Salvaje', '#7fae5a', '1 min', (s) => [`<b>+${(s.niveles?.explorador || s.nivel || 1) >= 11 ? 2 : 1}</b> a la CA (ya sumado)`, 'Cuando una criatura a 5 pies te daña a ti o a un aliado, puedes hacerle un ataque de oportunidad', `Al transformarte y al inicio de cada turno, una criatura a 10 pies salva SAB CD ${s.spellDC || 10} o queda Asustada`],
    (s) => ({ ca: (s.niveles?.explorador || s.nivel || 1) >= 11 ? 2 : 1 })),
  modo('paso-fantasmal', /^(ghost walk|paso fantasmal|caminar fantasmal)$/i, 'Forma Espectral', '#a9b8d8', '10 min', () => ['Vuelas <b>10 pies</b> y puedes flotar', 'Los ataques contra ti tienen <b>Desventaja</b>', 'Atraviesas criaturas y objetos (terreno difícil); si acabas dentro de uno, 1d10 de fuerza']),
  modo('presciencia-divina', /^(divine foreknowledge|presciencia divina|preconocimiento divino)$/i, 'Presciencia Divina', '#f0d78a', '1 hora', () => ['<b>Ventaja</b> en todas tus pruebas d20: ataques, salvaciones y pruebas de característica (ya marcada)'],
    () => ({ ventAtq: true, ventSalv: ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'], ventPrueba: ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'] })),
  modo('vastago-noble', /^(noble scion|v[aá]stago noble)$/i, 'Vástago Noble', '#7fd0e8', '10 min', () => ['Velocidad de <b>vuelo 60 pies</b> y puedes flotar', 'Con tu Reacción conviertes en éxito una prueba d20 fallada tuya o de un aliado en tu aura']),
  modo('cambiante', /^(shifting|cambio bestial|transformaci[oó]n bestial)$/i, 'Forma Bestial', '#c98a4a', '1 min', (s) => [`<b>${2 * (s.prof || 2)} PG temporales</b> (ya aplicados)`, 'Según tu linaje (súmalo tú): <b>Piel de bestia</b> +1d6 PG temporales y +1 CA · <b>Colmillo largo</b> mordisco como Acción Adicional (1d6 + FUE perforante) · <b>Zancada</b> +10 pies y Reacción para alejarte 10 pies · <b>Cazador</b> Ventaja en pruebas de SAB y nadie a 30 pies te ataca con Ventaja'],
    (s) => ({ temp: 2 * (s.prof || 2) })),
  modo('vuelo-oscuro', /^(darkflight|vuelo oscuro)$/i, 'Forma Bestial', '#7a6a5a', '1 min', (s) => [`<b>${2 * (s.prof || 2)} PG temporales</b> (ya aplicados)`, '<b>+10 pies</b> de velocidad (ya sumado) y <b>Resistencia</b> a necrótico (ya sumada)', 'Reacción: cuando una criatura acaba su turno a 5 pies, te mueves 10 pies sin provocar ataques de oportunidad', 'Vuelves a tu forma con una Acción Adicional'],
    (s) => ({ temp: 2 * (s.prof || 2), vel: 10, resist: ['necrótico'] })),
  modo('dispersion', /^(dispersion|dispersi[oó]n)$/i, 'Dispersión', '#8a6fc8', 'hasta el final de tu próximo turno', () => ['<b>Resistencia a todo</b> el daño, incluido el ataque que te impactó (ya sumada)', 'Vuelo de <b>40 pies</b>', 'No puedes hacer acciones, Acciones Adicionales ni Reacciones', 'Al terminar, gastas hasta la mitad de tus dados de golpe como en un descanso corto'],
    () => ({ resist: ['ácido', 'contundente', 'cortante', 'frío', 'fuego', 'fuerza', 'necrótico', 'perforante', 'psíquico', 'radiante', 'relámpago', 'trueno', 'veneno'] })),
  modo('combatiente-clarividente', /^(combatiente clarividente|clairvoyant combatant)$/i, 'Combatiente Clarividente', '#9fd8c8', '1 min', () => ['Si falló la salvación de SAB: tiene <b>Desventaja</b> en sus ataques contra ti y tú <b>Ventaja</b> en los tuyos contra él (solo contra esa criatura)']),
  modo('telepatia', /^(habla telep[aá]tica|mente despierta|telepathic speech|awakened mind)$/i, 'Telepatía', '#c79be8', 'según la carta', () => ['Conectado mente a mente con una criatura (a 1 milla o menos)', 'Pueden hablarse sin palabras en un idioma que conozcan']),
];

// finIncap: termina si quedas Incapacitado (o Inconsciente, Aturdido…) · finVel0: también si tu velocidad baja a 0
export const ESTADOS = [
  {
    id: 'furia', finIncap: true, carta: /^(furia|rage)$/i, nombre: 'Furia', aviso: 'En Furia', color: '#e0472f', dur: 'hasta 10 min',
    gastaUso: true, sinConjuros: true, corto: true,
    // Árbol del Mundo (Vitalidad del Árbol): al entrar en Furia, PG temporales iguales a tu nivel de Bárbaro
    efectos: (s) => ({ danoFUE: s.rageDmg || 2, ventSalv: ['FUE'], ventPrueba: ['FUE'], resist: ['contundente', 'cortante', 'perforante'], ...(s.subs?.barbaro === 'arbol-del-mundo' ? { temp: s.niveles?.barbaro || s.nivel || 1 } : {}) }),
    texto: (s) => [...(s.subs?.barbaro === 'arbol-del-mundo' ? [`Vitalidad del Árbol: <b>${s.niveles?.barbaro || s.nivel || 1} PG temporales</b> (ya aplicados); al inicio de cada turno un aliado a 10 pies gana ${s.rageDmg || 2}d6`] : []), `<b>+${s.rageDmg || 2}</b> al daño de tus ataques con Fuerza (ya sumado en tus tiradas)`, '<b>Ventaja</b> en pruebas y salvaciones de Fuerza', '<b>Resistencia</b> a daño contundente, cortante y perforante', 'No puedes lanzar conjuros ni concentrarte'],
    recordar: 'Se alarga cada turno si atacas a un enemigo, le fuerzas una salvación o usas tu Acción Adicional para extenderla. Termina si te pones armadura pesada o quedas Incapacitado.',
  },
  {
    id: 'temerario', carta: /^(ataque temerario|reckless attack)$/i, nombre: 'Ataque Temerario', aviso: 'Temerario', color: '#f08a2c', dur: 'hasta tu próximo turno', corto: true,
    efectos: () => ({ ventAtqFUE: true }),
    texto: () => ['<b>Ventaja</b> en tus ataques con Fuerza este turno', 'Los ataques contra ti tienen <b>Ventaja</b> hasta tu próximo turno'],
  },
  {
    id: 'arma-sagrada', carta: /^(arma sagrada|sacred weapon)$/i, nombre: 'Arma Sagrada', aviso: 'Arma Sagrada', color: '#f3c74a', dur: '10 min', corto: true,
    efectos: (s) => ({ atqArma: Math.max(1, s.mods?.CAR || 0) }),
    texto: (s) => [`<b>+${Math.max(1, s.mods?.CAR || 0)}</b> a tus ataques con armas (ya sumado en tus tiradas)`, 'Tu arma da luz brillante a 20 pies y puede hacer daño radiante'],
  },
  {
    id: 'cancion-espada', finIncap: true, carta: /^(bladesong|canci[oó]n de la (espada|hoja))$/i, nombre: 'Canción de la Espada', aviso: 'Canción de la Espada', color: '#5ec8e8', dur: '1 min',
    gastaUso: true, corto: true,
    efectos: (s) => ({ ca: Math.max(1, s.mods?.INT || 0), vel: 10, armaCon: 'INT', concBono: Math.max(1, s.mods?.INT || 0), ventHab: ['Acrobacias'] }),
    texto: (s) => [`<b>+${Math.max(1, s.mods?.INT || 0)}</b> a la CA (ya sumado)`, '+10 pies de velocidad y <b>Ventaja</b> en Acrobacias (ya marcada en la tirada)', 'Atacas y dañas con tus armas usando <b>INT</b> (ya cambiado en tus tiradas)', `Sumas <b>+${Math.max(1, s.mods?.INT || 0)}</b> a las salvaciones de CON para mantener la Concentración (solo en esas; no se suma solo: la tirada te lo recuerda)`, 'Recuperación Arcana te devuelve un uso'],
    recordar: 'Termina si quedas Incapacitado, te pones armadura o escudo, o atacas con un arma a dos manos.',
  },
  {
    // Undead Patron (RHW): avatar del patrón 1 minuto
    id: 'forma-pavor', carta: /^(form of dread|forma (del |de )?pavor|forma terror[ií]fica)$/i, nombre: 'Forma de Pavor', aviso: 'Forma de Pavor', color: '#9b7bd8', dur: '1 min',
    gastaUso: true, corto: true,
    efectos: (s) => ({ tempDados: `1d10+${s.niveles?.brujo || s.nivel || 1}` }),
    texto: (s) => [`<b>PG temporales: 1d10 + ${s.niveles?.brujo || s.nivel || 1}</b> (se tiran solos al activarla)`, 'Inmune a <b>Asustado</b>; si lo estabas, se te quita', `1 vez por turno, al acertar un ataque: salvación de <b>SAB CD ${s.spellDC || 10}</b> o la criatura queda Asustada hasta el final de tu siguiente turno`],
    recordar: 'Termina al minuto, si quedas Incapacitado o cuando quieras (sin acción).',
  },
  {
    id: 'hechiceria-innata', carta: /^(hechicer[ií]a innata|innate sorcery)$/i, nombre: 'Hechicería Innata', aviso: 'Hechicería Innata', color: '#c77dff', dur: '1 min',
    gastaUso: true, corto: true,
    efectos: () => ({ ventConj: true, cdConj: 1 }),
    texto: () => ['<b>+1</b> a la CD de tus conjuros de Hechicero (ya sumado)', '<b>Ventaja</b> en tus tiradas de ataque de conjuro'],
  },
  {
    id: 'forma-grande', carta: /^(forma grande|large form)$/i, nombre: 'Forma Grande', aviso: 'Forma Grande', color: '#b08850', dur: '10 min',
    gastaUso: true, corto: true,
    efectos: () => ({ ventPrueba: ['FUE'], vel: 10 }),
    texto: () => ['Eres <b>Grande</b> (si hay espacio)', '<b>Ventaja</b> en pruebas de Fuerza', '<b>+10 pies</b> de velocidad (ya sumado en la mesa)'],
  },
  {
    id: 'revelacion-celestial', carta: /^(revelaci[oó]n celestial|celestial revelation)$/i, nombre: 'Revelación Celestial', aviso: 'Revelación Celestial', color: '#ffe08a', dur: '1 min',
    gastaUso: true, corto: true,
    efectos: () => ({}),
    texto: (s) => [`Una vez en cada turno, <b>+${s.prof || 2}</b> de daño a un objetivo (radiante o necrótico según tu forma)`, 'Alas celestiales: vuelas a tu velocidad · Alma radiante o Manto necrótico: mira tu carta'],
  },
  {
    id: 'forma-salvaje', finIncap: true, carta: /^(forma salvaje|wild shape)$/i, nombre: 'Forma Salvaje', aviso: 'Forma Salvaje', color: '#6fcf6b', dur: 'según tu nivel',
    gastaUso: true,
    // Círculo de la Luna (Formas del Círculo): 3 × nivel de Druida en PG temporales y CA de al menos 13 + SAB
    efectos: (s) => ({ temp: (s.subs?.druida === 'luna' ? 3 : 1) * (s.nivelDruida || 0) }),
    texto: (s) => [`Ganas <b>${(s.subs?.druida === 'luna' ? 3 : 1) * (s.nivelDruida || 0)} PG temporales</b> (ya aplicados)`, ...(s.subs?.druida === 'luna' ? [`Formas del Círculo: tu CA es como mínimo <b>${13 + (s.mods?.SAB || 0)}</b> (13 + SAB) si la de la bestia es menor`] : []), 'Usas las estadísticas de la bestia; conservas tu mente, tus PG y tus rasgos', 'No puedes lanzar conjuros (salvo con Conjuros Bestiales)'],
  },
  {
    id: 'esquivar', siempre: { nombre: 'Esquivar', gastaUso: false, recordar: 'Acción Esquivar: dura hasta el inicio de tu próximo turno. Se pierde si quedas Incapacitado o tu velocidad baja a 0.' }, finIncap: true, finVel0: true, carta: /^(concentraci[oó]n del monje|monk'?s focus|defensa paciente|patient defense)$/i, nombre: 'Defensa Paciente', aviso: 'Esquivando', gastaUso: true, color: '#8fa8ff', dur: 'hasta tu próximo turno', corto: true,
    efectos: () => ({ ventSalv: ['DES'] }),
    texto: () => ['Los ataques contra ti tienen <b>Desventaja</b> (si ves al atacante)', '<b>Ventaja</b> en salvaciones de Destreza'],
    recordar: 'Defensa Paciente: Destrabarte y Esquivar como Acción Adicional por 1 punto de Concentración. Se pierde si quedas Incapacitado o tu velocidad baja a 0.',
  },
  ...MODOS,
];

/** Estados que este mazo puede activar: solo los que da alguna de sus cartas (Furia, Defensa Paciente…). */
export function estadosDisponibles(cards) {
  // siempre: lo puede activar cualquiera aunque no tenga la carta (la acción Esquivar); con la carta (Defensa Paciente) va con ella
  return ESTADOS.map((e) => {
    const card = e.carta ? (cards || []).find((c) => !c.hidden && e.carta.test(String(c.name || '').trim())) : null;
    return e.siempre && !card ? { ...e, ...e.siempre, card: null } : { ...e, card };
  }).filter((e) => !e.carta || e.card || e.siempre);
}

/** Suma los efectos de los estados activos. */
export function efectosActivos(activos, s) {
  const t = { armaCon: '', concBono: 0, concFuente: '', ventHab: {}, ca: 0, danoFUE: 0, atqArma: 0, danoArma: 0, ventAtqFUE: [], ventAtq: [], ventConj: [], cdConj: 0, fuenteCd: '', vel: 0, resist: [], fuentesAtq: [], fuentesDano: [], ventSalv: {}, ventPrueba: {}, sinConjuros: null };
  (activos || []).forEach((a) => {
    const def = ESTADOS.find((e) => e.id === a.id);
    if (!def) return;
    const f = def.efectos(s) || {};
    t.ca += f.ca || 0;
    t.danoFUE += f.danoFUE || 0;
    t.atqArma += f.atqArma || 0;
    if (f.atqArma) t.fuentesAtq.push([def.nombre, f.atqArma]);
    if (f.ventAtq) t.ventAtq.push(def.nombre);
    if (f.ventConj) t.ventConj.push(def.nombre);
    if (f.cdConj) { t.cdConj += f.cdConj; t.fuenteCd = def.nombre; }
    t.vel += f.vel || 0;
    (f.resist || []).forEach((x) => { if (!t.resist.includes(x)) t.resist.push(x); });
    if (f.ventAtqFUE) t.ventAtqFUE.push(def.nombre);
    (f.ventSalv || []).forEach((ab) => { (t.ventSalv[ab] = t.ventSalv[ab] || []).push(def.nombre); });
    (f.ventPrueba || []).forEach((ab) => { (t.ventPrueba[ab] = t.ventPrueba[ab] || []).push(def.nombre); });
    if (def.sinConjuros && !t.sinConjuros) t.sinConjuros = def.nombre;
    if (f.armaCon) t.armaCon = f.armaCon;
    if (f.concBono) { t.concBono += f.concBono; t.concFuente = def.nombre; }
    (f.ventHab || []).forEach((h) => { (t.ventHab[h] = t.ventHab[h] || []).push(def.nombre); });
  });
  return t;
}

/** Suma un número fijo a una tirada de daño («1d12+3» → «1d12+3+2»), también en cada opción «a / b». */
export const sumarADano = (dmg, n) => (!n || !dmg ? dmg : String(dmg).split(' / ').map((p) => {
  if (/^\d+$/.test(p.trim())) return String(Number(p) + n); // número fijo: 3 → 5
  const m = p.match(/^(.*?)([+-−]\d+)$/); // «1d12+3» → «1d12+5»
  if (m && /d\d/.test(m[1])) { const t = Number(m[2].replace('−', '-')) + n; return `${m[1]}${t >= 0 ? '+' : ''}${t}`; }
  return `${p}${n >= 0 ? '+' : ''}${n}`;
}).join(' / '));

/** ¿La tirada de arma usa Fuerza? (desglose de armas: [['Fuerza', 3], …]; golpe sin armas: por su nota) */
export const usaFuerza = (r) => r?.grupo === 'Armas' && (r.desglose?.[0]?.[0] === 'Fuerza' || (!r.desglose && !/artes marciales/i.test(r.nota || '')));

/** Variables de color de un estado (rgba, sin color-mix: funciona en navegadores viejos). */
export function tinteEstado(hex) {
  const h = String(hex || '#e8c468').replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  const a = (x) => `rgba(${r}, ${g}, ${b}, ${x})`;
  return { '--ef': `#${h}`, '--ef-bg': a(0.1), '--ef-bg2': a(0.2), '--ef-borde': a(0.55), '--ef-brillo': a(0.7) };
}

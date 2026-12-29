// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\ligaT3.js
// Reglas de la Liga de Aventureros Multiversales · Temporada 03 (El Café de Javier).
// Fuente: «Liga de Aventureros T3 · Guía de Reglas» (revisada con la versión en diapositivas) y «Religiones de
// Meánbhit · T3». Para otra temporada, copiar este archivo y cambiar los datos.
// Solo se incluye lo que afecta a la ficha y a las cartas; los objetos (píldoras, pergaminos, armas, oro) quedan fuera.
//
// TEMPORADA NUEVA: copia este archivo como ligaT4.js, cambia LIGA (id, textos, facciones, reglas, baneos, rangos) y
// las cartas o avisos propios de esa temporada, y cambia la línea de datos/liga.js. Nadie importa este archivo
// directo: todo pasa por datos/liga.js.
import { partesLibro } from './libros';

export const LIGA = {
  id: 'liga-t3',
  corto: 'T3', // para etiquetas cortas («Liga T3» en las cartas)
  nombre: 'Liga de Aventureros · T3',
  temporada: 'Temporada 3', // lo que se imprime junto al logo (el logo ya dice «Liga de Aventureros»)
  sede: 'El Café de Javier',
  mundo: 'Meánbhith',
  // Presentación de la temporada (diapositivas oficiales de la Liga), resumida con nuestras palabras
  titulo: 'Los Ecos del Vacío',
  formato: 'Campaña West Marches · D&D 5e 2024',
  inicio: '16 de enero',
  historia: {
    sinopsis: [
      'Hace menos de diez años, Pravia y Edín libraron la Gran Guerra, el mayor conflicto que el plano recuerda: destrucción, muertes, hambrunas y escasez en todo el mundo.',
      'El final fue extraño. Un monje de los Custodios del Saber bajó de un monasterio en la montaña más alta y se reunió en secreto con la Zarina Vladilena I y un grupo de Asambleístas de Edín. Nadie sabe qué hizo, pero tras esa reunión la guerra terminó y todo volvió a como estaba antes.',
      'La reconstrucción avanza, pero las dos potencias viven una Guerra Fría… y eso está a punto de cambiar.',
    ],
    campana: [
      'Los personajes son aventureros de Meánbhith que responden al llamado de los mecenas para encontrar al salvador: el monje. Con el tiempo se verá si lo hacen por salvar al mundo o por una agenda propia.',
      'Hay que seguir los rastros que el monje dejó en otras personas y las pistas, de las más tenues a las más obvias, recorriendo un continente tan tenso que cualquier incidente puede encender un nuevo conflicto.',
    ],
    mundo: [
      'Meánbhith es un mundo remoto y pequeño: dos continentes chicos unidos por un istmo estrecho.',
      'Los mares lejos de la costa destrozan a cualquier barco que se adentre, así que desde hace más de mil años sus pueblos viven confinados a este territorio.',
    ],
  },
  // Lugares del Mar del Medio y alrededores (mapa de los bastiones de la T3)
  lugares: ['Acquaviva', 'Base da Serra', 'Corallo', 'El Istmo', 'Forte da Atalaia', 'Forte da Garganta', 'Golfo de Levante', 'Grenzwacht', 'Isla Sokol',
    'Kelámare (sede de la Armada Unida)', 'La Cumbre', 'Lucerna', 'Mar del Medio', 'Maresia', 'Monte Fumo', 'Murello', 'Mysovoy', 'Nebbiosa', 'Nueva Ondina',
    'Páramo Oeste', 'Porto Cenere', 'Portofosco', 'Secche delle Campane', 'Sommeria', 'Svetgrad', 'Carvalhal'],
  // Preguntas frecuentes de la temporada (resumido con nuestras palabras)
  premisa: {
    inspiracion: 'Está inspirada, de lejos, en «El acercamiento a Almotásim», un cuento de Jorge Luis Borges.',
    mision: 'La misión principal es la búsqueda sin descanso de un alma, siguiendo las huellas que dejó en otras personas.',
    ambientacion: 'No copia ninguna época histórica concreta, aunque cada facción toma algo de una.',
  },
  // Identidad visual de la Liga (archivos en frontend/public/liga)
  tema: { logo: '/liga/logo-liga.webp', emblema: '/liga/emblema-liga.webp', fondo: '/liga/fondo-liga.webp' },
  // Nivel de inicio por mesa
  mesas: { regular: { nombre: 'Sesión regular', nivel: 3 }, rookies: { nombre: 'Rookies (niveles 1–4)', nivel: 1 } },
  nivelInicioMax: 5,
  puntos: 27, // compra de puntos obligatoria
  facciones: [
    { id: 'pravia', name: 'El Dominio de Pravia', ubicacion: 'el norte', lema: 'Por la Luz y la Corona', gobierno: 'Teocracia absolutista gobernada por una Zarina Ilustrada.',
      geografia: 'Accidentada; cruento invierno más allá de la Torre Resonante.', religion: 'Iglesia Ortodoxa de la Revelación Divina mediante la Luz Celestial.',
      inspiracion: 'Nombres y títulos del Imperio Ruso y del Imperio Otomano.', nombres: 'de sonido ruso u otomano (como Zarina, Archimandrita o Svetgrad)',
      especies: ['humano', 'goliat', 'enano', 'orco'], escudo: '/liga/escudo-pravia.webp', color: '#5b2a86', color2: '#d4af37',
      // Lore ampliado («Las tres facciones de Meánbhith», T3), resumido con nuestras palabras. retrato = archivo en liga/img
      lore: {
        historia: [
          'Pravia es el continente del norte: bosques secos, cordilleras e inviernos crudos. Durante siglos fue una tierra de pueblos sueltos a merced de caciques locales.',
          'Cuenta la leyenda que unos pocos náufragos llegaron al noroeste en los restos de una nave de madera y acero. Los unía una fe férrea en La Luz, y resistieron un saqueo tras otro.',
          'Su guía, Mikael I Vostok, fue el primer Zar: conquistó el continente por convicción o por la fuerza, cambió las creencias locales por la fe en La Luz y la magia, e impuso una sociedad de estamentos rígidos.',
        ],
        hitos: [['978 D.D.', 'Unificación (después del Diluvio)'], ['Gustav III', 'el Zar que la completó']],
        sociedadTitulo: 'La Corona y la Luz',
        sociedad: [
          'La nobleza paga tributo al Zar y gobierna las provincias.',
          'El Colegio de Magos forma a los magos y persigue la magia arcana sin licencia: hay recompensa por los hechiceros fuera de la ley, y en las grandes ciudades las hogueras de brujos atraen público.',
          'La Iglesia de la Luz premia a los artistas que embellecen templos y ciudades.',
          'Lejos de las ciudades la vida es dura: no es raro toparse con bestias y monstruosidades.',
        ],
        recienteTitulo: 'Vladilena I Vostok, la Zarina Ilustrada',
        reciente: [
          'Hace 11 años el Zar Kirill II abdicó en su hija mayor, que tenía 14 años. La corte aceptó pensando que sería fácil de manejar.',
          'Vladilena desarmó todo intento de imponerle un Consejo de Regentes y gobernó con mano firme: grandes obras de riego, caminos nuevos y, en la Gran Guerra, al frente de sus tropas.',
          'Firmada la paz, visitó la Torre Resonante y partió al norte, hacia la Desolación, con toda su corte. No ha vuelto a la capital.',
        ],
        autoridadesTitulo: 'Autoridades',
        autoridades: [
          { nombre: 'Vladilena I Vostok', cargo: 'Zarina de Pravia', nota: 'Llegó al trono con 14 años y no pisa la capital desde el fin de la guerra.', retrato: 'pravia-vladilena' },
          { nombre: 'Yevdokia Nostradova', cargo: 'Vidente Mayor del Colegio de Magos', nota: 'Cada invierno publica cien profecías: todos las discuten, nadie las descifra.', retrato: 'pravia-yevdokia' },
          { nombre: 'Yefim Rasputin', cargo: 'Director de la Tercera Sección', nota: 'Un campesino al que el pueblo llama santo, aunque la Iglesia nunca lo ordenó.', retrato: 'pravia-yefim' },
          { nombre: 'Ignat Kharagh', cargo: 'Comandante de la Guardia Varega', nota: 'Protege a la Zarina desde que ella tenía 14 años.', retrato: 'pravia-ignat' },
          { nombre: 'Ksenia II', cargo: 'Matriarca de la Iglesia de la Luz', nota: 'Una goliat que oficia descalza; la llaman «la Montaña que reza».', retrato: 'pravia-ksenia' },
        ],
      } },
    { id: 'edin', name: 'La Liga de Edín', ubicacion: 'el sur', lema: 'Mérito, Ley y Concordia', gobierno: 'Federación de naciones gobernada por una Asamblea de Representantes.',
      geografia: 'Planicies, valles al norte y desiertos secos hacia el sur.', religion: 'Libertad de culto; varía por región.',
      inspiracion: 'Nombres de la Península Ibérica; su forma de gobierno no imita a ninguna nación real.', nombres: 'y apellidos de sonido ibérico',
      especies: ['elfo', 'gnomo', 'humano', 'tiflin'], escudo: '/liga/escudo-edin.webp', color: '#2f6b3a', color2: '#c3c9cc',
      lore: {
        historia: [
          'Edín son las tierras del sur: un territorio árido donde las culturas crecieron a orillas de dos ríos. Nunca hubo una sola potencia: cinco reinos se disputaban las fronteras.',
          'Cuando Pravia se unificó, los reinos propusieron defenderse juntos de una invasión del norte. Sus ministros, muchos de ellos plebeyos ascendidos por su talento, fueron más lejos y tramaron una Liga de Naciones que dejó a las casas reales un papel simbólico.',
        ],
        reinos: ['Maresia', 'Carvalhal', 'Serra', 'Lezíria', 'Suão'],
        sociedadTitulo: 'El Cuadro de Burócratas',
        sociedad: [
          'Dos siglos y medio después casi no quedan rastros de los cinco reinos: hoy hay una cultura sureña bastante uniforme.',
          'Gobierna un aparato estatal muy elaborado, el Cuadro de Burócratas, que nombra a funcionarios y gobernadores.',
          'Cualquier edinense puede postular, pero solo entran los más capaces: hay un largo examen anual de ciencias y leyes, y del 20% de mejor puntaje, quienes superan el 96% pasan a una entrevista.',
          'Los Cuadros de cada región eligen a sus representantes en la Asamblea, que legisla para toda la Liga.',
          'Se valoran la ciencia y la educación, con becas para los mejores artificieros. Su gente es práctica, agnóstica y emprendedora.',
        ],
        hitos: [['Anual', 'examen de admisión'], ['96%', 'puntaje mínimo'], ['20%', 'los mejores pasan a entrevista']],
        recienteTitulo: 'Historia reciente · capital: Carvalhal',
        reciente: [
          'Nadie discute la eficacia del Estado edinense, pero su burocracia tiene rendijas que algunos nobles y mercaderes saben aprovechar.',
          'Se murmura, siempre en voz baja, que hay burócratas muy atentos con ciertos benefactores, y que más de una campaña a la Asamblea se pagó con generosidades que nadie nombra.',
          'Durante un siglo mandó el Partido Gris. Un año después del ascenso de la Zarina, tres barcos edinenses se perdieron en una zona de pruebas del Colegio de Magos, y ese partido impulsó la declaración de guerra: así empezó la Gran Guerra.',
          'Hoy crecen el Partido Rojo, que quiere mano dura contra Pravia, y el Partido Verde, que pide frenar el crecimiento de las ciudades por miedo a La Cazadora.',
          'La conversión de Maresia es un asunto delicado: los Cuadros más importantes del continente se están reuniendo en su puerto para investigarla.',
        ],
        autoridadesTitulo: 'Autoridades',
        autoridades: [
          { nombre: 'Bento Ferraz', cargo: 'Asambleísta por Maresia', nota: 'Orco de familia praviana; aprobó el examen del Cuadro al tercer intento.', retrato: 'edin-bento' },
          { nombre: 'Simão Corvelo', cargo: 'Asambleísta por Carvalhal', nota: 'Fue quien llevó a votación la declaración de la Gran Guerra.', retrato: 'edin-simao' },
          { nombre: 'Aurélia de Serra', cargo: 'Asambleísta por Serra', nota: 'Elfa de unos 380 años; copió a mano un borrador del pacto que fundó la Liga.', retrato: 'edin-aurelia' },
          { nombre: 'Joaquim Lobato', cargo: 'Comisionado de la Flota', nota: 'Historiador que defendió un vado once noches sin presentar batalla.', retrato: 'edin-joaquim' },
          { nombre: 'Benedita «Dita» Sarmento', cargo: 'Directora del Arsenal do Poente', nota: 'Gnoma inventora; va a la Asamblea con el guardapolvo manchado.', retrato: 'edin-dita' },
          { nombre: 'Isabella III de Maresia', cargo: 'Reina de Maresia', nota: 'No gobierna, pero quizás es la persona más querida de su reino.', retrato: 'edin-isabella' },
        ],
      } },
    { id: 'inundadas', name: 'Las Ciudades Inundadas', ubicacion: 'el ecuador, en el Mar del Medio', lema: 'Libres sobre la Marea', gobierno: 'Ciudades-Estado independientes dirigidas por casas mercantiles con poderío naval, gobernadas por familias reales o un Consejo de Notables.',
      geografia: 'Islas con ciudades bajo el nivel del mar, cruzadas por canales.', religion: 'Mayoritariamente agnóstica; templos a la Luna y las Mareas.',
      inspiracion: 'Muy inspiradas en las ciudades italianas del Renacimiento: casas mercantiles, intrigas y poder naval.', nombres: 'de sonido italiano renacentista',
      especies: ['draconido', 'mediano', 'enano'], escudo: '/liga/escudo-inundadas.webp', color: '#1f5f78', color2: '#d29a50',
      lore: {
        historia: [
          'En el Mar del Medio hay un racimo de islas donde nacieron pequeñas ciudades-estado, cada una con su Consejo de Notables o su familia real. Casi todas están bajo el nivel del mar, y sus canales se recorren en góndola.',
          'Ninguna fue lo bastante fuerte para dominar a las demás, y todas dependen de lo que importan de Pravia o de Edín.',
          'Volcanes y terremotos castigan la región: el mar se ha tragado islas, y otras han brotado sin aviso.',
        ],
        sociedadTitulo: 'Neutralidad y comercio',
        sociedad: [
          'Las ciudades-estado prosperan siendo neutrales: son puertos y enclaves de comercio.',
          'Casi todas aportan barcos y gente a la Armada Unida, la flotilla que patrulla los mares contra los piratas.',
          'Vivir ahí es carísimo. Quien no paga las cuotas anuales de los consejos puede terminar desterrado, o algo peor: esclavizado, porque son el único lugar del mundo donde la esclavitud es legal.',
          'Su gente es casi toda agnóstica, aunque se rinde culto a las mareas y a la luna.',
        ],
        recienteTitulo: 'Historia reciente',
        reciente: [
          'Las Ciudades Inundadas pagaron caro la Gran Guerra: el comercio por mar se cortó y los bienes de las islas sufrieron mucho daño colateral.',
          'Para que no se repita, sus gobernantes y comerciantes financian la búsqueda de Almotásim, el monje que detuvo la guerra, con la esperanza de que vuelva a hacerlo.',
          'Marineros de la Armada Unida hablan de criaturas extrañas bajo el mar, pero ninguna autoridad lo ha confirmado.',
        ],
        autoridadesTitulo: 'Comerciantes que financian la búsqueda de Almotásim',
        autoridades: [
          { nombre: 'Fiammetta Doravanti', cargo: 'Dracónida · Naviera de Porto Cenere', nota: 'Perdió media flota en la Gran Guerra; hoy pone los barcos de la expedición.', retrato: 'inundadas-fiammetta' },
          { nombre: 'Baldassare Montesale', cargo: 'Enano · Mercader de sal de Acquaviva', nota: 'Vende sal en los diez puertos y paga las provisiones de cada viaje.', retrato: 'inundadas-baldassare' },
          { nombre: 'Pia Zafferani', cargo: 'Mediana · Especiera de Sommersa', nota: 'Comercia por igual con Pravia y con Edín, y paga en oro cada pista sobre el monje.', retrato: 'inundadas-pia' },
        ],
      } },
  ],
  // Nota del DM sobre elegir facción
  notaFacciones: 'Elegir una facción de inicio implica cierta afiliación. Si quieres ser de una región y pertenecer a otra facción, puedes decir que naciste allá y migraste. Pravia, una teocracia absolutista, y Edín, una democracia imperfecta, serán el foco de la historia; para algo más neutral, el DM recomienda las Ciudades Inundadas.',
  alineamientos: ['Legal bueno', 'Neutral bueno', 'Caótico bueno', 'Legal neutral', 'Neutral', 'Caótico neutral'],
  alineamientosMalvados: ['Legal malvado', 'Neutral malvado', 'Caótico malvado'],
  // Conjuros prohibidos del PHB (los de otros libros se reconocen por nombre en prohibidoLiga)
  conjurosProhibidos: ['buenas-bayas'],
  prohibidosTexto: 'Silvery Barbs, Goodberry y Aura of Evasion; conjuros 2014 no republicados en 2024; dotes y trasfondos de Arcana Unleashed y los trasfondos que piden una ambientación; los objetos Enspelled, Goblin Jumper Ropes, Repeating Shot y Spiked Shield; del libro de WoW, las clases héroe (Death Knight, Demon Hunter y Evoker) con sus conjuros, la dote Hot Streak y el crafteo. Vale igual para la mesa de Rookies.',
  houseRules: [
    'No hay flanqueo.',
    'Poción en uno mismo: Acción adicional; en otro: Acción.',
    'No se puede tener más de una poción activa en uno mismo.',
    'Los espacios de sintonía se comparten con familiares e invocaciones.',
    'Los familiares actúan siempre después de su dueño.',
    'Se requiere competencia para usar las propiedades mágicas de un objeto.',
    'El downtime en el Café sucede en tiempo real: no se permiten «desfases» (por ejemplo, hijos que crecen un año en un mes).',
    'Los Artificers no pueden prestar armaduras ni equipo +1 a otro personaje.',
  ],
  // Progresión, loot y objetos propios de la Liga (guía T3)
  progresion: [
    'Se sube de nivel por experiencia: cada sesión da experiencia, haya combate o no. El DM puede dar algo extra a quien destaque en la mesa.',
    'Un personaje suma la experiencia de dos partidas por semana. Si juega una tercera, cuentan las dos más altas.',
    'Se permite multiclase.',
    'Campaña West Marches: mejor un trasfondo corto; los DM no pueden armar arcos individuales para cada personaje. Nada de metagaming.',
  ],
  lootTienda: [
    'En la tienda se puede comprar cualquier objeto del PHB y los componentes materiales (por ejemplo, gemas de 300 po).',
    'El loot con valor en oro (un collar de 200 po) se reparte entre todo el grupo al terminar la sesión: nadie se lo queda solo.',
    'Todo el loot lo ven todos los personajes: no se puede lootear a escondidas.',
    'Robar a un compañero, hacer trampa o metagamear en exceso se penaliza.',
  ],
  homebrew: [
    ['Scroll dorado', 'Un pergamino que puede usar cualquier personaje con la dote «Spellcaster».'],
    ['Arma masterwork', 'Arma con +1, +2 o +3 que no cuenta como mágica.'],
  ],
  // Objetos uncommon que no se pueden tener al empezar (tampoco por la tabla de beneficios)
  itemsInicioRestringidos: [
    'Objetos que mejoran tu CA (por ejemplo, Cloak of Protection)',
    'Objetos que suben una característica o la llevan a 19',
    'Objetos que dan velocidad de vuelo (Broom of Flying, Winged Boots)',
    'Armas o armaduras de un mineral especial (adamantina…)',
    'Objetos Enspelled',
    'Objetos del Deck of Many Things',
    'Instrument of the Bards',
    'Robe of Useful Items',
  ],
  // Bastiones de la T3: islotes o islas artificiales en el Mar del Medio
  bastionReglas: [
    'Crear un bastión pide como mínimo 3 personajes de nivel 5; al empezar la temporada, como máximo 5 jugadores.',
    'El segundo personaje de un jugador que quiera sumarse paga una cuota de 1500 po.',
    'Un personaje solo puede estar en un bastión a la vez; pueden vivir en él personajes de cualquier nivel.',
    'Cada personaje que entra reduce 4 días la construcción de un edificio (mínimo una semana).',
    'Islote: tierra recién alzada; necesita el patronazgo de Edín, Pravia o una Ciudad Inundada, y todos sus miembros deben ser de la misma facción.',
    'Isla artificial: plataforma sobre pilotes o cascos; puede ser independiente o aceptar un patrón.',
    'Las reglas de construcción son las del Manual de Outposts (solo cambia la ambientación). Los eventos de bastión usan tablas propias.',
    'Es opcional: quien entra se compromete a leer sus reglas y a mantener el roleplay con los pies en la tierra.',
  ],
  // Religiones de Meánbhith (documento «Religiones de Meánbhit · T3»). Cada una con las clases y subclases que
  // le van; es ambientación: no bloquea nada. Para sumar otra, agrega una entrada con la misma forma.
  religiones: [
    { id: 'luz', nombre: 'La Luz', alineamiento: 'Legal neutral', region: 'Religión principal de Pravia',
      texto: 'La Iglesia Ortodoxa de la Revelación Divina mediante la Luz Celestial adora los mensajes del Arcángel Armisael, que llevaron a un pueblo antiguo a cruzar el mar hasta el norte de Meánbhith. Es monoteísta y niega a los demás dioses. Predica que la realidad está por acabarse y que solo la disciplina y el orden frenan a la oscuridad que devora mundos.',
      detalles: ['Los Archimandritas interpretan los rayos de luz que caen sobre la Gran Basílica de Svetgrad.', 'La Cofradía de Sombras (clérigos, paladines, asesinos y bárbaros zelotes) caza amenazas infernales: en Pravia a la vista, en Edín en secreto.'],
      clases: [['clerigo', 'Vida, Luz, Disciplina, Guerra'], ['barbaro', 'Senda del Zelote'], ['paladin', 'Devoción, Gloria, Venganza, lo Sagrado'], ['bardo', 'Conocimiento, Valor'], ['brujo', 'Patrón Celestial']],
      notaDm: 'Si la Canción del Creador se inspira en el cristianismo medieval, la Luz es su contraparte ortodoxa: más barroca e intransigente.' },
    { id: 'mareas', nombre: 'Culto a las Mareas', alineamiento: 'Caótico neutral', region: 'Ciudades Inundadas y norte de Edín',
      texto: 'Casi todo navegante se encomienda a las mareas antes de zarpar, a menudo con canciones alegres en las primeras horas de viaje. No tiene institución y sus ritos son dispersos; las navieras contratan druidas y chamanes para bendecir los barcos nuevos.',
      detalles: ['Las religiones organizadas lo ven como superstición, pero muchos capitanes juran haber visto intervenciones en alta mar.', 'Los más devotos dicen recibir instrucciones del mar y creen que el culto mantiene a las bestias del océano lejos del Mar del Medio.'],
      clases: [['brujo', 'Patrón Primigenio (Great Old One)'], ['druida', 'Círculo del Mar, de las Estrellas, de la Luna']] },
    { id: 'ingenios', nombre: 'El Señor de los Ingenios', alineamiento: 'Neutral bueno', region: 'Ciudades de Edín',
      texto: 'Patrón de obreros, orfebres y artífices. Sus fieles creen que el mundo era una llanura hasta que el Señor tomó su martillo y dio forma a continentes, montañas y ríos. Es la deidad principal de Carvalhal; sus ritos son simples, porque le importan las obras y no las palabras.',
      detalles: ['Las facciones nacionalistas de Edín lo atan a la identidad sureña.', 'Dicen que visita los talleres de sus devotos como un trabajador que todos sienten conocido, pero cuyo nombre nadie recuerda.'],
      clases: [['clerigo', 'Conocimiento, Vida, Arcano'], ['paladin', 'Devoción'], ['bardo', 'Valor'], ['druida', 'Círculo de las Alimañas']] },
    { id: 'cazadora', nombre: 'La Cazadora', alineamiento: 'Neutral', region: 'Bosques de Pravia y Edín',
      texto: 'Los círculos druídicos adoran a la Cazadora, guerrera salvaje con lanza y arco que rastrea y castiga a quien profana los bosques. Es deidad de venganza y de protección de la naturaleza.',
      detalles: ['Su flecha persigue al pecador y lo alcanza en el corazón, tarde o temprano.', 'Resiente al Señor de los Ingenios por haberse llevado a la gente a las ciudades: ambos cultos se detestan.'],
      clases: [['clerigo', 'Luz'], ['paladin', 'Venganza, los Ancestros'], ['bardo', 'Valor'], ['druida', 'Círculo de la Tierra, del Mar'], ['barbaro', 'Senda del Árbol del Mundo, de los Elementos']] },
    { id: 'viajero', nombre: 'El Viajero', alineamiento: 'Caótico bueno', region: 'Ciudades de todo el mundo',
      texto: 'Patrón de las artes, la ilusión y el engaño, adorado sobre todo por trovadores e ilusionistas. Vaga entre los planos y pasa largas temporadas en el Feywild. Se presenta como un consejero amable, alguien que reescribe leyes a favor de los desposeídos o un bardo que pide monedas.',
      detalles: ['Vela por la gente común… pero nunca aceptes un favor del Viajero: lo cobrará tarde o temprano, para fines difíciles de entender.'],
      clases: [['clerigo', 'Engaño'], ['brujo', 'Patrón Feérico (Archfey)'], ['bardo', 'Danza, Glamour']] },
    { id: 'mecanismo', nombre: 'El Mecanismo', alineamiento: 'Legal neutral', region: 'Torre Resonante',
      texto: 'Al terminar la unificación de Pravia, el Zar Gustav decretó que la Torre Resonante seguiría independiente mientras sirviera a la Luz. Es el único lugar del continente norte donde la Cofradía no puede entrar. Sus discípulos bendicen y agradecen a algo vago que llaman «el Mecanismo», que mantiene el andar del mundo.',
      detalles: ['Los pocos que los vieron en acción los han visto lanzar invocaciones en su nombre.', 'Su secretismo deja poca documentación, pero los eruditos no dudan en llamarlo deidad.'],
      clases: [['clerigo', 'Conocimiento'], ['brujo', 'Patrón Vestigio'], ['bardo', 'Conocimiento']] },
    { id: 'timno', nombre: 'Timnó', alineamiento: 'Neutral malvado', region: 'Norte de Pravia; cultos en el resto del mundo',
      texto: 'Dios de la muerte, la oscuridad y el más allá. Antes de la Luz, las regiones remotas de la Desolación lo adoraban abiertamente. Una pintura antigua de la familia Vostok lo muestra como un mago esquelético que guía hordas de no muertos por la nieve contra una escuadra de ángeles.',
      detalles: ['La Luz quemó en las plazas a los caciques y chamanes que decían servirle, pero quedan rezagos.', 'Se dice que quien le rinde culto y cruza la Desolación de noche es protegido por los espíritus de sus antepasados.', 'En Edín es costumbre encender una vela y rogarle que no se lleve aún a los seres queridos.'],
      clases: [['clerigo', 'Arcano, Tumba, Sombra'], ['brujo', 'Patrón Imperecedero (Undying)'], ['bardo', 'Espíritus'], ['paladin', 'Juramento de la Hoja de Ébano (prohibido en la Liga: clase héroe de WoW)']] },
  ],
  // Lo que queda fuera de la Liga, en detalle (se muestra en «Detalles baneados para la Liga»)
  baneados: [
    { que: 'Conjuros', items: ['Silvery Barbs (Púas Plateadas)', 'Goodberry (Buenas Bayas): se oculta de la lista', 'Aura of Evasion (Aura de Evasión)', 'Conjuros de 2014 que no se republicaron en 2024', 'Los conjuros de las clases héroe del libro de WoW (Death Knight, Demon Hunter y Evoker)'] },
    { que: 'Clases y subclases', items: ['Clases héroe del libro de WoW: Death Knight (Juramento de la Hoja de Ébano), Demon Hunter y Evoker', 'Cualquier clase o subclase de un libro de 2014'] },
    { que: 'Dotes', items: ['Todas las dotes de Arcana Unleashed', 'Hot Streak (libro de WoW)', 'Inscription Adept y el resto del crafteo del libro de WoW', 'Dotes que piden una ambientación: Marcas de Dragón (y sus versiones mayores), Boon of Siberys y los Dones Oscuros de Ravenloft'] },
    { que: 'Trasfondos', items: ['Los que dan una dote de Arcana Unleashed', 'Los que piden una ambientación: herederos de casa de Eberron (House … Heir) y Aberrant Heir; Mist Wanderer y Spirit Medium de Ravenloft', 'Sí se permiten Haunted One e Investigator, con su dote normal (Survivor o Sharp Eye), no con el Don Oscuro'] },
    { que: 'Libros', items: ['Todo lo de los libros de 2014', 'Se permiten los libros de D&D 2024: PHB, Heroes of Faerûn, Astarion’s Book of Hungers, Eberron: Forge of the Artificer, Lorwyn: First Light, Netheril’s Fall, Ravenloft: The Horrors Within, Arcana Unleashed (con sus baneos) y el de WoW (con sus baneos). Sin excepciones.'] },
    { que: 'Personaje', items: ['Alineamientos malvados (legal, neutral o caótico malvado)', 'Características que no se hagan con compra de 27 puntos', 'Personajes sin facción de origen'] },
    { que: 'Objetos', items: ['Objetos Enspelled', 'Goblin Jumper Ropes', 'Repeating Shot', 'Spiked Shield', 'Los Artificers no pueden prestar armaduras ni equipo +1 a otro personaje'] },
    { que: 'Objetos de inicio (personajes del reset)', items: ['Objetos que mejoran tu CA (Cloak of Protection…)', 'Objetos que suben una característica o la llevan a 19', 'Objetos que dan vuelo (Broom of Flying, Winged Boots)', 'Armas o armaduras de mineral especial (adamantina…)', 'Objetos Enspelled o del Deck of Many Things', 'Instrument of the Bards y Robe of Useful Items'] },
    { que: 'Libro de WoW', items: ['Clases héroe: Death Knight, Demon Hunter y Evoker, con los conjuros propios de esas subclases', 'La dote Hot Streak', 'Las opciones de crafteo (se evaluarán para la próxima temporada)', 'Sí se permiten los demás conjuros del libro'] },
  ],
  // Rangos por XP combinada de la temporada anterior. Los beneficios se acumulan, salvo el nivel de inicio (se usa el más alto).
  // objetos: lo que da el rango y no es carta (va al Baúl; los mágicos los aprueba el DM y respetan los de inicio restringidos)
  rangos: [
    { n: 0, nombre: 'Sin rango', xp: 0 },
    { n: 1, nombre: 'Rango I', xp: 2700, cartas: ['recomendacion'], objetos: ['2 pociones de curación menor', '50 po'] },
    { n: 2, nombre: 'Rango II', xp: 6500, cartas: ['pildora-ii'], objetos: ['Un objeto mágico común a elegir'] },
    { n: 3, nombre: 'Rango III', xp: 14000, nivelInicio: 4, objetos: ['Un arma masterwork +1 o una Wand of the War Mage +1'] },
    { n: 4, nombre: 'Rango IV', xp: 23000, cartas: ['favor', 'babel'] },
    { n: 5, nombre: 'Rango V', xp: 34000, nivelInicio: 5, cartas: ['nombre-conocido'] },
    { n: 6, nombre: 'Rango VI', xp: 48000, objetos: ['Dos a elegir: 3 antitoxinas · 2 aguas benditas (25 po) · Sending Stones · Glamerweave (común) · Horn of Silent Alarm'] },
    { n: 7, nombre: 'Rango VII', xp: 64000, cartas: ['tablilla'], objetos: ['Un objeto mágico uncommon'] },
    { n: 8, nombre: 'Rango VIII', xp: 85000, cartas: ['archivo'], objetos: ['300 po', '1 punto de loot extra en el primer evento de la temporada'] },
    { n: 9, nombre: 'Rango IX', xp: 100000, objetos: ['4500 PX para tu personaje', 'Un objeto mágico uncommon adicional'] },
  ],
  // Rango II: una de tres opciones (cada una son 2 consumibles que se vuelven cartas)
  pildorasII: {
    esquizofrenia: { nombre: 'Píldora de la Esquizofrenia Salvaje', n: 2, efecto: 'el efecto de <i>Hablar con los Animales</i>; la puede usar cualquiera' },
    disfraz: { nombre: 'Scroll dorado de Disfrazarse', n: 2, efecto: 'el efecto de <i>Disfrazarse</i>; lo puede usar cualquiera con la dote «Spellcaster»' },
    heroico: { nombre: 'Píldora del Soldado Heroico', n: 2, efecto: 'el efecto de <i>Heroísmo</i> de nivel 1; la puede usar cualquiera (PG temporales según tu mod. de CON)' },
  },
};

// Nombre de cada beneficio de rango (las cartas que da; para la página de la temporada)
export const NOMBRES_BENEFICIO = {
  recomendacion: 'Carta de Recomendación', 'pildora-ii': 'Dos consumibles a elegir', favor: 'Favor de Facción', babel: 'Píldora de Babel',
  'nombre-conocido': 'Nombre Conocido', tablilla: 'Tablilla de Cera', archivo: 'Fragmento del Archivo',
};

// Contenido de los libros que la Liga prohíbe, por nombre (así se reconoce venga de donde venga)
const n_ = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").toLowerCase().trim();
const WOW_HEROE = new Set([
  // Clases héroe: Death Knight (Oath of the Ebon Blade), Demon Hunter y Evoker
  'oath of the ebon blade', 'demon hunter', 'evoker spells',
  // Conjuros de Death Knight
  'bonestorm', 'chains of ice', 'death and decay', 'death grip', 'frostscythe', 'leeching strike', 'remorseless winter', 'rune strike', 'scourge strike', 'vampiric blood',
  // Conjuros de Demon Hunter
  'chaos nova', 'collapsing star', 'consume soul', 'demon spikes', 'eye beam', 'fel rush', 'fiery brand', 'infernal strike', 'metamorphosis', 'sigil of chains', 'sigil of flame', 'soul reap', 'throw glaive',
  // Conjuros de Evoker
  'azure strike', 'azure sweep', 'blistering scales', 'breath of eons', 'dream breath', 'dream flight', 'ebon might', 'emberstorm', 'emerald blossom', 'eruption', 'lay waste', 'living flame', 'rescue', 'shattering star', 'time dilation', 'upheaval',
].map(n_));
const WOW_CRAFTEO = new Set(['inscription adept'].map(n_));
const CONJUROS_PROHIBIDOS = /silvery barbs|goodberry|aura of evasion|buenas bayas|p[uú]as plateadas|aura de evasi[oó]n/i;
// Requisito de ambientación (la guía de la T3 prohíbe los trasfondos que piden un setting):
// · Eberron: los trasfondos de herederos de casa y Aberrant Heir dan una dote de Marca de Dragón (prerrequisito «Eberron Campaign»).
// · Ravenloft: Mist Wanderer y Spirit Medium solo dan un Don Oscuro (prerrequisito «Ravenloft Campaign»).
//   Haunted One e Investigator sí se pueden usar, con su dote normal (Survivor o Sharp Eye), no con el Don Oscuro.
const TRASFONDOS_AMBIENTACION = /^(house [a-z]+ heir|aberrant heir|mist wanderer|spirit medium)$/;
// Dotes con prerrequisito de ambientación: Marcas de Dragón (y sus versiones mayores), Boon of Siberys y los Dones Oscuros
const DOTES_AMBIENTACION = /^(aberrant dragonmark|mark of [a-z]+|greater (aberrant mark|mark of [a-z]+)|boon of siberys)$/;
const TAG_AMBIENTACION = /marca de drag[oó]n|dragonmark|don oscuro|dark gift/i;

// Contenido propio o del club que la Liga prohíbe (solo avisa; el DM decide). Aplica igual a la mesa de Rookies.
// tipo: 'carta' | 'dote' | 'conjuro' | 'subclase' | 'especie' | 'trasfondo' | 'clase'
export function prohibidoLiga(item, tipo) {
  const l = item?.libro || '';
  const nombre = item?.name || item?.nombre || '';
  const k = n_(nombre);
  if (/hot\s*streak/i.test(nombre)) return 'La dote Hot Streak (libro de WoW) está prohibida.';
  if (/enspelled|goblin jumper rope|repeating shot|spiked shield|escudo con p[uú]as/i.test(nombre)) return `«${nombre}» es un objeto baneado en la Liga.`;
  if (CONJUROS_PROHIBIDOS.test(nombre) && (tipo === 'conjuro' || tipo === 'carta' || tipo === 'dote')) return `«${nombre}» está prohibido en la Liga.`;
  if (WOW_HEROE.has(k) && (!l || /wow/.test(l))) return tipo === 'conjuro' ? `«${nombre}» es un conjuro de clase héroe del libro de WoW: prohibido.` : `«${nombre}» es de una clase héroe del libro de WoW (Death Knight, Demon Hunter o Evoker): prohibida.`;
  if (WOW_CRAFTEO.has(k)) return `«${nombre}» es de crafteo del libro de WoW: prohibido.`;
  const esDote = tipo === 'dote' || (tipo === 'carta' && /dote|feat/i.test(item.tag || ''));
  if (esDote && /(^|,)au(,|$)/.test(l)) return `«${nombre}»: las dotes de Arcana Unleashed están prohibidas.`;
  if (esDote && (DOTES_AMBIENTACION.test(k) || TAG_AMBIENTACION.test(item.tag || ''))) return `«${nombre}» pide una ambientación (${/don oscuro|dark gift/i.test(item.tag || '') ? 'Ravenloft' : 'Eberron'}): prohibida en la Liga.`;
  if ((tipo === 'trasfondo' || (tipo === 'carta' && /trasfondo|background/i.test(item.tag || ''))) && TRASFONDOS_AMBIENTACION.test(k)) return `«${nombre}» pide una ambientación (${/mist|spirit/.test(k) ? 'Ravenloft' : 'Eberron'}): los trasfondos con requisito de ambientación están prohibidos en la Liga.`;
  if ((tipo === 'trasfondo' || (tipo === 'carta' && /trasfondo|background/i.test(item.tag || ''))) && /(^|,)au(,|$)/.test(l)) return `«${nombre}»: los trasfondos que dan dotes de Arcana Unleashed están prohibidos.`;
  if (partesLibro(l).includes('2014')) return `«${nombre}» es de un libro de 2014: no se permite en la Liga.`;
  return '';
}

export const faccionLiga = (id) => LIGA.facciones.find((f) => f.id === id) || null;
export const religionLiga = (id) => (LIGA.religiones || []).find((r) => r.id === id) || null;
// ¿La clase del personaje aparece entre las de esa religión? Devuelve las subclases sugeridas, o ''
export const encajaReligion = (rel, classId) => (rel?.clases || []).find(([c]) => c === classId)?.[1] || '';

// Nivel de inicio permitido según mesa y rango (no se suman: vale el más alto)
export function nivelInicioLiga(liga) {
  if (liga?.mesa === 'rookies') return LIGA.mesas.rookies.nivel;
  const porRango = LIGA.rangos.filter((r) => r.n <= (Number(liga?.rango) || 0) && r.nivelInicio).map((r) => r.nivelInicio);
  return Math.min(LIGA.nivelInicioMax, Math.max(LIGA.mesas.regular.nivel, ...porRango));
}

// Cartas de beneficio que da el rango (acumuladas)
export function beneficiosLiga(liga) {
  if (liga?.mesa === 'rookies') return []; // los rookies no traen rango de la temporada anterior
  const n = Number(liga?.rango) || 0;
  return LIGA.rangos.filter((r) => r.n <= n).flatMap((r) => r.cartas || []);
}

const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Emblema de cada facción para su carta de origen: escudo con sus colores y su símbolo
//   Pravia: corona sobre la Luz · Edín: balanza de la Ley entre laureles · Ciudades Inundadas: luna sobre la marea
const SIMBOLO_FACCION = {
  pravia: (c2) => `<g fill="${c2}" stroke="#fff7d6" stroke-width="0.8"><path d="M47 34l4-9 5 6 4-9 4 9 5-6 4 9z"/><rect x="47" y="34" width="26" height="4" rx="1"/></g><circle cx="60" cy="53" r="8" fill="#fef3c7" stroke="${c2}" stroke-width="1.5"/><g stroke="${c2}" stroke-width="2" stroke-linecap="round"><path d="M60 41v-1M60 66v-1M47 53h1M72 53h1M51 44l1 1M68 61l1 1M51 62l1-1M68 45l1-1"/></g>`,
  edin: (c2) => `<g stroke="${c2}" stroke-width="2" fill="none" stroke-linecap="round"><path d="M60 28v34M46 36h28M52 66h16"/><path d="M46 36l-6 12h12zM74 36l-6 12h12z"/></g><g fill="${c2}"><path d="M40 48h12a6 3 0 0 1-12 0zM68 48h12a6 3 0 0 1-12 0z"/><circle cx="60" cy="27" r="2.5"/></g><g fill="none" stroke="#a7f3d0" stroke-width="1.2"><path d="M38 70c-6-8-6-18 0-26M82 70c6-8 6-18 0-26"/></g>`,
  inundadas: (c2) => `<path d="M66 30a12 12 0 1 0 0 20 9 9 0 1 1 0-20z" fill="#f5e6c8" stroke="${c2}" stroke-width="1.2"/><g fill="none" stroke="${c2}" stroke-width="2.4" stroke-linecap="round"><path d="M38 58c4-4 8-4 12 0s8 4 12 0 8-4 12 0 8 4 10 0"/><path d="M38 66c4-4 8-4 12 0s8 4 12 0 8-4 12 0 8 4 10 0" opacity=".7"/></g>`,
};
export function emblemaFaccion(f) {
  if (!f) return '';
  const s = SIMBOLO_FACCION[f.id];
  return `<svg viewBox="0 0 120 90"><defs><radialGradient id="gfac-${f.id}" cx="50%" cy="45%" r="62%"><stop offset="0%" stop-color="${f.color}" stop-opacity="0.95"/><stop offset="100%" stop-color="#0B0710"/></radialGradient></defs><rect width="120" height="90" fill="url(#gfac-${f.id})"/><g opacity="0.35" stroke="${f.color2}" stroke-width="0.6">${Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8; return `<path d="M60 48L${60 + 70 * Math.cos(a)} ${48 + 70 * Math.sin(a)}"/>`; }).join('')}</g><path d="M60 14l30 8v24c0 18-13 28-30 34-17-6-30-16-30-34V22z" fill="${f.color}" stroke="${f.color2}" stroke-width="2.5"/><path d="M60 19l25 6.5v20.5c0 15-11 23.5-25 28.5-14-5-25-13.5-25-28.5V25.5z" fill="none" stroke="${f.color2}" stroke-width="0.8" opacity=".7"/>${s ? s(f.color2) : ''}</svg>`;
}

// Cartas que agrega la Liga al mazo (formato de buildDeck)
export function cartasLiga(ch) {
  const liga = ch.liga;
  if (!liga?.activa) return [];
  const f = faccionLiga(liga.faccion);
  const out = [];
  const base = { kind: 'liga', theme: 'custom', costSub: `Liga ${LIGA.corto}`, passive: false, prompt: '' };
  if (f) {
    out.push({ ...base, key: 'liga_origen', cost: 'Pasiva', passive: true, tag: `Origen · ${LIGA.nombre}`, name: f.name,
      desc: `<i>«${f.lema}»</i><br><b>Gobierno:</b> ${f.gobierno}<br><b>Religión:</b> ${f.religion}`,
      left: 'Facción de origen', right: LIGA.mundo,
      // Se distingue por facción: sus colores en el marco y su emblema como dibujo
      fac: { id: f.id, name: f.name, color: f.color, color2: f.color2 }, svg: emblemaFaccion(f) });
  }
  out.push({ ...base, key: 'liga_pocion', cost: 'BA', tag: `Regla de la casa · ${LIGA.sede}`, name: 'Beber una poción',
    desc: '<b>En ti:</b> Acción adicional. <b>A otra criatura:</b> Acción.<br>No puedes tener más de <b>una poción activa</b> en ti a la vez.',
    left: 'En otro: Acción', right: 'Regla de la casa' });
  // Fe del personaje (opcional): una carta con su dios y lo que enseña
  const rel = religionLiga(liga.religion);
  if (rel) {
    out.push({ ...base, key: 'liga_fe', cost: 'Pasiva', passive: true, tag: `Fe · ${LIGA.mundo}`, name: rel.nombre,
      desc: `${esc(rel.texto)}<br><b>Alineamiento:</b> ${esc(rel.alineamiento)} · <b>Región:</b> ${esc(rel.region)}`,
      left: rel.alineamiento, right: 'Fe' });
  }
  const ben = beneficiosLiga(liga);
  if (ben.includes('recomendacion')) {
    const patron = liga.recomendacion?.patron?.trim();
    const cond = liga.recomendacion?.condicion?.trim();
    out.push({ ...base, key: 'liga_recomendacion', cost: 'Gratis', tag: 'Beneficio · Rango I', name: 'Carta de Recomendación', uses: { n: 1, rest: 'DL' },
      desc: `${patron ? `Emitida por <b>${esc(patron)}</b>. ` : 'Elige quién te recomendó. '}Una vez al día, <b>Ventaja</b> en una prueba de característica ${cond ? `para <b>${esc(cond)}</b>` : 'relacionada con una condición concreta (el DM la valida)'}.`,
      left: '1 vez al día', right: 'Validada por el DM' });
  }
  if (ben.includes('favor')) {
    out.push({ ...base, key: 'liga_favor', cost: 'Gratis', tag: 'Beneficio · Rango IV', name: 'Favor de Facción', uses: { n: 1, rest: 'T' },
      desc: `Una vez en la temporada, preséntalo ante un dirigente de ${f ? `<b>${f.name}</b>` : 'tu facción'} para pedir <b>refugio, salvoconducto, información o ayuda</b>.`,
      left: '1 por temporada', right: 'Consumible' });
  }
  if (ben.includes('pildora-ii')) {
    const op = LIGA.pildorasII[liga.pildoraII];
    out.push({ ...base, key: 'liga_pildora2', cost: '1A', tag: 'Beneficio · Rango II', name: op ? op.nombre : 'Beneficio del Rango II', uses: { n: op?.n || 2, rest: 'T' },
      desc: op ? `Consumible (×${op.n}). Da ${op.efecto}.` : 'Elige en la Liga una de las tres opciones: Píldora de la Esquizofrenia Salvaje, Scroll dorado de Disfrazarse o Píldora del Soldado Heroico (2 de cada una).',
      left: op ? `×${op.n} · consumible` : 'Elige la opción', right: 'Rango II' });
  }
  if (ben.includes('babel')) {
    out.push({ ...base, key: 'liga_babel', cost: '1A', tag: 'Beneficio · Rango IV', name: 'Píldora de Babel', uses: { n: 3, rest: 'T' },
      desc: 'Consumible (×3). Da el efecto de <i>Don de Lenguas</i>; la puede usar cualquiera.',
      left: '×3 · consumible', right: 'Rango IV' });
  }
  if (ben.includes('nombre-conocido')) {
    const ciudad = liga.ciudad?.trim();
    out.push({ ...base, key: 'liga_nombre', cost: 'Pasiva', passive: true, tag: 'Beneficio · Rango V', name: 'Nombre Conocido',
      desc: `Tu fama te precede en ${ciudad ? `<b>${esc(ciudad)}</b>` : 'una ciudad de Meánbhith a tu elección'}: allí tienes <b>Ventaja en Persuasión</b> para conseguir alojamiento, información o favores.`,
      left: ciudad || 'Elige la ciudad', right: 'Ventaja en Persuasión' });
  }
  if (ben.includes('tablilla')) {
    out.push({ ...base, key: 'liga_tablilla', cost: 'Gratis', tag: 'Beneficio · Rango VII', name: 'Tablilla de Cera', uses: { n: 1, rest: 'T' },
      desc: 'Una vez en la temporada, hazle al DM una pregunta de <b>sí o no</b> sobre el lore y recibe una respuesta verdadera.',
      left: '1 por temporada', right: 'Pregunta al DM' });
  }
  if (ben.includes('archivo')) {
    const secreto = liga.secreto?.trim();
    out.push({ ...base, key: 'liga_archivo', cost: 'Pasiva', passive: true, tag: 'Beneficio · Rango VIII', name: 'Fragmento del Archivo',
      desc: secreto ? esc(secreto) : 'Un secreto de lore multiversal de la Torre Resonante que solo tu personaje conoce. El DM te lo entrega en privado: anótalo aquí.',
      left: 'Secreto', right: 'Torre Resonante' });
  }
  return out;
}

// Avisos de reglas de la Liga para el personaje (no bloquean: el DM tiene la última palabra)
export function avisosLiga(ch, d) {
  const liga = ch.liga;
  if (!liga?.activa) return [];
  const a = [];
  if (!liga.faccion) a.push(`Elige tu facción de origen (obligatorio en la ${LIGA.corto}).`);
  if (!liga.alineamiento) a.push('Elige un alineamiento (no se permiten malvados).');
  else if (LIGA.alineamientosMalvados.includes(liga.alineamiento)) a.push('Los personajes malvados no están permitidos.');
  if ((ch.scoreMethod || '') !== 'compra') a.push(`Las características deben hacerse con compra de ${LIGA.puntos} puntos.`);
  const prohibidos = (ch.spells || []).filter((id) => LIGA.conjurosProhibidos.includes(id));
  if (prohibidos.length) a.push('Tienes un conjuro prohibido en la Liga (Buenas Bayas): quítalo de tu lista.');
  (ch.customCards || []).forEach((c) => { const x = prohibidoLiga(c, 'carta'); if (x) a.push(x); });
  (ch.customSpells || []).forEach((c) => { const x = prohibidoLiga(c, 'conjuro'); if (x) a.push(x); });
  if (ch.useCustomSubclass && ch.customSubclass) { const x = prohibidoLiga(ch.customSubclass, 'subclase'); if (x) a.push(x); }
  if (ch.speciesId === 'propia' && ch.especiePropia) { const x = prohibidoLiga(ch.especiePropia, 'especie'); if (x) a.push(x); }
  if (!ch.backgroundId && ch.customBg) { const x = prohibidoLiga({ ...ch.customBg, name: ch.customBackground || ch.customBg.name }, 'trasfondo'); if (x) a.push(x); }
  const f = faccionLiga(liga.faccion);
  if (f && d && !f.especies.includes(ch.speciesId)) a.push(`Tu especie no es de las más comunes en ${f.name} (es solo una sugerencia).`);
  return a;
}

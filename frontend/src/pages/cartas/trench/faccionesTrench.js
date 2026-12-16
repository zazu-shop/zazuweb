// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\faccionesTrench.js
// Las 6 facciones de Trench Crusade con sus unidades oficiales (perfiles de las reglas gratuitas v1.6.3,
// costes de reclutamiento de Warbands of Trench Crusade v1.0). Las armas se compran aparte en la armería de
// cada facción: cada unidad trae un arma genérica de cada tipo que el jugador renombra y ajusta.
// Para corregir un número o sumar una unidad, edita solo este archivo.

// Arma: tipo 'dist' | 'mele'; mod = dados extra para impactar; herida = dados extra al herir;
// auto = impacta sin tirar; sinHerida = no hace Injury Roll (pone marcas); marcas = marcas que pone al impactar
export const arma = (name, tipo, alcance, extra = {}) => ({ name, tipo, alcance, mod: 0, herida: 0, auto: false, sinHerida: false, marcas: 0, keywords: [], nota: '', ...extra });

// Unidad del catálogo. rango null = no puede disparar (N/A en su perfil)
function u(id, name, cat, cost, limite, mov, rango, mele, armadura, base, keywords, habilidades, arte, extra = {}) {
  const armas = [
    ...(rango === null ? [] : [arma('Arma a distancia', 'dist', '24"', { nota: 'renómbrala con tu arma de la armería' })]),
    arma(rango === null && !extra.conArma ? 'Ataque natural' : 'Arma de melé', 'mele', 'Melé'),
  ];
  return {
    id, name, cat, cost, limite, tag: extra.tag || '', base, arte, mov, rango: rango ?? 0, sinRango: rango === null, mele, armadura,
    keywords, habilidades: habilidades.map(([n, d]) => ({ name: n, desc: d })), armas: extra.armas || armas,
  };
}

// Reglas de dados comunes: abren la carta [G0] de todas las bandas
export const REGLAS_BASE = [
  { name: 'Impacto (2d6)', desc: '**7+** impacta (**12** = crítico: +1D en la Injury Roll). Cobertura o más de la mitad del alcance: **-1D**.' },
  { name: 'Dados +D / -D', desc: '**+1D** = tira 3d6 y suma los **2 más altos** · **-1D** = tira 3d6 y suma los **2 más bajos**.' },
  { name: 'Injury Roll', desc: 'Tras cada impacto: **2d6 - Armadura** (detalle y defensas en **[G5]**).' },
  { name: 'Moral (Break Test)', desc: 'Al perder la mitad de tu banda, al inicio de cada ronda tira **2d6 (7+)** o pierdes la batalla.' },
];

export const FACCIONES = {
  'new-antioch': {
    name: 'The Principality of New Antioch', es: 'Principado de Nueva Antioquía', bando: 'Fieles', arte: 'fortaleza', marcaEnemiga: '',
    descripcion: 'La ciudad-fortaleza de la Iglesia: una potencia militar e industrial cuyas murallas nunca han caído. Su ejército profesional y disciplinado combate al borde de la Puerta del Infierno.',
    reglas: [
      { name: 'Equipos de fuego (Fireteams)', desc: 'Hasta **2 parejas** de modelos se activan juntas y actúan en cualquier orden.' },
      { name: 'Ataque concentrado', desc: 'Si los dos miembros impactan al mismo objetivo en la misma activación, gasta **3 Blood Markers** para que la segunda herida sea una tirada Bloodbath, aunque no esté Down.' },
    ],
    variantes: ['Papal States Intervention Force', 'Éire Rangers', 'Kingdom of Alba Assault Detachment', 'Stoßtruppen of the Free State of Prussia', 'Expeditionary Forces of Abyssinia', 'The Red Brigade'],
    unidades: [
      u('lieutenant', 'Lieutenant', 'elite', 70, '1 (obligatorio)', '6" Inf', 2, 2, 0, '32mm', ['ELITE', 'TOUGH', 'LEADER'], [['On my command!', 'Obliga al rival a activar uno de sus modelos.']], 'espada'),
      u('trench-cleric', 'Trench Cleric', 'elite', 60, '0-1', '6" Inf', 1, 1, 0, '32mm', ['ELITE'], [['God is With Us!', 'Acción RISKY: da un Blessing Marker.'], ['Onwards, Christian Soldiers!', 'Aliados cercanos inmunes a FEAR.']], 'simbolo'),
      u('sniper-priest', 'Sniper Priest', 'elite', 50, '0-2', '6" Inf', 2, -1, 0, '25mm', ['ELITE'], [['Aim', 'Acción RISKY: +2D al siguiente disparo.'], ['Absolute Faith', 'Sus disparos no sufren la penalización por Blood Markers.']], 'diana'),
      u('yeoman', 'Yeoman', 'tropa', 30, 'Cualquiera', '6" Inf', 0, 0, 0, '25mm', [], [['Trench Mole (+10d)', 'Hasta 2 (3 con +1000d) ganan INFILTRATOR.']], 'ballesta'),
      u('shocktrooper', 'Shocktrooper', 'tropa', 45, '0-5', '6" Inf', 0, 1, 0, '25mm', [], [['Shock Charge', 'Al cargar tira 2d6 y se queda el mayor.'], ['Assault Drill', 'Ignora HEAVY en un arma de melé.']], 'martillo'),
      u('combat-engineer', 'Combat Engineer', 'tropa', 80, '0-2', '6" Inf', 1, 0, -2, '25mm', [], [['Demolición', 'Ignora HEAVY en cargas explosivas.'], ['Fortify / De-mine', 'Acciones RISKY: ganar cobertura o desactivar minas.']], 'llave'),
      u('mechanized-heavy', 'Mechanized Heavy Infantry', 'tropa', 85, '0-3', '6" Inf', 1, 0, -2, '32mm', ['STRONG'], [['Machine Armour (+10d)', 'Armadura reforzada o de máquina.']], 'escudo'),
      u('combat-medic', 'Combat Medic', 'tropa', 65, '0-1', '6" Inf', 0, 0, -1, '25mm', [], [['Finish the Fallen', '+1D al herir en melé a objetivos Down.'], ['Expert Medic', '+1D usando el Medi-Kit; inmune a FEAR.']], 'corazon'),
    ],
  },

  'trench-pilgrims': {
    name: 'Trench Pilgrims', es: 'Peregrinos de la Trinchera', bando: 'Fieles', arte: 'antorcha', marcaEnemiga: '',
    descripcion: 'Turbas fanáticas guiadas por Profetas de Guerra que predican visiones del Armagedón. Ganan por desgaste y empuje hacia delante, no por reglas compartidas.',
    reglas: [{ name: 'Sin regla general', desc: 'La lista estándar no tiene regla de facción: toda su fuerza está en sus modelos.' }],
    variantes: ['Procession of the Sacred Affliction', 'War Pilgrimage of Saint Methodius', 'Cavalcade of the Tenth Plague'],
    unidades: [
      u('war-prophet', 'War Prophet', 'elite', 80, '1 (obligatorio)', '6" Inf', 2, 2, 0, '32mm', ['ELITE', 'LEADER'], [['Loudspeakers', 'RISKY +2D: los aliados cercanos avanzan 3" hacia el enemigo.'], ['Memento Mori', '1 vez por partida ignora quedar Out of Action.'], ['Laying on of Hands', 'Cura Blood Markers de un aliado.']], 'libro'),
      u('communicant', 'Communicant', 'elite', 100, '0-1', '6" Inf', -3, 2, 0, '40mm', ['ELITE', 'STRONG', 'TOUGH', 'BODYGUARD'], [['Milagro de regeneración', 'Quita 1 Blood Marker en cada activación.']], 'gigante'),
      u('castigator', 'Castigator', 'elite', 50, '0-1', '6" Inf', 1, 1, 0, '32mm', ['ELITE'], [['Enforced Orthodoxy', 'RISKY: levanta a aliados Down cercanos.'], ['Whip of God', 'Puede golpear a aliados para dar dados de moral.']], 'latigo'),
      u('trench-pilgrim', 'Trench Pilgrim', 'tropa', 30, 'Cualquiera', '6" Inf', 0, 0, 0, '25mm', [], [['Resurrección', 'Puede volver como Martyr Penitent (45d).']], 'antorcha'),
      u('martyr-penitent', 'Martyr Penitent', 'tropa', 45, 'Resurrección', '6" Inf', 0, 1, 0, '25mm', [], [['Mártir', '-1D a las heridas contra él.']], 'cadena'),
      u('stigmatic-nun', 'Stigmatic Nun', 'tropa', 50, '0-4', '8" Inf', 1, 1, 0, '25mm', [], [['Blessed Stigmata', 'Convierte sus Blood Markers en Blessing Markers.'], ['Agile', '+1D a Dash, saltar, trepar y cargar en picado.']], 'espada'),
      u('ecclesiastic-prisoner', 'Ecclesiastic Prisoner', 'tropa', 20, 'Cualquiera', '6" Inf', null, -1, 0, '25mm', [], [['Martyrdom Device (+35d)', 'Explota como BLAST 3" (máx. 4).'], ['Mad Dash', '+1D a Dash.']], 'cadena'),
      u('shrine-anchorite', 'Shrine Anchorite', 'monstruo', 140, '0-1', '6" Inf', null, 2, -3, '60mm', ['FEAR', 'TOUGH', 'STRONG'], [['Broken on the Wheel', 'Un voluntario recibe los ataques en su lugar.']], 'fortaleza', { conArma: true }),
    ],
  },

  'iron-sultanate': {
    name: 'The Sultanate of the Iron Wall', es: 'Sultanato del Muro de Hierro', bando: 'Fieles', arte: 'luna', marcaEnemiga: '',
    descripcion: 'Resguardado tras el Muro de Hierro de Dhu al-Qarnayn, guarda el saber perdido y envía compañías móviles más allá del Muro para cazar y recuperar reliquias.',
    reglas: [{ name: 'Sin regla general', desc: 'La lista estándar no tiene regla de facción; destaca por su movilidad y armas combinadas.' }],
    variantes: ["Fida'i of Alamut: The Cabal of Assassins", 'The House of Wisdom', 'Defenders of the Iron Wall'],
    unidades: [
      u('yuzbasi', 'Yüzbaşı Captain', 'elite', 70, '1 (obligatorio)', '6" Inf', 2, 2, 0, '32mm', ['ELITE', 'TOUGH', 'LEADER'], [['Mubarizun', 'Inmune a FEAR; +1D al herir a enemigos TOUGH.']], 'espada'),
      u('jabirean-alchemist', 'Jabirean Alchemist', 'elite', 55, '0-1', '6" Inf', 2, 1, 0, '32mm', ['ELITE'], [['Mastery of the Elements', 'Sus armas ganan SHRAPNEL, FIRE o GAS; RISKY +1D para cambiar.']], 'pocion'),
      u('sultanate-assassin', 'Sultanate Assassin', 'elite', 85, '0-1', '6" Inf', 1, 2, 0, '32mm', ['ELITE', 'INFILTRATOR'], [['Time Slip', 'Se recoloca tras fallar un ataque.'], ['Temporal Assassin', 'Puede repartir su carga entre dos objetivos.']], 'daga'),
      u('azeb', 'Azeb', 'tropa', 25, 'Cualquiera', '6" Inf', 0, -1, 0, '25mm', [], [['Skirmisher (+5d)', 'Gana SKIRMISHER.']], 'arco'),
      u('sultanate-sapper', 'Sultanate Sapper', 'tropa', 50, '0-2', '6" Inf', 1, 0, 0, '25mm', [], [['Minas', 'Mina el terreno o desactiva minas.'], ['Forward Positions', 'Despliega hasta 6" más adelante; Fortify da cobertura.']], 'llave'),
      u('lion-of-jabir', 'Lion of Jabir', 'tropa', 60, '0-2', '8" Inf', null, 1, 0, '50mm', ['ARTIFICIAL BODY'], [['Mauling', 'Los enemigos Down en melé no se levantan (salvo peana 40mm+).'], ["Lion's Grace", '+1D a Dash, saltar, trepar y cargar en picado.']], 'garra'),
      u('janissary', 'Janissary', 'tropa', 55, '0-6', '6" Inf', 1, 1, 0, '32mm', ['STRONG'], [['Counter-Charge', '+1D en melé tras ser cargado.']], 'granhacha'),
      u('brazen-bull', 'Brazen Bull', 'monstruo', 100, '0-1', '6" Inf', 0, 2, 0, '60mm', ['FEAR', 'TOUGH', 'STRONG', 'ARTIFICIAL BODY', 'TRAMPLE'], [], 'fuego'),
    ],
  },

  'heretic-legion': {
    name: 'Heretic Legions', es: 'Legiones Herejes', bando: 'Caídos', arte: 'calavera', marcaEnemiga: '',
    descripcion: 'La tropa condenada de la guerra del Infierno: seguidores mortales y criaturas infernales al servicio de los archidiablos. Su fuerza está en la variedad de sus unidades.',
    reglas: [{ name: 'Sin regla general', desc: 'La lista estándar no tiene regla de facción; cada unidad aporta su habilidad.' }],
    variantes: ['Trench Ghosts', 'Knights of Avarice', 'Heretic Naval Raiders'],
    unidades: [
      u('heretic-priest', 'Heretic Priest', 'elite', 80, '1 (obligatorio)', '6" Inf', 2, 2, 0, '32mm', ['ELITE', 'TOUGH', 'LEADER'], [['Puppet Master', 'Acción RISKY: mueve D6" a un modelo a 12" (salto, carga o retirada forzada).']], 'espiral'),
      u('death-commando', 'Heretic Death Commando', 'elite', 90, '0-1', '6" Inf', 1, 2, 0, '32mm', ['ELITE', 'INFILTRATOR'], [['Stealth Generator', 'Los disparos contra él tienen -1D.'], ['Hide', 'RISKY +1D: se oculta tras el escenario.']], 'mascara'),
      u('chorister', 'Heretic Chorister', 'elite', 65, '0-1', '6" Inf', -2, 2, 0, '32mm', ['ELITE', 'FEAR'], [['Unholy Hymns', 'Enemigos a 8" tienen -1D en sus acciones.']], 'musica'),
      u('heretic-trooper', 'Heretic Trooper', 'tropa', 30, 'Cualquiera', '6" Inf', 0, 0, 0, '25mm', [], [['Legionnaire (+10d)', '+1D a Rango o a Melé; nunca más Legionnaires que Troopers.']], 'ballesta'),
      u('anointed', 'Anointed Heavy Infantry', 'tropa', 95, '0-5', '6" Inf', 1, 1, -2, '32mm', ['STRONG'], [['Infernal Brand', 'Sellados en armadura reforzada.']], 'escudo'),
      u('war-wolf', 'War Wolf Assault Beast', 'monstruo', 145, '0-1', '8" Inf', null, 2, -3, '50mm', ['FEAR', 'TOUGH', 'ARTIFICIAL'], [['Loping Dash', 'Dash +2D e ignora terreno difícil.']], 'garra', { conArma: true }),
      u('artillery-witch', 'Artillery Witch', 'tropa', 100, '0-1 (0-2 con +1000d)', '6" Inf', 0, -1, 0, '25mm', ['ARTIFICIAL'], [['Infernal Bomb', 'Disparo BLAST 3" a 36".'], ['Levitate', 'Trepa gratis y no sufre caídas.']], 'fuego', {
        armas: [arma('Infernal Bomb', 'dist', '36"', { keywords: ['BLAST 3"'] }), arma('Arma de melé', 'mele', 'Melé')],
      }),
      u('wretched', 'Wretched', 'tropa', 25, 'Menos que los HERETIC', '6" Inf', -1, -1, 0, '25mm', [], [['Law of Hell', 'Queda libre si deja Out of Action a un ELITE.'], ['Dark Blessing', 'Al morir da un Blessing Marker a un ELITE hereje.']], 'cadena'),
    ],
  },

  'grial-negro': {
    name: 'Cult of the Black Grail', es: 'Culto del Grial Negro', bando: 'Caídos', arte: 'tcBlackGrail', marcaEnemiga: 'Infección',
    descripcion: 'Una facción portadora de plagas: caballeros, señores y siervos no muertos que esparcen la infección por la tierra de nadie.',
    reglas: [
      { name: 'Infection (máx. 6)', desc: 'Muchas armas ponen **marcas de infección** en vez de sangre. Gástalas para **+1D/marca** al herirle o **-1D/marca** en sus acciones. Quien tenga alguna gana **+1** antes de activarse (fin de ronda).' },
      { name: 'Moral', desc: 'Los rivales tiran **-1D** en sus pruebas de moral (salvo la Corte y otras bandas del Grial).' },
      { name: 'Jerarquía noble', desc: 'La banda debe incluir al menos un **Lord of Tumours** o un **Plague Knight**.' },
    ],
    variantes: ['Dirge of the Great Hegemon', 'The Great Hunger'],
    unidades: [
      u('lord-of-tumours', 'Lord of Tumours', 'elite', 130, '0-1', '6" Inf', 1, 4, 0, '40mm', ['ELITE', 'TOUGH', 'STRONG', 'FEAR', 'LEADER', "BEELZEBUB'S TOUCH", 'UNDEAD FORTITUDE'], [], 'tcLordTumors'),
      u('plague-knight', 'Plague Knight', 'elite', 60, '0-2', '6" Inf', 0, 2, 0, '32mm', ['ELITE', 'FEAR', 'STRONG', 'UNDEAD FORTITUDE'], [], 'tcPlagueKnight'),
      u('corpse-guard', 'Corpse Guard', 'elite', 55, '0-3', '6" Inf', 0, 1, 0, '32mm', ['ELITE', 'FEAR', 'UNDEAD FORTITUDE', 'BODYGUARD'], [['Parasitic Tick', 'Tras impactar a un enemigo que no sea del Grial puede quitarse una marca.']], 'escudo'),
      u('hound', 'Hound of the Black Grail', 'tropa', 55, '0-3', '8" Inf', null, 1, 0, '30x60mm', ['FEAR', 'UNDEAD FORTITUDE'], [['Frightening Speed', '+1D a Dash.'], ['Disease Carrier', 'Los enemigos en melé con él reciben una marca de infección al activarse.']], 'garra'),
      u('grail-thrall', 'Grail Thrall', 'tropa', 25, 'Cualquiera', '5" Inf', null, -1, 0, '25mm', ['FEAR', 'UNDEAD FORTITUDE', 'OVERWHELMING HORDE'], [], 'tcThrall'),
      u('fly-thrall', 'Fly Thrall', 'volador', 25, 'Cualquiera', '6" Fly', null, -1, 0, '25mm', ['FLYING', 'FEAR', 'OVERWHELMING HORDE'], [], 'tcFlyThrall'),
      u('herald', 'Herald of Beelzebub', 'volador', 50, '0-4', '10" Fly', 0, 0, 0, '40mm', ['FLYING', 'FEAR', 'SKIRMISHER', 'TOXIC'], [['Infected Proboscis', 'Sus ataques desarmados infectan.'], ['Maddening Buzz (+10d)', 'Las acciones de los enemigos cercanos son RISKY.']], 'tcHerald'),
      u('amalgam', 'Amalgam', 'monstruo', 140, '0-1', '6" Inf', 0, 0, 0, '60mm', ['FEAR', 'TOUGH', 'STRONG', 'CORPULENT', 'TOXIC', 'TRAMPLE', 'UNSTOPPABLE'], [], 'tcAmalgam'),
    ],
  },

  court: {
    name: 'The Court of the Seven-Headed Serpent', es: 'La Corte de la Serpiente de Siete Cabezas', bando: 'Caídos', arte: 'dragon', marcaEnemiga: '',
    descripcion: 'Los demonios del Consejo de Guerra del Infierno: Pretores voladores, Hechiceros de muchos brazos y esclavos mortales. Su poder nace de hechizos demoníacos alimentados por el sufrimiento del campo de batalla.',
    reglas: [
      { name: 'Siete Pecados Capitales', desc: 'Antes de reclutar, la banda se dedica a un pecado (Ira, Envidia, Lujuria, Soberbia, Pereza, Gula o Avaricia): define sus **poderes goéticos** y el aura del Santo Profanado.' },
      { name: 'Poderes goéticos', desc: 'Se pagan con **Blood Markers** de cualquier modelo no demoníaco ni del Grial del campo, sin línea de visión.' },
      { name: 'DEMONIC', desc: 'Anula la marca de sangre extra de las armas **FIRE**.' },
    ],
    variantes: ['Ira', 'Envidia', 'Lujuria', 'Soberbia', 'Pereza', 'Gula', 'Avaricia'],
    unidades: [
      u('praetor', 'Praetor', 'elite', 115, '0-1', '8" Fly', 3, 3, 0, '50mm', ['ELITE', 'TOUGH', 'STRONG', 'FEAR', 'LEADER', 'DEMONIC', 'FLYING', 'GOETIC POWERS'], [['Poderes goéticos', 'Hasta 2.']], 'alas'),
      u('sorcerer', 'Sorcerer', 'elite', 75, '0-1', '6" Fly', 1, 1, 0, '50mm', ['ELITE', 'FEAR', 'DEMONIC', 'FLYING', 'GOETIC POWERS'], [['Poderes goéticos', 'De 1 a 3.'], ['Blessing of the Serpent Moon', 'Reduce sus heridas gastando Blood Markers.']], 'espiral'),
      u('hunter-left-hand', 'Hunter of the Left-Hand Path', 'elite', 110, '0-1', '6" Inf', 2, 1, 0, '32mm', ['ELITE', 'DEMONIC', 'INFILTRATOR'], [['Shadow Walker', 'Se retira sin ataques gratuitos.'], ['Left-Hand Path', 'Se teletransporta entre elementos de escenario.'], ['Oracle Beast Cloak', 'Anula una herida.']], 'arco'),
      u('hell-knight', 'Hell Knight', 'elite', 100, '0-3', '6" Inf', 0, 2, -2, '40mm', ['ELITE', 'DEMONIC', 'STRONG', 'GOETIC POWERS'], [['Blood Magic', '+1D a una herida pagando GOETIC(1).']], 'espada'),
      u('yoke-fiend', 'Yoke Fiend', 'tropa', 30, 'Cualquiera', '6" Inf', 0, 1, 0, '32mm', ['DEMONIC'], [['Hateful', 'Debe cargar al enemigo más cercano a su alcance.'], ['Torturer', 'Puede atacar a aliados no demoníacos adyacentes.']], 'furia'),
      u('wretch', 'Wretch', 'tropa', 20, 'Menos que los DEMONIC', '6" Inf', -1, -1, 0, '25mm', [], [['Law of Hell', 'Queda libre si deja Out of Action a un ELITE.']], 'cadena'),
      u('pit-locust', 'Pit Locust', 'volador', 90, '0-3', '8" Fly', 0, 2, -2, '30x60mm', ['DEMONIC', 'FEAR', 'FLYING'], [['Swarming Attack', 'Ataque extra con el aguijón tras cargar.']], 'alas'),
      u('desecrated-saint', 'Desecrated Saint', 'monstruo', 140, '0-1', '6" Inf', null, 3, -3, '60mm', ['DEMONIC', 'FEAR', 'TOUGH', 'STRONG'], [['Demonic Aura', 'Aura según el pecado de la banda.']], 'corona', { conArma: true }),
    ],
  },

  personalizada: {
    name: 'Otra facción (personalizada)', es: 'Personalizada', bando: '', arte: 'tcBlackGrail', marcaEnemiga: '',
    descripcion: 'Facción armada a mano por el jugador.', reglas: [], variantes: [], unidades: [],
  },
};

// Counters por facción: amenazas del rival, en campos simples (sin HTML)
const amenaza = (nombre, quien, contra, efecto, solucion = '') => ({ nombre, quien, contra, efecto, solucion });
export const COUNTERS = {
  'grial-negro': [
    { id: 'C1', name: 'Anulan Defensas', tag: 'Anulan tus Defensas', left: 'Peligro Defensivo', amenazas: [
      amenaza('FIRE (Lanzallamas / Granadas Incendiarias)', '', 'Thralls', 'Anula por completo _Undead Fortitude_ (pierdes el -1 Injury Dice) y además aplica **+1 Blood Marker** extra al impactar.'),
      amenaza('ARMOUR-PIERCING / IGNORE ARMOUR', 'Sniper, Anti-Materiel, Ejecutores', 'Élites y Amalgam', 'Ignoran o reducen tu **Armour -2 / -1**, dejándolos expuestos a morir de un tiro.'),
      amenaza('COMBAT HELMET / GAS MASK', '', 'Putrid Shotgun', 'El casco anula el marcador extra de _Shrapnel_ (la máscara NO te frena: tus armas usan _Infection_, no _Gas_).'),
      amenaza('HOLY / BLESSED WEAPONS', 'New Antioch / Trench Pilgrims', 'Demonios/Grial', 'Suman **+1D al herir** contra unidades demoníacas o corruptas.'),
    ] },
    { id: 'C2', name: 'Anulan Ventajas', tag: 'Anulan tus Ventajas', left: 'Peligro Táctico', amenazas: [
      amenaza('FEAR / ELITE BRAVE', 'Trench Clerics, Communicants, Heretic Priests', 'tu Aura', 'Si el enemigo tiene _Fear_ o inmunidad psicológica, ignora el **-1D de Fear** de toda tu banda en melé.'),
      amenaza('PURIFY / REMOVE MARKERS', 'Trench Cleric, Médicos, Reliquias', 'Infección', 'Limpian tus _Infection Markers_ antes de que los gastes o antes de fin de ronda.'),
      amenaza('MACHINE ARMOUR / HEAVY SHIELD', 'Mechanized Infantry, Anointed', 'Thralls y Escopetas', 'Con **Armour -2/-3**, tus Thralls desarmados (que tiran **-1D** en _Injury Roll_) casi no pueden matarlos.'),
      amenaza('SNIPERS / LARGO ALCANCE (36"+)', '', 'tu Banda Corta', 'Tu alcance máx. es 24" (y escopetas 12"); te castigan si avanzas en campo abierto sin cobertura.'),
    ] },
    { id: 'C3', name: 'Unidades Rivales', tag: 'Unidades Enemigas Peligrosas', left: 'Prioridad de Fuego', amenazas: [
      amenaza('TRENCH CLERIC / PROPHET', '', 'toda tu banda', 'Tiene _Fear_, limpia marcadores de infección y bufa aliados.', 'Cázalo rápido con los _Heralds_ o el _Amalgam_.'),
      amenaza('COMMUNICANT / SHRINE ANCHORITE', '', 'tus Thralls (Tanque Melé)', '_Tough_, _Fear_ y pegada brutal que supera a tus Thralls.', "Satúralo de _Infection_ (_Beelzebub's Touch_) y remátalo gastando 4-5 marcas."),
      amenaza('HERETIC DEATH COMMANDO / ASSASSINS', '', 'tus Élites (Caza-Élites)', 'Se infiltran/ocultan y buscan matar a tu _Lord of Tumors_.', 'Rodéalo de _Thralls_ para bloquear cargas y cubre con _Maddening Buzz_ (-1D).'),
      amenaza('FLAMETHROWER TROOPS', '', 'Hordas (Quema-Hordas)', 'Impactan auto y borran tus _Thralls_ (anulan _Undead Fortitude_).', 'Separa tus Thralls a más de 3" entre sí hasta el turno de carga.'),
    ] },
  ],
};

// Banda de ejemplo del generador inicial (v11): el Grial Negro del club, con su equipo ya incluido en el coste
export const EJEMPLO_GRIAL = [
  { id: 'lord-of-tumors', name: 'Lord of Tumors', cat: 'elite', cost: 197, tag: 'Comandante', base: '40mm', arte: 'tcLordTumors',
    mov: '6" Inf', rango: 1, mele: 2, armadura: -2, keywords: ['TOUGH', 'FEAR', 'STRONG', 'NEGATE GAS'],
    armas: [
      arma('Putrid Shotgun', 'dist', '12"', { auto: true, keywords: ['BLAST 3"', 'SHRAPNEL', 'INFECTION'], nota: 'Impacto auto' }),
      arma('Plague Blade', 'mele', 'Melé', { keywords: ['INFECTION'], nota: 'Al herir aplica +1 Infection Marker' }),
      arma("Beelzebub's Touch", 'mele', 'Melé', { sinHerida: true, marcas: 2, keywords: ["BEELZEBUB'S TOUCH"], nota: 'Sin Injury Roll: 2 marcas (3 en crítico) ignorando armadura' }),
    ], habilidades: [] },
  { id: 'plague-knight', name: 'Plague Knight', cat: 'elite', cost: 142, tag: 'Companion of Fly', base: '32mm', arte: 'tcPlagueKnight',
    mov: '6" Inf', rango: 0, mele: 2, armadura: -2, keywords: ['FEAR', 'NEGATE GAS', 'COMBAT HELMET'],
    armas: [
      arma('Putrid Shotgun', 'dist', '12"', { auto: true, keywords: ['BLAST 3"', 'SHRAPNEL', 'INFECTION'], nota: 'Impacto auto (sin Assault)' }),
      arma('Greatsword / Axe', 'mele', 'Melé', { herida: 1, keywords: ['HEAVY'], nota: 'A 2 manos (sin escudo)' }),
    ], habilidades: [{ name: 'Melee Knight', desc: 'Pasiva (+1D base +1D rango).' }] },
  { id: 'amalgam', name: 'Amalgam', cat: 'monstruo', cost: 170, tag: 'Bombardment', base: '60mm', arte: 'tcAmalgam',
    mov: '5" Inf', rango: 1, mele: 0, armadura: -1, keywords: ['TOUGH', 'FEAR', 'NEGATE GAS', 'CORPULENT', 'UNSTOPPABLE', 'TRAMPLE', 'ABSORB'],
    armas: [
      arma('Gluttonous Arsenal · 3 tiros', 'dist', '24"', { keywords: ['AUTOMATIC 3'], nota: '3 ataques' }),
      arma('Gluttonous Arsenal · área', 'dist', '24"', { keywords: ['BLAST 3"', 'SCATTER'], nota: 'Área 3"; si falla se desvía 1d6"' }),
    ], habilidades: [] },
  { id: 'herald-buzz', name: 'Herald of Beelzebub #1', cat: 'volador', cost: 75, tag: 'Maddening Buzz', base: '32mm', arte: 'tcHerald',
    mov: '10" Fly', rango: 0, mele: 0, armadura: 0, keywords: ['FLYING', 'FEAR', 'NEGATE GAS', 'MADDENING BUZZ'],
    armas: [arma('Infested Rifle', 'dist', '24"', { keywords: ['INFECTION'], nota: '-1D a más de 12"' })], habilidades: [] },
  { id: 'herald-sniper', name: 'Herald of Beelzebub #2', cat: 'volador', cost: 65, tag: 'Francotirador', base: '32mm', arte: 'tcHerald',
    mov: '10" Fly', rango: 0, mele: 0, armadura: 0, keywords: ['FLYING', 'FEAR', 'NEGATE GAS'],
    armas: [arma('Infested Rifle', 'dist', '24"', { keywords: ['INFECTION'], nota: '-1D a más de 12"' })],
    habilidades: [{ name: 'Vuelo Táctico (10" Fly)', desc: 'Al moverse, salta trincheras y sube a alturas para anular la cobertura del rival.' }] },
  { id: 'thrall-terrestre', name: 'Grail Thrall (Terrestre)', cat: 'tropa', cost: 25, tag: 'Escudo Vivo', base: '25mm', arte: 'tcThrall',
    mov: '5" Inf', rango: -1, mele: -1, armadura: 0, keywords: ['FEAR', 'NEGATE GAS', 'UNDEAD FORTITUDE', 'OVERWHELMING HORDE'],
    armas: [arma('Desarmado', 'mele', 'Melé', { herida: -1, nota: 'Sin penalizador al impactar; -1D al herir' })], habilidades: [] },
  { id: 'thrall-volador', name: 'Grail Thrall (Volador)', cat: 'volador', cost: 25, tag: 'Hellfly Host', base: '25mm', arte: 'tcFlyThrall',
    mov: '6" Fly', rango: -1, mele: -1, armadura: 0, keywords: ['FLYING', 'FEAR', 'NEGATE GAS', 'HELLFLY HOST', 'OVERWHELMING HORDE'],
    armas: [arma('Desarmado', 'mele', 'Melé', { herida: -1, nota: 'Sin penalizador al impactar; -1D al herir' })], habilidades: [] },
];
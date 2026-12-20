// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\datos\variantesTrench.js
// Variantes de banda (Warband Variants) de cada facción, reglas 1.1 (compendios oficiales y suplementos).
// Cada variante parte de la lista base de su facción y la modifica:
//   reglas: reglas extra de la variante (se suman a las de la facción)
//   quita: ids de unidades base que no puede incluir
//   cambia: { idBase: { limite, cost, name, mov, rango, mele, armadura, keywords, mas: [[habilidad, texto]] } }
//   unidades: unidades propias de la variante (mismo formato que el catálogo base)
// Textos resumidos por el club; el detalle completo de la armería está en cada compendio.
import { u, arma } from './faccionesTrench';

const R = (name, desc) => ({ name, desc });

// Procession of the Sacred Affliction: lista propia de los Peregrinos (con dos sub-variantes)
const TODOS_PEREGRINOS = ['war-prophet', 'communicant', 'castigator', 'trench-pilgrim', 'martyr-penitent', 'stigmatic-nun', 'ecclesiastic-prisoner', 'anchorite-shrine'];
const REGLAS_AFLICCION = [
  R('Punishing Millstones', '**+1 Injury Dice** extra a la melé contra un objetivo Down (+2 en total).'),
  R('Wrath of God (+15d)', 'Hasta 1 Castigator, Leper-Pilgrim o Martyr: nunca recibe marcas de sangre, NEGATE FEAR, sin armas a distancia ni armadura, peana 32mm.'),
  R('Armería', 'Great Flail/Scourge, Blessed Millstone (+2 Injury Dice a Down, -1" de movimiento), Holy Icon Armour, Bells of Warding.'),
];
const UNIDADES_AFLICCION = [
  u('lazarist-prophet', 'Lazarist Prophet', 'elite', 90, '1 (obligatorio)', '6" Inf', 2, 2, 0, '32mm', ['PILGRIM', 'ELITE', 'LEADER'], [['Gift of the Sacrament', 'Acción: quita 1 marca de sangre o infección a un aliado a 6" (3 con crítico).'], ['Loudspeakers', 'Acción RISKY +2D: aliados a 8" avanzan 3" hacia el enemigo visible.'], ['Memento Mori', 'Su primer Out of Action es Sin efecto. Sin TOUGH.']], 'libro'),
  u('lazarist-communicant', 'Lazarist Communicant', 'elite', 100, '0-1', '6" Inf', -3, 2, 0, '40mm', ['PILGRIM', 'ELITE', 'LIMITED POTENTIAL', 'REGENERATE 1', 'STRONG', 'TOUGH'], [['Bodyguard', 'Recibe el impacto de un aliado PILGRIM a 1" (no contra BLAST).'], ['Cross or Helm', 'Innato: NEGATE FEAR, NEGATE GAS y NEGATE SHRAPNEL.']], 'gigante'),
  u('lazarist-castigator', 'Lazarist Castigator', 'elite', 50, '0-1', '6" Inf', 1, 1, 0, '32mm', ['PILGRIM', 'ELITE'], [['Enforced Orthodoxy', 'Acción RISKY +1D: los aliados Down a 8" se levantan.'], ['Whip of God', 'Puede atacar a un aliado; cada uno que deje fuera da +1D a la próxima moral.'], ['Zealot Strength (+5d)', 'Gana STRONG.']], 'latigo'),
  u('leper-pilgrim', 'Leper-Pilgrim', 'tropa', 30, 'Cualquiera', '6" Inf', 0, 0, 0, '25mm', ['PILGRIM'], [['Resurrection', 'Puede volver como Martyr Penitent (45d).'], ['Zealot Strength (+5d)', 'Máx. 3 en la banda: STRONG y peana de 32mm.']], 'antorcha'),
  u('lazarist-martyr', 'Martyr Penitent', 'tropa', 45, 'Resurrección', '6" Inf', 0, 1, 0, '25mm', ['PILGRIM'], [['Mártir', '-1 Injury Dice a las heridas contra él.']], 'cadena'),
  u('lazarist-nun', 'Stigmatic Nun', 'tropa', 60, '0-4', '8" Inf', 1, 1, 0, '25mm', ['PILGRIM', 'REGENERATE 1'], [['Agile', '+1D al trepar, saltar, cargar en picado o hacer Dash.'], ['Blessed Stigmata', 'Cada marca que quita REGENERATE le da 1 Blessing Marker.']], 'espada'),
];
const AFLICCION = (extra) => ({ quita: TODOS_PEREGRINOS, conservar: ['ecclesiastic-prisoner', 'anchorite-shrine'], ...extra });

// Heretic Naval Raiders: lista propia de los Herejes (con dos sub-variantes)
const TODOS_HEREJES = ['heretic-priest', 'death-commando', 'chorister', 'heretic-trooper', 'wretched', 'anointed', 'artillery-witch', 'war-wolf'];
const REGLAS_PIRATAS = [
  R('Fast as Lightning', '**+1D** a la tirada arriesgada de Dash de todos los modelos.'),
  R('Unseen Advance (+10d)', 'Hasta 3 modelos no ELITE con **INFILTRATOR**.'),
];
const UNIDADES_PIRATAS = [
  u('heretic-captain', 'Heretic Captain', 'elite', 80, '1 (obligatorio)', '6" Inf', 2, 2, 0, '32mm', ['ELITE', 'LEADER', 'TOUGH'], [['Puppet Master', 'Acción RISKY: mueve hasta D6" a un modelo (amigo o enemigo) a 12" y en línea de visión.']], 'espiral'),
  u('abyssal-commando', 'Abyssal Commando', 'elite', 90, '0-1', '6" Inf', 1, 2, 0, '32mm', ['ELITE', 'INFILTRATOR'], [['Mist-Shrouded', '-1D a los disparos contra él.'], ['Fade', 'Acción RISKY +1D junto a agua o terreno de ½": no se le puede disparar ni cargar hasta que actúe.'], ['Abyssal Armour (+5d)', 'El agua es terreno abierto y le da cobertura.']], 'mascara'),
  u('drowned-chorister', 'Drowned Chorister', 'elite', 65, '0-1', '6" Inf', -2, 2, 0, '32mm', ['ELITE', 'FEAR'], [['Unholy Hymns', '-1D a las tiradas de éxito de enemigos a 8".'], ['Leviathan Bell (+10d)', 'Trepa y salta sin tirar; no se hiere al caer.']], 'musica'),
  u('heretic-raider', 'Heretic Raider', 'tropa', 30, 'Cualquiera', '6" Inf', 0, 0, 0, '25mm', [], [['Legionnaire (+10d)', 'Rango o Melé +1D; nunca más Legionnaires que Raiders.']], 'ballesta'),
  u('raider-wretched', 'Wretched', 'tropa', 25, 'Cualquiera', '6" Inf', -1, -1, 0, '25mm', ['UNPROMOTABLE'], [['Dark Blessing', 'Al quedar fuera da 1 Blessing Marker al ELITE hereje más cercano.'], ['Law of Hell', 'Si deja fuera a un ELITE enemigo, sale del juego.']], 'cadena'),
  u('anointed-raider', 'Anointed Heretic Raider', 'tropa', 95, '0-2', '6" Inf', 1, 1, -2, '32mm', ['STRONG'], [['Innato', 'Reinforced Armour e Infernal Brand.']], 'escudo'),
  u('sea-hag', 'Sea Hag', 'tropa', 100, '0-1', '6" Inf', 0, -1, 0, '32mm', ['ARTIFICIAL', 'LIMITED POTENTIAL', 'NEGATE FEAR', 'NEGATE GAS'], [['Abiotic Life', '-1 Injury Dice a las heridas de GAS.'], ['Levitate', 'Trepa y salta sin tirar; no se hiere al caer.'], ['Infernal Mine (+10d)', 'Opcional.']], 'fuego', {
    armas: [arma('Infernal Bombs', 'dist', '36"', { keywords: ['BLAST 3"'] }), arma('Arma de melé', 'mele', 'Melé')],
  }),
];
const PIRATAS = (extra) => ({ quita: TODOS_HEREJES, ...extra });

export const VARIANTES = {
  'new-antioch': [
    {
      id: 'abyssinia', name: 'Expeditionary Forces of Abyssinia', es: 'Fuerzas Expedicionarias de Abisinia',
      descripcion: 'Los refuerzos del Trono Salomónico de Etiopía: tiradores a corta distancia y guerreros nobles Chewa.',
      reglas: [
        R('Puntería a corta distancia', 'El Lieutenant y los Yeomen tiran **+1D** a distancia corta (no granadas ni HEAVY).'),
        R('Chewa (+5d)', 'Shock Troopers y ELITE: **+1D** en melé por cada otro aliado a 1" del objetivo (máx. +2D).'),
        R('Flanking (+5d)', 'Hasta 4 Yeomen pueden desplegar en un borde del tablero, a 8" o más del enemigo. Sin Trench Moles.'),
        R('Límites', 'Sin Sniper Priests · 0-2 Combat Medics · 0-2 Holy Warriors · sin Machine Armour · máx. 3 armas a distancia HEAVY.'),
        R('Armería', 'Shotel (CRITICAL, ignora escudos), Holy Water of Lalibela, Anfarro (+1D melé, NEGATE FEAR), Tabot.'),
      ],
      quita: ['sniper-priest'],
      cambia: { 'combat-medic': { limite: '0-2' }, yeoman: { mas: [['Flanking (+5d)', 'Hasta 4: despliegan en un borde, a 8" del enemigo.']] } },
      unidades: [
        u('holy-warrior', 'Holy Warrior', 'elite', 60, '0-2', '6" Inf', 1, 1, 0, '32mm', ['ELITE', 'NEGATE FEAR'], [['Blessed Psalm', 'Acción sin tirada: pasa 1 Blessing Marker suyo a un aliado.'], ['Arise and be Healed!', 'Acción RISKY: él o un aliado a 3" se levanta y quita hasta D3 marcas de sangre o infección.'], ['Onward Christian Soldiers!', 'Aliados de Nueva Antioquía a 8" tienen NEGATE FEAR.']], 'simbolo'),
      ],
    },
    {
      id: 'papal', name: 'Papal States Intervention Force', es: 'Fuerza de Intervención de los Estados Pontificios',
      descripcion: 'Bandas pequeñas y de élite enviadas por el Papa para cazar líderes herejes o recuperar reliquias.',
      reglas: [
        R('Lector', 'Debe incluir **1 Trench Cleric** con LEADER; el Lieutenant es opcional.'),
        R('Fuerza especial', 'Empieza con **500d y 11 de Gloria** (o 200d menos y 11 de Gloria más en partidas sueltas).'),
        R('Supreme Blessing', 'Un modelo lleva gratis el **Supreme Pontiff’s Crucifix**: no termina su activación al fallar una tirada arriesgada.'),
        R('Swiss Guard', 'El Lieutenant y hasta 4 modelos tienen **NEGATE FEAR** gratis. Sin Trench Moles.'),
      ],
      cambia: { lieutenant: { limite: '0-1' }, 'trench-cleric': { limite: '1 (obligatorio)', keywords: ['ELITE', 'LEADER', 'NEGATE FEAR'], mas: [['Arise and be Healed!', 'Acción RISKY: él o un aliado a 3" se levanta y quita hasta D3 marcas de sangre o infección.']] } },
    },
    {
      id: 'eire', name: 'Éire Rangers', es: 'Rangers de Éire',
      descripcion: 'Maestros de la guerrilla de la Isla Esmeralda: infantería ligera, cazadores Fianna y sacerdotes guerreros.',
      reglas: [
        R('Hit & Run', '**-1D** a los ataques de melé contra tus modelos que se están retirando.'),
        R('Fianna (+10d)', 'Shock Troopers con INFILTRATOR y SKIRMISHER.'),
        R('Berserker (+15d)', 'El Lieutenant o un Fianna: sin armadura, NEGATE FEAR y **nunca recibe marcas de sangre**.'),
        R('Infantería ligera', 'Solo 1 Mechanized Heavy Infantry (la única con armadura pesada y armas HEAVY) · hasta 4 Combat Engineers · máx. 3 Great Swords.'),
        R('Otros', 'Lieutenant con SKIRMISHER en vez de Hold Your Fire · 0-2 Trench Clerics · Carnyx con FEAR · Armour-Piercing Bullets (5d).'),
      ],
      cambia: {
        lieutenant: { keywords: ['ELITE', 'LEADER', 'TOUGH', 'SKIRMISHER'], quitaHab: ['Hold Your Fire!'] },
        'trench-cleric': { limite: '0-2', quitaHab: ['Onward Christian Soldiers!'], mas: [['Arise and be Healed!', 'Acción RISKY: él o un aliado a 3" se levanta y quita hasta D3 marcas.'], ['Away Serpents!', 'Acción RISKY (-1D si 40mm+): un enemigo a 12" queda Down.']] },
        'combat-engineer': { limite: '0-4' }, 'mechanized-heavy': { limite: '0-1' },
      },
    },
    {
      id: 'alba', name: 'Kingdom of Alba Assault Detachment', es: 'Destacamento de Asalto del Reino de Alba',
      descripcion: 'Montañeses escoceses que buscan gloria, perdón y botín en el combate cuerpo a cuerpo.',
      reglas: [
        R('Brave', '**+1D** a las pruebas de moral. Bagpipes: aliados a 8" con NEGATE FEAR.'),
        R('Rampant Charge', 'Todos tienen **IGNORE DEFENDED OBSTACLE**. La Machine Armour mantiene la carga de D6".'),
        R('Cold Steel', 'La primera de cada arma de melé cuesta la mitad; Great Sword/Axe a 7d. Lochaber Axe (+2 Injury Dice, BLOCK, CRITICAL).'),
        R('Limitaciones', 'Solo el Lieutenant y la Mechanized Heavy Infantry llevan armadura pesada · escopetas automáticas, lanzagranadas, ametralladoras, rifles de francotirador y subfusiles: límite 1.'),
      ],
      cambia: {
        lieutenant: { keywords: ['ELITE', 'LEADER', 'TOUGH', 'STRONG'] },
        shocktrooper: { quitaHab: ['Assault Drill'], mas: [['Reiver Legacy', 'Ignora HEAVY en 1 arma de melé y usa una a dos manos con una.']] },
        'mechanized-heavy': { rango: 0, mele: 1 },
      },
    },
    {
      id: 'prussia', name: 'Free State of Prussia', es: 'Estado Libre de Prusia',
      descripcion: 'Stoßtruppen: asaltos rápidos a corta distancia, granadas y equipos de fuego coordinados.',
      reglas: [
        R('Expert Fireteams', 'Hasta **3 parejas** con FIRETEAM y Ataque concentrado (3 marcas de sangre: Bloodbath aunque no esté Down).'),
        R('Masters of the Grenade', '**+4"** al alcance de todas las granadas.'),
        R('Armería', 'Tank-Splitter Sword, lanzallamas pesado y escopetas pesadas.'),
      ],
      quita: ['lieutenant', 'trench-cleric', 'yeoman', 'shocktrooper'],
      cambia: { 'mechanized-heavy': { limite: '0-1' } },
      unidades: [
        u('hauptmann', 'Hauptmann', 'elite', 70, '1 (obligatorio)', '6" Inf', 2, 2, 0, '32mm', ['ELITE', 'LEADER', 'TOUGH'], [['Hold Your Fire!', 'Acción: el rival debe activar un enemigo que elijas en línea de visión.'], ['Rapid Assault (+5d)', '+1D a su Dash.']], 'espada'),
        u('feldkaplan', 'Feldkaplan', 'elite', 60, '0-1', '6" Inf', 1, 1, 0, '32mm', ['ELITE', 'NEGATE FEAR'], [['God is With Us!', 'Acción RISKY: 1 Blessing Marker a un aliado a 6".'], ['Onward Christian Soldiers!', 'Aliados de Nueva Antioquía a 8" tienen NEGATE FEAR.']], 'simbolo'),
        u('prussian-yeoman', 'Prussian Yeomen', 'tropa', 30, 'Cualquiera', '6" Inf', 0, 0, 0, '25mm', [], [['Rifle barato', 'Puede llevar Bolt-Action Rifle por 5d.']], 'ballesta'),
        u('stosstruppen', 'Stosstruppen', 'tropa', 45, '2-8', '6" Inf', 0, 1, 0, '25mm', [], [['Shock Charge', 'Tira 1 dado extra para el bono de carga y usa el mayor.'], ['Rapid Assault (+5d)', '+1D a su Dash.'], ['Forward Positions (+10d)', 'Hasta 2 con INFILTRATOR.']], 'martillo'),
      ],
    },
    {
      id: 'red-brigade', name: 'The Red Brigade', es: 'La Brigada Roja',
      descripcion: 'Veteranos curtidos que nunca retroceden, con sus famosos perros de guerra.',
      reglas: [
        R('No Retreat', 'Tus modelos **no pueden retirarse** salvo que una regla los obligue.'),
        R('Wear and Tear', 'Empiezas con **1 marca de sangre por cada 200d** de la banda; el rival las reparte (de una en una).'),
        R('Clero escaso', 'Hasta 1 Trench Cleric y 1 Sniper Priest, o hasta 2 Sniper Priests sin Clérigo.'),
        R('Fury of Saint Ernest', 'Lieutenant con Gunslinger (+5d) · Molotov a 5d · sin Troop Flag. Blood Cloak (SKIRMISHER) y Red Banner (+2D a la moral).'),
        R('Glory Hounds', 'Puede llevar Trench Dogs (no más que los demás modelos).'),
      ],
      unidades: [
        u('red-dog', 'Trench Dog', 'tropa', 35, 'No más que el resto', '8" Inf', null, 0, 0, '25mm', ['UNPROMOTABLE'], [['Four Paws', '+1D al trepar, saltar, caer o hacer Dash.'], ['Teeth and Claws', 'Ataca en melé sin arma.'], ['Grenade Harness', 'Un aliado a 1" puede lanzar sus granadas.'], ['Adiestramiento (+5d)', 'Attack (+1D melé) · Guard (sin infiltrados a 16") · Mercy (Medi-kit y arrastra caídos).']], 'garra'),
        u('crimson-communicant', 'Crimson Communicant', 'elite', 75, '0-1', '6" Inf', -1, 1, 0, '40mm', ['ELITE', 'STRONG', 'TOUGH'], [['Strength through Pain', '**+1D** en melé por cada marca de sangre que tenga; no se pueden gastar contra su Lucha.']], 'gigante', {
          armas: [arma('Arma a distancia', 'dist', '24"', { nota: 'renómbrala con tu arma de la armería' }), arma('Arma de melé', 'mele', 'Melé'), arma('Atonement Bell', 'mele', 'Melé', { keywords: ['HELD'], nota: 'Solo segunda mano: en vez de herir, mueve al objetivo D3"' })],
        }),
      ],
    },
  ],

  'trench-pilgrims': [
    {
      id: 'cavalcade', name: 'Cavalcade of the Tenth Plague', es: 'Cabalgata de la Décima Plaga',
      descripcion: 'Procesión tradicionalista que se unge con sangre de cordero y rechaza la doctrina del Meta-Cristo.',
      reglas: [
        R('Favour of the Lord', 'Al inicio de cada turno pon **1 Blessing Marker** en un modelo de la banda.'),
        R('Only the Righteous', 'Cualquier PILGRIM (salvo Prisoners) puede llevar **Sacrificial Lamb** (5d): ignora la primera marca de sangre.'),
        R('Stolen Communicants', 'Los Communicants cuestan **5 de Gloria** en vez de ducados.'),
        R('Otros', 'Sin Martyr Penitents · 0-2 Ecclesiastic Prisoners · 1 Nun puede tener STRONG (+5d) · Hyssop Weave (pasa Blessing Markers).'),
      ],
      quita: ['martyr-penitent'],
      cambia: {
        'war-prophet': { quitaHab: ['Laying on of Hands'], mas: [['Day of His Wrath', 'Acción RISKY: herida con IGNORE ARMOUR a un enemigo a 3" (+1 Injury Dice con crítico).']] },
        communicant: { cost: 0, nota: 'Cuesta 5 de Gloria' },
        'ecclesiastic-prisoner': { limite: '0-2' },
      },
    },
    {
      id: 'methodius', name: 'War Pilgrimage of Saint Methodius', es: 'Peregrinación de Guerra de San Metodio',
      descripcion: 'Orden ortodoxa disciplinada y bien equipada, con los Anchorite Shrines más avanzados.',
      reglas: [
        R('Anchorite Cloister', 'Hasta **2 Anchorite Shrines**, con Rango +0D, armas a distancia propias y sin obligación de acercarse al enemigo en el Dash.'),
        R('Armería del Anchorite', 'Puede cambiar la Catherine Wheel por Autocannon, Gas Censer, Punt Gun, Trench Mortar, lanzallamas pesado o rifle antimaterial; hasta 2 mejoras.'),
        R('Restricciones', 'Sin Communicants · Prisoners sin Martyrdom Device · nadie va a la rueda · sin Martyr Penitents · máx. 3 Nuns, con Standard Armour.'),
      ],
      quita: ['communicant', 'martyr-penitent'],
      cambia: {
        'anchorite-shrine': { limite: '0-2', rango: 0, sinRango: false, quitaHab: ['Broken on the Wheel'], mas: [['Armería de San Metodio', 'Puede cambiar la Catherine Wheel por un arma a distancia; todo su equipo es INNATE.']] },
        'stigmatic-nun': { limite: '0-3' },
        'ecclesiastic-prisoner': { quitaHab: ['Martyrdom Device (+25d)', 'Minenhelm (+10d)'] },
      },
    },
    AFLICCION({
      id: 'sacred-affliction', name: 'Procession of the Sacred Affliction', es: 'Procesión de la Sagrada Aflicción',
      descripcion: 'Leprosos y afligidos que cargan piedras de molino por sus pecados y aplastan a los caídos.',
      reglas: REGLAS_AFLICCION, unidades: UNIDADES_AFLICCION,
    }),
    AFLICCION({
      id: 'saint-lazarus', name: 'Knights of Saint Lazarus', es: 'Caballeros de San Lázaro (Sagrada Aflicción)',
      descripcion: 'Orden de caballeros leprosos: armadura, espada y código caballeresco.',
      reglas: [
        ...REGLAS_AFLICCION.slice(0, 2),
        R('Knightly Order', 'Debe incluir **1-3 Leper-Knights** y **1-6 Stigmatic Nuns**; sin Lazarist Communicants ni Castigators; no se retiran voluntariamente.'),
        R('Blessed Armoury', 'Automatic Pistol 15d, Combat Helmet 5d, Great Sword 7d · sin lanzallamas, Punt Guns, rifles de francotirador ni subfusiles.'),
      ],
      unidades: [
        ...UNIDADES_AFLICCION.filter((x) => !['lazarist-communicant', 'lazarist-castigator'].includes(x.id)).map((x) => (x.id === 'lazarist-nun' ? { ...x, limite: '1-6' } : x)),
        u('leper-knight', 'Leper-Knight', 'elite', 50, '1-3', '6" Inf', 1, 2, -1, '32mm', ['PILGRIM', 'ELITE'], [['Armadura obligatoria', 'Debe llevar armadura (ajusta la Arm. según la que compre).'], ['Enforced Orthodoxy', 'Acción RISKY +1D: los aliados Down a 8" se levantan.'], ['Knightly Code', 'Al dejar fuera a un enemigo en melé quita 1 marca de sangre (a él o a un aliado a 3"); si era ELITE, gana 1 Blessing Marker.']], 'espada'),
      ],
    }),
    AFLICCION({
      id: 'blessed-flock', name: 'Procession of the Blessed Flock', es: 'Procesión del Rebaño Bendito (Sagrada Aflicción)',
      descripcion: 'Castigators que reúnen Communicants perdidos y prisioneros en busca de redención.',
      reglas: [
        REGLAS_AFLICCION[0],
        R('Shepherds and Lambs', '**1-3 Castigators** y **1-6 Communicants** (sin ELITE): 1 Castigator por cada 2 Communicants.'),
        R('Guidance', 'Un Communicant que se activa a más de 6" de un Castigator hace todas sus tiradas **arriesgadas**.'),
        R('Flagellant Flock', 'Prisoners con Rango -1D y acceso a mosquetes, trabucos, Warcross, mayales, Ragged Vestments y escudos.'),
        R('Restricciones', '0-2 Nuns · sin Anchorite ni Leper-Pilgrims · sin pistolas automáticas, semiautomáticos, francotiradores, subfusiles, granadas incendiarias ni Reinforced Armour.'),
      ],
      conservar: ['ecclesiastic-prisoner'],
      cambia: { 'ecclesiastic-prisoner': { rango: -1, sinRango: false } },
      unidades: UNIDADES_AFLICCION.filter((x) => x.id !== 'leper-pilgrim' && x.id !== 'lazarist-martyr').map((x) => (
        x.id === 'lazarist-communicant' ? { ...x, limite: '1-6', keywords: x.keywords.filter((k) => k !== 'ELITE') }
          : x.id === 'lazarist-castigator' ? { ...x, limite: '1-3' } : x.id === 'lazarist-nun' ? { ...x, limite: '0-2' } : x)),
    }),
  ],

  'iron-sultanate': [
    {
      id: 'alamut', name: "Assassins of Alamut (Fida'i)", es: 'Asesinos de Alamut',
      descripcion: 'Bandas secretas del Viejo de la Montaña: un Maestro Asesino, discípulos, acólitos y derviches.',
      reglas: [
        R('Alamut Alone', 'Sin Yüzbaşı, Alchemist, Janissaries, Lions ni Brazen Bull.'),
        R('Flock of Assassins', '**1 Master Assassin** (obligatorio) y 0-2 Sultanate Assassins. Killing Squad: 1 pareja FIRETEAM.'),
        R('Art of Assassination', 'Cada asesino una distinta: Hallucinogen Disguise (10d), Mirage of Time (15d, -1D a atacarlo), Secret Paths (10d, entra por un borde desde el turno 2), Thunderbolt (20d, +2" y +1D al Dash).'),
        R('Acólitos', 'Hasta 3 Azebs con INFILTRATOR. Armería: Bow of Alamut, Golden Khanjar, Hashashin Leaf.'),
      ],
      quita: ['yuzbasi', 'jabirean-alchemist', 'janissary', 'lion-of-jabir', 'brazen-bull'],
      cambia: { 'sultanate-assassin': { limite: '0-2' } },
      unidades: [
        u('master-assassin', 'Master Assassin', 'elite', 95, '1 (obligatorio)', '6" Inf', 1, 2, 0, '32mm', ['ELITE', 'INFILTRATOR', 'LEADER', 'TOUGH'], [['Temporal Assassin', 'Puede dividir su carga entre dos objetivos y atacar a ambos.'], ['Time Slip', 'Si fallan un ataque contra él, se recoloca a 6".']], 'daga'),
        u('dervish', 'Dervish', 'tropa', 55, '0-4', '6" Inf', 1, 1, 0, '32mm', [], [['Counter-Charge', '+1D en melé si cargó en esta activación.'], ['Whirling Dervishes', '-1D a los disparos contra él.'], ['Ambidiestro', 'IGNORE OFF-HAND WEAPON. Sin Reinforced Armour.']], 'granhacha'),
      ],
    },
    {
      id: 'iron-wall', name: 'Defenders of the Iron Wall', es: 'Defensores del Muro de Hierro',
      descripcion: 'Tropas regulares del Muro: tiradores desde la altura, zapadores y Grandes Cañones.',
      reglas: [
        R('Marksmanship of the Iron Wall', '**+1D** extra a los disparos desde posición elevada.'),
        R('Sappers Corps', '**0-4 Sappers**, con +1D al trepar. Siege Jezzail Teams: +1D si hay un aliado a 1".'),
        R('Grand Cannons', '0-2 cañones (60d, 48", +2 Injury Dice): en un Brazen Bull o como batería fija.'),
        R('Restricciones', 'Sin Yüzbaşı (manda un Silahdar), Lions ni Sultanate Assassin; sin Cloak of Alamut ni Wind Amulet. 0-2 Janissaries ELITE. Sipahi (110d) opcional.'),
      ],
      quita: ['yuzbasi', 'lion-of-jabir', 'sultanate-assassin'],
      cambia: { 'sultanate-sapper': { limite: '0-4' }, janissary: { limite: '0-2 ELITE / resto', nota: 'Hasta 2 tienen ELITE gratis' } },
      unidades: [
        u('silahdar', 'Silahdar', 'elite', 75, '1 (obligatorio)', '6" Inf', 2, 2, 0, '32mm', ['ELITE', 'LEADER', 'NEGATE FEAR', 'STRONG', 'TOUGH'], [['Rapid Redeployment', 'Tras desplegar ambos (antes de infiltrados) recoloca 1 aliado.'], ['Alaybozan', 'Puede llevar el Alaybozan de la armería.']], 'espada'),
      ],
    },
    {
      id: 'house-wisdom', name: 'The House of Wisdom', es: 'La Casa de la Sabiduría',
      descripcion: 'Alquimistas jabirianos con sus homúnculos Takwin, leones y guardianes.',
      reglas: [
        R('Alchemists', '**1-2 Jabirean Alchemists** (Alchemist Armour límite 2). 1 Takwin Homunculus por Alquimista.'),
        R('Secrets of the House', 'Cada Alquimista uno distinto: School of Medicine (15d), Cartography (20d), Secrets of Takwin (20d), Chemistry (25d), Philosophy (20d).'),
        R('Guardianes', 'Hasta 3 Azebs Kavasses (melé +0D, +5d) · 0-2 Faris (Janissary ELITE) · 0-3 Lions of Jabir.'),
        R('Private Venture', 'Sin Yüzbaşı, Janissaries ni Sultanate Assassins.'),
      ],
      quita: ['yuzbasi', 'janissary', 'sultanate-assassin'],
      cambia: { 'jabirean-alchemist': { limite: '1-2', mas: [['Liderazgo', 'Sin Yüzbaşı, uno de ellos lidera la banda.']] }, 'lion-of-jabir': { limite: '0-3' } },
      unidades: [
        u('faris', 'Faris', 'elite', 55, '0-2', '6" Inf', 1, 1, 0, '32mm', ['ELITE', 'STRONG'], [['Mehterân', '+1D a su Dash arriesgado a 4" de un aliado con instrumento.']], 'granhacha'),
        u('takwin', 'Takwin Homunculus', 'tropa', 40, '1 por Alquimista', '6" Inf', 0, 0, 0, '25mm', ['ARTIFICIAL', 'LIMITED POTENTIAL'], [['Artificial Life', '-1 Injury Dice a las heridas contra él.'], ['Pummelling Blows', 'Ataca en melé sin arma.'], ['Fórmulas', 'Brazo extra (CLEAVE 2), Hawk Eyes (+1D Rango), Elemental Resistance, Enslaved Mind (FIRETEAM), Gargantuan Size...']], 'gigante'),
      ],
    },
  ],

  'heretic-legion': [
    {
      id: 'trench-ghosts', name: 'Trench Ghosts', es: 'Fantasmas de la Trinchera',
      descripcion: 'Herejes muertos en tierra santa que siguen rondando la tierra de nadie.',
      reglas: [
        R('Undead Horror', 'Todos tienen **FEAR, NEGATE DIFFICULT TERRAIN y NEGATE GAS**.'),
        R('Semi-corporeal', '**-1 Injury Dice** a las heridas por disparos contra tus modelos.'),
        R('Slow and Creeping', 'Su Dash es de **3"** y tiran -1D contra enemigos que se retiran.'),
        R('Lost Souls', 'Sin ARTIFICIAL, sin Mercenarios, sin Soul Contracts ni Infernal Brands (los Anointed pierden la suya y siguen costando 95d).'),
        R('Armería', 'Sarcophagus Mine (bomba andante) y Tank Palanquin para el Priest.'),
      ],
      quita: ['artillery-witch', 'war-wolf'],
      todos: { keywords: ['FEAR', 'NEGATE DIFFICULT TERRAIN', 'NEGATE GAS'] },
      cambia: { anointed: { mas: [['Sin Infernal Brand', 'Mantiene el coste de 95d.']] } },
      unidades: [
        u('barbed-banshee', 'Barbed Wire Banshee', 'elite', 65, '0-1 (en vez de Chorister)', '6" Inf', -2, 2, 0, '32mm', ['ELITE', 'FEAR'], [['Lamento', '**+1 Injury Dice** a las heridas contra enemigos a 8".']], 'musica'),
      ],
    },
    {
      id: 'avarice', name: 'Knights of Avarice', es: 'Caballeros de la Avaricia',
      descripcion: 'Seguidores de Mammon que codician riqueza y desprecian el fuego que destruye el botín.',
      reglas: [
        R('Mammon’s Chosen', 'Ningún modelo (con equipo) puede costar **menos de 80d**, salvo los Wretched.'),
        R('Preserve the Loot', 'Sin equipo con **FIRE** ni **SHRAPNEL**. Los lanzagranadas cambian SHRAPNEL por -1 Injury Dice, GAS e IGNORE ARMOUR.'),
        R('Price of Greed', 'El Priest cambia Puppet Master por esta acción RISKY: herida a un enemigo a 12" con +1 Injury Dice por cada -1 de su armadura.'),
        R('Otros', 'Sin Death Commandos · Witches con Gas Bombs · hasta 2 Goetic Warlocks (el primero a 110d) · 1 objeto de Antioquía y 1 del Sultanato al empezar.'),
      ],
      quita: ['death-commando'],
      cambia: {
        'heretic-priest': { quitaHab: ['Puppet Master'], mas: [['Price of Greed', 'Acción RISKY: herida a un enemigo a 12" con +1 Injury Dice por cada -1 de armadura (+1 con crítico).']] },
        'artillery-witch': { armas: [arma('Gas Bombs', 'dist', '36"', { keywords: ['BLAST 3"', 'GAS'] }), arma('Arma de melé', 'mele', 'Melé')] },
      },
    },
    PIRATAS({
      id: 'naval-raiders', name: 'Heretic Naval Raiders', es: 'Corsarios Herejes',
      descripcion: 'Tripulaciones de la flota hereje que saquean costas y barcos para sus señores infernales.',
      reglas: REGLAS_PIRATAS, unidades: UNIDADES_PIRATAS,
    }),
    PIRATAS({
      id: 'drowned-choir', name: 'The Drowned Choir', es: 'El Coro Ahogado (Corsarios)',
      descripcion: 'Coristas ahogados en la campana del Leviatán y sus esclavos enloquecidos.',
      reglas: [
        ...REGLAS_PIRATAS,
        R('A Song Within the Deep', '**1-3 Drowned Choristers**; uno puede ser **Leviathal Chorus** (+20d): LEADER, TOUGH y Dread Harmony.'),
        R('A Wretched Chorus', 'Wretched a 30d con melé +0D (+1D a 8" de un corista). Mounting Madness: Hymns a 12" si hay otro corista a 8".'),
        R('Restricciones', 'Sin Captain, Abyssal Commando, Anointed ni Sea Hag.'),
      ],
      unidades: [
        ...UNIDADES_PIRATAS.filter((x) => ['heretic-raider'].includes(x.id)),
        { ...UNIDADES_PIRATAS.find((x) => x.id === 'drowned-chorister'), limite: '1-3' },
        { ...UNIDADES_PIRATAS.find((x) => x.id === 'raider-wretched'), cost: 30, mele: 0 },
        u('leviathal-chorus', 'Leviathal Chorus', 'elite', 85, '0-1 (cuenta como Chorister)', '6" Inf', -2, 2, 0, '32mm', ['ELITE', 'FEAR', 'LEADER', 'TOUGH'], [['Dread Harmony', 'Las tiradas de éxito de enemigos a 8" pasan a ser arriesgadas.'], ['Leviathan Bell', 'Trepa y salta sin tirar; no se hiere al caer.']], 'musica'),
      ],
    }),
    PIRATAS({
      id: 'leviathan-shoal', name: 'The Leviathan Shoal', es: 'El Banco del Leviatán (Corsarios)',
      descripcion: 'Caníbales devotos del Leviatán que solo dejan vivir a los más fuertes.',
      reglas: [
        ...REGLAS_PIRATAS,
        R('Feeding Frenzy', '**+1D** en melé por cada modelo (amigo o enemigo) con marcas de sangre a 1" (máx. +3D).'),
        R('Only the Strong Survive', '0-4 Anointed (1 puede ser ELITE gratis) · Captain con STRONG · sin Choristers, Wretched ni Sea Hags.'),
        R('Chosen Sons', 'La primera vez que un Anointed deja fuera a un enemigo en melé, gana **TOUGH**.'),
        R('Charge and Rend', 'Nunca más armas a distancia que de melé; ninguna a distancia HEAVY.'),
      ],
      unidades: [
        { ...UNIDADES_PIRATAS[0], keywords: ['ELITE', 'LEADER', 'TOUGH', 'STRONG'] },
        ...UNIDADES_PIRATAS.filter((x) => ['abyssal-commando', 'heretic-raider'].includes(x.id)),
        { ...UNIDADES_PIRATAS.find((x) => x.id === 'anointed-raider'), limite: '0-4' },
      ],
    }),
  ],

  'grial-negro': [
    {
      id: 'dirge', name: 'Dirge of the Lost Hegemon', es: 'Endecha del Hegemón Perdido',
      descripcion: 'Los restos de la corte de un Hegemón caído: caballeros deshonrados y sus Bereaved.',
      reglas: [
        R('The Executor', 'Debe incluir **1 Executor** (Plague Knight con Rango +1D, LEADER y TOUGH, 80d). Sin Lord of Tumours ni Amalgam.'),
        R('Hegemon’s Will', 'Acción de Executor o Plague Knight: quita marcas de infección de enemigos; por cada una, un Bereaved a 18" carga, lucha, mueve o dispara.'),
        R('Hegemon’s Last Blessing', 'Putrid Shotgun y Viscera Cannon con límite 3 (el cañón sin ELITE). Sin Beelzebub’s Axe ni Black Grail Shield.'),
        R('The Lost', '0-2 Grail Hounds y 0-2 Heralds. Armería: Broken Crown, Urn of the Bitter Ashes.'),
      ],
      quita: ['lord-of-tumours', 'amalgam', 'grail-thrall', 'thrall-hellfly'],
      cambia: { hound: { limite: '0-2' }, herald: { limite: '0-2' } },
      unidades: [
        u('executor', 'Executor', 'elite', 80, '1 (obligatorio)', '6" Inf', 1, 2, 0, '32mm', ['ELITE', 'FEAR', 'LEADER', 'NEGATE GAS', 'STRONG', 'TOUGH', 'UNDEAD FORTITUDE'], [['Armadura obligatoria', 'Debe llevar armadura.'], ['Hegemon’s Will', 'Acción: gasta infección enemiga para dar órdenes a Bereaved a 18".']], 'tcPlagueKnight'),
        u('bereaved', 'Bereaved', 'tropa', 35, 'Cualquiera', '5" Inf', 0, -1, 0, '25mm', ['FEAR', 'NEGATE GAS', 'UNPROMOTABLE', 'UNDEAD FORTITUDE', 'OVERWHELMING HORDE'], [['Equipo', 'Armas a distancia, granadas, Trench Shield, Standard Armour, instrumento o bandera.'], ['Cepa', 'Solo Hellfly Host.']], 'tcThrall'),
      ],
    },
    {
      id: 'great-hunger', name: 'The Great Hunger', es: 'El Gran Hambre',
      descripcion: 'La plaga que duerme bajo la tierra y despierta para devorarlo todo, guiada por la Matagot Hag.',
      reglas: [
        R('Eternal Appetence', 'Al inicio de cada turno elige un efecto alrededor de la Hag (8"): **Agonised Churning**, **Ruinous Masticating**, **Spasmodic Wretching** o **Vile Craving** (usan o reparten infección propia).'),
        R('Spawn of Gluttony', 'Debe incluir **1 Matagot Hag**. Sin Lord, Corpse Guards, Thralls, Heralds ni Amalgam.'),
        R('Variantes de unidad', '0-2 Butcher Knights (Plague Knights con Ravenous Infection) · 0-3 Cradle Thralls (2 de Gloria, INFILTRATOR) · 0-2 Desiccated Husks · Great Maw con 1000d+.'),
        R('Cepas del Hambre', 'Ravenous hasta 3, el resto 1: Devouring Jaws, Grasping Maw, Hellfly Host, Lockjaw Bite, Papillal Hide, Rotten Cutters, Unending Starvation.'),
        R('Excruciating Hunger', 'Sin armas de fuego comunes ni equipo del Grial pesado; armería propia: Black Spot Rifle, Butcher Bayonet, Pestilent Fang.'),
      ],
      quita: ['lord-of-tumours', 'corpse-guard', 'grail-thrall', 'thrall-hellfly', 'herald', 'amalgam'],
      cambia: { 'plague-knight': { name: 'Butcher Knight', limite: '0-2', quitaHab: ['Rango (opcional)'], mas: [['Ravenous Infection', 'Acción RISKY: 1 infección a un modelo a 1"; termina su activación.'], ['Rangos', 'Butcher King · Companion of the Feast · Twin Cleavers.']] } },
      unidades: [
        u('matagot-hag', 'Matagot Hag', 'elite', 135, '1 (obligatorio)', '6" Inf', null, 2, 0, '60mm', ['ELITE', 'FEAR', 'LEADER', 'NEGATE GAS', 'TOUGH', 'UNDEAD FORTITUDE'], [['Cadre of Flesh', 'Un Ravenous a 3" puede recibir el impacto por ella.'], ['Frenzied Followers', '+1D al Dash de aliados a 8".'], ['Mother’s Call', 'Acción: gasta infección a 18" para dar órdenes (Feast, Fight, Follow) a Ravenous a 8".'], ['Pestilent', 'Melé sin arma con INFECTION y CRITICAL; +1 infección extra.']], 'tcLordTumors'),
        u('ravenous', 'Ravenous', 'tropa', 35, 'Cualquiera', '5" Inf', null, 0, 0, '25-32mm', ['FEAR', 'NEGATE GAS', 'UNDEAD FORTITUDE'], [['Gluttonous Horde', 'Melé sin arma con CRITICAL; +1D por cada otro aliado a 3".'], ['Ravenous Infection', 'Acción RISKY: 1 marca de infección a un modelo a 1"; termina su activación.'], ['Cepas', 'Hasta 3.']], 'tcThrall'),
        u('gregori-gula', 'Gregori Gula', 'volador', 140, '0-2', '9" Fly', null, 2, 0, '60mm', ['FEAR', 'FLYING', 'INFILTRATOR', 'NEGATE GAS'], [['Dormant Hunger', '1 vez por turno, en vez de quedar fuera queda latente (terreno); un Ravenous la revive.'], ['Gnashing and Tearing', 'Melé sin arma: +1 Injury Dice, INFECTION, CLEAVE 2 (CLEAVE 3 si cargó).'], ['Plague-Ridden Flesh', '-2 Injury Dice a las heridas contra ella, salvo FIRE.'], ['Vomitus (+40d)', '8", línea de bilis: herida a todo lo que toque, INFECTION.']], 'tcAmalgam'),
      ],
    },
  ],

  // La Corte: cada variante es uno de los siete pecados (Serpent Heads). Todas cambian Mortal Suffering
  // por su propia forma de ganar marcas de pecado y suman poderes goéticos propios.
  court: [
    {
      id: 'pride', name: 'High Cathedra of Pride', es: 'Alta Cátedra del Orgullo (Soberbia)',
      descripcion: 'Demonios que jamás se esconden ni retroceden, deslumbrantes de orgullo.',
      reglas: [
        R('Non Pavebo', 'Sin Mortal Suffering. Un ELITE que se activa **al descubierto** (sin terreno de 4" que lo cubra) gana **2 marcas de pecado**. Los hechizos no pueden usar pecado de otros modelos con poderes.'),
        R('Burning Shame', 'Si uno de tus modelos se retira, el rival pone 1 Blessing Marker en uno de los suyos.'),
        R('Proud Standard', 'Con la bandera en pie, tus ataques hacen crítico con **un punto menos**.'),
        R('Poderes', 'Light of Samael, Proud Defiance (sin pruebas de moral), Too Proud to Fall…'),
      ],
      cambia: {
        praetor: { mas: [['Superior', 'Se activa viendo un Wretched a 18": +1 pecado.']] },
        sorcerer: { mas: [['Superior', 'Se activa viendo un Wretched a 18": +1 pecado.']] },
        'yoke-fiend': { keywords: ['DEMONIC', 'UNPROMOTABLE', 'NEGATE FEAR'], mas: [['Prideful', 'No puede retirarse voluntariamente.']] },
        'desecrated-saint': { quitaHab: ['Aura of Sin'], mas: [['Oppressive Brilliance', 'Al terminar su activación, 1 marca de sangre a cada enemigo a 8".']] },
      },
    },
    {
      id: 'greed', name: 'Golden Seat of Greed', es: 'Trono Dorado de la Avaricia',
      descripcion: 'Siervos de Mammon que miden cada vida por su precio.',
      reglas: [
        R('Avaritian Audit', 'Sin Mortal Suffering. Umbral Weregild por turno: **100 / 80 / 60 / 40d**. Si un DEMONIC pondría sangre a un enemigo que vale el umbral o más, puede ganar 1 pecado.'),
        R('Equipo caro', 'Praetor, Sorcerer y Hell Knights con al menos **50d** de equipo; Yoke Fiends con 35d.'),
        R('Otros', 'Sin Hunter · 0-2 Goetic Warlocks (el primero a 100d, como ELITE de la Corte) · Patrón: Bank of Mammon.'),
        R('Poderes', 'Body of Gold (GOLEM), Fool’s Reward…'),
      ],
      quita: ['hunter-left-hand'],
      cambia: {
        'yoke-fiend': { mas: [['Greedy', '-1D a sus ataques con un aliado a 3"; ARMOUR PIERCING contra enemigos que valen su Weregild.']] },
        'desecrated-saint': { quitaHab: ['Aura of Sin'], mas: [['Amass Wealth', 'Enemigos a 8": Weregild a la mitad. Aliados con 3+ marcas a 8": +1 Blessing.']] },
      },
    },
    {
      id: 'lust', name: 'Flesh Divan of Lust', es: 'Diván de Carne de la Lujuria',
      descripcion: 'Placer y dolor como dos caras de la misma moneda.',
      reglas: [
        R('Vetiti Voluptas', 'Sin Mortal Suffering. Se puede gastar pecado de **cualquier** aliado. Si una acción pondría 2+ marcas de sangre a un aliado, pon solo 1 y gana 1 pecado quien actúa.'),
        R('Wretched', 'No necesitan ser menos que los DEMONIC. Mutual Satisfaction: torturan con +2D.'),
        R('Poderes', 'Call of the Flesh, Exquisite Pain, Forbidden Pleasures…'),
      ],
      cambia: {
        wretch: { limite: 'Cualquiera', mas: [['Mutual Satisfaction', 'Wrack with Pain junto a un Altar of Torment; +2D al torturar.']] },
        'yoke-fiend': { mas: [['Lustful', 'Sin armadura ni escudo; -1D a los enemigos si hay más Yoke Fiends que enemigos a 1".']] },
        'desecrated-saint': { mov: '8" Fly', armadura: -2, keywords: ['DEMONIC', 'FEAR', 'FLYING', 'LIMITED POTENTIAL', 'NEGATE CUMBERSOME', 'NEGATE DIFFICULT TERRAIN', 'STRONG', 'TOUGH'], quitaHab: ['Aura of Sin'], mas: [['Penetrating Gaze', 'Enemigos a 4" no suman modificadores de herida (salvo IMPERVIOUS).']] },
      },
    },
    {
      id: 'envy', name: 'Black Klismos of Envy', es: 'Klismos Negro de la Envidia',
      descripcion: 'Los Hell Knights resentidos de Moloch, sin Pretores ni Hechiceros.',
      reglas: [
        R('Potestas Negata', 'Sin Mortal Suffering. Cuando un aliado deja Down o fuera a un enemigo, **todos los DEMONIC a 6"** ganan 1 pecado.'),
        R('Hell Knights 2-5', 'Al inicio de cada turno, el Hell Knight con menos pecado gana 1. Con 3+ pecado, **+1D** a sus ataques.'),
        R('Envious Eyes', 'Al crear la banda, 2 objetos de las armerías de Antioquía, Peregrinos, Sultanato o Herejes (solo Hell Knights).'),
        R('Poderes', 'Coveted Position (intercambia posiciones), Meat Shield…'),
      ],
      quita: ['praetor', 'sorcerer'],
      cambia: {
        'hell-knight': { limite: '2-5', keywords: ['ELITE', 'DEMONIC', 'STRONG', 'LEADER'], mas: [['Envidia', 'Con 3+ pecado: +1D a sus ataques.']] },
        'yoke-fiend': { mas: [['Envious', 'Su Dash debe acercarlo al enemigo visible; no se gasta sangre contra él si hay otro Yoke Fiend a 1".']] },
        'desecrated-saint': { limite: '0-2', quitaHab: ['Aura of Sin'], mas: [['Maw of Comparison', 'Enemigos a 6" no cargan a aliados que tengan otro aliado a 1".']] },
      },
    },
    {
      id: 'gluttony', name: 'Hungering Throne of Gluttony', es: 'Trono Hambriento de la Gula',
      descripcion: 'Élites indolentes y masas famélicas que devoran a los caídos.',
      reglas: [
        R('Omnia Devoranda', 'Sin Mortal Suffering. Un DEMONIC que deja **Down** a otro modelo gana 1 pecado; y el primer ataque de melé contra un Down en cada activación, otro.'),
        R('Conspicuous Consumption', 'Al inicio del primer turno, tu modelo más caro gana **2 pecados**.'),
        R('Indolent Elites', 'No ELITE: +1D al Dash. ELITE: BLOCK y carga de D3".'),
        R('Overindulgence', 'Si gastas marcas de sangre del enemigo, gastas el máximo posible. Hasta 3 Sin Eaters (140d) en lugar de Hell Knights.'),
      ],
      cambia: {
        'pit-locust': { limite: '0-4', mas: [['Eater of the Flesh', 'Puede tener este poder: se cura lo que hiere en melé.']] },
        'yoke-fiend': { mas: [['Gluttonous', 'No se retira si hay enemigos sangrando a 1"; +1 Injury Dice contra Down o peanas menores.']] },
        'desecrated-saint': { quitaHab: ['Aura of Sin'], mas: [['Leeching Presence', 'En un terreno de hasta 8"x8", los enemigos en él tiran -1D.']] },
      },
    },
    {
      id: 'wrath', name: 'Iron Curule of Wrath', es: 'Silla Curul de Hierro de la Ira',
      descripcion: 'Fuego infernal y cargas de odio.',
      reglas: [
        R('Exterminans Omnium', 'Sin Mortal Suffering. Cuando un DEMONIC hiere con un ataque **FIRE**, gana 1 pecado.'),
        R('Pit Locusts 0-5', 'Su aguijón es FIRE en vez de SHRAPNEL; Hellfire Spit (+10d): lanzallamas de 4" con 2+ pecado.'),
        R('Poderes', 'Blind Rage (+1D al Dash), Charge of Hatred (carga de 12"), Undo Creation…'),
      ],
      cambia: {
        'pit-locust': { limite: '0-5', quitaHab: ['Insectile Stingers'], mas: [['Insectile Stingers', 'Melé sin arma con CLEAVE 2 y FIRE.'], ['Hellfire Spit (+10d)', 'Con 2+ pecado: disparo de 4" ASSAULT, FIRE, FLAMETHROWER.']] },
        'yoke-fiend': { keywords: ['DEMONIC', 'UNPROMOTABLE', 'NEGATE DIFFICULT TERRAIN'], mas: [['Wrathful', 'Si ve un enemigo a 12" y no está trabado, debe cargar al más cercano.']] },
        'desecrated-saint': { quitaHab: ['Aura of Sin'], mas: [['Seething Heat', '+1D a la melé y al Dash de aliados a 8".']] },
      },
    },
    {
      id: 'sloth', name: 'Silk Bed of Sloth', es: 'Lecho de Seda de la Pereza',
      descripcion: 'La forma más segura de triunfar es ni siquiera intentarlo.',
      reglas: [
        R('Taedium Operandi', 'Sin Mortal Suffering. 1 vez por activación, un DEMONIC puede volver **arriesgada** una tirada y ganar 1 pecado (2 si es ELITE).'),
        R('Morphean Mind', 'Puedes cederle la iniciativa al rival; eliges uno de sus modelos que no podrá activarse primero.'),
        R('Composición', '**1 Sorcerer** obligatorio · Hunter por 5 de Gloria · Hell Knights Witch Knight (Rango +1D, 1 poder más).'),
        R('Poderes', 'Charm of Acedia (éxito automático), Daemonium Meridianum, Dispassionate Gaze, Entropy’s Arrow…'),
      ],
      cambia: {
        sorcerer: { limite: '1 (obligatorio)' },
        'hell-knight': { rango: 1, mas: [['Witch Knight', 'Un poder goético adicional.']] },
        'hunter-left-hand': { nota: 'Cuesta 5 de Gloria en vez de ducados' },
        'yoke-fiend': { mas: [['Slothful', 'Máx. 2 acciones por activación; +1D a atacar a quien ya se activó.']] },
        'desecrated-saint': { quitaHab: ['Aura of Sin'], mas: [['Soporific Smog', 'Enemigos a 8" tratan las heridas menores como Down.']] },
      },
    },
  ],
};

// Mercenarios (Mercenaries Compendium): se pagan con Gloria, no con ducados. `facciones` = quién puede contratarlos
// (todas sus variantes también, salvo que la variante lo prohíba en `sinMercenarios`).
const merc = (gloria, facciones, ...args) => ({ ...u(...args), gloria, facciones, tag: 'Mercenario' });
export const MERCENARIOS = [
  merc(2, ['trench-pilgrims'], 'sister-cosmas', 'Sister of Saint Cosmas', 'tropa', 0, '0-1', '6" Inf', 0, 0, -1, '25mm', ['MERCENARY', 'NEGATE FEAR'], [['Equipo', 'Standard Armour, Gas Mask, Medi-kit y Misericordia.'], ['Expert Medic', '+2D a la tirada arriesgada de Treat con el Medi-kit.'], ['Finish the Fallen', '+1 Injury Dice en melé contra un Down (no BLACK GRAIL ni DEMONIC).']], 'corazon'),
  merc(6, ['new-antioch', 'trench-pilgrims'], 'witchburner', 'Witchburner', 'elite', 0, '0-1', '6" Inf', 0, 2, -2, '32mm', ['MERCENARY', 'ELITE', 'FEAR', 'NEGATE DIFFICULT TERRAIN', 'NEGATE FIRE', 'TOUGH'], [['Dignified Conduct', 'Sin Dash ni movimientos forzados; se levanta sin perder movimiento.'], ['Divine Judgement', 'Sin línea de visión; su Out of Action queda en Down.'], ['Elitist', 'Los no ELITE no le dan golpes gratuitos.'], ['Found Guilty', '+1 sangre extra a Caídos.']], 'fuego', {
    armas: [arma('Divine Judgement', 'dist', '18"', { keywords: ['FIRE'], nota: 'IGNORE COVER e IGNORE LONG RANGE' }), arma('Gavel of Justice', 'mele', 'Melé', { keywords: ['CRITICAL', 'FIRE'] })],
  }),
  merc(2, ['new-antioch', 'trench-pilgrims'], 'ammo-monk', 'Mendelist Ammo Monk', 'tropa', 0, '0-1', '6" Inf', -1, -1, 0, '25mm', ['MERCENARY'], [['Sin armas', 'Solo Gas Mask: no puede atacar.'], ['Ammunition Sacrament', 'Acción RISKY: un aliado a 1" gana un sacramento (IGNORE COVER y LONG RANGE · BLAST 2" y SHRAPNEL · +1 Injury Dice).'], ['Faithful Followers', 'Se activa junto con un aliado a 1".']], 'pocion', { armas: [] }),
  merc(5, ['new-antioch', 'trench-pilgrims'], 'anti-tank-hunter', 'Communicant Anti-Tank Hunter', 'tropa', 0, '0-1', '6" Inf', 1, 1, -1, '40mm', ['MERCENARY', 'REGENERATE 1', 'STRONG', 'TOUGH'], [['Iron Fists', 'Melé sin arma con CLEAVE 2 (el segundo golpe con -1D).'], ['Equipo', 'Anti-Materiel Rifle y Combat Helmet.']], 'gigante', {
    armas: [arma('Anti-Materiel Rifle', 'dist', '36"', { nota: 'ver perfil en el reglamento' }), arma('Iron Fists', 'mele', 'Melé', { keywords: ['CLEAVE 2'] })],
  }),
  merc(3, ['new-antioch', 'iron-sultanate'], 'combat-biologist', 'Combat Biologist', 'tropa', 0, '0-1', '6" Inf', 0, 1, -1, '32mm', ['MERCENARY'], [['Equipo', 'Standard Armour, Gas Grenades, Gas Mask y Vivisector (BLOCK, CUMBERSOME).'], ['Battlefield Vivisection', 'Hazaña extra: 3+ enemigos fuera a 1" de él.'], ['Prize Specimens', 'Si deja fuera a un DEMONIC o BLACK GRAIL en melé, gana 1 Blessing Marker.']], 'pocion'),
  merc(5, ['new-antioch', 'trench-pilgrims'], 'observer', 'Observer', 'elite', 0, '0-1', '8" Inf', 1, 2, -1, '32mm', ['MERCENARY'], [['Eye of God', 'Repite tiradas fallidas; si sale un 1, queda Down y termina.'], ['Temporal Fugue', '-1D a los ataques contra él.'], ['Voice of God', 'Acción RISKY: otro modelo que no se activó se activa ya.'], ['Spear of the Synod', 'BLOCK, CLEAVE 2.']], 'lanza'),
  merc(7, ['new-antioch', 'trench-pilgrims', 'iron-sultanate', 'heretic-legion', 'grial-negro', 'court'], 'scripture-guardian', 'Scripture Guardian', 'tropa', 0, '0-1', '6" Inf', 2, 1, -2, '40mm', ['MERCENARY', 'GOLEM'], [['Slow', 'Su Dash es de 3".'], ['Vengeful Scripture', '18", ASSAULT, IGNORE COVER: +1 modificador de herida por cada marca de sangre del objetivo (crítico: IGNORE ARMOUR y +1 Injury Dice).'], ['Armas', '2 de una mano o 1 de dos de tu armería.']], 'libro', {
    armas: [arma('Vengeful Scripture', 'dist', '18"', { keywords: ['ASSAULT'], nota: 'IGNORE COVER' }), arma('Arma de melé', 'mele', 'Melé')],
  }),
  merc(4, ['new-antioch', 'iron-sultanate'], 'mamluk-faris', 'Mamluk Faris', 'elite', 0, '0-1', '6" Inf', 1, 1, -2, '32mm', ['MERCENARY'], [['Equipo', 'Jezzail y Great Sword, Polearm + escudo (Arm. -3) o Pistol + Sword.'], ['Automaton Destrier', 'Despliega en un borde, a 8" del enemigo.'], ['Martial Prowess', 'Greatsword sin HEAVY; Jezzail con ASSAULT.'], ['Sworn Brethren', 'FIRETEAM con un ELITE.']], 'espada'),
  merc(4, ['heretic-legion', 'court'], 'goetic-warlock', 'Goetic Warlock', 'tropa', 0, '0-1', '6" Inf', 1, 1, -2, '40mm', ['MERCENARY', 'ARTIFICIAL', 'DEMONIC', 'FEAR'], [['Goetic Magick', 'Lanza Necrotic Gaze y Goetic Portal (con Herejes paga con sangre de enemigos o Wretched).'], ['Disturbing Presence', 'El rival no puede quitar marcas de sangre a sus modelos a 1".'], ['Flaying Iron Claws', 'Innatas.']], 'garra'),
  merc(6, ['heretic-legion', 'grial-negro', 'court'], 'sin-eater', 'Sin Eater', 'tropa', 0, '0-1', '6" Inf', null, 2, -2, '50mm', ['MERCENARY'], [['Devour the Guilty', 'Acción: se traga a un modelo a 1" de 40mm o menos (RISKY si es enemigo); con uno dentro tiene REGENERATE 1.'], ['Tenderiser Maul', '2 manos, +1 modificador de herida.']], 'granhacha', { conArma: true }),
];
// Variantes que no pueden contratar algunos (o ningún) mercenario
export const SIN_MERCENARIOS = { 'trench-ghosts': true, methodius: ['ammo-monk', 'anti-tank-hunter'] };

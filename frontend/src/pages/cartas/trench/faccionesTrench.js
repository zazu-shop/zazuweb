// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\faccionesTrench.js
// Las 6 facciones de Trench Crusade, reglas v1.1 (diciembre 2026):
//  todas sacadas de los compendios oficiales v1.1 y del Digital Rulebook (resumidas por el club).
// `version` de cada facción indica de dónde salen sus datos. Las armas se compran aparte en la armería de
// cada facción: cada unidad trae un arma genérica de cada tipo que el jugador renombra y ajusta.
// Para corregir un número o sumar una unidad, edita solo este archivo.

// Arma: tipo 'dist' | 'mele'; mod = dados extra para impactar; herida = dados extra al herir;
// auto = impacta sin tirar; sinHerida = no hace Injury Roll (pone marcas); marcas = marcas que pone al impactar
export const arma = (name, tipo, alcance, extra = {}) => ({ name, tipo, alcance, mod: 0, herida: 0, auto: false, sinHerida: false, marcas: 0, keywords: [], nota: '', ...extra });

// Unidad del catálogo. rango null = no puede disparar (N/A en su perfil)
export function u(id, name, cat, cost, limite, mov, rango, mele, armadura, base, keywords, habilidades, arte, extra = {}) {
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
  { name: 'Impacto (2d6)', desc: '**7+** impacta (**12** = crítico: +1 Injury Dice). Cobertura o más de la mitad del alcance: **-1D**.' },
  { name: 'Dados +D / -D', desc: '**+1D** = tira 3d6 y suma los **2 más altos** · **-1D** = tira 3d6 y suma los **2 más bajos**.' },
  { name: 'Injury Roll', desc: 'Tras cada impacto: **2d6 - Armadura** → 2-6 sangre · 7-8 Down · 9+ fuera (detalle en **[G5]**).' },
  { name: 'Moral', desc: 'Al final del turno, con la mitad Down o fuera, tira **7+**: si fallas quedas **Shaken**; si vuelves a fallar, huyes.' },
];

export const FACCIONES = {
  'new-antioch': {
    name: 'The Principality of New Antioch', es: 'Principado de Nueva Antioquía', bando: 'Fieles', arte: 'fortaleza', marcaEnemiga: '', version: 'Compendio oficial 1.1',
    descripcion: 'La ciudad-fortaleza de la Iglesia: una potencia militar e industrial cuyas murallas nunca han caído. Su ejército profesional y disciplinado combate al borde de la Puerta del Infierno.',
    reglas: [
      { name: 'Equipos de fuego (Fireteams)', desc: 'Hasta **2 parejas** de modelos se activan juntas y actúan en cualquier orden.' },
      { name: 'Ataque concentrado', desc: 'Si los dos miembros impactan al mismo objetivo en la misma activación, gasta **3 Blood Markers** para que la segunda herida sea una tirada Bloodbath, aunque no esté Down.' },
    ],
    variantes: [], // se llenan con variantesTrench.js
    unidades: [
      u('lieutenant', 'Lieutenant', 'elite', 70, '1 (obligatorio)', '6" Inf', 2, 2, 0, '32mm', ['ELITE', 'LEADER', 'TOUGH'], [['Hold Your Fire!', 'Acción: el rival debe activar un modelo enemigo que elijas en línea de visión; tu activación termina.']], 'espada'),
      u('sniper-priest', 'Sniper Priest', 'elite', 50, '0-2', '6" Inf', 2, -1, 0, '25mm', ['ELITE'], [['Absolute Faith', 'El rival no puede gastar Blood Markers para darle -D a sus disparos.'], ['Aim', 'Acción RISKY +2D: si sale, +2D a sus disparos el resto de la activación.']], 'diana'),
      u('trench-cleric', 'Trench Cleric', 'elite', 60, '0-1', '6" Inf', 1, 1, 0, '32mm', ['ELITE', 'NEGATE FEAR'], [['God is With Us!', 'Acción RISKY: 1 Blessing Marker a un aliado a 6".'], ['Onward Christian Soldiers!', 'Aliados de Nueva Antioquía a 8" tienen NEGATE FEAR.']], 'simbolo'),
      u('yeoman', 'Yeomen', 'tropa', 30, 'Cualquiera', '6" Inf', 0, 0, 0, '25mm', [], [['Trench Moles (+10d)', 'Hasta 2 ganan INFILTRATOR (un 3º con umbral de 1000).']], 'ballesta'),
      u('shocktrooper', 'Shock Troopers', 'tropa', 45, '0-5', '6" Inf', 0, 1, 0, '25mm', [], [['Assault Drill', 'Ignora HEAVY en 1 arma de melé.'], ['Shock Charge', 'Tira 1 dado extra para el bono de carga y usa el mayor.']], 'martillo'),
      u('combat-engineer', 'Combat Engineers', 'tropa', 80, '0-2', '6" Inf', 1, 0, -2, '25mm', ['NEGATE MINED'], [['Battlefield Demolition', 'Ignora HEAVY en 1 carga explosiva.'], ['Defuse / Set Mine / Fortify', 'Acciones RISKY: desactivar o poner minas (+2D) y ganar cobertura.']], 'llave'),
      u('mechanized-heavy', 'Mechanized Heavy Infantry', 'tropa', 85, '0-3', '6" Inf', 1, 0, -2, '40mm', ['STRONG'], [['Armadura obligatoria', 'Reinforced Armour (85d, -2) o Machine Armour (95d, -3).']], 'escudo'),
      u('combat-medic', 'Combat Medic', 'tropa', 65, '0-1', '6" Inf', 0, 0, -1, '25mm', ['NEGATE FEAR'], [['Expert Medic', '+2D a la tirada RISKY de Treat con Medi-kit.'], ['Finish the Fallen', '+1 Injury Dice en melé contra un objetivo Down (no BLACK GRAIL ni DEMONIC).']], 'corazon'),
    ],
  },

  'trench-pilgrims': {
    name: 'Trench Pilgrims', es: 'Peregrinos de la Trinchera', bando: 'Fieles', arte: 'antorcha', marcaEnemiga: '', version: 'Compendio oficial 1.1',
    descripcion: 'Turbas fanáticas guiadas por Profetas de Guerra que predican visiones del Armagedón. Ganan por desgaste y empuje hacia delante, no por reglas compartidas.',
    reglas: [
      { name: 'Sin regla general', desc: 'La lista estándar no tiene regla de facción: toda su fuerza está en sus modelos.' },
      { name: 'PILGRIM', desc: 'Los modelos que no son ELITE deben terminar su **Dash** lo más cerca posible de un enemigo visible (el Castigator lo evita).' },
    ],
    variantes: [], // se llenan con variantesTrench.js
    unidades: [
      u('war-prophet', 'War Prophet', 'elite', 90, '1 (obligatorio)', '6" Inf', 2, 2, 0, '32mm', ['PILGRIM', 'ELITE', 'LEADER'], [['Laying on of Hands', 'Acción: quita 1 marca de sangre a un aliado a 6" (3 con crítico).'], ['Loudspeakers', 'Acción RISKY +2D: aliados a 8" avanzan 3" hacia el enemigo visible (si llegan a 1", cargan).'], ['Memento Mori', 'Su primer Out of Action es Sin efecto. Sin TOUGH.']], 'libro'),
      u('communicant', 'Communicant', 'elite', 100, '0-1', '6" Inf', -3, 2, 0, '40mm', ['PILGRIM', 'ELITE', 'LIMITED POTENTIAL', 'REGENERATE 1', 'STRONG', 'TOUGH'], [['Bodyguard', 'Puede recibir el impacto de un aliado PILGRIM a 1" (no contra BLAST ni Flame Cannon).'], ['Communicant Cross', 'Innato: NEGATE FEAR, NEGATE GAS y NEGATE SHRAPNEL.']], 'gigante'),
      u('castigator', 'Castigator', 'elite', 50, '0-1', '6" Inf', 1, 1, 0, '32mm', ['PILGRIM', 'ELITE'], [['Enforced Orthodoxy', 'Acción RISKY +1D: los aliados Down a 8" se levantan.'], ['Path of Righteousness', 'Los PILGRIM aliados no tienen que acabar su Dash cerca del enemigo.'], ['Whip of God', 'Puede atacar a un aliado a 1" (-1 Injury Dice); cada uno que deje fuera da +1D a la próxima moral.'], ['Zealot Strength (+5d)', 'Gana STRONG.']], 'latigo'),
      u('trench-pilgrim', 'Trench Pilgrim', 'tropa', 30, 'Cualquiera', '6" Inf', 0, 0, 0, '25mm', ['PILGRIM'], [['Resurrection', 'Si muere en campaña puede volver como Martyr Penitent (45d).'], ['Zealot Strength (+5d)', 'Hasta 1 gana STRONG y pasa a peana de 32mm.']], 'antorcha'),
      u('martyr-penitent', 'Martyr Penitent', 'tropa', 45, 'Resurrección', '6" Inf', 0, 1, 0, '25mm', ['PILGRIM'], [['Mártir', '-1 Injury Dice a las heridas contra él. Las Martyrdom Pills no le afectan.']], 'cadena'),
      u('stigmatic-nun', 'Stigmatic Nun', 'tropa', 60, '0-4', '8" Inf', 1, 1, 0, '25mm', ['PILGRIM', 'REGENERATE 1'], [['Agile', '+1D a la tirada arriesgada al trepar, saltar, cargar en picado o hacer Dash.'], ['Blessed Stigmata', 'Cada marca de sangre que quita REGENERATE le da 1 Blessing Marker.'], ['Armas', 'Solo Automatic Pistols, Pistols y granadas Warcross a distancia.']], 'espada'),
      u('ecclesiastic-prisoner', 'Ecclesiastic Prisoner', 'tropa', 20, 'Cualquiera', '6" Inf', null, -1, 0, '25mm', ['PILGRIM', 'UNPROMOTABLE'], [['Feeble Flailing', 'Ataca en melé sin arma, con -1D.'], ['Mad Dash', '+1D a su Dash.'], ['Martyrdom Device (+25d)', 'Detonar (acción): todos a 3" en línea de visión reciben un ataque SHRAPNEL, +1 Injury Dice a 1". Él tira 4d6. Máx. 4.'], ['Minenhelm (+10d)', 'Sin el -1D en melé y +2 Injury Dice a 1" al detonar, pero muere.']], 'cadena'),
      u('anchorite-shrine', 'Anchorite Shrine', 'monstruo', 140, '0-1', '6" Inf', null, 2, -3, '60mm', ['PILGRIM', 'FEAR', 'NEGATE SHRAPNEL', 'STRONG', 'TOUGH', 'UNPROMOTABLE'], [['Broken on the Wheel', 'Sacrificando un Pilgrim o Prisoner: armadura 0 sin TOUGH ni NEGATE SHRAPNEL, Down = herida menor; su primer Out of Action es Sin efecto y vuelve a -3 con ambos.']], 'fortaleza', {
        armas: [arma('Bonebreaker Mace', 'mele', 'Melé', { herida: 1, keywords: ['INNATE', 'RISKY'] }), arma('Catherine Wheel', 'mele', 'Melé', { mod: 1, keywords: ['DEADLY', 'HEAVY', 'INNATE', 'RISKY'] })],
      }),
    ],
  },

  'iron-sultanate': {
    name: 'The Sultanate of the Iron Wall', es: 'Sultanato del Muro de Hierro', bando: 'Fieles', arte: 'luna', marcaEnemiga: '', version: 'Compendio oficial 1.1',
    descripcion: 'Resguardado tras el Muro de Hierro de Dhu al-Qarnayn, guarda el saber perdido y envía compañías móviles más allá del Muro para cazar y recuperar reliquias.',
    reglas: [{ name: 'Sin regla general', desc: 'La lista estándar no tiene regla de facción; destaca por su movilidad y armas combinadas.' }],
    variantes: [], // se llenan con variantesTrench.js
    unidades: [
      u('yuzbasi', 'Yüzbaşı', 'elite', 75, '1 (obligatorio)', '6" Inf', 2, 2, 0, '32mm', ['ELITE', 'LEADER', 'NEGATE FEAR', 'STRONG', 'TOUGH'], [['Mubarizun', '+1 Injury Dice a sus ataques si el objetivo tiene TOUGH.'], ['Janissary Veteran (+5d)', 'Gana Mehterân: +1D a su Dash arriesgado a 4" de un aliado con instrumento.']], 'espada'),
      u('jabirean-alchemist', 'Jabirean Alchemist', 'elite', 55, '0-1', '6" Inf', 2, 1, 0, '32mm', ['ELITE'], [['Mastery of the Elements', 'Al desplegar, todas sus armas ganan FIRE, GAS o SHRAPNEL (la misma).'], ['Elemental Change', 'Acción RISKY: cambia ese keyword por uno de los otros dos.']], 'pocion'),
      u('sultanate-assassin', 'Sultanate Assassin', 'elite', 85, '0-1', '6" Inf', 1, 2, 0, '32mm', ['ELITE', 'INFILTRATOR'], [['Temporal Assassin', 'Puede dividir su carga entre dos objetivos y atacar a ambos.'], ['Time Slip', 'Si fallan un ataque contra él, se recoloca a 6" de donde estaba.']], 'daga'),
      u('azeb', 'Azeb', 'tropa', 25, 'Cualquiera', '6" Inf', 0, -1, 0, '25mm', [], [['Light Skirmishers (+5d)', 'Gana SKIRMISHER.']], 'arco'),
      u('sultanate-sapper', 'Sultanate Sapper', 'tropa', 50, '0-2', '6" Inf', 1, 0, 0, '25mm', ['NEGATE MINED'], [['Defuse Mine', 'RISKY al tocar una mina: la desactiva.'], ['Fortify', 'Acción RISKY: gana COVER hasta que se mueva.'], ['Forward Positions', 'Puede desplegar a 6" de su zona junto a terreno de 4"+ de alto.'], ['Set Mine', 'Acción +2D: mina una pieza de terreno de hasta 8"x8".']], 'llave'),
      u('lion-of-jabir', 'Lion of Jabir', 'tropa', 60, '0-2', '8" Inf', null, 1, 0, '50mm', ['ARTIFICIAL', 'LIMITED POTENTIAL'], [['Agile', '+1D a la tirada arriesgada al trepar, saltar, cargar en picado o hacer Dash.'], ['Artificial Life', '-1 Injury Dice a las heridas contra él.'], ['Pin', 'Los enemigos Down de peana 40mm o menos no se levantan si está a 1".'], ['Royal Lion', 'CLEAVE 2 (+5d) y/o FEAR (+5d).'], ['Teeth and Claws', 'Ataca en melé sin arma.']], 'garra'),
      u('janissary', 'Janissary', 'tropa', 55, '0-6', '6" Inf', 1, 1, 0, '32mm', ['STRONG'], [['Mehterân', '+1D a su Dash arriesgado a 4" de un aliado con instrumento musical.']], 'granhacha'),
      u('brazen-bull', 'Brazen Bull', 'monstruo', 115, '0-1', '6" Inf', 0, 2, 0, '60mm', ['ARTIFICIAL', 'FEAR', 'LIMITED POTENTIAL', 'NEGATE SHRAPNEL', 'STRONG', 'TOUGH'], [['Artificial Life', '-1 Injury Dice a las heridas contra él.'], ['Living Battering Ram', 'Tras cargar: tirada por cada enemigo a 1" (-1D si 40mm+); si sale, queda Down.'], ['Trample', 'Melé sin arma contra un Down, con IGNORE ARMOUR. Solo armas HEAVY.']], 'fuego'),
    ],
  },

  'heretic-legion': {
    name: 'Heretic Legions', es: 'Legiones Herejes', bando: 'Caídos', arte: 'calavera', marcaEnemiga: '', version: 'Compendio oficial 1.1',
    descripcion: 'La tropa condenada de la guerra del Infierno: seguidores mortales y criaturas infernales al servicio de los archidiablos. Su fuerza está en la variedad de sus unidades.',
    reglas: [{ name: 'Sin regla general', desc: 'La lista estándar no tiene regla de facción; cada unidad aporta su habilidad.' }],
    variantes: [], // se llenan con variantesTrench.js
    unidades: [
      u('heretic-priest', 'Heretic Priest', 'elite', 80, '1 (obligatorio)', '6" Inf', 2, 2, 0, '32mm', ['ELITE', 'LEADER', 'TOUGH'], [['Puppet Master', 'Acción RISKY: mueve hasta D6" a un modelo (amigo o enemigo) a 12" y en línea de visión.']], 'espiral'),
      u('death-commando', 'Death Commando', 'elite', 90, '0-1', '6" Inf', 1, 2, 0, '32mm', ['ELITE', 'INFILTRATOR'], [['Hide', 'Acción RISKY +1D junto a terreno de ½"+: no se le puede disparar ni cargar hasta que se mueva, dispare o un enemigo llegue a 1.5".'], ['Stealth Generator', '-1D a los disparos contra él.']], 'mascara'),
      u('chorister', 'Chorister', 'elite', 65, '0-1', '6" Inf', -2, 2, 0, '32mm', ['ELITE', 'FEAR'], [['Unholy Hymns', '-1D a las tiradas de éxito de enemigos a 8".']], 'musica'),
      u('heretic-trooper', 'Heretic Trooper', 'tropa', 30, 'Cualquiera', '6" Inf', 0, 0, 0, '25mm', [], [['Legionnaire (+10d)', 'Rango o Melé pasa a +1D; nunca más Legionnaires que Troopers.']], 'ballesta'),
      u('wretched', 'Wretched of the Legions', 'tropa', 25, 'Cualquiera', '6" Inf', -1, -1, 0, '25mm', ['UNPROMOTABLE'], [['Chattel', 'Se vende por 25 + la mitad de su equipo.'], ['Dark Blessing', 'Al quedar Out of Action da 1 Blessing Marker al ELITE hereje más cercano.'], ['Law of Hell', 'Si deja Out of Action a un ELITE enemigo, sale del juego.']], 'cadena'),
      u('anointed', 'Anointed Heavy Infantry', 'tropa', 95, '0-5', '6" Inf', 1, 1, -2, '32mm', ['STRONG'], [['Innato', 'Siempre lleva Reinforced Armour e Infernal Brand.']], 'escudo'),
      u('artillery-witch', 'Artillery Witch', 'tropa', 100, '0-1 (2ª con umbral 1000)', '6" Inf', 0, -1, 0, '32mm', ['ARTIFICIAL', 'LIMITED POTENTIAL', 'NEGATE FEAR', 'NEGATE GAS'], [['Abiotic Life', '-1 Injury Dice a las heridas de GAS contra ella.'], ['Levitate', 'Trepa y salta sin tirar; no se hiere al caer.']], 'fuego', {
        armas: [arma('Infernal Bombs', 'dist', '36"', { keywords: ['BLAST 3"'] }), arma('Arma de melé', 'mele', 'Melé')],
      }),
      u('war-wolf', 'War Wolf', 'monstruo', 145, '0-1', '8" Inf', null, 2, -3, '50mm', ['ARTIFICIAL', 'FEAR', 'NEGATE DIFFICULT TERRAIN', 'TOUGH', 'UNPROMOTABLE'], [['Loping Dash', '+1D a la tirada RISKY de Dash.']], 'garra', {
        armas: [arma('Chainsaw Mouth', 'mele', 'Melé', { nota: 'innata' }), arma('Shredding Claws', 'mele', 'Melé', { nota: 'innata' })],
      }),
    ],
  },

  'grial-negro': {
    name: 'Cult of the Black Grail', es: 'Culto del Grial Negro', bando: 'Caídos', arte: 'tcBlackGrail', marcaEnemiga: 'Infección', version: 'Compendio oficial 1.1',
    descripcion: 'Una facción portadora de plagas: caballeros, señores y siervos no muertos que esparcen la infección por la tierra de nadie.',
    reglas: [
      { name: 'Marcas de infección', desc: 'Las armas con **INFECTION** ponen **marcas de infección** en vez de sangre (máx. **6**, aparte de las 6 de sangre). Cuando un modelo marcado **se activa**, recibe **+1** antes de actuar.' },
      { name: 'Cómo se usan', desc: 'Funcionan como las de sangre: se gastan para **+1D** en tiradas de éxito o de herida, o para una tirada Bloodbath, y se pueden **sumar** con las de sangre. Lo que quita sangre no quita infección, salvo que lo diga.' },
      { name: 'Terrifying', desc: 'Los rivales tiran **-1D** en sus pruebas de moral (salvo la Corte y otras bandas del Grial).' },
      { name: 'Jerarquía noble', desc: 'La banda debe incluir un **Lord of Tumours** o un **Plague Knight** (sin Lord, de 1 a 3 Plague Knights).' },
    ],
    variantes: [], // se llenan con variantesTrench.js
    unidades: [
      u('lord-of-tumours', 'Lord of Tumours', 'elite', 130, '0-1', '6" Inf', 1, 4, 0, '50mm', ['ELITE', 'FEAR', 'LEADER', 'NEGATE GAS', 'STRONG', 'TOUGH', "BEELZEBUB'S TOUCH", 'UNDEAD FORTITUDE'], [['Crushing Blows', 'Sus ataques sin arma tienen CLEAVE 2.']], 'tcLordTumors'),
      u('plague-knight', 'Plague Knight', 'elite', 60, '0-2 (1-3 sin Lord)', '6" Inf', 0, 2, 0, '32mm', ['ELITE', 'FEAR', 'NEGATE GAS', 'STRONG', 'UNDEAD FORTITUDE'], [['Armadura obligatoria', 'Debe llevar armadura.'], ['Rango (opcional)', 'Companion of the Fly (+5d, +1D a distancia o melé) · Rotten Cross (+5d, 1 arma de Antioquía o Herejes) · Plague Almoner (+10d, Bloodbath con 1 marca menos).']], 'tcPlagueKnight'),
      u('corpse-guard', 'Corpse Guard', 'elite', 55, '0-3', '6" Inf', 0, 1, 0, '32mm', ['ELITE', 'FEAR', 'NEGATE GAS', 'UNDEAD FORTITUDE', 'BODYGUARD'], [['Parasite Host', 'Cuando su melé pone marcas, se quita 1 marca de sangre o infección propia.']], 'escudo'),
      u('hound', 'Grail Hound', 'tropa', 55, '0-3', '8" Inf', null, 1, 0, '30x60mm', ['FEAR', 'NEGATE GAS', 'UNPROMOTABLE', 'UNDEAD FORTITUDE'], [['Disease Carrier', 'Un enemigo que se activa a 1" de perros recibe 1 marca de infección.'], ['Frightening Speed', '+1D a Dash y no divide su movimiento al levantarse.'], ['Infested Carcasses (+5d)', 'Su melé gana INFECTION.'], ['Teeth & Claws', 'Ataca en melé sin arma.']], 'garra'),
      u('grail-thrall', 'Grail Thrall', 'tropa', 25, 'Cualquiera', '5" Inf', null, -1, 0, '25mm', ['FEAR', 'NEGATE GAS', 'UNPROMOTABLE', 'UNDEAD FORTITUDE', 'OVERWHELMING HORDE'], [['Cepas (máx. 1)', "Bolgia's Gut (+10d) · Leech Grip (+7d) · Tapeworm Throng (+10d) · Hellfly Host (+0d)."]], 'tcThrall'),
      u('thrall-hellfly', 'Grail Thrall · Hellfly Host', 'volador', 25, 'Cualquiera', '6" Fly', null, -1, 0, '25mm', ['FLYING', 'FEAR', 'NEGATE GAS', 'UNPROMOTABLE', 'OVERWHELMING HORDE', 'HELLFLY HOST'], [], 'tcFlyThrall'),
      u('herald', 'Herald of Beelzebub', 'volador', 50, '0-4', '10" Fly', 0, 0, 0, '40mm', ['FEAR', 'FLYING', 'NEGATE GAS', 'SKIRMISHER'], [['Infected Proboscis', 'Ataque sin arma con INFECTION; al infectar se quita 1 marca de sangre.'], ['Maddening Buzzing (+10d)', 'Máx. 1. Las tiradas de éxito de enemigos a 8" pasan a ser arriesgadas.'], ['Armas', 'Solo armas a distancia del Grial y Compound Eyes Helmet.']], 'tcHerald'),
      u('amalgam', 'Amalgam', 'monstruo', 150, '0-1', '5" Inf', 0, 1, -1, '60mm', ['FEAR', 'NEGATE GAS', 'TOUGH', 'UNPROMOTABLE', 'CORPULENT', 'UNSTOPPABLE', 'TRAMPLE', 'ABSORB'], [['Curse on Creation', 'Campaña (umbral 1000+): retira 6 Thralls para subir el límite a 0-2 y reclutar otro Amalgam.'], ['Vile Corpus', 'Bombardment Horde (+20d): distancia +1D y puede cambiar AUTOMATIC 3 por BLAST 3" + SCATTER.']], 'tcAmalgam', {
        armas: [arma('Gluttonous Arsenal', 'dist', '16"', { keywords: ['ASSAULT', 'AUTOMATIC 3', 'INNATE'] }), arma('Gluttonous Arsenal', 'mele', 'Melé', { keywords: ['CLEAVE 3', 'INNATE'] })],
      }),
    ],
  },

  court: {
    name: 'The Court of the Seven-Headed Serpent', es: 'La Corte de la Serpiente de Siete Cabezas', bando: 'Caídos', arte: 'dragon', marcaEnemiga: '', version: 'Compendio oficial 1.1',
    descripcion: 'Los demonios del Consejo de Guerra del Infierno: Pretores voladores, Hechiceros de muchos brazos y esclavos mortales. Su poder nace de hechizos demoníacos alimentados por el sufrimiento del campo de batalla.',
    reglas: [
      { name: 'Marcas de pecado', desc: 'Se ponen sobre tus propios modelos (máx. **6** por modelo) y se gastan para lanzar **hechizos goéticos**, desde cualquier modelo DEMONIC aliado.' },
      { name: 'Mortal Suffering', desc: 'Cuando un modelo DEMONIC pondría una marca de sangre a un enemigo, puede poner en su lugar **1 marca de pecado** junto a sí mismo.' },
      { name: 'Perversion of God’s Laws', desc: 'Cuando un DEMONIC recibiría una marca de sangre, el rival puede **quitarle una de pecado** en su lugar.' },
      { name: 'Poderes goéticos', desc: 'Los ELITE pueden tener habilidades (gratis) y hechizos (pagan su coste en marcas de pecado; no se tira éxito; uno de cada por activación).' },
    ],
    variantes: [], // se llenan con variantesTrench.js
    unidades: [
      u('praetor', 'Praetor', 'elite', 115, '0-1 (Praetor o Sorcerer)', '8" Fly', 3, 3, 0, '50mm', ['DEMONIC', 'ELITE', 'FEAR', 'FLYING', 'LEADER', 'STRONG', 'TOUGH'], [['Beacon of Corruption', 'Al activarse gana 1 marca de pecado.'], ['Poderes goéticos', 'Hasta 2.']], 'alas'),
      u('sorcerer', 'Sorcerer', 'elite', 85, '0-1 (Praetor o Sorcerer)', '6" Fly', 1, 1, 0, '50mm', ['DEMONIC', 'ELITE', 'FEAR', 'FLYING'], [['Burning Inferno (1-3 pecado)', 'Acción: 36", FIRE, SCATTER, BLAST de 1-3" según lo pagado (2+: ARMOUR PIERCING; 3: IGNORE ARMOUR).'], ['Poderes goéticos', 'Hasta 3 más; sin armas a distancia.'], ['Auxilia Sorcerer (+5d)', 'Gana LEADER.']], 'espiral'),
      u('hunter-left-hand', 'Hunter of the Left-Hand Path', 'elite', 110, '0-1', '6" Inf', 2, 1, 0, '32mm', ['DEMONIC', 'ELITE', 'INFILTRATOR'], [['Left-Hand Path (2)', 'Al mover: reaparece junto a un terreno a 24" y lejos del enemigo.'], ['Oracle Beast Cloak (3)', '1 vez por turno convierte una herida suya en Sin efecto.'], ['Shadow-Walker (2)', 'Antes de retirarse.']], 'arco', {
        armas: [arma('Bow of Lethe', 'dist', '24"', { keywords: ['ASSAULT', 'HELD', 'INNATE'], nota: 'Fell Arrows: +2 Injury Dice o IGNORE ARMOUR' }), arma('Arma de melé', 'mele', 'Melé')],
      }),
      u('hell-knight', 'Hell Knight', 'elite', 100, '0-3', '6" Inf', 0, 2, -2, '40mm', ['DEMONIC', 'ELITE', 'STRONG'], [['Infernal Iron Armour', 'Innata (ya incluida): IMPERVIOUS.'], ['Blood Magic (1 pecado)', 'Antes de herir: +1 Injury Dice a todas las heridas del ataque.'], ['Corpse Candles (+5d)', 'Gana FEAR. Hasta 1 poder goético más.']], 'espada'),
      u('yoke-fiend', 'Yoke Fiend', 'tropa', 35, 'Cualquiera', '6" Inf', 0, 1, 0, '32mm', ['DEMONIC', 'UNPROMOTABLE'], [['Glory Lost', '+1D en melé si hay 3+ marcas de pecado entre los Yoke Fiends aliados.'], ['Armas', 'Solo 1 arma a distancia de 30d o menos.']], 'furia'),
      u('wretch', 'Wretched of the Court', 'tropa', 20, 'Menos que los DEMONIC', '6" Inf', -1, -1, 0, '25mm', ['UNPROMOTABLE'], [['Goaded Forth', '+1D a su Dash si ve un Yoke Fiend aliado a 8".'], ['Law of Hell', 'Si deja Out of Action a un ELITE enemigo, queda libre y sale del juego.']], 'cadena'),
      u('pit-locust', 'Pit Locust', 'volador', 90, '0-3', '8" Fly', 0, 2, -2, '30x60mm', ['DEMONIC', 'FEAR', 'FLYING', 'LIMITED POTENTIAL'], [['Insectile Stingers', 'Ataca en melé sin arma con CLEAVE 2 y SHRAPNEL.']], 'alas'),
      u('desecrated-saint', 'Desecrated Saint', 'monstruo', 140, '0-1', '6" Inf', 0, 2, -3, '60mm', ['DEMONIC', 'FEAR', 'LIMITED POTENTIAL', 'NEGATE CUMBERSOME', 'NEGATE DIFFICULT TERRAIN', 'STRONG', 'TOUGH'], [['Annihilator', 'Lucha una vez por cada arma de melé.'], ['Aura of Sin', 'Enemigos a 6" no se cuentan como aliados.'], ['Relentless · Totemic', 'Se levanta sin perder movimiento. DEMONIC aliado activado a 1": +1 pecado.']], 'corona', { conArma: true }),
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
      amenaza('NEGATE GAS (máscaras antigás)', '', 'Corruption Belcher', 'Anula la marca extra de _GAS_ de tu lanzallamas; solo te queda _IGNORE ARMOUR_. Tus armas de _INFECTION_ siguen funcionando.'),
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
      amenaza('COMMUNICANT / ANCHORITE SHRINE', '', 'tus Thralls (Tanque Melé)', '_Tough_, _Fear_ y pegada brutal que supera a tus Thralls.', "Satúralo de _Infection_ (_Beelzebub's Touch_) y remátalo gastando 4-5 marcas."),
      amenaza('HERETIC DEATH COMMANDO / ASSASSINS', '', 'tus Élites (Caza-Élites)', 'Se infiltran/ocultan y buscan matar a tu _Lord of Tumors_.', 'Rodéalo de _Thralls_ para bloquear cargas y cubre con _Maddening Buzzing_ (sus tiradas pasan a ser arriesgadas).'),
      amenaza('FLAMETHROWER TROOPS', '', 'Hordas (Quema-Hordas)', 'Impactan auto y borran tus _Thralls_ (anulan _Undead Fortitude_).', 'Separa tus Thralls a más de 3" entre sí hasta el turno de carga.'),
    ] },
  ],
};

// Banda de ejemplo del generador inicial (v11): el Grial Negro del club, con su equipo ya incluido en el coste.
// Perfiles y armas actualizados a la 1.1 (Lord melé +4 y peana 50mm, Heralds 40mm, armas de la armería 1.1).
const putrida = () => arma('Putrid Shotgun', 'dist', '12"', { mod: 1, keywords: ['ASSAULT', 'INFECTION', 'SHOTGUN'], nota: '+1D al impactar' });
const rifle = () => arma('Infested Rifle', 'dist', '18"', { keywords: ['ARMOUR PIERCING', 'SEMI-SENTIENT BULLETS'], nota: 'Solo el crítico infecta' });
const desarmado = () => arma('Desarmado', 'mele', 'Melé', { keywords: ['OVERWHELMING HORDE'], nota: '+1D por cada aliado a 3" del atacante' });
export const EJEMPLO_GRIAL = [
  { id: 'lord-of-tumors', name: 'Lord of Tumours', cat: 'elite', cost: 197, tag: 'Comandante', base: '50mm', arte: 'tcLordTumors',
    mov: '6" Inf', rango: 1, mele: 4, armadura: -2, keywords: ['ELITE', 'FEAR', 'LEADER', 'NEGATE GAS', 'STRONG', 'TOUGH', "BEELZEBUB'S TOUCH", 'UNDEAD FORTITUDE'],
    armas: [
      putrida(),
      arma('Plague Blade', 'mele', 'Melé', { keywords: ['INFECTION'], nota: "Beelzebub's Touch: +1 marca de infección extra" }),
      arma('Puños (Crushing Blows)', 'mele', 'Melé', { keywords: ['CLEAVE 2'], nota: 'Ataque sin arma: 2 ataques' }),
    ], habilidades: [] },
  { id: 'plague-knight', name: 'Plague Knight', cat: 'elite', cost: 142, tag: 'Companion of the Fly', base: '32mm', arte: 'tcPlagueKnight',
    mov: '6" Inf', rango: 0, mele: 2, armadura: -2, keywords: ['ELITE', 'FEAR', 'NEGATE GAS', 'STRONG', 'UNDEAD FORTITUDE'],
    armas: [
      putrida(),
      arma("Beelzebub's Axe", 'mele', 'Melé', { herida: 2, keywords: ['HEAVY', 'INFECTION'], nota: 'A 2 manos (STRONG la usa a una)' }),
    ], habilidades: [{ name: 'Knight Companion of the Fly', desc: '+1D a distancia o en melé (elegido al reclutar).' }] },
  { id: 'amalgam', name: 'Amalgam', cat: 'monstruo', cost: 170, tag: 'Bombardment Horde', base: '60mm', arte: 'tcAmalgam',
    mov: '5" Inf', rango: 1, mele: 1, armadura: -1, keywords: ['FEAR', 'NEGATE GAS', 'TOUGH', 'UNPROMOTABLE', 'CORPULENT', 'UNSTOPPABLE', 'TRAMPLE', 'ABSORB'],
    armas: [
      arma('Gluttonous Arsenal · ráfaga', 'dist', '16"', { keywords: ['ASSAULT', 'AUTOMATIC 3'], nota: '3 ataques' }),
      arma('Gluttonous Arsenal · área', 'dist', '16"', { keywords: ['ASSAULT', 'BLAST 3"', 'SCATTER'], nota: 'Bombardment Horde: BLAST en vez de AUTOMATIC' }),
      arma('Gluttonous Arsenal · melé', 'mele', 'Melé', { keywords: ['CLEAVE 3'], nota: '3 ataques' }),
    ], habilidades: [] },
  { id: 'herald-buzz', name: 'Herald of Beelzebub #1', cat: 'volador', cost: 75, tag: 'Maddening Buzzing', base: '40mm', arte: 'tcHerald',
    mov: '10" Fly', rango: 0, mele: 0, armadura: 0, keywords: ['FEAR', 'FLYING', 'NEGATE GAS', 'SKIRMISHER', 'MADDENING BUZZ'],
    armas: [rifle(), arma('Infected Proboscis', 'mele', 'Melé', { keywords: ['INFECTION'], nota: 'Al infectar se quita 1 marca de sangre' })], habilidades: [] },
  { id: 'herald-sniper', name: 'Herald of Beelzebub #2', cat: 'volador', cost: 65, tag: 'Francotirador', base: '40mm', arte: 'tcHerald',
    mov: '10" Fly', rango: 0, mele: 0, armadura: 0, keywords: ['FEAR', 'FLYING', 'NEGATE GAS', 'SKIRMISHER'],
    armas: [rifle(), arma('Infected Proboscis', 'mele', 'Melé', { keywords: ['INFECTION'], nota: 'Al infectar se quita 1 marca de sangre' })],
    habilidades: [{ name: 'Vuelo táctico (10" Fly)', desc: 'Salta trincheras y sube a alturas para quitar la cobertura al rival.' }] },
  { id: 'thrall-terrestre', name: 'Grail Thrall (Terrestre)', cat: 'tropa', cost: 25, tag: 'Escudo vivo', base: '25mm', arte: 'tcThrall',
    mov: '5" Inf', rango: 0, mele: -1, armadura: 0, sinRango: true, keywords: ['FEAR', 'NEGATE GAS', 'UNPROMOTABLE', 'UNDEAD FORTITUDE', 'OVERWHELMING HORDE'],
    armas: [desarmado()], habilidades: [] },
  { id: 'thrall-volador', name: 'Grail Thrall (Volador)', cat: 'volador', cost: 25, tag: 'Hellfly Host', base: '25mm', arte: 'tcFlyThrall',
    mov: '6" Fly', rango: 0, mele: -1, armadura: 0, sinRango: true, keywords: ['FEAR', 'FLYING', 'NEGATE GAS', 'UNPROMOTABLE', 'HELLFLY HOST', 'OVERWHELMING HORDE'],
    armas: [desarmado()], habilidades: [] },
];
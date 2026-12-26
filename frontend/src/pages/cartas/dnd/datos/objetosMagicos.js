// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\objetosMagicos.js
// Catálogo de objetos mágicos para el Baúl (D&D 2024). Fuentes: SRD 5.2.1 (objetos de la Guía del DM 2024 bajo
// CC-BY 4.0) y los libros 2024 del club: Netheril's Fall (apéndice A), Eberron: Forge of the Artificer, Lorwyn:
// First Light, Arcana Unleashed, Heroes of Faerún, Ravenloft: The Horrors Within y World of Warcraft. Adventures in
// Faerûn es libro del DM: sus objetos solo llegan como botín.
// Las descripciones son un resumen con palabras nuestras; el texto completo está en el libro de cada objeto.
//
// Cada entrada: [id, nombre, inglés, libro, tipo, rareza, sintonía, resumen, extra]
//  tipo:    M maravilloso · Ar armadura · Es escudo · W arma · An anillo · Va vara · Ba bastón · Vi varita · Po poción · Pe pergamino
//  rareza:  C común · PC poco común · R raro · MR muy raro · L legendario · A artefacto · V variable
//  sintonía: 0 no · 1 sí · 'lanzador' · 'bardo|clerigo|druida' (clases que pueden sintonizarse)
//  extra:   ca/salv/conj/atq (bonos) · car: [CAR, 'fija'|'suma', n, tope] · vuela · mineral · c: [coste, usos, recarga]
//           (coste 1A acción de Magia, BA, R, Gratis; recarga DL al amanecer, X a mano (días), C consumible) ·
//           inv: compañero que invoca · comp: competencia que la Liga exige · tienda: se compra en la tienda (PHB) ·
//           veto: prohibido en la Liga · noInicio: nunca como objeto de inicio en la Liga · arma: +N al arma (editor)

const x = (id, nombre, en, libro, tipo, rareza, sint, desc, extra = {}) => ({ id, nombre, en, libro, tipo, rareza, sint, desc, ...extra });

export const RAREZAS = { C: 'Común', PC: 'Poco común', R: 'Raro', MR: 'Muy raro', L: 'Legendario', A: 'Artefacto', V: 'Rareza variable' };
export const TIPOS_OBJ = { M: 'Objeto maravilloso', Ar: 'Armadura', Es: 'Escudo', W: 'Arma', An: 'Anillo', Va: 'Vara', Ba: 'Bastón', Vi: 'Varita', Po: 'Poción', Pe: 'Pergamino' };
export const LIBROS_OBJ = { srd: 'Guía del DM 2024', dmg: 'Guía del DM 2024', nf: "Netheril's Fall", efa: 'Eberron: Forge of the Artificer', lfl: 'Lorwyn: First Light', au: 'Arcana Unleashed', hof: 'Heroes of Faerún', rhw: 'Ravenloft: The Horrors Within', wow: 'World of Warcraft', aif: 'Adventures in Faerûn (DM)' };
export const COSTES_OBJ = { '1A': 'Acción', BA: 'Acción adicional', R: 'Reacción', Gratis: 'Gratis' };

export const OBJETOS_MAGICOS = [
  // ---------------- Netheril's Fall (apéndice A)
  x('arcane-battery', 'Batería arcana', 'Arcane Battery', 'nf', 'M', 'PC', 0, 'Con una acción de Magia la tocas contra un objeto mágico que recupere cargas cada día: recupera 1d4 + 1 cargas y la batería pierde su magia.', { c: ['1A', 1, 'C'] }),
  x('brooch-of-the-elements', 'Broche de los elementos', 'Brooch of the Elements', 'nf', 'M', 'R', 1, 'Tiene 3 cargas (todas vuelven al amanecer). Reacción cuando una criatura que ves a 60 pies o menos impacta y hace daño: gasta 1 carga y cambia uno de los tipos de daño del ataque por ácido, frío, fuego, rayo, veneno o trueno.', { c: ['R', 3, 'DL'] }),
  x('fork-of-eddy-summoning', 'Diapasón invocador de remolinos', 'Fork of Eddy Summoning', 'nf', 'M', 'R', 0, 'Acción de Magia: golpeas un objeto con el diapasón y aparece un Remolino Arcano amistoso junto a ti. Obedece tus órdenes y actúa justo después de ti; si no le ordenas nada, solo se defiende. Dura 1 hora, hasta que muere o lo despides con una Acción adicional. Una vez por amanecer.', { c: ['1A', 1, 'DL'], inv: 'remolino-arcano' }),
  x('hat-of-vortexes', 'Sombrero de vórtices', 'Hat of Vortexes', 'nf', 'M', 'PC', 1, 'Tiene 3 cargas (todas vuelven al amanecer). Acción de Magia y 1 carga: sueltas un vórtice que llena un cubo de 10 pies desde ti durante 1 hora; su área es terreno difícil. Tú decides cómo se ve.', { c: ['1A', 3, 'DL'] }),
  x('magen-handbell', 'Campanilla del magen', 'Magen Handbell', 'nf', 'M', 'R', 0, 'Acción de Magia: la haces sonar y aparece un Magen terrano a 30 pies o menos. Entiende tus idiomas, te obedece y actúa justo después de ti. Desaparece tras 1 hora, al morir o si lo despides con una Acción adicional. Después la campanilla tarda 1d6 días en poder usarse otra vez. Magen enloquecido: si empieza su turno Maltrecho, tira 1d6; con un 6 deja de obedecer, ataca a lo más cercano y no puedes despedirlo, hasta que alguien con la campanilla use la acción de Influir y supere Carisma (Persuasión) CD 15.', { c: ['1A', 1, 'X'], inv: 'magen-terrano' }),
  x('mask-of-changed-appearance', 'Máscara del rostro cambiado', 'Mask of Changed Appearance', 'nf', 'M', 'C', 0, 'Tiene 3 cargas (recupera 1d3 al amanecer). Acción de Magia y 1 carga: retocas tu cara durante 1 hora (arrugas, dientes, ojeras…), sin parecer otra persona; mientras, la máscara es Invisible. Si gastas la última carga, tira 1d20: con un 1 se deshace en polvo dulce.', { c: ['1A', 3, 'DL'] }),
  x('mythallar-bracelet', 'Pulsera de mythallar', 'Mythallar Bracelet', 'nf', 'M', 'C', 0, 'Tres cuentas de cristal. Acción de Magia: arrancas una y tienes Ventaja en Fuerza (Atletismo) durante 1 minuto. Sin cuentas, pierde la magia.', { c: ['1A', 3, 'C'] }),
  x('mythallar-cloak', 'Capa de mythallar', 'Mythallar Cloak', 'nf', 'M', 'R', 1, 'Tiene 10 cargas (recupera 1d10 al amanecer). Acción adicional y 1 carga: durante 1 minuto vuelas a 30 pies y puedes flotar, y una vez en cada turno, al impactar y hacer daño, sumas 1d4 radiante. Si estás en el aire cuando acaba, caes.', { c: ['BA', 10, 'DL'], vuela: 1 }),

  // ---------------- Eberron: Forge of the Artificer
  x('boots-of-the-winding-path', 'Botas del camino sinuoso', 'Boots of the Winding Path', 'efa', 'M', 'PC', 1, 'Acción adicional: te teletransportas hasta 15 pies a un espacio libre que veas y que hayas ocupado durante este turno.', { c: ['BA', null] }),
  x('dazzling-weapon', 'Arma deslumbrante', 'Dazzling Weapon', 'efa', 'W', 'R', 1, '+1 al ataque y al daño. Acción adicional: brilla (luz brillante 30 pies). 4 cargas (recupera 1d4 al amanecer): Reacción al recibir un impacto, el atacante hace salvación de CON CD 15 o queda Cegado hasta el final de su siguiente turno.', { c: ['R', 4, 'DL'], arma: 1, comp: 'arma' }),
  x('helm-of-awareness', 'Yelmo de alerta', 'Helm of Awareness', 'efa', 'M', 'PC', 0, 'Mientras lo llevas tienes Ventaja en las tiradas de Iniciativa.'),
  x('manifold-tool', 'Herramienta múltiple', 'Manifold Tool', 'efa', 'M', 'C', 1, 'Acción de Magia: la conviertes en las herramientas de artesano que quieras, y eres competente con ellas mientras tengan esa forma.', { c: ['1A', null] }),
  x('mindsharpener', 'Agudizamentes', 'Mindsharpener', 'efa', 'An', 'PC', 1, '4 cargas (recupera 1d4 al amanecer). Si fallas una salvación de CON para mantener la Concentración, Reacción y 1 carga: la superas.', { c: ['R', 4, 'DL'] }),
  x('repeating-shot', 'Disparo repetidor', 'Repeating Shot', 'efa', 'W', 'PC', 1, '+1 al ataque y al daño a distancia, ignora la propiedad Carga y crea su propia munición mágica si no tienes.', { arma: 1, comp: 'arma', veto: 1 }),
  x('repulsion-shield', 'Escudo de repulsión', 'Repulsion Shield', 'efa', 'Es', 'PC', 0, '+1 a la CA (además del escudo). 4 cargas (recupera 1d4 al amanecer): Reacción cuando una criatura Grande o menor a 5 pies te impacta cuerpo a cuerpo, la empujas hasta 15 pies.', { ca: 1, c: ['R', 4, 'DL'], comp: 'escudo' }),
  x('returning-weapon', 'Arma retornante', 'Returning Weapon', 'efa', 'W', 'PC', 0, '+1 al ataque y al daño; vuelve a tu mano justo después de un ataque a distancia (arma arrojadiza).', { arma: 1, comp: 'arma' }),
  x('spell-refueling-ring', 'Anillo recargahechizos', 'Spell-Refueling Ring', 'efa', 'An', 'PC', 'lanzador', 'Acción adicional: recuperas un espacio de conjuro gastado de nivel 3 o menos. Una vez por amanecer.', { c: ['BA', 1, 'DL'] }),

  // ---------------- Lorwyn: First Light
  x('reliquary-of-dawn', 'Relicario del alba', 'Reliquary of Dawn', 'lfl', 'M', 'PC', 0, 'Talismán con una garra, escama o colmillo de Eirdu, el sol de Lorwyn. Mientras lo llevas eres inmune a los efectos del Ocaso (Eventide).'),
  x('reliquary-of-twilight', 'Relicario del ocaso', 'Reliquary of Twilight', 'lfl', 'M', 'PC', 0, 'Talismán con una garra, escama o colmillo de Isilu, la luna de Sombramoor. Mientras lo llevas eres inmune a los efectos de la Mañana (Morningtide).'),

  // ---------------- Heroes of Faerún
  x('adventurers-ring', 'Anillo del aventurero', "Adventurer's Ring", 'hof', 'An', 'C', 0, 'Con la tapa abierta da una llama sin calor ni combustible: luz brillante 20 pies y tenue 20 más. Acción adicional para abrirla o cerrarla. Cuesta 250 po.', { c: ['BA', null] }),
  x('thayan-spell-tattoo', 'Tatuaje de conjuro thayano', 'Thayan Spell Tattoo', 'hof', 'M', 'PC', 1, 'Guarda un conjuro de nivel 1 elegido por quien lo tatuó: lo tienes siempre preparado y lo lanzas con tus espacios.'),

  // ---------------- Ravenloft: The Horrors Within
  x('harkons-cord', 'Cordón de Harkon', "Harkon's Cord", 'rhw', 'M', 'PC', 1, '+1 a las pruebas de característica y a las salvaciones. Maldito hasta que Harkon Lukas muera: en las noches de luna llena te vuelves un hombre lobo a su servicio, controlado por el DM.', { salv: 1, ef: { prueba: 1 } }),
  x('ebonbane', 'Ebonbane', 'Ebonbane', 'rhw', 'W', 'A', 1, 'Espada larga sapiente atada al dominio de las Sombras: si sales de él termina la sintonía y vuelve a la mansión Shadowborn. Exige matar Celestiales o Humanoides cada 3 días o te domina (CAR CD 17). Artefacto: lo da el DM.', { noInicio: 1 }),

  // ---------------- Arcana Unleashed
  x('arcane-chatelaine', 'Chatelaine arcana', 'Arcane Chatelaine', 'au', 'M', 'R', 0, 'Seis llaves espectrales. Acción de Magia: tocas una puerta, ventana o contenedor con una llave y le lanzas Cerradura Arcana; la llave desaparece.', { c: ['1A', 6, 'C'] }),
  x('arcanists-bestiary', 'Bestiario del arcanista', "Arcanist's Bestiary", 'au', 'M', 'R', 1, 'Lanzas Hechizar Monstruo (CD 15) una vez por amanecer; quien no sea Humanoide salva con Desventaja. Al sintonizarte eliges competencia en Arcanos, Historia, Naturaleza o Religión (puedes cambiarla al terminar un descanso largo), y ayuda a Estudiar monstruos.', { c: ['1A', 1, 'DL'] }),
  x('bellows-of-strangulation', 'Fuelle estrangulador', 'Bellows of Strangulation', 'au', 'M', 'R', 0, '6 cargas (recupera 1d6 + 1). Acción de Magia con una de tres palabras: 1 carga, una criatura a 60 pies salva CON CD 15 o queda Incapacitada 1 minuto (repite al final de sus turnos); 3 cargas, lo mismo en un cono de 30 pies; 5 cargas, lanzas Nube Aniquiladora (CD 17). Si gastas la última, 1d20: con 1 se pierde.', { c: ['1A', 6, 'DL', '1d6+1'] }),
  x('blood-amulet', 'Amuleto de sangre', 'Blood Amulet', 'au', 'M', 'R', 1, '3 cargas (recupera 1d3 al amanecer). Al hacer daño a una criatura, 1 carga: 2d10 necrótico extra y el objetivo salva CON CD 15 o gana 1 nivel de Cansancio.', { c: ['Gratis', 3, 'DL'] }),
  x('boon-companions-bands', 'Alianzas de compañeros', "Boon Companions' Bands", 'au', 'An', 'PC', 0, 'Van en pareja. Cuando un conjuro o rasgo tuyo obliga a salvar en un área, quien lleve la otra alianza la supera sin tirar y no recibe daño aunque fuera mitad. Una vez por amanecer entre las dos.', { c: ['Gratis', 1, 'DL'] }),
  x('conjurers-canopy', 'Toldo del conjurador', "Conjurer's Canopy", 'au', 'M', 'C', 0, 'Acción de Magia: clavas el bastón y proyecta un toldo de fuerza transparente en un cubo de 20 pies durante 1 hora: dentro no llueve ni nieva y el aire es cómodo. Al terminar, 1d12 horas sin poder usarlo.', { c: ['1A', 1, 'X'] }),
  x('diamond-staff', 'Bastón de diamante', 'Diamond Staff', 'au', 'Ba', 'L', 'hechicero|brujo|mago', 'Bastón +3 con 20 cargas (recupera 1d6 + 4). Ventaja en INT (Arcanos). 1 carga: luz brillante 40 pies. Conjuros con tu CD: Detectar Magia, Luz y Don de Lenguas (0), Identificar (1), Apertura (2), Visión Verdadera (3), Leyenda (5), Laberinto (8). Golpe aturdidor: al impactar cuerpo a cuerpo, 2 cargas, CON CD 17 o Aturdido hasta el final de tu siguiente turno.', { c: ['1A', 20, 'DL', '1d6+4'], arma: 3, ef: { vent: ['Arcanos'] } }),
  x('dictation-quill', 'Pluma de dictado', 'Dictation Quill', 'au', 'M', 'C', 0, 'Acción de Magia: escribe lo que dices, a 25 palabras por minuto, durante 1 hora.', { c: ['1A', null] }),
  x('dispelling-ammunition', 'Munición disipadora', 'Dispelling Ammunition', 'au', 'W', 'PC', 0, 'Si hace daño, termina cualquier conjuro de nivel 3 o menos que siga activo sobre el objetivo. Después deja de ser mágica.', { c: ['Gratis', 1, 'C'] }),
  x('dissuader', 'Disuasor', 'Dissuader', 'au', 'Ba', 'R', 1, 'Bastón +1. Cada propiedad una vez por amanecer: Calmar Emociones (CD 15); aura de 30 pies durante 1 minuto que asusta (SAB CD 15) a quien elijas al entrar o terminar turno en ella; Reacción cuando alguien llega a 5 pies: onda que empuja 30 pies a quienes elijas (FUE CD 15).', { arma: 1, c: ['1A', 3, 'DL'] }),
  x('dream-weaver', 'Tejesueños', 'Dream Weaver', 'au', 'M', 'R', 1, 'Tapiz colgado que muestra tus sueños; a 30 pies o menos: estudiándolo 1 hora en un descanso largo, al terminar tiras 1d20 y puedes usar ese resultado en vez de una prueba d20 antes del siguiente descanso largo. Registra a quien te lance Sueño, y estando Inconsciente tienes Ventaja en salvaciones de INT, SAB y CAR.'),
  x('elocutionists-lexicon', 'Léxico del orador', "Elocutionist's Lexicon", 'au', 'M', 'C', 0, 'Acción de Magia: el diccionario se abre en la palabra exacta que intentas recordar.', { c: ['1A', null] }),
  x('ensorcelled-missive', 'Misiva hechizada', 'Ensorcelled Missive', 'au', 'M', 'C', 0, 'Pergamino que sellas con una palabra; quien lo abra sin ella ve el texto ilegible.', { c: ['1A', 1, 'C'] }),
  x('evergreen-fertilizer', 'Abono perenne', 'Evergreen Fertilizer', 'au', 'M', 'C', 0, 'Mantiene sana una planta no mágica durante 365 días.', { c: ['1A', 1, 'C'] }),
  x('goading-ammunition', 'Munición provocadora', 'Goading Ammunition', 'au', 'W', 'PC', 0, 'Si impacta y hace daño, salvación de CAR CD 13 o no puede usar Reacciones hasta el inicio de su siguiente turno. Después deja de ser mágica.', { c: ['Gratis', 1, 'C'] }),
  x('grave-reaper', 'Segadora de tumbas', 'Grave Reaper', 'au', 'W', 'L', 1, 'Hoz +2 que hace 2d8 necrótico extra al impactar. Una vez por amanecer lanzas Linterna de Espíritus (CD 17) y la linterna guarda hasta cinco fragmentos de alma.', { arma: 2, comp: 'arma' }),
  x('homeward-compass', 'Brújula del regreso', 'Homeward Compass', 'au', 'M', 'C', 0, 'Acción de Magia: la orientas a tu ubicación actual y desde entonces la aguja siempre apunta allí.', { c: ['1A', null] }),
  x('lucky-foot', 'Pata de la suerte', 'Lucky Foot', 'au', 'M', 'C', 0, 'Si sacas un 1 en una salvación o prueba de característica, repites el dado y usas el nuevo; la pata se deshace.', { c: ['Gratis', 1, 'C'] }),
  x('mage-breaker', 'Rompemagos', 'Mage Breaker', 'au', 'W', 'R', 0, 'Daga +1. Si impactas y dañas a quien se está concentrando, tiene Desventaja en la salvación para mantenerla.', { arma: 1, comp: 'arma' }),
  x('mages-manacle', 'Grillete del mago', "Mage's Manacle", 'au', 'M', 'R', 0, 'Una vez por amanecer, acción de Magia: atas con una cadena espectral a una criatura Grande o menor a 5 pies que esté Agarrada o Incapacitada (DES CD 15): queda Apresada y se mueve contigo hasta 8 horas.', { c: ['1A', 1, 'DL'] }),
  x('magewrights-gloves', 'Guantes del artesano mágico', "Magewright's Gloves", 'au', 'M', 'PC', 1, 'Fabricas objetos no mágicos con ciertas herramientas (alquimista, cervecero, calígrafo, cartógrafo, soplador de vidrio, joyero) como si fuerais dos.'),
  x('martialists-quarterstaff', 'Bastón del marcialista', "Martialist's Quarterstaff", 'au', 'W', 'PC', 1, 'Bastón con 4 cargas (recupera 1d4): Golpe Abrasador (CD 13) por 2 cargas; 1 carga para lanzarlo (20/60 pies) y que vuelva; 1 carga para atacar con Ventaja y, si impacta, FUE CD 13 o Derribado.', { c: ['Gratis', 4, 'DL'], comp: 'arma' }),
  x('namers-needle', 'Aguja del nombrador', "Namer's Needle", 'au', 'W', 'R', 0, 'Daga +1. Al impactar puedes obligar al objetivo a decir su nombre (SAB CD 15). Una vez por amanecer, al impactar diciendo su nombre, el golpe es crítico.', { arma: 1, comp: 'arma' }),
  x('necklace-of-the-beastly-familiar', 'Collar del familiar bestial', 'Necklace of the Beastly Familiar', 'au', 'M', 'V', 'lanzador', 'Lanzas Encontrar Familiar una vez por amanecer. Acción de Magia con el familiar a 60 pies: durante 10 minutos se vuelve una Bestia según la gema (azurita: pulpo gigante, poco común; crisoprasa: escorpión gigante o circón: hipopótamo, raros; topacio: mamut, muy raro; ópalo de fuego: tiranosaurio, legendario) y gana tantos PG temporales como los PG de esa forma.'),
  x('orb-of-divination-detection', 'Orbe detector de adivinación', 'Orb of Divination Detection', 'au', 'M', 'PC', 1, 'Brilla en verde mientras un conjuro de Adivinación te tiene como objetivo. Sirve de foco arcano.'),
  x('orb-of-sorcery', 'Orbe de hechicería', 'Orb of Sorcery', 'au', 'M', 'PC', 'hechicero', 'Acción de Magia: recuperas hasta 2 puntos de hechicería, una vez por amanecer. Sirve de foco.', { c: ['1A', 1, 'DL'] }),
  x('potion-of-dragons-breath', 'Poción de aliento de dragón', "Potion of Dragon's Breath", 'au', 'Po', 'PC', 0, 'Te da el efecto de Aliento de Dragón durante 1 minuto (CD 13, sin Concentración); el tipo de daño depende del color.', { c: ['BA', 1, 'C'] }),
  x('potion-of-tirelessness', 'Poción incansable', 'Potion of Tirelessness', 'au', 'Po', 'PC', 0, 'Durante 24 horas no necesitas dormir ni te pueden dormir, y un descanso largo te lleva 4 horas.', { c: ['BA', 1, 'C'] }),
  x('prismatic-rune', 'Runa prismática', 'Prismatic Rune', 'au', 'M', 'R', 'lanzador', 'Al terminar un descanso largo eliges ácido, frío, fuego, rayo o trueno. 6 cargas (recupera 1d6 al amanecer): al lanzar un conjuro que hace daño, 1 carga para cambiar su tipo de daño al elegido.', { c: ['Gratis', 6, 'DL'] }),
  x('ring-of-dedicated-focus', 'Anillo de concentración firme', 'Ring of Dedicated Focus', 'au', 'An', 'PC', 1, 'Si fallas una salvación de CON para mantener la Concentración, puedes tirar hasta dos Dados de Golpe sin gastar y sumar el total (se gastan).', { c: ['Gratis', null] }),
  x('scholars-anchoring-bangle', 'Brazalete del erudito', "Scholar's Anchoring Bangle", 'au', 'M', 'R', 1, 'Al Estudiar con una habilidad de INT en la que eres competente, un 9 o menos en el d20 cuenta como 10. Una vez por amanecer, Reacción al fallar la salvación de Concentración: la superas.'),
  x('secret-keepers-circlet', 'Diadema guardasecretos', "Secret Keeper's Circlet", 'au', 'M', 'R', 1, 'Una vez por amanecer, acción de Magia: fijas un disparador; si ocurre en 24 horas, olvidas todo lo ocurrido desde que lo fijaste hasta entonces.', { c: ['1A', 1, 'DL'] }),
  x('spell-component-ring', 'Anillo de componentes', 'Spell Component Ring', 'au', 'An', 'C', 0, 'Acción de Magia: guarda el componente material (sin coste y no consumido) de un conjuro preparado; al lanzarlo no necesitas mano libre para ese componente.', { c: ['1A', null] }),
  x('spell-duelists-trophy', 'Trofeo del duelista arcano', "Spell Duelist's Trophy", 'au', 'M', 'R', 'lanzador', 'Lanzas Mano de Mago desde él y tus conjuros con espacio no piden componente somático. Una vez por amanecer, al impactar con un ataque de conjuro cuerpo a cuerpo lanzas Disipar Magia sobre el objetivo.', { c: ['Gratis', 1, 'DL'] }),
  x('spell-slingers-puppet', 'Títere del lanzahechizos', "Spell-Slinger's Puppet", 'au', 'M', 'PC', 1, 'Acción adicional: el muñeco flota hasta 30 pies durante 1 minuto (otra Acción adicional para moverlo 30 pies) y puedes hablar por su boca, aunque tú no puedas.', { c: ['BA', null] }),
  x('staff-of-the-lost', 'Bastón de los perdidos', 'Staff of the Lost', 'au', 'Ba', 'MR', 1, 'Bastón +1 con 3 cargas: Laberinto (CD 18) o Teletransporte por 1 carga; sin cargas pierde la magia. Maldito: no quieres soltarlo, no sabes dónde está el norte, Desventaja en Supervivencia para orientarte y, al gastar carga, con un 1 en 1d20 aparecen minotauros.', { arma: 1, c: ['1A', 3, 'C'], comp: 'arma' }),
  x('sweeping-broom', 'Escoba barrendera', 'Sweeping Broom', 'au', 'M', 'C', 0, 'Acción de Magia: barre sola un cuadrado de 20 pies a 60 pies o menos hasta que la detienes.', { c: ['1A', null] }),
  x('thespians-playbill', 'Programa del actor', "Thespian's Playbill", 'au', 'M', 'PC', 1, 'Al Estudiar y hacer una prueba de INT, sumas tu modificador de CAR (mínimo +1).'),
  x('thiefs-thimble', 'Dedal del ladrón', "Thief's Thimble", 'au', 'M', 'PC', 1, 'Si una trampa te hace daño, lo recibe el dedal (30 PG); si se rompe, tú recibes el resto.'),
  x('tramontane-armor', 'Armadura tramontana', 'Tramontane Armor', 'au', 'Ar', 'MR', 1, '+1 a la CA y parece una túnica. El terreno difícil de nieve, hielo, escombros o maleza no te cuesta más. Una vez por amanecer, acción de Magia: zarcillos durante 1 minuto; como Acción adicional, quienes elijas a 20 pies salvan FUE CD 15 o quedan Agarrados (escapar CD 15) y atraídos 20 pies.', { ca: 1, comp: 'armadura' }),
  x('travelers-pearl', 'Perla del viajero', "Traveler's Pearl", 'au', 'M', 'L', 1, 'Con una palabra de mando lanzas Teletransporte. Una vez por amanecer.', { c: ['1A', 1, 'DL'] }),
  x('universal-pantograph', 'Pantógrafo universal', 'Universal Pantograph', 'au', 'M', 'A', 0, 'Caja de 2 pies que duplica cualquier objeto no mágico que se mete dentro. Puede crecer para que entre una criatura y, con 100 po de polvo de diamante, lanzar Clonar sobre ella (tarda 120 días en formarse).', { noInicio: 1 }),
  x('wand-of-freshness', 'Varita de frescura', 'Wand of Freshness', 'au', 'Vi', 'PC', 0, '4 cargas (recupera 1d4 + 1 al amanecer): 1 carga para Purificar Comida y Bebida.', { c: ['1A', 4, 'DL'] }),
  x('wand-of-slumber', 'Varita del sueño', 'Wand of Slumber', 'au', 'Vi', 'R', 1, '7 cargas (recupera 1d6 + 1 al amanecer): Dormir (CD 15) por 1 carga o Siestecita por 3.', { c: ['1A', 7, 'DL'] }),
  x('wand-of-teeth', 'Varita de dientes', 'Wand of Teeth', 'au', 'Vi', 'R', 0, '10 cargas. Acción de Magia y hasta 3 cargas: cono de 30 pies de dientes espectrales, salvación de DES CD 15, 1d8 por carga.', { c: ['1A', 10, 'DL'] }),
  x('workshop-wrecker', 'Destrozatalleres', 'Workshop Wrecker', 'au', 'M', 'MR', 0, 'Una vez por amanecer, acción de Magia: la bola rebota a toda velocidad durante 1 minuto. Al activarla y al inicio de cada turno tuyo, todos en el área salvan DES o reciben contundente según el tamaño: cubo de 15 pies CD 18, 6d6 + 5; 30 pies CD 17, 4d6 + 4; 50 pies CD 15, 2d6 + 2; 100 pies CD 14, 1d6 + 1.', { c: ['1A', 1, 'DL'] }),
  x('blossom-rod', 'Vara florecida', 'Blossom Rod', 'au', 'Va', 'V', 'lanzador', 'Crece en tres etapas. Brotando (poco común): Druidismo y Crecimiento Vegetal (Exuberancia) una vez por amanecer, y reavivas plantas. Florecida (rara): Plaga de Insectos con tu CD, una vez por amanecer. Somnífera (muy rara): una vez por amanecer, polen en 30 pies; quienes elijas salvan CON CD 17 o quedan Inconscientes 1 hora (no afecta a quien no duerme).'),
  x('idol-of-good-fortunes', 'Ídolo de la buena fortuna', 'Idol of Good Fortunes', 'au', 'M', 'V', 1, 'Crece en tres etapas. Manchado (poco común): Augurio una vez por amanecer. Deslustrado (raro): además +1 a la CA mientras estás sintonizado y conviertes lingotes o gemas en monedas de su valor. Dorado (muy raro): además Globo de Invulnerabilidad una vez por amanecer.', { c: ['1A', 1, 'DL'] }),
  x('keyholes-dagger', 'Daga de las cerraduras', 'Keyholes Dagger', 'au', 'W', 'V', 1, 'Crece con sus cerraduras. Tres (poco común): +1 y al Atacar se vuelve hacha de mano o maza hasta tu siguiente turno; siempre puedes usar FUE o DES. Diez (rara): +2 y cualquier arma sencilla cuerpo a cuerpo. Muchas (muy rara): +3, también hacha de batalla, espada larga, estoque, cimitarra o martillo de guerra, y una vez por amanecer repites un ataque fallado.', { arma: 1, comp: 'arma' }),
  x('staff-of-skulls', 'Bastón de calaveras', 'Staff of Skulls', 'au', 'Ba', 'V', 'lanzador', 'Crece en tres etapas. Ominoso (poco común): lanzas Toque Helado con tu ataque de conjuro, Ventaja en CAR (Intimidación) y luz tenue verde. Castañeteante (raro): Reacción para dar Desventaja a un ataque a 30 pies. Pulverizador (muy raro): una vez por amanecer, un Humanoide salva CON CD 17 o recibe 10d8 necrótico y queda Derribado (mitad si la supera).'),
  x('wave-swept-weapon', 'Arma de las olas', 'Wave-Swept Weapon', 'au', 'W', 'V', 1, 'Crece en tres etapas. Con percebes (poco común): +1 y salas hasta un galón de líquido. Acuática (rara): +2, da luz, respiras bajo el agua y nadas a 30 pies. Ascendente (muy rara): +3 y vuelas a 30 pies.', { arma: 1, comp: 'arma' }),
  x('queen-ehlissas-marvelous-nightingale', 'Ruiseñor maravilloso de la reina Ehlissa', "Queen Ehlissa's Marvelous Nightingale", 'au', 'M', 'A', 1, 'Pájaro mecánico legendario. Artefacto: lo da el DM.', { noInicio: 1 }),

  // ---------------- World of Warcraft (la Liga no permite fabricar: estos solo llegan como botín)
  x('aviana-feather', 'Pluma de Aviana', "Aviana's Feather", 'wow', 'M', 'L', 1, 'Acción de Magia: te brotan alas doradas con vuelo 80 pies; los ataques de oportunidad al salir volando tienen Desventaja y caes despacio (60 pies por asalto). Duran hasta que las quitas o termina la sintonía.', { c: ['1A', null], vuela: 1 }),
  x('crown-of-the-ogre-king', 'Corona del rey ogro', 'Crown of the Ogre King', 'wow', 'M', 'MR', 1, 'Acción de Magia: un eructo que se oye a 300 pies; en un cono de 20 pies, FUE CD 17 o empujado 20 pies y Derribado. Maldita: tienes el triple de hambre y pierdes los modales hasta que te quiten la maldición.', { c: ['1A', null] }),
  x('defias-leather', 'Cuero de los Defias', 'Defias Leather', 'wow', 'Ar', 'R', 0, 'Ventaja en Sigilo para esconderte tras piedra; lanzas Fundirse con la Piedra una vez por amanecer.', { c: ['1A', 1, 'DL'], comp: 'armadura' }),
  x('experimental-goblin-jetpack', 'Mochila cohete goblin experimental', 'Experimental Goblin Jetpack', 'wow', 'M', 'R', 1, 'Acción de Magia: vuelas a 60 pies durante 1 hora. Al apagarse caes si estás en el aire y no puede usarse otra vez en 1d12 horas.', { c: ['1A', 1, 'X'], vuela: 1 }),
  x('jeweled-panther', 'Figurilla: pantera enjoyada', 'Figurine of Wondrous Power (Jeweled Panther)', 'wow', 'M', 'R', 0, 'Se vuelve una pantera Grande con vuelo 30 pies que puedes montar, hasta 12 horas. Luego tarda 2 días en volver a usarse.', { c: ['1A', 1, 'X'], vuela: 1 }),
  x('flask-of-the-titans', 'Frasco de los titanes', 'Flask of the Titans', 'wow', 'Po', 'MR', 0, 'Tus PG máximos y actuales suben 30 durante 1 hora.', { c: ['BA', 1, 'C'] }),
  x('goblin-jumper-cables', 'Cables de arranque goblin', 'Goblin Jumper Cables', 'wow', 'M', 'PC', 0, 'Acción de Magia: intentas revivir a alguien muerto hace 1 minuto o menos (no de vejez) con herramientas de hojalatero, INT (Arcanos) CD 15: vuelve con 1 PG; si fallas recibes 2d6 de rayo. Una vez por amanecer.', { c: ['1A', 1, 'DL'], veto: 1 }),
  x('hearthstone', 'Piedra de hogar', 'Hearthstone', 'wow', 'M', 'PC', 1, 'Fijas como destino la posada donde estás (acción de Magia). Activarla lleva 1 minuto y una acción de Magia: apareces a 30 pies del destino. Una sola Piedra de hogar no ocupa espacio de sintonía.', { c: ['1A', null], noCuenta: 1 }),
  x('noggenfogger-elixir', 'Elixir Noggenfogger', 'Noggenfogger Elixir', 'wow', 'Po', 'R', 0, 'Tiras 1d6: 1–2, aspecto esquelético 1d4 horas sin necesidad de respirar; 3–4, Reducir durante 1d4 horas sin Concentración; 5–6, caes a 60 pies por asalto sin daño durante 10 minutos.', { c: ['BA', 1, 'C'] }),
  x('potion-of-mana', 'Poción de maná', 'Potion of Mana', 'wow', 'Po', 'V', 0, 'Recuperas un espacio de conjuro gastado: nivel 1 (común), de nivel 1 a 3 (mayor, poco común) o de 1 a 5 (superior, rara).', { c: ['BA', 1, 'C'] }),
  x('potion-of-rejuvenation', 'Poción de rejuvenecimiento', 'Potion of Rejuvenation', 'wow', 'Po', 'V', 0, 'Recuperas PG y un espacio de conjuro: 3d4 + 3 y nivel 1 (poco común), 6d4 + 6 y de 1 a 3 (mayor, rara), 9d4 + 9 y de 1 a 5 (superior, muy rara).', { c: ['BA', 1, 'C'] }),
  x('rod-of-the-sleepwalker', 'Vara del sonámbulo', 'Rod of the Sleepwalker', 'wow', 'Va', 'MR', 0, 'Una vez por amanecer lanzas Dominar Monstruo (CD 17) con Concentración hasta 8 horas; quien no duerme o es inmune al Cansancio la supera sin tirar, y el afectado no recuerda nada.', { c: ['1A', 1, 'DL'] }),
  x('shadowfang', 'Colmillo sombrío', 'Shadowfang', 'wow', 'W', 'R', 0, 'Espada larga +1; bajo el cielo nocturno se transforma y hace 2d6 necrótico extra.', { arma: 1, comp: 'arma' }),
  x('trolls-blood-elixir', 'Elixir de sangre de trol', "Troll's Blood Elixir", 'wow', 'Po', 'V', 0, 'Recuperas 2, 4, 6 u 8 PG según su rareza, y otra vez al inicio de cada turno durante 1 minuto si tienes al menos 1 PG.', { c: ['BA', 1, 'C'] }),
  x('vithrak', 'Vithrak, Mirada del Muerto', 'Vithrak, Gaze of the Deadman', 'wow', 'An', 'MR', 0, '3 cargas (recupera 1d3). Acción de Magia y 1 carga: sabes las resistencias, vulnerabilidades e inmunidades de una criatura que ves a 120 pies.', { c: ['1A', 3, 'DL'] }),
  x('life-staff-of-the-web-lair', 'Bastón vital de la guarida', 'Life-Staff of the Web Lair', 'wow', 'Ba', 'L', 1, '8 cargas (recupera 1d6 + 2). Trepas como una araña con velocidad de trepar igual a tu Velocidad e ignoras las telarañas. 1 carga: Telaraña (CD 18). Acción adicional y 1 carga: alguien en tu Telaraña salva CON CD 18 (con Desventaja si está Apresado) o recibe 4d10 necrótico, mitad si la supera, y recuperas la mitad.', { c: ['1A', 8, 'DL'], ef: { vel: { trepar: 'igual' } } }),
  x('judgment-armor', 'Armadura del Juicio', 'Judgment Armor', 'wow', 'Ar', 'L', 0, 'Placas legendarias: estás siempre bajo Detectar el Bien y el Mal y Protección contra el Bien y el Mal (sin Concentración). Si eres Paladín, la protección se extiende a quien elijas en tu Aura de Protección.', { comp: 'armadura' }),
  x('philosophers-stone', 'Piedra filosofal', "Philosopher's Stone", 'wow', 'M', 'MR', 1, 'Solo para quien la creó: foco de conjuros; en 1 hora transmutas recursos de fabricación de un tipo a otro del mismo valor; al tirar el dado de una poción tiras dos veces y eliges, y duplicas su duración.', { noInicio: 1 }),
  x('staff-of-light-and-shadow', 'Bastón de luz y sombra', 'Staff of Light and Shadow', 'wow', 'Ba', 'L', 'clerigo', 'Cambias de forma al amanecer. Anatema: resistencia necrótica y, al lanzar un conjuro de Nigromancia de nivel 1 a 5, tiras 1d6 y si supera su nivel no gastas el espacio. Bendición: resistencia radiante y tus conjuros de curación cuentan como de un nivel más.'),
  // Artefactos de WoW: los da el DM; aquí lo que hacen en combate
  x('ashbringer', 'Crematoria', 'Ashbringer', 'wow', 'W', 'A', 'paladin', 'Mandoble sapiente +3: 1d10 de fuego extra (3d10 contra No muertos). Verdadera: al dejar a alguien a 0 PG, ceniza que ciega (CON CD 18) a 10 pies. Corrupta: al dejar a alguien a 0 PG, ganas 20 PG temporales.', { arma: 3, comp: 'arma', noInicio: 1, ef: { dano: ['1d10', 'fuego', ''] } }),
  x('doomhammer', 'Martillo Maldito', 'Doomhammer', 'wow', 'W', 'A', 'barbaro', 'Martillo de guerra +3 con 1d8 de rayo extra. En Furia, Velocidad doble y un ataque extra por turno; caminas sobre lava; Reacción para anular el daño de rayo a alguien a 60 pies; Caminar con el Viento una vez por amanecer.', { arma: 3, comp: 'arma', noInicio: 1, ef: { dano: ['1d8', 'rayo', ''] } }),
  x('frostmourne', 'Agonía de Escarcha', 'Frostmourne', 'wow', 'W', 'A', 1, 'Mandoble +3 con 2d12 de frío extra; quien muere por ella queda con el alma atrapada. Te vuelves No muerto y Neutral Malvado, y el Rey Exánime ve por tus ojos.', { arma: 3, comp: 'arma', noInicio: 1, ef: { dano: ['2d12', 'frío', ''] } }),
  x('helm-of-domination', 'Yelmo de Dominación', 'Helm of Domination', 'wow', 'M', 'A', 1, 'Al sintonizarte, CAR CD 18: si la superas recibes 10d6 psíquico; si fallas, el Rey Exánime te controla. Visión Verdadera 120 pies, órdenes a la Plaga y 8 cargas de conjuros de nigromancia (CD 18).', { noInicio: 1, ef: { sentido: ['Visión verdadera', 120] } }),
  x('shalamayne', 'Shalamayne', 'Shalamayne', 'wow', 'W', 'A', 1, 'Mandoble +3 con 2d12 de fuerza extra; con Maestría en mandobles usas Rozar y Debilitar a la vez. Se separa en dos espadas largas +3 (sutiles y ligeras) y se vuelve a unir.', { arma: 3, comp: 'arma', noInicio: 1, ef: { dano: ['2d12', 'fuerza', ''] } }),
  x('sulfuras', 'Sulfuras, Mano de Ragnaros', 'Sulfuras, Hand of Ragnaros', 'wow', 'W', 'A', 1, 'Mazo +3: 1d10 de fuego extra y el objetivo arde (1d10 por turno). Una vez por amanecer cada una: hervir el agua cercana, Nube Incendiaria (CD 18) o una erupción de lava (DES CD 18, 9d10 fuego + 9d10 contundente).', { arma: 3, comp: 'arma', noInicio: 1, ef: { dano: ['1d10', 'fuego', ''] } }),
  x('twin-blades-of-azzinoth', 'Gujas gemelas de Azzinoth', 'Twin Blades of Azzinoth', 'wow', 'W', 'A', 1, 'Dos cimitarras +3 con 2d8 psíquico extra contra Infernales (ignora resistencia e inmunidad). Si impactas con las dos al mismo, SAB CD 18 o Aturdido. Una vez cada 7 días, una se vuelve un diablo (Invocar Infernal) 1 minuto.', { arma: 3, comp: 'arma', noInicio: 1, ef: { dano: ['2d8', 'psíquico', 'contra Infernales'] } }),

  // ---------------- Adventures in Faerûn (libro del DM)
  x('mechanical-wonder', 'Maravilla mecánica', 'Mechanical Wonder', 'aif', 'M', 'V', 0, 'Invento semiautónomo de Calimport con su propia ficha (ataques y rasgos). Botín del DM.', { noInicio: 1 }),
  x('tome-of-the-dragon', 'Tomo del dragón', 'Tome of the Dragon', 'aif', 'M', 'L', 0, 'Libro del Culto del Dragón. Botín del DM.', { noInicio: 1 }),

  // ---------------- Guía del DM 2024 (lo que no está en el SRD; leído de la Guía, resumido con palabras nuestras)
  x('adamantine-weapon', 'Arma de adamantina', 'Adamantine Weapon', 'dmg', 'W', 'PC', 0, 'Arma cuerpo a cuerpo o munición de adamantina: cada impacto contra un objeto es crítico.', { mineral: 1, comp: 'arma' }),
  x('alchemy-jug', 'Jarra alquímica', 'Alchemy Jug', 'dmg', 'M', 'PC', 0, 'Acción de Magia: nombras un líquido de su tabla (agua, vino, aceite, ácido, veneno…) y la jarra lo produce, con un máximo diario por líquido.', { c: ['1A', null] }),
  x('armor-of-gleaming', 'Armadura reluciente', 'Armor of Gleaming', 'dmg', 'Ar', 'C', 0, 'Nunca se ensucia.', { comp: 'armadura' }),
  x('baba-yagas-dancing-broom', 'Escoba danzante de Baba Yaga', "Baba Yaga's Dancing Broom", 'dmg', 'M', 'PC', 1, 'Acción de Magia: se convierte en una Escoba animada que actúa justo después de ti y obedece tus órdenes mentales a 30 pies; Acción adicional para volverla escoba (recupera todos sus PG). Si llega a 0 PG, se rompe.', { c: ['1A', null], vuela: 1 }),
  x('bead-of-nourishment', 'Cuenta de alimento', 'Bead of Nourishment', 'dmg', 'M', 'C', 0, 'Se disuelve en la lengua y alimenta como un día de raciones.', { c: ['1A', 1, 'C'] }),
  x('bead-of-refreshment', 'Cuenta refrescante', 'Bead of Refreshment', 'dmg', 'M', 'C', 0, 'Convierte hasta una pinta de líquido no mágico en agua fresca y potable.', { c: ['1A', 1, 'C'] }),
  x('boots-of-false-tracks', 'Botas de huellas falsas', 'Boots of False Tracks', 'dmg', 'M', 'C', 1, 'Puedes hacer que dejen huellas de cualquier Humanoide de tu tamaño.'),
  x('candle-of-the-deep', 'Vela de las profundidades', 'Candle of the Deep', 'dmg', 'M', 'C', 0, 'Su llama no se apaga bajo el agua; da luz y calor como una vela normal.'),
  x('cap-of-water-breathing', 'Gorro de respiración acuática', 'Cap of Water Breathing', 'dmg', 'M', 'PC', 0, 'Bajo el agua, Acción de Magia: una burbuja de aire te deja respirar hasta que te lo quitas o sales del agua.', { c: ['1A', null] }),
  x('cast-off-armor', 'Armadura de quita y pon', 'Cast-Off Armor', 'dmg', 'Ar', 'C', 0, 'Te la quitas con una acción de Magia.', { c: ['1A', null], comp: 'armadura' }),
  x('cauldron-of-rebirth', 'Caldero del renacer', 'Cauldron of Rebirth', 'dmg', 'M', 'MR', 'druida|brujo', 'Foco de Druida y Brujo. Al terminar un descanso largo puedes preparar una Poción de curación mayor (dura 24 horas). Puede crecer para meter un cadáver y lanzar Revivir a los Muertos con sales (una vez cada 7 días).', { c: ['1A', 1, 'DL'] }),
  x('charlatans-die', 'Dado del charlatán', "Charlatan's Die", 'dmg', 'M', 'C', 1, 'Cuando tiras este d6 eliges el número que sale.'),
  x('cloak-of-billowing', 'Capa ondeante', 'Cloak of Billowing', 'dmg', 'M', 'C', 0, 'Acción adicional: ondea de forma dramática durante 1 minuto.', { c: ['BA', null] }),
  x('cloak-of-invisibility', 'Capa de invisibilidad', 'Cloak of Invisibility', 'dmg', 'M', 'L', 1, '3 cargas (recupera 1d3 al amanecer). Acción de Magia y 1 carga: te pones la capucha y quedas Invisible 1 hora o hasta que te la quitas.', { c: ['1A', 3, 'DL', '1d3'] }),
  x('cloak-of-many-fashions', 'Capa de mil modas', 'Cloak of Many Fashions', 'dmg', 'M', 'C', 0, 'Acción adicional: cambias su estilo, color y calidad aparente (sigue siendo una capa).', { c: ['BA', null] }),
  x('clockwork-amulet', 'Amuleto de relojería', 'Clockwork Amulet', 'dmg', 'M', 'C', 0, 'Al hacer una tirada de ataque puedes no tirar y tomar un 10 en el d20. Una vez por amanecer.', { c: ['Gratis', 1, 'DL'] }),
  x('clothes-of-mending', 'Ropa que se remienda', 'Clothes of Mending', 'dmg', 'M', 'C', 0, 'Se arregla sola del desgaste diario.'),
  x('cube-of-summoning', 'Cubo de invocación', 'Cube of Summoning', 'dmg', 'M', 'R', 0, 'Acción de Magia: das cuerda y sale una criatura: lanza al azar un conjuro de invocación de nivel 5 (CD 17, +9) sin Concentración. Una vez por amanecer.', { c: ['1A', 1, 'DL'] }),
  x('dark-shard-amulet', 'Amuleto de esquirla oscura', 'Dark Shard Amulet', 'dmg', 'M', 'C', 'brujo', 'Foco para tus conjuros de Brujo. Acción de Magia: intentas lanzar un truco de Brujo que no conoces con INT (Arcanos) CD 10; una vez por descanso largo.', { c: ['1A', 1, 'DL'] }),
  x('dread-helm', 'Yelmo temible', 'Dread Helm', 'dmg', 'M', 'C', 0, 'Mientras lo llevas tus ojos brillan en rojo y tu cara queda en sombra.'),
  x('driftglobe', 'Globo flotante', 'Driftglobe', 'dmg', 'M', 'PC', 0, 'A 60 pies o menos le ordenas dar Luz o Luz del Día (esta, una vez por amanecer); otra acción de Magia lo hace flotar y seguirte.', { c: ['1A', 1, 'DL'] }),
  x('ear-horn-of-hearing', 'Trompetilla', 'Ear Horn of Hearing', 'dmg', 'M', 'C', 0, 'Sostenida junto al oído, anula la condición Ensordecido.'),
  x('efreeti-chain', 'Cota del efrit', 'Efreeti Chain', 'dmg', 'Ar', 'L', 1, '+3 a la CA, Inmunidad al fuego, sabes Primordial y caminas sobre roca fundida.', { ca: 3, comp: 'armadura', ef: { inm: ['fuego'], idioma: 'Primordial' } }),
  x('elixir-of-health', 'Elixir de salud', 'Elixir of Health', 'dmg', 'Po', 'R', 0, 'Cura los contagios mágicos y termina Cegado, Ensordecido, Paralizado y Envenenado.', { c: ['BA', 1, 'C'] }),
  x('enduring-spellbook', 'Libro de conjuros perdurable', 'Enduring Spellbook', 'dmg', 'M', 'C', 0, 'Ni el fuego ni el agua lo dañan, y no envejece.'),
  x('energy-bow', 'Arco de energía', 'Energy Bow', 'dmg', 'W', 'MR', 1, 'Arco +1 sin cuerda que crea flechas de energía (daño de fuerza). Puede disparar una flecha que retiene a un objetivo (FUE CD 15) o crear una escalera de luz para moverte.', { arma: 1, comp: 'arma' }),
  x('ersatz-eye', 'Ojo postizo', 'Ersatz Eye', 'dmg', 'M', 'C', 0, 'Reemplaza un ojo perdido y ves con él con normalidad.'),
  x('executioners-axe', 'Hacha del verdugo', "Executioner's Axe", 'dmg', 'W', 'MR', 0, 'Arma +1; contra Humanoides hace 2d6 cortante extra y ganas esos PG temporales.', { arma: 1, comp: 'arma' }),
  x('gloves-of-thievery', 'Guantes del ladrón', 'Gloves of Thievery', 'dmg', 'M', 'PC', 0, 'Invisibles mientras los llevas; +5 a Destreza (Juego de Manos).', { ef: { hab: { 'Juego de Manos': 5 } } }),
  x('hag-eye', 'Ojo de saga', 'Hag Eye', 'dmg', 'M', 'PC', 0, '3 cargas (todas vuelven al amanecer): Visión en la Oscuridad sobre ti o Ver lo Invisible. La saga que lo creó puede ver a través de él.', { c: ['1A', 3, 'DL'] }),
  x('hat-of-many-spells', 'Sombrero de mil conjuros', 'Hat of Many Spells', 'dmg', 'M', 'MR', 'mago', 'Foco de Mago. Puedes intentar sacar del sombrero un conjuro de Mago de nivel 1+ que no conoces gastando el espacio: INT (Arcanos) CD 10 + nivel; si fallas, sale un conjuro al azar de la tabla.', { c: ['1A', 1, 'DL'] }),
  x('hat-of-vermin', 'Sombrero de alimañas', 'Hat of Vermin', 'dmg', 'M', 'C', 0, '3 cargas (todas vuelven al amanecer): sacas un murciélago, una rana o una rata que huye de ti.', { c: ['1A', 3, 'DL'] }),
  x('hat-of-wizardry', 'Sombrero de mago', 'Hat of Wizardry', 'dmg', 'M', 'C', 'mago', 'Foco de Mago. Acción de Magia: intentas un truco de Mago que no conoces con INT (Arcanos) CD 10; una vez por descanso largo.', { c: ['1A', 1, 'DL'] }),
  x('hewards-handy-spice-pouch', 'Especiero práctico de Heward', "Heward's Handy Spice Pouch", 'dmg', 'M', 'C', 0, '10 cargas (recupera 1d6 + 4): sacas una pizca de cualquier condimento.', { c: ['1A', 10, 'DL', '1d6+4'] }),
  x('horn-of-silent-alarm', 'Cuerno de alarma silenciosa', 'Horn of Silent Alarm', 'dmg', 'M', 'C', 0, '4 cargas (recupera 1d4): solo una criatura que elijas a 600 pies lo oye.', { c: ['1A', 4, 'DL', '1d4'] }),
  x('instrument-of-illusions', 'Instrumento de ilusiones', 'Instrument of Illusions', 'dmg', 'M', 'C', 0, 'Mientras tocas creas efectos visuales ilusorios inofensivos a 5 pies (15 si eres Bardo).', { c: ['1A', null] }),
  x('instrument-of-scribing', 'Instrumento escriba', 'Instrument of Scribing', 'dmg', 'M', 'C', 0, '3 cargas (todas al amanecer): escribes un mensaje mágico de seis palabras a 30 pies (trece y brillante si eres Bardo).', { c: ['1A', 3, 'DL'] }),
  x('keoghtoms-ointment', 'Ungüento de Keoghtom', "Keoghtom's Ointment", 'dmg', 'M', 'PC', 0, '1d4 + 1 dosis. Acción de Utilizar: una dosis cura 2d8 + 2 PG y quita Envenenado.', { c: ['1A', 1, 'C'], cura: '2d8+2' }),
  x('lock-of-trickery', 'Cerradura tramposa', 'Lock of Trickery', 'dmg', 'M', 'C', 0, 'Quien intente forzarla tiene Desventaja.'),
  x('lute-of-thunderous-thumping', 'Laúd del porrazo atronador', 'Lute of Thunderous Thumping', 'dmg', 'W', 'MR', 0, 'Garrote mágico que hace 2d8 de trueno extra; si eres Bardo y cantas, atacas con CAR en vez de FUE.', { comp: 'arma' }),
  x('mariners-armor', 'Armadura del marinero', "Mariner's Armor", 'dmg', 'Ar', 'PC', 0, 'Velocidad de nadar igual a tu Velocidad; si empiezas tu turno bajo el agua con 0 PG, recuperas 1d4 PG (una vez por amanecer).', { comp: 'armadura', ef: { vel: { nadar: 'igual' } } }),
  x('moon-touched-sword', 'Espada tocada por la luna', 'Moon-Touched Sword', 'dmg', 'W', 'C', 0, 'En la oscuridad, la hoja desenvainada da luz de luna (brillante 15 pies, tenue 15 más).', { comp: 'arma' }),
  x('moonblade', 'Hoja lunar', 'Moonblade', 'dmg', 'W', 'L', 1, 'Espada élfica sapiente que elige a su portador; tiene de 1 a 6 runas, cada una con un poder (+1 por runa, poderes al azar de su tabla).', { comp: 'arma', noInicio: 1 }),
  x('mystery-key', 'Llave misteriosa', 'Mystery Key', 'dmg', 'M', 'C', 0, 'Tiene un 5 % de abrir cualquier cerradura; si lo hace, desaparece.', { c: ['1A', 1, 'C'] }),
  x('natures-mantle', 'Manto de la naturaleza', "Nature's Mantle", 'dmg', 'M', 'PC', 'druida|explorador', 'Foco de Druida y Explorador. En una zona levemente oscurecida puedes Esconderte con una Acción adicional aunque te estén mirando.'),
  x('orb-of-direction', 'Orbe de dirección', 'Orb of Direction', 'dmg', 'M', 'C', 0, 'Foco arcano. Acción de Magia: sabes dónde está el norte magnético.', { c: ['1A', null] }),
  x('orb-of-time', 'Orbe del tiempo', 'Orb of Time', 'dmg', 'M', 'C', 0, 'Foco arcano. Acción de Magia: sabes si es mañana, tarde, anochecer o noche.', { c: ['1A', null] }),
  x('perfume-of-bewitching', 'Perfume embrujador', 'Perfume of Bewitching', 'dmg', 'M', 'C', 0, 'Un uso: durante 1 hora, Ventaja en Engaño y Persuasión contra criaturas a 5 pies.', { c: ['1A', 1, 'C'] }),
  x('pipe-of-smoke-monsters', 'Pipa de monstruos de humo', 'Pipe of Smoke Monsters', 'dmg', 'M', 'C', 0, 'Acción de Magia: exhalas humo con forma de criatura pequeña.', { c: ['1A', null] }),
  x('pole-of-angling', 'Pértiga de pesca', 'Pole of Angling', 'dmg', 'M', 'C', 0, 'Acción de Magia: se vuelve caña de pescar o vuelve a ser pértiga.', { c: ['1A', null] }),
  x('pole-of-collapsing', 'Pértiga plegable', 'Pole of Collapsing', 'dmg', 'M', 'C', 0, 'Acción de Magia: se encoge a una vara de 1 pie o vuelve a ser pértiga.', { c: ['1A', null] }),
  x('pot-of-awakening', 'Maceta del despertar', 'Pot of Awakening', 'dmg', 'M', 'C', 0, 'Un arbusto plantado en ella 30 días se vuelve un Arbusto despertado amistoso.'),
  x('potion-of-comprehension', 'Poción de comprensión', 'Potion of Comprehension', 'dmg', 'Po', 'C', 0, 'El efecto de Comprensión Idiomática durante 1 hora.', { c: ['BA', 1, 'C'] }),
  x('potion-of-fire-breath', 'Poción de aliento de fuego', 'Potion of Fire Breath', 'dmg', 'Po', 'PC', 0, 'Durante 1 hora, Acción adicional: escupes fuego a 30 pies (DES CD 13, 4d6 de fuego, mitad si la supera), hasta tres veces.', { c: ['BA', 3, 'C'] }),
  x('potion-of-greater-invisibility', 'Poción de invisibilidad mayor', 'Potion of Greater Invisibility', 'dmg', 'Po', 'MR', 0, 'Invisible durante 1 hora (no termina al atacar ni lanzar conjuros).', { c: ['BA', 1, 'C'] }),
  x('potion-of-invulnerability', 'Poción de invulnerabilidad', 'Potion of Invulnerability', 'dmg', 'Po', 'R', 0, 'Resistencia a todo el daño durante 1 minuto.', { c: ['BA', 1, 'C'] }),
  x('potion-of-longevity', 'Poción de longevidad', 'Potion of Longevity', 'dmg', 'Po', 'MR', 0, 'Rejuveneces 1d6 + 6 años (mínimo 13); cada vez que repites hay un 10 % acumulado de envejecer en su lugar.', { c: ['BA', 1, 'C'] }),
  x('potion-of-pugilism', 'Poción de pugilismo', 'Potion of Pugilism', 'dmg', 'Po', 'PC', 0, 'Durante 10 minutos tus golpes sin armas hacen 1d6 de fuerza extra.', { c: ['BA', 1, 'C'] }),
  x('potion-of-vitality', 'Poción de vitalidad', 'Potion of Vitality', 'dmg', 'Po', 'MR', 0, 'Quita todo el Cansancio y Envenenado; durante 24 horas cada Dado de Golpe que gastes cura el máximo.', { c: ['BA', 1, 'C'] }),
  x('prosthetic-limb', 'Prótesis', 'Prosthetic Limb', 'dmg', 'M', 'C', 0, 'Reemplaza un miembro perdido y funciona igual que él.'),
  x('quarterstaff-of-the-acrobat', 'Bastón del acróbata', 'Quarterstaff of the Acrobat', 'dmg', 'W', 'MR', 1, 'Bastón +2 con luz tenue verde a voluntad. Acción adicional: se vuelve vara de 6 pulgadas o pértiga de 10 pies. Como bastón o pértiga: Ventaja en DES (Acrobacias). Como bastón: arrojadizo 30/120 y vuelve a tu mano; Reacción al recibir un impacto, +5 a la CA contra él (una vez por descanso corto o largo).', { arma: 2, comp: 'arma', c: ['R', 1, 'DL'], ef: { vent: ['Acrobacias'] } }),
  x('rival-coin', 'Moneda rival', 'Rival Coin', 'dmg', 'M', 'C', 0, 'Una carga al día: la lanzas y sale cara o cruz con dos rivales famosos.', { c: ['1A', 1, 'DL'] }),
  x('rod-of-resurrection', 'Vara de resurrección', 'Rod of Resurrection', 'dmg', 'Va', 'L', 1, '5 cargas (recupera 1 al amanecer): Curación (1) o Resurrección (5).', { c: ['1A', 5, 'DL', '1'] }),
  x('rod-of-the-pact-keeper-1', 'Vara del guardián del pacto +1', 'Rod of the Pact Keeper, +1', 'dmg', 'Va', 'PC', 'brujo', '+1 al ataque y a la CD de tus conjuros de Brujo. Acción de Magia: recuperas un espacio de pacto, una vez por descanso largo.', { conj: 1, conjLista: 'brujo', c: ['1A', 1, 'DL'] }),
  x('rod-of-the-pact-keeper-2', 'Vara del guardián del pacto +2', 'Rod of the Pact Keeper, +2', 'dmg', 'Va', 'R', 'brujo', '+2 al ataque y a la CD de tus conjuros de Brujo. Acción de Magia: recuperas un espacio de pacto, una vez por descanso largo.', { conj: 2, conjLista: 'brujo', c: ['1A', 1, 'DL'] }),
  x('rod-of-the-pact-keeper-3', 'Vara del guardián del pacto +3', 'Rod of the Pact Keeper, +3', 'dmg', 'Va', 'MR', 'brujo', '+3 al ataque y a la CD de tus conjuros de Brujo. Acción de Magia: recuperas un espacio de pacto, una vez por descanso largo.', { conj: 3, conjLista: 'brujo', c: ['1A', 1, 'DL'] }),
  x('rope-of-mending', 'Cuerda que se remienda', 'Rope of Mending', 'dmg', 'M', 'C', 0, 'Acción de Magia: los trozos que se tocan vuelven a unirse.', { c: ['1A', null] }),
  x('ruby-of-the-war-mage', 'Rubí del mago de guerra', 'Ruby of the War Mage', 'dmg', 'M', 'C', 'lanzador', 'Pegado a un arma sencilla o marcial, te deja usarla como foco de conjuros.'),
  x('saddle-of-the-cavalier', 'Silla del jinete', 'Saddle of the Cavalier', 'dmg', 'M', 'PC', 0, 'Montado en ella, los ataques contra tu montura tienen Desventaja y no te pueden desmontar contra tu voluntad.'),
  x('scroll-of-protection', 'Pergamino de protección', 'Scroll of Protection', 'dmg', 'Pe', 'R', 0, 'Contra un tipo de criatura (Aberraciones, Bestias, Celestiales, Elementales, Hadas, Infernales, Plantas o No muertos): al leerlo, esas criaturas no pueden entrar ni afectar a nadie en una emanación de 5 pies alrededor tuyo durante 5 minutos.', { c: ['1A', 1, 'C'] }),
  x('scroll-of-titan-summoning', 'Pergamino de invocación de titán', 'Scroll of Titan Summoning', 'dmg', 'Pe', 'L', 0, 'Al leerlo aparece un titán hostil a todos a una milla o menos.', { c: ['1A', 1, 'C'] }),
  x('sending-stones', 'Piedras de mensaje', 'Sending Stones', 'dmg', 'M', 'PC', 0, 'Van en pareja: tocando una lanzas Recado a quien lleve la otra. Una vez por amanecer entre las dos.', { c: ['1A', 1, 'DL'] }),
  x('sentinel-shield', 'Escudo centinela', 'Sentinel Shield', 'dmg', 'Es', 'PC', 0, 'Mientras lo embrazas tienes Ventaja en Iniciativa y en Sabiduría (Percepción).', { comp: 'escudo', ef: { ventIni: 1, vent: ['Percepción'], cuando: 'escudo' } }),
  x('shield-of-expression', 'Escudo expresivo', 'Shield of Expression', 'dmg', 'Es', 'C', 0, 'Acción adicional: cambias la expresión de la cara del escudo.', { c: ['BA', null], comp: 'escudo' }),
  x('shield-of-the-cavalier', 'Escudo del caballero', 'Shield of the Cavalier', 'dmg', 'Es', 'MR', 1, '+2 a la CA además del escudo. Golpe de escudo como ataque: 2d6 + 2 + FUE de fuerza y empujas 10 pies. Reacción: alzas una barrera que da cobertura a un aliado cercano.', { ca: 2, comp: 'escudo' }),
  x('silvered-weapon', 'Arma plateada', 'Silvered Weapon', 'dmg', 'W', 'C', 0, 'Con un crítico contra un cambiaformas transformado, un dado de daño más.', { comp: 'arma' }),
  x('smoldering-armor', 'Armadura humeante', 'Smoldering Armor', 'dmg', 'Ar', 'C', 0, 'Desprende volutas de humo inofensivo.', { comp: 'armadura' }),
  x('spirit-board', 'Tablero de espíritus', 'Spirit Board', 'dmg', 'M', 'MR', 0, '3 cargas (recupera 1): en 1 minuto lanzas Augurio, Adivinación o Comunión con los espíritus.', { c: ['1A', 3, 'DL', '1'] }),
  x('staff-of-adornment', 'Bastón decorativo', 'Staff of Adornment', 'dmg', 'Ba', 'C', 0, 'Un objeto Diminuto sobre su punta flota y gira.'),
  x('staff-of-birdcalls', 'Bastón de reclamos', 'Staff of Birdcalls', 'dmg', 'Ba', 'C', 0, '10 cargas (recupera 1d6 + 4): imita el canto de un ave a 120 pies.', { c: ['1A', 10, 'DL', '1d6+4'] }),
  x('staff-of-flowers', 'Bastón de flores', 'Staff of Flowers', 'dmg', 'Ba', 'C', 0, '10 cargas (recupera 1d6 + 4): hace brotar una flor.', { c: ['1A', 10, 'DL', '1d6+4'] }),
  x('staff-of-the-adder', 'Bastón de la víbora', 'Staff of the Adder', 'dmg', 'Ba', 'PC', 1, 'Acción adicional: la cabeza se vuelve una serpiente 1 minuto; en tu acción de Ataque, un ataque con ella (competencia + SAB): 1d6 perforante y 3d6 de veneno.', { c: ['BA', null] }),
  x('sword-of-answering', 'Espada de la réplica', 'Sword of Answering', 'dmg', 'W', 'L', 1, 'Espada larga +3; Reacción: atacas con Ventaja a quien te dañe en tu alcance, ignorando su resistencia e inmunidad.', { arma: 3, c: ['R', null], comp: 'arma' }),
  x('sword-of-vengeance', 'Espada de la venganza', 'Sword of Vengeance', 'dmg', 'W', 'PC', 1, 'Arma +1 maldita: no quieres soltarla, Desventaja con otras armas y te obliga a luchar (SAB CD 15).', { arma: 1, comp: 'arma' }),
  x('sylvan-talon', 'Garra silvana', 'Sylvan Talon', 'dmg', 'W', 'C', 1, 'Entiendes y te entienden las Hadas sin palabras; lanzas Mensaje una vez por amanecer.', { c: ['1A', 1, 'DL'], comp: 'arma' }),
  x('talking-doll', 'Muñeca parlante', 'Talking Doll', 'dmg', 'M', 'C', 1, 'En un descanso corto le enseñas hasta seis frases que dice cuando pasa algo a 5 pies.'),
  x('tankard-of-sobriety', 'Jarra de la sobriedad', 'Tankard of Sobriety', 'dmg', 'M', 'C', 0, 'Bebes alcohol de ella sin emborracharte.'),
  x('tentacle-rod', 'Vara tentacular', 'Tentacle Rod', 'dmg', 'Va', 'R', 1, 'Acción de Magia: tres tentáculos atacan a 15 pies (+9, 1d6 psíquico cada uno); si los tres dan al mismo, DES CD 15 o Apresado y 3d6 psíquico por turno.', { c: ['1A', null] }),
  x('thunderous-greatclub', 'Gran garrote atronador', 'Thunderous Greatclub', 'dmg', 'W', 'MR', 1, 'Tu Fuerza es 20; al impactar, 1d8 de trueno extra (3d8 contra objetos y estructuras). Una vez por amanecer, golpeas el suelo: ondas de trueno (FUE CD 15 o Derribado) o derribas un muro.', { car: ['FUE', 'fija', 20], comp: 'arma' }),
  x('tome-of-the-stilled-tongue', 'Tomo de la lengua callada', 'Tome of the Stilled Tongue', 'dmg', 'M', 'L', 'mago', 'Libro de Vecna. Lanzas Silencio y, como foco, guardas conjuros escritos que lanzas sin componentes verbales. Artefacto: lo da el DM.', { noInicio: 1 }),
  x('veterans-cane', 'Bastón del veterano', "Veteran's Cane", 'dmg', 'M', 'C', 0, 'Acción adicional: el bastón de paseo se vuelve una espada larga normal, o al revés.', { c: ['BA', null] }),
  x('walloping-ammunition', 'Munición derribadora', 'Walloping Ammunition', 'dmg', 'W', 'C', 0, 'Quien recibe el impacto salva FUE CD 10 o queda Derribado.', { c: ['Gratis', 1, 'C'] }),
  x('wand-of-conducting', 'Varita de director', 'Wand of Conducting', 'dmg', 'Vi', 'C', 0, '3 cargas (todas al amanecer): música orquestal mientras la agitas.', { c: ['1A', 3, 'DL'] }),
  x('wand-of-pyrotechnics', 'Varita pirotécnica', 'Wand of Pyrotechnics', 'dmg', 'Vi', 'C', 0, '7 cargas (recupera 1d6 + 1): un estallido de luz de colores a 120 pies.', { c: ['1A', 7, 'DL', '1d6+1'] }),
  x('wraps-of-unarmed-power-1', 'Vendas de poder sin armas +1', 'Wraps of Unarmed Power, +1', 'dmg', 'M', 'PC', 0, '+1 al ataque y al daño de tus golpes sin armas, que pueden hacer daño de fuerza.', { ef: { sinArmas: 1 } }),
  x('wraps-of-unarmed-power-2', 'Vendas de poder sin armas +2', 'Wraps of Unarmed Power, +2', 'dmg', 'M', 'R', 0, '+2 al ataque y al daño de tus golpes sin armas, que pueden hacer daño de fuerza.', { ef: { sinArmas: 2 } }),
  x('wraps-of-unarmed-power-3', 'Vendas de poder sin armas +3', 'Wraps of Unarmed Power, +3', 'dmg', 'M', 'MR', 0, '+3 al ataque y al daño de tus golpes sin armas, que pueden hacer daño de fuerza.', { ef: { sinArmas: 3 } }),
  x('enspelled-armor', 'Armadura encantada (Enspelled)', 'Enspelled Armor', 'dmg', 'Ar', 'V', 1, 'Guarda un conjuro de abjuración o ilusión; 6 cargas (recupera 1d6): 1 carga para lanzarlo.', { c: ['1A', 6, 'DL', '1d6'], veto: 1, comp: 'armadura' }),
  x('enspelled-staff', 'Bastón encantado (Enspelled)', 'Enspelled Staff', 'dmg', 'Ba', 'V', 'lanzador', 'Guarda un conjuro de cualquier escuela; 6 cargas (recupera 1d6): 1 carga para lanzarlo.', { c: ['1A', 6, 'DL', '1d6'], veto: 1 }),
  x('enspelled-weapon', 'Arma encantada (Enspelled)', 'Enspelled Weapon', 'dmg', 'W', 'V', 1, 'Guarda un conjuro de conjuración, adivinación, evocación, nigromancia o transmutación; 6 cargas (recupera 1d6): 1 carga para lanzarlo.', { c: ['1A', 6, 'DL', '1d6'], veto: 1, comp: 'arma' }),
  x('instrument-of-the-bards', 'Instrumento de los bardos', 'Instrument of the Bards', 'dmg', 'M', 'V', 'bardo', 'Siete instrumentos (laúd de Doss, bandola de Fochlucan, cítola de Mac-Fuirmidh: poco comunes; mandolina de Canaith, lira de Cli: raros; arpa de Anstruth: muy rara; arpa de Ollamh: legendaria). Todos lanzan Volar, Invisibilidad, Levitar y Protección contra el Bien y el Mal, más los suyos, cada conjuro una vez por amanecer.', { c: ['1A', null], noInicio: 1 }),
  ...[['axe-of-the-dwarvish-lords', 'Hacha de los señores enanos', 'Axe of the Dwarvish Lords', 'W'], ['blackrazor', 'Navajanegra', 'Blackrazor', 'W'], ['book-of-exalted-deeds', 'Libro de las gestas exaltadas', 'Book of Exalted Deeds', 'M'], ['book-of-vile-darkness', 'Libro de la oscuridad vil', 'Book of Vile Darkness', 'M'],
    ['demonomicon-of-iggwilv', 'Demonomicón de Iggwilv', 'Demonomicon of Iggwilv', 'M'], ['eye-and-hand-of-vecna', 'Ojo y Mano de Vecna', 'Eye and Hand of Vecna', 'M'], ['sword-of-kas', 'Espada de Kas', 'Sword of Kas', 'W'], ['wand-of-orcus', 'Varita de Orcus', 'Wand of Orcus', 'Vi'], ['wave', 'Ola', 'Wave', 'W'], ['whelm', 'Abrumador', 'Whelm', 'W']]
    .map(([id, n, en, t]) => x(id, n, en, 'dmg', t, 'A', 1, 'Artefacto: lo da el DM (ver la Guía del DM).', { noInicio: 1 })),

  // ---------------- SRD 5.2.1 (Guía del DM 2024)
  x('adamantine-armor', 'Armadura de adamantina', 'Adamantine Armor', 'srd', 'Ar', 'PC', 0, 'Armadura media o pesada (no de pieles): los críticos contra ti son impactos normales.', { mineral: 1, comp: 'armadura' }),
  x('ammunition-1', 'Munición +1', 'Ammunition, +1', 'srd', 'W', 'PC', 0, '+1 al ataque y al daño; al impactar deja de ser mágica.', { c: ['Gratis', 1, 'C'] }),
  x('ammunition-2', 'Munición +2', 'Ammunition, +2', 'srd', 'W', 'R', 0, '+2 al ataque y al daño; al impactar deja de ser mágica.', { c: ['Gratis', 1, 'C'] }),
  x('ammunition-3', 'Munición +3', 'Ammunition, +3', 'srd', 'W', 'MR', 0, '+3 al ataque y al daño; al impactar deja de ser mágica.', { c: ['Gratis', 1, 'C'] }),
  x('ammunition-of-slaying', 'Munición matadora', 'Ammunition of Slaying', 'srd', 'W', 'MR', 0, 'Contra su tipo de criatura: salvación de CON CD 17, 6d10 extra o la mitad si la supera. Luego deja de ser mágica.', { c: ['Gratis', 1, 'C'] }),
  x('amulet-of-health', 'Amuleto de salud', 'Amulet of Health', 'srd', 'M', 'R', 1, 'Tu Constitución es 19 mientras lo llevas (no hace nada si ya tienes 19 o más).', { car: ['CON', 'fija', 19] }),
  x('amulet-of-proof-against-detection', 'Amuleto contra la detección', 'Amulet of Proof against Detection and Location', 'srd', 'M', 'PC', 1, 'No te afectan los conjuros de Adivinación ni los sensores de escrutinio, salvo que lo permitas.'),
  x('amulet-of-the-planes', 'Amuleto de los planos', 'Amulet of the Planes', 'srd', 'M', 'MR', 1, 'Acción de Magia: nombras un lugar de otro plano y haces INT (Arcanos) CD 15: si lo superas, lanzas Desplazamiento Planar hacia allí; si fallas, viajáis a un plano al azar.', { c: ['1A', null] }),
  x('animated-shield', 'Escudo animado', 'Animated Shield', 'srd', 'Es', 'MR', 1, 'Acción adicional: flota y te protege sin ocupar tus manos durante 1 minuto.', { c: ['BA', null], comp: 'escudo' }),
  x('apparatus-of-the-crab', 'Aparato de Kwalish', 'Apparatus of Kwalish', 'srd', 'M', 'L', 0, 'Barril de hierro que se convierte en un vehículo-cangrejo para dos tripulantes.'),
  x('armor-1', 'Armadura +1', 'Armor, +1', 'srd', 'Ar', 'R', 0, '+1 a la CA mientras la llevas puesta.', { ca: 1, comp: 'armadura' }),
  x('armor-2', 'Armadura +2', 'Armor, +2', 'srd', 'Ar', 'MR', 0, '+2 a la CA mientras la llevas puesta.', { ca: 2, comp: 'armadura' }),
  x('armor-3', 'Armadura +3', 'Armor, +3', 'srd', 'Ar', 'L', 0, '+3 a la CA mientras la llevas puesta.', { ca: 3, comp: 'armadura' }),
  x('armor-of-invulnerability', 'Armadura de invulnerabilidad', 'Armor of Invulnerability', 'srd', 'Ar', 'L', 1, 'Resistencia a contundente, cortante y perforante. Acción de Magia, una vez por amanecer: Inmunidad a esos daños durante 10 minutos.', { c: ['1A', 1, 'DL'], comp: 'armadura' }),
  x('armor-of-resistance', 'Armadura de resistencia', 'Armor of Resistance', 'srd', 'Ar', 'R', 1, 'Resistencia a un tipo de daño (lo fija el DM) mientras la llevas.', { comp: 'armadura' }),
  x('armor-of-vulnerability', 'Armadura de vulnerabilidad', 'Armor of Vulnerability', 'srd', 'Ar', 'R', 1, 'Resistencia a contundente, cortante o perforante. Maldita: eres vulnerable a los otros dos y no puedes quitártela.', { comp: 'armadura' }),
  x('arrow-catching-shield', 'Escudo atrapaflechas', 'Arrow-Catching Shield', 'srd', 'Es', 'R', 1, '+2 a la CA contra ataques a distancia (además del escudo). Reacción: te conviertes en el objetivo de un ataque a distancia dirigido a alguien a 5 pies.', { c: ['R', null], comp: 'escudo' }),
  x('bag-of-beans', 'Bolsa de judías', 'Bag of Beans', 'srd', 'M', 'R', 0, '3d4 judías; al plantar una pasa algo imprevisible (tabla del DM).', { c: ['1A', 1, 'C'] }),
  x('bag-of-devouring', 'Bolsa devoradora', 'Bag of Devouring', 'srd', 'M', 'MR', 0, 'Parece una Bolsa de Contención, pero es la boca de una criatura que se traga lo que metes.'),
  x('bag-of-holding', 'Bolsa de contención', 'Bag of Holding', 'srd', 'M', 'PC', 0, 'Por dentro cabe mucho más: hasta 500 libras y 64 pies cúbicos; siempre pesa 5 libras.'),
  x('bag-of-tricks', 'Bolsa de trucos', 'Bag of Tricks', 'srd', 'M', 'PC', 0, 'Acción de Magia: sacas una bola peluda que se vuelve un animal al azar, amistoso, hasta el amanecer. Tres veces por amanecer.', { c: ['1A', 3, 'DL'] }),
  x('bead-of-force', 'Cuenta de fuerza', 'Bead of Force', 'srd', 'M', 'R', 0, 'Acción de Magia: la lanzas a 60 pies; salvación de DES CD 15, 5d4 de fuerza y una esfera atrapa a quien falle durante 1 minuto.', { c: ['1A', 1, 'C'] }),
  x('belt-of-dwarvenkind', 'Cinturón de los enanos', 'Belt of Dwarvenkind', 'srd', 'M', 'R', 1, 'Tu Constitución sube 2 (máximo 20), sabes Enano, Ventaja en Persuasión con enanos, Visión en la Oscuridad 60 pies y resistencia al veneno.', { car: ['CON', 'suma', 2, 20] }),
  x('belt-of-giant-strength-hill', 'Cinturón de fuerza de gigante (colinas)', 'Belt of Giant Strength (Hill)', 'srd', 'M', 'R', 1, 'Tu Fuerza es 21 mientras lo llevas (no hace nada si ya es igual o mayor).', { car: ['FUE', 'fija', 21] }),
  x('belt-of-giant-strength-frost', 'Cinturón de fuerza de gigante (escarcha o piedra)', 'Belt of Giant Strength (Frost or Stone)', 'srd', 'M', 'MR', 1, 'Tu Fuerza es 23 mientras lo llevas.', { car: ['FUE', 'fija', 23] }),
  x('belt-of-giant-strength-fire', 'Cinturón de fuerza de gigante (fuego)', 'Belt of Giant Strength (Fire)', 'srd', 'M', 'MR', 1, 'Tu Fuerza es 25 mientras lo llevas.', { car: ['FUE', 'fija', 25] }),
  x('belt-of-giant-strength-cloud', 'Cinturón de fuerza de gigante (nubes)', 'Belt of Giant Strength (Cloud)', 'srd', 'M', 'L', 1, 'Tu Fuerza es 27 mientras lo llevas.', { car: ['FUE', 'fija', 27] }),
  x('belt-of-giant-strength-storm', 'Cinturón de fuerza de gigante (tormenta)', 'Belt of Giant Strength (Storm)', 'srd', 'M', 'L', 1, 'Tu Fuerza es 29 mientras lo llevas.', { car: ['FUE', 'fija', 29] }),
  x('berserker-axe', 'Hacha del berserker', 'Berserker Axe', 'srd', 'W', 'R', 1, 'Arma +1 y tus PG máximos suben 1 por nivel. Maldita: al recibir daño puede entrarte la furia (salvación de SAB CD 15).', { arma: 1, comp: 'arma' }),
  x('boots-of-elvenkind', 'Botas élficas', 'Boots of Elvenkind', 'srd', 'M', 'PC', 0, 'Tus pasos no hacen ruido y tienes Ventaja en Destreza (Sigilo).'),
  x('boots-of-levitation', 'Botas de levitación', 'Boots of Levitation', 'srd', 'M', 'R', 1, 'Lanzas Levitar sobre ti cuando quieras.', { c: ['1A', null] }),
  x('boots-of-speed', 'Botas de velocidad', 'Boots of Speed', 'srd', 'M', 'R', 1, 'Acción adicional: duplicas tu Velocidad y los ataques de oportunidad contra ti tienen Desventaja; hasta 10 minutos en total por descanso largo.', { c: ['BA', null] }),
  x('boots-of-striding-and-springing', 'Botas de zancadas y saltos', 'Boots of Striding and Springing', 'srd', 'M', 'PC', 1, 'Tu Velocidad es 30 pies si era menor y no la reduce el peso; saltas el triple de distancia.'),
  x('boots-of-the-winterlands', 'Botas de las tierras invernales', 'Boots of the Winterlands', 'srd', 'M', 'PC', 1, 'Resistencia al frío, ignoras el terreno difícil de hielo o nieve y aguantas hasta −50 °F.'),
  x('bowl-of-commanding-water-elementals', 'Cuenco de los elementales de agua', 'Bowl of Commanding Water Elementals', 'srd', 'M', 'R', 0, 'Acción de Magia: invocas un Elemental de agua que te obedece 1 hora. Una vez por amanecer.', { c: ['1A', 1, 'DL'] }),
  x('bracers-of-archery', 'Brazales de arquería', 'Bracers of Archery', 'srd', 'M', 'PC', 1, 'Competencia con arco largo y corto, y +2 al daño con ellos.'),
  x('bracers-of-defense', 'Brazales de defensa', 'Bracers of Defense', 'srd', 'M', 'R', 1, '+2 a la CA si no llevas armadura ni escudo.', { ca: 2 }),
  x('brazier-of-commanding-fire-elementals', 'Brasero de los elementales de fuego', 'Brazier of Commanding Fire Elementals', 'srd', 'M', 'R', 0, 'Acción de Magia: invocas un Elemental de fuego que te obedece 1 hora. Una vez por amanecer.', { c: ['1A', 1, 'DL'] }),
  x('brooch-of-shielding', 'Broche de escudo', 'Brooch of Shielding', 'srd', 'M', 'PC', 1, 'Resistencia al daño de fuerza e Inmunidad a Proyectil Mágico.'),
  x('broom-of-flying', 'Escoba voladora', 'Broom of Flying', 'srd', 'M', 'PC', 1, 'Acción de Magia: flota y la montas con vuelo 50 pies (30 si cargas más de 200 libras).', { c: ['1A', null], vuela: 1 }),
  x('candle-of-invocation', 'Vela de invocación', 'Candle of Invocation', 'srd', 'M', 'MR', 1, 'Encendida, da Ventaja y bendición a criaturas de su alineamiento durante 4 horas, o lanza Portal una vez.'),
  x('cape-of-the-mountebank', 'Capa del charlatán', 'Cape of the Mountebank', 'srd', 'M', 'R', 0, 'Acción de Magia: lanzas Puerta Dimensional. Una vez por amanecer.', { c: ['1A', 1, 'DL'] }),
  x('carpet-of-flying', 'Alfombra voladora', 'Carpet of Flying', 'srd', 'M', 'MR', 0, 'Acción de Magia: vuela y te lleva; la velocidad depende de su tamaño y la carga.', { c: ['1A', null], vuela: 1 }),
  x('censer-of-controlling-air-elementals', 'Incensario de los elementales de aire', 'Censer of Controlling Air Elementals', 'srd', 'M', 'R', 0, 'Acción de Magia: invocas un Elemental de aire que te obedece 1 hora. Una vez por amanecer.', { c: ['1A', 1, 'DL'] }),
  x('chime-of-opening', 'Carillón de apertura', 'Chime of Opening', 'srd', 'M', 'R', 0, 'Acción de Magia: lanzas Apertura; 10 usos y luego se rompe.', { c: ['1A', 10, 'C'] }),
  x('circlet-of-blasting', 'Diadema explosiva', 'Circlet of Blasting', 'srd', 'M', 'PC', 0, 'Lanzas Rayo Abrasador (+5 al ataque). Una vez por amanecer.', { c: ['1A', 1, 'DL'] }),
  x('cloak-of-arachnida', 'Capa arácnida', 'Cloak of Arachnida', 'srd', 'M', 'MR', 1, 'Resistencia al veneno, trepas como araña, ignoras telarañas y lanzas Telaraña una vez por amanecer.', { c: ['1A', 1, 'DL'] }),
  x('cloak-of-displacement', 'Capa de desplazamiento', 'Cloak of Displacement', 'srd', 'M', 'R', 1, 'Los ataques contra ti tienen Desventaja hasta que recibes daño; vuelve al inicio de tu siguiente turno.'),
  x('cloak-of-elvenkind', 'Capa élfica', 'Cloak of Elvenkind', 'srd', 'M', 'PC', 1, 'Percepción para notarte con Desventaja y Ventaja en tu Sigilo.'),
  x('cloak-of-protection', 'Capa de protección', 'Cloak of Protection', 'srd', 'M', 'PC', 1, '+1 a la CA y a las salvaciones.', { ca: 1, salv: 1 }),
  x('cloak-of-the-bat', 'Capa del murciélago', 'Cloak of the Bat', 'srd', 'M', 'R', 1, 'Ventaja en Sigilo; en penumbra u oscuridad vuelas a 40 pies o te transformas en murciélago una vez por amanecer.', { c: ['1A', 1, 'DL'], vuela: 1 }),
  x('cloak-of-the-manta-ray', 'Capa de la mantarraya', 'Cloak of the Manta Ray', 'srd', 'M', 'PC', 1, 'Respiras bajo el agua y nadas a 60 pies.'),
  x('crystal-ball', 'Bola de cristal', 'Crystal Ball', 'srd', 'M', 'MR', 1, 'Lanzas Escrutinio (CD 17) tocándola.', { c: ['1A', null] }),
  x('crystal-ball-of-mind-reading', 'Bola de cristal (lectura mental)', 'Crystal Ball of Mind Reading', 'srd', 'M', 'L', 1, 'Escrutinio (CD 17) y Detectar Pensamientos sobre lo que ves por el sensor.', { c: ['1A', null] }),
  x('crystal-ball-of-telepathy', 'Bola de cristal (telepatía)', 'Crystal Ball of Telepathy', 'srd', 'M', 'L', 1, 'Escrutinio (CD 17), telepatía por el sensor y Sugestión una vez por amanecer.', { c: ['1A', null] }),
  x('crystal-ball-of-true-seeing', 'Bola de cristal (visión verdadera)', 'Crystal Ball of True Seeing', 'srd', 'M', 'L', 1, 'Escrutinio (CD 17) y Visión Verdadera de 120 pies alrededor del sensor.', { c: ['1A', null] }),
  x('cube-of-force', 'Cubo de fuerza', 'Cube of Force', 'srd', 'M', 'R', 1, '10 cargas (recupera 1d6 al amanecer): cada cara lanza un conjuro (CD 17) que gasta cargas: Armadura de Mago o Escudo (1), Pequeña Choza (3), Santuario Privado o Esfera Resiliente (4), Muro de Fuerza (5).', { c: ['1A', 10, 'DL'] }),
  x('cubic-gate', 'Portal cúbico', 'Cubic Gate', 'srd', 'M', 'L', 0, '3 cargas: cada cara abre Portal o Desplazamiento Planar a un plano distinto.', { c: ['1A', 3, 'DL'] }),
  x('dagger-of-venom', 'Daga venenosa', 'Dagger of Venom', 'srd', 'W', 'R', 0, 'Daga +1. Acción adicional, una vez por amanecer: el siguiente impacto hace salvación de CON CD 15, 2d10 de veneno y Envenenado 1 minuto.', { arma: 1, c: ['BA', 1, 'DL'], comp: 'arma' }),
  x('dancing-sword', 'Espada danzante', 'Dancing Sword', 'srd', 'W', 'MR', 1, 'Acción adicional: la lanzas y ataca sola a 30 pies hasta 4 veces; luego vuelve.', { c: ['BA', null], comp: 'arma' }),
  x('decanter-of-endless-water', 'Garrafa de agua infinita', 'Decanter of Endless Water', 'srd', 'M', 'PC', 0, 'Acción de Magia: chorro, fuente o géiser de agua.', { c: ['1A', null] }),
  x('deck-of-illusions', 'Baraja de ilusiones', 'Deck of Illusions', 'srd', 'M', 'PC', 0, 'Acción de Magia: lanzas una carta y crea la ilusión de una criatura.', { c: ['1A', null] }),
  x('defender', 'Defensora', 'Defender', 'srd', 'W', 'L', 1, 'Arma +3; en cada turno puedes pasar parte del bono a tu CA.', { arma: 3, comp: 'arma' }),
  x('demon-armor', 'Armadura demoníaca', 'Demon Armor', 'srd', 'Ar', 'MR', 1, '+1 a la CA, sabes Abisal y tus golpes sin arma hacen 1d8 cortante +1. Maldita.', { ca: 1, comp: 'armadura' }),
  x('dimensional-shackles', 'Grilletes dimensionales', 'Dimensional Shackles', 'srd', 'M', 'R', 0, 'Impiden a quien los lleva moverse por medios extradimensionales.'),
  x('dragon-orb', 'Orbe del dragón', 'Orb of Dragonkind', 'srd', 'M', 'A', 1, 'Artefacto: lo da el DM.', { noInicio: 1 }),
  x('dragon-scale-mail', 'Cota de escamas de dragón', 'Dragon Scale Mail', 'srd', 'Ar', 'MR', 1, '+1 a la CA, Ventaja contra la presencia y el aliento de dragones y resistencia al daño de su tipo.', { ca: 1, comp: 'armadura' }),
  x('dragon-slayer', 'Matadragones', 'Dragon Slayer', 'srd', 'W', 'R', 0, 'Arma +1; 3d6 extra contra Dragones.', { arma: 1, comp: 'arma' }),
  x('dust-of-disappearance', 'Polvo de desaparición', 'Dust of Disappearance', 'srd', 'M', 'PC', 0, 'Acción de Utilizar: tú y quienes estén a 10 pies quedáis Invisibles 2d4 minutos.', { c: ['1A', 1, 'C'] }),
  x('dust-of-dryness', 'Polvo de sequedad', 'Dust of Dryness', 'srd', 'M', 'PC', 0, 'Una pizca seca un cubo de 15 pies de agua y lo guarda en una bolita.', { c: ['1A', null] }),
  x('dust-of-sneezing-and-choking', 'Polvo de estornudos y asfixia', 'Dust of Sneezing and Choking', 'srd', 'M', 'PC', 0, 'Parece polvo de desaparición; quien lo lanza y quienes estén cerca salvan CON CD 15 o quedan Incapacitados y asfixiándose.', { c: ['1A', 1, 'C'] }),
  x('dwarven-plate', 'Placas enanas', 'Dwarven Plate', 'srd', 'Ar', 'MR', 0, '+2 a la CA; Reacción para reducir 10 pies un desplazamiento forzado.', { ca: 2, comp: 'armadura' }),
  x('dwarven-thrower', 'Lanzador enano', 'Dwarven Thrower', 'srd', 'W', 'MR', 'enano', 'Martillo de guerra +3 arrojadizo (20/60) que vuelve a tu mano; al impactar a distancia, 1d8 de fuerza extra (2d8 contra Gigantes).', { arma: 3, comp: 'arma' }),
  x('efficient-quiver', 'Carcaj de Ehlonna', 'Quiver of Ehlonna', 'srd', 'M', 'PC', 0, 'Tres compartimentos extradimensionales para flechas, jabalinas o bastones; siempre pesa 2 libras.'),
  x('efreeti-bottle', 'Botella del efrit', 'Efreeti Bottle', 'srd', 'M', 'MR', 0, 'Al abrirla sale un efrit cuyo humor depende de una tirada.', { c: ['1A', 1, 'C'] }),
  x('elemental-gem', 'Gema elemental', 'Elemental Gem', 'srd', 'M', 'PC', 0, 'Al romperla invocas un elemental que te obedece 1 hora; luego la gema pierde la magia.', { c: ['1A', 1, 'C'] }),
  x('elven-chain', 'Cota élfica', 'Elven Chain', 'srd', 'Ar', 'R', 0, '+1 a la CA y cuentas como entrenado con ella aunque no lo estés con armaduras medias o pesadas.', { ca: 1 }),
  x('eversmoking-bottle', 'Botella de humo eterno', 'Eversmoking Bottle', 'srd', 'M', 'PC', 0, 'Acción de Magia: abre o cierra una nube de humo de 60 pies que oscurece por completo.', { c: ['1A', null] }),
  x('eyes-of-charming', 'Ojos hechizadores', 'Eyes of Charming', 'srd', 'M', 'PC', 1, '3 cargas (recupera todas al amanecer): Hechizar Persona (CD 13).', { c: ['1A', 3, 'DL'] }),
  x('eyes-of-minute-seeing', 'Ojos de visión minuciosa', 'Eyes of Minute Seeing', 'srd', 'M', 'PC', 0, 'Ves detalles diminutos a 1 pie y tienes Ventaja en Investigación de cerca.'),
  x('eyes-of-the-eagle', 'Ojos de águila', 'Eyes of the Eagle', 'srd', 'M', 'PC', 0, 'Ventaja en Percepción basada en la vista y distingues detalles a 1 milla.'),
  x('feather-token', 'Ficha de pluma', "Quaal's Feather Token", 'srd', 'M', 'V', 0, 'Un solo uso; según el tipo crea un ancla, un ave, un abanico, un barco, un árbol o un látigo.', { c: ['1A', 1, 'C'] }),
  x('figurine-of-wondrous-power', 'Figurilla del poder maravilloso', 'Figurine of Wondrous Power', 'srd', 'M', 'V', 0, 'Acción de Magia: la lanzas y se vuelve una criatura que te obedece durante un tiempo; luego tarda en recargarse.', { c: ['1A', 1, 'X'] }),
  x('flame-tongue', 'Lengua de fuego', 'Flame Tongue', 'srd', 'W', 'R', 1, 'Acción adicional: la hoja arde (luz 40 pies) y hace 2d6 de fuego extra al impactar.', { c: ['BA', null], comp: 'arma' }),
  x('folding-boat', 'Barca plegable', 'Folding Boat', 'srd', 'M', 'R', 0, 'Caja que, con palabras de mando, se convierte en un bote o en un barco.', { c: ['1A', null] }),
  x('frost-brand', 'Marca de escarcha', 'Frost Brand', 'srd', 'W', 'MR', 1, '1d6 de frío extra al impactar, resistencia al fuego y apaga llamas cercanas una vez por hora.', { comp: 'arma' }),
  x('gauntlets-of-ogre-power', 'Guanteletes de fuerza de ogro', 'Gauntlets of Ogre Power', 'srd', 'M', 'PC', 1, 'Tu Fuerza es 19 mientras los llevas (no hacen nada si ya tienes 19 o más).', { car: ['FUE', 'fija', 19] }),
  x('gem-of-brightness', 'Gema de brillo', 'Gem of Brightness', 'srd', 'M', 'PC', 0, '50 cargas: luz, rayo cegador (CON CD 15) o destello en cono.', { c: ['1A', 50, 'C'] }),
  x('gem-of-seeing', 'Gema de la visión', 'Gem of Seeing', 'srd', 'M', 'R', 1, '3 cargas (recupera 1d3 al amanecer): Visión Verdadera 120 pies durante 10 minutos.', { c: ['1A', 3, 'DL'] }),
  x('giant-slayer', 'Matagigantes', 'Giant Slayer', 'srd', 'W', 'R', 0, 'Arma +1; 2d6 extra contra Gigantes y pueden quedar Derribados (FUE CD 15).', { arma: 1, comp: 'arma' }),
  x('glamoured-studded-leather', 'Cuero tachonado encantado', 'Glamoured Studded Leather', 'srd', 'Ar', 'R', 0, '+1 a la CA; Acción adicional para que parezca ropa normal.', { ca: 1, c: ['BA', null], comp: 'armadura' }),
  x('gloves-of-missile-snaring', 'Guantes atrapaproyectiles', 'Gloves of Missile Snaring', 'srd', 'M', 'PC', 1, 'Reacción al recibir un impacto a distancia: reduces el daño 1d10 + DES; si llega a 0 y tienes mano libre, lo atrapas.', { c: ['R', null] }),
  x('gloves-of-swimming-and-climbing', 'Guantes de nadar y trepar', 'Gloves of Swimming and Climbing', 'srd', 'M', 'PC', 1, 'Velocidad de trepar y nadar igual a tu Velocidad, y +5 a Atletismo para trepar o nadar.'),
  x('goggles-of-night', 'Anteojos nocturnos', 'Goggles of Night', 'srd', 'M', 'PC', 0, 'Visión en la Oscuridad 60 pies, o +60 pies si ya tenías.'),
  x('hammer-of-thunderbolts', 'Martillo de los rayos', 'Hammer of Thunderbolts', 'srd', 'W', 'L', 1, 'Martillo +1 con 5 cargas (recupera 1d4 + 1). Con el Cinturón de fuerza de gigante y los Guanteletes de fuerza de ogro: +2 y un 20 aturde a los Gigantes; 1 carga para lanzarlo como un trueno (DES CD 17, 3d6 extra).', { arma: 1, c: ['Gratis', 5, 'DL'], comp: 'arma' }),
  x('handy-haversack', 'Mochila práctica', "Heward's Handy Haversack", 'srd', 'M', 'R', 0, 'Bolsillos extradimensionales (200 + 200 + 500 libras); lo que buscas siempre está arriba. Pesa 5 libras.'),
  x('hat-of-disguise', 'Sombrero del disfraz', 'Hat of Disguise', 'srd', 'M', 'PC', 1, 'Lanzas Disfrazarse cuando quieras; termina si te quitas el sombrero.', { c: ['1A', null] }),
  x('headband-of-intellect', 'Diadema del intelecto', 'Headband of Intellect', 'srd', 'M', 'PC', 1, 'Tu Inteligencia es 19 mientras la llevas (no hace nada si ya tienes 19 o más).', { car: ['INT', 'fija', 19] }),
  x('helm-of-brilliance', 'Yelmo de brillantez', 'Helm of Brilliance', 'srd', 'M', 'MR', 1, 'Gemas que lanzan Luz del Día, Bola de Fuego, Muro de Fuego o Rayo Prismático; resistencia al fuego.', { c: ['1A', null] }),
  x('helm-of-comprehending-languages', 'Yelmo de comprensión idiomática', 'Helm of Comprehending Languages', 'srd', 'M', 'PC', 0, 'Lanzas Comprensión Idiomática cuando quieras.', { c: ['1A', null] }),
  x('helm-of-telepathy', 'Yelmo de telepatía', 'Helm of Telepathy', 'srd', 'M', 'PC', 1, 'Telepatía 30 pies y Detectar Pensamientos o Sugestión (CD 13) una vez por amanecer.', { c: ['1A', 1, 'DL'] }),
  x('helm-of-teleportation', 'Yelmo de teletransporte', 'Helm of Teleportation', 'srd', 'M', 'R', 1, '3 cargas (recupera 1d3 al amanecer): Teletransporte.', { c: ['1A', 3, 'DL'] }),
  x('holy-avenger', 'Vengadora sagrada', 'Holy Avenger', 'srd', 'W', 'L', 'paladin', 'Arma +3, 2d10 radiante contra Infernales y No muertos, y aura que da Ventaja en salvaciones contra conjuros.', { arma: 3, comp: 'arma' }),
  x('horn-of-blasting', 'Cuerno estruendoso', 'Horn of Blasting', 'srd', 'M', 'R', 0, 'Acción de Magia: cono de 30 pies, CON CD 15, 5d6 de trueno y Ensordecido. Puede estallar.', { c: ['1A', null] }),
  x('horn-of-valhalla', 'Cuerno del Valhalla', 'Horn of Valhalla', 'srd', 'M', 'V', 0, 'Acción de Magia: aparecen espíritus guerreros que luchan por ti 1 hora. Siete días para volver a usarlo.', { c: ['1A', 1, 'X'] }),
  x('horseshoes-of-a-zephyr', 'Herraduras del céfiro', 'Horseshoes of a Zephyr', 'srd', 'M', 'MR', 0, 'La montura camina sobre el aire y el agua y no se cansa al viajar.'),
  x('horseshoes-of-speed', 'Herraduras de velocidad', 'Horseshoes of Speed', 'srd', 'M', 'R', 0, 'La Velocidad de la montura sube 30 pies.'),
  x('immovable-rod', 'Vara inamovible', 'Immovable Rod', 'srd', 'Va', 'PC', 0, 'Acción de Utilizar: queda fija en el aire y aguanta hasta 8.000 libras.', { c: ['1A', null] }),
  x('instant-fortress', 'Fortaleza instantánea', "Daern's Instant Fortress", 'srd', 'M', 'R', 1, 'Acción de Magia: se convierte en una torre de adamantina de 20 pies de lado.', { c: ['1A', null] }),
  x('ioun-stone-absorption', 'Piedra Ioun (absorción)', 'Ioun Stone (Absorption)', 'srd', 'M', 'MR', 1, 'Reacción: cancela un conjuro de nivel 4 o menos; absorbe hasta 20 niveles.', { c: ['R', null] }),
  x('ioun-stone-agility', 'Piedra Ioun (agilidad)', 'Ioun Stone (Agility)', 'srd', 'M', 'MR', 1, 'Destreza +2 (máximo 20).', { car: ['DES', 'suma', 2, 20] }),
  x('ioun-stone-awareness', 'Piedra Ioun (alerta)', 'Ioun Stone (Awareness)', 'srd', 'M', 'R', 1, 'Ventaja en Iniciativa y en Sabiduría (Percepción).'),
  x('ioun-stone-fortitude', 'Piedra Ioun (fortaleza)', 'Ioun Stone (Fortitude)', 'srd', 'M', 'MR', 1, 'Constitución +2 (máximo 20).', { car: ['CON', 'suma', 2, 20] }),
  x('ioun-stone-insight', 'Piedra Ioun (perspicacia)', 'Ioun Stone (Insight)', 'srd', 'M', 'MR', 1, 'Sabiduría +2 (máximo 20).', { car: ['SAB', 'suma', 2, 20] }),
  x('ioun-stone-intellect', 'Piedra Ioun (intelecto)', 'Ioun Stone (Intellect)', 'srd', 'M', 'MR', 1, 'Inteligencia +2 (máximo 20).', { car: ['INT', 'suma', 2, 20] }),
  x('ioun-stone-leadership', 'Piedra Ioun (liderazgo)', 'Ioun Stone (Leadership)', 'srd', 'M', 'MR', 1, 'Carisma +2 (máximo 20).', { car: ['CAR', 'suma', 2, 20] }),
  x('ioun-stone-strength', 'Piedra Ioun (fuerza)', 'Ioun Stone (Strength)', 'srd', 'M', 'MR', 1, 'Fuerza +2 (máximo 20).', { car: ['FUE', 'suma', 2, 20] }),
  x('ioun-stone-protection', 'Piedra Ioun (protección)', 'Ioun Stone (Protection)', 'srd', 'M', 'R', 1, '+1 a la CA.', { ca: 1 }),
  x('ioun-stone-reserve', 'Piedra Ioun (reserva)', 'Ioun Stone (Reserve)', 'srd', 'M', 'R', 1, 'Guarda hasta 4 niveles de conjuros para lanzarlos desde ella.'),
  x('ioun-stone-sustenance', 'Piedra Ioun (sustento)', 'Ioun Stone (Sustenance)', 'srd', 'M', 'R', 1, 'No necesitas comer ni beber.'),
  x('ioun-stone-greater-absorption', 'Piedra Ioun (absorción mayor)', 'Ioun Stone (Greater Absorption)', 'srd', 'M', 'L', 1, 'Reacción: cancela un conjuro de nivel 8 o menos; absorbe hasta 50 niveles.', { c: ['R', null] }),
  x('ioun-stone-mastery', 'Piedra Ioun (maestría)', 'Ioun Stone (Mastery)', 'srd', 'M', 'L', 1, 'Tu bonificador de competencia sube 1 (ajústalo tú en la ficha).'),
  x('ioun-stone-regeneration', 'Piedra Ioun (regeneración)', 'Ioun Stone (Regeneration)', 'srd', 'M', 'L', 1, 'Recuperas 15 PG al final de cada hora si tienes al menos 1 PG.'),
  x('iron-bands', 'Bandas de hierro', 'Iron Bands of Bilarro', 'srd', 'M', 'R', 0, 'Acción de Magia: lanzas la esfera y ata a una criatura Enorme o menor (DES CD 15). Una vez por amanecer.', { c: ['1A', 1, 'DL'] }),
  x('iron-flask', 'Frasco de hierro', 'Iron Flask', 'srd', 'M', 'L', 0, 'Atrapa a una criatura de otro plano (SAB CD 17) y luego puedes liberarla a tu servicio.', { c: ['1A', null] }),
  x('javelin-of-lightning', 'Jabalina del relámpago', 'Javelin of Lightning', 'srd', 'W', 'PC', 0, 'Al lanzarla se vuelve un rayo en línea (DES CD 13, 4d6 de rayo); una vez por amanecer.', { c: ['1A', 1, 'DL'], comp: 'arma' }),
  x('lantern-of-revealing', 'Linterna reveladora', 'Lantern of Revealing', 'srd', 'M', 'PC', 0, 'Encendida, las criaturas y objetos Invisibles en su luz brillante se vuelven visibles.'),
  x('luck-blade', 'Espada de la suerte', 'Luck Blade', 'srd', 'W', 'L', 1, 'Arma +1, +1 a las salvaciones y repetir una tirada por amanecer; puede guardar Deseos.', { arma: 1, salv: 1, c: ['Gratis', 1, 'DL'], comp: 'arma' }),
  x('mace-of-disruption', 'Maza disruptora', 'Mace of Disruption', 'srd', 'W', 'R', 1, '2d6 radiante extra contra Infernales y No muertos; si quedan con 25 PG o menos, salvación de SAB CD 15 o son destruidos.', { comp: 'arma' }),
  x('mace-of-smiting', 'Maza castigadora', 'Mace of Smiting', 'srd', 'W', 'R', 0, 'Arma +1 (+3 contra Constructos); con un 20 hace 7 de daño extra.', { arma: 1, comp: 'arma' }),
  x('mace-of-terror', 'Maza del terror', 'Mace of Terror', 'srd', 'W', 'R', 1, '3 cargas (recupera 1d3 al amanecer): onda de terror a 30 pies (SAB CD 15 o Asustado).', { c: ['1A', 3, 'DL'], comp: 'arma' }),
  x('mantle-of-spell-resistance', 'Manto de resistencia a conjuros', 'Mantle of Spell Resistance', 'srd', 'M', 'R', 1, 'Ventaja en las salvaciones contra conjuros.'),
  x('manual-of-bodily-health', 'Manual de salud corporal', 'Manual of Bodily Health', 'srd', 'M', 'MR', 0, 'Tras 48 horas de estudio, tu Constitución y su máximo suben 2 para siempre (el libro pierde la magia; déjalo en el baúl para que lo sume).', { car: ['CON', 'suma', 2, 30] }),
  x('manual-of-gainful-exercise', 'Manual de ejercicio provechoso', 'Manual of Gainful Exercise', 'srd', 'M', 'MR', 0, 'Tras 48 horas de estudio, tu Fuerza y su máximo suben 2 para siempre.', { car: ['FUE', 'suma', 2, 30] }),
  x('manual-of-golems', 'Manual de gólems', 'Manual of Golems', 'srd', 'M', 'MR', 0, 'Instrucciones para crear un gólem concreto.'),
  x('manual-of-quickness-of-action', 'Manual de rapidez de acción', 'Manual of Quickness of Action', 'srd', 'M', 'MR', 0, 'Tras 48 horas de estudio, tu Destreza y su máximo suben 2 para siempre.', { car: ['DES', 'suma', 2, 30] }),
  x('marvelous-pigments', 'Pigmentos maravillosos', "Nolzur's Marvelous Pigments", 'srd', 'M', 'MR', 0, 'Lo que pintas con ellos se vuelve real.'),
  x('medallion-of-thoughts', 'Medallón de pensamientos', 'Medallion of Thoughts', 'srd', 'M', 'PC', 1, '5 cargas (recupera 1d4 al amanecer): Detectar Pensamientos (CD 13).', { c: ['1A', 5, 'DL'] }),
  x('mirror-of-life-trapping', 'Espejo atrapavidas', 'Mirror of Life Trapping', 'srd', 'M', 'MR', 0, 'Atrapa en celdas a quien se refleja (CAR CD 15).'),
  x('mithral-armor', 'Armadura de mithral', 'Mithral Armor', 'srd', 'Ar', 'PC', 0, 'Armadura media o pesada: sin Desventaja en Sigilo y sin Fuerza mínima.', { mineral: 1, comp: 'armadura' }),
  x('mysterious-deck', 'Baraja de muchas cosas', 'Deck of Many Things', 'srd', 'M', 'L', 0, 'Cada carta que robas tiene un efecto enorme, bueno o terrible (es la «Baraja de muchas cosas»).', { noInicio: 1 }),
  x('necklace-of-adaptation', 'Collar de adaptación', 'Necklace of Adaptation', 'srd', 'M', 'PC', 1, 'Respiras en cualquier entorno y tienes Ventaja contra quedar Envenenado.'),
  x('necklace-of-fireballs', 'Collar de bolas de fuego', 'Necklace of Fireballs', 'srd', 'M', 'R', 0, '1d6 + 3 cuentas; cada una es una Bola de Fuego (CD 15) al lanzarla.', { c: ['1A', 6, 'C'] }),
  x('necklace-of-prayer-beads', 'Collar de cuentas de oración', 'Necklace of Prayer Beads', 'srd', 'M', 'R', 'clerigo|druida|paladin', '1d4 + 2 cuentas; cada una lanza su conjuro (Bendecir, Curar Heridas, Restablecimiento Mayor…) como Acción adicional, una vez por amanecer.', { c: ['BA', 4, 'DL'] }),
  x('nine-lives-stealer', 'Robavidas', 'Nine Lives Stealer', 'srd', 'W', 'MR', 1, 'Arma +2; con un 20 contra quien tiene menos de 100 PG puede matarlo (CON CD 15). Tiene cargas.', { arma: 2, comp: 'arma' }),
  x('oathbow', 'Arco del juramento', 'Oathbow', 'srd', 'W', 'MR', 1, 'Declara a un enemigo jurado: Ventaja contra él, ignora cobertura y 3d6 extra.', { comp: 'arma' }),
  x('oil-of-etherealness', 'Aceite de eterealidad', 'Oil of Etherealness', 'srd', 'Po', 'R', 0, 'Untado, te da el efecto de Forma Etérea durante 1 hora.', { c: ['1A', 1, 'C'] }),
  x('oil-of-sharpness', 'Aceite de afilado', 'Oil of Sharpness', 'srd', 'Po', 'MR', 0, 'Un arma no mágica cortante o perforante se vuelve +3 durante 1 hora.', { c: ['1A', 1, 'C'] }),
  x('oil-of-slipperiness', 'Aceite resbaladizo', 'Oil of Slipperiness', 'srd', 'Po', 'PC', 0, 'Te da Libertad de Movimiento 8 horas, o crea un área como Grasa.', { c: ['1A', 1, 'C'] }),
  x('pearl-of-power', 'Perla de poder', 'Pearl of Power', 'srd', 'M', 'PC', 'lanzador', 'Acción de Magia: recuperas un espacio de conjuro de nivel 3 o menos. Una vez por amanecer.', { c: ['1A', 1, 'DL'] }),
  x('periapt-of-health', 'Amuleto de la salud', 'Periapt of Health', 'srd', 'M', 'PC', 1, 'Acción de Magia: recuperas 2d4 + 2 PG una vez por amanecer, y Ventaja contra enfermedades.', { c: ['1A', 1, 'DL'] }),
  x('periapt-of-proof-against-poison', 'Amuleto antídoto', 'Periapt of Proof against Poison', 'srd', 'M', 'R', 1, 'Inmunidad al daño de veneno y a quedar Envenenado.'),
  x('periapt-of-wound-closure', 'Amuleto de cierre de heridas', 'Periapt of Wound Closure', 'srd', 'M', 'PC', 1, 'En las salvaciones de muerte, un 9 o menos cuenta como 10; al gastar Dados de Golpe, curas el doble.'),
  x('philter-of-love', 'Filtro de amor', 'Philter of Love', 'srd', 'Po', 'PC', 0, 'Quedas Hechizado por la primera criatura que ves en 10 minutos, durante 1 hora.', { c: ['BA', 1, 'C'] }),
  x('pipes-of-haunting', 'Flauta espectral', 'Pipes of Haunting', 'srd', 'M', 'PC', 0, '3 cargas (recupera 1d3 al amanecer): melodía que asusta (SAB CD 15) a 30 pies.', { c: ['1A', 3, 'DL'] }),
  x('pipes-of-the-sewers', 'Flauta de las cloacas', 'Pipes of the Sewers', 'srd', 'M', 'PC', 1, 'Las ratas te ignoran; 3 cargas para llamar enjambres de ratas.', { c: ['1A', 3, 'DL'] }),
  x('plate-armor-of-etherealness', 'Placas de eterealidad', 'Plate Armor of Etherealness', 'srd', 'Ar', 'L', 1, 'Acción de Magia, una vez por amanecer: el efecto de Forma Etérea durante 10 minutos.', { c: ['1A', 1, 'DL'], comp: 'armadura' }),
  x('portable-hole', 'Agujero portátil', 'Portable Hole', 'srd', 'M', 'R', 0, 'Tela que se vuelve un agujero extradimensional de 6 pies de diámetro y 10 de hondo.'),
  x('potion-of-animal-friendship', 'Poción de amistad animal', 'Potion of Animal Friendship', 'srd', 'Po', 'PC', 0, 'Lanzas Amistad con los Animales de nivel 3 (CD 13).', { c: ['BA', 1, 'C'] }),
  x('potion-of-clairvoyance', 'Poción de clarividencia', 'Potion of Clairvoyance', 'srd', 'Po', 'R', 0, 'El efecto de Clarividencia, sin Concentración.', { c: ['BA', 1, 'C'] }),
  x('potion-of-climbing', 'Poción de trepar', 'Potion of Climbing', 'srd', 'Po', 'C', 0, 'Velocidad de trepar igual a tu Velocidad y Ventaja para trepar, durante 1 hora.', { c: ['BA', 1, 'C'] }),
  x('potion-of-diminution', 'Poción de disminución', 'Potion of Diminution', 'srd', 'Po', 'R', 0, 'Te encoges (efecto Reducir) 1d4 horas, sin Concentración.', { c: ['BA', 1, 'C'] }),
  x('potion-of-flying', 'Poción de vuelo', 'Potion of Flying', 'srd', 'Po', 'MR', 0, 'Velocidad de vuelo igual a tu Velocidad y flotar, durante 1 hora.', { c: ['BA', 1, 'C'], vuela: 1 }),
  x('potion-of-gaseous-form', 'Poción de forma gaseosa', 'Potion of Gaseous Form', 'srd', 'Po', 'R', 0, 'El efecto de Forma Gaseosa durante 1 hora, sin Concentración.', { c: ['BA', 1, 'C'] }),
  x('potion-of-giant-strength', 'Poción de fuerza de gigante', 'Potion of Giant Strength', 'srd', 'Po', 'V', 0, 'Tu Fuerza pasa a 21–29 (según el gigante) durante 1 hora.', { c: ['BA', 1, 'C'] }),
  x('potion-of-growth', 'Poción de crecimiento', 'Potion of Growth', 'srd', 'Po', 'PC', 0, 'Te agrandas (efecto Agrandar) 10 minutos, sin Concentración.', { c: ['BA', 1, 'C'] }),
  x('potion-of-healing', 'Poción de curación', 'Potion of Healing', 'srd', 'Po', 'C', 0, 'Recuperas 2d4 + 2 PG.', { c: ['BA', 1, 'C'], tienda: 1, cura: '2d4+2' }),
  x('potion-of-healing-greater', 'Poción de curación mayor', 'Potion of Healing (Greater)', 'srd', 'Po', 'PC', 0, 'Recuperas 4d4 + 4 PG.', { c: ['BA', 1, 'C'], cura: '4d4+4' }),
  x('potion-of-healing-superior', 'Poción de curación superior', 'Potion of Healing (Superior)', 'srd', 'Po', 'R', 0, 'Recuperas 8d4 + 8 PG.', { c: ['BA', 1, 'C'], cura: '8d4+8' }),
  x('potion-of-healing-supreme', 'Poción de curación suprema', 'Potion of Healing (Supreme)', 'srd', 'Po', 'MR', 0, 'Recuperas 10d4 + 20 PG.', { c: ['BA', 1, 'C'], cura: '10d4+20' }),
  x('potion-of-heroism', 'Poción de heroísmo', 'Potion of Heroism', 'srd', 'Po', 'R', 0, '10 PG temporales y el efecto de Bendecir durante 1 hora.', { c: ['BA', 1, 'C'] }),
  x('potion-of-invisibility', 'Poción de invisibilidad', 'Potion of Invisibility', 'srd', 'Po', 'R', 0, 'Invisible 1 hora; termina si atacas, haces daño o lanzas un conjuro.', { c: ['BA', 1, 'C'] }),
  x('potion-of-mind-reading', 'Poción de leer mentes', 'Potion of Mind Reading', 'srd', 'Po', 'R', 0, 'El efecto de Detectar Pensamientos (CD 13) 10 minutos, sin Concentración.', { c: ['BA', 1, 'C'] }),
  x('potion-of-poison', 'Poción de veneno', 'Potion of Poison', 'srd', 'Po', 'PC', 0, 'Parece beneficiosa: 4d6 de veneno y Envenenado (CON CD 13).', { c: ['BA', 1, 'C'] }),
  x('potion-of-resistance', 'Poción de resistencia', 'Potion of Resistance', 'srd', 'Po', 'PC', 0, 'Resistencia a un tipo de daño durante 1 hora.', { c: ['BA', 1, 'C'] }),
  x('potion-of-speed', 'Poción de velocidad', 'Potion of Speed', 'srd', 'Po', 'MR', 0, 'El efecto de Acelerar 1 minuto, sin Concentración ni letargo al final.', { c: ['BA', 1, 'C'] }),
  x('potion-of-water-breathing', 'Poción de respirar bajo el agua', 'Potion of Water Breathing', 'srd', 'Po', 'PC', 0, 'Respiras bajo el agua 24 horas.', { c: ['BA', 1, 'C'] }),
  x('ring-of-animal-influence', 'Anillo de influencia animal', 'Ring of Animal Influence', 'srd', 'An', 'R', 0, '3 cargas (recupera 1d3 al amanecer): Amistad con los Animales, Hablar con los Animales o Miedo sobre bestias.', { c: ['1A', 3, 'DL'] }),
  x('ring-of-djinni-summoning', 'Anillo para invocar un djinn', 'Ring of Djinni Summoning', 'srd', 'An', 'L', 1, 'Acción de Magia: invocas a un djinn que te sirve 1 hora, una vez al día.', { c: ['1A', 1, 'DL'] }),
  x('ring-of-elemental-command', 'Anillo de mando elemental', 'Ring of Elemental Command', 'srd', 'An', 'L', 1, 'Ligado a un plano elemental: dominio sobre sus elementales y conjuros de ese elemento.'),
  x('ring-of-evasion', 'Anillo de evasión', 'Ring of Evasion', 'srd', 'An', 'R', 1, '3 cargas (recupera 1d3 al amanecer). Si fallas una salvación de DES, Reacción y 1 carga: la superas.', { c: ['R', 3, 'DL'] }),
  x('ring-of-feather-falling', 'Anillo de caída de pluma', 'Ring of Feather Falling', 'srd', 'An', 'R', 1, 'Caes a 60 pies por asalto y no recibes daño por caída.'),
  x('ring-of-free-action', 'Anillo de libertad de acción', 'Ring of Free Action', 'srd', 'An', 'R', 1, 'El terreno difícil no te cuesta más, y la magia no reduce tu Velocidad ni te Paraliza o Apresa.'),
  x('ring-of-invisibility', 'Anillo de invisibilidad', 'Ring of Invisibility', 'srd', 'An', 'L', 1, 'Acción de Magia: te vuelves Invisible hasta que te quites el anillo o lo termines con una Acción adicional.', { c: ['1A', null] }),
  x('ring-of-jumping', 'Anillo de salto', 'Ring of Jumping', 'srd', 'An', 'PC', 1, 'Lanzas Salto sobre ti cuando quieras.', { c: ['BA', null] }),
  x('ring-of-mind-shielding', 'Anillo de escudo mental', 'Ring of Mind Shielding', 'srd', 'An', 'PC', 1, 'Inmune a la lectura de pensamientos, a detectar si mientes y a conocer tu alineamiento o tipo.'),
  x('ring-of-protection', 'Anillo de protección', 'Ring of Protection', 'srd', 'An', 'R', 1, '+1 a la CA y a las salvaciones.', { ca: 1, salv: 1 }),
  x('ring-of-regeneration', 'Anillo de regeneración', 'Ring of Regeneration', 'srd', 'An', 'MR', 1, 'Recuperas 1d6 PG cada 10 minutos si tienes al menos 1 PG; regeneras miembros.'),
  x('ring-of-resistance', 'Anillo de resistencia', 'Ring of Resistance', 'srd', 'An', 'R', 0, 'Resistencia al tipo de daño de su gema.'),
  x('ring-of-shooting-stars', 'Anillo de estrellas fugaces', 'Ring of Shooting Stars', 'srd', 'An', 'MR', 1, 'Luces Danzantes, Luz y, con 6 cargas, Fuego Feérico, esferas de rayo o estrellas fugaces.', { c: ['1A', 6, 'DL'] }),
  x('ring-of-spell-storing', 'Anillo almacena conjuros', 'Ring of Spell Storing', 'srd', 'An', 'R', 1, 'Guarda hasta 5 niveles de conjuros que lanzas desde el anillo.'),
  x('ring-of-spell-turning', 'Anillo de retorno de conjuros', 'Ring of Spell Turning', 'srd', 'An', 'L', 1, 'Ventaja en salvaciones contra conjuros; si superas una de nivel 7 o menos, se vuelve contra quien lo lanzó.'),
  x('ring-of-swimming', 'Anillo de natación', 'Ring of Swimming', 'srd', 'An', 'PC', 0, 'Velocidad de nadar 40 pies.'),
  x('ring-of-telekinesis', 'Anillo de telequinesis', 'Ring of Telekinesis', 'srd', 'An', 'MR', 1, 'Lanzas Telequinesis cuando quieras.', { c: ['1A', null] }),
  x('ring-of-the-ram', 'Anillo del carnero', 'Ring of the Ram', 'srd', 'An', 'R', 1, '3 cargas (recupera 1d3 al amanecer): un carnero espectral golpea (2d10 de fuerza por carga) y empuja.', { c: ['1A', 3, 'DL'] }),
  x('ring-of-three-wishes', 'Anillo de los tres deseos', 'Ring of Three Wishes', 'srd', 'An', 'L', 0, '3 cargas para lanzar Deseo; luego pierde la magia.', { c: ['1A', 3, 'C'] }),
  x('ring-of-warmth', 'Anillo de calor', 'Ring of Warmth', 'srd', 'An', 'PC', 1, 'Reduce 2d8 el daño de frío y aguantas hasta −50 °F.'),
  x('ring-of-water-walking', 'Anillo de caminar sobre el agua', 'Ring of Water Walking', 'srd', 'An', 'PC', 0, 'Lanzas Caminar sobre el Agua sobre ti.', { c: ['1A', null] }),
  x('ring-of-x-ray-vision', 'Anillo de rayos X', 'Ring of X-ray Vision', 'srd', 'An', 'R', 1, 'Acción de Magia: ves a través de la materia 30 pies durante 1 minuto.', { c: ['1A', null] }),
  x('robe-of-eyes', 'Túnica de ojos', 'Robe of Eyes', 'srd', 'M', 'R', 1, 'Ves en todas direcciones, Ventaja en Percepción visual, Visión en la Oscuridad y ves lo invisible y lo etéreo.'),
  x('robe-of-scintillating-colors', 'Túnica de colores centelleantes', 'Robe of Scintillating Colors', 'srd', 'M', 'MR', 1, '3 cargas (recupera 1d3 al amanecer): destellos que dan Desventaja contra ti y aturden a quien mira.', { c: ['1A', 3, 'DL'] }),
  x('robe-of-stars', 'Túnica de estrellas', 'Robe of Stars', 'srd', 'M', 'MR', 1, '+1 a las salvaciones; estrellas que lanzan Proyectil Mágico y viaje astral.', { salv: 1, c: ['1A', 6, 'DL'] }),
  x('robe-of-the-archmagi', 'Túnica del archimago', 'Robe of the Archmagi', 'srd', 'M', 'L', 'hechicero|brujo|mago', 'Sin armadura tu CA es 15 + DES; Ventaja contra conjuros y +2 a la CD y ataque de tus conjuros.', { conj: 2 }),
  x('robe-of-useful-items', 'Túnica de objetos útiles', 'Robe of Useful Items', 'srd', 'M', 'PC', 0, 'Parches que, al arrancarlos, se vuelven objetos reales.', { c: ['1A', null], noInicio: 1 }),
  x('rod-of-absorption', 'Vara de absorción', 'Rod of Absorption', 'srd', 'Va', 'MR', 1, 'Reacción: absorbe un conjuro que te apunta solo a ti y guarda sus niveles para tus espacios.', { c: ['R', null] }),
  x('rod-of-alertness', 'Vara de alerta', 'Rod of Alertness', 'srd', 'Va', 'MR', 1, 'Ventaja en Percepción e Iniciativa; lanza detecciones y puede plantarse para proteger.'),
  x('rod-of-lordly-might', 'Vara del poderío señorial', 'Rod of Lordly Might', 'srd', 'Va', 'L', 1, 'Maza +3 que se transforma en otras armas y herramientas.', { arma: 3 }),
  x('rod-of-rulership', 'Vara de mando', 'Rod of Rulership', 'srd', 'Va', 'R', 1, 'Acción de Magia: quien elijas a 120 pies te obedece (SAB CD 15) durante 8 horas, una vez por amanecer.', { c: ['1A', 1, 'DL'] }),
  x('rod-of-security', 'Vara de seguridad', 'Rod of Security', 'srd', 'Va', 'MR', 0, 'Te lleva a un paraíso extradimensional con hasta 199 acompañantes.', { c: ['1A', null] }),
  x('rope-of-climbing', 'Cuerda de trepar', 'Rope of Climbing', 'srd', 'M', 'PC', 0, 'Acción de Magia: se mueve, se ata o se desata sola.', { c: ['1A', null] }),
  x('rope-of-entanglement', 'Cuerda enredadora', 'Rope of Entanglement', 'srd', 'M', 'R', 0, 'Acción de Magia: apresa a una criatura a 20 pies (DES CD 15).', { c: ['1A', null] }),
  x('scarab-of-protection', 'Escarabajo de protección', 'Scarab of Protection', 'srd', 'M', 'L', 1, '+1 a la CA y Ventaja en salvaciones contra conjuros. 12 cargas: Reacción para superar una salvación contra un efecto de Nigromancia o de un No muerto; sin cargas se deshace.', { ca: 1 }),
  x('scimitar-of-speed', 'Cimitarra de velocidad', 'Scimitar of Speed', 'srd', 'W', 'MR', 1, 'Arma +2; un ataque extra con ella como Acción adicional.', { arma: 2, comp: 'arma' }),
  x('shield-1', 'Escudo +1', 'Shield, +1', 'srd', 'Es', 'PC', 0, '+1 a la CA además del escudo.', { ca: 1, comp: 'escudo' }),
  x('shield-2', 'Escudo +2', 'Shield, +2', 'srd', 'Es', 'R', 0, '+2 a la CA además del escudo.', { ca: 2, comp: 'escudo' }),
  x('shield-3', 'Escudo +3', 'Shield, +3', 'srd', 'Es', 'MR', 0, '+3 a la CA además del escudo.', { ca: 3, comp: 'escudo' }),
  x('shield-of-missile-attraction', 'Escudo atraeproyectiles', 'Shield of Missile Attraction', 'srd', 'Es', 'R', 1, 'Resistencia al daño de armas a distancia. Maldito: los ataques a distancia cercanos te eligen a ti.', { comp: 'escudo' }),
  x('slippers-of-spider-climbing', 'Zapatillas de trepar como araña', 'Slippers of Spider Climbing', 'srd', 'M', 'PC', 1, 'Caminas por paredes y techos sin manos; velocidad de trepar igual a tu Velocidad.'),
  x('sovereign-glue', 'Pegamento soberano', 'Sovereign Glue', 'srd', 'M', 'L', 0, 'Une dos objetos para siempre.', { c: ['1A', null] }),
  x('spellguard-shield', 'Escudo guardaconjuros', 'Spellguard Shield', 'srd', 'Es', 'MR', 1, 'Ventaja en salvaciones contra conjuros y los ataques de conjuro contra ti tienen Desventaja.', { comp: 'escudo' }),
  x('spell-scroll', 'Pergamino de conjuro', 'Spell Scroll', 'srd', 'Pe', 'V', 0, 'Si el conjuro está en tu lista, lo lanzas sin componentes y el pergamino se deshace. CD 13 y +5 (truco a 2), CD 15 y +7 (3–4), CD 17 y +9 (5–6), CD 18 y +10 (7–8), CD 19 y +11 (9). De nivel superior al que puedes lanzar: INT (Arcanos) CD 10 + nivel.', { c: ['1A', 1, 'C'], tienda: 1 }),
  x('sphere-of-annihilation', 'Esfera de aniquilación', 'Sphere of Annihilation', 'srd', 'M', 'L', 0, 'Un agujero negro que destruye lo que toca; se controla con Arcanos.'),
  x('staff-of-charming', 'Bastón hechizador', 'Staff of Charming', 'srd', 'Ba', 'R', 'bardo|clerigo|druida|hechicero|brujo|mago', '10 cargas: Hechizar Persona, Orden o Comprensión Idiomática; y devuelves hechizos fallidos.', { c: ['1A', 10, 'DL'] }),
  x('staff-of-fire', 'Bastón de fuego', 'Staff of Fire', 'srd', 'Ba', 'MR', 'druida|hechicero|brujo|mago', 'Resistencia al fuego y 10 cargas: Manos Ardientes, Bola de Fuego o Muro de Fuego.', { c: ['1A', 10, 'DL'] }),
  x('staff-of-frost', 'Bastón de escarcha', 'Staff of Frost', 'srd', 'Ba', 'MR', 'druida|hechicero|brujo|mago', 'Resistencia al frío y 10 cargas: Cono de Frío, Niebla, Tormenta de Hielo o Muro de Hielo.', { c: ['1A', 10, 'DL'] }),
  x('staff-of-healing', 'Bastón de curación', 'Staff of Healing', 'srd', 'Ba', 'R', 'bardo|clerigo|druida', '10 cargas: Curar Heridas, Restablecimiento Menor o Curación en Masa con tu característica.', { c: ['1A', 10, 'DL'] }),
  x('staff-of-power', 'Bastón de poder', 'Staff of Power', 'srd', 'Ba', 'MR', 'hechicero|brujo|mago', 'Bastón +2, +2 a la CA, salvaciones y ataques de conjuro; 20 cargas de conjuros poderosos.', { arma: 2, ca: 2, salv: 2, atq: 2, c: ['1A', 20, 'DL'] }),
  x('staff-of-striking', 'Bastón de golpeo', 'Staff of Striking', 'srd', 'Ba', 'MR', 1, 'Bastón +3; gasta cargas para sumar 1d6 de fuerza por carga al impactar.', { arma: 3, c: ['Gratis', 10, 'DL'] }),
  x('staff-of-swarming-insects', 'Bastón de insectos', 'Staff of Swarming Insects', 'srd', 'Ba', 'R', 'bardo|clerigo|druida|hechicero|brujo|mago', '10 cargas: nube de insectos o Plaga de Insectos.', { c: ['1A', 10, 'DL'] }),
  x('staff-of-the-magi', 'Bastón de los magos', 'Staff of the Magi', 'srd', 'Ba', 'L', 'hechicero|brujo|mago', 'Bastón +2, +2 a los ataques de conjuro, Ventaja contra conjuros y 50 cargas.', { arma: 2, atq: 2, c: ['1A', 50, 'DL'] }),
  x('staff-of-the-python', 'Bastón de la pitón', 'Staff of the Python', 'srd', 'Ba', 'PC', 1, 'Acción de Magia: lo lanzas y se vuelve una serpiente constrictora gigante que te obedece.', { c: ['1A', null] }),
  x('staff-of-the-woodlands', 'Bastón de los bosques', 'Staff of the Woodlands', 'srd', 'Ba', 'R', 'druida', 'Bastón +2 y +2 a los ataques de conjuro; 6 cargas (recupera 1d6 al amanecer) para conjuros de la naturaleza y convertirse en árbol.', { arma: 2, atq: 2, c: ['1A', 6, 'DL'] }),
  x('staff-of-thunder-and-lightning', 'Bastón del trueno y el rayo', 'Staff of Thunder and Lightning', 'srd', 'Ba', 'MR', 1, 'Bastón +2 con cinco propiedades (rayo, trueno, relámpago, trueno y relámpago…), cada una una vez por amanecer.', { arma: 2, c: ['Gratis', null] }),
  x('staff-of-withering', 'Bastón marchitador', 'Staff of Withering', 'srd', 'Ba', 'R', 1, '3 cargas: al impactar, 1 carga para 2d10 necrótico y Desventaja en FUE y CON (salvación CD 15).', { c: ['Gratis', 3, 'DL'] }),
  x('stone-of-controlling-earth-elementals', 'Piedra de los elementales de tierra', 'Stone of Controlling Earth Elementals', 'srd', 'M', 'R', 0, 'Acción de Magia: invocas un Elemental de tierra que te obedece 1 hora. Una vez por amanecer.', { c: ['1A', 1, 'DL'] }),
  x('stone-of-good-luck', 'Piedra de la suerte', 'Stone of Good Luck (Luckstone)', 'srd', 'M', 'PC', 1, '+1 a las pruebas de característica y a las salvaciones.', { salv: 1 }),
  x('sun-blade', 'Hoja solar', 'Sun Blade', 'srd', 'W', 'R', 1, 'Empuñadura que crea una hoja de luz: +2, daño radiante (+1d8 contra No muertos) y luz solar.', { arma: 2, c: ['BA', null], comp: 'arma' }),
  x('sword-of-life-stealing', 'Espada robavidas', 'Sword of Life Stealing', 'srd', 'W', 'R', 1, 'Con un 20, 15 de necrótico extra y ganas esos PG temporales.', { comp: 'arma' }),
  x('sword-of-sharpness', 'Espada afilada', 'Sword of Sharpness', 'srd', 'W', 'MR', 1, 'Daño máximo contra objetos; con un 20, 14 cortante extra y puede cortar un miembro.', { comp: 'arma' }),
  x('sword-of-wounding', 'Espada hiriente', 'Sword of Wounding', 'srd', 'W', 'R', 1, '2d6 necrótico extra; la herida sigue sangrando (CON CD 15).', { comp: 'arma' }),
  x('talisman-of-pure-good', 'Talismán del bien puro', 'Talisman of Pure Good', 'srd', 'M', 'L', 'clerigo|paladin', 'Símbolo sagrado con +2 a los ataques de conjuro; 7 cargas para abrir una grieta llameante bajo una criatura (DES CD 20). Daña a Infernales y No muertos que lo tocan.', { atq: 2, c: ['1A', 7, 'C'] }),
  x('talisman-of-the-sphere', 'Talismán de la esfera', 'Talisman of the Sphere', 'srd', 'M', 'L', 1, 'Ventaja y +10 para controlar una Esfera de aniquilación.'),
  x('talisman-of-ultimate-evil', 'Talismán del mal supremo', 'Talisman of Ultimate Evil', 'srd', 'M', 'L', 1, 'Símbolo sagrado con +2 a los ataques de conjuro; 6 cargas para abrir una grieta bajo una criatura. Daña a quien no sea Infernal ni No muerto y lo toque.', { atq: 2, c: ['1A', 6, 'C'] }),
  x('tome-of-clear-thought', 'Tomo del pensamiento claro', 'Tome of Clear Thought', 'srd', 'M', 'MR', 0, 'Tras 48 horas de estudio, tu Inteligencia y su máximo suben 2 para siempre.', { car: ['INT', 'suma', 2, 30] }),
  x('tome-of-leadership-and-influence', 'Tomo del liderazgo y la influencia', 'Tome of Leadership and Influence', 'srd', 'M', 'MR', 0, 'Tras 48 horas de estudio, tu Carisma y su máximo suben 2 para siempre.', { car: ['CAR', 'suma', 2, 30] }),
  x('tome-of-understanding', 'Tomo del entendimiento', 'Tome of Understanding', 'srd', 'M', 'MR', 0, 'Tras 48 horas de estudio, tu Sabiduría y su máximo suben 2 para siempre.', { car: ['SAB', 'suma', 2, 30] }),
  x('trident-of-fish-command', 'Tridente de mando sobre peces', 'Trident of Fish Command', 'srd', 'W', 'PC', 1, '3 cargas (recupera 1d3 al amanecer): Dominar Bestia sobre una bestia nadadora.', { c: ['1A', 3, 'DL'], comp: 'arma' }),
  x('universal-solvent', 'Disolvente universal', 'Universal Solvent', 'srd', 'M', 'L', 0, 'Deshace cualquier adhesivo, incluso el Pegamento soberano.', { c: ['1A', 1, 'C'] }),
  x('vicious-weapon', 'Arma despiadada', 'Vicious Weapon', 'srd', 'W', 'R', 0, '2d6 de daño extra a cualquier criatura que impacte.', { comp: 'arma' }),
  x('vorpal-sword', 'Espada vorpalina', 'Vorpal Sword', 'srd', 'W', 'L', 1, 'Arma +3 que ignora resistencia al cortante; con un 20 puede decapitar.', { arma: 3, comp: 'arma' }),
  x('wand-of-binding', 'Varita de atadura', 'Wand of Binding', 'srd', 'Vi', 'R', 1, '7 cargas: Inmovilizar Monstruo o Inmovilizar Persona (CD 17); Reacción para escapar de ataduras.', { c: ['1A', 7, 'DL'] }),
  x('wand-of-enemy-detection', 'Varita detectora de enemigos', 'Wand of Enemy Detection', 'srd', 'Vi', 'R', 1, '7 cargas: durante 1 minuto sabes dónde está el enemigo más cercano a 60 pies.', { c: ['1A', 7, 'DL'] }),
  x('wand-of-fear', 'Varita del miedo', 'Wand of Fear', 'srd', 'Vi', 'R', 1, '7 cargas: Orden («huye» o «arrodíllate») o Miedo (CD 15).', { c: ['1A', 7, 'DL'] }),
  x('wand-of-fireballs', 'Varita de bolas de fuego', 'Wand of Fireballs', 'srd', 'Vi', 'R', 'lanzador', '7 cargas: Bola de Fuego (CD 15) gastando hasta 3 cargas (+1 nivel por carga extra).', { c: ['1A', 7, 'DL'] }),
  x('wand-of-lightning-bolts', 'Varita de relámpagos', 'Wand of Lightning Bolts', 'srd', 'Vi', 'R', 'lanzador', '7 cargas: Relámpago (CD 15) gastando hasta 3 cargas.', { c: ['1A', 7, 'DL'] }),
  x('wand-of-magic-detection', 'Varita detectora de magia', 'Wand of Magic Detection', 'srd', 'Vi', 'PC', 0, '3 cargas (recupera 1d3 al amanecer): Detectar Magia.', { c: ['1A', 3, 'DL'] }),
  x('wand-of-magic-missiles', 'Varita de proyectiles mágicos', 'Wand of Magic Missiles', 'srd', 'Vi', 'PC', 0, '7 cargas: Proyectil Mágico gastando hasta 3 cargas (+1 nivel por carga extra).', { c: ['1A', 7, 'DL'] }),
  x('wand-of-paralysis', 'Varita de parálisis', 'Wand of Paralysis', 'srd', 'Vi', 'R', 'lanzador', '7 cargas: rayo a 60 pies, CON CD 15 o Paralizado 1 minuto.', { c: ['1A', 7, 'DL'] }),
  x('wand-of-polymorph', 'Varita de polimorfar', 'Wand of Polymorph', 'srd', 'Vi', 'MR', 'lanzador', '7 cargas: Polimorfar (CD 15).', { c: ['1A', 7, 'DL'] }),
  x('wand-of-secrets', 'Varita de secretos', 'Wand of Secrets', 'srd', 'Vi', 'PC', 0, '3 cargas (recupera 1d3 al amanecer): revela puertas secretas y trampas a 60 pies.', { c: ['1A', 3, 'DL'] }),
  x('wand-of-the-war-mage-1', 'Varita del mago de guerra +1', 'Wand of the War Mage, +1', 'srd', 'Vi', 'PC', 'lanzador', '+1 a las tiradas de ataque de conjuro (no a la CD) e ignoras la media cobertura con ellas.', { atq: 1 }),
  x('wand-of-the-war-mage-2', 'Varita del mago de guerra +2', 'Wand of the War Mage, +2', 'srd', 'Vi', 'R', 'lanzador', '+2 a las tiradas de ataque de conjuro (no a la CD) e ignoras la media cobertura con ellas.', { atq: 2 }),
  x('wand-of-the-war-mage-3', 'Varita del mago de guerra +3', 'Wand of the War Mage, +3', 'srd', 'Vi', 'MR', 'lanzador', '+3 a las tiradas de ataque de conjuro (no a la CD) e ignoras la media cobertura con ellas.', { atq: 3 }),
  x('wand-of-web', 'Varita de telaraña', 'Wand of Web', 'srd', 'Vi', 'PC', 'lanzador', '7 cargas: Telaraña (CD 13).', { c: ['1A', 7, 'DL'] }),
  x('wand-of-wonder', 'Varita de las maravillas', 'Wand of Wonder', 'srd', 'Vi', 'R', 1, '7 cargas: cada uso tira en una tabla de efectos imprevisibles.', { c: ['1A', 7, 'DL'] }),
  x('weapon-1', 'Arma +1', 'Weapon, +1', 'srd', 'W', 'PC', 0, '+1 al ataque y al daño.', { arma: 1, comp: 'arma' }),
  x('weapon-2', 'Arma +2', 'Weapon, +2', 'srd', 'W', 'R', 0, '+2 al ataque y al daño.', { arma: 2, comp: 'arma' }),
  x('weapon-3', 'Arma +3', 'Weapon, +3', 'srd', 'W', 'MR', 0, '+3 al ataque y al daño.', { arma: 3, comp: 'arma' }),
  x('weapon-of-warning', 'Arma de alerta', 'Weapon of Warning', 'srd', 'W', 'PC', 1, 'Tú y tus aliados a 30 pies tenéis Ventaja en Iniciativa y no podéis ser sorprendidos; os despierta si hay peligro.', { comp: 'arma' }),
  x('well-of-many-worlds', 'Pozo de los muchos mundos', 'Well of Many Worlds', 'srd', 'M', 'L', 0, 'Tela que abre un portal a otro mundo al azar.', { c: ['1A', null] }),
  x('wind-fan', 'Abanico del viento', 'Wind Fan', 'srd', 'M', 'PC', 0, 'Lanzas Ráfaga de Viento (CD 13); cada uso extra antes del amanecer puede romperlo (20 %).', { c: ['1A', 1, 'DL'] }),
  x('winged-boots', 'Botas aladas', 'Winged Boots', 'srd', 'M', 'PC', 1, '4 cargas (recupera 1d4 al amanecer): 1 carga para volar 1 hora con velocidad de vuelo igual a tu Velocidad.', { c: ['1A', 4, 'DL'], vuela: 1 }),
  x('wings-of-flying', 'Alas de vuelo', 'Wings of Flying', 'srd', 'M', 'R', 1, 'Acción de Magia: la capa se vuelve alas con vuelo 60 pies durante 1 hora; luego 1d12 horas de espera.', { c: ['1A', 1, 'X'], vuela: 1 }),
];

// Cargas que vuelven en parte al amanecer (las demás vuelven todas). Leído de cada objeto en su libro.
const RECARGA = {
  'cube-of-force': '1d6', 'cubic-gate': '1d3', 'gem-of-seeing': '1d3', 'hammer-of-thunderbolts': '1d4+1', 'helm-of-teleportation': '1d3', 'mace-of-terror': '1d3',
  'medallion-of-thoughts': '1d4', 'pipes-of-haunting': '1d3', 'pipes-of-the-sewers': '1d3', 'ring-of-animal-influence': '1d3', 'ring-of-evasion': '1d3',
  'ring-of-shooting-stars': '1d6', 'ring-of-the-ram': '1d3', 'robe-of-scintillating-colors': '1d3', 'robe-of-stars': '1d6', 'staff-of-charming': '1d8+2', 'staff-of-fire': '1d6+4',
  'staff-of-frost': '1d6+4', 'staff-of-healing': '1d6+4', 'staff-of-power': '2d8+4', 'staff-of-striking': '1d6+4', 'staff-of-swarming-insects': '1d6+4',
  'staff-of-the-magi': '4d6+2', 'staff-of-the-woodlands': '1d6', 'staff-of-withering': '1d3', 'trident-of-fish-command': '1d3', 'wand-of-binding': '1d6+1',
  'wand-of-enemy-detection': '1d6+1', 'wand-of-fear': '1d6+1', 'wand-of-fireballs': '1d6+1', 'wand-of-lightning-bolts': '1d6+1', 'wand-of-magic-detection': '1d3',
  'wand-of-magic-missiles': '1d6+1', 'wand-of-paralysis': '1d6+1', 'wand-of-polymorph': '1d6+1', 'wand-of-secrets': '1d3', 'wand-of-web': '1d6+1',
  'wand-of-wonder': '1d6+1', 'winged-boots': '1d4',
  // Libros del club
  'mask-of-changed-appearance': '1d3', 'mythallar-cloak': '1d10', 'dazzling-weapon': '1d4', 'mindsharpener': '1d4', 'repulsion-shield': '1d4',
  'blood-amulet': '1d3', 'martialists-quarterstaff': '1d4', 'prismatic-rune': '1d6', 'wand-of-freshness': '1d4+1', 'wand-of-slumber': '1d6+1',
  'life-staff-of-the-web-lair': '1d6+2', 'vithrak': '1d3',
};
// Lo que el objeto hace solo mientras funciona (sin sintonía o sintonizado): se suma a la ficha y al modo mazo.
//  res/inm: resistencia e inmunidad a daños · inmCond: condiciones · vent: Ventaja en habilidades · ventSi: Ventaja con
//  una condición · ventIni: Ventaja en Iniciativa · prueba: + a todas las pruebas de característica · hab: + a una habilidad ·
//  vision: Visión en la oscuridad (visionSuma: +N si ya tienes) · sentido: [nombre, pies] · vel: { nadar|trepar|volar: n|'igual' } ·
//  velMin: Velocidad mínima · caBase: CA base sin armadura (+DES) · prof: + al bonificador de competencia · sinArmas: + a los golpes sin armas ·
//  idioma · cuando: 'escudo' si solo vale embrazado
const EFECTOS = {
  'boots-of-elvenkind': { vent: ['Sigilo'] }, 'cloak-of-elvenkind': { vent: ['Sigilo'] }, 'cloak-of-the-bat': { vent: ['Sigilo'] },
  'helm-of-awareness': { ventIni: 1 }, 'ioun-stone-awareness': { ventIni: 1, vent: ['Percepción'] }, 'rod-of-alertness': { ventIni: 1, vent: ['Percepción'] },
  'weapon-of-warning': { ventIni: 1 }, 'eyes-of-the-eagle': { ventSi: [['Percepción', 'basada en la vista']] }, 'eyes-of-minute-seeing': { ventSi: [['Investigación', 'de algo a 1 pie o menos']] },
  'robe-of-eyes': { ventSi: [['Percepción', 'basada en la vista']], vision: 120, sentido: ['Ves lo invisible y lo etéreo', 120] },
  'stone-of-good-luck': { prueba: 1 }, 'gloves-of-swimming-and-climbing': { vel: { trepar: 'igual', nadar: 'igual' }, habSi: [['Atletismo', 5, 'para trepar o nadar']] },
  'goggles-of-night': { vision: 60, visionSuma: 60 }, 'belt-of-dwarvenkind': { vision: 60, res: ['veneno'], idioma: 'Enano' },
  'boots-of-the-winterlands': { res: ['frío'] }, 'brooch-of-shielding': { res: ['fuerza'] }, 'cloak-of-arachnida': { res: ['veneno'], vel: { trepar: 'igual' } },
  'cloak-of-the-manta-ray': { vel: { nadar: 60 } }, 'ring-of-swimming': { vel: { nadar: 40 } }, 'slippers-of-spider-climbing': { vel: { trepar: 'igual' } },
  'boots-of-striding-and-springing': { velMin: 30 }, 'periapt-of-proof-against-poison': { inm: ['veneno'], inmCond: ['Envenenado'] },
  'frost-brand': { res: ['fuego'] }, 'staff-of-fire': { res: ['fuego'] }, 'staff-of-frost': { res: ['frío'] }, 'helm-of-brilliance': { res: ['fuego'] },
  'armor-of-invulnerability': { res: ['contundente', 'cortante', 'perforante'] }, 'robe-of-the-archmagi': { caBase: 15 }, 'ioun-stone-mastery': { prof: 1 },
  'demon-armor': { idioma: 'Abisal' }, 'wave': { ventIni: 1 },
  // Armas: daño extra en cada impacto [dados, tipo ('' = el del arma), cuándo ('' = siempre)]
  'flame-tongue': { dano: ['2d6', 'fuego', 'con la hoja encendida'] }, 'frost-brand': { dano: ['1d6', 'frío', ''], res: ['fuego'] },
  'vicious-weapon': { dano: ['2d6', '', ''] }, 'dragon-slayer': { dano: ['3d6', '', 'contra Dragones'] }, 'giant-slayer': { dano: ['2d6', '', 'contra Gigantes'] },
  'mace-of-disruption': { dano: ['2d6', 'radiante', 'contra Infernales y No muertos'] }, 'holy-avenger': { dano: ['2d10', 'radiante', 'contra Infernales y No muertos'] },
  'sword-of-wounding': { dano: ['2d6', 'necrótico', ''] }, 'oathbow': { dano: ['3d6', 'perforante', 'contra tu enemigo jurado'] },
  'executioners-axe': { dano: ['2d6', 'cortante', 'contra Humanoides'] }, 'lute-of-thunderous-thumping': { dano: ['2d8', 'trueno', ''] },
  'dwarven-thrower': { dano: ['1d8', 'fuerza', 'lanzado (2d8 contra Gigantes)'] }, 'thunderous-greatclub': { dano: ['1d8', 'trueno', ''] },
  'sun-blade': { dano: ['1d8', 'radiante', 'contra No muertos'] }, 'shadowfang': { dano: ['2d6', 'necrótico', 'bajo el cielo nocturno'] },
  'grave-reaper': { dano: ['2d8', 'necrótico', ''] }, 'mace-of-smiting': { dano: ['2', '', 'contra Constructos (+2 más)'] },
  // Brazales de arquería: competencia con arcos y +2 al daño con ellos
  'bracers-of-archery': { armas: { ids: ['arco-largo', 'arco-corto'], prof: true, dano: 2 } },
  // Resistencia del tipo que fija el DM: se elige en el Baúl
  'armor-of-resistance': { resElige: 'todos' }, 'ring-of-resistance': { resElige: 'todos' }, 'potion-of-resistance': { resElige: 'todos' },
  'dragon-scale-mail': { resElige: ['ácido', 'frío', 'fuego', 'relámpago', 'veneno'] }, 'armor-of-vulnerability': { resElige: ['contundente', 'cortante', 'perforante'] },
};
// Tiradas de lo que lanzan o hacen los objetos (botón de dados en su carta). {cd}, {atq} y {mod} son los de tus
// conjuros (bastones que usan «tu CD»); {profSab} = competencia + SAB (Bastón de la víbora).
//  hit: '+7' | 'salv. DES CD 15' | 'sin tirada' · dmg o op: [[etiqueta, dados], …] (cargas o conjuros) · veces · cura
const TIRADAS = {
  'wand-of-fireballs': { n: 'Bola de Fuego', hit: 'salv. DES CD 15', tipo: 'fuego', op: [['1 carga (nv 3)', '8d6'], ['2 cargas (nv 4)', '9d6'], ['3 cargas (nv 5)', '10d6']] },
  'wand-of-lightning-bolts': { n: 'Relámpago', hit: 'salv. DES CD 15', tipo: 'relámpago', op: [['1 carga (nv 3)', '8d6'], ['2 cargas (nv 4)', '9d6'], ['3 cargas (nv 5)', '10d6']] },
  'wand-of-magic-missiles': { n: 'Proyectil Mágico', hit: 'sin tirada', tipo: 'fuerza', op: [['1 carga: 3 dardos', '3d4+3'], ['2 cargas: 4 dardos', '4d4+4'], ['3 cargas: 5 dardos', '5d4+5']] },
  'necklace-of-fireballs': { n: 'Bola de Fuego', hit: 'salv. DES CD 15', tipo: 'fuego', op: [['1 cuenta', '8d6'], ['2 cuentas', '9d6'], ['3 cuentas', '10d6'], ['4 cuentas', '11d6']] },
  'horn-of-blasting': { n: 'Estruendo', hit: 'salv. CON CD 15', tipo: 'trueno', dmg: '5d6' },
  'circlet-of-blasting': { n: 'Rayo Abrasador', hit: '+5', tipo: 'fuego', dmg: '2d6', veces: 3 },
  'bead-of-force': { n: 'Cuenta de fuerza', hit: 'salv. DES CD 15', tipo: 'fuerza', dmg: '5d4' },
  'javelin-of-lightning': { n: 'Rayo de la jabalina', hit: 'salv. DES CD 13', tipo: 'relámpago', dmg: '4d6' },
  'ring-of-the-ram': { n: 'Carnero espectral', hit: '+7', tipo: 'fuerza', op: [['1 carga', '2d10'], ['2 cargas', '4d10'], ['3 cargas', '6d10']] },
  'staff-of-fire': { n: 'Conjuros del bastón', hit: 'salv. DES CD {cd}', tipo: 'fuego', op: [['Manos Ardientes (1 carga)', '3d6'], ['Bola de Fuego (3 cargas)', '8d6'], ['Muro de Fuego (4 cargas)', '5d8']] },
  'staff-of-frost': { n: 'Cono de Frío (5 cargas)', hit: 'salv. CON CD {cd}', tipo: 'frío', dmg: '8d8' },
  'staff-of-healing': { n: 'Curar Heridas', hit: 'sin tirada', cura: 1, op: [['1 carga (nv 1)', '2d8+{mod}'], ['2 cargas (nv 2)', '4d8+{mod}'], ['3 cargas (nv 3)', '6d8+{mod}'], ['4 cargas (nv 4)', '8d8+{mod}'], ['Curación en Masa (5 cargas)', '5d8+{mod}']] },
  'periapt-of-health': { n: 'Curarte', hit: 'sin tirada', cura: 1, dmg: '2d4+2' },
  'tentacle-rod': { n: 'Tentáculos', hit: '+9', tipo: 'psíquico', dmg: '1d6', veces: 3 },
  'staff-of-the-adder': { n: 'Mordisco de víbora', hit: '+{profSab}', tipo: 'perforante + 3d6 veneno', dmg: '1d6+3d6' },
  'potion-of-fire-breath': { n: 'Aliento de fuego', hit: 'salv. DES CD 13', tipo: 'fuego', dmg: '4d6' },
  'blood-amulet': { n: 'Amuleto de sangre (se suma)', hit: 'sin tirada', tipo: 'necrótico', dmg: '2d10' },
  'staff-of-withering': { n: 'Marchitar (al impactar)', hit: 'salv. CON CD 15', tipo: 'necrótico', dmg: '2d10' },
  'dagger-of-venom': { n: 'Veneno de la daga', hit: 'salv. CON CD 15', tipo: 'veneno', dmg: '2d10' },
  'wand-of-teeth': { n: 'Dientes espectrales', hit: 'salv. DES CD 15', tipo: 'perforante', op: [['1 carga', '1d8'], ['2 cargas', '2d8'], ['3 cargas', '3d8']] },
  'keoghtoms-ointment': { n: 'Una dosis', hit: 'sin tirada', cura: 1, dmg: '2d8+2' },
};
// Lo que deja una poción al beberla (efecto activo en el modo mazo): PG temporales, CA, velocidad, Ventajas,
// resistencias, PG máximos… y líneas para recordar. resElige: la resistencia es la del tipo elegido en el Baúl.
const TODO_DANO = ['ácido', 'contundente', 'cortante', 'frío', 'fuego', 'fuerza', 'necrótico', 'perforante', 'psíquico', 'radiante', 'relámpago', 'trueno', 'veneno'];
const BEBER = {
  'potion-of-heroism': { temp: 10, dur: '1 hora', lineas: ['<b>Bendecir</b>: +1d4 a tus ataques y salvaciones (sin Concentración)'] },
  'potion-of-speed': { ca: 2, ventSalv: ['DES'], velDoble: 1, dur: '1 min', lineas: ['<b>Acelerar</b>: +2 a la CA, Ventaja en salvaciones de DES y Velocidad doble (ya sumados)', 'Una acción extra por turno: Atacar (un ataque), Correr, Destrabarse, Esconderse o Usar un objeto'] },
  'potion-of-resistance': { resElige: 1, dur: '1 hora' },
  'potion-of-invulnerability': { resist: TODO_DANO, dur: '1 min', lineas: ['Resistencia a todo el daño (ya sumada)'] },
  'flask-of-the-titans': { hpMax: 30, dur: '1 hora', lineas: ['+30 a tus PG máximos y actuales (ya sumados)'] },
  'potion-of-growth': { ventPrueba: ['FUE'], ventSalv: ['FUE'], dur: '10 min', lineas: ['<b>Agrandar</b>: Ventaja en pruebas y salvaciones de FUE (ya marcada), +1d4 al daño con armas, una categoría de tamaño más'] },
  'potion-of-giant-strength': { dur: '1 hora', lineas: ['Tu Fuerza pasa a la del gigante (21 a 29): ajusta a mano ataques y pruebas'] },
  'potion-of-vitality': { sinCansancio: 1, dur: '24 horas', lineas: ['Sin Cansancio ni Envenenado; cada Dado de Golpe que gastes cura el máximo'] },
  'potion-of-fire-breath': { dur: '1 hora', lineas: ['Acción adicional: aliento de fuego (la tirada está en la carta), hasta tres veces'] },
  'potion-of-flying': { dur: '1 hora', lineas: ['Velocidad de vuelo igual a tu Velocidad; puedes flotar'] },
  'potion-of-climbing': { dur: '1 hora', ventPrueba: [], lineas: ['Velocidad de trepar igual a tu Velocidad y Ventaja en Atletismo para trepar'] },
  'potion-of-invisibility': { dur: '1 hora', lineas: ['Invisible; termina si atacas, haces daño o lanzas un conjuro'] },
  'potion-of-greater-invisibility': { dur: '1 hora', lineas: ['Invisible durante toda la hora'] },
  'potion-of-pugilism': { dur: '10 min', lineas: ['Tus golpes sin armas hacen 1d6 de fuerza extra'] },
  'potion-of-water-breathing': { dur: '24 horas', lineas: ['Respiras bajo el agua'] },
  'potion-of-diminution': { dur: '1d4 horas', lineas: ['<b>Reducir</b>: Desventaja en pruebas y salvaciones de FUE, −1d4 al daño con armas, una categoría de tamaño menos'] },
  'potion-of-gaseous-form': { dur: '1 hora', lineas: ['<b>Forma Gaseosa</b>: vuelo 10 pies, resistencia al daño no mágico, sin atacar ni lanzar conjuros'] },
  'potion-of-mind-reading': { dur: '10 min', lineas: ['<b>Detectar Pensamientos</b> (CD 13) sin Concentración'] },
  'potion-of-clairvoyance': { dur: '10 min', lineas: ['<b>Clarividencia</b> sin Concentración'] },
  'potion-of-comprehension': { dur: '1 hora', lineas: ['<b>Comprensión Idiomática</b>'] },
  'potion-of-dragons-breath': { dur: '1 min', lineas: ['<b>Aliento de Dragón</b> (CD 13) sin Concentración'] },
  'potion-of-tirelessness': { dur: '24 horas', lineas: ['No necesitas dormir ni te pueden dormir; descanso largo de 4 horas'] },
  'trolls-blood-elixir': { dur: '1 min', lineas: ['Recuperas PG al empezar cada turno si tienes al menos 1 PG (2, 4, 6 u 8 según la rareza)'] },
};
OBJETOS_MAGICOS.forEach((o) => {
  if (BEBER[o.id]) o.bebe = BEBER[o.id];
  if (TIRADAS[o.id]) o.tir = TIRADAS[o.id];
  if (RECARGA[o.id] && o.c && !o.c[3]) o.c = [o.c[0], o.c[1], o.c[2] || 'DL', RECARGA[o.id]];
  if (EFECTOS[o.id]) o.ef = { ...(o.ef || {}), ...EFECTOS[o.id] };
});

const POR_ID = new Map(OBJETOS_MAGICOS.map((o) => [o.id, o]));
export const TIPOS_DANO = ['ácido', 'contundente', 'cortante', 'frío', 'fuego', 'fuerza', 'necrótico', 'perforante', 'psíquico', 'radiante', 'relámpago', 'trueno', 'veneno'];
export const objetoCatalogo = (id) => (id ? POR_ID.get(id) || null : null);

const sinTildes = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Buscar por nombre (español o inglés), sin tildes. */
export function buscarObjetos(q, max = 12) {
  const t = sinTildes(q).trim();
  if (t.length < 2) return [];
  const sc = (o) => {
    const a = sinTildes(o.nombre); const b = sinTildes(o.en);
    if (a.startsWith(t) || b.startsWith(t)) return 0;
    if (a.includes(t) || b.includes(t)) return 1;
    return 9;
  };
  return OBJETOS_MAGICOS.map((o) => [sc(o), o]).filter(([s]) => s < 9).sort((p, q2) => p[0] - q2[0] || p[1].nombre.localeCompare(q2[1].nombre)).slice(0, max).map(([, o]) => o);
}

// ---------- Sintonía por clase
const CLASES_TXT = { bardo: 'Bardo', clerigo: 'Clérigo', druida: 'Druida', paladin: 'Paladín', hechicero: 'Hechicero', brujo: 'Brujo', mago: 'Mago', explorador: 'Explorador', guerrero: 'Guerrero', picaro: 'Pícaro', monje: 'Monje', barbaro: 'Bárbaro' };
/** «Bardo, Clérigo o Druida» · «un lanzador de conjuros» · «un enano». */
export function textoSintonia(sint) {
  if (!sint) return '';
  if (sint === 1 || sint === true) return 'Requiere sintonía';
  if (sint === 'lanzador') return 'Requiere sintonía de un lanzador de conjuros';
  if (sint === 'enano') return 'Requiere sintonía de un enano';
  const l = String(sint).split('|').map((c) => CLASES_TXT[c] || c);
  return `Requiere sintonía de ${l.length > 1 ? `${l.slice(0, -1).join(', ')} o ${l[l.length - 1]}` : l[0]}`;
}
/**
 * ¿Puede este personaje sintonizarse? quien: { clases: ['mago', …], lanzador: bool, especie: 'enano' }.
 * Devuelve '' si puede, o el motivo si no.
 */
export function motivoSinSintonia(sint, quien = {}) {
  if (!sint || sint === 1 || sint === true) return '';
  if (sint === 'lanzador') return quien.lanzador ? '' : 'Solo se sintoniza quien lanza conjuros.';
  if (sint === 'enano') return /enan|dwarf/i.test(quien.especie || '') ? '' : 'Solo se sintoniza un enano.';
  const ok = String(sint).split('|').some((c) => (quien.clases || []).includes(c));
  return ok ? '' : `${textoSintonia(sint).replace('Requiere sintonía de ', 'Solo se sintoniza ')}.`;
}

// ---------- Liga T3 (guía de la temporada 3)
// Vetados del todo y restricciones de los objetos de inicio (diapositivas 8 y 11). El nombre puede ser inglés o
// español y se compara sin tildes, para avisar también de objetos escritos a mano.
const VETOS_LIGA = [/enspelled|encantad[ao] \(enspelled\)/, /goblin jumper (cables|ropes)|cables de arranque goblin/, /repeating ?shot|disparo repetidor/, /spiked shield|escudo con pinchos|escudo de pinchos/];
const INICIO_NOMBRES = [/deck of many things|baraja de (muchas cosas|las maravillas)|mysterious deck|baraja misteriosa/, /instrument of the bards|instrumento de los bardos/, /robe of useful items|tunica de objetos utiles/, /adamantin|mithral/];

/**
 * Lo que dice la Liga de un objeto (del catálogo o escrito a mano: { nombre, rareza, bonos, car, vuela }).
 * { veto, inicio: 'si'|'no'|'restringido', motivo, notas[] }
 */
export function ligaObjeto(o) {
  const cat = o?.cat ? objetoCatalogo(o.cat) : o?.libro ? o : null;
  const nombre = sinTildes(`${o?.nombre || ''} ${cat?.en || ''} ${cat?.nombre || ''}`);
  const rareza = cat?.rareza || o?.rareza || '';
  const veto = !!cat?.veto || VETOS_LIGA.some((r) => r.test(nombre));
  const notas = [];
  if (veto) return { veto: true, inicio: 'no', motivo: 'Vetado en la Liga (guía T3, «Banneos»).', notas };
  const ca = Number(cat?.ca ?? o?.bonos?.ca) || 0;
  const car = cat?.car || (o?.car?.ab ? [o.car.ab] : null);
  const vuela = !!(cat?.vuela || o?.vuela);
  const mineral = !!cat?.mineral || INICIO_NOMBRES[3].test(nombre);
  let inicio = rareza === 'C' ? 'si' : rareza === 'PC' ? 'si' : 'no';
  let motivo = rareza === 'C' ? 'Puede ser tu objeto común del Rango II.' : rareza === 'PC' ? 'Puede ser tu objeto poco común de los Rangos VII o IX.' : rareza ? 'Solo como botín: de inicio solo se eligen objetos comunes o poco comunes.' : '';
  const restr = [];
  if (ca) restr.push('mejora la CA');
  if (car) restr.push('sube una característica o la lleva a 19');
  if (vuela) restr.push('da velocidad de vuelo');
  if (mineral) restr.push('es de un mineral especial');
  if (cat?.noInicio || INICIO_NOMBRES.slice(0, 3).some((r) => r.test(nombre))) restr.push('está en la lista de restringidos');
  if (restr.length && rareza !== 'C' && inicio === 'si') { inicio = 'restringido'; motivo = `No vale como objeto de inicio: ${restr.join(', ')}.`; }
  if (restr.length && rareza !== 'C' && inicio === 'no' && rareza) motivo = `Solo como botín (${restr.join(', ')}).`;
  if (cat?.tienda) notas.push('Se compra en la tienda del Café (objeto del PHB).');
  if (cat?.comp) notas.push(cat.comp === 'escudo' ? 'Regla de la casa: necesitas competencia con escudos para usar su magia.' : cat.comp === 'armadura' ? 'Regla de la casa: necesitas competencia con esa armadura para usar su magia.' : 'Regla de la casa: necesitas competencia con esa arma para usar su magia.');
  if (cat?.libro === 'wow') notas.push('Libro de WoW: la Liga no permite fabricarlo; solo llega como botín.');
  if (cat?.libro === 'aif' || cat?.libro === 'nf') notas.push('Libro del DM: llega como botín.');
  if (cat?.tipo === 'Po') notas.push('Regla de la casa: beberla tú es Acción adicional; dársela a otro, Acción. Solo una poción activa a la vez.');
  return { veto: false, inicio, motivo, notas };
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\equipo.js
// Equipo del Player's Handbook 2024 para la mochila: objetos con su peso (lb) y precio, paquetes con su contenido,
// peso de armas y armaduras, y el equipo inicial de cada clase y trasfondo (opciones A, B y C del libro).
// Munición, aceite, raciones, antorchas y hojas van por unidad, para poder gastarlas de a una.

// cat: equipo · consumible · municion · foco · ropa · paquete · herramienta · artesano · instrumento · juego · arma
const o = (id, name, en, peso, precio, cat = 'equipo', extra = {}) => ({ id, name, en, peso, precio, cat, ...extra });

export const OBJETOS = [
  // ---------- Equipo de aventura
  o('acido', 'Ácido (vial)', 'Acid', 1, '25 po', 'consumible'),
  o('fuego-alquimista', 'Fuego de alquimista', "Alchemist's Fire", 1, '50 po', 'consumible'),
  o('antitoxina', 'Antitoxina', 'Antitoxin', 0, '50 po', 'consumible'),
  o('mochila', 'Mochila', 'Backpack', 5, '2 po'),
  o('bolas-rodamiento', 'Bolas de rodamiento (bolsa)', 'Ball Bearings', 2, '1 po'),
  o('barril', 'Barril', 'Barrel', 70, '2 po'),
  o('cesta', 'Cesta', 'Basket', 2, '4 pa'),
  o('petate', 'Petate', 'Bedroll', 7, '1 po'),
  o('campana', 'Campana', 'Bell', 0, '1 po'),
  o('manta', 'Manta', 'Blanket', 3, '5 pa'),
  o('polipasto', 'Polipasto', 'Block and Tackle', 5, '1 po'),
  o('libro', 'Libro', 'Book', 5, '25 po'),
  o('libro-conjuros', 'Libro de conjuros', 'Spellbook', 3, '50 po'),
  o('botella', 'Botella de cristal', 'Bottle, Glass', 2, '2 po'),
  o('cubo', 'Cubo', 'Bucket', 2, '5 pc'),
  o('abrojos', 'Abrojos (bolsa)', 'Caltrops', 2, '1 po'),
  o('vela', 'Vela', 'Candle', 0, '1 pc', 'consumible'),
  o('estuche-virotes', 'Estuche de virotes', 'Case, Crossbow Bolt', 1, '1 po'),
  o('estuche-mapas', 'Estuche para mapas o pergaminos', 'Case, Map or Scroll', 1, '1 po'),
  o('cadena', 'Cadena (10 pies)', 'Chain', 10, '5 po'),
  o('cofre', 'Cofre', 'Chest', 25, '5 po'),
  o('equipo-escalada', 'Equipo de escalada', "Climber's Kit", 12, '25 po'),
  o('bolsa-componentes', 'Bolsa de componentes', 'Component Pouch', 2, '25 po', 'foco'),
  o('palanca', 'Palanca', 'Crowbar', 5, '2 po'),
  o('frasco', 'Frasco', 'Flask', 1, '2 pc'),
  o('garfio', 'Garfio', 'Grappling Hook', 4, '5 po'),
  o('kit-sanador', 'Kit de sanador', "Healer's Kit", 3, '5 po'),
  o('agua-bendita', 'Agua bendita (frasco)', 'Holy Water', 1, '25 po', 'consumible'),
  o('trampa-caza', 'Trampa de caza', 'Hunting Trap', 25, '5 po'),
  o('tinta', 'Tinta (frasco)', 'Ink', 0, '10 po'),
  o('pluma', 'Pluma', 'Ink Pen', 0, '2 pc'),
  o('jarra', 'Jarra', 'Jug', 4, '2 pc'),
  o('escalera', 'Escalera (10 pies)', 'Ladder', 25, '1 pa'),
  o('lampara', 'Lámpara', 'Lamp', 1, '5 pa'),
  o('linterna-sorda', 'Linterna sorda', 'Lantern, Bullseye', 2, '10 po'),
  o('linterna-capucha', 'Linterna con capucha', 'Lantern, Hooded', 2, '5 po'),
  o('cerradura', 'Cerradura', 'Lock', 1, '10 po'),
  o('lupa', 'Lupa', 'Magnifying Glass', 0, '100 po'),
  o('grilletes', 'Grilletes', 'Manacles', 6, '2 po'),
  o('mapa', 'Mapa', 'Map', 0, '1 po'),
  o('espejo', 'Espejo', 'Mirror', 0.5, '5 po'),
  o('red', 'Red', 'Net', 3, '1 po'),
  o('aceite', 'Aceite (frasco)', 'Oil', 1, '1 pa', 'consumible'),
  o('papel', 'Papel (hoja)', 'Paper', 0, '2 pa', 'consumible'),
  o('pergamino', 'Pergamino (hoja)', 'Parchment', 0, '1 pa', 'consumible'),
  o('perfume', 'Perfume', 'Perfume', 0, '5 po'),
  o('veneno', 'Veneno básico (vial)', 'Poison, Basic', 0, '100 po', 'consumible'),
  o('pertiga', 'Pértiga (10 pies)', 'Pole', 7, '5 pc'),
  o('olla', 'Olla de hierro', 'Pot, Iron', 10, '2 po'),
  o('pocion-curacion', 'Poción de curación', 'Potion of Healing', 0.5, '50 po', 'consumible'),
  o('bolsa', 'Bolsa', 'Pouch', 1, '5 pa'),
  o('carcaj', 'Carcaj', 'Quiver', 1, '1 po'),
  o('ariete', 'Ariete portátil', 'Ram, Portable', 35, '4 po'),
  o('raciones', 'Raciones (1 día)', 'Rations', 2, '5 pa', 'consumible'),
  o('tunica', 'Túnica', 'Robe', 4, '1 po', 'ropa'),
  o('cuerda', 'Cuerda (50 pies)', 'Rope', 5, '1 po'),
  o('saco', 'Saco', 'Sack', 0.5, '1 pc'),
  o('pala', 'Pala', 'Shovel', 5, '2 po'),
  o('silbato', 'Silbato de señales', 'Signal Whistle', 0, '5 pc'),
  o('pergamino-truco', 'Pergamino de conjuro (truco)', 'Spell Scroll (Cantrip)', 0, '30 po', 'consumible'),
  o('pergamino-nv1', 'Pergamino de conjuro (nivel 1)', 'Spell Scroll (Level 1)', 0, '50 po', 'consumible'),
  o('clavos', 'Clavos de hierro (10)', 'Spikes, Iron', 5, '1 po'),
  o('catalejo', 'Catalejo', 'Spyglass', 1, '1.000 po'),
  o('cordel', 'Cordel (10 pies)', 'String', 0, '1 pa'),
  o('tienda', 'Tienda (2 personas)', 'Tent', 20, '2 po'),
  o('yesquero', 'Yesquero', 'Tinderbox', 1, '5 pa'),
  o('antorcha', 'Antorcha', 'Torch', 1, '1 pc', 'consumible'),
  o('vial', 'Vial', 'Vial', 0, '1 po'),
  o('odre', 'Odre (lleno)', 'Waterskin', 5, '2 pa'),
  // ---------- Ropa
  o('ropa-fina', 'Ropa fina', 'Clothes, Fine', 6, '15 po', 'ropa'),
  o('ropa-viaje', 'Ropa de viaje', "Clothes, Traveler's", 4, '2 po', 'ropa'),
  o('disfraz', 'Disfraz', 'Costume', 4, '5 po', 'ropa'),
  // ---------- Munición (por unidad)
  o('flecha', 'Flecha', 'Arrow', 0.05, '1 po / 20', 'municion'),
  o('virote', 'Virote', 'Bolt', 0.075, '1 po / 20', 'municion'),
  o('bala-honda', 'Bala de honda', 'Sling Bullet', 0.075, '4 pc / 20', 'municion'),
  o('aguja', 'Aguja de cerbatana', 'Needle', 0.02, '1 po / 50', 'municion'),
  o('bala-fuego', 'Bala de arma de fuego', 'Firearm Bullet', 0.2, '3 po / 10', 'municion'),
  // ---------- Canalizadores
  o('cristal', 'Cristal (canalizador arcano)', 'Crystal', 1, '10 po', 'foco'),
  o('orbe', 'Orbe (canalizador arcano)', 'Orb', 3, '20 po', 'foco'),
  o('vara', 'Vara (canalizador arcano)', 'Rod', 2, '10 po', 'foco'),
  o('baston-arcano', 'Bastón (canalizador arcano)', 'Staff', 4, '5 po', 'foco'),
  o('varita', 'Varita (canalizador arcano)', 'Wand', 1, '10 po', 'foco'),
  o('muerdago', 'Ramita de muérdago (canalizador druídico)', 'Sprig of Mistletoe', 0, '1 po', 'foco'),
  o('baston-madera', 'Bastón de madera (canalizador druídico)', 'Wooden Staff', 4, '5 po', 'foco'),
  o('varita-tejo', 'Varita de tejo (canalizador druídico)', 'Yew Wand', 1, '10 po', 'foco'),
  o('amuleto', 'Amuleto (símbolo sagrado)', 'Amulet', 1, '5 po', 'foco', { grupo: 'simbolo' }),
  o('emblema', 'Emblema (símbolo sagrado)', 'Emblem', 0, '5 po', 'foco', { grupo: 'simbolo' }),
  o('relicario', 'Relicario (símbolo sagrado)', 'Reliquary', 2, '5 po', 'foco', { grupo: 'simbolo' }),
  // ---------- Herramientas de artesano
  o('alquimista', 'Suministros de alquimista', "Alchemist's Supplies", 8, '50 po', 'artesano'),
  o('cervecero', 'Útiles de cervecero', "Brewer's Supplies", 9, '20 po', 'artesano'),
  o('caligrafia', 'Útiles de caligrafía', "Calligrapher's Supplies", 5, '10 po', 'artesano'),
  o('carpintero', 'Herramientas de carpintero', "Carpenter's Tools", 6, '8 po', 'artesano'),
  o('cartografo', 'Herramientas de cartógrafo', "Cartographer's Tools", 6, '15 po', 'artesano'),
  o('zapatero', 'Herramientas de zapatero', "Cobbler's Tools", 5, '5 po', 'artesano'),
  o('cocina', 'Utensilios de cocina', "Cook's Utensils", 8, '1 po', 'artesano'),
  o('soplador', 'Herramientas de soplador de vidrio', "Glassblower's Tools", 5, '30 po', 'artesano'),
  o('joyero', 'Herramientas de joyero', "Jeweler's Tools", 2, '25 po', 'artesano'),
  o('peletero', 'Herramientas de peletero', "Leatherworker's Tools", 5, '5 po', 'artesano'),
  o('albanil', 'Herramientas de albañil', "Mason's Tools", 8, '10 po', 'artesano'),
  o('pintor', 'Útiles de pintor', "Painter's Supplies", 5, '10 po', 'artesano'),
  o('alfarero', 'Herramientas de alfarero', "Potter's Tools", 3, '10 po', 'artesano'),
  o('herrero', 'Herramientas de herrero', "Smith's Tools", 8, '20 po', 'artesano'),
  o('chapucero', 'Herramientas de chapucero', "Tinker's Tools", 10, '50 po', 'artesano'),
  o('tejedor', 'Herramientas de tejedor', "Weaver's Tools", 5, '1 po', 'artesano'),
  o('tallador', 'Herramientas de tallador', "Woodcarver's Tools", 5, '1 po', 'artesano'),
  // ---------- Otras herramientas
  o('disfraces', 'Útiles de disfraz', 'Disguise Kit', 3, '25 po', 'herramienta'),
  o('falsificacion', 'Útiles de falsificación', 'Forgery Kit', 5, '15 po', 'herramienta'),
  o('herborista', 'Útiles de herborista', 'Herbalism Kit', 3, '5 po', 'herramienta'),
  o('navegante', 'Herramientas de navegante', "Navigator's Tools", 2, '25 po', 'herramienta'),
  o('envenenador', 'Útiles de envenenador', "Poisoner's Kit", 2, '50 po', 'herramienta'),
  o('ladron', 'Herramientas de ladrón', "Thieves' Tools", 1, '25 po', 'herramienta'),
  // ---------- Juegos
  o('dados', 'Dados', 'Dice', 0, '1 pa', 'juego'),
  o('ajedrez-dragones', 'Ajedrez de dragones', 'Dragonchess', 0.5, '1 po', 'juego'),
  o('naipes', 'Naipes', 'Playing Cards', 0, '5 pa', 'juego'),
  o('tres-dragones', 'Tres dragones', 'Three-Dragon Ante', 0, '1 po', 'juego'),
  // ---------- Instrumentos musicales
  o('gaita', 'Gaita', 'Bagpipes', 6, '30 po', 'instrumento'),
  o('tambor', 'Tambor', 'Drum', 3, '6 po', 'instrumento'),
  o('dulcemele', 'Dulcémele', 'Dulcimer', 10, '25 po', 'instrumento'),
  o('flauta', 'Flauta', 'Flute', 1, '2 po', 'instrumento'),
  o('cuerno', 'Cuerno', 'Horn', 2, '3 po', 'instrumento'),
  o('laud', 'Laúd', 'Lute', 2, '35 po', 'instrumento'),
  o('lira', 'Lira', 'Lyre', 2, '30 po', 'instrumento'),
  o('zampona', 'Zampoña', 'Pan Flute', 2, '12 po', 'instrumento'),
  o('chirimia', 'Chirimía', 'Shawm', 1, '2 po', 'instrumento'),
  o('viola', 'Viola', 'Viol', 1, '30 po', 'instrumento'),
  // ---------- Paquetes (al ponerlos en la mochila se abren en su contenido)
  o('paquete-ladron', 'Paquete de ladrón', "Burglar's Pack", 42, '16 po', 'paquete'),
  o('paquete-diplomatico', 'Paquete de diplomático', "Diplomat's Pack", 39, '39 po', 'paquete'),
  o('paquete-mazmorras', 'Paquete de explorador de mazmorras', "Dungeoneer's Pack", 55, '12 po', 'paquete'),
  o('paquete-artista', 'Paquete de artista', "Entertainer's Pack", 58.5, '40 po', 'paquete'),
  o('paquete-explorador', 'Paquete de explorador', "Explorer's Pack", 55, '10 po', 'paquete'),
  o('paquete-sacerdote', 'Paquete de sacerdote', "Priest's Pack", 29, '33 po', 'paquete'),
  o('paquete-erudito', 'Paquete de erudito', "Scholar's Pack", 22, '40 po', 'paquete'),
];
export const objetoDe = (id) => OBJETOS.find((x) => x.id === id) || null;

export const PAQUETES = {
  'paquete-ladron': [['mochila', 1], ['bolas-rodamiento', 1], ['campana', 1], ['vela', 10], ['palanca', 1], ['linterna-capucha', 1], ['aceite', 7], ['raciones', 5], ['cuerda', 1], ['yesquero', 1], ['odre', 1]],
  'paquete-diplomatico': [['cofre', 1], ['ropa-fina', 1], ['tinta', 1], ['pluma', 5], ['lampara', 1], ['estuche-mapas', 2], ['aceite', 4], ['papel', 5], ['pergamino', 5], ['perfume', 1], ['yesquero', 1]],
  'paquete-mazmorras': [['mochila', 1], ['abrojos', 1], ['palanca', 1], ['aceite', 2], ['raciones', 10], ['cuerda', 1], ['yesquero', 1], ['antorcha', 10], ['odre', 1]],
  'paquete-artista': [['mochila', 1], ['petate', 1], ['campana', 1], ['linterna-sorda', 1], ['disfraz', 3], ['espejo', 1], ['aceite', 8], ['raciones', 9], ['yesquero', 1], ['odre', 1]],
  'paquete-explorador': [['mochila', 1], ['petate', 1], ['aceite', 2], ['raciones', 10], ['cuerda', 1], ['yesquero', 1], ['antorcha', 10], ['odre', 1]],
  'paquete-sacerdote': [['mochila', 1], ['manta', 1], ['agua-bendita', 1], ['lampara', 1], ['raciones', 7], ['tunica', 1], ['yesquero', 1]],
  'paquete-erudito': [['mochila', 1], ['libro', 1], ['tinta', 1], ['pluma', 1], ['lampara', 1], ['aceite', 10], ['pergamino', 10], ['yesquero', 1]],
};

// Categorías que se eligen al recibirlas («un instrumento musical», «herramientas de artesano»)
export const ELEGIBLES = {
  artesano: { nombre: 'Herramientas de artesano (elige cuáles)', cats: ['artesano'] },
  instrumento: { nombre: 'Instrumento musical (elige cuál)', cats: ['instrumento'] },
  juego: { nombre: 'Juego (elige cuál)', cats: ['juego'] },
  simbolo: { nombre: 'Símbolo sagrado (elige cuál)', grupo: 'simbolo' },
  'artesano-o-instrumento': { nombre: 'Herramientas de artesano o instrumento (elige)', cats: ['artesano', 'instrumento'] },
};
export const opcionesElegible = (k) => {
  const e = ELEGIBLES[k];
  if (!e) return [];
  return OBJETOS.filter((x) => (e.grupo ? x.grupo === e.grupo : e.cats.includes(x.cat)));
};

// Peso de armas y armaduras del libro (lb)
export const PESO_ARMA = {
  garrote: 2, daga: 1, 'gran-garrote': 10, 'hacha-mano': 2, jabalina: 2, 'martillo-ligero': 2, maza: 4, baston: 4, hoz: 2, lanza: 3,
  dardo: 0.25, 'ballesta-ligera': 5, 'arco-corto': 2, honda: 0,
  'hacha-batalla': 4, mangual: 2, guja: 6, 'gran-hacha': 7, 'gran-espada': 6, alabarda: 6, 'lanza-caballeria': 6, 'espada-larga': 3, mazo: 10,
  'lucero-alba': 4, pica: 18, estoque: 2, cimitarra: 3, 'espada-corta': 2, tridente: 4, 'martillo-guerra': 5, 'pico-guerra': 2, latigo: 3,
  cerbatana: 1, 'ballesta-mano': 3, 'ballesta-pesada': 18, 'arco-largo': 2, mosquete: 10, pistola: 3,
};
export const PESO_ARMADURA = { ninguna: 0, acolchada: 8, cuero: 10, tachonado: 13, pieles: 12, camisote: 20, escamas: 45, coraza: 20, media: 40, anillas: 40, mallas: 55, bandas: 60, placas: 65 };
export const PESO_ESCUDO = 6;

// ---------- Equipo inicial (PHB 2024)
// Cada línea: ['a:<arma>', n] arma · ['r:<armadura>'] armadura · ['escudo'] · ['<objeto>', n] · ['$', po] oro
// ['elegir:<categoría>'] algo a elegir · ['herr'] la herramienta del trasfondo
export const EQUIPO_CLASE = {
  barbaro: { A: [['a:gran-hacha'], ['a:hacha-mano', 4], ['paquete-explorador'], ['$', 15]], B: [['$', 75]] },
  bardo: { A: [['r:cuero'], ['a:daga', 2], ['elegir:instrumento'], ['paquete-artista'], ['$', 19]], B: [['$', 90]] },
  clerigo: { A: [['r:camisote'], ['escudo'], ['a:maza'], ['elegir:simbolo'], ['paquete-sacerdote'], ['$', 7]], B: [['$', 110]] },
  druida: { A: [['r:cuero'], ['escudo'], ['a:hoz'], ['a:baston', 1, 'canalizador druídico'], ['paquete-explorador'], ['herborista'], ['$', 9]], B: [['$', 50]] },
  guerrero: {
    A: [['r:mallas'], ['a:gran-espada'], ['a:mangual'], ['a:jabalina', 8], ['paquete-mazmorras'], ['$', 4]],
    B: [['r:tachonado'], ['a:cimitarra'], ['a:espada-corta'], ['a:arco-largo'], ['flecha', 20], ['carcaj'], ['paquete-mazmorras'], ['$', 11]],
    C: [['$', 155]],
  },
  monje: { A: [['a:lanza'], ['a:daga', 5], ['elegir:artesano-o-instrumento'], ['paquete-explorador'], ['$', 11]], B: [['$', 50]] },
  paladin: { A: [['r:mallas'], ['escudo'], ['a:espada-larga'], ['a:jabalina', 6], ['elegir:simbolo'], ['paquete-sacerdote'], ['$', 9]], B: [['$', 150]] },
  explorador: { A: [['r:tachonado'], ['a:cimitarra'], ['a:espada-corta'], ['a:arco-largo'], ['flecha', 20], ['carcaj'], ['muerdago'], ['paquete-explorador'], ['$', 7]], B: [['$', 150]] },
  picaro: { A: [['r:cuero'], ['a:daga', 2], ['a:espada-corta'], ['a:arco-corto'], ['flecha', 20], ['carcaj'], ['ladron'], ['paquete-ladron'], ['$', 8]], B: [['$', 100]] },
  hechicero: { A: [['a:lanza'], ['a:daga', 2], ['cristal'], ['paquete-mazmorras'], ['$', 28]], B: [['$', 50]] },
  brujo: { A: [['r:cuero'], ['a:hoz'], ['a:daga', 2], ['orbe'], ['libro', 1, 'saber oculto'], ['paquete-erudito'], ['$', 15]], B: [['$', 100]] },
  mago: { A: [['a:daga', 2], ['a:baston', 1, 'canalizador arcano'], ['tunica'], ['libro-conjuros'], ['paquete-erudito'], ['$', 5]], B: [['$', 55]] },
};

export const EQUIPO_TRASFONDO = {
  acolito: [['caligrafia'], ['libro', 1, 'oraciones'], ['elegir:simbolo'], ['pergamino', 10], ['tunica'], ['$', 8]],
  artesano: [['herr'], ['bolsa', 2], ['ropa-viaje'], ['$', 32]],
  charlatan: [['falsificacion'], ['disfraz'], ['ropa-fina'], ['$', 15]],
  criminal: [['a:daga', 2], ['ladron'], ['palanca'], ['bolsa', 2], ['ropa-viaje'], ['$', 16]],
  artista: [['herr'], ['disfraz', 2], ['espejo'], ['perfume'], ['ropa-viaje'], ['$', 11]],
  granjero: [['a:hoz'], ['carpintero'], ['kit-sanador'], ['olla'], ['pala'], ['ropa-viaje'], ['$', 30]],
  guardia: [['a:lanza'], ['a:ballesta-ligera'], ['virote', 20], ['herr'], ['linterna-capucha'], ['grilletes'], ['carcaj'], ['ropa-viaje'], ['$', 12]],
  guia: [['a:arco-corto'], ['flecha', 20], ['cartografo'], ['petate'], ['carcaj'], ['tienda'], ['ropa-viaje'], ['$', 3]],
  ermitano: [['a:baston'], ['herborista'], ['petate'], ['libro', 1, 'filosofía'], ['lampara'], ['aceite', 3], ['ropa-viaje'], ['$', 16]],
  mercader: [['navegante'], ['bolsa', 2], ['ropa-viaje'], ['$', 22]],
  noble: [['herr'], ['ropa-fina'], ['perfume'], ['$', 29]],
  sabio: [['a:baston'], ['caligrafia'], ['libro', 1, 'historia'], ['pergamino', 8], ['tunica'], ['$', 8]],
  marinero: [['a:daga'], ['navegante'], ['cuerda'], ['ropa-viaje'], ['$', 20]],
  escriba: [['caligrafia'], ['ropa-fina'], ['lampara'], ['aceite', 3], ['pergamino', 12], ['$', 23]],
  soldado: [['a:lanza'], ['a:arco-corto'], ['flecha', 20], ['herr'], ['kit-sanador'], ['carcaj'], ['ropa-viaje'], ['$', 14]],
  vagabundo: [['a:daga', 2], ['ladron'], ['elegir:juego'], ['petate'], ['bolsa', 2], ['ropa-viaje'], ['$', 16]],
};
// Opción B de cualquier trasfondo
export const ORO_TRASFONDO_B = 50;

// Precios del libro de armas y armaduras (para vender lo que no usas)
export const PRECIO_ARMA = {
  garrote: '1 pa', daga: '2 po', 'gran-garrote': '2 pa', 'hacha-mano': '5 po', jabalina: '5 pa', 'martillo-ligero': '2 po', maza: '5 po', baston: '2 pa', hoz: '1 po', lanza: '1 po',
  dardo: '5 pc', 'ballesta-ligera': '25 po', 'arco-corto': '25 po', honda: '1 pa',
  'hacha-batalla': '10 po', mangual: '10 po', guja: '20 po', 'gran-hacha': '30 po', 'gran-espada': '50 po', alabarda: '20 po', 'lanza-caballeria': '10 po', 'espada-larga': '15 po', mazo: '10 po',
  'lucero-alba': '15 po', pica: '5 po', estoque: '25 po', cimitarra: '25 po', 'espada-corta': '10 po', tridente: '5 po', 'martillo-guerra': '15 po', 'pico-guerra': '5 po', latigo: '2 po',
  cerbatana: '10 po', 'ballesta-mano': '75 po', 'ballesta-pesada': '50 po', 'arco-largo': '50 po', mosquete: '500 po', pistola: '250 po',
};
export const PRECIO_ARMADURA = { acolchada: '5 po', cuero: '10 po', tachonado: '45 po', pieles: '10 po', camisote: '50 po', escamas: '50 po', coraza: '400 po', media: '750 po', anillas: '30 po', mallas: '75 po', bandas: '200 po', placas: '1.500 po' };
export const PRECIO_ESCUDO = '10 po';
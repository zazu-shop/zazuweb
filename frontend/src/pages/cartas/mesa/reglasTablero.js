// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\reglasTablero.js
// Mapa táctico del modo mesa, sin React: casillas de 5 pies dibujadas por el DM (salas, muros, puertas, terreno),
// objetos con su cobertura (mesa, cama, ropero, chimenea, bar, escalera…), varios niveles y «zonas» guardadas
// para reutilizar. El mapa se guarda compacto: cada nivel es una lista de filas de texto, un carácter por casilla.
//   ' ' vacío (fuera del mapa) · '.' suelo · '#' muro · 'x' terreno difícil
//   'd' puerta abierta · 'D' puerta cerrada · 'L' puerta con llave · 'w' ventana (no se cruza, deja ver)
//   'r' barrotes (celdas, jaulas: no se cruzan, dejan ver y atacar) · 'o' reja abierta · 'g' reja cerrada · 'G' reja con llave
//   '~' agua profunda (se nada: cuesta el doble sin velocidad de nado) · ',' agua poco profunda (terreno difícil)
//   '=' tablones (cubierta de barco, muelle, puente) · 'b' borda o baranda (se trepa: terreno difícil)
//   '^' lava o brasas (se puede pisar, pero quema: el DM decide el daño)
export const PIES = 5;
// Casillas que se pisan, y las que cuestan el doble (difícil, agua poco profunda, borda; el agua profunda sin nado)
export const PISABLE = new Set(['.', 'x', 'd', 'o', '~', ',', '=', 'b', '^']);
// Puertas: de madera (tapan la vista cerradas) y de reja (se ve a través). Mismo estado, otra letra.
export const esPuerta = (c) => c !== ' ' && 'dDLogG'.includes(c);
export const esReja = (c) => c !== ' ' && 'rogG'.includes(c);
const A_REJA = { d: 'o', D: 'g', L: 'G' };
const A_MADERA = { o: 'd', g: 'D', G: 'L' };
// Estado de una puerta, en letras de puerta de madera: 'd' abierta, 'D' cerrada, 'L' con llave
export const estadoPuerta = (c) => (esPuerta(c) ? A_MADERA[c] || c : null);
export const esAgua = (c) => c === '~' || c === ',';
export const TERRENOS = {
  '~': { nombre: 'Agua profunda', texto: 'se cruza nadando: cada casilla cuesta el doble sin velocidad de nado; con armadura pesada hay que hacer pruebas de Atletismo.' },
  ',': { nombre: 'Agua poco profunda', texto: 'llega a las rodillas: terreno difícil.' },
  '=': { nombre: 'Tablones', texto: 'cubierta de barco, muelle o puente de madera.' },
  'b': { nombre: 'Borda o baranda', texto: 'se trepa: cuesta el doble y da media cobertura a quien está detrás.' },
  '^': { nombre: 'Lava o brasas', texto: 'quema al entrar o al empezar el turno ahí (el DM decide el daño, normalmente 2d10 a 10d10 de fuego).' },
};
export const MAX_LADO = 80;

// grupo: dónde aparece en la paleta · cobertura: la que da a quien está detrás · paso: cruzarlo
export const OBJETOS = {
  // Muebles
  mesa:       { nombre: 'Mesa', grupo: 'Muebles', w: 2, h: 1, cobertura: 'media', paso: 'dificil', color: '#7a5230', encima: true, debajo: true },
  banco:      { nombre: 'Banco', grupo: 'Muebles', w: 2, h: 1, cobertura: 'media', paso: 'dificil', color: '#6b4626', encima: true },
  escritorio: { nombre: 'Escritorio', grupo: 'Muebles', w: 2, h: 1, cobertura: 'media', paso: 'dificil', color: '#5e3d22', encima: true, debajo: true, revisar: true },
  cama:       { nombre: 'Cama', grupo: 'Muebles', w: 1, h: 2, cobertura: 'media', paso: 'dificil', color: '#6b4a5e', encima: true, debajo: true },
  ropero:     { nombre: 'Ropero', grupo: 'Muebles', w: 1, h: 1, cobertura: 'tres', paso: 'bloquea', color: '#5a3b22', revisar: true },
  estante:    { nombre: 'Estante', grupo: 'Muebles', w: 2, h: 1, cobertura: 'tres', paso: 'bloquea', color: '#5b4632', revisar: true },
  bar:        { nombre: 'Barra', grupo: 'Muebles', w: 1, h: 4, cobertura: 'tres', paso: 'dificil', color: '#6e4b25', encima: true },
  chimenea:   { nombre: 'Chimenea', grupo: 'Muebles', w: 2, h: 1, cobertura: 'media', paso: 'bloquea', color: '#6b2f1a', revisar: true, luz: 6 },
  trono:      { nombre: 'Trono', grupo: 'Muebles', w: 1, h: 1, cobertura: 'media', paso: 'dificil', color: '#8a6a1e', encima: true },
  alfombra:   { nombre: 'Alfombra', grupo: 'Muebles', w: 2, h: 3, cobertura: '', paso: 'libre', color: '#6d2230', suelo: true },
  barril:     { nombre: 'Barril', grupo: 'Muebles', w: 1, h: 1, cobertura: 'media', paso: 'dificil', color: '#7c5a2a', revisar: true },
  cofre:      { nombre: 'Cofre', grupo: 'Muebles', w: 1, h: 1, cobertura: 'media', paso: 'dificil', color: '#a16207', revisar: true },
  // Trampas y secretos: los jugadores no los ven hasta descubrirlos
  trampa:        { nombre: 'Trampa', grupo: 'Trampas y secretos', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#b91c1c', soloDm: true, trampa: true, pre: { nombreT: 'Trampa', salv: 'DES', cd: 13, dano: '2d10 perforante' } },
  foso:          { nombre: 'Foso oculto', grupo: 'Trampas y secretos', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#1c1917', soloDm: true, trampa: true, pre: { nombreT: 'Foso oculto', salv: 'DES', cd: 12, dano: '2d6 contundente', efecto: 'Cae 10 pies y queda en el fondo del foso.' } },
  dardos:        { nombre: 'Dardos envenenados', grupo: 'Trampas y secretos', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#65a30d', soloDm: true, trampa: true, pre: { nombreT: 'Dardos envenenados', salv: 'CON', cd: 13, dano: '1d4 perforante + 2d10 veneno', efecto: 'Si falla, queda envenenado 1 hora.' } },
  guadana:       { nombre: 'Hoja oscilante', grupo: 'Trampas y secretos', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#94a3b8', soloDm: true, trampa: true, pre: { nombreT: 'Hoja oscilante', salv: 'DES', cd: 15, dano: '3d10 cortante' } },
  redtrampa:     { nombre: 'Red que cae', grupo: 'Trampas y secretos', w: 2, h: 2, cobertura: '', paso: 'libre', color: '#a08a5c', soloDm: true, trampa: true, pre: { nombreT: 'Red que cae', salv: 'DES', cd: 12, dano: '0', efecto: 'Queda apresado (CD 10 de Fuerza para soltarse).' } },
  bloque:        { nombre: 'Bloque que cae', grupo: 'Trampas y secretos', w: 2, h: 2, cobertura: '', paso: 'libre', color: '#57534e', soloDm: true, trampa: true, pre: { nombreT: 'Bloque que cae', salv: 'DES', cd: 15, dano: '4d10 contundente', efecto: 'Si falla, queda derribado bajo los escombros.' } },
  runa:          { nombre: 'Runa explosiva', grupo: 'Trampas y secretos', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#c026d3', soloDm: true, trampa: true, pre: { nombreT: 'Runa explosiva', salv: 'DES', cd: 14, dano: '5d8 fuego', magica: true, efecto: 'Estalla en una esfera de 20 pies: afecta a todos los que estén cerca.' } },
  gas:           { nombre: 'Gas venenoso', grupo: 'Trampas y secretos', w: 2, h: 2, cobertura: '', paso: 'libre', color: '#4d7c0f', soloDm: true, trampa: true, pre: { nombreT: 'Gas venenoso', salv: 'CON', cd: 13, dano: '3d6 veneno', efecto: 'La sala se llena de gas durante 1 minuto.' } },
  glifo:         { nombre: 'Glifo custodio', grupo: 'Trampas y secretos', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#f59e0b', soloDm: true, trampa: true, pre: { nombreT: 'Glifo custodio', salv: 'SAB', cd: 15, dano: '5d8 trueno', magica: true } },
  cuerda:        { nombre: 'Cuerda tensada', grupo: 'Trampas y secretos', w: 3, h: 1, cobertura: '', paso: 'libre', color: '#a8a29e', soloDm: true, trampa: true, pre: { nombreT: 'Cuerda tensada', activador: 'cuerda', salv: 'DES', cd: 12, dano: '', efecto: 'Quien la cruza sin verla la suelta: elige qué trampa dispara (una red, un bloque, una alarma…).' } },
  placa:         { nombre: 'Placa de presión', grupo: 'Trampas y secretos', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#78716c', soloDm: true, trampa: true, pre: { nombreT: 'Placa de presión', activador: 'pisar', salv: 'DES', cd: 13, dano: '', efecto: 'Hace clic: dispara la trampa enlazada.' } },
  alarma:        { nombre: 'Campanas de alarma', grupo: 'Trampas y secretos', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#eab308', soloDm: true, trampa: true, pre: { nombreT: 'Campanas de alarma', activador: 'cuerda', salv: '', cd: 0, dano: '', efecto: 'Suenan las campanas: +2 a la alerta y los guardias vienen a mirar.', alerta: 2 } },
  pinchos:       { nombre: 'Suelo de pinchos', grupo: 'Trampas y secretos', w: 2, h: 1, cobertura: '', paso: 'libre', color: '#78350f', soloDm: true, trampa: true, pre: { nombreT: 'Suelo de pinchos', salv: 'DES', cd: 12, dano: '2d4 perforante', efecto: 'Cada casilla cruzada vuelve a hacer daño.' } },
  puertasecreta: { nombre: 'Puerta secreta', grupo: 'Trampas y secretos', w: 1, h: 1, cobertura: 'total', paso: 'bloquea', color: '#57534e', soloDm: true, secreta: true },
  cajas:      { nombre: 'Cajas', grupo: 'Muebles', w: 1, h: 1, cobertura: 'media', paso: 'dificil', color: '#8b6a3e', revisar: true },
  // Templo y cripta
  altar:      { nombre: 'Altar', grupo: 'Templo y cripta', w: 2, h: 1, cobertura: 'tres', paso: 'bloquea', color: '#77706a', encima: true, revisar: true },
  estatua:    { nombre: 'Estatua', grupo: 'Templo y cripta', w: 1, h: 1, cobertura: 'tres', paso: 'bloquea', color: '#8a8580', revisar: true },
  columna:    { nombre: 'Columna', grupo: 'Templo y cripta', w: 1, h: 1, cobertura: 'tres', paso: 'bloquea', color: '#6b6560' },
  sarcofago:  { nombre: 'Sarcófago', grupo: 'Templo y cripta', w: 1, h: 2, cobertura: 'tres', paso: 'bloquea', color: '#6f6a62', revisar: true },
  ataud:      { nombre: 'Ataúd', grupo: 'Templo y cripta', w: 1, h: 2, cobertura: 'media', paso: 'dificil', color: '#4a3020', revisar: true },
  brasero:    { nombre: 'Brasero', grupo: 'Templo y cripta', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#3f3a36', luz: 6 },
  jaula:      { nombre: 'Jaula', grupo: 'Templo y cripta', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#3b3632', revisar: true },
  // Exterior y taller
  arbol:      { nombre: 'Árbol', grupo: 'Exterior y taller', w: 2, h: 2, cobertura: 'tres', paso: 'bloquea', color: '#2f4a24' },
  arbusto:    { nombre: 'Arbusto', grupo: 'Exterior y taller', w: 1, h: 1, cobertura: 'media', paso: 'dificil', color: '#3d5a2a' },
  roca:       { nombre: 'Roca', grupo: 'Exterior y taller', w: 1, h: 1, cobertura: 'tres', paso: 'bloquea', color: '#5d5853' },
  tronco:     { nombre: 'Tronco caído', grupo: 'Exterior y taller', w: 2, h: 1, cobertura: 'media', paso: 'dificil', color: '#5a3d24', encima: true },
  fogata:     { nombre: 'Fogata', grupo: 'Exterior y taller', w: 1, h: 1, cobertura: '', paso: 'dificil', color: '#3a2a1c', luz: 8 },
  pozo:       { nombre: 'Pozo', grupo: 'Exterior y taller', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#55504a', revisar: true },
  carreta:    { nombre: 'Carreta', grupo: 'Exterior y taller', w: 2, h: 3, cobertura: 'tres', paso: 'bloquea', color: '#6b4a26', encima: true, revisar: true },
  heno:       { nombre: 'Heno', grupo: 'Exterior y taller', w: 2, h: 1, cobertura: 'media', paso: 'dificil', color: '#a8892f', revisar: true },
  yunque:     { nombre: 'Yunque', grupo: 'Exterior y taller', w: 1, h: 1, cobertura: 'media', paso: 'dificil', color: '#2f2c2a' },
  // Lugares destacados: grandes, con nombre propio en el mapa («El gran sauce»). Los pone el DM IA con @marca o el DM
  // desde el editor; se pueden revisar (pistas)
  arbolgrande:  { nombre: 'Árbol enorme', grupo: 'Lugares destacados', w: 5, h: 5, cobertura: 'tres', paso: 'bloquea', color: '#2f4a24', revisar: true },
  sauce:        { nombre: 'Sauce enorme', grupo: 'Lugares destacados', w: 5, h: 5, cobertura: 'tres', paso: 'bloquea', color: '#4a6a2a', revisar: true },
  arbolmuerto:  { nombre: 'Árbol muerto enorme', grupo: 'Lugares destacados', w: 4, h: 4, cobertura: 'media', paso: 'bloquea', color: '#4a3a30', revisar: true },
  penasco:      { nombre: 'Peñasco', grupo: 'Lugares destacados', w: 3, h: 3, cobertura: 'tres', paso: 'bloquea', color: '#5d5853', revisar: true },
  estatuagrande:{ nombre: 'Estatua colosal', grupo: 'Lugares destacados', w: 3, h: 3, cobertura: 'tres', paso: 'bloquea', color: '#8a8580', revisar: true },
  monolito:     { nombre: 'Monolito', grupo: 'Lugares destacados', w: 2, h: 2, cobertura: 'tres', paso: 'bloquea', color: '#4a4550', revisar: true },
  altarmayor:   { nombre: 'Altar mayor', grupo: 'Lugares destacados', w: 3, h: 2, cobertura: 'media', paso: 'bloquea', color: '#6f6a62', revisar: true },
  fuentegrande: { nombre: 'Fuente grande', grupo: 'Lugares destacados', w: 3, h: 3, cobertura: 'media', paso: 'bloquea', color: '#5a6a7a', revisar: true },
  portalgrande: { nombre: 'Portal', grupo: 'Lugares destacados', w: 3, h: 3, cobertura: '', paso: 'dificil', color: '#4b2170', luz: 4, revisar: true },
  pozoantiguo:  { nombre: 'Pozo antiguo', grupo: 'Lugares destacados', w: 2, h: 2, cobertura: 'media', paso: 'bloquea', color: '#55504a', revisar: true },
  ruinas:       { nombre: 'Ruinas', grupo: 'Lugares destacados', w: 4, h: 3, cobertura: 'media', paso: 'dificil', color: '#6a6560', revisar: true },
  cristalgrande:{ nombre: 'Cristal enorme', grupo: 'Lugares destacados', w: 2, h: 3, cobertura: 'tres', paso: 'bloquea', color: '#7c4dbe', luz: 4, revisar: true },
  fogatagrande: { nombre: 'Hoguera', grupo: 'Lugares destacados', w: 2, h: 2, cobertura: '', paso: 'dificil', color: '#3a2a1c', luz: 10 },
  // Objetos propios (dibujados por el DM en el editor de pixel art): el dibujo va en el objeto (o.px) y su tamaño en
  // o.bw × o.bh; estas tres claves solo dicen cómo se cruzan. No salen en la paleta común (van en «Mis objetos»).
  propio:        { nombre: 'Objeto propio', grupo: 'Mis objetos', w: 1, h: 1, cobertura: 'media', paso: 'dificil', color: '#8b6a3e', propio: true, revisar: true },
  propiobloquea: { nombre: 'Objeto propio', grupo: 'Mis objetos', w: 1, h: 1, cobertura: 'tres', paso: 'bloquea', color: '#5d5853', propio: true, revisar: true },
  propiosuelo:   { nombre: 'Objeto propio', grupo: 'Mis objetos', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#6d2230', propio: true, suelo: true },
  // Etiqueta: solo un texto en el mapa («Camino al pueblo», «Aquí cayó el meteorito»); no ocupa ni tapa nada
  etiqueta:     { nombre: 'Etiqueta (texto)', grupo: 'Lugares destacados', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#e8c468', suelo: true, etiqueta: true },
  // Ciudad y exteriores
  antorcha:   { nombre: 'Antorcha', grupo: 'Luces', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#5e3a1e', luz: 8 },
  candelabro: { nombre: 'Candelabro', grupo: 'Luces', w: 1, h: 1, cobertura: '', paso: 'dificil', color: '#c9a14a', luz: 5 },
  vela:       { nombre: 'Velas', grupo: 'Luces', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#ece6d6', luz: 2 },
  farol:      { nombre: 'Farol', grupo: 'Ciudad y jardín', w: 1, h: 1, cobertura: '', paso: 'bloquea', color: '#3a342c', luz: 8 },
  fuente:     { nombre: 'Fuente', grupo: 'Ciudad y jardín', w: 2, h: 2, cobertura: 'media', paso: 'bloquea', color: '#7d8691', encima: true },
  puesto:     { nombre: 'Puesto de mercado', grupo: 'Ciudad y jardín', w: 2, h: 1, cobertura: 'media', paso: 'bloquea', color: '#9b6b3c', revisar: true },
  seto:       { nombre: 'Seto', grupo: 'Ciudad y jardín', w: 2, h: 1, cobertura: 'media', paso: 'dificil', color: '#355a26' },
  macetero:   { nombre: 'Macetero', grupo: 'Ciudad y jardín', w: 1, h: 1, cobertura: 'media', paso: 'dificil', color: '#7a4a2e' },
  silla:      { nombre: 'Silla', grupo: 'Muebles', w: 1, h: 1, cobertura: '', paso: 'dificil', color: '#6b4626', encima: true },
  camadoble:  { nombre: 'Cama doble', grupo: 'Muebles', w: 2, h: 2, cobertura: 'media', paso: 'dificil', color: '#6b4a5e', encima: true, debajo: true },
  // Barcos y costa
  mastil:     { nombre: 'Mástil', grupo: 'Barcos y costa', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#6b4a26', trepar: true },
  timon:      { nombre: 'Timón', grupo: 'Barcos y costa', w: 1, h: 1, cobertura: '', paso: 'dificil', color: '#7a5230', dirigido: true, revisar: true },
  canon:      { nombre: 'Cañón', grupo: 'Barcos y costa', w: 1, h: 2, cobertura: 'media', paso: 'bloquea', color: '#26272b', dirigido: true, revisar: true },
  ancla:      { nombre: 'Ancla', grupo: 'Barcos y costa', w: 1, h: 1, cobertura: '', paso: 'dificil', color: '#3f444b' },
  red:        { nombre: 'Red de pesca', grupo: 'Barcos y costa', w: 2, h: 2, cobertura: '', paso: 'dificil', color: '#a08a5c', suelo: true },
  bote:       { nombre: 'Bote de remos', grupo: 'Barcos y costa', w: 1, h: 3, cobertura: 'media', paso: 'dificil', color: '#7a5230', encima: true, dirigido: true, flota: true },
  balsa:      { nombre: 'Balsa', grupo: 'Barcos y costa', w: 2, h: 2, cobertura: '', paso: 'libre', color: '#8b6a3e', suelo: true, flota: true },
  escotilla:  { nombre: 'Escotilla', grupo: 'Barcos y costa', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#5a3d24', escalera: true },
  cabrestante:{ nombre: 'Cabrestante', grupo: 'Barcos y costa', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#5a3d24' },
  bolardo:    { nombre: 'Poste de amarre', grupo: 'Barcos y costa', w: 1, h: 1, cobertura: '', paso: 'bloquea', color: '#4a3420' },
  palmera:    { nombre: 'Palmera', grupo: 'Barcos y costa', w: 2, h: 2, cobertura: 'media', paso: 'bloquea', color: '#3f7a2c', trepar: true },
  coral:      { nombre: 'Arrecife de coral', grupo: 'Barcos y costa', w: 2, h: 1, cobertura: 'media', paso: 'dificil', color: '#e0707a' },
  restos:     { nombre: 'Restos de naufragio', grupo: 'Barcos y costa', w: 2, h: 2, cobertura: 'media', paso: 'dificil', color: '#5a4630', revisar: true },
  // Magia y mazmorra
  caldero:    { nombre: 'Caldero', grupo: 'Magia y mazmorra', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#222', revisar: true },
  atril:      { nombre: 'Atril con libro', grupo: 'Magia y mazmorra', w: 1, h: 1, cobertura: '', paso: 'dificil', color: '#5e3d22', revisar: true },
  alquimia:   { nombre: 'Mesa de alquimia', grupo: 'Magia y mazmorra', w: 2, h: 1, cobertura: 'media', paso: 'dificil', color: '#4a3a2a', encima: true, debajo: true, revisar: true },
  circulo:    { nombre: 'Círculo rúnico', grupo: 'Magia y mazmorra', w: 3, h: 3, cobertura: '', paso: 'libre', color: '#8b5cf6', suelo: true, revisar: true },
  portal:     { nombre: 'Portal', grupo: 'Magia y mazmorra', w: 2, h: 1, cobertura: '', paso: 'libre', color: '#22d3ee', revisar: true, luz: 3 },
  cristal:    { nombre: 'Cristal arcano', grupo: 'Magia y mazmorra', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#a78bfa', revisar: true, luz: 2 },
  estalagmita:{ nombre: 'Estalagmita', grupo: 'Magia y mazmorra', w: 1, h: 1, cobertura: 'tres', paso: 'bloquea', color: '#5b524a' },
  hongos:     { nombre: 'Hongos gigantes', grupo: 'Magia y mazmorra', w: 2, h: 2, cobertura: 'tres', paso: 'bloquea', color: '#7c3aed' },
  telarana:   { nombre: 'Telaraña', grupo: 'Magia y mazmorra', w: 2, h: 2, cobertura: '', paso: 'dificil', color: '#d6d3d1', suelo: true },
  escombros:  { nombre: 'Escombros', grupo: 'Roto y destruido', w: 2, h: 2, cobertura: 'media', paso: 'dificil', color: '#6b6560', abre: true },
  huesos:     { nombre: 'Pila de huesos', grupo: 'Magia y mazmorra', w: 1, h: 1, cobertura: '', paso: 'dificil', color: '#e7dcc4', suelo: true, revisar: true },
  sangre:     { nombre: 'Mancha de sangre', grupo: 'Magia y mazmorra', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#7f1d1d', suelo: true },
  lapida:     { nombre: 'Lápida', grupo: 'Magia y mazmorra', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#78716c', revisar: true },
  palanca:    { nombre: 'Palanca', grupo: 'Magia y mazmorra', w: 1, h: 1, cobertura: '', paso: 'dificil', color: '#57534e', revisar: true },
  // Campamento y guerra
  tienda:     { nombre: 'Tienda de campaña', grupo: 'Campamento y guerra', w: 2, h: 2, cobertura: 'tres', paso: 'bloquea', color: '#9a7b4f', dirigido: true, revisar: true },
  armero:     { nombre: 'Armero', grupo: 'Campamento y guerra', w: 2, h: 1, cobertura: 'media', paso: 'bloquea', color: '#4a3a2a', revisar: true },
  diana:      { nombre: 'Diana', grupo: 'Campamento y guerra', w: 1, h: 1, cobertura: '', paso: 'bloquea', color: '#e7dcc4' },
  muneco:     { nombre: 'Muñeco de práctica', grupo: 'Campamento y guerra', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#a08a5c' },
  empalizada: { nombre: 'Empalizada', grupo: 'Campamento y guerra', w: 3, h: 1, cobertura: 'tres', paso: 'bloquea', color: '#6b4a26' },
  sacos:      { nombre: 'Sacos de arena', grupo: 'Campamento y guerra', w: 2, h: 1, cobertura: 'media', paso: 'dificil', color: '#b49a6a' },
  cartel:     { nombre: 'Cartel', grupo: 'Campamento y guerra', w: 1, h: 1, cobertura: '', paso: 'bloquea', color: '#7a5230', revisar: true },
  catapulta:  { nombre: 'Catapulta', grupo: 'Campamento y guerra', w: 2, h: 2, cobertura: 'tres', paso: 'bloquea', color: '#5a3d24', dirigido: true, revisar: true },
  // Fortaleza y bastión
  almena:     { nombre: 'Almena', grupo: 'Fortaleza y bastión', w: 1, h: 1, cobertura: 'tres', paso: 'bloquea', color: '#7d7873' },
  balista:    { nombre: 'Balista', grupo: 'Fortaleza y bastión', w: 1, h: 2, cobertura: 'media', paso: 'bloquea', color: '#8a5a32', dirigido: true, revisar: true },
  estandarte: { nombre: 'Estandarte', grupo: 'Fortaleza y bastión', w: 1, h: 1, cobertura: '', paso: 'bloquea', color: '#9a2a2a', revisar: true },
  faro:       { nombre: 'Faro', grupo: 'Fortaleza y bastión', w: 2, h: 2, cobertura: 'tres', paso: 'bloquea', color: '#ece6d6', revisar: true, luz: 14 },
  obelisco:   { nombre: 'Obelisco rúnico', grupo: 'Fortaleza y bastión', w: 1, h: 1, cobertura: 'tres', paso: 'bloquea', color: '#3a3550', revisar: true, luz: 2 },
  totem:      { nombre: 'Tótem tallado', grupo: 'Fortaleza y bastión', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#9a6a3e', revisar: true },
  llamaverde: { nombre: 'Pebetero de llama verde', grupo: 'Fortaleza y bastión', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#22c55e', luz: 6 },
  // Mansión y calabozo
  armadura:   { nombre: 'Armadura de adorno', grupo: 'Mansión y calabozo', w: 1, h: 1, cobertura: 'tres', paso: 'bloquea', color: '#8e97a3', revisar: true },
  reloj:      { nombre: 'Reloj de pie', grupo: 'Mansión y calabozo', w: 1, h: 1, cobertura: 'tres', paso: 'bloquea', color: '#6b4626', revisar: true },
  clavicordio:{ nombre: 'Clavicordio', grupo: 'Mansión y calabozo', w: 2, h: 1, cobertura: 'media', paso: 'dificil', color: '#3a2214', revisar: true },
  banquete:   { nombre: 'Mesa de banquete', grupo: 'Mansión y calabozo', w: 4, h: 1, cobertura: 'media', paso: 'dificil', color: '#8a5a32', encima: true, debajo: true },
  grilletes:  { nombre: 'Grilletes', grupo: 'Mansión y calabozo', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#6b6f78', suelo: true, revisar: true },
  camastro:   { nombre: 'Camastro de paja', grupo: 'Mansión y calabozo', w: 1, h: 2, cobertura: '', paso: 'libre', color: '#a8894a', suelo: true },
  // Pasos a otro nivel
  escalera:   { nombre: 'Escalera', grupo: 'Pasos a otro nivel', w: 1, h: 2, cobertura: '', paso: 'libre', color: '#9c8a64', escalera: true },
  pasaje:     { nombre: 'Paso a otra zona', grupo: 'Pasos a otro nivel', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#a16207', escalera: true },
  trampilla:  { nombre: 'Trampilla', grupo: 'Pasos a otro nivel', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#6b5030', escalera: true, vuelta: 'escalamano' },
  escalamano: { nombre: 'Escalera de mano', grupo: 'Pasos a otro nivel', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#a07a4c', escalera: true, vuelta: 'trampilla' },
  // Roto y destruido: lo que queda cuando se rompe algo. Dejan pasar; si el DM elige «Lleva a», funcionan
  // como una trampilla o un paso (opcional: sin destino, solo abren el paso aquí). «abre»: puestos sobre un muro,
  // puerta o ventana, dejan suelo debajo. «vuelta»: lo que aparece en el otro lugar al enlazarlo.
  hueco:      { nombre: 'Agujero en el piso', grupo: 'Roto y destruido', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#0a0708', escalera: true, opcional: true, vuelta: 'techoroto' },
  techoroto:  { nombre: 'Agujero en el techo', grupo: 'Roto y destruido', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#fde68a', escalera: true, opcional: true, vuelta: 'hueco' },
  brecha:     { nombre: 'Muro roto', grupo: 'Roto y destruido', w: 1, h: 1, cobertura: 'media', paso: 'dificil', color: '#6b6560', escalera: true, opcional: true, abre: true },
  puertarota: { nombre: 'Puerta rota', grupo: 'Roto y destruido', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#8a5a32', escalera: true, opcional: true, abre: true },
  rejarota:   { nombre: 'Reja rota', grupo: 'Roto y destruido', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#5a5a66', escalera: true, opcional: true, abre: true },
  ventanarota:{ nombre: 'Ventana rota', grupo: 'Roto y destruido', w: 1, h: 1, cobertura: 'media', paso: 'dificil', color: '#9fd3e6', escalera: true, opcional: true, abre: true },
  // Navidad
  arbolnavidad: { nombre: 'Árbol de Navidad', grupo: 'Navidad', w: 2, h: 2, cobertura: 'tres', paso: 'bloquea', color: '#2f7a3a', luz: 3, revisar: true },
  regalo:       { nombre: 'Regalo', grupo: 'Navidad', w: 1, h: 1, cobertura: '', paso: 'dificil', color: '#dc2626', revisar: true },
  muneconieve:  { nombre: 'Muñeco de nieve', grupo: 'Navidad', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#f8fafc' },
  trineo:       { nombre: 'Trineo', grupo: 'Navidad', w: 2, h: 1, cobertura: 'media', paso: 'bloquea', color: '#dc2626', encima: true, revisar: true },
  bastoncaramelo:{ nombre: 'Bastón de caramelo', grupo: 'Navidad', w: 1, h: 1, cobertura: '', paso: 'dificil', color: '#f8fafc' },
  guirnalda:    { nombre: 'Guirnalda de luces', grupo: 'Navidad', w: 2, h: 1, cobertura: '', paso: 'libre', color: '#166534', suelo: true, luz: 2 },
  coronanavidad:{ nombre: 'Corona con velas', grupo: 'Navidad', w: 1, h: 1, cobertura: '', paso: 'dificil', color: '#166534', luz: 2 },
  // Halloween
  calabaza:     { nombre: 'Calabaza tallada', grupo: 'Halloween', w: 1, h: 1, cobertura: 'media', paso: 'dificil', color: '#ea580c', luz: 2, revisar: true },
  espantapajaros:{ nombre: 'Espantapájaros', grupo: 'Halloween', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#d4a017', revisar: true },
  arbolseco:    { nombre: 'Árbol seco', grupo: 'Halloween', w: 2, h: 2, cobertura: 'media', paso: 'bloquea', color: '#4a3a30' },
  murcielagos:  { nombre: 'Murciélagos', grupo: 'Halloween', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#1e1b2e', suelo: true },
  calavera:     { nombre: 'Calavera con vela', grupo: 'Halloween', w: 1, h: 1, cobertura: '', paso: 'dificil', color: '#e7e0cf', luz: 2, revisar: true },
  // Feria y circo
  carpa:        { nombre: 'Carpa de circo', grupo: 'Feria y circo', w: 3, h: 3, cobertura: 'total', paso: 'bloquea', color: '#dc2626', revisar: true },
  puestoferia:  { nombre: 'Puesto de feria', grupo: 'Feria y circo', w: 2, h: 1, cobertura: 'media', paso: 'bloquea', color: '#facc15', revisar: true },
  tragamonedas: { nombre: 'Máquina de la fortuna', grupo: 'Feria y circo', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#c9a14a', revisar: true },
  ruleta:       { nombre: 'Rueda de la fortuna', grupo: 'Feria y circo', w: 1, h: 1, cobertura: 'media', paso: 'bloquea', color: '#dc2626', revisar: true },
  mesalarga:    { nombre: 'Mesa larga de feria', grupo: 'Feria y circo', w: 4, h: 1, cobertura: 'media', paso: 'dificil', color: '#8a5a32', encima: true, debajo: true },
  fogon:        { nombre: 'Fogón de cocina', grupo: 'Feria y circo', w: 2, h: 1, cobertura: 'media', paso: 'bloquea', color: '#7d7873', luz: 4, revisar: true },
  jaulacirco:   { nombre: 'Jaula de circo', grupo: 'Feria y circo', w: 2, h: 2, cobertura: 'media', paso: 'bloquea', color: '#b91c1c', revisar: true },
  pista:        { nombre: 'Pista del circo', grupo: 'Feria y circo', w: 4, h: 4, cobertura: '', paso: 'libre', color: '#d6b98a', suelo: true },
  escenario:    { nombre: 'Escenario', grupo: 'Feria y circo', w: 3, h: 2, cobertura: 'media', paso: 'dificil', color: '#a0703c', encima: true },
  globos:       { nombre: 'Globos', grupo: 'Feria y circo', w: 1, h: 1, cobertura: '', paso: 'libre', color: '#ef4444' },
  banderines:   { nombre: 'Banderines', grupo: 'Feria y circo', w: 3, h: 1, cobertura: '', paso: 'libre', color: '#ef4444', suelo: true },
  tiroblanco:   { nombre: 'Tiro al blanco', grupo: 'Feria y circo', w: 2, h: 1, cobertura: 'media', paso: 'bloquea', color: '#8a5a32', revisar: true },
  carrusel:     { nombre: 'Carrusel', grupo: 'Feria y circo', w: 3, h: 3, cobertura: 'tres', paso: 'bloquea', color: '#c9a14a', revisar: true },
  gradas:       { nombre: 'Gradas', grupo: 'Feria y circo', w: 3, h: 1, cobertura: 'media', paso: 'dificil', color: '#a0703c', encima: true },
  pisoroto:   { nombre: 'Piso agrietado', grupo: 'Roto y destruido', w: 1, h: 1, cobertura: '', paso: 'dificil', color: '#3a3430', suelo: true },
};
// Ambiente de cada nivel: colores del suelo y los muros y una luz que tiñe la escena
export const AMBIENTES = {
  neutro:   { nombre: 'Neutro', suelo: '#2e281e', dificil: '#352c1e', muro: '#5f5850', borde: '#3d3732', fondo: '#0c0a07', luz: '', rejilla: 'rgba(232,196,104,.16)' },
  taberna:  { nombre: 'Taberna (luz de velas)', suelo: '#3b2a19', dificil: '#43301c', muro: '#5c4532', borde: '#2e2016', fondo: '#0e0905', luz: 'rgba(255,146,48,.20)', rejilla: 'rgba(255,190,120,.16)', tablas: true },
  madera:   { nombre: 'Cabaña o casa de madera', suelo: '#4a3420', dificil: '#523a24', muro: '#6b4a2c', borde: '#3b2814', fondo: '#0d0905', luz: 'rgba(255,205,140,.10)', rejilla: 'rgba(255,220,170,.14)', tablas: true },
  bosque:   { nombre: 'Bosque', suelo: '#26361d', dificil: '#2e3f1f', muro: '#41503a', borde: '#26301f', fondo: '#0a1207', luz: 'rgba(130,210,100,.12)', rejilla: 'rgba(180,230,150,.14)' },
  playa:    { nombre: 'Playa o costa', suelo: '#8f7d52', dificil: '#7e6c44', muro: '#6e6d66', borde: '#4b4a44', fondo: '#0f3346', luz: 'rgba(130,210,255,.14)', rejilla: 'rgba(255,255,255,.2)' },
  castillo: { nombre: 'Castillo o torre', suelo: '#2f2f34', dificil: '#38373b', muro: '#58585f', borde: '#2a2a30', fondo: '#08080a', luz: 'rgba(160,170,210,.08)', rejilla: 'rgba(200,205,230,.13)' },
  cripta:   { nombre: 'Cripta o mazmorra', suelo: '#1f1d22', dificil: '#28252b', muro: '#3f3c44', borde: '#19171c', fondo: '#050406', luz: 'rgba(130,95,190,.12)', rejilla: 'rgba(190,170,230,.12)' },
  cueva:    { nombre: 'Cueva', suelo: '#2b2620', dificil: '#342e26', muro: '#4b4239', borde: '#2a241e', fondo: '#070605', luz: 'rgba(0,0,0,0)', rejilla: 'rgba(220,200,170,.11)' },
  ciudad:   { nombre: 'Ciudad o plaza (adoquines)', suelo: '#5a544c', dificil: '#4e4840', muro: '#7a6e60', borde: '#4a4238', fondo: '#1b1916', luz: 'rgba(255,225,170,.12)', rejilla: 'rgba(255,240,210,.16)', adoquin: true },
  jardin:   { nombre: 'Jardín o patio', suelo: '#3c5a2c', dificil: '#47662f', muro: '#857661', borde: '#5a4f40', fondo: '#0f1a0b', luz: 'rgba(200,240,150,.12)', rejilla: 'rgba(220,250,190,.14)' },
  nieve:    { nombre: 'Nieve o hielo', suelo: '#aab6c2', dificil: '#97a4b2', muro: '#6f7a86', borde: '#4f5862', fondo: '#16202b', luz: 'rgba(210,235,255,.12)', rejilla: 'rgba(30,50,70,.22)' },
  mar:      { nombre: 'Alta mar (barcos)', suelo: '#c2a36b', dificil: '#a88d5a', muro: '#5a4630', borde: '#3b2a18', fondo: '#0b2a44', luz: 'rgba(120,200,255,.10)', rejilla: 'rgba(220,240,255,.14)', agua: '#1d4f7a' },
  isla:     { nombre: 'Isla tropical', suelo: '#d8c08a', dificil: '#5f8a3a', muro: '#6b6358', borde: '#4a443c', fondo: '#0d4a5e', luz: 'rgba(255,240,180,.12)', rejilla: 'rgba(60,50,30,.18)', agua: '#1f7a96' },
  puerto:   { nombre: 'Puerto o muelle', suelo: '#5d5448', dificil: '#4e463c', muro: '#76695a', borde: '#4a4035', fondo: '#0f2233', luz: 'rgba(255,220,160,.10)', rejilla: 'rgba(255,240,210,.14)', adoquin: true, agua: '#1f4a66' },
  desierto: { nombre: 'Desierto', suelo: '#c9a66b', dificil: '#b48d52', muro: '#9c7a4c', borde: '#6b522e', fondo: '#2b1d0e', luz: 'rgba(255,200,120,.14)', rejilla: 'rgba(80,50,20,.2)' },
  pantano:  { nombre: 'Pantano', suelo: '#3b4a2a', dificil: '#44502c', muro: '#4f4a38', borde: '#2e2b20', fondo: '#0c120a', luz: 'rgba(160,200,120,.10)', rejilla: 'rgba(200,230,170,.12)', agua: '#2f4a3a' },
  volcan:   { nombre: 'Volcán o forja', suelo: '#2a2220', dificil: '#3a2a24', muro: '#3f3330', borde: '#1c1513', fondo: '#120604', luz: 'rgba(255,90,30,.16)', rejilla: 'rgba(255,160,120,.12)' },
  navidad:  { nombre: 'Navidad (nieve y luces cálidas)', suelo: '#c8d2dc', dificil: '#b4c0cc', muro: '#7a4a2c', borde: '#4a2a18', fondo: '#101a24', luz: 'rgba(255,180,90,.14)', rejilla: 'rgba(40,60,80,.2)' },
  halloween:{ nombre: 'Halloween (noche de calabazas)', suelo: '#2a2030', dificil: '#33263a', muro: '#4a3a52', borde: '#221a28', fondo: '#07040a', luz: 'rgba(255,120,30,.16)', rejilla: 'rgba(255,170,90,.13)' },
  feria:    { nombre: 'Feria o carnaval (al aire libre)', suelo: '#8c6c44', dificil: '#7a5c38', muro: '#9a3a2a', borde: '#5e2418', fondo: '#1a0f08', luz: 'rgba(255,200,90,.16)', rejilla: 'rgba(255,230,180,.16)' },
  carpa:    { nombre: 'Dentro de una carpa', suelo: '#5a2a22', dificil: '#64302a', muro: '#a1262a', borde: '#5e1418', fondo: '#120506', luz: 'rgba(255,190,110,.18)', rejilla: 'rgba(255,210,170,.14)', tablas: true },
  feerico:  { nombre: 'Bosque feérico', suelo: '#2a3a3a', dificil: '#334646', muro: '#4a5a5a', borde: '#2a3434', fondo: '#0a1016', luz: 'rgba(190,140,255,.14)', rejilla: 'rgba(210,190,255,.14)' },
};
// Temáticas de fiesta: se ponen sobre cualquier lugar (sin cambiar su ambiente) y tiñen la luz. Los adornos que
// pone «decorarTematica» llevan la marca «tema» para poder quitarlos todos de una vez.
export const TEMATICAS = {
  navidad: { nombre: 'Navidad', luz: 'rgba(255,170,80,.16)', dentro: ['arbolnavidad', 'regalo', 'regalo', 'coronanavidad', 'guirnalda', 'bastoncaramelo', 'vela'], fuera: ['muneconieve', 'arbolnavidad', 'regalo', 'bastoncaramelo', 'guirnalda', 'trineo', 'farol'] },
  halloween: { nombre: 'Halloween', luz: 'rgba(255,110,20,.18)', dentro: ['calabaza', 'calavera', 'telarana', 'murcielagos', 'vela', 'calabaza'], fuera: ['calabaza', 'calabaza', 'espantapajaros', 'arbolseco', 'murcielagos', 'lapida', 'calavera'] },
  feria: { nombre: 'Feria o carnaval', luz: 'rgba(255,215,110,.15)', dentro: ['globos', 'banderines', 'tragamonedas', 'ruleta', 'globos'], fuera: ['puestoferia', 'globos', 'banderines', 'tragamonedas', 'ruleta', 'tiroblanco', 'farol'] },
};
export const ambienteDe = (nv) => {
  const a = AMBIENTES[nv?.ambiente] || AMBIENTES.neutro;
  const t = TEMATICAS[nv?.tematica];
  return t ? { ...a, luz: t.luz } : a;
};
// Colores de la interfaz según el escenario: el fondo, los paneles y el acento siguen al lugar donde se juega
export const TEMA_UI = {
  neutro:   { fondo: '#221c27', panel: 'rgba(46, 38, 54, .86)', borde: 'rgba(232, 196, 104, .34)', acento: '#e8c468', texto: '#f3ead2' , orn: 'filigrana' },
  taberna:  { fondo: '#2b1d13', panel: 'rgba(66, 44, 27, .86)', borde: 'rgba(255, 176, 92, .38)', acento: '#f2b45c', texto: '#fbeedd' , orn: 'madera' },
  madera:   { fondo: '#2a1f16', panel: 'rgba(64, 46, 30, .86)', borde: 'rgba(222, 170, 110, .36)', acento: '#e3b071', texto: '#f8ecdc' , orn: 'madera' },
  bosque:   { fondo: '#16241a', panel: 'rgba(32, 56, 38, .84)', borde: 'rgba(160, 214, 130, .36)', acento: '#a9d68a', texto: '#eef6e6' , orn: 'hojas' },
  playa:    { fondo: '#14303c', panel: 'rgba(30, 72, 88, .82)', borde: 'rgba(150, 222, 240, .38)', acento: '#8fe0f2', texto: '#eefaff' , orn: 'hojas' },
  castillo: { fondo: '#1f222a', panel: 'rgba(48, 52, 64, .86)', borde: 'rgba(196, 204, 228, .32)', acento: '#c9d2ea', texto: '#f1f3f8' , orn: 'filigrana' },
  cripta:   { fondo: '#1b1624', panel: 'rgba(46, 36, 62, .86)', borde: 'rgba(196, 168, 240, .34)', acento: '#c6aaf2', texto: '#f2ecfb' , orn: 'runas' },
  cueva:    { fondo: '#211c17', panel: 'rgba(52, 44, 36, .86)', borde: 'rgba(214, 190, 150, .30)', acento: '#d6bd8f', texto: '#f4ede2' , orn: 'runas' },
  ciudad:   { fondo: '#25221e', panel: 'rgba(62, 56, 48, .86)', borde: 'rgba(236, 206, 150, .34)', acento: '#ecc98a', texto: '#f6efe3', orn: 'filigrana' },
  jardin:   { fondo: '#1a2716', panel: 'rgba(40, 62, 34, .84)', borde: 'rgba(190, 226, 140, .36)', acento: '#bfe28a', texto: '#f0f7e6', orn: 'hojas' },
  nieve:    { fondo: '#273645', panel: 'rgba(58, 80, 100, .80)', borde: 'rgba(226, 242, 255, .42)', acento: '#e1f1ff', texto: '#f7fbff' , orn: 'filigrana' },
  mar:      { fondo: '#0f2a3e', panel: 'rgba(24, 58, 84, .84)', borde: 'rgba(150, 210, 240, .38)', acento: '#9fd8f0', texto: '#eef8ff', orn: 'hojas' },
  isla:     { fondo: '#123a44', panel: 'rgba(28, 74, 84, .82)', borde: 'rgba(250, 220, 150, .38)', acento: '#f3d58a', texto: '#fff8e8', orn: 'hojas' },
  puerto:   { fondo: '#1b2530', panel: 'rgba(44, 56, 70, .86)', borde: 'rgba(230, 200, 150, .34)', acento: '#e6c38a', texto: '#f5efe4', orn: 'madera' },
  desierto: { fondo: '#2e2215', panel: 'rgba(72, 54, 32, .86)', borde: 'rgba(240, 200, 130, .38)', acento: '#f0c878', texto: '#fbf1dd', orn: 'runas' },
  pantano:  { fondo: '#161d14', panel: 'rgba(38, 50, 32, .86)', borde: 'rgba(170, 200, 120, .32)', acento: '#b5cf86', texto: '#eef3e2', orn: 'hojas' },
  volcan:   { fondo: '#1f0f0b', panel: 'rgba(58, 30, 22, .86)', borde: 'rgba(255, 130, 80, .38)', acento: '#ff9a62', texto: '#fbe8de', orn: 'runas' },
  feerico:  { fondo: '#141a24', panel: 'rgba(36, 40, 62, .84)', borde: 'rgba(200, 170, 255, .38)', acento: '#cdb4ff', texto: '#f4eeff', orn: 'hojas' },
  navidad:  { fondo: '#1c2a24', panel: 'rgba(40, 70, 52, .84)', borde: 'rgba(240, 120, 110, .40)', acento: '#f4a259', texto: '#fbf5ec', orn: 'filigrana' },
  halloween:{ fondo: '#1a1020', panel: 'rgba(44, 28, 52, .86)', borde: 'rgba(255, 140, 50, .40)', acento: '#ff9a3c', texto: '#f6ecf8', orn: 'runas' },
  feria:    { fondo: '#2a160e', panel: 'rgba(78, 36, 26, .86)', borde: 'rgba(255, 210, 90, .42)', acento: '#ffd166', texto: '#fff4e0', orn: 'madera' },
  carpa:    { fondo: '#240a0c', panel: 'rgba(84, 22, 28, .86)', borde: 'rgba(255, 215, 120, .40)', acento: '#ffcf70', texto: '#fff1e6', orn: 'filigrana' },
};
export const temaUiDe = (k) => TEMA_UI[k] || TEMA_UI.neutro;

// Casillas libres y transitables cerca de un punto (para traer al grupo a una escena nueva)
export function casillasLibresCerca(nv, x0, y0, n, ocupadas = new Set()) {
  const r = []; const vistos = new Set([`${x0},${y0}`]); const cola = [[x0, y0]];
  while (cola.length && r.length < n) {
    const [x, y] = cola.shift();
    if (transitable(nv, x, y) && !'~^'.includes(celda(nv, x, y)) && !ocupadas.has(`${x},${y}`)) r.push([x, y]);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
      const k = `${x + dx},${y + dy}`;
      if (vistos.has(k) || x + dx < 0 || y + dy < 0 || x + dx >= nv.w || y + dy >= nv.h) continue;
      vistos.add(k);
      // se avanza por lo que se puede pisar (o desde el punto de partida aunque sea un muro)
      if (transitable(nv, x + dx, y + dy) || r.length === 0) cola.push([x + dx, y + dy]);
    }
  }
  return r;
}
// Punto de llegada de un nivel: su escalera o trampilla, o el centro de lo dibujado
export function puntoDeLlegada(nv) {
  const e = (nv.obj || []).find((o) => llevaA(o));
  if (e) return [e.x, e.y];
  const b = limitesDibujo(nv) || { x0: 0, y0: 0, w: nv.w, h: nv.h };
  return [b.x0 + Math.floor(b.w / 2), b.y0 + Math.floor(b.h / 2)];
}
// Abrir, cerrar o echar llave a una puerta (si es doble, cambian las dos hojas)
export function puertaA(nv, x, y, estado) {
  const c = celda(nv, x, y);
  if ((c === 'w' || c === 'r') && estado === '.') return pintar(nv, [[x, y]], '.'); // ventana rota o barrotes doblados: queda un hueco
  if (!esPuerta(c)) return nv;
  const reja = esReja(c);
  const celdas = [[x, y]];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = celda(nv, x + dx, y + dy); if (esPuerta(v) && esReja(v) === reja) celdas.push([x + dx, y + dy]); }
  return pintar(nv, celdas, reja ? A_REJA[estado] || estado : estado);
}
export const COBERTURA = { media: { texto: 'media cobertura', ca: 2 }, tres: { texto: 'cobertura de tres cuartos', ca: 5 }, total: { texto: 'cobertura total', ca: null } };

let n = 0;
export const nuevoId = (p = 'o') => `${p}${Date.now().toString(36)}${(n++).toString(36)}`;
export const nivelVacio = (nombre = 'Planta baja', w = 30, h = 20) => ({ id: nuevoId('n'), nombre, w, h, filas: Array.from({ length: h }, () => ' '.repeat(w)), obj: [] });
export const tacticoVacio = () => { const nv = nivelVacio(); return { niveles: [nv] }; };

// ---------- Casillas
export const celda = (nv, x, y) => (y >= 0 && y < nv.h && x >= 0 && x < nv.w ? nv.filas[y][x] : ' ');
// Con una imagen de fondo, lo que no está dibujado cuenta como suelo (la imagen manda)
export const celdaT = (nv, x, y) => { const c = celda(nv, x, y); return c === ' ' && nv?.fondo?.url && y >= 0 && y < nv.h && x >= 0 && x < nv.w ? '.' : c; };
function poner(filas, x, y, ch) {
  if (y < 0 || y >= filas.length || x < 0 || x >= filas[y].length) return;
  filas[y] = filas[y].slice(0, x) + ch + filas[y].slice(x + 1);
}
export function pintar(nv, celdas, ch) {
  const filas = [...nv.filas];
  celdas.forEach(([x, y]) => poner(filas, x, y, ch));
  return { ...nv, filas };
}
// Sala: suelo dentro y muro en el borde. Las salas que se tocan comparten muro; donde una sala pisa el suelo
// de otra, se abre (queda suelo), así se pueden unir.
export function sala(nv, x0, y0, w, h) {
  const filas = [...nv.filas];
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
    const borde = x === x0 || y === y0 || x === x0 + w - 1 || y === y0 + h - 1;
    const antes = celda(nv, x, y);
    if (borde) { if (antes === ' ' || antes === '#') poner(filas, x, y, '#'); } else poner(filas, x, y, '.');
  }
  return { ...nv, filas };
}
export function borrarRect(nv, x0, y0, w, h) {
  const filas = [...nv.filas];
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) poner(filas, x, y, ' ');
  return { ...nv, filas, obj: nv.obj.filter((o) => !(o.x >= x0 && o.y >= y0 && o.x + o.w <= x0 + w && o.y + o.h <= y0 + h)) };
}
// Puerta: en un muro; cada toque cambia abierta → cerrada → con llave → muro
export function alternarPuerta(nv, x, y) {
  const sig = { '#': 'd', d: 'D', D: 'L', L: '#' }[celda(nv, x, y)];
  return sig ? pintar(nv, [[x, y]], sig) : nv;
}
// Puerta doble: la casilla tocada y la siguiente del mismo muro cambian juntas
export function alternarPuertaDoble(nv, x, y) {
  const c = celda(nv, x, y);
  if (!'#dDL'.includes(c) || c === ' ') return nv;
  const horizontal = '#dDLw'.includes(celda(nv, x - 1, y)) && celda(nv, x - 1, y) !== ' ' || '#dDLw'.includes(celda(nv, x + 1, y)) && celda(nv, x + 1, y) !== ' ';
  const [ox, oy] = horizontal ? [1, 0] : [0, 1];
  // la otra hoja: la vecina que ya es la misma puerta; si no, el muro siguiente
  const sig1 = celda(nv, x + ox, y + oy); const ant = celda(nv, x - ox, y - oy);
  const otra = c !== '#' && ant === c ? [x - ox, y - oy] : c !== '#' && sig1 === c ? [x + ox, y + oy] : sig1 === '#' ? [x + ox, y + oy] : [x - ox, y - oy];
  const sig = { '#': 'd', d: 'D', D: 'L', L: '#' }[c];
  return pintar(nv, [[x, y], otra], sig);
}
// Reja: puerta de barrotes (calabozos, jaulas, rastrillos). Cada toque: cerrada → abierta → con llave → barrotes fijos
export function alternarReja(nv, x, y) {
  const c = celda(nv, x, y);
  const sig = { '#': 'g', '.': 'g', r: 'g', g: 'o', o: 'G', G: 'r' }[c];
  return sig ? pintar(nv, [[x, y]], sig) : nv;
}
// Ventana: en un muro; no se cruza pero deja ver y atacar (tres cuartos de cobertura)
export function alternarVentana(nv, x, y) {
  const sig = { '#': 'w', w: '#' }[celda(nv, x, y)];
  return sig ? pintar(nv, [[x, y]], sig) : nv;
}
export function redimensionar(nv, w, h) {
  w = Math.max(5, Math.min(MAX_LADO, w)); h = Math.max(5, Math.min(MAX_LADO, h));
  const filas = Array.from({ length: h }, (_, y) => (nv.filas[y] || '').padEnd(w, ' ').slice(0, w));
  return { ...nv, w, h, filas, obj: nv.obj.filter((o) => o.x + o.w <= w && o.y + o.h <= h) };
}

// ---------- Temática: adornos de fiesta repartidos por el lugar. Van pegados a los muros (o, en un exterior, sueltos
// lejos de los bordes), nunca delante de una puerta, una escalera o un paso. «semilla» cambia el reparto.
export function decorarTematica(nv, tema, semilla = 0) {
  const sin = { ...nv, obj: (nv.obj || []).filter((o) => !o.tema) };
  if (!TEMATICAS[tema]) { const { tematica, ...resto } = sin; return resto; } // eslint-disable-line no-unused-vars
  const T = TEMATICAS[tema];
  let h = semilla + 7; for (const ch of `${nv.id}|${tema}`) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const azar = () => { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8) / 16777216; };
  const fuera = esExteriorNv(nv);
  const lista = fuera ? T.fuera : T.dentro;
  const ocupado = (x, y, n) => n.obj.some((o) => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h);
  const cercaDePaso = (x, y, n) => n.obj.some((o) => (OBJETOS[o.k]?.escalera) && x >= o.x - 1 && x <= o.x + o.w && y >= o.y - 1 && y <= o.y + o.h)
    || [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]].some(([dx, dy]) => esPuerta(celda(n, x + dx, y + dy)) || celda(n, x + dx, y + dy) === 'w');
  const junto = (x, y, n) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => celda(n, x + dx, y + dy) === '#');
  const libre = (x, y, n) => celda(n, x, y) === '.' && !ocupado(x, y, n) && !cercaDePaso(x, y, n);
  const suelos = []; for (let y = 0; y < nv.h; y++) for (let x = 0; x < nv.w; x++) if (celda(nv, x, y) === '.') suelos.push([x, y]);
  const cuantos = Math.max(3, Math.min(16, Math.round(suelos.length / 28)));
  let n = sin; let puestos = 0;
  for (let intento = 0; intento < cuantos * 25 && puestos < cuantos; intento++) {
    const k = lista[Math.floor(azar() * lista.length)]; const d = OBJETOS[k];
    const [x, y] = suelos[Math.floor(azar() * suelos.length)] || [];
    if (x == null || x + d.w > nv.w || y + d.h > nv.h) continue;
    const celdas = []; for (let yy = y; yy < y + d.h; yy++) for (let xx = x; xx < x + d.w; xx++) celdas.push([xx, yy]);
    if (!celdas.every(([cx, cy]) => libre(cx, cy, n))) continue;
    // Dentro: lo que estorba va contra un muro; fuera: lejos del borde del mapa
    if (!fuera && d.paso !== 'libre' && !celdas.some(([cx, cy]) => junto(cx, cy, n))) continue;
    if (fuera && celdas.some(([cx, cy]) => cx < 1 || cy < 1 || cx >= nv.w - 1 || cy >= nv.h - 1)) continue;
    const antes = n.obj.length;
    n = ponerObjeto(n, k, x, y);
    if (n.obj.length > antes) { n = { ...n, obj: n.obj.map((o) => (o.k === k && o.x === x && o.y === y ? { ...o, tema } : o)) }; puestos++; }
  }
  return { ...n, tematica: tema };
}

// ---------- Objetos
export function objetoEn(nv, x, y) { return nv.obj.find((o) => x >= o.x && y >= o.y && x < o.x + o.w && y < o.y + o.h) || null; }
// girado: true (de lado) o el giro en grados (0, 90, 180, 270): los objetos con frente (bote, cañón, timón…) se dibujan mirando hacia ahí
export function ponerObjeto(nv, k, x, y, girado = false, destino = '') {
  const def = OBJETOS[k];
  if (!def) return nv;
  const rot = girado === true ? 90 : Number(girado) || 0;
  const de = rot % 180 === 90;
  const w = de ? def.h : def.w; const h = de ? def.w : def.h;
  if (x + w > nv.w || y + h > nv.h) return nv;
  const o = { id: nuevoId(), k, x, y, w, h, ...(rot ? { rot } : {}), ...(def.escalera ? { a: destino } : {}) };
  // Lo que queda debajo se quita, salvo una alfombra bajo un mueble (o un mueble sobre la alfombra)
  const pisa = (p) => !def.etiqueta && !OBJETOS[p.k]?.etiqueta && p.x < x + w && x < p.x + p.w && p.y < y + h && y < p.y + p.h && !!OBJETOS[p.k]?.suelo === !!def.suelo; // las etiquetas no se pisan
  const obj = [...nv.obj.filter((p) => !pisa(p)), o];
  if (def.abre) nv = pintar(nv, ocupaRect(x, y, w, h).filter(([cx, cy]) => !PISABLE.has(celda(nv, cx, cy)) || esPuerta(celda(nv, cx, cy))), '.');
  return { ...nv, obj: [...obj.filter((p) => OBJETOS[p.k]?.suelo), ...obj.filter((p) => !OBJETOS[p.k]?.suelo)] };
}
export const quitarObjeto = (nv, id) => ({ ...nv, obj: nv.obj.filter((o) => o.id !== id) });
const choca = (nv, o, x, y, w, h) => nv.obj.some((p) => p.id !== o.id && !OBJETOS[p.k]?.suelo && !OBJETOS[o.k]?.suelo && p.x < x + w && x < p.x + p.w && p.y < y + h && y < p.y + p.h);
// Mover un mueble: no sale del mapa ni se monta sobre otro (las alfombras van debajo de todo)
export function moverObjeto(nv, id, x, y) {
  const o = nv.obj.find((p) => p.id === id);
  if (!o || x < 0 || y < 0 || x + o.w > nv.w || y + o.h > nv.h || choca(nv, o, x, y, o.w, o.h)) return nv;
  return { ...nv, obj: nv.obj.map((p) => (p.id === id ? { ...p, x, y } : p)) };
}
// Poner un objeto propio ({ id, nombre, w, h, paso: 'bloquea'|'dificil'|'libre', f, p }) con su dibujo
export const CLAVE_PROPIO = { bloquea: 'propiobloquea', dificil: 'propio', libre: 'propiosuelo' };
export function ponerPropio(nv, item, x, y) {
  const k = CLAVE_PROPIO[item?.paso] || 'propio';
  const w = Math.max(1, Math.min(4, Number(item?.w) || 1)); const h = Math.max(1, Math.min(4, Number(item?.h) || 1));
  if (!item?.f?.length || x < 0 || y < 0 || x + w > nv.w || y + h > nv.h) return nv;
  const suelo = !!OBJETOS[k].suelo;
  const pisa = (p) => !OBJETOS[p.k]?.etiqueta && p.x < x + w && x < p.x + p.w && p.y < y + h && y < p.y + p.h && !!OBJETOS[p.k]?.suelo === suelo;
  const o = { id: nuevoId(), k, x, y, w, h, bw: w, bh: h, px: { f: item.f, p: item.p }, pid: item.id, ...(item.nombre ? { titulo: item.nombre } : {}) };
  const obj = [...nv.obj.filter((p) => !pisa(p)), o];
  return { ...nv, obj: [...obj.filter((p) => OBJETOS[p.k]?.suelo), ...obj.filter((p) => !OBJETOS[p.k]?.suelo)] };
}

// Agrandar o achicar un objeto: su tamaño base por 1, 2, 3 o 4 (un árbol de 2×2 pasa a ser un árbol enorme de 6×6).
// Crece desde su centro; si no cabe ahí, prueba pegado a sus esquinas. No baja de su tamaño base.
export const ESCALA_MAX = 4;
export function escalarObjeto(nv, id, paso = 1) {
  const o = nv.obj.find((p) => p.id === id);
  const def = OBJETOS[o?.k];
  if (!o || !def) return nv;
  const esc = Math.max(1, Math.min(ESCALA_MAX, (o.esc || 1) + paso));
  if (esc === (o.esc || 1)) return nv;
  const de = (o.rot || 0) % 180 === 90;
  const bw = o.bw || def.w; const bh = o.bh || def.h; // los objetos propios guardan su tamaño base
  const w = (de ? bh : bw) * esc; const h = (de ? bw : bh) * esc;
  const cx = o.x + o.w / 2; const cy = o.y + o.h / 2;
  const base = [Math.round(cx - w / 2), Math.round(cy - h / 2)];
  const intentos = [base, [o.x, o.y], [o.x + o.w - w, o.y], [o.x, o.y + o.h - h], [o.x + o.w - w, o.y + o.h - h]];
  const ok = intentos.find(([x, y]) => x >= 0 && y >= 0 && x + w <= nv.w && y + h <= nv.h && !choca(nv, o, x, y, w, h));
  if (!ok) return nv;
  return { ...nv, obj: nv.obj.map((p) => (p.id === id ? { ...p, x: ok[0], y: ok[1], w, h, ...(esc > 1 ? { esc } : { esc: undefined }) } : p)) };
}
// Girar 90° a la derecha manteniendo el centro; si no cabe ahí, prueba corrido una casilla. Los cuadrados
// también giran (cambia hacia dónde miran).
export function girarObjeto(nv, id) {
  const o = nv.obj.find((p) => p.id === id);
  if (!o) return nv;
  const rot = ((o.rot || 0) + 90) % 360;
  const w = o.h; const h = o.w;
  const cx = o.x + o.w / 2; const cy = o.y + o.h / 2;
  const base = [Math.round(cx - w / 2), Math.round(cy - h / 2)];
  const intentos = [base, [o.x, o.y], [base[0] - 1, base[1]], [base[0], base[1] - 1], [base[0] + 1, base[1]], [base[0], base[1] + 1]];
  const ok = intentos.find(([x, y]) => x >= 0 && y >= 0 && x + w <= nv.w && y + h <= nv.h && !choca(nv, o, x, y, w, h));
  if (!ok) return nv;
  return { ...nv, obj: nv.obj.map((p) => (p.id === id ? { ...p, x: ok[0], y: ok[1], w, h, rot } : p)) };
}
// Trampas: los datos que puso el DM, o los que trae ese tipo de trampa
export const esTrampa = (o) => !!OBJETOS[o?.k]?.trampa;
// Qué la dispara: pisar la casilla, cruzar una cuerda, acercarse (mágicas), abrir o tocar lo que está ahí, o solo el DM
export const ACTIVADORES = { pisar: 'Al pisarla', cuerda: 'Al cruzar la cuerda', acercarse: 'Al acercarse (a 5 pies)', abrir: 'Al abrir la puerta o el cofre de al lado', tocar: 'Al tocar o revisar ese objeto', manual: 'Solo cuando el DM quiera' };
// ¿La activa alguien que pasa por estas casillas?
export function trampasAlPasar(nv, celdas) {
  const dentro = (o, x, y, m = 0) => x >= o.x - m && y >= o.y - m && x < o.x + o.w + m && y < o.y + o.h + m;
  return (nv?.obj || []).filter((o) => {
    if (!esTrampa(o) || o.desactivada || o.disparada) return false;
    const act = datosTrampa(o).activador || 'pisar';
    if (act === 'pisar' || act === 'cuerda') return celdas.some(([x, y]) => dentro(o, x, y));
    if (act === 'acercarse') return celdas.some(([x, y]) => dentro(o, x, y, 1));
    return false;
  });
}
// ¿La activa abrir, forzar o revisar algo en (x, y)?
export function trampasAlUsar(nv, x, y, accion) {
  const usar = accion === 'revisar' || accion === 'tocar' ? 'tocar' : 'abrir';
  return (nv?.obj || []).filter((o) => esTrampa(o) && !o.desactivada && !o.disparada && (datosTrampa(o).activador || 'pisar') === usar
    && x >= o.x - 1 && y >= o.y - 1 && x <= o.x + o.w && y <= o.y + o.h);
}
export const datosTrampa = (o) => ({ ...(OBJETOS[o?.k]?.pre || {}), ...Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v !== '' && v != null)) });
// ¿Este objeto lleva a otro nivel? (escaleras y trampillas siempre; lo roto, solo si el DM le puso destino)
export const llevaA = (o) => { const d = OBJETOS[o?.k]; return !!d?.escalera && (!d.opcional || !!o.a); };
// Romper lo que hay en una casilla: muro → muro roto, puerta → puerta rota, reja o barrotes → reja rota,
// ventana → ventana rota, suelo → agujero en el piso. Devuelve el nivel cambiado y qué quedó (null si no se rompe).
export function romperCelda(nv, x, y) {
  const c = celda(nv, x, y);
  const k = c === '#' ? 'brecha' : c === 'w' ? 'ventanarota' : (c === 'r' || esReja(c)) ? 'rejarota' : esPuerta(c) ? 'puertarota' : (c === '.' || c === 'x' || c === '=') ? 'hueco' : null;
  if (!k) return { nv, k: null };
  let n = nv;
  // Una puerta doble se rompe entera: la otra hoja queda abierta
  if (esPuerta(c)) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = celda(n, x + dx, y + dy); if (esPuerta(v) && esReja(v) === esReja(c)) n = pintar(n, [[x + dx, y + dy]], esReja(v) ? 'o' : 'd'); }
  if (OBJETOS[k].abre) n = pintar(n, [[x, y]], '.');
  n = ponerObjeto(n, k, x, y);
  return { nv: n, k };
}
// Enlazar una escalera con otro nivel: si allá no hay una que vuelva, se crea en el mismo lugar (con suelo debajo)
export function enlazarEscalera(t, nivelId, objId, destinoId) {
  const nv = t.niveles.find((l) => l.id === nivelId);
  const o = nv?.obj.find((p) => p.id === objId);
  if (!o) return t;
  let niveles = t.niveles.map((l) => (l.id === nivelId ? { ...l, obj: l.obj.map((p) => (p.id === objId ? { ...p, a: destinoId } : p)) } : l));
  const dest = niveles.find((l) => l.id === destinoId);
  // Lo roto (agujero, brecha…) tiene su propia vuelta aunque allá ya haya una escalera a este nivel
  const def = OBJETOS[o.k] || {};
  const k = def.vuelta || o.k;
  if (dest && !dest.obj.some((p) => OBJETOS[p.k]?.escalera && p.a === nivelId && (!def.opcional || p.k === k))) {
    const x = Math.min(o.x, dest.w - o.w); const y = Math.min(o.y, dest.h - o.h);
    let d = pintar(dest, ocupaRect(x, y, o.w, o.h).filter(([cx, cy]) => !['.', 'x'].includes(celda(dest, cx, cy))), '.');
    d = { ...d, obj: [...d.obj.filter((p) => !(p.x < x + o.w && x < p.x + p.w && p.y < y + o.h && y < p.y + p.h)), { id: nuevoId(), k, x, y, w: o.w, h: o.h, a: nivelId }] };
    niveles = niveles.map((l) => (l.id === destinoId ? d : l));
  }
  return { ...t, niveles };
}
const ocupaRect = (x, y, w, h) => { const r = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) r.push([x + i, y + j]); return r; };
// Escalera bajo una ficha (cualquiera de sus casillas) y casilla de llegada en el otro nivel
export function escaleraBajo(nv, p) {
  if (!nv || !tienePosT(p)) return null;
  for (const [x, y] of ocupaRect(p.pos.tx, p.pos.ty, tamanoCasillas(p), tamanoCasillas(p))) {
    const o = objetoEn(nv, x, y);
    if (o && llevaA(o)) return o;
  }
  return null;
}
export function llegadaEscalera(t, desdeId, o) {
  const dest = t.niveles.find((l) => l.id === o.a);
  if (!dest) return null;
  const def = OBJETOS[o.k] || {};
  const vuelta = dest.obj.find((p) => OBJETOS[p.k]?.escalera && p.a === desdeId && (!def.opcional || p.k === (def.vuelta || o.k)));
  if (vuelta) return { tn: dest.id, tx: vuelta.x, ty: vuelta.y };
  return { tn: dest.id, tx: Math.min(o.x, dest.w - 1), ty: Math.min(o.y, dest.h - 1) };
}
// Lo dibujado (casillas y objetos): para ajustar el zoom y recortar el mapa
export function limitesDibujo(nv) {
  let x0 = Infinity; let y0 = Infinity; let x1 = -1; let y1 = -1;
  nv.filas.forEach((f, y) => { for (let x = 0; x < f.length; x++) if (f[x] !== ' ') { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } });
  nv.obj.forEach((o) => { x0 = Math.min(x0, o.x); y0 = Math.min(y0, o.y); x1 = Math.max(x1, o.x + o.w - 1); y1 = Math.max(y1, o.y + o.h - 1); });
  return x1 < 0 ? null : { x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
// Ajustar el tamaño del nivel a lo dibujado, con una casilla de margen. Devuelve cuánto se corrió todo.
export function recortarAlDibujo(nv) {
  const b = limitesDibujo(nv);
  if (!b) return { nv, dx: 0, dy: 0 };
  const dx = Math.max(0, b.x0 - 1); const dy = Math.max(0, b.y0 - 1);
  const w = Math.max(5, Math.min(MAX_LADO, b.x0 - dx + b.w + 1)); const h = Math.max(5, Math.min(MAX_LADO, b.y0 - dy + b.h + 1));
  const filas = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => celda(nv, x + dx, y + dy)).join(''));
  return { nv: { ...nv, w, h, filas, obj: nv.obj.map((o) => ({ ...o, x: o.x - dx, y: o.y - dy })) }, dx, dy };
}

// ---------- Zonas guardadas: un recorte del mapa que se estampa en otro lugar (y se puede girar)
export function recortar(nv, x0, y0, w, h) {
  const filas = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => celda(nv, x0 + x, y0 + y)).join(''));
  const obj = nv.obj.filter((o) => o.x >= x0 && o.y >= y0 && o.x + o.w <= x0 + w && o.y + o.h <= y0 + h).map(({ id, ...o }) => ({ ...o, x: o.x - x0, y: o.y - y0 }));
  return { w, h, filas, obj, ...(nv.ambiente ? { ambiente: nv.ambiente } : {}) };
}
export function girarZona(z) {
  // 90° a la derecha: la casilla (x, y) pasa a (h-1-y, x)
  const filas = Array.from({ length: z.w }, (_, y) => Array.from({ length: z.h }, (_, x) => z.filas[z.h - 1 - x][y]).join(''));
  const obj = z.obj.map((o) => ({ ...o, x: z.h - o.y - o.h, y: o.x, w: o.h, h: o.w, rot: ((o.rot || 0) + 90) % 360 }));
  return { ...z, w: z.h, h: z.w, filas, obj };
}
// Estampar: las casillas vacías de la zona no borran lo que hay debajo. Un nivel vacío toma el ambiente de la zona.
export function estampar(nv, z, x0, y0) {
  const vacio = !nv.filas.some((f) => f.trim()) && !nv.obj.length;
  if (vacio && z.ambiente && !nv.ambiente) nv = { ...nv, ambiente: z.ambiente };
  const filas = [...nv.filas];
  z.filas.forEach((fila, y) => [...fila].forEach((ch, x) => { if (ch !== ' ') poner(filas, x0 + x, y0 + y, ch); }));
  const nuevos = z.obj.filter((o) => x0 + o.x + o.w <= nv.w && y0 + o.y + o.h <= nv.h).map((o) => ({ ...o, id: nuevoId(), x: x0 + o.x, y: y0 + o.y }));
  return { ...nv, filas, obj: [...nv.obj, ...nuevos] };
}

// ---------- Zonas listas para usar, amuebladas. Se estampan tal cual y luego se mueven los muebles.
// Cada una dice para qué sirve y el tamaño que conviene (interior, en casillas de 5 pies).
function armar(w, h, pasos, ambiente = 'neutro') {
  let nv = { id: 'tmp', nombre: '', w, h, filas: Array.from({ length: h }, () => ' '.repeat(w)), obj: [] };
  const o = (k, x, y, girado = false) => { nv = ponerObjeto(nv, k, x, y, girado); };
  const muro = (x0, y0, ww, hh) => { nv = sala(nv, x0, y0, ww, hh); };
  const p = (ch, ...celdas) => { nv = pintar(nv, celdas, ch); };
  const suelo = (x0, y0, ww, hh, ch = '.') => { const c = []; for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + ww; x++) c.push([x, y]); nv = pintar(nv, c, ch); };
  pasos({ o, muro, p, suelo });
  const { w: W, h: H, filas, obj } = recortar(nv, 0, 0, w, h);
  return { w: W, h: H, filas, obj, ambiente };
}
const plantilla = (id, nombre, tipo, uso, datos, zona = 'interior') => ({ id: `base-${id}`, nombre, tipo, uso, base: true, datos, zona });
// Las plantillas tal como se dibujaron (las campañas las usan y luego ajustan el tamaño con sus personajes)
export const ZONAS_BASE_ORIG = [
  plantilla('pasillo', 'Pasillo', 'pasillo', 'Interior 2×10. Une salas; bueno para emboscadas y trampas.', armar(12, 4, ({ muro, p, o }) => {
    muro(0, 0, 12, 4); p('d', [0, 1], [0, 2]); p('D', [11, 1]); o('brasero', 5, 1);
  }, 'castillo')),
  plantilla('habitacion', 'Habitación', 'habitacion', 'Interior 5×5. Dormitorio de posada o cuarto de guardia; 1 a 3 criaturas.', armar(7, 7, ({ muro, p, o }) => {
    muro(0, 0, 7, 7); p('D', [3, 6]); p('w', [6, 2]);
    o('alfombra', 2, 2, true); o('cama', 1, 1); o('ropero', 5, 1); o('cofre', 1, 4); o('escritorio', 4, 5);
  }, 'madera')),
  plantilla('taberna', 'Taberna', 'taberna', 'Interior 12×10. Pelea de taberna con 4–6 jugadores y 6–10 parroquianos; escalera a las habitaciones.', armar(14, 12, ({ muro, p, o }) => {
    muro(0, 0, 14, 12); p('d', [6, 11], [7, 11]); p('w', [0, 3], [0, 7], [13, 8], [3, 11], [10, 11]);
    o('bar', 11, 1); o('barril', 12, 1); o('barril', 12, 2); o('barril', 12, 3); o('cajas', 12, 5);
    o('chimenea', 4, 1); o('mesa', 2, 4); o('banco', 2, 3); o('banco', 2, 5);
    o('mesa', 6, 4); o('banco', 6, 3); o('banco', 6, 5); o('mesa', 2, 8); o('banco', 2, 7); o('banco', 2, 9);
    o('mesa', 7, 8); o('banco', 7, 7); o('banco', 7, 9); o('escalera', 1, 1);
  }, 'taberna')),
  plantilla('salon', 'Salón del trono', 'salon', 'Interior 16×12. Audiencia, banquete o jefe final; columnas para cubrirse.', armar(18, 14, ({ muro, p, o }) => {
    muro(0, 0, 18, 14); p('d', [8, 13], [9, 13]); p('w', [0, 4], [0, 9], [17, 4], [17, 9]);
    o('alfombra', 8, 4); o('alfombra', 8, 7); o('alfombra', 8, 10); o('trono', 8, 2); o('trono', 9, 2); o('brasero', 6, 1); o('brasero', 11, 1);
    [3, 6, 9].forEach((y) => { o('columna', 4, y + 1); o('columna', 13, y + 1); });
    o('mesa', 1, 6, true); o('mesa', 15, 6, true); o('estatua', 1, 1); o('estatua', 16, 1);
  }, 'castillo')),
  plantilla('cripta', 'Cripta', 'cripta', 'Interior 10×8. No muertos y trampas; escombros (terreno difícil) y trampilla al osario.', armar(12, 10, ({ muro, p, o, suelo }) => {
    muro(0, 0, 12, 10); p('L', [5, 9], [6, 9]);
    o('altar', 5, 1); o('estatua', 3, 1); o('estatua', 8, 1); o('brasero', 4, 2); o('brasero', 7, 2);
    o('sarcofago', 2, 4); o('sarcofago', 4, 4); o('sarcofago', 7, 4); o('sarcofago', 9, 4);
    o('columna', 1, 7); o('columna', 10, 7); suelo(8, 7, 2, 2, 'x'); o('trampilla', 1, 1);
  }, 'cripta')),
  plantilla('capilla', 'Capilla', 'capilla', 'Interior 8×10. Templo de pueblo: bancos para cubrirse, altar al fondo.', armar(10, 12, ({ muro, p, o }) => {
    muro(0, 0, 10, 12); p('d', [4, 11], [5, 11]); p('w', [0, 3], [0, 7], [9, 3], [9, 7]);
    o('altar', 4, 1); o('estatua', 1, 1); o('estatua', 8, 1); o('brasero', 3, 2); o('brasero', 6, 2);
    [4, 6, 8].forEach((y) => { o('banco', 1, y); o('banco', 6, y); });
  }, 'castillo')),
  plantilla('cobertizo', 'Cobertizo o granero', 'cobertizo', 'Interior 6×4. Escondite rural o taller; puerta doble para la carreta.', armar(8, 6, ({ muro, p, o }) => {
    muro(0, 0, 8, 6); p('D', [7, 2], [7, 3]); p('w', [3, 0]);
    o('heno', 1, 1); o('heno', 1, 4); o('cajas', 4, 1); o('yunque', 5, 4); o('barril', 3, 4);
  }, 'madera')),
  plantilla('campo', 'Campo abierto', 'campo', '20×14 sin muros. Camino, bosque o claro: árboles y rocas como cobertura, matorrales difíciles.', armar(20, 14, ({ o, suelo }) => {
    suelo(0, 0, 20, 14); suelo(0, 6, 20, 2, '.'); suelo(13, 1, 4, 3, 'x'); suelo(2, 10, 3, 2, 'x');
    o('arbol', 1, 1); o('arbol', 5, 2); o('arbol', 16, 10); o('arbol', 10, 11); o('arbol', 17, 2);
    o('roca', 9, 3); o('roca', 4, 9); o('roca', 14, 9); o('arbusto', 8, 9); o('arbusto', 12, 4); o('arbusto', 2, 5);
    o('tronco', 6, 8); o('fogata', 11, 6); o('carreta', 15, 5);
  }, 'bosque'), 'exterior'),
  plantilla('escalera', 'Hueco de escalera', 'escalera', 'Interior 2×3. Para unir niveles: pon su escalera y elige a dónde lleva.', armar(4, 5, ({ muro, o, p }) => {
    muro(0, 0, 4, 5); p('d', [3, 2]); o('escalera', 1, 1);
  }, 'neutro')),
  // ---------- Exteriores: calles, plazas, jardines y fachadas
  plantilla('calle', 'Calle', 'calle', '20×8. Calle de pueblo con fachadas a los lados, faroles y un puesto; persecuciones y emboscadas.', armar(22, 10, ({ muro, p, o, suelo }) => {
    suelo(0, 3, 22, 4); muro(0, 0, 8, 3); muro(8, 0, 7, 3); muro(15, 0, 7, 3); muro(0, 7, 10, 3); muro(10, 7, 12, 3);
    p('d', [4, 2], [11, 2], [18, 2], [5, 7], [15, 7]); p('w', [2, 2], [13, 2], [20, 2], [8, 7], [19, 7]);
    o('farol', 1, 3); o('farol', 20, 6); o('puesto', 9, 5); o('barril', 14, 3); o('cajas', 15, 3); o('carreta', 16, 4, true);
  }, 'ciudad'), 'exterior'),
  plantilla('plaza', 'Plaza', 'plaza', '18×14. Plaza mayor con fuente, puestos y bancos; mercado, duelo o discurso.', armar(18, 14, ({ o, suelo }) => {
    suelo(0, 0, 18, 14); o('fuente', 8, 6); o('puesto', 2, 2); o('puesto', 14, 2); o('puesto', 2, 11); o('puesto', 14, 11);
    o('banco', 6, 3); o('banco', 10, 10); o('farol', 5, 6); o('farol', 12, 7); o('arbol', 0, 6); o('arbol', 16, 6); o('estatua', 8, 1); o('cajas', 4, 2); o('barril', 13, 11);
  }, 'ciudad'), 'exterior'),
  plantilla('jardin', 'Jardín', 'jardin', '16×12. Jardín de mansión o claustro: setos, macetas y una fuente; sigilo y escondites.', armar(16, 12, ({ o, suelo }) => {
    suelo(0, 0, 16, 12); o('fuente', 7, 5); o('seto', 1, 1); o('seto', 4, 1); o('seto', 10, 1); o('seto', 13, 1); o('seto', 1, 10); o('seto', 13, 10);
    o('macetero', 6, 3); o('macetero', 9, 3); o('macetero', 6, 8); o('macetero', 9, 8); o('banco', 2, 5); o('banco', 12, 6); o('arbol', 0, 4); o('arbol', 14, 4); o('estatua', 7, 10);
  }, 'jardin'), 'exterior'),
  plantilla('fachada', 'Frente de un edificio', 'fachada', '16×10. Fachada con puerta doble, ventanas y escalones; la calle delante. Para llegar a una posada, templo o mansión.', armar(16, 11, ({ muro, p, o, suelo }) => {
    suelo(0, 6, 16, 5); muro(1, 0, 14, 6); p('d', [7, 5], [8, 5]); p('w', [3, 5], [5, 5], [10, 5], [12, 5]);
    o('farol', 6, 6); o('farol', 9, 6); o('macetero', 2, 6); o('macetero', 13, 6); o('banco', 3, 8); o('banco', 11, 8); o('barril', 0, 9); o('carreta', 13, 7, true);
  }, 'ciudad'), 'exterior'),
];

// ---------- Agrandar un mapa sin redibujarlo: repite columnas y filas de suelo (sin puertas ni ventanas, sin partir
// muebles). Así un granero de 8×6 queda de 16×12 con lo mismo, más espacio. Devuelve el nivel y cómo se mueve
// una casilla vieja (para llevar a los personajes que estaban puestos ahí).
const NO_REPETIR = new Set(['d', 'D', 'L', 'w', 'r', 'o', 'g', 'G']);
export const tamanoMinimo = (w, h) => [Math.max(w, Math.min(16, w * 2)), Math.max(h, Math.min(12, h * 2))];
export function estirar(nv, W, H) {
  let n = { ...nv, filas: [...nv.filas], obj: (nv.obj || []).map((o) => ({ ...o })) };
  const pistas = () => (n.pistas || []);
  const cortes = { x: [], y: [] };
  const puntaje = (eje, i) => {
    const largo = eje === 'x' ? n.h : n.w;
    let suelo = 0;
    for (let j = 0; j < largo; j++) {
      const c = eje === 'x' ? n.filas[j][i] : n.filas[i][j];
      if (NO_REPETIR.has(c)) return -1;
      if (PISABLE.has(c)) suelo += 1;
    }
    // No partir muebles ni escaleras de más de una casilla
    if (n.obj.some((o) => (eje === 'x' ? o.x <= i && i < o.x + o.w - 1 : o.y <= i && i < o.y + o.h - 1))) return -1;
    // Ni separar un paso de la puerta que tiene al lado (quedaría una casilla en medio)
    const secretaEn = (x, y) => n.obj.some((o) => o.k === 'puertasecreta' && o.x === x && o.y === y);
    const puertaEn = (x, y) => esPuerta(celda(n, x, y)) || secretaEn(x, y);
    const pegadoAPuerta = n.obj.some((o) => {
      if (eje === 'x') {
        for (let y = o.y; y < o.y + o.h; y++) if ((o.x + o.w - 1 === i && puertaEn(i + 1, y)) || (o.x === i + 1 && puertaEn(i, y))) return true;
        return false;
      }
      for (let x = o.x; x < o.x + o.w; x++) if ((o.y + o.h - 1 === i && puertaEn(x, i + 1)) || (o.y === i + 1 && puertaEn(x, i))) return true;
      return false;
    });
    if (pegadoAPuerta) return -1;
    // Repartir: lejos de donde ya se repitió
    const cerca = Math.min(99, ...cortes[eje].map((c) => Math.abs(c - i)));
    return suelo * 10 + Math.min(cerca, 4);
  };
  // Al repetir una línea, a veces se repite también lo que es de relleno (barriles, cajas, heno, bancos…), para
  // que el lugar más grande no quede vacío
  const RELLENO = new Set(['barril', 'cajas', 'heno', 'banco', 'mesa', 'silla', 'estante', 'arbusto', 'roca', 'macetero', 'seto', 'tronco', 'restos']);
  let veces = 0;
  const copias = (eje, i) => {
    veces += 1;
    if (veces % 2 === 0) return [];
    return n.obj.filter((o) => RELLENO.has(o.k) && (eje === 'x' ? o.x === i && o.w === 1 : o.y === i && o.h === 1))
      .map((o, j) => ({ ...o, id: `${o.id}-r${veces}${j}`, ...(eje === 'x' ? { x: i + 1 } : { y: i + 1 }) }));
  };
  const insertar = (eje, i) => {
    const extra = copias(eje, i);
    if (eje === 'x') {
      n.filas = n.filas.map((r) => r.slice(0, i + 1) + r[i] + r.slice(i + 1));
      n.obj = [...n.obj.map((o) => (o.x > i ? { ...o, x: o.x + 1 } : o)), ...extra];
      if (n.pistas) n.pistas = pistas().map((q) => (q.x > i ? { ...q, x: q.x + 1 } : q));
      n.w += 1; cortes.x = cortes.x.map((c) => (c > i ? c + 1 : c)); cortes.x.push(i + 1);
    } else {
      n.filas = [...n.filas.slice(0, i + 1), n.filas[i], ...n.filas.slice(i + 1)];
      n.obj = [...n.obj.map((o) => (o.y > i ? { ...o, y: o.y + 1 } : o)), ...extra];
      if (n.pistas) n.pistas = pistas().map((q) => (q.y > i ? { ...q, y: q.y + 1 } : q));
      n.h += 1; cortes.y = cortes.y.map((c) => (c > i ? c + 1 : c)); cortes.y.push(i + 1);
    }
  };
  const movidas = { x: [], y: [] }; // cada inserción, en coordenadas del momento
  for (const eje of ['x', 'y']) {
    const meta = eje === 'x' ? W : H;
    let guardia = 0;
    while ((eje === 'x' ? n.w : n.h) < meta && guardia++ < 80) {
      const largo = eje === 'x' ? n.w : n.h;
      let mejor = -1; let i0 = -1;
      for (let i = 1; i < largo - 1; i++) { const v = puntaje(eje, i); if (v > mejor) { mejor = v; i0 = i; } }
      if (i0 < 0 || mejor <= 0) break;
      insertar(eje, i0); movidas[eje].push(i0);
    }
  }
  const mover = (x, y) => {
    let a = x; let b = y;
    movidas.x.forEach((i) => { if (a > i) a += 1; });
    movidas.y.forEach((i) => { if (b > i) b += 1; });
    return [a, b];
  };
  return { nv: n, mover };
}
// Las plantillas pequeñas, más grandes (el granero, la habitación, el hueco de escalera…)
export const ZONAS_BASE = ZONAS_BASE_ORIG.map((z) => {
  const [W, H] = tamanoMinimo(z.datos.w, z.datos.h);
  if (W === z.datos.w && H === z.datos.h) return z;
  const { nv } = estirar({ ...z.datos, id: z.id }, W, H);
  const { id, ...datos } = nv; // eslint-disable-line no-unused-vars
  return { ...z, uso: z.uso.replace(/Interior \d+×\d+/, `Interior ${datos.w - 2}×${datos.h - 2}`), datos };
});

// ---------- Pistas del DM: «aquí hay algo» (se encuentra con Investigación o Percepción, y puede dar un objeto)
// y «falta algo aquí» (lo que el lugar necesita: «el altar se activa con un objeto de oro»). Solo las ve el DM
// hasta que se revelan. Van en el nivel, en «pistas».
export const HAB_PISTA = ['Investigación', 'Percepción', 'Arcanos', 'Historia', 'Religión', 'Naturaleza', 'Supervivencia', 'Perspicacia'];
export const pistaEn = (nv, x, y, radio = 0) => (nv?.pistas || []).find((q) => Math.max(Math.abs(q.x - x), Math.abs(q.y - y)) <= radio) || null;
export function ponerPista(nv, x, y, datos) {
  const previa = pistaEn(nv, x, y);
  const q = { id: previa?.id || `pista-${Date.now().toString(36)}-${Math.floor(Math.random() * 1e4)}`, x, y, tipo: 'hay', texto: '', hab: 'Investigación', cd: 12, objeto: '', descubierta: false, entregado: '', ...(previa || {}), ...datos };
  return { ...nv, pistas: [...(nv.pistas || []).filter((p) => p.id !== q.id), q] };
}
// Descubrir (u ocultar) un objeto: si es una puerta secreta, los pasos secretos de al lado van con ella
export function descubrirObjeto(nv, id, valor = true) {
  const o = (nv.obj || []).find((x) => x.id === id);
  if (!o) return nv;
  const junto = (p) => p.oculto && Math.abs(p.x - o.x) + Math.abs(p.y - o.y) <= 1;
  return { ...nv, obj: nv.obj.map((p) => (p.id === id || (o.k === 'puertasecreta' && junto(p)) ? { ...p, descubierta: valor } : p)) };
}
export const cambiarPista = (nv, id, patch) => ({ ...nv, pistas: (nv.pistas || []).map((q) => (q.id === id ? { ...q, ...patch } : q)) });
export const quitarPista = (nv, id) => ({ ...nv, pistas: (nv.pistas || []).filter((q) => q.id !== id) });
// Tamaño que conviene por tipo de lugar (interior, en casillas de 5 pies)
export const TAMANOS = [
  ['Pasillo', '2 a 3 de ancho · 8 a 16 de largo'], ['Habitación', '4×4 a 6×6'], ['Cobertizo', '5×4 a 8×6'],
  ['Cripta', '8×6 a 12×10'], ['Capilla', '8×10 a 10×14'], ['Taberna', '10×8 a 14×12'],
  ['Salón', '14×10 a 20×16'], ['Campo abierto', '16×12 a 30×20'],
];

// ---------- Fichas: tamaño en casillas según la criatura
export function tamanoCasillas(p) {
  const t = String(p.datos?.sub || '').toLowerCase();
  if (/gargant/.test(t)) return 4;
  if (/enorme|huge/.test(t)) return 3;
  if (/grande|large/.test(t)) return 2;
  return 1;
}
export const tienePosT = (p) => Number.isInteger(p?.pos?.tx) && Number.isInteger(p?.pos?.ty) && !!p?.pos?.tn;
// Distancia en el mapa táctico: casillas de 5 pies, la mayor de las dos direcciones, contando el tamaño de cada uno
export function distanciaT(a, b) {
  if (!tienePosT(a) || !tienePosT(b)) return null;
  if (a.pos.tn !== b.pos.tn) return { otroNivel: true };
  const sa = tamanoCasillas(a); const sb = tamanoCasillas(b);
  const dx = Math.max(0, a.pos.tx - (b.pos.tx + sb - 1), b.pos.tx - (a.pos.tx + sa - 1));
  const dy = Math.max(0, a.pos.ty - (b.pos.ty + sb - 1), b.pos.ty - (a.pos.ty + sa - 1));
  const pies = Math.max(dx, dy) * PIES;
  const alto = Math.abs((Number(a.datos?.altura) || 0) - (Number(b.datos?.altura) || 0));
  return { pies: Math.max(pies, alto) };
}
// Se puede pisar: suelo, terreno difícil o puerta abierta, sin objeto que bloquee
export function transitable(nv, x, y) {
  const c = celdaT(nv, x, y);
  if (!PISABLE.has(c)) return false;
  const o = objetoEn(nv, x, y);
  return !o || !bloqueaPaso(o);
}
// Una puerta secreta abierta se cruza; cerrada es un muro más
export const bloqueaPaso = (o) => (o?.k === 'puertasecreta' ? !o.abierta : OBJETOS[o?.k]?.paso === 'bloquea');
// Lo que los jugadores no ven del mapa: trampas y puertas secretas sin descubrir
// Oculto a los jugadores: lo que es solo del DM (trampas, puertas secretas) o un paso marcado como secreto
export const objetoOculto = (o) => (!!OBJETOS[o?.k]?.soloDm || !!o?.oculto) && !o.descubierta;

// ---------- Reglas sobre el mapa: movimiento por turno, rutas, ataques de oportunidad y cobertura
const LIBRE = PISABLE;
const fueraDeCombate = (p) => p.datos?.caido || ['incapacitado', 'inconsciente', 'paralizado', 'petrificado', 'aturdido'].some((c) => (p.datos?.condiciones || []).includes(c));
const enemigos = (a, b) => (a === 'grupo' && b === 'enemigo') || (a === 'enemigo' && b === 'grupo');

// Casillas que ocupa una ficha puesta en (x, y)
export function ocupa(p, x = p.pos?.tx, y = p.pos?.ty) {
  const s = tamanoCasillas(p); const r = [];
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) r.push([x + i, y + j]);
  return r;
}
// Distancia en casillas entre dos rectángulos (1 = casillas vecinas, 0 = se superponen)
const separacion = (ax, ay, sa, bx, by, sb) => Math.max(0, ax - (bx + sb - 1), bx - (ax + sa - 1), ay - (by + sb - 1), by - (ay + sa - 1));

// Movimiento del turno: se guarda en la posición de la ficha con la clave «ronda:turno», así se reinicia solo
// cuando cambia el turno, sin tocar el servidor.
// ---------- Luz: la hora del día oscurece los exteriores; cada piso puede encender o apagar su luz a mano
export const AMBIENTES_EXTERIORES = ['bosque', 'playa', 'nieve', 'ciudad', 'jardin', 'campo', 'mar', 'isla', 'puerto', 'desierto', 'pantano', 'feerico', 'navidad', 'feria'];
export const esExteriorNv = (nv) => !!nv && (nv.zona === 'exterior' || AMBIENTES_EXTERIORES.includes(nv.ambiente));
const LUZ_HORA = { Amanecer: 'penumbra', 'Mañana': 'dia', 'Mediodía': 'dia', Tarde: 'dia', Anochecer: 'penumbra', Noche: 'noche', Medianoche: 'noche' };
// 'dia' | 'penumbra' | 'noche'. Exteriores: según la hora. Interiores: de noche quedan en penumbra (velas y
// faroles). Cuevas y criptas: siempre a oscuras. El DM puede fijar la luz de un piso a mano (nv.oscuro).
export const esSubterraneoNv = (nv) => nv?.ambiente === 'cueva' || nv?.ambiente === 'cripta';
export function luzDe(nv, hora = '') {
  if (!nv) return 'dia';
  if (nv.oscuro === true) return 'noche';
  if (nv.oscuro === false) return 'dia';
  if (esSubterraneoNv(nv)) return 'noche';
  const h = LUZ_HORA[hora] || 'dia';
  if (esExteriorNv(nv)) return h;
  return h === 'noche' ? 'penumbra' : 'dia';
}
// Color del mapa según la hora (solo si el DM no fijó la luz de ese piso a mano)
const TINTE_INTERIOR = { Anochecer: 'rgba(200, 110, 50, 0.08)', Noche: 'rgba(10, 14, 44, 0.3)', Medianoche: 'rgba(6, 10, 36, 0.38)' };
export function tinteDe(nv, hora = '') {
  if (!nv || nv.oscuro != null || esSubterraneoNv(nv)) return null;
  return (esExteriorNv(nv) ? TINTE_HORA[hora] : TINTE_INTERIOR[hora]) || null;
}
// Fuentes de luz del piso (antorchas, fogatas, faroles, braseros, velas…): centro y radio en casillas.
// Luz brillante y tenue juntas: una antorcha ilumina 20 pies y da penumbra otros 20 (8 casillas).
export function lucesDe(nv) {
  return (nv?.obj || []).filter((o) => OBJETOS[o.k]?.luz && !o.apagada)
    .map((o) => ({ x: o.x + (o.w || OBJETOS[o.k].w) / 2, y: o.y + (o.h || OBJETOS[o.k].h) / 2, r: OBJETOS[o.k].luz, id: o.id, k: o.k }));
}
// Casillas que se ven con esa luz (sin visión en la oscuridad): de noche 4, en penumbra 12
export const radioLuz = (luz) => (luz === 'noche' ? 4 : luz === 'penumbra' ? 12 : Infinity);
// Tinte del mapa según la hora (solo exteriores)
export const TINTE_HORA = { Amanecer: 'rgba(255, 168, 96, 0.14)', Anochecer: 'rgba(240, 110, 60, 0.18)', Noche: 'rgba(8, 14, 48, 0.5)', Medianoche: 'rgba(4, 8, 32, 0.6)' };

export const claveTurno = (estado) => `${estado?.ronda || 0}:${estado?.turno || ''}`;
export function movimientoDelTurno(p, estado) {
  const k = claveTurno(estado);
  const mio = p.pos?.mk === k;
  return { usado: mio ? Number(p.pos.mu) || 0 : 0, corrio: mio && !!p.pos.mc };
}
// Velocidad efectiva: agarrado o apresado deja la velocidad en 0; derribado se arrastra (cada casilla cuesta el doble)
export function velocidadEfectiva(p, base, volando = false) {
  const cond = p.datos?.condiciones || [];
  if (cond.includes('agarrado') || cond.includes('apresado')) return { pies: 0, motivo: cond.includes('agarrado') ? 'agarrado' : 'apresado' };
  const pies = volando && Number(p.datos?.vuelo) ? Number(p.datos.vuelo) : base;
  return { pies, arrastra: cond.includes('derribado') && !volando };
}

// Rutas en el mapa táctico. Diagonales de 5 pies (sin cortar esquinas de muro). Terreno difícil y muebles que se
// cruzan cuestan el doble; volando se ignoran. No se atraviesa a enemigos en pie; a los aliados sí, pero no se
// puede terminar encima de nadie. Salir del alcance de un enemigo provoca su ataque de oportunidad (una vez cada
// uno), salvo con Destrabarse o si ya usó su reacción. Devuelve la más corta y, si hay, una que provoca menos.
export function rutasT({ nv, p, hasta, participantes, destrabarse = false, volando = false }) {
  if (!tienePosT(p) || !nv) return [];
  const s = tamanoCasillas(p);
  const otros = participantes.filter((o) => o.id !== p.id && tienePosT(o) && o.pos.tn === nv.id);
  const hostil = otros.filter((o) => enemigos(p.lado, o.lado) && !fueraDeCombate(o));
  const ocupado = new Map(); // casilla → quién
  otros.forEach((o) => ocupa(o).forEach(([x, y]) => ocupado.set(`${x},${y}`, o)));
  const arrastra = !volando && (p.datos?.condiciones || []).includes('derribado');
  const pisar = (x, y) => {
    // costo de poner la ficha con su esquina en (x, y); null si no cabe
    let dificil = false;
    for (const [cx, cy] of ocupa(p, x, y)) {
      if (!transitable(nv, cx, cy)) return null;
      const o = ocupado.get(`${cx},${cy}`);
      if (o && enemigos(p.lado, o.lado) && !fueraDeCombate(o) && !o.datos?.postura) return null;
      const ch = celda(nv, cx, cy); const ob = objetoEn(nv, cx, cy);
      const nada = Number(p.datos?.nado) > 0;
      if (!volando && (ch === 'x' || ch === ',' || ch === 'b' || (ch === '~' && !nada && !OBJETOS[ob?.k]?.flota) || OBJETOS[ob?.k]?.paso === 'dificil')) dificil = true;
    }
    return PIES * (dificil ? 2 : 1) * (arrastra ? 2 : 1);
  };
  const libreFinal = (x, y) => ocupa(p, x, y).every(([cx, cy]) => !ocupado.has(`${cx},${cy}`)) || (s === 1 && compartirCasilla(nv, p, x, y, participantes) != null);
  if (pisar(hasta.x, hasta.y) == null || !libreFinal(hasta.x, hasta.y)) return [];
  const alcance = (o) => Math.max(1, Math.round((Number(o.datos?.alcance) || 5) / PIES));
  const amenazan = (x, y) => (destrabarse ? [] : hostil.filter((o) => !o.datos?.reaccion && separacion(x, y, s, o.pos.tx, o.pos.ty, tamanoCasillas(o)) <= alcance(o)));
  const esquina = (x, y, dx, dy) => dx && dy && (!LIBRE.has(celdaT(nv, x + dx, y)) || !LIBRE.has(celdaT(nv, x, y + dy)));

  const regla = nv.diagonales || 'normal';
  const buscar = (segura) => {
    const peso = (pies, oa, diag = 0) => (segura ? oa * 100000 + pies * 10 + diag : pies * 100 + oa * 10 + diag);
    const mejor = new Map();
    const heap = [];
    const push = (e) => { heap.push(e); let i = heap.length - 1; while (i > 0) { const j = (i - 1) >> 1; if (heap[j].w <= heap[i].w) break; [heap[i], heap[j]] = [heap[j], heap[i]]; i = j; } };
    const pop = () => { const top = heap[0]; const last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1; const r = l + 1; let m = i; if (l < heap.length && heap[l].w < heap[m].w) m = l; if (r < heap.length && heap[r].w < heap[m].w) m = r; if (m === i) break; [heap[i], heap[m]] = [heap[m], heap[i]]; i = m; } } return top; };
    push({ x: p.pos.tx, y: p.pos.ty, pies: 0, oa: [], diag: 0, prev: null, w: 0 });
    let fin = null;
    while (heap.length) {
      const e = pop();
      // Con diagonales alternas el costo depende de si la próxima diagonal es la «cara»: se recuerda la paridad
      const k = regla === 'alterno' ? `${e.x},${e.y},${(e.diag || 0) % 2}` : `${e.x},${e.y}`;
      if (mejor.has(k)) continue;
      mejor.set(k, e);
      if (e.x === hasta.x && e.y === hasta.y) { fin = e; break; }
      if (e.pies > 600) continue;
      const antes = amenazan(e.x, e.y);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const x = e.x + dx; const y = e.y + dy;
        if ((regla !== 'alterno' && mejor.has(`${x},${y}`)) || esquina(e.x, e.y, dx, dy)) continue;
        const costo = pisar(x, y);
        if (costo == null) continue;
        const despues = amenazan(x, y);
        const nuevos = antes.filter((o) => !despues.includes(o) && !e.oa.includes(o));
        const oa = nuevos.length ? [...e.oa, ...nuevos] : e.oa;
        const esDiag = dx !== 0 && dy !== 0 ? 1 : 0;
        const diag = (e.diag || 0) + esDiag;
        // Diagonales según la regla del mundo: libres (5 pies), alternas (5, 10, 5…) o dobles (10)
        const veces = esDiag && (regla === 'doble' || (regla === 'alterno' && (e.diag || 0) % 2 === 1)) ? 2 : 1;
        const pies = e.pies + costo * veces;
        push({ x, y, pies, oa, diag, prev: e, w: peso(pies, oa.length, diag) });
      }
    }
    if (!fin) return null;
    const camino = []; for (let e = fin; e; e = e.prev) camino.unshift([e.x, e.y]);
    return { pies: fin.pies, oa: fin.oa, camino };
  };
  const describir = (r, nombre) => ({ nombre, pies: r.pies, camino: r.camino, ataques: r.oa.map((o) => o.datos?.nombre || 'Enemigo'), atacantes: r.oa.map((o) => o.id) });
  const corta = buscar(false);
  if (!corta) return [];
  const lista = [describir(corta, corta.oa.length ? 'La más corta' : 'Directa')];
  if (corta.oa.length) { const segura = buscar(true); if (segura && segura.oa.length < corta.oa.length) lista.push(describir(segura, 'Rodeando')); }
  const recta = Math.max(Math.abs(p.pos.tx - hasta.x), Math.abs(p.pos.ty - hasta.y)) * PIES;
  lista.push({ nombre: 'Teletransporte (Paso Brumoso y similares)', pies: recta, camino: [[p.pos.tx, p.pos.ty], [hasta.x, hasta.y]], ataques: [], atacantes: [], magia: true });
  return lista;
}
// Cuánto alcanza el movimiento que queda: 'si', 'corriendo' (gasta la acción) o 'no'
export function alcanzaT(pies, { velocidad, usado = 0, corrio = false }) {
  const tope = corrio ? velocidad * 2 : velocidad;
  if (usado + pies <= tope) return 'si';
  if (!corrio && usado + pies <= velocidad * 2) return 'corriendo';
  return 'no';
}

// Cobertura del objetivo frente al atacante: se traza la línea entre los centros y se mira lo que cruza.
// Muro o puerta cerrada → total; muebles → la que den (media o tres cuartos); otra criatura en medio → media.
export function coberturaT(nv, atacante, objetivo, participantes = []) {
  if (!nv || !tienePosT(atacante) || !tienePosT(objetivo) || atacante.pos.tn !== objetivo.pos.tn || atacante.pos.tn !== nv.id) return null;
  const sa = tamanoCasillas(atacante); const so = tamanoCasillas(objetivo);
  const ax = atacante.pos.tx + sa / 2; const ay = atacante.pos.ty + sa / 2;
  const bx = objetivo.pos.tx + so / 2; const by = objetivo.pos.ty + so / 2;
  const propias = new Set([...ocupa(atacante), ...ocupa(objetivo)].map(([x, y]) => `${x},${y}`));
  const pasos = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 4);
  const vistas = new Set();
  let mejor = null; let por = '';
  const rango = { media: 1, tres: 2, total: 3 };
  const subir = (nivel, que) => { if (!mejor || rango[nivel] > rango[mejor]) { mejor = nivel; por = que; } };
  const criaturas = participantes.filter((o) => o.id !== atacante.id && o.id !== objetivo.id && tienePosT(o) && o.pos.tn === nv.id);
  for (let i = 1; i < pasos; i++) {
    const t = i / pasos;
    const x = Math.floor(ax + (bx - ax) * t); const y = Math.floor(ay + (by - ay) * t);
    const k = `${x},${y}`;
    if (vistas.has(k) || propias.has(k)) continue;
    vistas.add(k);
    const c = celda(nv, x, y);
    if (c === '#' || c === 'D' || c === 'L') { subir('total', c === '#' ? 'un muro' : 'una puerta cerrada'); break; }
    if (c === 'w') subir('tres', 'una ventana');
    if (c === 'r' || c === 'g' || c === 'G') subir('media', 'unos barrotes');
    if (c === 'b') subir('media', 'la borda');
    const o = objetoEn(nv, x, y);
    if (o && OBJETOS[o.k]?.cobertura) subir(OBJETOS[o.k].cobertura, `${OBJETOS[o.k].nombre.toLowerCase()}`);
    const cr = criaturas.find((q) => ocupa(q).some(([qx, qy]) => qx === x && qy === y));
    if (cr) subir('media', cr.datos?.nombre || 'otra criatura');
  }
  return mejor ? { nivel: mejor, ca: COBERTURA[mejor].ca, texto: COBERTURA[mejor].texto, por } : null;
}

// Flanqueo (regla opcional) en el mapa: dos enemigos del objetivo pegados a él en lados opuestos
export function flanqueadosT(participantes) {
  const r = new Set();
  const vivos = participantes.filter((p) => tienePosT(p) && !fueraDeCombate(p));
  const centro = (p) => [p.pos.tx + tamanoCasillas(p) / 2, p.pos.ty + tamanoCasillas(p) / 2];
  vivos.forEach((t) => {
    const [tx, ty] = centro(t);
    const junto = vivos.filter((o) => o.pos.tn === t.pos.tn && enemigos(t.lado, o.lado) && distanciaT(t, o)?.pies === 5).map(centro);
    for (let i = 0; i < junto.length && !r.has(t.id); i++) for (let j = i + 1; j < junto.length; j++) {
      const [ax, ay] = junto[i]; const [bx, by] = junto[j];
      if (Math.sign(ax - tx) === -Math.sign(bx - tx) && Math.sign(ay - ty) === -Math.sign(by - ty)) { r.add(t.id); break; }
    }
  });
  return r;
}

// ---------- Niebla de guerra / Línea de visión
// Puertas secretas cerradas del piso (tapan la vista como un muro); se calcula una vez por cálculo de visión
const secretasDe = (nv) => {
  const l = (nv?.obj || []).filter((o) => o?.k === 'puertasecreta' && !o.abierta);
  return l.length ? new Set(l.map((o) => `${o.x},${o.y}`)) : null;
};
export function tieneLineaVision(nv, ax, ay, bx, by, secretas = secretasDe(nv)) {
  const dx = bx - ax;
  const dy = by - ay;
  const pasos = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 6);
  for (let i = 1; i < pasos; i++) {
    const t = i / pasos;
    const x = Math.floor(ax + dx * t);
    const y = Math.floor(ay + dy * t);
    if (x === Math.floor(ax) && y === Math.floor(ay)) continue;
    if (x === Math.floor(bx) && y === Math.floor(by)) return true;
    const c = celda(nv, x, y);
    if (c === '#' || c === 'D' || c === 'L') return false;
    if (secretas && secretas.has(`${x},${y}`)) return false; // puerta secreta cerrada: tapa como un muro
  }
  return true;
}

export function casillasVisiblesT(nv, observador, { radio = Infinity, diagonales = 'normal', luces = [] } = {}) {
  const vis = new Set();
  if (!nv || !tienePosT(observador) || observador.pos.tn !== nv.id) return vis;
  const s = tamanoCasillas(observador);
  const ox = observador.pos.tx + s / 2;
  const oy = observador.pos.ty + s / 2;

  const distancia = (x, y) => {
    const dx = Math.abs(x + 0.5 - ox);
    const dy = Math.abs(y + 0.5 - oy);
    if (diagonales === 'doble') return dx + dy;
    if (diagonales === 'alterno') return Math.max(dx, dy) + Math.floor(Math.min(dx, dy) / 2);
    return Math.max(dx, dy);
  };

  const secretas = secretasDe(nv);
  for (let y = 0; y < nv.h; y++) {
    for (let x = 0; x < nv.w; x++) {
      if (celdaT(nv, x, y) === ' ') continue;
      // Fuera de su radio, solo se ve lo que ilumina una antorcha, fogata o farol (y que esa luz llegue)
      if (Number.isFinite(radio) && distancia(x, y) > radio
        && !luces.some((l) => Math.max(Math.abs(x + 0.5 - l.x), Math.abs(y + 0.5 - l.y)) <= l.r && tieneLineaVision(nv, l.x, l.y, x + 0.5, y + 0.5, secretas))) continue;
      if (tieneLineaVision(nv, ox, oy, x + 0.5, y + 0.5, secretas)) {
        vis.add(`${x},${y}`);
      }
    }
  }
  return vis;
}

export function interactuableEn(nv, x, y) {
  if (!nv) return null;
  const c = celda(nv, x, y);
  if (esPuerta(c)) {
    const e = estadoPuerta(c); const que = esReja(c) ? 'Reja' : 'Puerta';
    return {
      tipo: 'puerta',
      x,
      y,
      estado: e,
      reja: esReja(c),
      nombre: e === 'd' ? `${que} abierta` : e === 'L' ? `${que} cerrada con seguro` : `${que} cerrada sin seguro`,
    };
  }
  if (c === 'r') return { tipo: 'ventana', x, y, nombre: 'Barrotes' };
  if (c === 'w') return { tipo: 'ventana', x, y, nombre: 'Ventana' };
  const o = objetoEn(nv, x, y);
  if (o && OBJETOS[o.k]?.revisar) return { tipo: 'objeto', x, y, obj: o, nombre: OBJETOS[o.k].nombre };
  return null;
}

// Dos criaturas pueden compartir la casilla de un mueble si una está encima o debajo y la otra al lado (en el
// suelo). Devuelve la postura con que llega la nueva ('' suelo, 'encima', 'debajo') o null si no cabe.
export function compartirCasilla(nv, p, x, y, participantes) {
  const otros = participantes.filter((o) => o.id !== p.id && tienePosT(o) && o.pos.tn === nv?.id && ocupa(o).some(([ox, oy]) => ox === x && oy === y));
  if (!otros.length) return '';
  if (tamanoCasillas(p) > 1 || otros.some((o) => tamanoCasillas(o) > 1)) return null;
  const pe = posturaEn(nv, x, y);
  if (!pe) return null;
  const usadas = new Set(otros.map((o) => o.datos?.postura || ''));
  return ['', pe.encima ? 'encima' : null, pe.debajo ? 'debajo' : null].find((k) => k != null && !usadas.has(k)) ?? null;
}

// Muebles sólidos (barra, cajas, barriles, mesas…): se saltan por encima como terreno difícil, pero nadie se
// queda en su casilla sin la acción de subirse o meterse debajo. Plantas, escombros y huecos sí se pisan.
const PISABLES_DIFICILES = new Set(['arbusto', 'seto', 'coral', 'escombros', 'brecha', 'ventanarota', 'pisoroto', 'fogata']);
export function muebleSolido(o) {
  const d = OBJETOS[o?.k];
  return !!d && d.paso === 'dificil' && !d.suelo && !d.escalera && !d.abre && !PISABLES_DIFICILES.has(o.k);
}
// Para un jugador: ¿puede terminar su movimiento en (x, y) sin subirse? Devuelve el mueble que lo impide o null.
export function muebleQueImpide(nv, x, y) {
  const o = objetoEn(nv, x, y);
  return o && muebleSolido(o) ? { obj: o, nombre: OBJETOS[o.k].nombre, encima: !!OBJETOS[o.k].encima, debajo: !!OBJETOS[o.k].debajo } : null;
}

export function posturaEn(nv, x, y) {
  const o = objetoEn(nv, x, y);
  if (!o) return null;
  const def = OBJETOS[o.k];
  if (!def?.encima && !def?.debajo) return null;
  return { obj: o, nombre: def.nombre, encima: !!def.encima, debajo: !!def.debajo };
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\usoObjetos.js
// «Para qué sirve» cada objeto no mágico de la mochila y del baúl (Player's Handbook 2024), en nuestras palabras:
// equipo de aventura, herramientas (característica, usos con su CD y qué fabricas), juegos, instrumentos,
// canalizadores, munición, armas y armaduras. Los objetos mágicos ya tienen su «qué hace» en el baúl.
import { OBJETOS } from './equipo';
import { WEAPONS, ARMORS, MASTERY_TEXT } from './dndData';

const CD8 = 'CD 8 + tu modificador de DES + tu bonificador de competencia';
const LANZAR = 'Lo arrojas en lugar de uno de tus ataques de la acción de Ataque, a una criatura u objeto a 20 pies o menos';

// Herramientas: [característica, usos, qué fabricas]
const H = (ab, usos, fabrica) => ({ ab, usos, fabrica });
export const HERRAMIENTAS = {
  alquimista: H('INT', 'identificar una sustancia (CD 15) · encender un fuego (CD 15)', 'ácido, fuego de alquimista, componentes, aceite, papel y perfume'),
  cervecero: H('INT', 'detectar una bebida envenenada (CD 15) · identificar un alcohol (CD 10)', 'antitoxina'),
  caligrafia: H('DES', 'escribir un texto con trazos difíciles de falsificar (CD 15)', 'tinta y pergaminos de conjuro'),
  carpintero: H('FUE', 'sellar o abrir a la fuerza una puerta o un contenedor (CD 20)', 'garrotes, bastones, barriles, cofres, escaleras, pértigas y antorchas'),
  cartografo: H('SAB', 'dibujar un mapa fiel de una zona pequeña (CD 15)', 'mapas'),
  zapatero: H('DES', 'ajustar un calzado para que quien lo lleve tenga Ventaja en su próxima prueba de Acrobacias (CD 10)', 'calzado y equipo de escalada'),
  cocina: H('SAB', 'mejorar el sabor de una comida (CD 10) · detectar comida envenenada o podrida (CD 15)', 'raciones'),
  soplador: H('INT', 'saber qué contuvo un objeto de vidrio en las últimas 24 horas (CD 15)', 'botellas, frascos, lupas, catalejos y viales'),
  joyero: H('INT', 'saber cuánto vale una gema (CD 15)', 'canalizadores arcanos y símbolos sagrados'),
  peletero: H('DES', 'grabar un dibujo en un objeto de cuero (CD 10)', 'armaduras de cuero, mochilas, bolsas, odres y aljabas'),
  albanil: H('FUE', 'tallar un símbolo o un agujero en la piedra (CD 10)', 'polipastos y bloques de piedra'),
  pintor: H('SAB', 'pintar una imagen reconocible de algo que viste (CD 10)', 'canalizadores druídicos y símbolos sagrados'),
  alfarero: H('INT', 'saber qué contuvo una vasija de barro en las últimas 24 horas (CD 15)', 'jarras y lámparas'),
  herrero: H('FUE', 'abrir a la fuerza una puerta o un contenedor (CD 20)', 'armas cuerpo a cuerpo, armaduras medianas y pesadas, munición, cadenas, palancas y garfios'),
  chapucero: H('DES', 'armar algo pequeño con chatarra en 1 hora, que se rompe al minuto (CD 20)', 'campanas, cerraduras, grilletes, polipastos, espejos y linternas'),
  tejedor: H('DES', 'remendar una prenda (CD 10) · coser un dibujo (CD 10)', 'ropa, cestas, petates, mantas, cuerdas, redes, sacos y tiendas'),
  tallador: H('DES', 'tallar un dibujo en madera (CD 10)', 'garrotes, bastones, arcos, flechas, virotes y canalizadores arcanos y druídicos'),
  disfraces: H('CAR', 'maquillarte para cambiar tu aspecto (CD 10)', 'disfraces'),
  falsificacion: H('DES', 'imitar diez palabras o menos de la letra de otra persona (CD 15) · copiar un sello de cera (CD 20)', 'nada: solo falsificas documentos'),
  herborista: H('INT', 'identificar una planta (CD 10)', 'antitoxina, velas, kits de sanador y pociones de curación'),
  navegante: H('SAB', 'trazar un rumbo (CD 10) · saber dónde estás mirando las estrellas (CD 15)', 'nada'),
  envenenador: H('INT', 'detectar si algo está envenenado (CD 10)', 'veneno básico'),
  ladron: H('DES', 'forzar una cerradura (CD 15) · desarmar una trampa (CD 15)', 'nada'),
};
const JUEGO = 'Juego (pruebas de SAB; con competencia sumas tu bonificador): descubrir si alguien hace trampa (CD 10) o ganar una partida (CD 20).';
const INSTRUMENTO = 'Instrumento (pruebas de CAR; con competencia sumas tu bonificador): tocar una melodía conocida (CD 10) o improvisar una (CD 15). El Bardo puede usarlo como canalizador de sus conjuros.';
const ARCANO = 'Canalizador arcano: el Hechicero, el Brujo y el Mago (y el Artífice) lo usan en lugar de los componentes materiales sin precio de sus conjuros.';
const DRUIDICO = 'Canalizador druídico: el Druida y el Explorador lo usan en lugar de los componentes materiales sin precio de sus conjuros.';
const SAGRADO = 'Símbolo sagrado: el Clérigo y el Paladín lo usan en lugar de los componentes materiales sin precio de sus conjuros. Puede ir grabado en el escudo o colgado a la vista.';

export const USO = {
  acido: `${LANZAR}: salvación de DES (${CD8}) o 2d6 de ácido.`,
  'fuego-alquimista': `${LANZAR}: salvación de DES (${CD8}) o 1d4 de fuego y queda Ardiendo.`,
  antitoxina: 'Acción adicional para beberla: durante 1 hora tienes Ventaja en las salvaciones para evitar o terminar el estado Envenenado.',
  mochila: 'Guarda hasta 30 lb de equipo. Puedes colgarle por fuera un petate o una cuerda.',
  'bolas-rodamiento': 'Con una acción las esparces en un cuadrado de 10 pies a 10 pies o menos. Quien entre en esa zona hace una salvación de DES CD 10 o queda Derribado. Recogerlas lleva 10 minutos.',
  barril: 'Guarda hasta 40 galones de líquido o 4 pies cúbicos de sólidos.',
  cesta: 'Guarda hasta 40 lb.',
  petate: 'Mientras duermes en él, superas solo las salvaciones contra el frío extremo.',
  campana: 'Su sonido se oye hasta a 60 pies. Sirve de alarma colgada en una puerta o en un hilo.',
  manta: 'Envuelto en ella tienes Ventaja en las salvaciones contra el frío extremo.',
  polipasto: 'Con él levantas hasta cuatro veces el peso que podrías levantar normalmente.',
  libro: 'Si consultas un libro fiel sobre un tema, tienes +5 en las pruebas de INT (Arcanos, Historia, Naturaleza o Religión) sobre ese tema.',
  'libro-conjuros': 'El libro del Mago: 100 páginas donde copias tus conjuros. Sin él no puedes preparar conjuros nuevos.',
  botella: 'Guarda hasta 1,5 pintas de líquido.',
  cubo: 'Guarda hasta medio pie cúbico (unos 3 galones).',
  abrojos: 'Con una acción los esparces en un cuadrado de 5 pies a 5 pies o menos. Quien entre hace una salvación de DES CD 15 o recibe 1 de perforante y su velocidad baja a 0 hasta el inicio de su próximo turno.',
  vela: 'Arde 1 hora: luz brillante a 5 pies y tenue 5 pies más.',
  'estuche-virotes': 'Guarda hasta 20 virotes.',
  'estuche-mapas': 'Guarda hasta 10 hojas de papel o pergamino.',
  cadena: 'Con una acción atas a una criatura Agarrada, Incapacitada o Apresada que esté a 5 pies (prueba de FUE (Atletismo) CD 13): queda Apresada hasta que se libere. Romperla es muy difícil.',
  cofre: 'Guarda hasta 12 pies cúbicos.',
  'equipo-escalada': 'Con una acción te anclas: no puedes caer más de 25 pies desde el punto de anclaje ni alejarte más de 25 pies de él.',
  'bolsa-componentes': 'Reemplaza los componentes materiales de tus conjuros que no tengan precio ni se gasten.',
  palanca: 'Tienes Ventaja en las pruebas de FUE en las que haga palanca (abrir una puerta atascada, levantar una losa).',
  frasco: 'Guarda 1 pinta de líquido.',
  garfio: 'Con una acción lo lanzas a una baranda, cornisa u otro saliente a 50 pies o menos (prueba de DES (Acrobacias) CD 13 para que agarre). Atado a una cuerda, sirve para trepar.',
  'kit-sanador': 'Tiene 10 usos. Con una acción gastas uno para estabilizar a una criatura a 0 PG sin hacer la prueba de SAB (Medicina). Con la dote Sanador también curas con él.',
  'agua-bendita': `${LANZAR}: salvación de DES (${CD8}) o 2d8 de radiante si es un infernal o un muerto viviente.`,
  'trampa-caza': 'Con una acción la armas. Quien la pise hace una salvación de DES CD 13 o recibe 1d4 de perforante y su velocidad baja a 0 hasta liberarse (FUE (Atletismo) CD 13).',
  tinta: 'Alcanza para unas 50 páginas.',
  pluma: 'Para escribir con tinta.',
  jarra: 'Guarda hasta 1 galón de líquido.',
  escalera: 'Mide 10 pies.',
  lampara: 'Arde 6 horas con un frasco de aceite: luz brillante a 15 pies y tenue 30 pies más.',
  'linterna-sorda': 'Arde 6 horas con un frasco de aceite: luz brillante en un cono de 60 pies y tenue 60 pies más. Puedes taparla para que solo dé luz tenue a 5 pies.',
  'linterna-capucha': 'Arde 6 horas con un frasco de aceite: luz brillante a 30 pies y tenue 30 pies más. Con una acción adicional bajas la capucha y solo da luz tenue a 5 pies.',
  cerradura: 'Viene con su llave. Sin la llave, abrirla pide herramientas de ladrón y una prueba de DES (Juego de Manos) CD 15.',
  lupa: 'Tienes Ventaja en las pruebas para tasar o examinar un objeto pequeño y lleno de detalles. Con sol directo puedes encender un fuego en 5 minutos.',
  grilletes: 'Con una acción encadenas a una criatura Pequeña o Mediana Agarrada, Incapacitada o Apresada que esté a 5 pies (FUE (Atletismo) CD 13): queda Apresada. Vienen con su llave.',
  mapa: 'Si consultas un mapa fiel, tienes +5 en las pruebas de SAB (Supervivencia) para orientarte en esa zona.',
  espejo: 'Para mirar tras las esquinas, hacer señales con el sol o arreglarte.',
  red: `La arrojas en lugar de uno de tus ataques de la acción de Ataque, a una criatura a 15 pies o menos: salvación de DES (${CD8}) o queda Apresada hasta liberarse (acción y FUE (Atletismo) CD 10). La red tiene CA 10 y 5 PG.`,
  aceite: `${LANZAR}: si falla la salvación de DES (${CD8}) queda empapada, y si recibe daño de fuego antes de 1 minuto, recibe 5 de fuego más. También lo viertes en el suelo (5 pies) y, encendido, quema 2 asaltos. Es el combustible de lámparas y linternas.`,
  papel: 'Una hoja para escribir o dibujar.',
  pergamino: 'Una hoja para escribir; también para copiar pergaminos de conjuro con útiles de caligrafía.',
  perfume: 'Un frasco de 4 onzas de perfume.',
  veneno: 'Con una acción adicional untas un arma o hasta tres piezas de munición. Durante 1 minuto, al impactar el objetivo recibe 1d4 de veneno más.',
  pertiga: 'Mide 10 pies: tocas cosas a esa distancia (tantear trampas, el fondo de un pozo).',
  olla: 'Guarda hasta 1 galón. Para cocinar.',
  'pocion-curacion': 'Recuperas 2d4 + 2 PG al beberla (acción adicional; dársela a otra criatura es una acción). En la Liga: tú con acción adicional, otro con acción.',
  bolsa: 'Guarda hasta 6 lb (monedas, gemas, componentes).',
  carcaj: 'Guarda hasta 20 flechas.',
  ariete: 'Tienes +4 en las pruebas de FUE para derribar puertas. Si otra persona te ayuda, además tienes Ventaja.',
  raciones: 'Comida para un día de viaje.',
  tunica: 'Ropa sencilla de una pieza.',
  cuerda: 'Mide 50 pies. Con una acción atas a una criatura Agarrada, Incapacitada o Apresada (FUE (Atletismo) CD 15). Para romperla hace falta una prueba de FUE (Atletismo) CD 20.',
  saco: 'Guarda hasta 30 lb.',
  pala: 'Para cavar: una hora de trabajo abre un hoyo de 5 pies de lado.',
  silbato: 'Su sonido se oye hasta a 600 pies.',
  'pergamino-truco': 'Si el truco está en tu lista de conjuros, lo lanzas leyendo el pergamino sin componentes; luego se deshace. Si no está en tu lista, no puedes usarlo.',
  'pergamino-nv1': 'Si el conjuro está en tu lista, lo lanzas leyendo el pergamino sin componentes; luego se deshace. Si no está en tu lista, no puedes usarlo.',
  clavos: 'Para atascar una puerta o fijar una cuerda. Clavarlos hace ruido.',
  catalejo: 'Lo que miras se ve al doble de su tamaño.',
  cordel: 'Mide 10 pies. Para atar paquetes o hacer una alarma con la campana.',
  tienda: 'Refugio para dos criaturas Pequeñas o Medianas.',
  yesquero: 'Con una acción adicional enciendes una vela, lámpara, linterna o antorcha. Encender otro fuego lleva 1 minuto.',
  antorcha: 'Arde 1 hora: luz brillante a 20 pies y tenue 20 pies más. Como arma improvisada hace 1 de fuego.',
  vial: 'Guarda hasta 4 onzas de líquido.',
  odre: 'Lleva 4 pintas de agua.',
  'ropa-fina': 'Ropa elegante para la corte o una fiesta de nobles.',
  'ropa-viaje': 'Ropa resistente para el camino.',
  disfraz: 'Ropa y accesorios para hacerte pasar por otra persona. Junto con los útiles de disfraz completa el papel.',
  flecha: 'Munición de arcos: puedes recuperar la mitad tras el combate (1 minuto buscando).',
  virote: 'Munición de ballestas: puedes recuperar la mitad tras el combate (1 minuto buscando).',
  'bala-honda': 'Munición de la honda: puedes recuperar la mitad tras el combate (1 minuto buscando).',
  aguja: 'Munición de la cerbatana: puedes recuperar la mitad tras el combate (1 minuto buscando).',
  'bala-fuego': 'Munición de armas de fuego (pistola, mosquete): se gasta al disparar.',
  cristal: ARCANO, orbe: ARCANO, vara: ARCANO, 'baston-arcano': `${ARCANO} También sirve como bastón largo.`, varita: ARCANO,
  muerdago: DRUIDICO, 'baston-madera': `${DRUIDICO} También sirve como bastón largo.`, 'varita-tejo': DRUIDICO,
  amuleto: SAGRADO, emblema: SAGRADO, relicario: SAGRADO,
  dados: JUEGO, 'ajedrez-dragones': JUEGO, naipes: JUEGO, 'tres-dragones': JUEGO,
  gaita: INSTRUMENTO, tambor: INSTRUMENTO, dulcemele: INSTRUMENTO, flauta: INSTRUMENTO, cuerno: INSTRUMENTO, laud: INSTRUMENTO, lira: INSTRUMENTO, zampona: INSTRUMENTO, chirimia: INSTRUMENTO, viola: INSTRUMENTO,
};
// Además de lo de su herramienta (algunos rasgos del PHB las usan)
const EXTRA = {
  envenenador: 'Con la dote Envenenador preparas dosis que ignoran la Resistencia al veneno; el Pícaro necesita estos útiles para el Golpe Astuto de veneno.',
  disfraces: 'El Asesino y el Charlatán los usan para hacerse pasar por otros.',
  ladron: 'El Pícaro los usa para forzar cerraduras y desarmar trampas.',
};

const sinTildes = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Texto de «para qué sirve» de un objeto (por su ref de la mochila o por su nombre). '' si no hay. */
export function usoObjeto({ ref = '', nombre = '' } = {}) {
  let r = String(ref || '');
  if (!r && nombre) {
    const n = sinTildes(nombre);
    const o = OBJETOS.find((x) => sinTildes(x.name) === n || sinTildes(x.en) === n);
    const w = !o && WEAPONS.find((x) => sinTildes(x.name) === n);
    const a = !o && !w && Object.entries(ARMORS).find(([k, x]) => k !== 'ninguna' && sinTildes(x.name) === n);
    r = o ? o.id : w ? `a:${w.id}` : a ? `r:${a[0]}` : n === 'escudo' ? 'escudo' : '';
  }
  if (!r) return '';
  if (r.startsWith('a:')) {
    const w = WEAPONS.find((x) => x.id === r.slice(2));
    if (!w) return '';
    const cat = w.cat === 'marcial' ? 'Arma marcial' : 'Arma simple';
    return `${cat}: ${w.dmg} de daño ${w.type}${w.props ? ` · ${w.props}` : ''}. Si tienes competencia, sumas tu bonificador al ataque.${w.mastery ? ` Maestría ${w.mastery}: ${MASTERY_TEXT[w.mastery] || ''} (solo si la elegiste).` : ''}`;
  }
  if (r.startsWith('r:')) {
    const a = ARMORS[r.slice(2)];
    if (!a) return '';
    const des = a.dexMax >= 99 ? ' + tu DES' : a.dexMax > 0 ? ` + tu DES (máx. ${a.dexMax})` : '';
    const tiempo = { Ligera: '1 minuto', Media: '5 minutos', Pesada: '10 minutos' }[a.type] || '';
    return `Armadura ${String(a.type || '').toLowerCase()}: CA ${a.base}${des}.${a.fuerza ? ` Pide FUE ${a.fuerza}: sin ella, −10 pies de velocidad.` : ''}${a.sigilo ? ' Desventaja en Sigilo.' : ''} Sin competencia, Desventaja en todas tus pruebas d20 de FUE o DES (también los ataques) y no puedes lanzar conjuros.${tiempo ? ` Ponértela lleva ${tiempo}.` : ''}`;
  }
  if (r === 'escudo') return '+2 a la CA mientras lo llevas en una mano. Ponértelo o quitártelo es una acción. Sin competencia no te da la CA.';
  const h = HERRAMIENTAS[r];
  if (h) return `Herramienta (pruebas de ${h.ab}; con competencia sumas tu bonificador): ${h.usos}. Si además eres competente en la habilidad de la prueba, tienes Ventaja. Fabricas: ${h.fabrica}.${EXTRA[r] ? ` ${EXTRA[r]}` : ''}`;
  return USO[r] || '';
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\libro\datosLibro.js
// «Zelkova: hojas, ramas y raíces»: índice, personajes, línea de tiempo y significado de los nombres.
// Todo lo que está aquí se puede leer sin spoilers: los destinos y el arco final del cuaderno del autor no se publican.
// Los capítulos sin escribir muestran solo su planta, lo que significa en el lenguaje de las flores y una nota de herbolario.

export const LIBRO = {
  titulo: 'Zelkova',
  subtitulo: 'hojas, ramas y raíces',
  compendio: 'Compendio de un herbolista',
  epigrafe: 'Quien nombra una flor promete no olvidarla. Tenga cuidado el lector con lo que promete.',
  autor: 'Zazu · Taller de Objetos Arcanos',
};

// Las dos partes del libro. «escrito» = ya tiene texto (textoCapitulos.js); el resto está «en el huerto»
export const PARTES = [
  { id: 'i', nombre: 'Primera parte', titulo: 'El que se escapó', resumen: 'La historia de Zazu: un convento, un hermano, un barón y un árbol que presta nombres.' },
  { id: 'ii', nombre: 'Segunda parte', titulo: 'Las hojas nuevas', resumen: 'Un diario abandonado en una feria y siete marcados que no saben que comparten la misma deuda.' },
];

export const CAPITULOS = [
  { id: 'nomeolvides', num: 'I', color: { flor: '#4f7fc4', claro: '#e6eefa', hondo: '#26467a' }, musica: { modo: 'eolio', tonica: 'D' }, parte: 'i', planta: 'Nomeolvides', latin: 'Myosotis', sentido: 'Memoria', escrito: true },
  { id: 'cicuta', num: 'II', color: { flor: '#6f8c5c', claro: '#edf2e6', hondo: '#38502c' }, musica: { modo: 'frigio', tonica: 'E' }, parte: 'i', planta: 'Cicuta', latin: 'Conium maculatum', sentido: 'El veneno que parece hierba buena', escrito: true },
  { id: 'belladona', num: 'III', color: { flor: '#7a3f8e', claro: '#f2e7f5', hondo: '#41204e' }, musica: { modo: 'frigio', tonica: 'B' }, parte: 'i', planta: 'Belladona', latin: 'Atropa belladonna', sentido: 'La belleza que mata', escrito: true },
  { id: 'zelkova', num: 'IV', color: { flor: '#5c7a45', claro: '#e9f0df', hondo: '#33472a' }, musica: { modo: 'dorico', tonica: 'A' }, parte: 'i', planta: 'Zelkova', latin: 'Zelkova carpinifolia', sentido: 'El pilar', escrito: true },
  { id: 'ortiga', num: 'V', color: { flor: '#7a8f2e', claro: '#f0f3dc', hondo: '#45521a' }, musica: { modo: 'eolio', tonica: 'F#' }, parte: 'i', planta: 'Ortiga', latin: 'Urtica dioica', sentido: 'Lo que quema al tocarlo', escrito: true },
  { id: 'cizaña', num: 'VI', color: { flor: '#a8832f', claro: '#f6eed9', hondo: '#614a17' }, musica: { modo: 'frigio', tonica: 'C#' }, parte: 'i', planta: 'Cizaña', latin: 'Lolium temulentum', sentido: 'El engaño sembrado', escrito: true },
  { id: 'siempreviva', num: 'VII', color: { flor: '#9a6a87', claro: '#f5e9f0', hondo: '#59344d' }, musica: { modo: 'dorico', tonica: 'G' }, parte: 'i', planta: 'Siempreviva', latin: 'Sempervivum tectorum', sentido: 'Lo que persiste', escrito: true, nota: 'Roseta carnosa que crece en tejas y grietas, donde nada más aguanta. Sobrevive con casi nada. No confundir eso con estar bien.' },
  { id: 'azufaifo', num: 'VIII', color: { flor: '#b0443b', claro: '#f8e6e2', hondo: '#68211b' }, musica: { modo: 'eolio', tonica: 'E' }, parte: 'ii', planta: 'Azufaifo', latin: 'Ziziphus jujuba', sentido: 'Espinas y olvido', escrito: true, nota: 'Arbusto de ramas en zigzag, armadas de espinas en pares. Da un fruto rojo y dulce que, según los antiguos, hacía olvidar el camino de vuelta a casa.' },
  { id: 'lirio-lluvia', num: 'IX', color: { flor: '#c9708f', claro: '#fae9ef', hondo: '#78324e' }, musica: { modo: 'lidio', tonica: 'F' }, parte: 'ii', planta: 'Lirio de lluvia', latin: 'Zephyranthes', sentido: 'Florecer tras la tormenta', escrito: true, nota: 'Bulbo que duerme bajo la tierra seca durante meses. Basta un aguacero para que, en dos días, se abra una estrella de seis pétalos.' },
  { id: 'musgo', num: 'X', color: { flor: '#62804a', claro: '#ebf1e2', hondo: '#36492a' }, musica: { modo: 'dorico', tonica: 'D' }, parte: 'ii', planta: 'Musgo', latin: 'Bryophyta', sentido: 'Quietud', escrito: true, nota: 'No tiene raíces ni flores. Se adueña de lo que no se mueve: piedras, troncos caídos, armaduras olvidadas en el campo.' },
  { id: 'zarza', num: 'XI', color: { flor: '#7a2f50', claro: '#f4e4ec', hondo: '#45162c' }, musica: { modo: 'eolio', tonica: 'C' }, parte: 'ii', planta: 'Zarza', latin: 'Rubus ulmifolius', sentido: 'Tierra quemada', nota: 'Es la primera en volver donde hubo fuego. Sus tallos arquean, se clavan en el suelo y echan raíz otra vez, más lejos.' },
  { id: 'zinnia', num: 'XII', color: { flor: '#d36a33', claro: '#fbece1', hondo: '#7a3611' }, musica: { modo: 'mixolidio', tonica: 'G' }, parte: 'ii', planta: 'Zinnia', latin: 'Zinnia elegans', sentido: 'Los amigos ausentes', nota: 'Flor de pétalos apretados en anillos, de colores que no se apagan al secarse. Se deja en las mesas donde falta alguien.' },
  { id: 'romero', num: 'XIII', color: { flor: '#5f84a8', claro: '#e7eef5', hondo: '#2f4a66' }, musica: { modo: 'dorico', tonica: 'A' }, parte: 'ii', planta: 'Romero', latin: 'Salvia rosmarinus', sentido: 'Recuerdo', nota: 'Arbusto de hojas como agujas que huele al frotarlas. Los estudiantes lo llevaban en el pelo para no olvidar la lección.' },
  { id: 'muerdago', num: 'XIV', color: { flor: '#6f8a4f', claro: '#eef3e6', hondo: '#3a4d29' }, musica: { modo: 'frigio', tonica: 'B' }, parte: 'ii', planta: 'Muérdago', latin: 'Viscum album', sentido: 'Vivir de la savia ajena', especial: true, nota: 'No toca nunca la tierra. Brota en la rama de otro árbol y bebe de él, siempre verde, mientras su anfitrión se seca en invierno.' },
  { id: 'cardo', num: 'XV', color: { flor: '#8b4ea6', claro: '#f2e8f7', hondo: '#4b2560' }, musica: { modo: 'eolio', tonica: 'D' }, parte: 'ii', planta: 'Cardo', latin: 'Cirsium vulgare', sentido: 'La herida', nota: 'Cabeza púrpura sobre un cáliz de espinas. Sus semillas vuelan lejos con un vilano blanco, como si huyeran de la planta.' },
  { id: 'asfodelo', num: 'XVI', color: { flor: '#7d7f93', claro: '#eeeff4', hondo: '#3f4155' }, musica: { modo: 'eolio', tonica: 'A' }, parte: 'ii', planta: 'Asfódelo', latin: 'Asphodelus albus', sentido: 'La flor de los muertos', nota: 'Espiga de estrellas blancas con una vena oscura. Los poetas dicen que cubre las praderas por donde vagan las sombras.' },
  { id: 'amaranto', num: 'XVII', color: { flor: '#a3243c', claro: '#f7e2e6', hondo: '#5e1020' }, musica: { modo: 'eolio', tonica: 'F' }, parte: 'ii', planta: 'Amaranto', latin: 'Amaranthus caudatus', sentido: 'Lo que no se marchita', nota: 'Cuelga en cordones de un rojo profundo que conservan el color aunque se corten. Su nombre quiere decir «el que no se marchita».' },
  { id: 'roble', num: 'XVIII', color: { flor: '#8a6a3a', claro: '#f3ebdd', hondo: '#4f3a1d' }, musica: { modo: 'dorico', tonica: 'C' }, parte: 'ii', planta: 'Roble', latin: 'Quercus robur', sentido: 'Nobleza', nota: 'Madera de quilla y de puerta. Atrae el rayo más que ningún otro árbol, y casi siempre sigue en pie.' },
  { id: 'laurel', num: 'XIX', color: { flor: '#5e7f44', claro: '#eaf1e1', hondo: '#334a24' }, musica: { modo: 'lidio', tonica: 'D' }, parte: 'ii', planta: 'Laurel', latin: 'Laurus nobilis', sentido: 'La gloria del poeta', nota: 'Hoja perenne y aromática con la que se coronaba a los vencedores y a los poetas. También se echa al guiso.' },
  { id: 'cala', num: 'XX', color: { flor: '#b0964a', claro: '#faf5e6', hondo: '#5f4f1f' }, musica: { modo: 'lidio', tonica: 'E' }, parte: 'ii', planta: 'Cala', latin: 'Zantedeschia aethiopica', sentido: 'Ofrenda', nota: 'Una sola hoja blanca enrollada como un cáliz alrededor de un pilar dorado. Adorna por igual los altares y los funerales.' },
  { id: 'semilla', num: 'Epílogo', color: { flor: '#8a6a45', claro: '#f3ece1', hondo: '#4f3a22' }, musica: { modo: 'mayor', tonica: 'C' }, parte: 'ii', planta: 'Semilla', latin: '', sentido: 'Regreso', nota: 'Todo lo que fue el árbol cabe en ella. Espera en la oscuridad sin saber cuánto tiempo, hasta que alguien la riega.' },
].map((c) => ({ ...c, escrito: !!c.escrito }));

// Personajes, sin spoilers: lo que se sabe al empezar a leer
export const PERSONAJES = [
  {
    id: 'zazu', nombre: 'Zazu', planta: 'zuzon', plantaNombre: 'Zuzón', rol: 'El primero', especie: 'Mediano', oficio: 'Sigiloso, de daga corta y búho al hombro',
    motivo: 'Venganza',
    rasgos: ['Camina sin que crujan las tablas', 'Aprendió a contar hasta tres antes de estallar', 'Golpea la madera cuando nadie lo ve'],
    historia: 'Creció sin nombre en un convento, con un hermano menor y un idioma de golpes en la madera. Cuando se llevaron al pequeño, juró hacer lo que fuera. Un árbol le ofreció un nombre que volvía a estar disponible. Es el autor del diario que lo empieza todo.',
  },
  {
    id: 'ziziphus', nombre: 'Ziziphus', planta: 'azufaifo', plantaNombre: 'Azufaifo', rol: 'Protagonista', especie: 'Cambiaformas', oficio: 'Bardo del Colegio del Conocimiento',
    motivo: 'Curiosidad por el conocimiento',
    rasgos: ['Nadie conoce su rostro verdadero', 'Colecciona libros usados y diarios huérfanos', 'Escribe versos grises que nadie aplaude'],
    historia: 'Ha usado tantos rostros que ya no defiende ninguno como suyo. Tomó la cara y el nombre de un hombre que vio morir en un muelle, y con ellos algo más. En una feria portuaria, un cuaderno que no debería estar intacto cayó abierto a sus pies.',
  },
  {
    id: 'zefiran', nombre: 'Zefiran', antes: 'Zeren', planta: 'lirio-lluvia', plantaNombre: 'Lirio de lluvia', rol: 'Protagonista', especie: 'Humano de La Liga de Edín', oficio: 'Espadachín de llamas azules',
    motivo: 'Merecer la vida que le salvaron',
    rasgos: ['Su estoque familiar arde en azul', 'Devoto de El Viajero', 'Rebusca en los mercados baratos'],
    historia: 'De niño, una fiebre que nadie podía bajar casi se lo lleva. Una médica a la que nadie había llamado lo salvó a cambio de elegir su nombre. Iba para mago de torre, pero sus manos buscaban el acero. Hoy tiene veinticinco años y una partitura muy mala con una marca en el margen.',
  },
  {
    id: 'zuliban', nombre: 'Zuliban', antes: 'Suliban', planta: 'zulla', plantaNombre: 'Zulla', rol: 'El que rima', especie: 'Humano', oficio: 'Bardo de mala fortuna',
    motivo: 'Fama, la pidió para ayer',
    rasgos: ['Solo puede hablar en rimas', 'A veces la rima le sale sola y dice verdades', 'Tiene visiones que no sabe de dónde vienen'],
    historia: 'Cantó mal ante un gran mecenas, que sonrió, pidió la partitura y le cambió la primera letra del nombre. Desde esa tarde no puede hablar sin rimar. No es un marcado: carga con una maldición por llevar el nombre alterado.',
  },
  {
    id: 'zebastion', nombre: 'ZE-Bastion', antes: 'Zebastion', planta: 'zamia', plantaNombre: 'Zamia', rol: 'El muro', especie: 'Autómata', oficio: 'Forjado para romper líneas',
    motivo: 'Encontrar un propósito',
    rasgos: ['Meditó años sin moverse en mitad de un campo', 'Quizá tan antiguo como Zazu', 'Ahora pelea como escudo'],
    historia: 'Un artífice le grabó una Z para mejorar su directiva y le abrió una pregunta: ¿por qué? Se detuvo en pleno campo y no volvió a moverse, cubierto de musgo, hasta que una clériga rezó a su sombra sin saber que la escuchaba.',
  },
  {
    id: 'zarzak', nombre: 'Zarzak', antes: 'Zaragoza', planta: 'zarza', plantaNombre: 'Zarza', rol: 'La ira', especie: 'Goliat', oficio: 'Paladín de un juramento de venganza',
    motivo: 'Venganza',
    rasgos: ['Cada arrebato de ira lo hace más fuerte', 'Recuerda el humo y la risa de un brujo', 'Pelea a puño limpio si hace falta'],
    historia: 'Juró venganza sobre las cenizas de su pequeño clan. Cuando ya no le quedaban fuerzas, alguien le ofreció un nombre que se las devolvía. Cada vez que se enfurece, olvida un poco más de aquella noche.',
  },
  {
    id: 'zantea', nombre: 'Zantea', antes: 'Zactum', planta: 'cala', plantaNombre: 'Cala', rol: 'La fe', especie: 'Enana', oficio: 'Clériga de la Luz',
    motivo: 'Devoción a su dios',
    rasgos: ['Oye la voz de su dios desde niña', 'Incapaz de mentir', 'Lleva una marca sellada bajo el emblema de su orden'],
    historia: 'Cuando su orden supo de una marca que devoraba almas, se ofreció a portarla. La sellaron bajo el emblema de la orden. Mientras su fe resista, el sello resiste. Últimamente la voz que oye hace pausas largas.',
  },
  {
    id: 'zin', nombre: 'Zin Ocazo', planta: 'zinnia', plantaNombre: 'Zinnia', rol: 'La que oye a los muertos', especie: 'Tiflin', oficio: 'Bruja de un patrón que no está vivo',
    motivo: 'Dar paz a los muertos',
    rasgos: ['Siempre vio muertos y aprendió a no contestarles', 'Un eco le presta su poder', 'Busca un nombre que nadie recuerda'],
    historia: 'Un día, uno de los muertos no le pidió justicia ni consuelo. Le pidió otra cosa: «Dime cómo me llamaba». A cambio de que lo busque, le presta su poder.',
  },
];

// Línea de tiempo (solo lo que el libro ya cuenta o lo que se sabe al empezar la segunda parte)
export const LINEA_TIEMPO = [
  { cuando: 'Antes de los nombres', planta: 'zelkova', titulo: 'La primera marca', texto: 'Algo sin nombre cruza los mundos. Lo único que se queda quieto para escucharlo es un zelkova, y en su corteza queda la primera marca.' },
  { cuando: 'Infancia de Zazu', planta: 'nomeolvides', cap: 'nomeolvides', titulo: 'Golpes en la madera', texto: 'Dos hermanos medianos sin nombre inventan un idioma en un convento: uno es «estoy aquí»; dos, «escóndete».' },
  { cuando: 'Una noche de lluvia', planta: 'cicuta', cap: 'cicuta', titulo: 'La adopción', texto: 'Unos papeles con la tinta fresca y un carruaje negro se llevan al pequeño.' },
  { cuando: 'Tres años después', planta: 'belladona', cap: 'belladona', titulo: 'Linavich', texto: 'El mayor aprende a no hacer ruido, sale por el portón trasero y sigue al Barón hasta el norte.' },
  { cuando: 'Esa misma noche', planta: 'zelkova', cap: 'zelkova', titulo: 'El nombre Zazu', texto: 'Despierta en un bosque. Un árbol le ofrece ayuda y un nombre que vuelve a estar disponible.' },
  { cuando: 'Poco después', planta: 'ortiga', cap: 'ortiga', titulo: 'La tienda de la gula', texto: 'Un carnaval que no está en ningún mapa. Zazu sale de él con una segunda marca.' },
  { cuando: 'Cinco inviernos', planta: 'cizaña', cap: 'cizaña', titulo: 'La venganza vacía', texto: 'Tocado por las hadas, vuelve a Linavich. La chimenea arde y alguien escribió una pregunta en la pared.' },
  { cuando: 'Años de niebla', planta: 'siempreviva', cap: 'siempreviva', titulo: 'El último trato', texto: 'Sin magia y sin compañía, tres golpes de un tambor de juguete le devuelven algo que había perdido. Deja su diario a un cantinero y vuelve al carnaval.' },
  { cuando: 'Hace 22 años', planta: 'lirio-lluvia', cap: 'lirio-lluvia', titulo: 'Una médica a la puerta', texto: 'En La Liga de Edín, un niño de tres años sana de una fiebre imposible y recibe el nombre Zefiran.' },
  { cuando: 'Sin fecha', planta: 'zamia', cap: 'musgo', titulo: 'El autómata quieto', texto: 'En un campo de batalla, un autómata con una Z grabada se detiene y no vuelve a moverse.' },
  { cuando: 'Hace poco', planta: 'azufaifo', titulo: 'El rostro de un muerto', texto: 'Un cambiaformas toma la voz y el nombre de un hombre que murió solo en un muelle: Ziziphus.' },
  { cuando: 'Hoy', planta: 'azufaifo', cap: 'azufaifo', titulo: 'La feria portuaria', texto: 'Entre baúles sin dueño, el diario de Zazu cae abierto a los pies de Ziziphus. Empieza la segunda parte.' },
  { cuando: 'Esa misma tarde', planta: 'semilla', cap: 'azufaifo', titulo: 'El nombre pronunciado', texto: 'Ziziphus lee en voz alta la firma del diario. Muy lejos, varios pechos arden a la vez.' },
  { cuando: 'Al día siguiente', planta: 'lirio-lluvia', cap: 'lirio-lluvia', titulo: 'Antes del alba', texto: 'En La Liga de Edín, una madre forra una capa de viaje toda la noche. Zefiran sale hacia el este.' },
  { cuando: 'Esos mismos días', planta: 'musgo', cap: 'musgo', titulo: 'Hacia el este', texto: 'Un autómata cubierto de musgo y una clériga cuyo dios calla dejan la pradera.' },
];

// El significado de los nombres (del herbolario del autor)
export const NOMBRES = [
  { nombre: 'Zazu', planta: 'Zuzón (hierba cana), de semillas que vuelan', sentido: 'El que se le escapó a eZe', boceto: 'zuzon' },
  { nombre: 'Barón Zizan', planta: 'Del griego zizanion, la cizaña que crece disfrazada entre el trigo', sentido: 'El depredador vestido de noble', boceto: 'cizaña' },
  { nombre: 'Ziziphus', planta: 'Azufaifo; una especie se asocia al loto del olvido', sentido: 'El que sigue la historia de quien eligió olvidar', boceto: 'azufaifo' },
  { nombre: 'Zefiran', antes: 'Zeren', planta: 'Zephyranthes, el lirio de lluvia, que florece tras el aguacero', sentido: 'La vida que brota después de la fiebre', boceto: 'lirio-lluvia' },
  { nombre: 'Zuliban', planta: 'Zulla, hierba de flor roja', sentido: 'La S quebrada en Z, la voz cortada', boceto: 'zulla' },
  { nombre: 'ZE-Bastion', planta: 'Zamia, planta dura de linaje muy antiguo', sentido: 'El muro que perdura', boceto: 'zamia' },
  { nombre: 'Zarzak', antes: 'Zaragoza', planta: 'Zarza, que brota en tierra quemada', sentido: 'La ira que crece sobre las cenizas', boceto: 'zarza' },
  { nombre: 'Zantea', antes: 'Zactum', planta: 'Zantedeschia, la cala de altares y funerales', sentido: 'La fe que se ofrece en sacrificio', boceto: 'cala' },
  { nombre: 'Zin Ocazo', planta: 'Zinnia, que evoca a los amigos ausentes', sentido: 'Los muertos que piden ser recordados', boceto: 'zinnia' },
  { nombre: 'Zelkova', planta: 'Del georgiano, «pilar de piedra»', sentido: 'El árbol que sostiene los nombres', boceto: 'zelkova' },
];

// La leyenda (prólogo del mundo)
export const LEYENDA = [
  'Nadie sabe cómo se llama. «eZe» no es un nombre: es lo que queda grabado. Dos letras iguales, una frente a otra, y entre ambas un tajo. Los pocos que la han visto la leyeron en voz alta, y así se quedó.',
  'Dicen los viejos que antes de los primeros nombres hubo algo que no tenía ninguno. Cruzaba los mundos sin que nadie pudiera llamarlo, y lo que no se llama no permanece. Lo único que se quedó quieto para escucharlo fue un zelkova, el pilar de piedra. En su corteza dejó la primera marca, y desde entonces cada hoja del árbol guarda un nombre. Cuando una cae, alguien ha sido cobrado. Cuando brota de nuevo, el nombre vuelve a estar disponible.',
  'Las raíces del zelkova cruzan los planos, y por ellas caminan sus Ramas: cinco servidores que entregan los nombres que han quedado libres. Por eso parecen estar en todas partes.',
];

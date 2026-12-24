// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\detalles.js
// «Detalles» de las cartas: el texto completo de la regla, para leer lo que no cabe en la carta.
//   fuente 'srd': traducción fiel del System Reference Document 5.2.1 de Wizards of the Coast LLC
//                 (CC-BY-4.0, https://www.dndbeyond.com/srd). Se puede mostrar completo.
//   fuente 'resumen': lo que no está en el SRD (libros con derechos): explicado con nuestras palabras, más largo
//                 que la carta pero sin copiar el libro.
// Conjuros por su id; rasgos por clase y por la clave de su carta (cl_… de clase, sc_… de subclase).
import { CONJUROS_MAS } from './detallesConjuros';
import { LIBROS_DET } from './detallesLibros';

export const ATRIBUCION_SRD = 'Este texto incluye material del System Reference Document 5.2.1 («SRD 5.2.1») de Wizards of the Coast LLC, disponible en https://www.dndbeyond.com/srd, con licencia Creative Commons Atribución 4.0 Internacional (https://creativecommons.org/licenses/by/4.0/legalcode). Traducción al español de Zazu.';

const CONJUROS = {
  'burla-cruel': { fuente: 'srd', texto: `
<p><i>Truco de encantamiento (Bardo)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 60 pies · <b>Componentes:</b> V · <b>Duración:</b> Instantánea</p>
<p>Sueltas una retahíla de insultos cargados de sutiles encantamientos contra una criatura que puedas ver u oír dentro del alcance. El objetivo debe superar una tirada de salvación de Sabiduría o recibe 1d6 de daño psíquico y tiene Desventaja en la siguiente tirada de ataque que haga antes del final de su próximo turno.</p>
<p><b><i>Mejora del truco.</i></b> El daño aumenta en 1d6 cuando alcanzas los niveles 5 (2d6), 11 (3d6) y 17 (4d6).</p>` },
  prestidigitacion: { fuente: 'srd', texto: `
<p><i>Truco de transmutación (Bardo, Brujo, Hechicero, Mago)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 10 pies · <b>Componentes:</b> V, S · <b>Duración:</b> Hasta 1 hora</p>
<p>Creas un efecto mágico dentro del alcance. Elige el efecto entre las opciones siguientes. Si lanzas este conjuro varias veces, puedes tener activos a la vez hasta tres de sus efectos no instantáneos.</p>
<p><b><i>Efecto sensorial.</i></b> Creas un efecto sensorial instantáneo e inofensivo, como una lluvia de chispas, una ráfaga de viento, unas notas musicales suaves o un olor extraño.</p>
<p><b><i>Juego de fuego.</i></b> Enciendes o apagas al instante una vela, una antorcha o una pequeña fogata.</p>
<p><b><i>Limpiar o ensuciar.</i></b> Limpias o ensucias al instante un objeto de no más de 1 pie cúbico.</p>
<p><b><i>Sensación menor.</i></b> Enfrías, calientas o das sabor a hasta 1 pie cúbico de material inerte durante 1 hora.</p>
<p><b><i>Marca mágica.</i></b> Haces aparecer un color, una pequeña marca o un símbolo en un objeto o una superficie durante 1 hora.</p>
<p><b><i>Creación menor.</i></b> Creas una baratija no mágica o una imagen ilusoria que cabe en tu mano. Dura hasta el final de tu próximo turno. Una baratija no puede hacer daño y no tiene valor monetario.</p>` },
  'rayo-escarcha': { fuente: 'srd', texto: `
<p><i>Truco de evocación (Hechicero, Mago)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 60 pies · <b>Componentes:</b> V, S · <b>Duración:</b> Instantánea</p>
<p>Un haz gélido de luz blanquiazul sale disparado hacia una criatura dentro del alcance. Haz un ataque de conjuro a distancia contra el objetivo. Si impacta, recibe 1d8 de daño de frío y su Velocidad se reduce en 10 pies hasta el inicio de tu próximo turno.</p>
<p><b><i>Mejora del truco.</i></b> El daño aumenta en 1d8 cuando alcanzas los niveles 5 (2d8), 11 (3d8) y 17 (4d8).</p>` },
  perdicion: { fuente: 'srd', texto: `
<p><i>Encantamiento de nivel 1 (Bardo, Brujo, Clérigo)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 30 pies · <b>Componentes:</b> V, S, M (una gota de sangre) · <b>Duración:</b> Concentración, hasta 1 minuto</p>
<p>Hasta tres criaturas de tu elección que puedas ver dentro del alcance deben hacer cada una una tirada de salvación de Carisma. Cada vez que un objetivo que falle esta salvación haga una tirada de ataque o una tirada de salvación antes de que termine el conjuro, debe restar 1d4 a ese ataque o salvación.</p>
<p><b><i>Con un espacio de nivel superior.</i></b> Puedes elegir una criatura adicional por cada nivel del espacio por encima de 1.</p>` },
  'curar-heridas': { fuente: 'srd', texto: `
<p><i>Abjuración de nivel 1 (Bardo, Clérigo, Druida, Explorador, Paladín)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> Toque · <b>Componentes:</b> V, S · <b>Duración:</b> Instantánea</p>
<p>Una criatura que tocas recupera tantos Puntos de Golpe como 2d8 más tu modificador por aptitud mágica.</p>
<p><b><i>Con un espacio de nivel superior.</i></b> La curación aumenta en 2d8 por cada nivel del espacio por encima de 1.</p>` },
  'susurros-disonantes': { fuente: 'srd', texto: `
<p><i>Encantamiento de nivel 1 (Bardo)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 60 pies · <b>Componentes:</b> V · <b>Duración:</b> Instantánea</p>
<p>Una criatura de tu elección que puedas ver dentro del alcance oye una melodía discordante en su mente. El objetivo hace una tirada de salvación de Sabiduría. Si la falla, recibe 3d6 de daño psíquico y debe usar de inmediato su Reacción, si la tiene disponible, para alejarse de ti tanto como pueda por la ruta más segura. Si la supera, solo recibe la mitad del daño.</p>
<p><b><i>Con un espacio de nivel superior.</i></b> El daño aumenta en 1d6 por cada nivel del espacio por encima de 1.</p>` },
  'fuego-feerico': { fuente: 'srd', texto: `
<p><i>Evocación de nivel 1 (Bardo, Druida)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 60 pies · <b>Componentes:</b> V · <b>Duración:</b> Concentración, hasta 1 minuto</p>
<p>Los objetos que hay en un Cubo de 20 pies dentro del alcance quedan perfilados de luz azul, verde o violeta (a tu elección). Cada criatura dentro del Cubo también queda perfilada si falla una tirada de salvación de Destreza. Mientras dure, los objetos y las criaturas afectadas emiten Luz Tenue en un radio de 10 pies y no pueden beneficiarse de la condición Invisible.</p>
<p>Las tiradas de ataque contra una criatura u objeto afectado tienen Ventaja si el atacante puede verlo.</p>` },
  'palabra-curativa': { fuente: 'srd', texto: `
<p><i>Abjuración de nivel 1 (Bardo, Clérigo, Druida)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción Adicional · <b>Alcance:</b> 60 pies · <b>Componentes:</b> V · <b>Duración:</b> Instantánea</p>
<p>Una criatura de tu elección que puedas ver dentro del alcance recupera tantos Puntos de Golpe como 2d4 más tu modificador por aptitud mágica.</p>
<p><b><i>Con un espacio de nivel superior.</i></b> La curación aumenta en 2d4 por cada nivel del espacio por encima de 1.</p>` },
  'risa-horrible': { fuente: 'srd', texto: `
<p><i>Encantamiento de nivel 1 (Bardo, Brujo, Mago)</i> · en el SRD se llama <i>Hideous Laughter</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 30 pies · <b>Componentes:</b> V, S, M (una tarta y una pluma) · <b>Duración:</b> Concentración, hasta 1 minuto</p>
<p>Una criatura de tu elección que puedas ver dentro del alcance hace una tirada de salvación de Sabiduría. Si la falla, tiene las condiciones Derribado e Incapacitado mientras dure el conjuro. Durante ese tiempo se ríe sin control si es capaz de reír, y no puede terminar por sí misma la condición Derribado.</p>
<p>Al final de cada uno de sus turnos y cada vez que recibe daño, hace otra tirada de salvación de Sabiduría. El objetivo tiene Ventaja en la salvación si la provoca el daño. Si la supera, el conjuro termina.</p>
<p><b><i>Con un espacio de nivel superior.</i></b> Puedes elegir una criatura adicional por cada nivel del espacio por encima de 1.</p>` },
  escudo: { fuente: 'srd', texto: `
<p><i>Abjuración de nivel 1 (Hechicero, Mago)</i></p>
<p><b>Tiempo de lanzamiento:</b> Reacción, que haces cuando te impacta una tirada de ataque o eres objetivo del conjuro <i>Proyectil Mágico</i> · <b>Alcance:</b> Personal · <b>Componentes:</b> V, S · <b>Duración:</b> 1 asalto</p>
<p>Una barrera imperceptible de fuerza mágica te protege. Hasta el inicio de tu próximo turno tienes un bonificador de +5 a la CA, también contra el ataque que lo provocó, y no recibes daño de <i>Proyectil Mágico</i>.</p>` },
  'descarga-fuego': { fuente: 'srd', texto: `
<p><i>Truco de evocación (Hechicero, Mago)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 120 pies · <b>Componentes:</b> V, S · <b>Duración:</b> Instantánea</p>
<p>Lanzas una mota de fuego contra una criatura o un objeto dentro del alcance. Haz un ataque de conjuro a distancia contra el objetivo. Si impacta, recibe 1d10 de daño de fuego. Un objeto inflamable que reciba el impacto empieza a arder si nadie lo lleva puesto ni lo carga.</p>
<p><b><i>Mejora del truco.</i></b> El daño aumenta en 1d10 cuando alcanzas los niveles 5 (2d10), 11 (3d10) y 17 (4d10).</p>` },
  'mano-mago': { fuente: 'srd', texto: `
<p><i>Truco de conjuración (Bardo, Brujo, Hechicero, Mago)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 30 pies · <b>Componentes:</b> V, S · <b>Duración:</b> 1 minuto</p>
<p>Una mano espectral y flotante aparece en un punto que elijas dentro del alcance. Dura lo que dure el conjuro. Desaparece si en algún momento se aleja más de 30 pies de ti o si vuelves a lanzar este conjuro.</p>
<p>Al lanzarlo, puedes usar la mano para manipular un objeto, abrir una puerta o un recipiente sin cerrojo, guardar o sacar algo de un recipiente abierto, o vaciar el contenido de un frasco.</p>
<p>En tus turnos siguientes puedes volver a controlar la mano así con una acción de Magia. Como parte de esa acción, puedes moverla hasta 30 pies.</p>
<p>La mano no puede atacar, activar objetos mágicos ni cargar más de 10 libras.</p>` },
  mensaje: { fuente: 'srd', texto: `
<p><i>Truco de transmutación (Bardo, Druida, Hechicero, Mago)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 120 pies · <b>Componentes:</b> S, M (un alambre de cobre) · <b>Duración:</b> 1 asalto</p>
<p>Señalas a una criatura dentro del alcance y le susurras un mensaje. El objetivo (y solo él) oye el mensaje y puede responderte con un susurro que solo tú oyes.</p>
<p>Puedes lanzar este conjuro a través de objetos sólidos si conoces al objetivo y sabes que está al otro lado de la barrera. Lo bloquean el silencio mágico, 1 pie de piedra, metal o madera, o una lámina fina de plomo.</p>` },
  'proyectil-magico': { fuente: 'srd', texto: `
<p><i>Evocación de nivel 1 (Hechicero, Mago)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 120 pies · <b>Componentes:</b> V, S · <b>Duración:</b> Instantánea</p>
<p>Creas tres dardos brillantes de fuerza mágica. Cada dardo golpea a una criatura de tu elección que puedas ver dentro del alcance y le hace 1d4 + 1 de daño de fuerza. Los dardos golpean todos a la vez, y puedes dirigirlos a una sola criatura o a varias.</p>
<p><b><i>Con un espacio de nivel superior.</i></b> El conjuro crea un dardo más por cada nivel del espacio por encima de 1.</p>` },
  'manos-ardientes': { fuente: 'srd', texto: `
<p><i>Evocación de nivel 1 (Hechicero, Mago)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> Personal · <b>Componentes:</b> V, S · <b>Duración:</b> Instantánea</p>
<p>Una fina lámina de llamas sale de ti. Cada criatura en un Cono de 15 pies hace una tirada de salvación de Destreza: recibe 3d6 de daño de fuego si la falla, o la mitad si la supera.</p>
<p>Los objetos inflamables del Cono que nadie lleva puestos ni carga empiezan a arder.</p>
<p><b><i>Con un espacio de nivel superior.</i></b> El daño aumenta en 1d6 por cada nivel del espacio por encima de 1.</p>` },
  dormir: { fuente: 'srd', texto: `
<p><i>Encantamiento de nivel 1 (Bardo, Hechicero, Mago)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 60 pies · <b>Componentes:</b> V, S, M (una pizca de arena o pétalos de rosa) · <b>Duración:</b> Concentración, hasta 1 minuto</p>
<p>Cada criatura de tu elección en una Esfera de 5 pies de radio centrada en un punto dentro del alcance debe superar una tirada de salvación de Sabiduría o tiene la condición Incapacitado hasta el final de su próximo turno; entonces repite la salvación. Si falla la segunda, tiene la condición Inconsciente mientras dure el conjuro. El conjuro termina para un objetivo si recibe daño o si alguien a 5 pies usa una acción para sacudirlo y despertarlo.</p>
<p>Las criaturas que no duermen, como los elfos, o que tienen Inmunidad a la condición Agotamiento superan automáticamente las salvaciones contra este conjuro.</p>` },
  'orbe-cromatico': { fuente: 'srd', texto: `
<p><i>Evocación de nivel 1 (Hechicero, Mago)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 90 pies · <b>Componentes:</b> V, S, M (un diamante de al menos 50 po) · <b>Duración:</b> Instantánea</p>
<p>Lanzas un orbe de energía contra un objetivo dentro del alcance. Elige ácido, frío, fuego, relámpago, veneno o trueno para el orbe, y haz un ataque de conjuro a distancia. Si impacta, el objetivo recibe 3d8 de daño del tipo elegido.</p>
<p>Si sacas el mismo número en dos o más de los d8, el orbe salta a otro objetivo de tu elección a 30 pies o menos del primero. Haz una tirada de ataque contra el nuevo objetivo y una nueva tirada de daño. El orbe no puede volver a saltar salvo que lances el conjuro con un espacio de nivel 2 o más.</p>
<p><b><i>Con un espacio de nivel superior.</i></b> El daño aumenta en 1d8 por cada nivel del espacio por encima de 1. El orbe puede saltar como máximo tantas veces como el nivel del espacio gastado, y cada criatura solo puede ser objetivo una vez por lanzamiento.</p>` },
  'orden-imperiosa': { fuente: 'srd', texto: `
<p><i>Encantamiento de nivel 1 (Bardo, Clérigo, Paladín)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 60 pies · <b>Componentes:</b> V · <b>Duración:</b> Instantánea</p>
<p>Das una orden de una palabra a una criatura que puedas ver dentro del alcance. El objetivo debe superar una tirada de salvación de Sabiduría o seguir la orden en su próximo turno. Elige la orden entre estas:</p>
<p><b>Acércate.</b> El objetivo se mueve hacia ti por la ruta más corta y directa, y termina su turno si llega a 5 pies de ti.</p>
<p><b>Suelta.</b> El objetivo suelta lo que tenga en las manos y termina su turno.</p>
<p><b>Huye.</b> El objetivo pasa su turno alejándose de ti por el medio más rápido.</p>
<p><b>Arrástrate.</b> El objetivo queda Derribado y termina su turno.</p>
<p><b>Alto.</b> En su turno, el objetivo no se mueve ni hace acciones ni Acción Adicional.</p>
<p><b><i>Con un espacio de nivel superior.</i></b> Puedes afectar a una criatura más por cada nivel del espacio por encima de 1.</p>` },
  'rayo-abrasador': { fuente: 'srd', texto: `
<p><i>Evocación de nivel 2 (Hechicero, Mago)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> 120 pies · <b>Componentes:</b> V, S · <b>Duración:</b> Instantánea</p>
<p>Lanzas tres rayos de fuego. Puedes lanzarlos a un objetivo dentro del alcance o a varios. Haz un ataque de conjuro a distancia por cada rayo. Si impacta, el objetivo recibe 2d6 de daño de fuego.</p>
<p><b><i>Con un espacio de nivel superior.</i></b> Creas un rayo más por cada nivel del espacio por encima de 2.</p>` },
  'paso-brumoso': { fuente: 'srd', texto: `
<p><i>Conjuración de nivel 2 (Brujo, Hechicero, Mago)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción Adicional · <b>Alcance:</b> Personal · <b>Componentes:</b> V · <b>Duración:</b> Instantánea</p>
<p>Envuelto un instante por una niebla plateada, te teletransportas hasta 30 pies a un espacio libre que puedas ver.</p>` },
  'alterar-propio': { fuente: 'srd', texto: `
<p><i>Transmutación de nivel 2 (Hechicero, Mago)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción · <b>Alcance:</b> Personal · <b>Componentes:</b> V, S · <b>Duración:</b> Concentración, hasta 1 hora</p>
<p>Alteras tu forma física. Elige una de estas opciones. Sus efectos duran lo que el conjuro, y mientras tanto puedes usar una acción de Magia para cambiarla por otra.</p>
<p><b><i>Adaptación acuática.</i></b> Te salen branquias y membranas entre los dedos. Puedes respirar bajo el agua y ganas una Velocidad de nado igual a tu Velocidad.</p>
<p><b><i>Cambiar de aspecto.</i></b> Cambias tu apariencia: decides cómo te ves, incluidos altura, peso, rasgos de la cara, tono de voz, largo del pelo, colores y otras señas. Puedes parecer de otra especie, aunque ninguno de tus números cambia. No puedes parecer de otro tamaño, y tu forma básica no cambia: si eres bípedo, no puedes volverte cuadrúpedo, por ejemplo. Mientras dure, puedes usar una acción de Magia para volver a cambiar de aspecto así.</p>
<p><b><i>Armas naturales.</i></b> Te salen garras (cortante), colmillos (perforante), cuernos (perforante) o pezuñas (contundente). Cuando usas un Golpe sin armas para hacer daño con ellas, haces 1d6 de daño del tipo indicado en vez del daño normal del Golpe sin armas, y usas tu modificador por aptitud mágica para el ataque y el daño en vez de la Fuerza.</p>` },
  'aliento-dragon': { fuente: 'srd', texto: `
<p><i>Transmutación de nivel 2 (Hechicero, Mago)</i></p>
<p><b>Tiempo de lanzamiento:</b> Acción Adicional · <b>Alcance:</b> Toque · <b>Componentes:</b> V, S, M (un chile picante) · <b>Duración:</b> Concentración, hasta 1 minuto</p>
<p>Tocas a una criatura dispuesta y eliges ácido, frío, fuego, relámpago o veneno. Hasta que el conjuro termine, el objetivo puede usar una acción de Magia para exhalar un Cono de 15 pies. Cada criatura en esa área hace una tirada de salvación de Destreza: recibe 3d6 de daño del tipo elegido si la falla, o la mitad si la supera.</p>
<p><b><i>Con un espacio de nivel superior.</i></b> El daño aumenta en 1d6 por cada nivel del espacio por encima de 2.</p>` },
  'guarda-cuchillas': { fuente: 'resumen', texto: `
<p><i>Truco de abjuración · Manual del Jugador 2024 (no está en el SRD)</i></p>
<p><b>Lanzamiento:</b> una acción, con palabras y gestos. Dura mientras mantengas la concentración, hasta 1 minuto.</p>
<p>Mientras dure, cada vez que una criatura te ataca, resta 1d4 a su tirada de ataque. Sirve contra cualquier ataque (de arma, de conjuro o sin armas), no solo contra cuchillas.</p>
<p>Como pide concentración, no lo puedes mantener a la vez que otro conjuro de concentración (por ejemplo, <i>Fuego Feérico</i>). Conviene cuando sabes que te van a atacar varias veces y no tienes nada mejor que concentrar.</p>` },
};

const CLASES = {
  bardo: {
    'cl_inspiracion-bardica': { fuente: 'srd', texto: `
<p>Puedes inspirar a otros de forma sobrenatural con palabras, música o baile. Esta inspiración se representa con tu dado de Inspiración Bárdica, que es un d6.</p>
<p><b><i>Usar la Inspiración Bárdica.</i></b> Como Acción Adicional, puedes inspirar a otra criatura que esté a 60 pies de ti o menos y que pueda verte u oírte. Esa criatura gana uno de tus dados de Inspiración Bárdica. Una criatura solo puede tener un dado de Inspiración Bárdica a la vez.</p>
<p>Una vez durante la hora siguiente, cuando la criatura falle una Prueba d20, puede tirar el dado de Inspiración Bárdica y sumar el resultado al d20, lo que puede convertir el fallo en un éxito. El dado se gasta al tirarlo.</p>
<p><b><i>Número de usos.</i></b> Puedes otorgar un dado de Inspiración Bárdica tantas veces como tu modificador de Carisma (mínimo una), y recuperas todos los usos gastados al terminar un Descanso Largo.</p>
<p><b><i>En niveles superiores.</i></b> Tu dado de Inspiración Bárdica cambia al alcanzar ciertos niveles de Bardo: es un d8 en el nivel 5, un d10 en el nivel 10 y un d12 en el nivel 15.</p>` },
    cl_pericia: { fuente: 'srd', texto: `
<p>Ganas Pericia en dos de tus competencias de habilidad, a tu elección. Se recomiendan Interpretación y Persuasión si eres competente en ellas.</p>
<p>En el nivel 9 de Bardo, ganas Pericia en otras dos de tus competencias de habilidad, a tu elección.</p>
<p><i>Pericia</i> (glosario de reglas): duplicas tu bonificador por competencia en las pruebas de característica que hagas con esa habilidad.</p>` },
    'cl_aprendiz-de-todo': { fuente: 'srd', texto: `
<p>Puedes sumar la mitad de tu bonificador por competencia (redondeando hacia abajo) a cualquier prueba de característica que use una habilidad en la que no seas competente y que no use ya tu bonificador por competencia.</p>
<p>Por ejemplo, si haces una prueba de Fuerza (Atletismo) y no eres competente en Atletismo, puedes sumar la mitad de tu bonificador por competencia a la prueba.</p>
<p><i>En la app:</i> la iniciativa es una prueba de Destreza, así que también la mejora.</p>` },
    'cl_fuente-de-inspiracion': { fuente: 'srd', texto: `
<p>Ahora recuperas todos los usos gastados de Inspiración Bárdica al terminar un Descanso Corto o Largo.</p>
<p>Además, puedes gastar un espacio de conjuro (no requiere acción) para recuperar un uso gastado de Inspiración Bárdica.</p>` },
    cl_contraencanto: { fuente: 'srd', texto: `
<p>Puedes usar notas musicales o palabras de poder para interrumpir los efectos que influyen en la mente. Si tú o una criatura a 30 pies de ti o menos falla una tirada de salvación contra un efecto que aplica la condición Hechizado o Asustado, puedes usar una Reacción para que se repita la salvación; la nueva tirada tiene Ventaja.</p>` },
    'cl_pericia-adicional': { fuente: 'srd', texto: `
<p>En el nivel 9 de Bardo, ganas Pericia en otras dos de tus competencias de habilidad, a tu elección (además de las dos que ganaste en el nivel 2).</p>` },
    'cl_don-epico': { fuente: 'srd', texto: `
<p>Ganas una dote de Don Épico u otra dote de tu elección para la que cumplas los requisitos. Se recomienda el Don de Recuperar Conjuros.</p>` },
    'cl_secretos-magicos': { fuente: 'srd', texto: `
<p>Has aprendido secretos de diversas tradiciones mágicas. Cada vez que alcanzas un nivel de Bardo (incluido este) en el que aumenta el número de conjuros preparados de la tabla del Bardo, puedes elegir cualquiera de tus nuevos conjuros preparados de las listas de Bardo, Clérigo, Druida y Mago, y esos conjuros cuentan como conjuros de Bardo para ti.</p>
<p>Además, cada vez que reemplazas un conjuro preparado de esta clase, puedes reemplazarlo por uno de esas listas.</p>` },
    'cl_inspiracion-superior': { fuente: 'srd', texto: `
<p>Cuando tiras Iniciativa, recuperas usos gastados de Inspiración Bárdica hasta tener dos, si tenías menos.</p>` },
    'cl_palabras-de-creacion': { fuente: 'srd', texto: `
<p>Dominas dos de las Palabras de la Creación: las palabras de la vida y de la muerte. Por eso siempre tienes preparados los conjuros <i>Palabra de Poder: Sanar</i> y <i>Palabra de Poder: Matar</i>. Cuando lanzas cualquiera de los dos, puedes elegir como objetivo a una segunda criatura si está a 10 pies o menos del primer objetivo.</p>` },
    // Colegio de la Danza (Manual del Jugador 2024)
    'sc_juego-de-pies-deslumbrante': { fuente: 'resumen', texto: `<p><i>Colegio de la Danza, nivel 3 · Manual del Jugador 2024.</i> Mientras no lleves armadura ni escudo:</p><p><b>Virtuoso de la danza:</b> Ventaja en las pruebas de Interpretación al bailar.<br/><b>Defensa sin armadura:</b> tu CA base es 10 + tu Destreza + tu Carisma.<br/><b>Golpes ágiles:</b> cuando gastas un uso de Inspiración Bárdica en una acción, Acción Adicional o Reacción, puedes hacer además un Golpe sin armas.<br/><b>Daño bárdico:</b> tus Golpes sin armas usan la Destreza y hacen tu dado de Inspiración Bárdica + tu Destreza de daño contundente.</p>` },
    'sc_movimiento-inspirador': { fuente: 'resumen', texto: `<p><i>Colegio de la Danza, nivel 6 · Manual del Jugador 2024.</i> Cuando un enemigo que ves termina su turno a 5 pies de ti, puedes usar tu Reacción y un uso de Inspiración Bárdica para moverte hasta la mitad de tu velocidad, y un aliado a 30 pies puede usar su Reacción para hacer lo mismo. Ninguno provoca ataques de oportunidad.</p>` },
    'sc_pasos-en-tandem': { fuente: 'resumen', texto: `<p><i>Colegio de la Danza, nivel 6 · Manual del Jugador 2024.</i> Al tirar Iniciativa puedes gastar un uso de Inspiración Bárdica: tiras el dado, y tú y los aliados que elijas a 30 pies suman el resultado a su Iniciativa.</p>` },
    'sc_evasion-contagiosa': { fuente: 'resumen', texto: `<p><i>Colegio de la Danza, nivel 14 · Manual del Jugador 2024.</i> Cuando un efecto te pide una salvación de Destreza para recibir la mitad del daño, no recibes daño si la superas y la mitad si la fallas. Las criaturas a 5 pies de ti que hagan esa misma salvación ganan el mismo beneficio.</p>` },
    // Colegio del Glamur (Manual del Jugador 2024)
    'sc_magia-seductora': { fuente: 'resumen', texto: `<p><i>Colegio del Glamur, nivel 3 · Manual del Jugador 2024.</i> Siempre tienes preparados <i>Hechizar Persona</i> e <i>Imagen Múltiple</i>. Justo después de lanzar un conjuro de encantamiento o ilusión con un espacio, puedes obligar a una criatura que veas a 60 pies a una salvación de Sabiduría: si la falla, queda Hechizada o Asustada (tú eliges) durante 1 minuto, repitiendo la salvación al final de sus turnos. Una vez por Descanso Largo, o gastando un uso de Inspiración Bárdica.</p>` },
    'sc_manto-de-inspiracion': { fuente: 'resumen', texto: `<p><i>Colegio del Glamur, nivel 3 · Manual del Jugador 2024.</i> Como Acción Adicional gastas un uso de Inspiración Bárdica y tiras el dado: hasta tantas criaturas como tu modificador de Carisma a 60 pies ganan el doble del resultado en Puntos de Golpe Temporales, y cada una puede usar su Reacción para moverse hasta su velocidad sin provocar ataques de oportunidad.</p>` },
    'sc_manto-de-majestad': { fuente: 'resumen', texto: `<p><i>Colegio del Glamur, nivel 6 · Manual del Jugador 2024.</i> Siempre tienes preparado <i>Orden Imperiosa</i>. Como Acción Adicional lo lanzas sin espacio y, durante 1 minuto (con Concentración), puedes volver a lanzarlo así como Acción Adicional en cada turno. Una vez por Descanso Largo, o gastando un espacio de nivel 3 o más.</p>` },
    'sc_majestad-inquebrantable': { fuente: 'resumen', texto: `<p><i>Colegio del Glamur, nivel 14 · Manual del Jugador 2024.</i> Como Acción Adicional tomas un aspecto majestuoso durante 1 minuto: la primera vez en cada turno que una criatura te ataca, debe superar una salvación de Carisma o el ataque falla, porque no se atreve. Una vez por Descanso Corto o Largo.</p>` },
    // Colegio del Valor (Manual del Jugador 2024)
    'sc_inspiracion-de-combate': { fuente: 'resumen', texto: `<p><i>Colegio del Valor, nivel 3 · Manual del Jugador 2024.</i> Quien tenga uno de tus dados de Inspiración Bárdica puede usarlo también así: <b>Defensa</b> (cuando lo atacan, con su Reacción suma el dado a su CA contra ese ataque) u <b>Ofensa</b> (al impactar, suma el dado al daño).</p>` },
    'sc_entrenamiento-marcial': { fuente: 'resumen', texto: `<p><i>Colegio del Valor, nivel 3 · Manual del Jugador 2024.</i> Ganas competencia con armas marciales y entrenamiento con armadura media y escudos. Puedes usar un arma sencilla o marcial como canalizador para tus conjuros de Bardo.</p>` },
    'sc_ataque-extra': { fuente: 'resumen', texto: `<p><i>Colegio del Valor, nivel 6 · Manual del Jugador 2024.</i> Cuando haces la acción de Ataque, atacas dos veces en lugar de una. Puedes cambiar uno de esos ataques por lanzar un truco que tarde una acción.</p>` },
    'sc_magia-de-batalla': { fuente: 'resumen', texto: `<p><i>Colegio del Valor, nivel 14 · Manual del Jugador 2024.</i> Después de lanzar un conjuro que tarda una acción, puedes hacer un ataque con un arma como Acción Adicional.</p>` },
    'sc_competencias-adicionales': { fuente: 'srd', texto: `
<p><i>Colegio del Conocimiento, nivel 3.</i> Ganas competencia en tres habilidades de tu elección.</p>` },
    'sc_palabras-cortantes': { fuente: 'srd', texto: `
<p><i>Colegio del Conocimiento, nivel 3.</i> Aprendes a usar tu ingenio para distraer, confundir y minar de forma sobrenatural la confianza y la destreza de los demás. Cuando una criatura que puedas ver a 60 pies de ti o menos hace una tirada de daño o supera una prueba de característica o una tirada de ataque, puedes usar una Reacción para gastar un uso de tu Inspiración Bárdica: tira tu dado de Inspiración Bárdica y resta el resultado a la tirada de la criatura, lo que reduce el daño o puede convertir el éxito en un fallo.</p>` },
    'sc_descubrimientos-magicos': { fuente: 'srd', texto: `
<p><i>Colegio del Conocimiento, nivel 6.</i> Aprendes dos conjuros de tu elección. Pueden ser de la lista de Clérigo, Druida o Mago, o de cualquier combinación de ellas. Cada conjuro elegido debe ser un truco o un conjuro para el que tengas espacios, según la tabla del Bardo.</p>
<p>Siempre tienes preparados los conjuros elegidos y, cada vez que ganas un nivel de Bardo, puedes reemplazar uno de ellos por otro que cumpla estos requisitos.</p>` },
    'sc_habilidad-sin-par': { fuente: 'srd', texto: `
<p><i>Colegio del Conocimiento, nivel 14.</i> Cuando haces una prueba de característica o una tirada de ataque y fallas, puedes gastar un uso de Inspiración Bárdica: tira el dado de Inspiración Bárdica y suma el resultado al d20, lo que puede convertir el fallo en un éxito. Si aun así fallas, la Inspiración Bárdica no se gasta.</p>` },
  },
};

// ---------------------------------------------------------------- especies (rasgos, por la clave de su carta)
const OSCURIDAD = `
<p>Tienes Visión en la Oscuridad con un alcance de 60 pies (120 pies si eres Enano u Orco, o un Elfo drow).</p>
<p><i>Visión en la Oscuridad</i> (glosario de reglas): dentro de ese alcance ves en Luz Tenue como si fuera Luz Brillante, y en la Oscuridad como si fuera Luz Tenue. En la Oscuridad solo distingues tonos de gris.</p>`;
const ESPECIES = {
  'sp_vision-en-la-oscuridad': { fuente: 'srd', texto: OSCURIDAD },
  // Dracónido
  'sp_arma-de-aliento': { fuente: 'srd', texto: `
<p><i>Dracónido.</i> <b><i>Ascendencia Dracónica.</i></b> Tu linaje viene de un dragón progenitor. Elige el tipo de dragón: decide el daño de tu Arma de Aliento y de tu Resistencia al Daño, y también tu aspecto.</p>
<p>Negro o cobre: ácido · Azul o bronce: relámpago · Latón, oro o rojo: fuego · Verde: veneno · Plata o blanco: frío.</p>
<p><b><i>Arma de Aliento.</i></b> Cuando haces la acción de Ataque en tu turno, puedes cambiar uno de tus ataques por una exhalación de energía mágica en un Cono de 15 pies o en una Línea de 30 pies y 5 de ancho (eliges la forma cada vez). Cada criatura en esa área hace una tirada de salvación de Destreza (CD 8 + tu modificador de Constitución + tu bonificador por competencia). Si la falla, recibe 1d10 de daño del tipo de tu Ascendencia Dracónica; si la supera, la mitad. El daño aumenta en 1d10 al llegar a los niveles de personaje 5 (2d10), 11 (3d10) y 17 (4d10).</p>
<p>Puedes usar el Arma de Aliento tantas veces como tu bonificador por competencia, y recuperas todos los usos al terminar un Descanso Largo.</p>` },
  'sp_resistencia-draconica': { fuente: 'srd', texto: `
<p><i>Dracónido.</i> Tienes Resistencia al tipo de daño de tu Ascendencia Dracónica: recibes la mitad de ese daño.</p>` },
  'sp_vuelo-draconico': { fuente: 'srd', texto: `
<p><i>Dracónido, nivel 5.</i> Puedes canalizar magia dracónica para volar por un rato. Como Acción Adicional, te brotan en la espalda unas alas espectrales que duran 10 minutos, hasta que las retraes (no requiere acción) o hasta que tienes la condición Incapacitado. Mientras duran, tienes una Velocidad de vuelo igual a tu Velocidad. Las alas parecen hechas de la misma energía que tu Arma de Aliento.</p>
<p>Una vez que usas este rasgo, no puedes volver a usarlo hasta que termines un Descanso Largo.</p>` },
  // Enano
  'sp_resiliencia-enana': { fuente: 'srd', texto: `
<p><i>Enano.</i> Tienes Resistencia al daño de veneno. También tienes Ventaja en las tiradas de salvación para evitar o terminar la condición Envenenado.</p>` },
  'sp_robustez-enana': { fuente: 'srd', texto: `
<p><i>Enano.</i> Tus Puntos de Golpe máximos aumentan en 1, y vuelven a aumentar en 1 cada vez que subes de nivel.</p>` },
  'sp_afinidad-con-la-piedra': { fuente: 'srd', texto: `
<p><i>Enano.</i> Como Acción Adicional, ganas Sentido de la Vibración con un alcance de 60 pies durante 10 minutos. Para usarlo debes estar sobre una superficie de piedra o tocándola. La piedra puede ser natural o trabajada.</p>
<p>Puedes usar esta Acción Adicional tantas veces como tu bonificador por competencia, y recuperas todos los usos al terminar un Descanso Largo.</p>
<p><i>Sentido de la Vibración:</i> notas dónde están las criaturas y los objetos que se mueven y tocan el mismo suelo que tú, aunque no los veas.</p>` },
  // Elfo
  'sp_linaje-elfico': { fuente: 'srd', texto: `
<p><i>Elfo.</i> Perteneces a un linaje que te da capacidades sobrenaturales. Elige un linaje y ganas su beneficio de nivel 1. Al llegar a los niveles de personaje 3 y 5 aprendes un conjuro de nivel mayor, según la lista. Siempre lo tienes preparado; puedes lanzarlo una vez sin gastar espacio de conjuro y recuperas esa posibilidad al terminar un Descanso Largo. También puedes lanzarlo con los espacios del nivel adecuado que tengas.</p>
<p><b>Drow.</b> Nivel 1: tu Visión en la Oscuridad llega a 120 pies y conoces el truco <i>Luces Danzantes</i>. Nivel 3: <i>Fuego Feérico</i>. Nivel 5: <i>Oscuridad</i>.</p>
<p><b>Alto elfo.</b> Nivel 1: conoces el truco <i>Prestidigitación</i>; al terminar un Descanso Largo puedes cambiarlo por otro truco de la lista de Mago. Nivel 3: <i>Detectar Magia</i>. Nivel 5: <i>Paso Brumoso</i>.</p>
<p><b>Elfo de los bosques.</b> Nivel 1: tu Velocidad es de 35 pies y conoces el truco <i>Druidismo</i>. Nivel 3: <i>Zancada Prodigiosa</i>. Nivel 5: <i>Pasar sin Rastro</i>.</p>
<p>Tu aptitud mágica para estos conjuros es Inteligencia, Sabiduría o Carisma (la eliges al escoger el linaje).</p>` },
  'sp_ascendencia-feerica': { fuente: 'srd', texto: `
<p><i>Elfo.</i> Tienes Ventaja en las tiradas de salvación para evitar o terminar la condición Hechizado.</p>` },
  'sp_sentidos-agudos': { fuente: 'srd', texto: `
<p><i>Elfo.</i> Tienes competencia en la habilidad Perspicacia, Percepción o Supervivencia (a tu elección).</p>` },
  sp_trance: { fuente: 'srd', texto: `
<p><i>Elfo.</i> No necesitas dormir, y la magia no puede dormirte. Puedes terminar un Descanso Largo en 4 horas si pasas ese tiempo en una meditación parecida a un trance, durante la cual sigues consciente.</p>` },
  // Gnomo
  'sp_astucia-gnomica': { fuente: 'srd', texto: `
<p><i>Gnomo.</i> Tienes Ventaja en las tiradas de salvación de Inteligencia, Sabiduría y Carisma.</p>` },
  'sp_linaje-gnomico': { fuente: 'srd', texto: `
<p><i>Gnomo.</i> Perteneces a un linaje que te da capacidades sobrenaturales. Elige una de estas opciones; tu aptitud mágica para sus conjuros es Inteligencia, Sabiduría o Carisma (la eliges al escoger el linaje).</p>
<p><b><i>Gnomo de los bosques.</i></b> Conoces el truco <i>Ilusión Menor</i>. Además siempre tienes preparado <i>Hablar con los Animales</i>: puedes lanzarlo sin espacio de conjuro tantas veces como tu bonificador por competencia, y recuperas los usos al terminar un Descanso Largo. También puedes lanzarlo con tus espacios de conjuro.</p>
<p><b><i>Gnomo de las rocas.</i></b> Conoces los trucos <i>Remendar</i> y <i>Prestidigitación</i>. Además, puedes pasar 10 minutos lanzando <i>Prestidigitación</i> para crear un mecanismo de relojería Diminuto (CA 5, 1 PG), como un juguete, un encendedor o una caja de música. Al crearlo eliges uno de los efectos de <i>Prestidigitación</i>: el mecanismo lo produce cada vez que tú u otra criatura lo activa tocándolo como Acción Adicional. Si el efecto tiene opciones, eliges una al crearlo (por ejemplo, encender o apagar fuego, no las dos). Puedes tener tres mecanismos a la vez; cada uno se desarma a las 8 horas o cuando lo desmontas tocándolo con la acción de Usar un objeto.</p>` },
  // Goliat
  'sp_ascendencia-gigante': { fuente: 'srd', texto: `
<p><i>Goliat.</i> Desciendes de los Gigantes. Elige uno de estos beneficios, un don sobrenatural de tu ascendencia. Lo puedes usar tantas veces como tu bonificador por competencia, y recuperas los usos al terminar un Descanso Largo.</p>
<p><b><i>Salto de las nubes (gigante de las nubes).</i></b> Como Acción Adicional, te teletransportas hasta 30 pies a un espacio libre que puedas ver.</p>
<p><b><i>Quemadura del fuego (gigante de fuego).</i></b> Cuando impactas a un objetivo con una tirada de ataque y le haces daño, también puedes hacerle 1d10 de daño de fuego.</p>
<p><b><i>Escalofrío de la escarcha (gigante de escarcha).</i></b> Cuando impactas a un objetivo con una tirada de ataque y le haces daño, también puedes hacerle 1d6 de daño de frío y reducir su Velocidad en 10 pies hasta el inicio de tu próximo turno.</p>
<p><b><i>Tumbo de la colina (gigante de las colinas).</i></b> Cuando impactas a una criatura Grande o más pequeña con una tirada de ataque y le haces daño, puedes dejarla Derribada.</p>
<p><b><i>Aguante de la piedra (gigante de piedra).</i></b> Cuando recibes daño, puedes usar una Reacción para tirar 1d12, sumar tu modificador de Constitución y reducir el daño en ese total.</p>
<p><b><i>Trueno de la tormenta (gigante de las tormentas).</i></b> Cuando una criatura a 60 pies o menos te hace daño, puedes usar una Reacción para hacerle 1d8 de daño de trueno.</p>` },
  'sp_complexion-poderosa': { fuente: 'srd', texto: `
<p><i>Goliat.</i> Tienes Ventaja en las pruebas de característica para terminar la condición Apresado. Además cuentas como una categoría de tamaño más grande para calcular cuánto puedes cargar.</p>` },
  'sp_forma-grande': { fuente: 'srd', texto: `
<p><i>Goliat, nivel 5.</i> Como Acción Adicional, puedes volverte de tamaño Grande si hay espacio suficiente. La transformación dura 10 minutos o hasta que la terminas (no requiere acción). Mientras dura, tienes Ventaja en las pruebas de Fuerza y tu Velocidad aumenta en 10 pies.</p>
<p>Una vez que usas este rasgo, no puedes volver a usarlo hasta que termines un Descanso Largo.</p>` },
  // Mediano
  sp_valiente: { fuente: 'srd', texto: `
<p><i>Mediano.</i> Tienes Ventaja en las tiradas de salvación para evitar o terminar la condición Asustado.</p>` },
  'sp_agilidad-de-mediano': { fuente: 'srd', texto: `
<p><i>Mediano.</i> Puedes moverte a través del espacio de cualquier criatura que sea al menos una categoría de tamaño más grande que tú, pero no puedes detenerte en ese espacio.</p>` },
  sp_suerte: { fuente: 'srd', texto: `
<p><i>Mediano.</i> Cuando sacas un 1 en el d20 de una Prueba d20 (ataque, prueba de característica o salvación), puedes volver a tirar el dado, y debes usar el nuevo resultado.</p>` },
  'sp_sigilo-natural': { fuente: 'srd', texto: `
<p><i>Mediano.</i> Puedes hacer la acción de Esconderte aunque solo te tape una criatura que sea al menos una categoría de tamaño más grande que tú.</p>` },
  // Humano
  sp_ingenioso: { fuente: 'srd', texto: `
<p><i>Humano.</i> Ganas Inspiración Heroica cada vez que terminas un Descanso Largo.</p>
<p><i>Inspiración Heroica</i> (glosario de reglas): si la tienes, puedes gastarla para repetir cualquier dado que acabes de tirar, y debes usar el nuevo resultado. Solo puedes tener una a la vez: si ganas otra teniendo ya una, puedes dársela a otro miembro del grupo que no la tenga.</p>` },
  sp_habil: { fuente: 'srd', texto: `
<p><i>Humano.</i> Ganas competencia en una habilidad de tu elección.</p>` },
  sp_versatil: { fuente: 'srd', texto: `
<p><i>Humano.</i> Ganas una dote de Origen de tu elección. Se recomienda Hábil.</p>
<p>La dote que elegiste tiene su propia carta en tu mazo.</p>` },
  // Orco
  'sp_subidon-de-adrenalina': { fuente: 'srd', texto: `
<p><i>Orco.</i> Puedes hacer la acción de Correr como Acción Adicional. Cuando lo haces, ganas tantos Puntos de Golpe Temporales como tu bonificador por competencia.</p>
<p>Puedes usar este rasgo tantas veces como tu bonificador por competencia, y recuperas los usos al terminar un Descanso Corto o Largo.</p>` },
  'sp_aguante-implacable': { fuente: 'srd', texto: `
<p><i>Orco.</i> Cuando quedas a 0 Puntos de Golpe pero no mueres en el acto, puedes quedarte en 1 Punto de Golpe. Una vez que usas este rasgo, no puedes volver a hacerlo hasta que termines un Descanso Largo.</p>` },
  // Tiflin
  'sp_legado-demoniaco': { fuente: 'srd', texto: `
<p><i>Tiflin.</i> Recibiste un legado que te da capacidades sobrenaturales. Elige un legado y ganas su beneficio de nivel 1. Al llegar a los niveles de personaje 3 y 5 aprendes un conjuro de nivel mayor. Siempre lo tienes preparado; puedes lanzarlo una vez sin espacio de conjuro y recuperas esa posibilidad al terminar un Descanso Largo. También puedes lanzarlo con tus espacios del nivel adecuado.</p>
<p><b>Abisal.</b> Nivel 1: Resistencia al daño de veneno y el truco <i>Rociada Venenosa</i>. Nivel 3: <i>Rayo Nauseabundo</i>. Nivel 5: <i>Inmovilizar Persona</i>.</p>
<p><b>Ctónico.</b> Nivel 1: Resistencia al daño necrótico y el truco <i>Toque Gélido</i>. Nivel 3: <i>Vida Falsa</i>. Nivel 5: <i>Rayo Debilitante</i>.</p>
<p><b>Infernal.</b> Nivel 1: Resistencia al daño de fuego y el truco <i>Descarga de Fuego</i>. Nivel 3: <i>Reprensión Infernal</i>. Nivel 5: <i>Oscuridad</i>.</p>
<p>Tu aptitud mágica para estos conjuros es Inteligencia, Sabiduría o Carisma (la eliges al escoger el legado).</p>` },
  'sp_presencia-sobrenatural': { fuente: 'srd', texto: `
<p><i>Tiflin.</i> Conoces el truco <i>Taumaturgia</i>. Cuando lo lanzas con este rasgo, usa la misma aptitud mágica que tu Legado Demoníaco.</p>` },
  // Aasimar (no está en el SRD 5.2.1)
  'sp_resistencia-celestial': { fuente: 'resumen', texto: `
<p><i>Aasimar · Manual del Jugador 2024.</i> Tu sangre celestial te protege: recibes la mitad del daño necrótico y del daño radiante.</p>` },
  'sp_manos-sanadoras': { fuente: 'resumen', texto: `
<p><i>Aasimar · Manual del Jugador 2024.</i> Con una acción tocas a una criatura y tiras tantos d4 como tu bonificador por competencia: recupera esa cantidad de Puntos de Golpe. Se usa una vez y vuelve al terminar un Descanso Largo.</p>
<p>Es una curación de emergencia sin gastar conjuros: útil para levantar a un aliado caído.</p>` },
  'sp_portador-de-luz': { fuente: 'resumen', texto: `
<p><i>Aasimar · Manual del Jugador 2024.</i> Conoces el truco <i>Luz</i>, y lo lanzas con Carisma.</p>` },
  'sp_revelacion-celestial': { fuente: 'resumen', texto: `
<p><i>Aasimar · Manual del Jugador 2024, desde el nivel 3.</i> Como Acción Adicional te transformas durante 1 minuto, una vez por Descanso Largo. Eliges la forma cada vez:</p>
<p><b>Alas celestiales:</b> vuelas a tu Velocidad. <b>Resplandor interior:</b> emites luz y, al final de cada turno tuyo, cada criatura a 10 pies recibe daño radiante. <b>Mortaja necrótica:</b> las criaturas a 10 pies que no sean aliadas hacen una salvación de Carisma o quedan Asustadas hasta el final de tu próximo turno.</p>
<p>En las tres formas, una vez por turno, uno de tus ataques o conjuros que haga daño suma un daño extra igual a tu bonificador por competencia (radiante o necrótico, según la forma).</p>` },
};

// ---------------------------------------------------------------- dotes (por su id; las de origen y las del SRD)
const INICIADO = { fuente: 'srd', texto: `
<p><i>Dote de origen.</i></p>
<p><b><i>Dos trucos.</i></b> Aprendes dos trucos de tu elección de la lista de Clérigo, Druida o Mago. Tu aptitud mágica para los conjuros de esta dote es Inteligencia, Sabiduría o Carisma (la eliges al tomar la dote).</p>
<p><b><i>Conjuro de nivel 1.</i></b> Elige un conjuro de nivel 1 de la misma lista. Siempre lo tienes preparado. Puedes lanzarlo una vez sin espacio de conjuro, y recuperas esa posibilidad al terminar un Descanso Largo. También puedes lanzarlo con cualquier espacio de conjuro que tengas.</p>
<p><b><i>Cambio de conjuro.</i></b> Cada vez que subes de nivel, puedes cambiar uno de los conjuros de esta dote por otro del mismo nivel de la misma lista.</p>
<p><b><i>Repetible.</i></b> Puedes tomar esta dote más de una vez, pero cada vez con una lista distinta.</p>` };
const DOTES = {
  alerta: { fuente: 'srd', texto: `
<p><i>Dote de origen.</i></p>
<p><b><i>Competencia en Iniciativa.</i></b> Cuando tiras Iniciativa, puedes sumar tu bonificador por competencia a la tirada.</p>
<p><b><i>Intercambio de Iniciativa.</i></b> Justo después de tirar Iniciativa, puedes intercambiar tu Iniciativa con la de un aliado dispuesto del mismo combate. No puedes hacerlo si tú o el aliado tienen la condición Incapacitado.</p>` },
  'iniciado-clerigo': INICIADO, 'iniciado-druida': INICIADO, 'iniciado-mago': INICIADO,
  'atacante-salvaje': { fuente: 'srd', texto: `
<p><i>Dote de origen.</i> Has entrenado para dar golpes especialmente dañinos. Una vez por turno, cuando impactas a un objetivo con un arma, puedes tirar dos veces los dados de daño del arma y usar cualquiera de las dos tiradas contra el objetivo.</p>` },
  habil: { fuente: 'srd', texto: `
<p><i>Dote de origen.</i> Ganas competencia en cualquier combinación de tres habilidades o herramientas de tu elección.</p>
<p><b><i>Repetible.</i></b> Puedes tomar esta dote más de una vez.</p>` },
  artesano: { fuente: 'resumen', texto: `
<p><i>Dote de origen · Manual del Jugador 2024.</i></p>
<p><b>Herramientas.</b> Ganas competencia con tres herramientas de artesano a tu elección.</p>
<p><b>Descuento.</b> Cuando compras un objeto no mágico, te cuesta un 20 % menos.</p>
<p><b>Fabricar rápido.</b> Al terminar un Descanso Largo puedes fabricar una pieza de equipo sencilla (algo que se haga con una de tus herramientas, como una pala, una lámpara o una cuerda), que dura hasta tu próximo Descanso Largo.</p>` },
  sanador: { fuente: 'resumen', texto: `
<p><i>Dote de origen · Manual del Jugador 2024.</i></p>
<p><b>Médico de batalla.</b> Con un botiquín de sanador, puedes usar una acción para atender a una criatura a 5 pies: gastas un uso del botiquín y ella gasta uno de sus Dados de Golpe; tú lo tiras y recupera esos PG más tu bonificador por competencia.</p>
<p><b>Curación generosa.</b> Cuando tiras dados para curar (con un conjuro o con esta dote), cada dado que saque 1 lo puedes volver a tirar, y te quedas con el nuevo resultado.</p>` },
  'afortunado-origen': { fuente: 'resumen', texto: `
<p><i>Dote de origen · Manual del Jugador 2024.</i></p>
<p><b>Puntos de suerte.</b> Tienes tantos puntos de suerte como tu bonificador por competencia, y los recuperas al terminar un Descanso Largo.</p>
<p><b>Ventaja.</b> Al tirar un d20 para una Prueba d20, puedes gastar un punto para tener Ventaja.</p>
<p><b>Desventaja.</b> Cuando una criatura tira un d20 para atacarte, puedes gastar un punto para darle Desventaja.</p>` },
  musico: { fuente: 'resumen', texto: `
<p><i>Dote de origen · Manual del Jugador 2024.</i></p>
<p><b>Instrumentos.</b> Ganas competencia con tres instrumentos musicales a tu elección.</p>
<p><b>Canción de aliento.</b> Al terminar un Descanso Corto o Largo, puedes tocar una canción con un instrumento en el que seas competente y darle Inspiración Heroica a tantos aliados que la oigan como tu bonificador por competencia.</p>` },
  pendenciero: { fuente: 'resumen', texto: `
<p><i>Dote de origen · Manual del Jugador 2024.</i></p>
<p><b>Golpe sin armas.</b> Tus golpes sin armas hacen 1d4 + tu modificador de Fuerza de daño contundente.</p>
<p><b>Repetir daño.</b> Si sacas un 1 en el dado de daño de un golpe sin armas, puedes repetirlo y usar el nuevo resultado.</p>
<p><b>Armas improvisadas.</b> Eres competente con las armas improvisadas (una silla, una botella, una pata de mesa).</p>
<p><b>Empujón.</b> Cuando impactas con un golpe sin armas como parte de la acción de Ataque en tu turno, puedes hacer daño y además empujar al objetivo 5 pies, una vez por turno.</p>` },
  'duro-origen': { fuente: 'resumen', texto: `
<p><i>Dote de origen · Manual del Jugador 2024.</i> Tus Puntos de Golpe máximos aumentan en el doble de tu nivel de personaje al tomar la dote, y luego en 2 más cada vez que subes de nivel.</p>` },
  asi: { fuente: 'srd', texto: `
<p><i>Dote general (requisito: nivel 4 o más).</i> Aumenta en 2 una puntuación de característica de tu elección, o aumenta en 1 dos puntuaciones de característica de tu elección. Esta dote no puede subir una característica por encima de 20.</p>
<p><b><i>Repetible.</i></b> Puedes tomar esta dote más de una vez.</p>` },
  agarrador: { fuente: 'srd', texto: `
<p><i>Dote general (requisito: nivel 4 o más, Fuerza o Destreza 13 o más).</i></p>
<p><b><i>Aumento de característica.</i></b> Aumenta tu Fuerza o tu Destreza en 1, hasta un máximo de 20.</p>
<p><b><i>Golpear y agarrar.</i></b> Cuando impactas a una criatura con un golpe sin armas como parte de la acción de Ataque en tu turno, puedes usar a la vez la opción de Daño y la de Agarrar. Solo una vez por turno.</p>
<p><b><i>Ventaja al atacar.</i></b> Tienes Ventaja en las tiradas de ataque contra una criatura que tengas Apresada.</p>
<p><b><i>Luchador rápido.</i></b> No gastas movimiento extra para mover a una criatura que tengas Apresada si es de tu tamaño o más pequeña.</p>` },
  'don-combate': { fuente: 'srd', texto: `
<p><i>Don épico (requisito: nivel 19 o más).</i></p>
<p><b><i>Aumento de característica.</i></b> Aumenta una puntuación de característica de tu elección en 1, hasta un máximo de 30.</p>
<p><b><i>Puntería sin igual.</i></b> Cuando fallas una tirada de ataque, puedes impactar en su lugar. Una vez que lo usas, no puedes volver a hacerlo hasta el inicio de tu próximo turno.</p>` },
  'don-viaje': { fuente: 'srd', texto: `
<p><i>Don épico (requisito: nivel 19 o más).</i></p>
<p><b><i>Aumento de característica.</i></b> Aumenta una puntuación de característica de tu elección en 1, hasta un máximo de 30.</p>
<p><b><i>Pasos parpadeantes.</i></b> Justo después de hacer la acción de Ataque o la acción de Magia, puedes teletransportarte hasta 30 pies a un espacio libre que puedas ver.</p>` },
  'don-destino': { fuente: 'srd', texto: `
<p><i>Don épico (requisito: nivel 19 o más).</i></p>
<p><b><i>Aumento de característica.</i></b> Aumenta una puntuación de característica de tu elección en 1, hasta un máximo de 30.</p>
<p><b><i>Mejorar el destino.</i></b> Cuando tú u otra criatura a 60 pies o menos supera o falla una Prueba d20, puedes tirar 2d4 y aplicar el total como bonificador o penalizador a la tirada de d20. Una vez que lo usas, no puedes volver a hacerlo hasta que tires Iniciativa o termines un Descanso Corto o Largo.</p>` },
  'don-irresistible': { fuente: 'srd', texto: `
<p><i>Don épico (requisito: nivel 19 o más).</i></p>
<p><b><i>Aumento de característica.</i></b> Aumenta tu Fuerza o tu Destreza en 1, hasta un máximo de 30.</p>
<p><b><i>Superar defensas.</i></b> El daño contundente, perforante y cortante que haces siempre ignora la Resistencia.</p>
<p><b><i>Golpe abrumador.</i></b> Cuando sacas un 20 en el d20 de una tirada de ataque, puedes hacerle al objetivo un daño extra igual a la puntuación que aumentaste con esta dote. El daño extra es del mismo tipo que el del ataque.</p>` },
  'don-recordar': { fuente: 'srd', texto: `
<p><i>Don épico (requisito: nivel 19 o más, rasgo de Lanzamiento de Conjuros).</i></p>
<p><b><i>Aumento de característica.</i></b> Aumenta tu Inteligencia, Sabiduría o Carisma en 1, hasta un máximo de 30.</p>
<p><b><i>Lanzamiento libre.</i></b> Cada vez que lanzas un conjuro con un espacio de nivel 1 a 4, tira 1d4. Si sale el mismo número que el nivel del espacio, el espacio no se gasta.</p>` },
  'don-espiritu-nocturno': { fuente: 'srd', texto: `
<p><i>Don épico (requisito: nivel 19 o más).</i></p>
<p><b><i>Aumento de característica.</i></b> Aumenta una puntuación de característica de tu elección en 1, hasta un máximo de 30.</p>
<p><b><i>Fundirse con las sombras.</i></b> Estando en Luz Tenue u Oscuridad, puedes darte la condición Invisible como Acción Adicional. La condición termina justo después de que hagas una acción, una Acción Adicional o una Reacción.</p>
<p><b><i>Forma sombría.</i></b> Estando en Luz Tenue u Oscuridad, tienes Resistencia a todo el daño salvo el psíquico y el radiante.</p>` },
  'don-vision': { fuente: 'srd', texto: `
<p><i>Don épico (requisito: nivel 19 o más).</i></p>
<p><b><i>Aumento de característica.</i></b> Aumenta una puntuación de característica de tu elección en 1, hasta un máximo de 30.</p>
<p><b><i>Visión verdadera.</i></b> Tienes Visión Verdadera con un alcance de 60 pies: ves en la oscuridad normal y mágica, ves a las criaturas y objetos invisibles, notas las ilusiones visuales y ves la forma real de quien cambió de forma.</p>` },
};
DOTES.duro = DOTES['duro-origen'];
DOTES.afortunado = DOTES['afortunado-origen'];

// ---------------------------------------------------------------- trasfondos (lo que dan además de la dote)
const EQUIPO_SRD = {
  acolito: 'Elige A o B: (A) útiles de caligrafía, libro (de oraciones), símbolo sagrado, pergamino (10 hojas), túnica y 8 po; o (B) 50 po.',
  criminal: 'Elige A o B: (A) 2 dagas, herramientas de ladrón, palanca, 2 bolsas, ropa de viaje y 16 po; o (B) 50 po.',
  sabio: 'Elige A o B: (A) bastón, útiles de caligrafía, libro (de historia), pergamino (8 hojas), túnica y 8 po; o (B) 50 po.',
  soldado: 'Elige A o B: (A) lanza, arco corto, 20 flechas, juego de apuestas (el mismo que elegiste), botiquín de sanador, carcaj, ropa de viaje y 14 po; o (B) 50 po.',
};
const NOMBRE_CAR = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };
function bloqueTrasfondo(t) {
  if (!t || !t.name) return '';
  const cars = (t.abilities || []).map((a) => NOMBRE_CAR[a] || a);
  return `
<hr/>
<p><b>Tu trasfondo: ${t.name}</b></p>
${cars.length ? `<p><b><i>Puntuaciones de característica.</i></b> ${cars.join(', ')}. Al crear el personaje sumas +2 a una y +1 a otra, o +1 a las tres (ninguna por encima de 20).</p>` : ''}
${t.skills?.length ? `<p><b><i>Competencias en habilidades.</i></b> ${t.skills.join(' y ')}.</p>` : ''}
${t.tool ? `<p><b><i>Competencia con herramienta.</i></b> ${t.tool}.</p>` : ''}
${EQUIPO_SRD[t.id] ? `<p><b><i>Equipo.</i></b> ${EQUIPO_SRD[t.id]}</p>` : ''}
<p><b><i>Dote.</i></b> La de esta carta.</p>`;
}

const METAMAGIA = `
<p><b>Opciones de Metamagia</b> (eliges dos; más en los niveles 10 y 17):</p>
<p><b><i>Conjuro Cuidadoso (1 punto).</i></b> Cuando lanzas un conjuro que obliga a otras criaturas a hacer una salvación, eliges hasta tantas de ellas como tu modificador de Carisma (mínimo una). Las elegidas superan automáticamente la salvación y no reciben daño si normalmente recibirían la mitad al superarla.</p>
<p><b><i>Conjuro Distante (1 punto).</i></b> Duplicas el alcance de un conjuro de 5 pies o más. Si el alcance es de Toque, pasa a ser de 30 pies.</p>
<p><b><i>Conjuro Potenciado (1 punto).</i></b> Al tirar el daño de un conjuro, repites hasta tantos dados de daño como tu modificador de Carisma (mínimo uno) y usas los nuevos resultados. Se puede sumar aunque ya hayas usado otra Metamagia en ese conjuro.</p>
<p><b><i>Conjuro Prolongado (1 punto).</i></b> Duplicas la duración de un conjuro de 1 minuto o más, hasta un máximo de 24 horas. Si requiere Concentración, tienes Ventaja en las salvaciones para mantenerla.</p>
<p><b><i>Conjuro Intensificado (2 puntos).</i></b> Un objetivo de un conjuro que pide salvación tiene Desventaja en las salvaciones contra ese conjuro.</p>
<p><b><i>Conjuro Acelerado (2 puntos).</i></b> Un conjuro que se lanza con una acción pasa a lanzarse con una Acción Adicional. No puedes hacerlo si ya lanzaste un conjuro de nivel 1 o más en este turno, ni lanzar uno de nivel 1 o más después en el mismo turno.</p>
<p><b><i>Conjuro Buscador (1 punto).</i></b> Si fallas la tirada de ataque de un conjuro, repites el d20 y usas el nuevo resultado. Se puede sumar a otra Metamagia.</p>
<p><b><i>Conjuro Sutil (1 punto).</i></b> Lanzas el conjuro sin componentes verbales, somáticos ni materiales, salvo los materiales que el conjuro consume o que tienen un precio.</p>
<p><b><i>Conjuro Transmutado (1 punto).</i></b> Cambias el tipo de daño del conjuro por otro de esta lista: ácido, frío, fuego, relámpago, veneno, trueno.</p>
<p><b><i>Conjuro Gemelo (1 punto).</i></b> Si el conjuro puede afectar a una criatura más al lanzarlo con un espacio superior (como <i>Hechizar Persona</i>), aumentas en 1 su nivel efectivo.</p>`;
const HECHICERO = {
  'cl_hechiceria-innata': { fuente: 'srd', texto: `
<p>Algo de tu pasado te dejó una marca imborrable y te llenó de magia a fuego lento. Como Acción Adicional puedes liberarla durante 1 minuto, y mientras tanto:</p>
<p>· La CD de las salvaciones de tus conjuros de Hechicero aumenta en 1.<br/>· Tienes Ventaja en las tiradas de ataque de los conjuros de Hechicero que lances.</p>
<p>Puedes usar este rasgo dos veces, y recuperas los usos al terminar un Descanso Largo.</p>` },
  'cl_fuente-de-magia': { fuente: 'srd', texto: `
<p>Puedes beber del manantial de magia que llevas dentro. Ese manantial son los Puntos de Hechicería, con los que creas distintos efectos mágicos.</p>
<p>Tienes 2 Puntos de Hechicería, y ganas más al subir de nivel (tantos como tu nivel de Hechicero). No puedes tener más de los que marca tu nivel. Recuperas todos los gastados al terminar un Descanso Largo.</p>
<p><b><i>Convertir espacios en puntos.</i></b> Puedes gastar un espacio de conjuro para ganar tantos Puntos de Hechicería como su nivel (no requiere acción).</p>
<p><b><i>Crear espacios de conjuro.</i></b> Como Acción Adicional, conviertes Puntos de Hechicería en un espacio de conjuro, de nivel 5 como máximo. Los espacios creados así desaparecen al terminar un Descanso Largo.</p>
<p>Nivel 1: 2 puntos (Hechicero nivel 2 o más) · Nivel 2: 3 puntos (nivel 3) · Nivel 3: 5 puntos (nivel 5) · Nivel 4: 6 puntos (nivel 7) · Nivel 5: 7 puntos (nivel 9).</p>` },
  cl_metamagia: { fuente: 'srd', texto: `
<p>Como tu magia brota de dentro, puedes alterar tus conjuros a tu gusto. Ganas dos opciones de Metamagia a tu elección. Para usar una, gastas los Puntos de Hechicería que cuesta. Solo puedes usar una opción por conjuro, salvo que una diga lo contrario.</p>
<p>Cada vez que subes de nivel de Hechicero puedes cambiar una opción por otra que no conozcas. Ganas dos opciones más en el nivel 10 y otras dos en el 17.</p>` + METAMAGIA },
  'cl_restauracion-hechicera': { fuente: 'srd', texto: `
<p>Al terminar un Descanso Corto, puedes recuperar Puntos de Hechicería gastados, hasta la mitad de tu nivel de Hechicero (redondeando hacia abajo). Una vez que lo usas, no puedes volver a hacerlo hasta terminar un Descanso Largo.</p>` },
  'cl_hechiceria-encarnada': { fuente: 'srd', texto: `
<p>Si no te quedan usos de Hechicería Innata, puedes usarla igual gastando 2 Puntos de Hechicería al hacer la Acción Adicional para activarla.</p>
<p>Además, mientras tu Hechicería Innata está activa, puedes usar hasta dos opciones de Metamagia en cada conjuro que lances.</p>` },
  'cl_apoteosis-arcana': { fuente: 'srd', texto: `
<p>Mientras tu Hechicería Innata está activa, puedes usar una opción de Metamagia en cada uno de tus turnos sin gastar Puntos de Hechicería en ella.</p>` },
  'cl_don-epico': { fuente: 'srd', texto: `<p>Ganas una dote de Don Épico u otra dote de tu elección para la que cumplas los requisitos. Se recomienda el Don de Viaje Dimensional.</p>` },
  // Hechicería Dracónica (SRD)
  'sc_resiliencia-draconica': { fuente: 'srd', texto: `
<p><i>Hechicería Dracónica, nivel 3.</i> La magia de tu cuerpo muestra rasgos físicos de tu don dracónico. Tus Puntos de Golpe máximos aumentan en 3, y en 1 más cada vez que ganas otro nivel de Hechicero.</p>
<p>Partes de tu cuerpo se cubren de escamas de dragón. Mientras no lleves armadura, tu Clase de Armadura base es 10 + tu modificador de Destreza + tu modificador de Carisma.</p>` },
  'sc_conjuros-draconicos': { fuente: 'srd', texto: `
<p><i>Hechicería Dracónica, nivel 3.</i> Al llegar a estos niveles de Hechicero, siempre tienes preparados los conjuros indicados:</p>
<p>Nivel 3: <i>Alterar el Propio Aspecto, Orbe Cromático, Orden Imperiosa, Aliento de Dragón</i>.<br/>Nivel 5: <i>Miedo, Volar</i>.<br/>Nivel 7: <i>Ojo Arcano, Hechizar Monstruo</i>.<br/>Nivel 9: <i>Conocer las Leyendas, Invocar Dragón</i>.</p>` },
  'sc_afinidad-elemental': { fuente: 'srd', texto: `
<p><i>Hechicería Dracónica, nivel 6.</i> Tu magia dracónica tiene afinidad con un tipo de daño de los dragones. Elige uno: ácido, frío, fuego, relámpago o veneno.</p>
<p>Tienes Resistencia a ese tipo de daño, y cuando lanzas un conjuro que hace daño de ese tipo, puedes sumar tu modificador de Carisma a una tirada de daño de ese conjuro.</p>` },
  'sc_alas-de-dragon': { fuente: 'srd', texto: `
<p><i>Hechicería Dracónica, nivel 14.</i> Como Acción Adicional, haces aparecer alas de dragón en tu espalda. Duran 1 hora o hasta que las retiras (no requiere acción). Mientras tanto tienes una Velocidad de vuelo de 60 pies.</p>
<p>Una vez que lo usas, no puedes volver a hacerlo hasta terminar un Descanso Largo, salvo que gastes 3 Puntos de Hechicería (no requiere acción) para recuperar el uso.</p>` },
  'sc_companero-dragon': { fuente: 'srd', texto: `
<p><i>Hechicería Dracónica, nivel 18.</i> Puedes lanzar <i>Invocar Dragón</i> sin componente material. También puedes lanzarlo una vez sin espacio de conjuro, y recuperas esa posibilidad al terminar un Descanso Largo.</p>
<p>Cada vez que empiezas a lanzarlo, puedes cambiarlo para que no requiera Concentración. Si lo haces, la duración de ese lanzamiento pasa a ser de 1 minuto.</p>` },
  // Hechicería Aberrante (Manual del Jugador 2024)
  'sc_habla-telepatica': { fuente: 'resumen', texto: `
<p><i>Hechicería Aberrante, nivel 3 · Manual del Jugador 2024.</i> Como Acción Adicional eliges a una criatura que veas a 30 pies o menos y abres un enlace telepático con ella. Mientras dure (tantos minutos como tu nivel de Hechicero), los dos pueden hablarse con la mente si están a una distancia en millas no mayor que tu modificador de Carisma (mínimo 1), y se entienden aunque no compartan idioma. Si vuelves a usarlo con otra criatura, el enlace anterior se corta.</p>` },
  'sc_conjuros-psionicos': { fuente: 'resumen', texto: `
<p><i>Hechicería Aberrante, nivel 3 · Manual del Jugador 2024.</i> Siempre tienes preparados conjuros de mente y de lo extraño, que se suman según tu nivel de Hechicero:</p>
<p>Nivel 3: <i>Brazos de Hadar, Calmar Emociones, Detectar Pensamientos, Susurros Disonantes, Astilla Mental</i>.<br/>Nivel 5: <i>Hambre de Hadar, Recado</i>.<br/>Nivel 7: <i>Tentáculos Negros de Evard, Invocar Aberración</i>.<br/>Nivel 9: <i>Vínculo Telepático de Rary, Telequinesis</i>.</p>` },
  'sc_hechiceria-psionica': { fuente: 'resumen', texto: `
<p><i>Hechicería Aberrante, nivel 6 · Manual del Jugador 2024.</i> Los conjuros de nivel 1 o más de tus Conjuros Psiónicos los puedes lanzar gastando tantos Puntos de Hechicería como el nivel del conjuro, en lugar de un espacio. Lanzados así, no necesitan componentes verbales ni somáticos, ni materiales salvo los que se consumen o tienen precio: nadie nota que eres tú.</p>` },
  'sc_defensas-psiquicas': { fuente: 'resumen', texto: `
<p><i>Hechicería Aberrante, nivel 6 · Manual del Jugador 2024.</i> Tienes Resistencia al daño psíquico, y Ventaja en las salvaciones para evitar o terminar las condiciones Hechizado y Asustado.</p>` },
  'sc_revelacion-en-la-carne': { fuente: 'resumen', texto: `
<p><i>Hechicería Aberrante, nivel 14 · Manual del Jugador 2024.</i> Como Acción Adicional gastas 1 o más Puntos de Hechicería; por cada punto eliges un cambio de tu cuerpo, que dura 10 minutos:</p>
<p>· <b>Ojos que ven lo oculto:</b> ves a las criaturas Invisibles a 60 pies que no estén tras cobertura total.<br/>· <b>Vuelo:</b> velocidad de vuelo igual a tu velocidad, y puedes quedarte suspendido.<br/>· <b>Nado:</b> velocidad de nado del doble de tu velocidad, y respiras bajo el agua.<br/>· <b>Cuerpo flexible:</b> pasas por huecos de una pulgada y te sueltas de ataduras y presas no mágicas gastando 5 pies de movimiento.</p>` },
  'sc_implosion-deformante': { fuente: 'resumen', texto: `
<p><i>Hechicería Aberrante, nivel 18 · Manual del Jugador 2024.</i> Con una acción de Magia te teletransportas a un espacio libre que veas a 120 pies o menos. El lugar que dejaste se hunde: cada criatura a 30 pies de ahí hace una salvación de Fuerza contra tu CD; si falla, recibe 3d10 de daño de fuerza y es arrastrada hacia ese punto; si la supera, recibe la mitad. Una vez por Descanso Largo, o gastando 5 Puntos de Hechicería para volver a usarlo.</p>` },
  // Hechicería Mecánica (Manual del Jugador 2024)
  'sc_conjuros-mecanicos': { fuente: 'resumen', texto: `
<p><i>Hechicería Mecánica, nivel 3 · Manual del Jugador 2024.</i> Siempre tienes preparados conjuros del orden y la protección, según tu nivel de Hechicero:</p>
<p>Nivel 3: <i>Ayuda, Alarma, Restablecimiento Menor, Protección contra el Bien y el Mal</i>.<br/>Nivel 5: <i>Disipar Magia, Protección contra la Energía</i>.<br/>Nivel 7: <i>Libertad de Movimiento, Invocar Constructo</i>.<br/>Nivel 9: <i>Restablecimiento Mayor, Muro de Fuerza</i>.</p>` },
  'sc_restablecer-el-equilibrio': { fuente: 'resumen', texto: `
<p><i>Hechicería Mecánica, nivel 3 · Manual del Jugador 2024.</i> Cuando una criatura que ves a 60 pies o menos va a tirar un d20 con Ventaja o Desventaja, puedes usar tu Reacción para que tire sin ninguna de las dos. Tienes tantos usos como tu modificador de Carisma (mínimo uno) y vuelven con un Descanso Largo.</p>` },
  'sc_bastion-de-la-ley': { fuente: 'resumen', texto: `
<p><i>Hechicería Mecánica, nivel 6 · Manual del Jugador 2024.</i> Con una acción de Magia gastas de 1 a 5 Puntos de Hechicería y pones una guarda sobre ti o sobre una criatura a 30 pies: tiene tantos d8 como puntos gastaste. Cuando la criatura protegida recibe daño, puede gastar dados de la guarda, tirarlos y reducir el daño en el total. La guarda dura hasta tu próximo Descanso Largo o hasta que vuelvas a usar este rasgo.</p>` },
  'sc_trance-del-orden': { fuente: 'resumen', texto: `
<p><i>Hechicería Mecánica, nivel 14 · Manual del Jugador 2024.</i> Al activar tu Hechicería Innata puedes entrar en un estado de orden perfecto durante ese tiempo: los ataques contra ti no pueden tener Ventaja, y en tus Pruebas d20 cualquier resultado de 9 o menos cuenta como 10. Una vez por Descanso Largo, o gastando 5 Puntos de Hechicería.</p>` },
  'sc_cabalgata-mecanica': { fuente: 'resumen', texto: `
<p><i>Hechicería Mecánica, nivel 18 · Manual del Jugador 2024.</i> Con una acción de Magia llamas a espíritus del orden en un Cubo de 30 pies que nace de ti. Puedes repartir hasta 100 Puntos de Golpe de curación entre las criaturas del Cubo, reparar los objetos dañados que haya dentro y terminar los conjuros de nivel 6 o menos que elijas sobre criaturas y objetos del Cubo. Una vez por Descanso Largo, o gastando 7 Puntos de Hechicería.</p>` },
  // Magia Salvaje (Manual del Jugador 2024)
  'sc_oleada-de-magia-salvaje': { fuente: 'resumen', texto: `
<p><i>Magia Salvaje, nivel 3 · Manual del Jugador 2024.</i> Tu magia se desborda sin aviso. Una vez por turno, justo después de lanzar un conjuro de Hechicero con un espacio de conjuro, puedes tirar un d20: con un 20, tiras en la tabla de Oleada de Magia Salvaje del libro y pasa algo inesperado (desde una lluvia de flores hasta una bola de fuego centrada en ti).</p>
<p>La tabla tiene derechos de autor: búscala en tu Manual del Jugador. El DM puede pedir la tirada cuando quiera.</p>` },
  'sc_mareas-del-caos': { fuente: 'resumen', texto: `
<p><i>Magia Salvaje, nivel 3 · Manual del Jugador 2024.</i> Antes de tirar un d20 para una Prueba d20, puedes darte Ventaja. Una vez usado, vuelve al terminar un Descanso Largo… o antes: si lanzas un conjuro de Hechicero con un espacio mientras no tienes este uso, tiras automáticamente en la tabla de Oleada de Magia Salvaje y lo recuperas.</p>` },
  'sc_torcer-la-suerte': { fuente: 'resumen', texto: `
<p><i>Magia Salvaje, nivel 6 · Manual del Jugador 2024.</i> Cuando otra criatura que ves tira un d20 para una Prueba d20, puedes usar tu Reacción y gastar 1 Punto de Hechicería para tirar 1d4 y sumarlo o restarlo a su resultado (tú eliges). Se hace después de ver el dado, antes de saber si sale bien.</p>` },
  'sc_caos-controlado': { fuente: 'resumen', texto: `
<p><i>Magia Salvaje, nivel 14 · Manual del Jugador 2024.</i> Cada vez que tiras en la tabla de Oleada de Magia Salvaje, tiras dos veces y eliges cuál de los dos efectos ocurre.</p>` },
  'sc_oleada-domada': { fuente: 'resumen', texto: `
<p><i>Magia Salvaje, nivel 18 · Manual del Jugador 2024.</i> Justo después de lanzar un conjuro de Hechicero con un espacio, puedes elegir un efecto de la tabla de Oleada de Magia Salvaje en vez de tirar (salvo el último de la tabla). Una vez por Descanso Largo.</p>` },
};
CLASES.hechicero = HECHICERO;

const BARBARO = {
  cl_furia: { fuente: 'srd', texto: `
<p>Puedes llenarte de un poder primigenio llamado Furia, que te da una fuerza y una resistencia extraordinarias. Entras en Furia como Acción Adicional si no llevas armadura pesada.</p>
<p>Puedes entrar en Furia tantas veces como indica tu nivel de Bárbaro (2 en los niveles 1-2, 3 en 3-5, 4 en 6-11, 5 en 12-16 y 6 desde el 17). Recuperas un uso al terminar un Descanso Corto, y todos al terminar un Descanso Largo.</p>
<p>Mientras está activa, tu Furia sigue estas reglas:</p>
<p><b><i>Resistencia al daño.</i></b> Tienes Resistencia al daño contundente, perforante y cortante.</p>
<p><b><i>Daño de Furia.</i></b> Cuando atacas usando la Fuerza (con un arma o un Golpe sin armas) y haces daño, sumas un bonificador al daño: +2 en los niveles 1-8, +3 en 9-15 y +4 desde el 16.</p>
<p><b><i>Ventaja de Fuerza.</i></b> Tienes Ventaja en las pruebas y las tiradas de salvación de Fuerza.</p>
<p><b><i>Sin Concentración ni conjuros.</i></b> No puedes mantener la Concentración ni lanzar conjuros.</p>
<p><b><i>Duración.</i></b> La Furia dura hasta el final de tu próximo turno, y termina antes si te pones armadura pesada o tienes la condición Incapacitado. Si sigue activa en tu próximo turno, puedes alargarla un asalto más haciendo una de estas cosas: una tirada de ataque contra un enemigo, obligar a un enemigo a hacer una salvación, o usar una Acción Adicional para alargarla. Cada vez que la alargas, dura hasta el final de tu siguiente turno. Puedes mantenerla hasta 10 minutos.</p>` },
  'cl_defensa-sin-armadura': { fuente: 'srd', texto: `
<p>Mientras no lleves armadura, tu Clase de Armadura base es 10 + tu modificador de Destreza + tu modificador de Constitución. Puedes usar un escudo y seguir teniendo este beneficio.</p>` },
  'cl_sentido-del-peligro': { fuente: 'srd', texto: `
<p>Tienes un sexto sentido para cuando algo no está bien, y eso te ayuda a esquivar peligros. Tienes Ventaja en las tiradas de salvación de Destreza, salvo que tengas la condición Incapacitado.</p>` },
  'cl_ataque-temerario': { fuente: 'srd', texto: `
<p>Puedes olvidarte de defenderte para atacar con más ferocidad. Al hacer tu primera tirada de ataque en tu turno, puedes decidir atacar temerariamente. Eso te da Ventaja en las tiradas de ataque que usen la Fuerza hasta el inicio de tu próximo turno, pero durante ese tiempo los ataques contra ti también tienen Ventaja.</p>` },
  'cl_conocimiento-primigenio': { fuente: 'srd', texto: `
<p>Ganas competencia en otra habilidad de la lista del Bárbaro de nivel 1.</p>
<p>Además, mientras tu Furia está activa puedes canalizar poder primigenio: cuando haces una prueba de característica con Acrobacias, Intimidación, Percepción, Sigilo o Supervivencia, puedes hacerla como prueba de Fuerza aunque normalmente use otra característica. Tu Fuerza representa el poder primigenio que afina tu agilidad, tu porte y tus sentidos.</p>` },
  'cl_ataque-extra': { fuente: 'srd', texto: `
<p>Cuando haces la acción de Ataque en tu turno, puedes atacar dos veces en lugar de una.</p>` },
  'cl_movimiento-rapido': { fuente: 'srd', texto: `
<p>Tu Velocidad aumenta en 10 pies mientras no lleves armadura pesada.</p>` },
  'cl_instinto-salvaje': { fuente: 'srd', texto: `
<p>Tus instintos están tan afinados que tienes Ventaja en las tiradas de Iniciativa.</p>` },
  'cl_abalanzarse-instintivo': { fuente: 'srd', texto: `
<p>Como parte de la Acción Adicional con la que entras en Furia, puedes moverte hasta la mitad de tu Velocidad.</p>` },
  'cl_golpe-brutal': { fuente: 'srd', texto: `
<p>Si usas Ataque Temerario, puedes renunciar a la Ventaja en una tirada de ataque basada en Fuerza de tu elección en tu turno. Esa tirada no debe tener Desventaja. Si impacta, el objetivo recibe 1d10 de daño extra del mismo tipo que el arma o el Golpe sin armas, y puedes causar uno de estos efectos:</p>
<p><b><i>Golpe contundente.</i></b> El objetivo es empujado 15 pies en línea recta, alejándose de ti. Luego puedes moverte hasta la mitad de tu Velocidad en línea recta hacia él sin provocar ataques de oportunidad.</p>
<p><b><i>Golpe al tendón.</i></b> La Velocidad del objetivo se reduce en 15 pies hasta el inicio de tu próximo turno. Un objetivo solo puede estar afectado por un Golpe al tendón a la vez (el más reciente).</p>` },
  'cl_furia-implacable': { fuente: 'srd', texto: `
<p>Tu Furia te mantiene peleando pese a heridas terribles. Si quedas a 0 Puntos de Golpe con la Furia activa y no mueres en el acto, puedes hacer una tirada de salvación de Constitución CD 10. Si la superas, tus Puntos de Golpe pasan a ser el doble de tu nivel de Bárbaro.</p>
<p>Cada vez que lo usas después de la primera, la CD aumenta en 5. Al terminar un Descanso Corto o Largo, la CD vuelve a 10.</p>` },
  'cl_golpe-brutal-mejorado': { fuente: 'srd', texto: `
<p><i>Nivel 13.</i> Has aprendido nuevas formas de atacar con furia. Estos efectos se suman a las opciones de tu Golpe Brutal:</p>
<p><b><i>Golpe aturdidor.</i></b> El objetivo tiene Desventaja en la siguiente tirada de salvación que haga, y no puede hacer ataques de oportunidad hasta el inicio de tu próximo turno.</p>
<p><b><i>Golpe demoledor.</i></b> Antes del inicio de tu próximo turno, la siguiente tirada de ataque de otra criatura contra el objetivo gana un bonificador de +5. Una tirada de ataque solo puede ganar un bonificador de Golpe demoledor.</p>` },
  'cl_furia-persistente': { fuente: 'srd', texto: `
<p>Cuando tiras Iniciativa, puedes recuperar todos los usos gastados de Furia. Después de recuperarlos así, no puedes volver a hacerlo hasta terminar un Descanso Largo.</p>
<p>Además, tu Furia es tan feroz que ahora dura 10 minutos sin que tengas que alargarla asalto a asalto. Termina antes si tienes la condición Inconsciente (no basta con Incapacitado) o si te pones armadura pesada.</p>` },
  'cl_golpe-brutal-superior': { fuente: 'srd', texto: `
<p><i>Nivel 17.</i> El daño extra de tu Golpe Brutal aumenta a 2d10. Además, puedes usar dos efectos distintos de Golpe Brutal cada vez que lo usas.</p>` },
  'cl_poder-indomito': { fuente: 'srd', texto: `
<p>Si el total de una prueba o tirada de salvación de Fuerza es menor que tu puntuación de Fuerza, puedes usar la puntuación en lugar del total.</p>` },
  'cl_don-epico': { fuente: 'srd', texto: `<p>Ganas una dote de Don Épico u otra dote de tu elección para la que cumplas los requisitos. Se recomienda el Don de Ataque Irresistible.</p>` },
  'cl_campeon-primigenio': { fuente: 'srd', texto: `
<p>Encarnas el poder primigenio. Tu Fuerza y tu Constitución aumentan en 4, hasta un máximo de 25.</p>` },
  // Senda del Berserker (SRD)
  sc_frenesi: { fuente: 'srd', texto: `
<p><i>Senda del Berserker, nivel 3.</i> Si usas Ataque Temerario con la Furia activa, haces daño extra al primer objetivo al que impactas en tu turno con un ataque basado en Fuerza. Para calcularlo, tira tantos d6 como tu bonificador de Daño de Furia y súmalos. El daño es del mismo tipo que el del arma o el Golpe sin armas.</p>` },
  'sc_furia-irracional': { fuente: 'srd', texto: `
<p><i>Senda del Berserker, nivel 6.</i> Tienes Inmunidad a las condiciones Hechizado y Asustado mientras tu Furia está activa. Si estás Hechizado o Asustado al entrar en Furia, la condición termina.</p>` },
  sc_represalia: { fuente: 'srd', texto: `
<p><i>Senda del Berserker, nivel 10.</i> Cuando recibes daño de una criatura que está a 5 pies o menos de ti, puedes usar una Reacción para hacerle un ataque cuerpo a cuerpo, con un arma o un Golpe sin armas.</p>` },
  'sc_presencia-intimidante': { fuente: 'srd', texto: `
<p><i>Senda del Berserker, nivel 14.</i> Como Acción Adicional, puedes sembrar el terror con tu presencia amenazante y tu poder primigenio. Cada criatura de tu elección en una Emanación de 30 pies que sale de ti hace una tirada de salvación de Sabiduría (CD 8 + tu modificador de Fuerza + tu bonificador por competencia). Si la falla, queda Asustada durante 1 minuto. Al final de cada uno de sus turnos repite la salvación, y el efecto termina si la supera.</p>
<p>Una vez que lo usas, no puedes volver a hacerlo hasta terminar un Descanso Largo, salvo que gastes un uso de Furia (no requiere acción) para recuperarlo.</p>` },
  // Senda del Corazón Salvaje (Manual del Jugador 2024)
  'sc_hablante-animal': { fuente: 'resumen', texto: `
<p><i>Senda del Corazón Salvaje, nivel 3 · Manual del Jugador 2024.</i> Puedes lanzar <i>Sentidos de Bestia</i> y <i>Hablar con los Animales</i>, pero solo como rituales (tardan 10 minutos más y no gastan espacio). Usas la Sabiduría para lanzarlos.</p>` },
  'sc_furia-de-lo-salvaje': { fuente: 'resumen', texto: `
<p><i>Senda del Corazón Salvaje, nivel 3 · Manual del Jugador 2024.</i> Cada vez que entras en Furia eliges un animal, y su espíritu te acompaña mientras dure:</p>
<p><b>Oso:</b> Resistencia a todo el daño salvo de fuerza, necrótico, psíquico y radiante.<br/><b>Águila:</b> al entrar en Furia puedes Correr y Destrabarte como parte de esa Acción Adicional, y mientras dure puedes hacer las dos cosas juntas como Acción Adicional.<br/><b>Lobo:</b> tus aliados tienen Ventaja en los ataques contra cualquier enemigo que esté a 5 pies de ti.</p>` },
  'sc_aspecto-de-lo-salvaje': { fuente: 'resumen', texto: `
<p><i>Senda del Corazón Salvaje, nivel 6 · Manual del Jugador 2024.</i> Eliges un aspecto animal permanente, que puedes cambiar al terminar un Descanso Largo:</p>
<p><b>Búho:</b> Visión en la Oscuridad de 60 pies (o 60 más si ya la tenías).<br/><b>Pantera:</b> velocidad de trepar igual a tu velocidad.<br/><b>Salmón:</b> velocidad de nado igual a tu velocidad.</p>` },
  'sc_hablante-de-la-naturaleza': { fuente: 'resumen', texto: `
<p><i>Senda del Corazón Salvaje, nivel 10 · Manual del Jugador 2024.</i> Puedes lanzar <i>Comunión con la Naturaleza</i>, solo como ritual. Usas la Sabiduría para lanzarlo.</p>` },
  'sc_poder-de-lo-salvaje': { fuente: 'resumen', texto: `
<p><i>Senda del Corazón Salvaje, nivel 14 · Manual del Jugador 2024.</i> Al entrar en Furia eliges además uno de estos poderes, que dura lo que la Furia:</p>
<p><b>Halcón:</b> si no llevas armadura, tienes velocidad de vuelo igual a tu velocidad.<br/><b>León:</b> los enemigos a 5 pies de ti tienen Desventaja al atacar a cualquiera que no seas tú.<br/><b>Carnero:</b> cuando impactas a una criatura Grande o menor con un ataque cuerpo a cuerpo, puedes derribarla.</p>` },
  // Senda del Árbol del Mundo (Manual del Jugador 2024)
  'sc_vitalidad-del-arbol': { fuente: 'resumen', texto: `
<p><i>Senda del Árbol del Mundo, nivel 3 · Manual del Jugador 2024.</i></p>
<p><b>Oleada de vitalidad.</b> Al entrar en Furia ganas tantos Puntos de Golpe Temporales como tu nivel de Bárbaro.</p>
<p><b>Fuerza que da vida.</b> Al inicio de cada uno de tus turnos con la Furia activa, puedes elegir a otra criatura a 10 pies o menos: gana Puntos de Golpe Temporales iguales a tantos d6 como tu bonificador de Daño de Furia. Si no los gasta, los pierde cuando termina tu Furia.</p>` },
  'sc_ramas-del-arbol': { fuente: 'resumen', texto: `
<p><i>Senda del Árbol del Mundo, nivel 6 · Manual del Jugador 2024.</i> Con la Furia activa, cuando una criatura que ves empieza su turno a 30 pies o menos de ti, puedes usar tu Reacción: hace una salvación de Fuerza (CD 8 + tu Fuerza + tu competencia). Si la falla, las ramas del Árbol la teletransportan a un espacio libre a 5 pies de ti (o al más cercano que veas), y su Velocidad es 0 hasta el final de ese turno.</p>` },
  'sc_raices-golpeadoras': { fuente: 'resumen', texto: `
<p><i>Senda del Árbol del Mundo, nivel 10 · Manual del Jugador 2024.</i> En tu turno, tu alcance aumenta en 10 pies con las armas cuerpo a cuerpo pesadas o versátiles. Además, al impactar con un arma así puedes usar la maestría Empujar o Derribar además de la maestría propia del arma.</p>` },
  'sc_viajar-por-el-arbol': { fuente: 'resumen', texto: `
<p><i>Senda del Árbol del Mundo, nivel 14 · Manual del Jugador 2024.</i> Al entrar en Furia, y como Acción Adicional mientras dura, puedes teletransportarte hasta 60 pies a un espacio libre que veas. Una vez por Furia puedes, en cambio, teletransportarte hasta 150 pies llevando contigo hasta seis criaturas dispuestas que estén a 10 pies de ti.</p>` },
  // Senda del Fanático (Manual del Jugador 2024)
  'sc_furia-divina': { fuente: 'resumen', texto: `
<p><i>Senda del Fanático, nivel 3 · Manual del Jugador 2024.</i> Con la Furia activa, la primera criatura que impactas en cada uno de tus turnos con un arma o un Golpe sin armas recibe 1d6 + la mitad de tu nivel de Bárbaro de daño extra, necrótico o radiante (tú eliges).</p>` },
  'sc_guerrero-de-los-dioses': { fuente: 'resumen', texto: `
<p><i>Senda del Fanático, nivel 3 · Manual del Jugador 2024.</i> Tienes una reserva de dados de curación: 4d12 (5 en el nivel 6, 6 en el 12 y 7 en el 17). Como Acción Adicional gastas los dados que quieras de la reserva, los tiras y recuperas esos Puntos de Golpe. La reserva se llena al terminar un Descanso Largo.</p>` },
  'sc_concentracion-fanatica': { fuente: 'resumen', texto: `
<p><i>Senda del Fanático, nivel 6 · Manual del Jugador 2024.</i> Una vez por Furia, cuando fallas una tirada de salvación, puedes repetirla sumando tu bonificador de Daño de Furia, y debes usar el nuevo resultado.</p>` },
  'sc_presencia-fervorosa': { fuente: 'resumen', texto: `
<p><i>Senda del Fanático, nivel 10 · Manual del Jugador 2024.</i> Como Acción Adicional lanzas un grito de guerra: hasta diez criaturas de tu elección a 60 pies tienen Ventaja en sus tiradas de ataque y de salvación hasta el inicio de tu próximo turno. Una vez por Descanso Largo, o gastando un uso de Furia para repetirlo.</p>` },
  'sc_furia-de-los-dioses': { fuente: 'resumen', texto: `
<p><i>Senda del Fanático, nivel 14 · Manual del Jugador 2024.</i> Al entrar en Furia puedes tomar la forma de un guerrero divino durante 1 minuto o hasta quedar a 0 PG, una vez por Descanso Largo:</p>
<p><b>Vuelo:</b> velocidad de vuelo igual a tu velocidad, y puedes quedarte suspendido.<br/><b>Resistencia:</b> al daño necrótico, psíquico y radiante.<br/><b>Revivificación:</b> cuando una criatura a 30 pies de ti va a quedar a 0 PG, puedes usar tu Reacción y gastar un uso de Furia para que quede en cambio con tantos PG como tu nivel de Bárbaro.</p>` },
};
CLASES.barbaro = BARBARO;

const BRUJO = {
  'cl_magia-de-pacto': { fuente: 'srd', texto: `
<p>Mediante una ceremonia oculta, hiciste un pacto con una entidad misteriosa que te da poderes mágicos: una voz en las sombras de identidad incierta, pero con un don muy real, la capacidad de lanzar conjuros.</p>
<p><b><i>Trucos.</i></b> Conoces dos trucos de Brujo a tu elección (se recomiendan <i>Estallido Sobrenatural</i> y <i>Prestidigitación</i>). Cada vez que subes de nivel puedes cambiar uno por otro truco de Brujo. En los niveles 4 y 10 aprendes otro.</p>
<p><b><i>Espacios de conjuro.</i></b> Tus espacios de Magia de Pacto son todos del mismo nivel (el que marca tu nivel de Brujo) y los recuperas todos al terminar un Descanso Corto o Largo. Por ejemplo, un Brujo de nivel 5 tiene dos espacios de nivel 3: para lanzar <i>Hechizar Persona</i> (nivel 1) gasta uno y lo lanza como conjuro de nivel 3.</p>
<p><b><i>Conjuros preparados.</i></b> Empiezas con dos conjuros de Brujo de nivel 1 (se recomiendan <i>Hechizar Persona</i> y <i>Maleficio</i>), y la lista crece con tu nivel. Deben ser de un nivel no mayor que el de tus espacios. Los conjuros que otro rasgo de Brujo te da siempre preparados no cuentan para ese número. Cada vez que subes de nivel puedes cambiar uno de la lista.</p>
<p><b><i>Aptitud mágica.</i></b> Carisma. Puedes usar un canalizador arcano como canalizador mágico.</p>` },
  'cl_invocaciones-sobrenaturales': { fuente: 'srd', texto: `
<p>Desenterraste Invocaciones Sobrenaturales, fragmentos de saber prohibido que te dan una capacidad mágica duradera u otras lecciones. Ganas una invocación a tu elección, como el Pacto del Tomo. Cada invocación elegida tiene su propia carta con su texto.</p>
<p><b><i>Requisitos.</i></b> Si una invocación tiene un requisito (por ejemplo, Brujo de nivel 5 o más), debes cumplirlo para aprenderla.</p>
<p><b><i>Cambiar y ganar invocaciones.</i></b> Cada vez que subes de nivel de Brujo, puedes cambiar una invocación por otra para la que cumplas los requisitos, salvo que sea requisito de otra que tengas. Ganas más invocaciones al subir de nivel (3 en el nivel 2, 5 en el 5, 6 en el 7, 7 en el 9, 8 en el 12, 9 en el 15 y 10 en el 18). No puedes elegir la misma dos veces salvo que su texto lo permita.</p>` },
  'cl_astucia-magica': { fuente: 'srd', texto: `
<p>Puedes hacer un rito esotérico de 1 minuto. Al terminarlo, recuperas espacios de Magia de Pacto gastados, hasta la mitad de tu máximo (redondeando hacia arriba). Una vez que lo usas, no puedes volver a hacerlo hasta terminar un Descanso Largo.</p>` },
  'cl_contactar-al-patron': { fuente: 'srd', texto: `
<p>Antes solías comunicarte con tu patrón a través de intermediarios; ahora puedes hablarle directamente. Siempre tienes preparado el conjuro <i>Contactar con Otro Plano</i>. Con este rasgo puedes lanzarlo sin gastar espacio para contactar a tu patrón, y superas automáticamente su tirada de salvación.</p>
<p>Una vez que lo lanzas así, no puedes volver a hacerlo hasta terminar un Descanso Largo.</p>` },
  'cl_arcano-mistico': { fuente: 'srd', texto: `
<p>Tu patrón te da un secreto mágico llamado arcano. Elige un conjuro de Brujo de nivel 6 como arcano. Puedes lanzarlo una vez sin gastar espacio, y debes terminar un Descanso Largo para volver a lanzarlo así.</p>
<p>Ganas otro conjuro de Brujo que se lanza de la misma forma en los niveles 13 (de nivel 7), 15 (de nivel 8) y 17 (de nivel 9). Recuperas todos los usos al terminar un Descanso Largo. Cada vez que subes de nivel puedes cambiar un arcano por otro conjuro de Brujo del mismo nivel.</p>` },
  'cl_don-epico': { fuente: 'srd', texto: `<p>Ganas una dote de Don Épico u otra dote de tu elección para la que cumplas los requisitos. Se recomienda el Don del Destino.</p>` },
  'cl_maestro-sobrenatural': { fuente: 'srd', texto: `
<p>Cuando usas tu Astucia Mágica, recuperas todos tus espacios de Magia de Pacto gastados.</p>` },
  // Patrón Infernal (SRD)
  'sc_bendicion-del-oscuro': { fuente: 'srd', texto: `
<p><i>Patrón Infernal, nivel 3.</i> Cuando dejas a un enemigo a 0 Puntos de Golpe, ganas tantos Puntos de Golpe Temporales como tu modificador de Carisma + tu nivel de Brujo (mínimo 1). También los ganas si otro deja a 0 PG a un enemigo que esté a 10 pies o menos de ti.</p>` },
  'sc_conjuros-infernales': { fuente: 'srd', texto: `
<p><i>Patrón Infernal, nivel 3.</i> La magia de tu patrón te asegura ciertos conjuros: al llegar a estos niveles de Brujo los tienes siempre preparados.</p>
<p>Nivel 3: <i>Manos Ardientes, Orden Imperiosa, Rayo Abrasador, Sugestión</i>.<br/>Nivel 5: <i>Bola de Fuego, Nube Apestosa</i>.<br/>Nivel 7: <i>Escudo de Fuego, Muro de Fuego</i>.<br/>Nivel 9: <i>Geas, Plaga de Insectos</i>.</p>` },
  'sc_suerte-del-oscuro': { fuente: 'srd', texto: `
<p><i>Patrón Infernal, nivel 6.</i> Puedes pedir a tu patrón que tuerza el destino a tu favor. Cuando haces una prueba de característica o una tirada de salvación, puedes sumar 1d10 a la tirada, después de verla pero antes de que tenga efecto.</p>
<p>Tienes tantos usos como tu modificador de Carisma (mínimo uno), pero solo uno por tirada. Recuperas los usos al terminar un Descanso Largo.</p>` },
  'sc_resiliencia-infernal': { fuente: 'srd', texto: `
<p><i>Patrón Infernal, nivel 10.</i> Cada vez que terminas un Descanso Corto o Largo, elige un tipo de daño que no sea de fuerza. Tienes Resistencia a ese tipo hasta que elijas otro con este rasgo.</p>` },
  'sc_lanzar-al-infierno': { fuente: 'srd', texto: `
<p><i>Patrón Infernal, nivel 14.</i> Una vez por turno, cuando impactas a una criatura con una tirada de ataque, puedes intentar mandarla al instante a través de los Planos Inferiores. Debe superar una salvación de Carisma contra tu CD de conjuros, o desaparece y atraviesa un paisaje de pesadilla: recibe 8d10 de daño psíquico si no es un Infernal, y queda Incapacitada hasta el final de tu próximo turno, cuando vuelve al espacio que ocupaba o al más cercano libre.</p>
<p>Una vez que lo usas, no puedes volver a hacerlo hasta terminar un Descanso Largo, salvo que gastes un espacio de Magia de Pacto (no requiere acción) para recuperarlo.</p>` },
  // Patrón Archifeérico (Manual del Jugador 2024)
  'sc_pasos-feericos': { fuente: 'resumen', texto: `
<p><i>Patrón Archifeérico, nivel 3 · Manual del Jugador 2024.</i> Siempre tienes preparados <i>Calmar Emociones, Fuego Feérico, Paso Brumoso, Fuerza Fantasmal</i> y <i>Dormir</i> (más en los niveles 5, 7 y 9). Puedes lanzar <i>Paso Brumoso</i> sin espacio tantas veces como tu modificador de Carisma (mínimo una) por Descanso Largo, y cada vez que lo lanzas eliges un efecto extra:</p>
<p><b>Paso reconfortante:</b> tú o una criatura a 10 pies ganan 1d10 Puntos de Golpe Temporales.<br/><b>Paso burlón:</b> las criaturas a 5 pies del lugar que dejas hacen una salvación de Sabiduría o tienen Desventaja al atacar a cualquiera que no seas tú hasta tu próximo turno.</p>` },
  'sc_escape-brumoso': { fuente: 'resumen', texto: `
<p><i>Patrón Archifeérico, nivel 6 · Manual del Jugador 2024.</i> Puedes lanzar <i>Paso Brumoso</i> como Reacción al recibir daño. Además, se suman dos efectos para elegir al usarlo:</p>
<p><b>Paso desvanecido:</b> quedas Invisible hasta el inicio de tu próximo turno o hasta que ataques, hagas daño o lances un conjuro.<br/><b>Paso temible:</b> las criaturas a 5 pies del lugar que dejas o al que llegas hacen una salvación de Sabiduría o reciben 2d10 de daño psíquico.</p>` },
  'sc_defensas-seductoras': { fuente: 'resumen', texto: `
<p><i>Patrón Archifeérico, nivel 10 · Manual del Jugador 2024.</i> Eres inmune a la condición Hechizado. Además, cuando una criatura que ves te impacta, puedes usar tu Reacción para recibir solo la mitad del daño; el atacante hace una salvación de Sabiduría y, si la falla, recibe daño psíquico igual al que tú recibiste. Una vez por Descanso Largo, o gastando un espacio de Magia de Pacto.</p>` },
  'sc_magia-hechizante': { fuente: 'resumen', texto: `
<p><i>Patrón Archifeérico, nivel 14 · Manual del Jugador 2024.</i> Justo después de lanzar un conjuro de encantamiento o ilusión con tu acción y un espacio, puedes lanzar <i>Paso Brumoso</i> como parte de esa misma acción, sin gastar espacio.</p>` },
  // Patrón Celestial (Manual del Jugador 2024)
  'sc_luz-sanadora': { fuente: 'resumen', texto: `
<p><i>Patrón Celestial, nivel 3 · Manual del Jugador 2024.</i> Siempre tienes preparados <i>Ayuda, Curar Heridas, Saeta Guía, Restablecimiento Menor, Luz</i> y <i>Llama Sagrada</i> (más en los niveles 5, 7 y 9).</p>
<p>Tienes una reserva de d6 igual a 1 + tu nivel de Brujo. Como Acción Adicional curas a una criatura que veas a 60 pies: gastas hasta tantos dados como tu modificador de Carisma (mínimo uno), los tiras y recupera ese total. La reserva se llena con un Descanso Largo.</p>` },
  'sc_alma-radiante': { fuente: 'resumen', texto: `
<p><i>Patrón Celestial, nivel 6 · Manual del Jugador 2024.</i> Tienes Resistencia al daño radiante. Una vez por turno, cuando un conjuro tuyo hace daño radiante o de fuego, sumas tu modificador de Carisma al daño contra uno de los objetivos.</p>` },
  'sc_resiliencia-celestial': { fuente: 'resumen', texto: `
<p><i>Patrón Celestial, nivel 10 · Manual del Jugador 2024.</i> Al usar tu Astucia Mágica o terminar un Descanso Corto o Largo, ganas Puntos de Golpe Temporales iguales a tu nivel de Brujo + tu modificador de Carisma, y hasta cinco criaturas que veas ganan la mitad de tu nivel de Brujo + tu modificador de Carisma.</p>` },
  'sc_venganza-abrasadora': { fuente: 'resumen', texto: `
<p><i>Patrón Celestial, nivel 14 · Manual del Jugador 2024.</i> Cuando tú o un aliado a 60 pies hace una salvación contra muerte, puedes hacer que recupere la mitad de sus PG máximos y se levante. Las criaturas que elijas a 30 pies de él reciben 2d8 + tu modificador de Carisma de daño radiante y quedan Cegadas hasta el final del turno. Una vez por Descanso Largo.</p>` },
  // Patrón Gran Antiguo (Manual del Jugador 2024)
  'sc_mente-despierta': { fuente: 'resumen', texto: `
<p><i>Patrón Gran Antiguo, nivel 3 · Manual del Jugador 2024.</i> Como Acción Adicional eliges una criatura que veas a 30 pies y abres un enlace telepático con ella, durante tantos minutos como tu nivel de Brujo. Pueden hablarse mentalmente a una distancia en millas de hasta tu modificador de Carisma (mínimo 1), aunque no compartan idioma.</p>` },
  'sc_conjuros-psiquicos': { fuente: 'resumen', texto: `
<p><i>Patrón Gran Antiguo, nivel 3 · Manual del Jugador 2024.</i> Siempre tienes preparados <i>Detectar Pensamientos, Susurros Disonantes, Fuerza Fantasmal</i> y <i>Risa Horrible</i> (más en los niveles 5, 7 y 9).</p>
<p>Cuando lanzas un conjuro de Brujo que hace daño, puedes cambiar su tipo a psíquico. Y tus conjuros de Brujo de encantamiento o ilusión no necesitan componentes verbales ni somáticos.</p>` },
  'sc_combatiente-clarividente': { fuente: 'resumen', texto: `
<p><i>Patrón Gran Antiguo, nivel 6 · Manual del Jugador 2024.</i> Al abrir el enlace de tu Mente Despierta, puedes obligar a la criatura a hacer una salvación de Sabiduría. Si la falla, mientras dure el enlace ella tiene Desventaja al atacarte y tú Ventaja al atacarla. Una vez por Descanso Corto o Largo, o gastando un espacio de Magia de Pacto.</p>` },
  'sc_maleficio-sobrenatural': { fuente: 'resumen', texto: `
<p><i>Patrón Gran Antiguo, nivel 10 · Manual del Jugador 2024.</i> Siempre tienes preparado <i>Maleficio</i>. Cuando lo lanzas, el objetivo además tiene Desventaja en las salvaciones de la característica que elegiste para el maleficio.</p>` },
  'sc_escudo-mental': { fuente: 'resumen', texto: `
<p><i>Patrón Gran Antiguo, nivel 10 · Manual del Jugador 2024.</i> Nadie puede leer tus pensamientos si no lo permites. Tienes Resistencia al daño psíquico, y cuando una criatura te hace daño psíquico, ella recibe la misma cantidad.</p>` },
  'sc_crear-siervo': { fuente: 'resumen', texto: `
<p><i>Patrón Gran Antiguo, nivel 14 · Manual del Jugador 2024.</i> Cuando lanzas <i>Invocar Aberración</i>, puedes hacer que no requiera Concentración (dura entonces 1 minuto). La aberración gana Puntos de Golpe Temporales iguales a tu nivel de Brujo + tu modificador de Carisma, y la primera vez en cada turno que impacta a una criatura bajo tu <i>Maleficio</i>, le suma el daño extra del maleficio como daño psíquico.</p>` },
};
CLASES.brujo = BRUJO;

const CLERIGO = {
  'cl_orden-divina': { fuente: 'srd', texto: `
<p>Te consagraste a uno de estos papeles sagrados, a tu elección:</p>
<p><b><i>Protector.</i></b> Entrenado para la batalla, ganas competencia con armas marciales y entrenamiento con armadura pesada.</p>
<p><b><i>Taumaturgo.</i></b> Conoces un truco extra de la lista de Clérigo. Además, tu conexión mística con lo divino te da un bonificador a tus pruebas de Inteligencia (Arcanos o Religión) igual a tu modificador de Sabiduría (mínimo +1).</p>` },
  'cl_canalizar-divinidad': { fuente: 'srd', texto: `
<p>Puedes canalizar energía divina directamente desde los Planos Exteriores para crear efectos mágicos. Empiezas con dos: Chispa Divina y Expulsar Muertos Vivientes. Cada vez que usas Canalizar Divinidad, eliges qué efecto crear. Ganas más opciones en niveles altos.</p>
<p>Puedes usarlo dos veces (tres desde el nivel 6 y cuatro desde el 18). Recuperas un uso al terminar un Descanso Corto, y todos al terminar un Descanso Largo. Si un efecto pide salvación, la CD es la de tus conjuros de Clérigo.</p>
<p><b><i>Chispa Divina.</i></b> Con una acción de Magia, apuntas tu símbolo sagrado a otra criatura que veas a 30 pies o menos. Tira 1d8 y suma tu modificador de Sabiduría. Con ese total, o le devuelves Puntos de Golpe, o la obligas a hacer una salvación de Constitución: si la falla, recibe ese daño necrótico o radiante (a tu elección); si la supera, la mitad (redondeando hacia abajo). Tiras un d8 más en los niveles 7 (2d8), 13 (3d8) y 18 (4d8).</p>
<p><b><i>Expulsar Muertos Vivientes.</i></b> Con una acción de Magia, muestras tu símbolo sagrado y reprendes a los Muertos Vivientes. Cada uno que elijas a 30 pies o menos hace una salvación de Sabiduría. Si la falla, queda Asustado e Incapacitado durante 1 minuto, y en sus turnos intenta alejarse de ti lo más posible. Termina antes si recibe daño, si tú quedas Incapacitado o si mueres.</p>` },
  'cl_abrasar-no-muertos': { fuente: 'srd', texto: `
<p>Cada vez que usas Expulsar Muertos Vivientes, puedes tirar tantos d8 como tu modificador de Sabiduría (mínimo 1d8) y sumarlos. Cada Muerto Viviente que falle la salvación recibe ese total de daño radiante. Este daño no termina el efecto de expulsión.</p>` },
  'cl_golpes-bendecidos': { fuente: 'srd', texto: `
<p>El poder divino te llena en combate. Ganas una de estas opciones, a tu elección:</p>
<p><b><i>Golpe Divino.</i></b> Una vez en cada uno de tus turnos, cuando impactas a una criatura con una tirada de ataque con un arma, puedes hacerle 1d8 de daño extra necrótico o radiante (a tu elección).</p>
<p><b><i>Lanzamiento Potente.</i></b> Sumas tu modificador de Sabiduría al daño que haces con cualquier truco de Clérigo.</p>` },
  'cl_intervencion-divina': { fuente: 'srd', texto: `
<p>Puedes pedir a tu deidad o tu panteón que intervenga por ti. Con una acción de Magia, eliges cualquier conjuro de Clérigo de nivel 5 o menos que no se lance como Reacción. Como parte de esa acción, lo lanzas sin gastar espacio ni necesitar componentes materiales. No puedes volver a usar este rasgo hasta terminar un Descanso Largo.</p>` },
  'cl_golpes-bendecidos-mejorados': { fuente: 'srd', texto: `
<p>La opción que elegiste en Golpes Bendecidos se vuelve más poderosa:</p>
<p><b><i>Golpe Divino.</i></b> El daño extra aumenta a 2d8.</p>
<p><b><i>Lanzamiento Potente.</i></b> Cuando lanzas un truco de Clérigo y le haces daño a una criatura, puedes dar vitalidad a ti o a otra criatura a 60 pies: gana Puntos de Golpe Temporales iguales al doble de tu modificador de Sabiduría.</p>` },
  'cl_don-epico': { fuente: 'srd', texto: `<p>Ganas una dote de Don Épico u otra dote de tu elección para la que cumplas los requisitos. Se recomienda el Don del Destino.</p>` },
  'cl_intervencion-divina-mayor': { fuente: 'srd', texto: `
<p>Puedes pedir una intervención divina aún más poderosa. Cuando usas Intervención Divina, puedes elegir el conjuro <i>Deseo</i>. Si lo haces, no puedes volver a usar Intervención Divina hasta terminar 2d4 Descansos Largos.</p>` },
  // Dominio de la Vida (SRD)
  'sc_discipulo-de-la-vida': { fuente: 'srd', texto: `
<p><i>Dominio de la Vida, nivel 3.</i> Cuando un conjuro que lanzas con un espacio devuelve Puntos de Golpe a una criatura, esta recupera además 2 + el nivel del espacio en ese turno.</p>
<p><b>Conjuros del dominio</b> (siempre preparados): nivel 3 <i>Ayuda, Bendición, Curar Heridas, Restablecimiento Menor</i>; nivel 5 <i>Palabra Curativa en Masa, Revivir</i>; nivel 7 <i>Aura de Vida, Custodia contra la Muerte</i>; nivel 9 <i>Restablecimiento Mayor, Curar Heridas en Masa</i>.</p>` },
  'sc_preservar-la-vida': { fuente: 'srd', texto: `
<p><i>Dominio de la Vida, nivel 3.</i> Con una acción de Magia, muestras tu símbolo sagrado y gastas un uso de Canalizar Divinidad para invocar energía curativa que devuelve tantos Puntos de Golpe como cinco veces tu nivel de Clérigo. Elige criaturas Ensangrentadas a 30 pies o menos (puedes ser tú) y reparte entre ellas esos Puntos de Golpe. No puede dejar a una criatura con más de la mitad de sus PG máximos.</p>
<p><i>Ensangrentado:</i> con la mitad de sus Puntos de Golpe o menos.</p>` },
  'sc_sanador-bendito': { fuente: 'srd', texto: `
<p><i>Dominio de la Vida, nivel 6.</i> Los conjuros de curación que lanzas sobre otros también te curan a ti. Justo después de lanzar con un espacio un conjuro que devuelve Puntos de Golpe a una o más criaturas que no seas tú, recuperas 2 + el nivel del espacio.</p>` },
  'sc_curacion-suprema': { fuente: 'srd', texto: `
<p><i>Dominio de la Vida, nivel 17.</i> Cuando normalmente tirarías dados para devolver Puntos de Golpe con un conjuro o con Canalizar Divinidad, no los tires: usa el número máximo de cada dado. Por ejemplo, en vez de devolver 2d6 PG, devuelves 12.</p>` },
  // Dominio de la Luz (Manual del Jugador 2024)
  'sc_resplandor-del-alba': { fuente: 'resumen', texto: `
<p><i>Dominio de la Luz, nivel 3 · Manual del Jugador 2024.</i> Con una acción de Magia gastas un uso de Canalizar Divinidad: disipas la oscuridad mágica en una Emanación de 30 pies, y cada criatura que elijas ahí hace una salvación de Constitución. Si la falla recibe 2d10 + tu nivel de Clérigo de daño radiante; si la supera, la mitad.</p>
<p><b>Conjuros del dominio</b> (siempre preparados): <i>Manos Ardientes, Fuego Feérico, Rayo Abrasador, Ver lo Invisible</i>, y más en los niveles 5, 7 y 9 (<i>Luz del Día, Bola de Fuego; Ojo Arcano, Muro de Fuego; Golpe Flamígero, Escudriñar</i>).</p>` },
  'sc_destello-protector': { fuente: 'resumen', texto: `
<p><i>Dominio de la Luz, nivel 3 · Manual del Jugador 2024.</i> Cuando una criatura que ves a 30 pies hace una tirada de ataque, puedes usar tu Reacción para darle Desventaja con un destello de luz. Tienes tantos usos como tu modificador de Sabiduría (mínimo uno) por Descanso Largo.</p>` },
  'sc_destello-mejorado': { fuente: 'resumen', texto: `
<p><i>Dominio de la Luz, nivel 6 · Manual del Jugador 2024.</i> Recuperas todos los usos del Destello Protector al terminar un Descanso Corto. Además, cuando lo usas, puedes dar al objetivo del ataque 2d6 + tu modificador de Sabiduría en Puntos de Golpe Temporales.</p>` },
  'sc_corona-de-luz': { fuente: 'resumen', texto: `
<p><i>Dominio de la Luz, nivel 17 · Manual del Jugador 2024.</i> Con una acción de Magia, emites luz brillante en una Emanación de 60 pies durante 1 minuto. Los enemigos dentro tienen Desventaja en las salvaciones contra tu Resplandor del Alba y contra tus conjuros de daño de fuego o radiante. Tantos usos como tu modificador de Sabiduría por Descanso Largo.</p>` },
  // Dominio del Engaño (Manual del Jugador 2024)
  'sc_bendicion-del-embaucador': { fuente: 'resumen', texto: `
<p><i>Dominio del Engaño, nivel 3 · Manual del Jugador 2024.</i> Con una acción de Magia, tú o una criatura dispuesta a 30 pies tienen Ventaja en las pruebas de Destreza (Sigilo) hasta que termines un Descanso Largo o vuelvas a usarlo.</p>
<p><b>Conjuros del dominio</b> (siempre preparados): <i>Hechizar Persona, Disfrazarse, Invisibilidad, Pasar sin Rastro</i>, y más en los niveles 5, 7 y 9.</p>` },
  'sc_invocar-duplicidad': { fuente: 'resumen', texto: `
<p><i>Dominio del Engaño, nivel 3 · Manual del Jugador 2024.</i> Como Acción Adicional gastas un uso de Canalizar Divinidad y creas una ilusión perfecta de ti en un espacio a 30 pies, durante 1 minuto. Puedes lanzar conjuros como si estuvieras en su espacio, y tienes Ventaja al atacar a una criatura si tanto tú como la ilusión están a 5 pies de ella. Como Acción Adicional la mueves hasta 30 pies; debe quedar a 120 pies de ti.</p>` },
  'sc_transposicion-del-embaucador': { fuente: 'resumen', texto: `
<p><i>Dominio del Engaño, nivel 6 · Manual del Jugador 2024.</i> Cuando creas o mueves tu duplicado, puedes intercambiar tu lugar con él teletransportándote.</p>` },
  'sc_duplicidad-mejorada': { fuente: 'resumen', texto: `
<p><i>Dominio del Engaño, nivel 17 · Manual del Jugador 2024.</i> Tú y tus aliados tienen Ventaja al atacar a cualquier criatura que esté a 5 pies de tu duplicado. Y cuando el duplicado termina, tú o una criatura a 5 pies de él recuperan tantos PG como tu nivel de Clérigo.</p>` },
  // Dominio de la Guerra (Manual del Jugador 2024)
  'sc_golpe-guiado': { fuente: 'resumen', texto: `
<p><i>Dominio de la Guerra, nivel 3 · Manual del Jugador 2024.</i> Cuando tú o una criatura a 30 pies fallan una tirada de ataque, puedes gastar un uso de Canalizar Divinidad para sumarle +10, quizá convirtiendo el fallo en impacto. Si ayudas a otro, usas tu Reacción.</p>
<p><b>Conjuros del dominio</b> (siempre preparados): <i>Saeta Guía, Arma Mágica, Escudo de Fe, Arma Espiritual</i>, y más en los niveles 5, 7 y 9.</p>` },
  'sc_sacerdote-de-guerra': { fuente: 'resumen', texto: `
<p><i>Dominio de la Guerra, nivel 3 · Manual del Jugador 2024.</i> Como Acción Adicional puedes hacer un ataque con un arma o un Golpe sin armas. Tienes tantos usos como tu modificador de Sabiduría (mínimo uno) y vuelven con un Descanso Corto o Largo.</p>` },
  'sc_bendicion-del-dios-de-la-guerra': { fuente: 'resumen', texto: `
<p><i>Dominio de la Guerra, nivel 6 · Manual del Jugador 2024.</i> Puedes gastar un uso de Canalizar Divinidad para lanzar <i>Escudo de Fe</i> o <i>Arma Espiritual</i> sin espacio. Lanzado así no requiere Concentración y dura 1 minuto.</p>` },
  'sc_avatar-de-batalla': { fuente: 'resumen', texto: `
<p><i>Dominio de la Guerra, nivel 17 · Manual del Jugador 2024.</i> Tienes Resistencia al daño contundente, perforante y cortante.</p>` },
};
CLASES.clerigo = CLERIGO;

const TIERRAS = {
  arido: ['Terreno árido', '<i>Borrosidad, Manos Ardientes, Descarga de Fuego</i>; nivel 5 <i>Bola de Fuego</i>; nivel 7 <i>Marchitar</i>; nivel 9 <i>Muro de Piedra</i>', 'fuego'],
  polar: ['Terreno polar', '<i>Nube de Niebla, Inmovilizar Persona, Rayo de Escarcha</i>; nivel 5 <i>Tormenta de Aguanieve</i>; nivel 7 <i>Tormenta de Hielo</i>; nivel 9 <i>Cono de Frío</i>', 'frío'],
  templado: ['Terreno templado', '<i>Paso Brumoso, Agarre Electrizante, Dormir</i>; nivel 5 <i>Relámpago</i>; nivel 7 <i>Libertad de Movimiento</i>; nivel 9 <i>Zancada Arbórea</i>', 'relámpago'],
  tropical: ['Terreno tropical', '<i>Salpicadura de Ácido, Rayo Nauseabundo, Telaraña</i>; nivel 5 <i>Nube Apestosa</i>; nivel 7 <i>Polimorfar</i>; nivel 9 <i>Plaga de Insectos</i>', 'veneno'],
};
const DRUIDA = {
  cl_druidico: { fuente: 'srd', texto: `
<p>Conoces el druídico, el idioma secreto de los druidas. Al aprenderlo también descubriste la magia de comunicarte con los animales: siempre tienes preparado el conjuro <i>Hablar con los Animales</i>.</p>
<p>Puedes usar el druídico para dejar mensajes ocultos. Tú y quienes lo conocen los ven automáticamente. Los demás notan que hay un mensaje con una prueba de Inteligencia (Investigación) CD 15, pero no pueden descifrarlo sin magia.</p>` },
  'cl_orden-primigenia': { fuente: 'srd', texto: `
<p>Te consagraste a uno de estos papeles sagrados, a tu elección:</p>
<p><b><i>Mago.</i></b> Conoces un truco extra de la lista de Druida. Además, tu conexión mística con la naturaleza te da un bonificador a tus pruebas de Inteligencia (Arcanos o Naturaleza) igual a tu modificador de Sabiduría (mínimo +1).</p>
<p><b><i>Guardián.</i></b> Entrenado para la batalla, ganas competencia con armas marciales y entrenamiento con armadura media.</p>` },
  'cl_forma-salvaje': { fuente: 'srd', texto: `
<p>El poder de la naturaleza te deja tomar la forma de un animal. Como Acción Adicional, te transformas en una forma de Bestia que hayas aprendido. Sigues así tantas horas como la mitad de tu nivel de Druida, o hasta que vuelvas a usar Forma Salvaje, quedes Incapacitado o mueras. También puedes dejar la forma antes como Acción Adicional.</p>
<p><b><i>Usos.</i></b> Dos (tres desde el nivel 6 y cuatro desde el 17). Recuperas uno al terminar un Descanso Corto, y todos al terminar un Descanso Largo.</p>
<p><b><i>Formas conocidas.</i></b> Conoces cuatro formas de Bestia de Valor de Desafío 1/4 como máximo y sin velocidad de vuelo (se recomiendan la <b>rata</b>, el <b>caballo de monta</b>, la <b>araña</b> y el <b>lobo</b>). Al terminar un Descanso Largo puedes cambiar una. En el nivel 4 conoces 6 formas de VD 1/2 como máximo, y en el 8, 8 formas de VD 1, y ya pueden volar. Con permiso del DM puedes buscar Bestias en otras fuentes.</p>
<p><b><i>Reglas mientras estás transformado.</i></b> Conservas tu personalidad, tus recuerdos y la capacidad de hablar.</p>
<p>· <b>Puntos de Golpe Temporales:</b> al tomar la forma ganas tantos como tu nivel de Druida.<br/>· <b>Estadísticas:</b> usas las de la Bestia, pero conservas tu tipo de criatura, tus Puntos de Golpe y Dados de Golpe, tu Inteligencia, Sabiduría y Carisma, tus rasgos de clase, idiomas y dotes. También conservas tus competencias en habilidades y salvaciones con tu bonificador, además de las de la criatura; si su modificador es mayor que el tuyo, usas el suyo.<br/>· <b>Sin conjuros:</b> no puedes lanzar conjuros, pero transformarte no rompe tu Concentración ni afecta a un conjuro que ya lanzaste.<br/>· <b>Objetos:</b> los manejas con las extremidades de la forma. Eliges si tu equipo cae al suelo, se funde con la forma o lo lleva puesto. Lo que lleva puesto funciona normal, si al DM le parece práctico para su tamaño y figura; el equipo no cambia de tamaño. Lo que se funde no tiene efecto mientras estés transformado.</p>` },
  'cl_companero-salvaje': { fuente: 'srd', texto: `
<p>Puedes invocar a un espíritu de la naturaleza con forma de animal para que te ayude. Con una acción de Magia, gastas un espacio de conjuro o un uso de Forma Salvaje para lanzar <i>Encontrar Familiar</i> sin componentes materiales.</p>
<p>Lanzado así, el familiar es Feérico y desaparece cuando terminas un Descanso Largo.</p>` },
  'cl_resurgimiento-salvaje': { fuente: 'srd', texto: `
<p>Una vez en cada uno de tus turnos, si no te quedan usos de Forma Salvaje, puedes darte uno gastando un espacio de conjuro (no requiere acción).</p>
<p>Además, puedes gastar un uso de Forma Salvaje (no requiere acción) para darte un espacio de conjuro de nivel 1, pero no puedes volver a hacerlo hasta terminar un Descanso Largo.</p>` },
  'cl_furia-elemental': { fuente: 'srd', texto: `
<p>El poder de los elementos fluye en ti. Ganas una de estas opciones, a tu elección:</p>
<p><b><i>Lanzamiento Potente.</i></b> Sumas tu modificador de Sabiduría al daño que haces con cualquier truco de Druida.</p>
<p><b><i>Golpe Primigenio.</i></b> Una vez en cada uno de tus turnos, cuando impactas a una criatura con un arma o con un ataque de tu forma de Bestia, puedes hacerle 1d8 de daño extra de frío, fuego, relámpago o trueno (eliges al impactar).</p>` },
  'cl_furia-elemental-mejorada': { fuente: 'srd', texto: `
<p>La opción que elegiste en Furia Elemental se vuelve más poderosa:</p>
<p><b><i>Lanzamiento Potente.</i></b> Cuando lanzas un truco de Druida con alcance de 10 pies o más, su alcance aumenta en 300 pies.</p>
<p><b><i>Golpe Primigenio.</i></b> El daño extra aumenta a 2d8.</p>` },
  'cl_conjuros-bestiales': { fuente: 'srd', texto: `
<p>Con Forma Salvaje puedes lanzar conjuros en forma de Bestia, salvo los que tengan un componente material con precio indicado o que se consuma.</p>` },
  'cl_don-epico': { fuente: 'srd', texto: `<p>Ganas una dote de Don Épico u otra dote de tu elección para la que cumplas los requisitos. Se recomienda el Don de Viaje Dimensional.</p>` },
  cl_archidruida: { fuente: 'srd', texto: `
<p>La vitalidad de la naturaleza florece siempre en ti:</p>
<p><b><i>Forma Salvaje perenne.</i></b> Cada vez que tiras Iniciativa y no te quedan usos de Forma Salvaje, recuperas uno.</p>
<p><b><i>Mago de la naturaleza.</i></b> Puedes convertir usos de Forma Salvaje en un espacio de conjuro (no requiere acción): cada uso aporta 2 niveles. Por ejemplo, dos usos dan un espacio de nivel 4. Una vez que lo haces, no puedes repetirlo hasta terminar un Descanso Largo.</p>
<p><b><i>Longevidad.</i></b> La magia primigenia te hace envejecer más despacio: por cada diez años que pasan, tu cuerpo envejece solo uno.</p>` },
  // Círculo de la Tierra (SRD)
  'sc_conjuros-del-circulo': { fuente: 'srd', texto: `
<p><i>Círculo de la Tierra, nivel 3.</i> Cada vez que terminas un Descanso Largo, eliges un tipo de terreno: árido, polar, templado o tropical. Tienes preparados los conjuros de ese terreno de tu nivel de Druida o menor:</p>
<p>${Object.values(TIERRAS).map(([n, c]) => `<b>${n}:</b> ${c}.`).join('<br/>')}</p>` },
  'sc_ayuda-de-la-tierra': { fuente: 'srd', texto: `
<p><i>Círculo de la Tierra, nivel 3.</i> Con una acción de Magia, gastas un uso de Forma Salvaje y eliges un punto a 60 pies o menos. Flores que dan vida y espinas que la roban aparecen un momento en una Esfera de 10 pies de radio centrada ahí. Cada criatura que elijas en la Esfera hace una salvación de Constitución contra tu CD de conjuros: recibe 2d6 de daño necrótico si la falla, o la mitad si la supera. Una criatura que elijas en el área recupera 2d6 Puntos de Golpe.</p>
<p>El daño y la curación aumentan en 1d6 en los niveles 10 (3d6) y 14 (4d6).</p>` },
  'sc_recuperacion-natural': { fuente: 'srd', texto: `
<p><i>Círculo de la Tierra, nivel 6.</i> Puedes lanzar uno de los conjuros de nivel 1 o más que tienes preparados por tus Conjuros del Círculo sin gastar espacio, y debes terminar un Descanso Largo para volver a hacerlo.</p>
<p>Además, al terminar un Descanso Corto, puedes recuperar espacios de conjuro gastados cuya suma de niveles sea como mucho la mitad de tu nivel de Druida (redondeando hacia arriba), ninguno de nivel 6 o más. Por ejemplo, un Druida de nivel 6 recupera hasta tres niveles: uno de nivel 3, o uno de nivel 2 y otro de nivel 1, o tres de nivel 1. Una vez que lo haces, no puedes repetirlo hasta terminar un Descanso Largo.</p>` },
  'sc_proteccion-de-la-naturaleza': { fuente: 'srd', texto: `
<p><i>Círculo de la Tierra, nivel 10.</i> Eres inmune a la condición Envenenado, y tienes Resistencia al tipo de daño de tu terreno actual: árido, fuego; polar, frío; templado, relámpago; tropical, veneno.</p>` },
  'sc_santuario-natural': { fuente: 'srd', texto: `
<p><i>Círculo de la Tierra, nivel 14.</i> Con una acción de Magia, gastas un uso de Forma Salvaje y haces aparecer árboles y enredaderas espectrales en un Cubo de 15 pies sobre el suelo, a 120 pies o menos. Duran 1 minuto o hasta que quedes Incapacitado o mueras. Tú y tus aliados tienen media cobertura dentro del área, y tus aliados ganan ahí la Resistencia actual de tu Protección de la Naturaleza.</p>
<p>Como Acción Adicional, puedes mover el Cubo hasta 60 pies, a un suelo a 120 pies o menos de ti.</p>` },
  // Círculo de la Luna (Manual del Jugador 2024)
  'sc_formas-del-circulo': { fuente: 'resumen', texto: `
<p><i>Círculo de la Luna, nivel 3 · Manual del Jugador 2024.</i> Tu Forma Salvaje es más fuerte: puedes tomar formas de VD hasta tu nivel de Druida dividido entre 3 (mínimo 1). Al transformarte ganas tres veces tu nivel de Druida en Puntos de Golpe Temporales, y tu CA es como mínimo 13 + tu modificador de Sabiduría.</p>
<p>Además siempre tienes preparados <i>Curar Heridas, Rayo de Luna</i> y <i>Chispa Estelar</i> (más en los niveles 5, 7 y 9), y puedes lanzarlos aunque estés en Forma Salvaje.</p>` },
  'sc_formas-del-circulo-mejoradas': { fuente: 'resumen', texto: `
<p><i>Círculo de la Luna, nivel 6 · Manual del Jugador 2024.</i> En Forma Salvaje, tus ataques pueden hacer daño radiante en lugar del normal, y sumas tu modificador de Sabiduría a tus salvaciones de Constitución.</p>` },
  'sc_paso-lunar': { fuente: 'resumen', texto: `
<p><i>Círculo de la Luna, nivel 10 · Manual del Jugador 2024.</i> Como Acción Adicional te teletransportas hasta 30 pies a un espacio libre que veas, y tienes Ventaja en el siguiente ataque que hagas antes del final de ese turno. Tantos usos como tu modificador de Sabiduría por Descanso Largo; también puedes recuperar uno gastando un espacio de nivel 2 o más.</p>` },
  'sc_forma-lunar': { fuente: 'resumen', texto: `
<p><i>Círculo de la Luna, nivel 14 · Manual del Jugador 2024.</i> Una vez por turno, un ataque de tu Forma Salvaje puede hacer 2d10 de daño radiante extra. Y al usar el Paso Lunar puedes llevarte a una criatura dispuesta que esté a 10 pies de ti.</p>` },
  // Círculo del Mar (Manual del Jugador 2024)
  'sc_ira-del-mar': { fuente: 'resumen', texto: `
<p><i>Círculo del Mar, nivel 3 · Manual del Jugador 2024.</i> Como Acción Adicional gastas un uso de Forma Salvaje y te rodea una Emanación de 5 pies de espuma de mar durante 10 minutos. Al crearla, y como Acción Adicional en tus turnos, eliges a una criatura dentro: hace una salvación de Constitución o recibe tantos d6 de daño de frío como tu modificador de Sabiduría (mínimo uno), y si es Grande o menor la empujas hasta 15 pies.</p>
<p>Además siempre tienes preparados <i>Nube de Niebla, Ráfaga de Viento, Rayo de Escarcha, Estallar</i> y <i>Ola Atronadora</i> (más en los niveles 5, 7 y 9).</p>` },
  'sc_afinidad-acuatica': { fuente: 'resumen', texto: `
<p><i>Círculo del Mar, nivel 6 · Manual del Jugador 2024.</i> Tu Ira del Mar ocupa una Emanación de 10 pies, y ganas una velocidad de nado igual a tu velocidad.</p>` },
  'sc_nacido-de-la-tormenta': { fuente: 'resumen', texto: `
<p><i>Círculo del Mar, nivel 10 · Manual del Jugador 2024.</i> Mientras tu Ira del Mar está activa, tienes velocidad de vuelo igual a tu velocidad y Resistencia al daño de frío, relámpago y trueno.</p>` },
  'sc_don-oceanico': { fuente: 'resumen', texto: `
<p><i>Círculo del Mar, nivel 14 · Manual del Jugador 2024.</i> Puedes crear la Emanación de tu Ira del Mar alrededor de una criatura dispuesta a 60 pies en lugar de ti, o alrededor de los dos gastando dos usos de Forma Salvaje.</p>` },
  // Círculo de las Estrellas (Manual del Jugador 2024)
  'sc_mapa-estelar': { fuente: 'resumen', texto: `
<p><i>Círculo de las Estrellas, nivel 3 · Manual del Jugador 2024.</i> Tienes un mapa de las estrellas que sirve de canalizador. Siempre tienes preparados <i>Orientación</i> y <i>Saeta Guía</i>, y puedes lanzar <i>Saeta Guía</i> sin espacio tantas veces como tu modificador de Sabiduría por Descanso Largo.</p>` },
  'sc_forma-estelar': { fuente: 'resumen', texto: `
<p><i>Círculo de las Estrellas, nivel 3 · Manual del Jugador 2024.</i> Como Acción Adicional gastas un uso de Forma Salvaje y tomas una forma de estrellas durante 10 minutos (en vez de transformarte en bestia). Eliges una constelación:</p>
<p><b>Arquero:</b> al tomarla, y como Acción Adicional en tus turnos, haces un ataque de conjuro a distancia (60 pies) de 1d8 + tu Sabiduría de daño radiante.<br/><b>Cáliz:</b> cuando un conjuro tuyo con espacio cura, tú u otra criatura a 30 pies recuperan además 1d8 + tu Sabiduría.<br/><b>Dragón:</b> en las pruebas de Inteligencia y Sabiduría y en las salvaciones de Constitución para mantener la Concentración, un 9 o menos en el d20 cuenta como 10.</p>` },
  'sc_augurio-cosmico': { fuente: 'resumen', texto: `
<p><i>Círculo de las Estrellas, nivel 6 · Manual del Jugador 2024.</i> Al terminar un Descanso Largo tiras un dado: par, <b>Bonanza</b>; impar, <b>Desgracia</b>. Cuando una criatura que ves a 30 pies hace una Prueba d20, puedes usar tu Reacción para sumarle 1d6 (Bonanza) o restarle 1d6 (Desgracia). Tantos usos como tu modificador de Sabiduría por Descanso Largo.</p>` },
  'sc_constelaciones-titilantes': { fuente: 'resumen', texto: `
<p><i>Círculo de las Estrellas, nivel 10 · Manual del Jugador 2024.</i> El 1d8 del Arquero y del Cáliz pasa a ser 2d8, el Dragón te da velocidad de vuelo de 20 pies y puedes quedarte suspendido, y al inicio de cada uno de tus turnos puedes cambiar de constelación.</p>` },
  'sc_lleno-de-estrellas': { fuente: 'resumen', texto: `
<p><i>Círculo de las Estrellas, nivel 14 · Manual del Jugador 2024.</i> En tu forma estelar te vuelves en parte incorpóreo: tienes Resistencia al daño contundente, perforante y cortante.</p>` },
};
CLASES.druida = DRUIDA;

const ESTILO_SRD = `
<p>Ganas una dote de Estilo de Combate a tu elección. Las del SRD son:</p>
<p><b><i>Arquería.</i></b> +2 a las tiradas de ataque con armas a distancia.<br/><b><i>Defensa.</i></b> Mientras lleves armadura ligera, media o pesada, +1 a la CA.<br/><b><i>Combate con Armas a Dos Manos.</i></b> Al tirar daño con un arma cuerpo a cuerpo que sostienes con las dos manos (con la propiedad A dos manos o Versátil), cualquier 1 o 2 en un dado cuenta como 3.<br/><b><i>Combate con Dos Armas.</i></b> Cuando haces el ataque extra por usar un arma Ligera, puedes sumar tu modificador de característica al daño de ese ataque si no lo sumabas ya.</p>
<p>El Manual del Jugador trae más estilos (Duelo, Protección, Intercepción, Combate a Ciegas, Lucha sin Armas, Armas Arrojadizas).</p>`;
const EXPLORADOR = {
  'cl_enemigo-predilecto': { fuente: 'srd', texto: `
<p>Siempre tienes preparado el conjuro <i>Marca del Cazador</i>. Puedes lanzarlo sin gastar espacio dos veces, y recuperas esos usos al terminar un Descanso Largo.</p>
<p>Los usos sin espacio aumentan con tu nivel de Explorador: 3 en el nivel 5, 4 en el 9, 5 en el 13 y 6 en el 17.</p>` },
  'cl_explorador-habil': { fuente: 'srd', texto: `
<p>Gracias a tus viajes, ganas estos beneficios:</p>
<p><b><i>Pericia.</i></b> Elige una de tus competencias en habilidades en la que no tengas Pericia. Ganas Pericia en ella.</p>
<p><b><i>Idiomas.</i></b> Conoces dos idiomas de tu elección.</p>` },
  'cl_estilo-de-combate': { fuente: 'srd', texto: ESTILO_SRD + `
<p><b><i>Guerrero Druídico</i></b> (en lugar de una dote): aprendes dos trucos de Druida a tu elección (se recomiendan <i>Orientación</i> y <i>Chispa Estelar</i>). Cuentan como conjuros de Explorador para ti, con Sabiduría como aptitud mágica. Cada vez que subes de nivel puedes cambiar uno por otro truco de Druida.</p>` },
  'cl_ataque-extra': { fuente: 'srd', texto: `<p>Cuando haces la acción de Ataque en tu turno, puedes atacar dos veces en lugar de una.</p>` },
  cl_vagabundo: { fuente: 'srd', texto: `
<p>Tu Velocidad aumenta en 10 pies mientras no lleves armadura pesada. También tienes velocidad de trepar y de nado iguales a tu Velocidad.</p>` },
  cl_pericia: { fuente: 'srd', texto: `
<p><i>Nivel 9.</i> Elige dos de tus competencias en habilidades en las que no tengas Pericia. Ganas Pericia en ellas.</p>
<p><i>Pericia</i> (glosario de reglas): duplicas tu bonificador por competencia en las pruebas de característica que hagas con esa habilidad.</p>` },
  cl_incansable: { fuente: 'srd', texto: `
<p>Las fuerzas primigenias te alimentan en tus viajes:</p>
<p><b><i>Puntos de Golpe Temporales.</i></b> Con una acción de Magia, te das 1d8 + tu modificador de Sabiduría (mínimo 1) en Puntos de Golpe Temporales. Tienes tantos usos como tu modificador de Sabiduría (mínimo uno), y los recuperas al terminar un Descanso Largo.</p>
<p><b><i>Reducir el Agotamiento.</i></b> Cada vez que terminas un Descanso Corto, tu nivel de Agotamiento, si tienes, baja en 1.</p>` },
  'cl_cazador-implacable': { fuente: 'srd', texto: `<p>Recibir daño no puede romper tu Concentración en <i>Marca del Cazador</i>.</p>` },
  'cl_velo-de-la-naturaleza': { fuente: 'srd', texto: `
<p>Invocas a los espíritus de la naturaleza para ocultarte. Como Acción Adicional, te das la condición Invisible hasta el final de tu próximo turno.</p>
<p>Tienes tantos usos como tu modificador de Sabiduría (mínimo uno), y los recuperas al terminar un Descanso Largo.</p>` },
  'cl_cazador-preciso': { fuente: 'srd', texto: `<p>Tienes Ventaja en las tiradas de ataque contra la criatura que esté marcada por tu <i>Marca del Cazador</i>.</p>` },
  'cl_sentidos-salvajes': { fuente: 'srd', texto: `<p>Tu conexión con las fuerzas de la naturaleza te da Vista Ciega con un alcance de 30 pies.</p><p><i>Vista Ciega:</i> percibes lo que te rodea sin depender de la vista, incluso a las criaturas invisibles o en la oscuridad, dentro de ese alcance.</p>` },
  'cl_don-epico': { fuente: 'srd', texto: `<p>Ganas una dote de Don Épico u otra dote de tu elección para la que cumplas los requisitos. Se recomienda el Don de Viaje Dimensional.</p>` },
  'cl_asesino-de-enemigos': { fuente: 'srd', texto: `<p>El dado de daño de tu <i>Marca del Cazador</i> pasa a ser un d10 en lugar de un d6.</p>` },
  // Cazador (SRD)
  'sc_saber-del-cazador': { fuente: 'srd', texto: `
<p><i>Cazador, nivel 3.</i> Puedes pedir a las fuerzas de la naturaleza que te revelen fortalezas y debilidades de tu presa. Mientras una criatura esté marcada por tu <i>Marca del Cazador</i>, sabes si tiene Inmunidades, Resistencias o Vulnerabilidades, y cuáles son.</p>` },
  'sc_presa-del-cazador': { fuente: 'srd', texto: `
<p><i>Cazador, nivel 3.</i> Ganas una de estas opciones a tu elección. Al terminar un Descanso Corto o Largo puedes cambiarla por la otra.</p>
<p><b><i>Asesino de Colosos.</i></b> Tu tenacidad desgasta hasta a los enemigos más duros. Cuando impactas a una criatura con un arma, el arma le hace 1d8 de daño extra si le falta algún Punto de Golpe. Solo una vez por turno.</p>
<p><b><i>Rompehordas.</i></b> Una vez en cada uno de tus turnos, cuando atacas con un arma, puedes hacer otro ataque con la misma arma contra otra criatura que esté a 5 pies del objetivo original, dentro del alcance del arma, y a la que no hayas atacado este turno.</p>` },
  'sc_tacticas-defensivas': { fuente: 'srd', texto: `
<p><i>Cazador, nivel 7.</i> Ganas una de estas opciones a tu elección. Al terminar un Descanso Corto o Largo puedes cambiarla por la otra.</p>
<p><b><i>Escapar de la Horda.</i></b> Los ataques de oportunidad contra ti tienen Desventaja.</p>
<p><b><i>Defensa contra Ataques Múltiples.</i></b> Cuando una criatura te impacta con una tirada de ataque, tiene Desventaja en todas sus demás tiradas de ataque contra ti en ese turno.</p>` },
  'sc_presa-del-cazador-superior': { fuente: 'srd', texto: `
<p><i>Cazador, nivel 11.</i> Una vez por turno, cuando le haces daño a una criatura marcada por tu <i>Marca del Cazador</i>, también puedes hacerle el daño extra del conjuro a otra criatura que veas a 30 pies o menos de la primera.</p>` },
  'sc_defensa-del-cazador-superior': { fuente: 'srd', texto: `
<p><i>Cazador, nivel 15.</i> Cuando recibes daño, puedes usar una Reacción para tener Resistencia a ese daño y a cualquier otro del mismo tipo hasta el final del turno en curso.</p>` },
  // Señor de las Bestias (Manual del Jugador 2024)
  'sc_companero-primigenio': { fuente: 'resumen', texto: `
<p><i>Señor de las Bestias, nivel 3 · Manual del Jugador 2024.</i> Invocas una bestia primigenia que te acompaña: de tierra, de mar o de cielo (cada una con su ficha en el libro, que mejora con tu nivel). Actúa en tu turno, justo después de ti. Si no le das una orden, hace la acción de Esquivar; como Acción Adicional puedes ordenarle cualquier acción de su ficha (o que te ayude, corra o se destrabe). Si muere, puedes revivirla en 1 hora con una acción de Magia y un espacio de conjuro, o invocar otra al terminar un Descanso Largo.</p>` },
  'sc_entrenamiento-excepcional': { fuente: 'resumen', texto: `
<p><i>Señor de las Bestias, nivel 7 · Manual del Jugador 2024.</i> Cuando le das una orden con tu Acción Adicional, la bestia puede además Correr, Destrabarse, Esquivar o Ayudar como Acción Adicional suya. Y sus ataques pueden hacer daño de fuerza en lugar del normal.</p>` },
  'sc_furia-bestial': { fuente: 'resumen', texto: `
<p><i>Señor de las Bestias, nivel 11 · Manual del Jugador 2024.</i> Cuando ordenas a la bestia que golpee, ataca dos veces. La primera vez en cada turno que impacta a una criatura bajo tu <i>Marca del Cazador</i>, suma el daño extra del conjuro como daño de fuerza.</p>` },
  'sc_compartir-conjuros': { fuente: 'resumen', texto: `
<p><i>Señor de las Bestias, nivel 15 · Manual del Jugador 2024.</i> Cuando lanzas un conjuro cuyo objetivo eres tú, también puedes afectar con él a tu bestia si está a 30 pies o menos.</p>` },
  // Trotamundos Feérico (Manual del Jugador 2024)
  'sc_golpes-temibles': { fuente: 'resumen', texto: `
<p><i>Trotamundos Feérico, nivel 3 · Manual del Jugador 2024.</i> Una vez por turno, al impactar con un arma, haces 1d4 de daño psíquico extra (1d6 desde el nivel 11).</p>
<p>Además siempre tienes preparados <i>Hechizar Persona</i> y, en los niveles 5, 9, 13 y 17, <i>Paso Brumoso, Invocar Feérico, Puerta Dimensional</i> y <i>Engañar</i>.</p>` },
  'sc_glamur-de-otro-mundo': { fuente: 'resumen', texto: `
<p><i>Trotamundos Feérico, nivel 3 · Manual del Jugador 2024.</i> Sumas tu modificador de Sabiduría (mínimo +1) a tus pruebas de Carisma, y ganas competencia en Engaño, Interpretación o Persuasión (a tu elección).</p>` },
  'sc_giro-seductor': { fuente: 'resumen', texto: `
<p><i>Trotamundos Feérico, nivel 7 · Manual del Jugador 2024.</i> Tienes Ventaja en las salvaciones para evitar o terminar las condiciones Hechizado y Asustado. Cuando tú o una criatura a 120 pies superan una salvación contra esas condiciones, puedes usar tu Reacción para que otra criatura a 120 pies haga una salvación de Sabiduría: si la falla, queda Hechizada o Asustada (tú eliges) durante 1 minuto, repitiendo la salvación al final de sus turnos.</p>` },
  'sc_refuerzos-feericos': { fuente: 'resumen', texto: `
<p><i>Trotamundos Feérico, nivel 11 · Manual del Jugador 2024.</i> Puedes lanzar <i>Invocar Feérico</i> sin componente material, y una vez sin espacio por Descanso Largo. Al lanzarlo puedes hacer que no requiera Concentración; entonces dura 1 minuto.</p>` },
  'sc_errante-brumoso': { fuente: 'resumen', texto: `
<p><i>Trotamundos Feérico, nivel 15 · Manual del Jugador 2024.</i> Puedes lanzar <i>Paso Brumoso</i> sin espacio tantas veces como tu modificador de Sabiduría por Descanso Largo, y al hacerlo puedes llevar contigo a una criatura dispuesta que esté a 5 pies: aparece a 5 pies de tu destino.</p>` },
  // Acechador Sombrío (Manual del Jugador 2024)
  'sc_emboscador-temible': { fuente: 'resumen', texto: `
<p><i>Acechador Sombrío, nivel 3 · Manual del Jugador 2024.</i></p>
<p><b>Iniciativa.</b> Sumas tu modificador de Sabiduría a la Iniciativa.</p>
<p><b>Salto del emboscador.</b> Al inicio de tu primer turno de cada combate, tu Velocidad aumenta en 10 pies hasta el final de ese turno.</p>
<p><b>Golpe temible.</b> Una vez por turno, al impactar con un arma, puedes hacer 2d6 de daño psíquico extra. Tantos usos como tu modificador de Sabiduría por Descanso Largo.</p>
<p>Además siempre tienes preparado <i>Disfrazarse</i> y, en los niveles 5, 9, 13 y 17, <i>Truco de la Cuerda, Miedo, Invisibilidad Mayor</i> y <i>Apariencia</i>.</p>` },
  'sc_vision-umbria': { fuente: 'resumen', texto: `
<p><i>Acechador Sombrío, nivel 3 · Manual del Jugador 2024.</i> Ganas Visión en la Oscuridad de 60 pies (o 60 más si ya la tenías). Mientras estés en la oscuridad, eres invisible para las criaturas que dependen de la Visión en la Oscuridad para verte.</p>` },
  'sc_mente-de-hierro': { fuente: 'resumen', texto: `
<p><i>Acechador Sombrío, nivel 7 · Manual del Jugador 2024.</i> Ganas competencia en las salvaciones de Sabiduría. Si ya la tenías, la ganas en las de Inteligencia o Carisma (a tu elección).</p>` },
  'sc_rafaga-del-acechador': { fuente: 'resumen', texto: `
<p><i>Acechador Sombrío, nivel 11 · Manual del Jugador 2024.</i> El daño de tu Golpe temible pasa a 2d8, y al usarlo eliges además un efecto: <b>Golpe repentino</b> (haces otro ataque contra otra criatura a 5 pies del objetivo) o <b>Miedo en masa</b> (el objetivo y las criaturas a 10 pies de él hacen una salvación de Sabiduría o quedan Asustados hasta el inicio de tu próximo turno).</p>` },
  'sc_esquiva-sombria': { fuente: 'resumen', texto: `
<p><i>Acechador Sombrío, nivel 15 · Manual del Jugador 2024.</i> Cuando una criatura te ataca, puedes usar tu Reacción para darle Desventaja. Impacte o falle, después puedes teletransportarte hasta 30 pies a un espacio libre que veas.</p>` },
};
CLASES.explorador = EXPLORADOR;

const GUERRERO = {
  'cl_estilo-de-combate': { fuente: 'srd', texto: `<p>Has pulido tu destreza marcial. Se recomienda Defensa. Cada vez que subes de nivel de Guerrero puedes cambiar la dote por otra de Estilo de Combate.</p>` + ESTILO_SRD },
  'cl_segundo-aliento': { fuente: 'srd', texto: `
<p>Tienes una reserva limitada de aguante físico y mental. Como Acción Adicional, puedes usarla para recuperar 1d10 + tu nivel de Guerrero en Puntos de Golpe.</p>
<p>Puedes usarlo dos veces (tres desde el nivel 4 y cuatro desde el 10). Recuperas un uso al terminar un Descanso Corto, y todos al terminar un Descanso Largo.</p>` },
  'cl_oleada-de-accion': { fuente: 'srd', texto: `
<p>Puedes ir más allá de tus límites por un momento. En tu turno, puedes hacer una acción adicional, salvo la acción de Magia.</p>
<p>Una vez que la usas, no puedes volver a hacerlo hasta terminar un Descanso Corto o Largo. Desde el nivel 17 puedes usarla dos veces antes de descansar, pero solo una por turno.</p>` },
  'cl_mente-tactica': { fuente: 'srd', texto: `
<p>Tienes cabeza para la táctica, dentro y fuera del combate. Cuando fallas una prueba de característica, puedes gastar un uso de Segundo Aliento para empujarte hacia el éxito: en lugar de recuperar Puntos de Golpe, tiras 1d10 y lo sumas a la prueba, lo que puede convertirla en un éxito. Si aun así fallas, ese uso no se gasta.</p>` },
  'cl_ataque-extra': { fuente: 'srd', texto: `
<p>Cuando haces la acción de Ataque en tu turno, puedes atacar dos veces en lugar de una.</p>
<p><b><i>Dos Ataques Extra (nivel 11).</i></b> Atacas tres veces en lugar de una.<br/><b><i>Tres Ataques Extra (nivel 20).</i></b> Atacas cuatro veces en lugar de una.</p>` },
  'cl_cambio-tactico': { fuente: 'srd', texto: `<p>Cada vez que activas tu Segundo Aliento con una Acción Adicional, puedes moverte hasta la mitad de tu Velocidad sin provocar ataques de oportunidad.</p>` },
  cl_indomable: { fuente: 'srd', texto: `
<p>Si fallas una tirada de salvación, puedes repetirla con un bonificador igual a tu nivel de Guerrero. Debes usar el nuevo resultado, y no puedes volver a usar este rasgo hasta terminar un Descanso Largo.</p>
<p>Desde el nivel 13 puedes usarlo dos veces antes de un Descanso Largo, y desde el 17, tres veces.</p>` },
  'cl_maestro-tactico': { fuente: 'srd', texto: `<p>Cuando atacas con un arma cuya maestría puedes usar, puedes cambiar esa maestría por Empujar, Debilitar o Ralentizar para ese ataque.</p>` },
  'cl_ataques-estudiados': { fuente: 'srd', texto: `<p>Estudias a tus rivales y aprendes de cada ataque. Si haces una tirada de ataque contra una criatura y fallas, tienes Ventaja en tu siguiente tirada de ataque contra ella antes del final de tu próximo turno.</p>` },
  'cl_don-epico': { fuente: 'srd', texto: `<p>Ganas una dote de Don Épico u otra dote de tu elección para la que cumplas los requisitos. Se recomienda el Don de Destreza en Combate.</p>` },
  // Campeón (SRD)
  'sc_critico-mejorado': { fuente: 'srd', texto: `<p><i>Campeón, nivel 3.</i> Tus tiradas de ataque con armas y Golpes sin armas consiguen un Golpe Crítico con un 19 o un 20 en el d20.</p>` },
  'sc_atleta-notable': { fuente: 'srd', texto: `<p><i>Campeón, nivel 3.</i> Gracias a tu forma física, tienes Ventaja en las tiradas de Iniciativa y en las pruebas de Fuerza (Atletismo).</p><p>Además, justo después de conseguir un Golpe Crítico, puedes moverte hasta la mitad de tu Velocidad sin provocar ataques de oportunidad.</p>` },
  'sc_estilo-de-combate-adicional': { fuente: 'srd', texto: `<p><i>Campeón, nivel 7.</i> Ganas otra dote de Estilo de Combate a tu elección.</p>` },
  'sc_guerrero-heroico': { fuente: 'srd', texto: `<p><i>Campeón, nivel 10.</i> La emoción de la batalla te empuja a la victoria. Durante un combate, puedes darte Inspiración Heroica cada vez que empiezas tu turno sin ella.</p>` },
  'sc_critico-superior': { fuente: 'srd', texto: `<p><i>Campeón, nivel 15.</i> Tus tiradas de ataque con armas y Golpes sin armas consiguen un Golpe Crítico con un 18, 19 o 20 en el d20.</p>` },
  sc_superviviente: { fuente: 'srd', texto: `
<p><i>Campeón, nivel 18.</i> Alcanzas la cima de la resistencia en combate:</p>
<p><b><i>Desafiar a la muerte.</i></b> Tienes Ventaja en las salvaciones contra muerte. Además, cuando sacas de 18 a 20 en una, cuenta como si hubieras sacado un 20.</p>
<p><b><i>Recuperación heroica.</i></b> Al inicio de cada uno de tus turnos, si estás Ensangrentado y tienes al menos 1 Punto de Golpe, recuperas 5 + tu modificador de Constitución.</p>` },
  // Maestro de Batalla (Manual del Jugador 2024)
  'sc_superioridad-en-combate': { fuente: 'resumen', texto: `
<p><i>Maestro de Batalla, nivel 3 · Manual del Jugador 2024.</i> Aprendes tres maniobras (cada una tiene su carta) y tienes cuatro dados de superioridad, que son d8. Una maniobra gasta un dado; los recuperas todos al terminar un Descanso Corto o Largo.</p>
<p>Ganas más dados en los niveles 7 (cinco) y 15 (seis); el dado pasa a d10 en el nivel 10 y a d12 en el 18. Aprendes más maniobras en los niveles 7, 10 y 15, y al subir de nivel puedes cambiar una.</p>
<p>Si una maniobra pide salvación, la CD es 8 + tu modificador de Fuerza o Destreza (a tu elección) + tu bonificador por competencia.</p>` },
  'sc_estudiante-de-la-guerra': { fuente: 'resumen', texto: `<p><i>Maestro de Batalla, nivel 3 · Manual del Jugador 2024.</i> Ganas competencia con un tipo de herramientas de artesano y con una habilidad de la lista del Guerrero.</p>` },
  'sc_conoce-a-tu-enemigo': { fuente: 'resumen', texto: `<p><i>Maestro de Batalla, nivel 7 · Manual del Jugador 2024.</i> Como Acción Adicional, estudias a una criatura que ves a 30 pies y sabes si tiene Inmunidades, Resistencias o Vulnerabilidades, y cuáles. Una vez por Descanso Largo, o gastando un dado de superioridad.</p>` },
  sc_implacable: { fuente: 'resumen', texto: `<p><i>Maestro de Batalla, nivel 15 · Manual del Jugador 2024.</i> Una vez por turno, al usar una maniobra, puedes tirar 1d8 en lugar de gastar un dado de superioridad.</p>` },
  // Caballero Arcano (Manual del Jugador 2024)
  'sc_vinculo-con-el-arma': { fuente: 'resumen', texto: `
<p><i>Caballero Arcano, nivel 3 · Manual del Jugador 2024.</i> Con un ritual de 1 hora te vinculas a hasta dos armas. Nadie puede desarmarte de un arma vinculada salvo que estés Incapacitado, y si está en tu mismo plano puedes llamarla como Acción Adicional: aparece en tu mano.</p>
<p>Además aprendes a lanzar conjuros de Mago con la Inteligencia (trucos y conjuros de nivel 1 a 4 según tu nivel de Guerrero).</p>` },
  'sc_magia-de-guerra': { fuente: 'resumen', texto: `<p><i>Caballero Arcano, nivel 7 · Manual del Jugador 2024.</i> Cuando haces la acción de Ataque, puedes cambiar uno de los ataques por lanzar un truco de Mago que tarde una acción.</p>` },
  'sc_golpe-sobrenatural': { fuente: 'resumen', texto: `<p><i>Caballero Arcano, nivel 10 · Manual del Jugador 2024.</i> Cuando impactas a una criatura con un arma, tiene Desventaja en la siguiente salvación que haga contra un conjuro tuyo antes del final de tu próximo turno.</p>` },
  'sc_carga-arcana': { fuente: 'resumen', texto: `<p><i>Caballero Arcano, nivel 15 · Manual del Jugador 2024.</i> Cuando usas tu Oleada de Acción, puedes teletransportarte hasta 30 pies a un espacio libre que veas, antes o después de la acción extra.</p>` },
  'sc_magia-de-guerra-mejorada': { fuente: 'resumen', texto: `<p><i>Caballero Arcano, nivel 18 · Manual del Jugador 2024.</i> Cuando haces la acción de Ataque, puedes cambiar dos de los ataques por lanzar un conjuro de Mago de nivel 1 o 2 que tarde una acción.</p>` },
  // Guerrero Psiónico (Manual del Jugador 2024)
  'sc_poder-psionico': { fuente: 'resumen', texto: `
<p><i>Guerrero Psiónico, nivel 3 · Manual del Jugador 2024.</i> Tienes dados de energía psiónica: cuatro d6 al principio, más dados y más grandes al subir (d8 en el nivel 5, d10 en el 11, d12 en el 17). Recuperas uno al terminar un Descanso Corto y todos al terminar un Descanso Largo. Con ellos alimentas el Campo Protector, el Golpe Psiónico y el Movimiento Telequinético.</p>` },
  'sc_campo-protector': { fuente: 'resumen', texto: `<p><i>Guerrero Psiónico, nivel 3 · Manual del Jugador 2024.</i> Cuando tú u otra criatura que ves a 30 pies reciben daño, puedes usar tu Reacción y gastar un dado psiónico: tíralo y reduce el daño en el resultado + tu modificador de Inteligencia (mínimo 1).</p>` },
  'sc_golpe-psionico': { fuente: 'resumen', texto: `<p><i>Guerrero Psiónico, nivel 3 · Manual del Jugador 2024.</i> Una vez por turno, justo después de impactar con un ataque con arma a una criatura a 30 pies, puedes gastar un dado psiónico y hacerle tanto daño de fuerza extra como el resultado + tu modificador de Inteligencia.</p>` },
  'sc_movimiento-telequinetico': { fuente: 'resumen', texto: `<p><i>Guerrero Psiónico, nivel 3 · Manual del Jugador 2024.</i> Con una acción de Magia mueves con la mente un objeto suelto o una criatura dispuesta (Grande o menor) que veas a 30 pies, hasta 30 pies. Una vez por Descanso Corto o Largo, o gastando un dado psiónico.</p>` },
  'sc_adepto-telequinetico': { fuente: 'resumen', texto: `
<p><i>Guerrero Psiónico, nivel 7 · Manual del Jugador 2024.</i></p>
<p><b>Salto psiónico.</b> Como Acción Adicional ganas velocidad de vuelo del doble de tu velocidad hasta el final del turno. Una vez por Descanso Corto o Largo, o gastando un dado psiónico.</p>
<p><b>Empuje telequinético.</b> Cuando haces daño con el Golpe Psiónico, el objetivo hace una salvación de Fuerza o lo derribas o lo empujas hasta 10 pies.</p>` },
  'sc_mente-protegida': { fuente: 'resumen', texto: `<p><i>Guerrero Psiónico, nivel 10 · Manual del Jugador 2024.</i> Tienes Resistencia al daño psíquico. Si empiezas tu turno Hechizado o Asustado, puedes gastar un dado psiónico para terminar esas condiciones.</p>` },
  'sc_baluarte-de-fuerza': { fuente: 'resumen', texto: `<p><i>Guerrero Psiónico, nivel 15 · Manual del Jugador 2024.</i> Como Acción Adicional eliges hasta tantas criaturas como tu modificador de Inteligencia (puedes ser tú) a 30 pies: tienen media cobertura durante 1 minuto o hasta que quedes Incapacitado. Una vez por Descanso Largo, o gastando un dado psiónico.</p>` },
  'sc_maestro-telequinetico': { fuente: 'resumen', texto: `<p><i>Guerrero Psiónico, nivel 18 · Manual del Jugador 2024.</i> Siempre tienes preparado <i>Telequinesis</i> y puedes lanzarlo sin espacio ni componentes una vez por Descanso Largo (o gastando un dado psiónico). Mientras te concentras en él, puedes hacer un ataque con arma como Acción Adicional.</p>` },
};
CLASES.guerrero = GUERRERO;

const MAGO = {
  'cl_adepto-de-rituales': { fuente: 'srd', texto: `<p>Puedes lanzar como Ritual cualquier conjuro que tenga la etiqueta Ritual y esté en tu libro de conjuros. No necesitas tenerlo preparado, pero debes leerlo del libro para lanzarlo así.</p>` },
  'cl_recuperacion-arcana': { fuente: 'srd', texto: `
<p>Puedes recuperar parte de tu energía mágica estudiando tu libro de conjuros. Al terminar un Descanso Corto, eliges espacios de conjuro gastados para recuperar. La suma de sus niveles puede ser como mucho la mitad de tu nivel de Mago (redondeando hacia arriba), y ninguno puede ser de nivel 6 o más. Por ejemplo, un Mago de nivel 4 recupera hasta dos niveles: un espacio de nivel 2 o dos de nivel 1.</p>
<p>Una vez que lo usas, no puedes volver a hacerlo hasta terminar un Descanso Largo.</p>` },
  cl_erudito: { fuente: 'srd', texto: `<p>Mientras estudiabas magia, también te especializaste en otro campo. Elige una de estas habilidades en las que seas competente: Arcanos, Historia, Investigación, Medicina, Naturaleza o Religión. Tienes Pericia en ella.</p>` },
  'cl_memorizar-conjuro': { fuente: 'srd', texto: `<p>Cada vez que terminas un Descanso Corto, puedes estudiar tu libro y cambiar uno de los conjuros de Mago de nivel 1 o más que tienes preparados por otro conjuro de nivel 1 o más del libro.</p>` },
  'cl_maestria-en-conjuros': { fuente: 'srd', texto: `
<p>Dominas tanto ciertos conjuros que puedes lanzarlos a voluntad. Elige un conjuro de nivel 1 y uno de nivel 2 de tu libro que se lancen con una acción. Siempre los tienes preparados, y puedes lanzarlos a su nivel más bajo sin gastar espacio. Para lanzarlos a un nivel mayor, debes gastar un espacio.</p>
<p>Al terminar un Descanso Largo, puedes estudiar el libro y cambiar uno de ellos por otro conjuro válido del mismo nivel.</p>` },
  'cl_don-epico': { fuente: 'srd', texto: `<p>Ganas una dote de Don Épico u otra dote de tu elección para la que cumplas los requisitos. Se recomienda el Don de Recordar Conjuros.</p>` },
  'cl_conjuros-distintivos': { fuente: 'srd', texto: `<p>Elige dos conjuros de nivel 3 de tu libro como conjuros distintivos. Siempre los tienes preparados, y puedes lanzar cada uno una vez a nivel 3 sin gastar espacio. Cuando lo haces, no puedes volver a lanzarlo así hasta terminar un Descanso Corto o Largo. Para lanzarlos a un nivel mayor, debes gastar un espacio.</p>` },
  // Evocador (SRD)
  'sc_sabio-de-la-evocacion': { fuente: 'srd', texto: `<p><i>Evocador, nivel 3.</i> Elige dos conjuros de Mago de la escuela de Evocación, cada uno de nivel 2 o menos, y añádelos gratis a tu libro de conjuros.</p><p>Además, cada vez que accedes a un nuevo nivel de espacios de conjuro de esta clase, puedes añadir gratis a tu libro un conjuro de Mago de Evocación, de un nivel para el que tengas espacios.</p>` },
  'sc_truco-potente': { fuente: 'srd', texto: `<p><i>Evocador, nivel 3.</i> Tus trucos de daño afectan incluso a quienes esquivan lo peor. Cuando lanzas un truco contra una criatura y fallas la tirada de ataque, o el objetivo supera la salvación, recibe la mitad del daño del truco (si tiene) pero ningún otro efecto del truco.</p>` },
  'sc_esculpir-conjuros': { fuente: 'srd', texto: `<p><i>Evocador, nivel 6.</i> Puedes crear bolsas de relativa seguridad dentro de tus evocaciones. Cuando lanzas un conjuro de Evocación que afecta a otras criaturas que ves, puedes elegir a tantas como 1 + el nivel del conjuro. Las elegidas superan automáticamente sus salvaciones contra él, y no reciben daño si normalmente recibirían la mitad al superarlas.</p>` },
  'sc_evocacion-potenciada': { fuente: 'srd', texto: `<p><i>Evocador, nivel 10.</i> Cada vez que lanzas un conjuro de Mago de la escuela de Evocación, puedes sumar tu modificador de Inteligencia a una tirada de daño de ese conjuro.</p>` },
  sc_sobrecarga: { fuente: 'srd', texto: `
<p><i>Evocador, nivel 14.</i> Puedes aumentar el poder de tus conjuros. Cuando lanzas con un espacio de nivel 1 a 5 un conjuro de Mago que hace daño, puedes hacer el daño máximo con él en el turno en que lo lanzas.</p>
<p>La primera vez no sufres ningún efecto negativo. Si vuelves a usarlo antes de terminar un Descanso Largo, recibes 2d12 de daño necrótico por cada nivel del espacio justo después de lanzarlo. Este daño ignora la Resistencia y la Inmunidad. Cada uso posterior antes de un Descanso Largo aumenta el daño necrótico por nivel en 1d12.</p>` },
  // Abjurador (Manual del Jugador 2024)
  'sc_sabio-de-la-abjuracion': { fuente: 'resumen', texto: `<p><i>Abjurador, nivel 3 · Manual del Jugador 2024.</i> Eliges dos conjuros de Mago de la escuela de Abjuración, de nivel 2 o menos, y los anotas gratis en tu libro de conjuros. Cada vez que accedes a un nuevo nivel de espacios de conjuro de esta clase, puedes anotar gratis otro conjuro de Mago de Abjuración de un nivel para el que tengas espacios.</p>` },
  'sc_salvaguarda-arcana': { fuente: 'resumen', texto: `
<p><i>Abjurador, nivel 3 · Manual del Jugador 2024.</i> Cuando lanzas un conjuro de Abjuración con un espacio, puedes crear una salvaguarda mágica sobre ti que dura hasta tu próximo Descanso Largo. Tiene tantos PG como el doble de tu nivel de Mago + tu modificador de Inteligencia, y recibe el daño antes que tú. Cada vez que lanzas otro conjuro de Abjuración con espacio, recupera el doble del nivel del espacio; también puedes gastar un espacio como Acción Adicional para darle el doble de su nivel. La creas una vez por Descanso Largo.</p>` },
  'sc_salvaguarda-proyectada': { fuente: 'resumen', texto: `<p><i>Abjurador, nivel 6 · Manual del Jugador 2024.</i> Cuando una criatura que ves a 30 pies recibe daño, puedes usar tu Reacción para que tu Salvaguarda Arcana absorba ese daño en su lugar.</p>` },
  sc_rompehechizos: { fuente: 'resumen', texto: `<p><i>Abjurador, nivel 10 · Manual del Jugador 2024.</i> Siempre tienes preparados <i>Contraconjuro</i> y <i>Disipar Magia</i>. Puedes lanzar <i>Disipar Magia</i> como Acción Adicional y sumar tu bonificador por competencia a su prueba. Si cualquiera de los dos no logra detener un conjuro, el espacio no se gasta.</p>` },
  'sc_resistencia-a-conjuros': { fuente: 'resumen', texto: `<p><i>Abjurador, nivel 14 · Manual del Jugador 2024.</i> Tienes Ventaja en las salvaciones contra conjuros y Resistencia al daño de los conjuros.</p>` },
  // Adivino (Manual del Jugador 2024)
  'sc_sabio-de-la-adivinacion': { fuente: 'resumen', texto: `<p><i>Adivino, nivel 3 · Manual del Jugador 2024.</i> Eliges dos conjuros de Mago de la escuela de Adivinación, de nivel 2 o menos, y los anotas gratis en tu libro de conjuros. Cada vez que accedes a un nuevo nivel de espacios de conjuro de esta clase, puedes anotar gratis otro conjuro de Mago de Adivinación de un nivel para el que tengas espacios.</p>` },
  sc_augurio: { fuente: 'resumen', texto: `<p><i>Adivino, nivel 3 · Manual del Jugador 2024.</i> Al terminar un Descanso Largo tiras dos d20 y anotas los resultados. Puedes cambiar cualquier Prueba d20 tuya o de una criatura que veas por uno de esos números, antes de tirar. Cada número se usa una sola vez, una vez por turno, y los que no uses se pierden con el siguiente Descanso Largo.</p>` },
  'sc_adivinacion-experta': { fuente: 'resumen', texto: `<p><i>Adivino, nivel 6 · Manual del Jugador 2024.</i> Cuando lanzas un conjuro de Adivinación de nivel 2 o más con un espacio, recuperas un espacio gastado de nivel menor que el del conjuro (como mucho de nivel 5).</p>` },
  'sc_el-tercer-ojo': { fuente: 'resumen', texto: `<p><i>Adivino, nivel 10 · Manual del Jugador 2024.</i> Como Acción Adicional eliges un beneficio que dura hasta tu próximo Descanso Corto o Largo: <b>Visión en la Oscuridad</b> de 120 pies, <b>Vista etérea</b> (ves el Plano Etéreo a 60 pies), <b>Comprensión mayor</b> (lees cualquier idioma) o <b>Ver lo invisible</b> (lanzas ese conjuro sin espacio). Una vez por Descanso Corto o Largo.</p>` },
  'sc_augurio-mayor': { fuente: 'resumen', texto: `<p><i>Adivino, nivel 14 · Manual del Jugador 2024.</i> Tu Augurio tira tres d20 en lugar de dos.</p>` },
  // Ilusionista (Manual del Jugador 2024)
  'sc_sabio-de-la-ilusion': { fuente: 'resumen', texto: `<p><i>Ilusionista, nivel 3 · Manual del Jugador 2024.</i> Eliges dos conjuros de Mago de la escuela de Ilusión, de nivel 2 o menos, y los anotas gratis en tu libro de conjuros. Cada vez que accedes a un nuevo nivel de espacios de conjuro de esta clase, puedes anotar gratis otro conjuro de Mago de Ilusión de un nivel para el que tengas espacios.</p>` },
  'sc_ilusiones-mejoradas': { fuente: 'resumen', texto: `<p><i>Ilusionista, nivel 3 · Manual del Jugador 2024.</i> Lanzas los conjuros de Ilusión sin componentes verbales, y los que tienen alcance de 10 pies o más ganan 60 pies de alcance. Conoces <i>Ilusión Menor</i> (no cuenta para tus trucos): puedes crear a la vez un sonido y una imagen, y lanzarlo como Acción Adicional.</p>` },
  'sc_criaturas-fantasmales': { fuente: 'resumen', texto: `<p><i>Ilusionista, nivel 6 · Manual del Jugador 2024.</i> Siempre tienes preparados <i>Invocar Bestia</i> e <i>Invocar Feérico</i>, y cuentan como Ilusión. Puedes lanzar cada uno una vez sin espacio por Descanso Largo; la criatura invocada así tiene la mitad de los PG.</p>` },
  'sc_yo-ilusorio': { fuente: 'resumen', texto: `<p><i>Ilusionista, nivel 10 · Manual del Jugador 2024.</i> Cuando un ataque te impacta, puedes usar tu Reacción para interponer un doble ilusorio: el ataque falla. Una vez por Descanso Corto o Largo, o gastando un espacio de nivel 2 o más.</p>` },
  'sc_realidad-ilusoria': { fuente: 'resumen', texto: `<p><i>Ilusionista, nivel 14 · Manual del Jugador 2024.</i> Cuando lanzas un conjuro de Ilusión con un espacio, puedes volver real durante 1 minuto un objeto inanimado y no mágico que forme parte de la ilusión (un puente, una cuerda, una puerta). No puede hacer daño ni causar condiciones.</p>` },
};
CLASES.mago = MAGO;

const MONJE = {
  'cl_artes-marciales': { fuente: 'srd', texto: `
<p>Tu práctica de las artes marciales te da dominio de los estilos de combate con Golpe sin armas y armas de Monje, que son las armas cuerpo a cuerpo sencillas y las marciales con la propiedad Ligera.</p>
<p>Ganas estos beneficios mientras estés desarmado o solo empuñes armas de Monje, y no lleves armadura ni escudo:</p>
<p><b><i>Golpe sin armas adicional.</i></b> Puedes hacer un Golpe sin armas como Acción Adicional.</p>
<p><b><i>Dado de Artes Marciales.</i></b> Puedes tirar 1d6 en lugar del daño normal de tu Golpe sin armas o de tus armas de Monje. El dado cambia con tu nivel: d8 desde el nivel 5, d10 desde el 11 y d12 desde el 17.</p>
<p><b><i>Ataques diestros.</i></b> Puedes usar tu modificador de Destreza en lugar de Fuerza para el ataque y el daño de tus Golpes sin armas y armas de Monje. Y al usar las opciones de Agarrar o Empujar del Golpe sin armas, puedes usar la Destreza en lugar de la Fuerza para la CD.</p>` },
  'cl_defensa-sin-armadura': { fuente: 'srd', texto: `<p>Mientras no lleves armadura ni escudo, tu Clase de Armadura base es 10 + tu modificador de Destreza + tu modificador de Sabiduría.</p>` },
  'cl_concentracion-del-monje': { fuente: 'srd', texto: `
<p>Tu concentración y tu entrenamiento te dan acceso a una reserva de energía extraordinaria: los Puntos de Concentración. Tienes tantos como tu nivel de Monje. Al gastar uno, no vuelve hasta que terminas un Descanso Corto o Largo, y entonces los recuperas todos.</p>
<p>Si un rasgo que usa Puntos de Concentración pide salvación, la CD es 8 + tu modificador de Sabiduría + tu bonificador por competencia. Empiezas conociendo tres:</p>
<p><b><i>Ráfaga de Golpes.</i></b> Gastas 1 punto para hacer dos Golpes sin armas como Acción Adicional.</p>
<p><b><i>Defensa Paciente.</i></b> Puedes hacer la acción de Destrabarte como Acción Adicional. O gastar 1 punto para Destrabarte y Esquivar a la vez como Acción Adicional.</p>
<p><b><i>Paso del Viento.</i></b> Puedes hacer la acción de Correr como Acción Adicional. O gastar 1 punto para Destrabarte y Correr a la vez como Acción Adicional; además tu distancia de salto se duplica ese turno.</p>` },
  'cl_movimiento-sin-armadura': { fuente: 'srd', texto: `<p>Tu Velocidad aumenta en 10 pies mientras no lleves armadura ni escudo. El aumento crece con tu nivel: 15 pies en el nivel 6, 20 en el 10, 25 en el 14 y 30 en el 18.</p>` },
  'cl_metabolismo-asombroso': { fuente: 'srd', texto: `<p>Cuando tiras Iniciativa, puedes recuperar todos los Puntos de Concentración gastados. Si lo haces, tira tu dado de Artes Marciales y recupera tantos Puntos de Golpe como tu nivel de Monje + el resultado.</p><p>Una vez que lo usas, no puedes volver a hacerlo hasta terminar un Descanso Largo.</p>` },
  'cl_desviar-ataques': { fuente: 'srd', texto: `
<p>Cuando una tirada de ataque te impacta y su daño incluye daño contundente, perforante o cortante, puedes usar una Reacción para reducir el daño total del ataque en 1d10 + tu modificador de Destreza + tu nivel de Monje.</p>
<p>Si lo reduces a 0, puedes gastar 1 Punto de Concentración para redirigir parte de la fuerza: elige una criatura que veas a 5 pies (si el ataque era cuerpo a cuerpo) o a 60 pies sin cobertura total (si era a distancia). Debe superar una salvación de Destreza o recibir dos tiradas de tu dado de Artes Marciales + tu modificador de Destreza, del mismo tipo de daño que el ataque.</p>` },
  'cl_caida-lenta': { fuente: 'srd', texto: `<p>Cuando caes, puedes usar una Reacción para reducir el daño de la caída en cinco veces tu nivel de Monje.</p>` },
  'cl_ataque-extra': { fuente: 'srd', texto: `<p>Cuando haces la acción de Ataque en tu turno, puedes atacar dos veces en lugar de una.</p>` },
  'cl_golpe-aturdidor': { fuente: 'srd', texto: `<p>Una vez por turno, cuando impactas a una criatura con un arma de Monje o un Golpe sin armas, puedes gastar 1 Punto de Concentración para intentar aturdirla. Hace una salvación de Constitución: si la falla, queda Aturdida hasta el inicio de tu próximo turno; si la supera, su Velocidad se reduce a la mitad hasta el inicio de tu próximo turno, y la siguiente tirada de ataque contra ella antes de eso tiene Ventaja.</p>` },
  'cl_golpes-potenciados': { fuente: 'srd', texto: `<p>Cada vez que haces daño con tu Golpe sin armas, puede ser daño de fuerza o su tipo normal, a tu elección.</p>` },
  cl_evasion: { fuente: 'srd', texto: `<p>Cuando un efecto te permite hacer una salvación de Destreza para recibir solo la mitad del daño, en cambio no recibes daño si la superas y solo la mitad si la fallas.</p><p>No te beneficias de este rasgo si tienes la condición Incapacitado.</p>` },
  'cl_movimiento-acrobatico': { fuente: 'srd', texto: `<p>Mientras no lleves armadura ni escudo, en tu turno puedes moverte por superficies verticales y sobre líquidos sin caerte durante el movimiento.</p>` },
  'cl_concentracion-elevada': { fuente: 'srd', texto: `
<p>Tu Ráfaga de Golpes, tu Defensa Paciente y tu Paso del Viento mejoran:</p>
<p><b><i>Ráfaga de Golpes.</i></b> Puedes gastar 1 punto para hacer tres Golpes sin armas en lugar de dos.</p>
<p><b><i>Defensa Paciente.</i></b> Cuando gastas un punto en ella, ganas Puntos de Golpe Temporales iguales a dos tiradas de tu dado de Artes Marciales.</p>
<p><b><i>Paso del Viento.</i></b> Cuando gastas un punto en él, puedes elegir a una criatura dispuesta Grande o menor a 5 pies de ti y moverla contigo hasta el final del turno. Su movimiento no provoca ataques de oportunidad.</p>` },
  cl_autorrestauracion: { fuente: 'srd', texto: `<p>Con pura fuerza de voluntad, al final de cada uno de tus turnos puedes quitarte una de estas condiciones: Hechizado, Asustado o Envenenado.</p><p>Además, pasar sin comer ni beber no te da niveles de Agotamiento.</p>` },
  'cl_desviar-energia': { fuente: 'srd', texto: `<p>Ahora puedes usar Desviar Ataques contra ataques de cualquier tipo de daño, no solo contundente, perforante o cortante.</p>` },
  'cl_superviviente-disciplinado': { fuente: 'srd', texto: `<p>Tu disciplina física y mental te da competencia en todas las tiradas de salvación.</p><p>Además, cuando fallas una tirada de salvación, puedes gastar 1 Punto de Concentración para repetirla, y debes usar el nuevo resultado.</p>` },
  'cl_concentracion-perfecta': { fuente: 'srd', texto: `<p>Cuando tiras Iniciativa y no usas Metabolismo Asombroso, recuperas Puntos de Concentración gastados hasta tener 4, si tenías 3 o menos.</p>` },
  'cl_defensa-superior': { fuente: 'srd', texto: `<p>Al inicio de tu turno, puedes gastar 3 Puntos de Concentración para protegerte durante 1 minuto o hasta que quedes Incapacitado. Mientras tanto, tienes Resistencia a todo el daño salvo el de fuerza.</p>` },
  'cl_don-epico': { fuente: 'srd', texto: `<p>Ganas una dote de Don Épico u otra dote de tu elección para la que cumplas los requisitos. Se recomienda el Don de Ataque Irresistible.</p>` },
  'cl_cuerpo-y-mente': { fuente: 'srd', texto: `<p>Llevaste tu cuerpo y tu mente a nuevas alturas. Tu Destreza y tu Sabiduría aumentan en 4, hasta un máximo de 25.</p>` },
  // Guerrero de la Mano Abierta (SRD)
  'sc_tecnica-de-la-mano-abierta': { fuente: 'srd', texto: `
<p><i>Guerrero de la Mano Abierta, nivel 3.</i> Cada vez que impactas a una criatura con un ataque de tu Ráfaga de Golpes, puedes causarle uno de estos efectos:</p>
<p><b><i>Desconcertar.</i></b> No puede hacer ataques de oportunidad hasta el inicio de su próximo turno.</p>
<p><b><i>Empujar.</i></b> Debe superar una salvación de Fuerza o es empujada hasta 15 pies, alejándose de ti.</p>
<p><b><i>Derribar.</i></b> Debe superar una salvación de Destreza o queda Derribada.</p>` },
  'sc_integridad-del-cuerpo': { fuente: 'srd', texto: `<p><i>Guerrero de la Mano Abierta, nivel 6.</i> Puedes curarte. Como Acción Adicional, tiras tu dado de Artes Marciales y recuperas el resultado + tu modificador de Sabiduría en Puntos de Golpe (mínimo 1).</p><p>Tienes tantos usos como tu modificador de Sabiduría (mínimo uno), y los recuperas al terminar un Descanso Largo.</p>` },
  'sc_paso-veloz': { fuente: 'srd', texto: `<p><i>Guerrero de la Mano Abierta, nivel 11.</i> Cuando haces una Acción Adicional que no sea Paso del Viento, también puedes usar Paso del Viento justo después.</p>` },
  'sc_palma-temblorosa': { fuente: 'srd', texto: `
<p><i>Guerrero de la Mano Abierta, nivel 17.</i> Puedes provocar vibraciones letales en el cuerpo de alguien. Cuando impactas a una criatura con un Golpe sin armas, puedes gastar 4 Puntos de Concentración para iniciar unas vibraciones imperceptibles que duran tantos días como tu nivel de Monje. Son inofensivas hasta que usas una acción para terminarlas; o, cuando haces la acción de Ataque, puedes renunciar a uno de los ataques para terminarlas. Para hacerlo, tú y el objetivo deben estar en el mismo plano. Al terminarlas, el objetivo hace una salvación de Constitución: recibe 10d12 de daño de fuerza si la falla, o la mitad si la supera.</p>
<p>Solo una criatura a la vez puede estar bajo este efecto. Puedes terminar las vibraciones sin daño (no requiere acción).</p>` },
  // Guerrero de la Misericordia (Manual del Jugador 2024)
  'sc_mano-de-dano': { fuente: 'resumen', texto: `<p><i>Guerrero de la Misericordia, nivel 3 · Manual del Jugador 2024.</i> Una vez por turno, al impactar con un Golpe sin armas y hacer daño, puedes gastar 1 Punto de Concentración para sumar daño necrótico igual a tu dado de Artes Marciales + tu modificador de Sabiduría.</p>` },
  'sc_mano-de-curacion': { fuente: 'resumen', texto: `<p><i>Guerrero de la Misericordia, nivel 3 · Manual del Jugador 2024.</i> Con una acción de Magia gastas 1 Punto de Concentración y tocas a una criatura: recupera tu dado de Artes Marciales + tu modificador de Sabiduría en PG. Al usar la Ráfaga de Golpes, puedes cambiar uno de los golpes por una Mano de Curación sin gastar el punto.</p>` },
  'sc_utensilios-de-misericordia': { fuente: 'resumen', texto: `<p><i>Guerrero de la Misericordia, nivel 3 · Manual del Jugador 2024.</i> Ganas competencia en Perspicacia y Medicina y con el kit de herborista. Llevas una máscara especial, a menudo como parte del uniforme de tu orden.</p>` },
  'sc_toque-del-medico': { fuente: 'resumen', texto: `<p><i>Guerrero de la Misericordia, nivel 6 · Manual del Jugador 2024.</i> Tu Mano de Daño puede además dejar al objetivo Envenenado hasta el final de tu próximo turno. Tu Mano de Curación puede además terminar una condición: Cegado, Ensordecido, Paralizado, Envenenado o Aturdido.</p>` },
  'sc_rafaga-de-curacion-y-dano': { fuente: 'resumen', texto: `<p><i>Guerrero de la Misericordia, nivel 11 · Manual del Jugador 2024.</i> Al usar la Ráfaga de Golpes, puedes cambiar cada golpe por una Mano de Curación sin gastar puntos. Y al impactar con un golpe de la Ráfaga, puedes usar la Mano de Daño sin gastar el punto (una vez por turno). Tantos usos como tu modificador de Sabiduría por Descanso Largo.</p>` },
  'sc_mano-de-la-misericordia-suprema': { fuente: 'resumen', texto: `<p><i>Guerrero de la Misericordia, nivel 17 · Manual del Jugador 2024.</i> Con una acción de Magia tocas el cadáver de una criatura muerta hace 24 horas o menos y gastas 5 Puntos de Concentración: vuelve a la vida con 4d10 + tu modificador de Sabiduría en PG, sin las condiciones que tenía. Una vez por Descanso Largo.</p>` },
  // Guerrero de la Sombra (Manual del Jugador 2024)
  'sc_artes-sombrias': { fuente: 'resumen', texto: `<p><i>Guerrero de la Sombra, nivel 3 · Manual del Jugador 2024.</i> Puedes gastar 1 Punto de Concentración para lanzar <i>Oscuridad</i> sin componentes; tú ves a través de ella y puedes moverla 30 pies al inicio de tus turnos. Ganas Visión en la Oscuridad de 60 pies (o 60 más) y conoces el truco <i>Ilusión Menor</i>, con la Sabiduría.</p>` },
  'sc_paso-sombrio': { fuente: 'resumen', texto: `<p><i>Guerrero de la Sombra, nivel 6 · Manual del Jugador 2024.</i> Estando en Luz Tenue u Oscuridad, como Acción Adicional te teletransportas hasta 60 pies a un espacio libre que veas, también en Luz Tenue u Oscuridad. Tienes Ventaja en tu siguiente ataque cuerpo a cuerpo antes del final del turno.</p>` },
  'sc_paso-sombrio-mejorado': { fuente: 'resumen', texto: `<p><i>Guerrero de la Sombra, nivel 11 · Manual del Jugador 2024.</i> Gastando 1 Punto de Concentración, el Paso Sombrío no necesita Luz Tenue ni Oscuridad. Después de teletransportarte, puedes hacer un Golpe sin armas como parte de la misma Acción Adicional.</p>` },
  'sc_manto-de-sombras': { fuente: 'resumen', texto: `<p><i>Guerrero de la Sombra, nivel 17 · Manual del Jugador 2024.</i> En Luz Tenue u Oscuridad, con una acción de Magia gastas 3 Puntos de Concentración: durante 1 minuto eres Invisible, atraviesas criaturas y objetos como terreno difícil (recibes 1d10 de fuerza si terminas el turno dentro de uno) y usas la Ráfaga de Golpes sin gastar puntos.</p>` },
  // Guerrero de los Elementos (Manual del Jugador 2024)
  'sc_sintonia-elemental': { fuente: 'resumen', texto: `<p><i>Guerrero de los Elementos, nivel 3 · Manual del Jugador 2024.</i> Al inicio de tu turno puedes gastar 1 Punto de Concentración para sintonizar con los elementos durante 10 minutos: tus Golpes sin armas alcanzan 10 pies más, pueden hacer daño de ácido, frío, fuego, relámpago o trueno, y al impactar puedes obligar al objetivo a una salvación de Fuerza para empujarlo o atraerlo hasta 10 pies.</p>` },
  'sc_manipular-elementos': { fuente: 'resumen', texto: `<p><i>Guerrero de los Elementos, nivel 3 · Manual del Jugador 2024.</i> Conoces el truco <i>Elementalismo</i>, y lo lanzas con la Sabiduría.</p>` },
  'sc_estallido-elemental': { fuente: 'resumen', texto: `<p><i>Guerrero de los Elementos, nivel 6 · Manual del Jugador 2024.</i> Con una acción de Magia gastas 2 Puntos de Concentración y creas una explosión elemental en una Esfera de 20 pies de radio a 120 pies o menos. Cada criatura dentro hace una salvación de Destreza: recibe tres tiradas de tu dado de Artes Marciales del tipo elegido si la falla, o la mitad si la supera.</p>` },
  'sc_zancada-elemental': { fuente: 'resumen', texto: `<p><i>Guerrero de los Elementos, nivel 11 · Manual del Jugador 2024.</i> Mientras tu Sintonía Elemental está activa, tienes velocidad de vuelo y de nado iguales a tu velocidad.</p>` },
  'sc_epitome-elemental': { fuente: 'resumen', texto: `<p><i>Guerrero de los Elementos, nivel 17 · Manual del Jugador 2024.</i> Con la Sintonía Elemental activa: eliges en cada turno una Resistencia (ácido, frío, fuego, relámpago o trueno); al usar el Paso del Viento tu velocidad aumenta 20 pies y puedes dañar con tu dado de Artes Marciales a quien pases cerca; y una vez por turno sumas tu dado de Artes Marciales como daño elemental extra.</p>` },
};
CLASES.monje = MONJE;

const PALADIN = {
  'cl_imposicion-de-manos': { fuente: 'srd', texto: `
<p>Tu toque bendito cura heridas. Tienes una reserva de poder curativo que se llena al terminar un Descanso Largo, con la que puedes devolver en total tantos Puntos de Golpe como cinco veces tu nivel de Paladín.</p>
<p>Como Acción Adicional, tocas a una criatura (puedes ser tú) y usas la reserva para devolverle Puntos de Golpe, hasta lo que quede en ella.</p>
<p>También puedes gastar 5 puntos de la reserva para quitarle la condición Envenenado; esos puntos no curan además.</p>` },
  'cl_estilo-de-combate': { fuente: 'srd', texto: ESTILO_SRD + `
<p><b><i>Guerrero Bendito</i></b> (en lugar de una dote): aprendes dos trucos de Clérigo a tu elección (se recomiendan <i>Orientación</i> y <i>Llama Sagrada</i>). Cuentan como conjuros de Paladín para ti, con Carisma como aptitud mágica. Cada vez que subes de nivel puedes cambiar uno por otro truco de Clérigo.</p>` },
  'cl_golpe-del-paladin': { fuente: 'srd', texto: `<p>Siempre tienes preparado el conjuro <i>Castigo Divino</i>. Además puedes lanzarlo sin gastar espacio, pero debes terminar un Descanso Largo para volver a lanzarlo así.</p>
<p><i>Castigo Divino</i> (SRD): Acción Adicional que haces justo después de impactar a un objetivo con un arma cuerpo a cuerpo o un Golpe sin armas. El objetivo recibe 2d8 de daño radiante extra (1d8 más si es un Infernal o un Muerto Viviente), y 1d8 más por cada nivel del espacio por encima de 1.</p>` },
  'cl_canalizar-divinidad': { fuente: 'srd', texto: `
<p>Puedes canalizar energía divina directamente desde los Planos Exteriores para crear efectos mágicos. Empiezas con uno, Sentido Divino; otros rasgos de Paladín te dan más opciones. Cada vez que lo usas, eliges qué efecto crear.</p>
<p>Puedes usarlo dos veces (tres desde el nivel 11). Recuperas un uso al terminar un Descanso Corto, y todos al terminar un Descanso Largo. Si un efecto pide salvación, la CD es la de tus conjuros de Paladín.</p>
<p><b><i>Sentido Divino.</i></b> Como Acción Adicional, abres tu percepción para detectar Celestiales, Infernales y Muertos Vivientes. Durante 10 minutos o hasta que quedes Incapacitado, sabes dónde está cualquier criatura de esos tipos a 60 pies de ti, y de qué tipo es. En ese radio también detectas lugares u objetos consagrados o profanados, como con el conjuro <i>Santificar</i>.</p>` },
  'cl_ataque-extra': { fuente: 'srd', texto: `<p>Cuando haces la acción de Ataque en tu turno, puedes atacar dos veces en lugar de una.</p>` },
  'cl_corcel-fiel': { fuente: 'srd', texto: `<p>Puedes pedir la ayuda de un corcel de otro mundo. Siempre tienes preparado el conjuro <i>Encontrar Corcel</i>.</p><p>Además puedes lanzarlo una vez sin gastar espacio, y recuperas esa posibilidad al terminar un Descanso Largo.</p>` },
  'cl_aura-de-proteccion': { fuente: 'srd', texto: `
<p>Irradias un aura protectora e invisible en una Emanación de 10 pies que sale de ti. El aura está inactiva mientras estés Incapacitado.</p>
<p>Tú y tus aliados dentro del aura ganan un bonificador a las tiradas de salvación igual a tu modificador de Carisma (mínimo +1).</p>
<p>Si hay otro Paladín, una criatura solo puede beneficiarse de un Aura de Protección a la vez; elige cuál si está en ambas.</p>` },
  'cl_repudiar-enemigos': { fuente: 'srd', texto: `<p>Con una acción de Magia, gastas un uso de Canalizar Divinidad para abrumar a tus enemigos con temor. Al mostrar tu símbolo sagrado o tu arma, eliges hasta tantas criaturas como tu modificador de Carisma (mínimo una) que veas a 60 pies. Cada una debe superar una salvación de Sabiduría o queda Asustada durante 1 minuto o hasta que reciba daño. Mientras está Asustada así, en sus turnos solo puede hacer una de estas cosas: moverse, hacer una acción o hacer una Acción Adicional.</p>` },
  'cl_aura-de-valor': { fuente: 'srd', texto: `<p>Tú y tus aliados tienen Inmunidad a la condición Asustado mientras estén en tu Aura de Protección. Si un aliado Asustado entra en el aura, la condición no le afecta mientras esté dentro.</p>` },
  'cl_golpes-radiantes': { fuente: 'srd', texto: `<p>Tus golpes llevan ahora poder sobrenatural. Cuando impactas a un objetivo con una tirada de ataque con un arma cuerpo a cuerpo o un Golpe sin armas, recibe 1d8 de daño radiante extra.</p>` },
  'cl_toque-restaurador': { fuente: 'srd', texto: `<p>Cuando usas Imposición de Manos sobre una criatura, también puedes quitarle una o más de estas condiciones: Cegado, Hechizado, Ensordecido, Asustado, Paralizado o Aturdido. Gastas 5 puntos de la reserva por cada condición; esos puntos no curan además.</p>` },
  'cl_expansion-del-aura': { fuente: 'srd', texto: `<p>Tu Aura de Protección pasa a ser una Emanación de 30 pies.</p>` },
  'cl_don-epico': { fuente: 'srd', texto: `<p>Ganas una dote de Don Épico u otra dote de tu elección para la que cumplas los requisitos. Se recomienda el Don de Visión Verdadera.</p>` },
  // Juramento de Devoción (SRD)
  'sc_arma-sagrada': { fuente: 'srd', texto: `
<p><i>Juramento de Devoción, nivel 3.</i> Cuando haces la acción de Ataque, puedes gastar un uso de Canalizar Divinidad para llenar de energía positiva un arma cuerpo a cuerpo que sostengas. Durante 10 minutos o hasta que vuelvas a usarlo, sumas tu modificador de Carisma a las tiradas de ataque con esa arma (mínimo +1), y cada vez que impactas puedes hacer su daño normal o daño radiante.</p>
<p>El arma emite Luz Brillante en un radio de 20 pies y Luz Tenue 20 pies más allá. Puedes terminar el efecto antes (no requiere acción), y termina si no llevas el arma.</p>
<p><b>Conjuros del juramento</b> (siempre preparados): nivel 3 <i>Protección contra el Bien y el Mal, Escudo de Fe</i>; 5 <i>Ayuda, Zona de Verdad</i>; 9 <i>Faro de Esperanza, Disipar Magia</i>; 13 <i>Libertad de Movimiento, Guardián de la Fe</i>; 17 <i>Comunión, Golpe Flamígero</i>.</p>` },
  'sc_aura-de-devocion': { fuente: 'srd', texto: `<p><i>Juramento de Devoción, nivel 7.</i> Tú y tus aliados tienen Inmunidad a la condición Hechizado mientras estén en tu Aura de Protección. Si un aliado Hechizado entra en el aura, la condición no le afecta mientras esté dentro.</p>` },
  'sc_golpe-de-proteccion': { fuente: 'srd', texto: `<p><i>Juramento de Devoción, nivel 15.</i> Tu castigo mágico irradia energía protectora. Cada vez que lanzas <i>Castigo Divino</i>, tú y tus aliados tienen media cobertura mientras estén en tu Aura de Protección, hasta el inicio de tu próximo turno.</p>` },
  'sc_nimbo-sagrado': { fuente: 'srd', texto: `
<p><i>Juramento de Devoción, nivel 20.</i> Como Acción Adicional, llenas tu Aura de Protección de poder sagrado durante 10 minutos o hasta que lo termines (no requiere acción). Una vez que lo usas, no puedes volver a hacerlo hasta terminar un Descanso Largo, salvo que gastes un espacio de nivel 5 (no requiere acción) para recuperarlo.</p>
<p><b><i>Custodia sagrada.</i></b> Tienes Ventaja en las salvaciones que te obligue a hacer un Infernal o un Muerto Viviente.<br/><b><i>Daño radiante.</i></b> Cuando un enemigo empieza su turno en el aura, recibe daño radiante igual a tu modificador de Carisma + tu bonificador por competencia.<br/><b><i>Luz solar.</i></b> El aura se llena de Luz Brillante que es luz solar.</p>` },
  // Juramento de Gloria (Manual del Jugador 2024)
  'sc_golpe-inspirador': { fuente: 'resumen', texto: `<p><i>Juramento de Gloria, nivel 3 · Manual del Jugador 2024.</i> Justo después de lanzar <i>Castigo Divino</i>, puedes gastar un uso de Canalizar Divinidad para repartir 2d8 + tu nivel de Paladín en Puntos de Golpe Temporales entre las criaturas que elijas a 30 pies (puedes incluirte).</p><p><b>Conjuros del juramento:</b> <i>Saeta Guía, Heroísmo</i>, y más en los niveles 5, 9, 13 y 17.</p>` },
  'sc_atleta-sin-par': { fuente: 'resumen', texto: `<p><i>Juramento de Gloria, nivel 3 · Manual del Jugador 2024.</i> Como Acción Adicional gastas un uso de Canalizar Divinidad: durante 1 hora tienes Ventaja en las pruebas de Atletismo y Acrobacias, y tus saltos llegan 10 pies más lejos.</p>` },
  'sc_aura-de-presteza': { fuente: 'resumen', texto: `<p><i>Juramento de Gloria, nivel 7 · Manual del Jugador 2024.</i> Tu Velocidad aumenta en 10 pies. Y los aliados que empiezan su turno en tu Aura de Protección, o entran en ella, ganan 10 pies de velocidad hasta el final de su turno.</p>` },
  'sc_defensa-gloriosa': { fuente: 'resumen', texto: `<p><i>Juramento de Gloria, nivel 15 · Manual del Jugador 2024.</i> Cuando a ti o a una criatura que ves a 10 pies le impacta un ataque, puedes usar tu Reacción para sumar tu modificador de Carisma a su CA contra ese ataque, quizá haciendo que falle. Si falla, puedes hacer un ataque con arma contra el atacante si está a tu alcance. Tantos usos como tu modificador de Carisma por Descanso Largo.</p>` },
  'sc_leyenda-viviente': { fuente: 'resumen', texto: `<p><i>Juramento de Gloria, nivel 20 · Manual del Jugador 2024.</i> Como Acción Adicional te vuelves una leyenda durante 10 minutos: Ventaja en las pruebas de Carisma; una vez por turno, si fallas un ataque, puedes hacer que impacte; y si fallas una salvación, puedes usar tu Reacción para repetirla. Una vez por Descanso Largo, o gastando un espacio de nivel 5.</p>` },
  // Juramento de los Antiguos (Manual del Jugador 2024)
  'sc_ira-de-la-naturaleza': { fuente: 'resumen', texto: `<p><i>Juramento de los Antiguos, nivel 3 · Manual del Jugador 2024.</i> Con una acción de Magia gastas un uso de Canalizar Divinidad: brotan enredaderas espectrales, y cada criatura que elijas en una Emanación de 15 pies hace una salvación de Fuerza o queda Apresada durante 1 minuto (repite la salvación al final de sus turnos).</p><p><b>Conjuros del juramento:</b> <i>Golpe Atrapador, Hablar con los Animales</i>, y más en los niveles 5, 9, 13 y 17.</p>` },
  'sc_aura-de-proteccion-antigua': { fuente: 'resumen', texto: `<p><i>Juramento de los Antiguos, nivel 7 · Manual del Jugador 2024.</i> Tú y tus aliados en tu Aura de Protección tienen Resistencia al daño necrótico, psíquico y radiante.</p>` },
  'sc_centinela-imperecedero': { fuente: 'resumen', texto: `<p><i>Juramento de los Antiguos, nivel 15 · Manual del Jugador 2024.</i> Cuando quedas a 0 PG sin morir en el acto, quedas en 1 PG y recuperas tres veces tu nivel de Paladín. Una vez por Descanso Largo. Además, la magia no puede envejecerte.</p>` },
  'sc_campeon-ancestral': { fuente: 'resumen', texto: `<p><i>Juramento de los Antiguos, nivel 20 · Manual del Jugador 2024.</i> Como Acción Adicional te vuelves una fuerza de la naturaleza durante 1 minuto: los enemigos en tu aura tienen Desventaja en las salvaciones contra tus conjuros y tu Canalizar Divinidad, recuperas 10 PG al inicio de cada turno, y lanzas como Acción Adicional los conjuros que tardan una acción. Una vez por Descanso Largo, o gastando un espacio de nivel 5.</p>` },
  // Juramento de Venganza (Manual del Jugador 2024)
  'sc_voto-de-enemistad': { fuente: 'resumen', texto: `<p><i>Juramento de Venganza, nivel 3 · Manual del Jugador 2024.</i> Al hacer la acción de Ataque, puedes gastar un uso de Canalizar Divinidad para jurar venganza contra una criatura que ves a 30 pies: tienes Ventaja en los ataques contra ella durante 1 minuto. Si cae a 0 PG antes, puedes pasar el voto a otra criatura.</p><p><b>Conjuros del juramento:</b> <i>Perdición, Marca del Cazador</i>, y más en los niveles 5, 9, 13 y 17.</p>` },
  'sc_vengador-implacable': { fuente: 'resumen', texto: `<p><i>Juramento de Venganza, nivel 7 · Manual del Jugador 2024.</i> Cuando impactas a una criatura con un ataque de oportunidad, su Velocidad pasa a 0 hasta el final del turno, y puedes moverte hasta la mitad de tu velocidad sin provocar ataques de oportunidad.</p>` },
  'sc_alma-de-venganza': { fuente: 'resumen', texto: `<p><i>Juramento de Venganza, nivel 15 · Manual del Jugador 2024.</i> Cuando la criatura de tu Voto de Enemistad hace un ataque, puedes usar tu Reacción para hacerle un ataque cuerpo a cuerpo si está a tu alcance.</p>` },
  'sc_angel-vengador': { fuente: 'resumen', texto: `<p><i>Juramento de Venganza, nivel 20 · Manual del Jugador 2024.</i> Como Acción Adicional te transformas durante 10 minutos: alas con velocidad de vuelo de 60 pies (puedes quedarte suspendido), y un aura de temor: el enemigo que empieza su turno en tu aura hace una salvación de Sabiduría o queda Asustado (1 minuto o hasta recibir daño), y los ataques contra él tienen Ventaja. Una vez por Descanso Largo, o gastando un espacio de nivel 5.</p>` },
};
CLASES.paladin = PALADIN;

const PICARO = {
  'cl_ataque-furtivo': { fuente: 'srd', texto: `
<p>Sabes golpear con sutileza y aprovechar la distracción de un enemigo. Una vez por turno, puedes hacer 1d6 de daño extra a una criatura que impactes con una tirada de ataque si tienes Ventaja en la tirada y el ataque usa un arma Sutil o a distancia. El daño extra es del mismo tipo que el del arma.</p>
<p>No necesitas Ventaja si al menos un aliado tuyo está a 5 pies del objetivo, no está Incapacitado, y tú no tienes Desventaja en la tirada.</p>
<p>El daño extra crece con tu nivel de Pícaro: un d6 más cada dos niveles (2d6 en el nivel 3, 3d6 en el 5… hasta 10d6 en el 19).</p>` },
  cl_pericia: { fuente: 'srd', texto: `
<p>Ganas Pericia en dos de tus competencias en habilidades, a tu elección. Se recomiendan Juego de Manos y Sigilo si eres competente en ellas.</p>
<p>En el nivel 6 de Pícaro, ganas Pericia en otras dos de tus competencias en habilidades.</p>
<p><i>Pericia</i> (glosario de reglas): duplicas tu bonificador por competencia en las pruebas de característica que hagas con esa habilidad.</p>` },
  'cl_jerga-de-ladrones': { fuente: 'srd', texto: `<p>Aprendiste varios idiomas en las comunidades donde ejercías tus talentos. Conoces la Jerga de Ladrones y otro idioma a tu elección.</p>` },
  'cl_accion-astuta': { fuente: 'srd', texto: `<p>Tu rapidez mental y tu agilidad te permiten moverte y actuar deprisa. En tu turno, puedes hacer una de estas acciones como Acción Adicional: Correr, Destrabarte o Esconderte.</p>` },
  'cl_apuntar-firme': { fuente: 'srd', texto: `<p>Como Acción Adicional, te das Ventaja en tu siguiente tirada de ataque de este turno. Solo puedes usarlo si no te moviste en este turno, y después tu Velocidad es 0 hasta el final del turno.</p>` },
  'cl_golpe-astuto': { fuente: 'srd', texto: `
<p>Desarrollaste formas astutas de usar tu Ataque Furtivo. Cuando haces daño de Ataque Furtivo, puedes añadir uno de estos efectos. Cada efecto cuesta dados: los quitas del daño de Ataque Furtivo antes de tirar, y el efecto ocurre justo después del daño. Si pide salvación, la CD es 8 + tu modificador de Destreza + tu bonificador por competencia.</p>
<p><b><i>Veneno (cuesta 1d6).</i></b> Añades una toxina: el objetivo hace una salvación de Constitución o queda Envenenado durante 1 minuto, repitiendo la salvación al final de cada uno de sus turnos. Necesitas llevar un kit de envenenador.</p>
<p><b><i>Zancadilla (cuesta 1d6).</i></b> Si el objetivo es Grande o más pequeño, debe superar una salvación de Destreza o queda Derribado.</p>
<p><b><i>Retirada (cuesta 1d6).</i></b> Justo después del ataque, te mueves hasta la mitad de tu Velocidad sin provocar ataques de oportunidad.</p>` },
  'cl_esquiva-asombrosa': { fuente: 'srd', texto: `<p>Cuando un atacante que ves te impacta con una tirada de ataque, puedes usar una Reacción para reducir a la mitad el daño de ese ataque (redondeando hacia abajo).</p>` },
  'cl_pericia-adicional': { fuente: 'srd', texto: `<p><i>Nivel 6.</i> Ganas Pericia en otras dos de tus competencias en habilidades, a tu elección.</p>` },
  cl_evasion: { fuente: 'srd', texto: `<p>Esquivas con agilidad ciertos peligros. Cuando un efecto te permite hacer una salvación de Destreza para recibir solo la mitad del daño, en cambio no recibes daño si la superas y solo la mitad si la fallas. No puedes usarlo si estás Incapacitado.</p>` },
  'cl_talento-fiable': { fuente: 'srd', texto: `<p>Cada vez que haces una prueba de característica que usa una de tus competencias en habilidades o herramientas, un 9 o menos en el d20 cuenta como 10.</p>` },
  'cl_golpe-astuto-mejorado': { fuente: 'srd', texto: `<p>Puedes usar hasta dos efectos de Golpe Astuto cuando haces daño de Ataque Furtivo, pagando el costo de cada uno.</p>` },
  'cl_golpes-arteros': { fuente: 'srd', texto: `
<p>Practicaste nuevas formas arteras de usar tu Ataque Furtivo. Estos efectos se suman a tus opciones de Golpe Astuto:</p>
<p><b><i>Aturdir (cuesta 2d6).</i></b> El objetivo debe superar una salvación de Constitución, o en su próximo turno solo puede hacer una de estas cosas: moverse, una acción o una Acción Adicional.</p>
<p><b><i>Noquear (cuesta 6d6).</i></b> El objetivo debe superar una salvación de Constitución o queda Inconsciente durante 1 minuto o hasta que reciba daño. Repite la salvación al final de cada uno de sus turnos.</p>
<p><b><i>Cegar (cuesta 3d6).</i></b> El objetivo debe superar una salvación de Destreza o queda Cegado hasta el final de su próximo turno.</p>` },
  'cl_mente-escurridiza': { fuente: 'srd', texto: `<p>Tu mente astuta es muy difícil de controlar. Ganas competencia en las tiradas de salvación de Sabiduría y Carisma.</p>` },
  cl_escurridizo: { fuente: 'srd', texto: `<p>Eres tan escurridizo que casi nadie te pilla en desventaja. Ninguna tirada de ataque puede tener Ventaja contra ti, salvo que estés Incapacitado.</p>` },
  'cl_don-epico': { fuente: 'srd', texto: `<p>Ganas una dote de Don Épico u otra dote de tu elección para la que cumplas los requisitos. Se recomienda el Don del Espíritu Nocturno.</p>` },
  'cl_golpe-de-suerte': { fuente: 'srd', texto: `<p>Tienes un don para triunfar cuando hace falta. Si fallas una Prueba d20, puedes convertir la tirada en un 20.</p><p>Una vez que lo usas, no puedes volver a hacerlo hasta terminar un Descanso Corto o Largo.</p>` },
  // Ladrón (SRD)
  'sc_manos-rapidas': { fuente: 'srd', texto: `<p><i>Ladrón, nivel 3.</i> Como Acción Adicional, puedes hacer una de estas cosas:</p><p><b><i>Juego de Manos.</i></b> Una prueba de Destreza (Juego de Manos) para abrir una cerradura o desactivar una trampa con herramientas de ladrón, o para robar un bolsillo.</p><p><b><i>Usar un objeto.</i></b> La acción de Usar un objeto, o la acción de Magia para usar un objeto mágico que la requiera.</p>` },
  'sc_trabajo-de-segundo-piso': { fuente: 'srd', texto: `<p><i>Ladrón, nivel 3.</i> Entrenaste para entrar en lugares de difícil acceso:</p><p><b><i>Escalador.</i></b> Ganas una velocidad de trepar igual a tu Velocidad.</p><p><b><i>Saltador.</i></b> Calculas la distancia de tus saltos con la Destreza en lugar de la Fuerza.</p>` },
  'sc_sigilo-supremo': { fuente: 'srd', texto: `<p><i>Ladrón, nivel 9.</i> Ganas esta opción de Golpe Astuto: <b><i>Ataque sigiloso (cuesta 1d6).</i></b> Si tienes la condición Invisible de la acción de Esconderte, este ataque no la termina si acabas el turno tras cobertura de tres cuartos o total.</p>` },
  'sc_usar-objeto-magico': { fuente: 'srd', texto: `<p><i>Ladrón, nivel 13.</i> Aprendiste a sacar el máximo de los objetos mágicos:</p><p><b><i>Sintonía.</i></b> Puedes estar sintonizado con hasta cuatro objetos mágicos a la vez.</p><p><b><i>Cargas.</i></b> Cuando usas una propiedad de un objeto mágico que gasta cargas, tira 1d6: con un 6, la usas sin gastarlas.</p><p><b><i>Pergaminos.</i></b> Puedes usar cualquier <i>Pergamino de Conjuro</i>, con la Inteligencia como aptitud mágica. Si es un truco o un conjuro de nivel 1, lo lanzas sin problema. Si es de nivel mayor, primero debes superar una prueba de Inteligencia (Arcanos) CD 10 + el nivel del conjuro; si la fallas, el pergamino se deshace.</p>` },
  'sc_reflejos-de-ladron': { fuente: 'srd', texto: `<p><i>Ladrón, nivel 17.</i> Eres hábil tendiendo emboscadas y escapando del peligro. Puedes jugar dos turnos durante el primer asalto de cualquier combate: el primero en tu Iniciativa normal y el segundo en tu Iniciativa menos 10.</p>` },
  // Embaucador Arcano (Manual del Jugador 2024)
  'sc_mano-de-mago-prestidigitadora': { fuente: 'resumen', texto: `<p><i>Embaucador Arcano, nivel 3 · Manual del Jugador 2024.</i> Aprendes a lanzar conjuros de Mago con la Inteligencia. Cuando lanzas <i>Mano de Mago</i>, puedes hacerla invisible, y con ella puedes guardar o sacar objetos de otras criaturas y usar herramientas de ladrón a distancia (abrir cerraduras, desactivar trampas) con Juego de Manos. Puedes controlarla como Acción Adicional con tu Acción Astuta.</p>` },
  'sc_emboscada-magica': { fuente: 'resumen', texto: `<p><i>Embaucador Arcano, nivel 9 · Manual del Jugador 2024.</i> Si estás Invisible cuando lanzas un conjuro sobre una criatura, esta tiene Desventaja en la salvación contra él.</p>` },
  'sc_embaucador-versatil': { fuente: 'resumen', texto: `<p><i>Embaucador Arcano, nivel 13 · Manual del Jugador 2024.</i> Cuando usas la Zancadilla de tu Golpe Astuto, también puedes aplicarla a una criatura que esté a 5 pies de tu Mano de Mago.</p>` },
  'sc_ladron-de-conjuros': { fuente: 'resumen', texto: `<p><i>Embaucador Arcano, nivel 17 · Manual del Jugador 2024.</i> Cuando una criatura lanza un conjuro que te tiene como objetivo o te incluye en su área, puedes usar tu Reacción: hace una salvación con su aptitud mágica contra tu CD. Si la falla, el conjuro no te afecta y le robas su conocimiento (si es de nivel 1 o más y de un nivel que puedas lanzar): durante 8 horas puedes lanzarlo con tus espacios, y ella no puede. Una vez por Descanso Largo.</p>` },
  // Asesino (Manual del Jugador 2024)
  sc_asesinar: { fuente: 'resumen', texto: `<p><i>Asesino, nivel 3 · Manual del Jugador 2024.</i> Tienes Ventaja en la Iniciativa. En el primer asalto de cada combate, tienes Ventaja al atacar a cualquier criatura que todavía no haya jugado su turno, y si impactas con Ataque Furtivo en ese asalto, sumas daño extra igual a tu nivel de Pícaro.</p>` },
  'sc_herramientas-del-asesino': { fuente: 'resumen', texto: `<p><i>Asesino, nivel 3 · Manual del Jugador 2024.</i> Ganas un kit de disfraz y un kit de envenenador, y competencia con los dos.</p>` },
  'sc_experto-en-infiltracion': { fuente: 'resumen', texto: `<p><i>Asesino, nivel 9 · Manual del Jugador 2024.</i> <b>Imitación magistral:</b> imitas la voz, el acento o la letra de otra persona tras estudiarla. <b>Puntería móvil:</b> tu Apuntar Firme ya no deja tu Velocidad en 0.</p>` },
  'sc_envenenar-armas': { fuente: 'resumen', texto: `<p><i>Asesino, nivel 13 · Manual del Jugador 2024.</i> Cuando usas el Veneno de tu Golpe Astuto, el objetivo también recibe 2d6 de daño de veneno cada vez que falla la salvación. Este daño ignora la Resistencia al veneno.</p>` },
  'sc_golpe-mortal': { fuente: 'resumen', texto: `<p><i>Asesino, nivel 17 · Manual del Jugador 2024.</i> Cuando impactas con Ataque Furtivo en el primer asalto de un combate, el objetivo hace una salvación de Constitución (CD 8 + tu Destreza + tu competencia); si la falla, el daño del ataque se duplica.</p>` },
  // Cuchilla Psíquica (Manual del Jugador 2024)
  'sc_poder-psionico': { fuente: 'resumen', texto: `<p><i>Cuchilla Psíquica, nivel 3 · Manual del Jugador 2024.</i> Tienes dados de energía psiónica (cuatro d6 al principio; más y más grandes al subir). Recuperas uno con un Descanso Corto y todos con uno Largo.</p><p><b>Talento psiónico:</b> si fallas una prueba con una habilidad o herramienta en la que eres competente, tiras un dado y lo sumas; solo se gasta si así lo logras.<br/><b>Susurros psíquicos:</b> con una acción de Magia abres telepatía con hasta tantas criaturas como tu bonificador por competencia, durante tantas horas como saque el dado. Una vez gratis por Descanso Largo; después, gastando un dado.</p>` },
  'sc_cuchillas-psiquicas': { fuente: 'resumen', texto: `<p><i>Cuchilla Psíquica, nivel 3 · Manual del Jugador 2024.</i> Al hacer la acción de Ataque o un ataque de oportunidad, puedes crear una cuchilla de energía psíquica: arma cuerpo a cuerpo sencilla con Sutil y Arrojadiza (60/120 pies), 1d6 de daño psíquico + tu modificador, con la maestría Vejar. Desaparece tras el ataque. Como Acción Adicional puedes atacar con una segunda cuchilla de 1d4.</p>` },
  'sc_cuchillas-del-alma': { fuente: 'resumen', texto: `<p><i>Cuchilla Psíquica, nivel 9 · Manual del Jugador 2024.</i> <b>Golpes dirigidos:</b> si fallas con una cuchilla psíquica, tiras un dado psiónico y lo sumas; solo se gasta si así impactas. <b>Teletransporte psíquico:</b> como Acción Adicional gastas un dado, lanzas una cuchilla y te teletransportas hasta 10 veces el resultado en pies.</p>` },
  'sc_velo-psiquico': { fuente: 'resumen', texto: `<p><i>Cuchilla Psíquica, nivel 13 · Manual del Jugador 2024.</i> Con una acción de Magia te vuelves Invisible durante 1 hora o hasta que lo termines; se acaba antes si dañas a una criatura o la obligas a una salvación. Una vez por Descanso Largo, o gastando un dado psiónico.</p>` },
  'sc_desgarrar-mente': { fuente: 'resumen', texto: `<p><i>Cuchilla Psíquica, nivel 17 · Manual del Jugador 2024.</i> Cuando haces daño de Ataque Furtivo con tus cuchillas psíquicas, el objetivo hace una salvación de Sabiduría (CD 8 + tu Destreza + tu competencia) o queda Aturdido durante 1 minuto, repitiendo la salvación al final de sus turnos. Una vez por Descanso Largo, o gastando tres dados psiónicos.</p>` },
};
CLASES.picaro = PICARO;

// ---------------------------------------------------------------- elecciones de clase (cartas el_<elección>_<opción>)
const sinEspacio = (c) => `<p>Puedes lanzar <i>${c}</i> sin gastar espacio de conjuro.</p>`;
const ELECCIONES_DET = {
  // Maniobras del Maestro de Batalla (Manual del Jugador 2024, con nuestras palabras)
  ...Object.fromEntries(Object.entries({
    'ataque-amenazador': 'Al impactar con un ataque, sumas el dado de superioridad al daño. El objetivo hace una salvación de Sabiduría: si la falla, queda Asustado de ti hasta el final de tu próximo turno.',
    'ataque-barrido': 'Al impactar a una criatura con un ataque cuerpo a cuerpo, eliges otra criatura a 5 pies del objetivo y a tu alcance. Si tu tirada de ataque también la habría impactado, recibe el dado de superioridad como daño, del mismo tipo que el ataque.',
    'ataque-distraccion': 'Al impactar, sumas el dado al daño, y el siguiente ataque de otra criatura contra el objetivo, antes del inicio de tu próximo turno, tiene Ventaja.',
    'ataque-precision': 'Al hacer una tirada de ataque, sumas el dado de superioridad. Puedes decidirlo antes o después de tirar, pero antes de saber si impacta.',
    'ataque-derribador': 'Al impactar, sumas el dado al daño. Si el objetivo es Grande o menor, hace una salvación de Fuerza o queda Derribado.',
    'ataque-desarmante': 'Al impactar, sumas el dado al daño. El objetivo hace una salvación de Fuerza o suelta un objeto que sostenga (tú eliges); cae a sus pies.',
    'ataque-incitador': 'Al impactar, sumas el dado al daño. El objetivo hace una salvación de Sabiduría: si la falla, tiene Desventaja al atacar a cualquiera que no seas tú hasta el final de tu próximo turno.',
    'ataque-empujon': 'Al impactar, sumas el dado al daño. Si el objetivo es Grande o menor, hace una salvación de Fuerza o lo empujas hasta 15 pies.',
    'ataque-comandante': 'Cuando haces la acción de Ataque, renuncias a uno de tus ataques y usas tu Acción Adicional: un aliado que te vea u oiga puede hacer un ataque con su Reacción y sumar el dado de superioridad al daño.',
    'ataque-finta': 'Como Acción Adicional finges un golpe contra una criatura a 5 pies: tienes Ventaja en tu siguiente ataque contra ella este turno, y si impacta sumas el dado al daño.',
    'emboscada': 'Al hacer una prueba de Destreza (Sigilo) o tirar Iniciativa, sumas el dado de superioridad, si no estás Incapacitado.',
    'cebo-cambio': 'En tu turno, si te mueves al menos 5 pies, puedes cambiar de lugar con una criatura dispuesta a 5 pies (sin provocar ataques de oportunidad). Uno de los dos suma el dado a la CA hasta el inicio de tu próximo turno.',
    'arenga': 'Como Acción Adicional, animas a un aliado que te vea u oiga: gana Puntos de Golpe Temporales iguales al dado de superioridad + la mitad de tu nivel de Guerrero.',
    'juego-pies': 'Al moverte, sumas el dado de superioridad a tu CA hasta que te detengas.',
    'parada': 'Cuando otra criatura te hace daño con un ataque cuerpo a cuerpo, usas tu Reacción para reducirlo en el dado de superioridad + tu modificador de Fuerza o Destreza.',
    'contraataque': 'Cuando una criatura falla un ataque cuerpo a cuerpo contra ti, usas tu Reacción para atacarla, sumando el dado de superioridad al daño si impactas.',
    'evaluacion-tactica': 'Al hacer una prueba de Inteligencia (Historia o Investigación) o de Sabiduría (Perspicacia), sumas el dado de superioridad.',
    'presencia-comandante': 'Al hacer una prueba de Carisma (Intimidación, Interpretación o Persuasión), sumas el dado de superioridad.',
    'ataque-estocada': 'Como Acción Adicional haces la acción de Correr. Si te mueves al menos 5 pies en línea recta justo antes de impactar con un ataque cuerpo a cuerpo como parte de la acción de Ataque, sumas el dado al daño.',
    'ataque-maniobra': 'Al impactar, sumas el dado al daño, y un aliado que te vea u oiga puede usar su Reacción para moverse hasta la mitad de su velocidad sin provocar ataques de oportunidad del objetivo.',
  }).map(([k, t]) => [`el_maniobras_${k}`, { fuente: 'resumen', texto: `<p><i>Maniobra · Manual del Jugador 2024. Gasta un dado de superioridad.</i></p><p>${t}</p><p>Si pide salvación, la CD es 8 + tu modificador de Fuerza o Destreza + tu bonificador por competencia.</p>` }])),
  // Druida (SRD)
  el_ordenPrimigenia_mago: { fuente: 'srd', texto: `<p><i>Orden Primigenia.</i> Conoces un truco extra de la lista de Druida. Además, tu conexión mística con la naturaleza te da un bonificador a tus pruebas de Inteligencia (Arcanos o Naturaleza) igual a tu modificador de Sabiduría (mínimo +1).</p>` },
  el_ordenPrimigenia_guardian: { fuente: 'srd', texto: `<p><i>Orden Primigenia.</i> Entrenado para la batalla, ganas competencia con armas marciales y entrenamiento con armadura media.</p>` },
  ...Object.fromEntries(Object.entries(TIERRAS).map(([k, [n, c, r]]) => [`el_terrenoTierra_${k}`, { fuente: 'srd', texto: `<p><i>${n}.</i> Tienes preparados estos Conjuros del Círculo según tu nivel de Druida: ${c}.</p><p>Desde el nivel 10, tu Protección de la Naturaleza te da Resistencia al daño de ${r} mientras este sea tu terreno. Puedes cambiar de terreno al terminar un Descanso Largo.</p>` }])),
  // Orden Divina del clérigo (SRD)
  'el_ordenDivina_protector': { fuente: 'srd', texto: `<p><i>Orden Divina.</i> Entrenado para la batalla, ganas competencia con armas marciales y entrenamiento con armadura pesada.</p>` },
  'el_ordenDivina_taumaturgo': { fuente: 'srd', texto: `<p><i>Orden Divina.</i> Conoces un truco extra de la lista de Clérigo. Además, tu conexión mística con lo divino te da un bonificador a tus pruebas de Inteligencia (Arcanos o Religión) igual a tu modificador de Sabiduría (mínimo +1).</p>` },
  // Metamagia del hechicero (SRD)
  el_metamagia_cuidadoso: { fuente: 'srd', texto: `<p><i>Coste: 1 Punto de Hechicería.</i> Cuando lanzas un conjuro que obliga a otras criaturas a hacer una tirada de salvación, puedes proteger a algunas de toda su fuerza. Gastas 1 punto y eliges hasta tantas de ellas como tu modificador de Carisma (mínimo una). Las elegidas superan automáticamente la salvación, y no reciben daño si normalmente recibirían la mitad al superarla.</p>` },
  el_metamagia_distante: { fuente: 'srd', texto: `<p><i>Coste: 1 Punto de Hechicería.</i> Cuando lanzas un conjuro con un alcance de al menos 5 pies, puedes gastar 1 punto para duplicar su alcance. O, si el alcance es de Toque, para que pase a ser de 30 pies.</p>` },
  el_metamagia_potenciado: { fuente: 'srd', texto: `<p><i>Coste: 1 Punto de Hechicería.</i> Al tirar el daño de un conjuro, puedes gastar 1 punto para volver a tirar hasta tantos dados de daño como tu modificador de Carisma (mínimo uno), y debes usar los nuevos resultados.</p><p>Puedes usarlo aunque ya hayas usado otra opción de Metamagia al lanzar ese conjuro.</p>` },
  el_metamagia_prolongado: { fuente: 'srd', texto: `<p><i>Coste: 1 Punto de Hechicería.</i> Cuando lanzas un conjuro con una duración de 1 minuto o más, puedes gastar 1 punto para duplicarla, hasta un máximo de 24 horas.</p><p>Si el conjuro requiere Concentración, tienes Ventaja en las salvaciones para mantenerla.</p>` },
  el_metamagia_intensificado: { fuente: 'srd', texto: `<p><i>Coste: 2 Puntos de Hechicería.</i> Cuando lanzas un conjuro que obliga a una criatura a hacer una tirada de salvación, puedes gastar 2 puntos para que un objetivo del conjuro tenga Desventaja en las salvaciones contra él.</p>` },
  el_metamagia_rapido: { fuente: 'srd', texto: `<p><i>Coste: 2 Puntos de Hechicería.</i> Cuando lanzas un conjuro que tarda una acción, puedes gastar 2 puntos para lanzarlo esta vez como Acción Adicional. No puedes hacerlo si ya lanzaste un conjuro de nivel 1 o más en este turno, ni lanzar uno de nivel 1 o más en este turno después de cambiarlo así.</p>` },
  el_metamagia_buscador: { fuente: 'srd', texto: `<p><i>Coste: 1 Punto de Hechicería.</i> Si haces una tirada de ataque para un conjuro y fallas, puedes gastar 1 punto para volver a tirar el d20, y debes usar el nuevo resultado.</p><p>Puedes usarlo aunque ya hayas usado otra opción de Metamagia al lanzar ese conjuro.</p>` },
  el_metamagia_sutil: { fuente: 'srd', texto: `<p><i>Coste: 1 Punto de Hechicería.</i> Cuando lanzas un conjuro, puedes gastar 1 punto para lanzarlo sin componentes verbales, somáticos ni materiales, salvo los materiales que el conjuro consume o que tienen un precio indicado.</p>` },
  el_metamagia_transmutado: { fuente: 'srd', texto: `<p><i>Coste: 1 Punto de Hechicería.</i> Cuando lanzas un conjuro que hace un tipo de daño de esta lista, puedes gastar 1 punto para cambiarlo por otro de la lista: ácido, frío, fuego, relámpago, veneno, trueno.</p>` },
  el_metamagia_gemelo: { fuente: 'srd', texto: `<p><i>Coste: 1 Punto de Hechicería.</i> Cuando lanzas un conjuro que, con un espacio de nivel superior, puede afectar a una criatura más (como <i>Hechizar Persona</i>), puedes gastar 1 punto para aumentar en 1 su nivel efectivo.</p>` },
  // Invocaciones del brujo (SRD salvo las indicadas)
  'el_invocaciones_pacto-cadena': { fuente: 'srd', texto: `<p>Aprendes el conjuro <i>Encontrar Familiar</i> y puedes lanzarlo como acción de Magia sin gastar espacio.</p><p>Al lanzarlo, eliges una de las formas normales del familiar o una de estas formas especiales: <b>diablillo, pseudodragón, cuasit, esqueleto, esfinge de las maravillas, duendecillo</b> o <b>serpiente venenosa</b>.</p><p>Además, cuando haces la acción de Ataque, puedes renunciar a uno de tus ataques para que tu familiar haga uno propio con su Reacción.</p>` },
  'el_invocaciones_pacto-hoja': { fuente: 'srd', texto: `<p>Como Acción Adicional, puedes conjurar en tu mano un arma de pacto (un arma cuerpo a cuerpo sencilla o marcial a tu elección, con la que te vinculas) o vincularte con un arma mágica que toques; no puedes vincularte con un arma mágica si otro está sintonizado con ella o vinculado como Brujo. Mientras dure el vínculo eres competente con el arma y puedes usarla como canalizador mágico.</p><p>Cuando atacas con ella, puedes usar tu modificador de Carisma para el ataque y el daño en lugar de Fuerza o Destreza, y puedes hacer que haga daño necrótico, psíquico o radiante, o su daño normal.</p><p>El vínculo termina si vuelves a usar esta Acción Adicional, si el arma pasa 1 minuto o más a más de 5 pies de ti, o si mueres. Un arma conjurada desaparece al terminar el vínculo.</p>` },
  'el_invocaciones_pacto-tomo': { fuente: 'srd', texto: `<p>Tejiendo hebras de sombra, conjuras un libro en tu mano al final de un Descanso Corto o Largo. Este <i>Libro de las Sombras</i> (de aspecto a tu gusto) guarda magia sobrenatural a la que solo tú accedes. Desaparece si conjuras otro o si mueres.</p><p><b><i>Trucos y rituales.</i></b> Al aparecer el libro, eliges tres trucos y dos conjuros de nivel 1 con la etiqueta Ritual, de la lista de cualquier clase y que no tengas ya preparados. Mientras lleves el libro, los tienes preparados y cuentan como conjuros de Brujo para ti.</p><p><b><i>Canalizador mágico.</i></b> Puedes usar el libro como canalizador mágico.</p>` },
  'el_invocaciones_explosion-agonica': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 2, un truco de Brujo que haga daño.</i> Elige uno de tus trucos de Brujo que haga daño. Puedes sumar tu modificador de Carisma a sus tiradas de daño.</p><p><b><i>Repetible.</i></b> Puedes tomarla más de una vez, con un truco distinto cada vez.</p>` },
  'el_invocaciones_armadura-sombras': { fuente: 'srd', texto: `<p>Puedes lanzar <i>Armadura de Mago</i> sobre ti sin gastar espacio de conjuro.</p>` },
  'el_invocaciones_mente-sobrenatural': { fuente: 'srd', texto: `<p>Tienes Ventaja en las tiradas de salvación de Constitución para mantener la Concentración.</p>` },
  'el_invocaciones_lanza-sobrenatural': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 2, un truco de Brujo que haga daño.</i> Elige uno de tus trucos de Brujo que haga daño y tenga un alcance de 10 pies o más. Al lanzarlo, su alcance aumenta en tantos pies como 30 veces tu nivel de Brujo.</p><p><b><i>Repetible.</i></b> Con un truco distinto cada vez.</p>` },
  'el_invocaciones_estallido-repulsor': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 2, un truco de Brujo que haga daño con tirada de ataque.</i> Elige uno de tus trucos de Brujo que pida tirada de ataque. Cuando impactas con él a una criatura Grande o más pequeña, puedes empujarla hasta 10 pies en línea recta, alejándola de ti.</p><p><b><i>Repetible.</i></b> Con un truco distinto cada vez.</p>` },
  'el_invocaciones_vision-diablo': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 2.</i> Ves con normalidad en Luz Tenue y en Oscuridad, mágica o no, hasta 120 pies de ti.</p>` },
  'el_invocaciones_vigor-infernal': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 2.</i> Puedes lanzar <i>Vida Falsa</i> sobre ti sin gastar espacio. Cuando lo lanzas así, no tiras el dado de los Puntos de Golpe Temporales: obtienes automáticamente el máximo.</p>` },
  'el_invocaciones_mascara-rostros': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 2.</i></p>` + sinEspacio('Disfrazarse') },
  'el_invocaciones_visiones-brumosas': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 2.</i></p>` + sinEspacio('Imagen Silenciosa') },
  'el_invocaciones_salto-sobrenatural': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 2.</i> Puedes lanzar <i>Saltar</i> sobre ti sin gastar espacio de conjuro.</p>` },
  'el_invocaciones_ojos-runas': { fuente: 'resumen', texto: `<p><i>Manual del Jugador 2024 · requisito: Brujo de nivel 2.</i> Puedes leer cualquier escritura, sea cual sea su idioma.</p>` },
  'el_invocaciones_lecciones-primeros': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 2.</i> Recibiste conocimiento de una entidad antigua del multiverso: ganas una dote de Origen a tu elección.</p><p><b><i>Repetible.</i></b> Con una dote de Origen distinta cada vez.</p>` },
  'el_invocaciones_golpe-sobrenatural': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 5, Pacto de la Hoja.</i> Una vez por turno, cuando impactas a una criatura con tu arma de pacto, puedes gastar un espacio de Magia de Pacto para hacerle 1d8 de daño de fuerza extra, más otro 1d8 por cada nivel del espacio, y puedes dejarla Derribada si es Enorme o más pequeña.</p>` },
  'el_invocaciones_hoja-sedienta': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 5, Pacto de la Hoja.</i> Ganas el rasgo Ataque Extra, solo para tu arma de pacto: cuando haces la acción de Ataque en tu turno, puedes atacar dos veces con ella en lugar de una.</p>` },
  'el_invocaciones_cadenas-maestro': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 5, Pacto de la Cadena.</i> Cuando lanzas <i>Encontrar Familiar</i>, le das parte de tu poder sobrenatural:</p><p><b>Aéreo o acuático.</b> Gana velocidad de vuelo o de nado (a tu elección) de 40 pies.<br/><b>Ataque rápido.</b> Como Acción Adicional, puedes ordenarle que haga la acción de Ataque.<br/><b>Daño necrótico o radiante.</b> Cuando hace daño contundente, perforante o cortante, puedes hacer que sea necrótico o radiante.<br/><b>Tu CD.</b> Si obliga a una criatura a salvar, usa tu CD de conjuros.<br/><b>Resistencia.</b> Cuando recibe daño, puedes usar una Reacción para darle Resistencia a ese daño.</p>` },
  'el_invocaciones_paso-ascendente': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 5.</i> Puedes lanzar <i>Levitar</i> sobre ti sin gastar espacio de conjuro.</p>` },
  'el_invocaciones_don-profundidades': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 5.</i> Puedes respirar bajo el agua y ganas una Velocidad de nado igual a tu Velocidad.</p><p>Además puedes lanzar <i>Respirar Bajo el Agua</i> una vez sin gastar espacio, y recuperas esa posibilidad al terminar un Descanso Largo.</p>` },
  'el_invocaciones_mil-formas': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 5.</i></p>` + sinEspacio('Alterar el Propio Aspecto') },
  'el_invocaciones_uno-sombras': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 5.</i> Mientras estés en un área de Luz Tenue u Oscuridad, puedes lanzar <i>Invisibilidad</i> sobre ti sin gastar espacio de conjuro.</p>` },
  'el_invocaciones_mirada-dos-mentes': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 5.</i> Como Acción Adicional, tocas a una criatura dispuesta y percibes a través de sus sentidos hasta el final de tu próximo turno. Mientras esté en tu mismo plano, puedes usar una Acción Adicional en los turnos siguientes para mantener la conexión, que se alarga hasta el final de tu siguiente turno; si no la mantienes, termina.</p><p>Mientras percibes por sus sentidos, te beneficias de sus sentidos especiales, y puedes lanzar conjuros como si estuvieras en tu espacio o en el suyo, si están a 60 pies o menos uno del otro.</p>` },
  'el_invocaciones_tumba-levistus': { fuente: 'resumen', texto: `<p><i>Manual del Jugador 2024 · requisito: Brujo de nivel 5.</i> Cuando recibes daño, puedes usar tu Reacción para encerrarte en hielo: ganas Puntos de Golpe Temporales iguales a 10 veces tu nivel de Brujo, pero quedas Incapacitado y con Velocidad 0 hasta el final de tu próximo turno (o hasta que pierdas esos PG). Una vez por Descanso Corto o Largo.</p>` },
  'el_invocaciones_susurros-tumba': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 7.</i></p>` + sinEspacio('Hablar con los Muertos') },
  'el_invocaciones_bebedor-vida': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 9, Pacto de la Hoja.</i> Una vez por turno, cuando impactas a una criatura con tu arma de pacto, puedes hacerle 1d6 de daño extra necrótico, psíquico o radiante (a tu elección), y puedes gastar uno de tus Dados de Golpe: lo tiras y recuperas ese resultado + tu modificador de Constitución en Puntos de Golpe (mínimo 1).</p>` },
  'el_invocaciones_don-protectores': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 9, Pacto del Tomo.</i> Aparece una página nueva en tu <i>Libro de las Sombras</i>. Con tu permiso, una criatura puede usar una acción para escribir su nombre en ella; caben tantos nombres como tu modificador de Carisma (mínimo uno).</p><p>Cuando una criatura cuyo nombre está en la página queda a 0 Puntos de Golpe sin morir en el acto, queda en cambio a 1 Punto de Golpe. Una vez que esta magia se activa, nadie puede beneficiarse de ella hasta que termines un Descanso Largo.</p><p>Con una acción de Magia, puedes borrar un nombre tocándolo.</p>` },
  'el_invocaciones_visiones-reinos': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 9.</i></p>` + sinEspacio('Ojo Arcano') },
  'el_invocaciones_hoja-devoradora': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 12, Hoja Sedienta.</i> El Ataque Extra de tu Hoja Sedienta te da dos ataques extra en lugar de uno.</p>` },
  'el_invocaciones_vista-bruja': { fuente: 'srd', texto: `<p><i>Requisito: Brujo de nivel 15.</i> Tienes Visión Verdadera con un alcance de 30 pies.</p>` },
};

// Los conjuros escritos a mano arriba tienen prioridad; el resto viene de detallesConjuros.js
Object.entries(CONJUROS_MAS).forEach(([k, v]) => { if (!CONJUROS[k]) CONJUROS[k] = v; });

// Lo cargado de otros libros (biblioteca del club): se busca por «Especie/Rasgo», «Subclase/Rasgo» o el nombre,
// primero en el libro de la carta y luego en los demás. El rasgo lleva debajo la presentación de su especie o subclase.
const nrm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const librosEn = (libro) => (LIBROS_DET[libro] ? [libro, ...Object.keys(LIBROS_DET).filter((l) => l !== libro)] : Object.keys(LIBROS_DET));
function buscaLibro(libro, clave, filtro) {
  if (!clave) return null;
  for (const l of librosEn(libro)) {
    const e = LIBROS_DET[l][clave];
    if (e && (!filtro || filtro(e))) return { e, l };
  }
  return null;
}
const sinCabecera = (t) => t.replace(/^<p><i>[^<]*<\/i><\/p>/, '');
function padreDe(card) {
  if (card.kind === 'species' || card.kind === 'class') return card.costSub || '';
  if (card.kind === 'subclass') return String(card.tag || '').split(' · ')[0];
  return '';
}
export function detalleDeLibro(card) {
  if (!card) return null;
  const nombres = [card.name, card.en].map(nrm).filter(Boolean);
  const padre = padreDe(card);
  let r = null;
  for (const n of nombres) { r = (padre && buscaLibro(card.libro, nrm(padre) + n)) || buscaLibro(card.libro, n, (e) => !e.trasfondo); if (r) break; }
  if (!r) return null;
  const p = r.e.padre && LIBROS_DET[r.l][r.e.padre];
  return { fuente: 'resumen', texto: r.e.texto + (p ? `<hr><p><i>Sobre ${padre || 'su origen'}</i></p>${sinCabecera(p.texto)}` : '') };
}
// El texto del trasfondo de otro libro (equipo y trasfondo con nuestras palabras), para sumarlo al bloque del trasfondo
const trasfondoDeLibro = (card) => {
  const r = card.trasfondo?.name ? buscaLibro(card.libro, nrm(card.trasfondo.name), (e) => e.trasfondo) : null;
  return r ? r.e.texto : '';
};

// El detalle de una carta (o null). claseIds: las clases del personaje, la principal primero.
export function detalleDe(card, claseIds = []) {
  if (!card) return null;
  if (card.detalle) return { fuente: card.detalleFuente || 'resumen', texto: card.detalle };
  if (card.spellId && CONJUROS[card.spellId]) return CONJUROS[card.spellId];
  if (ESPECIES[card.key]) return ESPECIES[card.key];
  if (ELECCIONES_DET[card.key]) return ELECCIONES_DET[card.key];
  const featId = card.featId || (/^feat_/.test(card.key || '') ? card.key.slice(5) : '');
  if (featId && DOTES[featId]) {
    const d = DOTES[featId];
    // La dote del trasfondo trae también el trasfondo entero
    return card.trasfondo ? { fuente: d.fuente, texto: d.texto + bloqueTrasfondo(card.trasfondo) + trasfondoDeLibro(card) } : d;
  }
  if (card.trasfondo?.name) {
    const dote = detalleDeLibro({ ...card, trasfondo: null });
    return { fuente: 'resumen', texto: `${dote ? dote.texto : `<p>${card.desc || ''}</p>`}${bloqueTrasfondo(card.trasfondo)}${trasfondoDeLibro(card)}` };
  }
  if (card.libro && card.libro !== 'phb') { const lb = detalleDeLibro(card); if (lb) return lb; }
  if (/^(cl|sc)_/.test(card.key || '')) {
    // Multiclase: la clave puede venir como cl_<clase>_<rasgo>; el texto es el de esa clase. Sin clase conocida,
    // se busca en todas (y solo entonces, para no mostrar la Pericia del bardo en un pícaro).
    const m = /^(cl|sc)_([a-z]+)_(.+)$/.exec(card.key);
    const clave = m && CLASES[m[2]] ? `${m[1]}_${m[3]}` : card.key;
    const ids = [card.clase, m && CLASES[m[2]] ? m[2] : null, ...claseIds].filter(Boolean);
    for (const id of ids.length ? ids : Object.keys(CLASES)) {
      const d = CLASES[id]?.[clave];
      if (d) return d;
    }
  }
  // Dotes y conjuros del club que llegan marcados como del PHB
  return detalleDeLibro(card);
}

// Lo que no está en nuestros datos (especies, rasgos, dotes y objetos de la biblioteca del club, cartas propias o
// importadas): su ficha completa sale de la misma carta, con su coste, sus indicaciones y su texto entero.
const COSTE_TXT = { '1A': 'Acción', BA: 'Acción adicional', '1R': 'Reacción', Gratis: 'Gratis', '1/Turno': 'Una vez por turno', Pasiva: 'Pasiva' };
// (aparte de detalleDe, para que las pruebas de cobertura sigan pidiendo un texto propio para todo lo nuestro)
export function detalleDeCarta(card) {
  const desc = String(card?.desc || '').trim();
  if (!desc) return null;
  const tipo = card.libro || card.lib || (card.custom || card.propia ? 'Creada por ti' : '');
  // La carta del personaje no tiene coste ni efecto: su cabecera es nivel, CA, velocidad y PG
  const meta = card.kind === 'hero'
    ? [card.cost, card.left, card.right].filter(Boolean).map((x) => `<b>${x}</b>`).join(' · ')
    : [card.cost ? `<b>Coste:</b> ${COSTE_TXT[card.cost] || card.cost}` : '', card.left && card.left !== card.cost ? `<b>Cuándo:</b> ${card.left}` : '', card.right ? `<b>Efecto:</b> ${card.right}` : ''].filter(Boolean).join(' · ');
  // Texto con bloques (la carta del personaje): va tal cual, sin meterlo en un párrafo
  const texto = /<div[\s>]/i.test(desc) ? `<div class="zm-detalle-bloques">${desc}</div>` : desc.includes('\n') ? desc.replace(/\r\n?/g, '\n').replace(/>\s*\n\s*</g, '><').split(/\n{2,}/).map((x) => `<p>${x.replace(/\n/g, '<br>')}</p>`).join('') : `<p>${desc}</p>`;
  return {
    fuente: 'carta',
    texto: `${tipo ? `<p><i>${tipo}</i></p>` : ''}${meta ? `<p>${meta}</p>` : ''}${texto}${card.req ? `<p><b>Requisitos:</b> ${card.req}</p>` : ''}`,
  };
}
export const conDetalle = { conjuros: Object.keys(CONJUROS), especies: Object.keys(ESPECIES), dotes: Object.keys(DOTES), clases: Object.fromEntries(Object.entries(CLASES).map(([k, v]) => [k, Object.keys(v)])) };
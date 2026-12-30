// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\ManualMesa.jsx
// Manual del jugador del modo mesa: un libro de RPG con el pixel art del juego. Explica la pantalla del jugador,
// la del DM, las reglas que la mesa aplica sola, los escenarios y campañas, y el modo retro. Se abre en una
// ventana aparte (/manual-mesa) para tenerlo a la mano mientras se juega; cada capítulo tiene su ancla (#dm…).
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Sprite, SpriteSvg, spriteDeFicha, spriteDe, SPRITE_DE_OBJETO, haySprite } from './sprites';
import { OBJETOS } from './reglasTablero';
import { CAMPANAS } from './escenasCampana';
import { SENALES, ORDEN_SENALES } from './senalesMesa';
import IconoPixel from '../comun/componentes/IconoPixel';
import '../comun/retro/retro'; // pone data-retro en la página: el manual se ve como la pantalla de quien lo abre
import './manualMesa.css';
import AvisoSabio from '../../../components/AvisoSabio';

// ------------------------------------------------------------ piezas de pixel art
const HEROES = {
  mago: spriteDeFicha({ icono: 'mago', nombre: 'Zanatra' }),
  guerrero: spriteDeFicha({ icono: 'guerrero', nombre: 'Brakka' }),
  picara: spriteDeFicha({ icono: 'daga', nombre: 'Nyx' }),
  barda: spriteDeFicha({ icono: 'lira', nombre: 'Lirio' }),
  clerigo: spriteDeFicha({ icono: 'sol', nombre: 'Aldric' }),
  druida: spriteDeFicha({ icono: 'hoja', nombre: 'Sauce' }),
};
const BICHOS = {
  goblin: spriteDe({ id: 'srd-goblin-warrior', n: 'Goblin Warrior', t: 'Humanoide' }),
  esqueleto: spriteDe({ id: 'srd-skeleton', n: 'Skeleton', t: 'No muerto' }),
  lobo: spriteDe({ id: 'srd-wolf', n: 'Wolf', t: 'Bestia' }),
  buho: spriteDe({ id: 'srd-owlbear', n: 'Owlbear', t: 'Monstruosidad' }),
  dragon: spriteDe({ id: 'srd-red-dragon-wyrmling', n: 'Red Dragon Wyrmling', t: 'Dragón' }),
  ogro: spriteDe({ id: 'srd-ogre', n: 'Ogre', t: 'Gigante' }),
  cieno: spriteDe({ id: 'srd-gray-ooze', n: 'Gray Ooze', t: 'Cieno' }),
  fantasma: spriteDe({ id: 'srd-specter', n: 'Specter', t: 'No muerto' }),
};
const GUIA = 'aldeano';

function Px({ k, t = 48, titulo }) {
  if (!haySprite(k)) return null;
  return <span className="zman-px" style={{ width: t, height: t }} title={titulo}><SpriteSvg k={k} /></span>;
}
// Objeto del mapa (16 píxeles por casilla, del tamaño que mida)
function PxObj({ k, max = 56 }) {
  const o = OBJETOS[k]; const sk = SPRITE_DE_OBJETO[k];
  if (!o || !haySprite(sk)) return null;
  const W = o.w * 16; const H = o.h * 16;
  const t = Math.min(32, max / Math.max(o.w, o.h)); // el lado mayor mide como mucho «max»
  return <svg className="zman-pxobj" viewBox={`0 0 ${W} ${H}`} style={{ width: t * o.w, height: t * o.h }} shapeRendering="crispEdges" aria-hidden="true"><Sprite k={sk} w={W} h={H} /></svg>;
}

// Diálogo de RPG: un personaje de pixel art con su cuadro de texto
function Dialogo({ k = GUIA, nombre = 'Guía de la mesa', children }) {
  return (
    <div className="zman-dialogo">
      <Px k={k} t={56} />
      <div><b>{nombre}</b><div className="zman-dialogo-txt">{children}</div></div>
    </div>
  );
}

// Una escena chica del mapa: casillas, muros, el héroe, un camino de movimiento, enemigos y objetos
function MiniMapa({ variante = 'mover' }) {
  const C = 16; const W = 12; const H = 7;
  const muro = (x, y) => x === 0 || y === 0 || x === W - 1 || y === H - 1;
  const pjs = variante === 'combate'
    ? [[3, 3, HEROES.guerrero], [2, 4, HEROES.mago], [3, 5, HEROES.clerigo]]
    : [[6, 4, HEROES.picara]];
  const malos = variante === 'combate' ? [[8, 3, BICHOS.goblin], [9, 4, BICHOS.goblin], [8, 5, BICHOS.lobo]] : variante === 'noche' ? [[9, 2, BICHOS.esqueleto]] : [];
  return (
    <svg className={`zman-mapa is-${variante}`} viewBox={`0 0 ${W * C} ${H * C}`} shapeRendering="crispEdges" role="img" aria-label="Ejemplo del mapa táctico">
      {Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (
        <rect key={`${x},${y}`} x={x * C} y={y * C} width={C} height={C} fill={muro(x, y) ? '#3a2f45' : (x + y) % 2 ? '#5a4a3a' : '#544434'} stroke="rgba(0,0,0,.25)" strokeWidth=".5" />
      )))}
      <rect x={5 * C} y={0} width={C} height={C} fill="#8a5a2e" />
      {variante === 'mover' && <>
        <Sprite k={SPRITE_DE_OBJETO.cofre} x={9 * C} y={2 * C} w={C} h={C} />
        <Sprite k={SPRITE_DE_OBJETO.barril} x={2 * C} y={1 * C} w={C} h={C} />
        <polyline points={`${3.5 * C},${4.5 * C} ${4.5 * C},${4.5 * C} ${5.5 * C},${4.5 * C} ${6.5 * C},${4.5 * C}`} fill="none" stroke="#a3c47a" strokeWidth="1.5" strokeDasharray="3 2" />
        <text x={6.5 * C} y={3.75 * C} textAnchor="middle" className="zman-mapa-txt">15 pies</text>
      </>}
      {variante === 'combate' && <>
        <rect x={7 * C} y={2 * C} width={4 * C} height={4 * C} fill="rgba(239,68,68,.18)" stroke="#ef4444" strokeDasharray="2 2" strokeWidth=".8" />
        <text x={9 * C} y={1.7 * C} textAnchor="middle" className="zman-mapa-txt">área 20 pies</text>
      </>}
      {variante === 'noche' && <>
        <rect width={W * C} height={H * C} fill="rgba(5,8,22,.62)" />
        <circle cx={6.5 * C} cy={4.5 * C} r={2.6 * C} fill="rgba(255,190,100,.22)" />
        <Sprite k={SPRITE_DE_OBJETO.antorcha || SPRITE_DE_OBJETO.farol} x={6 * C} y={5 * C} w={C} h={C} />
      </>}
      {pjs.map(([x, y, k], i) => <Sprite key={`p${i}`} k={k} x={x * C} y={y * C} w={C} h={C} />)}
      {malos.map(([x, y, k], i) => <Sprite key={`m${i}`} k={k} x={x * C} y={y * C} w={C} h={C} />)}
    </svg>
  );
}

// ------------------------------------------------------------ capítulos
const CAPITULOS = [
  ['inicio', 'Cómo empezar', HEROES.barda],
  ['jugador', 'Tu pantalla de jugador', HEROES.picara],
  ['mazo', 'El mazo: tu personaje en cartas', HEROES.mago],
  ['mapa', 'El mapa y cómo interactuar', HEROES.druida],
  ['turno', 'Tu turno en combate', HEROES.guerrero],
  ['acciones', 'Las acciones, una por una', HEROES.guerrero],
  ['ejemplo', 'Una partida de ejemplo', HEROES.barda],
  ['tiradas', 'Tiradas: cuáles hay y qué pide el DM', HEROES.barda],
  ['cartas', 'Jugar las cartas en la mesa', HEROES.picara],
  ['trampas', 'Trampas y secretos', BICHOS.cieno],
  ['bestiario', 'Bestiario: criaturas y su peligro', BICHOS.buho],
  ['dm', 'La vista del DM', HEROES.clerigo],
  ['creativo', 'Modo creativo: el taller del DM', HEROES.mago],
  ['narrativo', 'Modo narrativo: la IA es el DM', HEROES.barda],
  ['reglas', 'Reglas que la mesa aplica', BICHOS.ogro],
  ['estados', 'Estados y condiciones', BICHOS.fantasma],
  ['escenarios', 'Escenarios y campañas', BICHOS.dragon],
  ['convivencia', 'Jugar bien juntos', HEROES.clerigo],
  ['retro', 'Modo retro y sonidos', BICHOS.lobo],
  ['musica', 'Música de 8 bits', BICHOS.dragon],
  ['glosario', 'Glosario y atajos', GUIA],
];
const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII'];

function Capitulo({ id, children }) {
  const i = CAPITULOS.findIndex(([c]) => c === id);
  const [, titulo, k] = CAPITULOS[i]; const n = ROMANOS[i];
  return (
    <section id={id} className="zman-cap">
      <header className="zman-cap-cab">
        <Px k={k} t={64} />
        <div><small>Capítulo {n}</small><h2>{titulo}</h2></div>
      </header>
      {children}
    </section>
  );
}

const Tecla = ({ children }) => <kbd className="zman-tecla">{children}</kbd>;

// ------------------------------------------------------------ piezas de los capítulos largos
const Recuadro = ({ titulo = 'Consejo del sabio', k = GUIA, children }) => (
  <aside className="zman-recuadro"><header><Px k={k} t={28} /><b>{titulo}</b></header><div>{children}</div></aside>
);

const ACT_TEXTO = { pisar: 'al pisarla', cuerda: 'al cruzar la cuerda', acercarse: 'al acercarse a 5 pies', abrir: 'al abrir lo que tiene al lado', tocar: 'al tocar o revisar ese objeto', manual: 'solo cuando el DM la dispara' };
const TRAMPAS = Object.entries(OBJETOS).filter(([, o]) => o.trampa).map(([k, o]) => ({ k, nombre: o.nombre, tam: `${o.w}×${o.h}`, ...o.pre }));

// Algunas criaturas del bestiario (SRD 5.2.1), de menos a más peligro
const BESTIAS = [
  ['srd-bandit', 'Bandido', 'Humanoide', '1/8', 12, 11, 'Ataca en grupo; huye si cae su jefe.'],
  ['srd-stirge', 'Estirge', 'Monstruosidad', '1/8', 13, 5, 'Se prende y chupa sangre cada turno.'],
  ['srd-goblin-warrior', 'Goblin', 'Feérico', '1/4', 15, 10, 'Se esconde y se aleja sin provocar ataques.'],
  ['srd-wolf', 'Lobo', 'Bestia', '1/4', 12, 11, 'En manada derriba a su presa.'],
  ['srd-skeleton', 'Esqueleto', 'No muerto', '1/4', 14, 13, 'Arcos y espadas; el daño contundente lo rompe.'],
  ['srd-zombie', 'Zombi', 'No muerto', '1/4', 8, 15, 'Lento y difícil de tumbar del todo.'],
  ['srd-gray-ooze', 'Cieno gris', 'Cieno', '1/2', 9, 22, 'Corroe metal: cuida tus armas.'],
  ['srd-ghoul', 'Necrófago', 'No muerto', '1', 12, 22, 'Sus garras paralizan.'],
  ['srd-giant-spider', 'Araña gigante', 'Bestia', '1', 14, 26, 'Telarañas que apresan y veneno.'],
  ['srd-specter', 'Espectro', 'No muerto', '1', 12, 22, 'Atraviesa paredes; su toque roba vida.'],
  ['srd-brown-bear', 'Oso pardo', 'Bestia', '1', 11, 22, 'Mucho daño cuerpo a cuerpo.'],
  ['srd-mimic', 'Mímico', 'Monstruosidad', '2', 12, 58, 'Parece un cofre. Se pega a quien lo toca.'],
  ['srd-gelatinous-cube', 'Cubo gelatinoso', 'Cieno', '2', 6, 63, 'Transparente: engulle a quien pasa.'],
  ['srd-ogre', 'Ogro', 'Gigante', '2', 11, 68, 'Golpes enormes; peligroso a nivel 1.'],
  ['srd-will-o-wisp', 'Fuego fatuo', 'No muerto', '2', 19, 27, 'Casi invisible; atrae a trampas.'],
  ['srd-owlbear', 'Búho oso', 'Monstruosidad', '3', 13, 59, 'Dos ataques por turno y muy duro.'],
  ['srd-wight', 'Tumulario', 'No muerto', '3', 14, 82, 'Manda a otros no muertos y roba vida.'],
  ['srd-red-dragon-wyrmling', 'Dragón rojo joven', 'Dragón', '4', 17, 75, 'Aliento de fuego en cono: dispérsense.'],
  ['srd-troll', 'Trol', 'Gigante', '5', 15, 94, 'Se regenera salvo con fuego o ácido.'],
  ['srd-young-red-dragon', 'Dragón rojo', 'Dragón', '10', 18, 178, 'Un final de campaña. Huir también es ganar.'],
];
// Peligro para un grupo de nivel bajo (1 a 3), según el VD
const peligro = (vd) => { const [a, b] = String(vd).split('/').map(Number); const v = b ? a / b : a; return v < 1 ? 'Bajo' : v <= 2 ? 'Medio' : v <= 4 ? 'Alto' : 'Mortal'; };

const HABILIDADES = [
  ['Acrobacias', 'DES', 'mantener el equilibrio, rodar, escapar de una presa'], ['Atletismo', 'FUE', 'trepar, saltar, nadar, empujar'],
  ['Arcanos', 'INT', 'saber de magia, runas y planos'], ['Historia', 'INT', 'recordar reinos, guerras y leyendas'],
  ['Investigación', 'INT', 'buscar trampas y pistas, deducir'], ['Naturaleza', 'INT', 'conocer plantas, animales y clima'],
  ['Religión', 'INT', 'conocer dioses, ritos y no muertos'], ['Juego de Manos', 'DES', 'desactivar trampas, abrir cerraduras, robar'],
  ['Sigilo', 'DES', 'moverse sin ser visto ni oído'], ['Medicina', 'SAB', 'estabilizar a un caído, diagnosticar'],
  ['Percepción', 'SAB', 'ver, oír y notar lo escondido'], ['Perspicacia', 'SAB', 'saber si alguien miente'],
  ['Supervivencia', 'SAB', 'rastrear, orientarse, cazar'], ['Trato con Animales', 'SAB', 'calmar o guiar a una bestia'],
  ['Engaño', 'CAR', 'mentir de forma creíble'], ['Interpretación', 'CAR', 'actuar, cantar, entretener'],
  ['Intimidación', 'CAR', 'asustar o presionar'], ['Persuasión', 'CAR', 'convencer con buenas razones'],
];

const ESTADOS = [
  ['Apresado', 'Tu velocidad es 0. Atacas con desventaja a todos menos a quien te sujeta. Te sueltas con Atletismo o Acrobacias.'],
  ['Asustado', 'Desventaja en ataques y pruebas mientras veas a lo que te asusta, y no puedes acercarte a él.'],
  ['Aturdido', 'No actúas ni reaccionas, fallas las salvaciones de FUE y DES, y te atacan con ventaja.'],
  ['Cegado', 'No ves: atacas con desventaja y te atacan con ventaja.'],
  ['Derribado', 'En el suelo. Gastas la mitad del movimiento en levantarte. De cerca te atacan con ventaja; de lejos, con desventaja.'],
  ['Envenenado', 'Desventaja en ataques y pruebas.'],
  ['Hechizado', 'No puedes atacar a quien te hechizó, y él tiene ventaja para tratar contigo.'],
  ['Incapacitado', 'No puedes hacer acciones ni reacciones, y pierdes la concentración.'],
  ['Inconsciente', 'Caes, no te mueves, fallas FUE y DES, y un golpe de cerca es crítico.'],
  ['Invisible', 'Nadie te ve: atacas con ventaja y te atacan con desventaja.'],
  ['Paralizado', 'Como aturdido, y un golpe de cerca es crítico.'],
  ['Petrificado', 'Convertido en piedra: no haces nada, resistes casi todo el daño.'],
  ['Sordo', 'No oyes; fallas lo que dependa de oír.'],
  ['Agotamiento', 'Por niveles: cada uno resta 2 a tus d20 y 5 pies a tu velocidad. A 6 niveles, mueres. Un descanso largo quita uno.'],
];

// Las acciones del turno (reglas 2024 del SRD 5.2.1, con nuestras palabras)
const ACCIONES = [
  ['Atacar', 'Un ataque con un arma o sin armas. Algunas clases atacan dos o más veces con la misma acción (Ataque Extra). Puedes moverte entre un ataque y otro.'],
  ['Magia', 'Lanzar un conjuro que tarda una acción, usar un objeto mágico o un rasgo mágico. En la mesa: jugar la carta del conjuro.'],
  ['Correr', 'Ganas movimiento extra igual a tu velocidad este turno. Útil para huir, alcanzar a alguien o llegar a una palanca.'],
  ['Destrabarse', 'Tu movimiento de este turno no provoca ataques de oportunidad. La mesa ya no te avisa del peligro al salir.'],
  ['Esquivar', 'Hasta tu próximo turno, los ataques contra ti tienen desventaja (si ves al atacante) y tienes ventaja en las salvaciones de DES. Se pierde si quedas incapacitado o tu velocidad baja a 0.'],
  ['Ayudar', 'Le das ventaja a un aliado en su próxima prueba, o en su próximo ataque contra un enemigo que esté a 5 pies de ti.'],
  ['Esconderse', 'Prueba de Sigilo (CD 15) estando fuera de la vista. Si la superas, quedas Invisible para los demás hasta que hagas ruido, ataques o te encuentren.'],
  ['Influir', 'Intentar convencer, engañar o asustar a una criatura: el DM te pide Persuasión, Engaño, Intimidación, Interpretación o Trato con Animales.'],
  ['Buscar', 'Prueba de Sabiduría (Percepción, Perspicacia, Medicina o Supervivencia) para notar algo. En el mapa: «Observar con atención».'],
  ['Estudiar', 'Prueba de Inteligencia (Arcanos, Historia, Investigación, Naturaleza o Religión) para entender algo. En el mapa: «Investigar aquí».'],
  ['Preparar', 'Dejas lista una acción para cuando pase algo («si abre la puerta, disparo»). Se dispara con tu reacción. Si es un conjuro, lo mantienes con Concentración.'],
  ['Usar un objeto', 'Usar algo que no sea un arma ni magia: beber una poción, encender una antorcha, tirar una cuerda. Interactuar con un objeto simple (abrir una puerta, sacar el arma) es gratis una vez por turno.'],
];

const ACCIONES_EXTRA = [
  ['Agarrar', 'En vez de uno de tus ataques: el objetivo hace una salvación de FUE o DES contra 8 + tu FUE + tu competencia. Si falla, queda Apresado.'],
  ['Empujar', 'También en vez de un ataque, con la misma salvación: lo alejas 5 pies o lo dejas Derribado.'],
  ['Levantarte', 'Si estás derribado, gastas la mitad de tu velocidad en ponerte de pie.'],
  ['Hablar', 'Unas frases cortas durante tu turno son gratis. Un discurso, no.'],
];

// Reglas sueltas que salen seguido
const REGLAS_EXTRA = [
  ['Caer', 'Recibes 1d6 de daño contundente por cada 10 pies que caes (máximo 20d6) y quedas Derribado, salvo que evites el daño.'],
  ['Saltar', 'Salto largo: tantos pies como tu FUE si corres 10 pies antes (la mitad sin carrerilla). Salto alto: 3 + tu modificador de FUE.'],
  ['Nadar y trepar', 'Sin velocidad de nado o de trepar, cada pie cuesta uno extra. El agua profunda y las paredes lisas pueden pedir Atletismo.'],
  ['Aguantar la respiración', 'Tantos minutos como 1 + tu modificador de CON (mínimo 30 segundos). Al acabarse, empiezas a recibir niveles de Agotamiento.'],
  ['Sorpresa', 'Si te pillan desprevenido al empezar un combate, tiras la iniciativa con desventaja.'],
  ['Crítico', 'Un 20 natural en un ataque siempre impacta y tiras dos veces los dados de daño del golpe (los modificadores, una vez).'],
  ['Tamaño y espacio', 'Pequeño y Mediano ocupan una casilla; Grande, 2×2; Enorme, 3×3; Gigantesco, 4×4 o más. Puedes cruzar el espacio de un aliado, no el de un enemigo (salvo que sea dos tamaños más grande o más chico que tú).'],
  ['Luz tenue y oscuridad', 'En luz tenue ves con desventaja en Percepción. En oscuridad estás cegado para lo que está ahí, salvo con visión en la oscuridad (que ve la oscuridad como luz tenue).'],
  ['Puntos de golpe temporales', 'Se gastan antes que los normales y no se suman entre sí: si te dan otros, te quedas con el número mayor.'],
  ['Inspiración Heroica', 'Un premio del DM (o de tu especie, si eres humano): la gastas para repetir un dado que acabas de tirar.'],
];

// ------------------------------------------------------------ el mazo (la estrella del juego)
// Una carta de muestra con sus partes numeradas (dibujada aquí: no depende del generador de cartas)
const PARTES_CARTA = [
  ['Coste', 'Lo que gasta usarla: 1A (tu acción), BA (acción adicional), R (reacción), Pasiva (siempre activa), Gratis, o puntos de una reserva («2 pts»).'],
  ['Origen', 'De dónde sale: clase, subclase, especie, trasfondo, dote, arma, conjuro o la Liga. Con el nivel en que se gana.'],
  ['Dibujo', 'Tu imagen, el retrato del personaje o un dibujo del juego. En la mesa se ve en pixel art.'],
  ['Nombre', 'El nombre de la carta, y en conjuros su nombre en inglés para buscarlo en el libro.'],
  ['Texto', 'Lo que hace, ya con tus números: tu bonificador, tu CD, tus dados y tus pies de alcance.'],
  ['Requisitos', 'Lo que pide para usarse (un arma, estar en Furia, una reacción…). Si no se cumple, la carta no brilla.'],
  ['Usos', 'Los círculos o rombos: cuántas veces se usa y con qué descanso vuelve (corto, largo, o «T» si es por temporada de la Liga).'],
  ['Pie', 'Dos datos rápidos: alcance, área, duración, daño o «Siempre activo». Las de reacción llevan la marca ⟲.'],
];
function CartaMuestra() {
  return (
    <figure className="zman-carta-fig">
      <div className="zman-carta" aria-hidden="true">
        <span className="zman-carta-coste">1A<i>1</i></span>
        <span className="zman-carta-tag">RASGO DE CLASE · NIVEL 1<i>2</i></span>
        <span className="zman-carta-arte"><Px k={HEROES.guerrero} t={64} /><i>3</i></span>
        <span className="zman-carta-nombre">Segundo Aliento<i>4</i></span>
        <span className="zman-carta-texto">Recuperas <b>1d10 + 3</b> PG como acción adicional.<i>5</i></span>
        <span className="zman-carta-req">Requisitos: tu turno, en combate.<i>6</i></span>
        <span className="zman-carta-usos">Usos: ◆ ◆ · vuelve en descanso corto<i>7</i></span>
        <span className="zman-carta-pie"><em>BA</em><em>1d10+3 PG</em><i>8</i></span>
      </div>
      <ol className="zman-carta-leyenda">{PARTES_CARTA.map(([n, t]) => <li key={n}><b>{n}.</b> {t}</li>)}</ol>
    </figure>
  );
}

function CapMazo() {
  return (
    <Capitulo id="mazo">
      <p>Esto es el corazón del juego. Tu personaje no es una hoja llena de números: es un <b>mazo de cartas</b>. Cada cosa que sabe hacer (un ataque, un conjuro, un rasgo de su clase, una dote, la habilidad de su especie) es una carta con su coste, su texto y sus usos, ya calculados para él.</p>
      <Dialogo k={HEROES.mago} nombre="Zanatra">¿Te acuerdas cuando había que buscar en tres libros qué hacía cada cosa? Aquí la carta ya dice cuánto sumas y cuántas veces te queda. Tú solo eliges qué jugar.</Dialogo>
      <h3 className="zman-h3">Cómo se arma tu mazo</h3>
      <ol className="zman-pasos">
        <li>En el <b>Taller de cartas</b> eliges especie, trasfondo, clase (y subclase al llegar a su nivel), características, habilidades y conjuros.</li>
        <li>El mazo se arma solo con eso: <b>cada clase tiene su propio mazo</b>. Un bárbaro trae Furia, Ataque Temerario y sus armas; un mago, su libro de conjuros con espacios por nivel; un pícaro, Ataque Furtivo y Acción Astuta.</li>
        <li>Al <b>subir de nivel</b> aparecen las cartas nuevas. El asistente te muestra lo que ganas y te deja elegir ahí mismo la subclase, la mejora o la dote y los conjuros nuevos.</li>
        <li>Las cartas de otros libros (marcados en «Libros de esta partida») y las del club se suman igual. Con la Liga activa, lo prohibido queda marcado.</li>
        <li>Puedes cambiar el dibujo de cada carta, escribir cartas propias y llevar todo a la mesa con el botón <b>Mesa</b>.</li>
      </ol>
      <h3 className="zman-h3">Las partes de una carta</h3>
      <CartaMuestra />
      <h3 className="zman-h3">Tipos de carta</h3>
      <table className="zman-tabla">
        <thead><tr><th>Filtro</th><th>Qué trae</th></tr></thead>
        <tbody>
          <tr><td><b>Héroe</b></td><td>La carta especial de tu personaje: su imagen y sus datos (CA, PG, salvaciones, habilidades). El dorso de las demás.</td></tr>
          <tr><td><b>Trucos</b></td><td>Conjuros de nivel 0: se lanzan sin gastar nada, cuantas veces quieras.</td></tr>
          <tr><td><b>Conjuros</b></td><td>Los de nivel 1 en adelante. Gastan un espacio de su nivel o más; algunos son gratis una vez por descanso (los de especie o de dote).</td></tr>
          <tr><td><b>Especie</b></td><td>Visión en la oscuridad, resistencias, el aliento del dracónido, la magia de tu linaje…</td></tr>
          <tr><td><b>Clase y subclase</b></td><td>Lo que te hace único: Furia, Canalizar Divinidad, Puntos de Hechicería, Forma Salvaje, Ataque Furtivo…</td></tr>
          <tr><td><b>Armas</b></td><td>Cada arma con tu bono de ataque, su daño, sus propiedades y tu maestría si la tienes.</td></tr>
          <tr><td><b>Dotes y extras</b></td><td>Dotes, trasfondo, objetos, las cartas de la Liga y las que escribiste tú.</td></tr>
        </tbody>
      </table>
      <h3 className="zman-h3">Activaciones: cartas que te cambian mientras duran</h3>
      <p>Algunas cartas no se «tiran»: se <b>activan</b> y te dejan un efecto encima. Al activarlas se gasta su uso y la mesa suma lo que dan a tus números hasta que terminan.</p>
      <table className="zman-tabla">
        <thead><tr><th>Activación</th><th>Qué cambia mientras dura</th></tr></thead>
        <tbody>
          <tr><td><b>Furia</b></td><td>Daño extra con Fuerza, Ventaja en pruebas y salvaciones de FUE, resistencias. Sueltas la Concentración y no lanzas conjuros.</td></tr>
          <tr><td><b>Ataque Temerario</b></td><td>Ventaja en tus ataques con Fuerza este turno (y los enemigos la tienen contra ti).</td></tr>
          <tr><td><b>Arma Sagrada</b></td><td>Suma tu modificador de CAR al ataque con armas.</td></tr>
          <tr><td><b>Canción de la Espada</b></td><td>Suma a tu CA y a tus salvaciones de Concentración.</td></tr>
          <tr><td><b>Forma Salvaje</b></td><td>Te transformas: cambian tus números mientras dure.</td></tr>
          <tr><td><b>Defensa Paciente</b></td><td>Esquivar como acción adicional.</td></tr>
          <tr><td><b>Conjuros sobre ti</b></td><td>Escudo, Armadura de Mago, Bendición, Inspiración… se ven en «Efectos activos» y se van solos al terminar.</td></tr>
        </tbody>
      </table>
      <p>Todo lo activo aparece en <b>Efectos y estados</b> (sección Héroe), con su color. Los de concentración se caen si pierdes la Concentración, y los cortos se van con el descanso.</p>
      <Recuadro>Algunas activaciones piden permiso al DM en la mesa (por ejemplo, preparar el Augurio si la partida empezó sin descanso largo): le llega una tarjeta y, cuando la acepta, la carta se habilita.</Recuadro>
      <h3 className="zman-h3">Usos, reservas y descansos</h3>
      <ul className="zman-lista">
        <li><b>Usos</b>: cada carta con usos los marca sola al jugarla. Toca los rombos para corregir a mano.</li>
        <li><b>Reservas</b>: puntos de hechicería, puntos de foco del monje, Canalizar Divinidad, Inspiración Bárdica, Forma Salvaje… Una carta que cuesta «2 pts» los descuenta de su reserva; si no alcanzan, no se puede jugar.</li>
        <li><b>Espacios de conjuro</b>: en el Libro de hechizos, un bloque por nivel con sus orbes. Tocar un orbe lo gasta o lo recupera.</li>
        <li><b>Descanso corto</b>: gastas Dados de Golpe y vuelven los usos «corto». <b>Largo</b>: vuelve casi todo y preparas conjuros si tu clase lo hace. Los de la Liga «por temporada» no vuelven.</li>
      </ul>
    </Capitulo>
  );
}

function CapMapa() {
  return (
    <Capitulo id="mapa">
      <p>El mapa es el tablero. Está hecho de casillas de 5 pies, puede tener varios <b>niveles</b> (planta baja, sótano, torre) y cada cosa que se ve en él tiene reglas.</p>
      <h3 className="zman-h3">Moverte</h3>
      <ol className="zman-pasos">
        <li>Arrastra tu ficha. Mientras la arrastras ves el camino y los pies que cuesta.</li>
        <li>El <b>terreno difícil</b> (escombros, agua baja, maleza, muebles que se cruzan) cuesta el doble.</li>
        <li>Los muros, columnas y estatuas no se cruzan. Las ventanas y los <b>barrotes</b> tampoco, pero se ve y se ataca a través.</li>
        <li>En combate, la mesa no deja que te pases de tu velocidad y te avisa si salir de un enemigo le da un ataque de oportunidad.</li>
      </ol>
      <h3 className="zman-h3">Tocar las cosas</h3>
      <p>Toca un objeto, una puerta o el suelo junto a tu ficha y aparece un menú con lo que se puede hacer. Casi todo se le <b>pide al DM</b>: él decide si sale bien o si hace falta una tirada.</p>
      <table className="zman-tabla">
        <thead><tr><th>Qué tocas</th><th>Qué puedes pedir</th><th>Qué puede pasar</th></tr></thead>
        <tbody>
          <tr><td>Puerta cerrada</td><td>Abrir</td><td>Se abre. Si tiene llave, hay que forzarla.</td></tr>
          <tr><td>Puerta con llave</td><td>Forzar (Fuerza o Juego de Manos, CD 15) o romper</td><td>Romperla hace ruido: +1 a la alerta.</td></tr>
          <tr><td>Cofre</td><td>Abrir</td><td>El DM te dice qué hay. Puede tener una trampa al lado.</td></tr>
          <tr><td>Suelo</td><td>Buscar trampas</td><td>El DM te pide Investigación en secreto.</td></tr>
          <tr><td>Muro</td><td>Buscar pasadizos</td><td>El DM te pide Percepción en secreto.</td></tr>
          <tr><td>Cualquier casilla</td><td>Investigar aquí · Observar con atención</td><td>Revisas a fondo (Investigación, a 2 casillas) o miras si notas algo (Percepción). Si el DM dejó algo ahí, te pide la prueba; lo que encuentres puede ir a tu Baúl.</td></tr>
          <tr><td>Reja (puerta de barrotes)</td><td>Abrir, cerrar o forzar, como una puerta</td><td>Cerrada no se cruza, pero se ve y se habla a través.</td></tr>
          <tr><td>Barrotes</td><td>Mirar entre ellos o doblarlos</td><td>Doblarlos pide Fuerza (CD 20) y hace ruido: +1 a la alerta.</td></tr>
          <tr><td>Escalera o trampilla</td><td>Usar: ir al otro nivel</td><td>Tu ficha aparece en el nivel enlazado.</td></tr>
          <tr><td>Trampa descubierta</td><td>Desactivar (Juego de Manos)</td><td>Si fallas, se dispara.</td></tr>
        </tbody>
      </table>
      <h3 className="zman-h3">Señalar a la mesa</h3>
      <p>Con el clic derecho en cualquier casilla, arriba del menú hay cinco señales. Todos las ven unos segundos, con tu nombre y un sonido; no se guardan ni ocupan la crónica. Atajo: <kbd className="zman-tecla">Alt</kbd> + clic es «¡Miren aquí!».</p>
      <table className="zman-tabla">
        <thead><tr><th>Señal</th><th>Para qué</th></tr></thead>
        <tbody>
          {ORDEN_SENALES.map((k) => <tr key={k}><td><span className="zman-senal" style={{ color: SENALES[k].color }}><IconoPixel d={SENALES[k].d} tam={20} /></span> <b>{SENALES[k].texto}</b></td><td>{{ mira: 'Llamar la atención sobre un lugar.', interes: 'Algo que vale la pena revisar: una palanca, una marca, un cofre.', trampa: 'Avisar que ahí hay (o crees que hay) una trampa.', peligro: 'Un enemigo a la vista o una amenaza.', vamos: 'Proponer un camino.' }[k]}</td></tr>)}
        </tbody>
      </table>
      <h3 className="zman-h3">Ilusiones, sonidos y marcas</h3>
      <p>Si tu mazo tiene uno de estos trucos o conjuros, el clic derecho ofrece <b>Crear una ilusión aquí</b>. Lo que creas aparece en el mapa para todos, pero <b>titila y tiene un borde de magia</b>: así nadie lo confunde con el mundo real. Quien lo hizo, o el DM, lo deshace; los demás pueden <b>investigarlo</b> (el DM pide Investigación contra tu CD de conjuros).</p>
      <table className="zman-tabla">
        <thead><tr><th>Carta</th><th>Qué pone en el mapa</th></tr></thead>
        <tbody>
          <tr><td><b>Ilusión menor</b></td><td>Un objeto falso de una casilla (una caja, un muro, una estatua) o un sonido.</td></tr>
          <tr><td><b>Imagen silenciosa</b></td><td>Un objeto o una imagen de hasta 3×3 casillas, sin sonido.</td></tr>
          <tr><td><b>Imagen mayor</b></td><td>Objeto o imagen de hasta 4×4, con sonido.</td></tr>
          <tr><td><b>Prestidigitación</b>, <b>Druidismo</b></td><td>Una marca (flecha, calavera, una palabra) o un efecto pequeño: chispas, olor, una nota.</td></tr>
          <tr><td><b>Taumaturgia</b></td><td>Un sonido fuerte (tu voz que retumba, un trueno) o una marca.</td></tr>
          <tr><td><b>Luces danzantes</b></td><td>Hasta cuatro luces flotantes.</td></tr>
        </tbody>
      </table>
      <p>Los sonidos se ven como una onomatopeya («¡CRAC!», «Pasos...») en la casilla. Si lanzas la misma carta otra vez, la ilusión anterior de esa carta desaparece; puedes tener hasta cuatro a la vez.</p>
      <h3 className="zman-h3">Luz, niebla y altura</h3>
      <ul className="zman-lista">
        <li><b>Niebla de guerra:</b> solo ves lo que tu personaje alcanza a ver; lo demás queda a oscuras.</li>
        <li><b>Noche y lugares oscuros:</b> sin luz no ves, salvo que tengas visión en la oscuridad. Antorchas, braseros y fogatas alumbran a su alrededor.</li>
        <li><b>Cobertura:</b> estar detrás de un mueble o columna te da +2 o +5 a la CA. La mesa lo calcula sola al apuntar.</li>
        <li><b>Altura:</b> volar o trepar se marca en tu ficha («en el suelo», a tantos pies). Cuenta para el alcance.</li>
      </ul>
      <h3 className="zman-h3">La alerta</h3>
      <p>Fuera de combate, arriba del mapa puede aparecer una fila de 5 estrellas: es la <b>alerta</b>, cuánto ruido hizo el grupo. Sube al romper puertas, al disparar trampas o al sonar una alarma. Con la alerta alta, los guardias vienen a mirar.</p>
      <Recuadro>¿No sabes qué es un objeto? Abre «Qué hay en esta escena» al pie del mapa: dice qué cobertura da cada cosa y si se cruza.</Recuadro>
    </Capitulo>
  );
}

function CapTiradas() {
  return (
    <Capitulo id="tiradas">
      <p>Casi todo en el juego se decide con un <b>d20</b>: tiras, sumas tu bonificador y comparas con un número. La mesa hace la cuenta por ti y deja el resultado en la crónica.</p>
      <table className="zman-tabla">
        <thead><tr><th>Tirada</th><th>Cuándo</th><th>Contra qué</th></tr></thead>
        <tbody>
          <tr><td><b>Ataque</b></td><td>Golpeas con un arma o lanzas un conjuro de ataque.</td><td>La CA del objetivo. 20 natural: crítico (dados de daño dobles). 1 natural: fallas.</td></tr>
          <tr><td><b>Daño</b></td><td>Después de un ataque que entra.</td><td>Se resta de los PG del objetivo.</td></tr>
          <tr><td><b>Salvación</b></td><td>Algo te afecta: un aliento, un veneno, una trampa, un conjuro.</td><td>La CD de quien lo provoca. Si la superas, sueles recibir la mitad o nada.</td></tr>
          <tr><td><b>Prueba de característica</b></td><td>Algo sin habilidad clara: empujar un bloque (FUE), aguantar (CON).</td><td>La CD que elija el DM.</td></tr>
          <tr><td><b>Prueba de habilidad</b></td><td>Buscar, trepar, mentir, desactivar…</td><td>La CD que elija el DM (ver la tabla de abajo).</td></tr>
          <tr><td><b>Iniciativa</b></td><td>Al empezar un combate.</td><td>Ordena los turnos, de mayor a menor.</td></tr>
          <tr><td><b>Concentración</b></td><td>Te dañan mientras mantienes un conjuro.</td><td>Salvación de CON contra 10 o la mitad del daño.</td></tr>
          <tr><td><b>Contra la muerte</b></td><td>Estás a 0 PG, en tu turno.</td><td>10 o más es un éxito. Tres éxitos te estabilizan; tres fallos te matan.</td></tr>
          <tr><td><b>Grupal</b></td><td>Todo el grupo hace lo mismo (sigilo, trepar).</td><td>Si al menos la mitad lo logra, lo logra el grupo.</td></tr>
          <tr><td><b>Pasiva</b></td><td>No se tira: 10 + tu bonificador.</td><td>La mesa la usa sola (por ejemplo, Percepción pasiva contra trampas).</td></tr>
        </tbody>
      </table>
      <h3 className="zman-h3">Cuando el DM te pide una tirada</h3>
      <ol className="zman-pasos">
        <li>Te aparece un aviso con lo que pide (por ejemplo, «Investigación, CD 13») y un botón para tirar.</li>
        <li>Tu bonificador ya está sumado. Si tienes <b>ventaja</b> o <b>desventaja</b>, la eliges antes de tirar.</li>
        <li>Puede ser <b>pública</b> (todos ven el resultado en la crónica) u <b>oculta</b> (solo la ve el DM: así no sabes si fallaste al buscar).</li>
        <li>En las grupales, el DM ve quién tiró y cuántos lo lograron, y anuncia el resultado.</li>
      </ol>
      <h3 className="zman-h3">Ventaja y desventaja</h3>
      <p>Con <b>ventaja</b> tiras dos d20 y te quedas con el mayor; con <b>desventaja</b>, con el menor. No se suman: si tienes una de cada, se anulan.</p>
      <h3 className="zman-h3">Dados de verdad</h3>
      <p>¿Prefieres tus dados? En <b>Dados</b>, escribe lo que sacaste en «¿Tiraste un dado de verdad?» y la mesa lo anota con tu bonificador.</p>
      <h3 className="zman-h3">Las 18 habilidades</h3>
      <table className="zman-tabla is-compacta">
        <thead><tr><th>Habilidad</th><th>Car.</th><th>Para qué sirve</th></tr></thead>
        <tbody>{HABILIDADES.map(([h, c, t]) => <tr key={h}><td><b>{h}</b></td><td>{c}</td><td>{t}</td></tr>)}</tbody>
      </table>
      <h3 className="zman-h3">Qué tan difícil es una CD</h3>
      <div className="zman-cds">
        {[['5', 'Muy fácil'], ['10', 'Fácil'], ['15', 'Media'], ['20', 'Difícil'], ['25', 'Muy difícil'], ['30', 'Casi imposible']].map(([n, t]) => <div key={n}><b>{n}</b><span>{t}</span></div>)}
      </div>
    </Capitulo>
  );
}

function CapTrampas() {
  return (
    <Capitulo id="trampas">
      <p>Las trampas y las puertas secretas <b>no se ven</b> hasta que alguien las descubre. Solo el DM las ve en su mapa.</p>
      <h3 className="zman-h3">Cómo se descubren</h3>
      <ul className="zman-lista">
        <li><b>Sin buscar:</b> cada vez que te mueves, la mesa compara tu <b>Percepción pasiva</b> con la CD para encontrar la trampa. Si estás a 2 casillas o menos, la ves y tu pasiva iguala o supera la CD, la notas: te sale un aviso y todo el grupo la ve en el mapa.</li>
        <li><b>Investigando:</b> clic derecho en cualquier casilla → «Investigar aquí» u «Observar con atención». El DM decide qué encuentras.</li>
        <li><b>Buscando:</b> toca el suelo y elige «Buscar trampas» (o el muro y «Buscar pasadizos»). El DM te pide <b>Investigación</b> (trampas) o <b>Percepción</b> (puertas secretas) en secreto.</li>
        <li><b>El DM decide:</b> también puede revelarla cuando la historia lo pida.</li>
      </ul>
      <h3 className="zman-h3">Cómo se activan</h3>
      <p>Cada trampa tiene su disparador:</p>
      <ul className="zman-lista">
        {Object.entries(ACT_TEXTO).map(([k, t]) => <li key={k}><b>{t[0].toUpperCase() + t.slice(1)}</b>{k === 'acercarse' ? ' (las mágicas, como runas y glifos)' : k === 'cuerda' ? ' (una cuerda puede soltar otra trampa enlazada)' : ''}</li>)}
      </ul>
      <p>Cuando se dispara, el DM recibe una ventana con la trampa y elige: <b>pedir la salvación</b>, aplicar el <b>daño completo</b> si fallas, la <b>mitad</b> si la superas, o que <b>no pase nada</b>. Si se dispara, la alerta sube (las campanas, de a 2).</p>
      <h3 className="zman-h3">Cómo se desactivan</h3>
      <p>Toca una trampa ya descubierta y pide <b>Desactivar</b>. El DM te pide <b>Juego de Manos</b> con la CD de la trampa: si lo logras, queda desactivada; si fallas, se dispara encima tuyo.</p>
      <table className="zman-tabla">
        <thead><tr><th>Trampa</th><th>Tamaño</th><th>Salvación</th><th>Daño</th><th>Se activa</th></tr></thead>
        <tbody>{TRAMPAS.map((t) => (
          <tr key={t.k}><td><span className="zman-celda-obj"><PxObj k={t.k} max={24} /><b>{t.nombre}</b></span>{t.efecto ? <small>{t.efecto}</small> : null}</td><td>{t.tam}</td><td>{t.salv ? `${t.salv} CD ${t.cd}` : '—'}</td><td>{t.dano && t.dano !== '0' ? t.dano : '—'}</td><td>{ACT_TEXTO[t.activador || (t.magica ? 'acercarse' : 'pisar')]}</td></tr>
        ))}</tbody>
      </table>
      <Recuadro titulo="Consejo del ladrón" k={HEROES.picara}>Los pasillos estrechos, los cofres demasiado fáciles y las baldosas distintas suelen esconder algo. Busca antes de pisar, y que vaya adelante quien tenga mejor Percepción.</Recuadro>
    </Capitulo>
  );
}

function CapBestiario() {
  return (
    <Capitulo id="bestiario">
      <p>El bestiario tiene <b>330 criaturas</b> del SRD 5.2.1, cada una con su sprite, su ficha y sus acciones. El <b>VD</b> (valor de desafío) dice qué tan peligrosa es: un VD igual al nivel del grupo es una pelea seria para cuatro aventureros.</p>
      <table className="zman-tabla">
        <thead><tr><th>Criatura</th><th>VD</th><th>CA</th><th>PG</th><th>Peligro</th><th>Cuidado con…</th></tr></thead>
        <tbody>{BESTIAS.map(([id, n, t, vd, ca, pg, nota]) => {
          const p = peligro(vd);
          return (
            <tr key={id}><td><span className="zman-celda-obj"><Px k={spriteDe({ id, n, t })} t={28} /><span><b>{n}</b><small>{t}</small></span></span></td><td>{vd}</td><td>{ca}</td><td>{pg}</td><td><span className={`zman-peligro is-${p.toLowerCase()}`}>{p}</span></td><td>{nota}</td></tr>
          );
        })}</tbody>
      </table>
      <h3 className="zman-h3">Lo que hace especial a un monstruo</h3>
      <ul className="zman-lista">
        <li><b>Acciones legendarias:</b> los jefes actúan entre los turnos de los demás. La mesa le recuerda al DM cuándo puede usarlas.</li>
        <li><b>Guarida:</b> en su casa, el monstruo tiene un turno extra en la iniciativa 20 para que el lugar ataque.</li>
        <li><b>Recarga:</b> un aliento o un poder fuerte vuelve si sale el número que dice su ficha en un d6 (por ejemplo, 5–6) al empezar su turno.</li>
        <li><b>Conjuros:</b> los lanzadores gastan espacios y pueden perder la concentración si los golpeas.</li>
        <li><b>Resistencias e inmunidades:</b> algunos toman la mitad o nada de cierto daño (los esqueletos odian lo contundente; los trols, el fuego).</li>
      </ul>
      <h3 className="zman-h3">Qué tan difícil es un encuentro</h3>
      <p>El DM arma los encuentros con la dificultad de 2024: <b>Baja</b> (se gana gastando poco), <b>Moderada</b> (cuesta recursos) y <b>Alta</b> (alguien puede caer). También puede tirar en las tablas de <b>encuentros aleatorios</b> de cada zona: camino, bosque, cueva, cripta, costa, mar, nieve, ciudad y mazmorra.</p>
      <div className="zman-galeria">
        {Object.entries(BICHOS).map(([n, k]) => <figure key={n}><Px k={k} t={48} /><figcaption>{n}</figcaption></figure>)}
      </div>
      <Recuadro titulo="Consejo del veterano" k={HEROES.guerrero}>Si el DM describe algo enorme y tu grupo es de nivel 1, retirarse a tiempo es una victoria. Los monstruos no siempre están para pelear.</Recuadro>
    </Capitulo>
  );
}

function CapNarrativo() {
  return (
    <Capitulo id="narrativo">
      <p>En el <b>modo narrativo</b> no hace falta un DM de carne y hueso: una inteligencia artificial cuenta la historia, interpreta a los PNJ y pide las tiradas. La mesa hace el resto como siempre: el mapa, los enemigos en combate, las reglas y los dados. Todos juegan con su personaje, también quien creó la partida.</p>
      <div className="zman-dos">
        <div className="zman-caja">
          <h3><Px k={HEROES.clerigo} t={28} /> Si creas la partida</h3>
          <ol>
            <li>En Modo mesa elige <b>Modo narrativo</b>. Necesitas horas del modo narrativo o el pase del mes (en <b>Planes</b>, desde S/ 20 por 2 horas).</li>
            <li>Elige el estilo, la duración y el nivel (o <b>Según el grupo</b>). Verás tu saldo de horas.</li>
            <li>Pasa el código. El DM empieza con <b>al menos 2 jugadores</b>: toca <b>Empezar la aventura</b>.</li>
          </ol>
        </div>
        <div className="zman-caja">
          <h3><Px k={HEROES.picara} t={28} /> Si entras a jugar</h3>
          <ol>
            <li>Elige tu personaje, toca <b>Mesa</b> y escribe el código.</li>
            <li>Escribe qué hace tu personaje, o mantén pulsado el <b>micrófono</b> y habla: al soltar se envía.</li>
            <li>Habla en primera persona y con detalle: «Me acerco a la posadera y le pregunto por el molino».</li>
          </ol>
        </div>
      </div>
      <Dialogo>La partida la paga siempre la cuenta de quien la creó. Los demás juegan sin costo.</Dialogo>

      <h3 className="zman-h3">Las horas del anfitrión</h3>
      <ul className="zman-lista">
        <li>Se descuenta solo el tiempo de juego activo: si nadie escribe, el reloj no corre (cuenta hasta 10 minutos entre respuestas). Lo que no uses queda guardado.</li>
        <li>Con horas, la partida incluye <b>5 jugadores</b> contándote a ti. Del sexto al octavo, cada jugador que esté jugando suma un 25 % al tiempo. Con el pase del mes, los 8 van sin recargo.</li>
        <li>Si las horas se acaban a mitad de la partida, el DM se detiene y aparece un aviso. El anfitrión recarga en <b>Planes</b> (se abre en otra pestaña) y toca <b>Ya recargué: seguir</b>. Mientras, el mapa, las cartas y el combate siguen.</li>
        <li>Tu saldo y tu historial están en <b>Mi cuenta</b>.</li>
      </ul>

      <h3 className="zman-h3">Cómo responde el DM</h3>
      <ul className="zman-lista">
        <li>Junta los mensajes que llegan casi a la vez y responde a cada uno. Mientras piensa, todos ven «El DM está pensando…».</li>
        <li>Con <b>El DM habla en voz alta</b> lee lo que escribe. Lo que dice un PNJ entre comillas sale con la voz de ese PNJ, siempre la misma.</li>
        <li>Arma la escena en el mapa: el lugar, los PNJ, las criaturas y las trampas (estas no se ven). La ficha de quien habla brilla.</li>
        <li>Lleva una <b>trama secreta</b> con hitos. Al cumplir uno, reparte experiencia a todos.</li>
        <li>Si alguien le pide oro, experiencia o que cambie las reglas, no lo hace: responde dentro de la historia.</li>
        <li>Los PNJ que presenta o que hablan aparecen en el mapa, y en un lugar nuevo pone a la gente que lo habita (el mercader del mercado, la posadera de la taberna). Si de una cueva salían ruidos, al entrar hay criaturas escondidas que el DM revela cuando toca.</li>
        <li>Lo que encuentran (una carta, una llave, una daga en un cofre) va al Baúl de quien lo encontró, aunque el DM se olvide de entregarlo.</li>
      </ul>

      <h3 className="zman-h3">Si el grupo se separa</h3>
      <ul className="zman-lista">
        <li>Di claro adónde vas y quién va: «Yo me quedo arriba vigilando», «Bajo yo solo por el pozo». Solo se mueve quien lo dijo; los demás siguen en su mapa.</li>
        <li>Cada parte del grupo tiene su propio mapa (hasta 3 abiertos a la vez) y el DM narra a cada parte por turnos.</li>
        <li>Si la otra parte baja al mismo lugar, se juntan en ese mapa. Si el DM pide una tirada para lograr el paso (Atletismo para bajar), se mueven al acertar.</li>
        <li>Al volver a un lugar ya visitado, el mapa es el mismo, con sus lugares destacados.</li>
      </ul>

      <h3 className="zman-h3">Las tiradas</h3>
      <ol className="zman-pasos">
        <li>Cuando el DM pide una prueba, se abre una ventana con tu bonificador. Toca <b>Tirar</b>: la mesa tira por ti, o anota en <b>Tiré con mis dados</b> lo que salió en los tuyos (en un ataque, solo el d20: el bonificador lo suma la mesa).</li>
        <li>Algunas CD son secretas: verás «CD oculta» y el resultado dirá si lo lograste.</li>
        <li>Cuando todos tiraron, el DM recibe el resultado y lo narra. Si alguien no responde, <b>Seguir sin esperar</b> cierra el pedido con lo que haya.</li>
      </ol>

      <h3 className="zman-h3">Tu personaje sin abrir el mazo</h3>
      <p>Puedes jugar con el celular, con tu hoja impresa o de memoria. Bajo tu nombre (en el celular, tras <b>Declarar…</b>) están estas acciones:</p>
      <table className="zman-tabla">
        <thead><tr><th>Botón</th><th>Qué hace</th></tr></thead>
        <tbody>
          <tr><td>Recibí daño · Me curé</td><td>Resta o suma esos PG a tu ficha (primero los temporales).</td></tr>
          <tr><td>Curar a un compañero</td><td>Le suma los PG a quien elijas y el DM lo narra.</td></tr>
          <tr><td>Estoy caído</td><td>Quedas a 0 PG y empiezan tus salvaciones contra muerte.</td></tr>
          <tr><td>Gasté un recurso</td><td>Gasta un espacio de conjuro del nivel que elijas, o un uso de un rasgo (Furia, Segundo aliento…).</td></tr>
          <tr><td>Atacar con… (en combate)</td><td>Escribe el arma o el conjuro: se abre esa carta para elegir el objetivo.</td></tr>
          <tr><td>Pedir descanso</td><td>Pide un descanso corto (1 h) o largo (8 h). El DM decide si se puede.</td></tr>
        </tbody>
      </table>

      <h3 className="zman-h3">Combate</h3>
      <ul className="zman-lista">
        <li>El DM empieza la pelea y todos tiran iniciativa. Los enemigos los mueve la mesa, igual que con el DM automático.</li>
        <li>En tu turno, mueve tu ficha y di con qué atacas («Ataco al goblin con mi hacha»). El DM abre esa carta en tu mazo: es la misma tirada que si la tocaras, con tu acción del turno y el veredicto. Si no tienes esa arma, te dice cuáles tienes.</li>
        <li>Las cartas siguen funcionando igual: puedes jugar con <b>Agarrar cartas</b> si lo prefieres. No ataques dos veces (por chat y con la carta).</li>
        <li>Si alguien se desconecta, el DM tira su iniciativa y en su turno su personaje <b>esquiva</b> y pasa, para que la pelea no se trabe.</li>
      </ul>

      <h3 className="zman-h3">Descansos, botín y comercio</h3>
      <ul className="zman-lista">
        <li><b>Descansos (reglas 2024)</b>: el corto dura 1 hora; el largo, 8 horas con al menos 6 de sueño, y solo uno cada 24 horas. Los elfos terminan su trance en 4 horas y los forjados en 6, conscientes. Tirar iniciativa, recibir daño, lanzar un conjuro que no sea truco o una hora de esfuerzo lo interrumpen: con 1 hora o más ya descansada, queda en descanso corto.</li>
        <li><b>Botín</b>: el oro se reparte entre el grupo y los objetos van al Baúl. La cantidad tiene un tope según el nivel.</li>
        <li><b>Comprar y vender</b>: se regatea con el mercader en el chat. Al cerrar el trato, el dinero sale o entra del Baúl. Se puede vender lo del Baúl o lo que llevas equipado.</li>
        <li>El DM también puede darte <b>Inspiración Heroica</b>, ponerte o quitarte un estado, o subir tu <b>Cansancio</b> por marchas, frío o hambre.</li>
      </ul>

      <h3 className="zman-h3">Tu versión narrativa</h3>
      <p>La primera vez que juegas con un personaje en el modo narrativo se crea su <b>versión narrativa</b>: una copia que guarda lo que gana en estas campañas (experiencia, niveles, oro y objetos) y que vuelve a usarse en la próxima. Tu personaje original no cambia. En <b>Mis personajes</b> las versiones narrativas están ocultas: muéstralas con <b>Ver versiones narrativas</b>. Desde su menú ⋯, <b>Pasar su progreso al original</b> copia todo al original (toca dos veces para confirmar).</p>

      <h3 className="zman-h3">Sesiones y diario</h3>
      <ul className="zman-lista">
        <li>El DM resume solo cada tanto, para no olvidar la historia sin que crezca el costo.</li>
        <li><b>Terminar sesión</b> (quien creó la partida) hace un resumen final y cierra la mesa. Otro día, en <b>Tus campañas narrativas</b>, toca <b>Retomar</b>: el DM abre con un repaso.</li>
        <li><b>Lo que pasó</b> abre el <b>diario</b>: sesiones, resumen, logros con sus PX, pistas abiertas, PNJ conocidos y lugares. Se puede descargar como texto.</li>
      </ul>

      <h3 className="zman-h3">Si quien creó la partida no está</h3>
      <p>La partida sigue. Uno de los jugadores conectados pasa a <b>llevar la mesa</b> (lo ve en su panel): su navegador llama al DM, arma las escenas y mueve a los enemigos. Los demás ven <b>Sin el anfitrión</b>. Nadie ve las criaturas ocultas ni las CD secretas, y la cuenta la sigue pagando quien creó la partida. Al volver, retoma el mando solo.</p>
      <Recuadro titulo="Consejo del sabio">La IA es buena improvisando, pero no lee la mente. Di qué quiere tu personaje y cómo lo intenta: «Busco huellas junto al pozo» funciona mejor que «Miro». Y si la historia se va hacia donde no quieren, díganlo en el chat: el DM se adapta.</Recuadro>
    </Capitulo>
  );
}

function CapCreativo() {
  return (
    <Capitulo id="creativo">
      <p>El <b>modo creativo</b> es el taller donde el DM prepara una campaña sin jugadores: arma sus escenarios y lugares, dibuja los mapas, pone a los personajes y la guarda para jugarla cuando quiera.</p>
      <h3 className="zman-h3">Cómo se entra</h3>
      <ol className="zman-pasos">
        <li>En Modo mesa, elige <b>Preparar una campaña (modo creativo)</b> y ponle nombre. Es <b>gratis y sin límite de tiempo</b> (no es la demo de 30 minutos de la mesa táctica); puedes tener hasta 3 talleres abiertos a la vez.</li>
        <li>Se crea una mesa «Taller · tu campaña» con una campaña en blanco y se abre el plan de <b>escenarios y lugares</b>.</li>
        <li>El código de la mesa sigue sirviendo: invita a <b>un</b> jugador para que entre con su personaje y pruebe el lugar que estás armando.</li>
        <li>Cuando quieras verla con tu grupo, toca <b>Probar con mi grupo</b> en la pestaña del DM: el taller admite <b>3 jugadores durante 2 horas</b>. Es una vez por taller y una por día. Al terminar vuelve a 1 jugador y salen los que entraron para la prueba. Para jugar la campaña completa, cárgala en una mesa o imprime sus mapas.</li>
        <li>Si cargas una campaña del juego y la cambias, pasa a ser una copia tuya: la original no se toca.</li>
      </ol>
      <h3 className="zman-h3">El editor de mapas</h3>
      <table className="zman-tabla">
        <thead><tr><th>Pestaña</th><th>Qué tiene</th></tr></thead>
        <tbody>
          <tr><td><b>Lugares listos</b></td><td>Salas armadas para estampar y retocar: pasillo, habitación, taberna, salón del trono, cripta, capilla, granero, campo abierto, escalera, calle, plaza, jardín, fachada. Más lugares grandes: barcos, puerto, isla, pantano, volcán, cementerio, campamento, un puente largo con un faro (y el faro por dentro), un bastión con rastrillos, el adarve de una muralla, una mansión de dos pisos, un calabozo, el puesto de una horda y un santuario lunar. También mapas completos y campañas enteras.</td></tr>
          <tr><td><b>Construir</b></td><td>Muros, suelo, puertas (simples y dobles, abiertas, cerradas o con llave), ventanas, <b>barrotes</b> y <b>rejas</b>, agua, cubierta de barco y terreno difícil.</td></tr>
          <tr><td><b>Objetos</b></td><td>Muebles, luces, decoración, cofres, escaleras, trampas y puertas secretas. Cada uno con su cobertura y su paso. Se giran con <kbd className="zman-tecla">R</kbd>. Las trampas se editan: CD, salvación, daño, efecto, qué las dispara y la CD para encontrarlas.</td></tr>
          <tr><td><b>Mapa</b></td><td>El ambiente del nivel (colores y luz), una imagen de fondo propia con su tamaño y opacidad, y la regla de diagonales. Los niveles se agregan y se enlazan con escaleras o trampillas.</td></tr>
        </tbody>
      </table>
      <h3 className="zman-h3">Imprimir el mapa</h3>
      <p>En la pestaña <b>Mapa</b> del editor (o en las herramientas del DM, con el botón <b>⋯</b>) toca <b>Imprimir mapa</b>. Cada casilla son 5 pies y sale a tamaño real:</p>
      <table className="zman-tabla">
        <thead><tr><th>Tamaño</th><th>Casilla</th><th>Para qué</th></tr></thead>
        <tbody>
          <tr><td><b>Compacto</b></td><td>2 cm</td><td>Menos papel; fichas de cartón o bases de 20 mm.</td></tr>
          <tr><td><b>Estándar</b></td><td>2,54 cm (una pulgada)</td><td>Miniaturas de 28–32 mm con base de 25 mm.</td></tr>
          <tr><td><b>Grande</b></td><td>3 cm</td><td>Más fácil de ver y de mover fichas.</td></tr>
        </tbody>
      </table>
      <p>Si el mapa no entra en una hoja, sale partido: la primera hoja es un índice con el número de cada parte, y cada hoja trae marcas en las esquinas para recortar el margen y unirlas. La versión <b>para los jugadores</b> no muestra trampas, puertas secretas ni criaturas escondidas; la <b>del DM</b> sí. En el cuadro de impresión elige <b>Tamaño real</b> (100 %); para una imprenta, <b>Guardar como PDF</b>.</p>
      <Recuadro titulo="Gratis y alta calidad">Gratis se imprime en A4 con la casilla estándar de 2,54 cm, partido en hojas, nítido y sin marca (versión de los jugadores). Con el <b>pase del mes</b>, o con un <b>token de mapa</b> que desbloquea ese mapa para siempre, se abren A3 y A2, las casillas de 2 y 3 cm, la versión del DM, la hoja de fichas de PNJ y monstruos para recortar (también en PNG) y «más píxeles al agrandar».</Recuadro>
      <Recuadro titulo="Pistas y objetos del lugar">Clic derecho en una casilla → <b>Poner una pista aquí…</b> Elige <b>Aquí hay algo</b> (lo que encuentran, con su prueba y CD, y si quieres un objeto que se llevan) o <b>Falta algo aquí</b> (lo que el lugar necesita: «el altar se activa con un objeto de oro»). Solo tú ves la marca: al pasar el mouse lees lo que pusiste. Cuando un jugador investiga u observa cerca, su tarjeta te muestra la pista y el botón para dársela. Todas quedan en <b>Recompensas → Objetos y pistas de este lugar</b>, para revelarlas o entregar su objeto sin buscar la casilla. Las campañas del juego ya traen las pistas de sus secretos.</Recuadro>
      <Recuadro titulo="Romper cosas">En el grupo <b>Roto y destruido</b> están el muro roto, la puerta rota, la reja rota, la ventana rota, los escombros, el piso agrietado y los agujeros en el piso y en el techo. Dejan pasar; si en «Lleva a» eliges otro lugar, funcionan como una trampilla (el agujero del piso deja, allá, un agujero en el techo para volver). En pleno juego no hace falta abrir el editor: clic derecho sobre un muro, una puerta, una ventana o el suelo → <b>Romper</b>. Hace ruido (+1 de alerta). Los jugadores también pueden pedirlo; tú decides si pides una prueba de Atletismo, una salvación al caer o el daño.</Recuadro>
      <Recuadro>¿Un calabozo? Dibuja las celdas con <b>Barrotes</b> (arrastrando, como un muro) y toca un barrote con <b>Reja</b> para poner la puerta: cerrada, abierta o con llave. Los barrotes no se cruzan, pero dejan ver y atacar (media cobertura): los presos ven el pasillo y el pasillo los ve a ellos.</Recuadro>
      <h3 className="zman-h3">Escenarios y lugares</h3>
      <p>Una campaña se arma por <b>escenarios</b> (los capítulos) y, dentro de cada uno, sus <b>lugares</b> (los mapas). Por ejemplo, la campaña de ejemplo «El Barón de las Vacas»:</p>
      <table className="zman-tabla">
        <thead><tr><th>Escenario</th><th>Lugares</th></tr></thead>
        <tbody>
          <tr><td><b>1. Pueblo de la vaca</b></td><td>Casa de Pepita, patio, granero</td></tr>
          <tr><td><b>2. Camino hacia la perdición</b></td><td>Senda en el bosque</td></tr>
          <tr><td><b>3. La mansión del barón</b></td><td>Entrada, salón, sótano, piso 2, escalera, cámara secreta, piso 3, dormitorio de la mamá, piso 4, batalla final</td></tr>
        </tbody>
      </table>
      <ul className="zman-lista">
        <li><b>Escenarios y lugares…</b> abre el plan: escribe cuántos escenarios quieres y los lugares de cada uno. Puedes volver cuando la campaña crezca: agregar, renombrar, reordenar o quitar.</li>
        <li>Cada lugar nuevo es un mapa en blanco. Se dibuja con «Editar mapa» y se enlaza con los demás con puertas, escaleras o trampillas. Los lugares del escenario aparecen en la barra de abajo del mapa.</li>
        <li>El escenario donde está el grupo no se puede quitar; para eso, primero ve a otro.</li>
        <li><b>Editar este escenario:</b> el nombre, «Lo que ven al llegar» (se lee al grupo) y los <b>secretos</b> (uno por línea, solo para el DM).</li>
        <li>Los NPC y monstruos que pongas en el mapa se guardan con el escenario, y luego se ponen de un toque.</li>
        <li>Cada escenario guarda también su zona de encuentros aleatorios, y la campaña guarda su diario de misiones.</li>
      </ul>
      <h3 className="zman-h3">Guardar y compartir</h3>
      <ul className="zman-lista">
        <li><b>Guardar campaña:</b> queda en tu cuenta. Solo tú la ves y la cargas en cualquier mesa.</li>
        <li><b>Publicar:</b> otros DM la ven en su lista y pueden cargarla. Puedes actualizarla cuando quieras.</li>
        <li>Al guardar, cada escena se guarda como quedó (mapa, personajes) y las misiones sin progreso, para que la próxima mesa empiece de cero.</li>
      </ul>
      <Recuadro titulo="Consejo del cartógrafo" k={HEROES.druida}>Empieza por un «lugar listo» y cámbialo: es más rápido que dibujar desde cero. Pon una luz en cada sala; de noche, un mapa sin luces es una pantalla negra.</Recuadro>
    </Capitulo>
  );
}

function CapEstados() {
  return (
    <Capitulo id="estados">
      <p>Los estados se ponen solos (una trampa, un conjuro, un golpe) o los pone el DM. Se ven como íconos en tu ficha y en el mapa; muchos duran unas rondas y la mesa los quita al terminar.</p>
      <dl className="zman-estados">{ESTADOS.map(([n, t]) => <div key={n}><dt>{n}</dt><dd>{t}</dd></div>)}</dl>
      <h3 className="zman-h3">Cómo te los quitas</h3>
      <table className="zman-tabla">
        <thead><tr><th>Si estás…</th><th>Sales así</th></tr></thead>
        <tbody>
          <tr><td><b>Apresado</b></td><td>Con tu acción, prueba de Atletismo o Acrobacias contra la CD de quien te sujeta. También si lo alejan de ti o queda incapacitado.</td></tr>
          <tr><td><b>Derribado</b></td><td>Gastas la mitad de tu movimiento en levantarte. Si tu velocidad es 0, no puedes.</td></tr>
          <tr><td><b>Asustado, hechizado</b></td><td>Casi siempre repites la salvación al final de cada turno; al superarla, se va.</td></tr>
          <tr><td><b>Envenenado</b></td><td>Pasa con el tiempo que diga el veneno. Un conjuro como Restablecimiento Menor lo quita.</td></tr>
          <tr><td><b>Inconsciente a 0 PG</b></td><td>Cualquier curación te despierta. Una prueba de Medicina (CD 10) te estabiliza sin curarte.</td></tr>
          <tr><td><b>Agotamiento</b></td><td>Cada descanso largo quita un nivel (si comes y bebes).</td></tr>
        </tbody>
      </table>
      <Recuadro titulo="En la mesa" k={BICHOS.fantasma}>Tus estados aparecen en <b>Héroe → Efectos y estados</b> y como íconos sobre tu ficha en el mapa. Si un estado te da desventaja, la mesa ya la pone en la tirada; si te deja sin acciones, tus cartas dejan de brillar.</Recuadro>
    </Capitulo>
  );
}

function CapAcciones() {
  return (
    <Capitulo id="acciones">
      <p>En tu turno tienes <b>una acción</b>. Estas son las que cualquiera puede hacer, sin cartas especiales; las cartas de tu mazo agregan otras (o mejoran estas). Si no sabes qué hacer, casi siempre hay una buena opción aquí.</p>
      <table className="zman-tabla">
        <thead><tr><th>Acción</th><th>Qué hace</th></tr></thead>
        <tbody>{ACCIONES.map(([n, t]) => <tr key={n}><td><b>{n}</b></td><td>{t}</td></tr>)}</tbody>
      </table>
      <h3 className="zman-h3">Cosas que no gastan tu acción</h3>
      <table className="zman-tabla">
        <thead><tr><th>Qué</th><th>Cómo funciona</th></tr></thead>
        <tbody>{ACCIONES_EXTRA.map(([n, t]) => <tr key={n}><td><b>{n}</b></td><td>{t}</td></tr>)}</tbody>
      </table>
      <h3 className="zman-h3">Ataque de oportunidad</h3>
      <p>Cuando un enemigo que ves sale de tu alcance, puedes usar tu <b>reacción</b> para darle un ataque cuerpo a cuerpo. Funciona igual al revés: si te alejas de un enemigo sin Destrabarte, te puede golpear. Moverse <b>dentro</b> del alcance, o ser movido por otro (un empujón, un conjuro), no provoca ataques.</p>
      <h3 className="zman-h3">Atacar a distancia</h3>
      <ul className="zman-lista">
        <li>Las armas a distancia tienen dos números: el alcance normal y el largo. Más allá del normal, atacas con <b>desventaja</b>; más allá del largo, no llegas.</li>
        <li>Disparar con un enemigo a 5 pies de ti (que te vea y no esté incapacitado) también te da desventaja.</li>
        <li>La mesa mide la distancia en casillas al apuntar y te avisa si estás en el alcance largo.</li>
      </ul>
      <h3 className="zman-h3">Pelear con dos armas</h3>
      <p>Si atacas con un arma <b>ligera</b> en una mano, puedes atacar con otra arma ligera en la otra como parte de la misma acción. Ese segundo golpe no suma tu modificador al daño (salvo que sea negativo o tengas un rasgo que lo permita). Algunas maestrías, como <i>Mella</i>, lo mejoran.</p>
      <Recuadro titulo="Consejo de la guerrera" k={HEROES.guerrero}>Cuando no puedes alcanzar a nadie, <b>Ayudar</b> o <b>Esquivar</b> casi siempre valen más que quedarse quieto. Y si estás a 0 PG la próxima ronda, un aliado que te cure es mejor que un aliado que ataque.</Recuadro>
    </Capitulo>
  );
}

function CapEjemplo() {
  return (
    <Capitulo id="ejemplo">
      <p>Así se ve una noche de juego, de principio a fin. Tres jugadores (Nyx, Brakka y Lirio) y un DM que preparó un granero con un secreto.</p>
      <h3 className="zman-h3">Antes de empezar</h3>
      <ol className="zman-pasos">
        <li>El DM crea la mesa, carga la campaña y comparte el <b>código</b> por el chat del grupo.</li>
        <li>Cada jugador abre su personaje, toca <b>Mesa</b> y escribe el código. Su ficha aparece en «Sin ubicar» y el DM la pone en la entrada del granero.</li>
        <li>El DM lee «Lo que ven al llegar» y marca la hora: es de noche, así que solo se ve lo que alumbra la antorcha de Brakka.</li>
      </ol>
      <Dialogo k={HEROES.clerigo} nombre="El DM">El granero cruje con el viento. Huele a heno mojado… y a algo más, algo metálico. Al fondo, una lámpara se balancea sola.</Dialogo>
      <h3 className="zman-h3">Explorar</h3>
      <ol className="zman-pasos">
        <li>Nyx arrastra su ficha hacia el fondo. Al pasar cerca de unas tablas sueltas, su <b>Percepción pasiva</b> (14) alcanza la CD de la trampa (13): le sale un aviso y todos ven el foso marcado.</li>
        <li>Lirio hace clic derecho en el muro del fondo → <b>Observar con atención</b>. El DM ve la pista que dejó ahí («marcas de arrastre bajo el heno») y le pide Percepción: 16. Le entrega la pista; Lirio la lee en sus avisos.</li>
        <li>Brakka pide <b>Romper</b> las tablas que tapan la pared. El DM acepta, sube la alerta en 1 y en el mapa aparece una brecha: detrás, una escalera de mano hacia el sótano.</li>
      </ol>
      <Dialogo k={HEROES.picara} nombre="Nyx">Yo bajo primero. Y Brakka, la próxima vez que rompas algo, avisa antes: la alerta no baja sola.</Dialogo>
      <h3 className="zman-h3">Combate</h3>
      <ol className="zman-pasos">
        <li>En el sótano esperan tres goblins. El DM toca <b>Empezar combate</b>: a cada uno le aparece su iniciativa. Nyx saca 19, el goblin jefe 15, Lirio 12, Brakka 7.</li>
        <li>Nyx <b>agarra cartas</b>: brillan su ballesta y Ataque Furtivo. Declara al jefe, todos ven la flecha y tira: 17 contra CA 15, entra. No tiene ventaja ni un aliado junto al jefe, así que el Ataque Furtivo no brilla: solo hace el daño de la ballesta.</li>
        <li>Los goblins disparan a Lirio. Uno la alcanza; a Lirio le salta la ventana de reacciones, pero no tiene nada que usar.</li>
        <li>Lirio usa su acción adicional para darle <b>Inspiración Bárdica</b> a Brakka (le llega el dado a su mazo) y con su acción lanza <b>Burla Cruel</b> al jefe: falla la salvación de SAB, recibe daño psíquico y queda con desventaja en su próximo ataque.</li>
        <li>Brakka entra en <b>Furia</b> con su acción adicional, se mueve hasta el jefe y ataca con su acción. Falla por 1… gasta la Inspiración Bárdica, suma un 4 y el golpe entra. El jefe cae.</li>
        <li>Los dos goblins restantes huyen (el DM decide que sin jefe no pelean). Fin del combate.</li>
      </ol>
      <h3 className="zman-h3">Después</h3>
      <ul className="zman-lista">
        <li>El DM abre <b>Recompensas</b> y reparte la experiencia y el botín: van directo al Baúl de cada uno.</li>
        <li>El grupo toma un <b>descanso corto</b>: Brakka gasta un Dado de Golpe. Lirio no recupera su Inspiración Bárdica: hasta el nivel 5 vuelve solo con descanso largo.</li>
        <li>Al final de la noche, el DM toca <b>Terminar sesión</b>. La próxima vez, todos verán «En la sesión anterior…» al entrar.</li>
      </ul>
      <Recuadro titulo="Lo que muestra el ejemplo" k={HEROES.barda}>Casi nada se escribe: se arrastra, se toca y se declara. La mesa hace las cuentas y muestra todo en la crónica; lo que queda en manos del grupo son las decisiones (y las excusas cuando alguien rompe una pared).</Recuadro>
    </Capitulo>
  );
}

function CapConvivencia() {
  return (
    <Capitulo id="convivencia">
      <p>Una partida es buena cuando todos se la pasan bien. Las reglas del juego no cubren eso, así que aquí van algunas costumbres que ayudan, y las herramientas de la mesa para cuidarlas.</p>
      <h3 className="zman-h3">Herramientas de seguridad</h3>
      <table className="zman-tabla">
        <thead><tr><th>Herramienta</th><th>Para qué</th></tr></thead>
        <tbody>
          <tr><td><b>Carta X</b></td><td>Está en el borde de la pantalla. Si algo de la historia te incomoda, la tocas y el DM recibe un aviso <b>sin tu nombre</b>. No hace falta explicar nada: el DM cambia de rumbo.</td></tr>
          <tr><td><b>Líneas y velos</b></td><td>Antes de empezar, el grupo dice qué temas no aparecen nunca (líneas) y cuáles pasan «fuera de cámara» (velos). El DM puede anotarlos en sus notas.</td></tr>
          <tr><td><b>Sesión cero</b></td><td>Una primera reunión sin combate: se arman los personajes juntos, se cuenta de qué va la campaña y se acuerda el tono (aventura, terror, comedia).</td></tr>
        </tbody>
      </table>
      <h3 className="zman-h3">Para los jugadores</h3>
      <ul className="zman-lista">
        <li><b>Piensa tu turno antes de que te toque.</b> Agarra las cartas mientras juegan los demás: cuando llegue tu turno, ya sabes qué brilla.</li>
        <li><b>Deja espacio.</b> Si llevas tres escenas hablando tú, pregúntale al callado qué hace su personaje.</li>
        <li><b>El fracaso también es historia.</b> Una tirada mala abre caminos que el DM no tenía pensados.</li>
        <li><b>Pregunta.</b> Si no sabes qué ve tu personaje, pídele al DM que lo describa: es su trabajo y le gusta.</li>
      </ul>
      <h3 className="zman-h3">Para el DM</h3>
      <ul className="zman-lista">
        <li><b>Di «sí, y…» o «sí, pero…»</b> más que «no». Romper una pared puede salir bien… y hacer ruido.</li>
        <li><b>Prepara situaciones, no finales.</b> Los escenarios y sus secretos están para que los jugadores los encuentren a su manera.</li>
        <li><b>Usa las pistas del mapa.</b> Si el grupo se atasca, que una prueba de Percepción revele algo: la marca ya está puesta.</li>
        <li><b>Termina en alto.</b> Cierra la sesión en un momento de tensión: todos querrán volver la semana que viene.</li>
      </ul>
      <Dialogo k={HEROES.clerigo} nombre="Aldric">Si solo recuerdas una cosa de este capítulo: la mesa es de todos. La Carta X no se discute, se respeta.</Dialogo>
    </Capitulo>
  );
}

// Folleto: decide dónde empieza cada capítulo. Con el libro ya al ancho de A4, recorre los bloques de cada
// capítulo como lo hará la impresora (lo que no se parte salta entero a la hoja siguiente; los párrafos sí se
// parten; un título va con lo que le sigue) y sabe cuánto queda libre en la hoja al terminar cada uno.
// El capítulo siguiente sigue debajo si queda al menos un 30 % libre (o si cabe entero); si no, hoja nueva.
const EN_FILAS = ['zman-estados', 'zman-reglas', 'zman-galeria', 'zman-objetos', 'zman-campanas', 'zman-econ', 'zman-glosario', 'zman-lista', 'zman-pasos'];
function bloques(el) {
  const r = (e) => e.getBoundingClientRect();
  if (el.tagName === 'TABLE') {
    const filas = [...el.querySelectorAll('tbody tr')]; const cab = el.tHead ? r(el.tHead).height : 0;
    return filas.map((f, i) => ({ arriba: i ? r(f).top : r(el).top, abajo: r(f).bottom, cab }));
  }
  if (EN_FILAS.some((c) => el.classList.contains(c))) {
    const filas = [];
    [...el.children].forEach((h) => { const b = r(h); const f = filas.find((x) => Math.abs(x.top - b.top) < 2); if (f) f.bottom = Math.max(f.bottom, b.bottom); else filas.push({ top: b.top, bottom: b.bottom }); });
    return filas.map((f, i) => ({ arriba: i ? f.top : r(el).top, abajo: f.bottom }));
  }
  const b = r(el);
  return [{ arriba: b.top, abajo: b.bottom, parte: el.tagName === 'P', conSiguiente: /^H[2-4]$/.test(el.tagName) || el.classList.contains('zman-cap-cab') }];
}
function repartirHojas(caps = [...document.querySelectorAll('.zman-cap')]) {
  const MM = 96 / 25.4; const HOJA = (297 - 24) * MM; // alto útil de una hoja (sin los 12 mm de arriba y abajo)
  let usado = HOJA; // el índice termina su hoja
  caps.forEach((c) => {
    c.classList.remove('zman-salto', 'zman-sigue');
    const bs = [...c.children].flatMap(bloques);
    const alto = bs.length ? bs[bs.length - 1].abajo - bs[0].arriba : 0;
    const libre = HOJA - usado;
    const salto = !(alto + 14 * MM <= libre || libre >= HOJA * 0.3);
    c.classList.add(salto ? 'zman-salto' : 'zman-sigue');
    let y = salto ? 0 : usado + 14 * MM; let previo = bs[0]?.arriba ?? 0; let pegado = 0;
    bs.forEach((b) => {
      const hueco = b.arriba - previo; const h = b.abajo - b.arriba; previo = b.abajo;
      if (y + hueco + h <= HOJA) { y += hueco + h; } else if (b.parte) { y = (y + hueco + h - HOJA) % HOJA; } else { y = pegado + (b.cab || 0) + h; }
      pegado = b.conSiguiente ? (pegado + hueco + h) : 0; // un título salta con lo que le sigue
    });
    usado = y;
  });
  return caps.map((c) => c.classList.contains('zman-salto'));
}

export default function ManualMesa() {
  const [activo, setActivo] = useState(() => (typeof window !== 'undefined' && window.location.hash.slice(1)) || 'inicio');
  useEffect(() => {
    document.title = 'Manual del jugador · Modo mesa · Zazu';
    // Letra pixelada (la misma del modo retro)
    if (!document.querySelector('link[data-zman-fuentes]')) {
      const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.zmanFuentes = '1';
      l.href = 'https://fonts.googleapis.com/css2?family=VT323&family=IBM+Plex+Mono:wght@400;600&display=swap';
      document.head.appendChild(l);
    }
    const h = window.location.hash.slice(1);
    if (h) setTimeout(() => document.getElementById(h)?.scrollIntoView(), 50);
    // El capítulo que se está leyendo queda marcado en el índice
    const obs = new IntersectionObserver((en) => { const v = en.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (v) setActivo(v.target.id); }, { rootMargin: '-20% 0px -70% 0px' });
    document.querySelectorAll('.zman-cap').forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);
  const ir = (id) => { document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); history.replaceState(null, '', `#${id}`); setActivo(id); };

  // Folleto A4: la página se imprime como libro (portada, índice y cada capítulo en hoja nueva), sin la web detrás
  const imprimir = (claro) => {
    const h = document.documentElement;
    h.classList.add('zman-imp'); if (claro) h.classList.add('zman-imp-claro');
    const quitar = () => { h.classList.remove('zman-imp', 'zman-imp-claro'); window.removeEventListener('afterprint', quitar); };
    window.addEventListener('afterprint', quitar);
    // Dos cuadros para que el libro tome el ancho de la hoja antes de medir
    requestAnimationFrame(() => requestAnimationFrame(() => { repartirHojas(); setTimeout(() => window.print(), 30); }));
  };
  // El manual va directo en <body> (por encima de la web): así al imprimir solo sale el manual
  useEffect(() => { document.documentElement.classList.add('con-manual'); return () => document.documentElement.classList.remove('con-manual'); }, []);

  return createPortal(
    <div className="zman">
      <aside className="zman-indice" aria-label="Índice del manual">
        <div className="zman-portada-mini">
          <Px k={HEROES.mago} t={40} /><Px k={HEROES.guerrero} t={40} /><Px k={HEROES.picara} t={40} />
        </div>
        <h1>Manual del jugador</h1>
        <p className="zman-sub">Modo mesa · Zazu</p>
        <nav>
          {CAPITULOS.map(([id, t, k], i) => (
            <button key={id} className={activo === id ? 'is-on' : ''} onClick={() => ir(id)}>
              <Px k={k} t={24} /><span><small>{ROMANOS[i]}</small>{t}</span>
            </button>
          ))}
        </nav>
        <button className="zman-imprimir" onClick={() => imprimir(false)} title="Folleto A4: portada, índice y cada capítulo en su propia hoja">Imprimir folleto (A4)</button>
        <button className="zman-imprimir is-claro" onClick={() => imprimir(true)} title="El mismo folleto con fondo blanco">Ahorrar tinta (fondo blanco)</button>
      </aside>

      <main className="zman-libro">
        <header className="zman-portada">
          <div className="zman-portada-escena">
            {Object.values(HEROES).map((k, i) => <Px key={i} k={k} t={64} />)}
            <span className="zman-vs">VS</span>
            {[BICHOS.goblin, BICHOS.buho, BICHOS.dragon].map((k, i) => <Px key={i} k={k} t={64} />)}
          </div>
          <h1>Manual del jugador</h1>
          <p>Todo lo que necesitas para jugar en la mesa de Zazu: tu pantalla, tu turno, la del DM, las reglas que se aplican solas y los escenarios. Déjalo abierto en esta ventana mientras juegas.</p>
        </header>
        {/* Solo en el folleto impreso: el índice en su propia hoja */}
        <section className="zman-indice-imp" aria-hidden="true">
          <h2>Índice</h2>
          <ol>
            {CAPITULOS.map(([id, t, k], i) => <li key={id}><Px k={k} t={28} /><small>{ROMANOS[i]}</small><span>{t}</span></li>)}
          </ol>
        </section>

        <Capitulo id="inicio">
          <p>La mesa junta a un <b>DM</b> (quien narra y maneja a los monstruos) con sus <b>jugadores</b>. Cada uno juega desde su navegador: el DM ve todo el mapa y los secretos; cada jugador ve su personaje, sus cartas y lo que su personaje alcanza a ver. La voz va por la llamada de siempre (Discord, Meet…).</p>
          <div className="zman-dos">
            <div className="zman-caja">
              <h3><Px k={HEROES.clerigo} t={28} /> Si eres el DM</h3>
              <ol>
                <li>En el generador de cartas, abre <b>Modo mesa</b> y toca <b>Crear</b>. La mesa táctica está en desarrollo: si tu cuenta no la tiene liberada, el botón dice <b>Probar la demo</b> (30 minutos, hasta 4 jugadores, 2 por día).</li>
                <li>Copia el <b>código</b> de 6 letras (o la invitación) y pásalo a tu grupo.</li>
                <li>Carga una campaña o dibuja tu mapa con <b>Editar mapa</b>.</li>
              </ol>
            </div>
            <div className="zman-caja">
              <h3><Px k={HEROES.picara} t={28} /> Si eres jugador</h3>
              <ol>
                <li>Elige tu personaje (uno tuyo o un <b>pregenerado</b>).</li>
                <li>Toca <b>Mesa</b>, escribe el código y entra.</li>
                <li>Espera a que el DM te ponga en el mapa, o arrastra tu ficha desde «Sin ubicar».</li>
              </ol>
            </div>
          </div>
          <p>¿No hay DM? En el <b>modo narrativo</b> una IA hace de DM y todos juegan: está en su propio capítulo.</p>
          <Dialogo>Para jugar en mesa hace falta una cuenta: así cada uno ve solo lo suyo. Si te sales, «Volver a la mesa» te devuelve al mismo lugar.</Dialogo>
          <h3 className="zman-h3">Lo que necesitas</h3>
          <ul className="zman-lista">
            <li><b>Un navegador al día</b> (Chrome, Edge, Firefox o Safari) en computadora, tablet o celular. En computadora se juega más cómodo: el mapa, tu mazo y la crónica caben a la vez.</li>
            <li><b>Una llamada de voz</b> aparte. La mesa no transmite voz: así cada grupo usa la que ya tiene.</li>
            <li><b>Un personaje.</b> Si es tu primera vez, elige un <b>pregenerado</b>: ya viene armado, con sus cartas y su dibujo, y lo puedes cambiar después.</li>
            <li><b>Dados de verdad</b> (opcional): si te gustan, tíralos y escribe el resultado en «Dados».</li>
          </ul>
          <h3 className="zman-h3">Tu primera sesión en cinco minutos</h3>
          <ol className="zman-pasos">
            <li>Lee este capítulo y el de <b>Tu pantalla de jugador</b>. Con eso ya puedes moverte y tirar.</li>
            <li>Mira tus cartas antes de entrar: en <b>Modo mazo</b> las lees tranquilo. «Detalles» trae la regla completa de las que la tienen.</li>
            <li>En combate, lee <b>Tu turno en combate</b> y <b>Las acciones</b>. Lo demás se aprende jugando.</li>
            <li>Si te pierdes, pregunta. Nadie nació sabiendo qué es una salvación de Constitución.</li>
          </ol>
          <AvisoSabio tema="la mesa y los planes del Taller" />
        </Capitulo>

        <Capitulo id="jugador">
          <p>La pantalla tiene tres partes. Cada una se abre y se cierra con los íconos de los bordes, y en el celular se apilan.</p>
          <div className="zman-tres">
            <div className="zman-caja"><h3>Izquierda</h3><p><b>Mis cartas</b> (tu mano en lista), <b>El grupo</b> (los demás y su vida), <b>La escena</b>, <b>Crónica</b> (todo lo que pasó), <b>Dados</b> y <b>Mis notas</b>.</p></div>
            <div className="zman-caja"><h3>Centro</h3><p>El <b>mapa</b>: casillas de 5 pies, puertas, muebles, luz y niebla. Arriba, la barra de turnos en combate.</p></div>
            <div className="zman-caja"><h3>Derecha</h3><p>Tu <b>mazo</b>: vida y concentración, armadura e iniciativa, estados, recursos, descansos y tu Baúl.</p></div>
          </div>
          <h3 className="zman-h3">Moverte</h3>
          <div className="zman-ilus"><MiniMapa variante="mover" /></div>
          <p>Arrastra tu ficha a otra casilla. Mientras arrastras ves el camino y cuántos pies cuesta; en combate también cuánto te queda y si alguien te haría un <b>ataque de oportunidad</b> al alejarte. Las puertas se abren con un toque si estás al lado; las escaleras y pasos marcados con «→» llevan a otro nivel del mapa.</p>
          <h3 className="zman-h3">Lo que te llega</h3>
          <ul className="zman-lista">
            <li><b>Avisos</b> arriba de la pantalla: una tirada que te piden, daño, una trampa que notaste con tu Percepción pasiva.</li>
            <li><b>Notas del DM</b>: cartas, mapas o imágenes que te muestra; quedan en «Mis notas».</li>
            <li><b>Misiones</b> del grupo en «Mis notas», y al volver de una pausa, <b>«En la sesión anterior…»</b> con el resumen.</li>
            <li><b>Experiencia y botín</b> al terminar un combate: van directo a tu Baúl, y te avisa si ya puedes subir de nivel.</li>
          </ul>
          <Dialogo k={HEROES.picara} nombre="Nyx">¿Algo te incomoda en la historia? Toca la <b>Carta X</b> del borde: el DM recibe un aviso sin tu nombre.</Dialogo>
        </Capitulo>

        <CapMazo />

        <CapMapa />

        <Capitulo id="turno">
          <div className="zman-ilus"><MiniMapa variante="combate" /></div>
          <p>Cuando el DM empieza un combate, cada jugador tira su <b>iniciativa</b> (te aparece la tirada con tu bonificador). La barra de turnos muestra el orden; cuando te toca, se ilumina tu ficha y suena un aviso.</p>
          <div className="zman-econ">
            <div><b>Acción</b><span>Atacar, lanzar un conjuro, Esquivar, Destrabarse, Ayudar, Esconderse…</span></div>
            <div><b>Acción adicional</b><span>Solo si una carta lo dice (un conjuro, un rasgo).</span></div>
            <div><b>Reacción</b><span>Una por ronda, aunque no sea tu turno (ataque de oportunidad, Escudo).</span></div>
            <div><b>Movimiento</b><span>Hasta tu velocidad, repartido antes y después de actuar.</span></div>
          </div>
          <p>Para atacar, toca la carta del arma o el conjuro y luego al objetivo en el mapa: la mesa mide la distancia, calcula la cobertura y te deja tirar. Lo que ya gastaste queda marcado y, al pasar el turno, se repone. Toca <b>Terminar turno</b> cuando acabes.</p>
          <Dialogo k={HEROES.guerrero} nombre="Brakka">Si caes a 0 PG, en tu turno te toca la <b>salvación contra muerte</b>: tres éxitos y te estabilizas, tres fallos y… mejor que te curen antes.</Dialogo>
        </Capitulo>

        <CapAcciones />

        <CapEjemplo />

        <CapTiradas />

        <Capitulo id="cartas">
          <p>En la mesa tu mazo vive a los costados del mapa: a la izquierda <b>Mis cartas</b> (todas, con filtros) y a la derecha tu personaje en cuatro secciones: <b>Héroe</b>, <b>Combate</b>, <b>Magia</b> y <b>Equipo</b>.</p>
          <h3 className="zman-h3">Agarrar cartas: tu mano</h3>
          <ol className="zman-pasos">
            <li>Pulsa <b>Agarrar cartas</b> al pie del mapa: tu mano se abre en abanico, como en un juego de cartas.</li>
            <li>Pasa el mouse (o el dedo) para levantar una. Las que <b>puedes jugar ahora brillan</b>: tienen usos, te queda la acción que piden y cumples sus requisitos. En retro, parpadean.</li>
            <li>Si hay muchas, a los lados quedan los tipos (Todas, Trucos, Conjuros, Armas…) para filtrar la mano.</li>
            <li>Toca una carta para abrirla <b>grande</b> en el centro del mapa. <b>Soltar cartas</b> cierra la mano.</li>
          </ol>
          <h3 className="zman-h3">Jugar una carta, paso a paso</h3>
          <table className="zman-tabla">
            <thead><tr><th>Si la carta…</th><th>Qué pasa al jugarla</th></tr></thead>
            <tbody>
              <tr><td>Apunta a alguien (un ataque, un conjuro de ataque o de salvación)</td><td><b>Declaras</b>: eliges el objetivo en el mapa o en la lista. Todos ven una flecha de ti a él. Después tiras; la mesa suma tu bonificador, la cobertura y la ventaja o desventaja que corresponda.</td></tr>
              <tr><td>Tiene un área (Bola de Fuego, Manos Ardientes, un aliento)</td><td>La plantilla aparece en el mapa: la mueves y haces clic para fijarla. Todos la ven antes de que caiga; la tirada va contra todos los de dentro.</td></tr>
              <tr><td>No apunta (Furia, Esquivar, un conjuro sobre ti)</td><td><b>Usar</b>: gasta su parte del turno y su uso, queda en la crónica y, si es una activación, el efecto se te pone encima.</td></tr>
              <tr><td>Ayuda a otro (Bendición, Inspiración Bárdica, Orientación, curar)</td><td>Eliges al aliado y le llega a su mazo: un dado para su próxima tirada o los PG directo.</td></tr>
              <tr><td>Es una reacción (⟲)</td><td>Se juega fuera de tu turno. Cuando te atacan, te sale una ventana con tus reacciones (Escudo, por ejemplo) antes de recibir el golpe.</td></tr>
              <tr><td>Es pasiva</td><td>No se juega: ya está sumada a tus números. La tienes para leerla y recordarla.</td></tr>
            </tbody>
          </table>
          <Dialogo k={HEROES.picara} nombre="Nyx">Truco de veterana: antes de tu turno, agarra las cartas. Si brilla, se puede. Si no brilla, mírala: te dice qué le falta.</Dialogo>
          <h3 className="zman-h3">Tu turno con cartas</h3>
          <ul className="zman-lista">
            <li>Arriba de tu panel ves lo que te queda: <b>acción</b>, <b>acción adicional</b>, <b>reacción</b> y <b>movimiento</b>. Cada carta jugada gasta lo suyo.</li>
            <li>Las cartas que cuestan algo que ya gastaste dejan de brillar hasta tu próximo turno.</li>
            <li><b>Concentración</b>: solo un conjuro a la vez. Si lanzas otro, la mesa te pregunta antes de soltar el anterior. Si te golpean, te pide la salvación de CON.</li>
            <li><b>Marcas</b> (Maleficio, Marca del Cazador): dejan marcado al objetivo y su dado se suma solo cuando lo golpeas.</li>
            <li><b>Terminar turno</b> está al pie del mapa, junto a la mano.</li>
          </ul>
          <h3 className="zman-h3">Las secciones de tu panel</h3>
          <table className="zman-tabla">
            <thead><tr><th>Sección</th><th>Pestañas</th></tr></thead>
            <tbody>
              <tr><td><b>Héroe</b></td><td>Vida y defensa (PG, temporales, CA, Daño/Curar, Dados de Golpe) · Salvaciones y descansos · Efectos y estados.</td></tr>
              <tr><td><b>Combate</b></td><td>Tus tiradas (cada ataque listo para tirar) · Reacciones · Siempre activo (resistencias, ventajas fijas).</td></tr>
              <tr><td><b>Magia</b></td><td>Libro de hechizos (un bloque por nivel con sus espacios y sus conjuros) · Arcanos y recursos (usos por descanso y reservas).</td></tr>
              <tr><td><b>Equipo</b></td><td>Baúl (monedas, objetos, experiencia y subir de nivel) · Utilidades (lo que se usa sin tirar dados).</td></tr>
            </tbody>
          </table>
          <div className="zman-dados">
            {['d4', 'd6', 'd8', 'd10', 'd12', 'd20'].map((d) => <span key={d}>{d}</span>)}
          </div>
          <p>En <b>Dados</b> tiras lo que quieras, con <b>ventaja</b> (dos d20, el mayor) o <b>desventaja</b> (el menor). Las tiradas que pide el DM aparecen solas con tu bonificador.</p>
          <p><b>Descanso corto</b>: gastas Dados de Golpe para curarte y recuperas lo que vuelve en corto. <b>Descanso largo</b>: vida completa, espacios de conjuro y casi todo lo demás; aquí también preparas conjuros si tu clase lo hace. Cuando el DM declara un descanso para todo el grupo, a cada uno se le abre su panel de vida.</p>
        </Capitulo>

        <CapTrampas />

        <CapBestiario />

        <Capitulo id="dm">
          <p>El DM ve lo mismo que los jugadores y además lo oculto: monstruos escondidos, trampas, puertas secretas, notas y tiradas privadas. Su menú tiene tres grupos.</p>
          <div className="zman-tres">
            <div className="zman-caja"><h3>Mesa</h3><p><b>Fichas</b> en la escena (NPC, monstruos, el bestiario con 330 criaturas del SRD), <b>Escena</b> (campaña, escenas, terminar la sesión), <b>Rol</b> (pruebas, encuentros aleatorios, misiones, mostrar notas) y <b>Notas</b>.</p></div>
            <div className="zman-caja"><h3>Combate</h3><p>Iniciativa, salud que ven los jugadores, «el lugar también pelea» (guarida), <b>dados</b> y <b>crónica</b>. Aparte, <b>Recompensas</b>: el botín y la experiencia se reparten cuando el combate termina.</p></div>
            <div className="zman-caja"><h3>Mapa</h3><p><b>Editar mapa</b> (salas, puertas, muebles, trampas, niveles) y <b>Luz, visión y movimiento</b> (hora del día, niebla, visión del grupo, diagonales). Coberturas y flanqueo están en Combate.</p></div>
          </div>
          <div className="zman-galeria">
            {Object.entries(BICHOS).map(([n, k]) => <figure key={n}><Px k={k} t={48} /><figcaption>{n}</figcaption></figure>)}
          </div>
          <h3 className="zman-h3">Lo que la mesa hace por el DM</h3>
          <ul className="zman-lista">
            <li><b>Armador de encuentros</b> con la dificultad de 2024 según tu grupo, y <b>encuentros aleatorios</b> por zona (1 en d6, luego d20) que se ponen con un toque.</li>
            <li><b>Turnos</b>: legendarias entre turnos, acciones de guarida en la iniciativa 20, recargas, duraciones que bajan solas y salvaciones al final del turno.</li>
            <li><b>Conjuros de NPC</b> con sus espacios y concentración; <b>Percepción pasiva</b> que descubre trampas cerca del grupo.</li>
            <li><b>Rol</b>: pide una prueba a uno o a todos, o una <b>grupal</b> (pasan si la mitad lo logra); muestra cartas o mapas; lleva el <b>diario de misiones</b>.</li>
            <li><b>Terminar sesión</b>: guarda «Sesión N» con lo que pasó; la mesa sigue abierta para la próxima. <b>Cerrar mesa</b> la cierra para siempre.</li>
          </ul>
          <h3 className="zman-h3">Durante la partida, sin abrir el editor</h3>
          <table className="zman-tabla">
            <thead><tr><th>Quieres…</th><th>Haz esto</th></tr></thead>
            <tbody>
              <tr><td>Que el lugar «pelee»</td><td><b>Combate → El lugar también pelea</b>: escribe lo que hace la guarida (o usa un ejemplo) y la mesa te lo recuerda en la iniciativa 20.</td></tr>
              <tr><td>Abrir un hueco en una pared o el piso</td><td>Clic derecho → <b>Romper</b>. Sube la alerta en 1. El agujero del piso puede llevar al nivel de abajo.</td></tr>
              <tr><td>Esconder algo para que lo encuentren</td><td>Clic derecho → <b>Poner una pista aquí…</b> Cuando alguien investiga cerca, su tarjeta te muestra la pista y el botón para dársela.</td></tr>
              <tr><td>Premiar al grupo</td><td><b>Recompensas</b>: experiencia y botín para todos o para uno. Llegan al Baúl de cada jugador.</td></tr>
              <tr><td>Mostrar algo</td><td><b>Rol → Mostrar</b>: una carta, un mapa o una imagen. Queda en «Mis notas» de los jugadores.</td></tr>
              <tr><td>Pedir una tirada en secreto</td><td><b>Rol → Pedir prueba</b>, oculta: el jugador tira y solo tú ves el número.</td></tr>
            </tbody>
          </table>
          <Dialogo k={HEROES.clerigo} nombre="Aldric">Lo que escribas en una campaña tuya (escenas, mapas, misiones, la zona de cada escena) se guarda con «Guardar campaña», y puedes publicarla para otros DM.</Dialogo>
        </Capitulo>

        <CapCreativo />

        <CapNarrativo />

        <Capitulo id="reglas">
          <p>La mesa sigue las reglas de D&D 2024 (SRD 5.2.1). Lo de abajo es un resumen; el DM siempre tiene la última palabra.</p>
          <div className="zman-reglas">
            <div><h4>Ataque</h4><p>d20 + bonificador contra la <b>CA</b>. Un 20 natural es crítico (dados de daño dobles); un 1 natural falla.</p></div>
            <div><h4>Salvación</h4><p>d20 + la característica que pide el efecto, contra la <b>CD</b> de quien lo lanza.</p></div>
            <div><h4>Ventaja</h4><p>Dos d20 y te quedas con el mayor; con desventaja, el menor. No se acumulan.</p></div>
            <div><h4>Cobertura</h4><p>Media: +2 a la CA y a DES. Tres cuartos: +5. Total: no se puede apuntar. La mesa la mide con los muros y muebles.</p></div>
            <div><h4>Movimiento</h4><p>Cada casilla son 5 pies. El terreno difícil cuesta el doble. Las diagonales cuestan según lo que elija el DM.</p></div>
            <div><h4>Oportunidad</h4><p>Salir del alcance de un enemigo le da un ataque como reacción, salvo que te destrabes.</p></div>
            <div><h4>Concentración</h4><p>Un solo conjuro a la vez. Al recibir daño: salvación de CON contra 10 o la mitad del daño (lo mayor).</p></div>
            <div><h4>Percepción pasiva</h4><p>10 + tu bonificador de Percepción. Si alcanza la CD, notas trampas y secretos a 2 casillas.</p></div>
            <div><h4>Luz</h4><p>De noche o bajo tierra solo ves lo iluminado, salvo con visión en la oscuridad. Antorchas y fogatas dan luz.</p></div>
            <div><h4>Estados</h4><p>Apresado, aturdido, cegado, derribado, envenenado, asustado, invisible, paralizado… cada uno con su ícono y su efecto.</p></div>
          </div>
          <h3 className="zman-h3">Otras reglas que salen seguido</h3>
          <table className="zman-tabla">
            <thead><tr><th>Regla</th><th>Cómo funciona</th></tr></thead>
            <tbody>{REGLAS_EXTRA.map(([n, t]) => <tr key={n}><td><b>{n}</b></td><td>{t}</td></tr>)}</tbody>
          </table>
          <h3 className="zman-h3">Descansos</h3>
          <div className="zman-dos">
            <div className="zman-caja"><h3>Descanso corto</h3><p>Una hora tranquila. Gastas Dados de Golpe (cada uno cura su dado + tu CON) y vuelven los usos «corto»: Segundo Aliento, los pactos del brujo, Canalizar Divinidad…</p></div>
            <div className="zman-caja"><h3>Descanso largo</h3><p>Ocho horas, una vez al día. Recuperas todos los PG, todos los espacios de conjuro, la mitad de tus Dados de Golpe… y casi todo lo demás. Si lo interrumpe un combate de más de una hora, hay que empezarlo de nuevo.</p></div>
          </div>
          <h3 className="zman-h3">Caer a 0 puntos de golpe</h3>
          <ol className="zman-pasos">
            <li>Quedas <b>Inconsciente</b>. Si el daño que sobra iguala o supera tus PG máximos, mueres al instante.</li>
            <li>En cada turno tuyo haces una <b>salvación contra muerte</b> (d20, sin modificadores): 10 o más es un éxito. Un 20 natural te devuelve 1 PG; un 1 natural cuenta como dos fallos.</li>
            <li>Tres éxitos: quedas estable (inconsciente, pero ya no tiras). Tres fallos: mueres.</li>
            <li>Si te dañan a 0 PG, cuenta como un fallo (dos si es un crítico).</li>
            <li>Cualquier curación te levanta con esos PG. La mesa reinicia las salvaciones sola.</li>
          </ol>
        </Capitulo>

        <CapEstados />

        <Capitulo id="escenarios">
          <p>El mapa se arma con salas, muros, agua y cubierta de barco, y con objetos que importan en combate:</p>
          <div className="zman-objetos">
            {['cofre', 'barril', 'mesa', 'trono', 'chimenea', 'estante', 'cama', 'alfombra', 'faro', 'almena', 'balista', 'armadura', 'clavicordio', 'obelisco', 'totem', 'camastro'].filter((k) => OBJETOS[k]).map((k) => (
              <figure key={k}><span className="zman-objeto-dibujo"><PxObj k={k} /></span><figcaption>{OBJETOS[k].nombre}<small>{OBJETOS[k].cobertura === 'media' ? 'cobertura media' : OBJETOS[k].cobertura === 'tres' ? 'tres cuartos' : 'sin cobertura'}{OBJETOS[k].paso === 'dificil' ? ' · terreno difícil' : OBJETOS[k].paso === 'bloquea' ? ' · bloquea el paso' : ''}</small></figcaption></figure>
            ))}
          </div>
          <div className="zman-ilus"><MiniMapa variante="noche" /></div>
          <p>Las <b>trampas</b> y <b>puertas secretas</b> no se ven hasta descubrirlas. De <b>noche</b> el mapa se oscurece y solo ves lo que alumbran las luces o tu visión.</p>
          <h3 className="zman-h3">Campañas listas para jugar</h3>
          <div className="zman-campanas">
            {CAMPANAS.map((c) => (
              <article key={c.id}>
                <b>{c.titulo}</b>
                <small>{c.subtitulo}</small>
                <span>{c.escenas?.length || 0} escena{c.escenas?.length === 1 ? '' : 's'}</span>
              </article>
            ))}
          </div>
        </Capitulo>

        <CapConvivencia />

        <Capitulo id="retro">
          <p>El botón con forma de monitor cambia entre <b>Normal</b>, <b>Retro</b> (pantalla verde clara) y <b>Retro oscuro</b>. Es tu preferencia: se guarda en tu cuenta y no cambia lo que ven los demás.</p>
          <ul className="zman-lista">
            <li>Menús reducidos: <b>Cartas, Grupo y Diario</b> para el jugador; <b>Mesa, Combate y Mapa</b> para el DM.</li>
            <li>Una tira arriba con tu vida, CA y lo que te queda del turno, y una cuadrícula de 9 acciones.</li>
            <li><b>Sonidos de 8 bits</b> en todos los modos (botón del parlante para silenciarlos): dados, tu turno, ataques que entran o fallan, críticos, curas, puertas, subir de nivel.</li>
          </ul>
          <h3 className="zman-h3">Qué significa cada sonido</h3>
          <table className="zman-tabla is-compacta">
            <thead><tr><th>Suena…</th><th>Cuando…</th></tr></thead>
            <tbody>
              <tr><td>Traqueteo y dos notas</td><td>Se tiran dados.</td></tr>
              <tr><td>Dos notas que suben</td><td>Empieza tu turno.</td></tr>
              <tr><td>Un tajo rápido</td><td>Alguien ataca.</td></tr>
              <tr><td>Un golpe grave</td><td>El ataque entra. Si es crítico, el golpe es más fuerte y termina con un brillo agudo.</td></tr>
              <tr><td>Una nota que cae</td><td>El ataque falla.</td></tr>
              <tr><td>Cuatro notas que suben</td><td>Te curan. Si la melodía es más larga y vuelve a subir, subiste de nivel.</td></tr>
              <tr><td>Cuatro notas que bajan</td><td>Alguien cae.</td></tr>
              <tr><td>Un crujido grave</td><td>Se abre o se cierra una puerta.</td></tr>
              <tr><td>Dos notas agudas</td><td>Una señal de un compañero en el mapa.</td></tr>
              <tr><td>Un barrido brillante</td><td>Aparece una ilusión.</td></tr>
            </tbody>
          </table>
          <div className="zman-retro-muestra"><Px k={HEROES.mago} t={56} /><Px k={BICHOS.fantasma} t={56} /><Px k={BICHOS.lobo} t={56} /></div>
        </Capitulo>

        <Capitulo id="musica">
          <p>La mesa tiene música de 8 bits que se arma en tu navegador: no son grabaciones ni gasta datos. Cada uno la oye en su equipo y elige su volumen con el botón <b>Música</b> de la barra (o la apaga). Si no suena, toca la pantalla una vez: el navegador lo pide.</p>
          <h3 className="zman-h3">Qué suena en la mesa</h3>
          <ol className="zman-pasos">
            <li>Si el DM la apagó para todos, nada.</li>
            <li>En combate, el tema que el DM eligió en <b>En combate</b>. Si no eligió, <b>Combate</b>, o <b>Combate contra un jefe</b> si pelea un jefe.</li>
            <li>Fuera de combate, el tema que el DM fijó <b>Para toda la mesa</b>.</li>
            <li>Si no, el tema del lugar (lo elige quien hizo el mapa) o, automático, el de su ambiente: bosque, taberna, cripta, puerto… De noche, al aire libre, la <b>Noche</b>.</li>
          </ol>
          <p>Encima de la música suenan golpes cortos: la fanfarria de victoria o la derrota al terminar un combate, las trompetas al entrar a un salón del trono, el turno de la guarida, y el 20 y el 1 naturales en los ataques.</p>
          <div className="zman-dos">
            <div className="zman-caja">
              <h3><Px k={BICHOS.dragon} t={28} /> Leyendas · ópera</h3>
              <p>Temas con coro, timbales y una voz solista para el <b>enemigo legendario</b> o el momento que decide la campaña: <i>El último en pie</i>, <i>La última defensa</i>, <i>El golpe que parte el mundo</i>, <i>El ascenso del caído</i>, <i>Coro del Abismo</i>, <i>El trono del liche</i>… El DM los elige en <b>Música › En combate</b> antes de la pelea; al terminarla vuelve la música del lugar.</p>
            </div>
            <div className="zman-caja">
              <h3><Px k={HEROES.barda} t={28} /> Fuera de la mesa: Mundo</h3>
              <p>En el modo mazo, la sección <b>Mundo</b> tiene toda la discografía para ambientar en casa: búscala por nombre, ritmo, estilo, clase o ambiente. Cada tema trae variaciones (tranquila, oscura, viva, con lluvia, con tormenta…), y hay atajos a las Leyendas y a la música de Meánbhith. Debajo están los golpes y los efectos de sonido.</p>
            </div>
          </div>
          <h3 className="zman-h3">Gratis y con pago</h3>
          <table className="zman-tabla">
            <thead><tr><th>Dónde</th><th>Qué suena</th></tr></thead>
            <tbody>
              <tr><td>En una mesa</td><td><b>Todo</b>, para todos los que juegan, aunque su cuenta sea gratis.</td></tr>
              <tr><td>En Mundo, cuenta gratis</td><td>Los 17 temas básicos (pueblo, taberna, bosque, noche, de viaje, campamento, cripta, Infraoscuridad, castillo, puerto, templo, combate, jefe, sigilo, heroico, lamento, descanso). Los demás suenan como su básico más parecido.</td></tr>
              <tr><td>En Mundo, con algo del Taller</td><td>Todo, con horas del modo narrativo o el pase del mes vigentes, lugares extra o un pase de extras.</td></tr>
              <tr><td>Prueba gratis</td><td>Toda la discografía por 7 días, una vez por cuenta: el botón está en Mundo y en <b>Planes</b>.</td></tr>
            </tbody>
          </table>
        </Capitulo>

        <Capitulo id="glosario">
          <dl className="zman-glosario">
            <dt>CA</dt><dd>Clase de Armadura: lo que hay que igualar o superar para pegarte.</dd>
            <dt>CD</dt><dd>Clase de Dificultad de una prueba o salvación.</dd>
            <dt>PG</dt><dd>Puntos de golpe. A 0 caes inconsciente.</dd>
            <dt>VD</dt><dd>Valor de desafío de un monstruo.</dd>
            <dt>PX</dt><dd>Puntos de experiencia: los reparte el DM al terminar un combate (y en el modo narrativo, al cumplir un hito).</dd>
            <dt>AdO</dt><dd>Ataque de oportunidad.</dd>
            <dt>DM</dt><dd>Quien dirige la partida.</dd>
            <dt>Acción adicional</dt><dd>Una segunda cosa rápida en tu turno, solo si una carta te la da.</dd>
            <dt>Reacción</dt><dd>Algo que haces fuera de tu turno cuando pasa algo; una por ronda.</dd>
            <dt>Concentración</dt><dd>Mantener un conjuro que dura. Solo uno a la vez; se pierde con daño si fallas la salvación de CON.</dd>
            <dt>Competencia</dt><dd>Saber usar algo: sumas tu bonificador por competencia (de +2 a +6 según tu nivel).</dd>
            <dt>Pericia</dt><dd>Competencia doble en una habilidad.</dd>
            <dt>Prueba d20</dt><dd>Cualquier ataque, salvación o prueba de característica: lo que se tira con un d20.</dd>
            <dt>Dado de Golpe</dt><dd>El dado de tu clase que gastas en un descanso corto para curarte.</dd>
            <dt>Espacio de conjuro</dt><dd>La «carga» que gastas para lanzar un conjuro de nivel 1 o más.</dd>
            <dt>Truco</dt><dd>Conjuro de nivel 0: no gasta espacios.</dd>
            <dt>Maestría</dt><dd>Un efecto extra de un arma (Derribar, Empujar, Mella, Ralentizar…) para las clases que la tienen.</dd>
            <dt>Resistencia</dt><dd>Recibes la mitad de ese tipo de daño. <b>Vulnerabilidad</b>: el doble. <b>Inmunidad</b>: nada.</dd>
            <dt>Temporales</dt><dd>Puntos de golpe extra que se gastan primero y no se acumulan.</dd>
            <dt>Alerta</dt><dd>Las estrellas de arriba del mapa: cuánto ruido hizo el grupo.</dd>
            <dt>Crónica</dt><dd>El registro de todo lo que pasó en la mesa: tiradas, daño, decisiones del DM.</dd>
            <dt>Pista</dt><dd>Algo que el DM dejó en una casilla para que el grupo lo encuentre al investigar u observar.</dd>
            <dt>Modo narrativo</dt><dd>Partida en la que una IA hace de DM. La paga la cuenta de quien la creó.</dd>
            <dt>Versión narrativa</dt><dd>La copia de tu personaje que juega en el modo narrativo y guarda lo que gana ahí.</dd>
            <dt>Hito</dt><dd>Un paso de la trama secreta del DM. Al cumplirlo, el grupo gana experiencia.</dd>
            <dt>Llevar la mesa</dt><dd>En el modo narrativo, el navegador que llama al DM y arma las escenas: el de quien creó la partida, o el de otro jugador si no está.</dd>
            <dt>Leyendas</dt><dd>Temas de música tipo ópera para enemigos legendarios. El DM los pone en <b>Música › En combate</b>.</dd>
            <dt>Funciones de pago</dt><dd>El modo narrativo con DM, la música completa fuera de las mesas, el armado automático (después de los 2 gratis del día), la impresión de mapas en A3, A2 y alta calidad, el pixel art y los lugares extra se abren con los planes del Taller. Para cualquier consulta, escribe al <b>Sabio de la página</b>.</dd>
            <dt>Imprimir mapas</dt><dd>En <b>Editar mapa › Imprimir mapa</b> (o en las herramientas del DM): casillas de 2, 2,54 o 3 cm en A4, A3 o A2, partido en hojas con un índice si no entra en una. Gratis en A4 con la casilla estándar, nítido y sin marca; A3, A2, los otros tamaños, la versión del DM y las fichas para recortar, con el pase del mes o un token de mapa. Imprime siempre al 100 % (tamaño real).</dd>
            <dt>Armar automático</dt><dd>Cada cuenta tiene 2 gratis por día; con el pase del mes, sin límite. En <b>Mis personajes</b> o en el primer paso del editor: eliges especie y clase y el Taller arma un personaje de nivel 1 completo con las reglas 2024. Después lo cambias como quieras.</dd>
            <dt>Personaje prestado</dt><dd>Una copia que te presta el club por 7 días: lo juegas y lo subes de nivel, pero su especie, clase y trasfondo no cambian. Al vencer se borra; antes puedes quedártelo con <b>Quedármelo</b> (menú ⋯) si tienes un lugar libre.</dd>
            <dt>Grupo separado</dt><dd>Cuando una parte del grupo va a otro lugar: cada parte tiene su mapa y el DM narra a cada una.</dd>
            <dt>Escenario</dt><dd>Un capítulo de la campaña. Cada uno tiene sus <b>lugares</b> (los mapas).</dd>
          </dl>
          <h3 className="zman-h3">Atajos del editor de mapas</h3>
          <p><Tecla>Ctrl</Tecla> + <Tecla>Z</Tecla> deshace · <Tecla>R</Tecla> gira el mueble elegido · <Tecla>Supr</Tecla> lo quita · <Tecla>Ctrl</Tecla> o <Tecla>Mayús</Tecla> al tocar fichas elige varias.</p>
          <h3 className="zman-h3">Atajos del mapa</h3>
          <p>Clic derecho en una casilla abre su menú (señales, investigar, romper, pistas) · <Tecla>Alt</Tecla> + clic marca «¡Miren aquí!» · la rueda del mouse acerca y aleja · arrastrar el fondo mueve el mapa.</p>
          <Dialogo>¡Eso es todo! Si algo no queda claro, pregúntale a tu DM… o tira un d20 y que decida el destino.</Dialogo>
          <footer className="zman-pie">Reglas resumidas del SRD 5.2.1 de Wizards of the Coast (CC-BY-4.0), con palabras propias. Pixel art de Zazu.</footer>
        </Capitulo>
      </main>
    </div>,
    document.body,
  );
}

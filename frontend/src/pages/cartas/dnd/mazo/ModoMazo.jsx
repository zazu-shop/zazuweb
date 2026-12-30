// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\mazo\ModoMazo.jsx
import { cloneElement, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Carta, { Brillo, SELLO_CLASE } from '../../comun/componentes/Carta';
import { alcanceDe } from '../datos/dndAlcance';
import PrepararConjuros from './PrepararConjuros';
import Dados, { CaraDado, IconoDado, leerTirada, leerGolpe } from '../../comun/componentes/Dados';
import { golpeMusica } from '../../comun/retro/musica8bit';
import { ESTADOS, estadosDisponibles, efectosActivos, sumarADano, usaFuerza, tinteEstado } from '../reglas/estadosMazo';
import SaberArcano, { daSaber } from './SaberArcano';
import PanelConc, { tiempoRondas } from './PanelConc';
import Pruebas from './Pruebas';
import AccionesComunes from './AccionesComunes';
import Baul from './Baul';
import SeccionMesa, { CtxSecciones } from './SeccionMesa';
import { recuperacionDe, adivinacionExperta, recuperables, puedeRecuperar } from '../reglas/recuperarEspacios';
import { CONDICIONES, ajustarTirada, textoCansancio } from '../reglas/condiciones';
import { reservasDe, costeDe, recargaDe, conversionesDe, alTirarIniciativa, nombreReserva, PUNTOS_POR_ESPACIO } from '../reglas/recursos';
import IconoEstado from './IconoEstado';
import { PROPIOS, leerEstado, guardarEstado, guardarEstadoYa, guardarEnNube, subirNubeYa } from './estadoPartida';
import Sigil from '../../../../components/Sigil';
import { emitir, escuchar, ultimo } from '../../mesa/busMesa';
import { alcanceCarta, modoAtaque, costeDe as costeTurno, NOMBRE_COSTE, ataquesPorAccionPj, apoyoDe, esCuracionPorPuntos } from '../../mesa/reglasCombate';
import { pedirTexto } from '../../mesa/dialogoMesa';
import { areaDeCarta } from '../../mesa/areasMesa';
import { alNivel, buffDeConjuro, tiradaExtraDe, ALLANZAR_PHB } from '../reglas/alLanzar';
import { escalarTirada, escalaDe } from '../reglas/escalaConjuros';
import { contadorDe } from '../reglas/contadores';
import { tirarDados } from '../../mesa/reglasMesa';
import { companeroDe } from '../reglas/companeros';
import { PanelCompaneros, ElegirCompanero } from './Companeros';
import Mundo from './Mundo';
import { musicaLibre } from '../../comun/retro/musica8bit';
import '../../comun/estilos/11-mesa.css';
import '../../comun/estilos/13-rpg.css';
import '../../comun/estilos/12-retro.css';
import BotonRetro from '../../comun/retro/BotonRetro';
import CartaRetro from '../../comun/retro/CartaRetro';
import { SpriteSvg, spriteDeFicha, haySprite } from '../../mesa/sprites';
import { ICONO_CLASE } from '../../mesa/npdGenericos';
import { useRetro, leerRetro } from '../../comun/retro/retro';
import { sonar } from '../../comun/retro/sonidos8bit';
import { usePixelArte } from '../../comun/retro/pixelArte';
import IconoPixel from '../../comun/componentes/IconoPixel';

import { baulVacio, nivelPorXp, XP_NIVEL, completarSintonias } from '../reglas/baul';
import { sumarAlBaul, textoBotin, comprarEnBaul, venderDeBaul } from '../../mesa/botin';

// En la mesa, cada bloque del personaje tiene su ícono en la barra derecha (como el panel lateral de Chrome)
// Retrato del personaje en pixel art de colores (su imagen, en bloques); mientras se calcula, la imagen tal cual
function RetratoPixel({ src }) {
  const px = usePixelArte(src ? { img: src } : null, 'color', [56, 56]);
  return <img className={px ? 'zm-portrait-pixel' : ''} src={px || src} alt="" />;
}

const PESTANAS_MESA = [
  { k: 'vida', t: 'Vida y defensa', ids: ['vida', 'defensa'], d: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z' },
  { k: 'efectos', t: 'Efectos y estados', ids: ['recibidos', 'efectos'], d: 'M12 3l2.2 5.6L20 9l-4.5 3.8L17 19l-5-3.2L7 19l1.5-6.2L4 9l5.8-.4z' },
  { k: 'companeros', t: 'Compañeros', ids: ['companeros'], d: 'M7 14c-2 0-3-1.5-3-3s1-3 3-3 3 1.5 3 3M17 14c2 0 3-1.5 3-3s-1-3-3-3-3 1.5-3 3M8 20c0-2.5 1.8-5 4-5s4 2.5 4 5M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5' },
  { k: 'reacciones', t: 'Reacciones', ids: ['reacciones'], d: 'M13 3L5 14h6l-1 7 8-11h-6z' },
  { k: 'pruebas', t: 'Salvaciones y descansos', ids: ['pruebas', 'descansos'], d: 'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6zM9 12l2 2 4-4' },
  { k: 'siempre', t: 'Siempre activo', ids: ['siempre'], d: 'M7 12a3 3 0 1 1 5-2.2L12 12l0 2.2A3 3 0 1 1 7 12zM17 12a3 3 0 1 0-5-2.2M17 12a3 3 0 1 1-5 2.2' },
  { k: 'tiradas', t: 'Tus tiradas', ids: ['suerte', 'augurio', 'tiradas'], d: 'M14.5 4.5l5 5L9 20H4v-5zM12 7l5 5' },
  { k: 'libro', t: 'Libro de hechizos', ids: ['libro'], d: 'M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0zM12 5.5V19' },
  { k: 'conjuros', t: 'Arcanos y recursos', ids: ['usos', 'saber'], d: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z' },
  { k: 'utilidades', t: 'Utilidades', ids: ['utilidades'], d: 'M14 6a4 4 0 0 0-5.3 5.3L3 17l4 4 5.7-5.7A4 4 0 0 0 18 10l-2.5 2.5-3-3z' },
  { k: 'baul', t: 'Mochila y baúl', ids: ['mochila', 'baul'], d: 'M4 9h16v10H4zM4 9l2-4h12l2 4M10 13h4' },
];

// Las pestañas se agrupan en cuatro secciones, como el menú de un RPG: el riel muestra la sección y, al abrirla,
// arriba del panel quedan sus pestañas para saltar entre ellas.
const GRUPOS_MESA = [
  { k: 'heroe', t: 'Héroe', pest: ['vida', 'pruebas', 'efectos'], d: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z' },
  { k: 'combate', t: 'Combate', pest: ['tiradas', 'companeros', 'reacciones', 'siempre'], d: 'M5 19l9-9M14 4l6 0 0 6-9 9-3 0 0-3zM4 15l5 5M3 21l3-3' },
  { k: 'magia', t: 'Magia', pest: ['libro', 'conjuros'], d: 'M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0zM12 5.5V19' },
  { k: 'equipo', t: 'Equipo', pest: ['baul', 'utilidades'], d: 'M4 9h16v10H4zM4 9l2-4h12l2 4M10 13h4' },
];
const grupoDe = (k) => GRUPOS_MESA.find((g) => g.pest.includes(k)) || GRUPOS_MESA[0];

// Modo mazo (pensado para el celular en plena partida):
//  · "Personaje": resumen grande con PG, CA, espacios de conjuro, usos y descansos.
//  · "Cartas": una carta por pantalla; búsqueda y filtros en un panel lateral.

const TIPOS = [
  { key: 'all', label: 'Todas' },
  { key: 'hero', label: 'Héroe', kinds: ['hero'] },
  // Trucos y Conjuros incluyen los que dan la especie, el linaje o una dote (truco del elfo, Iniciado en la Magia…)
  { key: 'cantrip', label: 'Trucos', test: (c) => c.kind === 'spell' && !(c.spellLevel > 0) },
  { key: 'spell', label: 'Conjuros', test: (c) => c.kind === 'spell' && c.spellLevel > 0 },
  { key: 'granted', label: 'De especie y dotes', test: (c) => c.kind === 'spell' && !!c.via },
  { key: 'species', label: 'Especie', kinds: ['species'] },
  { key: 'class', label: 'Clase y subclase', kinds: ['class', 'subclass'] },
  { key: 'weapon', label: 'Armas', kinds: ['weapon'] },
  { key: 'custom', label: 'Dotes y extras', kinds: ['custom', 'feat', 'background', 'liga'] },
  { key: 'item', label: 'Objetos mágicos', kinds: ['item'] },
];
// Multiclase: un filtro por cada clase que aparece en las cartas

const ACCIONES = [
  { key: 'all', label: 'Cualquier uso' },
  { key: 'A', label: 'Acción', test: (c) => /^1A$/i.test(c.cost) },
  { key: 'BA', label: 'Acción adicional', test: (c) => /^BA$/i.test(c.cost) },
  { key: 'R', label: 'Reacción', test: (c) => /^1R$/i.test(c.cost) },
  { key: 'P', label: 'Pasiva', test: (c) => /pasiva/i.test(c.cost) },
  { key: 'rit', label: 'Ritual', test: (c) => /ritual/i.test(c.costSub || '') || c.ritual },
];

const sinTildes = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const textoPlano = (html) => String(html || '').replace(/<[^>]+>/g, ' ');

// Modo retro en la mesa: la sexta casilla de la cuadrícula de acciones es el rasgo propio del personaje
const RASGO_PROPIO = /^(augurio|portent|furia|rage|inspiraci[oó]n b[aá]rdica|bardic inspiration|canalizar divinidad|channel divinity|imposici[oó]n de manos|lay on hands|forma salvaje|wild shape|oleada de acci[oó]n|action surge|acci[oó]n astuta|cunning action|fuente de magia|font of magic|concentraci[oó]n del monje|monk'?s focus|enemigo predilecto|favored enemy|recuperaci[oó]n arcana|arcane recovery|invocaciones sobrenaturales|eldritch invocations)$/i;
const RESERVA_ACCION = 0; // los botones flotan sobre la carta: no se reserva espacio
const RESERVA_MESA = 170; // arriba: girar y cerrar (52 px); abajo: usos + botón de la acción (118 px)
const CARD_W = 240;
const CARD_H = 336;
const fmt = (n) => (n >= 0 ? `+${n}` : `${n}`);

/** Parte la etiqueta del botón flotante en «línea chica» + «línea grande», como los botones de golpe/daño. */
function textoFab(op) {
  const L = op.label || '';
  let m = L.match(/^Lanzar · (.+)$/); if (m) return { chico: m[1], grande: 'Lanzar' };
  m = L.match(/^Usar gratis \((.+)\)$/); if (m) return { chico: `gratis · ${m[1]}`, grande: 'Lanzar' };
  m = L.match(/^Uso gratis gastado · (.+)$/); if (m) return { chico: 'gratis ya usado', grande: m[1] };
  return { chico: 'no disponible', grande: L };
}

// Magia que se ve en el mapa de la mesa: qué puede crear cada carta y de qué tamaño (en casillas por lado)
const MAGIA_ILUSION = [
  [/ilusi[oó]n menor|minor illusion/i, ['objeto', 'sonido'], 1],
  [/imagen silenciosa|silent image/i, ['objeto'], 3],
  [/imagen mayor|major image/i, ['objeto', 'sonido'], 4],
  [/prestidigitaci[oó]n|prestidigitation/i, ['marca', 'sonido'], 1],
  [/taumaturgia|thaumaturgy/i, ['sonido', 'marca'], 1],
  [/druidismo|druidcraft/i, ['marca', 'sonido'], 1],
  [/luces danzantes|dancing lights/i, ['luz'], 1],
];
function magiaDeIlusion(cards) {
  const r = [];
  (cards || []).filter((c) => !c.hidden).forEach((c) => {
    const m = MAGIA_ILUSION.find(([re]) => re.test(c.name || ''));
    if (m && !r.some((x) => x.n === c.name)) r.push({ n: c.name, tipos: m[1], max: m[2] });
  });
  return r;
}

// Maestría de armas: tras un descanso largo cambias el arma de una de tus maestrías (una vez)
function CambioMaestria({ m, usado, onCambio }) {
  const [fuera, setFuera] = useState(m.elegidas[0]?.id || '');
  const [entra, setEntra] = useState('');
  const libres = m.opciones.filter((o) => !m.elegidas.some((x) => x.id === o.id));
  return (
    <div className="zm-truco-linaje">
      <span className="eyebrow">Maestría de armas</span>
      {usado ? <small className="zm-small">Ya cambiaste una maestría en este descanso.</small> : (
        <>
          <div className="zm-cambio-uno">
            <select value={fuera} onChange={(e) => setFuera(e.target.value)} aria-label="Maestría que dejas">
              {m.elegidas.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}
            </select>
            <span>por</span>
            <select value={entra} onChange={(e) => setEntra(e.target.value)} aria-label="Maestría nueva">
              <option value="">— Elige —</option>
              {libres.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}
            </select>
            <button className="zd-btn zd-btn-ghost" disabled={!fuera || !entra} onClick={() => onCambio(fuera, entra)}><b>Cambiar</b></button>
          </div>
          <small className="zm-small">Tras cada descanso largo puedes cambiar el arma de una de tus maestrías.</small>
        </>
      )}
    </div>
  );
}

// Truco del linaje que se cambia tras un descanso largo (Alto elfo: uno de Mago; elfo de Lorwyn: uno de Druida)
function TrucoLinaje({ t, onCambio }) {
  return (
    <label className="zm-truco-linaje">
      <span className="eyebrow">Truco del {t.nombre}</span>
      <select value={t.actual} onChange={(e) => onCambio?.(e.target.value)}>
        {t.opciones.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}
      </select>
      <small className="zm-small">Puedes cambiarlo cada vez que terminas un descanso largo.</small>
    </label>
  );
}

export default function ModoMazo({ liga = null, cards, artFor, completaFor = () => null, startKey, onClose, title, charId, stats, preparar, onPreparar, trucoLinaje = null, onTrucoLinaje = null, maestrias = null, onMaestria = null, baul = null, onBaul = null, onVenderEquipo = null, mochila = null, aMochila = null, onSubirNivel = null, nube = null, contenedor = null, enMesa = false, cartasAparte = false, contenedorCartas = null, contenedorGrande = null }) {
  const [view, setView] = useState(startKey ? 'cards' : 'home');
  // Escritorio ancho (fuera de la mesa): el personaje a un lado y las cartas al otro, en la misma vista
  const [anchoVent, setAnchoVent] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : 0));
  useEffect(() => {
    const f = () => setAnchoVent(window.innerWidth);
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  // En la mesa las cartas van en su propio panel (a la izquierda) y aquí queda solo el personaje
  const partido = enMesa && cartasAparte;
  const retroGlobal = useRetro();
  const enLaMesa = enMesa || !!contenedor;
  // El modo retro (pantalla LCD) es de la mesa. En el modo mazo de la página se ve el estilo de siempre (D&D 2024
  // o la Liga en verde): mientras está abierto se quita «data-retro» de la página y se devuelve al cerrar.
  const retro = enLaMesa ? retroGlobal : ''; // en retro, la grilla de cartas es una lista de líneas
  useEffect(() => {
    if (enLaMesa) return undefined;
    const r = document.documentElement;
    const quitar = () => { if (r.dataset.retro) delete r.dataset.retro; };
    quitar();
    const obs = new MutationObserver(quitar); obs.observe(r, { attributes: true, attributeFilter: ['data-retro'] });
    return () => { obs.disconnect(); const m = leerRetro(); if (m) r.dataset.retro = m; };
  }, [enLaMesa]);
  // El Baúl más reciente (las órdenes de la mesa llegan por un oyente que se crea una sola vez)
  const baulRef = useRef(baul); baulRef.current = baul;
  // Espacios de sintonía: 3; el Artífice sube a 4, 5 y 6 (Adepto, Artificio Avanzado y Maestro de Objetos Mágicos)
  const maxSint = cards.some((c) => /magic item master|maestr[oa] de objetos/i.test(c.name || '')) ? 6 : cards.some((c) => /advanced artifice|artificio avanzado/i.test(c.name || '')) ? 5 : cards.some((c) => /magic item adept|adept[oa] (en|de) objetos/i.test(c.name || '')) ? 4 : 3;
  const onBaulRef = useRef(onBaul); onBaulRef.current = onBaul;
  const venderEquipoRef = useRef(onVenderEquipo); venderEquipoRef.current = onVenderEquipo;
  // En retro, el personaje se ve con su sprite de pixel art (el mismo de la mesa) y las cartas con su diseño propio
  const spriteHeroe = useMemo(() => spriteDeFicha({ icono: ICONO_CLASE[stats?.claseId] || 'humanoide', nombre: title }), [stats?.claseId, title]);
  const rasgoPropio = useMemo(() => cards.find((c) => !c.hidden && RASGO_PROPIO.test(String(c.name || '').trim())) || null, [cards]);
  // Pixel art: siempre en la mesa; en el modo mazo de la página, solo si se activa «Cartas pixel» (se recuerda)
  const [verDetalle, setVerDetalle] = useState(null); // clave de la carta cuyo detalle se lee
  // Los textos de «Detalles» pesan (cientos de KB): se cargan aparte, al abrir el mazo, sin frenar la página
  const [det, setDet] = useState(null);
  useEffect(() => { let vivo = true; import('../datos/detalles').then((m) => { if (vivo) setDet(m); }).catch(() => {}); return () => { vivo = false; }; }, []);
  const [cartasPixel, setCartasPixel] = useState(() => { try { return localStorage.getItem('zazu_cartas_pixel') === '1'; } catch { return false; } });
  const cambiarCartasPixel = () => setCartasPixel((v) => { try { localStorage.setItem('zazu_cartas_pixel', v ? '0' : '1'); } catch { /* sin almacenamiento */ } return !v; });
  const pixelCartas = enLaMesa || cartasPixel;
  const pintarCarta = (props) => (retro && !props.reverso ? <CartaRetro card={props.card} art={props.art} sprite={spriteHeroe} onClick={props.onClick} /> : <Carta pixel={pixelCartas} {...props} />);
  const dosCol = !partido && !enMesa && !contenedor && anchoVent >= 1100;
  // En escritorio el personaje queda siempre a la izquierda; a la derecha van las cartas, el equipo o el mundo
  const vistaDer = dosCol ? (view === 'home' ? 'cards' : view) : null;
  const vistaMazo = vistaDer === 'cards';
  const enCartas = partido || view === 'cards' || (dosCol && vistaMazo);
  // En la mesa las cartas se listan en grilla en el panel izquierdo; la elegida se abre grande en el centro
  const [grande, setGrande] = useState(false);
  // «Agarrar cartas»: la mano en abanico al pie del mapa, como en los juegos de cartas
  const [mano, setManoRaw] = useState(() => { try { return localStorage.getItem('zazu_mesa_mano') === '1'; } catch { return false; } });
  const [anchoMano, setAnchoMano] = useState(800);
  const [altoMano, setAltoMano] = useState(600);
  // Tamaño de las cartas en abanico: más grandes cuanto más espacio hay (en el celular siguen a la mitad)
  const escMano = anchoMano >= 1800 && altoMano >= 1000 ? 0.8 : anchoMano >= 1300 && altoMano >= 760 ? 0.68 : anchoMano >= 1000 && altoMano >= 640 ? 0.58 : 0.5;
  useEffect(() => {
    if (!contenedorGrande) return undefined;
    const medir = () => { setAnchoMano(contenedorGrande.clientWidth || 800); setAltoMano(contenedorGrande.clientHeight || 600); };
    medir();
    const ro = new ResizeObserver(medir); ro.observe(contenedorGrande);
    return () => ro.disconnect();
  }, [contenedorGrande]);
  const setMano = (v) => { setManoRaw(v); try { localStorage.setItem('zazu_mesa_mano', v ? '1' : '0'); } catch { /* sin almacenamiento */ } };
  // Barra derecha de la mesa: qué bloques tiene este personaje y cuál se está viendo
  const [secReg, setSecReg] = useState({});
  const registrar = useCallback((id, on) => setSecReg((r) => (!!r[id] === on ? r : { ...r, [id]: on })), []);
  const [pestMesa, setPestMesaRaw] = useState(() => { try { return localStorage.getItem('zazu_mesa_pestana') || 'vida'; } catch { return 'vida'; } });
  const ultimaDe = useRef({}); // última pestaña abierta de cada sección del riel
  const setPestMesa = (k) => { setPestMesaRaw(k); ultimaDe.current[grupoDe(k).k] = k; try { localStorage.setItem('zazu_mesa_pestana', k); } catch { /* sin almacenamiento */ } };
  const pestHay = PESTANAS_MESA.filter((t) => t.ids.some((id) => secReg[id]));
  const pestAct = pestHay.find((t) => t.k === pestMesa) || pestHay[0] || null;
  const ctxSec = useMemo(() => (partido ? { registrar, visibles: pestAct ? pestAct.ids : PESTANAS_MESA[0].ids } : null), [partido, registrar, pestAct?.k]); // eslint-disable-line react-hooks/exhaustive-deps
  const [derMazo, setDerMazo] = useState(() => ultimo('derMazo') ?? true);
  const [railMazo, setRailMazo] = useState(null);
  useEffect(() => {
    if (!partido) return undefined;
    const quitar = escuchar('derMazo', (v) => setDerMazo(!!v));
    const buscar = () => setRailMazo(document.getElementById('zmesa-rail-mazo'));
    buscar(); const t = setTimeout(buscar, 300);
    return () => { quitar(); clearTimeout(t); };
  }, [partido]);
  useEffect(() => { if (partido && pestAct) emitir('tituloMazo', pestAct.t); }, [partido, pestAct?.k]); // eslint-disable-line react-hooks/exhaustive-deps
  const [drawer, setDrawer] = useState(false);
  const [girada, setGirada] = useState(null);
  const [verPreparar, setVerPreparar] = useState(false); // panel para cambiar los conjuros preparados
  const [hojaPreparar, setHojaPreparar] = useState(false); // ventana que aparece tras el Descanso largo
  const [saber, setSaber] = useState(null);
  const [siempreAbierto, setSiempreAbierto] = useState(false); // panel de Saber arcano abierto (nombre de lo que lo abrió)
  const [tirada, setTirada] = useState(null);
  // Golpe tirado en la mesa contra un objetivo: espera el veredicto del DM para abrir el daño
  const esperaGolpe = useRef(null); // { hilo, tirada } // dados animados en pantalla // carta mostrando el reverso (cuadrícula)
  const [q, setQ] = useState('');
  const [tipo, setTipo] = useState('all');
  const [accion, setAccion] = useState('all');
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  // Vista de cartas: una a una (deslizando) o en grilla; se recuerda en este navegador
  const [grilla, setGrillaRaw] = useState(() => { try { return localStorage.getItem('zazu_mazo_grilla') === '1'; } catch { return false; } });
  const setGrilla = (v) => { setGrillaRaw(v); try { localStorage.setItem('zazu_mazo_grilla', v ? '1' : '0'); } catch { /* sin almacenamiento */ } };
  const verGrilla = partido || grilla;
  const verCarta = partido ? grande && !!contenedorGrande : (view === 'cards' || (dosCol && vistaMazo)) && !grilla;
  const gridRef = useRef(null);
  const [grid, setGrid] = useState({ g: 0.6, cols: 2 });
  const [estado, setEstado] = useState(() => leerEstado(charId));
  const [hpAmount, setHpAmount] = useState('1');
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const pendingKey = useRef(startKey || null);

  useEffect(() => { guardarEstado(charId, estado); }, [charId, estado]);
  // Cuenta: al abrir se trae la partida guardada si es más nueva que la de este dispositivo; los cambios se suben con espera
  const [nubeLista, setNubeLista] = useState(!nube);
  useEffect(() => {
    if (!nube) return undefined;
    let vivo = true;
    nube.leer().then((r) => {
      if (!vivo) return;
      if (r?.estado && (Number(r.estado.t) || 0) > (Number(leerEstado(charId).t) || 0)) setEstado((e) => ({ ...e, ...r.estado }));
    }).catch(() => {}).finally(() => { if (vivo) setNubeLista(true); });
    return () => { vivo = false; };
  }, [charId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (nube && nubeLista && estado.t) guardarEnNube(charId, estado, nube.guardar); }, [estado, nubeLista]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => subirNubeYa(), []);
  useEffect(() => () => guardarEstadoYa(), []); // al cerrar el modo mazo, se escribe lo pendiente

  // Bloquea el desplazamiento de la página de atrás mientras el modo mazo está abierto
  useEffect(() => {
    if (contenedor) return undefined; // incrustado en la mesa: la página no se bloquea
    const html = document.documentElement;
    // (el body ya lo bloquea el efecto del teclado; aquí solo el <html>, y al cerrar se libera sí o sí)
    html.style.overflow = 'hidden';
    return () => { html.style.overflow = ''; };
  }, []);

  // Ayuda y similares suben los PG máximos mientras duran
  const hpMax = (stats?.hpMax || 0) + (estado.buffs || []).reduce((t, b) => t + (Number(b.hpMax) || 0), 0);
  const hp = Math.min(hpMax, estado.hp == null ? hpMax : estado.hp);
  // Sonidos de 8 bits: golpe al perder vida, arpegio al curarse
  const hpPrevio = useRef(hp);
  useEffect(() => { if (hp < hpPrevio.current) sonar('golpe'); else if (hp > hpPrevio.current) sonar('curar'); hpPrevio.current = hp; }, [hp]);
  useEffect(() => { if (grande) sonar('carta'); }, [grande]);
  // A 0 PG: las salvaciones contra muerte salen en una ventana y el personaje se ve apagado
  const caido = hp === 0 && hpMax > 0;
  const muerte = estado.muerte || { ok: 0, mal: 0 };
  const finMuerte = muerte.mal >= 3 ? 'muerto' : muerte.ok >= 3 ? 'estable' : '';
  const [muerteAbierta, setMuerteAbierta] = useState(caido && !finMuerte);
  useEffect(() => { setMuerteAbierta(caido); }, [caido]);
  // Efectos de conjuros sobre ti: los de concentración valen mientras sigas concentrado en ellos
  // Bolster from Death y similares: terminan cuando te quedas sin PG temporales
  const buffs = (estado.buffs || []).filter((b) => (!b.conc || estado.conc?.key === b.key) && !(b.terminaSinTemp && !((estado.temp || 0) > 0)));
  // Estados activos (Furia, Esquivar, Arma Sagrada…): sus efectos se suman a la CA, salvaciones y tiradas
  const datosEstado = { mods: stats?.mods || {}, rageDmg: stats?.rageDmg || 0, nivelDruida: stats?.nivelDruida || 0, subs: stats?.subclasesIds || {}, prof: stats?.prof || 2, niveles: stats?.nivelesClase || {}, nivel: stats?.nivel || 1, spellDC: stats?.spellDC || 10 };
  const disponibles = useMemo(() => estadosDisponibles(cards), [cards]);
  const activos = (estado.activos || []).filter((a) => disponibles.some((x) => x.id === a.id));
  const ef = efectosActivos(activos, datosEstado);
  // Conjuros del club sobre ti (alLanzar): ventaja en salvaciones, velocidad, resistencias y daño extra al impactar
  buffs.forEach((b) => {
    (b.ventSalv || []).forEach((ab) => { (ef.ventSalv[ab] = ef.ventSalv[ab] || []).push(b.name); });
    (b.ventPrueba || []).forEach((ab) => { (ef.ventPrueba[ab] = ef.ventPrueba[ab] || []).push(b.name); });
    if (b.atqArma) { ef.atqArma += b.atqArma; ef.fuentesAtq.push([b.name, b.atqArma]); }
    if (b.danoArma) { ef.danoArma += b.danoArma; ef.fuentesDano.push([b.name, b.danoArma]); }
    if (b.ventAtq) ef.ventAtq.push(b.name);
  });
  // Cansancio (PHB 2024): −5 pies de velocidad por nivel
  const velExtra = buffs.reduce((t, b) => t + (Number(b.vel) || 0), 0) + (ef.vel || 0) - 5 * Math.max(0, Math.min(6, Number(estado.cansancio) || 0));
  const resistBuffs = [...new Set([...buffs.flatMap((b) => b.resist || []), ...(ef.resist || [])])];
  // Compañeros e invocaciones: los de concentración se van cuando la sueltas
  const [invocando, setInvocando] = useState(null);
  const [ritual, setRitual] = useState(null); // { c, confirmado, objetivo }: ¿ritual o espacio?
  // Regla 2024: un solo espacio de conjuro por turno. En la mesa se cuenta por tus turnos; fuera de ella se pregunta
  // si gastas otro espacio en menos de un minuto
  const [dosEspacios, setDosEspacios] = useState(null); // { c, confirmado, objetivo, modo }
  // Nivel de espacio elegido para cada conjuro («espacio3», «pacto5»); sin elegir se usa el más bajo que quede
  const [nivelElegido, setNivelElegido] = useState({});
  const [ganarTemp, setGanarTemp] = useState(false); // «+» de PG temporales: pide cuántos ganas
  const nivelLanzado = useRef({}); // key → nivel con el que se lanzó por última vez (su tirada sube con él)
  const turnoRef = useRef(0);
  const ultimoEspacio = useRef({ clave: '', t: 0 });
  const companeros = (estado.companeros || []).filter((c) => !c.conc || estado.conc?.key === c.key);
  const ctxCompanero = { prof: stats?.prof || 2, spellAtk: Number(stats?.spellAtk) || 0, spellDC: stats?.spellDC || 10, mods: stats?.mods || {}, niveles: stats?.nivelesClase || {}, nivel: stats?.nivel || 1 };
  const pactoCadena = cards.some((c) => /pacto de la cadena|pact of the chain/i.test(c.name || ''));
  const ponerCompanero = (cp) => {
    // Objeto que invoca (Campanilla del magen, Diapasón): gasta su uso al aparecer la criatura
    const deObjeto = cards.find((c) => c.key === cp.key && c.invoca && c.uses);
    if (deObjeto) sumarUso(deObjeto, 1);
    // Un familiar, un corcel o un compañero a la vez: el nuevo reemplaza al anterior del mismo tipo
    set({ companeros: [...companeros.filter((x) => x.defId === 'manual' || x.defId !== cp.defId), cp] });
    setInvocando(null);
    if (enMesa) emitir('reporte', `invoca a ${cp.nombre} (CA ${cp.ca}, ${cp.pgMax} PG).`);
  };
  const tirarCompanero = (r) => {
    const golpe = leerGolpe(r.hit);
    setTirada({ titulo: r.name, tipo: golpe != null ? 'golpe' : 'dano', golpe, dano: leerTirada(r.dmg) ? r.dmg : null, tipoDano: r.tipo });
  };
  // Shillelagh activo: el garrote y el bastón tiran con tu aptitud mágica y su dado mejorado
  const shlActivo = buffs.some((b) => b.shillelagh);
  const conShl = (r) => {
    let x = r;
    if (shlActivo && x?.shl) x = { ...x, ...x.shl, shl: undefined };
    if (ef.armaCon === 'INT' && x?.conInt) x = { ...x, ...x.conInt, conInt: undefined }; // Canción de la Espada
    return x;
  };
  const todasTiradas = [...(stats?.rolls || []).map(conShl), ...buffs.map(tiradaExtraDe).filter(Boolean)];
  const acSinBuffs = (stats?.ac || 10) + (estado.acMod || 0) + ef.ca;
  const caDe = (b, previa) => (b.ca === 'mago' ? stats?.acMagoDelta || 0 : b.ca === 'corteza' ? Math.max(0, 17 - previa) : Number(b.ca) || 0);
  const buffsCA = buffs.filter((b) => b.ca).reduce((l, b) => { const previa = acSinBuffs + l.reduce((t, x) => t + x.n, 0); return [...l, { ...b, n: caDe(b, previa) }]; }, []);
  const ac = acSinBuffs + buffsCA.reduce((t, b) => t + b.n, 0);
  const slots = stats?.slots || [];
  const pact = stats?.pact || null;
  const set = (patch) => setEstado((e) => {
    const n = { ...e, ...(typeof patch === 'function' ? patch(e) : patch), t: Date.now() }; // t: para saber qué copia es más nueva
    // Al recuperar PG se terminan las salvaciones contra muerte y despiertas (la Inconsciencia que puso el 0)
    if (n.muerte && (n.hp == null || n.hp > 0)) n.muerte = null;
    if (n.inconscienteA0 && (n.hp == null || n.hp > 0)) { n.inconscienteA0 = false; n.condiciones = (n.condiciones || []).filter((x) => x !== 'inconsciente'); }
    // A 0 PG quedas Inconsciente (PHB 2024): incapacitado, sueltas lo que tengas y terminan Furia, Esquivar…
    if (n.hp === 0 && hpMax > 0 && !(n.condiciones || []).includes('inconsciente')) {
      n.condiciones = [...(n.condiciones || []), 'inconsciente']; n.inconscienteA0 = true;
      n.activos = (n.activos || []).filter((a) => !ESTADOS.find((x) => x.id === a.id)?.finIncap);
    }
    return n;
  });

  // ---------- Vida, temporales y CA
  const cantidad = () => Math.max(1, Math.floor(Number(hpAmount) || 1));
  const danar = () => danarN(cantidad());
  const danarN = (dano) => set((e) => {
    // Salvaguarda Arcana (Abjurador): la guarda recibe el daño en tu lugar; lo que sobra pasa a tus temporales y PG.
    // Si la guarda lo absorbe todo, no recibes daño (ni salvación de Concentración)
    const enGuarda = Math.min(Math.max(0, e.guarda?.pg || 0), dano);
    const n = dano - enGuarda;
    const conGuarda = enGuarda ? { guarda: { ...e.guarda, pg: e.guarda.pg - enGuarda } } : {};
    if (!n) return conGuarda;
    const actual = Math.min(hpMax, e.hp == null ? hpMax : e.hp);
    const absorbido = Math.min(e.temp || 0, n); // el daño se lleva primero los PG temporales
    const hpNuevo = Math.max(0, actual - (n - absorbido));
    const patch = { ...conGuarda, temp: (e.temp || 0) - absorbido, hp: hpNuevo };
    // Concentración: a 0 PG se pierde; si no, cualquier daño pide una salvación de CON (CD 10 o la mitad, máx. 30)
    if (e.conc && hpNuevo === 0) Object.assign(patch, { conc: null, concDano: null, concAviso: `${e.conc.name} terminó: quedaste a 0 PG.` });
    // A 0 PG: daño masivo (lo que sobra iguala o supera tus PG máximos) = muerte; si ya estabas a 0, cada golpe es un fallo
    const sobra = n - absorbido - actual;
    if (hpNuevo === 0 && sobra >= hpMax && hpMax > 0) patch.muerte = { ok: 0, mal: 3, ultima: 'Daño masivo: mueres al instante.' };
    else if (actual === 0 && n > absorbido) { const m = e.muerte || { ok: 0, mal: 0 }; patch.muerte = { ...m, ok: m.ok >= 3 ? 0 : m.ok, mal: Math.min(3, m.mal + 1), ultima: 'Recibiste daño a 0 PG: un fallo (dos si fue crítico; súmalo tocando un círculo).' }; }
    else if (e.conc) patch.concDano = { dano: n, cd: Math.min(30, Math.max(10, Math.floor(n / 2))) };
    return patch;
  });
  // ---------- Salvaguarda Arcana (Abjurador 3): al lanzar la primera Abjuración con espacio tras un Descanso Largo se crea
  // con 2 × nivel de Mago + INT PG; las siguientes la recargan 2 × el nivel del espacio (o gastas un espacio con tu Acción
  // Adicional). Mientras tenga PG, el bloque de vida muestra la guarda; a 0 vuelve a tus PG. Se rehace tras un Descanso Largo
  const guardaMax = Number(stats?.salvaguarda) || 0;
  const guarda = guardaMax ? estado.guarda || null : null;
  const auraActiva = !!(guarda && guarda.pg > 0);
  const [recargando, setRecargando] = useState(false);
  const cargarGuarda = (nivel, de) => {
    if (!guardaMax) return;
    set((e) => (e.guarda
      ? { guarda: { ...e.guarda, max: guardaMax, pg: Math.min(guardaMax, (e.guarda.pg || 0) + 2 * nivel) } }
      : { guarda: { pg: guardaMax, max: guardaMax, de } }));
  };
  const recargarConEspacio = (L) => {
    set((e) => ({ used: { ...e.used, [L]: (e.used?.[L] || 0) + 1 } }));
    cargarGuarda(L, 'un espacio');
    setRecargando(false);
    setAvisoEstado(`Salvaguarda Arcana: +${2 * L} PG (gastaste un espacio de nivel ${L} con tu Acción Adicional).`);
  };
  // Salvación contra muerte: d20 sin modificadores. 10+ éxito, 1 = dos fallos, 20 = recuperas 1 PG
  const tirarMuerte = () => {
    const r = 1 + Math.floor(Math.random() * 20);
    if (r === 20) golpeMusica('critico'); else if (r === 1) golpeMusica('pifia'); // solo suena en la mesa
    set((e) => {
    const m = e.muerte || { ok: 0, mal: 0 };
    if (r === 20) return { hp: 1, muerte: null, concAviso: '¡20 natural en la salvación contra muerte! Recuperas 1 PG y te levantas.' };
    if (r === 1) return { muerte: { ...m, mal: Math.min(3, m.mal + 2), ultima: `Sacaste 1: dos fallos.`, dado: r } };
    return { muerte: r >= 10 ? { ...m, ok: Math.min(3, m.ok + 1), ultima: `Sacaste ${r}: éxito.`, dado: r } : { ...m, mal: Math.min(3, m.mal + 1), ultima: `Sacaste ${r}: fallo.`, dado: r } };
    });
  };
  const marcarMuerte = (campo, i) => set((e) => { const m = e.muerte || { ok: 0, mal: 0 }; return { muerte: { ...m, [campo]: i < m[campo] ? i : i + 1, ultima: '' } }; });
  const curar = () => curarN(cantidad());
  const curarN = (n) => {
    // Muerto (3 fallos): curar no sirve; solo un conjuro que devuelve la vida (Revivificar…)
    if ((estado.muerte?.mal || 0) >= 3) { setAvisoEstado('Estás muerto: curar no te levanta. Solo un conjuro como Revivificar te devuelve la vida («Me revivieron» en la ventana de muerte).'); return; }
    set((e) => ({ hp: Math.min(hpMax, Math.min(hpMax, e.hp == null ? hpMax : e.hp) + n) }));
  };
  // Consumible del baúl (poción, munición, polvo…): descuenta una unidad; las pociones de curación tiran y curan
  const usarObjeto = (c) => {
    const id = c?.objeto?.id; const b = baulRef.current;
    if (!id || !b) return;
    const perg = c.objeto.pergamino;
    if (c.objeto.cat === 'spell-scroll' && !perg) { setAvisoEstado('Elige en el Baúl qué conjuro guarda el pergamino.'); return; }
    if (perg && !perg.enLista) { setAvisoEstado(`${c.name}: el conjuro no está en tu lista de conjuros, así que no puedes leerlo.`); return; }
    const objetos = (b.objetos || []).map((o) => (o.id === id ? { ...o, cant: (Number(o.cant) || 1) - 1 } : o)).filter((o) => (Number(o.cant) || 0) > 0);
    onBaulRef.current?.({ ...b, objetos });
    if (perg?.prueba) {
      const arc = stats?.pruebas?.habilidades?.find((h) => h.name === 'Arcanos')?.mod || 0;
      const d20 = 1 + Math.floor(Math.random() * 20); const total = d20 + arc;
      setAvisoEstado(`${c.name}: Arcanos ${d20}${arc >= 0 ? '+' : ''}${arc} = ${total} contra CD ${perg.prueba}. ${total >= perg.prueba ? `Lo lanzas (CD ${perg.cd}, ataque +${perg.atq}) y el pergamino se deshace.` : 'Fallas: el pergamino se deshace sin efecto.'}`);
    } else if (perg) setAvisoEstado(`${c.name}: lo lanzas sin componentes (CD ${perg.cd}, ataque +${perg.atq}) y el pergamino se deshace.`);
    else if (c.cura) {
      const t = tirarDados(c.cura).total;
      curarN(t);
      setAvisoEstado(`${c.name}: recuperas ${t} PG (${c.cura}).${liga ? ' En la Liga: beberla tú es Acción adicional; dársela a otro, Acción.' : ''}`);
    } else if (c.bebe) {
      // Poción con efecto que dura: queda en «Efectos activos» con lo que cambia (CA, velocidad, Ventajas, resistencias…)
      const b0 = c.bebe;
      const buff = { key: `pocion_${c.objeto.id}_${Date.now().toString(36)}`, name: c.name, dur: b0.dur || '', lineas: [...(b0.lineas || []), ...(b0.resElige && !b0.resist ? ['Elige en el Baúl el tipo de daño de la resistencia'] : []), ...(b0.resist && b0.resElige ? [`Resistencia a ${b0.resist.join(', ')} (ya sumada)`] : [])],
        ...(b0.ca ? { ca: b0.ca } : {}), ...(b0.velDoble ? { vel: Number(stats?.speed) || 30 } : {}), ...(b0.ventSalv ? { ventSalv: b0.ventSalv } : {}), ...(b0.ventPrueba?.length ? { ventPrueba: b0.ventPrueba } : {}),
        ...(b0.resist ? { resist: b0.resist } : {}), ...(b0.hpMax ? { hpMax: b0.hpMax } : {}) };
      set((e) => ({ buffs: [...(e.buffs || []), buff], ...(b0.hpMax && e.hp != null ? { hp: e.hp + b0.hpMax } : {}), ...(b0.sinCansancio ? { cansancio: 0 } : {}) }));
      if (b0.temp) ponerTemp(b0.temp, c.name);
      setAvisoEstado(`${c.name}: ${b0.temp ? `${b0.temp} PG temporales. ` : ''}Lo tienes en «Efectos activos»${b0.dur ? ` (${b0.dur})` : ''}.${liga ? ' En la Liga: beberla tú es Acción adicional; dársela a otro, Acción.' : ''}`);
    } else setAvisoEstado(`Usaste ${c.name}.`);
    if (enMesa) emitir('reporte', `usa ${c.name}.`);
  };
  const revivir = () => set({ hp: 1, muerte: null, concAviso: 'Volviste a la vida con 1 PG (Revivificar). Otros conjuros pueden darte más: ajústalo con Curar.' });
  const sumarTemp = (n) => set((e) => ({ temp: Math.max(0, (e.temp || 0) + n), ...((e.temp || 0) + n <= 0 ? { tempDe: '' } : {}) }));
  // PG temporales de un conjuro o rasgo: no se suman, te quedas con los más altos
  const ponerTemp = (n, de) => set((e) => (n > (e.temp || 0) ? { temp: n, tempDe: de } : {}));
  const quitarBuff = (key) => set((e) => ({ buffs: (e.buffs || []).filter((b) => b.key !== key) }));
  const sumarCA = (n) => set((e) => ({ acMod: (e.acMod || 0) + n }));
  // Dados de golpe: en un descanso corto gastas los que quieras; cada uno cura el dado + tu mod. de CON.
  // Se recuperan todos con el Descanso Largo.
  const dadosGolpe = stats?.dadosGolpe || [];
  const conMod = stats?.mods?.CON || 0;
  const gastarDadoGolpe = (caras) => {
    set((e) => ({ dgUsados: { ...(e.dgUsados || {}), [caras]: ((e.dgUsados || {})[caras] || 0) + 1 } }));
    setTirada({ titulo: `Dado de golpe · d${caras}`, tipo: 'dano', dano: `1d${caras}${conMod ? fmt(conMod) : ''}`, tipoDano: 'PG recuperados' });
  };
  const [avisoEstado, setAvisoEstado] = useState('');
  useEffect(() => { if (!avisoEstado) return undefined; const t = setTimeout(() => setAvisoEstado(''), 12000); return () => clearTimeout(t); }, [avisoEstado]);
  // Panel «Efectos activos»: plegable; se abre solo cuando se suma un efecto nuevo
  const condiciones = estado.condiciones || [];
  // Armadura o escudo sin entrenamiento: Desventaja en las tiradas d20 de FUE y DES, y sin conjuros
  const sinComp = stats?.armaduraSinComp || [];
  const desvCar = sinComp.length ? { FUE: [`${sinComp.join(' y ')} sin entrenamiento`], DES: [`${sinComp.join(' y ')} sin entrenamiento`] } : null;
  // Avisos en los íconos: cuántos efectos y estados tienes encima, si estás salvando muerte, si gastaste la reacción
  const avisosPest = {
    efectos: (estado.activos || []).length + (estado.buffs || []).length + (estado.condiciones || []).length + (estado.cansancio ? 1 : 0) + (estado.conc ? 1 : 0) + (estado.dadosRec || []).length,
    vida: hp === 0 && hpMax > 0 ? 1 : 0,
  };
  const cansancio = Math.max(0, Math.min(6, Number(estado.cansancio) || 0));
  // Contadores de conjuros lanzados (duplicados, preguntas, esferas, curaciones…): los de concentración, solo mientras dure
  const contadores = (estado.contadores || []).filter((x) => x.quedan > 0 && (!x.conc || estado.conc?.key === x.key));
  const gastarContador = (key, delta = -1) => set((e) => {
    const l = (e.contadores || []).map((x) => (x.key === key ? { ...x, quedan: Math.max(0, Math.min(x.total, x.quedan + delta)) } : x));
    const fin = l.find((x) => x.key === key && x.quedan === 0);
    return { contadores: l.filter((x) => x.quedan > 0), ...(fin ? { concAviso: `${fin.name}: no quedan ${fin.que}. El efecto termina.` } : {}) };
  });
  const nEfectos = activos.length + buffs.length + condiciones.length + (cansancio ? 1 : 0) + (estado.conc ? 1 : 0) + contadores.length;
  const alternarCond = (id) => set((e) => {
    const l = e.condiciones || [];
    const on = !l.includes(id);
    const c = CONDICIONES.find((x) => x.id === id);
    return {
      condiciones: on ? [...l, id] : l.filter((x) => x !== id),
      // Incapacitado (o algo que lo incluye): se pierde la Concentración, y terminan Furia, Esquivar, Canción de la Espada…
      ...(on && c?.incap && e.conc ? { conc: null, concDano: null, concAviso: `${e.conc.name} terminó: quedaste ${c.nombre}.` } : {}),
      ...(on && (c?.incap || c?.vel0) ? { activos: (e.activos || []).filter((a) => { const d = ESTADOS.find((x) => x.id === a.id); return !(c.incap ? d?.finIncap : d?.finVel0); }) } : {}),
    };
  });
  // ---------- Modo mesa: lo que el DM aplica llega como orden; lo público de tu personaje se publica solo
  useEffect(() => {
    if (!enMesa) return undefined;
    const quitar = [
      // Al empezar tu turno: vuelve la reacción, termina Escudo y Heroísmo te renueva los PG temporales
      escuchar('finConcDe', ({ deId, carta }) => set((e) => {
        const l = e.dadosRec || [];
        const quedan = l.filter((x) => !(x.conc && x.deId === deId && x.nombre && String(carta || '').toLowerCase().startsWith(String(x.nombre).toLowerCase())));
        return quedan.length === l.length ? {} : { dadosRec: quedan };
      })),
      escuchar('turno', () => set((e) => {
        turnoRef.current += 1;
        const quedan = (e.buffs || []).filter((b) => b.key !== 'mesa-escudo' && !b.hastaTurno);
        const her = quedan.filter((b) => b.tempTurno && (!b.conc || e.conc?.key === b.key)).sort((x, y) => y.tempTurno - x.tempTurno)[0];
        return { reaccion: false, buffs: quedan, ...(her && her.tempTurno > (e.temp || 0) ? { temp: her.tempTurno, tempDe: her.name } : {}) };
      })),
      escuchar('reaccion', (v) => set({ reaccion: !!v })),
    ];
    const quitarOrden = escuchar('orden', (o) => {
      // El DM anunció si tu golpe impacta: con impacto se abre «Preparar daño» (crítico si fue 20); con fallo se cierra
      if (o.veredicto) {
        const v = o.veredicto; const pend = esperaGolpe.current;
        if (!pend || pend.hilo !== v.hilo) return;
        esperaGolpe.current = null; emitir('esperaDm', null);
        if (v.impacta) {
          sonar('golpe');
          setTirada((x) => (x?.mesaAtaque?.hilo === v.hilo && x.tipo === 'dano' ? x
            : { ...pend.tirada, tipo: 'dano', critico: !!v.critico, ...(v.impactan ? { impactan: v.impactan } : {}), mesaAtaque: { ...pend.tirada.mesaAtaque, ...(v.objetivoId ? { objetivoId: v.objetivoId, objetivoNombre: v.objetivoNombre } : {}) } }));
        } else {
          setTirada((x) => (x?.mesaAtaque?.hilo === v.hilo ? null : x));
          setAvisoEstado(`Fallas a ${pend.tirada.mesaAtaque.objetivoNombre}.`);
        }
        return;
      }
      if (o.inspiracion) { set({ inspiracion: true }); setAvisoEstado(`El DM te da Inspiración Heroica${o.motivo ? `: ${o.motivo}` : ''}. Úsala para repetir un d20.`); sonar('curar'); return; }
      if (o.iniciativa) { setTimeout(() => tirarIniciativaRef.current?.(), 1900); return; } // espera a que pase el cartel «¡Combate!» para no encimarse
      // Aviso para este jugador (por ejemplo, su Percepción pasiva notó algo)
      if (o.aviso) { setAvisoEstado(o.aviso); emitir('avisoMesa', o.aviso); return; }
      // Botín que da el DM: monedas y objetos al Baúl
      if (o.botin) {
        onBaulRef.current?.(sumarAlBaul(baulRef.current || baulVacio(), o.botin));
        const msg = `Recibes ${textoBotin(o.botin)}: ya está en tu Baúl.`;
        setAvisoEstado(msg); emitir('avisoMesa', msg);
        return;
      }
      // Experiencia que reparte el DM al terminar un combate: va al Baúl, y avisa si ya alcanza para subir
      if (o.xp > 0) {
        const b = baulRef.current || baulVacio();
        // Se suma sobre lo que el Baúl muestra: nunca menos que los PX de su nivel actual
        const xp = Math.max(Number(b.xp) || 0, XP_NIVEL[Math.max(0, (Number(stats?.nivel) || 1) - 1)] || 0) + Number(o.xp);
        onBaulRef.current?.({ ...b, xp });
        const nv = nivelPorXp(xp);
        const msg = nv > (Number(stats?.nivel) || 1) ? `Recibes ${o.xp} PX (${xp} en total). ¡Ya puedes subir a nivel ${nv}: ábrelo en el Baúl!` : `Recibes ${o.xp} PX (${xp} en total).`;
        setAvisoEstado(msg);
        emitir('avisoMesa', msg);
        sonar(nv > (Number(stats?.nivel) || 1) ? 'nivel' : 'curar');
        return;
      }
      // Un aliado te da un dado (Bendición, Inspiración Bárdica, Guía…) o te fija el d20 con su Augurio
      if (o.dadoApoyo) {
        const d = o.dadoApoyo;
        set((e) => ({ dadosRec: [...(e.dadosRec || []).filter((x) => !(d.persistente && x.nombre === d.nombre)), { ...d, id: `${Date.now()}` }] }));
        setAvisoEstado(`${d.de || 'Un aliado'} te da ${d.nombre}: +1d${d.caras} a ${d.cuando}.`);
        return;
      }
      if (o.activar === 'augurio') { setAvisoEstado('El DM te deja preparar tu Augurio: tira los d20 en su carta.'); set({ augurioPermitido: true }); return; }
      if (o.augurio != null) { set({ augurioProx: Number(o.augurio) }); setAvisoEstado(`${o.de || 'Un adivino'} usa su Augurio: tu próxima tirada de d20 será un ${o.augurio}.`); return; }
      if (o.ataque || o.oportunidad || o.prueba) { setAvisoMesa(o); return; }
      // Compras y ventas con un mercader (modo narrativo): el dinero y el objeto en el Baúl
      if (o.compra || o.venta) {
        let r = o.compra ? comprarEnBaul(baulRef.current || baulVacio(), o.compra) : venderDeBaul(baulRef.current || baulVacio(), o.venta);
        // Lo que se vende no está en el Baúl: quizás es el arma o la armadura que lleva puesta
        if (o.venta && !r.ok && venderEquipoRef.current) {
          // (la hoja quita el arma y suma el dinero al Baúl en un solo cambio)
          const nombre = venderEquipoRef.current(o.venta.objeto, o.venta.precio);
          if (nombre) r = { ok: true, nombre, yaEnHoja: true };
        }
        const msg = r.ok ? (o.compra ? `Compras ${o.compra.objeto} por ${o.compra.precio} po: ya está en tu Baúl.` : `Vendes ${r.nombre} por ${o.venta.precio} po.`) : `No se pudo: ${r.motivo}.`;
        if (r.ok && !r.yaEnHoja) onBaulRef.current?.(r.baul);
        setAvisoEstado(msg); emitir('avisoMesa', msg);
        if (!r.ok) emitir('reporte', `no pudo ${o.compra ? 'comprar' : 'vender'}: ${r.motivo}.`);
        return;
      }
      // Cansancio por marchas, frío o hambre (el DM sube o baja niveles; en 6, muerte)
      if (o.cansancio) {
        set((e) => { const nv = Math.max(0, Math.min(6, (Number(e.cansancio) || 0) + Number(o.cansancio))); return { cansancio: nv, ...(nv >= 6 ? { hp: 0, muerte: { ok: 0, mal: 3, ultima: 'Cansancio 6: mueres.' } } : {}) }; });
        const msg = Number(o.cansancio) > 0 ? `Ganas ${o.cansancio} nivel${Number(o.cansancio) > 1 ? 'es' : ''} de Cansancio.` : 'Se te quita un nivel de Cansancio.';
        setAvisoEstado(msg); emitir('avisoMesa', msg);
        return;
      }
      // Recurso gastado que declara el jugador sin abrir el mazo: un espacio de conjuro o un uso de un rasgo
      if (o.gastar) {
        const g = o.gastar;
        if (g.espacio) {
          const L = Math.max(1, Math.min(9, Number(g.espacio) || 1));
          const { slots: sl = [], pact: pa = null } = refArea.current; // los de ahora (pudo subir de nivel)
          const libre = (estadoRef.current.used?.[L] || 0) < (sl[L - 1] || 0);
          const pacto = !libre && pa && pa.lvl === L && (estadoRef.current.pactUsed || 0) < pa.n;
          if (!libre && !pacto) { const msg = `No te quedan espacios de nivel ${L}.`; setAvisoEstado(msg); emitir('avisoMesa', msg); return; }
          if (pacto) set((e) => ({ pactUsed: (e.pactUsed || 0) + 1 })); else set((e) => ({ used: { ...e.used, [L]: (e.used?.[L] || 0) + 1 } }));
          setAvisoEstado(`Gastas un espacio de conjuro de nivel ${L}.`);
          return;
        }
        if (g.rasgo) {
          const q = sinTildes(g.rasgo).trim();
          const conUsos = (refArea.current.cards || []).filter((c) => c.uses?.n && !c.hidden);
          const c = conUsos.find((x) => sinTildes(x.name) === q) || conUsos.find((x) => q && (sinTildes(x.name).includes(q) || q.includes(sinTildes(x.name))));
          if (!c) { const msg = `No encuentro «${g.rasgo}» entre tus rasgos con usos.`; setAvisoEstado(msg); emitir('avisoMesa', msg); return; }
          if ((estadoRef.current.uses?.[c.key] || 0) >= c.uses.n) { const msg = `No te quedan usos de ${c.name}.`; setAvisoEstado(msg); emitir('avisoMesa', msg); return; }
          sumarUso(c, 1);
          setAvisoEstado(`Usas ${c.name}: te quedan ${c.uses.n - (estadoRef.current.uses?.[c.key] || 0) - 1}.`);
          return;
        }
        return;
      }
      // Ataque declarado en el modo narrativo («ataco con el hacha»): se abre esa misma carta y su ventana de
      // objetivo, igual que al tocarla (mismo bonificador, mismas acciones del turno, mismo veredicto del DM)
      if (o.atacarCon) {
        const { cards: cs, rollDe: rd, abrirCarta: ab, vaAlMapa: vm, apuntarArea: aa } = refArea.current;
        const q = sinTildes(o.atacarCon.nombre).trim();
        const usables = (cs || []).filter((c) => !c.hidden && (c.kind === 'weapon' || (c.kind === 'spell' && rd?.(c)) || (rd?.(c) && /ataque|attack/i.test(c.kind || ''))));
        const c = usables.find((x) => sinTildes(x.name) === q) || usables.find((x) => q && (sinTildes(x.name).includes(q) || q.includes(sinTildes(x.name))))
          || (q.split(/\s+/).filter((w) => w.length > 3).map((w) => usables.find((x) => sinTildes(x.name).includes(w))).find(Boolean));
        if (!c) {
          const msg = `No encuentro «${o.atacarCon.nombre}» entre tus cartas. Tienes: ${usables.filter((x) => x.kind === 'weapon').map((x) => x.name).slice(0, 5).join(', ') || 'ninguna arma'}.`;
          setAvisoEstado(msg); emitir('avisoMesa', msg); return;
        }
        ab?.(c.key);
        // Con el objetivo nombrado y a la vista se declara directo (mismas reglas que al tocarlo); si no, se elige
        setTimeout(() => {
          if (vm?.(c)) { aa?.(c); return; }
          const { objetivosMesa: os, declarar: dec } = refApoyo.current;
          const ob = o.atacarCon.objetivoId ? (os || []).find((x) => x.id === o.atacarCon.objetivoId) : null;
          if (ob && dec) dec(c, ob); else setDeclarando(c);
        }, 350);
        return;
      }
      // Descanso para todo el grupo, declarado por el DM
      if (o.descanso === 'largo') { descansoLargo(); if (preparar || trucoLinaje || maestrias) setHojaPreparar(true); emitir('reporte', 'terminó el descanso largo.'); return; }
      if (o.descanso === 'corto') {
        descansoCorto(); if (preparar?.memorizar) setHojaPreparar('corto'); emitir('reporte', 'terminó el descanso corto (puede gastar Dados de Golpe en «Vida y defensa»).');
        // Cada jugador decide sus Dados de Golpe: se le abre «Vida y defensa»
        setPestMesa('vida'); emitir('panelMazo', true);
        setAvisoEstado('Descanso corto: puedes gastar tus Dados de Golpe en «Vida y defensa».');
        return;
      }
      if (o.dano) danarN(Number(o.dano) || 0);
      if (o.cura) curarN(Number(o.cura) || 0);
      if (o.cond && CONDICIONES.some((c) => c.id === o.cond.id)) {
        const tiene = (estadoRef.current.condiciones || []).includes(o.cond.id);
        if (tiene !== !!o.cond.on) alternarCond(o.cond.id);
      }
    });
    return () => { quitarOrden(); quitar.forEach((f) => f()); };
  }, [enMesa, hpMax]); // eslint-disable-line react-hooks/exhaustive-deps
  const estadoRef = useRef(estado);
  estadoRef.current = estado;
  // Ataque del DM o ataque de oportunidad: ventana para responder (Escudo, recibir el daño, atacar…)
  const [avisoMesa, setAvisoMesa] = useState(null);
  const cartaEscudo = cards.find((c) => c.kind === 'spell' && c.spellId === 'escudo' && !c.hidden);
  const espacioEscudo = (() => {
    for (let L = 1; L <= slots.length; L++) if ((estado.used?.[L] || 0) < slots[L - 1]) return { tipo: 'espacio', nivel: L };
    if (pact && (estado.pactUsed || 0) < pact.n) return { tipo: 'pacto', nivel: pact.lvl };
    return null;
  })();
  const responderAtaque = (escudo) => {
    const a = avisoMesa.ataque;
    setAvisoMesa(null);
    if (escudo) {
      set((e) => ({
        reaccion: true,
        ...(espacioEscudo.tipo === 'pacto' ? { pactUsed: (e.pactUsed || 0) + 1 } : { used: { ...e.used, [espacioEscudo.nivel]: (e.used?.[espacioEscudo.nivel] || 0) + 1 } }),
        buffs: [...(e.buffs || []).filter((b) => b.key !== 'mesa-escudo'), { key: 'mesa-escudo', name: 'Escudo (reacción)', ca: 5, dur: 'hasta el inicio de tu turno' }],
      }));
      cargarGuarda(espacioEscudo.nivel || 1, 'Escudo');
      const falla = !a.critico && a.total < ac + (Number(a.cobertura) || 0) + 5;
      if (!falla) danarN(Number(a.dano) || 0);
      emitir('reporte', `lanza Escudo (CA ${ac + (Number(a.cobertura) || 0) + 5}): el ataque de ${a.de || 'su atacante'} ${falla ? 'falla' : `igual impacta, ${a.dano} de daño`}.`);
      return;
    }
    if (!a.pifia && (a.critico || a.total >= ac + (Number(a.cobertura) || 0))) { danarN(Number(a.dano) || 0); emitir('reporte', `recibe ${a.dano} de daño de ${a.de || 'un ataque'}.`); }
  };
  useEffect(() => {
    if (!enMesa) return;
    emitir('publicar', {
      reaccion: !!estado.reaccion,
      pg: hp, pgMax: hpMax, temp: estado.temp || 0, ca: ac, condiciones, cansancio, conc: estado.conc?.name || '',
      caido: hp === 0 && hpMax > 0, muerte: finMuerte === 'muerto' ? 'Muerto' : finMuerte === 'estable' ? 'Estable' : caido ? 'Salvando muerte' : '',
      espacios: slots.map((total, i) => ({ nivel: i + 1, total, usados: estado.used?.[i + 1] || 0 })).filter((x) => x.total),
      porAccion: ataquesPorAccionPj(cards),
      // Lo que cambia el movimiento en la mesa: Acción Astuta (Destrabarse o Correr como acción adicional) y teletransporte
      rasgos: {
        astuta: cards.some((c) => !c.hidden && /acci[oó]n astuta|cunning action|paso del viento|step of the wind|huida [aá]gil|nimble escape/i.test(c.name || '')),
        teleport: cards.some((c) => !c.hidden && /paso brumoso|misty step|paso fe[eé]rico|fey step|puerta dimensional|dimension door|paso del trueno|thunder step|paso lejano|far step|^teletransporte$|^teleport$/i.test(c.name || '')),
        // Trucos y conjuros que ponen cosas en el mapa: ilusiones, sonidos, marcas y luces
        ilusion: magiaDeIlusion(cards),
      },
      efectos: [...activos.map((a) => { const d = disponibles.find((x) => x.id === a.id); return { id: a.id, n: d?.aviso || d?.nombre || a.id, c: d?.color || '#a855f7' }; }), ...buffs.map((b) => ({ id: `buff-${b.key}`, n: b.nombre || b.name || 'Bendecido', c: '#eab308' }))],
      // Velocidad de más (conjuros sobre ti) y resistencias: la mesa las usa al moverte y al aplicarte daño
      velExtra, resist: [...new Set([...(stats?.resist || []), ...resistBuffs].map((t) => String(t).toLowerCase()))],
    });
  }, [enMesa, estado.reaccion, hp, hpMax, ac, estado.temp, estado.conc?.name, condiciones.join(), cansancio, finMuerte, JSON.stringify(estado.used || {}), activos.map((a) => a.id).join(), buffs.map((b) => b.key).join(), velExtra, resistBuffs.join(), cards.filter((c) => !c.hidden).map((c) => c.name).join('|')]); // eslint-disable-line react-hooks/exhaustive-deps
  const [efAbierto, setEfAbierto] = useState(nEfectos > 0);
  const nPrevio = useRef(nEfectos);
  useEffect(() => { if (nEfectos > nPrevio.current) setEfAbierto(true); nPrevio.current = nEfectos; }, [nEfectos]);
  const activar = (def) => {
    if (activos.some((a) => a.id === def.id)) return;
    const card = def.card;
    // gastaUso 'auto': gasta un uso de la carta si los tiene; si no, el recurso que pida (Canalizar, Forma Salvaje…)
    const usaUso = def.gastaUso === true || (def.gastaUso === 'auto' && !!card?.uses);
    if (usaUso && card?.uses && quedan(card) <= 0) { setAvisoEstado(`No te quedan usos de ${def.nombre}: se recuperan con el descanso.`); return; }
    if (usaUso && card?.uses) sumarUso(card, 1);
    const coste = !usaUso && card ? costeDe(card, reservas) : null;
    if (coste?.n && !coste.opcional && !coste.alternativa) {
      if (quedanRes(coste.reserva) < coste.n) { setAvisoEstado(`No te quedan ${reservas[coste.reserva].def.varios} para ${def.nombre}.`); return; }
      sumarUso(reservas[coste.reserva].card, coste.n);
    }
    if (enMesa && card) anunciarMesa(card);
    const f = def.efectos(datosEstado) || {};
    set((e) => ({
      activos: [...(e.activos || []).filter((a) => a.id !== def.id), { id: def.id, key: card?.key || '', desde: Date.now() }],
      // Furia (y parecidos): sueltas la Concentración al entrar
      ...(def.sinConjuros && e.conc ? { conc: null, concDano: null, concAviso: `${e.conc.name} terminó: entraste en ${def.nombre}.` } : {}),
    }));
    if (f.temp) ponerTemp(f.temp, def.nombre);
    setAvisoEstado('');
    // PG temporales con dados (Forma de Pavor: 1d10 + nivel de Brujo)
    if (f.tempDados) { const t = tirarDados(f.tempDados).total; ponerTemp(t, def.nombre); setAvisoEstado(`${def.nombre}: ${t} PG temporales (${f.tempDados}).`); }
    if (navigator.vibrate) navigator.vibrate(def.id === 'furia' ? [40, 30, 80] : 30);
  };
  const terminar = (id) => set((e) => ({ activos: (e.activos || []).filter((a) => a.id !== id) }));

  // ---------- Espacios de conjuro
  const tocarEspacio = (nivel, i) => set((e) => {
    const usados = e.used?.[nivel] || 0;
    return { used: { ...e.used, [nivel]: i < usados ? i : i + 1 } };
  });
  const tocarPacto = (i) => set((e) => ({ pactUsed: i < (e.pactUsed || 0) ? i : i + 1 }));

  // ---------- Usos limitados de cada carta
  // Multiclase: un filtro por clase (las cartas de clase, subclase y conjuros llevan c.clase)
  const tiposTodos = useMemo(() => {
    const ids = [...new Set(cards.map((c) => c.clase).filter(Boolean))];
    return ids.length > 1 ? [...TIPOS, ...ids.map((id) => ({ key: `clase_${id}`, label: `Clase: ${SELLO_CLASE[id]?.[2] || id}`, test: (c) => c.clase === id }))] : TIPOS;
  }, [cards]);
  const [utilAbierto, setUtilAbiertoRaw] = useState(() => { try { return localStorage.getItem('zazu_mazo_util') === '1'; } catch { return false; } });
  const setUtilAbierto = (v) => { setUtilAbiertoRaw(v); try { localStorage.setItem('zazu_mazo_util', v ? '1' : '0'); } catch { /* sin almacenamiento */ } };
  const usados = (c) => Math.min(c.uses?.n || 0, estado.uses?.[c.key] || 0);
  const quedan = (c) => (c.uses?.n || 0) - usados(c);
  const tocarUso = (c, i) => set((e) => {
    const u = Math.min(c.uses.n, e.uses?.[c.key] || 0);
    return { uses: { ...e.uses, [c.key]: i < u ? i : i + 1 } };
  });
  const sumarUso = (c, delta) => set((e) => ({ uses: { ...e.uses, [c.key]: Math.max(0, Math.min(c.uses.n, (e.uses?.[c.key] || 0) + delta)) } }));

  // ---------- Reservas de clase (puntos de hechicería y del monje, Canalizar Divinidad, Inspiración, Forma Salvaje…)
  const reservas = useMemo(() => reservasDe(cards), [cards]);
  const quedanRes = (id) => (reservas[id] ? quedan(reservas[id].card) : 0);
  const totalRes = (id) => reservas[id]?.card.uses.n || 0;
  const avisoCarta = (key, aviso) => {
    setHechizo({ key, n: Date.now(), libre: true, aviso });
    clearTimeout(fxTimer.current);
    fxTimer.current = setTimeout(() => setHechizo(null), 1700);
    if (navigator.vibrate) navigator.vibrate(25);
  };
  // Gasta n de una reserva por una carta. Devuelve false si no alcanza
  const pagar = (id, n, carta) => {
    const r = reservas[id];
    if (!r || quedanRes(id) < n) return false;
    sumarUso(r.card, n);
    if (carta) avisoCarta(carta.key, `${n} ${r.def.corto === 'PG' ? 'PG' : nombreReserva(r.def, n)} · quedan ${quedanRes(id) - n}`);
    return true;
  };
  const [cuanto, setCuanto] = useState(null); // { carta, reserva, min, max, valor, titulo }
  const [convertir, setConvertir] = useState(null); // { carta, conv }
  const cambiarEspacio = (L, delta) => set((e) => ({ used: { ...e.used, [L]: (e.used?.[L] || 0) + delta } })); // negativo = espacio creado (dura hasta el Descanso Largo)

  // Los usos «por temporada» (Liga) no vuelven con el descanso largo
  // Paladín y Explorador: la lista de antes del primer cambio queda fija hasta el próximo descanso largo
  const prepararHoy = (ids) => { if (preparar?.soloUno && !estado.baseDL) set({ baseDL: [...preparar.preparados] }); onPreparar?.(ids); };
  // Lo que el descanso largo deja cambiar una sola vez: un conjuro (Paladín, Explorador) y una maestría de arma
  const descansoLargo = () => {
    if ((estado.muerte?.mal || 0) >= 3) { setAvisoEstado('Estás muerto: descansar no te devuelve la vida.'); return; }
    descansoLargoYa();
  };
  const descansoLargoYa = () => {
    // Objetos con cargas que vuelven en parte al amanecer (1d3, 1d6 + 1…): se tiran aquí, fuera del cambio de estado
    const parciales = {}; const avisos = [];
    cards.filter((c) => c.uses?.rec && (estado.uses?.[c.key] || 0) > 0).forEach((c) => {
      const usadas = Math.min(c.uses.n, estado.uses[c.key]);
      const t = /^\d+$/.test(c.uses.rec) ? Number(c.uses.rec) : tirarDados(c.uses.rec).total;
      parciales[c.key] = Math.max(0, usadas - t);
      avisos.push(`${c.name}: +${Math.min(t, usadas)} (${c.uses.rec})`);
    });
    descansoLargoBase(parciales);
    terminarSintonias();
    if (avisos.length) setTimeout(() => setAvisoEstado(`Cargas que vuelven al amanecer: ${avisos.join(' · ')}.`), 50);
  };
  const descansoLargoBase = (parciales = {}) => set((e) => ({ contadores: [], baseDL: preparar?.soloUno ? [...preparar.preparados] : null, maestriaDL: false, augurioListo: true, augurio: null, augurioProx: null, dadosRec: [], suerteUsada: 0, inspiracion: esIngenioso || !!e.inspiracion, cansancio: Math.max(0, (Number(e.cansancio) || 0) - 1), resurgir: false, hp: null, temp: 0, tempDe: '', acMod: 0, guarda: null, buffs: [], activos: [], dgUsados: {}, used: {}, pactUsed: 0, conc: null, concDano: null,
    uses: { ...Object.fromEntries(Object.entries(e.uses || {}).filter(([k]) => ['T', 'X', 'C'].includes(cards.find((c) => c.key === k)?.uses?.rest))), ...Object.fromEntries(Object.entries(parciales).filter(([, v]) => v > 0)) } }));
  // Sintonía (Guía del DM 2024): sintonizarse o dejar un objeto lleva un descanso corto dedicado a él
  const terminarSintonias = () => {
    const r = completarSintonias(baulRef.current);
    if (!r) return;
    onBaulRef.current?.(r.baul);
    setTimeout(() => setAvisoEstado((prev) => `${prev ? `${prev} ` : ''}${r.texto}.`), 80);
  };
  // Memorizar Conjuro (Mago 5): tras un descanso corto cambia UN preparado por otro del libro
  const descansoCorto = () => { terminarSintonias(); descansoCortoBase(); };
  const descansoCortoBase = () => set((e) => {
    const uses = { ...e.uses };
    const baseDC = preparar?.memorizar ? [...preparar.preparados] : null;
    // Un descanso corto dura 1 hora: termina los conjuros de concentración de hasta 1 h
    const conc = e.conc && e.conc.rondas - e.conc.ronda >= 600 ? { ...e.conc, ronda: e.conc.ronda + 600 } : null;
    cards.forEach((c) => {
      if (c.uses?.rest === 'DC') delete uses[c.key];
      else if (c.uses?.short && uses[c.key]) uses[c.key] = Math.max(0, uses[c.key] - c.uses.short); // p. ej. Furia: recupera 1
    });
    // Los estados cortos (Furia, Esquivar…) no sobreviven a la hora de descanso
    const activos = (e.activos || []).filter((a) => !disponibles.find((x) => x.id === a.id)?.corto);
    return { pactUsed: 0, uses, conc, concDano: conc ? e.concDano : null, activos, baseDC };
  });

  // ---------- Lanzar conjuros
  const opcionLanzar = (c) => {
    if (!c || c.kind !== 'spell' || !c.spellLevel) return null;
    if (c.via && c.uses && quedan(c) > 0) return { tipo: 'gratis', label: `Usar gratis (${c.via})` };
    const pre = c.via ? 'Uso gratis gastado · ' : '';
    // Con multiclase se puede usar el pacto o los espacios normales (PHB 2024): el que elijas, o el más bajo
    const l = opcionesEspacio(c);
    if (l.length) return l.find((o) => `${o.tipo}${o.nivel}` === nivelElegido[c.key]) || l[0];
    const alcanzaPacto = pact && pact.lvl >= c.spellLevel;
    const alcanzaEsp = c.spellLevel <= slots.length;
    if (!alcanzaPacto && !alcanzaEsp) {
      const max = Math.max(slots.length, pact?.lvl || 0);
      return { tipo: 'nada', label: max ? `${pre}necesita espacio Nv ${c.spellLevel}; tu máximo es Nv ${max}${pact ? ` (pacto Nv ${pact.lvl})` : ''}` : `${pre}no tienes espacios de conjuro` };
    }
    if (c.ritual) return { tipo: 'nada', label: `${pre}sin espacios: lánzalo como Ritual` };
    return { tipo: 'nada', label: `${pre}sin espacios Nv ${c.spellLevel}+ (${alcanzaPacto && !alcanzaEsp ? 'Desc. corto' : alcanzaPacto ? 'Desc. corto o largo' : 'Desc. largo'})` };
  };
  // Todos los espacios con los que puedes lanzarlo ahora: el de pacto y los normales de su nivel o más
  const opcionesEspacio = (c) => {
    if (!c || c.kind !== 'spell' || !c.spellLevel) return [];
    const l = [];
    for (let L = c.spellLevel; L <= slots.length; L++) {
      if ((estado.used?.[L] || 0) < slots[L - 1]) l.push({ tipo: 'espacio', nivel: L, label: `Lanzar · gasta espacio Nv ${L}` });
    }
    if (pact && pact.lvl >= c.spellLevel && (estado.pactUsed || 0) < pact.n) {
      const o = { tipo: 'pacto', nivel: pact.lvl, label: `Lanzar · espacio de pacto Nv ${pact.lvl}` };
      // El pacto vuelve con un descanso corto: va primero si es de un nivel igual o menor que el normal más bajo
      if (!l.length || pact.lvl <= l[0].nivel) l.unshift(o); else l.push(o);
    }
    return l;
  };
  // Animación al lanzar: círculo arcano, destellos y aviso de lo gastado
  const [hechizo, setHechizo] = useState(null);
  const fxTimer = useRef(null);
  useEffect(() => () => clearTimeout(fxTimer.current), []);
  // Concentración: solo un conjuro a la vez. Si ya mantienes uno, se pide confirmar antes de soltarlo.
  // Abre los dados de una tirada de «Tus tiradas»: ataque si tiene golpe, si no daño o curación
  // Tiradas ajustadas por los estados activos: Furia suma al daño con Fuerza, Arma Sagrada al ataque con armas
  // y Ataque Temerario da Ventaja. La lista «Tus tiradas» y los dados usan los mismos números.
  // Estados y conjuros sobre ti en tus tiradas: Furia, Arma Sagrada, Arma Mágica, Ataque Temerario, Hechicería
  // Innata, Invisibilidad Mayor, Presciencia…
  const conEstados = (r) => {
    const fue = usaFuerza(r);
    const esArma = r.grupo === 'Armas';
    const g = leerGolpe(r.hit);
    const ataque = g != null && r.hit !== 'sin tirada' && !/^salv/i.test(r.hit || '') && r.grupo !== 'Curación' && r.grupo !== 'Extras al impactar';
    const conjuro = ataque && !esArma && r.grupo !== 'Armas';
    const masDano = (fue ? ef.danoFUE : 0) + (esArma ? ef.danoArma : 0);
    const masAtq = esArma ? ef.atqArma : 0;
    const fuentesV = [...(fue ? ef.ventAtqFUE : []), ...(ataque ? ef.ventAtq : []), ...(conjuro ? ef.ventConj : [])];
    const cdMas = /^salv/i.test(r.hit || '') ? ef.cdConj : 0;
    if (!masDano && !masAtq && !fuentesV.length && !cdMas) return r;
    const fuentesA = esArma ? ef.fuentesAtq : [];
    const nDano = [...(fue && ef.danoFUE ? [['Furia', ef.danoFUE]] : []), ...(esArma ? ef.fuentesDano : [])];
    return {
      ...r,
      hit: masAtq && g != null ? fmt(g + masAtq) : cdMas ? String(r.hit).replace(/CD\s*(\d+)/i, (_, n) => `CD ${Number(n) + cdMas}`) : r.hit,
      desglose: masAtq ? [...(r.desglose || []), ...fuentesA] : r.desglose,
      dmg: masDano ? sumarADano(r.dmg, masDano) : r.dmg,
      opciones: masDano && r.opciones ? r.opciones.map((o) => ({ ...o, dmg: sumarADano(o.dmg, masDano) })) : r.opciones,
      nota: [r.nota, ...nDano.map(([n, v]) => `${n} +${v}`), ...fuentesA.map(([n, v]) => `${n} +${v} ataque`), fuentesV.length ? `Ventaja (${fuentesV.join(', ')})` : '', cdMas ? `CD +${cdMas} (${ef.fuenteCd})` : ''].filter(Boolean).join(' · '),
      ventaja: fuentesV.length ? 'ventaja' : r.ventaja,
      notasVentaja: [...nDano.map(([n, v]) => `${n}: +${v} al daño (ya sumado)`), ...fuentesA.map(([n, v]) => `${n}: +${v} al ataque (ya sumado)`), ...fuentesV.map((n) => `Ventaja por ${n}`)],
      conEstado: true,
    };
  };
  const abrirTirada = (r0) => {
    const r = conEstadosMesa(conEstados(r0));
    const golpe = leerGolpe(r.hit);
    const dano = leerTirada(r.dmg) ? r.dmg : null;
    const cura = r.grupo === 'Curación';
    const comun = { mesaAtaque: r.mesaAtaque, titulo: r.name, veces: r.veces, nombreVez: r.nombreVez, opciones: r.opciones, gwf: r.gwf, tipos: r.tipos, partes: r.partes, tipoAzar: r.tipoAzar, ventaja: r.ventaja, notasVentaja: r.notasVentaja };
    if (!cura && golpe != null && r.hit !== 'sin tirada') { setTirada({ ...comun, tipo: 'golpe', golpe, desglose: r.desglose, dano, tipoDano: r.tipo }); return; }
    if (dano) setTirada({ ...comun, tipo: 'dano', dano, tipoDano: cura ? (r.tipo === 'PG temporales' ? 'PG temporales' : 'PG recuperados') : r.tipo, ...(/^salv\. /.test(r.hit) ? { prueba: r.hit.replace(/^salv\. /, 'Salvación ') } : {}) });
  };
  // ---------- Combate en la mesa: declarar carta y objetivo; la tirada lleva la ventaja/desventaja de la mesa
  const [objetivosMesa, setObjetivosMesa] = useState(() => ultimo('objetivos') || []);
  const [econMesa, setEconMesa] = useState(() => ultimo('econMesa') || null);
  useEffect(() => {
    if (!enMesa) return undefined;
    const a = escuchar('objetivos', (l) => setObjetivosMesa(l || []));
    const b = escuchar('econMesa', setEconMesa);
    return () => { a(); b(); };
  }, [enMesa]);
  const mesaObj = useRef(null); // lo declarado, para la próxima tirada
  const [declarando, setDeclarando] = useState(null); // carta
  const hilosConEspacio = useRef(new Set()); // ataques de conjuros con nivel: ya gastaron el espacio al declararlos
  const hilosTirados = useRef(new Set()); // ataques en los que ya se tiró algo (golpe o daño)
  const moverMarca = useRef(false); // la próxima declaración de la marca (Maleficio, Marca del Cazador) solo la cambia de objetivo
  const porAccion = ataquesPorAccionPj(cards);
  const rollDe = (c) => { const r = conShl((stats?.rolls || []).find((x) => x.key === c?.key)); const n = nivelLanzado.current[c?.key]; return n ? escalarTirada(r, c, n) : r; };
  // Alcance para la mesa, con lo que cambia la desventaja de tener un enemigo pegado: solo cuenta en tiradas de
  // ataque (no en conjuros de salvación) y no la sufren Experto en Ballestas (ballestas) ni Francotirador de Conjuros
  const tieneDote = (id) => cards.some((x) => x.key === `feat_${id}`);
  const alcanceMesa = (c) => ({
    ...alcanceCarta(c),
    ataque: c?.kind === 'weapon' || leerGolpe(rollDe(c)?.hit) != null,
    sinDesvPegado: (c?.kind === 'weapon' && /ballesta|crossbow/i.test(c.name || '') && tieneDote('experto-ballestas')) || (c?.kind === 'spell' && tieneDote('francotirador-conjuros')),
  });
  const bloqueoTurno = (c) => {
    const coste = costeTurno(c);
    if (!econMesa?.combate || !coste) return '';
    if (coste === 'r') return estado.reaccion ? 'Ya usaste tu reacción esta ronda.' : '';
    if (!econMesa.miTurno) return 'No es tu turno: solo puedes usar reacciones.';
    const e = econMesa.econ || {};
    if (coste === 'b') return e.b ? 'Ya usaste tu acción adicional.' : '';
    const ataque = c.kind === 'weapon' || leerGolpe(rollDe(c)?.hit) != null;
    if (ataque && c.kind === 'weapon' && e.a && e.at > 0 && e.at < porAccion) return '';
    return e.a ? (e.at ? `Ya hiciste ${porAccion > 1 ? `tus ${porAccion} ataques` : 'tu ataque'} de la acción.` : 'Ya usaste tu acción.') : '';
  };
  const nuevoHilo = () => `h${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  // extra.coste: 'r' para un ataque de oportunidad (fuera de tu turno, gasta la reacción)
  const declarar = (c, obj, extra = {}) => {
    { const bloq = extra.coste === 'r' ? (estado.reaccion ? 'Ya usaste tu reacción esta ronda.' : '') : bloqueoTurno(c); if (bloq) { setDeclarando(null); setAvisoEstado(bloq); return; } }
    if (obj && esCuracionPorPuntos(c)) { curarPorPuntos(c, obj); return; }
    // Un conjuro con nivel necesita espacio (o uso gratis): si no hay, no se declara
    const opc = c.kind === 'spell' && c.spellLevel ? opcionLanzar(c) : null;
    if (opc?.tipo === 'nada') { setDeclarando(null); set({ concAviso: `${c.name}: ${opc.label}.` }); return; }
    // Mover la marca (su objetivo cayó): con tu acción adicional pasa a otra criatura, sin gastar otro espacio
    const mover = moverMarca.current && esMarca(c) && estado.conc?.key === c.key; moverMarca.current = false;
    if (mover) {
      if (!obj) { setDeclarando(null); return; }
      setDeclarando(null); if (partido) cerrarGrande();
      set({ marcado: { key: c.key, id: obj.id, nombre: obj.nombre } });
      emitir('declarar', { hilo: nuevoHilo(), carta: `${c.name} (cambia de objetivo)`, coste: 'b', ataque: false, porAccion, objetivoId: obj.id, objetivoNombre: obj.nombre, modo: 'normal', motivos: [] });
      setAvisoEstado(`${c.name} ahora marca a ${obj.nombre}.`);
      return;
    }
    const alc = alcanceMesa(c);
    const m = obj ? modoAtaque(obj, alc) : null;
    const coste = extra.coste || costeTurno(c);
    const r = rollDe(c);
    const hilo = nuevoHilo();
    mesaObj.current = obj ? { obj, m, hilo } : null;
    setDeclarando(null);
    if (partido) cerrarGrande();
    emitir('declarar', { hilo, carta: c.name, coste, ataque: c.kind === 'weapon', porAccion, objetivoId: obj?.id || null, objetivoNombre: obj?.nombre || '', modo: m?.modo || 'normal', motivos: [...(m?.pro || []), ...(m?.contra || [])] });
    if (coste === 'r') set({ reaccion: true });
    // La marca recuerda a quién marcaste: sus dados se suman solos al dañarlo
    if (esMarca(c) && obj) set({ marcado: { key: c.key, id: obj.id, nombre: obj.nombre } });
    if (c.kind === 'spell' && c.spellLevel) hilosConEspacio.current.add(hilo);
    // Conjuro con nivel: gasta el espacio y abre su tirada. Truco: se tira directo (y se concentra si hace falta)
    if (c.kind === 'spell' && c.spellLevel) { lanzar(c); return; }
    if (c.kind === 'spell' && c.conc) lanzar(c);
    if (r && !esMarca(c)) abrirTirada(r); else mesaObj.current = null;
  };
  // ---------- Apoyo a aliados: curar, dar dados (Bendición, Inspiración Bárdica, Guía…)
  const rollCura = (c) => /^PG/i.test(rollDe(c)?.tipo || '');
  const esApoyo = (c) => !!apoyoDe(c) || esCuracionPorPuntos(c) || rollCura(c);
  const [elegidosApoyo, setElegidosApoyo] = useState([]);
  const darApoyo = (c, objs) => {
    const a = apoyoDe(c);
    setDeclarando(null); setElegidosApoyo([]);
    if (partido) cerrarGrande();
    if (c.kind === 'spell' && c.spellLevel) { const opc = opcionLanzar(c); if (opc?.tipo === 'nada') { set({ concAviso: `${c.name}: ${opc.label}.` }); return; } lanzar(c); }
    else if (c.uses) { if (quedan(c) <= 0) { setAvisoEstado(`No te quedan usos de ${c.name}.`); return; } sumarUso(c, 1); }
    emitir('declarar', { carta: c.name, coste: costeTurno(c), ataque: false, porAccion, objetivoId: objs[0]?.id || null, objetivoNombre: objs.map((o) => o.nombre).join(', '), modo: 'normal', motivos: [] });
    emitir('apoyo', { objetivos: objs.map((o) => o.id), dado: { nombre: a.nombre, caras: a.caras, persistente: !!a.persistente, cuando: a.cuando } });
  };
  const curarPorPuntos = async (c, obj) => {
    setDeclarando(null);
    const coste = costeDe(c, reservas);
    const res = coste?.reserva ? reservas[coste.reserva] : null;
    const tope = res ? quedanRes(coste.reserva) : 99;
    const txt = await pedirTexto(`¿Cuántos PG le das a ${obj.nombre}?${res ? ` Te quedan ${tope}.` : ''}`, String(Math.min(5, tope)), { si: 'Curar' });
    const n = Math.max(0, Math.min(tope, Number(txt) || 0));
    if (!n) return;
    if (res) sumarUso(res.card, n);
    if (partido) cerrarGrande();
    emitir('declarar', { carta: c.name, coste: costeTurno(c), ataque: false, porAccion, objetivoId: obj.id, objetivoNombre: obj.nombre, modo: 'normal', motivos: [] });
    emitir('tirada', { texto: `${c.name}: ${n} PG recuperados · a ${obj.nombre}`, ataque: { objetivoId: obj.id, objetivoNombre: obj.nombre, carta: c.name, fase: 'dano', total: n, cura: true } });
  };
  // Desde la ficha de un aliado en el mapa: «Apoyar con…»
  const refApoyo = useRef({});
  refApoyo.current = { cards, objetivosMesa, declarar, curarPorPuntos };
  useEffect(() => {
    if (!enMesa) return undefined;
    const a = escuchar('declararEn', ({ key, nombre, objetivoId }) => {
      const { cards: cs, objetivosMesa: os, declarar: dec, curarPorPuntos: cpp } = refApoyo.current;
      // Por su clave o, en fichas publicadas antes, por su nombre
      const c = cs.find((x) => key && x.key === key) || cs.find((x) => !x.hidden && nombre && x.name === nombre); const o = os.find((x) => x.id === objetivoId);
      if (!c || !o) return;
      if (apoyoDe(c)) { setElegidosApoyo([o.id]); setDeclarando(c); } else if (esCuracionPorPuntos(c)) cpp(c, o); else dec(c, o);
    });
    const b = escuchar('pedirIniciativa', () => tirarIniciativaRef.current?.());
    return () => { a(); b(); };
  }, [enMesa]);
  useEffect(() => {
    if (!enMesa) return;
    emitir('apoyosMesa', cards.filter((c) => !c.hidden && esApoyo(c)).map((c) => ({ key: c.key, name: c.name })));
  }, [enMesa, cards]); // eslint-disable-line react-hooks/exhaustive-deps
  // Si hay combate y te falta la iniciativa (por ejemplo, entraste después), se te pide una vez
  const iniPedida = useRef(false);
  useEffect(() => {
    if (!enMesa) return;
    if (!econMesa?.combate) { iniPedida.current = false; return; }
    if (econMesa.ini == null && !iniPedida.current && stats?.init != null) { iniPedida.current = true; setTimeout(() => tirarIniciativaRef.current?.(), 600); }
  }, [enMesa, econMesa?.combate, econMesa?.ini]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- Augurio (Adivinación): d20 tirados de antemano que reemplazan cualquier tirada de d20
  // Suerte: Afortunado (puntos por descanso largo), Suerte del mediano (repite los 1) e Inspiración Heroica
  // Los puntos de Afortunado son los usos de su carta: la fila de Suerte, la carta y la tirada gastan lo mismo
  const cartaAfortunado = cards.find((c) => !c.hidden && /^(afortunado|lucky)$/i.test(String(c.name || '').trim()));
  const suerteMax = cartaAfortunado ? (cartaAfortunado.uses?.n || Number(stats?.prof) || 2) : 0;
  const suerteQueda = !cartaAfortunado ? 0 : cartaAfortunado.uses ? quedan(cartaAfortunado) : Math.max(0, suerteMax - (Number(estado.suerteUsada) || 0));
  const gastarSuerte = (n) => { if (!cartaAfortunado) return; if (cartaAfortunado.uses) sumarUso(cartaAfortunado, n); else set((e) => ({ suerteUsada: Math.max(0, (Number(e.suerteUsada) || 0) + n) })); };
  const esMediano = cards.some((c) => !c.hidden && /^suerte$/i.test(String(c.name || '').trim()) && /1 natural/i.test(c.desc || ''));
  const esIngenioso = cards.some((c) => !c.hidden && /^ingenioso$/i.test(String(c.name || '').trim()));
  const cartaAugurio = cards.find((c) => !c.hidden && /^(augurio|portent)$/i.test(String(c.name || '').trim()));
  const nAugurio = cards.some((c) => !c.hidden && /augurio mayor|greater portent/i.test(c.name || '')) ? 3 : 2;
  // En la mesa, si la partida empezó sin descanso largo, el Augurio se pide al DM antes de tirarlo
  const tirarAugurio = () => set({ augurio: Array.from({ length: nAugurio }, () => 1 + Math.floor(Math.random() * 20)), augurioPermitido: false });
  const puedeTirarAugurio = !enMesa || !!estado.augurioPermitido || !!estado.augurioListo;
  const pedirAugurio = () => { emitir('pedirActivacion', { clave: 'augurio', que: 'Augurio', detalle: `${nAugurio} d20` }); setAvisoEstado('Le pediste al DM preparar tu Augurio. Cuando lo permita, tiras los d20 aquí.'); };
  const usarAugurio = async (i, enOtro) => {
    const v = (estado.augurio || [])[i];
    if (v == null) return;
    const quitar = () => set((e) => ({ augurio: (e.augurio || []).filter((_, j) => j !== i) }));
    if (!enOtro) { quitar(); set({ augurioProx: v }); setAvisoEstado(`Tu próxima tirada de d20 será un ${v}.`); return; }
    const lista = objetivosMesa.map((o, k) => `${k + 1}. ${o.nombre}`).join('  ');
    const txt = await pedirTexto(`¿A quién le cambias la tirada? Escribe el número: ${lista}`, '1', { si: 'Usar Augurio' });
    const o = objetivosMesa[(Number(txt) || 0) - 1];
    if (!o) return;
    quitar();
    emitir('augurioA', { objetivoId: o.id, objetivoNombre: o.nombre, valor: v });
  };
  // Al abrir una tirada de d20: los dados que te dieron y el Augurio que tengas reservado
  const conApoyos = (t) => {
    if (!t || t.tipo !== 'golpe') return t;
    const rec = (estado.dadosRec || []).map((d) => ({ id: `rec-${d.id}`, signo: 1, caras: d.caras }));
    const notas = (estado.dadosRec || []).map((d) => `${d.nombre}${d.de ? ` de ${d.de}` : ''}: +1d${d.caras} (puedes quitarlo si no aplica)`);
    const aug = estado.augurioProx != null ? { d20Fijo: estado.augurioProx } : {};
    if (aug.d20Fijo != null) notas.push(`Augurio: el d20 es un ${aug.d20Fijo}`);
    return rec.length || aug.d20Fijo != null ? { ...t, ...aug, modD20Inicial: rec, notasVentaja: [...(t.notasVentaja || []), ...notas] } : t;
  };
  // Tras tirar el d20: se gastan los dados de un solo uso y el Augurio reservado
  const trasTirada = (r) => {
    if (!r || r.tipo !== 'golpe') return;
    const usados = new Set((r.extras || []).map((m) => String(m.id)).filter((id) => id.startsWith('rec-')).map((id) => id.slice(4)));
    set((e) => ({ augurioProx: null, dadosRec: (e.dadosRec || []).filter((d) => d.persistente || !usados.has(String(d.id))) }));
  };

  // Usar una carta sin objetivo (Furia, Esquivar, un conjuro sobre ti…): gasta su parte del turno y queda en la crónica
  const anunciarMesa = (c) => {
    const coste = costeTurno(c);
    emitir('declarar', { carta: c.name, coste, ataque: false, porAccion, objetivoId: null, objetivoNombre: '', modo: 'normal', motivos: [] });
    if (coste === 'r') set({ reaccion: true });
  };
  // ¿La carta apunta a alguien? (ataque, conjuro con tirada de ataque, salvación o dados de daño)
  const apunta = (c) => {
    if (!c || disponibles.some((x) => x.card?.key === c.key)) return false;
    if (c.kind === 'weapon') return true;
    const r = rollDe(c);
    if (!r) return false;
    return leerGolpe(r.hit) != null || /^salv/i.test(r.hit || '') || /\d+d\d+/i.test(r.dmg || '');
  };
  // Al usar la carta grande, se desvanece y vuelve a su lugar en la mano
  const [saliendo, setSaliendo] = useState(false);
  const cerrarGrande = () => { if (!grande) return; setSaliendo(true); setTimeout(() => { setGrande(false); setSaliendo(false); }, 320); };
  // ---------- Áreas: se apuntan en el mapa (todos la ven) y, al lanzar, la tirada va contra todos los de dentro
  const apuntarArea = (c) => {
    { const bloq = bloqueoTurno(c); if (bloq) { setAvisoEstado(bloq); return; } }
    const opc = c.kind === 'spell' && c.spellLevel ? opcionLanzar(c) : null;
    if (opc?.tipo === 'nada') { set({ concAviso: `${c.name}: ${opc.label}.` }); return; }
    if (partido) cerrarGrande();
    const r = rollDe(c);
    const nivel = opc?.nivel || c.spellLevel || 0;
    const al = c.alLanzar ? alNivel(c.alLanzar, nivel - (c.spellLevel || 0)) : null;
    const cd = Number(/CD\s*(\d+)/.exec(r?.hit || '')?.[1]) || stats?.spellDC || 10;
    emitir('apuntarArea', {
      key: c.key, carta: c.name, area: areaMesaDe(c, nivel), salv: al?.invoca ? '' : /^salv/i.test(r?.hit || '') ? r.hit : '', cura: rollCura(c),
      persistente: !!c.conc || !!al?.zona, conc: !!c.conc,
      ...(al?.zona ? { zona: { desvDistancia: !!al.zona.desvDistancia, resist: al.zona.resist || [] } } : {}),
      ...(al?.invoca ? { invocar: { ...al.invoca, cd } } : {}),
    });
  };
  // Área en la mesa: la del reverso, más grande si se lanza con un espacio mayor (zona del club), o el espacio de
  // la invocación (un enjambre Grande ocupa 2×2) dentro del alcance del conjuro
  const areaMesaDe = (c, nivel = c?.spellLevel || 0) => {
    const al = c?.alLanzar;
    if (al?.invoca) {
      const a = alcanceDe(c)?.alcance;
      const n = al.invoca.casillas || 1;
      return { forma: 'cuadrado', casillas: n, pies: n * 5, alcance: a?.tipo === 'distancia' ? a : { tipo: 'distancia', pies: 5, casillas: 1 } };
    }
    const base = areaDeCarta(c);
    const mas = base && al?.zona?.nivelPies ? al.zona.nivelPies * Math.max(0, nivel - (c.spellLevel || 0)) : 0;
    return mas ? { ...base, pies: base.pies + mas, casillas: Math.round((base.pies + mas) / 5) } : base;
  };
  // Invocación ya en el mapa: su tirada va contra un objetivo (morder a mano); si no, se pone en el mapa
  const invocaPuesta = (c) => !!(c?.alLanzar?.invoca && estado.conc?.key === c.key);
  const vaAlMapa = (c) => !!areaMesaDe(c) && !esApoyo(c) && !invocaPuesta(c);
  const refArea = useRef({});
  useEffect(() => {
    if (!enMesa) return undefined;
    return escuchar('areaLista', ({ key, objetivos, cancelada }) => {
      if (cancelada) return;
      const { cards: cs, rollDe: rd, lanzar: lz, abrirTirada: at, porAccion: pa } = refArea.current;
      const c = cs.find((x) => x.key === key);
      if (!c) return;
      const hilo = `h${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
      emitir('declarar', { hilo, carta: c.name, coste: costeTurno(c), ataque: false, porAccion: pa, objetivoId: null, objetivoNombre: objetivos.length ? objetivos.map((o) => o.nombre).join(', ') : 'el área', modo: 'normal', motivos: [] });
      const r = rd(c);
      mesaObj.current = r ? { area: true, objetivos, hilo } : null;
      if (c.kind === 'spell' && c.spellLevel) { lz(c); return; }
      if (c.kind === 'spell' && c.conc) lz(c);
      if (r) at(r);
    });
  }, [enMesa]);
  const conEstadosMesa = (r) => {
    const mo = mesaObj.current;
    if (!mo) return r;
    mesaObj.current = null;
    const cartaR = cards.find((x) => x.key === r.key);
    const mitad = /mitad/i.test(cartaR?.desc || '');
    if (mo.area) return { ...r, mesaAtaque: { hilo: mo.hilo, area: true, objetivos: mo.objetivos, objetivoNombre: `${mo.objetivos.length} en el área`, carta: r.name, salv: /^salv/i.test(r.hit || '') ? r.hit : '', cd: stats?.spellDC || null, mitad } };
    // Conjuro con salvación contra un solo objetivo: el DM tira (o pide) la salvación y aplica el daño
    if (/^salv/i.test(r.hit || '')) return { ...r, mesaAtaque: { hilo: mo.hilo, area: true, objetivos: [{ id: mo.obj.id, nombre: mo.obj.nombre }], objetivoNombre: mo.obj.nombre, carta: r.name, salv: r.hit, cd: stats?.spellDC || null, mitad } };
    const base = r.ventaja && r.ventaja !== 'normal' ? r.ventaja : 'normal';
    const modo = base === 'normal' ? mo.m.modo : mo.m.modo === 'normal' || mo.m.modo === base ? base : 'normal';
    return {
      ...r,
      ventaja: modo,
      notasVentaja: [...(r.notasVentaja || []), ...mo.m.pro.map((t) => `Ventaja: ${t}`), ...mo.m.contra.map((t) => `Desventaja o CA: ${t}`)],
      mesaAtaque: { hilo: mo.hilo, objetivoId: mo.obj.id, objetivoNombre: mo.obj.nombre, carta: r.name, cob: mo.obj.cob?.ca || 0, salv: /^salv/i.test(r.hit || '') ? r.hit : '' },
    };
  };
  const tirarIniciativaRef = useRef(null);
  const tirarIniciativa = () => {
    // Concentración Perfecta / Inspiración Superior: al tirar Iniciativa la reserva sube a un mínimo
    const notas = [];
    alTirarIniciativa(cards, reservas).forEach(({ reserva, minimo, rasgo }) => {
      const r = reservas[reserva]; const q = quedanRes(reserva); const objetivo = Math.min(minimo, r.card.uses.n);
      if (q < objetivo) { sumarUso(r.card, -(objetivo - q)); notas.push(`${rasgo}: vuelves a ${objetivo} ${r.def.varios}`); }
    });
    // Yelmo de alerta, Escudo centinela…: Ventaja en Iniciativa
    const vIni = stats?.ventajaIni || [];
    setTirada({ titulo: 'Iniciativa', tipo: 'golpe', golpe: stats.init, prueba: 'Prueba de iniciativa', desglose: stats.initDesglose, notasVentaja: [...notas, ...vIni.map((f) => `Ventaja por ${f}`)], ...(vIni.length ? { ventaja: 'ventaja' } : {}), mesaIniciativa: enMesa });
  };
  tirarIniciativaRef.current = stats?.init != null ? tirarIniciativa : null;
  const [cambioConc, setCambioConc] = useState(null); // carta que se quiere lanzar
  const concentrar = (c) => set({ conc: { key: c.key, name: c.name, dur: c.conc.dur, rondas: c.conc.rondas, ronda: 1 }, concDano: null, concAviso: '' });
  // Marca: conjuro de concentración que suma daño al impactar a quien marcaste (Maleficio, Marca del Cazador…)
  // Un golpe de la mesa contra un solo objetivo (no áreas, salvaciones ni varios proyectiles) espera al DM
  // En la mesa, «golpe» desde Tus tiradas pasa por elegir objetivo: así el DM recibe el ataque y anuncia si impacta
  const declararDesdeTiradas = (r) => {
    if (!enMesa || !r.key) return false;
    const c = cards.find((x) => x.key === r.key);
    if (!c) return false;
    if (vaAlMapa(c)) apuntarArea(c); else setDeclarando(c);
    return true;
  };
  const esperaVeredicto = (t) => !!(enMesa && t?.tipo === 'golpe' && t.mesaAtaque && !t.mesaAtaque.area && !t.mesaAtaque.salv && t.dano);
  const rollMarca = (key) => (stats?.rolls || []).find((x) => x.key === key && x.grupo === 'Extras al impactar');
  const esMarca = (c) => !!(c?.conc && rollMarca(c.key));
  const marcaActiva = estado.conc ? rollMarca(estado.conc.key) : null;
  const [recuperar, setRecuperar] = useState(null); // { rec, elegidos: { nivel: cantidad } }
  const abrirRecuperar = (rec) => setRecuperar({ rec, elegidos: {} });
  const confirmarRecuperar = () => {
    const { rec, elegidos } = recuperar;
    let txt = '';
    if (rec.tipo === 'pacto') {
      const n = Math.min(estado.pactUsed || 0, rec.cantidad);
      set((e) => ({ pactUsed: Math.max(0, (e.pactUsed || 0) - n) }));
      txt = `${n} espacio${n > 1 ? 's' : ''} de pacto recuperado${n > 1 ? 's' : ''}`;
    } else {
      const pares = Object.entries(elegidos).map(([L, n]) => [Number(L), n]).filter(([, n]) => n > 0);
      if (!pares.length) return;
      set((e) => {
        const used = { ...e.used };
        pares.forEach(([L, n]) => { used[L] = Math.max(0, (used[L] || 0) - n); });
        return { used };
      });
      txt = `Recuperaste ${pares.map(([L, n]) => `${n > 1 ? `${n}× ` : ''}Nv ${L}`).join(', ')}`;
    }
    if (rec.tipo !== 'uno' && rec.card?.uses) sumarUso(rec.card, 1);
    // Bladesinger: la Recuperación Arcana también devuelve un uso de la Canción de la Espada
    if (/^(recuperaci[oó]n arcana|arcane recovery)$/i.test(rec.card?.name || '')) {
      const canto = cards.find((c) => c.uses && /^(bladesong|canci[oó]n de la (espada|hoja))$/i.test(String(c.name || '').trim()));
      if (canto && (estado.uses?.[canto.key] || 0) > 0) { sumarUso(canto, -1); txt += ' · +1 uso de la Canción'; }
    }
    setRecuperar(null);
    setHechizo({ key: rec.card.key, n: Date.now(), libre: true, aviso: txt });
    clearTimeout(fxTimer.current);
    fxTimer.current = setTimeout(() => setHechizo(null), 1800);
  };
  const [aQuien, setAQuien] = useState(null); // conjuro que puede ir sobre ti o sobre un aliado
  // Conjuros del club con efectos al lanzarlos: PG temporales y lo que queda sobre ti (escala con el espacio)
  const aplicarAlLanzar = (c, nivel, base = c?.alLanzar) => {
    if (!c || !base) return;
    const n = Math.max(0, (Number(nivel) || c.spellLevel || 0) - (c.spellLevel || 0));
    // Lo que depende del personaje: Acelerar duplica tu velocidad, Heroísmo usa tu modificador de aptitud mágica
    const castMod = Math.max(1, (Number(stats?.spellDC) || 10) - 8 - (Number(stats?.prof) || 2));
    const al = { ...base, ...(base.velDoble ? { vel: (Number(base.vel) || 0) + (Number(stats?.speed) || 30) } : {}), ...(base.tempTurno === 'castMod' ? { tempTurno: castMod } : {}),
      ...(base.hpMaxDados ? { hpMax: tirarDados(base.hpMaxDados).total } : {}) };
    const v = alNivel(al, n, (c.spellLevel || 0) + n);
    const b = buffDeConjuro(c, al, n);
    // Si ya hay un efecto de la misma carta (la CA de Escudo o Acelerar), se juntan
    if (b) set((e) => {
      const prev = (e.buffs || []).find((x) => x.key === c.key);
      const junto = prev ? { ...prev, ...b, ...(prev.ca ? { ca: prev.ca } : {}), lineas: [...new Set([...(prev.lineas || []), ...(b.lineas || [])])] } : b;
      return { buffs: [...(e.buffs || []).filter((x) => x.key !== c.key), junto], ...(b.hpMax && e.hp != null ? { hp: e.hp + b.hpMax } : {}) };
    });
    if (v.temp) ponerTemp(v.temp, c.name);
    if (v.tempTurno) ponerTemp(v.tempTurno, c.name);
    if (v.tempDados) { const t = tirarDados(v.tempDados).total + (Number(v.tempNivel) || 0) * n; ponerTemp(t, c.name); setAvisoEstado(`${c.name}: ${t} PG temporales.`); }
  };
  const lanzar = (c, confirmado = false, objetivo = null, modo = '', otroEspacio = false) => {
    if (ef.sinConjuros && c?.kind === 'spell') { set({ concAviso: `En ${ef.sinConjuros} no puedes lanzar conjuros ni concentrarte. Termínala primero.` }); return; }
    if (sinComp.length && c?.kind === 'spell') { set({ concAviso: `Llevas ${sinComp.join(' y ')} sin entrenamiento: no puedes lanzar conjuros (PHB 2024). Quítatela o cámbiala en Equipo.` }); return; }
    if (c?.conc && estado.conc && !confirmado) { setCambioConc(c); return; }
    if (c?.spellLevel === 0) { if (c.conc) concentrar(c); aplicarAlLanzar(c, 0, c.alLanzar || ALLANZAR_PHB[c.spellId]); return; } // truco con concentración: no gasta nada
    if ((PROPIOS[c?.spellId]?.aliado || ALLANZAR_PHB[c?.spellId]?.aliado) && !objetivo) { setAQuien(c); return; } // ¿sobre ti o sobre un aliado?
    // Conjuros con la etiqueta Ritual: se pregunta si va como ritual (10 minutos más, sin gastar espacio) o con espacio
    if (c?.ritual && c.spellLevel > 0 && !modo) { setRitual({ c, confirmado, objetivo }); return; }
    const op = modo === 'ritual' ? { tipo: 'ritual', nivel: c.spellLevel, label: 'Como ritual' } : opcionLanzar(c);
    if (!op || op.tipo === 'nada') return;
    if (op.tipo === 'espacio' || op.tipo === 'pacto') {
      const clave = enMesa && econMesa?.combate ? (econMesa.miTurno ? `mi-${turnoRef.current}` : '') : 'local';
      const u = ultimoEspacio.current;
      if (!otroEspacio && clave && u.clave === clave && (clave !== 'local' || Date.now() - u.t < 60000)) { setDosEspacios({ c, confirmado, objetivo, modo, enMesa: clave !== 'local' }); return; }
      ultimoEspacio.current = { clave, t: Date.now() };
    }
    if (c.conc) concentrar(c);
    const aviso = op.tipo === 'ritual' ? 'Ritual · +10 min' : esMarca(c) ? 'Objetivo marcado' : op.tipo === 'gratis' ? 'Uso gratis gastado' : op.tipo === 'pacto' ? 'Espacio de pacto gastado' : op.tipo === 'espacio' ? `Espacio Nv ${op.nivel} gastado` : '¡Lanzado!';
    setHechizo({ key: c.key, n: Date.now(), libre: op.tipo === 'gratis' || op.tipo === 'ritual', aviso });
    if (op.tipo === 'ritual' && enMesa) emitir('reporte', `lanza ${c.name} como ritual (10 minutos más, sin gastar espacio).`);
    clearTimeout(fxTimer.current);
    fxTimer.current = setTimeout(() => setHechizo(null), 1600);
    if (navigator.vibrate) navigator.vibrate([20, 40, 60]);
    if (op.tipo === 'gratis') sumarUso(c, 1);
    if (op.tipo === 'pacto') set((e) => ({ pactUsed: (e.pactUsed || 0) + 1 }));
    if (op.tipo === 'espacio') set((e) => ({ used: { ...e.used, [op.nivel]: (e.used?.[op.nivel] || 0) + 1 } }));
    if ((op.tipo === 'espacio' || op.tipo === 'pacto') && c.school === 'Abjuración') cargarGuarda(op.tipo === 'pacto' ? pact?.lvl || 1 : op.nivel, c.name);
    // Familiar, corcel, espíritus de «Invocar…»: se elige la forma y aparece en Compañeros
    if (companeroDe(c)) setInvocando({ def: companeroDe(c), card: c, nivel: op.tipo === 'espacio' ? op.nivel : op.tipo === 'pacto' ? pact?.lvl : c.spellLevel });
    // Adivinación Experta: al lanzar una Adivinación de nivel 2+ con un espacio, recuperas uno de nivel menor
    if (op.tipo === 'espacio') {
      const adiv = adivinacionExperta(cards, c, op.nivel);
      if (adiv && recuperables(slots, estado.used, adiv.maxNivel).length) setTimeout(() => abrirRecuperar(adiv), 700);
    }
    // Efecto sobre ti (Escudo, Armadura de Mago, Armadura de Agathys…)
    const p = PROPIOS[c.spellId];
    const nivel = op.nivel || (op.tipo === 'pacto' ? pact?.lvl : c.spellLevel) || c.spellLevel || 1;
    const enMi = !p?.aliado || objetivo === 'yo'; // sobre un aliado: no cambia tu CA
    if (p?.ca && enMi) set((e) => ({ buffs: [...(e.buffs || []).filter((b) => b.key !== c.key), { key: c.key, name: c.name, ca: p.ca, dur: p.dur, conc: !!p.conc }] }));
    if (p?.temp && enMi) ponerTemp(p.temp(nivel), c.name);
    aplicarAlLanzar(c, nivel);
    if (enMi && ALLANZAR_PHB[c.spellId]) aplicarAlLanzar(c, nivel, ALLANZAR_PHB[c.spellId]); // conjuros del Manual sobre ti
    // Si el conjuro tira dados (ataque, daño o curación), se abre su tirada. Las marcas (Maleficio, Marca del
    // Cazador) no: solo dejan al objetivo marcado y su dado se suma al impactarlo, desde «Sumar al daño»
    if (c.spellLevel > 0 && op.tipo !== 'ritual') nivelLanzado.current[c.key] = nivel; else delete nivelLanzado.current[c.key];
    // Lo que deja para ir gastando (Imagen Múltiple: 3 duplicados; Prayer of Mending: 5 curaciones +1 por nivel)
    { const ct = contadorDe(c, op.tipo === 'ritual' ? c.spellLevel : nivel); if (ct) set((e) => ({ contadores: [...(e.contadores || []).filter((x) => x.key !== c.key), ct] })); }
    const r = escalarTirada((stats?.rolls || []).find((x) => x.key === c.key), c, op.tipo === 'ritual' ? c.spellLevel : nivel);
    if (r && !p && !esMarca(c) && !c.alLanzar?.invoca) setTimeout(() => abrirTirada(r), 650); // la invocación muerde sola en la mesa
    // Detectar Magia, Identificar…: se abre el saber arcano para buscar lo que percibes
    else if (daSaber(c)) setTimeout(() => setSaber(c.name), 650);
  };
  refArea.current = { cards, rollDe, lanzar, abrirTirada, porAccion, vaAlMapa, apuntarArea, slots, pact };


  // ---------- Filtros
  // Filtra con un tipo, una forma de uso y la búsqueda (los contadores usan la misma regla)
  const filtrar = (tk, ak) => {
    const t = tiposTodos.find((x) => x.key === tk);
    const a = ACCIONES.find((x) => x.key === ak);
    const query = sinTildes(q.trim());
    return cards.filter((c) => {
      if (c.hidden) return false;
      if (t?.kinds && !t.kinds.includes(c.kind)) return false;
      if (t?.test && !t.test(c)) return false;
      if (a?.test && !a.test(c)) return false;
      if (!query) return true;
      const hay = sinTildes([c.name, c.tag, c.cost, c.costSub, c.left, c.right, c.req, textoPlano(c.desc)].join(' '));
      return query.split(/\s+/).every((w) => hay.includes(w));
    });
  };
  const visibles = useMemo(() => filtrar(tipo, accion), [cards, q, tipo, accion]); // eslint-disable-line react-hooks/exhaustive-deps
  // Cada número del panel cuenta lo que verías al elegirlo, con los demás filtros que ya tienes puestos (sin ocultas)
  const conteoTipo = (k) => filtrar(k, accion).length;
  const conteoAccion = (k) => filtrar(tipo, k).length;
  const filtrosActivos = (tipo !== 'all') + (accion !== 'all') + (q.trim() ? 1 : 0);
  const limpiar = () => { setQ(''); setTipo('all'); setAccion('all'); };

  // Escala la carta para que llene la pantalla disponible
  useLayoutEffect(() => {
    if (!enCartas) return undefined;
    const limpieza = [];
    if (verGrilla) {
      // Grilla: columnas de ~180 px que llenan el ancho; la carta se escala para caber
      const medirG = () => {
        const w = gridRef.current?.clientWidth || 0;
        if (!w) return;
        const cols = Math.max(2, Math.floor((w + 10) / 190));
        setGrid({ cols, g: Math.min(1, (w - (cols - 1) * 10) / cols / CARD_W) });
      };
      medirG();
      const roG = new ResizeObserver(medirG);
      if (gridRef.current) roG.observe(gridRef.current);
      limpieza.push(() => roG.disconnect());
    }
    if (!verCarta) return () => limpieza.forEach((f) => f());
    const medir = () => {
      const el = stageRef.current;
      if (!el) return;
      // En la mesa (carta abierta sobre el mapa) se reserva el pie para los usos y el botón de la acción: así no
      // tapan el texto de la carta. En el modo mazo solo, los botones flotan sobre ella como siempre.
      const reserva = partido ? RESERVA_MESA : RESERVA_ACCION;
      const s = Math.min((el.clientWidth - 24) / CARD_W, (el.clientHeight - 16 - reserva) / CARD_H, 2.4);
      setScale(Math.max(0.45, s)); // en un celular en horizontal la carta se achica para caber entera
    };
    medir();
    const ro = new ResizeObserver(medir);
    if (stageRef.current) ro.observe(stageRef.current);
    limpieza.push(() => ro.disconnect());
    return () => limpieza.forEach((f) => f());
  }, [enCartas, verGrilla, verCarta, contenedorCartas, contenedorGrande]);

  function irA(i, behavior = 'smooth') {
    const track = trackRef.current;
    if (!track || !visibles.length) return;
    const n = Math.max(0, Math.min(visibles.length - 1, i));
    track.scrollTo({ left: n * track.clientWidth, behavior });
    setIndex(n);
  }

  // Abrir una carta concreta (desde el mazo o desde la lista de usos)
  // pedidoCarta: avisa que se pidió una carta aunque las cartas ya estén a la vista (escritorio)
  const [pedidoCarta, setPedidoCarta] = useState(0);
  const abrirCarta = (key) => { limpiar(); pendingKey.current = key; setPedidoCarta((n) => n + 1); if (partido) setGrande(true); else { setGrilla(false); setView('cards'); } };
  refArea.current.abrirCarta = abrirCarta; // para el ataque declarado en el modo narrativo
  useEffect(() => {
    if (!verCarta) return;
    const key = pendingKey.current;
    pendingKey.current = null;
    requestAnimationFrame(() => {
      const i = key ? visibles.findIndex((c) => c.key === key) : -1;
      irA(i > 0 ? i : 0, 'instant');
      if (i <= 0) setIndex(Math.max(0, i));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verCarta, q, tipo, accion, pedidoCarta]);

  // Bloquea el scroll de la página detrás y escucha teclado
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'Escape') { if (drawer) setDrawer(false); else if (partido && grande) setGrande(false); else if (!partido) onClose(); }
      if (!verCarta) return;
      if (e.key === 'ArrowRight') irA(index + 1);
      if (e.key === 'ArrowLeft') irA(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev === 'hidden' ? '' : prev; window.removeEventListener('keydown', onKey); };
  });

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const n = Math.round(track.scrollLeft / track.clientWidth);
    if (n !== index) setIndex(n);
  };

  const conUsos = cards.filter((c) => c.uses && !c.hidden && c.key !== cartaAfortunado?.key);
  // Trucos y conjuros agrupados por nivel (en la mesa van junto a los espacios y los usos)
  const listaConjuros = useMemo(() => {
    const m = new Map();
    cards.filter((c) => c.kind === 'spell' && !c.hidden).forEach((c) => { const n = c.spellLevel || 0; if (!m.has(n)) m.set(n, []); m.get(n).push(c); });
    return [...m.entries()].sort((a, b) => a[0] - b[0]).map(([n, l]) => [n, l.sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base' }))]);
  }, [cards]);
  const hpPct = hpMax ? Math.round((hp / hpMax) * 100) : 0;
  const filtroLabel = [tiposTodos.find((t) => t.key === tipo)?.label, accion !== 'all' ? ACCIONES.find((a) => a.key === accion)?.label : '', q.trim() ? `«${q.trim()}»` : '']
    .filter(Boolean).join(' · ');

  // ======================================================================
  // Mochila y baúl: en la mesa van en su pestaña; fuera de ella, en la sección «Equipo» de abajo
  const [equipoVer, setEquipoVer] = useState('mochila');
  // La música que se puso en «Mundo» se apaga al salir del modo mazo
  useEffect(() => () => musicaLibre(false), []);
  // Al volver a «Personaje» (por ejemplo, después de «Ver carta») se vuelve al mismo punto donde estabas
  const homeRef = useRef(null);
  const homeScroll = useRef(0);
  useLayoutEffect(() => {
    if (view === 'home' && homeRef.current && homeScroll.current) homeRef.current.scrollTop = homeScroll.current;
  }, [view]);
  const seccionesEquipo = (
    <>
      {mochila && (partido || !onBaul || equipoVer === 'mochila') && <SeccionMesa activo={enMesa} id="mochila" titulo="Mochila">{mochila && cloneElement(mochila, { abiertoInicial: !partido })}</SeccionMesa>}

      {(partido || !mochila || equipoVer === 'baul') && <SeccionMesa activo={enMesa} id="baul" titulo="Baúl">
      {onBaul && <Baul baul={baul} nivel={stats?.nivel || 1} claseId={stats?.claseId || ''} puedeSubir={stats?.puedeSubir !== false} onCambio={onBaul} onSubirNivel={onSubirNivel} onAMochila={aMochila} abiertoInicial={!partido}
        liga={!!liga} maxSint={maxSint} armas={cards.filter((c) => c.kind === 'weapon').map((c) => ({ id: c.key.replace(/^wpn_/, ''), name: c.name }))} quien={{ clases: Object.keys(stats?.nivelesClase || {}), lanzador: !!stats?.caster, especie: stats?.especie || '', sinComp: stats?.objetosSinComp || [] }} />}
      </SeccionMesa>}
    </>
  );
  // CD de conjuros (la salvación que hacen tus objetivos): 8 + competencia + tu característica de lanzar (+ objetos)
  const cdsTexto = stats?.caster ? ((stats.cds?.length > 1 ? stats.cds : [{ ab: '', cd: stats.spellDC }]).map((x) => `${x.cd}${x.ab ? ` (${x.ab})` : ''}`).join(' · ')) : '';
  // Encabezado fijo: aparece cuando la vida y la armadura ya no se ven al bajar
  const anclaVida = useRef(null);
  const [fijoVisible, setFijoVisible] = useState(false);
  // Se compara con la caja que se desplaza (la vista del personaje): visible cuando la vida ya quedó arriba
  const revisarFijo = (caja) => {
    const el = anclaVida.current;
    if (!el || !caja) return;
    const v = el.getBoundingClientRect().bottom < caja.getBoundingClientRect().top + 8;
    setFijoVisible((x) => (x === v ? x : v));
  };
  const vistaPersonaje = (
    <div ref={homeRef} onScroll={(e) => { homeScroll.current = e.currentTarget.scrollTop; revisarFijo(e.currentTarget); }} className={`zm-home${caido ? ` is-caido${finMuerte ? ` is-${finMuerte}` : ''}` : ''}`}>
      <div className="zm-fijo-ancla">
        <div className={`zm-fijo${fijoVisible ? ' is-visible' : ''}`} aria-hidden={!fijoVisible} role="status" aria-label="Resumen de combate">
          <span title="Clase de Armadura"><small>CA</small><b className={ac !== stats?.ac ? 'is-mod' : ''}>{ac}</b></span>
          {auraActiva && <span className="zm-fijo-guarda" title="Salvaguarda Arcana: recibe el daño antes que tus PG"><small>Guarda</small><b>{guarda.pg}</b>/{guarda.max}</span>}
          <span title="Puntos de golpe"><small>PG</small><b className={hp <= hpMax / 2 ? 'is-low' : ''}>{hp}</b>/{hpMax}{estado.temp ? <em> +{estado.temp}</em> : null}</span>
          {cdsTexto && <span title="CD de tus conjuros: la salvación que hacen tus objetivos"><small>CD</small><b>{cdsTexto}</b></span>}
          {stats?.init != null && <span title="Iniciativa"><small>Ini</small><b>{fmt(stats.init)}</b></span>}
        </div>
      </div>
      <SeccionMesa activo={enMesa} id="vida" titulo="Vida y concentración">
      {!stats?.especial && (
        <section className="zm-hero">
          <div className="zm-portrait">
            {caido && <span className="zm-caido-sello">{finMuerte === 'muerto' ? 'Muerto' : finMuerte === 'estable' ? 'Estable' : 'Inconsciente'}</span>}
            {retro && haySprite(spriteHeroe) ? <SpriteSvg k={spriteHeroe} className="zr-sprite" /> : stats?.portrait ? (pixelCartas ? <RetratoPixel src={stats.portrait} /> : <img src={stats.portrait} alt="" />) : <span>{(title || '?').charAt(0)}</span>}
          </div>
          <div>
            <h2>{title}</h2>
            <p>{stats?.subtitle}</p>
            {cdsTexto && <p className="zm-cd" title="Los objetivos de tus conjuros tiran su salvación contra esta CD">CD de conjuros <b>{cdsTexto}</b> · ataque <b>{fmt(Number(stats.spellAtk) || 0)}</b></p>}
          </div>
          {liga?.faccion?.escudo && <img className="zm-liga-escudo" src={liga.faccion.escudo} alt={liga.faccion.name} title={`«${liga.faccion.lema}»`} />}
        </section>
      )}

      <div ref={anclaVida} className={stats?.especial ? 'zm-hero-especial' : 'zm-hero-hp'}>
      {stats?.especial && (
        // Carta especial: solo la imagen con su brillo y los datos del personaje (sin texto de reglas)
        <div className="zc-card zc-full zm-carta-especial" style={{ '--zc-full': `url("${stats.especial}")` }}>
          <span className="zc-full-bg" aria-hidden="true" />
          {retro && haySprite(spriteHeroe) && <SpriteSvg k={spriteHeroe} className="zr-sprite zr-sprite-especial" />}
          {caido && <span className="zm-caido-sello">{finMuerte === 'muerto' ? 'Muerto' : finMuerte === 'estable' ? 'Estable' : 'Inconsciente'}</span>}
          <div className="zm-especial-datos">
            <b>{title}</b>
            <span>{stats.especie}</span>
            <span>{stats.clase}{stats.subclase ? ` · ${stats.subclase}` : ''}</span>
            <em>Nivel {stats.nivel}</em>
            {cdsTexto && <em>CD de conjuros {cdsTexto}</em>}
          </div>
          <Brillo />
        </div>
      )}
      <section className={`zm-panel zm-hp${auraActiva ? ' is-aura' : ''}`}>
        {(() => {
          // Elegir el espacio que gastas (Acción Adicional) para recargar la guarda: 2 × su nivel
          const elegirEspacio = (
            <span className="zm-guarda-recargar" role="group" aria-label="Gastar un espacio para recargar la Salvaguarda">
              {slots.map((n, i) => ({ L: i + 1, libres: n - (estado.used?.[i + 1] || 0) })).filter((x) => x.libres > 0).map((x) => (
                <button key={x.L} type="button" onClick={() => recargarConEspacio(x.L)}>Nv {x.L} · +{2 * x.L}</button>
              ))}
              {!slots.some((n, i) => n - (estado.used?.[i + 1] || 0) > 0) && <small>Sin espacios libres</small>}
              <button type="button" onClick={() => setRecargando(false)} aria-label="Cancelar">×</button>
            </span>
          );
          // Mientras la Salvaguarda Arcana tenga PG, el bloque la muestra a ella (recibe el daño antes que tus PG)
          if (auraActiva) return (
            <>
              <p className="eyebrow" title="Abjurador: la guarda absorbe el daño antes que tus PG; al agotarse vuelves a ver tus PG">Salvaguarda Arcana · Abjurador</p>
              <div className="zm-hp-num">
                <b>{guarda.pg}</b><span>/ {guarda.max}</span>
                {recargando ? elegirEspacio : (
                  <em title="La guarda recibe el daño antes que tus PG; cuando llega a 0 vuelves a ver tus PG. Se rehace tras un Descanso Largo">protege tus PG {hp}/{hpMax}{estado.temp ? ` +${estado.temp}` : ''}{guarda.pg < guarda.max ? <> · <button type="button" className="zm-guarda-mas" onClick={() => setRecargando(true)}>recargar</button></> : ' hasta agotarse'}</em>
                )}
              </div>
              <div className="zm-hp-bar" aria-hidden="true">
                <i style={{ width: `${Math.round((guarda.pg / guarda.max) * 100)}%` }} />
              </div>
            </>
          );
          return (
            <>
              <p className="eyebrow">Puntos de golpe</p>
              <div className="zm-hp-num">
                <b className={hp <= hpMax / 2 ? 'is-low' : ''}>{hp}</b><span>/ {hpMax}</span>
                {estado.temp > 0 && <em>+{estado.temp} temporales{estado.tempDe ? ` · ${estado.tempDe}` : ''}</em>}
                {guardaMax > 0 && (recargando && guarda ? elegirEspacio : guarda
                  ? <button type="button" className="zm-guarda-chip" onClick={() => setRecargando(true)} title="La guarda sigue ahí con 0 PG: una Abjuración con espacio, o un espacio gastado con tu Acción Adicional, la recargan">Salvaguarda 0/{guarda.max} · recargar</button>
                  : <button type="button" className="zm-guarda-chip" onClick={() => cargarGuarda(0, 'a mano')} title="Se crea sola al lanzar aquí tu primera Abjuración con espacio tras un Descanso Largo. Tócalo si la lanzaste fuera del mazo">Crear Salvaguarda · {guardaMax} PG</button>)}
              </div>
              <div className="zm-hp-bar" aria-hidden="true">
                <i style={{ width: `${hpPct}%` }} />
              </div>
            </>
          );
        })()}
        <div className="zm-hp-ctrl">
          <button className="zm-btn zm-btn-dmg" onClick={danar} aria-label="Recibir daño">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c3 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 3-6.8 6-11z" /></svg>
            Daño
          </button>
          <input type="number" inputMode="numeric" min="1" value={hpAmount} onChange={(e) => setHpAmount(e.target.value)} aria-label="Cantidad de daño o curación" />
          <button className="zm-btn zm-btn-heal" onClick={curar} aria-label="Curar">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" /><circle cx="12" cy="12" r="9" /></svg>
            Curar
          </button>
        </div>
        {(() => {
          // Resistencia (PHB 2024): ese daño se reduce a la mitad, redondeando hacia abajo
          const rs = [...new Set([...(stats?.resist || []), ...resistBuffs].map((t) => String(t).toLowerCase()).filter(Boolean))];
          if (!rs.length) return null;
          return (
            <div className="zm-resist-dano">
              <button type="button" onClick={() => danarN(Math.floor(cantidad() / 2))}>Daño a la mitad</button>
              <small>Si es {rs.join(', ').replace(/, ([^,]+)$/, ' o $1')}: tienes resistencia (mitad, redondea hacia abajo).</small>
            </div>
          );
        })()}
        {caido && (
          <button className={`zm-muerte-aviso${finMuerte ? ` is-${finMuerte}` : ''}`} onClick={() => setMuerteAbierta(true)}>
            <b>{finMuerte === 'muerto' ? 'Has muerto' : finMuerte === 'estable' ? 'Estable a 0 PG' : 'A 0 PG'}</b>
            <span><i className="is-ok">{muerte.ok}</i> éxitos · <i className="is-mal">{muerte.mal}</i> fallos</span>
            <small>Ver salvaciones</small>
          </button>
        )}
        <div className="zm-hp-pie">
          {dadosGolpe.length > 0 && (
            <div className="zm-dg" title="En un descanso corto: tira el dado y suma tu CON para recuperar PG. Vuelven todos con el Descanso Largo.">
              <span>Dados de golpe</span>
              <div>
                {dadosGolpe.map((g) => {
                  const quedanDg = g.n - ((estado.dgUsados || {})[g.caras] || 0);
                  return (
                    <button key={g.caras} className="zm-dg-btn" disabled={quedanDg <= 0 || hp >= hpMax} onClick={() => gastarDadoGolpe(g.caras)}
                      aria-label={`Gastar un d${g.caras} (quedan ${quedanDg} de ${g.n})`}>
                      <b>d{g.caras}{conMod ? fmt(conMod) : ''}</b><small>{quedanDg}/{g.n}</small>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <div className="zm-temp">
            <span>PG temporales</span>
            {/* «+» abre, en el mismo lugar, cuántos PG temporales ganas: no se suman, queda el mayor (PHB 2024) */}
            {ganarTemp ? (
              <form className="zm-temp-ganar" onSubmit={(ev) => { ev.preventDefault(); const n = Number(ev.currentTarget.elements.n.value) || 0; if (n > 0) ponerTemp(n, 'a mano'); setGanarTemp(false); }}>
                <input name="n" type="number" min="1" max="999" placeholder="Ganas" aria-label="PG temporales que ganas (queda el mayor)" title="No se suman: queda el mayor" autoFocus />
                <button type="submit" aria-label="Ganar">✓</button>
                <button type="button" onClick={() => setGanarTemp(false)} aria-label="Cancelar">×</button>
              </form>
            ) : (
              <div>
                <button onClick={() => sumarTemp(-1)} aria-label="Quitar 1 PG temporal">−</button>
                <b>{estado.temp || 0}</b>
                <button onClick={() => setGanarTemp(true)} aria-label="Ganar PG temporales" title="Ganar PG temporales: no se suman, queda el mayor">+</button>
              </div>
            )}
          </div>
        </div>
      </section>
      </div>

      {(estado.conc || estado.concAviso) && (
        <PanelConc
          conc={estado.conc} dano={estado.concDano} aviso={estado.concAviso}
          marca={marcaActiva ? `${marcaActiva.dmg.replace(/^\+?/, '+')} ${marcaActiva.tipo || ''}`.trim() : ''}
          onRonda={(d) => set((e) => ({ conc: { ...e.conc, ronda: Math.max(1, e.conc.ronda + d) } }))}
          onSoltar={(motivo) => set((e) => ({ conc: null, concDano: null, concAviso: motivo ? `${e.conc.name} terminó: ${motivo}.` : '' }))}
          onMantener={() => set({ concDano: null })}
          onVer={() => abrirCarta(estado.conc.key)}
          onCerrarAviso={() => set({ concAviso: '' })}
          onSalvar={() => {
            const con = stats?.pruebas?.salvaciones?.find((x) => x.ab === 'CON');
            // Ventaja si un rasgo la da en CON siempre o para mantener la Concentración (Lanzador de Guerra…)
            const conVent = (con?.ventaja?.length || con?.ventajaSi?.some((v) => /concentraci/i.test(v.cuando))) ? 'ventaja' : 'normal';
            // Canción de la Espada: no se suma sola; la tirada solo lo recuerda (lo sumas tú si corresponde)
            const bonoConc = ef.concBono || 0;
            setTirada({ titulo: `Concentración · ${estado.conc.name}`, tipo: 'golpe', golpe: con?.mod || 0, prueba: `Salvación de Constitución · CD ${estado.concDano.cd}`, desglose: con?.desglose, ventaja: conVent,
              notasVentaja: [...(con?.ventaja || []).map((f) => `Ventaja por ${f}`), ...(con?.ventajaSi || []).filter((v) => /concentraci/i.test(v.cuando)).map((v) => `Ventaja por ${v.fuente}`),
                ...(bonoConc ? [`${ef.concFuente}: puedes sumar +${bonoConc} (no está sumado)`] : [])] });
          }}
        />
      )}
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="defensa" titulo="Armadura e iniciativa">
      <div className="zm-pair">
        <section className="zm-panel zm-ac">
          <p className="eyebrow">Armadura</p>
          <div className="zm-shield" aria-label={`CA ${ac}`}>
            <svg viewBox="0 0 100 116" aria-hidden="true"><path d="M50 4 L92 18 V54 C92 84 72 102 50 112 C28 102 8 84 8 54 V18 Z" /></svg>
            <b className={ac !== stats?.ac ? 'is-mod' : ''}>{ac}</b>
          </div>
          <p className="zm-small">{estado.acMod || buffsCA.length || ef.ca ? `base ${stats?.ac}${estado.acMod ? ` ${fmt(estado.acMod)} a mano` : ''}` : 'sin cambios'}</p>
          {(buffsCA.length > 0 || ef.ca > 0) && (
            // El detalle de cada efecto está en «Efectos activos», más abajo
            <p className="zm-ac-desde">{[...buffsCA.filter((b) => b.n).map((b) => `${fmt(b.n)} ${b.name}`), ...activos.map((a) => disponibles.find((x) => x.id === a.id)).filter((x) => x && (x.efectos(datosEstado) || {}).ca).map((x) => `${fmt(x.efectos(datosEstado).ca)} ${x.nombre}`)].join(' · ')}</p>
          )}
          <div className="zm-ac-ctrl">
            <button onClick={() => sumarCA(-1)} aria-label="Bajar CA">−1</button>
            <button onClick={() => sumarCA(1)} aria-label="Subir CA">+1</button>
            <button onClick={() => sumarCA(5)}>+5</button>
            {estado.acMod ? <button onClick={() => set({ acMod: 0 })} aria-label="Quitar cambios de CA">↺</button> : null}
          </div>
        </section>

        <section className="zm-panel zm-init">
          <p className="eyebrow">Iniciativa</p>
          <b className="zm-big">{stats?.init != null ? fmt(stats.init) : '—'}</b>
          <p className="zm-small">súmalo al d20 al empezar un combate</p>
          {stats?.init != null && (enMesa && !(econMesa?.combate && econMesa.ini == null) ? (
            // En la mesa solo se tira cuando el DM empieza un combate y te la pide
            <p className="zm-small zm-init-mesa">{econMesa?.combate ? `En este combate sacaste ${econMesa.ini}.` : 'Se tira cuando el DM empiece un combate.'}</p>
          ) : (
            <button className={`zm-init-tirar${enMesa ? ' is-pedida' : ''}`} onClick={tirarIniciativa}>
              Tirar iniciativa <IconoDado />
            </button>
          ))}
          {stats?.speed != null && (() => {
            // Velocidad de ahora: con conjuros y cansancio; 0 si un estado te inmoviliza (Agarrado, Apresado…)
            const inmovil = condiciones.map((id) => CONDICIONES.find((x) => x.id === id)).find((x) => x?.vel0);
            const v = inmovil ? 0 : Math.max(0, (Number(stats.speed) || 0) + velExtra);
            const nota = inmovil ? `por ${inmovil.nombre}` : velExtra ? `${velExtra > 0 ? '+' : '−'}${Math.abs(velExtra)} de lo que tienes activo` : '';
            return <p className="zm-small zm-vel-ahora">Velocidad <b>{v} pies</b>{nota ? ` · ${nota}` : ''}{condiciones.includes('derribado') ? (inmovil ? ' · no puedes levantarte con velocidad 0' : ` · levantarte cuesta ${Math.floor(v / 2)} pies`) : ''}</p>;
          })()}
        </section>
      </div>
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="reacciones" titulo="Reacciones">
      {stats?.reacciones && (
        <section className="zm-panel zm-reacciones">
          <p className="eyebrow">Reacciones · fuera de tu turno</p>
          <p className="zm-small">Tienes <b>1 reacción por ronda</b>: se recupera al empezar tu turno.</p>
          <ul>
            <li className="zm-reac-base"><b>Ataque de oportunidad</b><span>cuando un enemigo que ves sale de tu alcance, un ataque cuerpo a cuerpo</span></li>
            {stats.reacciones.map((r) => (
              <li key={r.key}>
                <button className="zm-reac-nom" onClick={() => abrirCarta(r.key)} title="Ver la carta">{r.name} ›</button>
                <span>{r.cuando || 'ver la carta'}{r.uses ? ` · ${r.uses.n} ${r.uses.n === 1 ? 'uso' : 'usos'}` : ''}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="recibidos" titulo="Dados de tus aliados" resumen={(estado.dadosRec || []).length ? String(estado.dadosRec.length) : ''}>
      {enMesa && (estado.dadosRec || []).length > 0 && (
        <section className="zm-panel zm-recibidos">
          {(estado.dadosRec || []).map((d) => (
            <div key={d.id} className="zm-recibido">
              <CaraDado caras={d.caras} n={`d${d.caras}`} />
              <span><b>{d.nombre}</b><small>{d.de ? `de ${d.de} · ` : ''}+1d{d.caras} a {d.cuando}{d.persistente ? ' · mientras dure' : ' · un uso'}</small></span>
              <button className="zm-mini" onClick={() => set((e) => ({ dadosRec: (e.dadosRec || []).filter((x) => x.id !== d.id) }))} aria-label={`Quitar ${d.nombre}`}>×</button>
            </div>
          ))}
          <p className="zm-small">Se suman solos a tu próxima tirada de d20; en el panel de dados puedes quitarlos si no aplican.</p>
        </section>
      )}
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="companeros" titulo="Compañeros">
      <PanelCompaneros lista={companeros} onCambio={(l) => set({ companeros: l })} tirar={tirarCompanero} onOtra={() => setInvocando({ def: null, card: null, nivel: 0 })} />
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="efectos" titulo="Efectos y estados">
      <details className={`zm-panel zm-efectos${nEfectos ? ' has-algo' : ''}`} id="zm-efectos" open={efAbierto} onToggle={(e) => setEfAbierto(e.currentTarget.open)}>
        <summary className="zm-ef-sum">
          <span className="eyebrow">Efectos activos</span>
          {nEfectos > 0 ? <b className="zm-ef-n">{nEfectos}</b> : <small>ninguno</small>}
          <svg className="zm-ef-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </summary>
        {!activos.length && !buffs.length && !condiciones.length && !cansancio && !estado.conc && !contadores.length && <p className="zm-small">Nada activo. Activa un estado aquí o desde su carta.</p>}
        <ul className="zm-ef-lista">
          {contadores.map((x) => (
            <li key={`ct-${x.key}`} className="zm-ef-contador">
              <div><b>{x.name}</b> <span className="zm-ct-n">{x.quedan}/{x.total} {x.que}</span><small>{x.nota}</small></div>
              <div className="zm-ct-btns">
                <button type="button" onClick={() => gastarContador(x.key, -1)} aria-label={`Gastar uno: ${x.que}`}>−1</button>
                <button type="button" onClick={() => gastarContador(x.key, 1)} disabled={x.quedan >= x.total} aria-label="Devolver uno">+1</button>
                <button type="button" onClick={() => gastarContador(x.key, -x.quedan)} aria-label={`Terminar ${x.name}`}>×</button>
              </div>
            </li>
          ))}
          {estado.conc && (() => {
            // La Concentración también aquí (el panel grande está en «Vida y defensa»): qué es, a quién marca y cómo terminarla
            const marcaC = esMarca(cards.find((c) => c.key === estado.conc.key));
            const mk = estado.marcado?.key === estado.conc.key ? estado.marcado : null;
            const objVivo = mk && objetivosMesa.some((o) => o.id === mk.id && !o.caido);
            return (
              <li className="zm-ef" style={tinteEstado('#60a5fa')}>
                <div className="zm-ef-cab">
                  <IconoEstado id="conjuro" />
                  <b>Concentración · {estado.conc.name}</b>
                  <small>{estado.conc.dur || ''}</small>
                  <button className="zm-ef-x" onClick={() => set((e) => ({ conc: null, concDano: null, concAviso: '', marcado: null }))} aria-label={`Terminar ${estado.conc.name}`}>Terminar</button>
                </div>
                <ul className="zm-ef-txt">
                  {marcaC && <li>{mk ? <>Marca a <b>{mk.nombre}</b>{marcaActiva ? <>: sus {marcaActiva.dmg.replace(/^\+?/, '')} {marcaActiva.tipo || ''} se suman solos al dañarlo.</> : '.'}</> : 'Todavía no marca a nadie: lánzalo contra un objetivo.'}</li>}
                  <li>Si recibes daño, tiras CON para mantenerla. Otro conjuro de concentración la termina.</li>
                </ul>
                {marcaC && mk && !objVivo && enMesa && (
                  <button className="zm-ef-link" onClick={() => { const c = cards.find((x) => x.key === estado.conc.key); if (c) { moverMarca.current = true; setDeclarando(c); } }}>
                    {mk.nombre} cayó: mover la marca a otro objetivo (acción adicional) ›
                  </button>
                )}
              </li>
            );
          })()}
          {activos.map((a) => {
            const def = disponibles.find((x) => x.id === a.id);
            // Rasgos que se suman mientras dura (Frenesí, Furia Divina, Furia de lo Salvaje…)
            const extras = def.id === 'furia' ? cards.filter((c) => !c.hidden && c.kind !== 'spell' && c.key !== def.card?.key && /en furia|entrar en furia|mientras (est[aá]s|dure) (en )?(tu )?furia/i.test(`${textoPlano(c.desc)} ${c.left || ''}`)) : [];
            return (
              <li key={a.id} className="zm-ef" style={tinteEstado(def.color)}>
                <div className="zm-ef-cab">
                  <IconoEstado id={def.id} />
                  <b>{def.nombre}</b>
                  <small>{def.dur}</small>
                  <button className="zm-ef-x" onClick={() => terminar(a.id)} aria-label={`Terminar ${def.nombre}`}>Terminar</button>
                </div>
                <ul className="zm-ef-txt">{def.texto(datosEstado).map((t, i) => <li key={i} dangerouslySetInnerHTML={{ __html: t }} />)}</ul>
                {extras.length > 0 && <p className="zm-ef-extra">También mientras dure: {extras.map((c, i) => <span key={c.key}>{i ? ', ' : ''}<button className="zm-ef-link" onClick={() => abrirCarta(c.key)}>{c.name}</button></span>)}</p>}
                {def.recordar && <p className="zm-ef-rec">{def.recordar}</p>}
                {def.card && <button className="zm-ef-link" onClick={() => abrirCarta(def.card.key)}>Ver la carta ›</button>}
              </li>
            );
          })}
          {buffs.map((b) => {
            const n = buffsCA.find((x) => x.key === b.key)?.n;
            return (
              <li key={b.key} className="zm-ef" style={tinteEstado('#b48cff')}>
                <div className="zm-ef-cab">
                  <IconoEstado id="conjuro" />
                  <b>{b.name}</b>
                  <small>{b.dur}</small>
                  <button className="zm-ef-x" onClick={() => quitarBuff(b.key)} aria-label={`Terminar ${b.name}`}>Terminar</button>
                </div>
                <ul className="zm-ef-txt">
                  {(b.ca || !b.lineas?.length) && <li>{b.ca ? (n ? <><b>{fmt(n)}</b> a la CA</> : 'No cambia tu CA ahora (ya es mayor)') : 'Conjuro sobre ti'}</li>}
                  {(b.lineas || []).map((t, i) => <li key={i} dangerouslySetInnerHTML={{ __html: t }} />)}
                </ul>
                <button className="zm-ef-link" onClick={() => abrirCarta(b.key)}>Ver la carta ›</button>
              </li>
            );
          })}
        </ul>
        {avisoEstado && <p className="zm-ef-aviso">{avisoEstado} <button className="zm-mini" onClick={() => setAvisoEstado('')} aria-label="Quitar el aviso">×</button></p>}
        {disponibles.some((x) => !activos.some((a) => a.id === x.id)) && (
          <div className="zm-ef-activar">
            <span>Activar:</span>
            {disponibles.filter((x) => !activos.some((a) => a.id === x.id)).map((x) => (
              <button key={x.id} className="zm-ef-btn" style={tinteEstado(x.color)} onClick={() => activar(x)}
                disabled={x.gastaUso && x.card?.uses && quedan(x.card) <= 0}>
                <IconoEstado id={x.id} /> {x.nombre}{x.gastaUso && x.card?.uses ? <small> · {quedan(x.card)}/{x.card.uses.n}</small> : null}
              </button>
            ))}
          </div>
        )}
        <div className="zm-cond">
          <p className="zm-cond-tit">Condiciones <small>tócalas cuando te las pongan; tus tiradas se ajustan solas</small></p>
          <div className="zm-cond-chips">
            {CONDICIONES.map((c) => (
              <button key={c.id} className={`zm-cond-chip${condiciones.includes(c.id) ? ' is-on' : ''}`} aria-pressed={condiciones.includes(c.id)} onClick={() => alternarCond(c.id)} title={c.efecto}>{c.nombre}</button>
            ))}
          </div>
          <div className="zm-cond-cansancio">
            <span>Cansancio</span>
            <div className="zm-baul-cant">
              <button onClick={() => set((e) => ({ cansancio: Math.max(0, (Number(e.cansancio) || 0) - 1) }))} disabled={!cansancio} aria-label="Quitar un nivel de cansancio">−</button>
              <b>{cansancio}</b>
              <button onClick={() => set((e) => {
                // En el nivel 6 de Cansancio mueres (PHB 2024)
                const n = Math.min(6, (Number(e.cansancio) || 0) + 1);
                return { cansancio: n, ...(n >= 6 ? { hp: 0, muerte: { ok: 0, mal: 3, ultima: 'Cansancio 6: mueres.' } } : {}) };
              })} disabled={cansancio >= 6} aria-label="Sumar un nivel de cansancio">+</button>
            </div>
            <small>{cansancio ? textoCansancio(cansancio) : 'sin cansancio · un Descanso Largo quita un nivel'}</small>
          </div>
          {condiciones.length > 0 && (
            <ul className="zm-cond-lista">
              {CONDICIONES.filter((c) => condiciones.includes(c.id)).map((c) => (
                <li key={c.id}><b>{c.nombre}</b> {c.efecto}<button className="zm-link" onClick={() => alternarCond(c.id)}>Quitar</button></li>
              ))}
            </ul>
          )}
        </div>
      </details>
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="pruebas" titulo="Salvaciones y habilidades">
      {stats?.pruebas && <Pruebas pruebas={stats.pruebas} onTirar={setTirada} estadoVent={{ salv: ef.ventSalv, prueba: ef.ventPrueba, hab: ef.ventHab }} conc={ef.concBono ? { bono: ef.concBono, fuente: ef.concFuente || 'un efecto activo' } : null} />}
      {stats?.pruebas && (() => {
        const esq = ESTADOS.find((x) => x.id === 'esquivar');
        const inmovil = condiciones.some((id) => CONDICIONES.find((x) => x.id === id)?.vel0 || CONDICIONES.find((x) => x.id === id)?.incap);
        return (
          <AccionesComunes velocidad={Math.max(0, (Number(stats.speed) || 0) + velExtra)} fue={stats.mods?.FUE || 0} prof={stats.prof || 2}
            sigilo={stats.pruebas.habilidades.find((h) => h.name === 'Sigilo') || null} esquivando={activos.some((a) => a.id === 'esquivar')} inmovil={inmovil}
            onTirar={setTirada}
            enCombate={!!(enMesa && econMesa?.combate)} bloqueo={enMesa && econMesa?.combate ? (!econMesa.miTurno ? 'No es tu turno.' : econMesa.econ?.a ? 'Ya usaste tu acción.' : '') : ''}
            onGastar={(texto) => { if (enMesa && econMesa?.combate) emitir('gastarEcon', { que: 'a', texto }); else if (enMesa) emitir('reporte', texto); }}
            onEsquivar={() => { activar({ ...(disponibles.find((x) => x.id === 'esquivar') || esq), card: null, gastaUso: false, nombre: 'Esquivar' }); if (enMesa && econMesa?.combate) emitir('gastarEcon', { que: 'a', texto: 'usa la acción Esquivar.' }); else if (enMesa) emitir('reporte', 'usa la acción Esquivar.'); }} />
        );
      })()}
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="siempre" titulo="Siempre activo">
      {(() => {
        // Lo que te beneficia siempre (resistencias, ventajas, no dormir…): para recordarlo cuando te lanzan algo
        const pasivas = cards.filter((c) => !c.hidden && ['species', 'class', 'subclass', 'background', 'feat', 'custom', 'liga', 'item'].includes(c.kind)
          && (!c.cost || c.cost === 'Pasiva'));
        // Un sentido que ya es una carta pasiva (Visión en la Oscuridad) no se repite
        const norm = (t) => sinTildes(String(t || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
        const sentidos = (stats?.senses || []).filter((x) => !pasivas.some((c) => norm(x).startsWith(norm(c.name))));
        if (!sentidos.length && !pasivas.length) return null;
        const plano = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        return (
          <details className="zm-panel zm-util zm-siempre" open={siempreAbierto} onToggle={(e) => setSiempreAbierto(e.currentTarget.open)}>
            <summary>
              <span><span className="eyebrow">Siempre activo</span><small>{sentidos.length + pasivas.length} protecciones, sentidos y rasgos que ya tienes</small></span>
              <span className="zm-util-flecha" aria-hidden="true">▾</span>
            </summary>
            {sentidos.length > 0 && <p className="zm-siempre-sent">{sentidos.join(' · ')}</p>}
            {pasivas.length > 0 && (
              <ul>
                {pasivas.map((c) => (
                  <li key={c.key}>
                    <button className="zm-util-item" onClick={() => abrirCarta(c.key)}>
                      <b>{c.name}<span className="zm-ir" aria-hidden="true"> ›</span></b>
                      {[c.right, c.left].map(plano).filter((x) => x && !/^siempre activo$/i.test(x)).length > 0 && (
                        <span className="zm-util-tags">{[c.right, c.left].map(plano).filter((x) => x && !/^siempre activo$/i.test(x)).map((x) => <small key={x}>{x}</small>)}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </details>
        );
      })()}
      {/* Su historia (lo que el jugador escribió en el editor): plegada, para leerla o contarla en la mesa */}
      {(stats?.historia?.texto || stats?.historia?.apariencia || stats?.historia?.personalidad) && (
        <details className="zm-panel zm-util zm-historia">
          <summary>
            <span><span className="eyebrow">Su historia</span><small>{[stats.historia.apariencia && 'apariencia', stats.historia.personalidad && 'personalidad', stats.historia.texto && 'de dónde viene'].filter(Boolean).join(' · ')}</small></span>
            <span className="zm-util-flecha" aria-hidden="true">▾</span>
          </summary>
          {stats.historia.apariencia && <p className="zm-historia-linea"><b>Apariencia.</b> {stats.historia.apariencia}</p>}
          {stats.historia.personalidad && <p className="zm-historia-linea"><b>Personalidad.</b> {stats.historia.personalidad}</p>}
          {stats.historia.texto && <div className="zm-historia-texto">{String(stats.historia.texto).split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</div>}
        </details>
      )}
      </SeccionMesa>

      {partido && seccionesEquipo}

      <SeccionMesa activo={enMesa} id="saber" titulo="Saber arcano">
      {cards.some((c) => !c.hidden && daSaber(c)) && (
        <button className="zm-panel zm-saber" onClick={() => setSaber('Buscar')}>
          <span className="eyebrow">Saber arcano 🔎</span>
          <small>{cards.filter((c) => !c.hidden && daSaber(c)).map((c) => c.name).join(' · ')}</small>
        </button>
      )}
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="suerte" titulo="Suerte e inspiración">
        <section className="zm-panel zm-suerte">
          {/* En la mesa, sin Inspiración ni un rasgo que la dé, queda como una línea: el DM la da desde la ficha */}
          {enMesa && !estado.inspiracion && !esIngenioso ? (
            <button className="zm-insp-mini" onClick={() => set({ inspiracion: true })} title="Márcala si el DM te la dio de palabra">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" /></svg>
              Sin Inspiración Heroica · te llega cuando el DM te la da
            </button>
          ) : <div className="zm-suerte-fila">
            <button className={`zm-insp${estado.inspiracion ? ' is-on' : ''}`} onClick={() => set((e) => ({ inspiracion: !e.inspiracion }))} aria-pressed={!!estado.inspiracion}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" /></svg>
              <span><b>Inspiración Heroica</b><small>{estado.inspiracion ? 'La tienes: repite un d20 justo después de tirarlo.' : esIngenioso ? 'La recuperas en cada descanso largo (Ingenioso).' : 'Te la da el DM o un rasgo. Tócala para marcarla.'}</small></span>
            </button>
          </div>}
          {suerteMax > 0 && (
            <div className="zm-suerte-fila">
              <span className="zm-suerte-pips" aria-label={`${suerteQueda} de ${suerteMax} puntos de suerte`}>{Array.from({ length: suerteMax }, (_, i) => <i key={i} className={i < suerteQueda ? 'is-on' : ''} />)}</span>
              <span><b>Afortunado</b><small>{suerteQueda} de {suerteMax} puntos: Ventaja antes de tirar, u otro d20 después. Vuelven con el descanso largo.</small></span>
              {suerteQueda > 0 && <button className="zm-mini" onClick={() => gastarSuerte(1)} aria-label="Gastar un punto de suerte">−1</button>}
              {suerteQueda < suerteMax && <button className="zm-mini" onClick={() => gastarSuerte(-1)} aria-label="Recuperar un punto de suerte">+1</button>}
            </div>
          )}
          {esMediano && <p className="zm-small"><b>Suerte del mediano:</b> los 1 naturales del d20 se repiten solos.</p>}
        </section>
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="augurio" titulo="Augurio">
      {cartaAugurio && (
        <section className="zm-panel zm-augurio">
          <p className="eyebrow">Augurio · {nAugurio} d20 tras cada descanso largo</p>
          {estado.augurioProx != null && <p className="zm-small"><b>Reservado:</b> tu próxima tirada de d20 será un {estado.augurioProx}.</p>}
          {(estado.augurio || []).length ? (
            <div className="zm-augurio-dados">
              {(estado.augurio || []).map((v, i) => (
                <div key={i} className="zm-augurio-dado">
                  <CaraDado caras={20} n={v} />
                  <button className="zm-mini" onClick={() => usarAugurio(i, false)}>En mi tirada</button>
                  {enMesa && <button className="zm-mini" onClick={() => usarAugurio(i, true)}>En la de otro</button>}
                </div>
              ))}
            </div>
          ) : (
            <div className="zm-augurio-vacios">
              {Array.from({ length: nAugurio }, (_, i) => <span key={i} className="zm-augurio-vacio" aria-hidden="true">d20</span>)}
              {puedeTirarAugurio
                ? <button className="zm-mini" onClick={tirarAugurio}>Tirar {nAugurio} d20</button>
                : <button className="zm-mini" onClick={pedirAugurio} title="Es de descanso largo: el DM decide si ya lo tienes">Pedir al DM</button>}
            </div>
          )}
          <p className="zm-small">Cambias una tirada de d20 (tuya, de un aliado o de un enemigo que veas) por uno de estos, antes de tirar.</p>
        </section>
      )}
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="tiradas" titulo="Tus tiradas">
      {stats?.rolls?.length > 0 && (
        <section className="zm-panel zm-rolls">
          <p className="eyebrow">Tus tiradas</p>
          <p className="zm-small">Toca <b>golpe <IconoDado /></b> para tirar d20 y, si impactas, el <b>daño</b>. Toca el nombre para ver su carta.</p>
          {[
            ['Armas', ''],
            ['Trucos', 'de combate · a voluntad, no gastan espacios'],
            ['Conjuros', 'gastan un espacio de conjuro (o su uso gratis)'],
            ['Curación', ''],
            ['Objetos', 'varitas, bastones y anillos: marca en su carta las cargas que gastes'],
            ['Extras al impactar', ''],
          ].map(([g, sub]) => {
            // Orden alfabético en cada grupo (conjuros: primero por nivel); el golpe sin armas va al final de las armas
            const nivelDe = (r) => cards.find((c) => c.key === r.key)?.spellLevel || 0;
            const alfaR = (x, y) => String(x.name || '').localeCompare(String(y.name || ''), 'es', { sensitivity: 'base' });
            const ordenR = g === 'Extras al impactar' ? null
              : g === 'Armas' ? (x, y) => Number(/^golpe sin armas/i.test(x.name)) - Number(/^golpe sin armas/i.test(y.name)) || alfaR(x, y)
                : g === 'Conjuros' ? (x, y) => nivelDe(x) - nivelDe(y) || alfaR(x, y) : alfaR;
            const lista = todasTiradas.filter((r) => r.grupo === g).sort(ordenR || (() => 0)).map(conEstados)
              .map((r) => (esMarca(cards.find((c) => c.key === r.key)) ? { ...r, hit: 'al marcado', nota: [r.nota, marcaActiva?.key === r.key ? 'marca activa: súmalo al impactar a tu objetivo marcado' : 'primero lanza el conjuro sobre un objetivo'].filter(Boolean).join(' · ') } : r));
            // Trucos que no tiran dados (exploración y roleo: Luz, Elementalismo, Mensaje…): viven en «Utilidades»
            const enTir = g === 'Trucos' ? new Set((stats?.rolls || []).map((r) => r.key).filter(Boolean)) : null;
            const trucosUtil = g === 'Trucos' ? cards.filter((c) => !c.hidden && c.kind === 'spell' && !(c.spellLevel > 0) && !enTir.has(c.key)).sort(alfaR) : [];
            if (!lista.length && !trucosUtil.length) return null;
            const cura = g === 'Curación';
            return (
              <div key={g} className={`zm-roll-group zm-grupo-${{ Armas: 'armas', Trucos: 'trucos', Conjuros: 'conjuros', 'Curación': 'curacion' }[g] || 'otros'}`}>
                <h4>{g}{sub ? <small> · {sub}</small> : null}</h4>
                {lista.map((r) => {
                  const golpe = leerGolpe(r.hit);
                  const dano = leerTirada(r.dmg) ? r.dmg : null;
                    // En la mesa: si este turno ya no se puede usar (acción gastada, no es tu turno…), queda con candado
                    const cartaR = enMesa && r.key && g !== 'Extras al impactar' ? cards.find((c) => c.key === r.key) : null;
                    const bloqR = cartaR ? bloqueoTurno(cartaR) : '';
                    return (
                    <div key={r.name} className={`zm-roll${r.conEstado ? ' is-estado' : ''}${bloqR ? ' is-bloq' : ''}`} title={bloqR || undefined}>
                      <button className="zm-roll-name" onClick={() => r.key && abrirCarta(r.key)} disabled={!r.key} title={r.key ? 'Ver la carta' : ''}>
                        <b>{bloqR && <svg className="zm-candado" viewBox="0 0 24 24" aria-label={bloqR}><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" /></svg>}{r.name}{r.key ? <span className="zm-ir" aria-hidden="true"> ›</span> : null}</b>
                        {r.coste && <em className={`zm-coste ${r.nivel === 0 ? 'is-libre' : 'is-espacio'}`}>{r.coste}</em>}
                        {r.nota && <small>{r.nota}</small>}
                      </button>
                      <div className="zm-roll-dados">
                      {g === 'Extras al impactar' ? (
                        dano
                          ? <button className="zm-die zm-die-dmg zm-die-extra is-roll" title="Normalmente lo sumas en «Preparar daño»; aquí lo tiras solo" onClick={() => setTirada({ titulo: r.name, tipo: 'dano', dano, tipoDano: r.tipo })}><span>{r.hit && !/^d20|^salv/i.test(r.hit) ? `${String(r.hit).toLowerCase()} · ` : ''}se suma al daño <IconoDado /></span><b>{r.dmg}</b></button>
                          : <div className="zm-die zm-die-dmg zm-die-extra"><span>{r.hit && !/^d20|^salv/i.test(r.hit) ? `${String(r.hit).toLowerCase()} · ` : ''}se suma al daño</span><b>{r.dmg}</b></div>
                      ) : <>
                      {cura || r.hit === 'sin tirada'
                        ? <div className="zm-die zm-die-hit"><span>tirada</span><b>no</b></div>
                        : golpe != null
                          ? <button className="zm-die zm-die-hit is-roll" onClick={() => { if (declararDesdeTiradas(r)) return; setTirada({ titulo: r.name, tipo: 'golpe', golpe, desglose: r.desglose, dano, tipoDano: r.tipo, veces: r.veces, nombreVez: r.nombreVez, opciones: r.opciones, gwf: r.gwf, tipos: r.tipos, partes: r.partes, tipoAzar: r.tipoAzar, ventaja: r.ventaja, notasVentaja: r.notasVentaja }); }}><span>{r.veces ? `${r.veces} golpes` : 'golpe'} <IconoDado /></span><b>d20 {r.hit}</b></button>
                          : /^salv\. /.test(r.hit)
                            ? <div className="zm-die zm-die-hit zm-die-salv"><span>salvación</span><b>{r.hit.replace(/^salv\. /, '')}</b></div>
                            : <div className="zm-die zm-die-hit"><span>golpe</span><b>{r.hit}</b></div>}
                      {r.efecto
                        ? <div className="zm-die zm-die-efecto"><span>efecto</span><b>{r.efecto}</b></div>
                        : dano
                          ? <button className={`zm-die ${cura ? 'zm-die-heal' : 'zm-die-dmg'} is-roll`} onClick={() => setTirada({ titulo: r.name, tipo: 'dano', dano, tipoDano: cura ? (r.tipo === 'PG temporales' ? 'PG temporales' : 'PG recuperados') : r.tipo, veces: r.veces, nombreVez: r.nombreVez, opciones: r.opciones, gwf: r.gwf, tipos: r.tipos, partes: r.partes, tipoAzar: r.tipoAzar })}><span>{cura ? (r.tipo === 'PG temporales' ? 'PG temp.' : 'cura') : r.partes ? 'daños' : r.tipos ? (r.tipoAzar ? 'tipo al azar' : 'tipo a elegir') : (r.tipo || 'daño')} <IconoDado /></span><b>{r.veces ? `${r.veces}× ${r.dmg}` : r.dmg}</b></button>
                          : cura && /^\d+$/.test(String(r.dmg))
                            // Número fijo (Bendición del Oscuro, Líder Inspirador…): se aplica con un toque, sin tirar
                            ? <button className="zm-die zm-die-heal is-roll" title={r.tipo === 'PG temporales' ? 'Ganar estos PG temporales' : 'Recuperar estos PG'} onClick={() => { const n = Number(r.dmg); if (r.tipo === 'PG temporales') ponerTemp(n, r.name); else curarN(n); setAvisoEstado(`${r.name}: ${n} ${r.tipo === 'PG temporales' ? 'PG temporales' : 'PG recuperados'}.`); }}><span>{r.tipo === 'PG temporales' ? 'PG temp.' : 'cura'}</span><b>{r.dmg}</b></button>
                            : <div className={`zm-die ${cura ? 'zm-die-heal' : 'zm-die-dmg'}`}><span>{cura ? 'cura' : (r.tipo || 'daño')}</span><b>{r.dmg}</b></div>}
                      </>}
                      </div>
                    </div>
                  );
                })}
                {trucosUtil.length > 0 && (
                  <p className="zm-small zm-trucos-util">
                    De exploración y roleo (no tiran dados): {trucosUtil.map((c, k) => (
                      <span key={c.key}>{k ? ', ' : ''}<button className="zc-link" onClick={() => abrirCarta(c.key)}>{c.name}</button></span>
                    ))}. Están en <button className="zc-link" onClick={() => { setUtilAbierto(true); setTimeout(() => document.querySelector('.zm-util')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }}>Utilidades</button>.
                  </p>
                )}
              </div>
            );
          })}
        </section>
      )}
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="utilidades" titulo="Utilidades">
      {(() => {
        // Utilidades: lo que se usa y no tira dados (niebla, alarma, sentido sísmico…): no aparece en "Tus tiradas"
        const enTiradas = new Set((stats?.rolls || []).map((r) => r.key).filter(Boolean));
        const util = cards.filter((c) => !c.hidden && ['spell', 'species', 'class', 'subclass', 'background', 'feat', 'custom', 'liga', 'item'].includes(c.kind)
          && c.cost && c.cost !== 'Pasiva' && !enTiradas.has(c.key))
          .sort((a, b) => String(a.name).localeCompare(String(b.name), 'es', { sensitivity: 'base' }));
        if (!util.length) return null;
        const trucosU = util.filter((c) => c.kind === 'spell' && !(c.spellLevel > 0));
        const conjuros = util.filter((c) => c.kind === 'spell' && c.spellLevel > 0);
        const rasgos = util.filter((c) => c.kind !== 'spell');
        const COSTE = { '1A': 'Acción', BA: 'Adicional', '1R': 'Reacción', Gratis: 'Gratis', '1/Turno': '1 por turno' };
        const fila = (c) => {
          const n = c.uses?.n || 0;
          const quedan = n - usados(c);
          return (
            <li key={c.key}>
              <button className="zm-util-item" onClick={() => abrirCarta(c.key)}>
                <b>{c.name}<span className="zm-ir" aria-hidden="true"> ›</span></b>
                <span className="zm-util-tags">
                  <em className={`zm-coste ${c.spellLevel === 0 ? 'is-libre' : c.kind === 'spell' ? 'is-espacio' : ''}`}>{COSTE[c.cost] || c.cost}</em>
                  {c.kind === 'spell' && <small>{c.spellLevel === 0 ? 'truco' : `nv ${c.spellLevel}`}</small>}
                  {c.conc && <small className="is-conc">◉ conc. {c.conc.dur}</small>}
                  {c.ritual && <small>ritual</small>}
                  {c.via && <small>{c.via}</small>}
                  {n > 0 && <small className={quedan ? '' : 'is-agotado'}>{quedan}/{n} {c.uses.rest === 'DC' ? 'por DC' : c.uses.rest === 'T' ? 'por temporada' : c.uses.rest === 'C' ? 'cargas' : c.uses.rest === 'X' ? 'recarga a mano' : 'por DL'}</small>}
                </span>
              </button>
            </li>
          );
        };
        return (
          <details className="zm-panel zm-util" open={utilAbierto} onToggle={(e) => setUtilAbierto(e.currentTarget.open)}>
            <summary>
              <span><span className="eyebrow">Utilidades</span><small>{util.length} carta{util.length > 1 ? 's' : ''} que se usan sin tirar dados</small></span>
              <span className="zm-util-flecha" aria-hidden="true">▾</span>
            </summary>
            {trucosU.length > 0 && (<><h4>Trucos <small>de exploración y roleo</small></h4><ul>{trucosU.map(fila)}</ul></>)}
            {conjuros.length > 0 && (<><h4>Conjuros</h4><ul>{conjuros.map(fila)}</ul></>)}
            {rasgos.length > 0 && (<><h4>Rasgos y dotes</h4><ul>{rasgos.map(fila)}</ul></>)}
          </details>
        );
      })()}
      </SeccionMesa>

      {/* En la mesa: un solo «Libro de hechizos» por nivel, con sus espacios (orbes) y sus conjuros juntos, y al pie
          los conjuros preparados. Fuera de la mesa siguen los paneles de siempre. */}
      {enMesa && (listaConjuros.length > 0 || slots.length > 0 || pact) && (() => {
        const niveles = [...new Set([...listaConjuros.map(([n]) => n), ...slots.map((_, i) => i + 1)])].sort((x, y) => x - y);
        const porNivel = new Map(listaConjuros);
        const libres = slots.reduce((t, n, i) => t + Math.max(0, n - (estado.used?.[i + 1] || 0)), 0) + (pact ? Math.max(0, pact.n - (estado.pactUsed || 0)) : 0);
        const total = slots.reduce((t, n) => t + n, 0) + (pact ? pact.n : 0);
        const orbes = (li, n) => {
          const usadoL = estado.used?.[li] || 0;
          const extra = Math.max(0, -usadoL); // creados con puntos de hechicería
          return Array.from({ length: n + extra }, (_, i) => (
            <button key={i} className={`zm-orb ${i < usadoL ? 'is-used' : ''} ${i >= n ? 'is-extra' : ''}`}
              onClick={() => (extra ? cambiarEspacio(li, 1) : tocarEspacio(li, i))}
              aria-label={i >= n ? `Espacio creado de nivel ${li}` : `Espacio de nivel ${li}, número ${i + 1}`} title={i >= n ? 'Creado con puntos de hechicería: se pierde con el Descanso Largo' : 'Toca para gastarlo o recuperarlo'} />
          ));
        };
        return (
          <SeccionMesa activo id="libro" titulo="Libro de hechizos" resumen={total ? `${libres}/${total}` : ''}>
            <section className="zm-libro">
              {pact && (
                <div className="zm-libro-cab is-pacto">
                  <h4>Pacto · Nv {pact.lvl}</h4>
                  <div className="zm-libro-orbes">{Array.from({ length: pact.n }, (_, i) => (
                    <button key={i} className={`zm-orb ${i < (estado.pactUsed || 0) ? 'is-used' : ''}`} onClick={() => tocarPacto(i)} aria-label={`Espacio de pacto ${i + 1}`} />
                  ))}</div>
                  <em>{Math.max(0, pact.n - (estado.pactUsed || 0))}/{pact.n}</em>
                </div>
              )}
              {niveles.map((nivel) => {
                const lista = porNivel.get(nivel) || [];
                const n = nivel > 0 && !pact ? slots[nivel - 1] || 0 : 0;
                return (
                  <div key={nivel} className="zm-libro-nivel">
                    <div className="zm-libro-cab">
                      <h4>{nivel === 0 ? 'Trucos' : `Nivel ${nivel}`}</h4>
                      {n > 0 && <div className="zm-libro-orbes">{orbes(nivel, n)}</div>}
                      {n > 0 && <em>{Math.max(0, n - (estado.used?.[nivel] || 0))}/{n}</em>}
                      {nivel === 0 && <em>a voluntad</em>}
                    </div>
                    {lista.map((c) => (
                      <button key={c.key} className={`zm-lista-conj-fila${estado.conc?.key === c.key ? ' is-conc' : ''}`} onClick={() => abrirCarta(c.key)} title="Abrir la carta">
                        <b>{c.name}</b>
                        <span>{[c.cost, c.conc ? 'conc.' : '', c.ritual ? 'ritual' : '', c.rango || ''].filter(Boolean).join(' · ')}</span>
                      </button>
                    ))}
                    {!lista.length && nivel > 0 && <p className="zm-small">Sin conjuros de este nivel: sus espacios sirven para lanzar a nivel superior.</p>}
                  </div>
                );
              })}
              {preparar && (
                <div className="zm-libro-preparar">
                  {trucoLinaje && <TrucoLinaje t={trucoLinaje} onCambio={onTrucoLinaje} />}
                  <button className="zm-preparar-toggle" onClick={() => setVerPreparar((v) => !v)} aria-expanded={verPreparar}>
                    <span className="eyebrow">Conjuros preparados</span>
                    <b>{preparar.preparados.length} / {preparar.max}</b>
                    <span>{verPreparar ? 'Cerrar' : 'Cambiar'}</span>
                  </button>
                  {verPreparar && (
                    <>
                      <p className="zm-small">{preparar.soloUno ? 'Tras cada Descanso Largo puedes cambiar UN conjuro por otro de tu lista que puedas lanzar.' : <>Tras un Descanso Largo eliges qué conjuros {preparar.esMago ? 'de tu libro ' : ''}llevas preparados. Solo esos aparecen en tus cartas.</>}</p>
                      <PrepararConjuros compacto pool={preparar.pool} preparados={preparar.preparados} max={preparar.max} esMago={preparar.esMago} onCambio={prepararHoy} base={preparar.soloUno ? (estado.baseDL || preparar.preparados) : null} />
                    </>
                  )}
                </div>
              )}
              <p className="zm-small zm-libro-ayuda">Toca un orbe para gastar un espacio y otra vez para recuperarlo; toca un conjuro para abrir su carta.</p>
            </section>
          </SeccionMesa>
        );
      })()}

      <SeccionMesa activo={enMesa} id="espacios" titulo="Espacios de conjuro">
      {!enMesa && (slots.length > 0 || pact) && (
        <section className="zm-panel zm-slots-big">
          <p className="eyebrow">Espacios de conjuro</p>
          <p className="zm-small">Toca un orbe para gastarlo; tócalo otra vez para recuperarlo.</p>
          {pact ? (
            <div className="zm-slot-line">
              <span>Pacto · Nv {pact.lvl}</span>
              <div>{Array.from({ length: pact.n }, (_, i) => (
                <button key={i} className={`zm-orb ${i < (estado.pactUsed || 0) ? 'is-used' : ''}`} onClick={() => tocarPacto(i)} aria-label={`Espacio de pacto ${i + 1}`} />
              ))}</div>
            </div>
          ) : slots.map((n, li) => (
            <div key={li} className="zm-slot-line">
              <span>Nivel {li + 1}</span>
              <div>{(() => {
                const usadoL = estado.used?.[li + 1] || 0;
                const extra = Math.max(0, -usadoL); // creados con puntos de hechicería
                return Array.from({ length: n + extra }, (_, i) => (
                  <button key={i} className={`zm-orb ${i < usadoL ? 'is-used' : ''} ${i >= n ? 'is-extra' : ''}`}
                    onClick={() => (extra ? cambiarEspacio(li + 1, 1) : tocarEspacio(li + 1, i))}
                    aria-label={i >= n ? `Espacio creado de nivel ${li + 1}` : `Espacio de nivel ${li + 1}, número ${i + 1}`} title={i >= n ? 'Creado con puntos de hechicería: se pierde con el Descanso Largo' : undefined} />
                ));
              })()}</div>
              <em>{n - (estado.used?.[li + 1] || 0)}/{n}</em>
            </div>
          ))}
        </section>
      )}
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="usos" titulo="Usos">
      {conUsos.length > 0 && (
        <section className="zm-panel zm-uses-big">
          <p className="eyebrow">Usos por descanso</p>
          {conUsos.map((c) => (
            <div key={c.key} className="zm-use-line">
              <button className="zm-use-name" onClick={() => abrirCarta(c.key)}>
                {c.name}<small>{c.uses.label === 'gratis' ? 'gratis · ' : ''}{c.uses.rest === 'DC' ? 'desc. corto' : c.uses.rest === 'T' ? 'por temporada' : c.uses.rest === 'C' ? 'cargas que no vuelven' : c.uses.rest === 'X' ? 'recarga a mano' : c.uses.short ? `+${c.uses.short} en corto · todos en largo` : 'desc. largo'}</small>
              </button>
              {c.uses.n <= 10 ? (
                <div>{Array.from({ length: c.uses.n }, (_, i) => (
                  <button key={i} className={`zm-gem ${i < usados(c) ? 'is-used' : ''}`} onClick={() => tocarUso(c, i)} aria-label={`${c.name}: uso ${i + 1}`} />
                ))}</div>
              ) : (
                <div className="zm-uses-count">
                  <button className="zm-mini" onClick={() => sumarUso(c, 1)} aria-label="Gastar uno">−</button>
                  <b>{quedan(c)}</b>/{c.uses.n}
                  <button className="zm-mini" onClick={() => sumarUso(c, -1)} aria-label="Recuperar uno">+</button>
                </div>
              )}
            </div>
          ))}
        </section>
      )}
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="dados" titulo="Dados sueltos">
      <section className="zm-panel zm-tray">
        <p className="eyebrow">Dados sueltos</p>
        <div className="zm-tray-row">
          {[4, 6, 8, 10, 12, 20, 100].map((c) => (
            <button key={c} onClick={() => setTirada({ titulo: `d${c}`, tipo: 'libre', caras: c })} aria-label={`Tirar d${c}`}>
              <CaraDado caras={c} n={c === 100 ? '%' : c} />
            </button>
          ))}
        </div>
      </section>
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="descansos" titulo="Descansos">
      <section className="zm-rests-big">
        <button onClick={() => { descansoCorto(); if (preparar?.memorizar) setHojaPreparar('corto'); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c-1 3 2 4 2 7a2 2 0 1 1-4 0c0-1 .5-2 1-2.5C8 9 6 11.5 6 14a6 6 0 0 0 12 0c0-4.5-3-8-6-11z" /></svg>
          <b>Descanso corto</b><small>Usos de desc. corto{pact ? ' y espacios de pacto' : ''}</small>
        </button>
        <button onClick={() => { descansoLargo(); if (preparar || trucoLinaje || maestrias) setHojaPreparar(true); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4a8.5 8.5 0 1 0 11.5 11.5z" /></svg>
          <b>Descanso largo</b><small>PG, espacios y todos los usos{preparar ? '; puedes cambiar tus conjuros' : ''}</small>
        </button>
      </section>
      </SeccionMesa>

      <SeccionMesa activo={enMesa} id="preparar" titulo="Preparar conjuros">
      {!enMesa && trucoLinaje && (
        <section className="zm-panel zm-preparar"><TrucoLinaje t={trucoLinaje} onCambio={onTrucoLinaje} /></section>
      )}
      {!enMesa && preparar && (
        <section className="zm-panel zm-preparar">
          <button className="zm-preparar-toggle" onClick={() => setVerPreparar((v) => !v)} aria-expanded={verPreparar}>
            <span className="eyebrow">Conjuros preparados</span>
            <b>{preparar.preparados.length} / {preparar.max}</b>
            <span>{verPreparar ? 'Cerrar' : 'Cambiar'}</span>
          </button>
          {verPreparar && (
            <>
              <p className="zm-small">{preparar.soloUno ? 'Tras cada Descanso Largo puedes cambiar UN conjuro por otro de tu lista que puedas lanzar.' : <>Tras un Descanso Largo eliges qué conjuros {preparar.esMago ? 'de tu libro ' : ''}llevas preparados. Solo esos aparecen en tus cartas.</>}</p>
              <PrepararConjuros compacto pool={preparar.pool} preparados={preparar.preparados} max={preparar.max} esMago={preparar.esMago} onCambio={prepararHoy} base={preparar.soloUno ? (estado.baseDL || preparar.preparados) : null} />
            </>
          )}
        </section>
      )}
      </SeccionMesa>
    </div>
  );

  // ======================================================================
  const actual = visibles[index];
  const tieneReverso = actual ? !!alcanceDe(actual) : false;
  const op = opcionLanzar(actual);
  // En la mesa: la carta se declara contra un objetivo (todos ven qué vas a hacer) y luego se tira
  const usableMesa = enMesa && actual && (costeTurno(actual) || esApoyo(actual)) && (apunta(actual) || esApoyo(actual) || (!!areaMesaDe(actual) && actual.kind === 'spell'));
  const u = actual?.uses && !actual.via ? actual.uses : null;
  const concTruco = actual?.kind === 'spell' && actual.spellLevel === 0 && actual.conc;
  // Trucos sin concentración que no se tiran desde «Tus tiradas»: los que dejan un efecto sobre ti (Shillelagh)
  // y los de utilidad (Luz, Mano de Mago, Mensaje, Taumaturgia…). Se lanzan desde la carta.
  const conEfectoTruco = !!(actual?.alLanzar || ALLANZAR_PHB[actual?.spellId]);
  const buffTruco = actual?.kind === 'spell' && actual.spellLevel === 0 && !actual.conc && !usableMesa && (conEfectoTruco || !rollDe(actual));
  const trucoActivo = buffTruco && conEfectoTruco && buffs.some((b) => b.key === actual.key);
  // Rasgos que traen un compañero (Compañero Primigenio, Vestige Companion): se invocan desde la carta
  const rasgoCompanero = actual && actual.kind !== 'spell' ? companeroDe(actual) : null;
  const recCarta = actual ? recuperacionDe(actual, { cards, pact }) : null;
  const costeCarta = actual ? costeDe(actual, reservas) : null; // Golpe Aturdidor → 1 punto, Arma Sagrada → Canalizar…
  const recargaCarta = actual ? recargaDe(actual, reservas) : null; // Metabolismo Asombroso, Restauración Hechicera
  const convCarta = actual ? conversionesDe(actual, reservas) : null; // Fuente de Magia, Fuente de Inspiración…
  const resPropia = actual ? Object.values(reservas).find((r) => r.card.key === actual.key) : null; // la carta es la reserva // Recuperación Arcana, Astucia Mágica…
  const estadoCarta = actual ? disponibles.find((x) => x.card?.key === actual.key) : null; // Furia, Arma Sagrada… desde su carta
  const usaUsoCarta = !!estadoCarta && (estadoCarta.gastaUso === true || (estadoCarta.gastaUso === 'auto' && !!actual?.uses));

  // «Detalles»: el texto completo de la regla de la carta que se está viendo (si lo tenemos)
  const detalleActual = actual && det ? (det.detalleDe(actual, [stats?.claseId].filter(Boolean)) || det.detalleDeCarta(actual)) : null;
  const cuerpoCarta = !verCarta ? null : (
      <div className="zm-stage" ref={stageRef}>
        {detalleActual && (
          <button className="zm-flip zm-detalle-btn" onClick={() => setVerDetalle(actual.key)} title="Leer la regla completa">Detalles</button>
        )}
        {tieneReverso && (
          <button className={`zm-flip ${girada === actual.key ? 'is-on' : ''}`} onClick={() => setGirada(girada === actual.key ? null : actual.key)}>
            {girada === actual.key ? '↺ Frente' : '▦ Casillas'}
          </button>
        )}
        {visibles.length === 0 ? (
          <div className="zm-empty">
            <p>Ninguna carta coincide{q ? <> con «{q}»</> : null}.</p>
            <button className="zm-btn" onClick={limpiar}>Limpiar filtros</button>
          </div>
        ) : (
          <div className="zm-track" ref={trackRef} onScroll={onScroll}>
            {visibles.map((c, i) => (
              <div className={`zm-slide ${i === index ? 'is-actual' : ''}`} key={c.key}>
                <div className={`zm-scale ${hechizo?.key === c.key ? 'is-lanzando' : ''}`} style={{ width: CARD_W * scale, height: CARD_H * scale }}>
                  {Math.abs(i - index) <= 1 ? (
                    <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: CARD_W, height: CARD_H }}>
                      {pintarCarta({ card: c, art: artFor(c), completa: completaFor(c), reverso: girada === c.key, onClick: () => alcanceDe(c) && setGirada(girada === c.key ? null : c.key) })}
                    </div>
                  ) : null}
                  {hechizo?.key === c.key && (
                    <div className={`zm-fx ${hechizo.libre ? 'is-libre' : ''}`} key={hechizo.n} aria-hidden="true">
                      <span className="zm-fx-flash" />
                      <span className="zm-fx-anillo" />
                      <span className="zm-fx-anillo zm-fx-anillo2" />
                      <svg className="zm-fx-sello" viewBox="0 0 200 200">
                        <circle cx="100" cy="100" r="92" />
                        <circle cx="100" cy="100" r="78" strokeDasharray="4 7" />
                        <polygon points="100,22 167,139 33,139" />
                        <polygon points="100,178 33,61 167,61" />
                        <circle cx="100" cy="100" r="30" />
                        {Array.from({ length: 12 }, (_, i) => <line key={i} x1="100" y1="8" x2="100" y2="16" transform={`rotate(${i * 30} 100 100)`} />)}
                      </svg>
                      {Array.from({ length: 14 }, (_, i) => (
                        <i key={i} className="zm-fx-chispa" style={{ '--a': `${i * (360 / 14) + (i % 2) * 9}deg`, '--d': `${90 + (i % 4) * 28}px`, '--t': `${0.15 + (i % 5) * 0.05}s` }} />
                      ))}
                      <b className="zm-fx-aviso">{hechizo.aviso}</b>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        {visibles.length > 1 && (
          <>
            <button className="zm-arrow zm-prev" onClick={() => irA(index - 1)} disabled={index === 0} aria-label="Carta anterior">‹</button>
            <button className="zm-arrow zm-next" onClick={() => irA(index + 1)} disabled={index >= visibles.length - 1} aria-label="Carta siguiente">›</button>
          </>
        )}
        {(op || u || concTruco || buffTruco || rasgoCompanero || estadoCarta || costeCarta || convCarta || usableMesa || actual?.objeto?.porCantidad) && (
          <div className="zm-action">
            {actual?.objeto?.porCantidad && onBaul && (
              <button className="zm-fab" onClick={() => usarObjeto(actual)}>
                <span className="zm-fab-ico" aria-hidden="true">✦</span>
                <span className="zm-fab-txt"><small>quedan {actual.objeto.cant}{actual.cura ? ` · cura ${actual.cura}` : ''}</small><b>{actual.cura || actual.bebe ? 'Beber' : actual.objeto.cat === 'spell-scroll' ? 'Leer' : 'Usar uno'}</b></span>
              </button>
            )}
            {usableMesa && (() => { const bloq = bloqueoTurno(actual); const c = costeTurno(actual); return (
              <button className={`zm-fab zm-fab-mesa${bloq ? ' is-off' : ''}`} onClick={() => { if (bloq) { setAvisoEstado(bloq); return; } if (vaAlMapa(actual)) apuntarArea(actual); else setDeclarando(actual); }} title={bloq || 'Elige el objetivo: todos verán lo que declaras'}>
                <span className="zm-fab-ico" aria-hidden="true"><svg viewBox="0 0 24 24" style={{ width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /></svg></span>
                <span className="zm-fab-txt"><small>{bloq || `${NOMBRE_COSTE[c] || 'Sin coste'}${econMesa?.combate && c === 'a' && actual.kind === 'weapon' && porAccion > 1 ? ` · ataque ${Math.min(porAccion, (econMesa.econ?.at || 0) + 1)} de ${porAccion}` : ''}`}</small><b>{esApoyo(actual) ? 'Apoyar a un aliado' : vaAlMapa(actual) ? (actual.alLanzar?.invoca ? 'Ponerlo en el mapa' : 'Apuntar el área') : 'Declarar y tirar'}</b></span>
              </button>
            ); })()}
            {cartaAugurio && actual?.key === cartaAugurio.key && (
              <div className="zm-augurio-carta">
                {(estado.augurio || []).length ? (estado.augurio || []).map((v, i) => (
                  <span key={i} className="zm-augurio-dado"><CaraDado caras={20} n={v} /><button className="zm-mini" onClick={() => usarAugurio(i, false)}>En mi tirada</button>{enMesa && <button className="zm-mini" onClick={() => usarAugurio(i, true)}>En la de otro</button>}</span>
                )) : puedeTirarAugurio
                  ? <button className="zm-fab" onClick={tirarAugurio}><span className="zm-fab-txt"><small>{nAugurio} d20 tras un descanso largo</small><b>Tirar el Augurio</b></span></button>
                  : <button className="zm-fab" onClick={pedirAugurio}><span className="zm-fab-txt"><small>La partida empezó sin descanso largo</small><b>Pedir al DM</b></span></button>}
              </div>
            )}
            {u && !(cartaAugurio && actual?.key === cartaAugurio.key) && (
              <div className="zm-uses" aria-label={`Usos de ${actual.name}`}>
                <span>Usos · {u.rest === 'DC' ? 'desc. corto' : u.rest === 'T' ? 'por temporada' : u.rest === 'C' ? 'cargas que no vuelven' : u.rest === 'X' ? `recarga a mano${/campanilla|handbell/i.test(actual.name) ? ' (1d6 días)' : ''}` : u.short ? `+${u.short} en corto, todos en largo` : 'desc. largo'}</span>
                {u.n <= 10 ? (
                  Array.from({ length: u.n }, (_, i) => (
                    <button key={i} className={`zm-gem ${i < usados(actual) ? 'is-used' : ''}`} onClick={() => tocarUso(actual, i)} aria-label={`Uso ${i + 1}`} />
                  ))
                ) : (
                  <span className="zm-uses-count">
                    <button className="zm-mini" onClick={() => sumarUso(actual, 1)} aria-label="Gastar uno">−</button>
                    <b>{quedan(actual)}</b>/{u.n}
                    <button className="zm-mini" onClick={() => sumarUso(actual, -1)} aria-label="Recuperar uno">+</button>
                  </span>
                )}
              </div>
            )}
            {rasgoCompanero && (() => {
              const ya = companeros.find((x) => x.defId === rasgoCompanero.id);
              const sinUso = !ya && actual.invoca && actual.uses && quedan(actual) <= 0;
              if (sinUso) return <button className="zm-fab is-off" onClick={() => setAvisoEstado(`${actual.name}: aún no se puede usar otra vez${actual.uses.rest === 'X' ? ' (márcalo libre cuando pase el tiempo de recarga)' : ' (vuelve al amanecer, con el descanso largo)'}.`)}><span className="zm-fab-txt"><small>sin usos</small><b>Invocar</b></span></button>;
              return (
                <button className={`zm-fab ${ya ? 'is-free' : ''}`} onClick={() => setInvocando({ def: rasgoCompanero, card: actual, nivel: 0 })}>
                  <span className="zm-fab-ico" aria-hidden="true">✧</span>
                  <span className="zm-fab-txt"><small>{ya ? `${ya.pg}/${ya.pgMax} PG · tocar para cambiar su forma` : 'aparece en Compañeros'}</small><b>{ya ? 'Invocado' : 'Invocar'}</b></span>
                </button>
              );
            })()}
            {buffTruco && (
              <button className={`zm-fab ${trucoActivo ? 'is-free' : ''}`} onClick={() => {
                lanzar(actual);
                setHechizo({ key: actual.key, n: Date.now(), libre: true, aviso: '¡Lanzado!' }); clearTimeout(fxTimer.current); fxTimer.current = setTimeout(() => setHechizo(null), 1600);
                if (enMesa) emitir('reporte', `lanza ${actual.name}.`);
                if (conEfectoTruco) setAvisoEstado(`${actual.name}: activo (lo ves en Efectos).`);
              }}>
                <span className="zm-fab-ico" aria-hidden="true">✦</span>
                <span className="zm-fab-txt"><small>{trucoActivo ? 'activo · tocar para relanzarlo' : `truco · ${String(actual.left || '').split(' · ').slice(-1)[0] || 'sin gasto'}`}</small><b>{trucoActivo ? 'Activo' : 'Lanzar'}</b></span>
              </button>
            )}
            {concTruco && (
              <button className={`zm-fab ${estado.conc?.key === actual.key ? 'is-free' : ''}`} onClick={() => estado.conc?.key !== actual.key && lanzar(actual)}>
                <span className="zm-fab-ico" aria-hidden="true">◉</span>
                <span className="zm-fab-txt"><small>{estado.conc?.key === actual.key ? 'ya te concentras en él' : `truco · conc. ${actual.conc.dur}`}</small><b>{estado.conc?.key === actual.key ? 'Activo' : 'Concentrarme'}</b></span>
              </button>
            )}
            {costeCarta && !estadoCarta && (() => {
              const r = reservas[costeCarta.reserva];
              const q = quedanRes(costeCarta.reserva);
              const ico = <span className="zm-fab-ico" aria-hidden="true"><svg viewBox="0 0 24 24" style={{ width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 2 }}><circle cx="12" cy="12" r="8" /><path d="M12 8v8M8 12h8" /></svg></span>;
              const cuenta = `te quedan ${q} de ${totalRes(costeCarta.reserva)} ${r.def.corto}`;
              if (costeCarta.min != null) {
                return (
                  <button className={`zm-fab ${q < costeCarta.min ? 'is-off' : ''}`} disabled={q < costeCarta.min}
                    onClick={() => setCuanto({ carta: actual, reserva: costeCarta.reserva, min: costeCarta.min, max: Math.min(costeCarta.max, q), valor: costeCarta.min, titulo: `¿Cuántos ${r.def.varios} gastas?` })}>
                    {ico}<span className="zm-fab-txt"><small>{cuenta}</small><b>Gastar {r.def.corto}</b></span>
                  </button>
                );
              }
              const alcanza = q >= costeCarta.n;
              // Con usos propios gratis (1/DL): primero se gastan esos; después, la reserva
              if (costeCarta.alternativa && actual.uses && quedan(actual) > 0) return null;
              return (
                <button className={`zm-fab ${!alcanza ? 'is-off' : ''} ${costeCarta.opcional || costeCarta.alternativa ? 'zm-fab-alt' : ''}`} disabled={!alcanza}
                  onClick={() => pagar(costeCarta.reserva, costeCarta.n, actual)}>
                  {ico}<span className="zm-fab-txt"><small>{!alcanza ? `no te alcanzan · ${cuenta}` : costeCarta.alternativa ? `${actual.uses ? 'ya usaste la vez gratis' : 'si ya usaste la vez gratis'} · ${cuenta}` : costeCarta.opcional ? `opcional · ${cuenta}` : cuenta}</small>
                    <b>{costeCarta.alternativa ? `Pagar ${costeCarta.n} ${r.def.corto}` : `Gastar ${costeCarta.n} ${costeCarta.n === 1 ? nombreReserva(r.def, 1).split(' ')[0] : r.def.corto}`}</b></span>
                </button>
              );
            })()}
            {recargaCarta && (() => {
              const r = reservas[recargaCarta.reserva];
              const faltan = totalRes(recargaCarta.reserva) - quedanRes(recargaCarta.reserva);
              const sinUsos = actual.uses && quedan(actual) <= 0;
              return (
                <button className={`zm-fab ${sinUsos || !faltan ? 'is-off' : ''}`} disabled={sinUsos || !faltan}
                  onClick={() => { if (actual.uses) sumarUso(actual, 1); sumarUso(r.card, -(recargaCarta.todo ? faltan : Math.min(faltan, recargaCarta.n))); avisoCarta(actual.key, recargaCarta.todo ? `${r.def.varios}: completos` : `+${Math.min(faltan, recargaCarta.n)} ${r.def.corto}`); }}>
                  <span className="zm-fab-ico" aria-hidden="true"><svg viewBox="0 0 24 24" style={{ width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }}><path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 4v4h-4" /></svg></span>
                  <span className="zm-fab-txt"><small>{sinUsos ? 'ya la usaste · vuelve con el Descanso Largo' : !faltan ? `tienes todos tus ${r.def.varios}` : `${recargaCarta.texto} · te faltan ${faltan}`}</small><b>Recargar</b></span>
                </button>
              );
            })()}
            {convCarta && (
              <button className="zm-fab zm-fab-alt" onClick={() => setConvertir({ carta: actual, conv: convCarta })}>
                <span className="zm-fab-ico" aria-hidden="true"><svg viewBox="0 0 24 24" style={{ width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }}><path d="M4 8h13l-3-3M20 16H7l3 3" /></svg></span>
                <span className="zm-fab-txt"><small>te quedan {quedanRes(convCarta.reserva)} {reservas[convCarta.reserva].def.corto}</small><b>{convCarta.tipos.includes('puntos-a-espacio') ? 'Convertir' : 'Cambiar espacio'}</b></span>
              </button>
            )}
            {resPropia?.def.id === 'dioses' && (
              <button className={`zm-fab ${quedan(actual) <= 0 ? 'is-off' : ''}`} disabled={quedan(actual) <= 0}
                onClick={() => setCuanto({ carta: actual, reserva: 'dioses', min: 1, max: quedan(actual), valor: 1, titulo: '¿Cuántos d12 gastas para curarte?',
                  despues: (n) => setTirada({ titulo: `${actual.name} · ${n}d12`, tipo: 'dano', dano: `${n}d12`, tipoDano: 'PG recuperados' }) })}>
                <span className="zm-fab-ico" aria-hidden="true"><svg viewBox="0 0 24 24" style={{ width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 2 }}><path d="M12 4v16M4 12h16" /></svg></span>
                <span className="zm-fab-txt"><small>reserva {quedan(actual)}/{actual.uses.n} d12</small><b>Curarte</b></span>
              </button>
            )}
            {resPropia?.def.id === 'imposicion' && (
              <button className={`zm-fab ${quedan(actual) <= 0 ? 'is-off' : ''}`} disabled={quedan(actual) <= 0}
                onClick={() => setCuanto({ carta: actual, reserva: 'imposicion', min: 1, max: quedan(actual), valor: Math.min(5, quedan(actual)), titulo: '¿Cuántos PG das?', nota: 'Con 5 PG también quitas el estado Envenenado (y con Toque Restaurador, otros estados).' })}>
                <span className="zm-fab-ico" aria-hidden="true"><svg viewBox="0 0 24 24" style={{ width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 2 }}><path d="M12 4v16M4 12h16" /></svg></span>
                <span className="zm-fab-txt"><small>reserva {quedan(actual)}/{actual.uses.n} PG</small><b>Dar PG</b></span>
              </button>
            )}
            {recCarta && (() => {
              const sinUsos = actual.uses && quedan(actual) <= 0;
              const hay = puedeRecuperar(recCarta, { slots, usados: estado.used, pactUsed: estado.pactUsed });
              const chico = sinUsos ? 'ya la usaste · vuelve con el Descanso Largo'
                : !hay ? (recCarta.tipo === 'pacto' ? 'no tienes espacios de pacto gastados' : 'no tienes espacios gastados que pueda devolver')
                  : recCarta.tipo === 'pacto' ? `hasta ${recCarta.cantidad} de pacto · ${recCarta.cuando}` : `hasta ${recCarta.niveles} niveles · ${recCarta.cuando}`;
              return (
                <button className={`zm-fab ${sinUsos || !hay ? 'is-off' : ''}`} disabled={sinUsos || !hay} onClick={() => abrirRecuperar(recCarta)}>
                  <span className="zm-fab-ico" aria-hidden="true">
                    <svg viewBox="0 0 24 24" style={{ width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }}><path d="M20 12a8 8 0 1 1-2.3-5.6" /><path d="M20 4v4h-4" /></svg>
                  </span>
                  <span className="zm-fab-txt"><small>{chico}</small><b>Recuperar espacios</b></span>
                </button>
              );
            })()}
            {estadoCarta && (() => { const on = activos.some((a) => a.id === estadoCarta.id); return (
              <button className={`zm-fab zm-fab-estado ${on ? 'is-on' : ''}`} style={tinteEstado(estadoCarta.color)}
                disabled={!on && ((usaUsoCarta && actual.uses && quedan(actual) <= 0) || (!usaUsoCarta && costeCarta?.n && !costeCarta.opcional && !costeCarta.alternativa && quedanRes(costeCarta.reserva) < costeCarta.n))}
                onClick={() => { if (on) terminar(estadoCarta.id); else { activar(estadoCarta); if (partido) cerrarGrande(); } }}>
                <span className="zm-fab-ico" aria-hidden="true"><IconoEstado id={estadoCarta.id} /></span>
                <span className="zm-fab-txt"><small>{on ? `activo · ${estadoCarta.dur}` : usaUsoCarta && actual.uses ? (quedan(actual) > 0 ? 'gasta 1 uso' : 'sin usos') : estadoCarta.dur}</small><b>{on ? 'Terminar' : estadoCarta.id === 'furia' ? 'Entrar en Furia' : `Activar`}</b></span>
              </button>
            ); })()}
            {actual?.kind === 'spell' && actual.spellLevel > 0 && (op?.tipo === 'espacio' || op?.tipo === 'pacto') && opcionesEspacio(actual).length > 1 && (() => {
              // Elegir con qué espacio se lanza (nivel superior): lo que sube se ve al lado
              const e = escalaDe(actual.spellId, actual.desc);
              const sube = !e ? 'su tirada no sube a nivel superior (mira la carta por otros cambios)' : e.tramos ? e.tramos.map(([n, d]) => `Nv ${n}+: ${d}`).join(' · ') : e.veces ? `+${e.veces} ${e.que || 'ataque'} por nivel` : e.fijo ? `+${e.fijo} por nivel` : `+${e.d}${e.todas ? ' cada tipo' : ''} ${e.cada ? `cada ${e.cada} niveles` : 'por nivel'}`;
              return (
                <div className="zm-nivel-chips" role="group" aria-label="Nivel del espacio">
                  {opcionesEspacio(actual).map((o) => {
                    const k = `${o.tipo}${o.nivel}`;
                    return <button key={k} type="button" className={k === `${op.tipo}${op.nivel}` ? 'is-on' : ''} aria-pressed={k === `${op.tipo}${op.nivel}`} onClick={() => setNivelElegido((x) => ({ ...x, [actual.key]: k }))}>{o.tipo === 'pacto' ? `Pacto ${o.nivel}` : `Nv ${o.nivel}`}</button>;
                  })}
                  <small>{sube}</small>
                </div>
              );
            })()}
            {op && !usableMesa && (() => { const t0 = textoFab(op); const t = actual.ritual ? (op.tipo === 'nada' ? { chico: 'sin espacios · como ritual', grande: 'Ritual' } : { ...t0, chico: `${t0.chico} · o ritual` }) : t0; return <button className={`zm-fab ${op.tipo === 'nada' && !actual.ritual ? 'is-off' : ''} ${op.tipo === 'gratis' ? 'is-free' : ''}`} disabled={op.tipo === 'nada' && !actual.ritual} onClick={() => { if (enMesa) { anunciarMesa(actual); if (partido) cerrarGrande(); } lanzar(actual); }}><span className="zm-fab-ico" aria-hidden="true">✦</span><span className="zm-fab-txt"><small>{t.chico}</small><b>{t.grande}</b></span></button>; })()}
          </div>
        )}
      </div>
  );

  const vistaCartas = (
    <div className={`zm-cards${partido ? ' is-lista' : ''}`}>
      <div className="zm-cards-bar">
        <button className="zm-filter-btn" onClick={() => setDrawer(true)} aria-label="Abrir búsqueda y filtros">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4 2v-8z" /></svg>
          Filtros{filtrosActivos ? <i>{filtrosActivos}</i> : null}
        </button>
        <span className="zm-filter-label">{filtroLabel}</span>
        <span className="zm-count">{verGrilla ? `${visibles.length} cartas` : visibles.length ? `${index + 1} / ${visibles.length}` : '0'}</span>
        {!partido && <button className={`zm-vista-btn ${grilla ? 'is-on' : ''}`} onClick={() => setGrilla(!grilla)} aria-label={grilla ? 'Ver una carta a la vez' : 'Ver en grilla'} title={grilla ? 'Una a una' : 'Grilla'}>
          {grilla
            ? <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2" /></svg>
            : <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1" /><rect x="13" y="3" width="8" height="8" rx="1" /><rect x="3" y="13" width="8" height="8" rx="1" /><rect x="13" y="13" width="8" height="8" rx="1" /></svg>}
        </button>}
      </div>
      {partido && retro && (() => {
        // Retro: la cuadrícula de 9 acciones (diseño aprobado). Filtra las cartas, anuncia Esquivar o abre paneles de la mesa.
        const filtrar = (t) => { setQ(''); setAccion('all'); setTipo(tipo === t ? 'all' : t); };
        const turnoMio = !!(econMesa?.combate && econMesa.miTurno);
        const casillas = [
          ['Atacar', () => filtrar('weapon'), tipo === 'weapon'],
          ['Conjuro', () => filtrar('spell'), tipo === 'spell'],
          ['Moverse', () => setAvisoEstado('Arrastra tu ficha en el mapa: la ruta muestra cuánto movimiento te queda.')],
          ['Esquivar', () => { emitir('declarar', { carta: 'Esquivar', coste: 'a', ataque: false, porAccion, objetivoId: null, objetivoNombre: '', modo: 'normal', motivos: [] }); setAvisoEstado('Esquivas: hasta tu próximo turno, los ataques contra ti tienen desventaja y tus salvaciones de DES ventaja.'); }, false, !turnoMio],
          ['Dados', () => emitir('abrirPanelMesa', 'dados')],
          rasgoPropio ? [rasgoPropio.name, () => { setTipo('all'); setAccion('all'); setQ(q === rasgoPropio.name ? '' : rasgoPropio.name); }, q === rasgoPropio.name] : ['Clase', () => filtrar('class'), tipo === 'class'],
          ['Grupo', () => emitir('abrirPanelMesa', 'grupo')],
          ['Crónica', () => emitir('abrirPanelMesa', 'cronica')],
          ['Más ⋯', () => emitir('panelMazo', true)],
        ];
        return (
          <div className="zr-acciones" role="group" aria-label="Acciones">
            {casillas.map(([t, f, on, dis]) => <button key={t} className={on ? 'is-on' : ''} aria-pressed={!!on} disabled={!!dis} onClick={f}>{t}</button>)}
          </div>
        );
      })()}
      {partido && (
        <div className="zm-tipos-chips" role="group" aria-label="Tipo de carta">
          {tiposTodos.map((t) => { const n = conteoTipo(t.key); if (t.key !== 'all' && !n) return null; return (
            <button key={t.key} className={tipo === t.key ? 'is-on' : ''} onClick={() => setTipo(t.key)} aria-pressed={tipo === t.key}>{t.label}<small>{n}</small></button>
          ); })}
        </div>
      )}
      {!partido && !dosCol && <button className="zm-mini-status" onClick={() => setView('home')}>
        PG <b className={hp <= hpMax / 2 ? 'is-low' : ''}>{hp}</b>/{hpMax}{estado.temp ? <em> +{estado.temp}</em> : null}
        <span>CA <b className={ac !== stats?.ac ? 'is-mod' : ''}>{ac}</b></span>
        {(slots.length > 0 || pact) && <span>Espacios {pact ? `${Math.max(0, pact.n - (estado.pactUsed || 0))}/${pact.n}` : slots.map((n, i) => Math.max(0, n - (estado.used?.[i + 1] || 0))).join('·')}</span>}
      </button>}

      {verGrilla ? (
        <div className={`zm-grilla${retro ? ' zr-lineas' : ''}`} ref={gridRef} style={retro ? undefined : { gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))` }}>
          {visibles.length === 0 && (
            <div className="zm-empty">
              <p>Ninguna carta coincide{q ? <> con «{q}»</> : null}.</p>
              <button className="zm-btn" onClick={limpiar}>Limpiar filtros</button>
            </div>
          )}
          {visibles.map((c) => (retro ? (
            <button key={c.key} className={`zr-linea${partido && grande && actual?.key === c.key ? ' is-actual' : ''}`} onClick={() => { pendingKey.current = c.key; if (partido) { setGrande(true); if (grande) { pendingKey.current = null; const i = visibles.findIndex((x) => x.key === c.key); requestAnimationFrame(() => irA(i, 'instant')); } } else setGrilla(false); }} aria-label={`Abrir ${c.name}`}>
              <span className="zr-linea-coste">{c.cost ?? '·'}</span>
              <span className="zr-linea-nom"><b>{c.name}</b><small>{[c.tag, c.left].filter(Boolean).join(' · ')}</small></span>
              {c.right ? <span className="zr-linea-der">{c.right}</span> : <span />}
            </button>
          ) : (
            <button key={c.key} className={`zm-grilla-item${partido && grande && actual?.key === c.key ? ' is-actual' : ''}`} onClick={() => { pendingKey.current = c.key; if (partido) { setGrande(true); if (grande) { pendingKey.current = null; const i = visibles.findIndex((x) => x.key === c.key); requestAnimationFrame(() => irA(i, 'instant')); } } else setGrilla(false); }} aria-label={`Abrir ${c.name}`} title={c.name}>
              <span className="zm-grilla-carta" style={{ width: CARD_W * grid.g, height: CARD_H * grid.g }}>
                <span style={{ display: 'block', transform: `scale(${grid.g})`, transformOrigin: 'top left', width: CARD_W, height: CARD_H }}>
                  {pintarCarta({ card: c, art: artFor(c), completa: completaFor(c) })}
                </span>
              </span>
            </button>
          )))}
        </div>
      ) : null}
      {!partido && !verGrilla && cuerpoCarta}
    </div>
  );
  // En la mesa, las tiradas y los avisos se abren en el centro del mapa (no dentro del panel del personaje)
  const enCentro = (el) => (partido && contenedorGrande ? createPortal(<div className="zm-centro zm-incrustado">{el}</div>, contenedorGrande) : el);
  // Elegir objetivo para la carta declarada
  const pickerMesa = declarando && (() => {
    const alc = alcanceMesa(declarando);
    const bloq = bloqueoTurno(declarando);
    return (
      <div className="zm-objetivos-velo" onClick={(e) => { if (e.target === e.currentTarget) setDeclarando(null); }}>
        <section className="zm-objetivos" role="dialog" aria-label={`Objetivo de ${declarando.name}`}>
          <header><small>Declarar · {NOMBRE_COSTE[costeTurno(declarando)] || 'Sin coste'}{alc.toque ? '' : ` · alcance ${alc.pies}${alc.largo ? `/${alc.largo}` : ''} pies`}</small><h3>{declarando.name}</h3>
            <button onClick={() => setDeclarando(null)} aria-label="Cerrar">×</button></header>
          {bloq && <p className="zm-objetivos-bloq">{bloq} El DM puede permitirlo igual.</p>}
          {apoyoDe(declarando) ? (() => {
            const a = apoyoDe(declarando);
            const aliados = [{ id: econMesa?.yoId || 'yo', nombre: 'Yo mismo', pies: 0, lado: 'grupo' }, ...objetivosMesa.filter((o) => o.lado === 'grupo')];
            const alc = alcanceMesa(declarando);
            return (
              <>
                <p className="zm-objetivos-nota">+1d{a.caras} a {a.cuando}{a.persistente ? ' mientras dure' : ' (un solo uso)'}. Elige hasta {a.max}.</p>
                <ul>
                  {aliados.map((o) => {
                    const on = elegidosApoyo.includes(o.id);
                    const lejos = o.pies > (a.alcance || alc.pies) && o.nombre !== 'Yo mismo';
                    return (
                      <li key={o.id}>
                        <button className={`zm-obj lado-grupo${on ? ' is-elegido' : ''}${lejos ? ' is-lejos' : ''}`} aria-pressed={on}
                          onClick={() => setElegidosApoyo((l) => (on ? l.filter((x) => x !== o.id) : [...l, o.id].slice(-a.max)))}>
                          <span className="zm-obj-nom"><b>{on ? '✓ ' : ''}{o.nombre}</b><small>{o.nombre === 'Yo mismo' ? 'tú' : `${o.pies} pies${lejos ? ' · no llega' : ''}`}</small></span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <button className="zm-btn zm-objetivos-sin" disabled={!elegidosApoyo.length} onClick={() => darApoyo(declarando, aliados.filter((o) => elegidosApoyo.includes(o.id)))}>Dar {a.nombre} a {elegidosApoyo.length || '…'}</button>
              </>
            );
          })() : <>
          <ul>
            {objetivosMesa.map((o) => {
              const m = modoAtaque(o, alc);
              return (
                <li key={o.id}>
                  <button className={`zm-obj lado-${o.lado}${m.llega === 'no' ? ' is-lejos' : ''}`} onClick={() => declarar(declarando, o)}>
                    <span className="zm-obj-nom"><b>{o.nombre}</b><small>{o.pies} pies{m.llega === 'no' ? ' · no llega' : m.llega === 'largo' ? ' · alcance largo' : ''}{o.caido ? ' · caído' : ''}</small></span>
                    {m.modo !== 'normal' && <i className={`zm-obj-modo is-${m.modo}`}>{m.modo === 'ventaja' ? 'Ventaja' : 'Desventaja'}</i>}
                    {(m.pro.length > 0 || m.contra.length > 0) && <span className="zm-obj-motivos">{[...m.pro, ...m.contra].join(' · ')}</span>}
                  </button>
                </li>
              );
            })}
            {!objetivosMesa.length && <li className="zm-objetivos-vacio">No ves a nadie desde donde estás. Ponte en el mapa o acércate.</li>}
          </ul>
          <button className="zm-btn zm-objetivos-sin" onClick={() => declarar(declarando, null)}>Sin objetivo (sobre mí, un área o un objeto)</button>
          </>}
        </section>
      </div>
    );
  })();

  // ======================================================================
  const panelFiltros = (
    <>
      <div className={`zm-backdrop ${drawer ? 'is-open' : ''}`} onClick={() => setDrawer(false)} aria-hidden="true" />
      <aside className={`zm-drawer ${drawer ? 'is-open' : ''}`} aria-hidden={!drawer} aria-label="Búsqueda y filtros">
        <div className="zm-drawer-head">
          <h3>Buscar en el mazo</h3>
          <button onClick={() => setDrawer(false)} aria-label="Cerrar filtros">×</button>
        </div>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="escudo, ventaja, 2d6…"
          aria-label="Buscar carta"
        />
        {!enLaMesa && (
          <label className="zm-check-pixel">
            <input type="checkbox" checked={cartasPixel} onChange={cambiarCartasPixel} /> Cartas pixel <small>(el dibujo de las cartas en pixel art, como en la mesa)</small>
          </label>
        )}
        <h4>Tipo de carta</h4>
        <div className="zm-drawer-list">
          {tiposTodos.map((t) => {
            const n = conteoTipo(t.key);
            if (t.key !== 'all' && !n) return null;
            return (
              <button key={t.key} className={tipo === t.key ? 'is-on' : ''} onClick={() => setTipo(t.key)}>
                <span>{t.label}</span><small>{n}</small>
              </button>
            );
          })}
        </div>
        <h4>Cómo se usa</h4>
        <div className="zm-drawer-list">
          {ACCIONES.map((a) => (
            <button key={a.key} className={accion === a.key ? 'is-on' : ''} onClick={() => setAccion(a.key)}>
              <span>{a.label}</span><small>{conteoAccion(a.key)}</small>
            </button>
          ))}
        </div>
        <div className="zm-drawer-foot">
          <button className="zm-link" onClick={limpiar}>Limpiar filtros</button>
          <button className="zm-btn" onClick={() => setDrawer(false)}>Ver {visibles.length} cartas</button>
        </div>
      </aside>
    </>
  );

  return createPortal(
    <div className={`zm-overlay${contenedor ? ' zm-incrustado' : ''}${dosCol ? ' is-dos' : ''}${!enLaMesa && cartasPixel ? ' zm-cartas-pixel' : ''}${liga ? ' zm-liga' : ''}${activos.some((a) => a.id === 'furia') ? ' en-furia' : ''}`} role="dialog" aria-modal="true" aria-label="Modo mazo"
      style={liga?.faccion ? { '--fac': liga.faccion.color, '--fac2': liga.faccion.color2 } : undefined}>
      <header className="zm-head">
        <button className="zm-close zm-close-pj" onClick={onClose} aria-label="Cambiar de personaje" title="Cambiar de personaje (vuelve a la lista)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3" /><path d="M3.5 19c.4-3 2.6-5 5.5-5s5.1 2 5.5 5" /><path d="M16 6h5m-2-2 2 2-2 2M21 14h-5m2-2-2 2 2 2" /></svg>
          <span>Cambiar</span>
        </button>
        <div className="zm-title">
          <small>Mazo de</small>
          <h1>{title}</h1>
        </div>
        {enLaMesa ? <BotonRetro /> : (
          // Fuera de la mesa: en vez de la pantalla retro, el botón de las cartas en pixel art (solo las cartas)
          <button type="button" className={`zr-boton zm-boton-pixel${cartasPixel ? ' is-on' : ''}`} onClick={cambiarCartasPixel} aria-pressed={cartasPixel}
            title={cartasPixel ? 'Cartas pixel: activadas. Toca para volver al dibujo normal.' : 'Cartas pixel: el dibujo de las cartas en pixel art, como en la mesa.'} aria-label="Cartas pixel">
            <IconoPixel d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />
          </button>
        )}
        <span className="zm-head-sigil" aria-hidden="true"><Sigil size={40} /></span>
      </header>
      {activos.length > 0 && (
        // Señal siempre visible (también viendo las cartas) de los estados en curso
        <div className="zm-estados-bar">
          {activos.map((a) => { const def = disponibles.find((x) => x.id === a.id); return (
            <button key={a.id} className={`zm-estado-chip is-${a.id}`} style={tinteEstado(def.color)} onClick={() => { setView('home'); setEfAbierto(true); setTimeout(() => document.getElementById('zm-efectos')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }}>
              <IconoEstado id={def.id} /> {def.aviso}
            </button>
          ); })}
        </div>
      )}

      <main className="zm-body">
        {partido && pestAct && (() => {
          const g = grupoDe(pestAct.k);
          const pests = pestHay.filter((t) => g.pest.includes(t.k));
          return pests.length > 1 && (
            <nav className="zm-subpest" aria-label={`Secciones de ${g.t}`}>
              {pests.map((t) => (
                <button key={t.k} className={t.k === pestAct.k ? 'is-on' : ''} aria-pressed={t.k === pestAct.k} onClick={() => setPestMesa(t.k)}>
                  <IconoPixel d={t.d} tam={18} />{t.t}{avisosPest[t.k] ? <i>{avisosPest[t.k]}</i> : null}
                </button>
              ))}
            </nav>
          );
        })()}
        {(() => {
          const vMundo = <div className="zm-home zm-mundo"><Mundo enMesa={enMesa} liga={liga} claseId={stats?.claseId || ''} /></div>;
          const vEquipo = (
            <div className="zm-home zm-equipo">
            {mochila && onBaul && (
              <div className="zm-equipo-sel" role="tablist" aria-label="Mochila o baúl">
                <button role="tab" aria-selected={equipoVer === 'mochila'} className={equipoVer === 'mochila' ? 'is-on' : ''} onClick={() => setEquipoVer('mochila')}>Mochila</button>
                <button role="tab" aria-selected={equipoVer === 'baul'} className={equipoVer === 'baul' ? 'is-on' : ''} onClick={() => setEquipoVer('baul')}>Baúl</button>
              </div>
            )}
            {seccionesEquipo}
          </div>
          );
          return (
            <CtxSecciones.Provider value={ctxSec}>{dosCol ? (
              <div className="zm-dos">
                <div className="zm-dos-pj">{vistaPersonaje}</div>
                <div className="zm-dos-cartas">{vistaDer === 'mundo' ? vMundo : vistaDer === 'equipo' ? vEquipo : vistaCartas}</div>
              </div>
            ) : partido || view === 'home' ? vistaPersonaje : view === 'mundo' ? vMundo : view === 'equipo' ? vEquipo : vistaCartas}</CtxSecciones.Provider>
          );
        })()}
      </main>
      {partido && railMazo && createPortal(
        GRUPOS_MESA.map((g) => {
          const pests = pestHay.filter((t) => g.pest.includes(t.k));
          if (!pests.length) return null;
          const on = derMazo && !!pestAct && g.pest.includes(pestAct.k);
          const n = pests.reduce((t, x) => t + (avisosPest[x.k] || 0), 0);
          return (
            <button key={g.k} className={`zmesa-rail-btn${on ? ' is-on' : ''}`} title={n ? `${g.t} (${n})` : g.t} aria-pressed={on}
              onClick={() => { if (on) emitir('panelMazo', false); else { const ult = pests.find((x) => x.k === ultimaDe.current[g.k]) || pests[0]; setPestMesa(ult.k); emitir('panelMazo', true); } }}>
              <IconoPixel d={g.d} /><span>{n ? `${g.t} (${n})` : g.t}</span>
              {n > 0 && <i className={`zmesa-rail-aviso is-${pests.find((x) => avisosPest[x.k])?.k || g.k}`} key={n}>{n}</i>}
            </button>
          );
        }),
        railMazo,
      )}

      {partido && contenedorCartas && createPortal(
        <div className={`zm-overlay zm-incrustado zm-solo-cartas${liga ? ' zm-liga' : ''}${activos.some((a) => a.id === 'furia') ? ' en-furia' : ''}`} style={liga?.faccion ? { '--fac': liga.faccion.color, '--fac2': liga.faccion.color2 } : undefined}>
          <main className="zm-body">{vistaCartas}</main>
          {panelFiltros}
        </div>,
        contenedorCartas,
      )}
      {partido && contenedorGrande && createPortal(
        <div className={`zm-mano${mano ? ' is-abierta' : ''}`} style={{ '--mw': `${Math.round(CARD_W * escMano)}px`, '--mh': `${Math.round(CARD_H * escMano)}px`, '--ls': Math.max(1.12, 0.78 / escMano) }}>
          <button className="zm-mano-boton" onClick={() => setMano(!mano)} aria-pressed={mano} title={mano ? 'Soltar las cartas' : 'Agarrar las cartas: tu mano en abanico'}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7.5l7-3 2.2 13.4-7 1.6zM13 4.5h6a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1h-4.5" /></svg>
            {mano ? 'Soltar cartas' : `Agarrar cartas (${visibles.length})`}
          </button>
          {econMesa?.combate && econMesa.miTurno && <button className="zm-mano-boton zm-fin-turno" onClick={() => { setGrande(false); setMano(false); emitir('terminarTurno', {}); }} title="Pasar el turno al siguiente">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l7 7-7 7M12 5l7 7-7 7" /></svg>Terminar turno
          </button>}
          {mano && (
            <>
              <div className="zm-mano-tipos" role="group" aria-label="Tipo de carta">
                {tiposTodos.map((t) => { const n = conteoTipo(t.key); if (t.key !== 'all' && !n) return null; return (
                  <button key={t.key} className={tipo === t.key ? 'is-on' : ''} onClick={() => setTipo(t.key)} aria-pressed={tipo === t.key}>{t.label}<small>{n}</small></button>
                ); })}
              </div>
              <div className="zm-mano-abanico" style={{ '--n': Math.min(visibles.length, 16) }}>
                {visibles.slice(0, 16).map((c, i, l) => {
                  const n = l.length; const medio = (n - 1) / 2; const off = i - medio;
                  const giro = n > 1 ? off * Math.min(6, 40 / n) : 0;
                  const paso = Math.min(92 * escMano / 0.5, Math.max(24, (anchoMano - 420 - CARD_W * escMano) / Math.max(n - 1, 1)));
                  const caida = Math.abs(off) * Math.abs(off) * Math.min(2.2, 26 / Math.max(n, 1));
                  const gastada = c.uses && quedan(c) <= 0;
                  const jugable = econMesa?.combate && econMesa.miTurno && costeTurno(c) && costeTurno(c) !== 'r' && !bloqueoTurno(c) && !gastada && (apunta(c) || c.kind === 'spell' || disponibles.some((x) => x.card?.key === c.key));
                  return (
                    <button key={c.key} className={`zm-mano-carta${gastada ? ' is-gastada' : ''}${jugable ? ' is-jugable' : ''}${grande && actual?.key === c.key ? ' is-actual' : ''}`}
                      style={{ '--x': `${off * paso}px`, '--r': `${giro}deg`, '--y': `${caida}px`, zIndex: i + 1 }}
                      onClick={() => { pendingKey.current = c.key; if (grande) { pendingKey.current = null; const k = visibles.findIndex((x) => x.key === c.key); requestAnimationFrame(() => irA(k, 'instant')); } else setGrande(true); }}
                      title={c.name} aria-label={`Ver ${c.name}`}>
                      <span className="zm-mano-lift">
                        <span className="zm-mano-escala" style={{ width: CARD_W * escMano, height: CARD_H * escMano }}>
                          <span style={{ display: 'block', zoom: escMano, width: CARD_W, height: CARD_H }}>{/* zoom y no scale: el navegador vuelve a dibujar la carta a su tamaño y no queda borrosa */}
                            {pintarCarta({ card: c, art: artFor(c), completa: completaFor(c) })}
                          </span>
                        </span>
                      </span>
                    </button>
                  );
                })}
                {visibles.length > 16 && <span className="zm-mano-mas">+{visibles.length - 16} (filtra por tipo)</span>}
                {!visibles.length && <span className="zm-mano-mas">Ninguna carta de ese tipo.</span>}
              </div>
            </>
          )}
        </div>,
        contenedorGrande,
      )}
      {partido && grande && contenedorGrande && createPortal(
        <div className={`zm-grande${saliendo ? ' is-saliendo' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setGrande(false); }}>
          <div className={`zm-overlay zm-incrustado zm-grande-caja${liga ? ' zm-liga' : ''}${activos.some((a) => a.id === 'furia') ? ' en-furia' : ''}`}>
            <button className="zm-grande-x" onClick={() => setGrande(false)} aria-label="Cerrar la carta">×</button>
            <div className="zm-cards">{cuerpoCarta}</div>
            {pickerMesa}
          </div>
        </div>,
        contenedorGrande,
      )}

      {!partido && <nav className="zm-tabs" aria-label="Secciones del modo mazo">
        {!dosCol && <button className={view === 'home' ? 'is-on' : ''} onClick={() => setView('home')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0z" /></svg>
          Personaje
        </button>}
        <button className={(dosCol ? vistaMazo : view === 'cards') ? 'is-on' : ''} onClick={() => setView('cards')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm5 5l-3 4 3 4 3-4z" /></svg>
          Cartas
        </button>
        {(mochila || onBaul) && (
          <button className={view === 'equipo' ? 'is-on' : ''} onClick={() => setView('equipo')}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6V5a4 4 0 0 1 8 0v1h1a3 3 0 0 1 3 3v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a3 3 0 0 1 3-3zm2 0h4V5a2 2 0 0 0-4 0zm-2 7v4h8v-4z" /></svg>
            Equipo
          </button>
        )}
        <button className={view === 'mundo' ? 'is-on' : ''} onClick={() => setView('mundo')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V6l11-2v12" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" /></svg>
          Mundo
        </button>
      </nav>}

      {!partido && (view === 'cards' || (dosCol && vistaMazo)) && panelFiltros}
      {!(partido && grande && contenedorGrande) && pickerMesa}

      {verDetalle && det && (() => {
        const c = cards.find((x) => x.key === verDetalle);
        const d = det.detalleDe(c, [stats?.claseId].filter(Boolean)) || det.detalleDeCarta(c);
        if (!c || !d) return null;
        return enCentro(
          <div className="zm-detalle-velo" onClick={(e) => { if (e.target === e.currentTarget) setVerDetalle(null); }}>
            <section className="zm-detalle" role="dialog" aria-modal="true" aria-label={`Detalles de ${c.name}`}>
              <header><div><small>{c.tag || 'Detalles'}</small><h3>{c.name}</h3></div><button onClick={() => setVerDetalle(null)} aria-label="Cerrar">×</button></header>
              <div className="zm-detalle-texto" dangerouslySetInnerHTML={{ __html: d.texto }} />
              <footer>{d.fuente === 'srd' ? det.ATRIBUCION_SRD : d.fuente === 'carta' ? 'Texto de la carta, tal como está en tu mazo o en la biblioteca del club.' : 'Resumen con nuestras palabras: para el texto exacto, consulta tu libro.'}</footer>
            </section>
          </div>,
        );
      })()}
      {saber && (
        <SaberArcano origen={saber === 'Buscar' ? '' : saber} onCerrar={() => setSaber(null)}
          fuentes={saber === 'Buscar' ? cards.filter((c) => !c.hidden && daSaber(c)) : cards.filter((c) => c.name === saber)}
          extras={cards.filter((c) => c.kind === 'spell' && c.custom).map((c) => ({ id: c.spellId, name: c.name, en: c.en || '', lvl: c.spellLevel || 0, school: c.school || '', d: c.conc ? `Conc., ${c.conc.dur}` : '', desc: c.desc || '', right: c.right || '', r: c.rango || '' }))} />
      )}
      {tirada && enCentro(<Dados key={JSON.stringify(tirada)} tirada={{ ...conApoyos(ajustarTirada(tirada, condiciones, cansancio, desvCar)), mediano: esMediano }} onCerrar={() => {
          // Cerrar sin tirar no gasta la acción (salvo un conjuro con nivel, que ya gastó su espacio al lanzarse)
          const h = tirada?.mesaAtaque?.hilo;
          if (enMesa && h && !hilosTirados.current.has(h) && !hilosConEspacio.current.has(h)) emitir('anularDeclarar', { hilo: h, carta: tirada.titulo || '' });
          setTirada(null);
        }}
        esperaDm={esperaVeredicto(tirada)}
        suerte={suerteQueda} onSuerte={() => gastarSuerte(1)} inspiracion={!!estado.inspiracion} onInspiracion={() => set({ inspiracion: false })} onResultado={(t, r) => { if (tirada?.mesaAtaque?.hilo) hilosTirados.current.add(tirada.mesaAtaque.hilo); trasTirada(r); if (r?.tipo === 'golpe' && esperaVeredicto(tirada)) { esperaGolpe.current = r.nat1 ? null : { hilo: tirada.mesaAtaque.hilo, tirada }; emitir('esperaDm', r.nat1 ? null : { carta: tirada.titulo, contra: tirada.mesaAtaque.objetivoNombre }); } if (tirada.mesaIniciativa && r?.total != null) setTimeout(() => setTirada((x) => (x?.mesaIniciativa ? null : x)), 1800); if (tirada.mesaAtaque && r?.tipo === 'dano' && !r.repite) setTimeout(() => setTirada((x) => (x?.mesaAtaque?.hilo === tirada.mesaAtaque.hilo ? null : x)), 2200); if (enMesa) emitir('tirada', { texto: tirada.mesaAtaque ? `${t} · contra ${tirada.mesaAtaque.objetivoNombre}` : t, oculta: !!tirada.mesaOculta,
        iniciativa: tirada.mesaIniciativa && r?.total != null ? r.total : null,
        res: r?.total != null ? { total: r.total, tipo: r.tipo, caras: r.tipo === 'golpe' ? 20 : (r.partes?.[0]?.caras || r.caras || 6), nat20: !!r.nat20, nat1: !!r.nat1, critico: !!r.critico, titulo: tirada.titulo || '' } : null,
        ataque: tirada.mesaAtaque && (r?.tipo === 'golpe' || r?.tipo === 'dano') ? { ...tirada.mesaAtaque, repite: !!r.repite, fase: r.tipo, total: r.total, ...(r.tipo === 'golpe' && r.golpes?.length > 1 ? { golpes: r.golpes.map((g) => ({ total: g.total, nat20: !!g.nat20, nat1: !!g.nat1 })) } : {}), nat20: !!r.nat20, nat1: !!r.nat1, critico: !!r.critico, cura: /^PG/i.test(tirada.tipoDano || ''), tipoDano: r.partes?.[0]?.tipo || tirada.tipoDano || '' } : null }); }}
        onAplicar={(n, tipo) => { if (tirada.mesaAtaque) { setAvisoEstado(`La curación le llega a ${tirada.mesaAtaque.objetivoNombre}.`); return; } if (tipo === 'PG temporales') ponerTemp(n, tirada.titulo); else set((e) => ({ hp: Math.min(hpMax, Math.min(hpMax, e.hp == null ? hpMax : e.hp) + n) })); }} extras={todasTiradas.filter((r) => r.grupo === 'Extras al impactar' && (!esMarca(cards.find((c) => c.key === r.key)) || marcaActiva?.key === r.key))
            .map((r) => ({ id: r.name, name: marcaActiva?.key === r.key ? `${r.name} · solo al marcado` : r.name, dmg: r.dmg, tipo: r.tipo, tipos: r.tipos, auto: marcaActiva?.key === r.key && !!estado.marcado && estado.marcado.key === r.key && estado.marcado.id === tirada.mesaAtaque?.objetivoId }))} />)}

      {avisoMesa && enCentro((() => {
        if (avisoMesa.prueba) {
          const pr = avisoMesa.prueba;
          const pz = stats?.pruebas || {};
          const fila = pr.tipo === 'h' ? (pz.habilidades || []).find((x) => x.name === pr.cual)
            : (pr.tipo === 's' ? pz.salvaciones : pz.caracteristicas || []).find((x) => x.ab === pr.cual);
          const mod = fila?.mod || 0;
          // Ventaja que ya tienes en esa salvación o prueba (rasgos, Furia, conjuros sobre ti…)
          const ventPedida = pr.tipo === 's' ? [...(fila?.ventaja || []), ...(ef.ventSalv[pr.cual] || [])]
            : [...(ef.ventPrueba[pr.tipo === 'h' ? fila?.ab : pr.cual] || []), ...(pr.tipo === 'h' ? ef.ventHab?.[pr.cual] || [] : [])];
          return (
            <div className="zd-back">
              <section className="zd-panel zm-conc-pop" role="dialog" aria-label="Prueba pedida por el DM">
                <p className="eyebrow">Mesa · el DM te pide</p>
                <h2>{pr.texto}{pr.oculta ? '' : ` · CD ${pr.cd}`}</h2>
                <p className="zm-small">Tu bonificador: {mod >= 0 ? `+${mod}` : mod}.{pr.oculta ? ' El DM verá el resultado; tú también, pero no la CD.' : ''}</p>
                <div className="zd-botones">
                  <button className="zd-btn zd-btn-main" onClick={() => { setAvisoMesa(null); setTirada({ titulo: pr.texto, tipo: 'golpe', golpe: mod, prueba: pr.tipo === 's' ? 'Tirada de salvación' : 'Prueba', desglose: fila?.desglose, mesaOculta: !!pr.oculta, ...(ventPedida.length ? { ventaja: 'ventaja', notasVentaja: ventPedida.map((f) => `Ventaja por ${f}`) } : {}) }); }}><span>d20 {mod >= 0 ? `+ ${mod}` : `− ${-mod}`}</span><b>Tirar</b></button>
                </div>
              </section>
            </div>
          );
        }
        if (avisoMesa.oportunidad) {
          const o = avisoMesa.oportunidad;
          return (
            <div className="zd-back">
              <section className="zd-panel zm-conc-pop" role="dialog" aria-label="Ataque de oportunidad">
                <p className="eyebrow">Mesa · reacción</p>
                <h2>{o.de} sale de tu alcance</h2>
                <p className="zm-small">{estado.reaccion ? 'Ya usaste tu reacción esta ronda.' : 'Puedes hacerle un ataque de oportunidad con un arma cuerpo a cuerpo: gasta tu reacción.'}</p>
                <div className="zd-botones">
                  {!estado.reaccion && (() => {
                    // Con qué arma cuerpo a cuerpo: el ataque se declara contra quien sale (y le llega al DM)
                    const armas = cards.filter((c) => !c.hidden && c.kind === 'weapon' && !alcanceCarta(c).distancia && rollDe(c));
                    const obj = objetivosMesa.find((x) => x.id === o.deId) || { id: o.deId, nombre: o.de, pies: 5, conds: [] };
                    if (!armas.length || !o.deId) return <button className="zd-btn zd-btn-main" onClick={() => { set({ reaccion: true }); setAvisoMesa(null); emitir('reporte', `hace un ataque de oportunidad a ${o.de}.`); setView('cards'); }}><span>gasta tu reacción</span><b>Lo ataco</b></button>;
                    return armas.slice(0, 4).map((c) => <button key={c.key} className="zd-btn zd-btn-main" onClick={() => { setAvisoMesa(null); declarar(c, obj, { coste: 'r' }); }}><span>gasta tu reacción</span><b>Con {c.name}</b></button>);
                  })()}
                  <button className="zd-btn" onClick={() => setAvisoMesa(null)}><span>sin gastar nada</span><b>Dejarlo ir</b></button>
                </div>
              </section>
            </div>
          );
        }
        const a = avisoMesa.ataque;
        const cob = Number(a.cobertura) || 0;
        const impacta = !a.pifia && (a.critico || a.total >= ac + cob);
        const puedeEscudo = impacta && cartaEscudo && espacioEscudo && !estado.reaccion;
        return (
          <div className="zd-back">
            <section className={`zd-panel zm-conc-pop${impacta ? ' zm-muerte' : ''}`} role="dialog" aria-label="Te atacan">
              <p className="eyebrow">Mesa · {a.de || 'un enemigo'} te ataca</p>
              <h2>{a.critico ? '¡20 natural! Impacta' : a.pifia ? '1 natural: falla' : `${a.total} contra tu CA ${ac + cob}${cob ? ` (con cobertura +${cob})` : ''}: ${impacta ? 'impacta' : 'falla'}`}</h2>
              <p className="zm-small">{impacta ? `Daño: ${a.dano}${a.critico ? ' (crítico: dados dobles)' : ''}.` : 'No recibes daño.'}</p>
              <div className="zd-botones">
                {puedeEscudo && (
                  <button className="zd-btn zd-btn-main" onClick={() => responderAtaque(true)}>
                    <span>reacción · espacio {espacioEscudo.tipo === 'pacto' ? 'de pacto ' : ''}Nv {espacioEscudo.nivel} · CA {ac + cob + 5} hasta tu turno</span>
                    <b>Lanzar Escudo: {!a.critico && a.total < ac + cob + 5 ? 'falla' : 'igual impacta'}</b>
                  </button>
                )}
                <button className="zd-btn" onClick={() => responderAtaque(false)}><span>{impacta ? 'se resta de tus PG' : 'sigue la partida'}</span><b>{impacta ? `Recibir ${a.dano} de daño` : 'Entendido'}</b></button>
              </div>
              {impacta && cartaEscudo && !puedeEscudo && <p className="zm-small">{estado.reaccion ? 'Escudo: ya usaste tu reacción esta ronda.' : 'Escudo: no te quedan espacios.'}</p>}
            </section>
          </div>
        );
      })())}

      {caido && muerteAbierta && (() => {
        const circulo = (campo, i) => (
          <button key={i} className={`zm-muerte-c is-${campo}${i < muerte[campo] ? ' is-on' : ''}`} onClick={() => marcarMuerte(campo, i)}
            aria-label={`${campo === 'ok' ? 'Éxito' : 'Fallo'} ${i + 1}${i < muerte[campo] ? ' (marcado)' : ''}`} />
        );
        return (
          <div className="zd-back zm-muerte-velo" onClick={(e) => e.target === e.currentTarget && setMuerteAbierta(false)}>
            <section className={`zd-panel zm-conc-pop zm-muerte${finMuerte ? ` is-${finMuerte}` : ''}`} role="dialog" aria-label="Salvaciones contra muerte">
              <p className="eyebrow">{title} · 0 PG</p>
              <h2>{finMuerte === 'muerto' ? 'Has muerto' : finMuerte === 'estable' ? 'Estable, inconsciente' : 'Salvaciones contra muerte'}</h2>
              <div className="zm-muerte-filas">
                <span>Éxitos</span><div>{[0, 1, 2].map((i) => circulo('ok', i))}</div>
                <span>Fallos</span><div>{[0, 1, 2].map((i) => circulo('mal', i))}</div>
              </div>
              {muerte.ultima && <p className="zm-small zm-muerte-ultima">{muerte.ultima}</p>}
              {!finMuerte && <p className="zm-small">10 o más: éxito · 1: dos fallos · 20: recuperas 1 PG.</p>}
              {finMuerte === 'estable' && <p className="zm-small">Recuperas 1 PG tras 1d4 horas, o al curarte.</p>}
              <div className="zd-botones">
                {!finMuerte && <button className="zd-btn zd-btn-main" onClick={tirarMuerte}><span>d20 sin modificadores</span><b>Tirar salvación</b></button>}
                {finMuerte === 'muerto' && <button className="zd-btn" onClick={revivir}><span>Revivificar u otro conjuro</span><b>Me revivieron</b></button>}
                {finMuerte !== 'muerto' && (
                  <div className="zm-muerte-curar">
                    <input type="number" inputMode="numeric" min="1" value={hpAmount} onChange={(e) => setHpAmount(e.target.value)} aria-label="PG que te curan" />
                    <button className="zd-btn" onClick={curar}><span>te levanta</span><b>Me curaron</b></button>
                  </div>
                )}
                <button className="zd-btn zd-btn-ghost" onClick={() => setMuerteAbierta(false)}><span>la ventana vuelve desde «PG»</span><b>Ver la ficha</b></button>
              </div>
            </section>
          </div>
        );
      })()}

      {cuanto && (
        <div className="zd-back" onClick={(e) => e.target === e.currentTarget && setCuanto(null)}>
          <section className="zd-panel zm-conc-pop zm-recup" role="dialog" aria-label={cuanto.titulo}>
            <p className="eyebrow">{cuanto.carta.name}</p>
            <h2>{cuanto.titulo}</h2>
            <p>Te quedan <b>{quedanRes(cuanto.reserva)}</b> de {totalRes(cuanto.reserva)}.{cuanto.nota ? ` ${cuanto.nota}` : ''}</p>
            <div className="zm-cuanto">
              <button onClick={() => setCuanto((x) => ({ ...x, valor: Math.max(x.min, x.valor - 1) }))} disabled={cuanto.valor <= cuanto.min} aria-label="Uno menos">−</button>
              <input type="number" inputMode="numeric" min={cuanto.min} max={cuanto.max} value={cuanto.valor}
                onChange={(e) => setCuanto((x) => ({ ...x, valor: Math.max(x.min, Math.min(x.max, Math.floor(Number(e.target.value) || x.min))) }))} aria-label="Cantidad" />
              <button onClick={() => setCuanto((x) => ({ ...x, valor: Math.min(x.max, x.valor + 1) }))} disabled={cuanto.valor >= cuanto.max} aria-label="Uno más">+</button>
            </div>
            <div className="zd-botones">
              <button className="zd-btn zd-btn-main" disabled={cuanto.max < cuanto.min} onClick={() => { const c = cuanto; setCuanto(null); pagar(c.reserva, c.valor, c.carta); if (c.despues) setTimeout(() => c.despues(c.valor), 300); }}><span>quedarán {quedanRes(cuanto.reserva) - cuanto.valor}</span><b>Gastar {cuanto.valor}</b></button>
              <button className="zd-btn zd-btn-ghost" onClick={() => setCuanto(null)}><span>no gasta nada</span><b>Cancelar</b></button>
            </div>
          </section>
        </div>
      )}
      {convertir && (() => {
        const { carta, conv } = convertir;
        const r = reservas[conv.reserva];
        const q = quedanRes(conv.reserva);
        const faltan = totalRes(conv.reserva) - q;
        const libres = slots.map((n, i) => ({ L: i + 1, libres: n - (estado.used?.[i + 1] || 0) })).filter((x) => x.libres > 0);
        const hecho = (txt) => { setConvertir(null); avisoCarta(carta.key, txt); };
        return (
          <div className="zd-back" onClick={(e) => e.target === e.currentTarget && setConvertir(null)}>
            <section className="zd-panel zm-conc-pop zm-recup" role="dialog" aria-label={`${carta.name}: convertir`}>
              <p className="eyebrow">{carta.name}</p>
              <h2>{conv.tipos.includes('puntos-a-espacio') ? 'Espacios y puntos' : 'Cambiar un espacio'}</h2>
              <p>Tienes <b>{q}</b> de {totalRes(conv.reserva)} {r.def.varios}.</p>
              {conv.tipos.includes('espacio-a-puntos') && (
                <>
                  <h4 className="zm-conv-h">Gastar un espacio → ganas puntos</h4>
                  <ul className="zm-recup-lista">
                    {libres.map(({ L, libres: l }) => (
                      <li key={L}><span className="zm-recup-nv">Nv {L}</span><small>{l} libre{l > 1 ? 's' : ''} · +{L} pts</small>
                        <button className="zm-baul-btn" disabled={faltan < L} title={faltan < L ? 'No puedes pasar de tu máximo de puntos' : ''} onClick={() => { cambiarEspacio(L, 1); sumarUso(r.card, -L); hecho(`Espacio Nv ${L} → +${L} pts`); }}>Cambiar</button></li>
                    ))}
                    {!libres.length && <li><small>No te quedan espacios libres.</small></li>}
                  </ul>
                </>
              )}
              {conv.tipos.includes('puntos-a-espacio') && (
                <>
                  <h4 className="zm-conv-h">Pagar puntos → creas un espacio <small>(se pierde con el Descanso Largo)</small></h4>
                  <ul className="zm-recup-lista">
                    {Object.entries(PUNTOS_POR_ESPACIO).filter(([L]) => Number(L) <= slots.length).map(([L, coste]) => (
                      <li key={L}><span className="zm-recup-nv">Nv {L}</span><small>cuesta {coste} pts</small>
                        <button className="zm-baul-btn" disabled={q < coste} onClick={() => { sumarUso(r.card, coste); cambiarEspacio(Number(L), -1); hecho(`${coste} pts → espacio Nv ${L}`); }}>Crear</button></li>
                    ))}
                  </ul>
                </>
              )}
              {conv.tipos.includes('espacio-a-uso') && (
                <>
                  <h4 className="zm-conv-h">Gastar un espacio → recuperas {nombreReserva(r.def, 1)}</h4>
                  {conv.soloSinUsos && q > 0 ? <p className="zm-small">Solo cuando ya no te quedan {r.def.varios}.</p> : !faltan ? <p className="zm-small">Ya tienes todos tus {r.def.varios}.</p> : (
                    <ul className="zm-recup-lista">
                      {libres.map(({ L, libres: l }) => (
                        <li key={L}><span className="zm-recup-nv">Nv {L}</span><small>{l} libre{l > 1 ? 's' : ''}</small>
                          <button className="zm-baul-btn" onClick={() => { cambiarEspacio(L, 1); sumarUso(r.card, -1); hecho(`Espacio Nv ${L} → +1 ${r.def.corto === 'usos' ? 'uso' : r.def.corto}`); }}>Gastar</button></li>
                      ))}
                      {!libres.length && <li><small>No te quedan espacios libres.</small></li>}
                    </ul>
                  )}
                </>
              )}
              {conv.tipos.includes('uso-a-espacio') && (
                <>
                  <h4 className="zm-conv-h">Gastar {nombreReserva(r.def, 1)} → espacio de nivel 1 <small>(1 vez por Descanso Largo)</small></h4>
                  <ul className="zm-recup-lista">
                    <li><span className="zm-recup-nv">Nv 1</span><small>{estado.resurgir ? 'ya lo hiciste hoy' : q < 1 ? `sin ${r.def.varios}` : 'ganas un espacio de nivel 1'}</small>
                      <button className="zm-baul-btn" disabled={estado.resurgir || q < 1 || !slots.length} onClick={() => { sumarUso(r.card, 1); cambiarEspacio(1, -1); set({ resurgir: true }); hecho('+1 espacio Nv 1'); }}>Cambiar</button></li>
                  </ul>
                </>
              )}
              <div className="zd-botones"><button className="zd-btn zd-btn-ghost" onClick={() => setConvertir(null)}><span>volver al mazo</span><b>Cerrar</b></button></div>
            </section>
          </div>
        );
      })()}
      {recuperar && (() => {
        const { rec, elegidos } = recuperar;
        const lista = rec.tipo === 'pacto' ? [] : recuperables(slots, estado.used, rec.maxNivel);
        const total = Object.entries(elegidos).reduce((t, [L, n]) => t + Number(L) * n, 0);
        const cuantos = Object.values(elegidos).reduce((t, n) => t + n, 0);
        const poner = (L, n) => setRecuperar((r) => ({ ...r, elegidos: rec.tipo === 'uno' ? { [L]: n } : { ...r.elegidos, [L]: n } }));
        const nPacto = Math.min(estado.pactUsed || 0, rec.cantidad || 0);
        const listo = rec.tipo === 'pacto' ? nPacto > 0 : cuantos > 0;
        return (
          <div className="zd-back" onClick={(e) => e.target === e.currentTarget && setRecuperar(null)}>
            <section className="zd-panel zm-conc-pop zm-recup" role="dialog" aria-label={`${rec.card.name}: recuperar espacios`}>
              <p className="eyebrow">{rec.card.name}</p>
              {rec.tipo === 'pacto' ? (
                <>
                  <h2>Recuperar espacios de pacto</h2>
                  <p>Tienes <b>{estado.pactUsed || 0}</b> gastado{(estado.pactUsed || 0) === 1 ? '' : 's'} de {pact?.n}. {rec.todos ? 'Con Maestro Sobrenatural recuperas todos' : `Recuperas hasta la mitad de tu máximo (${rec.cantidad})`}: vuelven <b>{nPacto}</b>.</p>
                </>
              ) : (
                <>
                  <h2>{rec.tipo === 'uno' ? 'Elige un espacio para recuperar' : '¿Qué espacios recuperas?'}</h2>
                  <p>{rec.tipo === 'uno'
                    ? <>Recuperas <b>un</b> espacio gastado de nivel {rec.maxNivel} o menor, {rec.cuando}.</>
                    : <>Elige espacios gastados cuyos niveles sumen <b>{rec.niveles}</b> o menos (máximo nivel {rec.maxNivel}), {rec.cuando}.</>}</p>
                  {rec.tipo !== 'uno' && <p className="zm-recup-cuenta">Usas <b>{total}</b> de {rec.niveles} niveles</p>}
                  <ul className="zm-recup-lista">
                    {lista.map(({ nivel: L, gastados }) => {
                      const n = elegidos[L] || 0;
                      const cabe = rec.tipo === 'uno' ? true : total + L <= rec.niveles;
                      return (
                        <li key={L} className={n ? 'is-on' : ''}>
                          <span className="zm-recup-nv">Nv {L}</span>
                          <small>{gastados} gastado{gastados > 1 ? 's' : ''}</small>
                          {rec.tipo === 'uno' ? (
                            <button className="zm-baul-btn" aria-pressed={!!n} onClick={() => poner(L, n ? 0 : 1)}>{n ? 'Elegido' : 'Elegir'}</button>
                          ) : (
                            <span className="zm-baul-cant">
                              <button disabled={!n} onClick={() => poner(L, n - 1)} aria-label={`Uno menos de nivel ${L}`}>−</button>
                              <b>{n}</b>
                              <button disabled={n >= gastados || !cabe} onClick={() => poner(L, n + 1)} aria-label={`Recuperar uno de nivel ${L}`}>+</button>
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
              <div className="zd-botones">
                <button className="zd-btn zd-btn-main" disabled={!listo} onClick={confirmarRecuperar}><span>{rec.tipo !== 'uno' && rec.card?.uses ? 'gasta el uso de la carta' : 'sin coste'}</span><b>Recuperar</b></button>
                <button className="zd-btn zd-btn-ghost" onClick={() => setRecuperar(null)}><span>{rec.tipo === 'uno' ? 'no recuperar ahora' : 'no gasta nada'}</span><b>Cancelar</b></button>
              </div>
            </section>
          </div>
        );
      })()}
      {aQuien && (
        <div className="zd-back" onClick={(e) => e.target === e.currentTarget && setAQuien(null)}>
          <section className="zd-panel zm-conc-pop" role="dialog" aria-label={`¿Sobre quién lanzas ${aQuien.name}?`}>
            <p className="eyebrow">Objetivo</p>
            <h2>¿Sobre quién lanzas {aQuien.name}?</h2>
            <p>Sobre ti, el efecto se suma a tu CA y aparece en «Efectos activos». Sobre un aliado, solo se gasta el espacio{aQuien.conc ? ' y llevas tú la Concentración' : ''}.</p>
            <div className="zd-botones">
              <button className="zd-btn zd-btn-main" onClick={() => { const c = aQuien; setAQuien(null); lanzar(c, true, 'yo'); }}><span>se suma a tu CA</span><b>Sobre mí</b></button>
              <button className="zd-btn zd-btn-ghost" onClick={() => { const c = aQuien; setAQuien(null); lanzar(c, true, 'aliado'); }}><span>no cambia tu ficha</span><b>Sobre un aliado</b></button>
            </div>
          </section>
        </div>
      )}
      {cambioConc && estado.conc && (() => {
        const v = estado.conc;
        const quedanR = Math.max(0, v.rondas - v.ronda + 1);
        const mismo = v.key === cambioConc.key;
        return (
          <div className="zd-back" onClick={(e) => e.target === e.currentTarget && setCambioConc(null)}>
            <section className="zd-panel zm-conc-pop" role="alertdialog" aria-label="Cambiar de concentración">
              <p className="eyebrow">Concentración</p>
              <h2>{mismo ? `Volver a lanzar ${v.name}` : `¿Soltar ${v.name}?`}</h2>
              <p>Te estás concentrando en <b>{v.name}</b> · {v.dur}, ronda {Math.min(v.ronda, v.rondas)} de {v.rondas} · {quedanR ? `le quedan ${tiempoRondas(quedanR)}` : 'ya debería haber terminado'}.</p>
              <p>{mismo ? 'Lanzarlo de nuevo reinicia su duración; el efecto anterior termina.' : <>Si lanzas <b>{cambioConc.name}</b> ({cambioConc.conc.dur}), <b>{v.name}</b> termina ahora.</>} {cambioConc.spellLevel > 0 ? 'Lo que gastaste en el anterior no se recupera.' : ''}</p>
              <div className="zd-botones">
                <button className="zd-btn zd-btn-main" onClick={() => { const c = cambioConc; setCambioConc(null); lanzar(c, true); }}>
                  <span>{mismo ? `◉ ${v.name} · reinicia la duración` : `◉ suelta ${v.name} · lanza ${cambioConc.name}`}</span><b>{mismo ? 'Lanzar de nuevo' : 'Cambiar concentración'}</b>
                </button>
                <button className="zd-btn zd-btn-ghost" onClick={() => setCambioConc(null)}><span>mantener</span><b>Cancelar</b></button>
              </div>
            </section>
          </div>
        );
      })()}
      {dosEspacios && (
        <div className="zm-sheet-back" onClick={(e) => e.target === e.currentTarget && setDosEspacios(null)}>
          <section className="zm-sheet zm-ritual" role="dialog" aria-label="Un espacio por turno">
            <p className="eyebrow">{dosEspacios.c.name}</p>
            <h2>Solo un espacio de conjuro por turno</h2>
            <p className="zm-small">{dosEspacios.enMesa ? 'Ya gastaste un espacio de conjuro en este turno.' : 'Acabas de gastar un espacio de conjuro.'} En las reglas 2024 no puedes gastar más de uno en el mismo turno (los trucos, los rituales y los usos gratis sí se pueden).</p>
            {!dosEspacios.enMesa && <button className="zm-cast" onClick={() => { const x = dosEspacios; setDosEspacios(null); lanzar(x.c, x.confirmado, x.objetivo, x.modo, true); }}>Es otro turno: lanzar</button>}
            <button className="zm-baul-btn is-tenue" onClick={() => setDosEspacios(null)}>{dosEspacios.enMesa ? 'Entendido' : 'Cancelar'}</button>
          </section>
        </div>
      )}
      {ritual && (() => {
        const op = opcionLanzar(ritual.c);
        const conEspacio = op && op.tipo !== 'nada';
        const seguir = (modo) => { const r = ritual; setRitual(null); lanzar(r.c, r.confirmado, r.objetivo, modo); };
        return (
          <div className="zm-sheet-back" onClick={(e) => e.target === e.currentTarget && setRitual(null)}>
            <section className="zm-sheet zm-ritual" role="dialog" aria-label="Lanzar como ritual">
              <p className="eyebrow">{ritual.c.name} · ritual</p>
              <h2>¿Lo lanzas como ritual?</h2>
              <p className="zm-small">Como ritual tarda <b>10 minutos más</b> que su tiempo normal y <b>no gasta espacio</b>. No sirve en pleno combate.</p>
              <button className="zm-cast" onClick={() => seguir('ritual')}>Como ritual · sin gastar espacio</button>
              {conEspacio
                ? <button className="zm-baul-btn" onClick={() => seguir('espacio')}>{op.label}</button>
                : <p className="zm-small">{op?.label || 'No te quedan espacios'}: solo puedes lanzarlo como ritual.</p>}
              <button className="zm-baul-btn is-tenue" onClick={() => setRitual(null)}>Cancelar</button>
            </section>
          </div>
        );
      })()}
      {invocando && <ElegirCompanero pedido={invocando} ctx={ctxCompanero} cadena={pactoCadena} onListo={ponerCompanero} onCerrar={() => setInvocando(null)} />}
      {hojaPreparar && (preparar || trucoLinaje || maestrias) && (hojaPreparar !== 'corto' || preparar) && (
        <div className="zm-sheet-back" onClick={(e) => e.target === e.currentTarget && setHojaPreparar(false)}>
          <section className="zm-sheet" role="dialog" aria-label="Preparar conjuros">
            <p className="eyebrow">{hojaPreparar === 'corto' ? 'Descanso corto completado' : 'Descanso largo completado'}</p>
            <h2>{hojaPreparar === 'corto' ? 'Memorizar Conjuro: ¿cambias uno?' : preparar ? (preparar.soloUno ? '¿Cambias un conjuro?' : '¿Cambias tus conjuros preparados?') : trucoLinaje ? '¿Cambias tu truco?' : '¿Cambias una maestría?'}</h2>
            <p className="zm-small">PG, espacios y usos ya se recuperaron.{preparar ? (preparar.soloUno ? ' Puedes cambiar uno de tus conjuros por otro de tu lista.' : <> Marca los conjuros {preparar.esMago ? 'de tu libro ' : ''}que llevarás hoy: solo esos aparecen en tus cartas.</>) : ''}</p>
            {trucoLinaje && hojaPreparar !== 'corto' && <TrucoLinaje t={trucoLinaje} onCambio={onTrucoLinaje} />}
            {maestrias && hojaPreparar !== 'corto' && <CambioMaestria m={maestrias} usado={!!estado.maestriaDL} onCambio={(a, b) => { onMaestria?.(a, b); set({ maestriaDL: true }); }} />}
            {preparar && (
              <div className="zm-sheet-list">
                <PrepararConjuros compacto pool={preparar.pool} preparados={preparar.preparados} max={preparar.max} esMago={preparar.esMago} onCambio={prepararHoy} base={hojaPreparar === 'corto' ? (estado.baseDC || preparar.preparados) : preparar.soloUno ? (estado.baseDL || preparar.preparados) : null} />
              </div>
            )}
            <button className="zm-cast" onClick={() => setHojaPreparar(false)}>Listo</button>
          </section>
        </div>
      )}
    </div>,
    contenedor || document.body,
  );
}

// ---------- Salvaciones, habilidades y pruebas de característica ----------
// Duración legible a partir de rondas (1 ronda = 6 s)

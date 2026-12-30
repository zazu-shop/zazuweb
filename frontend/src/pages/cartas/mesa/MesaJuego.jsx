// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\MesaJuego.jsx
// Modo mesa: la partida compartida, solo en el mapa táctico. El mapa ocupa casi toda la pantalla; encima flotan
// los turnos, la ficha elegida, la crónica y los avisos (que se desvanecen solos). A la derecha, una barra de íconos
// abre y cierra los paneles (mazo del jugador, panel del DM, editar mapa, crónica completa), como el panel lateral
// de Chrome. Los colores de la interfaz siguen al ambiente del lugar donde se juega.
// Para la latencia: cada cambio avisa qué partes tocó (mesa, participantes, eventos, secretos) y, al mover una
// ficha, el cambio mismo; los demás lo pintan al instante y leen solo esas partes (los eventos, solo los nuevos).
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import '../comun/estilos/11-mesa.css';
import '../comun/estilos/13-rpg.css';
import '../comun/estilos/12-retro.css';
import BotonRetro from '../comun/retro/BotonRetro';
import { useRetro } from '../comun/retro/retro';
import { sonar } from '../comun/retro/sonidos8bit';
import { abrirManual } from './abrirManual';
import IconoPixel from '../comun/componentes/IconoPixel';
import { mesaApi, mesaLocal, ESTADO_INICIAL } from '../../../lib/mesaService';
import CartaMesa, { vidaDe, nombreCondicion, estadosDe, ponerModoSalud } from './CartaMesa';
import { CaraDado } from '../comun/componentes/Dados';
import PanelDM from './PanelDM';
import MapaTactico from './MapaTactico';
import FocoDM, { cargarSrd, fichaDeSecreto } from './FocoDM';
import SeccionMesa from '../dnd/mazo/SeccionMesa';
import PanelDados from './PanelDados';
import PanelMundo from './PanelMundo';
import { aplicarPlan, nivelesDeEscena, planDeCampana, resumenPlan } from './estructuraCampana';
import { celdasArea, areaEnAlcance, dentroDelArea, origenDe } from './areasMesa';
import { tirarDados as tirarExpr } from './reglasMesa';
import { DialogosMesa, confirmar, pedirTexto, pedirPista } from './dialogoMesa';
import Retrato, { ponerPixel, ImgArte, RetratoAva } from './retrato';
import { useVision } from './useVision';
import { objetivosDe, econDe, ataquesPorAccionNpd, NOMBRE_COSTE } from './reglasCombate';
import { resisteA, invocacionDe, seguirA, mordiscos, dentroDeInvoca, junto, coberturaInvoca, mejorCobertura } from './invocaciones';
import { nivelVacio as nivelVacioT, esTrampa, datosTrampa, trampasAlPasar, trampasAlUsar, celdaT, puntoDeLlegada, tacticoVacio, distanciaT, tienePosT, rutasT, alcanzaT, movimientoDelTurno, velocidadEfectiva, coberturaT, claveTurno, flanqueadosT, transitable, temaUiDe, casillasLibresCerca, puertaA, romperCelda, descubrirObjeto, pistaEn, ponerPista, cambiarPista, quitarPista, luzDe, radioLuz, compartirCasilla, muebleQueImpide, tamanoCasillas, OBJETOS as OBJETOS_T, celda as celdaDe, esReja } from './reglasTablero';
import { escuchar, emitir, ultimo } from './busMesa';
import { textoDistancia, queLlega, salud, tirarD20, ordenIniciativa, hostiles, fuera, numerarRepetidos, entranAlCombate } from './reglasMesa';
import { tacticoDesdeEscena, CAMPANAS } from './escenasCampana';
import { filaDe, textoCriaturas, puntoDeAparicion, nivelDelGrupo, ZONAS_ENCUENTRO } from './encuentrosAleatorios';
import { lineasDeCronica, textoSugerido, siguienteN, armarSesion, toca as tocaSesion, fechaCorta, TIPO_SESION } from './sesiones';
import { desdeCampana, comoPlantilla, textoCambio, MISIONES_CAMPANA, misionesVisibles, progreso } from './misiones';
import { NPD_GENERICOS, TODOS_NPD, filasNpd } from './npdGenericos';
import { CONDICIONES } from '../dnd/reglas/condiciones';
import { reponerAlEmpezar, legendariasPendientes } from './legendarias';
import { salvarConcentracion } from './conjurosNpd';
import { esGuarida, fichaGuarida, INICIATIVA_GUARIDA } from './guarida';
import { armarReparto, porCabeza } from './reparto';
import { textoBotin, repartirBotin } from './botin';
import useMotorDm from './useMotorDm';
import PanelComposicion from './PanelComposicion';
import { proponerRecompensa } from './recompensa';
import BotonMusica from './BotonMusica';
import GuiaTour, { guiaVista } from './GuiaTour';
import { ponerMusica, golpeMusica, pararMusica, musicaCompleta } from '../comun/retro/musica8bit';
import { temaMusica, golpesDeEventos, finalDeCombate, tieneTrono } from './musicaMesa';
import { frase } from './motorDm';
import { textoPrueba, resultadosGrupal, leerSalvacion } from './grupal';
import { nuevaSenal, senalesVigentes, senalValida, ponerIlusion, quitarIlusion, nombreIlusion } from './senalesMesa';
import CrearIlusion from './CrearIlusion';
import { descubrimientos } from './pasiva';
import { nuevaDuracion, ponerDuracion, quitarDuracion, avanzarDuraciones, textoDuracion } from './duraciones';
import PanelDmIa from './dmIa/PanelDmIa';
import { useAuth } from '../../../lib/AuthContext';
import { cargarMusicaPago, musicaDeLaCuenta } from '../../../lib/musicaService';
import { useDmIa } from './dmIa/useDmIa';
import useSuplente from './dmIa/useSuplente';
import { estadoDmIa } from './dmIa/clienteDmIa';

const firma = (n) => (n >= 0 ? `+${n}` : `${n}`);
const ICONO = {
  dm: 'M3 18h18M4 18l2-10 4 5 2-7 2 7 4-5 2 10',
  mapa: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
  cronica: 'M6 3h10l3 3v15H6zM9 9h7M9 13h7M9 17h4',
  mazo: 'M8 4h9a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM4 7v11M21 7v11',
  cerrar: 'M15 6l-6 6 6 6',
  abrirDer: 'M9 6l6 6-6 6',
  grupo: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 11a2.5 2.5 0 1 0 0-5M3 20c0-3 3-5 6-5s6 2 6 5M15 15c3 0 6 1.5 6 4.5',
  salir: 'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10',
  x: 'M6 6l12 12M18 6L6 18',
  ficha: 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5',
  cartas: 'M4 7.5l7-3 2.2 13.4-7 1.6zM13 4.5h6a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1h-4.5M14.5 9h3M15 12h2.5',
  escena: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  dados: 'M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3zM12 7.5L16.6 15H7.4zM3.5 7.3L7.4 15M20.5 7.3L16.6 15M12 2.5v5M7.4 15l4.6 6.5 4.6-6.5',
  notas: 'M4 20l4.5-1L19 8.5 15.5 5 5 15.5zM13.5 7l3.5 3.5M4 20h16',
  combate: 'M4 4l9 9M4 4v4M4 4h4M20 4l-9 9M20 4v4M20 4h-4M7 14l-3 3 3 3 3-3M17 14l3 3-3 3-3-3',
  rol: 'M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.5-.8z',
  recompensas: 'M3 10h18v10H3zM3 10l2-5h14l2 5M10 10v4h4v-4',
  mundo: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z',
};
// Modo retro: menús reducidos. Los paneles se agrupan en 3 pestañas; dentro de cada una, chips para ir entre sus partes.
// «der:» = un panel del lado derecho (el editor del mapa y Mundo, solo del DM).
const GRUPOS_RETRO = {
  dm: [['mesa', 'Mesa', 'dm', ['dm', 'escena', 'rol', 'notas']], ['combate', 'Combate', 'combate', ['combate', 'recompensas', 'dados', 'cronica']], ['mapa', 'Mapa', 'mapa', ['der:mapa', 'der:mundo']]],
  pj: [['cartas', 'Cartas', 'cartas', ['cartas']], ['grupo', 'Grupo', 'grupo', ['grupo', 'escena']], ['diario', 'Diario', 'cronica', ['cronica', 'dados', 'notas']]],
};
const TITULO_CHIP = { dm: 'Fichas', escena: 'Escena', rol: 'Rol', notas: 'Notas', combate: 'Combate', recompensas: 'Recompensas', dados: 'Dados', cronica: 'Crónica', 'der:mapa': 'Editar mapa', 'der:mundo': 'Luz, visión y movimiento', cartas: 'Cartas', grupo: 'Grupo' };
// Guía de la pantalla del modo narrativo (la primera vez, y con «Guía» en la conversación). Cada paso señala su zona
// con data-guia (o el primer selector visible); si la zona no está (sin mapa todavía, otro tamaño), se salta
const GUIA_NARRATIVO = [
  { en: ['[data-guia="personaje"]'], titulo: 'Tu personaje', texto: 'Aquí ves tu vida, tu CA y tus estados. Con «Declarar…» anotas sin abrir el mazo si recibiste daño, te curaste o gastaste un recurso.' },
  { en: ['#zmesa-rail-mazo:not(:empty)', '[data-guia="izq-cartas"]', '[data-guia="grupo-cartas"]'], titulo: 'Tus cartas', texto: 'Tus cartas y tu mazo: conjuros, ataques y rasgos, con sus usos. Úsalas como en el modo mazo; el DM ve lo que juegas.' },
  { en: ['[data-guia="dm"]'], titulo: 'Aquí habla el DM', texto: 'La IA narra, da voz a los PNJ y pide tiradas. Cuando pide una prueba se abre una ventana con tu bonificador: tira con la mesa o anota lo que salió en tus dados.' },
  { en: ['[data-guia="hablar"]'], titulo: 'Habla o escribe', texto: 'Mantén pulsado el micrófono y habla (al soltar se envía), o escribe en la caja. Di qué hace tu personaje, en primera persona y con detalle.' },
  { en: ['[data-guia="voz"]'], titulo: 'La voz del DM', texto: 'Enciende o apaga que el DM lea en voz alta. Cada PNJ tiene su propia voz.' },
  { en: ['section.zmt'], titulo: 'El mapa', texto: 'Aquí se dibuja la escena: el lugar, los PNJ y las criaturas. Mueve tu ficha arrastrándola; en combate, en tu turno.' },
  { en: ['[data-guia="musica"]'], titulo: 'Música', texto: 'Aquí subes, bajas o apagas la música y los sonidos de la mesa. Cada uno la controla en su equipo.' },
  { en: ['.zmesa-rail [data-guia="estilo"]'], titulo: 'Estilo de la pantalla', texto: 'Cambia entre el estilo normal y la pantalla retro de consola.' },
  { en: ['[data-guia="manual"]'], titulo: 'El manual', texto: 'Las reglas y todo lo de la mesa, en otra ventana. Esta guía la vuelves a ver con «Guía», arriba de la conversación.' },
];

const TITULO_IZQ = { cartas: 'Mis cartas', grupo: 'El grupo', escena: 'La escena', cronica: 'Crónica', dados: 'Dados', notas: 'Mis notas', dm: 'Fichas en la escena', combate: 'Combate', recompensas: 'Recompensas', rol: 'Rol y exploración' };

// Daño (o curación) de un área: el DM marca quién falla o supera su salvación y lo aplica a todos de una vez
// Las salvaciones de un área se piden a los jugadores una sola vez por tarjeta (aunque la tarjeta se vuelva a dibujar)
const areasPedidas = new Set();
function TarjetaArea({ e, participantes, secretos, acc, onCerrar, eventos = [], auto = false }) {
  const a = e.datos.ataque;
  const lista = (a.objetivos || []).map((o) => participantes.find((p) => p.id === o.id)).filter(Boolean);
  const [res, setRes] = useState(() => Object.fromEntries(lista.map((p) => [p.id, a.salv ? 'falla' : 'todo'])));
  const [tiros, setTiros] = useState({});
  const mitad = a.mitad === false ? 0 : Math.floor((a.total || 0) / 2);
  const cdArea = a.cd || Number((/CD\s*(\d+)/i.exec(a.salv || '') || [])[1]) || null;
  const caracteristica = (/salv\.?\s*(?:de\s*)?(FUE|DES|CON|INT|SAB|CAR)/i.exec(a.salv || '') || [])[1]?.toUpperCase() || 'DES';
  const tirarPor = (p) => {
    const sec = secretos[p.id] || {};
    const mod = Number(sec.salv?.[caracteristica] ?? sec.mods?.[caracteristica] ?? 0) || 0;
    const d = tirarD20().usado; const total = d + mod;
    setTiros((t) => ({ ...t, [p.id]: `${d}${mod ? (mod > 0 ? `+${mod}` : mod) : ''} = ${total}` }));
    if (cdArea) setRes((r) => ({ ...r, [p.id]: total >= cdArea ? 'supera' : 'falla' }));
  };
  // Las salvaciones de monstruos y NPD las tira la app al llegar (el DM puede cambiar el resultado)
  useEffect(() => { if (a.salv && !a.cura) lista.filter((p) => p.tipo !== 'pj' || p.datos?.prueba).forEach(tirarPor); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // Los jugadores: se les pide la salvación al llegar la tarjeta y su resultado entra solo cuando tiran
  const jugadores = lista.filter((p) => p.tipo === 'pj' && !p.datos?.prueba);
  const tituloSalv = textoPrueba(`s:${caracteristica}`);
  useEffect(() => {
    if (!a.salv || a.cura || !jugadores.length || areasPedidas.has(e.id)) return;
    areasPedidas.add(e.id);
    acc.pedirPrueba({ que: `s:${caracteristica}`, cd: cdArea || 13, oculta: false }, jugadores);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!a.salv || a.cura) return;
    jugadores.forEach((p) => {
      if (tiros[p.id]) return;
      const t = [...eventos].reverse().find((x) => x.id > e.id && x.tipo === 'tirada' && x.datos?.tiro?.deId === p.id && x.datos.tiro.titulo === tituloSalv && x.datos.tiro.total != null);
      if (!t) return;
      const total = Number(t.datos.tiro.total);
      setTiros((m) => ({ ...m, [p.id]: `${total}` }));
      if (cdArea) setRes((r) => ({ ...r, [p.id]: total >= cdArea ? 'supera' : 'falla' }));
    });
  }, [eventos]); // eslint-disable-line react-hooks/exhaustive-deps
  const aplicar = () => {
    lista.forEach((p) => {
      const modo = res[p.id];
      const n = a.cura ? a.total : modo === 'falla' || modo === 'todo' ? a.total : modo === 'supera' ? mitad : 0;
      if (n > 0) acc.aplicar(a.cura ? { cura: n } : { dano: n }, [p]);
    });
    onCerrar();
  };
  // DM automático: cuando están todas las salvaciones, se aplica sola
  const faltanTiros = a.salv && !a.cura && lista.some((p) => !tiros[p.id]);
  useEffect(() => {
    if (!auto || faltanTiros) return undefined;
    const t = setTimeout(aplicar, 1200);
    return () => clearTimeout(t);
  }, [auto, faltanTiros]); // eslint-disable-line react-hooks/exhaustive-deps
  const que = a.cura ? 'PG' : `de ${a.tipoDano || 'daño'}`;
  return (
    <div className="zmesa-peticion is-ataque is-area">
      <p className="zmesa-area-que"><b>{a.total} {que}</b>{a.salv && !a.cura ? <> · salvación de <b>{caracteristica}</b>{cdArea ? <> CD <b>{cdArea}</b></> : ''} · si la supera: {a.mitad === false ? 'nada' : `la mitad (${mitad})`}</> : ''}</p>
      {a.efecto && <p className="zmesa-ayuda">Si falla: {a.efecto}</p>}
      <ul className="zmesa-area-lista">
        {lista.map((p) => (
          <li key={p.id}>
            <span className="zmesa-area-quien"><b>{p.datos?.nombre}</b>
              {a.salv && !a.cura && (tiros[p.id] ? <small>salvación {tiros[p.id]}{cdArea ? ` · ${res[p.id] === 'supera' ? 'supera' : res[p.id] === 'falla' ? 'falla' : ''}` : ''}</small>
                : p.tipo === 'pj' ? <small>esperando su salvación…</small> : null)}
            </span>
            <span className="zbe-seg zmesa-area-seg" role="radiogroup" aria-label={`Qué recibe ${p.datos?.nombre}`}>
              {a.salv && !a.cura ? <>
                <button role="radio" aria-checked={res[p.id] === 'falla'} className={res[p.id] === 'falla' ? 'is-on is-rojo' : ''} onClick={() => setRes((r) => ({ ...r, [p.id]: 'falla' }))}>Recibe {a.total}</button>
                <button role="radio" aria-checked={res[p.id] === 'supera'} className={res[p.id] === 'supera' ? 'is-on' : ''} onClick={() => setRes((r) => ({ ...r, [p.id]: 'supera' }))}>{mitad ? `Mitad ${mitad}` : 'Nada (supera)'}</button>
              </> : <button role="radio" aria-checked={res[p.id] !== 'nada'} className={res[p.id] !== 'nada' ? 'is-on' : ''} onClick={() => setRes((r) => ({ ...r, [p.id]: 'todo' }))}>{a.cura ? `Cura ${a.total}` : `Recibe ${a.total}`}</button>}
              <button role="radio" aria-checked={res[p.id] === 'nada'} className={res[p.id] === 'nada' ? 'is-on' : ''} onClick={() => setRes((r) => ({ ...r, [p.id]: 'nada' }))}>Nada</button>
            </span>
            {a.salv && !a.cura && p.tipo !== 'pj' && <button className="zmesa-area-dado" onClick={() => tirarPor(p)} title="Volver a tirar la salvación" aria-label={`Volver a tirar la salvación de ${p.datos?.nombre}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3zM12 7.5L16.6 15H7.4z" /></svg></button>}
          </li>
        ))}
        {!lista.length && <li className="zmesa-ayuda">No había nadie dentro.</li>}
      </ul>
      <div className="zmesa-fila">
        <button className="zmesa-btn is-oro" disabled={!lista.length} onClick={aplicar}>{a.cura ? 'Curar' : 'Aplicar el daño'}</button>
        {a.salv && !a.cura && jugadores.some((p) => !tiros[p.id]) && <button className="zmesa-btn is-tenue" onClick={() => acc.pedirPrueba({ que: `s:${caracteristica}`, cd: cdArea || 13, oculta: false }, jugadores.filter((p) => !tiros[p.id]))}>Volver a pedir a quien falta</button>}
        <button className="zmesa-btn is-tenue" onClick={onCerrar}>Descartar</button>
      </div>
    </div>
  );
}

// Notas personales de la partida: quedan en este navegador, una por mesa
// «En la sesión anterior…»: el resumen del DM y, si se quiere, la crónica limpia de esa noche
function TarjetaSesion({ s, onCerrar }) {
  const [verTodo, setVerTodo] = useState(false);
  return (
    <div className="zmesa-velo is-folleto" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <section className="zmesa-folleto zmesa-sesion" role="dialog" aria-label={`Sesión ${s.n}`}>
        <small>En la sesión anterior…</small>
        <h3>Sesión {s.n}{s.fecha ? <span> · {fechaCorta(s.fecha)}</span> : null}</h3>
        {s.texto ? <p>{s.texto}</p> : <p className="zmesa-ayuda">El DM no escribió un resumen.</p>}
        {s.lineas?.length > 0 && <>
          <button className="zmesa-btn is-tenue" onClick={() => setVerTodo((v) => !v)}>{verTodo ? 'Ocultar la crónica' : `Ver la crónica de esa noche (${s.lineas.length})`}</button>
          {verTodo && <ol className="zmesa-sesion-cronica">{s.lineas.map((t, i) => <li key={i}>{t}</li>)}</ol>}
        </>}
        <div className="zmesa-fila"><button className="zmesa-btn is-oro" onClick={onCerrar}>Seguir jugando</button></div>
      </section>
    </div>
  );
}

// El DM cierra la noche: propone el texto con lo importante de la crónica y lo guarda como «Sesión N»
function TerminarSesion({ api, mesaId, estado, acc, onCerrar }) {
  const n = siguienteN(estado);
  const [lineas, setLineas] = useState(null);
  const [hasta, setHasta] = useState(0);
  const [texto, setTexto] = useState('');
  const [verTodo, setVerTodo] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let vivo = true;
    api.cronicaDesde(mesaId, estado.sesion?.desde || 0).then((ev) => {
      if (!vivo) return;
      const l = lineasDeCronica(ev); setLineas(l); setHasta(ev.at(-1)?.id || 0); setTexto(textoSugerido(l));
    }).catch((e) => vivo && setError(e.message || 'No se pudo leer la crónica.'));
    return () => { vivo = false; };
  }, []);
  return (
    <div className="zmesa-velo is-folleto" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <section className="zmesa-folleto zmesa-sesion" role="dialog" aria-label={`Terminar la sesión ${n}`}>
        <small>Terminar la sesión</small>
        <h3>Sesión {n}</h3>
        {error && <p className="zmesa-ayuda">{error}</p>}
        {!lineas && !error && <p className="zmesa-ayuda">Leyendo la crónica…</p>}
        {lineas && <>
          <label className="zmesa-lbl">Lo que pasó (lo leen todos al volver)<textarea rows={8} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="El grupo llegó a la posada, descubrió el túnel…" /></label>
          <p className="zmesa-ayuda">Te propuse lo más importante de la crónica; cámbialo a tu gusto. También se guardan {lineas.length} líneas de la crónica de esta noche (sin tiradas ni movimientos).</p>
          {lineas.length > 0 && <button className="zmesa-btn is-tenue" onClick={() => setVerTodo((v) => !v)}>{verTodo ? 'Ocultar la crónica' : 'Ver lo que se guarda'}</button>}
          {verTodo && <ol className="zmesa-sesion-cronica">{lineas.map((t, i) => <li key={i}>{t}</li>)}</ol>}
        </>}
        <div className="zmesa-fila">
          <button className="zmesa-btn is-tenue" onClick={onCerrar}>Cancelar</button>
          <button className="zmesa-btn is-oro" disabled={!lineas} onClick={() => { acc.guardarSesion({ texto, lineas, hasta }); onCerrar(); }}>Guardar la sesión {n}</button>
        </div>
      </section>
    </div>
  );
}

// Sesiones anteriores en «Mis notas»: la lista se pide al abrirla
function SesionesAnteriores({ api, mesaId, onAbrir }) {
  const [lista, setLista] = useState(null);
  const [abierta, setAbierta] = useState(false);
  const abrir = () => { setAbierta((a) => !a); if (!lista) api.sesiones(mesaId).then(setLista).catch(() => setLista([])); };
  return (
    <section className="zmesa-diario">
      <button className="zmesa-btn is-tenue zmesa-diario-mas" onClick={abrir} aria-expanded={abierta}>{abierta ? 'Ocultar' : 'Ver'} sesiones anteriores</button>
      {abierta && (!lista ? <p className="zmesa-ayuda">Cargando…</p> : (
        <ul className="zmesa-folletos">
          {lista.map((x) => <li key={x.id}><button onClick={() => api.sesion(mesaId, x.id).then((s) => s && onAbrir(s))}><span><b>Sesión {x.n}</b><small>{fechaCorta(x.created_at)}{x.texto ? ` · ${String(x.texto).slice(0, 50)}` : ''}</small></span></button></li>)}
        </ul>
      ))}
    </section>
  );
}

// Diario de misiones como lo lee el grupo: en curso arriba, lo terminado plegado abajo
function DiarioLectura({ misiones, esDm }) {
  const [verTerminadas, setVerTerminadas] = useState(false);
  const abiertas = misiones.filter((m) => m.estado === 'abierta');
  const cerradas = misiones.filter((m) => m.estado !== 'abierta');
  const fila = (m) => {
    const { hechos, total } = progreso(m);
    return (
      <li key={m.id} className={`zmesa-mision is-${m.estado}${m.oculta ? ' is-oculta' : ''}`}>
        <div className="zmesa-mision-cab"><b>{m.titulo}</b>{total > 0 && <small>{hechos}/{total}</small>}{m.estado !== 'abierta' && <small className="zmesa-mision-est">{m.estado === 'hecha' ? 'Cumplida' : 'Fallida'}</small>}{esDm && m.oculta && <small className="zmesa-mision-est">Oculta</small>}</div>
        {m.pasos.length > 0 && <ul>{m.pasos.map((p) => <li key={p.id} className={`${p.hecho ? 'is-hecho' : ''}${p.oculto ? ' is-oculta' : ''}`}><span aria-hidden="true">{p.hecho ? '✓' : '·'}</span>{p.texto}</li>)}</ul>}
      </li>
    );
  };
  return (
    <section className="zmesa-diario" aria-label="Diario de misiones">
      <h4>Misiones</h4>
      {abiertas.length ? <ul className="zmesa-misiones">{abiertas.map(fila)}</ul> : <p className="zmesa-ayuda">No hay misiones en curso.</p>}
      {cerradas.length > 0 && <>
        <button className="zmesa-btn is-tenue zmesa-diario-mas" onClick={() => setVerTerminadas((v) => !v)}>{verTerminadas ? 'Ocultar' : 'Ver'} terminadas ({cerradas.length})</button>
        {verTerminadas && <ul className="zmesa-misiones">{cerradas.map(fila)}</ul>}
      </>}
    </section>
  );
}

function PanelNotas({ mesaId, folletos = [], onAbrir, misiones = [], esDm = false, haySesiones = false, api, onSesion }) {
  const k = `zazu_mesa_notas_${mesaId}`;
  const [t, setT] = useState(() => { try { return localStorage.getItem(k) || ''; } catch { return ''; } });
  useEffect(() => { const id = setTimeout(() => { try { localStorage.setItem(k, t); } catch { /* sin almacenamiento */ } }, 400); return () => clearTimeout(id); }, [t, k]);
  return (
    <div className="zmesa-notas">
      {misiones.length > 0 && <DiarioLectura misiones={misiones} esDm={esDm} />}
      {haySesiones && <SesionesAnteriores api={api} mesaId={mesaId} onAbrir={onSesion} />}
      {folletos.length > 0 && (
        // Lo que te mostró el DM (cartas, mapas, imágenes): queda aquí para volver a verlo
        <ul className="zmesa-folletos">
          {[...folletos].reverse().map((f) => (
            <li key={f.id}><button onClick={() => onAbrir?.(f)}>{f.img ? <ImgArte src={f.img} /> : <span className="zmesa-folleto-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 3h9l3 3v15H6z" /><path d="M9 9h6M9 13h6M9 17h4" /></svg></span>}<span><b>{f.titulo || 'Nota del DM'}</b>{f.texto ? <small>{f.texto.slice(0, 60)}</small> : null}</span></button></li>
          ))}
        </ul>
      )}
      <textarea value={t} onChange={(e) => setT(e.target.value)} placeholder="Nombres, pistas, deudas, lo que prometió el posadero…" aria-label="Mis notas de la partida" />
      <p className="zmesa-ayuda">Solo tú las ves. Se guardan en este navegador.</p>
    </div>
  );
}
const TODO_VISIBLE = { has: () => true };
// Panel del jugador: las cartas de su grupo y de lo que su personaje ve de verdad (mismo nivel, con línea de
// visión y dentro de la luz), con PG, CA y estados
function PanelGrupo({ participantes, yo, sel, onElegir, niveles, parte = 'grupo', escena = null, extra = null, sinNiebla = false, hora = '', estado = null }) {
  const nivel = (p) => niveles.find((l) => l.id === p.pos?.tn) || null;
  const nv = yo ? nivel(yo) : null;
  const luzYo = nv ? luzDe(nv, hora) : 'dia';
  const vision = useVision(nv, yo, { radio: radioLuz(luzYo), diagonales: nv?.diagonales || 'normal', conLuces: luzYo !== 'dia', activo: !!nv && tienePosT(yo) && !sinNiebla });
  const vistas = !nv || !tienePosT(yo) ? null : sinNiebla ? TODO_VISIBLE : vision;
  const grupo = participantes.filter((p) => p.lado === 'grupo');
  const otros = participantes.filter((p) => p.lado !== 'grupo' && nv && tienePosT(p) && p.pos.tn === nv.id && vistas?.has(`${p.pos.tx},${p.pos.ty}`));
  const fila = (p) => {
    const v = vidaDe(p, null, false);
    const aliado = p.lado === 'grupo';
    return (
      <li key={p.id}>
        <button className={`zmesa-grupo-fila lado-${p.lado}${sel === p.id ? ' is-sel' : ''}${p.datos?.caido ? ' is-caido' : ''}`} onClick={(e) => onElegir(p, e)}>
          <span className="zmesa-grupo-ava"><RetratoAva datos={p.datos || {}} /></span>
          <span className="zmesa-grupo-txt">
            <b>{p.datos?.nombre}{p.id === yo?.id ? ' (tú)' : ''}</b>
            <small>{aliado ? `${p.datos?.sub || ''} · ${nivel(p)?.nombre || 'sin ubicar'}` : p.datos?.sub || ''}</small>
            <span className="zmesa-grupo-barra"><span style={{ width: `${v.pct}%`, background: v.gris ? '#6b7280' : v.pct > 50 ? '#84cc16' : v.pct > 25 ? '#f59e0b' : '#ef4444' }} /></span>
            <span className="zmesa-grupo-datos">
              <i>{aliado && p.tipo === 'pj' ? `${v.texto} PG` : v.texto}</i>
              {aliado && p.datos?.ca ? <i>CA {p.datos.ca}</i> : null}
              {estadosDe(p.datos).filter((e) => e.k !== 'reac').map((e) => <i key={e.k} className={`is-estado is-${e.tono}`} style={{ '--c': e.color }} title={e.t}>{e.a}</i>)}
            </span>
          </span>
        </button>
      </li>
    );
  };
  if (parte === 'grupo') {
    // Fijado en pantalla: círculos con su vida y los puntos del turno (acción, adicional, reacción) y espacios de conjuro
    const combate = estado?.modo === 'combate';
    const compacto = (
      <ul className="zmg">
        {grupo.map((p) => {
          const v = vidaDe(p, null, false);
          const col = v.pct > 50 ? '#84cc16' : v.pct > 25 ? '#f59e0b' : '#ef4444';
          const e = combate ? econDe(p, estado) : null;
          const esp = p.datos?.espacios || [];
          return (
            <li key={p.id} className={`zmg-m${p.datos?.caido ? ' is-caido' : ''}${sel === p.id ? ' is-sel' : ''}${p.id === yo?.id ? ' is-yo' : ''}`} onClick={(ev) => onElegir(p, ev)}
              title={`${p.datos?.nombre}: ${v.texto}${p.datos?.ca ? ` · CA ${p.datos.ca}` : ''}`}>
              <span className="zmg-ret" style={{ '--pct': v.pct, '--col': col }}>
                <Retrato datos={p.datos} />
              </span>
              <span className="zmg-info">
                <b>{String(p.datos?.nombre || '?').split(' ')[0]}</b>
                <span className="zmg-barra"><i style={{ width: `${v.pct}%`, background: col }} /></span>
                <small>{v.texto}{p.datos?.ca ? ` · CA ${p.datos.ca}` : ''}</small>
                <span className="zmg-puntos">
                  {e && <>
                    <i className={`zmg-p${e.a ? ' is-gastado' : ''}`} title={e.a ? 'Acción gastada' : 'Acción sin gastar'}>A</i>
                    <i className={`zmg-p is-b${e.b ? ' is-gastado' : ''}`} title={e.b ? 'Adicional gastada' : 'Adicional sin gastar'}>B</i>
                    <i className={`zmg-p is-r${p.datos?.reaccion ? ' is-gastado' : ''}`} title={p.datos?.reaccion ? 'Reacción gastada' : 'Reacción sin gastar'}>R</i>
                  </>}
                  {esp.map((x) => Array.from({ length: x.total }, (_, i) => <i key={`${x.nivel}-${i}`} className={`zmg-slot${i < x.usados ? ' is-gastado' : ''}`} title={`Espacio de nivel ${x.nivel}: ${x.total - x.usados} de ${x.total} sin gastar`} />))}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    );
    return (
      <SeccionMesa activo plano id="mesa-grupo" titulo="El grupo" fijadoComo={compacto} posInicial="derecha">
        <ul className="zmesa-grupo-lista">{grupo.map(fila)}</ul>
        <p className="zmesa-ayuda">Toca a alguien para ver su ficha.</p>
      </SeccionMesa>
    );
  }
  return (
    <>
      <SeccionMesa activo id="mesa-lugar" titulo="Dónde estás">
        <div className="zmesa-lugar">
          {escena?.campana && <small>{escena.campana}</small>}
          <b>{escena?.nombre || (niveles.length ? (nv?.nombre || niveles.map((l) => l.nombre).join(' · ')) : 'Todavía no hay mapa')}</b>
          {!escena?.nombre && niveles.length > 0 && <small className="zmesa-lugar-propio">Mapa armado en la mesa</small>}
          {(nv || extra?.hora) && <span className="zmesa-lugar-chips">{nv && <span className="zmesa-chip">{nv.nombre}</span>}{extra?.hora && <span className="zmesa-chip is-calma">{extra.hora}</span>}</span>}
          {escena?.resumen && <p>{escena.resumen}</p>}
        </div>
      </SeccionMesa>
      {!extra?.esDm && (
        <SeccionMesa activo id="mesa-vista" titulo="A la vista" resumen={otros.length ? `${otros.length}` : ''}>
          {otros.length ? <ul className="zmesa-grupo-lista">{otros.map(fila)}</ul> : <p className="zmesa-ayuda">{nv ? 'Tu personaje no ve a nadie más desde donde está.' : 'Ponte en el mapa para ver quién está cerca.'}</p>}
          <p className="zmesa-ayuda">Clic derecho en el mapa para interactuar con objetos y puertas.</p>
        </SeccionMesa>
      )}
      {extra?.chips && <SeccionMesa activo id="mesa-datos" titulo="La mesa">{extra.chips}</SeccionMesa>}
    </>
  );
}

// La campaña cargada: la del juego, o la que el DM armó o cambió (va entera en estado.campana.def)
export const campanaDe = (estado) => (estado?.campana ? estado.campana.def || CAMPANAS.find((x) => x.id === estado.campana.id) || null : null);

// La campaña cargada: sus escenas en orden, con lo que sabe el DM de cada una; y el modo creativo para
// armarla: agregar escenas, cambiarles el nombre, el resumen y los secretos, y guardarla (privada o pública)
// ¿Ese personaje de la escena ya está en la mesa? (por su marca de escena; los puestos antes de la marca, por nombre)
export const yaEnMesa = (esc, i, n, participantes) => participantes.some((p) => p.tipo !== 'pj' && (p.datos?.deEscena ? p.datos.deEscena === `${esc.id}#${i}` : p.datos?.nombre === n.nombre));
// Planear la campaña: cuántos escenarios (capítulos) tiene y qué lugares (mapas) hay en cada uno.
// Cada lugar es un mapa en blanco que se dibuja con «Editar mapa»; se enlazan con puertas y escaleras.
function PlanCampana({ estado, camp, acc, alCerrar, extraFila = false }) {
  const c = estado.campana;
  const ctx = { actual: c.actual, tactico: estado.tactico, guardadas: c.guardadas || {} };
  const [plan, setPlan] = useState(() => {
    const p = planDeCampana(camp, ctx);
    return extraFila ? [...p, { nombre: '', lugares: [{ nombre: '' }] }] : p;
  });
  const cambiar = (i, patch) => setPlan(plan.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const cambiarLugar = (i, k, nombre) => cambiar(i, { lugares: plan[i].lugares.map((l, j) => (j === k ? { ...l, nombre } : l)) });
  const mover = (i, d) => { const j = i + d; if (j < 0 || j >= plan.length) return; const p = [...plan]; [p[i], p[j]] = [p[j], p[i]]; setPlan(p); };
  const antes = planDeCampana(camp, ctx);
  const ids = new Set(plan.flatMap((s) => s.lugares.map((l) => l.id)).filter(Boolean));
  const sePierden = antes.flatMap((s) => s.lugares).filter((l) => !ids.has(l.id));
  const aplicar = async () => {
    if (sePierden.length && !(await confirmar(`Se quitan ${sePierden.length === 1 ? 'un lugar' : `${sePierden.length} lugares`} con su mapa: ${sePierden.map((l) => `«${l.nombre}»`).join(', ')}. ¿Seguir?`, { si: 'Quitar y guardar', peligro: true }))) return;
    acc.planearCampana(plan); alCerrar(true);
  };
  return (
    <div className="zmesa-plan">
      <p className="zmesa-ayuda">Los <b>escenarios</b> son los capítulos de la campaña y los <b>lugares</b>, los mapas de cada uno (la casa, el patio, el granero…). Cada lugar nuevo empieza en blanco: lo dibujas con «Editar mapa» y lo enlazas con puertas o escaleras.</p>
      <ol className="zmesa-plan-lista">
        {plan.map((s, i) => {
          const aqui = s.id && s.id === c.actual;
          return (
            <li key={s.id || `n${i}`} className={aqui ? 'is-actual' : ''}>
              <div className="zmesa-plan-cab">
                <span className="zmesa-campana-n">{i + 1}</span>
                <input value={s.nombre} placeholder={`Escenario ${i + 1}: Pueblo de la vaca`} onChange={(e) => cambiar(i, { nombre: e.target.value })} aria-label={`Nombre del escenario ${i + 1}`} />
                <button className="zmt-mini" disabled={i === 0} onClick={() => mover(i, -1)} aria-label="Subir escenario">↑</button>
                <button className="zmt-mini" disabled={i === plan.length - 1} onClick={() => mover(i, 1)} aria-label="Bajar escenario">↓</button>
                {aqui ? <small className="zmesa-plan-aqui">aquí está el grupo</small>
                  : plan.length > 1 && <button className="zmt-mini" onClick={() => setPlan(plan.filter((_, j) => j !== i))} aria-label={`Quitar el escenario ${s.nombre || i + 1}`}>×</button>}
              </div>
              <ul className="zmesa-plan-lugares">
                {s.lugares.map((l, k) => (
                  <li key={l.id || `l${k}`}>
                    <input value={l.nombre} placeholder={k === 0 ? 'Casa de Pepita' : 'Otro lugar'} onChange={(e) => cambiarLugar(i, k, e.target.value)} aria-label={`Lugar ${k + 1} del escenario ${i + 1}`} />
                    {s.lugares.length > 1 && <button className="zmt-mini" onClick={() => cambiar(i, { lugares: s.lugares.filter((_, j) => j !== k) })} aria-label={`Quitar el lugar ${l.nombre || k + 1}`}>×</button>}
                  </li>
                ))}
              </ul>
              <button className="zmt-mini" onClick={() => cambiar(i, { lugares: [...s.lugares, { nombre: '' }] })}>+ Lugar</button>
            </li>
          );
        })}
      </ol>
      <div className="zmesa-fila">
        <button className="zmesa-btn" onClick={() => setPlan([...plan, { nombre: '', lugares: [{ nombre: '' }] }])}>+ Escenario</button>
        <span className="zmesa-plan-cuenta">{resumenPlan(plan)}</span>
      </div>
      <div className="zmesa-fila">
        <button className="zmesa-btn is-oro" onClick={aplicar}>Armar la campaña</button>
        <button className="zmesa-btn is-tenue" onClick={() => alCerrar(false)}>Cancelar</button>
      </div>
    </div>
  );
}

// El interruptor del DM automático: arriba de todo en la primera pestaña del DM, solo con una campaña cargada
// Cada entrada de la crónica lleva su tipo (y si es narración o solo para el DM) para pintarla distinta
const claseCronica = (e) => `is-${e.tipo}${e.datos?.narra ? ' is-narra' : ''}${e.visibilidad === 'dm' ? ' is-dm' : ''}${e.tipo === 'orden' && /\bataca\b/.test(e.texto || '') ? ' is-ataque' : ''}`;
function TopeTaller({ estado, acc, dentro }) {
  const hasta = estado.prueba?.hasta ? Date.parse(estado.prueba.hasta) : 0;
  const [ahora, setAhora] = useState(() => Date.now());
  const vigente = hasta > ahora;
  useEffect(() => {
    if (!hasta) return undefined;
    const t = setInterval(() => setAhora(Date.now()), 30000);
    return () => clearInterval(t);
  }, [hasta]);
  // Terminó con más de 1 jugador dentro: se avisa a la base para que vuelva a 1 (una sola vez)
  const cerrada = useRef(false);
  useEffect(() => {
    if (hasta && !vigente && dentro > 1 && !cerrada.current) { cerrada.current = true; acc.cerrarPrueba(); }
  }, [hasta, vigente, dentro, acc]);
  const min = vigente ? Math.max(1, Math.ceil((hasta - ahora) / 60000)) : 0;
  const tope = vigente ? 3 : 1;
  return (
    <div className={`zmesa-tope-caja${dentro >= tope ? ' is-llena' : ''}`}>
      <span>
        <b>{vigente ? `Prueba con tu grupo: ${dentro} de 3 jugadores` : `Taller: ${dentro} de 1 jugador`}</b>
        <small>{vigente
          ? `Quedan ${min >= 60 ? `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min` : `${min} min`}. Al terminar vuelve a 1 jugador y salen los que entraron para la prueba.`
          : hasta
            ? 'Este taller ya usó su prueba con el grupo. Para jugar la campaña completa, cárgala en una mesa o imprime sus mapas.'
            : 'El modo creativo es para armar la campaña: invita a 1 jugador para probar los lugares, o abre una prueba con tu grupo.'}</small>
      </span>
      {!hasta && <button type="button" className="zmesa-btn is-oro" onClick={acc.probarConGrupo} title="Una vez por taller y una vez por día">Probar con mi grupo · 3 jugadores, 2 h</button>}
    </div>
  );
}

// Jugadores con cuenta en la mesa y el tope que eligió el DM (lo puede cambiar)
function TopeJugadores({ estado, acc, participantes }) {
  const dentro = participantes.filter((p) => p.tipo === 'pj' && p.user_id).length;
  const tope = estado.tope || 0;
  // Taller del modo creativo (libre): un jugador para probar los lugares; el tope no se cambia. Una vez por taller (y
  // una por día) el DM puede abrir la prueba con su grupo: 3 jugadores durante 2 horas
  if (estado.tallerLibre) return <TopeTaller estado={estado} acc={acc} dentro={dentro} />;
  return (
    <div className={`zmesa-tope-caja${tope && dentro >= tope ? ' is-llena' : ''}`}>
      <span><b>Jugadores {dentro}{tope ? ` de ${tope}` : ''}</b><small>{tope ? (dentro >= tope ? 'Mesa llena: nadie más puede entrar.' : 'Quien ya entró puede volver aunque se llene.') : 'Sin tope: entra cualquiera con el código.'}</small></span>
      <label className="zmesa-num">Tope<select value={tope || ''} onChange={(e) => acc.cambiarTope(e.target.value)} aria-label="Tope de jugadores">
        {!tope && <option value="">—</option>}
        {[2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n}</option>)}
      </select></label>
    </div>
  );
}

// La crónica completa: baja sola al último mensaje (si estabas leyendo más arriba, no te mueve)
function ListaCronica({ eventos }) {
  const lista = useRef(null);
  const abajo = useRef(true);
  const caja = () => { let el = lista.current?.parentElement; while (el && el !== document.body) { const st = getComputedStyle(el); if (/(auto|scroll)/.test(st.overflowY) && el.scrollHeight > el.clientHeight) return el; el = el.parentElement; } return null; };
  useEffect(() => {
    const c = caja(); if (!c) return undefined;
    const mirar = () => { abajo.current = c.scrollHeight - c.scrollTop - c.clientHeight < 60; };
    c.addEventListener('scroll', mirar, { passive: true });
    return () => c.removeEventListener('scroll', mirar);
  });
  const ultimo = eventos.at(-1)?.id || 0;
  useLayoutEffect(() => { const c = caja(); if (c && abajo.current) c.scrollTop = c.scrollHeight; }, [ultimo]);
  return (
    <ol className="zmesa-cronica-lista" ref={lista}>
      {eventos.slice(-120).map((e) => <li key={e.id} className={claseCronica(e)}>{e.visibilidad === 'dm' && <i>solo DM</i>}{e.texto}</li>)}
      {!eventos.length && <li className="zmesa-ayuda">Todavía no pasó nada.</li>}
    </ol>
  );
}

// Recompensa final sugerida: de dónde sale, cuánto toca a cada uno y hasta qué nivel llegan. El DM la ajusta o la deja.
function TarjetaRecompensa({ estado, participantes, onRepartir, onCerrar }) {
  const pjs = participantes.filter((p) => p.tipo === 'pj' && !p.datos?.prueba);
  const pozo = estado.pozo || { px: 0, po: 0 };
  const [px, setPx] = useState(String(pozo.px || 0));
  const [po, setPo] = useState(String(pozo.po || 0));
  const [fuera, setFuera] = useState([]);
  const reciben = pjs.filter((p) => !fuera.includes(p.id));
  const r = proponerRecompensa({ pozo, pjs: reciben, camp: campanaDe(estado), elegido: { px: Math.max(0, Number(px) || 0), po: Math.max(0, Number(po) || 0) } });
  return (
    <section className="zmesa-peticion zmesa-legendaria is-px zmesa-recompensa" aria-label="Recompensa de la aventura">
      <p><small>Cofre del grupo</small><b>Recompensa sugerida</b></p>
      <ul className="zmesa-recompensa-por">{r.motivos.map((m) => <li key={m}>{m}</li>)}</ul>
      {r.niveles.length > 0 && <p className="zmesa-ayuda">{r.niveles.map((x) => `${x.nombre}: nivel ${x.de}${x.a > x.de ? ` → ${x.a}` : ' (no sube)'}`).join(' · ')}</p>}
      {r.consejo && <p className="zmesa-ayuda"><b>Sugerencia:</b> {r.consejo}</p>}
      <div className="zmesa-fila">
        <label className="zmesa-lbl">PX en total<input type="number" min="0" value={px} onChange={(e) => setPx(e.target.value)} /></label>
        <label className="zmesa-lbl">Oro (po) en total<input type="number" min="0" value={po} onChange={(e) => setPo(e.target.value)} /></label>
      </div>
      <div className="zmesa-fila zmesa-px-pjs">
        {pjs.map((p) => { const f = fuera.includes(p.id); return <button key={p.id} className={`zmesa-chip${f ? '' : ' is-on'}`} aria-pressed={!f} onClick={() => setFuera(f ? fuera.filter((x) => x !== p.id) : [...fuera, p.id])}>{p.datos?.nombre}</button>; })}
      </div>
      <div className="zmesa-fila">
        <button className="zmesa-btn is-oro" disabled={!reciben.length || (!r.cada && !r.cadaPo)} onClick={() => onRepartir({ px: r.px, po: r.po, ids: reciben.map((p) => p.id) })}>Dar {r.cada} PX{r.cadaPo ? ` y ${r.cadaPo} po` : ''} a cada uno</button>
        <button className="zmesa-btn is-tenue" onClick={onCerrar}>Más tarde (queda en el cofre)</button>
      </div>
    </section>
  );
}

// En la primera pestaña del DM: lo que hay en el cofre y el botón para ver la recompensa sugerida
function CofreGrupo({ estado, onVer }) {
  const pozo = estado.pozo;
  if (!pozo || (!pozo.px && !pozo.po)) return null;
  return (
    <div className="zmesa-tope-caja">
      <span><b>Cofre del grupo: {pozo.po || 0} po · {pozo.px || 0} PX</b><small>Se junta en la aventura; tú decides cuándo y cómo repartirlo.</small></span>
      <button className="zmesa-btn" onClick={onVer}>Ver sugerencia</button>
    </div>
  );
}

function InterruptorAutoDm({ estado, acc }) {
  if (!campanaDe(estado)) return null;
  return (
    <div className={`zmesa-autodm-caja${estado.autoDm ? ' is-on' : ''}`}>
      <label className="zmesa-autodm-sw">
        <input type="checkbox" checked={!!estado.autoDm} onChange={() => acc.modoAutoDm(!estado.autoDm)} />
        <span><b>DM automático</b><small>{estado.autoDm ? 'Juega a los enemigos, resuelve las tiradas, narra y sigue el guion. Deja esta pestaña abierta.' : 'La app conduce la campaña por ti: enemigos, guarida, tiradas, narración y escenas.'}</small></span>
      </label>
    </div>
  );
}

function PanelCampana({ estado, acc, participantes, codigo = '' }) {
  const c = estado.campana;
  const camp = campanaDe(estado);
  const [editar, setEditar] = useState(false);
  const [planear, setPlanear] = useState(null); // null: cerrado · 'ver' · 'nuevo' (con un escenario más)
  if (!camp) return null;
  const actual = camp.escenas.find((e) => e.id === c.actual);
  const ctx = { actual: c.actual, tactico: estado.tactico, guardadas: c.guardadas || {} };
  const abiertoPlan = planear || (c.planear ? 'ver' : null);
  // Al aplicar, la acción ya cierra el plan; al cancelar el que se abrió solo, se marca como visto
  const cerrarPlan = (aplicado = false) => { setPlanear(null); if (c.planear && !aplicado) acc.planearCampana(null); };
  return (
    <SeccionMesa activo id="mesa-campana" titulo="Escenarios de la campaña" resumen={`${camp.escenas.findIndex((e) => e.id === c.actual) + 1}/${camp.escenas.length}`}>
      {abiertoPlan ? <PlanCampana key={abiertoPlan} estado={estado} camp={camp} acc={acc} alCerrar={cerrarPlan} extraFila={abiertoPlan === 'nuevo'} /> : (
      <ol className="zmesa-campana">
        {camp.escenas.map((e, i) => {
          const es = e.id === c.actual;
          const lugares = nivelesDeEscena(e, ctx);
          return (
            <li key={e.id} className={es ? 'is-actual' : c.guardadas?.[e.id] ? 'is-visitada' : ''}>
              <span className="zmesa-campana-n">{i + 1}</span>
              <div>
                <b>{e.nombre}</b>
                {lugares.length > 0 && <ul className="zmesa-campana-lugares" aria-label={`Lugares de ${e.nombre}`}>{lugares.map((n) => <li key={n.id}>{n.nombre}</li>)}</ul>}
                {es ? <small>Aquí está el grupo</small> : <button className="zmesa-btn" onClick={() => confirmar(`¿Pasar a «${e.nombre}»? El grupo llega allí; el escenario actual queda guardado tal como está.`, { si: 'Ir al escenario' }).then((ok) => ok && acc.irAEscena(e.id))}>Ir a este escenario</button>}
              </div>
            </li>
          );
        })}
      </ol>
      )}
      {!abiertoPlan && <div className="zmesa-fila zmesa-creativo">
        <button className="zmesa-btn" onClick={() => setPlanear('ver')}>Escenarios y lugares…</button>
        <button className="zmesa-btn" onClick={() => setPlanear('nuevo')}>+ Escenario</button>
        <button className={`zmesa-btn${editar ? ' is-on' : ''}`} onClick={() => setEditar(!editar)}>{editar ? 'Listo' : 'Editar este escenario'}</button>
        <button className="zmesa-btn is-oro" onClick={() => acc.guardarCampana(false)}>{c.plantillaId ? 'Guardar cambios' : 'Guardar campaña'}</button>
        {estado.creativo && <button className="zmesa-btn" onClick={() => acc.guardarCampana(true)} title="Otros DM la ven y pueden cargarla">{c.publica ? 'Actualizar la pública' : 'Publicar'}</button>}
      </div>}
      {estado.creativo && codigo && (
        <p className="zmesa-ayuda zmesa-probar">Para probar un lugar con alguien, invítalo con el código <button className="zmesa-chip is-codigo" title="Copiar el código" onClick={() => { navigator.clipboard?.writeText(codigo); acc.avisar(`Código ${codigo} copiado.`); }}>{codigo}</button>: entra con su personaje y lo llevas al lugar que quieras probar.</p>
      )}
      {c.plantillaId && <p className="zmesa-ayuda">{c.publica ? 'Guardada en tu cuenta y pública: otros DM pueden cargarla.' : 'Guardada en tu cuenta (solo tú la ves).'}</p>}
      {editar && actual && (
        <div className="zmesa-campana-edit">
          <label className="zmesa-lbl">Nombre de la campaña<input defaultValue={camp.titulo} onBlur={(e) => acc.editarCampana({ titulo: e.target.value.trim() || camp.titulo })} /></label>
          <label className="zmesa-lbl">De qué trata<textarea defaultValue={camp.resumen || ''} onBlur={(e) => acc.editarCampana({ resumen: e.target.value })} /></label>
          <label className="zmesa-lbl">Nombre del escenario<input defaultValue={actual.nombre} onBlur={(e) => acc.editarEscena(actual.id, { nombre: e.target.value.trim() || actual.nombre })} /></label>
          <label className="zmesa-lbl">Lo que ven al llegar<textarea defaultValue={actual.resumen || ''} onBlur={(e) => acc.editarEscena(actual.id, { resumen: e.target.value })} /></label>
          <label className="zmesa-lbl">Secretos (uno por línea, solo tú)<textarea defaultValue={(actual.secretos || []).join('\n')} onBlur={(e) => acc.editarEscena(actual.id, { secretos: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean) })} /></label>
          <p className="zmesa-ayuda">Cada lugar se dibuja con «Editar mapa». Los personajes del DM que pongas en el mapa se guardan con el escenario al guardar la campaña.</p>
          {camp.escenas.length > 1 && <button className="zmesa-btn is-rojo" onClick={() => confirmar(`¿Quitar el escenario «${actual.nombre}» de la campaña, con todos sus lugares?`, { si: 'Quitar', peligro: true }).then((ok) => ok && acc.quitarEscena(actual.id))}>Quitar este escenario</button>}
        </div>
      )}
      {actual && (
        <div className="zmesa-campana-det">
          {actual.secretos?.length > 0 && <><h4>Secretos (solo tú)</h4><ul>{actual.secretos.map((t) => <li key={t}>{t}</li>)}</ul></>}
          {actual.npcs?.length > 0 && <>
            <h4>Personajes de la escena</h4>
            <ul>{actual.npcs.map((n, i) => <li key={i}><b>{n.nombre}</b>{n.rol ? ` · ${n.rol}` : ''}{n.oculto ? ' (oculto)' : ''}{n.nota ? <small> — {n.nota}</small> : null}</li>)}</ul>
            {(() => {
              const faltan = actual.npcs.filter((n, i) => !yaEnMesa(actual, i, n, participantes)).length;
              return faltan
                ? <button className="zmesa-btn is-oro" onClick={() => acc.ponerNpcsEscena(actual)}>{faltan === actual.npcs.length ? (faltan === 1 ? 'Poner a este personaje en el mapa' : `Poner a los ${faltan} en el mapa`) : `Poner ${faltan === 1 ? 'al que falta' : `a los ${faltan} que faltan`}`}</button>
                : <p className="zmesa-ayuda">Ya están todos en la mesa.</p>;
            })()}
          </>}
        </div>
      )}
    </SeccionMesa>
  );
}

// Enlace que abre el taller de cartas con la mesa lista para unirse (pide elegir personaje)
const enlaceMesa = (codigo) => `${window.location.origin}/bitacora/cartas?mesa=${codigo}`;

// Íconos en pixel art (la marca del juego)
const Ico = ({ d }) => <IconoPixel d={d} />;

export default function MesaJuego({ mesaId, publico = null, arteLocal = '', onSalir, onSlot, onSlotCartas, onSlotGrande, onMesaIa = null, copiaIa = '' }) {
  const apiBase = useMemo(() => mesaApi(), []);
  // Cada acción anota qué partes tocó y los cambios de fichas, para avisar a los demás solo eso
  // Varias acciones pueden ir a la vez (el jugador tira iniciativa mientras su mazo publica sus PG): cada una
  // lleva su propia anotación, y toda escritura se anota en las que estén en curso. Antes era una sola y una
  // acción podía borrar lo anotado por otra: el aviso no salía y los demás se enteraban un minuto después.
  const toca = useRef(new Set());
  const anotar = (f) => toca.current.forEach(f);
  const api = useMemo(() => {
    const marca = (parte, fn) => async (...a) => { anotar((c) => c.partes.add(parte)); return fn.apply(apiBase, a); };
    return {
      ...apiBase,
      // El estado nuevo de la mesa se ve al momento aquí (ref y pantalla), sin esperar a releerlo: así la escritura
      // que venga detrás en la misma acción no pisa este cambio con una copia vieja (p. ej. «fin del combate»)
      cambiarMesa: async (id, estado, ...resto) => {
        if (estado && ref.current?.mesa?.id === id) {
          ref.current = { ...ref.current, mesa: { ...ref.current.mesa, estado } };
          setDatos((prev) => (prev.mesa?.id === id ? { ...prev, mesa: { ...prev.mesa, estado } } : prev));
        }
        anotar((c) => c.partes.add('m'));
        return apiBase.cambiarMesa(id, estado, ...resto);
      },
      cerrarMesa: marca('m', apiBase.cerrarMesa),
      cambiarParticipante: async (id, patch) => { anotar((c) => { c.partes.add('p'); c.escrP += 1; if (patch.pos || patch.datos || patch.iniciativa !== undefined || patch.oculto !== undefined) c.parches.push({ id, ...patch }); }); return apiBase.cambiarParticipante(id, patch); },
      // Al poner NPD: los repetidos se numeran («Esqueleto 1», «Esqueleto 2»), también el que ya estaba
      agregarNpd: async (mid, filas, ...resto) => {
        anotar((c) => { c.partes.add('p'); c.partes.add('s'); });
        const actuales = ref.current?.participantes || [];
        const { nuevas, renombrar } = numerarRepetidos(actuales, filas);
        await Promise.all(renombrar.map(({ id, nombre }) => {
          const q = actuales.find((x) => x.id === id);
          if (!q) return null;
          const patch = { datos: { ...q.datos, nombre } };
          anotar((c) => { c.escrP += 1; c.parches.push({ id, ...patch }); });
          return apiBase.cambiarParticipante(id, patch);
        }));
        return apiBase.agregarNpd(mid, nuevas, ...resto);
      },
      guardarSecreto: marca('s', apiBase.guardarSecreto),
      borrarParticipante: marca('p', apiBase.borrarParticipante),
      expulsar: async (...a) => { anotar((c) => { c.partes.add('p'); c.partes.add('e'); }); return apiBase.expulsar(...a); },
      evento: marca('e', apiBase.evento),
      pasarTurno: async (...a) => { anotar((c) => { c.partes.add('m'); c.partes.add('p'); }); return apiBase.pasarTurno(...a); },
      cartaX: marca('e', apiBase.cartaX),
      probarConGrupo: marca('m', apiBase.probarConGrupo),
      // Cerrar la prueba del taller: la base retira a los que entraron para ella, así que se releen mesa y participantes
      cerrarPrueba: async (id, estado) => { anotar((c) => { c.partes.add('m'); c.partes.add('p'); }); return apiBase.cambiarMesa(id, estado); },
      eventoConId: marca('e', apiBase.eventoConId),
    };
  }, [apiBase]);
  const [uid, setUid] = useState(null);
  const [datos, setDatos] = useState({ mesa: null, participantes: [], eventos: [], secretos: {} });
  const [cargado, setCargado] = useState(false);
  const [presentes, setPresentes] = useState([]);
  const [sel, setSel] = useState(null);
  const [marc, setMarc] = useState([]);
  const [ruta, setRuta] = useState(null);
  // Dos barras laterales: a la izquierda la mesa (panel del DM o el grupo, y la crónica); a la derecha el mazo
  // del jugador o el editor del mapa del DM. 'auto' = lo que corresponde según quién seas.
  const chica = typeof window !== 'undefined' && window.innerWidth < 1100;
  const [izq, setIzq] = useState(chica ? null : 'auto');
  const [der, setDer] = useState(chica ? null : 'auto');
  const [cronicaMin, setCronicaMin] = useState(false);
  const [plantillas, setPlantillas] = useState([]);
  const [slotEditor, setSlotEditor] = useState(null);
  const [ambiente, setAmbiente] = useState('neutro');
  const [toasts, setToasts] = useState([]);
  const [alertaX, setAlertaX] = useState(false);
  const [posFoco, setPosFoco] = useState(() => { try { return JSON.parse(localStorage.getItem('zazu_mesa_foco')) || null; } catch { return null; } });
  const canal = useRef(null);
  const slotRef = useRef(null);
  const refCartas = useCallback((el) => onSlotCartas?.(el), [onSlotCartas]); // estable: evita volver a montar las cartas
  const refGrande = useCallback((el) => onSlotGrande?.(el), [onSlotGrande]);
  const ref = useRef(datos);
  ref.current = datos;

  // Avisos flotantes: se apilan y se desvanecen solos
  const setAviso = useCallback((texto) => {
    if (!texto) return;
    const id = Date.now() + Math.random();
    setToasts((l) => [...l.slice(-3), { id, texto }]);
    sonar('aviso');
    setTimeout(() => setToasts((l) => l.filter((t) => t.id !== id)), 4200);
  }, []);

  const { mesa, participantes: todosLosParticipantes, eventos, secretos } = datos;
  const estado = { ...ESTADO_INICIAL, ...(mesa?.estado || {}) };
  // Con una campaña cargada, los personajes del DM que se quedaron en otra escena no aparecen en esta
  // (vuelven a verse al regresar a su escena)
  // Todos los de la escena (también los ocultos): lo que usan el motor del DM y el DM IA
  const participantesDm = useMemo(() => {
    const camp = campanaDe(estado);
    if (!camp) return todosLosParticipantes;
    const aqui = new Set((estado.tactico?.niveles || []).map((l) => l.id));
    const deLaCampana = new Set(camp.escenas.flatMap((e) => e.niveles.filter(Boolean).map((l) => l.id)));
    return todosLosParticipantes.filter((p) => p.tipo === 'pj' || !p.pos?.tn || aqui.has(p.pos.tn) || !deLaCampana.has(p.pos.tn));
  }, [todosLosParticipantes, estado.campana?.id, estado.tactico]); // eslint-disable-line react-hooks/exhaustive-deps
  const participantes = useMemo(() => {
    // Los ocultos son solo del DM: aunque la base los mande (por ejemplo, a una cuenta de administrador que juega
    // como jugador), en la pantalla del jugador no existen hasta que el DM los muestra. En el modo narrativo el
    // dueño juega como uno más: tampoco los ve (los conocen la IA y el motor, no su mapa)
    const soyDm = !!mesa && !!uid && mesa.dm_id === uid && !estado.dmIa?.activo;
    return soyDm ? participantesDm : participantesDm.filter((p) => !p.oculto || p.user_id === uid);
  }, [participantesDm, mesa?.dm_id, uid, !!estado.dmIa?.activo]); // eslint-disable-line react-hooks/exhaustive-deps
  ponerModoSalud(estado.saludEnemigos);
  ponerPixel(true); // el pixel art de colores es la marca del juego: siempre activo
  // Mesa con DM IA: el dueño juega como uno más (la vista de DM no se usa; el DM es la IA)
  const esDueno = !!mesa && !!uid && mesa.dm_id === uid;
  const iaMesa = !!estado.dmIa?.activo;
  const esDm = esDueno && !iaMesa;
  // Modo narrativo sin el dueño: el jugador que hace de relevo toma el permiso de DM en la base (fase 5)
  const suplente = useSuplente({ activo: iaMesa && cargado, mesa, uid, presentes, participantes: todosLosParticipantes, api });
  // Quien lleva la contabilidad del DM (duraciones, iniciativas, trampas, ataques por resolver y el motor): el DM, o
  // en la mesa con DM IA el navegador del dueño, que juega con su personaje pero también lleva la mesa (y si el
  // dueño no está, el del relevo)
  const llevaDm = esDueno || suplente;
  const yo = participantes.find((p) => p.tipo === 'pj' && p.user_id === uid) || null;
  const combate = estado.modo === 'combate';
  const izqAbierto = izq === 'auto' ? (esDm ? 'dm' : iaMesa ? null : 'cartas') : izq; // con DM IA la conversación necesita el centro
  const retro = useRetro();
  const ultimaParte = useRef({}); // retro: última parte abierta de cada pestaña
  // Con DM IA el mazo empieza cerrado: la conversación y el mapa necesitan la pantalla. Las tiradas que pide el DM
  // igual salen al centro con el bonificador de la ficha (y se pueden anotar con dados físicos); el mazo se abre con su botón
  const derAbierto = der === 'auto' ? (esDm || iaMesa ? null : 'mazo') : der;
  const editarMapa = esDm && derAbierto === 'mapa';
  // El panel derecho del jugador lo maneja la barra de íconos del modo mazo
  const [tituloMazo, setTituloMazo] = useState('Mi personaje');
  useEffect(() => emitir('derMazo', derAbierto === 'mazo'), [derAbierto]);
  useEffect(() => escuchar('abrirPanelMesa', (k) => setIzq(k)), []); // la cuadrícula de acciones del mazo (retro) abre paneles
  useEffect(() => { const a = escuchar('panelMazo', (abrir) => setDer(abrir ? 'mazo' : null)); const b = escuchar('tituloMazo', setTituloMazo); return () => { a(); b(); }; }, []);

  // ---------- Leer (por partes), avisar y escuchar
  const fusionar = (prev, r) => {
    const n = { ...prev };
    if ('mesa' in r) n.mesa = r.mesa;
    if (r.participantes) n.participantes = r.participantes;
    if (r.secretos) n.secretos = r.secretos;
    if (r.eventos) {
      if (r.eventosDesde) {
        const ids = new Set(prev.eventos.map((e) => e.id));
        n.eventos = [...prev.eventos, ...r.eventos.filter((e) => !ids.has(e.id))].slice(-120);
      } else n.eventos = r.eventos;
    }
    return n;
  };
  const recargar = useCallback(async (partes = 'mpes') => {
    try {
      const desde = partes.includes('e') && partes !== 'mpes' ? ref.current.eventos.at(-1)?.id || 0 : 0;
      const r = await api.cargar(mesaId, { partes, desde });
      setDatos((prev) => fusionar(prev, r));
    } catch (e) { setAviso(e.message); } finally { setCargado(true); }
  }, [api, mesaId, setAviso]);
  const pendientes = useRef(new Set());
  const espera = useRef(0);
  const programar = useCallback((partes = 'mpes') => {
    [...partes].forEach((x) => pendientes.current.add(x));
    clearTimeout(espera.current);
    espera.current = setTimeout(() => { const p = [...pendientes.current].join(''); pendientes.current.clear(); if (p) recargar(p); }, 140);
  }, [recargar]);
  // Con el permiso de DM recién tomado, se relee todo: las criaturas ocultas, sus fichas y las notas del DM (la CD
  // oculta de un pedido abierto) que antes no le llegaban. Una sola vez por relevo.
  useEffect(() => { if (suplente && cargado) recargar('mpes'); }, [suplente]); // eslint-disable-line react-hooks/exhaustive-deps
  const aplicarParches = (parches = []) => {
    if (!parches.length) return;
    setDatos((prev) => ({ ...prev, participantes: prev.participantes.map((x) => { const pa = parches.filter((q) => q.id === x.id); return pa.length ? Object.assign({ ...x }, ...pa.map(({ id, ...r }) => r)) : x; }) }));
  };
  // Tras cada acción se avisa a los demás qué partes cambiaron. Si solo cambiaron fichas y todas van como
  // parche en el aviso, los demás las aplican sin volver a descargar nada (menos tráfico con Supabase).
  const hacer = async (fn) => {
    const ctx = { partes: new Set(), parches: [], escrP: 0 };
    toca.current.add(ctx);
    try { await fn(); } catch (e) { setAviso(e.message); } finally { toca.current.delete(ctx); }
    const partes = [...ctx.partes].join('');
    if (!partes) return;
    const parches = ctx.parches;
    // Completo = el aviso lleva todos los cambios (no hace falta volver a leer). Borrar o expulsar no lleva ninguno: se relee.
    const completo = partes === 'p' && parches.length > 0 && parches.length === ctx.escrP && parches.length <= 12;
    canal.current?.avisar({ partes: completo ? '' : partes, parches: parches.slice(0, 12) });
    if (completo) aplicarParches(parches); else programar(partes);
  };
  const actualizarParticipanteLocal = (id, patch) => aplicarParches([{ id, ...patch }]);

  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    return () => { html.style.overflow = prev; };
  }, []);

  useEffect(() => { api.miUid().then(setUid); }, [api]);
  useEffect(() => {
    if (!uid) return undefined;
    recargar();
    canal.current = api.suscribir(mesaId, {
      onCambio: (aviso) => {
        // Una señal («¡miren aquí!»): solo se muestra, no cambia nada guardado
        if (aviso?.senal) { if (senalValida(aviso.senal)) emitir('senalMesa', aviso.senal); return; }
        // DM IA: el texto en vivo y quién está hablando solo se muestran, no se guardan ni hacen releer nada
        if (aviso?.ia) { emitir('iaVivo', aviso.ia); return; }
        if (aviso?.iaReintentar) { emitir('iaReintentar'); return; }
        if (aviso?.iaHabla) { emitir('iaHabla', aviso.iaHabla); return; }
        aplicarParches(aviso?.parches); if (aviso?.partes !== '') programar(aviso?.partes || 'mpes');
      },
      onPresencia: setPresentes,
      yo: { uid, nombre: publico?.nombre || 'DM' },
    });
    // Por si se perdió algún aviso: cada minuto la mesa, las fichas y solo los eventos nuevos (el mapa solo si
    // cambió su versión); los secretos de los NPD los lee el DM
    const respaldo = setInterval(() => { if (document.visibilityState === 'visible') recargar(ref.current.mesa?.dm_id === uid ? 'mpse' : 'mpe'); }, 60000);
    return () => { canal.current?.salir(); clearInterval(respaldo); clearTimeout(espera.current); };
  }, [uid]); // eslint-disable-line react-hooks/exhaustive-deps

  // Alguien conectado que aún no figura en la mesa (acaba de unirse): se releen las fichas enseguida, sin esperar
  // al respaldo de cada minuto (el modo narrativo necesita saber cuántos jugadores hay para empezar)
  const sinFicha = presentes.filter((x) => x?.uid && x.uid !== mesa?.dm_id && !participantes.some((p) => p.user_id === x.uid)).map((x) => x.uid).sort().join(',');
  useEffect(() => { if (sinFicha && cargado) programar('p'); }, [sinFicha]); // eslint-disable-line react-hooks/exhaustive-deps

  // La dirección muestra el código de la mesa: se puede compartir y al recargar se vuelve a ella
  useEffect(() => {
    if (!mesa?.codigo) return undefined;
    const u = new URL(window.location.href); u.searchParams.set('mesa', mesa.codigo);
    window.history.replaceState(window.history.state, '', u);
    return () => { const v = new URL(window.location.href); v.searchParams.delete('mesa'); window.history.replaceState(window.history.state, '', v); };
  }, [mesa?.codigo]);
  // Mesas viejas sin mapa táctico: el DM lo crea vacío (ya no hay modo por zonas)
  useEffect(() => {
    if (esDm && mesa && !mesa.estado?.tactico) hacer(() => api.cambiarMesa(mesaId, { ...estado, vista: 'tactico', tactico: tacticoVacio() }));
  }, [esDm, !!mesa]); // eslint-disable-line react-hooks/exhaustive-deps

  // El modo mazo del jugador se monta en su panel (que no se desmonta al cerrarlo)
  useEffect(() => {
    onSlot?.(cargado && mesa && !esDm ? slotRef.current : null);
    return () => onSlot?.(null);
  }, [cargado, !!mesa, esDm]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- Del modo mazo a la mesa: PG, CA, estados (con espera) y tiradas
  const pendiente = useRef(null);
  const tPub = useRef(0);
  useEffect(() => escuchar('publicar', (dyn) => {
    pendiente.current = { ...(pendiente.current || {}), ...dyn };
    clearTimeout(tPub.current);
    tPub.current = setTimeout(() => {
      const mio = ref.current.participantes.find((p) => p.tipo === 'pj' && p.user_id === uid);
      if (!mio || !pendiente.current) return;
      const fijo = Object.fromEntries(Object.entries(publico || {}).filter(([k, v]) => !(k === 'arte' && !v)));
      const nuevo = { ...mio.datos, ...fijo, ...pendiente.current };
      pendiente.current = null;
      if (JSON.stringify(nuevo) === JSON.stringify(mio.datos)) return;
      hacer(() => api.cambiarParticipante(mio.id, { datos: nuevo }));
    }, 700);
  }), [uid, publico]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => escuchar('avisoMesa', (texto) => texto && setAviso(texto)), []); // avisos del mazo que deben verse en la mesa
  useEffect(() => escuchar('reporte', (texto) => {
    const mio = ref.current.participantes.find((p) => p.tipo === 'pj' && p.user_id === uid);
    hacer(() => api.evento(mesaId, { tipo: 'nota', texto: `${mio?.datos?.nombre || 'Alguien'} ${texto}` }));
  }), [uid]); // eslint-disable-line react-hooks/exhaustive-deps
  // Acciones de cualquiera desde el mazo (Esquivar, Esconderse…): gastan tu acción del turno y se anotan
  useEffect(() => escuchar('gastarEcon', ({ que = 'a', texto = '' } = {}) => {
    const mio = ref.current.participantes.find((p) => p.tipo === 'pj' && p.user_id === uid);
    if (!mio) return;
    const datos = { ...mio.datos, econ: { ...econDe(mio, ref.current.mesa?.estado), [que]: 1 } };
    actualizarParticipanteLocal(mio.id, { datos });
    hacer(() => api.cambiarParticipante(mio.id, { datos }));
    if (texto) hacer(() => api.evento(mesaId, { tipo: 'nota', texto: `${mio.datos?.nombre || 'Alguien'} ${texto}` }));
  }), [uid]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => escuchar('tirada', (t) => {
    const mio = ref.current.participantes.find((p) => p.tipo === 'pj' && p.user_id === uid);
    const { texto, oculta, ataque, iniciativa, res } = typeof t === 'string' ? { texto: t, oculta: false } : t;
    // Iniciativa que pidió el DM: el jugador la tira con su mazo y queda en el orden de turnos
    const est = { ...ESTADO_INICIAL, ...(ref.current.mesa?.estado || {}) };
    if (iniciativa != null && mio && est.modo === 'combate' && mio.iniciativa == null) {
      actualizarParticipanteLocal(mio.id, { iniciativa });
      hacer(async () => {
        await api.cambiarParticipante(mio.id, { iniciativa });
        await api.evento(mesaId, { tipo: 'turno', texto: `${mio.datos?.nombre} tira iniciativa: ${iniciativa}.` });
      });
      return;
    }
    // Curación a un jugador: le llega directo a su mazo (no hace falta el DM)
    if (ataque?.cura && ataque.fase === 'dano') {
      const t = ref.current.participantes.find((p) => p.id === ataque.objetivoId);
      if (t?.tipo === 'pj' && !t.datos?.prueba) hacer(() => api.evento(mesaId, { tipo: 'orden', texto: `${mio?.datos?.nombre || 'Alguien'} cura ${ataque.total} PG a ${t.datos?.nombre}.`, datos: { objetivo: t.id, cura: ataque.total } }));
    }
    hacer(() => api.evento(mesaId, { tipo: 'tirada', texto: `${mio?.datos?.nombre || 'Alguien'} · ${texto}`, visibilidad: oculta ? 'dm' : 'todos', datos: { ...(ataque ? { ataque: { ...ataque, deId: mio?.id, de: mio?.datos?.nombre || '' } } : {}), ...(res ? { tiro: { ...res, deId: mio?.id, de: mio?.datos?.nombre || '' } } : {}) } }));
  }), [uid]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- De la mesa al modo mazo: órdenes del DM sobre mi personaje (cada una una sola vez)
  useEffect(() => {
    if (!yo || !cargado) return;
    const k = `zazu_mesa_orden_${mesaId}_${uid}`;
    const ordenes = eventos.filter((e) => e.tipo === 'orden' && e.datos?.objetivo === yo.id);
    let ultimo = Number(localStorage.getItem(k));
    if (!localStorage.getItem(k)) { ultimo = Math.max(0, ...ordenes.map((e) => e.id)); localStorage.setItem(k, String(ultimo)); return; }
    ordenes.filter((e) => e.id > ultimo).forEach((e) => { emitir('orden', e.datos); ultimo = Math.max(ultimo, e.id); });
    localStorage.setItem(k, String(ultimo));
  }, [eventos, yo?.id, cargado]); // eslint-disable-line react-hooks/exhaustive-deps

  // Arte del personaje: si solo está en este navegador, se sube una vez para que la mesa lo vea
  const arteSubido = useRef(false);
  useEffect(() => {
    if (!yo || arteSubido.current || yo.datos?.arte || !/^data:image/.test(arteLocal || '')) return;
    arteSubido.current = true;
    api.subirArte(arteLocal, `${mesaId}-${yo.id}`).then((url) => url && hacer(() => api.cambiarParticipante(yo.id, { datos: { ...ref.current.participantes.find((p) => p.id === yo.id)?.datos, arte: url } }))).catch(() => {});
  }, [yo?.id, arteLocal]); // eslint-disable-line react-hooks/exhaustive-deps

  // Avisos para el DM: ataques de oportunidad provocados y Carta X
  const ultimoMov = useRef(null);
  useEffect(() => {
    if (!esDm) return;
    const ult = eventos.filter((e) => e.tipo === 'movimiento' && e.datos?.oaNpd?.length).at(-1);
    if (ultimoMov.current === null) { ultimoMov.current = ult?.id || 0; return; }
    if (ult && ult.id > ultimoMov.current) { ultimoMov.current = ult.id; setAviso(`Reacción: ${ult.texto}`); }
  }, [eventos, esDm]); // eslint-disable-line react-hooks/exhaustive-deps
  const ultimaX = useRef(null);
  useEffect(() => {
    if (!esDm) return;
    const x = eventos.filter((e) => e.tipo === 'cartax').at(-1);
    if (ultimaX.current === null) { ultimaX.current = x?.id || 0; return; }
    if (x && x.id > ultimaX.current) { ultimaX.current = x.id; setAlertaX(true); }
  }, [eventos, esDm]);

  // ---------- Derivados
  const orden = ordenIniciativa(participantes);
  const turno = participantes.find((p) => p.id === estado.turno) || null;
  const turnoIds = new Set(turno ? participantes.filter((p) => p.id === turno.id || (turno.grupo && p.grupo === turno.grupo)).map((p) => p.id) : []);
  // Para el motor del modo narrativo: también el turno de una criatura oculta (el mapa del jugador no la muestra)
  const turnoDm = participantesDm.find((p) => p.id === estado.turno) || null;
  const turnoIdsDm = new Set(turnoDm ? participantesDm.filter((p) => p.id === turnoDm.id || (turnoDm.grupo && p.grupo === turnoDm.grupo)).map((p) => p.id) : []);
  const flanqueados = useMemo(() => (estado.flanqueo ? flanqueadosT(participantes) : new Set()), [participantes, estado.flanqueo]);
  const marcados = participantes.filter((p) => marc.includes(p.id));
  const miTurnoAhora = !!(yo && turnoIds.has(yo.id));
  // Carteles de RPG en grande: «¡Tu turno!», «¡Combate!», «Fin del combate»
  const [cartel, setCartel] = useState(null);
  const lanzarCartel = (t, tono = '') => { const id = Date.now(); setCartel({ t, tono, id }); setTimeout(() => setCartel((c) => (c?.id === id ? null : c)), 1800); };
  useEffect(() => { if (miTurnoAhora) lanzarCartel('¡Tu turno!'); }, [miTurnoAhora]);
  const combatePrevio = useRef(combate);
  useEffect(() => {
    if (combate && !combatePrevio.current) lanzarCartel('¡Combate!', 'rojo');
    else if (!combate && combatePrevio.current) { lanzarCartel('Fin del combate', 'calma'); const fin = finalDeCombate(participantes); if (fin) golpeMusica(fin); }
    combatePrevio.current = combate;
  }, [combate]);
  // Música y ambiente (en el equipo de cada uno): el lugar donde está el grupo, la hora, el combate y lo que elija el DM
  const tnMusica = yo?.pos?.tn || participantes.find((p) => p.tipo === 'pj' && p.pos?.tn)?.pos.tn || estado.tactico?.niveles?.[0]?.id || '';
  const nivelMusica = estado.tactico?.niveles?.find((l) => l.id === tnMusica) || null;
  const temaAhora = temaMusica({ estado, participantes, nivel: nivelMusica, secretos });
  const tronoVisto = useRef(new Set());
  useEffect(() => {
    // Al llegar a un lugar con trono suenan las trompetas antes de la marcha (una vez por lugar)
    if (temaAhora && !combate && tieneTrono(nivelMusica) && !tronoVisto.current.has(tnMusica)) { tronoVisto.current.add(tnMusica); golpeMusica('trono'); }
    ponerMusica(temaAhora);
  }, [temaAhora, tnMusica]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => pararMusica(), []);
  // El turno de la guarida trae su retumbo
  const claveGuarida = combate && turno && esGuarida(turno) ? `${estado.ronda}:${turno.id}` : '';
  useEffect(() => { if (claveGuarida) golpeMusica('guarida'); }, [claveGuarida]);
  // Sonidos de 8 bits: te toca, una tirada nueva, alguien cae, una misión cumplida
  useEffect(() => { if (miTurnoAhora) sonar('turno'); }, [miTurnoAhora]);
  const ultEvSonido = useRef(null);
  useEffect(() => {
    const ult = eventos.at(-1)?.id || 0;
    if (ultEvSonido.current == null) { ultEvSonido.current = ult; return; }
    const nuevos = eventos.filter((e) => e.id > ultEvSonido.current);
    ultEvSonido.current = Math.max(ultEvSonido.current, ult);
    if (!nuevos.length) return;
    const t = nuevos.map((e) => e.texto || '').join(' ');
    // 20 o 1 natural en un ataque: su golpe de música (uno, aunque lleguen varios juntos)
    const [gm] = golpesDeEventos(nuevos); if (gm) golpeMusica(gm);
    if (/Misión cumplida|subir a nivel/i.test(t)) sonar('nivel');
    else if (/muere|tres fallos/i.test(t)) sonar('muerte');
    else if (/cr[ií]tico/i.test(t)) sonar('critico');
    else if (/\bcae\b|impacta|de daño/i.test(t)) { sonar('ataque'); setTimeout(() => sonar('golpe'), 90); }
    else if (/\bfalla\b|no impacta/i.test(t)) { sonar('ataque'); setTimeout(() => sonar('fallo'), 90); }
    else if (/abre la puerta|cierra la puerta|puerta/i.test(t) && nuevos.some((e) => e.tipo === 'puerta')) sonar('puerta');
    else if (nuevos.some((e) => e.tipo === 'tirada')) sonar('dado');
  }, [eventos]);
  const turnoPrevio = useRef(false);
  useEffect(() => { if (miTurnoAhora && !turnoPrevio.current) emitir('turno', true); turnoPrevio.current = miTurnoAhora; }, [miTurnoAhora, estado.ronda]);
  const elegido = participantes.find((p) => p.id === sel) || null;
  const puedeMover = (p) => esDm || (yo && p.id === yo.id);

  const onElegir = (p, e) => {
    if (esDm && (e?.ctrlKey || e?.metaKey || e?.shiftKey)) { setMarc((m) => (m.includes(p.id) ? m.filter((x) => x !== p.id) : [...m, p.id])); setSel(p.id); return; }
    setSel(p.id); setMarc([p.id]);
  };
  const velocidadDe = (p) => (p.tipo === 'pj' ? (Number(p.datos?.velocidad) || 30) + (Number(p.datos?.velExtra) || 0) : Number(secretos[p.id]?.vel) || 30); // velExtra: conjuros sobre el PJ

  // ---------- Mover en el mapa: en combate se cuenta el movimiento del turno, las rutas respetan muros y
  // puertas y se avisan los ataques de oportunidad
  const nivelDe = (tn) => estado.tactico?.niveles?.find((l) => l.id === tn) || null;
  const presupuesto = (p, volando = false) => {
    const v = velocidadEfectiva(p, velocidadDe(p), volando);
    return { ...v, velocidad: v.pies, ...movimientoDelTurno(p, estado) };
  };
  const enCombateT = (p) => combate && tienePosT(p);
  // Lo que cuesta empezar a moverse: bajar de un mueble o salir de debajo (+5 pies, el doble de una casilla) y
  // levantarse si está derribado (la mitad de su velocidad). Solo cuenta en combate.
  // Derribado: por defecto se levanta y camina; con «arrastrarse» sigue en el suelo (cada casilla cuesta el doble)
  const costeSalida = (p, volando = false, arrastrarse = false) => {
    if (!enCombateT(p)) return { pies: 0, notas: [] };
    const notas = []; let pies = 0;
    if (p.datos?.postura === 'encima' && !volando) { pies += 5; notas.push('baja del mueble'); }
    if (p.datos?.postura === 'debajo') { pies += 5; notas.push('sale de debajo del mueble'); }
    if ((p.datos?.condiciones || []).includes('derribado') && !volando && !arrastrarse) { const m = Math.floor((velocidadDe(p) || 30) / 2); pies += m; notas.push(`se levanta (${m} pies)`); }
    return { pies, notas };
  };
  const rutasSalida = (p, hasta, tn, { destrabarse = false, volando = false, arrastrarse = false } = {}) => {
    const levanta = enCombateT(p) && !volando && !arrastrarse && (p.datos?.condiciones || []).includes('derribado');
    const quien = levanta ? { ...p, datos: { ...p.datos, condiciones: p.datos.condiciones.filter((c) => c !== 'derribado') } } : p;
    const ops = rutasT({ nv: nivelDe(tn), p: quien, hasta, participantes, destrabarse, volando });
    const c = costeSalida(p, volando, arrastrarse);
    return c.pies ? ops.map((o) => (o.magia ? o : { ...o, pies: o.pies + c.pies, salida: c.notas, levanta })) : ops.map((o) => ({ ...o, levanta }));
  };
  const planear = (p, x, y, tn) => {
    if (!tienePosT(p) || p.pos.tn !== tn || (p.pos.tx === x && p.pos.ty === y)) return null;
    const op = rutasSalida(p, { x, y }, tn)[0];
    if (!op) return { bloqueado: true };
    if (!enCombateT(p)) return { ...op, alcanza: 'si' };
    const b = presupuesto(p);
    return { ...op, alcanza: alcanzaT(op.pies, b), resto: (b.corrio ? b.velocidad * 2 : b.velocidad) - b.usado };
  };
  // Al llegar a la casilla de un mueble ocupada, se sube o se mete debajo para compartirla
  const conPostura = (p, tx, ty, tn) => {
    const postura = compartirCasilla(nivelDe(tn), p, tx, ty, participantes) || '';
    return (p.datos?.postura || '') === postura ? p.datos : { ...p.datos, postura };
  };
  const moverFicha = (id, tx, ty, tn, nota = '') => {
    const nv = nivelDe(tn);
    if (!transitable(nv, tx, ty)) { setAviso('Ahí no se puede: muro, puerta cerrada, ventana o un mueble que bloquea el paso.'); return; }
    const p = participantes.find((x) => x.id === id);
    if (!p || !puedeMover(p)) return;
    // Agarrado, apresado, paralizado, aturdido, inconsciente o caído: velocidad 0 (el DM puede moverlo igual)
    const inmovil = (p.datos?.condiciones || []).map((c) => CONDICIONES.find((x) => x.id === c)).find((c) => c?.vel0) || (p.datos?.caido ? { nombre: 'Caído' } : null);
    if (inmovil && !esDm && tienePosT(p)) { setAviso(`${p.datos?.nombre} está ${inmovil.nombre.toLowerCase()}: su velocidad es 0 y no puede moverse.`); return; }
    const mismo = tienePosT(p) && p.pos.tn === tn;
    // Un jugador no termina su movimiento sobre una barra, cajas o un barril: se sube con la acción del mueble
    const mueble = !esDm && !nota ? muebleQueImpide(nv, tx, ty) : null;
    if (mueble && !(mismo && p.pos.tx === tx && p.pos.ty === ty)) {
      setAviso(mueble.encima || mueble.debajo
        ? `No puedes quedarte en ${mueble.nombre.toLowerCase()} así: ponte al lado, toca el mueble con clic derecho (o mantén pulsado) y elige «${mueble.encima ? 'Subirse encima' : 'Meterse debajo'}».`
        : `${mueble.nombre}: se puede saltar por encima, pero no quedarse en su casilla.`);
      return;
    }
    const datos0 = conPostura(p, tx, ty, tn);
    // Fuera de combate, quien estaba derribado se levanta al moverse
    const nuevosDatos = !enCombateT(p) && (datos0.condiciones || []).includes('derribado') ? { ...datos0, condiciones: datos0.condiciones.filter((c) => c !== 'derribado') } : datos0;
    if (nota || !mismo) { // escalera o primera vez en el mapa
      actualizarParticipanteLocal(id, { pos: { ...p.pos, tx, ty, tn }, datos: nuevosDatos });
      hacer(async () => {
        await api.cambiarParticipante(id, { pos: { ...p.pos, tx, ty, tn }, datos: nuevosDatos });
        if (nota) await api.evento(mesaId, { tipo: 'movimiento', texto: `${p.datos?.nombre} ${nota}.`, visibilidad: p.oculto ? 'dm' : 'todos' });
      });
      return;
    }
    const opciones = rutasT({ nv, p, hasta: { x: tx, y: ty }, participantes });
    if (!opciones.length || opciones[0].magia) {
      if (!esDm) { setAviso('No hay paso libre hasta esa casilla (muros, puertas cerradas, muebles o enemigos en medio).'); return; }
      actualizarParticipanteLocal(id, { pos: { ...p.pos, tx, ty, tn }, datos: nuevosDatos });
      hacer(() => api.cambiarParticipante(id, { pos: { ...p.pos, tx, ty, tn }, datos: nuevosDatos }));
      return;
    }
    if (!enCombateT(p)) {
      const op = opciones[0];
      revisarTrampas(p, (op.camino || []).slice(1), tn);
      actualizarParticipanteLocal(id, { pos: { ...p.pos, tx, ty, tn }, datos: nuevosDatos });
      hacer(async () => {
        await api.cambiarParticipante(id, { pos: { ...p.pos, tx, ty, tn }, datos: nuevosDatos });
        await api.evento(mesaId, { tipo: 'movimiento', texto: `${p.datos?.nombre} se mueve ${op.pies} pies.`, visibilidad: p.oculto ? 'dm' : 'todos' });
      });
      return;
    }
    setRuta({ p, hasta: { tx, ty, tn }, opciones: rutasSalida(p, { x: tx, y: ty }, tn), destrabarse: false, volando: false, arrastrarse: false });
  };
  // Subirse encima o meterse debajo de un mueble: desde el lado (cuesta 10 pies en combate) o, si ya está ahí,
  // cambiar de arriba a abajo. Para bajar al suelo se mueve a una casilla de al lado.
  const subirAMueble = (p, postura, nombreObj, x, y, tn) => {
    if (!p || !tienePosT(p)) return;
    const enCasilla = x == null || (p.pos.tn === tn && p.pos.tx === x && p.pos.ty === y);
    const nombre = nombreObj.toLowerCase();
    if (enCasilla) {
      if ((p.datos?.postura || '') === postura) { setAviso(`Para bajar de ${nombre}, mueve la ficha a una casilla de al lado.`); return; }
      accionEnMapa(p, postura === 'encima' ? `${p.datos?.nombre} se sube encima de ${nombre}.` : `${p.datos?.nombre} se mete debajo de ${nombre}.`, postura === 'encima' ? `Se sube a ${nombre}` : `Debajo de ${nombre}`, { postura });
      return;
    }
    const otros = participantes.filter((o) => o.id !== p.id && tienePosT(o) && o.pos.tn === tn && o.pos.tx === x && o.pos.ty === y);
    if (tamanoCasillas(p) > 1) { setAviso(`${p.datos?.nombre} es demasiado grande para ${nombre}.`); return; }
    if (otros.some((o) => (o.datos?.postura || '') === postura || tamanoCasillas(o) > 1)) { setAviso(`Ya hay alguien ${postura === 'encima' ? 'encima de' : 'debajo de'} ${nombre}.`); return; }
    const inmovil = (p.datos?.condiciones || []).map((c) => CONDICIONES.find((k) => k.id === c)).find((c) => c?.vel0) || (p.datos?.caido ? { nombre: 'Caído' } : null);
    if (inmovil && !esDm) { setAviso(`${p.datos?.nombre} está ${inmovil.nombre.toLowerCase()}: no puede moverse.`); return; }
    let pos = { ...p.pos, tx: x, ty: y, tn };
    if (enCombateT(p)) {
      const b = presupuesto(p);
      const usado = b.usado + 10; // subir o meterse cuesta el doble: 10 pies
      if (alcanzaT(10, b) === 'no' && !esDm) { setAviso(`A ${p.datos?.nombre} no le queda movimiento para ${postura === 'encima' ? 'subirse' : 'meterse debajo'} (cuesta 10 pies).`); return; }
      pos = { ...pos, mk: claveTurno(estado), mu: usado, mc: b.corrio };
    }
    const texto = postura === 'encima' ? `${p.datos?.nombre} se sube encima de ${nombre}.` : `${p.datos?.nombre} se mete debajo de ${nombre}.`;
    const datos = { ...p.datos, postura, accion: { texto: postura === 'encima' ? `Se sube a ${nombre}` : `Debajo de ${nombre}`, at: Date.now() } };
    revisarTrampas(p, [[x, y]], tn);
    actualizarParticipanteLocal(p.id, { pos, datos });
    hacer(async () => {
      await api.cambiarParticipante(p.id, { pos, datos });
      await api.evento(mesaId, { tipo: 'movimiento', texto, visibilidad: p.oculto ? 'dm' : 'todos' });
    });
  };
  const recalcularT = (cambio) => setRuta((r) => {
    const x = { ...r, ...cambio };
    return { ...x, opciones: rutasSalida(x.p, { x: x.hasta.tx, y: x.hasta.ty }, x.hasta.tn, { destrabarse: x.destrabarse, volando: x.volando, arrastrarse: x.arrastrarse }) };
  });
  const confirmarRutaT = (op) => {
    const { p, hasta, destrabarse, volando } = ruta;
    if (!volando && !op.magia) revisarTrampas(p, (op.camino || []).slice(1), hasta.tn);
    setRuta(null);
    const b = presupuesto(p, volando);
    const alc = op.magia ? 'si' : alcanzaT(op.pies, b);
    const corre = !op.magia && alc === 'corriendo';
    // Economía: Destrabarse y Correr gastan la acción (o la adicional con Acción Astuta)
    const ec = econDe(p, estado);
    const econ = { ...ec };
    if (combate) {
      if (destrabarse === 'a') econ.a = 1;
      if (destrabarse === 'b') econ.b = 1;
      if (corre && !b.corrio) { if (!econ.a) econ.a = 1; else econ.b = 1; }
    }
    const forzado = alc === 'no';
    const usado = b.usado + (op.magia ? 0 : op.pies);
    const como = op.magia ? ' (teletransporte)' : corre ? ' corriendo (usa su acción)' : '';
    const texto = `${p.datos?.nombre}${op.salida?.length ? ` ${op.salida.join(' y ')} y` : ''} ${volando ? 'vuela' : 'avanza'} ${op.pies} pies${como}${destrabarse ? ` tras destrabarse${destrabarse === 'b' ? ' (acción adicional)' : ''}` : ''}${forzado ? ' (más de su velocidad, lo permite el DM)' : ''}${op.ataques.length ? ` · provoca ataque de oportunidad de ${op.ataques.join(', ')}` : ''}.`;
    const atacantes = participantes.filter((x) => (op.atacantes || []).includes(x.id));
    const levanta = !!op.levanta && !op.magia;
    const base = conPostura(p, hasta.tx, hasta.ty, hasta.tn);
    const nuevosDatos = { ...base, ...(levanta ? { condiciones: (base.condiciones || []).filter((c) => c !== 'derribado') } : {}), ...(combate && JSON.stringify(econ) !== JSON.stringify(ec) ? { econ } : {}) };
    const pos = { ...p.pos, tx: hasta.tx, ty: hasta.ty, tn: hasta.tn, mk: claveTurno(estado), mu: usado, mc: b.corrio || corre };
    actualizarParticipanteLocal(p.id, { pos, datos: nuevosDatos });
    hacer(async () => {
      await api.cambiarParticipante(p.id, { pos, datos: nuevosDatos });
      await api.evento(mesaId, { tipo: 'movimiento', texto, visibilidad: p.oculto ? 'dm' : 'todos', datos: { oaNpd: atacantes.filter((x) => x.tipo === 'npd').map((x) => x.id) } });
      await Promise.all((atacantes.filter((a) => a.tipo === 'pj')).map((x) => api.evento(mesaId, { tipo: 'orden', texto: `${x.datos?.nombre} puede atacar a ${p.datos?.nombre} al pasar.`, datos: { objetivo: x.id, oportunidad: { de: p.datos?.nombre, deId: p.id } } })));
    });
  };
  useEffect(() => { if (esDm) api.plantillas().then(setPlantillas).catch(() => {}); }, [esDm]); // eslint-disable-line react-hooks/exhaustive-deps
  // Campañas públicas de otros DM (modo creativo)
  const [publicas, setPublicas] = useState([]);
  useEffect(() => { if (esDm) api.campanasPublicas?.().then(setPublicas).catch(() => {}); }, [esDm]); // eslint-disable-line react-hooks/exhaustive-deps
  const campanasExtra = useMemo(() => [
    ...plantillas.filter((t) => t.tipo === 'campana' && t.datos?.escenas).map((t) => ({ ...t.datos, _plantilla: t.id, _publica: !!t.publica, _grupo: 'Mis campañas' })),
    ...publicas.filter((t) => t.datos?.escenas).map((t) => ({ ...t.datos, id: `pub-${t.id}`, subtitulo: `${t.datos.subtitulo || 'Campaña de la comunidad'}${t.autor ? ` · de ${t.autor}` : ''}`, _grupo: 'Públicas de otros DM' })),
  ], [plantillas, publicas]);
  // Modo creativo: la mesa se creó para preparar una campaña; se arranca una en blanco y se abre el editor
  useEffect(() => {
    if (!esDm || !mesa) return;
    let titulo = null;
    try { titulo = localStorage.getItem(`zazu_creativo_${mesaId}`); } catch { /* sin almacenamiento */ }
    if (!titulo) return;
    try { localStorage.removeItem(`zazu_creativo_${mesaId}`); } catch { /* sin almacenamiento */ }
    acc.nuevaCampana(titulo);
    setDer('mapa');
  }, [esDm, !!mesa]); // eslint-disable-line react-hooks/exhaustive-deps

  // Demo de la mesa táctica (cuentas sin la mesa liberada): 30 minutos con un escenario fijo; al terminar, la base no
  // deja seguir y el DM cierra la mesa. Las partidas narrativas no son demo.
  const demoHasta = estado.demo?.hasta ? Date.parse(estado.demo.hasta) : 0;
  const [ahoraDemo, setAhoraDemo] = useState(() => Date.now());
  useEffect(() => {
    if (!demoHasta) return undefined;
    const t = setInterval(() => setAhoraDemo(Date.now()), 15000);
    return () => clearInterval(t);
  }, [demoHasta]);
  const demoQueda = demoHasta ? Math.max(0, demoHasta - ahoraDemo) : null;
  useEffect(() => {
    if (!esDm || !demoHasta || !cargado) return undefined;
    // Después del modo creativo (que arma su campaña en blanco): si no hay campaña, se carga la de la demo
    const t = setTimeout(() => { if (!ref.current.mesa?.estado?.campana && CAMPANAS[0]) acc.cargarCampana(CAMPANAS[0]); }, 1500);
    return () => clearTimeout(t);
  }, [esDm, demoHasta, cargado]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (esDm && demoHasta && demoQueda === 0 && mesa?.activa) hacer(() => api.cerrarMesa(mesaId));
  }, [demoQueda === 0]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- Acciones del DM
  // Concentración de un NPC que recibe daño: salvación de CON (CD 10 o la mitad del daño); si falla o cae, la pierde
  // y se va el área que la necesitaba. Devuelve lo que cambia en sus datos y el texto para la crónica.
  const concTrasDano = (p, s, dano) => {
    if (!p.datos?.conc || !(dano > 0)) return { patch: {}, texto: '' };
    const mod = Number(s.salv?.CON ?? s.mods?.CON ?? 0) || 0;
    const r = salvarConcentracion({ dano, mod, d20: tirarD20().usado, pg: s.pg });
    const nom = p.datos?.nombre; const conj = p.datos.conc;
    if (r.ok) return { patch: {}, texto: `${nom} mantiene la concentración en ${conj}: CON ${r.total} contra CD ${r.cd}.` };
    return {
      patch: { conc: null, ...(p.datos?.apunta?.conc ? { apunta: null } : {}) },
      texto: r.cae ? `${nom} cae y pierde la concentración en ${conj}.` : `${nom} pierde la concentración en ${conj}: CON ${r.total} contra CD ${r.cd}.`,
    };
  };
  const sinGuarida = participantes.filter((p) => !esGuarida(p)); // la guarida juega en la iniciativa, no en el mapa
  const acc = {
    // El NPC se concentra en un conjuro (si ya estaba en otro, ese termina y su área se va)
    concentrarNpd: (p, conj) => hacer(async () => {
      const q = ref.current.participantes.find((x) => x.id === p.id) || p;
      const antes = q.datos?.conc;
      const apunta = antes && antes !== conj && q.datos?.apunta?.conc && q.datos.apunta.carta === antes ? null : q.datos?.apunta;
      await api.cambiarParticipante(q.id, { datos: { ...q.datos, conc: conj, apunta } });
      await api.evento(mesaId, { tipo: 'nota', texto: `${q.datos?.nombre} se concentra en ${conj}${antes && antes !== conj ? ` (deja ${antes})` : ''}.`, visibilidad: q.oculto ? 'dm' : 'todos' });
    }),
    cambiarEstado: (patch) => hacer(() => api.cambiarMesa(mesaId, { ...estado, ...patch })),
    // DM automático: la app conduce la mesa desde este navegador (el del DM)
    // Tope de jugadores (2 a 8): lo revisa Supabase al entrar a la mesa; los que ya están no salen
    // Música para toda la mesa: '' automática, 'off' sin música o un tema fijo (fuera de combate)
    cambiarMusica: (v) => hacer(() => api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, musica: v || null })),
    cambiarMusicaCombate: (v) => hacer(() => api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, musicaCombate: v || null })),
    // Marca en el mapa hacia dónde seguir ({ tn, x, y, texto }) o null para quitarla
    ponerDestino: (d) => hacer(() => api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, destino: d || null })),
    cambiarTope: (n) => hacer(() => api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, tope: Math.max(2, Math.min(8, Number(n) || 6)) })),
    // Taller del modo creativo: prueba con el grupo (3 jugadores, 2 horas). Al terminar, un cambio de la mesa hace que la
    // base vuelva a 1 jugador y retire a los que entraron para la prueba
    probarConGrupo: () => hacer(() => api.probarConGrupo(mesaId)),
    cerrarPrueba: () => hacer(() => api.cerrarPrueba(mesaId, { ...ref.current.mesa.estado })),
    modoAutoDm: (on) => hacer(async () => {
      await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, autoDm: !!on, ...(on && !ref.current.mesa.estado.motor ? { motor: { hechos: [] } } : {}) });
      await api.evento(mesaId, { tipo: 'nota', texto: on ? 'El DM automático toma la mesa: él mueve a los enemigos, resuelve las tiradas y cuenta la historia.' : 'El DM vuelve a llevar la mesa a mano.', datos: { narra: true } });
    }),
    // Acciones de la guarida de la escena; en pleno combate, la guarida entra (o sale) de la iniciativa al momento
    ponerGuarida: (g) => hacer(async () => {
      await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, guarida: g });
      const ya = ref.current.participantes.find(esGuarida);
      const vale = g?.activa && g.acciones?.length;
      if (combate && vale && !ya) {
        const n = (await api.agregarNpd(mesaId, [fichaGuarida(g)]))?.[0];
        if (n) await api.cambiarParticipante(n.id, { iniciativa: INICIATIVA_GUARIDA });
        await api.evento(mesaId, { tipo: 'nota', texto: `La guarida entra en la iniciativa (${INICIATIVA_GUARIDA}).`, visibilidad: 'dm' });
      } else if (ya && !vale) await api.borrarParticipante(ya.id);
      else if (ya && g?.nombre) await api.cambiarParticipante(ya.id, { datos: { ...ya.datos, nombre: `Guarida: ${g.nombre}` } });
    }),
    // Usos de un NPC (legendarias, recargas, conjuros por día), guardados en la mesa
    usosDe: (id) => (estado.usosNpd || {})[id] || {},
    cambiarUsos: (id, f) => {
      const e = ref.current.mesa.estado; const todos = e.usosNpd || {};
      const nuevo = typeof f === 'function' ? f(todos[id] || {}) : { ...(todos[id] || {}), ...f };
      return hacer(() => api.cambiarMesa(mesaId, { ...e, usosNpd: { ...todos, [id]: nuevo } }));
    },
    iniciarCombate: (sorprendidos, suman = null, nivel = '') => hacer(async () => {
      const tiradas = new Map();
      const textos = [];
      const nuevos = [];
      // Los jugadores de verdad tiran su iniciativa con su mazo; el DM tira por monstruos, NPD y personajes de prueba
      const esJugador = (p) => p.tipo === 'pj' && !p.datos?.prueba;
      // Solo entran los que están en esta pelea: ni los ocultos ni los que esperan en otro piso
      const entran = entranAlCombate(participantes, suman, nivel);
      const esperan = entran.filter(esJugador);
      const escrituras = [];
      for (const p of esperan) {
        nuevos.push({ ...p, iniciativa: null });
        escrituras.push(api.cambiarParticipante(p.id, { iniciativa: null }));
        escrituras.push(api.evento(mesaId, { tipo: 'orden', texto: `El DM pide iniciativa a ${p.datos?.nombre}.`, datos: { objetivo: p.id, iniciativa: true } }));
      }
      for (const p of entran.filter((x) => !esJugador(x) && !esGuarida(x))) {
        const k = p.grupo || p.id;
        if (!tiradas.has(k)) {
          const mod = p.tipo === 'pj' ? Number(p.datos?.iniMod) || 0 : Number(secretos[p.id]?.iniMod) || 0;
          const t = tirarD20(sorprendidos.has(p.id));
          tiradas.set(k, t.usado + mod);
          textos.push(`${p.datos?.grupoNombre || p.datos?.nombre} ${t.usado + mod}${sorprendidos.has(p.id) ? ' (sorprendido)' : ''}`);
        }
        nuevos.push({ ...p, iniciativa: tiradas.get(k) });
        escrituras.push(api.cambiarParticipante(p.id, { iniciativa: tiradas.get(k) }));
      }
      // Los que quedaron fuera no conservan una iniciativa vieja (no aparecen en la tira)
      const dentro = new Set(entran.map((p) => p.id));
      participantes.filter((p) => !dentro.has(p.id) && !esGuarida(p) && p.iniciativa != null).forEach((p) => escrituras.push(api.cambiarParticipante(p.id, { iniciativa: null })));
      // Todo a la vez: una escritura tras otra sumaba la demora de cada viaje a la base
      await Promise.all(escrituras);
      // Guarida: juega en la iniciativa 20 (y pierde los empates)
      const g = estado.guarida;
      let guarida = participantes.find(esGuarida);
      if (g?.activa && g.acciones?.length) {
        if (!guarida) guarida = (await api.agregarNpd(mesaId, [fichaGuarida(g)]))?.[0];
        if (guarida) { await api.cambiarParticipante(guarida.id, { iniciativa: INICIATIVA_GUARIDA }); nuevos.push({ ...guarida, iniciativa: INICIATIVA_GUARIDA }); textos.push(`la guarida ${INICIATIVA_GUARIDA}`); }
      } else if (guarida) await api.borrarParticipante(guarida.id);
      const primero = ordenIniciativa(nuevos)[0];
      // Si faltan jugadores por tirar, nadie empieza todavía: el turno se da cuando están todas las iniciativas
      await api.cambiarMesa(mesaId, { ...estado, modo: 'combate', ronda: 1, turno: esperan.length ? null : primero?.id || null, esperaIni: esperan.length > 0 });
      await api.evento(mesaId, { tipo: 'turno', texto: `¡Combate! Iniciativa: ${textos.join(' · ') || '—'}.${esperan.length ? ` Esperan su tirada: ${esperan.map((p) => p.datos?.nombre).join(', ')}.` : ''}` });
    }),
    // Si un jugador no tira, el DM puede tirar por él
    // (con ids, solo por esos: los jugadores que no están conectados)
    tirarFaltantes: (ids = null) => hacer(async () => {
      const faltan = participantes.filter((p) => p.tipo === 'pj' && p.iniciativa == null && (!ids || ids.includes(p.id)));
      if (!faltan.length) return;
      const textos = [];
      await Promise.all(faltan.map((p) => {
        const v = tirarD20().usado + (Number(p.datos?.iniMod) || 0);
        textos.push(`${p.datos?.nombre} ${v}`);
        return api.cambiarParticipante(p.id, { iniciativa: v });
      }));
      if (textos.length) await api.evento(mesaId, { tipo: 'turno', texto: `El DM tira por quienes faltaban: ${textos.join(' · ')}.` });
    }),
    terminarCombate: () => hacer(async () => {
      // Experiencia: los PX de los enemigos vencidos, para repartir entre los jugadores (el DM confirma)
      const srd = participantes.some((p) => secretos[p.id]?.srd) ? await cargarSrd() : null;
      const r = armarReparto(participantes, secretos, (p) => fichaDeSecreto(secretos[p.id], srd));
      if (r.enemigos.length && r.pjs.length) setReparto({ ...r, fuera: [], extra: '' });
      await api.cambiarMesa(mesaId, { ...estado, modo: 'exploracion', ronda: 0, turno: null, esperaIni: false });
      await Promise.all((participantes).filter((p) => p.iniciativa != null).map((p) => api.cambiarParticipante(p.id, { iniciativa: null })));
      await api.evento(mesaId, { tipo: 'turno', texto: 'Fin del combate.' });
    }),
    pasarTurno: () => hacer(() => api.pasarTurno(mesaId)),
    agregarNpd: (filas) => hacer(async () => {
      await api.agregarNpd(mesaId, filas.map((f) => ({ ...f, pos: f.pos || {} })));
      if (!filas[0].oculto) await api.evento(mesaId, { tipo: 'nota', texto: `Aparece${filas.length > 1 ? 'n' : ''} ${filas.length > 1 ? (filas[0].datos.grupoNombre ? `${filas.length} × ${filas[0].datos.grupoNombre}` : filas.map((f) => f.datos.nombre).join(', ')) : filas[0].datos.nombre}.` });
      setAviso('Toca su nombre en «Sin ubicar» y luego una casilla para ponerlo en el mapa.');
    }),
    editarSecreto: (p, patch) => hacer(async () => {
      const s = { ...(secretos[p.id] || {}), ...patch };
      await api.guardarSecreto(p.id, mesaId, s);
      await api.cambiarParticipante(p.id, { datos: { ...p.datos, salud: salud(s.pg, s.pgMax), caido: s.pg <= 0 } });
    }),
    aplicar: (ef, lista) => hacer(async () => {
      // Duraciones (solo el DM las lleva): poner la condición con su duración, o quitarla junto con su duración
      let durs = null;
      if (llevaDm && ef.cond && !ef.sinDuracion) {
        durs = ref.current.mesa?.estado?.duraciones || [];
        for (const p of lista) {
          durs = ef.cond.on
            ? ponerDuracion(quitarDuracion(durs, p.id, ef.cond.id), nuevaDuracion({ obj: p.id, cond: ef.cond.id, opcion: ef.dur?.opcion || '', aplicaId: estado.turno, clave: claveTurno(estado), salv: ef.dur?.salv }))
            : quitarDuracion(durs, p.id, ef.cond.id);
        }
        if (JSON.stringify(durs) === JSON.stringify(ref.current.mesa?.estado?.duraciones || [])) durs = null;
      }
      const nombreDe = (id) => participantes.find((x) => x.id === id)?.datos?.nombre || '';
      const efBase = ef;
      for (const p of lista) {
        // Resistencia al tipo de daño (la del PJ o la de una zona donde está, como Chilling Fog): la mitad
        const res = efBase.dano && efBase.tipo ? resisteA(p, efBase.tipo, ref.current.participantes, nivelDe) : '';
        const ef = res ? { ...efBase, dano: Math.floor(efBase.dano / 2), texto: `${p.datos?.nombre} recibe ${Math.floor(efBase.dano / 2)} de daño de ${efBase.tipo} (resistencia por ${res}: la mitad de ${efBase.dano}).` } : efBase;
        const nom = p.datos?.nombre;
        const d = ef.cond?.on && durs ? durs.find((x) => x.obj === p.id && x.cond === ef.cond.id) : null;
        const yQueda = ef.dano && ef.cond?.on ? ` y queda ${nombreCondicion(ef.cond.id).toLowerCase()}` : '';
        const texto = ef.texto && ef.dano ? ef.texto.replace(/\.$/, `${yQueda}.`) : ef.dano ? `${nom} recibe ${ef.dano} de daño${yQueda}.` : ef.cura ? `${nom} recupera ${ef.cura} PG.` : ef.texto || `${nom}: ${ef.cond.on ? 'queda' : 'ya no está'} ${nombreCondicion(ef.cond.id).toLowerCase()}${d ? ` (${textoDuracion(d, nombreDe)})` : ''}.`;
        if (p.tipo === 'pj') { await api.evento(mesaId, { tipo: 'orden', texto, datos: { objetivo: p.id, ...ef } }); continue; }
        const s = { ...(secretos[p.id] || { pg: 1, pgMax: 1 }) };
        if (ef.dano) s.pg = Math.max(0, s.pg - ef.dano);
        if (ef.cura) s.pg = Math.min(s.pgMax, s.pg + ef.cura);
        const conds = p.datos?.condiciones || [];
        const condiciones = ef.cond ? (ef.cond.on ? [...new Set([...conds, ef.cond.id])] : conds.filter((c) => c !== ef.cond.id)) : conds;
        const cc = ef.dano ? concTrasDano(p, s, ef.dano) : { patch: {}, texto: '' };
        await api.guardarSecreto(p.id, mesaId, s);
        await api.cambiarParticipante(p.id, { datos: { ...p.datos, salud: salud(s.pg, s.pgMax), caido: s.pg <= 0, condiciones, ...cc.patch } });
        if (cc.texto) await api.evento(mesaId, { tipo: 'nota', texto: cc.texto, visibilidad: p.oculto ? 'dm' : 'todos' });
        await api.evento(mesaId, { tipo: 'nota', texto: s.pg <= 0 && ef.dano ? `${texto.replace(/\.$/, '')} y cae.` : texto, visibilidad: p.oculto ? 'dm' : 'todos' });
      }
      if (durs) await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, duraciones: durs });
    }),
    atacar: ({ total, dano, de, deId, critico = false, pifia = false }, lista) => hacer(async () => {
      const marca = critico ? ' (¡20 natural!)' : pifia ? ' (1 natural)' : '';
      const quien = participantes.find((x) => x.id === deId);
      // Economía: en su turno gasta ataques de su acción (Multiataque); fuera de su turno, su reacción
      if (quien && combate) {
        const suTurno = turnoIds.has(quien.id);
        const e = econDe(quien, estado);
        const max = quien.tipo === 'pj' ? Number(quien.datos?.porAccion) || 1 : ataquesPorAccionNpd(secretos[quien.id]);
        if (suTurno && e.a && (e.at || 0) >= max && !(await confirmar(`${quien.datos?.nombre} ya hizo ${max > 1 ? `sus ${max} ataques` : 'su ataque'} de este turno. ¿Atacar igual?`, { si: 'Atacar igual', titulo: 'Sin ataques' }))) return;
        if (!suTurno && quien.datos?.reaccion && !(await confirmar(`${quien.datos?.nombre} ya usó su reacción esta ronda. ¿Atacar igual?`, { si: 'Atacar igual', titulo: 'Sin reacción' }))) return;
        const econ = suTurno ? { ...e, a: 1, at: (e.at || 0) + 1 } : e;
        const datosQ = { ...quien.datos, econ, foco: lista[0]?.id || quien.datos?.foco || null, ...(lista[0] ? { declara: { carta: String(de || '').replace(/^.*\((.*)\)$/, '$1') || 'Ataque', obj: lista[0].id, k: claveTurno(estado), at: Date.now() } } : {}), ...(suTurno ? {} : { reaccion: true }) };
        await api.cambiarParticipante(quien.id, { datos: datosQ });
      } else if (quien && lista[0]) await api.cambiarParticipante(quien.id, { datos: { ...quien.datos, foco: lista[0].id } });
      for (const p of lista) {
        const nom = p.datos?.nombre;
        const cob = quien && !estado.sinCobertura ? mejorCobertura(coberturaT(nivelDe(p.pos?.tn), quien, p, participantes), coberturaInvoca(p)) : null;
        if (cob?.nivel === 'total') { await api.evento(mesaId, { tipo: 'nota', texto: `${de || 'Alguien'} no puede atacar a ${nom}: tiene cobertura total (${cob.por}).`, visibilidad: p.oculto || quien?.oculto ? 'dm' : 'todos' }); continue; }
        const extraCa = cob?.ca || 0;
        const conCob = cob ? `, ${cob.texto} por ${cob.por} (+${cob.ca} CA)` : '';
        if (p.tipo === 'pj') {
          await api.evento(mesaId, { tipo: 'orden', texto: `${de || 'Un enemigo'} ataca a ${nom}: ${total}${marca}${conCob}.`, datos: { objetivo: p.id, ataque: { total, dano, de, critico, pifia, cobertura: extraCa, coberturaPor: cob?.por || '' }, tiro: { total, tipo: 'golpe', caras: 20, nat20: critico, nat1: pifia, deId, de, titulo: `contra ${nom}` } } });
          continue;
        }
        const s = { ...(secretos[p.id] || { pg: 1, pgMax: 1, ca: 10 }) };
        const impacta = !pifia && (critico || total >= (Number(s.ca) || 10) + extraCa);
        if (impacta) s.pg = Math.max(0, s.pg - dano);
        const cc = impacta ? concTrasDano(p, s, dano) : { patch: {}, texto: '' };
        await api.guardarSecreto(p.id, mesaId, s);
        if (impacta) await api.cambiarParticipante(p.id, { datos: { ...p.datos, salud: salud(s.pg, s.pgMax), caido: s.pg <= 0, ...cc.patch } });
        if (cc.texto) await api.evento(mesaId, { tipo: 'nota', texto: cc.texto, visibilidad: p.oculto ? 'dm' : 'todos' });
        await api.evento(mesaId, { tipo: 'nota', texto: `${de || 'Alguien'} ataca a ${nom}: ${total}${marca}${conCob}, ${impacta ? `impacta, ${dano} de daño${s.pg <= 0 ? ' y cae' : ''}` : 'falla'}.`, visibilidad: p.oculto ? 'dm' : 'todos', datos: { tiro: { total, tipo: 'golpe', caras: 20, nat20: critico, nat1: pifia, deId, de, titulo: `contra ${nom}` } } });
      }
    }),
    // Mostrar a los ocultos en pleno combate: tiran su iniciativa al aparecer y se suman a la tira
    ocultar: (lista, ocultar) => hacer(async () => {
      const enCombate = ref.current.mesa?.estado?.modo === 'combate';
      const textos = [];
      await Promise.all(lista.map((p) => {
        const patch = { oculto: ocultar };
        if (!ocultar && enCombate && p.iniciativa == null && p.tipo !== 'pj') {
          const v = tirarD20().usado + (Number(secretos[p.id]?.iniMod) || 0);
          patch.iniciativa = v; textos.push(`${p.datos?.nombre} ${v}`);
        }
        return api.cambiarParticipante(p.id, patch);
      }));
      if (!ocultar) await api.evento(mesaId, { tipo: 'nota', texto: `Aparece ${lista.map((p) => p.datos?.nombre).join(', ')}.${textos.length ? ` Entran a la iniciativa: ${textos.join(' · ')}.` : ''}` });
    }),
    // Encuentros aleatorios: la zona elegida para la escena, la tirada (solo la ve el DM) y ponerlos cerca del grupo
    zonaEncuentro: (escId, zona) => hacer(async () => {
      const e0 = ref.current.mesa.estado;
      await api.cambiarMesa(mesaId, { ...e0, zonaEnc: { ...(e0.zonaEnc || {}), [escId || 'mesa']: zona } });
    }),
    tirarEncuentro: ({ zona, d6, d20 }) => {
      const f = d20 ? filaDe(zona, d20) : null;
      const texto = d20
        ? `Encuentro aleatorio (${ZONAS_ENCUENTRO[zona]?.nombre}, d20 = ${d20}): ${f?.texto || '—'}${f?.cria?.length ? ` (${textoCriaturas(f)})` : ''}`
        : `¿Hay encuentro? d6 = ${d6}: ${d6 === 1 ? 'sí' : 'no'}.`;
      hacer(() => api.evento(mesaId, { tipo: 'nota', texto, visibilidad: 'dm' }));
      return f;
    },
    ponerEncuentroAleatorio: (fila, { oculto = false } = {}) => hacer(async () => {
      const srd = await cargarSrd();
      const e0 = ref.current.mesa.estado;
      const pjs = ref.current.participantes.filter((p) => p.tipo === 'pj' && tienePosT(p));
      const nv = nivelDelGrupo(e0.tactico, pjs);
      if (!nv) { setAviso('Primero hace falta un mapa.'); return; }
      const ocupadas = new Set(ref.current.participantes.filter((p) => tienePosT(p) && p.pos.tn === nv.id).map((p) => `${p.pos.tx},${p.pos.ty}`));
      const [ax, ay] = puntoDeAparicion(nv, pjs);
      const total = fila.cria.reduce((s, c) => s + c.n, 0);
      const sitios = casillasLibresCerca(nv, ax, ay, total, ocupadas);
      const filas = [];
      for (const c of fila.cria) {
        const base = srd.SRD_MONSTRUOS.find((x) => x.id === c.id);
        if (!base) continue;
        for (const f of filasNpd(base, { cantidad: c.n, nombre: c.nom, lado: 'enemigo', oculto })) {
          const sitio = sitios.shift();
          filas.push({ ...f, pos: sitio ? { tn: nv.id, tx: sitio[0], ty: sitio[1] } : {} });
        }
      }
      if (!filas.length) return;
      await api.agregarNpd(mesaId, filas);
      await api.evento(mesaId, { tipo: 'nota', texto: oculto ? `Encuentro puesto en el mapa (oculto): ${textoCriaturas(fila)}.` : `Aparecen ${textoCriaturas(fila)}.`, visibilidad: oculto ? 'dm' : 'todos' });
      setAviso(filas.every((f) => f.pos.tn) ? `Encuentro en el mapa: ${textoCriaturas(fila)}.` : 'No hubo sitio para todos: los que faltan están en «Sin ubicar».');
    }),
    // Resumen de la sesión: se guarda como un evento de la crónica; en el estado queda solo cuál fue la última
    guardarSesion: ({ texto, lineas, hasta }) => hacer(async () => {
      const e0 = ref.current.mesa.estado; const n = siguienteN(e0);
      const id = await api.eventoConId(mesaId, { tipo: TIPO_SESION, texto: `Termina la sesión ${n}.`, datos: armarSesion({ n, texto, lineas, desde: e0.sesion?.desde || 0, hasta }) });
      await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, sesion: { n, id, desde: id } });
      try { localStorage.setItem(`zazu_mesa_sesion_vista_${mesaId}_${yo?.id || 'dm'}`, String(n)); } catch { /* sin almacenamiento */ }
    }),
    // Diario de misiones: el DM lo cambia entero; la crónica cuenta solo lo que los jugadores ven
    cambiarMisiones: (lista) => hacer(async () => {
      const antes = ref.current.mesa.estado.misiones || [];
      await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, misiones: lista });
      const t = textoCambio(antes, lista);
      if (t) await api.evento(mesaId, { tipo: 'nota', texto: t });
    }),
    // Mostrar algo a los jugadores (una carta, un mapa del tesoro, una imagen): les llega a cada uno
    subirNota: (archivo, id) => api.subirNota(archivo, mesaId, id),
    mostrarNota: (nota, lista) => hacer(async () => {
      const n = { id: nota.id || `n${Date.now().toString(36)}`, titulo: nota.titulo || '', texto: nota.texto || '', img: nota.img || '', en: new Date().toISOString() };
      // La crónica solo dice a quién: el contenido lo ve quien lo recibe
      await Promise.all((lista).map((p) => api.evento(mesaId, { tipo: 'orden', texto: `El DM le muestra algo a ${p.datos?.nombre}.`, datos: { objetivo: p.id, nota: n } })));
    }),
    // Botín: a cada jugador le llega a su Baúl; queda en la crónica
    darBotin: (por) => hacer(async () => {
      const nombre = (id) => ref.current.participantes.find((p) => p.id === id)?.datos?.nombre || '?';
      await Promise.all((Object.entries(por)).map(([id, r]) => api.evento(mesaId, { tipo: 'orden', texto: `${nombre(id)} recibe ${textoBotin(r)}.`, datos: { objetivo: id, botin: r } })));
      await api.evento(mesaId, { tipo: 'nota', texto: `Botín: ${Object.entries(por).map(([id, r]) => `${textoBotin(r)} para ${nombre(id)}`).join(' · ')}.` });
    }),
    // Pistas del DM en el mapa: poner o editar (con su formulario), revelar a los jugadores, entregar su objeto, quitar
    pista: (tn, que, { x, y, id, para } = {}) => hacer(async () => {
      const e0 = ref.current.mesa.estado; const t = e0.tactico;
      const nv0 = t?.niveles.find((l) => l.id === tn); if (!nv0) return;
      const q = id ? (nv0.pistas || []).find((z) => z.id === id) : pistaEn(nv0, x, y);
      let nv = nv0; const notas = [];
      if (que === 'editar') {
        const datos = await pedirPista(q || {});
        if (!datos) return;
        nv = ponerPista(nv0, q ? q.x : x, q ? q.y : y, datos);
      } else if (!q) return;
      else if (que === 'quitar') nv = quitarPista(nv0, q.id);
      else if (que === 'revelar' || que === 'entregar') {
        const quien = ref.current.participantes.find((p) => p.id === para);
        nv = cambiarPista(nv0, q.id, { descubierta: true, ...(que === 'entregar' && quien ? { entregado: quien.datos?.nombre || '?' } : {}) });
        if (!q.descubierta) notas.push(q.tipo === 'falta' ? `${quien?.datos?.nombre || 'El grupo'} se da cuenta: ${q.texto}` : `${quien?.datos?.nombre || 'El grupo'} encuentra algo: ${q.texto}`);
        if (que === 'entregar' && quien && q.objeto && !q.entregado) {
          const r = { monedas: {}, objetos: [{ nombre: q.objeto, cant: 1, nota: '' }] };
          await api.evento(mesaId, { tipo: 'orden', texto: `${quien.datos?.nombre} recibe ${textoBotin(r)}.`, datos: { objetivo: quien.id, botin: r } });
          notas.push(`${quien.datos?.nombre} se lleva: ${q.objeto}.`);
        }
      }
      await api.cambiarMesa(mesaId, { ...e0, tactico: { ...t, niveles: t.niveles.map((l) => (l.id === tn ? nv : l)) } });
      for (const n of notas) await api.evento(mesaId, { tipo: 'nota', texto: n });
    }),
    // Sacar del mapa (quedan en «Sin ubicar», con su vida y estados)
    sacarDelMapa: (lista) => hacer(async () => { await Promise.all((lista).map((p) => api.cambiarParticipante(p.id, { pos: {} }))); }),
    quitar: (lista) => hacer(async () => { await Promise.all((lista).map((p) => api.borrarParticipante(p.id))); setMarc([]); setSel(null); }),
    pedirPrueba: ({ que, cd, oculta }, lista) => hacer(async () => {
      const [tipo, cual] = que.split(':');
      const nombreCar = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };
      const libre = que.slice(2);
      const texto = tipo === 'h' ? cual : tipo === 's' ? `Salvación de ${nombreCar[cual]}` : tipo === 'l' ? libre : `Prueba de ${nombreCar[cual]}`;
      await Promise.all((lista).map((p) => api.evento(mesaId, { tipo: 'orden', texto: `El DM pide a ${p.datos?.nombre}: ${texto}${oculta ? '' : ` (CD ${cd})`}.`, datos: { objetivo: p.id, prueba: { tipo, cual, texto, cd, oculta } } })));
      if (oculta) await api.evento(mesaId, { tipo: 'nota', texto: `CD de ${texto}: ${cd}.`, visibilidad: 'dm' });
    }),
    // Tirada grupal: la misma prueba a varios; la tarjeta del DM junta los resultados y el del grupo
    // extra: { grupo (resultado del grupo, por defecto sí), titulo, efecto: { dano, tipo, cond, mitad } }. Las criaturas
    // del DM (y los personajes de prueba) tiran solas al pedirla; los jugadores tiran con su mazo.
    pedirGrupal: (prueba, lista, extra = {}) => hacer(async () => {
      const desde = Math.max(0, ...ref.current.eventos.map((e) => e.id));
      const jugadores = lista.filter((p) => p.tipo === 'pj' && !p.datos?.prueba);
      const propias = lista.filter((p) => !jugadores.includes(p));
      const [tipo, cual] = String(prueba.que).split(':');
      const npd = {};
      for (const p of propias) {
        const sec = secretos[p.id] || {};
        const mod = Number(tipo === 's' ? (sec.salv?.[cual] ?? sec.mods?.[cual]) : tipo === 'c' ? sec.mods?.[cual] : 0) || 0;
        const t = tirarD20(); npd[p.id] = { total: t.usado + mod, detalle: `${t.usado}${mod ? ` ${firma(mod)}` : ''}` };
      }
      if (jugadores.length) await acc.pedirPrueba(prueba, jugadores);
      await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, grupal: { texto: textoPrueba(prueba.que), cd: Number(prueba.cd) || 10, ids: lista.map((p) => p.id), desde, oculta: !!prueba.oculta, npd, grupo: extra.grupo !== false, titulo: extra.titulo || '', efecto: extra.efecto || null, desenlace: extra.desenlace || null } });
    }),
    // Los que no tiraron una prueba pedida (se fueron, no la vieron): el DM tira por ellos un d20 sin bonificador
    tirarGrupalFaltantes: () => hacer(async () => {
      const g = ref.current.mesa?.estado?.grupal; if (!g) return;
      const r = resultadosGrupal(g, ref.current.eventos, ref.current.participantes);
      const faltan = (r?.filas || []).filter((f) => f.total == null);
      if (!faltan.length) return;
      const npd = { ...(g.npd || {}) };
      faltan.forEach((f) => { const t = tirarD20(); npd[f.id] = { total: t.usado, detalle: `${t.usado} (tirada del DM)` }; });
      await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, grupal: { ...g, npd } });
      await api.evento(mesaId, { tipo: 'nota', texto: `Nadie más tiraba ${g.texto}: el DM tira por ${faltan.map((f) => `${f.nombre} (${npd[f.id].total})`).join(', ')}.` });
    }),
    expulsar: (lista) => hacer(async () => { await Promise.all((lista).map((p) => api.expulsar(p.id))); setMarc([]); setSel(null); }),
    elegirGrupo: (p) => setMarc(participantes.filter((x) => x.grupo === p.grupo).map((x) => x.id)),
    marcar: (ids) => { setMarc(ids); setSel(ids[0] || null); },
    tiradaOculta: (texto, mod) => { const t = tirarD20(); hacer(() => api.evento(mesaId, { tipo: 'tirada', texto: `${texto}: ${t.usado}${mod ? ` ${firma(mod)}` : ''} = ${t.usado + mod}${t.usado === 20 ? ' (20 natural)' : t.usado === 1 ? ' (1 natural)' : ''}`, visibilidad: 'dm' })); },
    nota: (texto) => hacer(() => api.evento(mesaId, { tipo: 'nota', texto })),
    // Inspiración Heroica: le llega al mazo del jugador ya marcada
    darInspiracion: (lista) => hacer(async () => {
      await Promise.all(lista.filter((p) => p.tipo === 'pj').map((p) => api.evento(mesaId, { tipo: 'orden', texto: `El DM le da Inspiración Heroica a ${p.datos?.nombre}.`, datos: { objetivo: p.id, inspiracion: true } })));
      setAviso(`Inspiración Heroica enviada a ${lista.map((p) => p.datos?.nombre).join(', ')}.`);
    }),
    descansoGrupo: (tipo) => hacer(async () => {
      await Promise.all((participantes.filter((x) => x.tipo === 'pj')).map((p) => api.evento(mesaId, { tipo: 'orden', texto: `${p.datos?.nombre || 'Alguien'} hace un descanso ${tipo}.`, datos: { objetivo: p.id, descanso: tipo } })));
      setAviso(`Descanso ${tipo} enviado a todo el grupo.`);
    }),
    avisar: (t) => setAviso(t),
    // Campaña completa: se cargan todas sus escenas; el DM pasa de una a otra y cada una recuerda cómo quedó
    cargarCampana: (camp, meta = {}) => hacer(async () => {
      const esc = camp.escenas[0];
      const tactico = tacticoDesdeEscena(esc);
      // Las del juego se buscan por id; las del DM (o las públicas) van enteras para poder cambiarlas
      const propia = !CAMPANAS.some((x) => x.id === camp.id) || meta.plantillaId;
      await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, vista: 'tactico', tactico, campana: { id: camp.id, titulo: camp.titulo, actual: esc.id, guardadas: {}, puestos: [], ...(propia ? { def: camp } : {}), ...meta }, misiones: desdeCampana(camp.misiones || MISIONES_CAMPANA[camp.id]), zonaEnc: Object.fromEntries((camp.escenas || []).filter((x) => x.zonaEnc).map((x) => [x.id, x.zonaEnc])), escena: { id: esc.id, nombre: esc.nombre, campana: camp.titulo, resumen: esc.resumen || '' }, guarida: esc.guarida || null });
      await api.evento(mesaId, { tipo: 'nota', texto: `Campaña: ${camp.titulo}. Primera escena: ${esc.nombre}${esc.resumen ? ` — ${esc.resumen}` : ''}` });
      setAviso(`Campaña cargada con ${camp.escenas.length} escenario${camp.escenas.length === 1 ? "" : "s"}. Pasa de uno a otro desde «La escena»; sus lugares están en la barra de abajo.`);
    }),
    irAEscena: (escId) => hacer(async () => {
      const e0 = ref.current.mesa.estado;
      const camp = campanaDe(e0);
      const esc = camp?.escenas.find((x) => x.id === escId);
      if (!esc || e0.campana.actual === escId) return;
      const guardadas = { ...(e0.campana.guardadas || {}), [e0.campana.actual]: e0.tactico };
      const tactico = guardadas[escId] || tacticoDesdeEscena(esc);
      await api.cambiarMesa(mesaId, { ...e0, vista: 'tactico', tactico, modo: e0.modo === 'combate' ? 'exploracion' : e0.modo, turno: null, campana: { ...e0.campana, actual: escId, guardadas }, escena: { id: esc.id, nombre: esc.nombre, campana: camp.titulo, resumen: esc.resumen || '' }, ...(esc.guarida ? { guarida: esc.guarida } : {}) });
      await api.evento(mesaId, { tipo: 'nota', texto: `Escena: ${esc.nombre}${esc.resumen ? ` — ${esc.resumen}` : ''}` });
      // El grupo llega a la escena nueva (junto a la escalera o al centro del primer nivel)
      // Donde llega el grupo: la llegada del guion, o la escalera o el centro del primer nivel
      const ll = esc.guion?.llegada;
      const nv = (ll && tactico.niveles.find((l) => l.id === ll.nivel)) || tactico.niveles[0];
      if (nv) {
        const grupo = ref.current.participantes.filter((p) => p.lado === 'grupo' && p.tipo === 'pj');
        const [x, y] = ll && ll.nivel === nv.id ? [ll.x, ll.y] : puntoDeLlegada(nv);
        const sitios = casillasLibresCerca(nv, x, y, grupo.length);
        for (let i = 0; i < grupo.length && i < sitios.length; i++) {
          const pos = { ...grupo[i].pos, tn: nv.id, tx: sitios[i][0], ty: sitios[i][1] };
          actualizarParticipanteLocal(grupo[i].id, { pos });
          await api.cambiarParticipante(grupo[i].id, { pos });
        }
      }
    }),
    // ---------- Modo creativo
    nuevaCampana: (titulo) => hacer(async () => {
      const id = `u-${Date.now().toString(36)}`;
      const nv = { ...nivelVacioT('Primer lugar', 24, 16), id: `${id}-n1` };
      const camp = { id, titulo, subtitulo: 'Campaña propia', resumen: '', escenas: [{ id: `${id}-e1`, nombre: 'Escenario 1', resumen: '', secretos: [], npcs: [], niveles: [nv] }] };
      // planear: se abre el plan de escenarios y lugares para armar la campaña de una vez
      await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, vista: 'tactico', tactico: { niveles: [nv] }, creativo: true, campana: { id, titulo, actual: camp.escenas[0].id, guardadas: {}, puestos: [], def: camp, planear: true }, escena: { id: camp.escenas[0].id, nombre: camp.escenas[0].nombre, campana: titulo, resumen: '' } });
      setAviso('Campaña nueva. Escribe sus escenarios y los lugares de cada uno; luego dibuja cada lugar con «Editar mapa».');
    }),
    // Copia editable de la campaña cargada (si era una del juego, pasa a ser tuya)
    editarCampana: (patch) => hacer(async () => {
      const e0 = ref.current.mesa.estado; const camp = campanaDe(e0); if (!camp) return;
      const def = { ...camp, ...patch };
      await api.cambiarMesa(mesaId, { ...e0, campana: { ...e0.campana, def, titulo: def.titulo }, escena: { ...(e0.escena || {}), campana: def.titulo } });
    }),
    // Aplica el plan de escenarios y lugares (null: solo cierra el plan que se abre al crear la campaña)
    planearCampana: (plan) => hacer(async () => {
      const e0 = ref.current.mesa.estado; const camp = campanaDe(e0); if (!camp) return;
      if (!plan) { await api.cambiarMesa(mesaId, { ...e0, campana: { ...e0.campana, planear: false } }); return; }
      let n = 0;
      const base = Date.now().toString(36);
      const r = aplicarPlan(camp, plan, { actual: e0.campana.actual, tactico: e0.tactico, guardadas: e0.campana.guardadas || {} },
        (nombre, id) => ({ ...nivelVacioT(nombre, 24, 16), id }), (pref) => `${pref}${base}${(n += 1)}`);
      const esc = r.def.escenas.find((x) => x.id === e0.campana.actual);
      await api.cambiarMesa(mesaId, { ...e0, tactico: r.tactico || e0.tactico, campana: { ...e0.campana, def: r.def, guardadas: r.guardadas, planear: false },
        ...(esc ? { escena: { ...(e0.escena || {}), nombre: esc.nombre } } : {}) });
      // Quien estaba en un lugar que se quitó: los personajes del DM se van; los jugadores quedan sin ubicar
      await Promise.all(ref.current.participantes.filter((q) => r.quitados.has(q.pos?.tn)).map((p) => {
        if (p.tipo !== 'pj') return api.borrarParticipante(p.id);
        const { tx, ty, tn, mk, mu, mc, ...resto } = p.pos || {}; // eslint-disable-line no-unused-vars
        return api.cambiarParticipante(p.id, { pos: resto });
      }));
      setAviso(`Campaña armada: ${resumenPlan(planDeCampana(r.def, { actual: e0.campana.actual, tactico: r.tactico, guardadas: r.guardadas }))}. Dibuja cada lugar con «Editar mapa».`);
    }),
    editarEscena: (escId, patch) => hacer(async () => {
      const e0 = ref.current.mesa.estado; const camp = campanaDe(e0); if (!camp) return;
      const def = { ...camp, escenas: camp.escenas.map((x) => (x.id === escId ? { ...x, ...patch } : x)) };
      const esc = def.escenas.find((x) => x.id === escId);
      await api.cambiarMesa(mesaId, { ...e0, campana: { ...e0.campana, def }, ...(e0.campana.actual === escId ? { escena: { ...(e0.escena || {}), nombre: esc.nombre, resumen: esc.resumen || '' } } : {}) });
    }),
    nuevaEscena: () => hacer(async () => {
      const nombre = await pedirTexto('Nombre de la escena nueva', 'Nueva escena', { si: 'Crear' });
      if (!nombre) return;
      const e0 = ref.current.mesa.estado; const camp = campanaDe(e0); if (!camp) return;
      const id = `e${Date.now().toString(36)}`;
      const nv = { ...nivelVacioT('Planta baja', 24, 16), id: `${id}-n1` };
      const def = { ...camp, escenas: [...camp.escenas, { id, nombre: nombre.slice(0, 60), resumen: '', secretos: [], npcs: [], niveles: [nv] }] };
      await api.cambiarMesa(mesaId, { ...e0, campana: { ...e0.campana, def } });
      setAviso(`Escena «${nombre}» agregada. Ve a ella para dibujarla.`);
    }),
    quitarEscena: (escId) => hacer(async () => {
      const e0 = ref.current.mesa.estado; const camp = campanaDe(e0); if (!camp || camp.escenas.length < 2) return;
      const escenas = camp.escenas.filter((x) => x.id !== escId);
      const { [escId]: _fuera, ...guardadas } = e0.campana.guardadas || {};
      const actual = e0.campana.actual === escId ? escenas[0] : null;
      await api.cambiarMesa(mesaId, { ...e0, ...(actual ? { tactico: guardadas[actual.id] || tacticoDesdeEscena(actual), escena: { id: actual.id, nombre: actual.nombre, campana: camp.titulo, resumen: actual.resumen || '' } } : {}),
        campana: { ...e0.campana, def: { ...camp, escenas }, guardadas, ...(actual ? { actual: actual.id } : {}) } });
    }),
    // Guarda la campaña tal como está: cada escena con su mapa (como quedó) y los personajes del DM puestos en ella
    guardarCampana: (publica) => hacer(async () => {
      const e0 = ref.current.mesa.estado; const camp = campanaDe(e0); if (!camp) return;
      const mapas = { ...(e0.campana.guardadas || {}), [e0.campana.actual]: e0.tactico };
      const escenas = camp.escenas.map((esc) => {
        const tactico = mapas[esc.id] || tacticoDesdeEscena(esc);
        const ids = new Set(tactico.niveles.map((l) => l.id));
        const puestos = ref.current.participantes.filter((p) => p.tipo !== 'pj' && ids.has(p.pos?.tn));
        const npcs = puestos.length ? puestos.map((p) => {
          const sec = ref.current.secretos[p.id] || {};
          return { nombre: p.datos?.nombre, lado: p.lado, x: p.pos.tx, y: p.pos.ty, nivel: p.pos.tn, oculto: !!p.oculto, sprite: p.datos?.sprite || '', icono: p.datos?.icono || '', sub: p.datos?.sub || '',
            stats: { ca: sec.ca, pg: sec.pgMax || sec.pg, atq: sec.atq || '', vel: sec.vel, ini: sec.iniMod }, ...(sec.srd ? { srd: sec.srd } : {}), ...(sec.bloque ? { bloque: sec.bloque } : {}), nota: sec.notas || '' };
        }) : esc.npcs || [];
        const zonaEnc = e0.zonaEnc?.[esc.id];
        return { ...esc, niveles: tactico.niveles, npcs, ...(zonaEnc ? { zonaEnc } : {}) };
      });
      // Las misiones que el DM escribió viajan con la campaña, sin el progreso de esta mesa
      const datos = { ...camp, escenas, propia: true, misiones: comoPlantilla(e0.misiones) };
      const meta = { publica: !!publica, autor: publico?.nombre || '' };
      let plantillaId = e0.campana.plantillaId;
      if (plantillaId) await api.actualizarPlantilla(plantillaId, { nombre: camp.titulo, datos, ...meta });
      else plantillaId = await api.guardarPlantilla('campana', camp.titulo, datos, meta);
      await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, campana: { ...ref.current.mesa.estado.campana, def: datos, plantillaId, publica: !!publica } });
      setPlantillas(await api.plantillas());
      setAviso(publica ? `«${camp.titulo}» guardada y publicada: otros DM pueden cargarla.` : `«${camp.titulo}» guardada en tu cuenta.`);
    }),
    // Los personajes que trae la escena: con números del NPD más parecido (el DM puede cambiarlos después)
    ponerNpcsEscena: (esc) => hacer(async () => {
      const e0 = ref.current.mesa.estado;
      const filas = [];
      const ocupadas = new Set(ref.current.participantes.filter((p) => tienePosT(p)).map((p) => `${p.pos.tn}:${p.pos.tx},${p.pos.ty}`));
      for (const [i, n] of (esc.npcs || []).entries()) {
        if (yaEnMesa(esc, i, n, ref.current.participantes)) continue; // no se repiten
        const nv = e0.tactico?.niveles?.find((l) => l.id === n.nivel) || e0.tactico?.niveles?.[0];
        if (!nv) continue;
        const base = TODOS_NPD.find((b) => b.id === n.base) || TODOS_NPD.find((b) => new RegExp(`\\b${b.n}\\b`, 'i').test(n.nombre)) || NPD_GENERICOS.find((b) => b.id === (n.lado === 'enemigo' ? 'bandido' : 'civil'));
        const libres = new Set([...ocupadas].filter((k) => k.startsWith(`${nv.id}:`)).map((k) => k.split(':')[1]));
        const [sitio] = casillasLibresCerca(nv, Math.min(n.x ?? 1, nv.w - 1), Math.min(n.y ?? 1, nv.h - 1), 1, libres);
        if (!sitio) continue;
        ocupadas.add(`${nv.id}:${sitio[0]},${sitio[1]}`);
        const [f] = filasNpd(base, { nombre: n.nombre, lado: n.lado === 'aliado' ? 'grupo' : n.lado || 'enemigo', oculto: !!n.oculto, pos: { tn: nv.id, tx: sitio[0], ty: sitio[1] }, ca: n.stats?.ca, pg: n.stats?.pg });
        f.secreto = { ...f.secreto, ...(n.stats?.atq ? { atq: n.stats.atq, ataques: null } : {}), ...(n.stats?.vel ? { vel: n.stats.vel } : {}), ...(n.srd ? { srd: n.srd, bloque: undefined } : {}), ...(n.bloque ? { bloque: n.bloque } : {}), notas: [n.rol, n.nota].filter(Boolean).join(' · ') };
        f.datos.deEscena = `${esc.id}#${i}`;
        if (n.sprite) f.datos.sprite = n.sprite;
        if (n.icono) f.datos.icono = n.icono;
        if (n.sub) f.datos.sub = n.sub;
        filas.push(f);
      }
      if (filas.length) await api.agregarNpd(mesaId, filas);
      await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, campana: { ...(ref.current.mesa.estado.campana || {}), puestos: [...new Set([...(ref.current.mesa.estado.campana?.puestos || []), esc.id])] } });
      setAviso(filas.length ? `${filas.length} personaje${filas.length === 1 ? '' : 's'} de la escena en el mapa` : 'Ya estaban todos en la mesa.');
      if (!filas.length) return;
      setAviso(`${filas.length} personaje${filas.length === 1 ? '' : 's'} de la escena en el mapa${filas.some((f) => f.oculto) ? ' (algunos ocultos: muéstralos cuando aparezcan)' : ''}.`);
    }),
    // Borrar todo el mapa: niveles, campaña y los personajes del DM (los jugadores quedan sin ubicar)
    borrarMapa: () => hacer(async () => {
      await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, tactico: tacticoVacio(), campana: null, escena: null, modo: 'exploracion', turno: null, ronda: 0, alerta: 0 });
      for (const p of ref.current.participantes) {
        if (p.tipo !== 'pj') await api.borrarParticipante(p.id);
        else { const { tx, ty, tn, mk, mu, mc, ...resto } = p.pos || {}; await api.cambiarParticipante(p.id, { pos: resto }); }
      }
      await api.evento(mesaId, { tipo: 'nota', texto: 'El DM retira el mapa.' });
      setAviso('Mapa borrado. Empieza uno nuevo, carga un lugar o una campaña.');
    }),
    cargarEscena: (escena, campana = '', tactico = null) => hacer(async () => {
      await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, vista: 'tactico', tactico: tactico || tacticoDesdeEscena(escena), campana: null, escena: { nombre: escena.nombre, campana, resumen: escena.resumen || '' } });
      await api.evento(mesaId, { tipo: 'nota', texto: `Escena: ${escena.nombre}${escena.resumen ? ` — ${escena.resumen}` : ''}` });
      setAviso('Escena cargada. Usa «Traer al grupo aquí» para poner a los jugadores en el mapa.');
    }),
    // Pone a todo el grupo (jugadores y aliados) en casillas libres alrededor de un punto del nivel
    traerGrupo: (tn, x, y) => hacer(async () => {
      const nv = nivelDe(tn);
      if (!nv) return;
      const grupo = participantes.filter((p) => p.lado === 'grupo');
      const ocupadas = new Set(participantes.filter((p) => p.pos?.tn === tn && p.lado !== 'grupo').map((p) => `${p.pos.tx},${p.pos.ty}`));
      const sitios = casillasLibresCerca(nv, x, y, grupo.length, ocupadas);
      for (let i = 0; i < grupo.length && i < sitios.length; i++) {
        const p = grupo[i]; const [tx, ty] = sitios[i];
        const pos = { ...p.pos, tx, ty, tn };
        actualizarParticipanteLocal(p.id, { pos });
        await api.cambiarParticipante(p.id, { pos });
      }
      await api.evento(mesaId, { tipo: 'movimiento', texto: `El grupo llega a ${nv.nombre}.` });
    }),
    puerta: (tn, x, y, est) => hacer(async () => {
      const t = ref.current.mesa.estado.tactico;
      const niveles = t.niveles.map((l) => (l.id === tn ? puertaA(l, x, y, est) : l));
      const c0 = celdaDe(t.niveles.find((l) => l.id === tn) || { w: 0, h: 0, filas: [] }, x, y);
      const que = esReja(c0) ? 'reja' : 'puerta';
      // Una sola escritura: el mapa y, si algo se rompe, la alerta
      const e0 = ref.current.mesa.estado;
      await api.cambiarMesa(mesaId, { ...e0, tactico: { ...t, niveles }, ...(est === '.' ? { alerta: Math.min(5, (e0.alerta || 0) + 1) } : {}) });
      await api.evento(mesaId, { tipo: 'nota', texto: est === '.' ? (c0 === 'r' ? '¡Crac! Los barrotes ceden y abren un hueco.' : '¡Crash! Se rompe una ventana.') : est === 'd' ? `Se abre una ${que}.` : est === 'L' ? `Una ${que} queda cerrada con llave.` : `Se cierra una ${que}.`, visibilidad: est === 'L' ? 'dm' : 'todos' });
    }),
    // Romper algo del mapa: queda el objeto roto (muro roto, puerta rota, agujero en el piso…). Hace ruido: +1 alerta.
    // Si el DM quiere que lleve a otro lugar, se lo elige en «Editar mapa» (funciona como una trampilla o un paso).
    romper: (tn, x, y) => hacer(async () => {
      const e0 = ref.current.mesa.estado; const t = e0.tactico;
      const nv0 = t?.niveles.find((l) => l.id === tn); if (!nv0) return;
      const { nv, k } = romperCelda(nv0, x, y);
      if (!k) return;
      await api.cambiarMesa(mesaId, { ...e0, tactico: { ...t, niveles: t.niveles.map((l) => (l.id === tn ? nv : l)) }, alerta: Math.min(5, (e0.alerta || 0) + 1) });
      const texto = { brecha: '¡Bum! El muro se viene abajo y deja una brecha.', puertarota: '¡Crac! La puerta salta en pedazos.', rejarota: '¡Clang! La reja cede y queda doblada.', ventanarota: '¡Crash! Se rompe una ventana.', hueco: '¡Crack! El piso cede y se abre un agujero.' }[k] || 'Algo se rompe.';
      await api.evento(mesaId, { tipo: 'nota', texto });
      if (k === 'hueco') setAviso('Agujero hecho. Para que lleve a otro lugar, ábrelo en «Editar mapa» y elige «Lleva a» (allá aparece el agujero en el techo).');
    }),
    // Cambiar un objeto del mapa (cofre abierto, trampa disparada o desactivada, puerta secreta…)
    objeto: (tn, objId, patch, nota = '', visibilidad = 'todos') => hacer(async () => {
      const t = ref.current.mesa.estado.tactico;
      const ids = [].concat(objId);
      let niveles = t.niveles.map((l) => (l.id === tn ? { ...l, obj: l.obj.map((o) => (ids.includes(o.id) ? { ...o, ...patch } : o)) } : l));
      // Al descubrir una puerta secreta, el paso de al lado también aparece
      if (patch.descubierta !== undefined) niveles = niveles.map((l) => (l.id === tn ? ids.reduce((n, id) => descubrirObjeto(n, id, patch.descubierta), l) : l));
      await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, tactico: { ...t, niveles } });
      if (nota) await api.evento(mesaId, { tipo: 'nota', texto: nota, visibilidad });
    }),
    // Salvación contra criaturas concretas (veneno, mirada, conjuro de un objetivo): se tira el daño y sale la tarjeta
    salvacionDm: (p, datos, objetivos) => {
      const d = tirarExpr(datos.dano || '0');
      hacer(() => api.evento(mesaId, { tipo: 'tirada', texto: `${p.datos?.nombre || 'Un monstruo'} · ${datos.carta}${d.total ? `: ${d.total} de daño ${d.texto}` : ''} · contra ${objetivos.map((o) => o.datos?.nombre).join(', ')}`, visibilidad: 'todos',
        datos: { ataque: { area: true, fase: 'dano', objetivos: objetivos.map((o) => ({ id: o.id, nombre: o.datos?.nombre || '?' })), total: d.total, carta: datos.carta, salv: datos.salv, cd: datos.cd, mitad: datos.mitad !== false && d.total > 0 ? datos.mitad : false, efecto: datos.efecto || '', tipoDano: datos.tipoDano || '', de: p.datos?.nombre || '', deId: p.id } } }));
    },
    apuntarAreaDm: (p, datos) => { setApuntando({ ...datos, pid: p.id, dm: true, punto: null, fija: false }); setAviso(`${p.datos?.nombre}: ${datos.carta}. Mueve el mouse por el mapa y haz clic para fijar el área.`); },
    alerta: (n) => hacer(() => api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, alerta: Math.max(0, Math.min(5, n)) })),
    // El cofre era un mímico: se quita el cofre y aparece el monstruo en su lugar
    mimico: (tn, o) => hacer(async () => {
      const t = ref.current.mesa.estado.tactico;
      const niveles = t.niveles.map((l) => (l.id === tn ? { ...l, obj: l.obj.filter((x) => x.id !== o.id) } : l));
      await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, tactico: { ...t, niveles } });
      await api.agregarNpd(mesaId, [{ lado: 'enemigo', pos: { tn, tx: o.x, ty: o.y }, datos: { nombre: 'Mímico', icono: 'monstruo', sub: 'Mediano · monstruosidad · VD 2', salud: 'Ileso', condiciones: [] },
        secreto: { pg: 58, pgMax: 58, ca: 12, vel: 20, iniMod: 1, atq: 'Mordisco +5 · 1d8+3 perforante + 1d8 ácido; Pseudópodo +5 · 1d8+3 contundente (multiataque)', rasgos: 'Adhesivo: lo que lo toca queda Agarrado (CD 13 para escapar). Falso aspecto.' } }]);
      await api.evento(mesaId, { tipo: 'nota', texto: '¡El cofre abre unas fauces llenas de dientes! Era un mímico.' });
    }),
  };

  // En las mesas suena toda la música, para todos: las partituras de pago se piden al servidor una vez (con el
  // permiso de esta mesa) y mientras llegan suena el básico más parecido
  useEffect(() => {
    musicaCompleta(true);
    if (uid) cargarMusicaPago({ mesa: mesaId });
    return () => musicaCompleta(musicaDeLaCuenta()); // al salir de la mesa, vuelve a lo que oye la cuenta
  }, [uid, mesaId]);

  // Duraciones: al cambiar el turno, el DM descuenta lo que toca, quita lo que venció y tira (o pide) las
  // salvaciones «al final de cada uno de sus turnos». Solo corre en la pantalla del DM.
  // Percepción pasiva: el DM revisa, cada vez que se mueve un personaje, si alguien nota un secreto cercano
  const firmaPos = participantes.filter((p) => p.tipo === 'pj').map((p) => `${p.id}:${p.pos?.tn}:${p.pos?.tx},${p.pos?.ty}`).join('|');
  const notados = useRef(new Set());
  useEffect(() => {
    if (!llevaDm || !estado.tactico?.niveles?.length) return;
    const pjs = participantes.filter((p) => p.tipo === 'pj');
    for (const nv of estado.tactico.niveles) {
      for (const d of descubrimientos(nv, pjs)) {
        const k = `${d.pj.id}:${d.obj.id}`;
        if (notados.current.has(k)) continue;
        notados.current.add(k);
        const que = d.obj.nombreT || OBJETOS_T[d.obj.k]?.nombre || 'algo';
        hacer(async () => {
          await acc.objeto(nv.id, d.obj.id, { descubierta: true }, `${d.pj.datos?.nombre} nota ${que.toLowerCase()} (Percepción pasiva ${d.pasiva} contra CD ${d.cd}).`, 'dm');
          await api.evento(mesaId, { tipo: 'orden', texto: `${d.pj.datos?.nombre} nota algo.`, datos: { objetivo: d.pj.id, aviso: `Tu Percepción pasiva (${d.pasiva}) te hace notar ${que.toLowerCase()} muy cerca. Ahora el grupo lo ve en el mapa.` } });
        });
      }
    }
  }, [firmaPos, llevaDm, JSON.stringify(estado.tactico?.niveles?.map((l) => (l.obj || []).filter((o) => !o.descubierta).map((o) => o.id)))]); // eslint-disable-line react-hooks/exhaustive-deps
  const turnoDur = useRef(null);
  // Notas que el DM le muestra a este jugador: se abren en pantalla y quedan guardadas en sus notas
  // Por jugador (no solo por mesa): dos personajes en el mismo navegador no se pisan las notas
  const claveFolletos = `zazu_mesa_folletos_${mesaId}_${yo?.id || 'x'}`;
  const leerFolletos = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } };
  const [folletos, setFolletos] = useState([]);
  const [folletoVisto, setFolletoVisto] = useState(null);
  useEffect(() => { if (yo?.id) setFolletos(leerFolletos(claveFolletos)); }, [claveFolletos]);
  useEffect(() => escuchar('orden', (o) => {
    if (!o?.nota) return;
    const n = [...leerFolletos(claveFolletos).filter((f) => f.id !== o.nota.id), o.nota].slice(-40);
    try { localStorage.setItem(claveFolletos, JSON.stringify(n)); } catch { /* sin almacenamiento */ }
    setFolletos(n);
    setFolletoVisto(o.nota);
  }), [claveFolletos]);
  // «En la sesión anterior…»: la última sesión guardada que esta persona aún no vio
  const [sesionVer, setSesionVer] = useState(null);
  const [terminando, setTerminando] = useState(false);
  const claveSesion = `zazu_mesa_sesion_vista_${mesaId}_${yo?.id || 'dm'}`;
  const sesionUlt = mesa?.estado?.sesion;
  useEffect(() => {
    if (!sesionUlt?.id || (!yo && !esDm)) return;
    let vista = 0; try { vista = Number(localStorage.getItem(claveSesion)) || 0; } catch { /* nada */ }
    if (!tocaSesion(mesa?.estado, vista)) return;
    let vivo = true;
    api.sesion(mesaId, sesionUlt.id).then((x) => { if (vivo && x) setSesionVer(x); }).catch(() => {});
    return () => { vivo = false; };
  }, [sesionUlt?.id, claveSesion]);
  const cerrarSesionVer = () => {
    if (sesionVer?.n) { try { if ((Number(localStorage.getItem(claveSesion)) || 0) < sesionVer.n) localStorage.setItem(claveSesion, String(sesionVer.n)); } catch { /* nada */ } }
    setSesionVer(null);
  };
  const [reparto, setReparto] = useState(null); // PX por repartir al terminar un combate (solo el DM)
  const [legPend, setLegPend] = useState(null); // tras el turno de un jugador: jefes que pueden usar una legendaria
  useEffect(() => {
    const ahora = { clave: claveTurno(estado), ids: [...turnoIds] };
    const antes = turnoDur.current;
    turnoDur.current = ahora;
    if (!llevaDm || !combate || !antes || antes.clave === ahora.clave) return;
    const lista = estado.duraciones || [];
    const { lista: queda, vencen, salvaciones } = avanzarDuraciones(lista, { terminan: antes.ids, empiezan: ahora.ids, claveTermina: antes.clave });
    // Jefes: al empezar su turno recuperan las legendarias y tiran la recarga de lo que gastaron
    const { usosNpd, recargas } = reponerAlEmpezar(estado.usosNpd || {}, ahora.ids);
    const ps = ref.current.participantes;
    const de = (id) => ps.find((p) => p.id === id);
    (async () => {
      let final = queda;
      for (const r of recargas) {
        const p = de(r.id);
        await api.evento(mesaId, { tipo: 'nota', texto: `${p?.datos?.nombre || 'El jefe'} tira la recarga de ${r.accion}: ${r.d} (necesita ${r.min}+) · ${r.ok ? 'la recupera' : 'todavía no'}.`, visibilidad: p?.oculto ? 'dm' : 'todos' });
      }
      for (const d of salvaciones) {
        const p = de(d.obj); if (!p) continue;
        const cond = nombreCondicion(d.cond).toLowerCase();
        if (p.tipo === 'pj') {
          await acc.pedirPrueba({ que: `s:${d.salv.car}`, cd: d.salv.cd, oculta: false }, [p]);
          await api.evento(mesaId, { tipo: 'nota', texto: `${p.datos?.nombre} termina su turno ${cond}: salvación de ${d.salv.car} CD ${d.salv.cd} para quitárselo.`, visibilidad: 'todos' });
          continue;
        }
        const sec = ref.current.secretos?.[p.id] || {};
        const mod = Number(sec.salv?.[d.salv.car] ?? sec.mods?.[d.salv.car] ?? 0) || 0;
        const dado = tirarD20().usado; const total = dado + mod;
        const supera = total >= d.salv.cd;
        const texto = `${p.datos?.nombre}: salvación de ${d.salv.car} ${dado}${mod ? (mod > 0 ? `+${mod}` : mod) : ''} = ${total} contra CD ${d.salv.cd} · ${supera ? `la supera y ya no está ${cond}` : `falla y sigue ${cond}`}.`;
        if (supera) { final = final.filter((x) => x.id !== d.id); await acc.aplicar({ cond: { id: d.cond, on: false }, sinDuracion: true, texto }, [p]); }
        else await api.evento(mesaId, { tipo: 'nota', texto, visibilidad: p.oculto ? 'dm' : 'todos' });
      }
      for (const d of vencen) {
        const p = de(d.obj); if (!p) continue;
        await acc.aplicar({ cond: { id: d.cond, on: false }, sinDuracion: true, texto: `${p.datos?.nombre} ya no está ${nombreCondicion(d.cond).toLowerCase()}: terminó su duración.` }, [p]);
      }
      const cambiaDur = JSON.stringify(final) !== JSON.stringify(lista);
      const cambiaUsos = usosNpd !== (estado.usosNpd || {});
      if (cambiaDur || cambiaUsos) await hacer(() => api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, ...(cambiaDur ? { duraciones: final } : {}), ...(cambiaUsos ? { usosNpd } : {}) }));
      // Terminó el turno de un jugador: ¿algún jefe usa una acción legendaria?
      if (antes.ids.some((id) => de(id)?.tipo === 'pj')) {
        const npds = ps.filter((p) => p.tipo === 'npd' && tienePosT(p));
        if (npds.some((p) => ref.current.secretos?.[p.id]?.srd || ref.current.secretos?.[p.id]?.bloque)) {
          const srd = await cargarSrd();
          // Un jefe cuyo turno empieza ahora también puede (es el final del turno del jugador), y no gasta nada: sus usos se reponen enseguida
          const pend = legendariasPendientes(npds, (p) => fichaDeSecreto(ref.current.secretos?.[p.id], srd), usosNpd, new Set()).map((j) => ({ ...j, reponeYa: ahora.ids.includes(j.id) }));
          setLegPend(pend.length ? { tras: de(antes.ids.find((id) => de(id)?.tipo === 'pj'))?.datos?.nombre || '', jefes: pend } : null);
        }
      } else setLegPend(null);
    })();
  }, [claveTurno(estado), llevaDm, combate]); // eslint-disable-line react-hooks/exhaustive-deps
  // Bendición y otros dados que duran: si quien te los dio pierde la Concentración, se van de tu mazo
  const concAntes = useRef({});
  const firmaConc = participantes.map((p) => `${p.id}:${p.datos?.conc || ''}`).join('|');
  useEffect(() => {
    const antes = concAntes.current;
    concAntes.current = Object.fromEntries(participantes.map((p) => [p.id, p.datos?.conc || '']));
    participantes.forEach((p) => { if (antes[p.id] && antes[p.id] !== (p.datos?.conc || '')) emitir('finConcDe', { deId: p.id, carta: antes[p.id] }); });
  }, [firmaConc]); // eslint-disable-line react-hooks/exhaustive-deps
  // ---------- Invocaciones del club (Conjure Vermin): muerden a los enemigos que entran en su espacio o empiezan su
  // turno a 5 pies. Lo resuelve el cliente del DM (una vez por turno a cada uno): salvación, daño y condición.
  const yaMordidos = useRef(new Set());
  const morder = (lista) => {
    const k = claveTurno(ref.current.mesa?.estado || estado);
    const nuevos = lista.filter((m) => m.victima.tipo !== 'pj' && !yaMordidos.current.has(`${k}|${m.victima.id}`));
    if (!nuevos.length) return;
    nuevos.forEach((m) => yaMordidos.current.add(`${k}|${m.victima.id}`));
    hacer(async () => {
      for (const { dueno, victima, motivo } of nuevos) {
        const i = invocacionDe(dueno);
        if (!i) continue;
        const sec = ref.current.secretos?.[victima.id] || {};
        const mod = Number(sec.salv?.[i.salva] ?? sec.mods?.[i.salva] ?? 0) || 0;
        const dado = tirarD20().usado; const total = dado + mod; const cd = Number(i.cd) || 10;
        const supera = total >= cd;
        const d = tirarExpr(i.dano || '0');
        const n = supera ? (i.mitad ? Math.floor(d.total / 2) : 0) : d.total;
        await api.evento(mesaId, { tipo: 'nota', texto: `${i.nombre} de ${dueno.datos?.nombre}: ${victima.datos?.nombre} ${motivo === 'entra' ? 'entra en su espacio' : 'empieza su turno a su lado'} · salvación de ${i.salva} ${dado}${mod ? firma(mod) : ''} = ${total} contra CD ${cd} · ${supera ? (i.mitad ? `la supera: recibe la mitad de ${d.total}` : 'la supera: no le hace nada') : `falla: ${d.total}`}${n || !supera ? ` de ${i.tipo || 'daño'} ${d.texto}` : ''}${!supera && i.cond ? ` y queda ${nombreCondicion(i.cond).toLowerCase()}` : ''}.`, visibilidad: victima.oculto ? 'dm' : 'todos' });
        // Daño y condición en un solo cambio (dos seguidos pisarían los PG con una copia vieja)
        const cond = !supera && i.cond && CONDICIONES.some((c) => c.id === i.cond) ? { cond: { id: i.cond, on: true }, dur: { opcion: 'ini' } } : {};
        if (n > 0 || cond.cond) await acc.aplicar({ ...(n > 0 ? { dano: n, tipo: i.tipo || '' } : {}), ...cond }, [ref.current.participantes.find((p) => p.id === victima.id) || victima]);
      }
    });
  };
  useEffect(() => {
    if (!llevaDm || !combate) return;
    const ms = mordiscos({ participantes: ref.current.participantes, empiezan: [...turnoIds] });
    if (ms.length) morder(ms);
  }, [claveTurno(estado), llevaDm, combate]); // eslint-disable-line react-hooks/exhaustive-deps
  const posAntes = useRef(new Map());
  const firmaTodos = participantes.map((p) => `${p.id}:${p.pos?.tn}:${p.pos?.tx},${p.pos?.ty}`).join('|');
  useEffect(() => {
    const antes = posAntes.current;
    posAntes.current = new Map(participantes.map((p) => [p.id, p]));
    if (!llevaDm || !combate || !antes.size) return;
    const conInvoca = participantes.filter((p) => invocacionDe(p)?.dano);
    if (!conInvoca.length) return;
    const entran = participantes.filter((v) => {
      const a = antes.get(v.id);
      if (!a || !tienePosT(v) || !tienePosT(a) || (a.pos.tx === v.pos.tx && a.pos.ty === v.pos.ty && a.pos.tn === v.pos.tn)) return false;
      return !conInvoca.some((d) => dentroDeInvoca(invocacionDe(d), a)); // ya estaba dentro: no «entra»
    }).map((v) => v.id);
    if (!entran.length) return;
    const ms = mordiscos({ participantes, entran });
    if (ms.length) morder(ms);
  }, [firmaTodos, llevaDm, combate]); // eslint-disable-line react-hooks/exhaustive-deps
  // El jugador pide abrir, cerrar o forzar algo: le llega al DM, que decide
  const pedir = (p, it) => {
    if (!p) return;
    const verbo = { abrir: 'quiere abrir', cerrar: 'quiere cerrar', forzar: 'intenta forzar', 'abrir-obj': 'quiere abrir', desactivar: 'intenta desactivar', romper: 'quiere romper', 'abrir-secreta': 'quiere abrir', 'cerrar-secreta': 'quiere cerrar', buscar: 'busca', investigar: 'investiga', percibir: 'observa con atención' }[it.accion] || 'quiere usar';
    setAviso('Se lo pediste al DM.');
    // «puerta abierta» → «la puerta»: el estado ya lo dice el verbo
    const cosa = String(it.nombre || 'eso').replace(/\s+(abiert[ao]|cerrad[ao]|con llave|rot[ao])$/i, '').toLowerCase();
    const art = /^(puerta|ventana|trampilla|reja|cerradura|caja|mesa|cama|silla|estanter[ií]a|escalera)/.test(cosa) ? 'la ' : /^(cofre|ba[uú]l|port[oó]n|armario|barril|cajón)/.test(cosa) ? 'el ' : '';
    hacer(() => api.evento(mesaId, { tipo: 'peticion', texto: `${p.datos?.nombre} ${verbo} ${art}${cosa}.`, datos: { ...it, quien: p.id } }));
    // Abrir o forzar algo con una trampa enlazada: le avisa al DM
    if (it.tn != null && it.x != null && ['abrir', 'forzar', 'abrir-obj', 'romper', 'abrir-secreta'].includes(it.accion)) avisarTrampas(p, it.tn, trampasAlUsar(nivelDe(it.tn), it.x, it.y, 'abrir'));
  };
  // Peticiones ya contestadas: se recuerdan en este navegador (al refrescar no vuelven), y las de hace más de
  // 30 minutos se dan por vencidas
  const claveRes = `zazu_mesa_resueltas_${mesaId}`;
  const [resueltas, setResueltasRaw] = useState(() => { try { return new Set(JSON.parse(localStorage.getItem(claveRes) || '[]')); } catch { return new Set(); } });
  const setResueltas = (f) => setResueltasRaw((r) => { const n = f(r); try { localStorage.setItem(claveRes, JSON.stringify([...n].slice(-200))); } catch { /* sin almacenamiento */ } return n; });
  const vigente = (e) => !e.created_at || Date.now() - new Date(e.created_at).getTime() < 30 * 60 * 1000;
  const peticiones = llevaDm ? eventos.filter((e) => e.tipo === 'peticion' && !resueltas.has(e.id) && vigente(e)).slice(-3) : [];
  const resolver = (e, est) => {
    setResueltas((r) => new Set([...r, e.id]));
    if (est) acc.puerta(e.datos.tn, e.datos.x, e.datos.y, est);
    else hacer(() => api.evento(mesaId, { tipo: 'nota', texto: `No se puede: ${e.texto.replace(/\.$/, '')}.` }));
  };
  // ---------- Combate: objetivos que ve mi personaje, economía del turno y lo que declaro
  const objetivos = useMemo(() => (yo ? objetivosDe({ yo, participantes, estado, nivelDe, flanqueados }) : []), [yo, participantes, estado.tactico, estado.sinNiebla, estado.sinCobertura, estado.flanqueo, estado.espalda, estado.hora, flanqueados]); // eslint-disable-line react-hooks/exhaustive-deps
  const claveObj = JSON.stringify(objetivos);
  useEffect(() => { if (!esDm) emitir('objetivos', objetivos); }, [claveObj, esDm]); // eslint-disable-line react-hooks/exhaustive-deps
  const miEcon = yo ? econDe(yo, estado) : null;
  const miTurnoYa = !!(yo && turnoIds.has(yo.id));
  useEffect(() => { if (!esDm) emitir('econMesa', { combate, miTurno: miTurnoYa, econ: miEcon, ini: yo?.iniciativa ?? null, yoId: yo?.id || null }); }, [combate, miTurnoYa, JSON.stringify(miEcon), esDm, yo?.iniciativa, yo?.id]);
  // Mis cartas de apoyo (curar, Bendición, Inspiración…), para la ficha de un aliado
  const [apoyos, setApoyos] = useState(() => ultimo('apoyosMesa') || []);
  useEffect(() => escuchar('apoyosMesa', (l) => setApoyos(l || [])), []);
  // Dar un dado de apoyo o un Augurio: le llega al jugador (o al DM si es un NPD)
  useEffect(() => {
    const a = escuchar('apoyo', ({ objetivos, dado }) => {
      const mio = ref.current.participantes.find((p) => p.tipo === 'pj' && p.user_id === uid);
      const nombre = mio?.datos?.nombre || 'Alguien';
      hacer(async () => {
        for (const id0 of objetivos) {
          const id = id0 === 'yo' ? mio?.id : id0;
          const t = ref.current.participantes.find((p) => p.id === id);
          if (!t) continue;
          if (t.tipo === 'pj' && !t.datos?.prueba) await api.evento(mesaId, { tipo: 'orden', texto: `${nombre} le da ${dado.nombre} a ${t.datos?.nombre}.`, datos: { objetivo: t.id, dadoApoyo: { ...dado, de: nombre, deId: mio?.id || null, conc: !!dado.persistente } } });
          else await api.evento(mesaId, { tipo: 'nota', texto: `${nombre} le da ${dado.nombre} (+1d${dado.caras} a ${dado.cuando}) a ${t.datos?.nombre}: el DM lo suma.` });
        }
      });
    });
    const b = escuchar('augurioA', ({ objetivoId, objetivoNombre, valor }) => {
      const mio = ref.current.participantes.find((p) => p.tipo === 'pj' && p.user_id === uid);
      const t = ref.current.participantes.find((p) => p.id === objetivoId);
      const nombre = mio?.datos?.nombre || 'Alguien';
      hacer(() => (t?.tipo === 'pj' && !t.datos?.prueba
        ? api.evento(mesaId, { tipo: 'orden', texto: `${nombre} usa su Augurio: la próxima tirada de d20 de ${objetivoNombre} será un ${valor}.`, datos: { objetivo: t.id, augurio: valor, de: nombre } })
        : api.evento(mesaId, { tipo: 'nota', texto: `${nombre} usa su Augurio: la próxima tirada de d20 de ${objetivoNombre} será un ${valor}.` })));
    });
    // Un rasgo que se prepara tras un descanso largo (Augurio…) y la partida empezó sin él: se le pide al DM
    const c = escuchar('pedirActivacion', ({ clave, que, detalle }) => {
      const mio = ref.current.participantes.find((p) => p.tipo === 'pj' && p.user_id === uid);
      if (!mio) return;
      hacer(() => api.evento(mesaId, { tipo: 'peticion', texto: `${mio.datos?.nombre} pide preparar su ${que}${detalle ? ` (${detalle})` : ''}: es de descanso largo y la partida empezó sin él.`, datos: { accion: 'activar', clave, que, quien: mio.id } }));
    });
    return () => { a(); b(); c(); };
  }, [uid]); // eslint-disable-line react-hooks/exhaustive-deps
  const gastar = (p, patch, extra = {}) => {
    const e = { ...econDe(p, estado), ...patch };
    const datos = { ...p.datos, econ: e, ...extra };
    actualizarParticipanteLocal(p.id, { datos });
    return hacer(() => api.cambiarParticipante(p.id, { datos }));
  };
  // Lo que costaba cada declaración, por si el jugador la cierra sin tirar: entonces no gasta la acción
  const econAntes = useRef({});
  useEffect(() => escuchar('anularDeclarar', ({ hilo }) => {
    const mio = ref.current.participantes.find((p) => p.tipo === 'pj' && p.user_id === uid);
    const antes = econAntes.current[hilo]; delete econAntes.current[hilo];
    if (!mio || !antes) return;
    const est = { ...ESTADO_INICIAL, ...(ref.current.mesa?.estado || {}) };
    if (est.modo !== 'combate' || claveTurno(est) !== antes.k) return; // ya pasó el turno: queda como estaba
    const datos = { ...mio.datos, econ: antes.econ, declara: null };
    actualizarParticipanteLocal(mio.id, { datos });
    hacer(async () => {
      await api.cambiarParticipante(mio.id, { datos });
      await api.evento(mesaId, { tipo: 'nota', texto: `${mio.datos?.nombre} no usa ${antes.carta}: no gasta la acción.` });
    });
  }), [uid]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => escuchar('declarar', (d) => {
    const mio = ref.current.participantes.find((p) => p.tipo === 'pj' && p.user_id === uid);
    if (!mio) return;
    const est = { ...ESTADO_INICIAL, ...(ref.current.mesa?.estado || {}) };
    const enCombate = est.modo === 'combate';
    const e = econDe(mio, est);
    const patch = !enCombate ? {} : d.coste === 'b' ? { b: 1 } : d.coste === 'a' ? (d.ataque ? { a: 1, at: (e.at || 0) + 1 } : { a: 1 }) : {};
    const motivos = d.motivos?.length ? ` (${d.modo !== 'normal' ? `${d.modo}: ` : ''}${d.motivos.join(', ')})` : '';
    if (d.hilo) econAntes.current[d.hilo] = { econ: e, k: claveTurno(est), carta: d.carta };
    const datos = { ...mio.datos, econ: { ...e, ...patch }, declara: { carta: d.carta, obj: d.objetivoId, k: claveTurno(est), at: Date.now() }, ...(d.objetivoId ? {} : {}) };
    actualizarParticipanteLocal(mio.id, { datos });
    hacer(async () => {
      await api.cambiarParticipante(mio.id, { datos });
      await api.evento(mesaId, { tipo: 'declara', texto: `${mio.datos?.nombre} declara ${d.carta}${d.objetivoNombre ? ` contra ${d.objetivoNombre}` : ''}${d.coste ? ` · ${NOMBRE_COSTE[d.coste].toLowerCase()}` : ''}${motivos}.`, datos: { de: mio.id, obj: d.objetivoId } });
    });
  }), [uid]); // eslint-disable-line react-hooks/exhaustive-deps
  // Combate empezado sin nadie con iniciativa (solo jugadores): cuando el primero tira, el DM le da el turno
  // Al empezar, se espera a que todos los jugadores tiren: entonces empieza quien sacó más
  useEffect(() => {
    if (!llevaDm || !combate) return;
    if (estado.esperaIni) {
      if (participantes.some((p) => p.tipo === 'pj' && p.iniciativa == null)) return;
      const primero = ordenIniciativa(participantes)[0];
      if (!primero) return;
      acc.cambiarEstado({ turno: primero.id, esperaIni: false });
      hacer(() => api.evento(mesaId, { tipo: 'turno', texto: `Están todas las iniciativas: ${ordenIniciativa(participantes).filter((p) => !p.oculto).map((p) => `${p.datos?.grupoNombre || p.datos?.nombre} ${p.iniciativa}`).join(' · ')}. Empieza ${primero.datos?.grupoNombre || primero.datos?.nombre}.` }));
      return;
    }
    if (estado.turno) return;
    const primero = ordenIniciativa(participantes)[0];
    if (primero) acc.cambiarEstado({ turno: primero.id });
  }, [llevaDm, combate, estado.turno, estado.esperaIni, participantes.map((p) => p.iniciativa).join()]); // eslint-disable-line react-hooks/exhaustive-deps

  // Tiradas de ataque de los jugadores: el DM las resuelve contra la CA (que solo él ve) y aplica el daño
  const vistoAtq = useRef(null);
  const [porResolver, setPorResolver] = useState([]);
  const [desvio, setDesvio] = useState({}); // daño amigo: atacante → aliado que recibe el próximo daño
  useEffect(() => {
    if (!cargado) return;
    const maxId = Math.max(0, ...eventos.map((e) => e.id));
    if (vistoAtq.current == null) { vistoAtq.current = maxId; return; }
    const nuevos = eventos.filter((e) => e.id > vistoAtq.current);
    vistoAtq.current = maxId;
    nuevos.filter((e) => e.tipo === 'tirada' && e.datos?.ataque?.deId !== yo?.id && !esDm).slice(-2).forEach((e) => setAviso(e.texto));
    // El dado que salió, grande en pantalla para todos (en combate, solo del que tiene el turno)
    const tiro = [...nuevos].reverse().find((e) => e.datos?.tiro && (!combate || turnoIds.has(e.datos.tiro.deId) || e.datos.tiro.deId === 'dm'));
    if (tiro) setDadoGrande({ id: tiro.id, ...tiro.datos.tiro });
    if (llevaDm) {
      const atq = nuevos.filter((e) => e.tipo === 'tirada' && (e.datos?.ataque?.objetivoId || (e.datos?.ataque?.area && e.datos.ataque.fase === 'dano')) && !(e.datos.ataque.cura && participantes.some((p) => p.id === e.datos.ataque.objetivoId && p.tipo === 'pj' && !p.datos?.prueba)));
      // Una tirada repetida (Inspiración Heroica, Afortunado) o una nueva del mismo hilo reemplaza a la anterior
      const mismoPaso = (e, x) => e.datos.ataque.fase === x.datos.ataque.fase && ((e.datos.ataque.hilo && e.datos.ataque.hilo === x.datos.ataque.hilo) || (e.datos.ataque.repite && e.datos.ataque.deId === x.datos.ataque.deId));
      if (atq.length) setPorResolver((l) => [...l.filter((x) => !atq.some((e) => mismoPaso(e, x))), ...atq.filter((e, i) => !atq.slice(i + 1).some((y) => mismoPaso(y, e)))].slice(-6));
    }
  }, [eventos, cargado]); // eslint-disable-line react-hooks/exhaustive-deps
  // «Terminar turno» desde el mazo (también con la carta grande abierta)
  const refTurno = useRef({});
  useEffect(() => escuchar('terminarTurno', () => { if (refTurno.current.miTurno) refTurno.current.pasar(); }), []);
  // Las tarjetas flotantes del DM van todas a una misma columna (con un portal), así no se pisan entre ellas
  const [pila, setPila] = useState(null);
  const enPila = (nodo) => (pila ? createPortal(nodo, pila) : nodo);
  // Bandeja de pendientes del DM: cuántas tarjetas esperan (ataques, salvaciones, la guarida, pedidos) y plegarla
  const [nPendientes, setNPendientes] = useState(0);
  const [pilaMin, setPilaMin] = useState(false);
  // Mi golpe espera el veredicto del DM: se marca en mi carta de la tira de iniciativa
  const [esperaDm, setEsperaDm] = useState(null);
  useEffect(() => escuchar('esperaDm', setEsperaDm), []);
  useEffect(() => { if (!combate) setEsperaDm(null); }, [combate]);
  useEffect(() => {
    if (!pila) return undefined;
    const contar = () => setNPendientes([...pila.children].filter((c) => !c.classList.contains('zmesa-pila-cab')).reduce((n, c) => n + (c.classList.contains('zmesa-peticiones') ? Math.max(1, c.children.length) : 1), 0));
    contar();
    const mo = new MutationObserver(contar); mo.observe(pila, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [pila]);
  // ---------- Señales en el mapa: viajan por el aviso del canal y se borran solas a los pocos segundos
  const [senales, setSenales] = useState([]);
  const recibirSenal = (sn) => {
    setSenales((l) => (l.some((x) => x.id === sn.id) ? l : senalesVigentes([...l, sn])));
    sonar('ping');
  };
  useEffect(() => escuchar('senalMesa', recibirSenal), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!senales.length) return undefined;
    const t = setTimeout(() => setSenales((l) => senalesVigentes(l)), 1000);
    return () => clearTimeout(t);
  }, [senales]);
  const enviarSenal = (k, x, y, tn) => {
    const sn = nuevaSenal(k, x, y, tn, esDm ? 'DM' : yo?.datos?.nombre || '');
    if (!sn) return;
    recibirSenal(sn);
    canal.current?.avisar({ senal: sn });
  };
  // ---------- Ilusiones de los jugadores (se guardan en sus propios datos de la mesa)
  const [creandoIlu, setCreandoIlu] = useState(null); // { x, y, tn }
  const magiaIlu = !esDm ? (yo?.datos?.rasgos?.ilusion || []) : [];
  const guardarIlusiones = (pid, cambiar) => {
    const q = ref.current.participantes.find((p) => p.id === pid);
    if (!q) return;
    const datos = { ...q.datos, ilusiones: cambiar(q.datos?.ilusiones || []) };
    actualizarParticipanteLocal(q.id, { datos });
    hacer(() => api.cambiarParticipante(q.id, { datos }));
  };
  const crearIlusion = (il) => {
    if (!yo) return;
    guardarIlusiones(yo.id, (l) => ponerIlusion(l, il));
    setCreandoIlu(null);
    sonar('ilusion');
    hacer(() => api.evento(mesaId, { tipo: 'nota', texto: `${yo.datos?.nombre || 'Alguien'} usa ${il.carta}: ${nombreIlusion(il)}.`, visibilidad: 'dm' }));
  };
  const quitarIlusionDe = (il) => guardarIlusiones(il.pid, (l) => quitarIlusion(l, il.id));
  const investigarIlusion = (p, il) => {
    accionEnMapa(p, `${p.datos?.nombre} examina de cerca: ${nombreIlusion(il).toLowerCase()}.`, 'Investiga algo raro');
    hacer(() => api.evento(mesaId, { tipo: 'nota', texto: `${nombreIlusion(il)} es una ilusión de ${il.de}${il.carta ? ` (${il.carta})` : ''}. Si ${p.datos?.nombre} supera una prueba de Investigación contra la CD de conjuros de ${il.de}, descubre que es falsa.`, visibilidad: 'dm' }));
  };

  // ---------- Áreas (Bola de Fuego, Manos Ardientes, Telaraña…): se apuntan en el mapa y todos las ven antes de que caigan
  const [apuntando, setApuntando] = useState(null); // { key, carta, area, salv, cura, persistente, punto, fija }
  useEffect(() => escuchar('apuntarArea', (a) => { setApuntando({ ...a, punto: null, fija: false }); setAviso(`${a.carta}: mueve el mouse por el mapa y haz clic para fijar el área.`); }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const tArea = useRef(null);
  // Quien lanza: el jugador, o el monstruo del DM que hace un ataque en área (aliento, explosión…)
  const lanzador = apuntando?.pid ? participantes.find((p) => p.id === apuntando.pid) : yo;
  const publicarArea = (patch, pid = apuntando?.pid || yo?.id) => {
    const q = ref.current.participantes.find((p) => p.id === pid);
    if (!q) return;
    const datos = { ...q.datos, apunta: patch ? { ...(q.datos?.apunta || {}), ...patch } : null };
    actualizarParticipanteLocal(q.id, { datos });
    clearTimeout(tArea.current);
    tArea.current = setTimeout(() => hacer(() => api.cambiarParticipante(q.id, { datos: { ...(ref.current.participantes.find((p) => p.id === q.id)?.datos || {}), apunta: datos.apunta } })), 220);
  };
  // La guarida no está en el mapa: su zona (niebla, oscuridad…) se pone donde el DM elija, sin alcance
  const origenArea = (p) => (esGuarida(p) ? { x: p.datos.apunta.px, y: p.datos.apunta.py, s: 1 } : origenDe(p));
  const pisoArea = (p) => (esGuarida(p) ? p.datos.apunta.tn : p.pos.tn);
  const celdasDeApunta = (p) => {
    const a = p.datos?.apunta;
    if (!a || (!tienePosT(p) && !esGuarida(p)) || a.px == null) return [];
    return celdasArea(nivelDe(pisoArea(p)), a.area, origenArea(p), { x: a.px, y: a.py });
  };
  const areasMapa = participantes.filter((p) => p.datos?.apunta?.px != null && (tienePosT(p) || (esGuarida(p) && p.datos.apunta.tn))).map((p) => {
    const a = p.datos.apunta;
    const inv = a.mueve ? invocacionDe(p) : null;
    const fuera = inv ? Math.max(Math.abs(a.px - inv.x), Math.abs(a.py - inv.y)) > Math.floor((inv.sigue || 0) / 5)
      : !esGuarida(p) && !areaEnAlcance(a.area, origenDe(p), { x: a.px, y: a.py });
    const cura = !!a.cura;
    return { id: p.id, tn: pisoArea(p), celdas: celdasDeApunta(p), fija: !!a.fija, fuera, etiqueta: `${a.carta}${a.fija ? '' : '…'}`,
      color: cura ? 'rgba(34,197,94,.28)' : a.persistente ? 'rgba(168,85,247,.28)' : 'rgba(239,68,68,.3)', borde: cura ? '#4ade80' : a.persistente ? '#c084fc' : '#f87171' };
  });
  const miArea = areasMapa.find((a) => a.id === (apuntando?.pid || yo?.id));
  // Invocaciones del club en el mapa (enjambres): todos las ven
  const invocacionesMapa = participantes.filter((p) => invocacionDe(p) && !p.oculto).map((p) => ({ id: p.id, ...invocacionDe(p), de: p.datos?.nombre || '' }));
  const afectadosMios = miArea ? dentroDelArea(participantes, miArea.tn, miArea.celdas) : [];
  const lanzarArea = () => {
    if (!apuntando || !miArea || miArea.fuera) return;
    const objetivos = afectadosMios.filter((p) => p.id !== apuntando.pid).map((p) => ({ id: p.id, nombre: p.datos?.nombre || '?' }));
    const pid = apuntando.pid || yo?.id;
    // Invocación del club (Conjure Vermin): queda en el mapa con lo que necesita para morder; no hace daño al aparecer
    if (apuntando.invocar || apuntando.moverInvoca) {
      const q = ref.current.participantes.find((p) => p.id === pid);
      const a = q?.datos?.apunta;
      if (!q || a?.px == null) return;
      const base = apuntando.moverInvoca ? invocacionDe(q) : { carta: apuntando.carta, ...apuntando.invocar, s: apuntando.invocar.casillas || 1 };
      const invoca = { ...base, tn: a.tn ?? q.pos.tn, x: a.px, y: a.py };
      const datos = { ...q.datos, apunta: null, invoca };
      actualizarParticipanteLocal(q.id, { datos });
      // Al momento: lo que el mazo declare enseguida (areaLista → declarar) parte de estos datos y no los pisa
      ref.current = { ...ref.current, participantes: ref.current.participantes.map((p) => (p.id === q.id ? { ...p, datos } : p)) };
      setApuntando(null);
      hacer(async () => {
        await api.cambiarParticipante(q.id, { datos });
        await api.evento(mesaId, { tipo: 'nota', texto: apuntando.moverInvoca ? `${q.datos?.nombre} mueve ${String(invoca.nombre).toLowerCase()}.` : `${q.datos?.nombre} lanza ${apuntando.carta}: aparece ${String(invoca.nombre).toLowerCase()}${objetivos.length ? ` sobre ${objetivos.map((o) => o.nombre).join(', ')}` : ''}.` });
      });
      if (apuntando.invocar) emitir('areaLista', { key: apuntando.key, objetivos: [] });
      return;
    }
    if (apuntando.soloZona) {
      // Zona de la guarida (niebla, oscuridad…): no hace daño; queda en el mapa hasta su próximo turno
      hacer(() => api.evento(mesaId, { tipo: 'nota', texto: `${apuntando.carta} cubre la zona${objetivos.length ? `: ${objetivos.map((o) => o.nombre).join(', ')} quedan dentro` : ''}.` }));
    } else if (apuntando.dm) {
      // Ataque en área de un monstruo: el DM tira el daño y le sale la tarjeta para resolver salvaciones
      const d = tirarExpr(apuntando.dano || '0');
      const quien = participantes.find((p) => p.id === pid);
      hacer(() => api.evento(mesaId, { tipo: 'tirada', texto: `${quien?.datos?.nombre || 'Un monstruo'} · ${apuntando.carta}: ${d.total} de daño ${d.texto} · contra ${objetivos.length} en el área`, visibilidad: 'todos',
        datos: { ataque: { area: true, fase: 'dano', objetivos, total: d.total, carta: apuntando.carta, salv: apuntando.salv, cd: apuntando.cd, mitad: apuntando.mitad !== false, tipoDano: apuntando.tipoDano || '', de: quien?.datos?.nombre || '', deId: pid } } }));
    } else emitir('areaLista', { key: apuntando.key, objetivos });
    publicarArea({ fija: true, lanzada: true }, pid);
    setApuntando(null);
    // Las áreas que no duran se borran solas un rato después del impacto
    if (!apuntando.persistente) setTimeout(() => publicarArea(null, pid), 9000);
  };
  // Si se termina la concentración en ese conjuro, su área desaparece
  useEffect(() => {
    const a = yo?.datos?.apunta;
    if (a?.lanzada && a.persistente && a.conc && yo.datos?.conc !== a.carta) publicarArea(null);
    // La invocación se va con la concentración (o si el jugador ya no se concentra en ella)
    const inv = invocacionDe(yo);
    if (inv && yo.datos?.conc !== inv.carta) {
      const datos = { ...yo.datos, invoca: null };
      actualizarParticipanteLocal(yo.id, { datos });
      hacer(async () => {
        await api.cambiarParticipante(yo.id, { datos: { ...(ref.current.participantes.find((p) => p.id === yo.id)?.datos || datos), invoca: null } });
        await api.evento(mesaId, { tipo: 'nota', texto: `${inv.nombre} de ${yo.datos?.nombre} desaparece.` });
      });
    }
  }, [yo?.datos?.conc]); // eslint-disable-line react-hooks/exhaustive-deps
  // La invocación sigue a quien la lanzó: al moverse, se le acerca hasta «sigue» pies y queda a su lado
  // Solo si estaba a su lado (escoltándolo): si el jugador la llevó sobre un enemigo, se queda ahí
  const firmaYo = yo && tienePosT(yo) ? `${yo.pos.tn}:${yo.pos.tx},${yo.pos.ty}` : '';
  const yoAntes = useRef(null);
  useEffect(() => {
    const antes = yoAntes.current;
    yoAntes.current = yo && tienePosT(yo) ? { ...yo, pos: { ...yo.pos } } : null;
    const inv = invocacionDe(yo);
    if (!inv || !firmaYo || !antes || !junto(inv, antes)) return;
    const nv = nivelDe(yo.pos.tn);
    const n = seguirA(nv, inv, yo);
    if (!n) return;
    const datos = { ...yo.datos, invoca: { ...inv, ...n } };
    actualizarParticipanteLocal(yo.id, { datos });
    hacer(() => api.cambiarParticipante(yo.id, { datos: { ...(ref.current.participantes.find((p) => p.id === yo.id)?.datos || datos), invoca: { ...inv, ...n } } }));
  }, [firmaYo]); // eslint-disable-line react-hooks/exhaustive-deps
  const moverInvocacion = () => {
    const inv = invocacionDe(yo);
    if (!inv) return;
    const pasos = Math.floor((inv.sigue || 0) / 5);
    setApuntando({ moverInvoca: true, carta: inv.nombre, area: { forma: 'cuadrado', casillas: inv.s, pies: inv.s * 5, alcance: { tipo: 'distancia', pies: inv.sigue, casillas: pasos } }, punto: null, fija: false });
    setAviso(`${inv.nombre}: haz clic donde quieres llevarlo (hasta ${inv.sigue} pies de donde está).`);
  };

  // ---------- Trampas: si alguien pisa una armada, le salta al DM
  const [trampas, setTrampas] = useState([]);
  const avisarTrampas = (p, tn, lista) => lista.forEach((o) => {
    const t = datosTrampa(o);
    const verbo = { cuerda: 'tropieza con', acercarse: 'se acerca a', abrir: 'activa al abrir', tocar: 'activa al tocar' }[t.activador] || 'pisa';
    hacer(() => api.evento(mesaId, { tipo: 'trampa', texto: `${p.datos?.nombre} ${verbo} una trampa${t.nombreT ? ` (${t.nombreT})` : ''}.`, visibilidad: 'dm', datos: { trampa: true, quien: p.id, tn, objId: o.id } }));
  });
  const revisarTrampas = (p, celdas, tn) => {
    const nv = nivelDe(tn);
    if (!nv) return;
    avisarTrampas(p, tn, trampasAlPasar(nv, celdas));
    // Lava o brasas: le avisa al DM igual que una trampa (sin salvación: el DM decide el daño)
    if (!p.datos?.vuela && celdas.some(([x, y]) => celdaT(nv, x, y) === '^')) hacer(() => api.evento(mesaId, { tipo: 'trampa', texto: `${p.datos?.nombre} pisa lava o brasas.`, visibilidad: 'dm', datos: { trampa: true, lava: true, quien: p.id, tn } }));
  };
  useEffect(() => {
    if (!llevaDm || !cargado) return;
    const nuevas = eventos.filter((e) => e.tipo === 'trampa' && e.id > (vistoTrampa.current ?? Infinity));
    if (vistoTrampa.current == null) { vistoTrampa.current = Math.max(0, ...eventos.map((e) => e.id)); return; }
    vistoTrampa.current = Math.max(vistoTrampa.current, ...eventos.map((e) => e.id));
    nuevas.forEach((e) => {
      const q = participantes.find((x) => x.id === e.datos.quien);
      const o = e.datos.lava ? { id: 'lava', k: 'lava', terreno: true, nombreT: 'la lava', dano: '4d10 fuego', salv: '' } : nivelDe(e.datos.tn)?.obj?.find((x) => x.id === e.datos.objId);
      // Una cuerda o una placa puede disparar otra trampa enlazada: la tarjeta muestra la que hace el daño
      const enl = !o?.terreno && (o?.dispara || o?.disparaEn) ? nivelDe(e.datos.tn)?.obj?.find((x) => (o.dispara ? x.id === o.dispara : esTrampa(x) && x.x === o.disparaEn[0] && x.y === o.disparaEn[1])) : null;
      if (o && q) setTrampas((l) => [...l, { id: `e${e.id}`, quien: q, tn: e.datos.tn, o: o.terreno ? o : datosTrampa(o), enlazada: enl ? datosTrampa(enl) : null }]);
    });
  }, [eventos, cargado]); // eslint-disable-line react-hooks/exhaustive-deps
  const vistoTrampa = useRef(null);
  const dispararTrampa = (t, modo) => {
    setTrampas((l) => l.filter((x) => x.id !== t.id));
    if (modo === 'ignorar') return;
    if (t.o.terreno) { const d = tirarExpr(t.o.dano); acc.aplicar({ dano: modo === 'mitad' ? Math.floor(d.total / 2) : d.total }, [t.quien]); return; }
    acc.objeto(t.tn, [t.o.id, ...(t.enlazada ? [t.enlazada.id] : [])], { disparada: true, descubierta: true }, `¡La trampa se dispara!${t.o.nombreT ? ` ${t.o.nombreT}.` : ''}${t.enlazada ? ` ${t.enlazada.nombreT}.` : ''}${(t.enlazada || t.o).efecto ? ` ${(t.enlazada || t.o).efecto}` : ''}`);
    acc.alerta((estado.alerta || 0) + (Number(t.o.alerta) || 1));
    if (t.enlazada) t = { ...t, o: { ...t.enlazada, id: t.o.id } };
    if (!t.o.dano && modo !== 'salv') return;
    if (modo === 'salv') { acc.pedirPrueba({ que: `s:${t.o.salv || 'DES'}`, cd: t.o.cd || 13, oculta: false }, [t.quien]); return; }
    const d = tirarExpr(String(t.o.dano || '2d10'));
    const n = modo === 'mitad' ? Math.floor(d.total / 2) : d.total;
    acc.aplicar({ dano: n }, [t.quien]);
  };
  const [dadoGrande, setDadoGrande] = useState(null);
  useEffect(() => { if (!dadoGrande) return undefined; const t = setTimeout(() => setDadoGrande(null), 2600); return () => clearTimeout(t); }, [dadoGrande?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // Historial de tiradas de cada jugador (las últimas 8), para la tira vertical del costado
  const historial = useMemo(() => {
    const m = new Map();
    eventos.forEach((e) => { const t = e.datos?.tiro; if (!t?.deId) return; if (!m.has(t.deId)) m.set(t.deId, []); m.get(t.deId).push({ id: e.id, texto: e.texto, dm: e.visibilidad === 'dm', ...t }); });
    return participantes.filter((p) => p.tipo === 'pj' && m.has(p.id)).map((p) => ({ p, tiros: m.get(p.id).slice(-8).reverse() }));
  }, [eventos, participantes]);
  const caDe = (p) => (p.tipo === 'pj' ? Number(p.datos?.ca) || 10 : Number(secretos[p.id]?.ca) || 10);
  // Hilos: todo lo de una misma declaración (ataque → impacto → daño) junto, con los pasos ya resueltos
  const [hilos, setHilos] = useState({}); // hilo → { titulo, pasos: [{ t, tono }], espera }
  const hiloDe = (e) => e.datos?.ataque?.hilo || `e${e.id}`;
  const cerrarAtq = (e, paso = null) => {
    setPorResolver((l) => l.filter((x) => x.id !== e.id));
    const h = hiloDe(e);
    setHilos((m) => {
      const prev = m[h] || { titulo: tituloHilo(e), pasos: [] };
      if (!paso) { const n = { ...m }; delete n[h]; return n; }
      return { ...m, [h]: { ...prev, pasos: [...prev.pasos, paso], espera: paso.espera || null } };
    });
  };
  const cerrarHilo = (h) => { setPorResolver((l) => l.filter((x) => hiloDe(x) !== h)); setHilos((m) => { const n = { ...m }; delete n[h]; return n; }); };
  // El DM anuncia el resultado de un golpe: a todos como nota y, si atacó un jugador, a su mazo para que se abra
  // (o se cierre) la ventana del daño
  // Acción de guarida que pide salvación («todos en el suelo salvan DES CD 15 o caen derribados»): la piden los
  // jugadores, las criaturas del DM tiran solas y la tarjeta de resultados aplica el efecto a quien falla. Si es
  // un área (un cuadrado de 10 pies…), entran todos los del piso y el DM saca de la lista a los que quedan fuera.
  const salvacionGuarida = (g, a) => {
    const sv = leerSalvacion(a.t);
    if (!sv) {
      // Sin salvación pero con tamaño («una nube de 20 pies»): una zona en el mapa que el DM pone donde quiera
      const pies = Number(/(\d+)\s*pies/i.exec(a.t || '')?.[1]);
      if (pies > 0) {
        const forma = /cubo|cuadrado/i.test(a.t) ? 'cubo' : /l[ií]nea/i.test(a.t) ? 'linea' : 'esfera';
        acc.apuntarAreaDm(g, { carta: a.n, soloZona: true, persistente: true, area: { forma, pies, casillas: Math.max(1, Math.round(pies / 5)), alcance: { tipo: 'distancia', pies: 9999, casillas: 2000 } } });
      }
      return;
    }
    const tn = participantes.find((p) => p.tipo === 'pj' && tienePosT(p))?.pos.tn;
    const lista = participantes.filter((p) => !esGuarida(p) && tienePosT(p) && (!tn || p.pos.tn === tn) && !p.oculto && !p.datos?.caido && !(Number(p.datos?.altura) > 0));
    if (!lista.length) return;
    acc.pedirGrupal({ que: `s:${sv.car}`, cd: sv.cd, oculta: false }, lista, { grupo: false, titulo: `${g.datos?.nombre || 'Guarida'} · ${a.n}`, efecto: { dano: sv.dano, tipo: sv.tipo, cond: sv.cond, mitad: sv.mitad } });
    if (sv.area) setAviso(`${a.n}: afecta a un área. En la tarjeta de resultados saca con × a quien quedó fuera.`);
  };
  // La zona de la guarida dura hasta su próximo turno
  useEffect(() => {
    if (!llevaDm || !turno || !esGuarida(turno) || !turno.datos?.apunta?.lanzada) return;
    publicarArea(null, turno.id);
  }, [estado.turno]); // eslint-disable-line react-hooks/exhaustive-deps
  const anunciarGolpe = (a, texto, veredicto) => {
    const atacante = participantes.find((p) => p.id === a.deId);
    hacer(() => (atacante?.tipo === 'pj'
      ? api.evento(mesaId, { tipo: 'orden', texto, datos: { objetivo: atacante.id, veredicto: { hilo: a.hilo, ...veredicto } } })
      : api.evento(mesaId, { tipo: 'nota', texto })));
  };
  const tituloHilo = (e) => { const a = e.datos.ataque; return `${a.de} · ${a.carta}${a.objetivoNombre ? ` → ${a.objetivoNombre}` : ''}`; };
  const hilosVista = (() => {
    const orden = []; const por = new Map();
    porResolver.forEach((e) => { const h = hiloDe(e); if (!por.has(h)) { orden.push(h); } por.set(h, e); });
    Object.entries(hilos).forEach(([h, v]) => { if (!por.has(h) && v.espera) { orden.push(h); por.set(h, null); } });
    return orden.map((h) => ({ id: h, e: por.get(h), titulo: hilos[h]?.titulo || (por.get(h) ? tituloHilo(por.get(h)) : ''), pasos: hilos[h]?.pasos || [], espera: hilos[h]?.espera })).slice(-5);
  })();
  // Una tarjeta para lo que el DM tiene que resolver (ataque, daño, curación o área)
  const cartaAtq = (e) => {
                const a = e.datos.ataque;
                if (a.area) return <TarjetaArea key={e.id} e={e} participantes={participantes} secretos={secretos} acc={acc} eventos={eventos} auto={!!estado.autoDm} onCerrar={() => cerrarAtq(e)} />;
                const obj0 = participantes.find((p) => p.id === a.objetivoId);
                const desviado = a.fase === 'dano' && desvio[a.deId] ? participantes.find((p) => p.id === desvio[a.deId]) : null;
                const obj = desviado || obj0;
                if (!obj) return null;
                if (a.fase === 'golpe' && a.golpes?.length > 1) {
                  // Varios golpes (Rayo Abrasador, Estallido Sobrenatural…) contra un objetivo: cuántos impactan
                  const ca = caDe(obj) + (Number(a.cob) || 0);
                  const da = a.golpes.map((g) => !g.nat1 && (g.nat20 || g.total >= ca));
                  const n = da.filter(Boolean).length; const crit = a.golpes.some((g, i) => da[i] && g.nat20);
                  return (
                    <div key={e.id} className={`zmesa-peticion zflot is-ataque ${n ? 'is-impacta' : 'is-falla'}`}>
                      <span><b>{a.de}</b> → {obj.datos?.nombre} con {a.carta}, {a.golpes.length} golpes contra CA {ca}{a.cob ? ` (+${a.cob} cobertura)` : ''}: {a.golpes.map((g, i) => <i key={i} className={da[i] ? 'is-da' : 'is-no'}>{g.total}{g.nat20 ? '!' : ''}</i>)} · <b>{n ? `impactan ${n}` : 'fallan todos'}</b></span>
                      <div className="zmesa-fila">
                        <button className="zmesa-btn is-oro" onClick={() => { anunciarGolpe(a, `${a.de} ${n ? `impacta ${n} de ${a.golpes.length} veces a ${obj.datos?.nombre}${crit ? ' (con un crítico)' : ''}: que tire el daño` : `falla todos sus golpes a ${obj.datos?.nombre}`}.`, { impacta: n > 0, impactan: n, critico: crit, objetivoNombre: obj.datos?.nombre }); cerrarAtq(e, { t: `${n} de ${a.golpes.length} impactan`, tono: n ? 'ok' : 'mal', espera: n ? `el daño de ${a.de}` : null }); }}>{n ? `Anunciar ${n} impacto${n > 1 ? 's' : ''}` : 'Anunciar fallo'}</button>
                        <button className="zmesa-btn is-tenue" onClick={() => cerrarAtq(e)}>Ocultar</button>
                      </div>
                    </div>
                  );
                }
                if (a.fase === 'golpe') {
                  const ca = caDe(obj) + (Number(a.cob) || 0);
                  const impacta = !a.nat1 && (a.nat20 || a.total >= ca);
                  const atacante = participantes.find((p) => p.id === a.deId);
                  const aliado = !impacta && estado.fuegoAmigo && atacante ? participantes.find((p) => p.id !== atacante.id && p.lado === atacante.lado && tienePosT(p) && (coberturaT(nivelDe(obj.pos?.tn), atacante, obj, participantes)?.por || '').includes(p.datos?.nombre)) : null;
                  const leDa = aliado && a.total >= caDe(aliado);
                  return (
                    <div key={e.id} className={`zmesa-peticion zflot is-ataque ${impacta ? 'is-impacta' : 'is-falla'}`}>
                      <span><b>{a.de}</b> → {obj.datos?.nombre} con {a.carta}: <b>{a.total}</b>{a.nat20 ? ' (20 natural)' : a.nat1 ? ' (1 natural)' : ''} contra CA {ca}{a.cob ? ` (+${a.cob} cobertura)` : ''} · <b>{impacta ? (a.nat20 ? '¡crítico!' : 'impacta') : 'falla'}</b>
                        {aliado && <> · daño amigo: {leDa ? <>le da a <b>{aliado.datos?.nombre}</b> (CA {caDe(aliado)})</> : `roza a ${aliado.datos?.nombre}, sin daño`}</>}</span>
                      <div className="zmesa-fila">
                        {leDa && <button className="zmesa-btn is-rojo" onClick={() => { setDesvio((d) => ({ ...d, [a.deId]: aliado.id })); anunciarGolpe(a, `El ataque de ${a.de} falla a ${obj.datos?.nombre} y le da a ${aliado.datos?.nombre}: que tire el daño.`, { impacta: true, critico: false, objetivoId: aliado.id, objetivoNombre: aliado.datos?.nombre }); cerrarAtq(e, { t: `Falla y le da a ${aliado.datos?.nombre}`, tono: 'mal', espera: `el daño de ${a.de}` }); }}>Le da al aliado</button>}
                        <button className="zmesa-btn is-oro" onClick={() => { anunciarGolpe(a, `${a.de} ${impacta ? `impacta a ${obj.datos?.nombre}${a.nat20 ? ' con un crítico' : ''}: que tire el daño` : `falla a ${obj.datos?.nombre}`}.`, { impacta, critico: impacta && !!a.nat20, objetivoNombre: obj.datos?.nombre }); cerrarAtq(e, { t: `Ataque ${a.total} contra CA ${ca}: ${impacta ? (a.nat20 ? '¡crítico!' : 'impacta') : 'falla'}`, tono: impacta ? 'ok' : 'mal', espera: impacta ? `el daño de ${a.de}` : null }); }}>{impacta ? 'Anunciar impacto' : 'Anunciar fallo'}</button>
                        <button className="zmesa-btn is-tenue" onClick={() => cerrarAtq(e)}>Ocultar</button>
                      </div>
                    </div>
                  );
                }
                if (a.cura) {
                  return (
                    <div key={e.id} className="zmesa-peticion zflot is-ataque is-cura">
                      <span><b>{a.de}</b> cura <b>{a.total}</b> PG a {obj.datos?.nombre} con {a.carta}</span>
                      <div className="zmesa-fila">
                        <button className="zmesa-btn is-oro" onClick={() => { acc.aplicar({ cura: a.total }, [obj]); cerrarAtq(e); }}>Curar {a.total}</button>
                        <button className="zmesa-btn is-tenue" onClick={() => cerrarAtq(e)}>Nada</button>
                      </div>
                    </div>
                  );
                }
                const mitad = Math.floor((a.total || 0) / 2);
                const fin = () => { cerrarAtq(e); if (desviado) setDesvio((d) => { const n = { ...d }; delete n[a.deId]; return n; }); };
                return (
                  <div key={e.id} className="zmesa-peticion zflot is-ataque is-dano">
                    <span><b>{a.de}</b> hace <b>{a.total}</b> de {a.tipoDano || 'daño'} a {obj.datos?.nombre}{a.critico ? ' (crítico)' : ''}{a.salv ? ` · ${a.salv}` : ''}{desviado ? ' (daño amigo)' : ''}</span>
                    <div className="zmesa-fila">
                      <button className="zmesa-btn is-rojo" onClick={() => { acc.aplicar({ dano: a.total, tipo: a.tipoDano || '' }, [obj]); fin(); }}>Aplicar {a.total}</button>
                      <button className="zmesa-btn" onClick={() => { acc.aplicar({ dano: mitad, tipo: a.tipoDano || '' }, [obj]); fin(); }}>Mitad ({mitad})</button>
                      <button className="zmesa-btn is-tenue" onClick={fin}>Nada</button>
                    </div>
                  </div>
                );
  };


  const cambiarMio = (p, patch) => hacer(() => api.cambiarParticipante(p.id, { datos: { ...p.datos, ...patch } }));
  // Postura sobre o bajo un mueble y revisar algo cercano (los arma el mapa)
  const accionEnMapa = (p, texto, accionTexto, extra = {}) => {
    const nuevosDatos = { ...p.datos, ...extra, accion: { texto: accionTexto, at: Date.now() } };
    actualizarParticipanteLocal(p.id, { datos: nuevosDatos });
    hacer(async () => {
      await api.cambiarParticipante(p.id, { datos: nuevosDatos });
      await api.evento(mesaId, { tipo: 'nota', texto, visibilidad: p.oculto ? 'dm' : 'todos' });
    });
  };

  // ---------- DM automático (motorDm.js decide, useMotorDm ejecuta): lo que hace con cada cosa que espera al DM
  // Tirada pedida (grupal o de varios): anunciar, aplicar el efecto a quien falla y, si viene del guion, su desenlace
  const resolverGrupal = () => hacer(async () => {
    const g = ref.current.mesa?.estado?.grupal; if (!g) return;
    const ps = ref.current.participantes;
    const r = resultadosGrupal(g, ref.current.eventos, ps);
    const fallan = r.filas.filter((f) => f.pasa === false); const pasan = r.filas.filter((f) => f.pasa);
    const lista = (l) => l.map((f) => f.nombre).join(', ') || 'nadie';
    await api.evento(mesaId, { tipo: 'nota', texto: g.grupo
      ? `Tirada grupal de ${g.texto}${g.oculta ? '' : ` (CD ${g.cd})`}: ${r.pasan} de ${r.filas.length} la superan · ${r.grupoPasa ? 'el grupo lo logra' : 'el grupo falla'}.`
      : `${g.titulo ? `${g.titulo}: ` : ''}${g.texto}${g.oculta ? '' : ` (CD ${g.cd})`}. La superan: ${lista(pasan)}. Fallan: ${lista(fallan)}.` });
    const ef = g.efecto;
    if (ef) {
      const fall = ps.filter((p) => fallan.some((f) => f.id === p.id));
      const pas = ps.filter((p) => pasan.some((f) => f.id === p.id));
      const dano = ef.dano ? Number(tirarExpr(ef.dano)?.total) || 0 : 0;
      // Daño y condición juntos a los que fallan: dos cambios seguidos pisarían los PG con una copia vieja
      if ((dano || ef.cond) && fall.length) await acc.aplicar({ ...(dano ? { dano, tipo: ef.tipo || '' } : {}), ...(ef.cond ? { cond: { id: ef.cond, on: true } } : {}) }, fall);
      if (dano && ef.mitad && pas.length && Math.floor(dano / 2) > 0) await acc.aplicar({ dano: Math.floor(dano / 2), tipo: ef.tipo || '' }, pas);
    }
    await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, grupal: null });
    if (g.desenlace) await hacerDesenlace(r.filas.length > 0 && (g.grupo ? r.grupoPasa : r.pasan > 0) ? g.desenlace.exito : g.desenlace.fallo, ps.filter((p) => g.ids.includes(p.id)));
  });
  // Lo que pasa tras una prueba del motor: { nota, puerta, objeto, pista, romper, revela, combate, dano, trampa }
  const hacerDesenlace = async (d, quien = []) => {
    if (!d) return;
    if (d.nota) await api.evento(mesaId, { tipo: 'nota', texto: d.nota, datos: { narra: true } });
    if (d.puerta) await acc.puerta(d.puerta.tn, d.puerta.x, d.puerta.y, d.puerta.est);
    if (d.objeto) await acc.objeto(d.objeto.tn, d.objeto.id, d.objeto.patch, d.objeto.texto || '');
    if (d.pista) await acc.pista(d.pista.tn, d.pista.que, { id: d.pista.id, para: quien[0]?.id });
    if (d.romper) await acc.romper(d.romper.tn, d.romper.x, d.romper.y);
    if (d.trampa) setTrampas((l) => [...l, { id: `t${Date.now()}`, quien: quien[0], tn: d.trampa.tn, o: d.trampa.o }]);
    if (d.dano && quien.length) await acc.aplicar({ dano: Number(tirarExpr(d.dano)?.total) || 0 }, quien);
    if (d.revela) await revelarEnemigos(d.revela);
    if (d.combate) await acc.iniciarCombate(new Set());
  };
  const revelarEnemigos = async (que) => {
    const ocultos = ref.current.participantes.filter((p) => p.lado === 'enemigo' && p.oculto && !fuera(p));
    const lista = que === true ? ocultos : ocultos.filter((p) => (que || []).some((n) => (p.datos?.nombre || '').toLowerCase().startsWith(String(n).toLowerCase())));
    if (lista.length) await acc.ocultar(lista, false);
  };
  // Una prueba pedida por el motor (de uno o del grupo), con lo que pasa si la logran o no
  const pruebaMotor = (prueba, lista, { titulo = '', grupo = false, exito = null, fallo = null, efecto = null } = {}) =>
    acc.pedirGrupal({ oculta: false, ...prueba }, lista, { grupo, titulo, efecto, desenlace: { exito, fallo } });
  // Golpe, daño o curación de un jugador: como los botones de la bandeja
  const resolverAtaqueAuto = async (e) => {
    const a = e.datos.ataque;
    const ps = ref.current.participantes;
    const obj = ps.find((p) => p.id === a.objetivoId);
    if (!obj) { cerrarAtq(e); return; }
    if (a.fase === 'golpe') {
      const ca = caDe(obj) + (Number(a.cob) || 0);
      if (a.golpes?.length > 1) {
        const da = a.golpes.map((g) => !g.nat1 && (g.nat20 || g.total >= ca));
        const n = da.filter(Boolean).length; const crit = a.golpes.some((g, i) => da[i] && g.nat20);
        anunciarGolpe(a, `${a.de} ${n ? `impacta ${n} de ${a.golpes.length} veces a ${obj.datos?.nombre}${crit ? ' (con un crítico)' : ''}: que tire el daño` : `falla todos sus golpes a ${obj.datos?.nombre}`}.`, { impacta: n > 0, impactan: n, critico: crit, objetivoNombre: obj.datos?.nombre });
        cerrarAtq(e, { t: `${n} de ${a.golpes.length} impactan`, tono: n ? 'ok' : 'mal', espera: n ? `el daño de ${a.de}` : null });
        return;
      }
      const impacta = !a.nat1 && (a.nat20 || a.total >= ca);
      anunciarGolpe(a, `${a.de} ${impacta ? `impacta a ${obj.datos?.nombre}${a.nat20 ? ' con un crítico' : ''}: que tire el daño` : `falla a ${obj.datos?.nombre}`}.`, { impacta, critico: impacta && !!a.nat20, objetivoNombre: obj.datos?.nombre });
      cerrarAtq(e, { t: `Ataque ${a.total} contra CA ${ca}: ${impacta ? (a.nat20 ? '¡crítico!' : 'impacta') : 'falla'}`, tono: impacta ? 'ok' : 'mal', espera: impacta ? `el daño de ${a.de}` : null });
      return;
    }
    if (a.cura) { await acc.aplicar({ cura: a.total }, [obj]); cerrarAtq(e); return; }
    // Daño con salvación (un conjuro contra un NPD): el NPD tira su salvación
    let n = a.total || 0;
    const sv = /salv\.?\s*(?:de\s*)?(FUE|DES|CON|INT|SAB|CAR)/i.exec(a.salv || '')?.[1]?.toUpperCase();
    const cd = a.cd || Number(/CD\s*(\d+)/i.exec(a.salv || '')?.[1]) || 0;
    if (sv && cd && obj.tipo !== 'pj') {
      const sec = ref.current.secretos[obj.id] || {};
      const mod = Number(sec.salv?.[sv] ?? sec.mods?.[sv] ?? 0) || 0;
      const t = tirarD20().usado + mod;
      if (t >= cd) n = a.mitad === false ? 0 : Math.floor(n / 2);
      await api.evento(mesaId, { tipo: 'nota', texto: `${obj.datos?.nombre}: salvación de ${sv} ${t} contra CD ${cd} · ${t >= cd ? 'la supera' : 'falla'}.`, visibilidad: obj.oculto ? 'dm' : 'todos' });
    }
    if (n > 0) await acc.aplicar({ dano: n, tipo: a.tipoDano || '' }, [obj]);
    cerrarAtq(e);
  };
  // Trampa disparada: se marca, sube la alerta y, si pide salvación, el efecto se aplica solo a quien falla
  const dispararTrampaAuto = async (t) => {
    setTrampas((l) => l.filter((x) => x.id !== t.id));
    const salv = t.o.salv || (t.o.terreno ? '' : '');
    if (!t.o.terreno) {
      await acc.objeto(t.tn, [t.o.id, ...(t.enlazada ? [t.enlazada.id] : [])], { disparada: true, descubierta: true }, `¡La trampa se dispara!${t.o.nombreT ? ` ${t.o.nombreT}.` : ''}${t.enlazada ? ` ${t.enlazada.nombreT}.` : ''}${(t.enlazada || t.o).efecto ? ` ${(t.enlazada || t.o).efecto}` : ''}`);
      await acc.alerta((ref.current.mesa?.estado?.alerta || 0) + (Number(t.o.alerta) || 1));
    }
    const o = t.enlazada || t.o;
    if (!o.dano) return;
    if (salv && t.quien) { await pruebaMotor({ que: `s:${salv}`, cd: o.cd || 13 }, [t.quien], { titulo: o.nombreT || 'Trampa', efecto: { dano: String(o.dano), mitad: true } }); return; }
    if (t.quien) await acc.aplicar({ dano: Number(tirarExpr(String(o.dano)).total) || 0 }, [t.quien]);
  };
  // Pedidos de los jugadores: abrir, forzar, buscar, investigar… (lo que pide tirada espera a que no haya otra)
  const resolverPeticionAuto = async (e) => {
    const d = e.datos || {}; const quien = ref.current.participantes.filter((p) => p.id === d.quien);
    const nv = nivelDe(d.tn);
    const o = d.objId ? nv?.obj?.find((x) => x.id === d.objId) : null;
    const nombre = quien[0]?.datos?.nombre || 'Alguien';
    const ocupado = !!ref.current.mesa?.estado?.grupal;
    const listo = () => setResueltas((r) => new Set([...r, e.id]));
    // Modo narrativo: si la mesa no tiene nada escondido ahí, no se contesta «no encuentra nada»: se le pasa al DM IA
    // como lo que hace el personaje, y él lo narra (el lugar puede tener algo que solo está en la historia)
    const alDmIa = async (verbo) => {
      const lugar = d.nombre || (o && (o.nombre || OBJETOS_T[o.k]?.nombre?.toLowerCase())) || 'la zona';
      listo();
      await api.evento(mesaId, { tipo: 'ia-jug', texto: `${verbo} ${lugar}.`, datos: { de: nombre, deId: d.quien } });
    };
    const conPrueba = (prueba, ex, fa) => { if (ocupado) return false; listo(); pruebaMotor({ ...prueba }, quien, { titulo: e.texto.replace(/\.$/, ''), exito: ex, fallo: fa }); return true; };
    if (d.accion === 'activar') { await api.evento(mesaId, { tipo: 'orden', texto: `El DM permite a ${nombre} preparar su ${d.que}.`, datos: { objetivo: d.quien, activar: d.clave } }); listo(); return; }
    if (d.accion === 'abrir-obj') {
      if (o?.mimico) { listo(); await acc.mimico(d.tn, o); return; }
      const abrir = { objeto: { tn: d.tn, id: d.objId, patch: { abierto: true }, texto: `${nombre} abre el cofre${o?.contenido ? `: ${o.contenido}` : '. Está vacío.'}` } };
      if (o?.trampaCd > 0 && !o.trampaHecha) { if (conPrueba({ que: 's:DES', cd: o.trampaCd }, { ...abrir, nota: '¡Clic! Esquiva la aguja a tiempo.' }, { ...abrir, nota: `¡Clic! El cofre tenía una trampa.`, dano: o.trampaDano || '2d4' })) await acc.objeto(d.tn, o.id, { trampaHecha: true }, ''); return; }
      if (o?.llave > 0 && !o.abierto) { conPrueba({ que: 'h:Juego de Manos', cd: o.llave }, abrir, { nota: `${nombre} no logra abrir la cerradura.` }); return; }
      listo(); await hacerDesenlace(abrir); return;
    }
    if (d.accion === 'desactivar') { conPrueba({ que: 'h:Juego de Manos', cd: o?.cd || 13 }, { objeto: { tn: d.tn, id: d.objId, patch: { desactivada: true }, texto: `${nombre} desactiva la trampa.` } }, o ? { trampa: { tn: d.tn, o: datosTrampa(o) } } : { nota: 'Algo hace clic… pero no pasa nada.' }); return; }
    if (d.accion === 'investigar' || d.accion === 'percibir') {
      const q = pistaEn(nv, d.x, d.y, d.accion === 'percibir' ? 2 : 1);
      if (!q || q.descubierta) {
        if (iaMesa) { await alDmIa(d.accion === 'percibir' ? 'Observo con atención' : 'Investigo'); return; }
        listo(); await api.evento(mesaId, { tipo: 'nota', texto: `${nombre} no encuentra nada.` }); return;
      }
      conPrueba({ que: `h:${q.hab || (d.accion === 'percibir' ? 'Percepción' : 'Investigación')}`, cd: q.cd || 12, oculta: true }, { pista: { tn: d.tn, que: q.objeto && !q.entregado ? 'entregar' : 'revelar', id: q.id } }, { nota: `${nombre} no encuentra nada.` });
      return;
    }
    if (d.accion === 'buscar') {
      if (!o) {
        if (iaMesa) { await alDmIa('Busco algo escondido en'); return; }
        listo(); await api.evento(mesaId, { tipo: 'nota', texto: `${nombre} no encuentra nada.` }); return;
      }
      conPrueba({ que: esTrampa(o) ? 'h:Investigación' : 'h:Percepción', cd: datosTrampa(o).cd || 13, oculta: true }, { objeto: { tn: d.tn, id: o.id, patch: { descubierta: true }, texto: `${nombre} encuentra ${esTrampa(o) ? 'una trampa' : 'una puerta secreta'}.` } }, { nota: `${nombre} no encuentra nada.` });
      return;
    }
    if (d.accion === 'romper') {
      if (/ventana/.test(d.nombre || '')) { listo(); await acc.romper(d.tn, d.x, d.y); return; }
      const cdR = /barrotes|reja|muro/.test(d.nombre || '') ? 20 : /puerta/.test(d.nombre || '') ? 15 : 10;
      conPrueba({ que: 'h:Atletismo', cd: cdR }, { romper: { tn: d.tn, x: d.x, y: d.y } }, { nota: `${nombre} golpea con fuerza, pero no cede.` });
      return;
    }
    if (d.accion === 'abrir-secreta' || d.accion === 'cerrar-secreta') { listo(); await acc.objeto(d.tn, d.objId, { abierta: d.accion === 'abrir-secreta' }, d.accion === 'abrir-secreta' ? 'Se abre la puerta secreta.' : 'Se cierra la puerta secreta.'); return; }
    if (d.accion === 'cerrar') { resolver(e, 'D'); return; }
    // Abrir: si tiene llave (o la fuerzan) hace falta una prueba. Si el piso ya no existe (cambió la escena), se descarta
    if (!nv) { listo(); return; }
    const conLlave = celdaDe(nv, d.x, d.y) === 'L';
    if (conLlave || d.accion === 'forzar') { conPrueba({ que: 'c:FUE', cd: 15 }, { puerta: { tn: d.tn, x: d.x, y: d.y, est: 'd' }, nota: `${nombre} la abre a la fuerza.` }, { nota: `${nombre} no consigue abrirla.` }); return; }
    resolver(e, 'd');
  };
  // Experiencia del combate: a todos los que estaban
  const repartirPx = (rp = reparto) => hacer(async () => {
    if (!rp) return;
    const reciben = rp.pjs.filter((p) => !rp.fuera.includes(p.id));
    const total = rp.extra !== '' ? Math.max(0, Number(rp.extra) || 0) : rp.total;
    const cada = porCabeza(total, reciben.length);
    if (cada > 0) {
      await Promise.all(reciben.map((p) => api.evento(mesaId, { tipo: 'orden', texto: `${p.nombre} recibe ${cada} PX.`, datos: { objetivo: p.id, xp: cada } })));
      await api.evento(mesaId, { tipo: 'nota', texto: `Experiencia del combate: ${total} PX, ${cada} para cada uno (${reciben.map((p) => p.nombre).join(', ')}).` });
    }
    setReparto(null);
  });
  // Cofre del grupo (campañas con guion): el oro y la experiencia se juntan; al final la app sugiere el reparto
  // al DM (con el porqué) y él decide si lo da así, lo cambia o lo deja para después
  const sumarPozo = (suma, texto = '', de = '', que = '') => hacer(async () => {
    const e0 = ref.current.mesa.estado; const p0 = e0.pozo || { px: 0, po: 0, detalle: [] };
    const detalle = [...(p0.detalle || [])];
    if (de) {
      const k = detalle.findIndex((d) => d.de === de);
      const nuevo = { de, px: (k >= 0 ? detalle[k].px : 0) + (Number(suma.px) || 0), po: (k >= 0 ? detalle[k].po : 0) + (Number(suma.po) || 0), que: [k >= 0 ? detalle[k].que : '', que].filter(Boolean).join('; ') };
      if (k >= 0) detalle[k] = nuevo; else detalle.push(nuevo);
    }
    const pozo = { px: (p0.px || 0) + (Number(suma.px) || 0), po: (p0.po || 0) + (Number(suma.po) || 0), detalle: detalle.slice(-30) };
    await api.cambiarMesa(mesaId, { ...e0, pozo });
    if (texto) await api.evento(mesaId, { tipo: 'nota', texto: `${texto} (en el cofre: ${pozo.po} po y ${pozo.px} PX). Al final de la aventura el DM decide cómo se reparte.` });
  });
  const guardarPxEnPozo = async (rp = reparto, de = '') => {
    if (!rp) return;
    const total = rp.extra !== '' ? Math.max(0, Number(rp.extra) || 0) : rp.total;
    setReparto(null);
    const cuenta = {}; rp.enemigos.forEach((e) => { const b = String(e.nombre || '').replace(/\s+\d+$/, ''); cuenta[b] = (cuenta[b] || 0) + 1; });
    const que = Object.entries(cuenta).map(([b, n]) => (n > 1 ? `${n} × ${b}` : b)).join(', ');
    if (total > 0) await sumarPozo({ px: total }, `La experiencia del combate (${total} PX) se guarda`, de || 'Combates', que);
  };
  // El DM ve la recompensa sugerida (tarjeta) cuando la pide el motor al final o cuando él la abre
  const pedirRecompensa = (on = true) => hacer(() => api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, recompensaPendiente: !!on }));
  const repartirPozo = ({ px, po, ids } = {}) => hacer(async () => {
    const pozo = ref.current.mesa?.estado?.pozo || {};
    const pjs = ref.current.participantes.filter((p) => p.tipo === 'pj' && !p.datos?.prueba && (!ids || ids.includes(p.id)));
    const tpx = px ?? (pozo.px || 0); const tpo = po ?? (pozo.po || 0);
    if (!pjs.length) return;
    const cada = porCabeza(tpx, pjs.length);
    if (cada > 0) await Promise.all(pjs.map((p) => api.evento(mesaId, { tipo: 'orden', texto: `${p.datos?.nombre} recibe ${cada} PX.`, datos: { objetivo: p.id, xp: cada } })));
    const por = tpo ? repartirBotin({ monedas: { po: tpo } }, pjs.map((p) => p.id)) : {};
    if (Object.keys(por).length) await acc.darBotin(por);
    await api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, pozo: null, recompensaPendiente: false });
    await api.evento(mesaId, { tipo: 'nota', texto: `Recompensa de la aventura: ${tpx} PX (${cada} para cada uno) y ${tpo} po repartidas entre ${pjs.map((p) => p.datos?.nombre).join(', ')}.` });
  });
  // Un paso de la misión principal queda hecho (índice del paso en la primera misión abierta)
  const pasoMision = async (i) => {
    const lista = ref.current.mesa?.estado?.misiones || [];
    const m = lista.find((x) => x.estado === 'abierta') || lista[0];
    const paso = m?.pasos?.[i];
    if (!paso || paso.hecho) return;
    const ultimo = m.pasos.every((p, k) => k === i || p.hecho);
    await acc.cambiarMisiones(lista.map((x) => (x.id === m.id ? { ...x, ...(ultimo ? { estado: 'hecha' } : {}), pasos: x.pasos.map((p, k) => (k === i ? { ...p, hecho: true, oculto: false } : p)) } : x)));
  };
  // Un disparador del guion: lo cuenta, pide su prueba, revela a los ocultos y puede empezar el combate
  const dispararGuion = async (d) => {
    if (d.texto) await hacer(() => api.evento(mesaId, { tipo: 'nota', texto: d.texto, datos: { narra: true } }));
    if (d.paso != null) await pasoMision(d.paso);
    if (d.prueba) {
      const pjs = ref.current.participantes.filter((p) => p.tipo === 'pj' && !fuera(p) && tienePosT(p) && p.pos.tn === d.nivel);
      const lista = d.prueba.grupal ? pjs : pjs.sort((a, b) => Math.max(Math.abs(a.pos.tx - d.x), Math.abs(a.pos.ty - d.y)) - Math.max(Math.abs(b.pos.tx - d.x), Math.abs(b.pos.ty - d.y))).slice(0, 1);
      if (lista.length) {
        const { que, cd, exito, fallo, efecto } = d.prueba;
        const conDano = (x) => (x && typeof x === 'string' ? { nota: x } : x);
        await pruebaMotor({ que, cd }, lista, { grupo: !!d.prueba.grupal && lista.length > 1, titulo: d.titulo || '', exito: conDano(exito), fallo: { ...(conDano(fallo) || {}), ...(efecto?.dano && !d.prueba.grupal ? { dano: efecto.dano } : {}) }, efecto: d.prueba.grupal ? null : null });
        return;
      }
    }
    if (d.revela) await revelarEnemigos(d.revela);
    if (d.combate) { await hacer(() => api.evento(mesaId, { tipo: 'nota', texto: frase('emboscada', { quien: 'el enemigo' }), datos: { narra: true } })); await acc.iniciarCombate(new Set()); }
  };
  // DM IA: se juega con una copia del personaje para esta campaña (el original no gana ni pierde nada aquí)
  useEffect(() => {
    if (iaMesa && cargado && mesa && yo && copiaIa !== mesaId) onMesaIa?.(mesaId, mesa.nombre);
  }, [iaMesa, cargado, !!yo, copiaIa, mesaId]); // eslint-disable-line react-hooks/exhaustive-deps
  // A quien lleva la mesa (el dueño o el relevo) le llega lo oculto solo para el DM IA y el motor: su mapa y su
  // crónica siguen como los de cualquier jugador
  // Guía de la pantalla: sola la primera vez que alguien juega el modo narrativo en este navegador
  const [guiaAbierta, setGuiaAbierta] = useState(false);
  useEffect(() => {
    const abrir = () => setGuiaAbierta(true);
    window.addEventListener('zazu-guia-narrativo', abrir);
    return () => window.removeEventListener('zazu-guia-narrativo', abrir);
  }, []);
  useEffect(() => {
    if (!iaMesa || !cargado || !yo || guiaVista('narrativo')) return undefined;
    const t = setTimeout(() => setGuiaAbierta(true), 1800); // que termine de armarse la pantalla
    return () => clearTimeout(t);
  }, [iaMesa, cargado, !!yo]); // eslint-disable-line react-hooks/exhaustive-deps
  const ia = useDmIa({ activo: iaMesa && cargado, mesa, uid, presentes, eventos, participantes: llevaDm ? participantesDm : participantes, secretos, acc, api, hacer, canal, setAviso, suplente });
  // Probar el DM IA solo (sin un segundo jugador): solo el administrador, o en el modo local de pruebas
  const { esAdmin } = useAuth() || {};
  const puedeSolo = !!esAdmin || mesaLocal();
  const [gastoIa, setGastoIa] = useState(null);
  useEffect(() => {
    if (!iaMesa || !esDueno) return undefined;
    const leer = () => estadoDmIa().then((g) => g?.habilitado && setGastoIa(g));
    leer();
    const t = setInterval(leer, 300000);
    return () => clearInterval(t);
  }, [iaMesa, esDueno]);
  // En la mesa con DM IA la crónica no muestra lo oculto (CD ocultas) ni la conversación, que va en su panel
  const eventosCronica = iaMesa ? eventos.filter((e) => (e.visibilidad !== 'dm' || (e.autor === uid && !e.datos?.pedido)) && !String(e.tipo).startsWith('ia-')) : eventos;
  useMotorDm({
    activo: llevaDm && !!estado.autoDm && cargado, estado, participantes: iaMesa ? participantesDm : participantes, secretos, porResolver, trampas, peticiones, reparto, turnoIds: iaMesa ? turnoIdsDm : turnoIds,
    presentes: presentes.map((x) => x.uid).filter(Boolean), uid,
    nivelDe, acc, api, mesaId, ref, hacer, actualizarLocal: actualizarParticipanteLocal, campanaDe,
    resultadosGrupal: (g) => resultadosGrupal(g, eventos, participantes), resolverGrupal, resolverAtaqueAuto, dispararTrampaAuto, resolverPeticionAuto, repartirPx, salvacionGuarida, pasoMision, dispararGuion, sumarPozo, guardarPxEnPozo, pedirRecompensa,
  });

  // ---------- Pantallas de espera
  if (!cargado) return <div className="zmesa zmesa-centrar"><p>Abriendo la mesa…</p></div>;
  if (!mesa) {
    return (
      <div className="zmesa zmesa-centrar">
        <p>No estás en esta mesa o ya no existe. Entra de nuevo con el código que te dio el DM.</p>
        <button className="zmesa-btn is-oro" onClick={onSalir}>Volver</button>
      </div>
    );
  }

  const miTurno = turno && yo && turnoIds.has(yo.id);
  refTurno.current = { miTurno, pasar: acc.pasarTurno };
  const faltan = yo && turno ? (() => { const i = orden.findIndex((p) => p.id === turno.id); const j = orden.findIndex((p) => p.id === yo.id || (yo.grupo && p.grupo === yo.grupo)); return i < 0 || j < 0 ? null : (j - i + orden.length) % orden.length; })() : null;
  const distT = yo && elegido && elegido.id !== yo.id ? distanciaT(yo, elegido) : null;
  const cobElegido = yo && elegido && elegido.id !== yo.id && tienePosT(yo) && tienePosT(elegido) && !estado.sinCobertura ? coberturaT(nivelDe(yo.pos.tn), yo, elegido, participantes) : null;
  const dist = distT && !distT.otroNivel ? distT.pies : null;
  const llegan = dist != null ? queLlega(yo.datos?.alcances, dist) : [];
  const tema = temaUiDe(ambiente);
  const pestIzqIds = esDm ? ['dm', 'combate', 'recompensas', 'rol', 'escena', 'cronica', 'dados', 'notas'] : ['cartas', 'grupo', 'escena', 'cronica', 'dados', 'notas'];
  const pestIzq = (esDm ? ['dm', 'combate', 'recompensas', 'rol', 'escena', 'cronica', 'dados', 'notas'] : ['cartas', 'grupo', 'escena', 'cronica', 'dados', 'notas']).map((k) => [k, TITULO_IZQ[k], ICONO[k]]);
  const tirarLibre = (texto, oculta, res = null) => hacer(() => api.evento(mesaId, { tipo: 'tirada', texto: `${esDm ? 'DM' : yo?.datos?.nombre || 'Alguien'} · ${texto}`, visibilidad: oculta ? 'dm' : 'todos', datos: res ? { tiro: { ...res, deId: esDm ? 'dm' : yo?.id, de: esDm ? 'DM' : yo?.datos?.nombre || '' } } : {} }));
  const pestDer = esDm ? [['mapa', 'Editar mapa', ICONO.mapa], ['mundo', 'Mundo: luz, visión y movimiento', ICONO.mundo]] : [];
  const abrirIzq = (k) => setIzq(izqAbierto === k ? null : k);
  // Retro: la pestaña abierta es el grupo que contiene el panel abierto; se recuerda la última parte de cada grupo
  const gruposRetro = retro ? GRUPOS_RETRO[esDm ? 'dm' : 'pj'] : null;
  const grupoDe = (k) => gruposRetro?.find((g) => g[3].includes(k)) || null;
  const grupoAbierto = gruposRetro ? (grupoDe(izqAbierto) || (esDm && derAbierto && derAbierto !== 'auto' ? grupoDe(`der:${derAbierto}`) : null)) : null;
  const irAParte = (k) => {
    const g = grupoDe(k); if (g) ultimaParte.current[g[0]] = k;
    if (k.startsWith('der:')) { setIzq(null); setDer(k.slice(4)); } else { setIzq(k); if (esDm && (derAbierto === 'mapa' || derAbierto === 'mundo')) setDer(null); }
  };
  const abrirGrupo = (g) => {
    if (grupoAbierto?.[0] === g[0]) { setIzq(null); if (g[3][0].startsWith('der:')) setDer(null); return; }
    irAParte(ultimaParte.current[g[0]] || g[3][0]);
  };
  const abrirDer = (k) => setDer(derAbierto === k ? null : k);
  const recientes = eventosCronica.slice(-5);
  const arrastrarFoco = (e) => {
    const caja = e.currentTarget.parentElement; const esc = caja.parentElement.getBoundingClientRect(); const r = caja.getBoundingClientRect();
    const dx = e.clientX - r.left; const dy = e.clientY - r.top;
    const mover = (ev) => setPosFoco({ x: Math.max(0, Math.min(esc.width - 120, ev.clientX - esc.left - dx)), y: Math.max(0, Math.min(esc.height - 60, ev.clientY - esc.top - dy)) });
    const soltar = (ev) => { window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', soltar); mover(ev); try { localStorage.setItem('zazu_mesa_foco', JSON.stringify({ x: ev.clientX - esc.left - dx, y: ev.clientY - esc.top - dy })); } catch { /* nada */ } };
    window.addEventListener('pointermove', mover); window.addEventListener('pointerup', soltar);
  };

  return (
    <div data-orn={tema.orn} className={`zmesa${esDm ? ' es-dm' : ''}${apuntando ? ' is-apuntando' : ''}`} role="dialog" aria-label={`Mesa ${mesa.nombre}`}
      style={{ '--t-fondo': tema.fondo, '--t-panel': tema.panel, '--t-borde': tema.borde, '--t-acento': tema.acento, '--t-texto': tema.texto }}>
      {!mesa.activa && <p className="zmesa-banda">El DM cerró esta mesa.</p>}
      <div className="zmesa-cuerpo">
        <nav className="zmesa-rail is-izq" aria-label="Paneles de la mesa">
          <button className={`zmesa-escudo${combate ? ' is-combate' : ''}`} title={`${mesa.nombre} · ${combate ? `combate, ronda ${estado.ronda || 1}` : 'exploración'}`} onClick={() => abrirIzq(esDm ? 'dm' : 'escena')}>{(mesa.nombre || 'M').slice(0, 1).toUpperCase()}</button>
          {gruposRetro ? gruposRetro.map((g) => (
            <button key={g[0]} data-guia={`grupo-${g[0]}`} className={`zmesa-rail-btn zr-grupo${grupoAbierto?.[0] === g[0] ? ' is-on' : ''}`} onClick={() => abrirGrupo(g)} title={g[1]} aria-pressed={grupoAbierto?.[0] === g[0]}><Ico d={ICONO[g[2]]} /><span>{g[1]}</span></button>
          )) : pestIzq.map(([k, t, d]) => (
            <button key={k} data-guia={`izq-${k}`} className={`zmesa-rail-btn${izqAbierto === k ? ' is-on' : ''}`} onClick={() => abrirIzq(k)} title={t} aria-pressed={izqAbierto === k}><Ico d={d} /><span>{t}</span></button>
          ))}
          <span className="zmesa-rail-esp" />
          {!esDm && <button className="zmesa-rail-btn is-x" onClick={() => hacer(() => api.cartaX(mesaId)).then(() => setAviso('Carta X enviada al DM, sin tu nombre.'))} title="Carta X: aviso anónimo al DM para cambiar o cortar la escena"><Ico d={ICONO.x} /><span>Carta X</span></button>}
          <button className="zmesa-rail-btn is-codigo" onClick={() => { navigator.clipboard?.writeText(enlaceMesa(mesa.codigo)); setAviso(`Invitación a la mesa ${mesa.codigo} copiada.`); }} title={`Código de la mesa: ${mesa.codigo}. Toca para copiar la invitación.`}><b>{mesa.codigo}</b><span>Invitar</span></button>
          <button className="zmesa-rail-btn" data-guia="manual" onClick={() => abrirManual(esDm ? 'dm' : iaMesa ? 'narrativo' : 'jugador')} title="Manual del jugador (se abre en otra ventana)"><Ico d="M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0zM12 5.5V19" /><span>Manual</span></button>
          <BotonMusica esDm={esDm} estado={estado} acc={acc} suena={temaAhora} />
          <BotonRetro className="zmesa-rail-btn" conTexto />
          <button className="zmesa-rail-btn" onClick={onSalir} title="Salir de la mesa"><Ico d={ICONO.salir} /><span>Salir</span></button>
        </nav>

        <aside className={`zmesa-panel is-izq${izqAbierto ? '' : ' is-cerrado'}`} aria-label="La mesa">
          <header className="zmesa-mesa-cab">
            <div>
              <small>{mesa.nombre}{estado.escena?.campana ? ` · ${estado.escena.campana}` : ''}</small>
              <h1>{TITULO_IZQ[izqAbierto] || mesa.nombre}</h1>
              {izqAbierto === 'cartas' || izqAbierto === 'escena' ? null : estado.escena?.nombre && <p>{estado.escena.nombre}</p>}
              <span className="zmesa-invitar">
                <button className="zmesa-chip is-codigo" title="Copiar el código" onClick={() => { navigator.clipboard?.writeText(mesa.codigo); setAviso(`Código ${mesa.codigo} copiado.`); }}>{mesa.codigo}</button>
                <button className="zmesa-chip" title="Copiar un enlace que lleva directo a la mesa" onClick={() => { navigator.clipboard?.writeText(enlaceMesa(mesa.codigo)); setAviso('Enlace de invitación copiado: al abrirlo, el jugador elige su personaje y entra.'); }}>Copiar invitación</button>
              </span>
            </div>
            <button className="zmesa-rail-btn is-mini" onClick={() => setIzq(null)} title="Cerrar el panel" aria-label="Cerrar el panel"><Ico d={ICONO.cerrar} /></button>
          </header>
          {grupoAbierto && grupoAbierto[3].length > 1 && (
            <nav className="zr-partes" aria-label={grupoAbierto[1]}>
              {grupoAbierto[3].map((k) => <button key={k} className={izqAbierto === k ? 'is-on' : ''} aria-pressed={izqAbierto === k} onClick={() => irAParte(k)}>{TITULO_CHIP[k]}</button>)}
            </nav>
          )}
          <div className="zmesa-panel-cuerpo">
            {/* Las cartas quedan montadas aunque mires otra pestaña: así no se pierde la carta abierta ni los filtros */}
            {!esDm && (
              <div className="zmesa-izq-scroll is-cartas" hidden={izqAbierto !== 'cartas'}>
                <SeccionMesa activo plano id="mesa-cartas" titulo="Mis cartas">
                  <div className="zmesa-mis-cartas" ref={refCartas} />
                </SeccionMesa>
              </div>
            )}
            {/* Todas las pestañas quedan montadas (ocultas): así lo fijado en pantalla no desaparece al cambiar o plegar */}
              {pestIzqIds.includes('combate') && <div className="zmesa-izq-scroll" hidden={izqAbierto !== 'combate'}><PanelDM parte="combate" estado={estado} participantes={sinGuarida} secretos={secretos} marcados={marcados} acc={acc} editarTerreno={false} setEditarTerreno={() => {}} vista="tactico" onElegir={onElegir} /><PanelMundo parte="combate" estado={estado} participantes={participantes} acc={acc} /></div>}
              {pestIzqIds.includes('recompensas') && <div className="zmesa-izq-scroll" hidden={izqAbierto !== 'recompensas'}><PanelDM parte="recompensas" estado={estado} participantes={sinGuarida} secretos={secretos} marcados={marcados} acc={acc} editarTerreno={false} setEditarTerreno={() => {}} vista="tactico" onElegir={onElegir} /></div>}
              {pestIzqIds.includes('rol') && <div className="zmesa-izq-scroll" hidden={izqAbierto !== 'rol'}><PanelMundo parte="grupo" estado={estado} participantes={participantes} acc={acc} /><PanelDM parte="rol" estado={estado} participantes={participantes} secretos={secretos} marcados={marcados} acc={acc} editarTerreno={false} setEditarTerreno={() => {}} vista="tactico" onElegir={onElegir} /></div>}
              {pestIzqIds.includes('dm') && <div className="zmesa-izq-scroll" hidden={izqAbierto !== 'dm'}><InterruptorAutoDm estado={estado} acc={acc} /><TopeJugadores estado={estado} acc={acc} participantes={participantes} /><CofreGrupo estado={estado} onVer={() => pedirRecompensa(true)} /><PanelComposicion participantes={participantes} plegado />{<PanelDM estado={estado} participantes={sinGuarida} secretos={secretos} marcados={marcados} acc={acc} editarTerreno={false} setEditarTerreno={() => {}} vista="tactico" onElegir={onElegir} />}</div>}
              {pestIzqIds.includes('grupo') && <div className="zmesa-izq-scroll" hidden={izqAbierto !== 'grupo'}>{<PanelGrupo estado={estado} sinNiebla={!!estado.sinNiebla} hora={estado.hora || ''} participantes={participantes} yo={yo} sel={sel} onElegir={onElegir} niveles={estado.tactico?.niveles || []} />}<PanelComposicion participantes={participantes} /></div>}
              {pestIzqIds.includes('escena') && <div className="zmesa-izq-scroll" hidden={izqAbierto !== 'escena'}>{(
                <PanelGrupo parte="escena" participantes={participantes} yo={yo} sel={sel} onElegir={onElegir} niveles={estado.tactico?.niveles || []} escena={estado.escena}
                  sinNiebla={!!estado.sinNiebla} hora={estado.hora || ''} extra={{ esDm, hora: estado.hora || '', chips: (
                    <div className="zmesa-mesa-chips">
                      <button className="zmesa-chip is-codigo" title="Copiar el código para invitar" onClick={() => { navigator.clipboard?.writeText(mesa.codigo); setAviso(`Código ${mesa.codigo} copiado.`); }}>{mesa.codigo}</button>
                      <span className={`zmesa-chip${combate ? ' is-combate' : ' is-calma'}`}>{combate ? `Combate · ronda ${estado.ronda || 1}` : 'Exploración'}</span>
                      <span className="zmesa-chip" title={presentes.map((x) => x.nombre).filter(Boolean).join(', ')}>{presentes.length} conectado{presentes.length === 1 ? '' : 's'}</span>
                      <span className="zmesa-chip">{esDm ? 'Eres el DM' : yo?.datos?.nombre || 'Jugador'}</span>
                      {esDm && <button className="zmesa-chip" title="Guardar el resumen de esta noche como «Sesión N»" onClick={() => setTerminando(true)}>Terminar sesión</button>}
                      {esDm && <button className="zmesa-chip is-peligro" onClick={() => pedirTexto(`Cerrar la mesa la termina para siempre: nadie podrá volver a entrar con el código ${mesa.codigo || ''}. Si solo quieres parar por hoy, usa «Terminar sesión». Para cerrarla igual, escribe CERRAR.`, '', { si: 'Cerrar la mesa', no: 'Cancelar' }).then((t) => { if ((t || '').trim().toUpperCase() !== 'CERRAR') { if (t != null) setAviso('La mesa sigue abierta: no escribiste CERRAR.'); return; } hacer(() => api.cerrarMesa(mesaId)).then(onSalir); })}>Cerrar mesa</button>}
                    </div>
                  ) }} />
              )}{esDm && <PanelCampana estado={estado} acc={acc} participantes={participantes} codigo={mesa?.codigo || ''} />}</div>}
              {pestIzqIds.includes('cronica') && <div className="zmesa-izq-scroll" hidden={izqAbierto !== 'cronica'}>{(
                <SeccionMesa activo plano id="mesa-cronica" titulo="Crónica">
                  <ListaCronica eventos={eventosCronica} />
                </SeccionMesa>
              )}</div>}
              {pestIzqIds.includes('dados') && <div className="zmesa-izq-scroll" hidden={izqAbierto !== 'dados'}>{esDm && <><PanelMundo parte="tiradas" estado={estado} participantes={participantes} acc={acc} /><PanelDM parte="tiradas" estado={estado} participantes={participantes} secretos={secretos} marcados={marcados} acc={acc} editarTerreno={false} setEditarTerreno={() => {}} vista="tactico" onElegir={onElegir} /></>}{<SeccionMesa activo plano id="mesa-dados" titulo="Dados"><PanelDados esDm={esDm} eventos={eventos} onTirar={tirarLibre} /></SeccionMesa>}</div>}
              {pestIzqIds.includes('notas') && <div className="zmesa-izq-scroll" hidden={izqAbierto !== 'notas'}>{<SeccionMesa activo plano id="mesa-notas" titulo="Mis notas"><PanelNotas mesaId={mesaId} folletos={folletos} onAbrir={setFolletoVisto} misiones={misionesVisibles(estado.misiones, esDm)} esDm={esDm} haySesiones={!!estado.sesion?.n} api={api} onSesion={setSesionVer} /></SeccionMesa>}</div>}
          </div>
        </aside>

        <main className={`zmesa-escena${combate ? ' en-combate' : ''}`}>
          {iaMesa && <GuiaTour id="narrativo" pasos={GUIA_NARRATIVO} abierta={guiaAbierta} onCerrar={() => setGuiaAbierta(false)} />}
          {iaMesa && <PanelDmIa mesa={mesa} ia={ia} eventos={eventos} yo={yo} canal={canal} esDueno={esDueno} gasto={gastoIa} onSalir={onSalir} puedeSolo={puedeSolo} />}
          {estado.autoDm && <div className="zmesa-autodm-sello" title="La app hace de DM: mueve a los enemigos, resuelve las tiradas y narra">DM automático</div>}
          {sesionVer && <TarjetaSesion s={sesionVer} onCerrar={cerrarSesionVer} />}
          {terminando && esDm && <TerminarSesion api={api} mesaId={mesaId} estado={estado} acc={acc} onCerrar={() => setTerminando(false)} />}
          {cartel && <div key={cartel.id} className={`zrpg-cartel${cartel.tono ? ` is-${cartel.tono}` : ''}`} role="status"><span>{cartel.t}</span></div>}
          {folletoVisto && (
            // Lo que el DM te muestra
            <div className="zmesa-velo is-folleto" onClick={(e) => e.target === e.currentTarget && setFolletoVisto(null)}>
              <section className="zmesa-folleto" role="dialog" aria-label={folletoVisto.titulo || 'Nota del DM'}>
                <small>El DM te muestra</small>
                {folletoVisto.titulo && <h3>{folletoVisto.titulo}</h3>}
                {folletoVisto.img && <ImgArte src={folletoVisto.img} />}
                {folletoVisto.texto && <p>{folletoVisto.texto}</p>}
                <div className="zmesa-fila"><button className="zmesa-btn is-oro" onClick={() => setFolletoVisto(null)}>Guardar en mis notas</button></div>
              </section>
            </div>
          )}
          {esDm && estado.grupal && enPila((() => {
            // Tirada grupal: quién pasa, quién falla y el resultado del grupo (la mitad o más)
            // Sin «grupo»: una salvación o prueba pedida a varios (o la de una guarida): quién pasa, quién falla y
            // el efecto para los que fallan (daño y condición), que el DM aplica con un toque
            const g = estado.grupal; const r = resultadosGrupal(g, eventos, participantes);
            const cerrar = () => acc.cambiarEstado({ grupal: null });
            const ef = g.efecto;
            const sacar = (id) => acc.cambiarEstado({ grupal: { ...g, ids: g.ids.filter((x) => x !== id) } });
            const anunciar = () => resolverGrupal();
            const quePasa = ef ? [ef.dano ? `${ef.dano}${ef.tipo ? ` ${ef.tipo}` : ''}${ef.mitad ? ' (mitad si la supera)' : ''}` : '', ef.cond ? nombreCondicion(ef.cond).toLowerCase() : ''].filter(Boolean).join(' y ') : '';
            return (
              <section className="zmesa-peticion zmesa-legendaria is-grupal" aria-label={g.grupo ? 'Tirada grupal' : 'Resultados de la tirada'}>
                <p><small>{g.grupo ? 'Tirada grupal' : g.titulo || 'Tirada pedida'} · CD {g.cd}</small><b>{g.texto}</b></p>
                {quePasa && <p className="zmesa-ayuda">Si falla: {quePasa}.</p>}
                <ul className="zmesa-px-lista">
                  {r.filas.map((f) => <li key={f.id}><span>{f.nombre}{f.propia ? <small> · tiró la app{f.detalle ? ` (${f.detalle})` : ''}</small> : null}</span><b className={f.pasa == null ? '' : f.pasa ? 'is-pasa' : 'is-falla'}>{f.total == null ? 'esperando…' : `${f.total} · ${f.pasa ? 'pasa' : 'falla'}`}</b>
                    {!g.grupo && <button className="zmesa-hilo-x" onClick={() => sacar(f.id)} title="No le afecta: sacarlo de la lista" aria-label={`Sacar a ${f.nombre}`}>×</button>}</li>)}
                </ul>
                <p className="zmesa-grupal-res">{r.listo ? (g.grupo ? <b>{r.grupoPasa ? `El grupo lo logra (${r.pasan} de ${r.filas.length})` : `El grupo falla (${r.pasan} de ${r.filas.length})`}</b> : <b>{r.pasan} de {r.filas.length} la superan</b>) : `Faltan ${r.filas.length - r.tiraron} por tirar.`}</p>
                <div className="zmesa-fila">
                  {(r.listo || (!g.grupo && r.tiraron > 0)) && <button className="zmesa-btn is-oro" onClick={anunciar}>{ef && (ef.dano || ef.cond) ? (r.listo ? 'Anunciar y aplicar' : 'Aplicar a los que ya tiraron') : 'Anunciar el resultado'}</button>}
                  <button className="zmesa-btn is-tenue" onClick={cerrar}>{r.listo ? 'Cerrar sin anunciar' : 'Cancelar'}</button>
                </div>
              </section>
            );
          })())}
          {esDm && estado.recompensaPendiente && estado.pozo && enPila(<TarjetaRecompensa key={`${estado.pozo.px}:${estado.pozo.po}`} estado={estado} participantes={participantes} onRepartir={repartirPozo} onCerrar={() => pedirRecompensa(false)} />)}
          {esDm && reparto && enPila((() => {
            // Repartir la experiencia: el DM puede ajustar el total o sacar a alguien
            const reciben = reparto.pjs.filter((p) => !reparto.fuera.includes(p.id));
            const total = reparto.extra !== '' ? Math.max(0, Number(reparto.extra) || 0) : reparto.total;
            const cada = porCabeza(total, reciben.length);
            const repartir = () => repartirPx();
            return (
              <section className="zmesa-peticion zmesa-legendaria is-px" aria-label="Repartir la experiencia">
                <p><small>Fin del combate</small><b>Repartir la experiencia</b></p>
                <ul className="zmesa-px-lista">
                  {reparto.enemigos.map((e) => <li key={e.id}><span>{e.nombre}{e.vd ? <small> · VD {e.vd}</small> : null}</span><b>{e.px} PX</b></li>)}
                </ul>
                <label className="zmesa-lbl">Total<input type="number" min="0" value={reparto.extra !== '' ? reparto.extra : reparto.total} onChange={(ev) => setReparto({ ...reparto, extra: ev.target.value })} /></label>
                <div className="zmesa-fila zmesa-px-pjs">
                  {reparto.pjs.map((p) => {
                    const fuera = reparto.fuera.includes(p.id);
                    return <button key={p.id} className={`zmesa-chip${fuera ? '' : ' is-on'}`} aria-pressed={!fuera} onClick={() => setReparto({ ...reparto, fuera: fuera ? reparto.fuera.filter((x) => x !== p.id) : [...reparto.fuera, p.id] })}>{p.nombre}</button>;
                  })}
                </div>
                <div className="zmesa-fila">
                  <button className="zmesa-btn is-oro" disabled={!reciben.length || !cada} onClick={repartir}>Dar {cada} PX a cada uno</button>
                  <button className="zmesa-btn" onClick={() => irAParte('recompensas')}>Dar botín</button>
                  <button className="zmesa-btn is-tenue" onClick={() => setReparto(null)}>Ahora no</button>
                </div>
              </section>
            );
          })())}
          {esDm && combate && esGuarida(turno) && enPila(
            // Turno de la guarida: el DM elige una de sus acciones
            <section className="zmesa-peticion zmesa-legendaria is-guarida" aria-label="Turno de la guarida">
              <p><small>Iniciativa {INICIATIVA_GUARIDA} · {turno.datos?.nombre}</small><b>¿Qué hace la guarida?</b></p>
              <div className="zmesa-leg-jefe">
                {(estado.guarida?.acciones || []).map((a) => (
                  <button key={a.n} className="zmesa-btn zmesa-guarida-acc" onClick={() => { acc.nota(`${turno.datos?.nombre}: ${a.n}.${a.t ? ` ${a.t}` : ''}`); salvacionGuarida(turno, a); acc.pasarTurno(); }}>
                    <b>{a.n}</b>{a.t ? <small>{a.t}</small> : null}
                  </button>
                ))}
              </div>
              <button className="zmesa-btn is-tenue" onClick={acc.pasarTurno}>No hace nada este turno</button>
            </section>
          )}
          {esDm && combate && legPend && enPila(
            // Acciones legendarias: al terminar el turno de un jugador, el DM elige si algún jefe usa una
            <section className="zmesa-peticion zmesa-legendaria" aria-label="Acciones legendarias">
              <p><small>Termina el turno de {legPend.tras || 'un jugador'}</small><b>¿Algún jefe usa una acción legendaria?</b></p>
              {legPend.jefes.map((j) => (
                <div key={j.id} className="zmesa-leg-jefe">
                  <span><b>{j.nombre}</b> <small>le quedan {j.quedan} de {j.max}</small></span>
                  <div className="zmesa-fila">
                    {j.opciones.map((o) => (
                      <button key={o.n} className="zmesa-btn" disabled={o.coste > j.quedan} title={o.t} onClick={() => {
                        if (!j.reponeYa) acc.cambiarUsos(j.id, (u) => ({ ...u, leg: (Number(u.leg) || 0) + o.coste }));
                        acc.nota(`${j.nombre} usa una acción legendaria: ${o.n}.`);
                        setLegPend(null);
                      }}>{o.n}{o.coste > 1 ? ` (${o.coste})` : ''}</button>
                    ))}
                  </div>
                </div>
              ))}
              <button className="zmesa-btn is-tenue" onClick={() => setLegPend(null)}>Ninguno</button>
            </section>
          )}
          {retro && !esDm && yo && (() => {
            // Retro: la tira de estado del jugador, siempre a la vista (lo que en el diseño normal está repartido)
            const v = vidaDe(yo, null, true);
            const e = econDe(yo, estado);
            const max = Number(yo.datos?.porAccion) || 1;
            const mov = combate && tienePosT(yo) ? presupuesto(yo) : null;
            const casilla = (t, usado, alTocar, dis = false) => <button className={`zr-estado-casilla${usado ? ' is-usado' : ''}`} disabled={dis || !miTurno} onClick={alTocar} title={usado ? `${t}: ya la usaste` : `${t}: disponible`}><i aria-hidden="true">{usado ? '□' : '■'}</i>{t}</button>;
            return (
              <section className="zr-estado" aria-label="Tu estado">
                <span className="zr-estado-dato"><small>PG</small><b>{v.texto}</b></span>
                <span className="zr-estado-dato"><small>CA</small><b>{yo.datos?.ca ?? '—'}</b></span>
                {combate && casilla(max > 1 && e.at ? `Acc ${Math.min(e.at, max)}/${max}` : 'Acc', e.a && (!e.at || e.at >= max), () => gastar(yo, e.a ? { a: 0, at: 0 } : { a: 1 }))}
                {combate && casilla('Adi', e.b, () => gastar(yo, { b: e.b ? 0 : 1 }))}
                {combate && casilla('Reac', !!yo.datos?.reaccion, () => {}, true)}
                {mov && <span className="zr-estado-dato"><small>Mov</small><b>{Math.max(0, (mov.corrio ? mov.velocidad * 2 : mov.velocidad) - mov.usado)} p</b></span>}
                {combate && miTurno && <button className="zr-estado-fin" onClick={acc.pasarTurno}>Fin turno ▸▸</button>}
              </section>
            );
          })()}
          {estado.tactico ? (
            <MapaTactico tactico={estado.tactico} esDm={esDm} participantes={sinGuarida} sel={sel} turnoIds={turnoIds} yoId={yo?.id} onElegir={onElegir}
              onAmbiente={setAmbiente} secretos={secretos} pixel sinNiebla={!!estado.sinNiebla} hora={estado.hora || ''}
              apuntando={!!apuntando && !apuntando.fija} areasMapa={areasMapa} claveMemoria={mesaId} invocaciones={invocacionesMapa}
              senales={senales} onSenal={enviarSenal} destino={estado.destino || null} magiaIlusion={magiaIlu} onIlusion={(x, y, tn) => setCreandoIlu({ x, y, tn })} onQuitarIlusion={quitarIlusionDe} onInvestigarIlusion={investigarIlusion}
              onApuntar={(x, y, tn) => { if (lanzador && (tn === lanzador.pos?.tn || esGuarida(lanzador))) publicarArea({ carta: apuntando.carta, area: apuntando.area, cura: apuntando.cura, persistente: apuntando.persistente, conc: apuntando.conc, zona: apuntando.zona || null, mueve: !!apuntando.moverInvoca, px: x, py: y, tn, fija: false, lanzada: false }); }}
              onFijarArea={(x, y, tn) => { if (lanzador && (tn === lanzador.pos?.tn || esGuarida(lanzador))) { publicarArea({ carta: apuntando.carta, area: apuntando.area, cura: apuntando.cura, persistente: apuntando.persistente, conc: apuntando.conc, zona: apuntando.zona || null, mueve: !!apuntando.moverInvoca, px: x, py: y, tn, fija: true, lanzada: false }); setApuntando((a) => ({ ...a, fija: true })); } }}
              declaraciones={combate ? participantes.filter((p) => p.datos?.declara?.obj && p.datos.declara.k === claveTurno(estado)).map((p) => ({ de: p.id, a: p.datos.declara.obj, carta: p.datos.declara.carta })) : []}
              onPostura={subirAMueble}
              onRevisar={(p, it, tn) => {
                const texto = it.tipo === 'puerta' ? `${p.datos?.nombre} revisa la puerta: ${it.nombre}.` : `${p.datos?.nombre} inspecciona ${it.nombre}...`;
                if (it.x != null && tn != null) avisarTrampas(p, tn, trampasAlUsar(nivelDe(tn), it.x, it.y, 'tocar'));
                accionEnMapa(p, texto, it.tipo === 'puerta' ? `Revisa: ${it.nombre}` : `Inspecciona ${it.nombre}`);
                // Lo que el DM anotó en ese objeto le llega solo a él, para que decida qué cuenta
                if (it.obj?.nota) hacer(() => api.evento(mesaId, { tipo: 'nota', texto: `${it.nombre} (${p.datos?.nombre} lo revisa): ${it.obj.nota}`, visibilidad: 'dm' }));
              }}
              onMoverFicha={moverFicha} planear={planear} combate={combate}
              editando={editarMapa} onEditar={(v) => setDer(v ? 'mapa' : null)} slotEditor={slotEditor}
              onSubirFondo={(archivo) => apiBase.subirMapa(archivo, mesaId)}
              onQuitarFondo={() => apiBase.quitarMapa(mesaId).catch(() => {})}
              onEscena={acc.cargarEscena} onCampana={(c) => acc.cargarCampana(c, c._plantilla ? { plantillaId: c._plantilla, publica: c._publica } : {})} campanasExtra={campanasExtra} onNuevaCampana={async () => { const t = await pedirTexto('Nombre de la campaña nueva', 'Mi campaña', { si: 'Crear' }); if (t) acc.nuevaCampana(t.slice(0, 60)); }} onBorrarMapa={acc.borrarMapa} onTraerGrupo={esDm ? acc.traerGrupo : null} onPuerta={acc.puerta} onRomper={esDm ? acc.romper : null} onPista={esDm ? acc.pista : null} onPedir={pedir}
              onDesplazar={(tn, dx, dy) => hacer(async () => { await Promise.all((participantes.filter((x) => x.pos?.tn === tn)).map((p) => api.cambiarParticipante(p.id, { pos: { ...p.pos, tx: p.pos.tx - dx, ty: p.pos.ty - dy } }))); })}
              onLimpiarNivel={(tn) => hacer(async () => {
                for (const p of participantes.filter((x) => x.pos?.tn === tn)) { const { tx, ty, tn: _tn, mk, mu, mc, ...resto } = p.pos || {}; await api.cambiarParticipante(p.id, { pos: resto }); }
              })}
              onSacarTodos={() => hacer(async () => {
                for (const p of participantes) { const { tx, ty, tn, mk, mu, mc, ...resto } = p.pos || {}; await api.cambiarParticipante(p.id, { pos: resto }); }
              })}
              onCambiar={(t) => hacer(() => api.cambiarMesa(mesaId, { ...ref.current.mesa.estado, tactico: t }))}
              plantillas={plantillas} onGuardarPlantilla={(tipo, nombre, d) => hacer(async () => { await api.guardarPlantilla(tipo, nombre, d); setPlantillas(await api.plantillas()); setAviso(`${tipo === 'zona' ? 'Zona' : 'Mapa'} «${nombre}» guardado para reutilizar.`); })}
              onBorrarPlantilla={(id) => hacer(async () => { await api.borrarPlantilla(id); setPlantillas(await api.plantillas()); })}
            />
          ) : <div className="zmesa-centrar"><p>Preparando el mapa…</p></div>}

          {combate && (
            <section className="zmesa-turnos" aria-label="Turnos">
              <div className="zmt2-tira">
                <div className="zmt2-ronda" title="Ronda de combate"><small>Ronda</small><b>{estado.ronda || 1}</b></div>
                <ol className="zmt2-fila">
                  {orden.map((p) => {
                    const activa = turnoIds.has(p.id);
                    const v = vidaDe(p, secretos[p.id], esDm || p.lado === 'grupo');
                    const nom = String(p.datos?.grupoNombre || p.datos?.nombre || '?');
                    const est = estadosDe(p.datos).filter((e) => e.k !== 'reac' && e.k !== 'post');
                    return (
                      <li key={p.id} className={`zmt2-carta lado-${p.lado}${esGuarida(p) ? ' is-guarida' : ''}${activa ? ' is-activa' : ''}${p.id === yo?.id ? ' is-yo' : ''}${p.datos?.caido ? ' is-caido' : ''}`}
                        onClick={(ev) => onElegir(p, ev)} title={`${nom} · iniciativa ${p.iniciativa ?? '—'} · ${v.texto}${est.length ? ` · ${est.map((e) => e.t).join(', ')}` : ''}`}>
                        <span className="zmt2-retrato">
                          <Retrato datos={p.datos} />
                        </span>
                        <span className="zmt2-ini">{p.iniciativa ?? '—'}</span>
                        {est.length > 0 && <span className="zmt2-est" style={{ '--c': est[0].color }}>{est.length > 1 ? est.length : est[0].letra}</span>}
                        {p.id === yo?.id && esperaDm && <span className="zmt2-espera" title={`Tu ${esperaDm.carta} contra ${esperaDm.contra}: esperando al DM`}>…</span>}
                        <span className="zmt2-nom">{esGuarida(p) ? 'Lugar' : nom.split(' ')[0].replace(/:$/, '').slice(0, 11)}</span>
                        {!esGuarida(p) && <span className="zmt2-vida"><i style={{ width: `${v.pct}%`, background: v.gris ? '#6b7280' : v.pct > 50 ? '#84cc16' : v.pct > 25 ? '#f59e0b' : '#ef4444' }} /></span>}
                      </li>
                    );
                  })}
                  {participantes.filter((p) => p.tipo === 'pj' && p.iniciativa == null).map((p) => (
                    <li key={p.id} className={`zmt2-carta is-espera lado-grupo${p.id === yo?.id ? ' is-yo' : ''}`} title={p.id === yo?.id ? 'Toca para tirar tu iniciativa' : `${p.datos?.nombre}: falta que tire su iniciativa`} onClick={() => (p.id === yo?.id ? emitir('pedirIniciativa') : onElegir(p))}>
                      <span className="zmt2-retrato"><Retrato datos={p.datos} /></span>
                      <span className="zmt2-ini">?</span>
                      <span className="zmt2-nom">{String(p.datos?.nombre || '?').split(' ')[0].slice(0, 11)}</span>
                    </li>
                  ))}
                </ol>
                {esDm && participantes.some((p) => p.tipo === 'pj' && p.iniciativa == null) && <button className="zmt2-pasar is-tenue" onClick={() => acc.tirarFaltantes()} title="Tirar la iniciativa de los jugadores que no tiraron">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l8.5 4.8v9.4L12 21.5l-8.5-4.8V7.3zM12 7.5L16.6 15H7.4z" /></svg><span>Tirar faltantes</span>
                </button>}
                {(esDm || miTurno) && <button className="zmt2-pasar" onClick={acc.pasarTurno} title={miTurno && !esDm ? 'Terminar mi turno' : 'Siguiente turno'}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l7 7-7 7M12 5l7 7-7 7" /></svg><span>{miTurno && !esDm ? 'Terminar turno' : 'Siguiente'}</span>
                </button>}
              </div>
              <div className="zmt2-sub">
                <span className="zmt2-ahora"><small>Ahora juega</small> <b>{turno ? (turno.datos?.grupoNombre || turno.datos?.nombre) : '—'}</b>
                  {yo && <em>{miTurno ? ' · ¡es tu turno!' : faltan != null ? ` · tú vas en ${faltan} turno${faltan === 1 ? '' : 's'}` : ''}</em>}</span>
                {participantes.filter((p) => turnoIds.has(p.id) && !esGuarida(p)).slice(0, 4).map((p) => {
                  const e = econDe(p, estado);
                  const max = p.tipo === 'pj' ? Number(p.datos?.porAccion) || 1 : ataquesPorAccionNpd(secretos[p.id]);
                  const puede = esDm || p.id === yo?.id;
                  const mov = tienePosT(p) ? presupuesto(p) : null;
                  const chip = (k, t, usado, patch) => <button key={k} className={`zmesa-econ-chip${usado ? ' is-usado' : ''}`} disabled={!puede} onClick={() => gastar(p, patch)} title={puede ? 'Tocar para marcar o desmarcar' : ''}>{t}</button>;
                  return (
                    <span key={p.id} className="zmesa-econ-fila">
                      {participantes.filter((x) => turnoIds.has(x.id)).length > 1 && <small>{p.datos?.nombre}</small>}
                      {chip('a', max > 1 && e.at ? `Acción ${Math.min(e.at, max)}/${max}` : 'Acción', e.a && (!e.at || e.at >= max), e.a ? { a: 0, at: 0 } : { a: 1 })}
                      {chip('b', 'Adicional', e.b, { b: e.b ? 0 : 1 })}
                      <button className={`zmesa-econ-chip${p.datos?.reaccion ? ' is-usado' : ''}`} disabled={!esDm || p.tipo === 'pj'} onClick={() => cambiarMio(p, { reaccion: !p.datos?.reaccion })}>Reacción</button>
                      {mov && <span className="zmesa-econ-mov">{Math.max(0, (mov.corrio ? mov.velocidad * 2 : mov.velocidad) - mov.usado)} pies</span>}
                    </span>
                  );
                })}
              </div>
            </section>
          )}

          {(elegido || (esDm && marcados.length > 0)) && (
            <section style={posFoco ? { left: posFoco.x, top: posFoco.y } : undefined} className={`zmesa-foco zmesa-foco-flotante zflot${esDm && marcados.length ? ' is-dm' : ''}${elegido && yo && hostiles(yo.lado, elegido.lado) ? ' is-hostil' : ''}`} aria-label="Elegido">
              <div className="zmesa-asa" title="Arrastra para mover la ficha" onPointerDown={arrastrarFoco} onDoubleClick={() => { setPosFoco(null); try { localStorage.removeItem('zazu_mesa_foco'); } catch { /* nada */ } }} />
              <button className="zmesa-foco-cerrar" onClick={() => { setSel(null); setMarc([]); }} title="Cerrar ficha" aria-label="Cerrar ficha">×</button>
              {esDm && marcados.length ? (
                <FocoDM elegidos={marcados} participantes={participantes} secretos={secretos} acc={acc} combate={combate} flanqueados={flanqueados} duraciones={estado.duraciones || []} guarida={estado.guarida || null} turnoId={estado.turno || null}
                  coberturaDe={estado.sinCobertura ? null : (de, a) => coberturaT(nivelDe(a.pos?.tn), de, a, participantes)}
                  distanciaDe={(a, b) => { const d = distanciaT(a, b); return d && !d.otroNivel ? d.pies : null; }} />
              ) : esGuarida(elegido) ? (
                <div className="zfd zfd-guarida">
                  <div className="zfd-cab">
                    <span className="zfd-guarida-ico"><Retrato datos={elegido.datos} iconoClase="zmesa-unidad-ico" /></span>
                    <div className="zfd-cuerpo">
                      <small className="zfd-lado lado-neutral">El lugar · iniciativa {INICIATIVA_GUARIDA}</small>
                      <h3>{elegido.datos?.nombre}</h3>
                      <span className="zfd-sub">No es una criatura: no se le ataca. Una vez por ronda, el lugar hace algo (tiembla, se llena de niebla, se derrumba…) y el DM te dice si te toca salvarte.</span>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  <CartaMesa p={elegido} secreto={secretos[elegido.id]} verNumeros={esDm} yo={elegido.id === yo?.id} flanqueado={flanqueados.has(elegido.id)} />
                  <div className="zmesa-foco-txt">
                    <small>{elegido.id === yo?.id ? 'Tú' : yo && hostiles(yo.lado, elegido.lado) ? 'Tu objetivo' : elegido.lado === 'grupo' ? 'Del grupo' : elegido.lado === 'neutral' ? 'Neutral' : 'Enemigo'}</small>
                    <b>{elegido.datos?.nombre}{elegido.datos?.sub ? ` · ${elegido.datos.sub}` : ''}</b>
                    <p>
                      {vidaDe(elegido, secretos[elegido.id], esDm).texto}{elegido.tipo === 'pj' ? ' PG' : ''}
                      {elegido.lado === 'grupo' && elegido.datos?.ca ? ` · CA ${elegido.datos.ca}` : ''}
                      {elegido.datos?.conc ? ` · concentrado en ${elegido.datos.conc}` : ''}
                      {(elegido.datos?.condiciones || []).length ? ` · ${elegido.datos.condiciones.map(nombreCondicion).join(', ')}` : ''}
                      {flanqueados.has(elegido.id) ? ' · flanqueado: ventaja cuerpo a cuerpo contra él' : ''}
                      {dist != null ? <> · está a <b>{textoDistancia(dist)}</b> de ti</> : null}
                      {distT?.otroNivel ? ' · está en otro nivel' : null}
                      {cobElegido ? <> · desde ti tiene <b>{cobElegido.texto}</b>{cobElegido.ca ? ` (+${cobElegido.ca} CA)` : ''} por {cobElegido.por}</> : null}
                      {elegido.datos?.altura ? ` · vuela a ${elegido.datos.altura} pies` : ''}
                    </p>
                    {llegan.length > 0 && (
                      <div className="zmesa-llega">
                        {/* Lo que te llega se lanza desde aquí: abre su tirada contra este objetivo (lo mismo que declararla en el mazo) */}
                        {llegan.filter((a) => a.llega !== 'no').slice(0, 8).map((a) => (!esDm && yo && elegido.id !== yo.id
                          ? <button key={a.nombre} type="button" className={`is-${a.llega}`} disabled={combate && !miTurnoAhora} onClick={() => emitir('declararEn', { key: a.key, nombre: a.nombre, objetivoId: elegido.id })} title={combate && !miTurnoAhora ? 'Espera tu turno para usarlo' : `Usar ${a.nombre} contra ${elegido.datos?.nombre}`}>{a.nombre}{a.llega === 'largo' ? ' · con desventaja' : ' · llega'}</button>
                          : <span key={a.nombre} className={`is-${a.llega}`}>{a.nombre}{a.llega === 'largo' ? ' · con desventaja' : ' · llega'}</span>))}
                        {llegan.filter((a) => a.llega === 'no').slice(0, 3).map((a) => <span key={a.nombre} className="is-no">{a.nombre} · faltan {a.falta} pies</span>)}
                      </div>
                    )}
                    {!esDm && yo && elegido.lado === 'grupo' && elegido.id !== yo.id && apoyos.length > 0 && (
                      <div className="zmesa-apoyos">
                        <small>Apoyar con:</small>
                        {apoyos.map((a) => <button key={a.key} className="zmesa-chip is-apoyo" onClick={() => emitir('declararEn', { key: a.key, objetivoId: elegido.id })}>{a.name}</button>)}
                      </div>
                    )}
                    {puedeMover(elegido) && (
                      <div className="zmesa-fila">
                        {combate && (
                          <button className="zmesa-btn" onClick={() => (elegido.id === yo?.id ? emitir('reaccion', !elegido.datos?.reaccion) : cambiarMio(elegido, { reaccion: !elegido.datos?.reaccion }))}>
                            {elegido.datos?.reaccion ? 'Recuperar reacción' : 'Usé la reacción'}
                          </button>
                        )}
                        <label className="zmesa-num">Altura
                          <select value={elegido.datos?.altura || 0} onChange={(e) => cambiarMio(elegido, { altura: Number(e.target.value) })}>
                            {[0, 5, 10, 15, 20, 30, 40, 60].map((h) => <option key={h} value={h}>{h ? `${h} pies` : 'en el suelo'}</option>)}
                          </select>
                        </label>
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>
          )}

          {creandoIlu && magiaIlu.length > 0 && <CrearIlusion magia={magiaIlu} punto={creandoIlu} onCrear={crearIlusion} onCerrar={() => setCreandoIlu(null)} />}
          {apuntando && (
            <div className="zmesa-apuntar zflot" role="dialog" aria-label={`Área de ${apuntando.carta}`}>
              <b>{apuntando.carta}</b>
              <small>{apuntando.area.forma} de {apuntando.area.pies} pies{apuntando.soloZona ? ' · donde elijas' : apuntando.area.alcance?.tipo === 'distancia' ? ` · hasta ${apuntando.area.alcance.pies} pies` : apuntando.dm ? ` · sale de ${lanzador?.datos?.nombre || 'él'}` : ' · sale de ti'}{apuntando.dm && apuntando.salv ? ` · ${apuntando.salv} · ${apuntando.dano}` : ''}</small>
              {!lanzador || (!tienePosT(lanzador) && !esGuarida(lanzador)) ? <p>{apuntando.dm ? 'Ese monstruo no está en el mapa.' : 'Ponte en el mapa para apuntarla.'}</p> : !miArea ? <p>Mueve el mouse por el mapa: todos ven el área mientras la apuntas.</p> : (
                <p>{miArea.fuera ? 'No llega hasta ahí.' : afectadosMios.length ? <>Afecta a: {afectadosMios.map((p) => <span key={p.id} className={`zmesa-apuntar-q lado-${p.lado}`}>{p.datos?.nombre}{p.lado === 'grupo' ? ' (aliado)' : ''}</span>)}</> : 'No hay nadie dentro.'}</p>
              )}
              <div className="zmesa-fila">
                {apuntando.fija
                  ? <><button className="zmesa-btn is-rojo" disabled={!miArea || miArea.fuera} onClick={lanzarArea}>Lanzar</button><button className="zmesa-btn" onClick={() => setApuntando((a) => ({ ...a, fija: false }))}>Mover</button></>
                  : <small className="zmesa-ayuda">Clic en el mapa para fijarla.</small>}
                <button className="zmesa-btn is-tenue" onClick={() => { setApuntando(null); publicarArea(null); if (!apuntando.dm) emitir('areaLista', { key: apuntando.key, cancelada: true }); }}>Cancelar</button>
              </div>
            </div>
          )}
          {!apuntando && yo?.datos?.apunta?.lanzada && yo.datos.apunta.persistente && (
            <button className="zmesa-chip zmesa-quitar-area" onClick={() => publicarArea(null)}>Quitar el área de {yo.datos.apunta.carta}</button>
          )}
          {!apuntando && invocacionDe(yo) && (
            <button className="zmesa-chip zmesa-quitar-area is-invoca" onClick={moverInvocacion}>Mover {invocacionDe(yo).nombre.toLowerCase()}</button>
          )}
          {esDm && trampas.length > 0 && enPila(
            <div className="zmesa-peticiones is-trampas" aria-live="assertive">
              {trampas.map((t) => (
                <div key={t.id} className="zmesa-peticion zflot is-trampa">
                  <span><b>{t.quien.datos?.nombre}</b> {{ cuerda: 'tropieza con', acercarse: 'se acerca a', abrir: 'activa al abrir', tocar: 'activa al tocar' }[t.o.activador] || 'pisa'} {t.o.nombreT || 'una trampa'}{t.enlazada ? ` → ${t.enlazada.nombreT}` : ''}{t.quien.datos?.percPasiva ? ` (Percepción pasiva ${t.quien.datos.percPasiva} contra CD ${(t.enlazada || t.o).cd || t.o.cd})` : ''}{t.o.terreno ? `: daño sugerido ${t.o.dano}` : `: salvación de ${t.o.salv || 'DES'} CD ${t.o.cd || 13} · ${t.o.dano || '2d10 perforante'}`}{t.o.efecto ? ` · ${t.o.efecto}` : ''}</span>
                  <div className="zmesa-fila">
                    {!t.o.terreno && <button className="zmesa-btn is-oro" onClick={() => dispararTrampa(t, 'salv')}>Pedir salvación</button>}
                    <button className="zmesa-btn is-rojo" onClick={() => dispararTrampa(t, 'todo')}>Falla: daño</button>
                    <button className="zmesa-btn" onClick={() => dispararTrampa(t, 'mitad')}>Supera: mitad</button>
                    <button className="zmesa-btn is-tenue" onClick={() => dispararTrampa(t, 'ignorar')}>No pasa nada</button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {!combate && (estado.alerta || 0) > 0 && (
            <div className={`zmesa-alerta nivel-${estado.alerta}`} title="Nivel de alerta: cuánto ruido hizo el grupo" aria-label={`Alerta ${estado.alerta} de 5`}>
              <small>Alerta</small>
              {Array.from({ length: 5 }, (_, i) => <svg key={i} viewBox="0 0 24 24" className={i < estado.alerta ? 'is-on' : ''} aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" /></svg>)}
            </div>
          )}
          {dadoGrande && (
            <div className="zmesa-dado-grande" key={dadoGrande.id} aria-live="polite">
              <CaraDado caras={dadoGrande.caras || 20} n={dadoGrande.total} clase={dadoGrande.nat20 || dadoGrande.critico ? 'is-crit' : dadoGrande.nat1 ? 'is-pifia' : ''} />
              <b>{dadoGrande.de}</b>
              <small>{[dadoGrande.titulo, dadoGrande.tipo === 'dano' ? 'daño' : '', dadoGrande.nat20 ? '¡20 natural!' : dadoGrande.nat1 ? '1 natural' : dadoGrande.critico ? 'crítico' : ''].filter(Boolean).join(' · ')}</small>
            </div>
          )}
          {historial.length > 0 && (
            <aside className="zmesa-historial" aria-label="Últimas tiradas de cada jugador">
              {historial.map(({ p, tiros }) => (
                <div key={p.id} className="zmesa-historial-col">
                  <span className="zmesa-historial-ret" title={p.datos?.nombre}><RetratoAva datos={p.datos || {}} /></span>
                  {tiros.map((t) => (
                    <span key={t.id} className={`zmesa-historial-dado is-${t.tipo || 'libre'}${t.dm ? ' is-dm' : ''}`} title={t.texto}>
                      <CaraDado caras={t.caras || 20} n={t.total} clase={t.nat20 || t.critico ? 'is-crit' : t.nat1 ? 'is-pifia' : ''} />
                    </span>
                  ))}
                </div>
              ))}
            </aside>
          )}
          <div className="zmesa-grande-slot" ref={refGrande} />
          {/* Pila de tarjetas del DM (peticiones, ataques, trampas, legendarias…): una debajo de otra, sin encimarse */}
          <div className={`zmesa-pila${pilaMin ? ' is-min' : ''}${nPendientes ? ' con-pendientes' : ''}`} ref={setPila}>
            {esDm && nPendientes > 0 && <button className="zmesa-pila-cab" onClick={() => setPilaMin((v) => !v)} aria-expanded={!pilaMin}><b>Pendientes</b><i>{nPendientes}</i><span>{pilaMin ? 'mostrar' : 'plegar'}</span></button>}
          </div>
          {izqAbierto !== 'cronica' && !iaMesa && (
            <section className={`zmesa-cronica-flotante zflot${cronicaMin ? ' is-minimizada' : ''}`} aria-label="Crónica reciente">
              <button className="zmesa-cronica-cab" onClick={() => setCronicaMin((v) => !v)} aria-expanded={!cronicaMin}>
                <h2>Crónica</h2><span>{cronicaMin ? 'mostrar' : 'ocultar'}</span>
              </button>
              {!cronicaMin && (
                <ol>
                  {recientes.map((e) => <li key={e.id} className={claseCronica(e)}>{e.visibilidad === 'dm' && <i>solo DM</i>}{e.texto}</li>)}
                  {!recientes.length && <li className="zmesa-ayuda">Aquí aparecen tiradas, movimientos y lo que haga el DM.</li>}
                </ol>
              )}
            </section>
          )}

          {esDm && hilosVista.length > 0 && enPila(
            <div className="zmesa-peticiones is-ataques" aria-live="polite">
              {hilosVista.map((h) => (
                <section key={h.id} className={`zmesa-hilo zflot${h.e ? '' : ' is-espera'}`}>
                  <header className="zmesa-hilo-cab">
                    <b>{h.titulo}</b>
                    <button className="zmesa-hilo-x" onClick={() => cerrarHilo(h.id)} title="Cerrar este hilo" aria-label="Cerrar este hilo">×</button>
                  </header>
                  {h.pasos.length > 0 && <ol className="zmesa-hilo-pasos">{h.pasos.map((p, i) => <li key={i} className={`is-${p.tono || 'neutro'}`}>{p.t}</li>)}</ol>}
                  {h.e ? cartaAtq(h.e) : <p className="zmesa-hilo-espera"><span className="zmesa-hilo-punto" aria-hidden="true" />Esperando {h.espera}…</p>}
                </section>
              ))}
            </div>
          )}
          {!iaMesa && peticiones.length > 0 && enPila(
            <div className="zmesa-peticiones" aria-live="polite">
              {peticiones.map((e) => (
                <div key={e.id} className="zmesa-peticion zflot">
                  <span>{e.texto}</span>
                  <div className="zmesa-fila">
                    {(() => {
                      const d = e.datos || {}; const quien = participantes.filter((p) => p.id === d.quien);
                      const o = d.objId ? nivelDe(d.tn)?.obj?.find((x) => x.id === d.objId) : null;
                      const listo = () => setResueltas((r) => new Set([...r, e.id]));
                      if (d.accion === 'abrir-obj') return (<>
                        {o?.mimico && <button className="zmesa-btn is-rojo" onClick={() => { acc.mimico(d.tn, o); listo(); }}>¡Es un mímico!</button>}
                        {o?.trampaCd > 0 && !o.trampaHecha && <button className="zmesa-btn is-rojo" onClick={() => { acc.pedirPrueba({ que: 's:DES', cd: o.trampaCd, oculta: false }, quien); acc.objeto(d.tn, o.id, { trampaHecha: true }, `¡Clic! El cofre tenía una trampa (${o.trampaDano || 'daño'}).`); }}>Salta la trampa</button>}
                        {o?.llave > 0 && !o.abierto && <button className="zmesa-btn" onClick={() => acc.pedirPrueba({ que: 'h:Juego de Manos', cd: o.llave, oculta: false }, quien)}>Pedir Juego de Manos (CD {o.llave})</button>}
                        <button className="zmesa-btn is-oro" onClick={() => { acc.objeto(d.tn, d.objId, { abierto: true }, `${quien[0]?.datos?.nombre || 'Alguien'} abre el cofre${o?.contenido ? `: ${o.contenido}` : '. Está vacío.'}`); listo(); }}>Se abre{o?.contenido ? ': mostrar contenido' : ''}</button>
                        <button className="zmesa-btn is-tenue" onClick={() => resolver(e, null)}>No se puede</button>
                      </>);
                      if (d.accion === 'activar') return (<>
                        <button className="zmesa-btn is-oro" onClick={() => { hacer(() => api.evento(mesaId, { tipo: 'orden', texto: `El DM permite a ${quien[0]?.datos?.nombre || 'un jugador'} preparar su ${d.que}.`, datos: { objetivo: d.quien, activar: d.clave } })); listo(); }}>Permitir</button>
                        <button className="zmesa-btn is-tenue" onClick={() => { hacer(() => api.evento(mesaId, { tipo: 'nota', texto: `${quien[0]?.datos?.nombre || 'El jugador'} todavía no puede preparar su ${d.que}: falta un descanso largo.` })); listo(); }}>Todavía no</button>
                      </>);
                      if (d.accion === 'desactivar') return (<>
                        <button className="zmesa-btn" onClick={() => acc.pedirPrueba({ que: 'h:Juego de Manos', cd: o?.cd || 13, oculta: false }, quien)}>Pedir Juego de Manos (CD {o?.cd || 13})</button>
                        <button className="zmesa-btn is-oro" onClick={() => { acc.objeto(d.tn, d.objId, { desactivada: true }, `${quien[0]?.datos?.nombre || 'Alguien'} desactiva la trampa.`); listo(); }}>Lo logra</button>
                        <button className="zmesa-btn is-rojo" onClick={() => { setTrampas((l) => [...l, { id: `t${Date.now()}`, quien: quien[0], tn: d.tn, o }]); listo(); }}>Falla: se dispara</button>
                      </>);
                      if (d.accion === 'investigar' || d.accion === 'percibir') {
                        // ¿Hay una pista cerca? (Investigar: la casilla y las de al lado; mirar: hasta 2 casillas)
                        const q = pistaEn(nivelDe(d.tn), d.x, d.y, d.accion === 'percibir' ? 2 : 1);
                        const hab = q?.hab || (d.accion === 'percibir' ? 'Percepción' : 'Investigación');
                        return (<>
                          {q ? <b className="zmesa-pista">{q.tipo === 'falta' ? 'Aquí falta algo' : 'Aquí hay algo'}: {q.texto} ({hab} CD {q.cd}){q.objeto ? ` · se llevan: ${q.objeto}` : ''}{q.descubierta ? ' · ya lo encontraron' : ''}</b> : <small className="zmesa-pista">No pusiste ninguna pista aquí.</small>}
                          <button className="zmesa-btn" onClick={() => acc.pedirPrueba({ que: `h:${hab}`, cd: q?.cd || 12, oculta: true }, quien)}>Pedir {hab}{q ? ` (CD ${q.cd})` : ''}</button>
                          {q && <button className="zmesa-btn is-oro" onClick={() => { acc.pista(d.tn, q.objeto && !q.entregado ? 'entregar' : 'revelar', { id: q.id, para: quien[0]?.id }); listo(); }}>{q.objeto && !q.entregado ? `Lo encuentra: darle ${q.objeto}` : q.tipo === 'falta' ? 'Se da cuenta' : 'Lo encuentra'}</button>}
                          <button className="zmesa-btn is-tenue" onClick={() => { hacer(() => api.evento(mesaId, { tipo: 'nota', texto: `${quien[0]?.datos?.nombre || 'Alguien'} no encuentra nada.` })); listo(); }}>No encuentra nada</button>
                        </>);
                      }
                      if (d.accion === 'buscar') return (<>
                        {o ? <b className="zmesa-pista">Ahí hay {esTrampa(o) ? datosTrampa(o).nombreT || 'una trampa' : 'una puerta secreta'} (CD {datosTrampa(o).cd || 13})</b> : <small className="zmesa-pista">Ahí no hay nada escondido.</small>}
                        <button className="zmesa-btn" onClick={() => acc.pedirPrueba({ que: esTrampa(o) ? 'h:Investigación' : 'h:Percepción', cd: datosTrampa(o).cd || 13, oculta: true }, quien)}>Pedir {esTrampa(o) ? 'Investigación' : 'Percepción'}</button>
                        {o && <button className="zmesa-btn is-oro" onClick={() => { acc.objeto(d.tn, o.id, { descubierta: true }, `${quien[0]?.datos?.nombre || 'Alguien'} encuentra ${esTrampa(o) ? 'una trampa' : 'una puerta secreta'}.`); listo(); }}>La encuentra</button>}
                        <button className="zmesa-btn is-tenue" onClick={() => { hacer(() => api.evento(mesaId, { tipo: 'nota', texto: `${quien[0]?.datos?.nombre || 'Alguien'} no encuentra nada.` })); listo(); }}>No encuentra nada</button>
                      </>);
                      if (d.accion === 'romper') return (<>
                        {(() => { const cdR = /barrotes|reja|muro/.test(d.nombre || '') ? 20 : /puerta/.test(d.nombre || '') ? 15 : 10; return /ventana/.test(d.nombre || '') ? null : <button className="zmesa-btn" onClick={() => acc.pedirPrueba({ que: 'h:Atletismo', cd: cdR, oculta: false }, quien)}>Pedir Atletismo (CD {cdR})</button>; })()}
                        <button className="zmesa-btn is-oro" onClick={() => { acc.romper(d.tn, d.x, d.y); listo(); }}>{/barrotes/.test(d.nombre || '') ? 'Ceden (+1 alerta)' : 'Se rompe (+1 alerta)'}</button>
                        <button className="zmesa-btn is-tenue" onClick={() => resolver(e, null)}>No se puede</button>
                      </>);
                      if (d.accion === 'abrir-secreta' || d.accion === 'cerrar-secreta') return (<>
                        <button className="zmesa-btn is-oro" onClick={() => { acc.objeto(d.tn, d.objId, { abierta: d.accion === 'abrir-secreta' }, d.accion === 'abrir-secreta' ? 'Se abre la puerta secreta.' : 'Se cierra la puerta secreta.'); listo(); }}>{d.accion === 'abrir-secreta' ? 'Abrir' : 'Cerrar'}</button>
                        <button className="zmesa-btn is-tenue" onClick={() => resolver(e, null)}>No se puede</button>
                      </>);
                      return (<>
                        {d.accion === 'cerrar' ? <button className="zmesa-btn is-oro" onClick={() => resolver(e, 'D')}>Cerrar</button> : <button className="zmesa-btn is-oro" onClick={() => resolver(e, 'd')}>{d.accion === 'forzar' ? 'Lo logra: abrir' : 'Abrir'}</button>}
                        {d.accion === 'forzar' && <button className="zmesa-btn" onClick={() => acc.pedirPrueba({ que: 'c:FUE', cd: 15, oculta: false }, quien)}>Pedir prueba de Fuerza</button>}
                        {d.accion === 'forzar' && <button className="zmesa-btn" onClick={() => acc.pedirPrueba({ que: 'h:Juego de Manos', cd: 15, oculta: false }, quien)}>Pedir Juego de Manos</button>}
                        <button className="zmesa-btn is-tenue" onClick={() => resolver(e, null)}>No se puede</button>
                      </>);
                    })()}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div id="zmesa-fijados" className="zmesa-fijados" />
          {demoHasta > 0 && demoQueda > 0 && (
            <div className="zmesa-demo" role="status">Demo de la mesa táctica · <b>en construcción</b>, puede mostrar errores · quedan {Math.max(1, Math.ceil(demoQueda / 60000))} min</div>
          )}
          {demoHasta > 0 && demoQueda === 0 && (
            <div className="zmesa-velo is-fijo">
              <section className="zmesa-ruta zmesa-demo-fin" role="dialog" aria-label="La demo terminó">
                <h2>La demo terminó</h2>
                <p className="zmesa-ayuda">Gracias por probar la mesa táctica. Sigue en construcción: si quieres usarla completa, pide que te la liberen. Mientras, el modo narrativo (la IA como DM) está disponible.</p>
                <div className="zmesa-fila">
                  <a className="zmesa-btn is-oro" href="/taller/planes">Ver planes</a>
                  <button type="button" className="zmesa-btn" onClick={onSalir}>Salir de la mesa</button>
                </div>
              </section>
            </div>
          )}
          <div className="zmesa-toasts" aria-live="polite">
            {toasts.map((t) => <button key={t.id} className="zmesa-toast" onClick={() => setToasts((l) => l.filter((x) => x.id !== t.id))}>{t.texto}</button>)}
          </div>
        </main>

        <aside className={`zmesa-panel is-der${derAbierto ? '' : ' is-cerrado'}`} aria-label={esDm ? 'Editar mapa' : 'Tu modo mazo'}>
          <header className="zmesa-panel-cab">
            <h2>{esDm ? pestDer.find(([k]) => k === derAbierto)?.[1] || '' : tituloMazo}</h2>
            <button className="zmesa-rail-btn is-mini" onClick={() => setDer(null)} title="Cerrar el panel" aria-label="Cerrar el panel"><Ico d={ICONO.abrirDer} /></button>
          </header>
          <div className="zmesa-panel-cuerpo">
            {esDm && derAbierto === 'mapa' && <div className="zmt-slot" ref={setSlotEditor} />}
            {esDm && derAbierto === 'mundo' && <div className="zmesa-izq-scroll"><PanelMundo estado={estado} participantes={participantes} acc={acc} /></div>}
            {!esDm && <div className={`zmesa-mazo${derAbierto === 'mazo' ? '' : ' is-oculto'}`} ref={slotRef}>{!yo && <p className="zmesa-ayuda">Entra con un personaje para ver tu mazo aquí.</p>}</div>}
          </div>
        </aside>

        <nav className="zmesa-rail is-der" aria-label="Paneles de la derecha">
          {pestDer.map(([k, t, d]) => (
            <button key={k} className={`zmesa-rail-btn${derAbierto === k ? ' is-on' : ''}`} onClick={() => abrirDer(k)} title={t} aria-pressed={derAbierto === k}><Ico d={d} /><span>{t}</span></button>
          ))}
          {/* El modo mazo pone aquí un ícono por cada bloque de tu personaje (vida, efectos, salvaciones, baúl…) */}
          {!esDm && <div id="zmesa-rail-mazo" className="zmesa-rail-mazo" />}
        </nav>
      </div>

      {ruta && (() => {
        const b = presupuesto(ruta.p, ruta.volando);
        const tope = b.corrio ? b.velocidad * 2 : b.velocidad;
        const pegado = participantes.some((o) => o.id !== ruta.p.id && tienePosT(o) && o.pos.tn === ruta.p.pos.tn && hostiles(ruta.p.lado, o.lado) && !fuera(o) && distanciaT(ruta.p, o)?.pies <= 5);
        // Qué puede hacer según su tipo y lo que ya gastó en el turno
        const textoNpd = ruta.p.tipo === 'pj' ? '' : JSON.stringify({ ...(secretos[ruta.p.id] || {}), n: ruta.p.datos?.nombre, r: ruta.p.datos?.rasgos });
        const tele = ruta.p.tipo === 'pj' ? !!ruta.p.datos?.rasgos?.teleport : /teletransport|paso brumoso|parpade|blink|puerta dimensional|misty step|teleport/i.test(textoNpd);
        const astuta = ruta.p.tipo === 'pj' ? !!ruta.p.datos?.rasgos?.astuta : /huida [aá]gil|nimble escape|acci[oó]n astuta|cunning action/i.test(textoNpd);
        const ec = combate ? econDe(ruta.p, estado) : { a: 0, b: 0 };
        const puedeAcc = !ec.a;
        const puedeAdic = astuta && !ec.b;
        const puedeCorrerAcc = puedeAcc && ruta.destrabarse !== 'a';
        const puedeCorrer = !combate || puedeCorrerAcc || (astuta && !ec.b && ruta.destrabarse !== 'b');
        return (
          <div className="zmesa-velo" onClick={(e) => e.target === e.currentTarget && setRuta(null)}>
            <section className="zmesa-ruta" role="dialog" aria-label="Elegir ruta">
              <h2>¿Cómo llega {ruta.p.datos?.nombre}?</h2>
              <p className="zmesa-ayuda">
                {b.motivo ? <>Está <b>{b.motivo}</b>: su velocidad es 0.</> : <>
                  {ruta.volando ? 'Vuelo' : 'Velocidad'} {b.velocidad} pies{b.corrio ? ', ya corrió (×2)' : ''} · usó {b.usado} este turno · <b>le quedan {Math.max(0, tope - b.usado)}</b>{!b.corrio ? ` (corriendo, ${Math.max(0, b.velocidad * 2 - b.usado)})` : ''}.
                  {b.arrastra ? (ruta.arrastrarse ? ' Derribado: se arrastra, cada casilla cuesta el doble.' : ` Derribado: se levanta primero (la mitad de su velocidad) y camina.`) : ''}
                  {ruta.p.datos?.postura ? ` Está ${ruta.p.datos.postura === 'encima' ? 'encima de' : 'debajo de'} un mueble: salir cuesta 5 pies más.` : ''}
                </>}
              </p>
              {(() => { // Enemigos pegados que ya gastaron su reacción: no pueden atacarle al irse
                const sinReac = participantes.filter((o) => o.id !== ruta.p.id && hostiles(ruta.p.lado, o.lado) && tienePosT(o) && tienePosT(ruta.p) && o.pos.tn === ruta.p.pos.tn && !o.datos?.caido
                  && Math.max(Math.abs(o.pos.tx - ruta.p.pos.tx), Math.abs(o.pos.ty - ruta.p.pos.ty)) <= 1 && o.datos?.reaccion);
                return sinReac.length > 0 && !ruta.destrabarse ? <p className="zmesa-ayuda zmesa-sinreac">{sinReac.map((o) => o.datos?.nombre).join(', ')} ya {sinReac.length > 1 ? 'usaron su reacción' : 'usó su reacción'} esta ronda: al irte no {sinReac.length > 1 ? 'pueden' : 'puede'} hacerte un ataque de oportunidad.</p> : null;
              })()}
              {(ruta.p.datos?.condiciones || []).includes('derribado') && !ruta.volando && <label className="zmesa-check"><input type="checkbox" checked={!!ruta.arrastrarse} onChange={(e) => recalcularT({ arrastrarse: e.target.checked })} /> Arrastrarse sin levantarse (sigue derribado; cada casilla cuesta el doble)</label>}
              {Number(ruta.p.datos?.vuelo) > 0 && <label className="zmesa-check"><input type="checkbox" checked={ruta.volando} onChange={(e) => recalcularT({ volando: e.target.checked })} /> Volando ({ruta.p.datos.vuelo} pies, ignora terreno difícil y muebles bajos)</label>}
              {pegado && (
                <div className="zmesa-destrabar" role="group" aria-label="Destrabarse">
                  <span>Destrabarse (no provoca ataques de oportunidad):</span>
                  <button className={!ruta.destrabarse ? 'is-on' : ''} onClick={() => recalcularT({ destrabarse: false })}>No</button>
                  <button className={ruta.destrabarse === 'a' ? 'is-on' : ''} disabled={!puedeAcc} title={!puedeAcc ? 'Ya usó su acción este turno' : ''} onClick={() => recalcularT({ destrabarse: 'a' })}>Con su acción</button>
                  {astuta && <button className={ruta.destrabarse === 'b' ? 'is-on' : ''} disabled={!puedeAdic} title={!puedeAdic ? 'Ya usó su acción adicional' : ''} onClick={() => recalcularT({ destrabarse: 'b' })}>Con acción adicional</button>}
                  {!puedeAcc && !astuta && <small>Ya usó su acción este turno; solo pícaros (Acción Astuta) y similares se destraban con la acción adicional.</small>}
                </div>
              )}
              <ul>
                {ruta.opciones.filter((op) => !op.magia || esDm || tele).map((op) => {
                  const alc = op.magia ? 'magia' : alcanzaT(op.pies, b);
                  const sinCorrer = alc === 'corriendo' && !puedeCorrer;
                  const bloqueado = (alc === 'no' || sinCorrer) && !esDm;
                  const colocar = op.magia && !tele; // el DM la pone a mano: no es un teletransporte de la criatura
                  return (
                    <li key={op.nombre}>
                      <button className={`zmesa-op${op.ataques.length ? ' is-riesgo' : ''}${colocar ? ' is-dm' : ''}`} disabled={bloqueado} onClick={() => confirmarRutaT(op)}>
                        <b>{colocar ? 'Colocar aquí (DM)' : op.magia ? `Teletransporte · ${op.pies} pies` : `${op.nombre} · ${op.pies} pies`}</b>
                        <span>{colocar ? 'La pones tú, sin gastar su movimiento ni provocar ataques. No sabe teletransportarse.' : op.magia ? 'Sin gastar movimiento ni provocar ataques (tiene un conjuro o rasgo de teletransporte).'
                          : `${alc === 'si' ? 'Te alcanza el movimiento.' : alc === 'corriendo' ? (sinCorrer ? 'Ya usó su acción: no puede Correr.' : `Necesitas Correr (gasta ${puedeCorrerAcc ? 'tu acción' : 'tu acción adicional'}).`) : esDm ? 'Supera su movimiento: solo si tú lo permites.' : 'No llegas este turno ni corriendo.'} ${op.ataques.length ? `Ataque de oportunidad de ${op.ataques.join(', ')}.` : 'Nadie te ataca al pasar.'}`}</span>
                      </button>
                    </li>
                  );
                })}
                {!ruta.opciones.length && <li className="zmesa-ayuda">No hay paso libre hasta esa casilla.</li>}
              </ul>
              <button className="zmesa-btn" onClick={() => setRuta(null)}>Cancelar</button>
            </section>
          </div>
        );
      })()}

      <DialogosMesa />
      {alertaX && (
        <div className="zmesa-velo">
          <section className="zmesa-ruta is-x" role="alertdialog" aria-label="Carta X">
            <h2>Carta X</h2>
            <p>Alguien de la mesa pidió cambiar o cortar la escena. No hace falta saber quién ni por qué: sigue con otra cosa.</p>
            <button className="zmesa-btn is-oro" onClick={() => setAlertaX(false)}>Entendido</button>
          </section>
        </div>
      )}
    </div>
  );
}

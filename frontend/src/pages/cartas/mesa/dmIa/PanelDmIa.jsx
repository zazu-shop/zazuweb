// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\dmIa\PanelDmIa.jsx
// La conversación con el DM IA: narración en vivo, lo que dice cada jugador (escrito o por voz), las tiradas que
// pide el DM y su resultado. Las tiradas se hacen con el mazo de cada uno (le aparece la ventana con su
// bonificador real); aquí se ve quién falta. La voz usa lo que trae el navegador: no pasa por ningún servidor.
import { useEffect, useMemo, useRef, useState } from 'react';
import { escuchar, emitir } from '../busMesa';
import { ESTILOS_DM, DURACIONES_DM, NIVELES_DM } from './opcionesDmIa';
import { confirmar } from '../dialogoMesa';
import DiarioCampana from './DiarioCampana';
import { partesParaLeer, vozNarrador, vozDePnj, vocesEnEspanol, frasesCortas } from './voces';

const Reconocimiento = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
const VOZ_KEY = 'zazu_dmia_voz';
const PLEGADO_KEY = 'zazu_dmia_plegado';
const leerVoz = () => { try { return localStorage.getItem(VOZ_KEY) !== '0'; } catch { return true; } };

// Lectura en voz alta: el narrador con su voz y cada PNJ con la suya (lo que dice entre comillas). Se lee por frases
// cortas (Chrome corta las lecturas largas) y con la voz más natural que tenga el equipo, o la que eligió el jugador.
const VOZ_NOMBRE_KEY = 'zazu_dmia_voz_nombre';
const leerVozNombre = () => { try { return localStorage.getItem(VOZ_NOMBRE_KEY) || ''; } catch { return ''; } };
function hablar(texto, pnj = '') {
  try {
    const s = window.speechSynthesis;
    if (!s || !texto) return;
    const voces = s.getVoices();
    const pref = leerVozNombre();
    const narr = vozNarrador(voces, pref);
    const suya = pnj ? vozDePnj(pnj, voces, pref) : null;
    for (const p of partesParaLeer(texto, !!pnj)) {
      for (const f of frasesCortas(p.t)) {
        const u = new SpeechSynthesisUtterance(f);
        const v = p.pnj && suya ? suya.voz : narr;
        u.voice = v || null;
        u.lang = v?.lang || 'es-419';
        u.rate = p.pnj && suya ? suya.velocidad : 1;
        u.pitch = p.pnj && suya ? suya.tono : 1;
        s.speak(u);
      }
    }
  } catch { /* el navegador no puede leer en voz alta */ }
}

// Elegir la voz del narrador entre las de español del equipo (las más naturales primero)
function ElegirVoz() {
  const [voces, setVoces] = useState(() => (typeof window !== 'undefined' && window.speechSynthesis ? vocesEnEspanol(window.speechSynthesis.getVoices()) : []));
  const [elegida, setElegida] = useState(leerVozNombre);
  useEffect(() => {
    const s = typeof window !== 'undefined' ? window.speechSynthesis : null;
    if (!s) return undefined;
    const leer = () => setVoces(vocesEnEspanol(s.getVoices()));
    leer();
    s.addEventListener?.('voiceschanged', leer);
    return () => s.removeEventListener?.('voiceschanged', leer);
  }, []);
  if (voces.length < 2) return null;
  const cambiar = (nombre) => {
    setElegida(nombre);
    try { localStorage.setItem(VOZ_NOMBRE_KEY, nombre); } catch { /* sin almacenamiento */ }
    try { window.speechSynthesis.cancel(); hablar('Así sonará el narrador de la aventura.'); } catch { /* sin voz */ }
  };
  return (
    <select className="zdmia-voz" value={elegida || voces[0].name} onChange={(e) => cambiar(e.target.value)} aria-label="Voz del narrador" title="Voz del narrador (las que dicen Natural u Online suenan mejor)">
      {voces.map((v) => <option key={v.name} value={v.name}>{v.name.replace(/^Microsoft\s+|\s*-\s*Spanish.*$/gi, '').replace(/\s*\(Natural\)/i, ' · natural')} ({v.lang})</option>)}
    </select>
  );
}

// El DM llegó al tope de gasto: el anfitrión puede seguir hoy hasta otro tope (sin pasar el del mes)
function AvisoTope({ tope, esDueno, ampliar, reintentar }) {
  const [enviando, setEnviando] = useState(false);
  const opciones = [1, 3].filter((x) => x <= Math.max(0.5, tope.quedaMes));
  const ir = async (usd) => { setEnviando(true); await ampliar(usd); setEnviando(false); };
  return (
    <div className="zdmia-aviso is-tope" role="status">
      {tope.cual === 'saldo' ? (
        <span>Se acabaron las horas del modo narrativo de esta partida. {esDueno ? <><a href="/taller/planes" target="_blank" rel="noopener" className="zmesa-enlace">Recarga en Planes</a> (se abre en otra pestaña) y el DM sigue donde quedó.</> : 'Quien creó la partida puede recargar.'} Mientras, el mapa, las cartas y el combate siguen.</span>
      ) : tope.cual === 'mes' ? (
        <span>El DM llegó al tope de gasto del mes. {esDueno ? 'Puedes subirlo en el panel de admin, pestaña «Narrativo».' : 'El anfitrión puede subirlo.'} Mientras, el mapa, las cartas y el combate siguen.</span>
      ) : (
        <span>El DM llegó al tope de gasto de hoy{esDueno ? '' : ': el anfitrión puede ampliarlo'}. Mientras, el mapa, las cartas y el combate siguen.</span>
      )}
      {esDueno && tope.cual === 'saldo' && <button type="button" className="zmesa-btn is-oro" onClick={reintentar}>Ya recargué: seguir</button>}
      {esDueno && tope.cual === 'dia' && (opciones.length > 0 ? opciones.map((usd) => (
        <button key={usd} type="button" className="zmesa-btn is-oro" disabled={enviando} onClick={() => ir(usd)}>Seguir hoy hasta {usd} US$ más</button>
      )) : <small>No queda saldo del mes para ampliar.</small>)}
    </div>
  );
}

export default function PanelDmIa({ mesa, ia, eventos, yo, canal, esDueno, gasto = null, onSalir = null, puedeSolo = false }) {
  const [verResumen, setVerResumen] = useState(false);
  // Con mapa, la conversación se acopla a un lado (o abajo en el celular) y se puede plegar para ver el tablero
  // (un nivel vacío, el que trae toda mesa nueva, no cuenta: hasta la primera escena la conversación ocupa el centro)
  const hayMapa = (mesa.estado?.tactico?.niveles || []).some((l) => l.gen || (l.filas || []).some((f) => f.trim()));
  const [plegado, setPlegado] = useState(() => { try { return localStorage.getItem(PLEGADO_KEY) === '1'; } catch { return false; } });
  const cambiarPlegado = () => setPlegado((v) => { try { localStorage.setItem(PLEGADO_KEY, v ? '0' : '1'); } catch { /* sin almacenamiento */ } return !v; });
  const [texto, setTexto] = useState('');
  const [voz, setVoz] = useState(leerVoz);
  const [escuchando, setEscuchando] = useState(false);
  const [parcial, setParcial] = useState('');
  const [errorVoz, setErrorVoz] = useState('');
  const sosteniendo = useRef(false); // el botón sigue apretado (si el navegador corta la escucha, se reanuda)
  const [hablan, setHablan] = useState({}); // nombre → hora del último aviso
  const lista = useRef(null);
  const rec = useRef(null);
  const yaLeidos = useRef(new Set());
  const montado = useRef(Math.max(0, ...eventos.map((e) => e.id || 0)));
  const cfg = mesa.estado?.dmIa || {};

  // (una respuesta del DM que solo traía órdenes no se muestra: lo que se ve es lo que esas órdenes hicieron)
  const mensajes = useMemo(() => eventos.filter((e) => e.visibilidad !== 'dm' && ['ia-dm', 'ia-jug', 'ia-pedido', 'ia-res'].includes(e.tipo) && !(e.tipo === 'ia-dm' && e.datos?.soloOrdenes)), [eventos]);

  // Leer en voz alta lo nuevo del DM (solo lo que llega con la mesa abierta)
  useEffect(() => {
    if (!voz) return;
    mensajes.filter((e) => e.tipo === 'ia-dm' && e.id > montado.current && !yaLeidos.current.has(e.id)).forEach((e) => { yaLeidos.current.add(e.id); hablar(e.texto, e.datos?.pnj || ''); });
  }, [mensajes, voz]);
  useEffect(() => { lista.current?.scrollTo?.({ top: lista.current.scrollHeight, behavior: 'smooth' }); }, [mensajes.length, ia.vivo?.t]);
  // Brillo en el mapa: la ficha del PNJ que habla el DM, o la del jugador que acaba de escribir
  const yaBrillo = useRef(new Set());
  useEffect(() => {
    mensajes.filter((e) => e.id > montado.current && !yaBrillo.current.has(e.id)).forEach((e) => {
      yaBrillo.current.add(e.id);
      const pid = e.tipo === 'ia-dm' ? e.datos?.pnjId : e.tipo === 'ia-jug' ? e.datos?.deId : null;
      if (pid) emitir('iaHabla', { pid, on: true, dura: e.tipo === 'ia-dm' ? Math.min(15000, 2500 + String(e.texto).length * 45) : 3500 });
    });
  }, [mensajes]);
  useEffect(() => escuchar('iaHabla', (h) => {
    if (!h?.nombre || (h.pid && h.pid === yo?.id)) return;
    setHablan((x) => ({ ...x, [h.nombre]: h.on ? Date.now() : 0 }));
  }), []);

  const enviar = (t = texto) => {
    const v = String(t || '').trim();
    if (!v) return;
    ia.decir(v);
    setTexto('');
  };
  const avisarHabla = (on) => {
    const h = { nombre: yo?.datos?.nombre || 'Alguien', pid: yo?.id || null, on };
    canal.current?.avisar({ iaHabla: h });
    emitir('iaHabla', h); // la propia ficha también brilla en el mapa propio
  };
  // Hablar con el micrófono (mantener pulsado). Algunos navegadores (sobre todo en el celular) cortan la escucha
  // tras una pausa aunque sigas apretando: se reanuda sola y lo dicho se va juntando hasta que sueltas.
  const dicho = useRef('');
  const escucharUnaVez = () => {
    const r = new Reconocimiento();
    r.lang = 'es-419';
    r.interimResults = true;
    r.continuous = true;
    let final = '';
    let inter = '';
    r.onresult = (ev) => {
      inter = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        if (ev.results[i].isFinal) final += `${ev.results[i][0].transcript} `; else inter += ev.results[i][0].transcript;
      }
      setParcial(`${dicho.current}${final}${inter}`.trim());
    };
    r.onend = () => {
      // Lo que quedó a medias (sin confirmar) también cuenta: al soltar rápido suele quedar así
      dicho.current = `${dicho.current}${final}${inter ? `${inter} ` : ''}`;
      rec.current = null;
      if (sosteniendo.current) { try { escucharUnaVez(); return; } catch { /* no se pudo reanudar */ } }
      setEscuchando(false); avisarHabla(false); setParcial('');
      const t = dicho.current.trim(); dicho.current = '';
      if (t) enviar(t);
    };
    r.onerror = (ev) => {
      if (ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed') { sosteniendo.current = false; setErrorVoz('El navegador no dejó usar el micrófono: dale permiso en el candado de la barra de direcciones.'); }
      else if (ev?.error === 'audio-capture') { sosteniendo.current = false; setErrorVoz('No se encontró un micrófono.'); }
      // 'no-speech' y 'aborted': no es un error; onend decide si reanudar o enviar
    };
    rec.current = r;
    r.start();
  };
  const empezarVoz = () => {
    if (!Reconocimiento || rec.current) return;
    try { window.speechSynthesis?.cancel(); } catch { /* nada que callar */ }
    setErrorVoz(''); dicho.current = ''; sosteniendo.current = true;
    try { escucharUnaVez(); } catch { sosteniendo.current = false; setErrorVoz('No se pudo encender el micrófono.'); return; }
    setEscuchando(true);
    avisarHabla(true);
  };
  const pararVoz = () => { sosteniendo.current = false; try { rec.current?.stop(); } catch { /* ya paró */ } };
  const cambiarVoz = () => { const v = !voz; setVoz(v); try { localStorage.setItem(VOZ_KEY, v ? '1' : '0'); } catch { /* sin almacenamiento */ } if (!v) window.speechSynthesis?.cancel(); };

  // Tras una pelea (el último resumen de ronda fue el de «fin»), se sugiere pedir un descanso corto
  const trasPelea = useMemo(() => {
    for (let i = eventos.length - 1; i >= 0; i--) {
      const e = eventos[i];
      if (e.tipo === 'ia-ronda') return !!e.datos?.fin;
      if (e.tipo === 'ia-jug' && /descanso/i.test(e.texto || '')) return false;
    }
    return false;
  }, [eventos]);
  const pedido = ia.pedido;
  const meToca = pedido && yo && (pedido.datos?.ids || []).includes(yo.id) && !ia.resultado?.filas.find((f) => f.id === yo.id)?.total;
  const hablandoAhora = Object.entries(hablan).filter(([, t]) => t && Date.now() - t < 20000).map(([n]) => n);
  const etiqueta = (o, v) => o.find((x) => x[0] === v)?.[1] || v;

  return (
    <section className={`zdmia${hayMapa ? ' is-dock' : ''}${hayMapa && plegado ? ' is-plegado' : ''}`} aria-label="Modo narrativo">
      <header className="zdmia-cab">
        <div>
          <small>Modo narrativo · la IA es el DM</small>
          <h2>{mesa.nombre}</h2>
          <p>{`Nivel ${etiqueta(NIVELES_DM, cfg.nivel || 'grupo')} · ${etiqueta(ESTILOS_DM, cfg.estilo || 'mitad')} · ${etiqueta(DURACIONES_DM, cfg.duracion || '2-3h')}`}</p>
        </div>
        <div className="zdmia-cab-der">
          <button type="button" className="zdmia-chip" onClick={() => window.dispatchEvent(new Event('zazu-guia-narrativo'))} title="Volver a ver la guía de la pantalla">Guía</button>
          {hayMapa && <button type="button" className="zdmia-chip" onClick={cambiarPlegado} aria-expanded={!plegado}>{plegado ? 'Ver la conversación' : 'Ver más mapa'}</button>}
          <button type="button" data-guia="voz" className={`zdmia-chip${voz ? ' is-on' : ''}`} onClick={cambiarVoz} aria-pressed={voz}>{voz ? 'El DM habla en voz alta' : 'DM sin voz'}</button>
          {voz && <ElegirVoz />}
          {esDueno && gasto && <span className="zdmia-chip is-tenue" title="Lo que lleva gastado tu cuenta con el DM IA (Gemini en su capa gratuita no suma)">Hoy {gasto.hoy.toFixed(2)} US$ · mes {gasto.mes.toFixed(2)} de {gasto.topeMes} US$</span>}
          {esDueno && (gasto?.motores || []).length > 1 && (() => {
            const actual = cfg.motor || gasto.motorPorDefecto || gasto.motores[0].id;
            const otro = gasto.motores.find((m) => m.id !== actual);
            const nombre = (id) => gasto.motores.find((m) => m.id === id)?.nombre || id;
            return <button type="button" className="zdmia-chip" title={`Cambiar el motor de IA de esta mesa a ${otro.nombre}`} onClick={() => ia.cambiarMotor(otro.id)}>Motor: {nombre(actual)}</button>;
          })()}
          {(cfg.resumen || cfg.sesiones?.length > 0 || cfg.hitos?.length > 0) && <button type="button" className={`zdmia-chip${verResumen ? ' is-on' : ''}`} onClick={() => setVerResumen((v) => !v)} aria-expanded={verResumen}>Lo que pasó</button>}
          {esDueno && (
            <button type="button" className="zdmia-chip" disabled={ia.resumiendo} onClick={async () => {
              if (!(await confirmar('El DM resume lo jugado, la sesión queda anotada y la mesa se cierra. Otro día la retomas desde «Modo mesa» y el DM abre con un repaso.', { si: 'Terminar sesión', titulo: `Terminar la sesión ${cfg.sesionN || 1}` }))) return;
              if (await ia.terminarSesion()) onSalir?.();
            }}>{ia.resumiendo ? 'Resumiendo…' : 'Terminar sesión'}</button>
          )}
          {ia.soyRelevo && <span className="zdmia-chip is-tenue" title={ia.suplente ? 'El anfitrión no está: tu navegador lleva la mesa (escena, criaturas y combate). La cuenta la sigue pagando el anfitrión.' : 'Tu navegador junta los mensajes y llama al DM; si te desconectas, otro jugador sigue'}>{ia.suplente ? 'Llevas la mesa' : 'Llevas al DM'}</span>}
          {!esDueno && !ia.soyRelevo && ia.relevo && mesa.dm_id !== ia.relevo && <span className="zdmia-chip is-tenue" title="La partida sigue sin el anfitrión: otro jugador lleva la mesa">Sin el anfitrión</span>}
        </div>
      </header>

      {verResumen && (
        <DiarioCampana cfg={cfg} nombre={mesa.nombre} />
      )}

      {yo && <MiPersonaje yo={yo} ia={ia} enCombate={mesa.estado?.modo === 'combate'} trasPelea={trasPelea} />}
      {cfg.trama?.titulo && !mensajes.length && <p className="zdmia-trama"><small>La aventura</small><b>{cfg.trama.titulo}</b></p>}
      {cfg.terminada && <p className="zdmia-aviso" role="status">La aventura terminó{cfg.terminada.texto ? `: ${cfg.terminada.texto}` : '.'} Pueden seguir jugando libremente o terminar la sesión.</p>}
      {ia.tope && <AvisoTope tope={ia.tope} esDueno={esDueno} ampliar={ia.ampliarTope} reintentar={ia.reintentarTope} />}
      {ia.faltan > 0 && (
        <div className="zdmia-aviso" role="status">
          <span>El DM empieza cuando haya al menos 2 jugadores. Comparte el código <b>{mesa.codigo}</b>{ia.faltan === 1 ? ': falta 1.' : `: faltan ${ia.faltan}.`}</span>
          {esDueno && puedeSolo && <button type="button" className="zdmia-chip" onClick={() => ia.probarSolo(true)}>Probar solo (admin)</button>}
        </div>
      )}
      {esDueno && mesa.estado?.dmIa?.soloPrueba && <p className="zdmia-aviso is-tenue">Prueba en solitario activada (solo admin). <button type="button" className="zmesa-enlace" onClick={() => ia.probarSolo(false)}>Desactivar</button></p>}

      <ol className="zdmia-lista" ref={lista} data-guia="dm">
        {mensajes.length === 0 && !ia.vivo && !ia.escribiendo && (
          <li className="zdmia-vacio">
            {(esDueno || ia.soyRelevo) && !ia.faltan
              ? <>Cuando estén todos, empieza: el DM presenta la aventura y la primera escena. También pueden escribir directamente qué hacen sus personajes.
                <button type="button" className="zmesa-btn is-oro" onClick={ia.empezarAventura}>Empezar la aventura</button></>
              : 'Escriban o digan qué hacen sus personajes, o esperen a que el anfitrión empiece la aventura. Por ejemplo: «Llegamos a la aldea al anochecer, buscamos la taberna».'}
          </li>
        )}
        {mensajes.map((e) => {
          if (e.tipo === 'ia-dm') return (
            <li key={e.id} className={`zdmia-msg is-dm${e.datos?.pnj ? ' is-pnj' : ''}`}>
              <small>{e.datos?.pnj ? e.datos.pnj : 'DM'}</small>
              <p>{e.texto}</p>
            </li>
          );
          if (e.tipo === 'ia-jug') return (
            <li key={e.id} className={`zdmia-msg is-jug${e.datos?.deId && e.datos.deId === yo?.id ? ' is-mio' : ''}`}>
              <small>{e.datos?.de || 'Jugador'}{e.datos?.a ? ` · a ${e.datos.a}` : ''}</small>
              <p>{e.texto}</p>
            </li>
          );
          if (e.tipo === 'ia-pedido') return <li key={e.id} className="zdmia-msg is-pedido"><small>El DM pide</small><p>{e.texto}</p></li>;
          return <li key={e.id} className="zdmia-msg is-res"><small>Resultado</small><p>{e.texto}</p></li>;
        })}
        {(ia.enviados || []).map((e) => (
          <li key={e.id} className="zdmia-msg is-jug is-mio is-enviando"><small>{e.datos?.de || 'Jugador'}{e.datos?.a ? ` · a ${e.datos.a}` : ''}</small><p>{e.texto}</p></li>
        ))}
        {ia.vivo?.t && <li className="zdmia-msg is-dm is-vivo" aria-live="polite"><small>DM · escribiendo</small><p>{ia.vivo.t}<span className="zdmia-cursor" aria-hidden="true">▍</span></p></li>}
        {!ia.vivo?.t && ia.escribiendo && <li className="zdmia-msg is-dm is-vivo"><small>DM</small><p className="zdmia-pensando">El DM está pensando…</p></li>}
      </ol>

      {pedido && (
        <div className="zdmia-pedido" role="status">
          <b>{pedido.texto}</b>
          <span className="zdmia-quienes">
            {(ia.resultado?.filas || []).map((f) => (
              <span key={f.id} className={f.total == null ? 'is-falta' : f.pasa === false ? 'is-falla' : 'is-pasa'}>
                {f.nombre} {f.total == null ? '· falta' : `${f.total}${f.pasa == null ? '' : f.pasa ? ' ✓' : ' ✗'}`}
              </span>
            ))}
          </span>
          {meToca && <small>Te toca: la ventana para tirar ya está abierta, con tu bonificador (o anota lo que salió en tus dados).</small>}
          {(ia.soyRelevo || esDueno) && ia.resultado && !ia.resultado.listo && ia.resultado.tiraron > 0 && (
            <button type="button" className="zdmia-chip" onClick={ia.cerrarPedido} title="El DM sigue con las tiradas que ya llegaron; quien no tiró, cuenta como que no lo intentó">Seguir sin esperar</button>
          )}
        </div>
      )}

      {hablandoAhora.length > 0 && <p className="zdmia-hablan" aria-live="polite">{hablandoAhora.join(', ')} {hablandoAhora.length > 1 ? 'están hablando' : 'está hablando'}…</p>}

      <form className="zdmia-entrada" data-guia="hablar" onSubmit={(ev) => { ev.preventDefault(); enviar(); }}>
        {Reconocimiento && (
          <button type="button" className={`zdmia-mic${escuchando ? ' is-on' : ''}`} aria-label={escuchando ? 'Soltar para enviar' : 'Mantén pulsado para hablarle al DM'} aria-pressed={escuchando}
            onPointerDown={(ev) => { ev.preventDefault(); try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* sin captura */ } empezarVoz(); }}
            onPointerUp={pararVoz} onPointerCancel={pararVoz} onContextMenu={(ev) => ev.preventDefault()}
            onKeyDown={(ev) => { if ((ev.key === ' ' || ev.key === 'Enter') && !escuchando) { ev.preventDefault(); empezarVoz(); } }} onKeyUp={(ev) => { if (ev.key === ' ' || ev.key === 'Enter') pararVoz(); }}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg>
          </button>
        )}
        <label className="zdmia-campo">
          <span className="zsr">Qué hace tu personaje</span>
          <input value={escuchando ? parcial : texto} onChange={(e) => setTexto(e.target.value)} placeholder={yo ? `Qué hace ${yo.datos?.nombre || 'tu personaje'}, o pregúntale al DM…` : 'Entra con un personaje para jugar'} disabled={!yo || escuchando} maxLength={600} />
        </label>
        <button type="submit" className="zmesa-btn is-oro" disabled={!yo || !texto.trim()}>Enviar</button>
      </form>
      {!Reconocimiento && <p className="zdmia-ayuda">Para hablarle con la voz usa Chrome o Edge. Aquí puedes escribir.</p>}
      {errorVoz && <p className="zdmia-ayuda" role="alert">{errorVoz}</p>}
    </section>
  );
}

// ---------- Tu personaje: lo esencial a la vista y lo que declaras sin abrir el mazo (hoja impresa, celular o
// de memoria). El daño y la curación van al mazo, que lleva los PG de verdad (temporales, caer a 0, muerte).
function MiPersonaje({ yo, ia, enCombate, trasPelea }) {
  const d = yo.datos || {};
  const [accion, setAccion] = useState(null); // 'dano' | 'cura' | 'curarA' | 'descanso' | 'caido'
  const [cant, setCant] = useState('');
  const [con, setCon] = useState('');
  const [aQuien, setAQuien] = useState('');
  const [nivelEsp, setNivelEsp] = useState('1');
  // En el celular las acciones van plegadas tras un botón: así la conversación tiene lugar
  const angosto = () => typeof window !== 'undefined' && window.matchMedia?.('(max-width: 560px)').matches;
  const [verAcciones, setVerAcciones] = useState(() => !angosto());
  const companeros = (ia.pjs || []).filter((p) => p.id !== yo.id);
  const abrir = (a) => { setAccion((x) => (x === a ? null : a)); setCant(''); setCon(''); setAQuien(companeros[0]?.id || ''); };
  const n = Math.max(0, Math.min(200, Math.round(Number(cant) || 0)));
  const listo = () => { setAccion(null); if (angosto()) setVerAcciones(false); };
  const aplicar = (ev) => {
    ev.preventDefault();
    if (accion === 'dano' && n) { emitir('orden', { dano: n }); listo(); }
    if (accion === 'cura' && n) { emitir('orden', { cura: n }); if (con.trim()) ia.decir(`Me curo ${n} PG con ${con.trim()}.`); listo(); }
    if (accion === 'curarA' && n && aQuien) { ia.curarA(aQuien, n, con); listo(); }
    // Atacar sin buscar la carta: el mazo la encuentra por el nombre y abre su ventana de objetivo
    if (accion === 'atacar' && con.trim()) { emitir('orden', { atacarCon: { nombre: con.trim() } }); listo(); }
    if (accion === 'rasgo' && con.trim()) { emitir('orden', { gastar: { rasgo: con.trim() } }); listo(); }
  };
  const gastarEspacio = () => { emitir('orden', { gastar: { espacio: Number(nivelEsp) || 1 } }); listo(); };
  const caer = () => {
    // Exactamente lo que le queda (con los temporales): así cae a 0 sin contar como daño masivo
    emitir('orden', { dano: (Number(d.pg) || 0) + (Number(d.temp) || 0) });
    ia.decir('Caigo inconsciente.');
    listo();
  };
  const descansar = (tipo) => { ia.decir(`Pedimos un descanso ${tipo}${tipo === 'corto' ? ' para gastar Dados de Golpe' : ''}.`); listo(); };
  return (
    <div className="zdmia-mipj" data-guia="personaje">
      <p className="zdmia-yo" aria-label="Tu personaje">
        <b>{d.nombre}</b>
        <span>PG {d.pg ?? d.pgMax ?? '?'}/{d.pgMax ?? '?'}{d.temp ? ` +${d.temp}` : ''}</span>
        <span>CA {d.ca ?? '?'}</span>
        {(d.condiciones || []).length > 0 && <span className="is-cond">{d.condiciones.join(', ')}</span>}
        {Number(d.cansancio) > 0 && <span className="is-cond">Cansancio {d.cansancio}</span>}
        {d.caido && <span className="is-cond">{d.muerte || 'Caído'}</span>}
        {angosto() && <button type="button" className={`zdmia-chip zdmia-declarar${verAcciones ? ' is-on' : ''}`} aria-expanded={verAcciones} onClick={() => { setVerAcciones((v) => !v); setAccion(null); }}>{verAcciones ? 'Ocultar' : 'Declarar…'}</button>}
      </p>
      {verAcciones && <div className="zdmia-acciones" role="group" aria-label="Declarar sin abrir el mazo">
        <button type="button" className={`zdmia-chip${accion === 'dano' ? ' is-on' : ''}`} onClick={() => abrir('dano')}>Recibí daño</button>
        <button type="button" className={`zdmia-chip${accion === 'cura' ? ' is-on' : ''}`} onClick={() => abrir('cura')}>Me curé</button>
        {companeros.length > 0 && <button type="button" className={`zdmia-chip${accion === 'curarA' ? ' is-on' : ''}`} onClick={() => abrir('curarA')}>Curar a un compañero</button>}
        {!d.caido && <button type="button" className={`zdmia-chip${accion === 'caido' ? ' is-on' : ''}`} onClick={() => abrir('caido')}>Estoy caído</button>}
        {enCombate && !d.caido && <button type="button" className={`zdmia-chip${accion === 'atacar' ? ' is-on' : ''}`} onClick={() => abrir('atacar')}>Atacar con…</button>}
        <button type="button" className={`zdmia-chip${accion === 'espacio' || accion === 'rasgo' ? ' is-on' : ''}`} onClick={() => abrir('espacio')}>Gasté un recurso</button>
        {!enCombate && <button type="button" className={`zdmia-chip${accion === 'descanso' || trasPelea ? ' is-on' : ''}`} onClick={() => abrir('descanso')}>Pedir descanso</button>}
      </div>}
      {trasPelea && !accion && !enCombate && <small className="zdmia-ayuda">Terminó la pelea: pidan un descanso corto para gastar Dados de Golpe y recuperar vida.</small>}
      {enCombate && <small className="zdmia-ayuda">En combate: en tu turno mueve tu ficha y di al DM con qué atacas, o usa «Atacar con…» o «Agarrar cartas». Puedes anotar lo que salió en tus dados.</small>}
      {(accion === 'dano' || accion === 'cura' || accion === 'curarA') && (
        <form className="zdmia-accion" onSubmit={aplicar}>
          {accion === 'curarA' && (
            <select value={aQuien} onChange={(e) => setAQuien(e.target.value)} aria-label="A quién curas">
              {companeros.map((p) => <option key={p.id} value={p.id}>{p.datos?.nombre}</option>)}
            </select>
          )}
          <input type="number" inputMode="numeric" min="1" max="200" value={cant} onChange={(e) => setCant(e.target.value)} placeholder="PG" aria-label="Cuántos PG" autoFocus />
          {accion !== 'dano' && <input value={con} onChange={(e) => setCon(e.target.value)} placeholder={accion === 'curarA' ? 'Con qué (Imposición de manos…)' : 'Con qué (poción…), opcional'} aria-label="Con qué" maxLength={60} />}
          <button type="submit" className="zmesa-btn is-oro" disabled={!n || (accion === 'curarA' && !aQuien)}>{accion === 'dano' ? 'Restar' : 'Curar'}</button>
        </form>
      )}
      {(accion === 'atacar' || accion === 'rasgo') && (
        <form className="zdmia-accion" onSubmit={aplicar}>
          <input value={con} onChange={(e) => setCon(e.target.value)} placeholder={accion === 'atacar' ? 'Arma o conjuro (Hacha de mano, Rayo de fuego…)' : 'Rasgo (Furia, Segundo aliento…)'} aria-label={accion === 'atacar' ? 'Con qué atacas' : 'Qué rasgo usaste'} maxLength={60} autoFocus />
          <button type="submit" className="zmesa-btn is-oro" disabled={!con.trim()}>{accion === 'atacar' ? 'Elegir objetivo' : 'Gastar un uso'}</button>
          {accion === 'rasgo' && <button type="button" className="zmesa-btn" onClick={() => setAccion('espacio')}>Era un espacio de conjuro</button>}
        </form>
      )}
      {accion === 'espacio' && (
        <div className="zdmia-accion">
          <select value={nivelEsp} onChange={(e) => setNivelEsp(e.target.value)} aria-label="Nivel del espacio">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((L) => <option key={L} value={L}>Espacio de nivel {L}</option>)}
          </select>
          <button type="button" className="zmesa-btn is-oro" onClick={gastarEspacio}>Gastar</button>
          <button type="button" className="zmesa-btn" onClick={() => { setCon(''); setAccion('rasgo'); }}>Era un rasgo (Furia…)</button>
        </div>
      )}
      {accion === 'caido' && (
        <div className="zdmia-accion">
          <span>Tu personaje queda a 0 PG y empieza a hacer salvaciones contra muerte.</span>
          <button type="button" className="zmesa-btn is-oro" onClick={caer}>Sí, caí</button>
        </div>
      )}
      {accion === 'descanso' && (
        <div className="zdmia-accion">
          <span>El DM decide si pueden descansar o si algo los interrumpe.</span>
          <button type="button" className="zmesa-btn" onClick={() => descansar('corto')}>Descanso corto (1 h)</button>
          <button type="button" className="zmesa-btn" onClick={() => descansar('largo')}>Descanso largo (8 h)</button>
        </div>
      )}
    </div>
  );
}
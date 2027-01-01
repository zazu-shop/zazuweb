// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\libro\LectorZelkova.jsx
// Modo lectura del libro «Zelkova» (ruta /libro/zelkova/leer/:capId): solo el capítulo, sobre un fondo liso.
// Sin texturas, sin sombras ni carrusel: pensado para celulares sencillos. Se puede elegir el tamaño de letra,
// el fondo (papel, sepia o noche), el tipo de letra (del libro o simple, que no descarga fuentes) y si el texto va justificado.
// Recuerda el capítulo y por dónde ibas, para «Seguir leyendo» desde la portada del libro.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { LIBRO, PARTES, CAPITULOS } from './datosLibro';
import { TEXTO_CAPITULOS } from './textoCapitulos';
import './lectorZelkova.css';

const ESCRITOS = CAPITULOS.filter((c) => c.escrito);
const leerPref = (k, def) => { try { const v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch { return def; } };
const guardarPref = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };
const TAMANOS = [16, 18, 20, 22, 25];
const FONDOS = [{ id: 'papel', nombre: 'Papel' }, { id: 'sepia', nombre: 'Sepia' }, { id: 'noche', nombre: 'Noche' }];

// Párrafo: el primero lleva capitular; las citas, en cursiva; los versos, en su línea
function Parrafo({ p, primero }) {
  if (p && typeof p === 'object' && p.cita) return <blockquote className="zl-cita">{p.cita}</blockquote>;
  if (p && typeof p === 'object' && p.verso) return <p className="zl-p zl-verso">{p.verso}</p>;
  if (primero) {
    const t = String(p);
    const i = t.search(/[A-Za-zÁÉÍÓÚÑáéíóúñ]/);
    return <p className="zl-p zl-p-primero">{t.slice(0, i)}<span className="zl-capitular">{t[i]}</span>{t.slice(i + 1)}</p>;
  }
  return <p className={`zl-p${/^—/.test(p) ? ' zl-dialogo' : ''}`}>{p}</p>;
}

// Música tranquila: el motor de sonido se descarga solo si se toca el botón
function Musica({ cap }) {
  const musica = useRef(null);
  const [sonando, setSonando] = useState(false);
  const [volumen, setVolumen] = useState(() => leerPref('zk-musica-vol', 0.55));
  useEffect(() => () => musica.current?.cerrar(), []);
  useEffect(() => { musica.current?.volumen(volumen); }, [volumen]);
  useEffect(() => { if (sonando) musica.current?.tocar(cap.musica, cap.id); }, [cap.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const alternar = async () => {
    if (!musica.current) { const { crearMusica } = await import('./musicaLibro'); musica.current = crearMusica(); }
    if (sonando) { musica.current.parar(); setSonando(false); return; }
    if (musica.current.tocar(cap.musica, cap.id)) { musica.current.volumen(volumen); setSonando(true); }
  };
  return (
    <>
      <button type="button" className={`zl-chip${sonando ? ' is-on' : ''}`} onClick={alternar} aria-pressed={sonando}>{sonando ? '♪ Sonando' : '♪ Música'}</button>
      {sonando && (
        <label className="zl-vol">
          <span className="zl-oculto">Volumen</span>
          <input type="range" min="0" max="1" step="0.05" value={volumen} onChange={(e) => setVolumen(Number(e.target.value))} onPointerUp={() => guardarPref('zk-musica-vol', volumen)} onKeyUp={() => guardarPref('zk-musica-vol', volumen)} />
        </label>
      )}
    </>
  );
}

export default function LectorZelkova() {
  const { capId } = useParams();
  const ir = useNavigate();
  const cap = CAPITULOS.find((c) => c.id === capId);
  const [tam, setTam] = useState(() => leerPref('zk-lector-tam', 2));
  const [fondo, setFondo] = useState(() => leerPref('zk-lector-fondo', 'papel'));
  const [letra, setLetra] = useState(() => leerPref('zk-lector-letra', 'libro'));
  const [justificar, setJustificar] = useState(() => leerPref('zk-lector-justificar', true));
  const [ajustes, setAjustes] = useState(false);

  useEffect(() => { guardarPref('zk-lector-tam', tam); }, [tam]);
  useEffect(() => { guardarPref('zk-lector-fondo', fondo); }, [fondo]);
  useEffect(() => { guardarPref('zk-lector-letra', letra); }, [letra]);
  useEffect(() => { guardarPref('zk-lector-justificar', justificar); }, [justificar]);

  // Fuentes del libro solo si se eligió «Del libro» (la letra simple no descarga nada)
  useEffect(() => {
    if (letra !== 'libro' || document.getElementById('zk-fuentes')) return;
    const l = document.createElement('link');
    l.id = 'zk-fuentes'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700&family=IM+Fell+English:ital@0;1&display=swap';
    document.head.appendChild(l);
  }, [letra]);

  // El fondo del lector cubre toda la página (también detrás del menú del sitio y los botones flotantes)
  useEffect(() => {
    document.body.classList.add('zl-en-lector');
    return () => document.body.classList.remove('zl-en-lector');
  }, []);
  useEffect(() => {
    document.body.dataset.zlFondo = fondo;
    return () => { delete document.body.dataset.zlFondo; };
  }, [fondo]);

  // Recordar capítulo y posición (se guarda mientras se lee, un momento después de dejar de desplazarse);
  // al volver al mismo capítulo, sigue donde quedó
  useEffect(() => {
    if (!cap) return undefined;
    document.title = `${cap.planta} · ${LIBRO.titulo} · Zazu`;
    const previo = leerPref('zk-lector-marca', null);
    const alto = () => document.documentElement.scrollHeight - window.innerHeight;
    const volver = setTimeout(() => {
      window.scrollTo(0, previo?.cap === cap.id && previo.y > 0.02 && previo.y < 0.98 ? previo.y * alto() : 0);
    }, 60);
    let espera = 0;
    const marcar = () => { const h = alto(); guardarPref('zk-lector-marca', { cap: cap.id, y: h > 0 ? Math.round((window.scrollY / h) * 1000) / 1000 : 0 }); };
    const alDesplazar = () => { clearTimeout(espera); espera = setTimeout(marcar, 500); };
    if (previo?.cap !== cap.id) guardarPref('zk-lector-marca', { cap: cap.id, y: 0 });
    window.addEventListener('scroll', alDesplazar, { passive: true });
    return () => { clearTimeout(volver); clearTimeout(espera); window.removeEventListener('scroll', alDesplazar); };
  }, [cap?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const texto = cap?.escrito ? TEXTO_CAPITULOS[cap.id] : null;
  const minutos = useMemo(() => {
    if (!texto) return 0;
    const palabras = texto.texto.reduce((n, p) => n + String(p?.cita || p?.verso || p).split(/\s+/).length, 0);
    return Math.max(1, Math.round(palabras / 220));
  }, [texto]);

  if (!cap) return <Navigate to={`/libro/zelkova/leer/${ESCRITOS[0].id}`} replace />;

  // anterior y siguiente: solo capítulos ya escritos
  const i = ESCRITOS.findIndex((c) => c.id === cap.id);
  const antes = i > 0 ? ESCRITOS[i - 1] : (i < 0 ? [...ESCRITOS].reverse().find((c) => CAPITULOS.indexOf(c) < CAPITULOS.indexOf(cap)) : null);
  const despues = i >= 0 ? ESCRITOS[i + 1] : ESCRITOS.find((c) => CAPITULOS.indexOf(c) > CAPITULOS.indexOf(cap));
  const parte = PARTES.find((x) => x.id === cap.parte);
  const abrir = (c) => { guardarPref('zk-lector-marca', { cap: c.id, y: 0 }); ir(`/libro/zelkova/leer/${c.id}`); };

  return (
    <article
      className={`zl-lector zl-letra-${letra}${justificar ? ' zl-justificado' : ''}`}
      data-fondo={fondo}
      style={{ '--zl-flor': cap.color.flor, '--zl-flor-hondo': cap.color.hondo, '--zl-flor-claro': cap.color.claro, '--zl-tam': `${TAMANOS[tam]}px` }}
      aria-labelledby="zl-titulo"
    >
      <nav className="zl-barra" aria-label="Lector">
        <Link to="/libro/zelkova#indice" className="zl-chip">← Índice</Link>
        <span className="zl-barra-der">
          <Musica cap={cap} />
          <button type="button" className={`zl-chip${ajustes ? ' is-on' : ''}`} onClick={() => setAjustes((v) => !v)} aria-expanded={ajustes} aria-controls="zl-ajustes">Aa</button>
        </span>
      </nav>

      {ajustes && (
        <div id="zl-ajustes" className="zl-ajustes" role="group" aria-label="Ajustes de lectura">
          <div className="zl-fila">
            <span>Letra</span>
            <button type="button" className="zl-chip" onClick={() => setTam((t) => Math.max(0, t - 1))} disabled={tam === 0} aria-label="Letra más chica">A−</button>
            <button type="button" className="zl-chip" onClick={() => setTam((t) => Math.min(TAMANOS.length - 1, t + 1))} disabled={tam === TAMANOS.length - 1} aria-label="Letra más grande">A+</button>
            <button type="button" className={`zl-chip${letra === 'libro' ? ' is-on' : ''}`} onClick={() => setLetra('libro')} aria-pressed={letra === 'libro'}>Del libro</button>
            <button type="button" className={`zl-chip${letra === 'simple' ? ' is-on' : ''}`} onClick={() => setLetra('simple')} aria-pressed={letra === 'simple'}>Simple</button>
          </div>
          <div className="zl-fila">
            <span>Texto</span>
            <button type="button" className={`zl-chip${!justificar ? ' is-on' : ''}`} onClick={() => setJustificar(false)} aria-pressed={!justificar}>A la izquierda</button>
            <button type="button" className={`zl-chip${justificar ? ' is-on' : ''}`} onClick={() => setJustificar(true)} aria-pressed={justificar}>Justificado</button>
          </div>
          <div className="zl-fila">
            <span>Fondo</span>
            {FONDOS.map((f) => (
              <button key={f.id} type="button" className={`zl-chip${fondo === f.id ? ' is-on' : ''}`} onClick={() => setFondo(f.id)} aria-pressed={fondo === f.id}>{f.nombre}</button>
            ))}
          </div>
        </div>
      )}

      <header className="zl-cab">
        <p className="zl-eyebrow">{cap.num === 'Epílogo' ? 'Epílogo' : `Capítulo ${cap.num}`} · {parte?.nombre}</p>
        <h1 id="zl-titulo">{cap.planta}</h1>
        {cap.latin && <p className="zl-latin">{cap.latin}</p>}
        <p className="zl-lenguaje"><span>En el lenguaje de las flores</span>{cap.sentido}</p>
        {texto && <p className="zl-minutos">{minutos} min de lectura</p>}
      </header>

      {texto ? (
        <>
          <p className="zl-epigrafe">{texto.epigrafe}</p>
          <div className="zl-cuerpo">
            {texto.texto.map((p, n) => <Parrafo key={n} p={p} primero={n === 0} />)}
          </div>
          <p className="zl-cierre">{texto.cierre}</p>
        </>
      ) : (
        <div className="zl-pronto">
          <p>{cap.enEscritura ? 'Este capítulo se está escribiendo. Pronto estará aquí.' : 'Este capítulo todavía está en el huerto. Su semilla ya está plantada.'}</p>
          <p className="zl-cierre">Lo que se nombra, tarde o temprano, florece.</p>
        </div>
      )}

      <nav className="zl-pie" aria-label="Capítulos">
        {antes ? <button type="button" className="zl-chip" onClick={() => abrir(antes)}>← {antes.planta}</button> : <span />}
        {despues ? <button type="button" className="zl-chip zl-chip-fuerte" onClick={() => abrir(despues)}>{despues.planta} →</button> : <Link to="/libro/zelkova#indice" className="zl-chip">Volver al índice</Link>}
      </nav>
    </article>
  );
}

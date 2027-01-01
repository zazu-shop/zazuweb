// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\libro\LibroZelkova.jsx
// «Zelkova: hojas, ramas y raíces»: el libro de los personajes de Zazu (ruta /libro/zelkova).
// Portada con el emblema eZe, la leyenda, personajes en carrusel (sin spoilers), línea de tiempo, índice por plantas, el
// lector de capítulos (cada uno se tiñe del color de su flor y tiene su música tranquila) y el significado de los nombres.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LIBRO, PARTES, CAPITULOS, PERSONAJES, LINEA_TIEMPO, NOMBRES, LEYENDA } from './datosLibro';
import { TEXTO_CAPITULOS } from './textoCapitulos';
import { Floritura } from './PlantasBoceto';
import { Planta } from './Boceto';
import { crearMusica } from './musicaLibro';
import './libroZelkova.css';

const capDe = (id) => CAPITULOS.find((c) => c.id === id);
const textoDe = (id) => TEXTO_CAPITULOS[id] || null;
const estadoDe = (c) => (c.escrito ? 'Leer' : c.enEscritura ? 'En escritura' : c.especial ? 'Especial · en el huerto' : 'En el huerto');
const leerPref = (k, def) => { try { const v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch { return def; } };
const guardarPref = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };
const colorVars = (c) => ({ '--zk-flor': c.color.flor, '--zk-flor-claro': c.color.claro, '--zk-flor-hondo': c.color.hondo });

// Párrafo: el primero de cada capítulo lleva capitular; las citas, en cursiva; los versos, en su línea
function Parrafo({ p, primero }) {
  if (p && typeof p === 'object' && p.cita) return <blockquote className="zk-cita">{p.cita}</blockquote>;
  if (p && typeof p === 'object' && p.verso) return <p className="zk-p zk-verso">{p.verso}</p>;
  if (primero) {
    const t = String(p);
    const i = t.search(/[A-Za-zÁÉÍÓÚÑáéíóúñ]/);
    return <p className="zk-p zk-p-primero">{t.slice(0, i)}<span className="zk-capitular" aria-hidden="true">{t[i]}</span><span className="zk-solo-lector">{t[i]}</span>{t.slice(i + 1)}</p>;
  }
  return <p className={`zk-p${/^—/.test(p) ? ' zk-dialogo' : ''}`}>{p}</p>;
}

function Seccion({ id, eyebrow, titulo, children, className = '' }) {
  return (
    <section id={id} className={`zk-seccion ${className}`} aria-labelledby={`${id}-titulo`}>
      <header className="zk-seccion-cab">
        <p className="zk-eyebrow">{eyebrow}</p>
        <h2 id={`${id}-titulo`}>{titulo}</h2>
        <Floritura />
      </header>
      {children}
    </section>
  );
}

// Personajes en carrusel: se desliza con el dedo o con las flechas; marca cuál se ve
function Carrusel({ items }) {
  const pista = useRef(null);
  const [visible, setVisible] = useState(0);
  const ir = (i) => {
    const el = pista.current?.children[Math.max(0, Math.min(items.length - 1, i))];
    if (el) pista.current.scrollTo({ left: el.offsetLeft - pista.current.offsetLeft, behavior: 'smooth' });
  };
  const marco = useRef(0);
  const alDeslizar = () => { if (!marco.current) marco.current = requestAnimationFrame(() => { marco.current = 0; medir(); }); };
  const medir = () => {
    const p = pista.current; if (!p) return;
    const hijos = [...p.children];
    const centro = p.scrollLeft + p.clientWidth / 2;
    let mejor = 0; let dist = Infinity;
    hijos.forEach((h, i) => { const d = Math.abs(h.offsetLeft - p.offsetLeft + h.clientWidth / 2 - centro); if (d < dist) { dist = d; mejor = i; } });
    setVisible(mejor);
  };
  return (
    <div className="zk-carrusel" role="region" aria-roledescription="carrusel" aria-label="Personajes">
      <div className="zk-carrusel-controles">
        <button type="button" className="zk-chip" onClick={() => ir(visible - 1)} disabled={visible === 0} aria-label="Personaje anterior">← Anterior</button>
        <span className="zk-carrusel-cuenta" aria-live="polite">{visible + 1} de {items.length} · {items[visible]?.nombre}</span>
        <button type="button" className="zk-chip" onClick={() => ir(visible + 1)} disabled={visible === items.length - 1} aria-label="Personaje siguiente">Siguiente →</button>
      </div>
      <ul className="zk-carrusel-pista" ref={pista} onScroll={alDeslizar}>
        {items.map((p, i) => (
          <li key={p.id} className="zk-pj zk-pergamino" aria-roledescription="diapositiva" aria-label={`${i + 1} de ${items.length}: ${p.nombre}`}>
            <div className="zk-pj-cab">
              <Planta id={p.planta} titulo={`Boceto: ${p.plantaNombre}`} className="zk-pj-planta" />
              <div>
                <p className="zk-eyebrow">{p.rol}</p>
                <h3>{p.nombre}</h3>
                {p.antes && <p className="zk-pj-antes">antes {p.antes}</p>}
                <p className="zk-pj-flor">{p.plantaNombre}</p>
              </div>
            </div>
            <dl className="zk-pj-datos">
              <div><dt>Quién es</dt><dd>{p.especie} · {p.oficio}</dd></div>
              <div><dt>Lo que busca</dt><dd>{p.motivo}</dd></div>
            </dl>
            <ul className="zk-pj-rasgos">{p.rasgos.map((r) => <li key={r}>{r}</li>)}</ul>
            <p className="zk-pj-historia">{p.historia}</p>
          </li>
        ))}
      </ul>
      <div className="zk-carrusel-marcas" role="group" aria-label="Elegir personaje">
        {items.map((p, i) => (
          <button key={p.id} type="button" className={`zk-marca${i === visible ? ' is-on' : ''}`} onClick={() => ir(i)} aria-label={p.nombre} aria-current={i === visible ? 'true' : undefined}>{p.nombre}</button>
        ))}
      </div>
    </div>
  );
}

// Música del capítulo: componente aparte para que mover el volumen no vuelva a dibujar toda la página
function MusicaCapitulo({ cap }) {
  const musica = useRef(null);
  const [sonando, setSonando] = useState(false);
  const [volumen, setVolumen] = useState(() => leerPref('zk-musica-vol', 0.55));
  useEffect(() => () => musica.current?.cerrar(), []);
  useEffect(() => { musica.current?.volumen(volumen); }, [volumen]);
  // al cambiar de capítulo con la música puesta, suena la del nuevo
  useEffect(() => { if (sonando) musica.current?.tocar(cap.musica, cap.id); }, [cap.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const alternar = () => {
    if (!musica.current) musica.current = crearMusica();
    if (sonando) { musica.current.parar(); setSonando(false); return; }
    if (musica.current.tocar(cap.musica, cap.id)) { musica.current.volumen(volumen); setSonando(true); }
  };
  return (
    <div className="zk-musica" role="group" aria-label="Música para leer">
      <button type="button" className={`zk-chip zk-chip-mini${sonando ? ' is-on' : ''}`} onClick={alternar} aria-pressed={sonando}>
        {sonando ? '♪ Música · sonando' : '♪ Música tranquila'}
      </button>
      {sonando && (
        <label className="zk-musica-vol">
          <span className="zk-solo-lector">Volumen</span>
          <input type="range" min="0" max="1" step="0.05" value={volumen} onChange={(e) => setVolumen(Number(e.target.value))} onPointerUp={() => guardarPref('zk-musica-vol', volumen)} onKeyUp={() => guardarPref('zk-musica-vol', volumen)} />
        </label>
      )}
    </div>
  );
}

export default function LibroZelkova() {
  const escritos = CAPITULOS.filter((c) => c.escrito);
  const [capId, setCapId] = useState(() => {
    const h = typeof window !== 'undefined' ? decodeURIComponent(window.location.hash.replace(/^#cap-/, '')) : '';
    return capDe(h) ? h : escritos[0].id;
  });
  const lector = useRef(null);
  const cap = capDe(capId);
  const idx = CAPITULOS.findIndex((c) => c.id === capId);
  const texto = cap.escrito ? textoDe(capId) : null;

  useEffect(() => { document.title = `${LIBRO.titulo}: ${LIBRO.subtitulo} · Zazu`; }, []);
  // Fuentes del libro: un <link> aparte, para que si no cargan (sin red, bloqueador) la página siga con las de respaldo
  useEffect(() => {
    if (document.getElementById('zk-fuentes')) return;
    const l = document.createElement('link');
    l.id = 'zk-fuentes'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700&family=IM+Fell+English:ital@0;1&display=swap';
    document.head.appendChild(l);
  }, []);
  // En el libro, los botones flotantes del sitio (subir, WhatsApp) se visten de pergamino
  useEffect(() => { document.body.classList.add('zk-en-libro'); return () => document.body.classList.remove('zk-en-libro'); }, []);
  // Al entrar con #cap-… se baja al lector; un enlace #cap-… con la página abierta también cambia de capítulo
  useEffect(() => {
    if (/^#cap-/.test(window.location.hash)) setTimeout(() => lector.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    const alCambiar = () => {
      const h = decodeURIComponent(window.location.hash.replace(/^#cap-/, ''));
      if (/^#cap-/.test(window.location.hash) && capDe(h)) { setCapId(h); lector.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    };
    window.addEventListener('hashchange', alCambiar);
    return () => window.removeEventListener('hashchange', alCambiar);
  }, []);

  const abrir = (id) => {
    setCapId(id);
    try { window.history.replaceState(null, '', `#cap-${encodeURIComponent(id)}`); } catch { /* sin historial */ }
    requestAnimationFrame(() => lector.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const minutos = useMemo(() => {
    if (!texto) return 0;
    const palabras = texto.texto.reduce((n, p) => n + String(p?.cita || p?.verso || p).split(/\s+/).length, 0);
    return Math.max(1, Math.round(palabras / 220));
  }, [texto]);

  return (
    <article className="zk-libro">

      {/* ---------- Portada ---------- */}
      <header className="zk-portada">
        <Floritura variante="esquina" className="zk-esq zk-esq-1" />
        <Floritura variante="esquina" className="zk-esq zk-esq-2" />
        <Floritura variante="esquina" className="zk-esq zk-esq-3" />
        <Floritura variante="esquina" className="zk-esq zk-esq-4" />
        <img className="zk-emblema" src="/libro/eze.webp" srcSet="/libro/eze-600.webp 560w, /libro/eze.webp 1100w" sizes="(max-width: 700px) 86vw, 560px"
          alt="La marca eZe: dos letras e enfrentadas y una Z que las separa, en bronce, envueltas en humo violeta" width="1100" height="742" fetchpriority="high" />
        <h1 className="zk-titulo"><span>{LIBRO.titulo}</span><small>{LIBRO.subtitulo}</small></h1>
        <p className="zk-compendio">{LIBRO.compendio}</p>
        <Floritura className="zk-portada-divisor" />
        <p className="zk-epigrafe">{LIBRO.epigrafe}</p>
        <nav className="zk-portada-nav" aria-label="Secciones del libro">
          <button type="button" className="zk-chip zk-chip-oro" onClick={() => abrir(escritos[0].id)}>Empezar a leer</button>
          <a className="zk-chip" href="#personajes">Personajes</a>
          <a className="zk-chip" href="#tiempo">Línea del tiempo</a>
          <a className="zk-chip" href="#indice">Índice</a>
        </nav>
      </header>

      {/* ---------- La leyenda ---------- */}
      <Seccion id="leyenda" eyebrow="Antes del primer capítulo" titulo="La leyenda de eZe" className="zk-pergamino zk-leyenda">
        <div className="zk-leyenda-cuerpo">
          <Planta id="zelkova" titulo="Boceto de una rama de zelkova" className="zk-leyenda-planta" grande />
          <div>{LEYENDA.map((p, i) => <Parrafo key={i} p={p} primero={i === 0} />)}</div>
        </div>
      </Seccion>

      {/* ---------- Personajes ---------- */}
      <Seccion id="personajes" eyebrow="Los marcados por la Z" titulo="Personajes">
        <p className="zk-intro">Cada uno lleva el nombre de una planta. Ninguno sabe todavía que comparte la misma marca.</p>
        <Carrusel items={PERSONAJES} />
      </Seccion>

      {/* ---------- Línea del tiempo ---------- */}
      <Seccion id="tiempo" eyebrow="Hojas que caen, hojas que brotan" titulo="Línea del tiempo">
        <ol className="zk-tiempo">
          {LINEA_TIEMPO.map((e, i) => {
            const c = e.cap ? capDe(e.cap) : null;
            return (
              <li key={i} className={`zk-hito${i % 2 ? ' is-der' : ''}`} style={c ? colorVars(c) : undefined}>
                <span className="zk-hito-punto" aria-hidden="true" />
                <div className="zk-hito-caja zk-pergamino">
                  <Planta id={e.planta} titulo="" className="zk-hito-planta" />
                  <div>
                    <p className="zk-eyebrow">{e.cuando}</p>
                    <h3>{e.titulo}</h3>
                    <p>{e.texto}</p>
                    {c?.escrito && <button type="button" className="zk-chip zk-chip-mini" onClick={() => abrir(c.id)}>Leer «{c.planta}»</button>}
                    {c && !c.escrito && <span className="zk-pronto">Capítulo {c.num} · {estadoDe(c).toLowerCase()}</span>}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </Seccion>

      {/* ---------- Índice ---------- */}
      <Seccion id="indice" eyebrow="Cada capítulo lleva una planta" titulo="Índice">
        {PARTES.map((parte) => (
          <div key={parte.id} className="zk-parte">
            <h3 className="zk-parte-titulo"><small>{parte.nombre}</small>{parte.titulo}</h3>
            <p className="zk-parte-resumen">{parte.resumen}</p>
            <ol className="zk-indice">
              {CAPITULOS.filter((c) => c.parte === parte.id).map((c) => (
                <li key={c.id} style={colorVars(c)}>
                  <button type="button" className={`zk-indice-item${c.escrito ? '' : ' is-pronto'}${c.id === capId ? ' is-on' : ''}`} onClick={() => abrir(c.id)}>
                    <Planta id={c.id} titulo="" className="zk-indice-planta" />
                    <span className="zk-indice-num">{c.num === 'Epílogo' ? 'Ep.' : c.num}</span>
                    <span className="zk-indice-texto">
                      <b>{c.planta}</b>
                      <small>{c.sentido}</small>
                    </span>
                    <span className="zk-indice-estado">{estadoDe(c)}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </Seccion>

      {/* ---------- Lector: se tiñe del color de la flor del capítulo ---------- */}
      <section id="leer" ref={lector} className="zk-lector" style={colorVars(cap)} aria-labelledby="zk-cap-titulo">
        <div className="zk-hoja zk-pergamino">
          <Floritura variante="esquina" className="zk-esq zk-esq-1" />
          <Floritura variante="esquina" className="zk-esq zk-esq-2" />
          <MusicaCapitulo cap={cap} />
          <header className="zk-cap-cab">
            <Planta id={cap.id} titulo={`Boceto botánico: ${cap.planta}`} className="zk-cap-planta" grande pronto />
            <div>
              <p className="zk-eyebrow">{cap.num === 'Epílogo' ? 'Epílogo' : `Capítulo ${cap.num}`} · {PARTES.find((x) => x.id === cap.parte)?.nombre}</p>
              <h2 id="zk-cap-titulo">{cap.planta}</h2>
              {cap.latin && <p className="zk-latin">{cap.latin}</p>}
              <p className="zk-lenguaje"><span>En el lenguaje de las flores</span> {cap.sentido}</p>
              {texto && <p className="zk-minutos">{minutos} min de lectura</p>}
            </div>
          </header>
          <p className="zk-cap-epigrafe">{texto ? texto.epigrafe : cap.nota}</p>
          <Floritura />
          {texto ? (
            <div className="zk-cap-cuerpo">
              {texto.texto.map((p, i) => <Parrafo key={i} p={p} primero={i === 0} />)}
              <Floritura />
              <p className="zk-cierre">{texto.cierre}</p>
            </div>
          ) : (
            <div className="zk-cap-pronto">
              <p>{cap.enEscritura ? 'Este capítulo se está escribiendo. Pronto estará aquí.' : 'Este capítulo todavía está en el huerto. Su semilla ya está plantada.'}</p>
              <p className="zk-cierre">Lo que se nombra, tarde o temprano, florece.</p>
            </div>
          )}
          <nav className="zk-cap-nav" aria-label="Capítulos">
            {idx > 0 ? <button type="button" className="zk-chip" onClick={() => abrir(CAPITULOS[idx - 1].id)}>← {CAPITULOS[idx - 1].planta}</button> : <span />}
            <a className="zk-chip zk-chip-suave" href="#indice">Índice</a>
            {idx < CAPITULOS.length - 1 ? <button type="button" className="zk-chip" onClick={() => abrir(CAPITULOS[idx + 1].id)}>{CAPITULOS[idx + 1].planta} →</button> : <span />}
          </nav>
        </div>
      </section>

      {/* ---------- Los nombres ---------- */}
      <Seccion id="nombres" eyebrow="Herbolario del autor" titulo="El significado de los nombres">
        <ul className="zk-nombres">
          {NOMBRES.map((n) => (
            <li key={n.nombre} className="zk-pergamino">
              <Planta id={n.boceto} titulo="" className="zk-nombre-planta" />
              <div>
                <h3>{n.nombre}{n.antes && <small> · antes {n.antes}</small>}</h3>
                <p className="zk-nombre-planta-texto">{n.planta}</p>
                <p className="zk-nombre-sentido">{n.sentido}</p>
              </div>
            </li>
          ))}
        </ul>
      </Seccion>

      <footer className="zk-libro-pie">
        <Floritura />
        <p>«{LIBRO.titulo}: {LIBRO.subtitulo}» · {LIBRO.autor}</p>
        <p><Link to="/bitacora/cartas" className="zk-chip zk-chip-mini">Lleva a tus personajes al Taller de cartas</Link></p>
      </footer>
    </article>
  );
}

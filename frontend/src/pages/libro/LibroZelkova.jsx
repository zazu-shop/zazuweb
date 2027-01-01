// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\libro\LibroZelkova.jsx
// «Zelkova: hojas, ramas y raíces»: el libro de los personajes de Zazu (ruta /libro/zelkova).
// Portada con el emblema eZe, la leyenda, personajes en carrusel (sin spoilers), índice por plantas, línea de tiempo y el
// significado de los nombres. Los capítulos se leen aparte, en el modo lectura (LectorZelkova.jsx, /libro/zelkova/leer/:id):
// así esta página no carga el texto ni la música, y el celular no tiene que recorrer todo el libro para llegar al capítulo.
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LIBRO, PARTES, CAPITULOS, PERSONAJES, LINEA_TIEMPO, NOMBRES, LEYENDA } from './datosLibro';
import { Floritura } from './PlantasBoceto';
import { Planta } from './Boceto';
import './libroZelkova.css';

const capDe = (id) => CAPITULOS.find((c) => c.id === id);
const rutaLeer = (id) => `/libro/zelkova/leer/${encodeURIComponent(id)}`;
const estadoDe = (c) => (c.escrito ? 'Leer' : c.enEscritura ? 'En escritura' : c.especial ? 'Especial · en el huerto' : 'En el huerto');
const leerPref = (k, def) => { try { const v = localStorage.getItem(k); return v == null ? def : JSON.parse(v); } catch { return def; } };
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

export default function LibroZelkova() {
  const escritos = CAPITULOS.filter((c) => c.escrito);
  const ir = useNavigate();
  // último capítulo abierto en el modo lectura (para «Seguir leyendo»)
  const [marca] = useState(() => { const m = leerPref('zk-lector-marca', null); return m && capDe(m.cap) ? m : null; });
  const seguir = marca ? capDe(marca.cap) : null;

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
  // Enlaces viejos con #cap-… van al modo lectura; #indice, #tiempo… bajan a su sección
  useEffect(() => {
    const h = window.location.hash;
    if (/^#cap-/.test(h)) { const id = decodeURIComponent(h.replace(/^#cap-/, '')); if (capDe(id)) { ir(rutaLeer(id), { replace: true }); return; } }
    if (h.length > 1) { const el = document.getElementById(h.slice(1)); if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' })); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
          {seguir
            ? <Link className="zk-chip zk-chip-oro" to={rutaLeer(seguir.id)}>Seguir leyendo · {seguir.planta}</Link>
            : <Link className="zk-chip zk-chip-oro" to={rutaLeer(escritos[0].id)}>Empezar a leer</Link>}
          {seguir && <Link className="zk-chip" to={rutaLeer(escritos[0].id)}>Desde el inicio</Link>}
          <a className="zk-chip" href="#personajes">Personajes</a>
          <a className="zk-chip" href="#indice">Índice</a>
          <a className="zk-chip" href="#tiempo">Línea del tiempo</a>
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

      {/* ---------- Índice ---------- */}
      <Seccion id="indice" eyebrow="Cada capítulo lleva una planta" titulo="Índice">
        {PARTES.map((parte) => (
          <div key={parte.id} className="zk-parte">
            <h3 className="zk-parte-titulo"><small>{parte.nombre}</small>{parte.titulo}</h3>
            <p className="zk-parte-resumen">{parte.resumen}</p>
            <ol className="zk-indice">
              {CAPITULOS.filter((c) => c.parte === parte.id).map((c) => (
                <li key={c.id} style={colorVars(c)}>
                  <Link to={rutaLeer(c.id)} className={`zk-indice-item${c.escrito ? '' : ' is-pronto'}${c.id === seguir?.id ? ' is-on' : ''}`}>
                    <Planta id={c.id} titulo="" className="zk-indice-planta" />
                    <span className="zk-indice-num">{c.num === 'Epílogo' ? 'Ep.' : c.num}</span>
                    <span className="zk-indice-texto">
                      <b>{c.planta}</b>
                      <small>{c.sentido}</small>
                    </span>
                    <span className="zk-indice-estado">{c.id === seguir?.id ? 'Leyendo' : estadoDe(c)}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        ))}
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
                    {c?.escrito && <Link className="zk-chip zk-chip-mini" to={rutaLeer(c.id)}>Leer «{c.planta}»</Link>}
                    {c && !c.escrito && <span className="zk-pronto">Capítulo {c.num} · {estadoDe(c).toLowerCase()}</span>}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </Seccion>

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

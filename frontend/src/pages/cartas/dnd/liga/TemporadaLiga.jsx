// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\liga\TemporadaLiga.jsx
// Página de la temporada de la Liga de Aventureros: lore, facciones (con sus autoridades), religiones, creación de
// personaje, reglas de la casa, baneos, rangos y bastiones. Se abre desde el panel de la Liga del editor (en otra
// pestaña, para no perder lo que se está armando). Todo sale de datos/liga.js (la temporada activa): para otra
// temporada no se toca esta página.
import { useEffect, useState } from 'react';
import { LIGA, LIBROS, NOMBRES_BENEFICIO, FONDO_MAPA, RETRATOS } from '../datos/liga';
import { CLASSES, SPECIES } from '../datos/dndData';
import Carrusel from './Carrusel';
import './liga.css';

const SECCIONES = [
  ['temporada', 'La temporada'], ['facciones', 'Facciones'], ['religiones', 'Religiones'], ['crear', 'Crear personaje'],
  ['reglas', 'Reglas de la casa'], ['baneos', 'Baneos'], ['rangos', 'Rangos'], ['bastiones', 'Bastiones'],
];
const facDeHash = () => {
  const h = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : '';
  return LIGA.facciones.find((f) => h === `faccion-${f.id}`)?.id || '';
};

function Lista({ items }) {
  return <ul className="zlt-lista">{items.map((x) => <li key={x}>{x}</li>)}</ul>;
}

function Faccion({ f }) {
  const l = f.lore || {};
  return (
    <article className="zlt-fac" style={{ '--fac': f.color, '--fac2': f.color2 }} id={`faccion-${f.id}`}>
      <header className="zlt-fac-cab">
        {f.escudo && <img src={f.escudo} alt="" />}
        <div>
          <h3>{f.name}</h3>
          <p className="zlt-lema">«{f.lema}»</p>
        </div>
      </header>
      <dl className="zlt-ficha">
        <div><dt>Gobierno</dt><dd>{f.gobierno}</dd></div>
        <div><dt>Geografía</dt><dd>{f.geografia}</dd></div>
        <div><dt>Especies comunes</dt><dd>{f.especies.map((e) => SPECIES[e]?.name || e).join(', ')}</dd></div>
        <div><dt>Religión</dt><dd>{f.religion}</dd></div>
        {f.inspiracion && <div><dt>Inspiración</dt><dd>{f.inspiracion}{f.nombres ? ` Para tu nombre, piensa en nombres ${f.nombres}.` : ''}</dd></div>}
      </dl>
      {l.historia && (<section><h4>Historia y fundación</h4>{l.historia.map((t) => <p key={t}>{t}</p>)}
        {l.reinos && <p className="zlt-chips">{l.reinos.map((r) => <span key={r}>{r}</span>)}</p>}</section>)}
      {l.sociedad && (<section><h4>{l.sociedadTitulo || 'Sociedad'}</h4>
        {/* El texto a la izquierda y los datos clave apilados a la derecha */}
        <div className={l.hitos ? 'zlt-con-hitos' : undefined}>
          <Lista items={l.sociedad} />
          {l.hitos && <div className="zlt-hitos">{l.hitos.map(([a, b]) => <div key={a}><b>{a}</b><small>{b}</small></div>)}</div>}
        </div></section>)}
      {l.reciente && (<section><h4>{l.recienteTitulo || 'Historia reciente'}</h4>{l.reciente.map((t) => <p key={t}>{t}</p>)}</section>)}
      {l.autoridades?.length > 0 && (
        <section><h4>{l.autoridadesTitulo || 'Autoridades'}</h4>
          <Carrusel etiqueta={l.autoridadesTitulo || 'Autoridades'} clase="is-gente" key={f.id}>
            {l.autoridades.map((a) => (
              <figure key={a.nombre} className="zlt-persona">
                {RETRATOS[a.retrato] ? <img src={RETRATOS[a.retrato]} alt={a.nombre} loading="lazy" /> : <div className="zlt-sinfoto" />}
                <figcaption><b>{a.nombre}</b><small>{a.cargo}</small><span>{a.nota}</span></figcaption>
              </figure>
            ))}
          </Carrusel>
        </section>
      )}
    </article>
  );
}

export default function TemporadaLiga() {
  const [fac, setFac] = useState(() => facDeHash() || LIGA.facciones[0].id);
  useEffect(() => {
    const t0 = document.title;
    document.title = `${LIGA.temporada}${LIGA.titulo ? ` · ${LIGA.titulo}` : ''} · ${LIGA.nombre}`;
    // Con un enlace a una sección o facción (#faccion-edin), se abre ahí
    const ir = () => {
      const f = facDeHash();
      if (f) setFac(f);
      const id = window.location.hash.replace('#', '');
      if (id) setTimeout(() => document.getElementById(f ? 'facciones' : id)?.scrollIntoView({ block: 'start' }), 50);
    };
    ir();
    window.addEventListener('hashchange', ir);
    return () => { document.title = t0; window.removeEventListener('hashchange', ir); };
  }, []);
  const elegir = (id) => { setFac(id); window.history.replaceState(null, '', `#faccion-${id}`); };
  const f = LIGA.facciones.find((x) => x.id === fac) || LIGA.facciones[0];
  const nombreClase = (c) => CLASSES[c]?.name || c;

  return (
    <div className="zlt" style={{ '--mapa': `url(${FONDO_MAPA})` }}>
      <header className="zlt-cab zlt-ancho">
        {LIGA.tema?.logo && <img className="zlt-logo" src={LIGA.tema.logo} alt={LIGA.nombre} />}
        <div>
          <p className="zlt-sobre">{LIGA.sede} · {LIGA.formato}</p>
          <h1>{LIGA.temporada}{LIGA.titulo ? <><span> · </span>{LIGA.titulo}</> : null}</h1>
          <p className="zlt-sobre">{LIGA.mundo}{LIGA.inicio ? ` · empieza el ${LIGA.inicio}` : ''}</p>
        </div>
      </header>

      <nav className="zlt-nav" aria-label="Secciones">
        <div className="zlt-ancho zlt-nav-in">{SECCIONES.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}</div>
      </nav>

      <main className="zlt-cuerpo zlt-ancho">
        <section id="temporada" className="zlt-sec">
          <h2>La temporada</h2>
          {/* Todo el texto a la izquierda; el mapa entero a la derecha */}
          <div className="zlt-dos zlt-con-mapa">
            <div>
              <h4>Sinopsis</h4>{LIGA.historia.sinopsis.map((t) => <p key={t}>{t}</p>)}
              <h4>La campaña</h4>{LIGA.historia.campana.map((t) => <p key={t}>{t}</p>)}
              {LIGA.premisa && (<><h4>Inspiración</h4><p>{LIGA.premisa.inspiracion}</p><p><b>{LIGA.premisa.mision}</b></p><p className="zlt-tenue">{LIGA.premisa.ambientacion}</p></>)}
              <h4>{LIGA.mundo}</h4>{LIGA.historia.mundo.map((t) => <p key={t}>{t}</p>)}
              <ul className="zlt-lista">{LIGA.facciones.map((x) => <li key={x.id}><a href={`#faccion-${x.id}`} onClick={() => elegir(x.id)}><b>{x.name}</b></a>{x.ubicacion ? `, en ${x.ubicacion}` : ''}.</li>)}</ul>
            </div>
            <figure className="zlt-mapa-col">
              <img className="zlt-mapa" src={FONDO_MAPA} alt={`Mapa de ${LIGA.mundo}`} loading="lazy" />
              <figcaption>{LIGA.mundo}</figcaption>
            </figure>
          </div>
        </section>

        <section id="facciones" className="zlt-sec">
          <h2>Las tres facciones de {LIGA.mundo}</h2>
          {LIGA.notaFacciones && <p className="zlt-nota"><b>Nota del DM.</b> {LIGA.notaFacciones}</p>}
          <div className="zlt-tabs" role="tablist">
            {LIGA.facciones.map((x) => (
              <button key={x.id} role="tab" aria-selected={x.id === f.id} className={x.id === f.id ? 'is-on' : ''} style={{ '--fac': x.color, '--fac2': x.color2 }} onClick={() => elegir(x.id)}>
                {x.escudo && <img src={x.escudo} alt="" />}<span>{x.name}</span>
              </button>
            ))}
          </div>
          <Faccion f={f} />
        </section>

        <section id="religiones" className="zlt-sec">
          <h2>Religiones de {LIGA.mundo}</h2>
          <p className="zlt-tenue">Son ambientación: no bloquean nada. Al elegir una fe en el editor, se vuelve una carta.</p>
          <Carrusel etiqueta={`Religiones de ${LIGA.mundo}`} clase="is-religiones">
            {(LIGA.religiones || []).map((r) => (
              <article key={r.id}>
                <h3>{r.nombre}</h3>
                <p className="zlt-tenue">{r.alineamiento} · {r.region}</p>
                <p>{r.texto}</p>
                {r.detalles?.length > 0 && <Lista items={r.detalles} />}
                <p className="zlt-afines"><b>Clases y subclases afines:</b> {r.clases.map(([c, t]) => `${nombreClase(c)}: ${t}`).join(' · ')}</p>
                {r.notaDm && <p className="zlt-tenue"><i>{r.notaDm}</i></p>}
              </article>
            ))}
          </Carrusel>
        </section>

        <section id="crear" className="zlt-sec">
          <h2>Crear personaje</h2>
          <div className="zlt-dos">
            <div>
              <h4>Mesas y nivel de inicio</h4>
              <ul className="zlt-lista">
                {Object.values(LIGA.mesas).map((m) => <li key={m.nombre}><b>{m.nombre}:</b> empieza en nivel {m.nivel}.</li>)}
                <li>Algunos rangos de la temporada anterior suben el nivel de inicio (hasta {LIGA.nivelInicioMax}).</li>
              </ul>
              <h4>Características</h4>
              <p>Compra de {LIGA.puntos} puntos, obligatoria.</p>
              <h4>Facción y alineamiento</h4>
              <ul className="zlt-lista">
                <li>La facción de origen es obligatoria.</li>
                <li><b>Permitidos:</b> {LIGA.alineamientos.join(', ')}.</li>
                <li><b>No permitidos:</b> {LIGA.alineamientosMalvados.join(', ')}.</li>
              </ul>
            </div>
            <div>
              <h4>Libros permitidos</h4>
              <p>{LIBROS.filter((l) => !l.soloGeneral && l.id !== 'otro').map((l) => l.name).join(' · ')}. Nada de los libros de 2014.</p>
              <h4>Objetos que no se pueden tener al empezar</h4>
              <Lista items={LIGA.itemsInicioRestringidos || []} />
            </div>
          </div>
        </section>

        <section id="reglas" className="zlt-sec">
          <h2>Reglas de la casa</h2>
          <div className="zlt-dos">
            <div><h4>En la mesa</h4><Lista items={LIGA.houseRules} /></div>
            <div><h4>Progresión</h4><Lista items={LIGA.progresion || []} /></div>
            <div><h4>Loot y tienda</h4><Lista items={LIGA.lootTienda || []} /></div>
            <div><h4>Objetos propios de la Liga</h4><ul className="zlt-lista">{(LIGA.homebrew || []).map(([n, t]) => <li key={n}><b>{n}:</b> {t}</li>)}</ul></div>
          </div>
        </section>

        <section id="baneos" className="zlt-sec">
          <h2>Baneos</h2>
          <p className="zlt-tenue">Lo que queda fuera de la Liga; vale igual para la mesa de Rookies. El editor lo marca cuando aparece, pero el DM tiene la última palabra.</p>
          <Carrusel etiqueta="Baneos" clase="is-baneos">
            {(LIGA.baneados || []).map((g) => <div key={g.que} className="zlt-tarjeta"><h4>{g.que}</h4><Lista items={g.items} /></div>)}
          </Carrusel>
        </section>

        <section id="rangos" className="zlt-sec">
          <h2>Rangos de la temporada anterior</h2>
          <p className="zlt-tenue">Según la XP combinada de la temporada pasada. Los beneficios se acumulan; el nivel de inicio no (vale el más alto). No aplica en Rookies.</p>
          <div className="zlt-tabla" role="table">
            <div className="zlt-fila zlt-th" role="row"><span>Rango</span><span>XP</span><span>Cartas</span><span>Objetos y otros</span></div>
            {LIGA.rangos.filter((r) => r.n > 0).map((r) => (
              <div key={r.n} className="zlt-fila" role="row">
                <span><b>{r.nombre}</b>{r.nivelInicio ? <small>inicio en nivel {r.nivelInicio}</small> : null}</span>
                <span>{r.xp.toLocaleString('es-PE')}</span>
                <span>{(r.cartas || []).map((c) => NOMBRES_BENEFICIO[c] || c).join(', ') || '—'}</span>
                <span>{(r.objetos || []).join(' · ') || '—'}</span>
              </div>
            ))}
          </div>
          {LIGA.pildorasII && <p className="zlt-tenue"><b>Rango II, a elegir:</b> {Object.values(LIGA.pildorasII).map((o) => `${o.nombre} ×${o.n}`).join(' · ')}.</p>}
        </section>

        <section id="bastiones" className="zlt-sec">
          <h2>Bastiones</h2>
          <Lista items={LIGA.bastionReglas || []} />
          {LIGA.lugares?.length > 0 && (<><h4>Lugares del Mar del Medio y alrededores</h4><p className="zlt-chips">{LIGA.lugares.map((x) => <span key={x}>{x}</span>)}</p></>)}
        </section>
      </main>
      <footer className="zlt-pie zlt-ancho">{LIGA.nombre} · {LIGA.sede}. Textos resumidos de las guías oficiales de la temporada.</footer>
    </div>
  );
}

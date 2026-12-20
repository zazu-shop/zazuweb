// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\MisBandas.jsx
// Inicio de Trench Crusade: tus bandas como cartas (emblema de la facción, ducados, cómo quedó la partida)
// con Jugar y Editar, y la galería de bandas pregeneradas con filtros por facción y estilo.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { totales } from './trenchCalc';
import { arteTC } from './trenchArte';
import { FACCIONES } from './datos/trenchData';
import { BANDAS_PREGENERADAS, ESTILOS_BANDA, crearBandaPregenerada } from './datos/bandasPregeneradas';
import { leerEstadoTrench } from './ModoMazoTrench';

// Nombre corto de la facción para los filtros: «Principado», «Peregrinos», «Corte»…
const corto = (f) => String(f?.es || f?.name || '').replace(/^(El|La|Las|Los)\s+/, '').split(' de ')[0].split(' del ')[0];
const colorBando = (f) => (/fiel|faithful/i.test(f?.bando || '') ? '#34465f' : '#5b1f22');

// Emblema de la facción dentro del sello redondo de la carta
const Emblema = ({ faccion, texto }) => (
  <span className="zpg-sello zmb-emblema" aria-hidden="true">
    <b dangerouslySetInnerHTML={{ __html: arteTC(faccion?.arte) }} />
    <small>{texto}</small>
  </span>
);

// «Ronda 3 · 2 Down · 1 fuera»
function lineaPartida(banda) {
  const e = leerEstadoTrench(banda.id);
  const estados = Object.values(e.modelos || {});
  const down = estados.filter((m) => m?.estado === 'down').length;
  const fuera = estados.filter((m) => m?.estado === 'fuera').length;
  if (e.ronda <= 1 && !down && !fuera) return { texto: 'Lista para la batalla', herido: false };
  return { texto: [`Ronda ${e.ronda}`, down && `${down} Down`, fuera && `${fuera} fuera de combate`].filter(Boolean).join(' · '), herido: down + fuera > 0 };
}

function GaleriaBandas({ onElegir, onCerrar }) {
  const [faccion, setFaccion] = useState('');
  const [estilo, setEstilo] = useState('');
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onCerrar]);
  const lista = useMemo(() => BANDAS_PREGENERADAS.map((p) => {
    const b = crearBandaPregenerada(p);
    return { p, b, f: FACCIONES[p.factionId], tot: totales(b) };
  }), []);
  const visibles = lista.filter((x) => (!faccion || x.p.factionId === faccion) && (!estilo || x.p.estilo === estilo));
  const estilos = [...new Set(lista.map((x) => x.p.estilo))];

  return (
    <div className="zc-modal zpg no-print" role="dialog" aria-modal="true" aria-label="Bandas pregeneradas" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="zc-modal-box zpg-caja">
        <header className="zpg-cab">
          <div>
            <p className="zpg-kicker">Trench Crusade</p>
            <h4>Bandas pregeneradas</h4>
            <p className="zc-hint">Una por facción, de 700 ducados o menos y armadas solo con su armería. Al elegir una se crea una copia tuya: puedes cambiar unidades y equipo, y guardarla.</p>
          </div>
          <button className="zpg-cerrar" onClick={onCerrar} aria-label="Cerrar">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>
        <div className="zpg-barra">
          <div className="zlb-chips zpg-chips" role="group" aria-label="Facción">
            <button type="button" className={`zlb-chip ${!faccion ? 'is-on' : ''}`} aria-pressed={!faccion} onClick={() => setFaccion('')}>Todas <small>{lista.length}</small></button>
            {lista.map((x) => (
              <button key={x.p.id} type="button" className={`zlb-chip ${faccion === x.p.factionId ? 'is-on' : ''}`} aria-pressed={faccion === x.p.factionId} onClick={() => setFaccion(faccion === x.p.factionId ? '' : x.p.factionId)}>
                {corto(x.f)}
              </button>
            ))}
          </div>
          <div className="zlb-chips zpg-chips" role="group" aria-label="Estilo de juego">
            {estilos.map((e) => (
              <button key={e} type="button" className={`zlb-chip ${estilo === e ? 'is-on' : ''}`} aria-pressed={estilo === e} onClick={() => setEstilo(estilo === e ? '' : e)}>{ESTILOS_BANDA[e] || e}</button>
            ))}
          </div>
        </div>
        <ul className="zpg-lista">
          {visibles.map((x) => (
            <li key={x.p.id} className="zpg-carta" style={{ '--sello': colorBando(x.f) }}>
              <div className="zpg-arte">
                <Emblema faccion={x.f} texto={x.f?.bando || ''} />
                <span className="zpg-dif">{x.tot.ducados} d · {x.tot.modelos} modelos</span>
              </div>
              <div className="zpg-txt">
                <h5>{x.p.name}</h5>
                <p className="zpg-linea">{x.f?.es || x.f?.name}</p>
                <p className="zpg-resumen">{x.p.desc}</p>
                <div className="zpg-estilos"><span>{ESTILOS_BANDA[x.p.estilo]}</span></div>
                <button className="zc-btn zc-btn-gold zpg-elegir" onClick={() => onElegir(crearBandaPregenerada(x.p))}>Usar esta banda</button>
              </div>
            </li>
          ))}
          {!visibles.length && <li className="zc-hint">Ninguna con esa combinación.</li>}
        </ul>
      </div>
    </div>
  );
}

export default function MisBandas({ bandas, actualId, onJugar, onEditar, onNueva, onPregenerada, onImprimir, onEliminar, club = null, visitante = false }) {
  const [borrar, setBorrar] = useState(null);
  const [galeria, setGaleria] = useState(false);
  const lista = useMemo(() => bandas.map((b) => {
    const f = FACCIONES[b.factionId] || FACCIONES.personalizada;
    return {
      b, f, tot: totales(b),
      estado: b.cloudId ? (b.dirty ? ['Cambios sin guardar', 'aviso'] : ['En tu cuenta', 'ok']) : ['Solo en este navegador', 'local'],
      partida: lineaPartida(b),
    };
  }), [bandas]);

  return (
    <section className="zmp no-print" aria-label="Mis bandas">
      <header className="zmp-cab">
        <div>
          <p className="zpg-kicker">Taller de cartas · Trench Crusade</p>
          <h2>Mis bandas</h2>
          <p className="zc-hint">{lista.length
            ? 'Elige con qué banda juegas hoy. La partida de cada una sigue donde la dejaste en este dispositivo.'
            : 'Todavía no tienes bandas. Arma una desde cero o elige una pregenerada de tu facción.'}</p>
          {visitante && <p className="zc-hint zmp-visitante">Sin cuenta, tus bandas quedan solo en este navegador. <Link to="/cuenta/login?volver=/bitacora/cartas/trench">Inicia sesión</Link> para guardarlas y jugarlas en cualquier dispositivo.</p>}
        </div>
        {club && <div className="zmp-club">{club}</div>}
      </header>
      <ul className="zpg-lista zmp-lista">
        {lista.map((x) => (
          <li key={x.b.id} className={`zpg-carta zmp-carta${x.b.id === actualId ? ' is-actual' : ''}`} style={{ '--sello': colorBando(x.f) }}>
            <button className={`zpg-arte ${x.b.art?.reverso && !String(x.b.art.reverso).startsWith('vec:') ? 'con-imagen' : ''}`} onClick={() => onJugar(x.b.id)} aria-label={`Jugar con ${x.b.name}`}>
              {x.b.art?.reverso && !String(x.b.art.reverso).startsWith('vec:')
                ? <img src={x.b.art.reverso} alt="" loading="lazy" decoding="async" />
                : <Emblema faccion={x.f} texto={x.f.bando || ''} />}
              <span className={`zpg-dif zmp-estado is-${x.estado[1]}`}>{x.estado[0]}</span>
            </button>
            <div className="zpg-txt">
              <h5>{x.b.name || 'Sin nombre'}</h5>
              <p className="zpg-linea">{x.f.es || x.f.name}{x.b.variante ? <small> · {x.b.variante}</small> : null}</p>
              <p className="zpg-linea zmb-ducados"><b className={x.tot.max && x.tot.ducados > x.tot.max ? 'is-over' : ''}>{x.tot.ducados}</b>/{x.tot.max || '—'} ducados · {x.tot.modelos} modelos</p>
              <p className={`zmp-partida${x.partida.herido ? ' is-herido' : ''}`}>{x.partida.texto}</p>
              <div className="zmp-botones">
                <button className="zc-btn zc-btn-gold" onClick={() => onJugar(x.b.id)}>Jugar</button>
                <button className="zc-btn zc-btn-ghost" onClick={() => onEditar(x.b.id)}>Editar</button>
                <details className="zc-more zmp-more" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { e.currentTarget.open = false; setBorrar(null); } }}>
                  <summary className="zc-btn zc-btn-ghost" aria-label={`Más acciones de ${x.b.name}`} title="Más acciones">⋯</summary>
                  <div className="zc-more-menu">
                    <button onClick={(e) => { e.currentTarget.closest('details').open = false; onImprimir(x.b.id); }}>Imprimir mazo (3×3)</button>
                    <button className="zc-more-danger" onClick={(e) => { if (borrar !== x.b.id) { setBorrar(x.b.id); return; } e.currentTarget.closest('details').open = false; setBorrar(null); onEliminar(x.b); }}>
                      {borrar === x.b.id ? `¿Eliminar ${x.b.name}? Toca otra vez` : 'Eliminar banda'}
                    </button>
                  </div>
                </details>
              </div>
            </div>
          </li>
        ))}
        <li className="zpg-carta zmp-extra">
          <button onClick={onNueva}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            <b>Nueva banda</b><small>desde cero, paso a paso</small>
          </button>
        </li>
        <li className="zpg-carta zmp-extra">
          <button onClick={() => setGaleria(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z" /></svg>
            <b>Bandas pregeneradas</b><small>{BANDAS_PREGENERADAS.length} facciones, listas para jugar</small>
          </button>
        </li>
      </ul>
      {galeria && <GaleriaBandas onCerrar={() => setGaleria(false)} onElegir={(b) => { setGaleria(false); onPregenerada(b); }} />}
    </section>
  );
}
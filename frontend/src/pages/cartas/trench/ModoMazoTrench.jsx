// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\ModoMazoTrench.jsx
// Modo mazo de Trench Crusade (para el celular en plena partida):
//  · "Banda": ronda, prueba de moral, cada miniatura con su estado y marcas de sangre, sus armas para tirar,
//    y los enemigos con las marcas que les pone tu facción (p. ej. infección).
//  · "Cartas": una carta por pantalla, con atajos por tipo.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Carta from '../Carta';
import { IconoDado } from '../Dados';
import Sigil from '../../../components/Sigil';
import DadosTrench from './DadosTrench';
import { fmtD } from './trenchCalc';

const ESTADO_KEY = 'zazu_cartas_tc_estado_v1';
const estadoVacio = () => ({ ronda: 1, modelos: {}, enemigos: [] });
function leerEstado(id) {
  try { return { ...estadoVacio(), ...(JSON.parse(localStorage.getItem(ESTADO_KEY)) || {})[id] }; } catch { return estadoVacio(); }
}
function guardarEstado(id, estado) {
  try {
    const todo = JSON.parse(localStorage.getItem(ESTADO_KEY)) || {};
    todo[id] = estado;
    localStorage.setItem(ESTADO_KEY, JSON.stringify(todo));
  } catch { /* sin almacenamiento */ }
}

const CARD_W = 240;
const CARD_H = 336;
const GRUPOS = [
  { key: 'all', label: 'Todas' },
  { key: 'unidad', label: 'Unidades' },
  { key: 'regla', label: 'Reglas' },
  { key: 'glosario', label: 'Glosario' },
  { key: 'counter', label: 'Counters' },
];
const ESTADOS = [['ok', 'En pie'], ['down', 'Down'], ['fuera', 'Fuera']];

export default function ModoMazoTrench({ banda, cards, rolls, artFor, startKey, onClose, marcaEnemiga }) {
  const [view, setView] = useState(startKey ? 'cards' : 'home');
  const [grupo, setGrupo] = useState('all');
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [estado, setEstado] = useState(() => leerEstado(banda.id));
  const [tirada, setTirada] = useState(null);
  const [nuevoEnemigo, setNuevoEnemigo] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const pendingKey = useRef(startKey || null);

  useEffect(() => { guardarEstado(banda.id, estado); }, [banda.id, estado]);
  const set = (patch) => setEstado((e) => ({ ...e, ...(typeof patch === 'function' ? patch(e) : patch) }));

  // Miniaturas: una por cada copia de cada unidad
  const modelos = useMemo(() => banda.units.flatMap((u) => Array.from({ length: Number(u.count) || 1 }, (_, i) => ({
    id: `${u.uid}_${i}`, uid: u.uid, n: (Number(u.count) || 1) > 1 ? i + 1 : 0, u, tiradas: rolls.find((r) => r.uid === u.uid),
  }))), [banda.units, rolls]);
  const mod = (id) => ({ sangre: 0, estado: 'ok', tough: false, ...(estado.modelos[id] || {}) });
  const setMod = (id, patch) => set((e) => ({ modelos: { ...e.modelos, [id]: { ...mod(id), ...(e.modelos[id] || {}), ...patch } } }));
  const fuera = modelos.filter((m) => mod(m.id).estado === 'fuera').length;
  const mitad = modelos.length > 0 && fuera * 2 >= modelos.length;

  // Bloquea el scroll de la página de atrás
  useEffect(() => {
    const html = document.documentElement;
    const prev = document.body.style.overflow;
    html.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => { html.style.overflow = ''; document.body.style.overflow = prev === 'hidden' ? '' : prev; };
  }, []);

  // ---------- Cartas
  const visibles = useMemo(() => cards.filter((c) => !c.hidden && (grupo === 'all' || c.kind === grupo)), [cards, grupo]);
  useLayoutEffect(() => {
    if (view !== 'cards') return undefined;
    const el = stageRef.current;
    const medir = () => {
      if (!el) return;
      const s = Math.min((el.clientWidth - 24) / CARD_W, (el.clientHeight - 16) / CARD_H, 2.4);
      setScale(Math.max(0.6, s));
    };
    medir();
    const ro = new ResizeObserver(medir);
    if (el) ro.observe(el);
    return () => ro.disconnect();
  }, [view]);
  function irA(i, behavior = 'smooth') {
    const track = trackRef.current;
    if (!track || !visibles.length) return;
    const n = Math.max(0, Math.min(visibles.length - 1, i));
    track.scrollTo({ left: n * track.clientWidth, behavior });
    setIndex(n);
  }
  const abrirCarta = (key) => { setGrupo('all'); pendingKey.current = key; setView('cards'); };
  useEffect(() => {
    if (view !== 'cards') return;
    const key = pendingKey.current;
    pendingKey.current = null;
    requestAnimationFrame(() => {
      const i = key ? visibles.findIndex((c) => c.key === key) : 0;
      irA(Math.max(0, i), 'instant');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, grupo]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'Escape' && !tirada) onClose();
      if (view !== 'cards') return;
      if (e.key === 'ArrowRight') irA(index + 1);
      if (e.key === 'ArrowLeft') irA(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const n = Math.round(track.scrollLeft / track.clientWidth);
    if (n !== index) setIndex(n);
  };

  // ---------- Ronda y enemigos
  const finRonda = () => set((e) => ({
    ronda: (e.ronda || 1) + 1,
    // Las marcas de tu facción crecen al final de la ronda en quien ya tenga al menos una (máx. 6)
    enemigos: marcaEnemiga ? e.enemigos.map((x) => (x.marcas > 0 ? { ...x, marcas: Math.min(6, x.marcas + 1) } : x)) : e.enemigos,
  }));
  const agregarEnemigo = () => {
    const nombre = nuevoEnemigo.trim() || `Enemigo ${estado.enemigos.length + 1}`;
    set((e) => ({ enemigos: [...e.enemigos, { id: Date.now().toString(36), name: nombre, marcas: 0, sangre: 0, fuera: false }] }));
    setNuevoEnemigo('');
  };
  const setEnemigo = (id, patch) => set((e) => ({ enemigos: e.enemigos.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  const reiniciar = () => { if (!confirmReset) { setConfirmReset(true); return; } setEstado(estadoVacio()); setConfirmReset(false); };

  const contador = (valor, onMenos, onMas, etiqueta, clase = '') => (
    <span className={`zt-count ${clase}`}>
      <button onClick={onMenos} aria-label={`Quitar ${etiqueta}`}>−</button>
      <b>{valor}</b>
      <button onClick={onMas} aria-label={`Sumar ${etiqueta}`}>+</button>
    </span>
  );

  // ======================================================================
  const vistaBanda = (
    <div className="zm-home">
      <section className="zm-panel zt-ronda">
        <div>
          <p className="eyebrow">Ronda</p>
          <b className="zm-big">{estado.ronda || 1}</b>
        </div>
        <div className="zt-ronda-acc">
          <button className="zm-btn" onClick={finRonda}>Fin de ronda</button>
          <p className="zm-small">{marcaEnemiga ? `Suma +1 marca de ${marcaEnemiga.toLowerCase()} a cada enemigo que ya tenga alguna (máx. 6).` : 'Pasa a la siguiente ronda.'}</p>
        </div>
      </section>

      <section className={`zm-panel zt-moral ${mitad ? 'is-alerta' : ''}`}>
        <p className="eyebrow">Moral</p>
        <p className="zt-moral-txt"><b>{modelos.length - fuera}</b> de {modelos.length} miniaturas en juego{fuera ? ` · ${fuera} fuera` : ''}</p>
        {mitad
          ? <p className="zm-small">Perdiste la mitad o más: al inicio de cada ronda haz la prueba de moral (2d6, 7+).</p>
          : <p className="zm-small">Al perder la mitad de la banda empiezas a hacer pruebas de moral.</p>}
        <button className={`zm-btn ${mitad ? 'zt-btn-alerta' : ''}`} onClick={() => setTirada({ titulo: 'Break Test', modo: 'moral' })}>Prueba de moral</button>
      </section>

      <section className="zm-panel zt-modelos">
        <p className="eyebrow">Tu banda</p>
        <p className="zm-small">Toca un arma para preparar la tirada. Toca el nombre para ver su carta.</p>
        {modelos.map((m) => {
          const st = mod(m.id);
          const tough = (m.u.keywords || []).includes('TOUGH');
          return (
            <div key={m.id} className={`zt-modelo is-${st.estado}`}>
              <div className="zt-modelo-cab">
                <button className="zm-roll-name" onClick={() => abrirCarta(`u_${m.uid}`)}>
                  <b>{m.u.name}{m.n ? ` #${m.n}` : ''}<span className="zm-ir" aria-hidden="true"> ›</span></b>
                  <small>{m.u.mov} · Rango {fmtD(Number(m.u.rango) || 0)} · Melé {fmtD(Number(m.u.mele) || 0)} · Arm {Number(m.u.armadura) || 0}</small>
                </button>
                <div className="zt-seg" role="group" aria-label="Estado">
                  {ESTADOS.map(([k, l]) => (
                    <button key={k} className={st.estado === k ? 'is-on' : ''} onClick={() => setMod(m.id, { estado: k, ...(k === 'down' && st.estado === 'ok' ? { sangre: st.sangre + 2 } : {}) })}>{l}</button>
                  ))}
                </div>
              </div>
              <div className="zt-modelo-fila">
                <span className="zt-lbl">Sangre</span>
                {contador(st.sangre, () => setMod(m.id, { sangre: Math.max(0, st.sangre - 1) }), () => setMod(m.id, { sangre: st.sangre + 1 }), 'marca de sangre', 'is-sangre')}
                {tough && (
                  <label className="zt-tough"><input type="checkbox" checked={st.tough} onChange={(e) => setMod(m.id, { tough: e.target.checked })} /> Tough gastado</label>
                )}
              </div>
              {st.estado !== 'fuera' && (
                <div className="zt-armas">
                  {(m.tiradas?.armas || []).map((a) => (
                    <button key={a.id} className={`zm-die ${a.tipo === 'dist' ? 'zm-die-hit' : 'zm-die-dmg'} is-roll`} onClick={() => setTirada({ titulo: `${a.name} · ${m.u.name}${m.n ? ` #${m.n}` : ''}`, modo: 'ataque', arma: a })}>
                      <span>{a.tipo === 'dist' ? `disparo ${a.alcance}` : 'melé'} <IconoDado /></span>
                      <b>{a.auto ? 'auto' : fmtD(a.impacto)}</b>
                      <em>{a.name}</em>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </section>

      {marcaEnemiga && (
        <section className="zm-panel zt-enemigos">
          <p className="eyebrow">Enemigos marcados</p>
          <p className="zm-small">Lleva aquí las marcas de {marcaEnemiga.toLowerCase()} y de sangre de cada rival. Al herirlo puedes gastarlas: +1D cada una.</p>
          {estado.enemigos.map((x) => (
            <div key={x.id} className={`zt-enemigo ${x.fuera ? 'is-fuera' : ''}`}>
              <input value={x.name} onChange={(e) => setEnemigo(x.id, { name: e.target.value })} aria-label="Nombre del enemigo" />
              <span className="zt-lbl">{marcaEnemiga}</span>
              {contador(x.marcas, () => setEnemigo(x.id, { marcas: Math.max(0, x.marcas - 1) }), () => setEnemigo(x.id, { marcas: Math.min(6, x.marcas + 1) }), 'marca', 'is-infeccion')}
              <span className="zt-lbl">Sangre</span>
              {contador(x.sangre, () => setEnemigo(x.id, { sangre: Math.max(0, x.sangre - 1) }), () => setEnemigo(x.id, { sangre: x.sangre + 1 }), 'sangre', 'is-sangre')}
              <button className="zt-quitar" onClick={() => set((e) => ({ enemigos: e.enemigos.filter((y) => y.id !== x.id) }))} aria-label={`Quitar ${x.name}`}>×</button>
            </div>
          ))}
          <div className="zt-enemigo-nuevo">
            <input value={nuevoEnemigo} onChange={(e) => setNuevoEnemigo(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && agregarEnemigo()} placeholder="Trench Cleric, Communicant…" aria-label="Nuevo enemigo" />
            <button className="zm-btn" onClick={agregarEnemigo}>Agregar</button>
          </div>
        </section>
      )}

      <section className="zm-panel zt-sueltas">
        <p className="eyebrow">Tiradas sueltas</p>
        <div className="zt-sueltas-fila">
          <button className="zm-die zm-die-hit is-roll" onClick={() => setTirada({ titulo: 'Acción', modo: 'accion' })}><span>acción <IconoDado /></span><b>2d6</b><em>Dash, saltar, trepar…</em></button>
          <button className="zm-die zm-die-hit is-roll" onClick={() => setTirada({ titulo: 'd6', modo: 'd6' })}><span>dado <IconoDado /></span><b>d6</b><em>desvío, despliegue…</em></button>
        </div>
      </section>

      <section className="zm-panel zt-reset">
        <button className="zm-link" onClick={reiniciar} onBlur={() => setConfirmReset(false)}>{confirmReset ? 'Toca otra vez para empezar una partida nueva' : 'Nueva partida (borra marcas, estados y ronda)'}</button>
      </section>
    </div>
  );

  const vistaCartas = (
    <div className="zm-cards">
      <div className="zt-grupos" role="tablist">
        {GRUPOS.map((g) => {
          const n = g.key === 'all' ? cards.filter((c) => !c.hidden).length : cards.filter((c) => !c.hidden && c.kind === g.key).length;
          if (!n) return null;
          return <button key={g.key} role="tab" aria-selected={grupo === g.key} className={grupo === g.key ? 'is-on' : ''} onClick={() => setGrupo(g.key)}>{g.label} <small>{n}</small></button>;
        })}
        <span className="zt-pos">{visibles.length ? index + 1 : 0} / {visibles.length}</span>
      </div>
      <div className="zm-stage" ref={stageRef}>
        <div className="zm-track" ref={trackRef} onScroll={onScroll}>
          {visibles.map((c, i) => (
            <div className="zm-slide" key={c.key}>
              <div className="zm-scale" style={{ width: CARD_W * scale, height: CARD_H * scale }}>
                {Math.abs(i - index) <= 1 ? (
                  <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: CARD_W, height: CARD_H }}>
                    <Carta card={c} art={artFor(c)} />
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
        {visibles.length > 1 && (
          <>
            <button className="zm-arrow zm-prev" onClick={() => irA(index - 1)} disabled={index === 0} aria-label="Carta anterior">‹</button>
            <button className="zm-arrow zm-next" onClick={() => irA(index + 1)} disabled={index >= visibles.length - 1} aria-label="Carta siguiente">›</button>
          </>
        )}
      </div>
    </div>
  );

  return createPortal(
    <div className="zm-overlay zt-overlay" role="dialog" aria-modal="true" aria-label="Modo mazo">
      <header className="zm-head">
        <button className="zm-close" onClick={onClose} aria-label="Salir del modo mazo">×</button>
        <div className="zm-title">
          <small>Banda</small>
          <h1>{banda.name}</h1>
        </div>
        <span className="zm-head-sigil" aria-hidden="true"><Sigil size={40} /></span>
      </header>

      <main className="zm-body">{view === 'home' ? vistaBanda : vistaCartas}</main>

      <nav className="zm-tabs" aria-label="Secciones del modo mazo">
        <button className={view === 'home' ? 'is-on' : ''} onClick={() => setView('home')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm10 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20a5 5 0 0 1 10 0zm10 0a5 5 0 0 1 10 0z" /></svg>
          Banda
        </button>
        <button className={view === 'cards' ? 'is-on' : ''} onClick={() => setView('cards')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18H6z M9 9l3-3 3 3-3 3z" /></svg>
          Cartas
        </button>
      </nav>

      {tirada && <DadosTrench key={JSON.stringify(tirada)} tirada={tirada} marcaEnemiga={marcaEnemiga} onCerrar={() => setTirada(null)} />}
    </div>,
    document.body,
  );
}

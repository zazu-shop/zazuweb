// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\ModoMazoTrench.jsx
// Modo mazo de Trench Crusade (para el celular en plena partida):
//  · "Banda": tu facción (descripción y reglas), ronda y moral, cada miniatura con su estado, marcas de sangre,
//    ficha de TOUGH y sus armas para tirar, y los enemigos con las marcas que les pone tu facción.
//  · "Cartas": una carta por pantalla, con atajos por tipo.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import CartaTrench from './CartaTrench';
import { IconoDado } from '../comun/componentes/Dados';
import Sigil from '../../../components/Sigil';
import DadosTrench from './DadosTrench';
import { fmtD, varianteDe, keywordsDe } from './trenchCalc';
import { arteTC } from './trenchArte';
import { formato } from './datos/trenchData';
import { conSaltos } from '../comun/saltos';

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

// Para «Mis bandas»: cómo quedó la partida de cada banda en este dispositivo
export const leerEstadoTrench = (id) => leerEstado(id);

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

// Iconos pequeños de línea (mismo trazo que el resto del taller)
const IcoEscudo = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>;
const IcoCalavera = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a7 7 0 0 0-7 7v3l2 2v3h3v-2h4v2h3v-3l2-2v-3a7 7 0 0 0-7-7z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><circle cx="9" cy="11" r="1.6" fill="currentColor" /><circle cx="15" cy="11" r="1.6" fill="currentColor" /></svg>;
const IcoGota = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11z" fill="currentColor" opacity=".85" /></svg>;

export default function ModoMazoTrench({ banda, cards, rolls, artFor, completaFor = () => null, startKey, onClose, marcaEnemiga, faccion, reglas = [] }) {
  const variante = varianteDe(banda);
  const [view, setView] = useState(startKey ? 'cards' : 'home');
  const [grupo, setGrupo] = useState('all');
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [estado, setEstado] = useState(() => leerEstado(banda.id));
  const [tirada, setTirada] = useState(null);
  const [nuevoEnemigo, setNuevoEnemigo] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [aviso, setAviso] = useState(null); // { id, texto } aviso breve sobre una miniatura
  const [kwSel, setKwSel] = useState(null); // palabra clave tocada en una carta
  const glosario = useMemo(() => keywordsDe(banda), [banda]);
  const verPalabra = (e) => { const el = e.target.closest?.('[data-kw]'); if (el) { e.stopPropagation(); setKwSel(el.dataset.kw); } };
  // Vista de cartas: una a una o en grilla (se recuerda en este navegador)
  const [grilla, setGrillaRaw] = useState(() => { try { return localStorage.getItem('zazu_mazo_grilla') === '1'; } catch { return false; } });
  const setGrilla = (v) => { setGrillaRaw(v); try { localStorage.setItem('zazu_mazo_grilla', v ? '1' : '0'); } catch { /* sin almacenamiento */ } };
  const gridRef = useRef(null);
  const [grid, setGrid] = useState({ g: 0.6, cols: 2 });
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const pendingKey = useRef(startKey || null);

  useEffect(() => { guardarEstado(banda.id, estado); }, [banda.id, estado]);
  useEffect(() => { if (!aviso) return undefined; const t = setTimeout(() => setAviso(null), 3500); return () => clearTimeout(t); }, [aviso]);
  const set = (patch) => setEstado((e) => ({ ...e, ...(typeof patch === 'function' ? patch(e) : patch) }));

  // Miniaturas: una por cada copia de cada unidad
  const modelos = useMemo(() => banda.units.flatMap((u) => Array.from({ length: Number(u.count) || 1 }, (_, i) => ({
    id: `${u.uid}_${i}`, uid: u.uid, n: (Number(u.count) || 1) > 1 ? i + 1 : 0, u, tiradas: rolls.find((r) => r.uid === u.uid),
  }))), [banda.units, rolls]);
  const mod = (id) => ({ sangre: 0, estado: 'ok', tough: false, ...(estado.modelos[id] || {}) });
  const setMod = (id, patch) => set((e) => ({ modelos: { ...e.modelos, [id]: { ...mod(id), ...(e.modelos[id] || {}), ...patch } } }));
  const fuera = modelos.filter((m) => mod(m.id).estado === 'fuera').length;
  // Lo que el tirador necesita saber del modelo que tira
  const datosModelo = (m) => { const st = mod(m.id); return { sangre: st.sangre, down: st.estado === 'down', keywords: m.u.keywords || [], habs: (m.u.habilidades || []).map((h) => h.name) }; };
  const liderEnPie = modelos.some((m) => (m.u.keywords || []).includes('LEADER') && mod(m.id).estado === 'ok');
  const inmuneTerror = ['grial-negro', 'court'].includes(banda.factionId);
  // Regla 1.1: prueba de moral en la fase de moral si la mitad (redondeando hacia arriba) está Down o Out of Action
  const caidos = modelos.filter((m) => mod(m.id).estado !== 'ok').length;
  const mitad = modelos.length > 0 && caidos >= Math.ceil(modelos.length / 2);

  // Absorb (Amalgam): al caer fuera un modelo a 1" se quita 1 sangre; si era de 40mm+ y ya gastó TOUGH, lo recupera
  const absorber = (m, grande) => {
    const st = mod(m.id);
    const recupera = grande && st.tough;
    setMod(m.id, { sangre: Math.max(0, st.sangre - 1), ...(recupera ? { tough: false } : {}) });
    setAviso({ id: m.id, texto: [st.sangre ? '−1 marca de sangre.' : 'No tenía sangre que quitar.', recupera ? 'TOUGH vuelve a estar listo para el próximo Out of Action.' : grande ? 'Su TOUGH aún no se había gastado.' : ''].filter(Boolean).join(' ') });
  };
  // Cambiar el estado: Down suma 1 marca (2 si ya estaba Down); si un modelo TOUGH queda fuera por primera vez, queda Down
  const cambiarEstado = (m, k) => {
    const st = mod(m.id);
    const tough = (m.u.keywords || []).includes('TOUGH');
    if (k === 'fuera' && tough && !st.tough && st.estado !== 'fuera') {
      setMod(m.id, { estado: 'down', tough: true, sangre: Math.min(6, st.sangre + (st.estado === 'down' ? 2 : 1)) });
      setAviso({ id: m.id, texto: 'TOUGH: en vez de morir queda Down (ficha gastada). Toca Fuera otra vez si de verdad cae.' });
      return;
    }
    setMod(m.id, { estado: k, ...(k === 'down' && st.estado === 'ok' ? { sangre: Math.min(6, st.sangre + 1) } : {}) });
  };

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
    if (grilla) {
      const medirG = () => {
        const w = gridRef.current?.clientWidth || 0;
        if (!w) return;
        const cols = Math.max(2, Math.floor((w + 10) / 190));
        setGrid({ cols, g: Math.min(1, (w - (cols - 1) * 10) / cols / CARD_W) });
      };
      medirG();
      const roG = new ResizeObserver(medirG);
      if (gridRef.current) roG.observe(gridRef.current);
      return () => roG.disconnect();
    }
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
  }, [view, grilla]);
  function irA(i, behavior = 'smooth') {
    const track = trackRef.current;
    if (!track || !visibles.length) return;
    const n = Math.max(0, Math.min(visibles.length - 1, i));
    track.scrollTo({ left: n * track.clientWidth, behavior });
    setIndex(n);
  }
  const [salto, setSalto] = useState(0); // fuerza el salto aunque ya estés en la vista de cartas
  const abrirCarta = (key) => { setGrupo('all'); pendingKey.current = key; setGrilla(false); setView('cards'); setSalto((n) => n + 1); };
  useEffect(() => {
    if (view !== 'cards' || grilla) return;
    const key = pendingKey.current;
    pendingKey.current = null;
    requestAnimationFrame(() => {
      const i = key ? visibles.findIndex((c) => c.key === key) : 0;
      irA(Math.max(0, i), 'instant');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, grupo, grilla, salto]);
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
  // La ronda solo avanza: las marcas de infección crecen cuando el enemigo marcado SE ACTIVA (reglas v1.0)
  const finRonda = () => set((e) => ({ ronda: (e.ronda || 1) + 1 }));
  const seActiva = (id) => set((e) => ({ enemigos: e.enemigos.map((x) => (x.id === id && x.marcas > 0 ? { ...x, marcas: Math.min(6, x.marcas + 1), activado: (e.ronda || 1) } : x)) }));
  const agregarEnemigo = () => {
    const nombre = nuevoEnemigo.trim() || `Enemigo ${estado.enemigos.length + 1}`;
    set((e) => ({ enemigos: [...e.enemigos, { id: Date.now().toString(36), name: nombre, marcas: 0, sangre: 0 }] }));
    setNuevoEnemigo('');
  };
  const setEnemigo = (id, patch) => set((e) => ({ enemigos: e.enemigos.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  const reiniciar = () => { if (!confirmReset) { setConfirmReset(true); return; } setEstado(estadoVacio()); setConfirmReset(false); };

  // Contador desgastado − n +
  const contador = (valor, onMenos, onMas, etiqueta, clase = '', icono = null) => (
    <span className={`zt-count ${clase}`}>
      <span className="zt-count-lbl">{icono}{etiqueta}</span>
      <button onClick={onMenos} aria-label={`Quitar ${etiqueta}`}>−</button>
      <b>{valor}</b>
      <button onClick={onMas} aria-label={`Sumar ${etiqueta}`}>+</button>
    </span>
  );

  const vivos = modelos.length - fuera;
  // ======================================================================
  const vistaBanda = (
    <div className="zm-home zt-home">
      <section className="zt-hero">
        <span className="zt-hero-ico" aria-hidden="true" dangerouslySetInnerHTML={{ __html: arteTC(faccion?.arte) }} />
        <div>
          <h2>{banda.name}</h2>
          <p>{[faccion?.es !== 'Personalizada' && faccion?.es !== banda.name ? faccion?.es : '', faccion?.bando, banda.variante].filter(Boolean).join(' · ')}</p>
        </div>
      </section>

      {(faccion?.descripcion || reglas.length > 0) && banda.factionId !== 'personalizada' && (
        <details className="zm-panel zt-faccion-panel" open>
          <summary><span className="eyebrow">Tu facción</span><span className="zt-ver">reglas</span></summary>
          {faccion?.descripcion && <p className="zt-faccion-desc">{faccion.descripcion}</p>}
          {reglas.filter((r) => r.name || r.desc).map((r, i) => (
            <p key={i} className="zt-regla"><b>{r.name}</b> <span dangerouslySetInnerHTML={{ __html: formato(r.desc) }} /></p>
          ))}
          {variante && (
            <>
              <p className="eyebrow zt-variante-tit">Variante · {variante.es || variante.name}</p>
              {variante.reglas.map((r, i) => (
                <p key={`v${i}`} className="zt-regla"><b>{r.name}</b> <span dangerouslySetInnerHTML={{ __html: formato(r.desc) }} /></p>
              ))}
            </>
          )}
        </details>
      )}

      <div className="zt-dos">
        <section className="zm-panel zt-ronda">
          <p className="eyebrow">Ronda</p>
          <b className="zt-ronda-n">{estado.ronda || 1}</b>
          <button className="zt-chip zt-chip-oro" onClick={finRonda}><span>siguiente</span><b>Fin de ronda</b></button>
          <p className="zm-small">Pasa a la siguiente ronda.</p>
        </section>
        <section className={`zm-panel zt-moral ${mitad ? 'is-alerta' : ''}`}>
          <p className="eyebrow">Moral</p>
          <b className="zt-ronda-n">{vivos}<small>/{modelos.length}</small></b>
          <button className={`zt-chip ${mitad ? 'zt-chip-rojo' : ''}`} onClick={() => setTirada({ titulo: 'Break Test', modo: 'moral', lider: liderEnPie, inmuneTerror })}><span>2d6 · 7+</span><b>Prueba de moral</b></button>
          <p className="zm-small">{mitad ? 'La mitad está Down o fuera: prueba en la fase de moral, al final del turno (LEADER en pie: +1D).' : 'Con la mitad Down o fuera hay prueba al final del turno. Si fallas quedas Shaken; si vuelves a fallar, huyes.'}</p>
        </section>
      </div>

      <section className="zt-banda">
        <p className="eyebrow">Tu banda</p>
        <p className="zm-small">Toca un arma para preparar la tirada · el nombre abre su carta.</p>
        <div className="zt-modelos">
          {modelos.map((m) => {
            const st = mod(m.id);
            const tough = (m.u.keywords || []).includes('TOUGH');
            return (
              <article key={m.id} className={`zt-modelo is-${st.estado}`}>
                <header className="zt-modelo-cab">
                  <button className="zt-modelo-nombre" onClick={() => abrirCarta(`u_${m.uid}`)}>
                    <b>{m.u.name}{m.n ? ` #${m.n}` : ''}</b><span aria-hidden="true">›</span>
                  </button>
                  <div className="zt-stats-mini">
                    <span><small>Mov</small>{m.u.mov}</span>
                    <span><small>Rango</small>{m.u.sinRango ? 'N/A' : fmtD(Number(m.u.rango) || 0)}</span>
                    <span><small>Melé</small>{fmtD(Number(m.u.mele) || 0)}</span>
                    <span><small>Arm</small>{Number(m.u.armadura) || 0}</span>
                  </div>
                </header>
                <div className="zt-estados" role="group" aria-label="Estado">
                  {ESTADOS.map(([k, l]) => (
                    <button key={k} className={`zt-chip zt-estado-${k} ${st.estado === k ? 'is-on' : ''}`} onClick={() => cambiarEstado(m, k)} aria-pressed={st.estado === k}>
                      {k === 'fuera' ? <IcoCalavera /> : null}<b>{l}</b>
                    </button>
                  ))}
                </div>
                <div className="zt-marcas-fila">
                  {contador(st.sangre, () => setMod(m.id, { sangre: Math.max(0, st.sangre - 1) }), () => setMod(m.id, { sangre: st.sangre + 1 }), 'Sangre', 'is-sangre', <IcoGota />)}
                  {tough && (
                    <button className={`zt-tough ${st.tough ? 'is-gastado' : ''}`} onClick={() => setMod(m.id, { tough: !st.tough })} aria-pressed={st.tough}
                      title={st.tough ? 'Tough gastado: toca para recuperarlo' : 'Tough disponible: la 1ª vez que debería morir queda Down'}>
                      {st.tough ? <IcoCalavera /> : <IcoEscudo />}
                      <span><small>Tough</small><b>{st.tough ? 'Gastado' : 'Listo'}</b></span>
                    </button>
                  )}
                </div>
                {(m.u.keywords || []).includes('ABSORB') && st.estado !== 'fuera' && (
                  <div className="zt-absorb" role="group" aria-label="Absorb">
                    <span>Absorb · cae un modelo a 1"</span>
                    <button className="zt-chip" onClick={() => absorber(m, false)}><small>peana &lt; 40mm</small><b>−1 sangre</b></button>
                    <button className="zt-chip" onClick={() => absorber(m, true)}><small>peana 40mm+</small><b>−1 sangre{st.tough ? ' · recupera Tough' : ''}</b></button>
                  </div>
                )}
                {aviso?.id === m.id && <p className="zt-aviso-mod">{aviso.texto}</p>}
                {st.estado !== 'fuera' && (
                  <div className="zt-armas">
                    {(m.tiradas?.armas || []).map((a) => (
                      <button key={a.id} className={`zm-die ${a.tipo === 'dist' ? 'zm-die-hit' : 'zm-die-dmg'} is-roll`} onClick={() => setTirada({ titulo: `${a.name} · ${m.u.name}${m.n ? ` #${m.n}` : ''}`, modo: 'ataque', arma: a, modelo: datosModelo(m) })}>
                        <span>{a.tipo === 'dist' ? a.alcance : 'melé'} <IconoDado /></span>
                        <b>{a.auto ? 'auto' : fmtD(a.impacto)}</b>
                        <em>{a.name}</em>
                      </button>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {marcaEnemiga && (
        <section className="zm-panel zt-enemigos">
          <p className="eyebrow">Enemigos marcados</p>
          <p className="zm-small">Cuando un rival marcado <b>se activa</b>, toca su botón: gana +1 marca antes de actuar (máx. 6). Al herirlo puedes gastar sus marcas de {marcaEnemiga.toLowerCase()} y de sangre, juntas: +1D cada una.</p>
          {estado.enemigos.map((x) => (
            <div key={x.id} className="zt-enemigo">
              <input value={x.name} onChange={(e) => setEnemigo(x.id, { name: e.target.value })} aria-label="Nombre del enemigo" />
              {contador(x.marcas, () => setEnemigo(x.id, { marcas: Math.max(0, x.marcas - 1) }), () => setEnemigo(x.id, { marcas: Math.min(6, x.marcas + 1) }), marcaEnemiga, 'is-infeccion')}
              {contador(x.sangre, () => setEnemigo(x.id, { sangre: Math.max(0, x.sangre - 1) }), () => setEnemigo(x.id, { sangre: Math.min(6, x.sangre + 1) }), 'Sangre', 'is-sangre', <IcoGota />)}
              <button className={`zt-chip zt-activa ${x.activado === (estado.ronda || 1) ? 'is-on' : ''}`} disabled={!x.marcas} onClick={() => seActiva(x.id)} title="Suma +1 marca al activarse">
                <span>{x.activado === (estado.ronda || 1) ? 'ya activado' : 'se activa'}</span><b>+1</b>
              </button>
              <button className="zt-quitar" onClick={() => set((e) => ({ enemigos: e.enemigos.filter((y) => y.id !== x.id) }))} aria-label={`Quitar ${x.name}`}>×</button>
            </div>
          ))}
          <div className="zt-enemigo-nuevo">
            <input value={nuevoEnemigo} onChange={(e) => setNuevoEnemigo(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && agregarEnemigo()} placeholder="Trench Cleric, Communicant…" aria-label="Nuevo enemigo" />
            <button className="zt-chip" onClick={agregarEnemigo}><b>Agregar</b></button>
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

      <section className="zt-reset">
        <button className="zt-chip zt-chip-tenue" onClick={reiniciar} onBlur={() => setConfirmReset(false)}>
          <span>partida</span><b>{confirmReset ? 'Toca otra vez para borrar todo' : 'Nueva partida'}</b>
        </button>
      </section>
    </div>
  );

  const vistaCartas = (
    <div className="zm-cards">
      <div className="zt-grupos-bar">
      <div className="zt-grupos" role="tablist">
        {GRUPOS.map((g) => {
          const n = g.key === 'all' ? cards.filter((c) => !c.hidden).length : cards.filter((c) => !c.hidden && c.kind === g.key).length;
          if (!n) return null;
          return <button key={g.key} role="tab" aria-selected={grupo === g.key} className={`zt-chip ${grupo === g.key ? 'is-on' : ''}`} onClick={() => setGrupo(g.key)}><b>{g.label}</b><small>{n}</small></button>;
        })}
      </div>
        <span className="zt-pos">{grilla ? `${visibles.length} cartas` : `${visibles.length ? index + 1 : 0} / ${visibles.length}`}</span>
        <button className={`zm-vista-btn ${grilla ? 'is-on' : ''}`} onClick={() => setGrilla(!grilla)} aria-label={grilla ? 'Ver una carta a la vez' : 'Ver en grilla'} title={grilla ? 'Una a una' : 'Grilla'}>
          {grilla
            ? <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2" /></svg>
            : <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1" /><rect x="13" y="3" width="8" height="8" rx="1" /><rect x="3" y="13" width="8" height="8" rx="1" /><rect x="13" y="13" width="8" height="8" rx="1" /></svg>}
        </button>
      </div>
      {grilla ? (
        <div className="zm-grilla" ref={gridRef} style={{ gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))` }}>
          {visibles.map((c) => (
            <button key={c.key} className="zm-grilla-item" onClick={() => { pendingKey.current = c.key; setGrilla(false); }} aria-label={`Abrir ${c.name}`}>
              <span className="zm-grilla-carta" style={{ width: CARD_W * grid.g, height: CARD_H * grid.g }}>
                <span style={{ display: 'block', transform: `scale(${grid.g})`, transformOrigin: 'top left', width: CARD_W, height: CARD_H }}>
                  <CartaTrench card={c} art={artFor(c)} completa={completaFor(c)} />
                </span>
              </span>
            </button>
          ))}
        </div>
      ) : (
      <div className="zm-stage" ref={stageRef}>
        <div className="zm-track" ref={trackRef} onScroll={onScroll}>
          {visibles.map((c, i) => (
            <div className={`zm-slide ${i === index ? 'is-actual' : ''}`} key={c.key}>
              <div className="zm-scale" style={{ width: CARD_W * scale, height: CARD_H * scale }}>
                {Math.abs(i - index) <= 1 ? (
                  <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: CARD_W, height: CARD_H }} onClick={verPalabra}>
                    <CartaTrench card={c} art={artFor(c)} completa={completaFor(c)} />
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
      )}
      {!grilla && (() => {
        // Tiradas de la carta visible: las armas de la unidad, sin salir del mazo
        const c = visibles[index];
        if (c?.kind !== 'unidad') return <div className="zt-carta-dados"><p className="zt-carta-nota">Las tiradas aparecen en las cartas de unidad.</p></div>;
        const ms = modelos.filter((m) => m.uid === c.uid);
        const armas = ms[0]?.tiradas?.armas || [];
        const vivos = ms.filter((m) => mod(m.id).estado !== 'fuera').length;
        const down = ms.filter((m) => mod(m.id).estado === 'down').length;
        const quien = ms.find((m) => mod(m.id).estado !== 'fuera');
        const datos = ms.length === 1 && quien ? datosModelo(quien) : { keywords: quien?.u.keywords || [], habs: (quien?.u.habilidades || []).map((h) => h.name) };
        return (
          <div className="zt-carta-dados" aria-label={`Tiradas de ${c.name}`}>
            {!vivos ? <p className="zt-carta-nota">Fuera de combate · cámbialo en «Banda» si vuelve.</p> : (
              <>
                {armas.map((a) => (
                  <button key={a.id} className={`zm-die ${a.tipo === 'dist' ? 'zm-die-hit' : 'zm-die-dmg'} is-roll`} onClick={() => setTirada({ titulo: `${a.name} · ${c.name}`, modo: 'ataque', arma: a, modelo: datos })}>
                    <span>{a.tipo === 'dist' ? a.alcance : 'melé'} <IconoDado /></span>
                    <b>{a.auto ? 'auto' : fmtD(a.impacto)}</b>
                    <em>{a.name}</em>
                  </button>
                ))}
                <button className="zm-die zm-die-hit is-roll" onClick={() => setTirada({ titulo: `Acción · ${c.name}`, modo: 'accion', modelo: datos })}>
                  <span>acción <IconoDado /></span><b>2d6</b><em>Dash, saltar, trepar…</em>
                </button>
                {down > 0 && <p className="zt-carta-nota">{ms.length > 1 ? `${down} de ${ms.length} Down` : 'Está Down'} · solo puede actuar si una regla lo permite.</p>}
              </>
            )}
          </div>
        );
      })()}
      {kwSel && (() => {
        const k = glosario[kwSel];
        const carta = cards.find((c) => c.kind === 'glosario' && !c.hidden && (c.kws || []).includes(kwSel));
        return (
          <div className="zt-kw-back" onClick={(e) => e.target === e.currentTarget && setKwSel(null)}>
            <section className="zt-kw-pop" role="dialog" aria-label={`Significado de ${kwSel}`}>
              <p className="eyebrow">Glosario</p>
              <h3>{kwSel}</h3>
              {k ? (
                <>
                  {k.cuando && <p className="zt-kw-cuando">{k.cuando}</p>}
                  <p className="zt-kw-desc" dangerouslySetInnerHTML={{ __html: conSaltos(k.desc) }} />
                </>
              ) : <p className="zt-kw-desc">Esta palabra no está en el glosario. Puedes agregarla en el editor, paso «Glosario y counters».</p>}
              <div className="zt-kw-acc">
                {carta && <button className="zt-chip" onClick={() => { setKwSel(null); abrirCarta(carta.key); }}><span>carta</span><b>Ver en el glosario [{carta.cost}]</b></button>}
                <button className="zt-chip zt-chip-tenue" onClick={() => setKwSel(null)}><span>mesa</span><b>Cerrar</b></button>
              </div>
            </section>
          </div>
        );
      })()}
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
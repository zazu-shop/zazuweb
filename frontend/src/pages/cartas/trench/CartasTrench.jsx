// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\CartasTrench.jsx
// Taller de Cartas · Trench Crusade: armas tu banda (facción, unidades, armas y palabras clave),
// la página genera las cartas de unidad, reglas de facción, glosario [G1]–[G5] y counters [C1]–[C3],
// y el modo mazo lleva la partida (ronda, moral, marcas) con tiradas de d6.
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import CartaTrench from './CartaTrench';
import EditorArte from '../EditorArte';
import ModoMazoTrench from './ModoMazoTrench';
import { dibujo, esVectorial, valorVectorial, CATALOGO } from '../arteVectorial';
import { ARTE_TC, arteTC } from './trenchArte';
import { useAuth } from '../../../lib/AuthContext';
import { supabase } from '../../../lib/supabaseClient';
import { listarMazos, guardarMazo, borrarMazo } from '../../../lib/cartasService';
import { CATEGORIAS, FACCIONES, GRUPOS_GLOSARIO, PALABRAS_ARMA } from './trenchData';
import { nuevaBanda, bandaEjemplo, unidadDesde, unidadVacia, nuevaArma, buildBanda, faccionDe, countersDe, keywordsDe, reglasDe, marcaDe, fmtD } from './trenchCalc';
import '../cartas.css';
import './trench.css';

const STORE_KEY = 'zazu_cartas_tc_v1';
const STEPS = ['Banda', 'Unidades', 'Glosario y counters', 'Arte y revisión'];
const VOLVER = '/bitacora/cartas/trench';

function loadStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY));
    if (raw?.bandas?.length) return raw;
  } catch { /* sin almacenamiento */ }
  const b = { ...bandaEjemplo(), isExample: true };
  return { bandas: [b], currentId: b.id };
}
const etiqueta = (b) => `${b.name}${b.isExample ? ' (ejemplo)' : ''}${b.dirty && b.cloudId ? ' •' : ''}`;

const FORMATOS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];
const MAX_MB = 10;
function leerParaEditar(file, max = 2000) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        if (k === 1) return resolve(reader.result);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * k); canvas.height = Math.round(img.height * k);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.92));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Valores de dados para los selectores
const DADOS = [-3, -2, -1, 0, 1, 2, 3];
const ARMADURAS = [0, -1, -2, -3, -4];
const ICONOS = [...Object.keys(ARTE_TC).filter((k) => !['tcGlossary', 'tcCounter'].includes(k)), 'espada', 'granhacha', 'martillo', 'daga', 'arco', 'ballesta', 'latigo', 'escudo', 'fortaleza', 'calavera', 'alas', 'garra', 'fuego', 'corona', 'cadena', 'antorcha', 'gigante', 'dragon', 'espiral', 'mascara', 'musica', 'simbolo', 'diana', 'llave', 'corazon', 'pocion', 'libro', 'luna', 'furia'];
const NOMBRE_ICONO = { tcLordTumors: 'Comandante', tcPlagueKnight: 'Caballero', tcAmalgam: 'Monstruo', tcHerald: 'Heraldo', tcThrall: 'Tropa', tcFlyThrall: 'Tropa voladora', tcBlackGrail: 'Grial' };

// Selector de +D / -D
const SelectD = ({ valor, onCambio, etiqueta }) => (
  <select value={Number(valor) || 0} aria-label={etiqueta} onChange={(e) => onCambio(Number(e.target.value))}>
    {DADOS.map((n) => <option key={n} value={n}>{fmtD(n)}</option>)}
  </select>
);

// Palabras clave como texto: "BLAST 3\", SHRAPNEL" ↔ ['BLAST 3"', 'SHRAPNEL']
const aLista = (t) => String(t || '').split(',').map((x) => x.trim().toUpperCase()).filter(Boolean);

export default function CartasTrench() {
  const [store, setStore] = useState(loadStore);
  const [step, setStep] = useState(0);
  const [notice, setNotice] = useState('');
  const [confirmDel, setConfirmDel] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [abierta, setAbierta] = useState(null); // unidad que se está editando
  const [kwNueva, setKwNueva] = useState({ nombre: '', grupo: 'unidad', cuando: '', desc: '' });
  const [galeria, setGaleria] = useState(null);
  const [encuadre, setEncuadre] = useState(null);
  const [showHidden, setShowHidden] = useState(false);
  const [mazoStart, setMazoStart] = useState(null);
  const [params, setParams] = useSearchParams();
  const mazoOpen = params.get('mazo') === '1';
  const openMazo = (key = null) => { setMazoStart(key); setParams((p) => { p.set('mazo', '1'); return p; }); };
  const closeMazo = () => { if (window.history.length > 1) window.history.back(); else setParams((p) => { p.delete('mazo'); return p; }, { replace: true }); };
  const { session, cargando: cargandoAuth } = useAuth();
  const userId = session?.user?.id || null;

  const banda = store.bandas.find((b) => b.id === store.currentId) || store.bandas[0];
  const { cards, grupos, tot, rolls } = useMemo(() => buildBanda(banda), [banda]);
  const f = faccionDe(banda);
  const kw = keywordsDe(banda);
  const artFor = (c) => banda.art?.[c.key] || null;

  useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { setNotice('El navegador se quedó sin espacio para guardar imágenes. Usa imágenes más pequeñas.'); }
  }, [store]);

  // Sincroniza con la cuenta (misma tabla que D&D, marcadas con juego: 'trench')
  useEffect(() => {
    if (cargandoAuth || !supabase) return;
    if (!userId) {
      setStore((s) => {
        const locales = s.bandas.filter((b) => !b.ownerId);
        const bandas = locales.length ? locales : [{ ...bandaEjemplo(), isExample: true }];
        return { bandas, currentId: bandas.some((b) => b.id === s.currentId) ? s.currentId : bandas[0].id };
      });
      return;
    }
    let activo = true;
    listarMazos()
      .then((mazos) => {
        if (!activo) return;
        setStore((s) => {
          const locales = s.bandas.filter((b) => !b.ownerId || b.ownerId === userId);
          const deCuenta = mazos.filter((m) => m.datos?.juego === 'trench').map((m) => {
            const local = locales.find((b) => b.cloudId === m.id);
            if (local?.dirty) return { ...local, id: m.id };
            return { ...m.datos, id: m.id, cloudId: m.id, ownerId: userId, dirty: false, savedAt: m.updated_at, isExample: false };
          });
          const bandas = [...deCuenta, ...locales.filter((b) => !b.cloudId)];
          if (!bandas.length) bandas.push({ ...bandaEjemplo(), isExample: true });
          return { bandas, currentId: bandas.some((b) => b.id === s.currentId) ? s.currentId : bandas[0].id };
        });
      })
      .catch((err) => setNotice('No se pudieron cargar tus bandas guardadas: ' + err.message));
    return () => { activo = false; };
  }, [userId, cargandoAuth]);

  const update = (patch) => setStore((s) => ({
    ...s,
    bandas: s.bandas.map((b) => (b.id === banda.id ? { ...b, ...(typeof patch === 'function' ? patch(b) : patch), dirty: true } : b)),
  }));
  const updUnidad = (uid, patch) => update((b) => ({ units: b.units.map((u) => (u.uid === uid ? { ...u, ...(typeof patch === 'function' ? patch(u) : patch) } : u)) }));
  const updArma = (uid, i, patch) => updUnidad(uid, (u) => ({ armas: u.armas.map((a, j) => (j === i ? { ...a, ...patch } : a)) }));

  const crear = (ejemplo = false) => {
    const b = ejemplo ? { ...bandaEjemplo(), id: 'tc_' + Date.now(), name: 'Culto del Grial Negro (copia)' } : nuevaBanda();
    setStore((s) => ({ bandas: [...s.bandas, b], currentId: b.id }));
    setStep(0);
  };
  const eliminar = () => {
    if (store.bandas.length <= 1) return;
    if (!confirmDel) { setConfirmDel(true); return; }
    setConfirmDel(false);
    if (banda.cloudId && userId) borrarMazo(banda.cloudId, userId).catch((err) => setNotice('No se pudo borrar de tu cuenta: ' + err.message));
    setStore((s) => { const rest = s.bandas.filter((b) => b.id !== banda.id); return { bandas: rest, currentId: rest[0].id }; });
  };
  const guardar = async () => {
    if (!userId) return;
    setGuardando(true);
    try {
      const g = await guardarMazo({ ...banda, juego: 'trench', isExample: false }, userId);
      const conId = { ...g, id: g.cloudId };
      setStore((s) => ({ ...s, bandas: s.bandas.map((b) => (b.id === banda.id ? conId : b)), currentId: conId.id }));
      setNotice(`${g.name} quedó guardada en tu cuenta.`);
    } catch (err) {
      setNotice('No se pudo guardar: ' + err.message);
    } finally {
      setGuardando(false);
    }
  };

  const subirArte = async (key, file) => {
    if (!file) return;
    if (!FORMATOS.includes(file.type)) { setNotice('Formato no admitido. Usa JPG, PNG, WebP, GIF o AVIF.'); return; }
    if (file.size > MAX_MB * 1024 * 1024) { setNotice(`La imagen pesa ${(file.size / 1024 / 1024).toFixed(1)} MB; el máximo es ${MAX_MB} MB.`); return; }
    try { setEncuadre({ key, src: await leerParaEditar(file), titulo: cards.find((c) => c.key === key)?.name }); } catch { setNotice('No se pudo leer esa imagen.'); }
  };

  const toggleHidden = (key) => update((b) => ({ hidden: (b.hidden || []).includes(key) ? b.hidden.filter((k) => k !== key) : [...(b.hidden || []), key] }));
  const ocultas = cards.filter((c) => c.hidden).length;
  const shownCards = showHidden ? cards : cards.filter((c) => !c.hidden);
  const excede = tot.max && tot.ducados > tot.max;

  const agregarPalabra = () => {
    const nombre = kwNueva.nombre.trim().toUpperCase();
    if (!nombre || !kwNueva.desc.trim()) { setNotice('Escribe el nombre y la descripción de la palabra clave.'); return; }
    update((b) => ({ keywordsExtra: { ...(b.keywordsExtra || {}), [nombre]: { grupo: kwNueva.grupo, cuando: kwNueva.cuando.trim() || 'Regla', desc: kwNueva.desc.trim() } } }));
    setKwNueva({ nombre: '', grupo: kwNueva.grupo, cuando: '', desc: '' });
  };
  const counters = countersDe(banda);
  const setCounters = (fn) => update((b) => ({
    counters: fn(countersDe(b).map((c) => ({
      ...c,
      // Los counters viejos traían HTML: se pasan a una amenaza con el texto limpio
      amenazas: c.amenazas ? c.amenazas.map((a) => ({ ...a })) : [{ nombre: '', quien: '', contra: '', efecto: String(c.desc || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), solucion: '' }],
    }))),
  }));

  // ======================================================================
  return (
    <div className="zc-page zt-page">
      <header className="zc-header no-print">
        <div className="zt-juegos" role="tablist" aria-label="Juego">
          <Link to="/bitacora/cartas" role="tab" aria-selected="false">D&amp;D 2024</Link>
          <span role="tab" aria-selected="true" className="is-on">Trench Crusade</span>
        </div>
        <div className="zc-charbar">
          <div className="zc-char-pick">
            <select value={banda.id} aria-label="Banda" onChange={(e) => { setStore((s) => ({ ...s, currentId: e.target.value })); setStep(0); setAbierta(null); }}>
              {store.bandas.some((b) => b.cloudId) && (
                <optgroup label="En tu cuenta">{store.bandas.filter((b) => b.cloudId).map((b) => <option key={b.id} value={b.id}>{etiqueta(b)}</option>)}</optgroup>
              )}
              <optgroup label="Solo en este navegador">{store.bandas.filter((b) => !b.cloudId).map((b) => <option key={b.id} value={b.id}>{etiqueta(b)}</option>)}</optgroup>
            </select>
            <button className="zc-btn zc-btn-ghost zc-btn-icon" onClick={() => crear(false)} title="Nueva banda" aria-label="Nueva banda">+</button>
          </div>
          <label className="zc-char-name">
            <span>Nombre de la banda</span>
            <input value={banda.name} onChange={(e) => update({ name: e.target.value })} />
          </label>
          <div className={`zt-ducados ${excede ? 'is-over' : ''}`}>
            <span>Ducados</span>
            <b>{tot.ducados}<small> / {tot.max || '—'}</small></b>
          </div>
          <div className="zc-char-actions">
            <button className="zc-btn zc-btn-deck" onClick={() => openMazo()}>Modo mazo</button>
            {supabase && (userId ? (
              <button className="zc-btn zc-btn-gold" onClick={guardar} disabled={guardando || (banda.cloudId && !banda.dirty)}>
                {guardando ? 'Guardando…' : banda.cloudId && !banda.dirty ? 'Guardado ✓' : 'Guardar'}
              </button>
            ) : (
              <Link className="zc-btn zc-btn-gold" to={`/cuenta/login?volver=${VOLVER}`}>Guardar</Link>
            ))}
            <details className="zc-more" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { e.currentTarget.open = false; setConfirmDel(false); } }}>
              <summary className="zc-btn zc-btn-ghost" aria-label="Más acciones" title="Más acciones">⋯</summary>
              <div className="zc-more-menu">
                <button onClick={(e) => { e.currentTarget.closest('details').open = false; window.print(); }}>Imprimir mazo (3×3)</button>
                <button onClick={(e) => { e.currentTarget.closest('details').open = false; crear(false); }}>Nueva banda vacía</button>
                <button onClick={(e) => { e.currentTarget.closest('details').open = false; crear(true); }}>Nueva desde el ejemplo</button>
                <button className="zc-more-danger" onClick={eliminar} disabled={store.bandas.length <= 1}>{confirmDel ? `¿Eliminar ${banda.name}? Toca otra vez` : 'Eliminar banda'}</button>
              </div>
            </details>
          </div>
        </div>
      </header>

      {supabase && !cargandoAuth && (
        <div className="zc-status no-print">
          {!userId
            ? <>Tus bandas se guardan solo en este navegador. <Link to={`/cuenta/login?volver=${VOLVER}`}>Inicia sesión o crea tu cuenta</Link> para abrirlas desde cualquier dispositivo.</>
            : banda.isExample ? <>Esta es la banda de ejemplo. Edítala o crea una nueva, y usa <b>Guardar</b> para dejarla en tu cuenta.</>
              : !banda.cloudId ? <><b>{banda.name}</b> todavía no está en tu cuenta. Usa <b>Guardar</b>.</>
                : banda.dirty ? <><b>{banda.name}</b> tiene cambios sin guardar.</> : <><b>{banda.name}</b> está guardada en tu cuenta.</>}
        </div>
      )}
      {notice && <div className="zc-notice no-print" onClick={() => setNotice('')}>{notice} <span>×</span></div>}

      <div className="zc-layout">
        <aside className="zc-wizard no-print">
          <ol className="zc-steps">
            {STEPS.map((s, i) => (
              <li key={s} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>
                <button onClick={() => setStep(i)}><span>{i + 1}</span>{s}</button>
              </li>
            ))}
          </ol>

          <div className="zc-panel">
            {/* ---------------- 1. Banda ---------------- */}
            {step === 0 && (
              <>
                <h4 className="zt-h">Facción</h4>
                <div className="zt-facciones">
                  {Object.entries(FACCIONES).map(([id, x]) => (
                    <button key={id} className={`zt-faccion ${banda.factionId === id ? 'is-on' : ''}`} onClick={() => update({ factionId: id, reglas: null, counters: null, variante: '', marcaEnemiga: undefined })}>
                      <span className="zt-faccion-ico" dangerouslySetInnerHTML={{ __html: arteTC(x.arte) }} />
                      <span className="zt-faccion-txt">
                        <b>{x.es}</b>
                        <small>{x.bando ? `${x.bando} · ` : ''}{x.unidades.length ? `${x.unidades.length} unidades` : 'Armas tus unidades desde cero'}</small>
                      </span>
                    </button>
                  ))}
                </div>
                {f.descripcion && banda.factionId !== 'personalizada' && <p className="zt-faccion-desc">{f.descripcion}</p>}
                <div className="zc-row">
                  {f.variantes.length > 0 && (
                    <label className="zc-field"><span>{banda.factionId === 'court' ? 'Pecado capital' : 'Variante'}</span>
                      <select value={banda.variante || ''} onChange={(e) => update({ variante: e.target.value })}>
                        <option value="">{banda.factionId === 'court' ? 'Elige un pecado…' : 'Banda estándar'}</option>
                        {f.variantes.map((v) => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </label>
                  )}
                  <label className="zc-field zc-narrow"><span>Límite de ducados</span>
                    <input type="number" min="0" step="25" value={banda.ducadosMax} onChange={(e) => update({ ducadosMax: Number(e.target.value) || 0 })} />
                  </label>
                </div>
                <label className="zc-field"><span>Marca que pones a los enemigos (opcional)</span>
                  <input value={marcaDe(banda)} placeholder="Infección, Fuego… (vacío = ninguna)" onChange={(e) => update({ marcaEnemiga: e.target.value })} />
                </label>
                <p className="zc-hint">Si tu facción marca a los rivales, el modo mazo te deja llevar la cuenta de cada uno y gastarlas al herir (+1D cada una).</p>
                <div className="zc-box">
                  <h4>Reglas de la facción</h4>
                  <p className="zc-hint">Salen en la carta de facción y en el modo mazo. Escribe normal: <b>**así**</b> queda en negrita y <i>_así_</i> en cursiva.</p>
                  {reglasDe(banda).map((r, i) => (
                    <div key={i} className="zt-regla-ed">
                      <label className="zc-field"><span>Regla</span><input value={r.name} onChange={(e) => update((b) => ({ reglas: reglasDe(b).map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) }))} /></label>
                      <label className="zc-field"><span>Qué hace</span><textarea rows="2" value={r.desc} onChange={(e) => update((b) => ({ reglas: reglasDe(b).map((x, j) => (j === i ? { ...x, desc: e.target.value } : x)) }))} /></label>
                      <button className="zc-link zc-danger" onClick={() => update((b) => ({ reglas: reglasDe(b).filter((_, j) => j !== i) }))}>Quitar regla</button>
                    </div>
                  ))}
                  <div className="zc-row-end">
                    <button className="zc-link" onClick={() => update((b) => ({ reglas: [...reglasDe(b), { name: 'Nueva regla', desc: '' }] }))}>+ Agregar regla</button>
                    {Array.isArray(banda.reglas) && f.reglas.length > 0 && <button className="zc-link" onClick={() => update({ reglas: null })}>Restaurar las de la facción</button>}
                  </div>
                </div>
              </>
            )}

            {/* ---------------- 2. Unidades ---------------- */}
            {step === 1 && (
              <>
                <div className={`zt-totales ${excede ? 'is-over' : ''}`}>
                  <span><b>{tot.ducados}</b> de {tot.max || '—'} ducados</span>
                  <span><b>{tot.modelos}</b> miniaturas</span>
                  {excede && <span className="zt-aviso">Te pasaste por {tot.ducados - tot.max}</span>}
                </div>
                {f.unidades.length > 0 && (
                  <>
                    <h4 className="zt-h">Catálogo · {f.es}</h4>
                    <div className="zt-catalogo">
                      {f.unidades.map((u) => (
                        <button key={u.id} className="zt-cat-item" onClick={() => { const nu = unidadDesde(u); update((b) => ({ units: [...b.units, nu] })); setAbierta(null); }}>
                          <span className={`zt-cat-dot zc-theme-${CATEGORIAS[u.cat].theme}`} aria-hidden="true" />
                          <b>{u.name}</b>
                          <small>{u.cost}d · {CATEGORIAS[u.cat].name}{u.limite ? ` · ${u.limite}` : ''} · Rango {u.sinRango ? 'N/A' : fmtD(u.rango)} · Melé {fmtD(u.mele)} · Arm {u.armadura}</small>
                          <em>+ Agregar</em>
                        </button>
                      ))}
                    </div>
                  </>
                )}
                <button className="zc-btn zc-btn-ghost zt-propia" onClick={() => { const nu = unidadVacia(); update((b) => ({ units: [...b.units, nu] })); setAbierta(nu.uid); }}>+ Unidad propia (desde cero)</button>

                <h4 className="zt-h">Tu banda</h4>
                {!banda.units.length && <p className="zc-hint">Todavía no hay unidades. Agrégalas del catálogo o crea una propia.</p>}
                {banda.units.map((u) => (
                  <div key={u.uid} className={`zt-unidad ${abierta === u.uid ? 'is-open' : ''}`}>
                    <div className="zt-unidad-cab">
                      <button className="zt-unidad-nombre" onClick={() => setAbierta(abierta === u.uid ? null : u.uid)} aria-expanded={abierta === u.uid}>
                        <span className={`zt-cat-dot zc-theme-${(CATEGORIAS[u.cat] || CATEGORIAS.tropa).theme}`} aria-hidden="true" />
                        <b>{u.name}</b>
                        <small>{u.cost}d{Number(u.count) > 1 ? ` × ${u.count} = ${u.cost * u.count}d` : ''}</small>
                      </button>
                      <div className="zc-stepper zt-count-ed">
                        <button onClick={() => updUnidad(u.uid, { count: Math.max(1, (Number(u.count) || 1) - 1) })} aria-label="Una menos">−</button>
                        <input type="number" min="1" value={u.count} aria-label="Cantidad" onChange={(e) => updUnidad(u.uid, { count: Math.max(1, Number(e.target.value) || 1) })} />
                        <button onClick={() => updUnidad(u.uid, { count: (Number(u.count) || 1) + 1 })} aria-label="Una más">+</button>
                      </div>
                      <button className="zc-link zc-danger" onClick={() => update((b) => ({ units: b.units.filter((x) => x.uid !== u.uid) }))}>Quitar</button>
                    </div>
                    {abierta === u.uid && (
                      <div className="zt-unidad-ed">
                        <div className="zc-row">
                          <label className="zc-field"><span>Nombre</span><input value={u.name} onChange={(e) => updUnidad(u.uid, { name: e.target.value })} /></label>
                          <label className="zc-field zc-narrow"><span>Ducados</span><input type="number" min="0" value={u.cost} onChange={(e) => updUnidad(u.uid, { cost: Number(e.target.value) || 0 })} /></label>
                        </div>
                        <div className="zc-row">
                          <label className="zc-field"><span>Categoría</span>
                            <select value={u.cat} onChange={(e) => updUnidad(u.uid, { cat: e.target.value })}>{Object.entries(CATEGORIAS).map(([k, c]) => <option key={k} value={k}>{c.name}</option>)}</select>
                          </label>
                          <label className="zc-field"><span>Etiqueta</span><input value={u.tag} placeholder="Comandante, Francotirador…" onChange={(e) => updUnidad(u.uid, { tag: e.target.value })} /></label>
                          <label className="zc-field zc-narrow"><span>Peana</span><input value={u.base} onChange={(e) => updUnidad(u.uid, { base: e.target.value })} /></label>
                        </div>
                        <div className="zc-row zt-stats-ed">
                          <label className="zc-field"><span>Movimiento</span><input value={u.mov} onChange={(e) => updUnidad(u.uid, { mov: e.target.value })} /></label>
                          <label className="zc-field"><span>Rango</span>
                            {u.sinRango ? <button className="zt-na" onClick={() => updUnidad(u.uid, { sinRango: false })} title="Toca para que pueda disparar">N/A</button> : <SelectD valor={u.rango} etiqueta="Rango" onCambio={(v) => updUnidad(u.uid, { rango: v })} />}
                          </label>
                          <label className="zc-field"><span>Melé</span><SelectD valor={u.mele} etiqueta="Melé" onCambio={(v) => updUnidad(u.uid, { mele: v })} /></label>
                          <label className="zc-field"><span>Armadura</span>
                            <select value={Number(u.armadura) || 0} onChange={(e) => updUnidad(u.uid, { armadura: Number(e.target.value) })}>{ARMADURAS.map((n) => <option key={n} value={n}>{n}</option>)}</select>
                          </label>
                        </div>
                        <div className="zc-field"><span>Palabras clave</span>
                          <div className="zt-kws">
                            {Object.keys(kw).filter((p) => kw[p].grupo !== 'arma').map((p) => (
                              <button key={p} className={(u.keywords || []).includes(p) ? 'is-on' : ''} onClick={() => updUnidad(u.uid, (x) => ({ keywords: (x.keywords || []).includes(p) ? x.keywords.filter((y) => y !== p) : [...(x.keywords || []), p] }))}>{p}</button>
                            ))}
                          </div>
                          <small className="zc-hint">¿Falta alguna? Agrégala en el paso 3 y aparecerá aquí.</small>
                        </div>
                        <h5 className="zt-h5">Armas</h5>
                        {(u.armas || []).map((a, i) => (
                          <div key={i} className="zt-arma-ed">
                            <div className="zc-row">
                              <label className="zc-field"><span>Arma</span><input value={a.name} onChange={(e) => updArma(u.uid, i, { name: e.target.value })} /></label>
                              <label className="zc-field zc-narrow"><span>Tipo</span>
                                <select value={a.tipo} onChange={(e) => updArma(u.uid, i, { tipo: e.target.value, alcance: e.target.value === 'mele' ? 'Melé' : a.alcance === 'Melé' ? '24"' : a.alcance })}>
                                  <option value="dist">Distancia</option><option value="mele">Melé</option>
                                </select>
                              </label>
                              {a.tipo === 'dist' && <label className="zc-field zc-narrow"><span>Alcance</span><input value={a.alcance} onChange={(e) => updArma(u.uid, i, { alcance: e.target.value })} /></label>}
                            </div>
                            <div className="zc-row">
                              <label className="zc-field zc-narrow"><span>Para impactar</span><SelectD valor={a.mod} etiqueta="Dados para impactar" onCambio={(v) => updArma(u.uid, i, { mod: v })} /></label>
                              <label className="zc-field zc-narrow"><span>Para herir</span><SelectD valor={a.herida} etiqueta="Dados para herir" onCambio={(v) => updArma(u.uid, i, { herida: v })} /></label>
                              <label className="zc-check"><input type="checkbox" checked={!!a.auto} onChange={(e) => updArma(u.uid, i, { auto: e.target.checked })} /> Impacto auto</label>
                              <label className="zc-check"><input type="checkbox" checked={!!a.sinHerida} onChange={(e) => updArma(u.uid, i, { sinHerida: e.target.checked, marcas: e.target.checked ? a.marcas || 1 : 0 })} /> Solo pone marcas</label>
                              {a.sinHerida && <label className="zc-field zc-narrow"><span>Marcas</span><input type="number" min="1" value={a.marcas} onChange={(e) => updArma(u.uid, i, { marcas: Number(e.target.value) || 1 })} /></label>}
                            </div>
                            <label className="zc-field"><span>Palabras del arma (separadas por coma)</span>
                              <input value={(a.keywords || []).join(', ')} list="zt-kw-armas" placeholder='BLAST 3", SHRAPNEL, INFECTION' onChange={(e) => updArma(u.uid, i, { keywords: aLista(e.target.value) })} />
                            </label>
                            <label className="zc-field"><span>Nota</span><input value={a.nota} onChange={(e) => updArma(u.uid, i, { nota: e.target.value })} /></label>
                            <button className="zc-link zc-danger" onClick={() => updUnidad(u.uid, (x) => ({ armas: x.armas.filter((_, j) => j !== i) }))}>Quitar arma</button>
                          </div>
                        ))}
                        <button className="zc-link" onClick={() => updUnidad(u.uid, (x) => ({ armas: [...(x.armas || []), nuevaArma()] }))}>+ Agregar arma</button>
                        <h5 className="zt-h5">Habilidades propias</h5>
                        {(u.habilidades || []).map((h, i) => (
                          <div key={i} className="zc-row zt-hab-ed">
                            <label className="zc-field zc-narrow"><span>Nombre</span><input value={h.name} onChange={(e) => updUnidad(u.uid, (x) => ({ habilidades: x.habilidades.map((y, j) => (j === i ? { ...y, name: e.target.value } : y)) }))} /></label>
                            <label className="zc-field"><span>Qué hace</span><input value={h.desc} onChange={(e) => updUnidad(u.uid, (x) => ({ habilidades: x.habilidades.map((y, j) => (j === i ? { ...y, desc: e.target.value } : y)) }))} /></label>
                            <button className="zc-link zc-danger" onClick={() => updUnidad(u.uid, (x) => ({ habilidades: x.habilidades.filter((_, j) => j !== i) }))} aria-label="Quitar habilidad">×</button>
                          </div>
                        ))}
                        <button className="zc-link" onClick={() => updUnidad(u.uid, (x) => ({ habilidades: [...(x.habilidades || []), { name: '', desc: '' }] }))}>+ Agregar habilidad</button>
                        <div className="zc-field"><span>Dibujo</span>
                          <div className="zt-iconos">
                            {ICONOS.map((id) => (
                              <button key={id} className={u.arte === id ? 'is-on' : ''} onClick={() => updUnidad(u.uid, { arte: id })} title={NOMBRE_ICONO[id] || id}>
                                <span dangerouslySetInnerHTML={{ __html: arteTC(id) }} />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                <datalist id="zt-kw-armas">{[...new Set([...PALABRAS_ARMA, ...Object.keys(kw).filter((p) => kw[p].grupo === 'arma')])].map((p) => <option key={p} value={p} />)}</datalist>
              </>
            )}

            {/* ---------------- 3. Glosario y counters ---------------- */}
            {step === 2 && (
              <>
                <p className="zc-hint">Las cartas de glosario se arman solas con las palabras clave que usa tu banda; cada unidad indica qué carta [G#] consultar. La [G5] (heridas) va siempre.</p>
                <div className="zt-glosario-res">
                  {grupos.map((g) => <span key={g.id}><b>[{g.id}]</b> {g.name}: {g.entradas.map((e) => e.p).join(', ')}</span>)}
                  <span><b>[G5]</b> Injury Roll y Defensas</span>
                </div>
                <div className="zc-box">
                  <h4>Palabras clave propias</h4>
                  {Object.entries(banda.keywordsExtra || {}).map(([p, x]) => (
                    <div key={p} className="zt-kw-propia">
                      <b>{p}</b> <small>{GRUPOS_GLOSARIO.find((g) => g.grupo === x.grupo)?.id} · {x.cuando}</small>
                      <span>{x.desc}</span>
                      <button className="zc-link zc-danger" onClick={() => update((b) => { const k = { ...(b.keywordsExtra || {}) }; delete k[p]; return { keywordsExtra: k }; })}>Quitar</button>
                    </div>
                  ))}
                  <div className="zc-row">
                    <label className="zc-field"><span>Nombre</span><input value={kwNueva.nombre} placeholder="GAS, BLESSED…" onChange={(e) => setKwNueva({ ...kwNueva, nombre: e.target.value })} /></label>
                    <label className="zc-field"><span>Va en</span>
                      <select value={kwNueva.grupo} onChange={(e) => setKwNueva({ ...kwNueva, grupo: e.target.value })}>
                        {GRUPOS_GLOSARIO.map((g) => <option key={g.grupo} value={g.grupo}>[{g.id}] {g.name}</option>)}
                      </select>
                    </label>
                  </div>
                  <label className="zc-field"><span>Cuándo se aplica</span><input value={kwNueva.cuando} placeholder="Al herir, En melé…" onChange={(e) => setKwNueva({ ...kwNueva, cuando: e.target.value })} /></label>
                  <label className="zc-field"><span>Qué hace</span><textarea rows="2" value={kwNueva.desc} onChange={(e) => setKwNueva({ ...kwNueva, desc: e.target.value })} /></label>
                  <button className="zc-btn" onClick={agregarPalabra}>Agregar palabra</button>
                </div>
                <div className="zc-box">
                  <h4>Counters (lo que el rival usa contra ti)</h4>
                  <p className="zc-hint">Cada carta junta varias amenazas. Llena los campos y la carta se arma sola. <b>**negrita**</b> y <i>_cursiva_</i> funcionan en los textos.</p>
                  {!counters.length && <p className="zc-hint">Tu facción todavía no tiene counters. Agrega uno con lo que más te cuesta enfrentar.</p>}
                  {counters.map((c, i) => (
                    <details key={i} className="zt-counter-ed" open={counters.length <= 1}>
                      <summary><b>[{c.id}]</b> {c.name} <small>{(c.amenazas || []).length} amenazas</small></summary>
                      <div className="zc-row">
                        <label className="zc-field zc-narrow"><span>Código</span><input value={c.id} onChange={(e) => setCounters((l) => { l[i].id = e.target.value; return l; })} /></label>
                        <label className="zc-field"><span>Título de la carta</span><input value={c.name} onChange={(e) => setCounters((l) => { l[i].name = e.target.value; return l; })} /></label>
                      </div>
                      {(c.amenazas || []).map((a, j) => {
                        const setA = (campo, v) => setCounters((l) => { l[i].amenazas = l[i].amenazas.map((x, k) => (k === j ? { ...x, [campo]: v } : x)); return l; });
                        return (
                          <div key={j} className="zt-amenaza-ed">
                            <div className="zc-row">
                              <label className="zc-field"><span>Amenaza</span><input value={a.nombre} placeholder="FIRE (Lanzallamas)" onChange={(e) => setA('nombre', e.target.value)} /></label>
                              <label className="zc-field"><span>Quién la usa</span><input value={a.quien} placeholder="Sniper, Ejecutores…" onChange={(e) => setA('quien', e.target.value)} /></label>
                            </div>
                            <label className="zc-field"><span>Contra qué de tu banda</span><input value={a.contra} placeholder="tus Thralls" onChange={(e) => setA('contra', e.target.value)} /></label>
                            <label className="zc-field"><span>Qué te hace</span><textarea rows="2" value={a.efecto} onChange={(e) => setA('efecto', e.target.value)} /></label>
                            <label className="zc-field"><span>Cómo responder (opcional)</span><input value={a.solucion} onChange={(e) => setA('solucion', e.target.value)} /></label>
                            <button className="zc-link zc-danger" onClick={() => setCounters((l) => { l[i].amenazas = l[i].amenazas.filter((_, k) => k !== j); return l; })}>Quitar amenaza</button>
                          </div>
                        );
                      })}
                      <div className="zc-row-end">
                        <button className="zc-link" onClick={() => setCounters((l) => { l[i].amenazas = [...(l[i].amenazas || []), { nombre: '', quien: '', contra: '', efecto: '', solucion: '' }]; return l; })}>+ Agregar amenaza</button>
                        <button className="zc-link zc-danger" onClick={() => setCounters((l) => l.filter((_, j) => j !== i))}>Quitar esta carta</button>
                      </div>
                    </details>
                  ))}
                  <div className="zc-row-end">
                    <button className="zc-link" onClick={() => setCounters((l) => [...l, { id: `C${l.length + 1}`, name: 'Nuevo counter', tag: 'Amenazas', left: 'Peligro', amenazas: [{ nombre: '', quien: '', contra: '', efecto: '', solucion: '' }] }])}>+ Agregar carta de counter</button>
                    {banda.counters && <button className="zc-link" onClick={() => update({ counters: null })}>Restaurar los de la facción</button>}
                  </div>
                </div>
              </>
            )}

            {/* ---------------- 4. Arte y revisión ---------------- */}
            {step === 3 && (
              <>
                <p className="zc-hint">Cada carta trae un dibujo vectorial. Puedes subir tu propia imagen (se encuadra antes de guardarla) o elegir otro dibujo.</p>
                <div className="zc-art-list">
                  {cards.map((c) => (
                    <div key={c.key} className="zc-art-row">
                      <div className="zc-thumb">{banda.art?.[c.key] && !esVectorial(banda.art[c.key]) ? <img src={banda.art[c.key]} alt="" /> : <div className="zc-art-svg" dangerouslySetInnerHTML={{ __html: esVectorial(banda.art?.[c.key]) ? dibujo(banda.art[c.key].slice(4)) : c.svg }} />}</div>
                      <div className="zc-art-info">
                        <b>{c.name}</b>
                        <div className="zc-art-actions">
                          <label className="zc-link">Subir imagen<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={(e) => subirArte(c.key, e.target.files[0])} /></label>
                          <button className="zc-link" onClick={() => setGaleria(galeria === c.key ? null : c.key)}>{galeria === c.key ? 'Cerrar dibujos' : 'Elegir dibujo'}</button>
                          {banda.art?.[c.key] && <button className="zc-link zc-danger" onClick={() => update((b) => { const art = { ...b.art }; delete art[c.key]; return { art }; })}>Quitar</button>}
                        </div>
                      </div>
                      {galeria === c.key && (
                        <div className="zc-galeria">
                          {CATALOGO.filter((g) => !['Héroe', 'Conjuros', 'Escuelas'].includes(g.grupo)).map((g) => (
                            <div key={g.grupo}>
                              <small className="eyebrow">{g.grupo}</small>
                              <div className="zc-galeria-grid">
                                {g.items.map(([id, nombre]) => (
                                  <button key={id} title={nombre} className={banda.art?.[c.key] === valorVectorial(id) ? 'is-on' : ''} onClick={() => { update((b) => ({ art: { ...b.art, [c.key]: valorVectorial(id) } })); setGaleria(null); }}>
                                    <span className="zc-art-svg" dangerouslySetInnerHTML={{ __html: dibujo(id) }} />
                                    <small>{nombre}</small>
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="zc-nav">
              <button className="zc-btn zc-btn-ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>← Anterior</button>
              {step < STEPS.length - 1
                ? <button className="zc-btn zc-btn-gold" onClick={() => setStep(step + 1)}>Siguiente →</button>
                : <button className="zc-btn zc-btn-gold" onClick={() => openMazo()}>Abrir modo mazo</button>}
            </div>
          </div>
        </aside>

        <main className="zc-deck-wrap">
          <div className="zc-deck-head no-print">
            <h2>{banda.name}</h2>
            <span>{f.es} · {tot.modelos} miniaturas · {tot.ducados}/{tot.max || '—'} ducados · {cards.length - ocultas} cartas{ocultas ? ` · ${ocultas} ocultas` : ''}</span>
            {ocultas > 0 && <button className="zc-link" onClick={() => setShowHidden((v) => !v)}>{showHidden ? 'Esconder ocultas' : 'Ver ocultas'}</button>}
          </div>
          <p className="zc-hint no-print zc-deck-tip">Toca una carta para verla en grande. Las cartas ocultas no aparecen en el modo mazo ni se imprimen.</p>
          <div className="zc-deck">
            {shownCards.map((c) => (
              <div key={c.key} className={`zc-cut ${c.hidden ? 'is-hidden no-print' : ''}`}>
                <CartaTrench card={c} art={artFor(c)} onClick={() => !c.hidden && openMazo(c.key)} />
                <button className="zc-hide no-print" onClick={() => toggleHidden(c.key)} aria-label={c.hidden ? `Mostrar ${c.name}` : `Ocultar ${c.name}`}>{c.hidden ? 'Mostrar' : 'Ocultar'}</button>
              </div>
            ))}
          </div>
          {encuadre && (
            <EditorArte src={encuadre.src} titulo={encuadre.titulo} onCancelar={() => setEncuadre(null)}
              onGuardar={(url) => { update((b) => ({ art: { ...b.art, [encuadre.key]: url } })); setEncuadre(null); }} />
          )}
          {mazoOpen && (
            <ModoMazoTrench banda={banda} cards={cards} rolls={rolls} artFor={artFor} startKey={mazoStart} onClose={closeMazo}
              marcaEnemiga={marcaDe(banda)} faccion={f} reglas={reglasDe(banda)} />
          )}
          <p className="zc-legal no-print">Trench Crusade es un juego de Trench Crusade Ltd. Herramienta no oficial hecha por fans: textos resumidos por el club para las cartas.</p>
        </main>
      </div>
    </div>
  );
}
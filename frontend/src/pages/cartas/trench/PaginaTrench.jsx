// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\PaginaTrench.jsx
// Taller de Cartas · Trench Crusade: armas tu banda (facción, unidades, armas y palabras clave),
// la página genera las cartas de unidad, reglas de facción, glosario [G1]–[G5] y counters [C1]–[C3],
// y el modo mazo lleva la partida (ronda, moral, marcas) con tiradas de d6.
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { importarSeguro } from '../comun/cargaSegura';
import { flushSync } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import CartaTrench from './CartaTrench';
import { DorsoArte } from '../comun/componentes/Carta';
import ModoMazoTrench from './ModoMazoTrench';
import MisBandas from './MisBandas';
import { dibujo, esVectorial, valorVectorial, CATALOGO } from '../comun/arte/arteVectorial';
import { ARTE_TC, arteTC } from './trenchArte';
import { useAuth } from '../../../lib/AuthContext';
import { supabase } from '../../../lib/supabaseClient';
import { listarMazos, guardarMazo, borrarMazo } from '../../../lib/cartasService';
import { CATEGORIAS, FACCIONES, GRUPOS_GLOSARIO, PALABRAS_ARMA, formato } from './datos/trenchData';
import { nuevaBanda, unidadDesde, unidadVacia, nuevaArma, buildBanda, faccionDe, countersDe, keywordsDe, reglasDe, marcaDe, fmtD, varianteDe, catalogoDe, mercenariosDe } from './trenchCalc';
import EstadoGuardado from '../comun/componentes/EstadoGuardado';
import ClubCartas from '../comun/componentes/ClubCartas';
import { useCelular } from '../comun/useCelular';
import '../comun/estilos/cartas.css';
import './trench.css';
import { FORMATOS, MAX_MB, leerParaEditar } from '../comun/imagenes';
import { etiqueta } from '../comun/etiquetas';

// Ventanas que se abren a pedido: se descargan la primera vez que se usan
const MisImagenes = lazy(importarSeguro(() => import('../comun/componentes/MisImagenes')));
const EditorArte = lazy(importarSeguro(() => import('../comun/componentes/EditorArte')));

const STORE_KEY = 'zazu_cartas_tc_v1';
const STEPS = ['Banda', 'Unidades', 'Glosario y counters', 'Arte y revisión'];
const VOLVER = '/bitacora/cartas/trench';

function loadStore() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY));
    if (raw?.bandas?.length) {
      // La banda de ejemplo sin tocar ya no se guarda: ahora están las pregeneradas
      const bandas = raw.bandas.filter((b) => !(b.isExample && !b.dirty));
      if (bandas.length) return { bandas, currentId: bandas.some((b) => b.id === raw.currentId) ? raw.currentId : bandas[0].id };
    }
  } catch { /* sin almacenamiento */ }
  const b = vaciaNueva();
  return { bandas: [b], currentId: b.id };
}

// Banda en blanco que nadie tocó: sostiene la página vacía, no se lista ni se guarda
const vaciaNueva = () => ({ ...nuevaBanda(), nuevo: true });
const esVacia = (b) => !!b?.nuevo && !b.dirty && !b.cloudId;
const hayBandas = (lista) => lista.some((b) => !esVacia(b) && !(b.isExample && !b.dirty));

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
  const [verReversos, setVerReversos] = useState(false);
  const [imprimirReverso, setImprimirReverso] = useState(false); // hoja de frentes + hoja de dorsos en espejo
  const [mazoStart, setMazoStart] = useState(null);
  const [params, setParams] = useSearchParams();
  const mazoOpen = params.get('mazo') === '1';
  const openMazo = (key = null) => { setMazoStart(key); if (params.get('mazo') === '1') return; setParams((p) => { p.set('mazo', '1'); return p; }); };
  const closeMazo = () => { if (window.history.length > 1) window.history.back(); else setParams((p) => { p.delete('mazo'); return p; }, { replace: true }); };
  const { session, cargando: cargandoAuth } = useAuth();
  const userId = session?.user?.id || null;
  // «Mis bandas»: inicio al entrar con bandas guardadas, al pedirlo, o siempre que no haya ninguna propia
  const [inicio, setInicio] = useState(false);
  const [forzarEditor, setForzarEditor] = useState(false);
  const inicioVisto = useRef(false);
  const volverAlInicio = useRef(false); // si jugaste desde el inicio, al cerrar el modo mazo vuelves ahí
  useEffect(() => {
    if (!mazoOpen && volverAlInicio.current) { volverAlInicio.current = false; setInicio(true); }
  }, [mazoOpen]); // eslint-disable-line react-hooks/exhaustive-deps
  const mostrarInicio = !mazoOpen && (inicio || (!hayBandas(store.bandas) && !forzarEditor));

  const banda = store.bandas.find((b) => b.id === store.currentId) || store.bandas[0];
  // Una banda guardada en la cuenta queda bloqueada (solo lectura) hasta tocar «Editar»
  const [editando, setEditando] = useState(false);
  const editarAlCambiar = useRef(false); // «Editar» desde Mis bandas: la banda elegida se abre ya editable
  useEffect(() => { setEditando(editarAlCambiar.current); editarAlCambiar.current = false; }, [store.currentId]);
  const bloqueado = !!(userId && banda.cloudId && !banda.dirty && !editando);
  const { cards, grupos, tot, rolls } = useMemo(() => buildBanda(banda), [banda]);
  // Celular: las cartas no se dibujan mientras configuras; se muestran a pedido y siempre al imprimir
  const esCelular = useCelular();
  const [verMazoCel, setVerMazoCel] = useState(false);
  const imprimir = () => { flushSync(() => setVerMazoCel(true)); window.print(); };
  useEffect(() => {
    const antes = () => flushSync(() => setVerMazoCel(true));
    window.addEventListener('beforeprint', antes);
    return () => window.removeEventListener('beforeprint', antes);
  }, []);
  const f = faccionDe(banda);
  const kw = keywordsDe(banda);
  const catalogo = useMemo(() => catalogoDe(banda), [banda.factionId, banda.variante]);
  const mercenarios = useMemo(() => mercenariosDe(banda), [banda.factionId, banda.variante]);
  const artFor = (c) => banda.art?.[c.key] || null;
  const completaFor = (c) => banda.art?.[`full_${c.key}`] || null; // carta especial: arte en toda la carta
  const [misImg, setMisImg] = useState(null); // clave de arte con «Mis imágenes» abierto
  const usarImagen = (key, src) => { update((b) => ({ art: { ...b.art, [key]: src } })); setMisImg(null); };
  const quitarArte = (key) => update((b) => { const art = { ...b.art }; delete art[key]; return { art }; });

  useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { setNotice('El navegador se quedó sin espacio para guardar imágenes. Usa imágenes más pequeñas.'); }
  }, [store]);

  // Sincroniza con la cuenta (misma tabla que D&D, marcadas con juego: 'trench')
  useEffect(() => {
    if (cargandoAuth || !supabase) return;
    if (!userId) {
      setStore((s) => {
        const locales = s.bandas.filter((b) => !b.ownerId);
        const bandas = locales.length ? locales : [vaciaNueva()];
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
          const bandas = [...deCuenta, ...locales.filter((b) => !b.cloudId && !(b.isExample && !b.dirty) && !(esVacia(b) && deCuenta.length))];
          if (!bandas.length) bandas.push(vaciaNueva());
          return { bandas, currentId: bandas.some((b) => b.id === s.currentId) ? s.currentId : bandas[0].id };
        });
        return mazos;
      })
      .then((mazos) => {
        if (!mazos || inicioVisto.current) return;
        inicioVisto.current = true;
        if (mazos.some((m) => m.datos?.juego === 'trench') && new URLSearchParams(window.location.search).get('mazo') !== '1') setInicio(true);
      })
      .catch((err) => setNotice('No se pudieron cargar tus bandas guardadas: ' + err.message));
    return () => { activo = false; };
  }, [userId, cargandoAuth]);

  const update = (patch) => (bloqueado ? setNotice('La banda está guardada. Toca «Editar» para hacer cambios.') : setStore((s) => ({
    ...s,
    bandas: s.bandas.map((b) => (b.id === banda.id ? { ...b, ...(typeof patch === 'function' ? patch(b) : patch), dirty: true } : b)),
  })));
  const updUnidad = (uid, patch) => update((b) => ({ units: b.units.map((u) => (u.uid === uid ? { ...u, ...(typeof patch === 'function' ? patch(u) : patch) } : u)) }));
  const updArma = (uid, i, patch) => updUnidad(uid, (u) => ({ armas: u.armas.map((a, j) => (j === i ? { ...a, ...patch } : a)) }));

  // Nueva banda (vacía o pregenerada): reemplaza a la banda en blanco sin tocar, si la había
  const crear = (desde = null) => {
    const b = desde || vaciaNueva();
    setStore((s) => ({ bandas: [...s.bandas.filter((x) => !esVacia(x)), b], currentId: b.id }));
    setStep(0); setAbierta(null); setInicio(false); setForzarEditor(true);
    window.scrollTo({ top: 0 });
  };
  const borrarBanda = (b) => {
    if (b.cloudId && userId) borrarMazo(b.cloudId, userId).catch((err) => setNotice('No se pudo borrar de tu cuenta: ' + err.message));
    setStore((s) => {
      const rest = s.bandas.filter((x) => x.id !== b.id);
      const bandas = rest.length ? rest : [vaciaNueva()];
      return { bandas, currentId: bandas.some((x) => x.id === s.currentId) ? s.currentId : bandas[0].id };
    });
  };
  const eliminar = () => {
    if (!confirmDel) { setConfirmDel(true); return; }
    setConfirmDel(false);
    borrarBanda(banda);
  };
  const guardar = async () => {
    if (!userId) return;
    setGuardando(true);
    try {
      const g = await guardarMazo({ ...banda, juego: 'trench', isExample: false }, userId);
      const conId = { ...g, id: g.cloudId };
      setStore((s) => ({ ...s, bandas: s.bandas.map((b) => (b.id === banda.id ? conId : b)), currentId: conId.id }));
      setEditando(false);
      setNotice('');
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
    try {
      const vertical = key === 'reverso' || key.startsWith('full_');
      setEncuadre({ key, src: await leerParaEditar(file), titulo: key === 'reverso' ? 'Reverso de las cartas' : vertical ? 'Carta especial (arte completo)' : cards.find((c) => c.key === key)?.name, alto: vertical ? 896 : 320 });
    } catch { setNotice('No se pudo leer esa imagen.'); }
  };

  // Descripción lista para pegar en un generador de imágenes
  const promptDe = (c) => {
    const u = c.uid ? banda.units.find((x) => x.uid === c.uid) : null;
    const tema = u
      ? `${u.name}, guerrero de ${f.es}${banda.variante ? ` (${banda.variante})` : ''}${u.keywords?.length ? `, rasgos: ${u.keywords.slice(0, 5).join(', ').toLowerCase()}` : ''}${u.armas?.length ? `, armado con ${u.armas.map((a) => a.name).join(' y ')}` : ''}`
      : c.kind === 'regla' ? `emblema de ${f.es}, estandarte y símbolos de la facción` : `ilustración simbólica para "${c.name}"`;
    return `${tema}. Estilo: guerra de trincheras grimdark de 1914 con horror bíblico y demoníaco, barro, alambre de púas, humo y luz de bengalas, grabado sucio y óleo oscuro, paleta apagada con acentos rojo sangre y oro, sin texto. Formato horizontal 2:1.`;
  };
  const copiarPrompt = async (c) => {
    const t = promptDe(c);
    try { await navigator.clipboard.writeText(t); setNotice('Descripción copiada. Pégala en tu generador de imágenes.'); } catch { setNotice('No se pudo copiar automáticamente. Descripción: ' + t); }
  };

  // «Editar» en una carta: lleva al lugar del editor donde se cambia lo que muestra
  const editarCarta = (c) => {
    setEditando(true);
    if (c.kind === 'unidad') { setStep(1); setAbierta(c.uid); } else if (c.kind === 'regla') setStep(0); else setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      <header className={`zc-header no-print${mostrarInicio ? ' en-inicio' : ''}`}>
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
            <button className="zc-btn zc-btn-ghost zc-btn-icon" onClick={() => crear()} title="Nueva banda" aria-label="Nueva banda">+</button>
            <button className="zc-btn zc-btn-ghost zc-btn-icon zc-btn-pregen" onClick={() => { setInicio(true); setForzarEditor(false); window.scrollTo({ top: 0 }); }} title="Mis bandas" aria-label="Mis bandas">
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7.5" height="9" rx="1.2" /><rect x="13.5" y="3" width="7.5" height="9" rx="1.2" /><rect x="3" y="14" width="7.5" height="7" rx="1.2" /><rect x="13.5" y="14" width="7.5" height="7" rx="1.2" /></svg>
            </button>
          </div>
          <label className="zc-char-name">
            <span>Nombre de la banda</span>
            <input value={banda.name} readOnly={bloqueado} onChange={(e) => update({ name: e.target.value })} />
          </label>
          <div className={`zt-ducados ${excede ? 'is-over' : ''}`}>
            <span>Ducados</span>
            <b>{tot.ducados}<small> / {tot.max || '—'}</small></b>
          </div>
          <div className="zc-char-actions">
            <button className="zc-btn zc-btn-deck" onClick={() => openMazo()}>Modo mazo</button>
            {supabase && (userId ? (
              bloqueado
                ? <button className="zc-btn zc-btn-gold" onClick={() => setEditando(true)}>Editar</button>
                : banda.cloudId && !banda.dirty
                  ? <button className="zc-btn zc-btn-gold" onClick={() => setEditando(false)} title="Cerrar la edición sin cambios">Listo</button>
                  : <button className="zc-btn zc-btn-gold" onClick={guardar} disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar'}</button>
            ) : (
              <Link className="zc-btn zc-btn-gold" to={`/cuenta/login?volver=${VOLVER}`}>Guardar</Link>
            ))}
            {supabase && !cargandoAuth && (
              <ClubCartas userId={userId} juego="trench" item={banda}
                onRecibido={(g) => { setStore((s) => ({ ...s, bandas: [...s.bandas.filter((b) => !b.isExample), { ...g, id: g.cloudId }], currentId: g.cloudId })); setStep(0); setAbierta(null); }} />
            )}
            <details className="zc-more" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { e.currentTarget.open = false; setConfirmDel(false); } }}>
              <summary className="zc-btn zc-btn-ghost" aria-label="Más acciones" title="Más acciones">⋯</summary>
              <div className="zc-more-menu">
                <button onClick={(e) => { e.currentTarget.closest('details').open = false; imprimir(); }}>Imprimir mazo (3×3)</button>
                <button onClick={(e) => { e.currentTarget.closest('details').open = false; crear(); }}>Nueva banda vacía</button>
                <button onClick={(e) => { e.currentTarget.closest('details').open = false; setInicio(true); setForzarEditor(false); }}>Bandas pregeneradas…</button>
                <button className="zc-more-danger" onClick={eliminar} disabled={!hayBandas(store.bandas)}>{confirmDel ? `¿Eliminar ${banda.name}? Toca otra vez` : 'Eliminar banda'}</button>
              </div>
            </details>
          </div>
          {supabase && !cargandoAuth && <EstadoGuardado userId={userId} item={banda} volver={VOLVER} femenino />}
        </div>
      </header>

      {notice && <div className="zc-notice no-print" onClick={() => setNotice('')}>{notice} <span>×</span></div>}

      {mostrarInicio && (
        <MisBandas
          bandas={store.bandas.filter((b) => !esVacia(b) && !(b.isExample && !b.dirty))}
          actualId={banda.id}
          onJugar={(id) => { setStore((s) => ({ ...s, currentId: id })); setInicio(false); volverAlInicio.current = true; openMazo(); }}
          onEditar={(id) => { setStore((s) => ({ ...s, currentId: id })); setInicio(false); setForzarEditor(true); setStep(0); setAbierta(null); if (id === banda.id) setEditando(true); else editarAlCambiar.current = true; window.scrollTo({ top: 0 }); }}
          onNueva={() => crear()}
          onPregenerada={(b) => crear(b)}
          onImprimir={(id) => { setStore((s) => ({ ...s, currentId: id })); setInicio(false); setForzarEditor(true); setTimeout(imprimir, 400); }}
          onEliminar={(b) => borrarBanda(b)}
          club={supabase && !cargandoAuth ? (
            <ClubCartas userId={userId} juego="trench" item={banda}
              onRecibido={(g) => { setStore((s) => ({ ...s, bandas: [...s.bandas.filter((b) => !b.isExample && !esVacia(b)), { ...g, id: g.cloudId }], currentId: g.cloudId })); setStep(0); setAbierta(null); setInicio(false); }} />
          ) : null}
          visitante={!userId} />
      )}
      <div className={`zc-layout${mostrarInicio ? ' is-oculto' : ''}`}>
        <aside className="zc-wizard no-print">
          {bloqueado ? (
            <div className="zc-panel zc-bloqueado">
              <p className="eyebrow">Banda guardada</p>
              <h3>{banda.name}</h3>
              <p>La configuración está cerrada para que nada cambie sin querer. Puedes jugar en <b>Modo mazo</b>, imprimir o revisar las cartas.</p>
              <div className="zc-bloqueado-acc">
                <button className="zc-btn zc-btn-gold" onClick={() => setEditando(true)}>Editar banda</button>
                <button className="zc-btn zc-btn-deck" onClick={() => openMazo()}>Modo mazo</button>
              </div>
            </div>
          ) : (<>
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
                        <small>{x.bando ? `${x.bando} · ` : ''}{x.unidades.length ? `${x.unidades.length} unidades${x.variantes.length ? ` · ${x.variantes.length} variantes` : ''}` : 'Armas tus unidades desde cero'}</small>
                      </span>
                    </button>
                  ))}
                </div>
                {f.descripcion && banda.factionId !== 'personalizada' && <p className="zt-faccion-desc">{f.descripcion}</p>}
                <div className="zc-row">
                  {f.variantes.length > 0 && (
                    <label className="zc-field"><span>{banda.factionId === 'court' ? 'Pecado capital (variante)' : 'Variante de banda'}</span>
                      <select value={banda.variante || ''} onChange={(e) => update({ variante: e.target.value })}>
                        <option value="">Banda estándar</option>
                        {f.variantes.map((v) => <option key={v} value={v}>{v}</option>)}
                      </select>
                    </label>
                  )}
                  <label className="zc-field zc-narrow"><span>Límite de ducados</span>
                    <input type="number" min="0" step="25" value={banda.ducadosMax} onChange={(e) => update({ ducadosMax: Number(e.target.value) || 0 })} />
                  </label>
                </div>
                {varianteDe(banda) && (
                  <div className="zc-box zt-variante">
                    <h4>{varianteDe(banda).es || varianteDe(banda).name}</h4>
                    {varianteDe(banda).descripcion && <p className="zt-faccion-desc">{varianteDe(banda).descripcion}</p>}
                    <ul>{varianteDe(banda).reglas.map((r, i) => <li key={i}><b>{r.name}:</b> <span dangerouslySetInnerHTML={{ __html: formato(r.desc) }} /></li>)}</ul>
                    <p className="zc-hint">Estas reglas salen en su propia carta [V] y en el modo mazo. El catálogo de unidades ya muestra lo que cambia la variante.</p>
                  </div>
                )}
                {banda.variante && !varianteDe(banda) && <p className="zc-hint">La variante guardada ({banda.variante}) ya no existe en la 1.1: elige otra en la lista.</p>}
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
                  {tot.gloria > 0 && <span><b>{tot.gloria}</b> de Gloria</span>}
                  {excede && <span className="zt-aviso">Te pasaste por {tot.ducados - tot.max}</span>}
                </div>
                {catalogo.length > 0 && (
                  <>
                    <h4 className="zt-h">Catálogo · {varianteDe(banda) ? varianteDe(banda).es || varianteDe(banda).name : f.es}</h4>
                    {f.version && <p className={`zt-version ${/oficial/.test(f.version) ? 'is-ok' : ''}`}>Reglas 1.1 · {f.version}{/oficial/.test(f.version) ? '' : '. Revisa los perfiles con el compendio oficial.'}</p>}
                    <div className="zt-catalogo">
                      {catalogo.map((u) => (
                        <button key={u.id} className={`zt-cat-item ${u.deVariante ? 'is-variante' : u.cambiada ? 'is-cambiada' : ''}`} onClick={() => { const { deVariante, cambiada, ...limpia } = u; const nu = unidadDesde(limpia); update((b) => ({ units: [...b.units, nu] })); setAbierta(null); }}>
                          <span className={`zt-cat-dot zc-theme-${CATEGORIAS[u.cat].theme}`} aria-hidden="true" />
                          <b>{u.name}{u.deVariante ? <i> · variante</i> : u.cambiada ? <i> · cambia</i> : null}</b>
                          <small>{u.cost}d · {CATEGORIAS[u.cat].name}{u.limite ? ` · ${u.limite}` : ''} · Rango {u.sinRango ? 'N/A' : fmtD(u.rango)} · Melé {fmtD(u.mele)} · Arm {u.armadura}</small>
                          <em>+ Agregar</em>
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {mercenarios.length > 0 && (
                  <>
                    <h4 className="zt-h">Mercenarios · se pagan con Gloria</h4>
                    <div className="zt-catalogo">
                      {mercenarios.map((u) => (
                        <button key={u.id} className="zt-cat-item is-merc" onClick={() => { const nu = unidadDesde(u); update((b) => ({ units: [...b.units, nu] })); setAbierta(null); }}>
                          <span className={`zt-cat-dot zc-theme-${CATEGORIAS[u.cat].theme}`} aria-hidden="true" />
                          <b>{u.name}</b>
                          <small>{u.gloria} de Gloria · {u.limite} · Rango {u.sinRango ? 'N/A' : fmtD(u.rango)} · Melé {fmtD(u.mele)} · Arm {u.armadura}</small>
                          <em>+ Contratar</em>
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
                        <small>{u.gloria ? `${u.gloria} de Gloria` : `${u.cost}d${Number(u.count) > 1 ? ` × ${u.count} = ${u.cost * u.count}d` : ''}`}</small>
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
                          {u.gloria ? <label className="zc-field zc-narrow"><span>Gloria</span><input type="number" min="0" value={u.gloria} onChange={(e) => updUnidad(u.uid, { gloria: Number(e.target.value) || 0 })} /></label>
                            : <label className="zc-field zc-narrow"><span>Ducados</span><input type="number" min="0" value={u.cost} onChange={(e) => updUnidad(u.uid, { cost: Number(e.target.value) || 0 })} /></label>}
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
                <div className="zc-box zc-reverso-box">
                  <h4>Reverso de las cartas</h4>
                  <div className="zc-reverso-fila">
                    <div className="zc-reverso-mini"><DorsoArte card={{ theme: 'tc-regla' }} fondo={banda.art?.reverso || null} /></div>
                    <div className="zc-reverso-ops">
                      <label className="zc-btn zc-btn-gold zc-file">
                        {banda.art?.reverso ? 'Cambiar imagen del reverso' : 'Cargar imagen para el reverso'}
                        <input type="file" hidden accept={FORMATOS.join(',')} onChange={(e) => { subirArte('reverso', e.target.files?.[0]); e.target.value = ''; }} />
                      </label>
                      <button className="zc-link" style={{ justifySelf: 'start' }} onClick={() => setMisImg(misImg === 'reverso' ? null : 'reverso')}>Usar una de mis imágenes</button>
                      {misImg === 'reverso' && <Suspense fallback={null}><MisImagenes clave="reverso" actual={banda.art?.reverso} onElegir={(src) => usarImagen('reverso', src)} onCerrar={() => setMisImg(null)} /></Suspense>}
                      {banda.art?.reverso && (
                        <div className="zc-row-end">
                          <button className="zc-link" onClick={() => setEncuadre({ key: 'reverso', src: banda.art.reverso, titulo: 'Reverso de las cartas', alto: 896 })}>Ajustar</button>
                          <button className="zc-link zc-danger" onClick={() => update((b) => { const art = { ...b.art }; delete art.reverso; return { art }; })}>Quitar (usar el de Zazu)</button>
                        </div>
                      )}
                      <p className="zc-hint">La imagen ocupa la carta entera (63 × 89 mm), en vertical. Se ve con «Ver reversos» y se imprime eligiendo «Con reverso» junto al mazo.</p>
                    </div>
                  </div>
                </div>
                <p className="zc-hint">Cada carta trae un dibujo vectorial. Puedes subir tu propia imagen (se encuadra antes de guardarla), reusar una de <b>Mis imágenes</b> (las de todos tus mazos de D&amp;D y Trench), elegir otro dibujo o copiar una descripción para tu generador de imágenes. Las unidades pueden ser <b>carta especial</b>: arte en toda la carta, con brillo.</p>
                <div className="zc-art-list">
                  {cards.map((c) => (
                    <div key={c.key} className="zc-art-row">
                      <div className="zc-thumb">{banda.art?.[c.key] && !esVectorial(banda.art[c.key]) ? <img src={banda.art[c.key]} alt="" /> : <div className="zc-art-svg" dangerouslySetInnerHTML={{ __html: esVectorial(banda.art?.[c.key]) ? dibujo(banda.art[c.key].slice(4)) : c.svg }} />}</div>
                      <div className="zc-art-info">
                        <b>{c.name}</b>
                        <div className="zc-art-actions">
                          <label className="zc-link">Subir imagen<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={(e) => subirArte(c.key, e.target.files[0])} /></label>
                          <button className="zc-link" onClick={() => setGaleria(galeria === c.key ? null : c.key)}>{galeria === c.key ? 'Cerrar dibujos' : 'Elegir dibujo'}</button>
                          <button className="zc-link" onClick={() => setMisImg(misImg === c.key ? null : c.key)}>Mis imágenes</button>
                          <button className="zc-link" onClick={() => copiarPrompt(c)}>Copiar descripción</button>
                          {banda.art?.[c.key] && !esVectorial(banda.art[c.key]) && <button className="zc-link" onClick={() => setEncuadre({ key: c.key, src: banda.art[c.key], titulo: c.name, alto: 320 })}>Ajustar</button>}
                          {banda.art?.[c.key] && <button className="zc-link zc-danger" onClick={() => update((b) => { const art = { ...b.art }; delete art[c.key]; return { art }; })}>Quitar</button>}
                        </div>
                        {c.kind === 'unidad' && (() => {
                          const k = `full_${c.key}`;
                          return (
                            <div className="zc-especial">
                              <b>Carta especial · arte en toda la carta{banda.art?.[k] ? ' ✓' : ''}</b>
                              <div className="zc-art-actions">
                                <label className="zc-link">{banda.art?.[k] ? 'Cambiar imagen' : 'Subir imagen'}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" hidden onChange={(e) => { subirArte(k, e.target.files[0]); e.target.value = ''; }} /></label>
                                <button className="zc-link" onClick={() => setMisImg(misImg === k ? null : k)}>Mis imágenes</button>
                                {banda.art?.[k] && <button className="zc-link" onClick={() => setEncuadre({ key: k, src: banda.art[k], titulo: 'Carta especial (arte completo)', alto: 896 })}>Ajustar</button>}
                                {banda.art?.[k] && <button className="zc-link zc-danger" onClick={() => quitarArte(k)}>Quitar</button>}
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                      {misImg === c.key && <Suspense fallback={null}><MisImagenes clave={c.key} actual={banda.art?.[c.key]} onElegir={(src) => usarImagen(c.key, src)} onCerrar={() => setMisImg(null)} /></Suspense>}
                      {misImg === `full_${c.key}` && <Suspense fallback={null}><MisImagenes clave={`full_${c.key}`} actual={banda.art?.[`full_${c.key}`]} onElegir={(src) => usarImagen(`full_${c.key}`, src)} onCerrar={() => setMisImg(null)} /></Suspense>}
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
          </>)}
        </aside>

        {esCelular && !verMazoCel ? (
          <div className="zc-deck-cel no-print">
            <span><b>{cards.length - ocultas}</b> cartas listas{ocultas ? ` · ${ocultas} ocultas` : ''}</span>
            <button className="zc-btn" onClick={() => setVerMazoCel(true)}>Ver cartas</button>
            <button className="zc-btn zc-btn-deck" onClick={() => openMazo()}>Modo mazo</button>
          </div>
        ) : (
        <main className={`zc-deck-wrap ${imprimirReverso ? 'zc-print-on' : ''}`}>
          {esCelular && <button className="zc-link no-print zc-deck-ocultar" onClick={() => setVerMazoCel(false)}>Ocultar cartas</button>}
          <div className="zc-deck-head no-print">
            <h2>{banda.name}</h2>
            <span>{f.es} · {tot.modelos} miniaturas · {tot.ducados}/{tot.max || '—'} ducados · {cards.length - ocultas} cartas{ocultas ? ` · ${ocultas} ocultas` : ''}</span>
            {ocultas > 0 && <button className="zc-link" onClick={() => setShowHidden((v) => !v)}>{showHidden ? 'Esconder ocultas' : 'Ver ocultas'}</button>}
            <button className={`zc-btn zc-btn-ghost zc-flip-toggle ${verReversos ? 'is-on' : ''}`} onClick={() => setVerReversos((v) => !v)}>{verReversos ? 'Ver frentes' : 'Ver reversos'}</button>
            <label className="zc-print-sel" title="Con reverso: una hoja de frentes y otra de dorsos, en espejo, para imprimir a doble cara (volteo por el borde largo)">
              <span>Imprimir</span>
              <select value={imprimirReverso ? 'si' : ''} onChange={(e) => setImprimirReverso(!!e.target.value)}>
                <option value="">Solo frentes</option>
                <option value="si">Con reverso (arte)</option>
              </select>
            </label>
          </div>
          <p className="zc-hint no-print zc-deck-tip">Toca una carta para verla en grande. Las cartas ocultas no aparecen en el modo mazo ni se imprimen.</p>
          <div className="zc-deck">
            {shownCards.map((c) => (
              <div key={c.key} className={`zc-cut ${c.hidden ? 'is-hidden no-print' : ''}`}>
                {verReversos
                  ? <DorsoArte card={c} fondo={banda.art?.reverso || null} onClick={() => !c.hidden && openMazo(c.key)} />
                  : <CartaTrench card={c} art={artFor(c)} completa={completaFor(c)} onClick={() => !c.hidden && openMazo(c.key)} />}
                {c.key !== 'g0' && <button className="zc-edit no-print" onClick={() => editarCarta(c)} title="Ir al editor de esta carta">Editar</button>}
                <button className="zc-hide no-print" onClick={() => toggleHidden(c.key)} aria-label={c.hidden ? `Mostrar ${c.name}` : `Ocultar ${c.name}`}>{c.hidden ? 'Mostrar' : 'Ocultar'}</button>
              </div>
            ))}
          </div>
          {imprimirReverso && (() => {
            // Hojas de 9: frentes y luego dorsos con las columnas invertidas (así coinciden al voltear la hoja)
            const visibles = cards.filter((c) => !c.hidden);
            const hojas = [];
            for (let i = 0; i < visibles.length; i += 9) hojas.push(visibles.slice(i, i + 9));
            const espejo = (hoja) => [0, 1, 2].flatMap((fila) => [2, 1, 0].map((col) => hoja[fila * 3 + col] || null));
            const llenar = (hoja) => Array.from({ length: 9 }, (_, i) => hoja[i] || null);
            return (
              <div className="zc-print-dual" aria-hidden="true">
                {hojas.map((hoja, h) => (
                  <div key={h}>
                    <div className="zc-print-page">{llenar(hoja).map((c, i) => <div key={i} className={`zc-cut ${c ? '' : 'zc-print-vacia'}`}>{c && <CartaTrench card={c} art={artFor(c)} completa={completaFor(c)} />}</div>)}</div>
                    <div className="zc-print-page">{espejo(hoja).map((c, i) => <div key={i} className={`zc-cut ${c ? '' : 'zc-print-vacia'}`}>{c && <DorsoArte card={c} fondo={banda.art?.reverso || null} />}</div>)}</div>
                  </div>
                ))}
              </div>
            );
          })()}
          <p className="zc-legal no-print">Trench Crusade es un juego de Trench Crusade Ltd. Herramienta no oficial hecha por fans: textos resumidos por el club para las cartas.</p>
        </main>
        )}
        {/* Encuadre de arte y modo mazo: fuera del mazo en vivo, para que funcionen aunque en celular esté oculto */}
          {encuadre && (
            <Suspense fallback={null}><EditorArte src={encuadre.src} titulo={encuadre.titulo} alto={encuadre.alto || 320} onCancelar={() => setEncuadre(null)}
              onGuardar={(url) => { update((b) => ({ art: { ...b.art, [encuadre.key]: url } })); setEncuadre(null); }} /></Suspense>
          )}
          {mazoOpen && (
            <ModoMazoTrench banda={banda} cards={cards} rolls={rolls} artFor={artFor} completaFor={completaFor} startKey={mazoStart} onClose={closeMazo}
              marcaEnemiga={marcaDe(banda)} faccion={f} reglas={reglasDe(banda)} />
          )}
      </div>
    </div>
  );
}
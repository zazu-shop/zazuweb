// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\BibliotecaClase.jsx
// Biblioteca del club para la «clase propia»: buscar y usar clases publicadas, publicar sin crear copias
// (antes de publicar busca nombres parecidos), actualizar una publicada, ver su historial y volver atrás.
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { SPELLS } from './dnd/dndData';
import { CLASE_PROPIA_VACIA } from './dnd/clasePropia';
import { LIBROS } from './dnd/ligaT3';
import { diffClase, esVacia, firmaClase, limpiarClase, parecidas, resumenClase } from './dnd/bibliotecaDiff';
import {
  actualizarEnBiblioteca, listarBiblioteca, obtenerDeBiblioteca, publicarEnBiblioteca,
  retirarDeBiblioteca, revertirEnBiblioteca, versionesDeBiblioteca,
} from '../../lib/cartasService';

const nombreLibro = (id) => LIBROS.find((l) => l.id === id)?.name || id || 'Sin libro';
const nombreConjuro = (id) => SPELLS.find((s) => s.id === id)?.name || id;
export function hace(fecha) {
  const s = (Date.now() - new Date(fecha).getTime()) / 1000;
  if (!Number.isFinite(s)) return '';
  if (s < 90) return 'hace un momento';
  if (s < 3600) return `hace ${Math.round(s / 60)} min`;
  if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
  if (s < 86400 * 45) return `hace ${Math.round(s / 86400)} días`;
  return new Date(fecha).toLocaleDateString('es-PE');
}

// Lo que se guarda en el personaje al usar una clase de la biblioteca
export function claseDesdeBiblioteca(item) {
  const datos = limpiarClase(item.datos);
  return {
    ...CLASE_PROPIA_VACIA,
    ...datos,
    conjuros: (datos.conjuros || []).filter((id) => SPELLS.some((s) => s.id === id)),
    bib: { id: item.id, version: item.version, firma: firmaClase(datos) },
  };
}

export function ListaCambios({ cambios, vacio = 'Son iguales.' }) {
  const [abierto, setAbierto] = useState(null);
  if (!cambios.length) return <p className="zc-hint">{vacio}</p>;
  return (
    <ul className="zb-diff">
      {cambios.map((c, i) => (
        <li key={i} className={`zb-d zb-d-${c.tipo === '+' ? 'mas' : c.tipo === '-' ? 'menos' : 'cambia'}`}>
          <b>{c.tipo === '+' ? '+' : c.tipo === '-' ? '−' : '~'}</b>
          <span><em>{c.campo}:</em> {c.texto}
            {c.antes !== undefined && c.antes !== c.despues && (
              <> {' '}<button className="zc-link" onClick={() => setAbierto(abierto === i ? null : i)}>{abierto === i ? 'ocultar texto' : 'ver texto'}</button>
                {abierto === i && (
                  <span className="zb-txt">
                    <span><small>Antes</small>{c.antes || '—'}</span>
                    <span><small>Después</small>{c.despues || '—'}</span>
                  </span>
                )}
              </>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Cabecera({ item }) {
  return (
    <div className="zb-cab">
      <b>{item.nombre}</b> <span className="zc-muted">· {nombreLibro(item.libro)} · versión {item.version}</span>
      <small className="zc-muted">Publicada por {item.autor_alias}{item.editor_alias && item.editor_alias !== item.autor_alias ? ` · última edición de ${item.editor_alias}` : ''} · {hace(item.updated_at)}</small>
    </div>
  );
}

// modo: 'buscar' | 'publicar' | 'historial' | 'ver' (con itemId: comparar la versión nueva del club)
export default function BibliotecaClase({ modo, def, aplicar, onClose, itemId }) {
  const [vista, setVista] = useState({ tipo: 'cargando' });
  const [lista, setLista] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [nota, setNota] = useState('');
  const [seguro, setSeguro] = useState(null); // confirmaciones de dos pasos
  const local = useMemo(() => limpiarClase(def), [def]);
  const vinculo = def.bib || null;
  const cambiosLocales = !!vinculo && firmaClase(def) !== vinculo.firma;

  const intentar = async (fn) => {
    setError('');
    setOcupado(true);
    try { await fn(); } catch (e) { setError(e.message || 'No se pudo completar.'); } finally { setOcupado(false); }
  };

  const abrirDetalle = (id) => intentar(async () => {
    const item = await obtenerDeBiblioteca(id);
    if (!item) throw new Error('Esa clase ya no está en la biblioteca.');
    setVista({ tipo: 'detalle', item });
  });

  const abrirHistorial = (id) => intentar(async () => {
    const [item, versiones] = await Promise.all([obtenerDeBiblioteca(id), versionesDeBiblioteca(id)]);
    if (!item) throw new Error('Esa clase ya no está en la biblioteca.');
    setVista({ tipo: 'historial', item, versiones: versiones || [] });
  });

  // Al abrir: carga la lista y decide la primera vista
  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const l = (await listarBiblioteca('clase')) || [];
        if (!vivo) return;
        setLista(l);
        const enLista = vinculo && l.some((x) => x.id === vinculo.id);
        if ((modo === 'ver' || modo === 'historial') && (itemId || vinculo?.id)) {
          const id = itemId || vinculo.id;
          if (modo === 'historial') {
            const [item, versiones] = await Promise.all([obtenerDeBiblioteca(id), versionesDeBiblioteca(id)]);
            if (vivo) setVista(item ? { tipo: 'historial', item, versiones: versiones || [] } : { tipo: 'lista' });
          } else {
            const item = await obtenerDeBiblioteca(id);
            if (vivo) setVista(item ? { tipo: 'detalle', item } : { tipo: 'lista' });
          }
        } else if (modo === 'publicar') {
          if (enLista) {
            const item = await obtenerDeBiblioteca(vinculo.id);
            if (vivo) setVista({ tipo: 'publicar', item });
          } else {
            const cand = parecidas(local.name, l);
            if (vivo) setVista(cand.length ? { tipo: 'parecidas', cand } : { tipo: 'publicar', item: null });
          }
        } else {
          setVista({ tipo: 'lista' });
        }
      } catch (e) {
        if (vivo) { setError(e.message || 'No se pudo abrir la biblioteca.'); setVista({ tipo: 'lista' }); }
      }
    })();
    return () => { vivo = false; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const usar = (item) => { aplicar(claseDesdeBiblioteca(item)); onClose(`Usando «${item.nombre}» (versión ${item.version}) de la biblioteca.`); };

  const publicarNueva = () => intentar(async () => {
    const r = await publicarEnBiblioteca({ tipo: 'clase', nombre: local.name, libro: local.libro, datos: local });
    aplicar({ ...def, bib: { id: r.id, version: r.version, firma: firmaClase(local) } });
    onClose(`«${local.name}» quedó publicada en la biblioteca del club.`);
  });

  const actualizar = (item) => intentar(async () => {
    try {
      const r = await actualizarEnBiblioteca({ id: item.id, versionBase: item.version, nombre: local.name, libro: local.libro, datos: local, nota });
      aplicar({ ...def, bib: { id: r.id, version: r.version, firma: firmaClase(local) } });
      onClose(`«${local.name}» actualizada a la versión ${r.version}.`);
    } catch (e) {
      // Otro la cambió mientras tanto: recarga y muestra sus cambios
      if (/mientras editabas/.test(e.message)) {
        const fresco = await obtenerDeBiblioteca(item.id);
        if (fresco) setVista({ tipo: 'publicar', item: fresco });
      }
      throw e;
    }
  });

  const revertir = (item, version) => intentar(async () => {
    const r = await revertirEnBiblioteca(item.id, version);
    const fresco = await obtenerDeBiblioteca(r.id);
    aplicar(claseDesdeBiblioteca(fresco));
    onClose(`La clase del club volvió a como estaba en la versión ${version} (ahora es la versión ${r.version}). Tu personaje ya la usa.`);
  });

  const retirar = (item) => intentar(async () => {
    await retirarDeBiblioteca(item.id);
    const { bib, ...resto } = def;
    aplicar(resto);
    onClose(`«${item.nombre}» se retiró de la biblioteca. Tu personaje conserva su copia.`);
  });

  const filtrada = lista.filter((x) => !filtro.trim() || x.nombre.toLowerCase().includes(filtro.trim().toLowerCase()) || nombreLibro(x.libro).toLowerCase().includes(filtro.trim().toLowerCase()));

  let cuerpo = null;
  if (vista.tipo === 'cargando') {
    cuerpo = <p className="zc-hint">Abriendo la biblioteca…</p>;
  } else if (vista.tipo === 'lista') {
    cuerpo = (
      <>
        <p className="zc-hint">Clases de otros libros escritas por el club. Al usar una, tu personaje guarda su propia copia: si alguien la cambia después, te avisamos y decides si actualizas.</p>
        <input className="zc-spell-search" placeholder="Buscar por nombre o libro…" value={filtro} onChange={(e) => setFiltro(e.target.value)} />
        {!filtrada.length && <p className="zc-hint">{lista.length ? 'Nada con ese nombre.' : 'Todavía no hay clases publicadas. Arma la tuya y publícala.'}</p>}
        <div className="zb-lista">
          {filtrada.map((x) => (
            <button key={x.id} type="button" className={`zb-item ${vinculo?.id === x.id ? 'is-on' : ''}`} onClick={() => abrirDetalle(x.id)} disabled={ocupado}>
              <b>{x.nombre}</b>
              <small>{nombreLibro(x.libro)} · v{x.version} · {x.autor_alias} · {hace(x.updated_at)}{vinculo?.id === x.id ? ' · la usas' : ''}</small>
            </button>
          ))}
        </div>
      </>
    );
  } else if (vista.tipo === 'detalle') {
    const { item } = vista;
    const esLaMia = vinculo?.id === item.id;
    const alDia = esLaMia && vinculo.version === item.version && !cambiosLocales;
    cuerpo = (
      <>
        <Cabecera item={item} />
        <p className="zc-hint">{resumenClase(item.datos)}</p>
        {esVacia(def) ? null : alDia ? (
          <p className="zc-hint">Tu personaje ya usa esta versión.</p>
        ) : (
          <>
            <p className="zl-sub">Qué cambia en tu clase si usas esta</p>
            <ListaCambios cambios={diffClase(local, item.datos, nombreConjuro)} vacio="Es igual a la tuya." />
            {cambiosLocales && esLaMia && <p className="zb-aviso">Tienes cambios sin publicar; si usas esta, se pierden.</p>}
          </>
        )}
        <div className="zc-row-end">
          <button className="zc-btn zc-btn-ghost" onClick={() => setVista({ tipo: 'lista' })}>Volver</button>
          <button className="zc-btn" onClick={() => abrirHistorial(item.id)} disabled={ocupado}>Historial</button>
          {!alDia && <button className="zc-btn zc-btn-gold" onClick={() => usar(item)} disabled={ocupado}>{esLaMia ? 'Actualizar mi personaje' : 'Usar esta'}</button>}
        </div>
      </>
    );
  } else if (vista.tipo === 'parecidas') {
    cuerpo = (
      <>
        <p className="zc-hint">Antes de publicar «{local.name}»: ya hay {vista.cand.length === 1 ? 'una clase parecida' : 'clases parecidas'} en la biblioteca. Si es la misma, mejor usarla o actualizarla para no tener copias.</p>
        {vista.cand.map((x) => (
          <div key={x.id} className="zb-cand">
            <div><b>{x.nombre}</b> <small className="zc-muted">{nombreLibro(x.libro)} · v{x.version} · {x.autor_alias} · {hace(x.updated_at)}</small></div>
            <div className="zc-row-end">
              <button className="zc-btn" disabled={ocupado} onClick={() => abrirDetalle(x.id)}>Comparar y usar la del club</button>
              <button className="zc-btn" disabled={ocupado} onClick={() => intentar(async () => setVista({ tipo: 'publicar', item: await obtenerDeBiblioteca(x.id) }))}>Actualizarla con la mía</button>
            </div>
          </div>
        ))}
        <div className="zc-row-end">
          <button className="zc-btn zc-btn-ghost" onClick={() => setVista({ tipo: 'publicar', item: null })}>Es otra clase: publicar aparte</button>
        </div>
      </>
    );
  } else if (vista.tipo === 'publicar') {
    const { item } = vista;
    if (!item) {
      cuerpo = (
        <>
          <p className="zc-hint">Se publicará para todos los usuarios con sesión. Cualquiera podrá usarla y mejorarla; cada cambio queda en el historial.</p>
          <div className="zb-cab"><b>{local.name}</b> <span className="zc-muted">· {nombreLibro(local.libro)}</span></div>
          <p className="zc-hint">{resumenClase(local)}</p>
          {!local.libro && <p className="zb-aviso">Elige de qué libro es: con la Liga activa sirve para saber si está permitida.</p>}
          <div className="zc-row-end">
            <button className="zc-btn zc-btn-ghost" onClick={() => setVista({ tipo: 'lista' })}>Ver la biblioteca</button>
            <button className="zc-btn zc-btn-gold" onClick={publicarNueva} disabled={ocupado || local.name.length < 2}>Publicar «{local.name}»</button>
          </div>
        </>
      );
    } else {
      const cambios = diffClase(item.datos, local, nombreConjuro);
      const otroEdito = vinculo?.id === item.id && item.version > vinculo.version;
      cuerpo = (
        <>
          <Cabecera item={item} />
          {otroEdito && (
            <p className="zb-aviso">Desde que la trajiste (versión {vinculo.version}), {item.editor_alias} la actualizó a la versión {item.version}. Abajo ves lo que tu versión cambiaría de la actual: si quitas algo que otro agregó, se pierde (aunque queda en el historial).</p>
          )}
          <p className="zl-sub">Qué cambia en la del club</p>
          <ListaCambios cambios={cambios} vacio="La del club ya está igual a la tuya." />
          {cambios.length > 0 && (
            <label className="zc-field"><span>Nota del cambio (opcional)</span>
              <input value={nota} maxLength={200} placeholder="Ej.: corregí el texto de Infundir objeto según la pág. 12" onChange={(e) => setNota(e.target.value)} />
            </label>
          )}
          <div className="zc-row-end">
            {otroEdito && <button className="zc-btn" onClick={() => usar(item)} disabled={ocupado}>Traer la del club</button>}
            <button className="zc-btn" onClick={() => abrirHistorial(item.id)} disabled={ocupado}>Historial</button>
            {cambios.length > 0 && <button className="zc-btn zc-btn-gold" onClick={() => actualizar(item)} disabled={ocupado}>Actualizar a la versión {item.version + 1}</button>}
          </div>
        </>
      );
    }
  } else if (vista.tipo === 'historial') {
    const { item, versiones } = vista;
    cuerpo = (
      <>
        <Cabecera item={item} />
        <p className="zc-hint">Cada versión guardada. «Volver a esta» no borra nada: copia esa versión como una nueva.</p>
        <div className="zb-hist">
          {versiones.map((v, i) => {
            const previa = versiones[i + 1];
            const abierta = vista.abierta === v.version;
            return (
              <div key={v.version} className="zb-ver">
                <div className="zb-ver-cab">
                  <span><b>v{v.version}</b> · {v.editor_alias} · {hace(v.created_at)}{i === 0 ? ' · actual' : ''}</span>
                  {v.nota && <small className="zc-muted">{v.nota}</small>}
                </div>
                <div className="zc-row-end">
                  {previa && <button className="zc-link" onClick={() => setVista({ ...vista, abierta: abierta ? null : v.version })}>{abierta ? 'Ocultar cambios' : 'Ver cambios'}</button>}
                  {i > 0 && (seguro === `v${v.version}` ? (
                    <button className="zc-btn zc-btn-gold" disabled={ocupado} onClick={() => revertir(item, v.version)}>Sí, volver a la v{v.version}</button>
                  ) : (
                    <button className="zc-link" onClick={() => setSeguro(`v${v.version}`)}>Volver a esta</button>
                  ))}
                </div>
                {abierta && previa && <ListaCambios cambios={diffClase(previa.datos, v.datos, nombreConjuro)} />}
              </div>
            );
          })}
        </div>
        <div className="zc-row-end">
          <button className="zc-btn zc-btn-ghost" onClick={() => setVista({ tipo: 'detalle', item })}>Volver</button>
          {item.es_mio && (seguro === 'retirar' ? (
            <button className="zc-btn zc-danger" disabled={ocupado} onClick={() => retirar(item)}>Sí, retirarla</button>
          ) : (
            <button className="zc-btn zc-btn-ghost" onClick={() => setSeguro('retirar')}>Retirar de la biblioteca</button>
          ))}
        </div>
      </>
    );
  }

  // Portal: el panel de configuración crea su propio contexto de capas y el mazo quedaría encima
  return createPortal(
    <div className="zc-modal" role="dialog" aria-modal="true" aria-label="Biblioteca del club" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="zc-modal-box zb-box">
        <div className="zb-top">
          <h4>Biblioteca del club · Clases</h4>
          <button className="zc-link" onClick={() => onClose()} aria-label="Cerrar">Cerrar</button>
        </div>
        {error && <p className="zc-warn" role="alert">{error}</p>}
        {cuerpo}
      </div>
    </div>,
    document.querySelector('.zc-page') || document.body,
  );
}
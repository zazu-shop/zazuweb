// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\biblioteca\BibliotecaDnd.jsx
// Biblioteca del club (clases, subclases, especies, trasfondos, dotes y conjuros de otros libros).
// Buscar y usar lo publicado, publicar sin crear copias (antes busca nombres parecidos), actualizar lo publicado,
// ver el historial y volver atrás. Cada tipo dice cómo se limpia, se compara y se resume (dnd/bibliotecaTipos.js).
import { createContext, useContext, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { LIBROS_NO_PERMITIDOS, libroDe, libroEn, libroParaMarcar, partesLibro, prohibidoLiga } from '../datos/ligaT3';
import { parecidas } from '../reglas/bibliotecaDiff';
import {
  actualizarEnBiblioteca, listarBiblioteca, obtenerDeBiblioteca, publicarEnBiblioteca,
  retirarDeBiblioteca, revertirEnBiblioteca, versionesDeBiblioteca,
} from '../../../../lib/cartasService';

// Libros de la partida del personaje: { libros: Set, activar(id) }. Sin proveedor, se muestra todo.
export const LibrosCtx = createContext(null);

const nombreLibro = (id) => libroDe(id)?.name || id || 'Sin libro';
export function hace(fecha) {
  const s = (Date.now() - new Date(fecha).getTime()) / 1000;
  if (!Number.isFinite(s)) return '';
  if (s < 90) return 'hace un momento';
  if (s < 3600) return `hace ${Math.round(s / 60)} min`;
  if (s < 86400) return `hace ${Math.round(s / 3600)} h`;
  if (s < 86400 * 45) return `hace ${Math.round(s / 86400)} días`;
  return new Date(fecha).toLocaleDateString('es-PE');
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

// tipo: adaptador de dnd/bibliotecaTipos.js · def: lo que tiene el personaje (null = buscar para agregar uno nuevo)
// modo: 'buscar' | 'publicar' | 'historial' | 'ver' · aplicar(nuevo): guarda en el personaje · onClose(mensaje)
export default function Biblioteca({ tipo, modo, def, aplicar, onClose }) {
  const [vista, setVista] = useState({ tipo: 'cargando' });
  const [lista, setLista] = useState([]);
  const [filtro, setFiltro] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [nota, setNota] = useState('');
  const [seguro, setSeguro] = useState(null);
  const ctxLibros = useContext(LibrosCtx);
  const [verTodos, setVerTodos] = useState(false);
  const permitido = (libro) => !ctxLibros || !libro || libroEn(libro, ctxLibros.libros);
  // Con la Liga activa (también en Rookies) se marca lo prohibido; el DM tiene la última palabra
  const vetoLiga = (x) => (ctxLibros?.liga ? prohibidoLiga({ name: x?.nombre, libro: x?.libro, tag: x?.datos?.tag }, tipo.tipo) : '');
  const local = def ? tipo.limpiar(def) : null;
  const vinculo = def?.bib || null;
  const cambiosLocales = !!vinculo && tipo.firma(def) !== vinculo.firma;
  const nombre = local ? tipo.nombre(local) : '';
  const delTipo = (l) => (l || []).filter((x) => (tipo.paraClase ? x.para_clase === tipo.paraClase : true));

  const intentar = async (fn) => {
    setError('');
    setOcupado(true);
    try { await fn(); } catch (e) { setError(e.message || 'No se pudo completar.'); } finally { setOcupado(false); }
  };
  const traer = async (id) => {
    const item = await obtenerDeBiblioteca(id);
    if (!item) throw new Error('Eso ya no está en la biblioteca.');
    return item;
  };
  const abrirDetalle = (id) => intentar(async () => setVista({ tipo: 'detalle', item: await traer(id) }));
  const abrirHistorial = (id) => intentar(async () => {
    const [item, versiones] = await Promise.all([traer(id), versionesDeBiblioteca(id)]);
    setVista({ tipo: 'historial', item, versiones: versiones || [] });
  });

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        const l = delTipo(await listarBiblioteca(tipo.tipo));
        if (!vivo) return;
        setLista(l);
        const enLista = vinculo && l.some((x) => x.id === vinculo.id);
        if ((modo === 'ver' || modo === 'historial') && enLista) {
          if (modo === 'historial') {
            const [item, versiones] = await Promise.all([obtenerDeBiblioteca(vinculo.id), versionesDeBiblioteca(vinculo.id)]);
            if (vivo) setVista(item ? { tipo: 'historial', item, versiones: versiones || [] } : { tipo: 'lista' });
          } else {
            const item = await obtenerDeBiblioteca(vinculo.id);
            if (vivo) setVista(item ? { tipo: 'detalle', item } : { tipo: 'lista' });
          }
        } else if (modo === 'publicar' && local) {
          if (enLista) {
            const item = await obtenerDeBiblioteca(vinculo.id);
            if (vivo) setVista({ tipo: 'publicar', item });
          } else {
            const cand = parecidas(nombre, l);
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

  const usar = (item) => {
    aplicar(tipo.importar(item));
    onClose(`Usando «${item.nombre}» (versión ${item.version}) de la biblioteca.${permitido(item.libro) ? '' : ` Ojo: es de ${nombreLibro(item.libro)}, que no está en los libros de esta partida.`}`);
  };

  const noPermitido = (l) => LIBROS_NO_PERMITIDOS.find((x) => partesLibro(l).includes(x.id));
  const publicarNueva = () => intentar(async () => {
    if (noPermitido(tipo.libro(local))) throw new Error(`No se publica contenido de «${noPermitido(tipo.libro(local)).name}». Cambia el libro.`);
    const r = await publicarEnBiblioteca({ tipo: tipo.tipo, nombre, libro: tipo.libro(local), paraClase: tipo.paraClase, datos: local });
    olvidarListasClub();
    aplicar({ ...def, bib: { id: r.id, version: r.version, firma: tipo.firma(local) } });
    onClose(`«${nombre}» quedó publicada en la biblioteca del club.`);
  });

  const actualizar = (item) => intentar(async () => {
    try {
      const r = await actualizarEnBiblioteca({ id: item.id, versionBase: item.version, nombre, libro: tipo.libro(local), datos: local, nota });
      olvidarListasClub();
      aplicar({ ...def, bib: { id: r.id, version: r.version, firma: tipo.firma(local) } });
      onClose(`«${nombre}» actualizada a la versión ${r.version}.`);
    } catch (e) {
      if (/mientras editabas/.test(e.message)) {
        const fresco = await obtenerDeBiblioteca(item.id);
        if (fresco) setVista({ tipo: 'publicar', item: fresco });
      }
      throw e;
    }
  });

  const revertir = (item, version) => intentar(async () => {
    const r = await revertirEnBiblioteca(item.id, version);
    const fresco = await traer(r.id);
    aplicar(tipo.importar(fresco));
    onClose(`Volvió a como estaba en la versión ${version} (ahora es la versión ${r.version}). Tu personaje ya la usa.`);
  });

  const retirar = (item) => intentar(async () => {
    await retirarDeBiblioteca(item.id);
    olvidarListasClub();
    if (def && vinculo?.id === item.id) { const { bib, ...resto } = def; aplicar(resto); }
    onClose(`«${item.nombre}» se retiró de la biblioteca. Tu personaje conserva su copia.`);
  });

  const q = filtro.trim().toLowerCase();
  const deTusLibros = lista.filter((x) => verTodos || permitido(x.libro));
  const ocultas = lista.length - deTusLibros.length;
  const filtrada = deTusLibros.filter((x) => !q || x.nombre.toLowerCase().includes(q) || nombreLibro(x.libro).toLowerCase().includes(q));
  const sinLocal = !local || tipo.vacia(def);

  let cuerpo = null;
  if (vista.tipo === 'cargando') {
    cuerpo = <p className="zc-hint">Abriendo la biblioteca…</p>;
  } else if (vista.tipo === 'lista') {
    cuerpo = (
      <>
        <p className="zc-hint">Escrito por el club desde otros libros. Al usarlo, tu personaje guarda su propia copia: si alguien lo cambia después, te avisamos y decides si actualizas.</p>
        <input className="zc-spell-search" placeholder="Buscar por nombre o libro…" value={filtro} onChange={(e) => setFiltro(e.target.value)} />
        {ctxLibros && (ocultas > 0 || verTodos) && (
          <label className="zl-check"><input type="checkbox" checked={verTodos} onChange={(e) => setVerTodos(e.target.checked)} /><span>Ver de todos los libros{ocultas ? ` (${ocultas} de otros libros)` : ''}</span></label>
        )}
        {!filtrada.length && <p className="zc-hint">{lista.length ? 'Nada con ese nombre.' : `Todavía no hay ${tipo.titulo.toLowerCase()} publicadas. Arma ${tipo.una} y publícala.`}</p>}
        <div className="zb-lista">
          {filtrada.map((x) => (
            <button key={x.id} type="button" className={`zb-item ${vinculo?.id === x.id ? 'is-on' : ''}`} onClick={() => abrirDetalle(x.id)} disabled={ocupado}>
              <b>{x.nombre}</b>
              <small>{vetoLiga(x) ? <span className="zc-warn">Prohibido en la Liga · </span> : null}{nombreLibro(x.libro)}{permitido(x.libro) ? '' : ' (no está en tus libros)'} · v{x.version} · {x.autor_alias} · {hace(x.updated_at)}{vinculo?.id === x.id ? ' · la usas' : ''}</small>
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
        <p className="zc-hint">{tipo.resumen(item.datos)}{item.datos?.pagina ? ` · pág. ${item.datos.pagina}` : ''}</p>
        {vetoLiga(item) && <p className="zc-warn">{vetoLiga(item)} Puedes usarlo fuera de la Liga; en la Liga, consúltalo con tu DM.</p>}
        {!permitido(item.libro) && (
          <p className="zb-aviso">Es de {nombreLibro(item.libro)}, que no está en los libros de esta partida.{' '}
            <button className="zc-link" onClick={() => ctxLibros.activar(libroParaMarcar(item.libro))}>Agregar ese libro</button></p>
        )}
        {sinLocal ? null : alDia ? (
          <p className="zc-hint">Tu personaje ya usa esta versión.</p>
        ) : (
          <>
            <p className="zl-sub">Qué cambia en lo tuyo si usas esta</p>
            <ListaCambios cambios={tipo.diff(local, item.datos)} vacio="Es igual a lo tuyo." />
            {cambiosLocales && esLaMia && <p className="zb-aviso">Tienes cambios sin publicar; si usas esta, se pierden.</p>}
          </>
        )}
        <div className="zc-row-end">
          <button className="zc-btn zc-btn-ghost" onClick={() => setVista({ tipo: 'lista' })}>Volver</button>
          <button className="zc-btn" onClick={() => abrirHistorial(item.id)} disabled={ocupado}>Historial</button>
          {!alDia && <button className="zc-btn zc-btn-gold" onClick={() => usar(item)} disabled={ocupado}>{esLaMia ? 'Actualizar mi personaje' : def ? 'Usar esta' : 'Agregar a mi personaje'}</button>}
        </div>
      </>
    );
  } else if (vista.tipo === 'parecidas') {
    cuerpo = (
      <>
        <p className="zc-hint">Antes de publicar «{nombre}»: ya hay {vista.cand.length === 1 ? 'algo parecido' : 'entradas parecidas'} en la biblioteca. Si es lo mismo, mejor usarlo o actualizarlo para no tener copias.</p>
        {vista.cand.map((x) => (
          <div key={x.id} className="zb-cand">
            <div><b>{x.nombre}</b> <small className="zc-muted">{nombreLibro(x.libro)} · v{x.version} · {x.autor_alias} · {hace(x.updated_at)}</small></div>
            <div className="zc-row-end">
              <button className="zc-btn" disabled={ocupado} onClick={() => abrirDetalle(x.id)}>Comparar y usar la del club</button>
              <button className="zc-btn" disabled={ocupado} onClick={() => intentar(async () => setVista({ tipo: 'publicar', item: await traer(x.id) }))}>Actualizarla con la mía</button>
            </div>
          </div>
        ))}
        <div className="zc-row-end">
          <button className="zc-btn zc-btn-ghost" onClick={() => setVista({ tipo: 'publicar', item: null })}>Es otra: publicar aparte</button>
        </div>
      </>
    );
  } else if (vista.tipo === 'publicar') {
    const { item } = vista;
    if (!item) {
      cuerpo = (
        <>
          <p className="zc-hint">Se publicará para todos los usuarios con sesión. Cualquiera podrá usarla y mejorarla; cada cambio queda en el historial.</p>
          <div className="zb-cab"><b>{nombre || 'Sin nombre'}</b> <span className="zc-muted">· {nombreLibro(tipo.libro(local))}</span></div>
          <p className="zc-hint">{tipo.resumen(local)}</p>
          {!tipo.libro(local) && <p className="zb-aviso">Elige de qué libro es: con la Liga activa sirve para saber si está permitido.</p>}
          <div className="zc-row-end">
            <button className="zc-btn zc-btn-ghost" onClick={() => setVista({ tipo: 'lista' })}>Ver la biblioteca</button>
            <button className="zc-btn zc-btn-gold" onClick={publicarNueva} disabled={ocupado || nombre.length < 2}>Publicar «{nombre}»</button>
          </div>
        </>
      );
    } else {
      const cambios = tipo.diff(item.datos, local);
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
              <input value={nota} maxLength={200} placeholder="Ej.: corregí el texto según la pág. 12" onChange={(e) => setNota(e.target.value)} />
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
                {abierta && previa && <ListaCambios cambios={tipo.diff(previa.datos, v.datos)} />}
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
          <h4>Biblioteca del club · {tipo.titulo}</h4>
          <button className="zc-link" onClick={() => onClose()} aria-label="Cerrar">Cerrar</button>
        </div>
        {error && <p className="zc-warn" role="alert">{error}</p>}
        {cuerpo}
      </div>
    </div>,
    document.querySelector('.zc-page') || document.body,
  );
}

// Lista de la biblioteca de un tipo, para mostrarla directo en las listas de elección (se guarda 1 minuto)
const cacheListas = new Map();
export const olvidarListasClub = () => cacheListas.clear();
export function useListaClub(tipo, activo) {
  const [lista, setLista] = useState(() => cacheListas.get(tipo)?.lista || []);
  useEffect(() => {
    if (!activo) return undefined;
    let vivo = true;
    const c = cacheListas.get(tipo);
    if (c && Date.now() - c.t < 60000) { setLista(c.lista); return undefined; }
    listarBiblioteca(tipo).then((l) => { cacheListas.set(tipo, { t: Date.now(), lista: l || [] }); if (vivo) setLista(l || []); }).catch(() => {});
    return () => { vivo = false; };
  }, [tipo, activo]);
  return activo ? lista : [];
}

// Versión publicada de algo que usa el personaje (para avisar si hay una nueva). null = retirada.
function useRemota(bib, userId) {
  const [remota, setRemota] = useState(undefined);
  useEffect(() => {
    let vivo = true;
    setRemota(undefined);
    if (bib?.id && userId) obtenerDeBiblioteca(bib.id).then((r) => { if (vivo) setRemota(r); }).catch(() => {});
    return () => { vivo = false; };
  }, [bib?.id, bib?.version, userId]);
  return remota;
}

// Recuadro completo para una sola cosa del personaje (clase, especie, subclase, trasfondo)
// ¿Mostrar lo del club? Solo si la partida usa otros libros además del PHB, o si esto ya viene del club
const conClub = (ctx, def) => !ctx || ctx.otros || !!def?.bib;

export function BarraBiblioteca({ tipo, def, userId, aplicar, setMsg, sugerir }) {
  const [modo, setModo] = useState(null);
  const remota = useRemota(def?.bib, userId);
  const ctx = useContext(LibrosCtx);
  if (!conClub(ctx, def)) return null;
  const vacia = tipo.vacia(def);
  const cambios = !!def?.bib && tipo.firma(def) !== def.bib.firma;
  return (
    <div className="zb-panel">
      <p className="zl-sub">Biblioteca del club</p>
      {userId ? (
        <>
          {vacia && !def?.bib && <p className="zc-hint">{sugerir || `Antes de escribirla, busca si alguien del club ya publicó ${tipo.una}.`}</p>}
          {def?.bib && remota === null && (
            <p className="zb-aviso">Ya no está en la biblioteca; tu copia sigue funcionando. <button className="zc-link" onClick={() => { const { bib, ...resto } = def; aplicar(resto); }}>Olvidar el vínculo</button></p>
          )}
          {def?.bib && remota !== null && <p className="zc-hint">De la biblioteca del club · versión {def.bib.version}{cambios ? ' · con cambios tuyos sin publicar' : ''}.</p>}
          {def?.bib && remota && remota.version > def.bib.version && (
            <p className="zb-aviso">Hay una versión nueva en el club (v{remota.version}, de {remota.editor_alias}). <button className="zc-link" onClick={() => setModo('ver')}>Ver cambios</button></p>
          )}
          <div className="zcp-acc">
            <button className="zc-btn" onClick={() => setModo('buscar')}>{def?.bib ? 'Cambiar por otra del club' : 'Buscar en la biblioteca'}</button>
            {!vacia && <button className="zc-btn zc-btn-gold" onClick={() => setModo('publicar')}>{def?.bib ? 'Subir mis cambios al club' : 'Publicar en el club'}</button>}
            {def?.bib && <button className="zc-btn" onClick={() => setModo('historial')}>Historial</button>}
          </div>
        </>
      ) : (
        <p className="zc-hint">Inicia sesión para buscar en la biblioteca del club o publicar.</p>
      )}
      {modo && <Biblioteca tipo={tipo} modo={modo} def={def} aplicar={aplicar} onClose={(t) => { setModo(null); if (t && setMsg) setMsg(t); }} />}
    </div>
  );
}

// Para listas (cartas personalizadas, conjuros propios): botón «Del club» que agrega uno nuevo
export function BuscarEnClub({ tipo, userId, agregar, setMsg, texto }) {
  const [abierto, setAbierto] = useState(false);
  const ctx = useContext(LibrosCtx);
  if (!userId || !conClub(ctx, null)) return null;
  return (
    <>
      <button className="zc-btn" onClick={() => setAbierto(true)}>{texto || `Buscar ${tipo.titulo.toLowerCase()} del club`}</button>
      {abierto && <Biblioteca tipo={tipo} modo="buscar" def={null} aplicar={agregar} onClose={(t) => { setAbierto(false); if (t && setMsg) setMsg(t); }} />}
    </>
  );
}

// …y por cada elemento de la lista: «Publicar» / «Club v2» con aviso de versión nueva
export function ClubDeItem({ tipo, def, userId, aplicar, setMsg }) {
  const [modo, setModo] = useState(null);
  const remota = useRemota(def?.bib, userId);
  const ctx = useContext(LibrosCtx);
  if (!userId || !conClub(ctx, def)) return null;
  const nueva = remota && def?.bib && remota.version > def.bib.version;
  const cambios = !!def?.bib && tipo.firma(def) !== def.bib.firma;
  const etiqueta = !def?.bib ? 'Publicar' : nueva ? `Club: v${remota.version} nueva` : cambios ? 'Club: actualizar' : `Club v${def.bib.version}`;
  return (
    <>
      <button className={`zc-link ${nueva ? 'zb-nueva' : ''}`} title="Biblioteca del club" onClick={() => setModo(nueva ? 'ver' : 'publicar')}>{etiqueta}</button>
      {modo && <Biblioteca tipo={tipo} modo={modo} def={def} aplicar={aplicar} onClose={(t) => { setModo(null); if (t && setMsg) setMsg(t); }} />}
    </>
  );
}

// Lo que viene de la biblioteca del club ya está revisado: se muestra plegado, con un resumen,
// y se abre solo para validarlo con el libro o corregir un número. Lo escrito a mano se ve abierto.
export function Plegable({ def, resumen, children }) {
  const id = def?.bib?.id || '';
  const [abierto, setAbierto] = useState(!id);
  const [visto, setVisto] = useState(id);
  if (visto !== id) { setVisto(id); setAbierto(!id); }
  if (!id) return children;
  if (!abierto) {
    return (
      <div className="zb-plegado">
        {resumen && <p className="zb-plegado-res"><b>{def.name}</b> · {resumen}</p>}
        <p className="zc-hint">Viene de la biblioteca del club: no hace falta tocar nada. Ábrelo solo para revisarlo con tu libro o corregir un número.</p>
        <button type="button" className="zc-btn" onClick={() => setAbierto(true)}>Revisar / validar</button>
      </div>
    );
  }
  return (
    <>
      {children}
      <div className="zcp-acc"><button type="button" className="zc-btn" onClick={() => setAbierto(false)}>Plegar (ya está revisado)</button></div>
    </>
  );
}

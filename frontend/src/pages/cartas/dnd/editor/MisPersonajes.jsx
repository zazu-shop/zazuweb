// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\MisPersonajes.jsx
// Inicio del Taller para quien ya guardó personajes en su cuenta: cada uno como carta, con su arte,
// cómo quedó su última partida (en este dispositivo) y los botones Jugar (modo mazo) y Editar.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { buildDeck } from '../reglas/dndCalc';
import { SELLO_CLASE } from '../../comun/componentes/Carta';
import { leerEstado } from '../mazo/estadoPartida';
import { nivelPorXp } from '../reglas/baul';
import { prestarMazo, prestamosDe, terminarPrestamo, quedarmePrestamo } from '../../../../lib/cartasService';
import AvisoSabio from '../../../../components/AvisoSabio';
import { CUPOS_GRATIS } from '../../../../lib/tallerReglas';

const diasHasta = (h) => Math.max(0, Math.ceil((new Date(h).getTime() - Date.now()) / 86400000));
const fechaCorta = (h) => new Date(h).toLocaleDateString('es-PE', { day: 'numeric', month: 'long' });

// Admin: prestar una copia de este personaje por 7 días a una cuenta (correo o código de amigo) y ver los préstamos
export function DialogoPrestar({ pj, onCerrar }) {
  const [para, setPara] = useState('');
  const [lista, setLista] = useState(null);
  const [msg, setMsg] = useState(null); // { ok, texto }
  const [ocupado, setOcupado] = useState(false);
  const leer = () => prestamosDe(pj.cloudId).then(setLista).catch((e) => { setLista([]); setMsg({ ok: false, texto: e.message }); });
  useEffect(() => { leer(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const enviar = async (e) => {
    e.preventDefault(); setOcupado(true); setMsg(null);
    try {
      const r = await prestarMazo(pj.cloudId, para.trim());
      setMsg({ ok: true, texto: `Listo: ${r.para} tiene a ${pj.name} hasta el ${fechaCorta(r.hasta)}. Lo verá en Mis personajes al entrar.` });
      setPara(''); leer();
    } catch (err) { setMsg({ ok: false, texto: err.message }); }
    setOcupado(false);
  };
  const terminar = async (id) => {
    setOcupado(true);
    try { await terminarPrestamo(id); leer(); } catch (err) { setMsg({ ok: false, texto: err.message }); }
    setOcupado(false);
  };
  return (
    <div className="zmp-dialogo" role="dialog" aria-modal="true" aria-label={`Prestar a ${pj.name}`} onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }}>
      <div className="zmp-dialogo-caja">
        <h3>Prestar a {pj.name} por 7 días</h3>
        <p className="zc-hint">Pídele su <b>ID</b>: lo ve en Mi cuenta, debajo de su correo (no hace falta ser amigos). Quien lo recibe juega con él y lo sube de nivel, pero no cambia su especie, linaje, clase ni trasfondo. No le ocupa lugar. Al vencer se borra; antes puede quedárselo si tiene un lugar libre.</p>
        <form onSubmit={enviar} className="zmp-dialogo-form">
          <input value={para} onChange={(e) => setPara(e.target.value)} placeholder="ID de la cuenta (ID 3F9A-12C4), correo o código de amigo" aria-label="ID de la cuenta, correo o código de amigo" required />
          <button type="submit" className="zc-btn zc-btn-gold" disabled={ocupado || para.trim().length < 4}>{ocupado ? 'Un momento…' : 'Prestar 7 días'}</button>
        </form>
        {msg && <p className={`zmp-dialogo-msg${msg.ok ? ' is-ok' : ' is-error'}`} role={msg.ok ? 'status' : 'alert'}>{msg.texto}</p>}
        <h4>Préstamos vigentes</h4>
        {lista === null ? <p className="zc-hint">Cargando…</p> : !lista.length ? <p className="zc-hint">Ninguno.</p> : (
          <ul className="zmp-dialogo-lista">
            {lista.map((p) => (
              <li key={p.id}><span><b>{p.para}</b> · vence el {fechaCorta(p.hasta)}</span>
                <button type="button" className="zc-btn zc-btn-ghost" disabled={ocupado} onClick={() => terminar(p.id)}>Terminar ya</button></li>
            ))}
          </ul>
        )}
        <div className="zmp-dialogo-pie"><button type="button" className="zc-btn zc-btn-ghost" onClick={onCerrar}>Cerrar</button></div>
      </div>
    </div>
  );
}

// «PG 12/31 · 2 espacios gastados · Concentrado en Bendición»
function lineaPartida(id, hpMax) {
  const e = leerEstado(id);
  const gastados = Object.values(e.used || {}).reduce((t, n) => t + Math.max(0, Number(n) || 0), 0) + (e.pactUsed || 0);
  const partes = [];
  const hp = e.hp == null ? hpMax : e.hp;
  if (e.hp != null || e.temp) partes.push(`PG ${hp}/${hpMax}${e.temp ? ` +${e.temp}` : ''}`);
  if (gastados) partes.push(`${gastados} espacio${gastados > 1 ? 's' : ''} gastado${gastados > 1 ? 's' : ''}`);
  if (e.conc?.name) partes.push(`concentrado en ${e.conc.name}`);
  if ((e.activos || []).length) partes.push(`${e.activos.length} efecto${e.activos.length > 1 ? 's' : ''} activo${e.activos.length > 1 ? 's' : ''}`);
  return partes.length ? { texto: partes.join(' · '), herido: hp < hpMax } : { texto: `PG ${hpMax}/${hpMax} · descansado`, herido: false };
}

// El nivel debe ir con la experiencia del baúl (tabla del PHB 2024). Sin XP anotada (por hitos) no se avisa.
function avisoXp(c, nivel) {
  const xp = Number(c.baul?.xp) || 0;
  if (!xp || !nivel) return '';
  const n = nivelPorXp(xp);
  if (n > nivel) return `Con ${xp.toLocaleString('es')} XP ya puede ser nivel ${n}: súbelo desde el baúl.`;
  if (n < nivel) return `Es nivel ${nivel} pero su baúl tiene ${xp.toLocaleString('es')} XP (nivel ${n}). Revisa la experiencia o el nivel.`;
  return '';
}

// Fecha de creación: la guardada, o la que lleva el id local (pj_<milisegundos>), o la última vez que se guardó
const fechaDe = (c) => Date.parse(c.creadoEn || '') || Number(String(c.id || '').match(/^pj_(\d{10,})/)?.[1]) || Date.parse(c.savedAt || '') || 0;
const ORDENES = [['fecha', 'Recientes'], ['nombre', 'Nombre'], ['clase', 'Clase'], ['tipo', 'Tipo de juego']];
const leerOrden = () => { try { return localStorage.getItem('zazu_mis_pj_orden') || 'fecha'; } catch { return 'fecha'; } };
const alfa = (a, b) => String(a || '').localeCompare(String(b || ''), 'es', { sensitivity: 'base' });

export default function MisPersonajes({ personajes, actualId, onJugar, onEditar, onNuevo, onPregenerados, onArmarAuto = null, armado = null, onSubirNube = null, onFicha, onResumen, onImprimir, onEliminar, onOcultar = null, onPasarAlOriginal = null, esAdmin = false, onRecargar = null, onMesa = null, onElegir = null, onMesaCon = null, club = null, visitante = false, taller = null }) {
  const [borrar, setBorrar] = useState(null); // id que espera el segundo toque para eliminarse
  const [pasar, setPasar] = useState(null); // versión narrativa que espera el segundo toque para pasar su progreso
  const [prestar, setPrestar] = useState(null); // admin: el personaje que va a prestar
  const [quedar, setQuedar] = useState(null); // préstamo que espera el segundo toque para quedárselo
  const [avisoPrestamo, setAvisoPrestamo] = useState(null);
  const quedarme = async (c) => {
    setAvisoPrestamo(null);
    try { await quedarmePrestamo(c.cloudId); setAvisoPrestamo({ ok: true, texto: `${c.name} ya es tuyo: ahora lo editas entero.` }); onRecargar?.(); }
    catch (e) { setAvisoPrestamo({ ok: false, texto: e.message }); }
  };
  const [orden, setOrdenRaw] = useState(leerOrden);
  const setOrden = (o) => { setOrdenRaw(o); try { localStorage.setItem('zazu_mis_pj_orden', o); } catch { /* sin almacenamiento */ } };
  // Las versiones narrativas (copias que juegan en el modo narrativo) se ocultan salvo que se pidan
  const [verCampanas, setVerCampanasRaw] = useState(() => { try { return localStorage.getItem('zazu_mis_pj_campanas') === '1'; } catch { return false; } });
  const setVerCampanas = (v) => { setVerCampanasRaw(v); try { localStorage.setItem('zazu_mis_pj_campanas', v ? '1' : '0'); } catch { /* sin almacenamiento */ } };
  const nCampanas = personajes.filter((c) => c.campana).length;
  // Ocultos: los que ya no usas (siguen guardados y ocupan su lugar en la cuenta); se ven aparte con «Ocultos (N)»
  const [verOcultos, setVerOcultos] = useState(false);
  const nOcultos = personajes.filter((c) => c.oculto).length;
  const soloOcultos = verOcultos && nOcultos > 0;
  const soloNarrativas = verCampanas && nCampanas > 0;
  const base = useMemo(() => personajes.map((c) => {
    let d = null;
    try { d = buildDeck(c).d; } catch { /* personaje a medio armar: se muestra igual */ }
    const clases = d ? (d.multi ? d.clasesMc.map((x) => `${x.cl.name} ${x.level}`).join(' / ') : `${d.cl.name} ${d.lvl}`) : '';
    const art = c.art?.full_hero || c.art?.hero || '';
    return {
      c, d, clases,
      especie: d?.sp?.name || '',
      sub: d?.sub?.name || '',
      art: art && !String(art).startsWith('vec:') ? art : '',
      sello: SELLO_CLASE[c.classId] || SELLO_CLASE.propia,
      estado: c.cloudId ? (c.dirty ? ['Cambios sin guardar', 'aviso'] : ['En tu cuenta', 'ok']) : ['Solo en este navegador', 'local'],
      partida: d ? lineaPartida(c.id, d.hp) : null,
      xp: d ? avisoXp(c, d.lvlTotal || d.lvl) : '',
      fecha: fechaDe(c),
      claseNom: d?.cl?.name || '',
      liga: !!c.liga?.activa,
    };
  }), [personajes]);
  const lista = useMemo(() => {
    const porNombre = (a, b) => alfa(a.c.name, b.c.name);
    const cmp = {
      fecha: (a, b) => b.fecha - a.fecha || porNombre(a, b),
      nombre: porNombre,
      clase: (a, b) => alfa(a.claseNom, b.claseNom) || porNombre(a, b),
      tipo: (a, b) => Number(b.liga) - Number(a.liga) || porNombre(a, b),
    }[orden] || porNombre;
    // Dos listas aparte: tus personajes, o solo sus versiones narrativas
    if (soloOcultos) return base.filter((x) => x.c.oculto).sort(cmp);
    return base.filter((x) => !x.c.oculto && (soloNarrativas ? !!x.c.campana : !x.c.campana)).sort(cmp);
  }, [base, orden, soloNarrativas, soloOcultos]);

  return (
    <section className="zmp no-print" aria-label="Mis personajes">
      <header className="zmp-cab">
        <div>
          <p className="zpg-kicker">Taller de cartas</p>
          <h2>Mis personajes</h2>
          <p className="zc-hint">{lista.length || nOcultos
            ? 'Elige con quién juegas hoy: «Jugar en una mesa» te une a la partida de tu DM con su código; «Su mazo» abre sus cartas para jugar en persona o solo. La partida de cada uno sigue donde la dejaste.'
            : 'Todavía no tienes personajes. Arma uno desde cero o elige un pregenerado: en un minuto estás jugando.'}</p>
          {visitante && <p className="zc-hint zmp-visitante">Sin cuenta, tus personajes quedan solo en este navegador. <Link to="/cuenta/login?volver=/bitacora/cartas">Inicia sesión</Link> para guardarlos y jugarlos en cualquier dispositivo.</p>}
          {taller && !taller.admin && !taller.pase_activo && (
            <p className="zc-hint zmp-cupos">En la nube: <b>{Number(taller.personajes_nube) || 0} de {(Number(taller.cupos_base) || CUPOS_GRATIS) + (Number(taller.cupos_extra) || 0)}</b> personajes. <Link to="/taller/planes">Más cupos o extras</Link></p>
          )}
          {taller && !taller.admin && <AvisoSabio linea tema="mis personajes" />}
        </div>
        {club && <div className="zmp-club">{club}</div>}
      </header>
      {(lista.length > 1 || nCampanas > 0 || nOcultos > 0) && (
        <div className="zmp-orden" role="group" aria-label="Ordenar personajes">
          <span>Ordenar</span>
          {ORDENES.map(([id, t]) => <button key={id} type="button" className={orden === id ? 'is-on' : ''} aria-pressed={orden === id} onClick={() => setOrden(id)}>{t}</button>)}
          {nCampanas > 0 && (
            <button type="button" className={`zmp-campanas${soloNarrativas ? ' is-on' : ''}`} aria-pressed={soloNarrativas} onClick={() => setVerCampanas(!soloNarrativas)}
              title="La versión narrativa de cada personaje: guarda lo que gana en todas sus campañas narrativas, sin cambiar el original">
              {soloNarrativas ? '← Mis personajes' : `Versiones narrativas (${nCampanas})`}
            </button>
          )}
          {nOcultos > 0 && (
            <button type="button" className={`zmp-campanas zmp-ocultos${soloOcultos ? ' is-on' : ''}`} aria-pressed={soloOcultos} onClick={() => setVerOcultos(!soloOcultos)}
              title="Los personajes que ocultaste: no se borraron y puedes volver a mostrarlos">
              {soloOcultos ? '← Mis personajes' : `Ocultos (${nOcultos})`}
            </button>
          )}
        </div>
      )}
      {avisoPrestamo && <p className={`zmp-dialogo-msg${avisoPrestamo.ok ? ' is-ok' : ' is-error'}`} role={avisoPrestamo.ok ? 'status' : 'alert'}>{avisoPrestamo.texto}</p>}
      {prestar && <DialogoPrestar pj={prestar} onCerrar={() => setPrestar(null)} />}
      {soloOcultos && <p className="zc-hint zmp-ocultos-nota">Estos personajes están ocultos: no salen en tu lista ni al elegir con quién jugar, pero siguen guardados (y en tu cuenta ocupan su lugar). «Mostrar» los devuelve a la lista.</p>}
      <ul className="zpg-lista zmp-lista">
        {lista.map((x) => (
          <li key={x.c.id} className={`zpg-carta zmp-carta${x.c.id === actualId ? ' is-actual' : ''}`} style={{ '--sello': x.sello[1] }}>
            <button className={`zpg-arte ${x.art ? 'con-imagen' : ''}`} onClick={() => (onElegir ? onElegir(x.c.id) : onJugar(x.c.id))} aria-label={`Elegir a ${x.c.name}`} aria-pressed={x.c.id === actualId}>
              {x.art ? <img src={x.art} alt="" loading="lazy" decoding="async" /> : (
                <span className="zpg-sello" aria-hidden="true"><b>{x.sello[0]}</b><small>{x.sello[2]}</small></span>
              )}
              <span className={`zpg-dif zmp-estado is-${x.estado[1]}`}>{x.estado[0]}</span>
            </button>
            <div className="zpg-txt">
              <h5>{x.c.name || 'Sin nombre'}</h5>
              <p className="zpg-linea">{x.especie}{x.clases ? ` · ${x.clases}` : ''}{x.sub ? <small> · {x.sub}</small> : null}<small className="zmp-tipo"> · {x.c.campana ? `Modo narrativo${(x.c.campana.mesas || []).length > 1 ? ` · ${x.c.campana.mesas.length} campañas` : x.c.campana.nombre ? ` · ${x.c.campana.nombre}` : ''}` : x.c.prestamo ? 'Prestado' : x.liga ? 'Liga T3' : 'D&D 2024'}</small></p>
              {x.c.prestamo?.hasta && <p className="zmp-prestamo" role="note">Prestado por {x.c.prestamo.por || 'Zazu'} · {diasHasta(x.c.prestamo.hasta) ? `quedan ${diasHasta(x.c.prestamo.hasta)} día${diasHasta(x.c.prestamo.hasta) === 1 ? '' : 's'}` : 'vence hoy'} (hasta el {fechaCorta(x.c.prestamo.hasta)})</p>}
              {x.partida && <p className={`zmp-partida${x.partida.herido ? ' is-herido' : ''}`}>{x.partida.texto}</p>}
              {x.xp && <p className="zmp-partida is-herido" role="note">{x.xp}</p>}
              <div className="zmp-botones">
                {onMesaCon && <button className="zc-btn zc-btn-gold zmp-mesa" onClick={() => onMesaCon(x.c.id)} title="Unirte a la mesa de tu DM con este personaje">Jugar en una mesa</button>}
                <button className={`zc-btn ${onMesaCon ? 'zc-btn-ghost' : 'zc-btn-gold'}`} onClick={() => onJugar(x.c.id)} title="Abrir su mazo de cartas">{onMesaCon ? 'Su mazo' : 'Jugar'}</button>
                {x.c.oculto && onOcultar
                  ? <button className="zc-btn zc-btn-gold" onClick={() => onOcultar(x.c, false)} title="Volver a mostrarlo en Mis personajes">Mostrar</button>
                  : <button className="zc-btn zc-btn-ghost" onClick={() => onEditar(x.c.id)}>Editar</button>}
                <details className="zc-more zmp-more" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { e.currentTarget.open = false; setBorrar(null); setPasar(null); setQuedar(null); } }}>
                  <summary className="zc-btn zc-btn-ghost" aria-label={`Más acciones de ${x.c.name}`} title="Más acciones">⋯</summary>
                  <div className="zc-more-menu">
                    {[['Imprimir mazo (3×3)', () => onImprimir(x.c.id)], ['Exportar ficha (PDF A4)', () => onFicha(x.c, false)], ['Ficha + descripción de conjuros', () => onFicha(x.c, true)], ['Exportar resumen (.txt)', () => onResumen(x.c)]].map(([t, f]) => (
                      <button key={t} onClick={(e) => { e.currentTarget.closest('details').open = false; f(); }}>{t}</button>
                    ))}
                    {x.c.campana && onPasarAlOriginal && (
                      <button onClick={(e) => { if (pasar !== x.c.id) { setPasar(x.c.id); return; } e.currentTarget.closest('details').open = false; setPasar(null); onPasarAlOriginal(x.c); }}
                        title={`El original (${x.c.campana.deNombre || 'tu personaje'}) queda con el nivel, la experiencia, las elecciones y el baúl de esta versión`}>
                        {pasar === x.c.id ? `¿Reemplazar a ${x.c.campana.deNombre || 'el original'} con este progreso? Toca otra vez` : 'Pasar su progreso al original'}
                      </button>
                    )}
                    {x.c.prestamo && !x.c.campana && x.c.cloudId && (
                      <button onClick={(e) => { if (quedar !== x.c.id) { setQuedar(x.c.id); return; } e.currentTarget.closest('details').open = false; setQuedar(null); quedarme(x.c); }}
                        title="Pasa a ser tuyo como cualquier otro personaje: usa un lugar de tu cuenta y ya no vence">
                        {quedar === x.c.id ? '¿Quedártelo? Usa un lugar de tu cuenta. Toca otra vez' : 'Quedármelo (usa un lugar)'}
                      </button>
                    )}
                    {esAdmin && !x.c.campana && !x.c.prestamo && !x.c.isExample && (x.c.cloudId || onSubirNube) && (
                      <button onClick={async (e) => {
                        e.currentTarget.closest('details').open = false;
                        // Si todavía está solo en este navegador (por ejemplo, recién armado), primero se guarda en la cuenta
                        if (x.c.cloudId && !x.c.dirty) { setPrestar(x.c); return; }
                        try { const g = await onSubirNube(x.c); if (g?.cloudId) setPrestar(g); } catch (err) { setAvisoPrestamo({ ok: false, texto: err.message }); }
                      }} title="Darle una copia por 7 días a alguien del club (se guarda en tu cuenta si no lo estaba)">Prestar 7 días…</button>
                    )}
                    {onOcultar && (
                      <button onClick={(e) => { e.currentTarget.closest('details').open = false; onOcultar(x.c, !x.c.oculto); }}
                        title={x.c.oculto ? 'Volver a mostrarlo en la lista' : 'Lo quita de la lista sin borrarlo: lo encuentras en «Ocultos»'}>
                        {x.c.oculto ? 'Mostrar en la lista' : 'Ocultar (ya no lo uso)'}
                      </button>
                    )}
                    <button className="zc-more-danger" onClick={(e) => { if (borrar !== x.c.id) { setBorrar(x.c.id); return; } e.currentTarget.closest('details').open = false; setBorrar(null); onEliminar(x.c); }}>
                      {borrar === x.c.id ? `¿Eliminar a ${x.c.name}? Toca otra vez` : 'Eliminar personaje'}
                    </button>
                  </div>
                </details>
              </div>
            </div>
          </li>
        ))}
        {!soloOcultos && (<>
        <li className="zpg-carta zmp-extra">
          <button onClick={onNuevo}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
            <b>Nuevo personaje</b><small>desde cero, paso a paso</small>
          </button>
        </li>
        {onArmarAuto && (
          <li className={`zpg-carta zmp-extra${armado?.puede ? '' : ' is-cerrado'}`}>
            {armado?.puede ? (
              <button onClick={onArmarAuto}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.2 5.3L20 9l-4.4 3.8L17 19l-5-3-5 3 1.4-6.2L4 9l5.8-.7z" /></svg>
                <b>Armar automático</b><small>eliges especie y clase, el resto lo hace el Taller{armado.ilimitado ? '' : ` · ${armado.quedan === 1 ? 'te queda 1 gratis hoy' : `te quedan ${armado.quedan} gratis hoy`}`}</small>
              </button>
            ) : (
              <Link to={armado?.sesion ? '/taller/planes' : '/cuenta/login?volver=/bitacora/cartas'} className="zmp-extra-enlace">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
                <b>Armar automático</b><small>{armado?.sesion ? 'ya usaste tus 2 gratis de hoy · mañana hay 2 más, o sin límite con el pase' : 'inicia sesión: 2 gratis por día'}</small>
              </Link>
            )}
          </li>
        )}
        <li className="zpg-carta zmp-extra">
          <button onClick={onPregenerados}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="11" height="15" rx="1.5" /><path d="M8 3h11.5A1.5 1.5 0 0 1 21 4.5V17" /></svg>
            <b>Pregenerados</b><small>12 listos para jugar</small>
          </button>
        </li>
        {onMesa && (
          <li className="zpg-carta zmp-extra">
            <button onClick={onMesa}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h18l-2 4H5zM7 13v7M17 13v7M8 5h8" /></svg>
              <b>Modo mesa</b><small>jugar en vivo con tu grupo</small>
            </button>
          </li>
        )}
        </>)}
      </ul>
    </section>
  );
}

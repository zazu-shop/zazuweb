// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\EntrarMesa.jsx
// Ventana para entrar al modo mesa: unirse con el código del DM (con el personaje abierto) o crear una mesa
// como DM. Recuerda la última mesa para volver con un toque.
import { abrirManual } from './abrirManual';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { mesaApi, mesaLocal } from '../../../lib/mesaService';
import { estadoDmIa, MOTIVOS_DM_IA } from './dmIa/clienteDmIa';
import { useAuth } from '../../../lib/AuthContext';
import { NIVELES_DM, ESTILOS_DM, DURACIONES_DM, MOTORES_DM, configDmIa, textoCosto } from './dmIa/opcionesDmIa';
import { fechaCorta } from './dmIa/campana';
import DiarioCampana from './dmIa/DiarioCampana';
import { useTaller, textoError, esFaltaDeSaldo } from '../../../lib/tallerService';
import { horasTexto } from '../../../lib/tallerReglas';
import '../comun/estilos/11-mesa.css';
import '../comun/estilos/13-rpg.css';
import AvisoSabio from '../../../components/AvisoSabio';

const RECIENTE = 'zazu_mesa_reciente';
export const leerReciente = () => { try { return JSON.parse(localStorage.getItem(RECIENTE)); } catch { return null; } };
export const guardarReciente = (m) => { try { localStorage.setItem(RECIENTE, JSON.stringify(m)); } catch { /* sin almacenamiento */ } };

export default function EntrarMesa({ publico, personaje, conCuenta, codigoInicial = '', onEntrar, onCerrar, personajes = [], actualId = null, onElegir = null, onPregenerados = null }) {
  const [codigo, setCodigo] = useState(codigoInicial);
  const [nombre, setNombre] = useState('');
  const [tope, setTope] = useState(6); // jugadores como máximo en la mesa
  const [ocupado, setOcupado] = useState(false);
  const [diario, setDiario] = useState(null); // id de la campaña con el diario abierto
  const [error, setError] = useState('');
  const [errorIa, setErrorIa] = useState(''); // el de la partida narrativa, junto a su botón
  const reciente = leerReciente();
  const api = mesaApi();
  const puede = conCuenta || mesaLocal();
  // Modo narrativo (la IA hace de DM): solo lo ve quien tiene permiso (lo decide el servidor). Si no aparece,
  // el administrador ve por qué (qué falta configurar)
  const [ia, setIa] = useState({ habilitado: false });
  const { esAdmin, session } = useAuth() || {};
  // Saldo del Taller: horas del modo narrativo y si la mesa táctica está liberada (si no, es una demo de 30 min)
  const taller = useTaller(session?.user?.id || null);
  const demoTactica = !!taller && !taller.tactico && !mesaLocal();
  const [iaCfg, setIaCfg] = useState({ nivel: 'grupo', estilo: 'mitad', duracion: '2-3h' });
  useEffect(() => { if (conCuenta || mesaLocal()) estadoDmIa().then((x) => { setIa(x); if (x.motorPorDefecto) setIaCfg((c) => ({ ...c, motor: c.motor || x.motorPorDefecto })); }); }, [conCuenta]);
  // Motores que el servidor tiene configurados (Ollama, Gemini o los dos)
  const motores = MOTORES_DM.filter(([v]) => (ia.motores || []).some((m) => m.id === v));
  // Campañas con DM IA del dueño, para retomarlas (solo se piden si tiene el DM IA habilitado)
  const [campanas, setCampanas] = useState([]);
  useEffect(() => { if (ia.habilitado) api.misMesasIa?.().then(setCampanas).catch(() => setCampanas([])); }, [ia.habilitado]); // eslint-disable-line react-hooks/exhaustive-deps
  const retomar = async (m) => {
    if (!personaje) { setError('Abre primero el personaje con el que juegas en esta campaña.'); return; }
    setOcupado(true); setError('');
    try {
      if (!m.activa) await api.reabrirMesa(m.id);
      await api.unirse(m.codigo, publico);
      guardarReciente({ id: m.id, codigo: m.codigo, nombre: m.nombre, rol: 'jugador' });
      onEntrar(m.id);
    } catch (e) { setError(e.message); } finally { setOcupado(false); }
  };

  const unirse = async () => {
    if (!codigo.trim()) return;
    setOcupado(true); setError('');
    try {
      const id = await api.unirse(codigo.trim().toUpperCase(), publico);
      guardarReciente({ id, codigo: codigo.trim().toUpperCase(), rol: 'jugador' });
      onEntrar(id);
    } catch (e) { setError(e.message); } finally { setOcupado(false); }
  };
  const crear = async (creativo = false) => {
    setOcupado(true); setError('');
    try {
      const m = await api.crearMesa(creativo ? `Taller · ${nombre.trim() || 'Campaña nueva'}` : nombre.trim(), creativo ? { creativo: true } : { tope: demoTactica ? Math.min(tope, 4) : tope });
      // Modo creativo: al abrir la mesa se arranca una campaña en blanco con el editor de mapas abierto
      if (creativo) { try { localStorage.setItem(`zazu_creativo_${m.id}`, nombre.trim() || 'Campaña nueva'); } catch { /* sin almacenamiento */ } }
      guardarReciente({ id: m.id, codigo: m.codigo, nombre: m.nombre, rol: 'dm' });
      onEntrar(m.id);
    } catch (e) { setError(textoError(e.message)); } finally { setOcupado(false); }
  };

  const crearIa = async () => {
    if (!personaje) { setError('Abre primero el personaje con el que vas a jugar: en esta mesa tú también juegas.'); return; }
    setOcupado(true); setError(''); setErrorIa('');
    try {
      // La configuración del DM IA va desde el principio: así la base sabe que es narrativa (no una demo táctica)
      const m = await api.crearMesa(nombre.trim() || 'Partida narrativa', { tope, dmIa: configDmIa(iaCfg) });
      if (!m.estado?.dmIa) await api.cambiarMesa(m.id, { ...(m.estado || {}), dmIa: configDmIa(iaCfg) });
      await api.unirse(m.codigo, publico);
      guardarReciente({ id: m.id, codigo: m.codigo, nombre: m.nombre, rol: 'jugador' });
      onEntrar(m.id);
    } catch (e) { setErrorIa(textoError(e.message)); if (esFaltaDeSaldo(e.message)) setIa({ habilitado: false, motivo: 'sin_saldo' }); } finally { setOcupado(false); }
  };
  // Pestaña abierta (se recuerda): si hay una mesa reciente, «Unirme»
  const [pestana, setPestana] = useState(() => { try { return localStorage.getItem('zazu_mesa_pestana') || 'unirme'; } catch { return 'unirme'; } });
  const elegirPestana = (k) => { setPestana(k); setError(''); try { localStorage.setItem('zazu_mesa_pestana', k); } catch { /* sin almacenamiento */ } };
  const [nuevaIa, setNuevaIa] = useState(false);
  // Nombre de la mesa y tope de jugadores (los usan la partida con IA y la mesa con DM)
  const nombreYTope = (
    <div className="zmesa-fila zmesa-nombre-tope">
      <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre: La Cripta del Ogro" aria-label="Nombre de la mesa" />
      <label className="zmesa-num zmesa-tope">Jugadores
        <select value={tope} onChange={(e) => setTope(Number(e.target.value))} aria-label="Jugadores como máximo">
          {[2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </label>
    </div>
  );
  const Opciones = ({ titulo, k, lista }) => (
    <div className="zmesa-ia-op" role="radiogroup" aria-label={titulo}>
      <small>{titulo}</small>
      <span>{lista.map(([v, t]) => <button key={v} type="button" role="radio" aria-checked={iaCfg[k] === v} className={iaCfg[k] === v ? 'is-on' : ''} onClick={() => setIaCfg((c) => ({ ...c, [k]: v }))}>{t}</button>)}</span>
    </div>
  );

  return (
    <div className="zmesa-velo is-fijo" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <section className="zmesa-ruta zmesa-entrar" role="dialog" aria-label="Modo mesa">
        <h2>Modo mesa</h2>
        <p className="zmesa-ayuda">Jueguen juntos en vivo: cada uno ve a los demás, el DM pone enemigos y aplica daño, y las tiradas quedan en la crónica. La voz va por su llamada de siempre.</p>
        <button type="button" className="zmesa-btn zmesa-manual-btn" onClick={() => abrirManual()} title="Se abre en otra ventana para tenerlo a la mano">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0z" /><path d="M12 5.5V19" /></svg>
          Manual del jugador
        </button>
        {!puede ? (
          <p>Para jugar en mesa necesitas una cuenta: así cada uno ve solo lo que le toca. <Link to={`/cuenta/login?volver=${encodeURIComponent(`/bitacora/cartas${codigo ? `?mesa=${codigo}` : ''}`)}`}>Inicia sesión</Link>{codigo ? ' y vuelves directo a esta mesa' : ''}.</p>
        ) : (
          <>
            {/* Tres caminos en pestañas (antes iba todo en una columna larga y uno se perdía) */}
            <div className="zmesa-pestanas" role="tablist" aria-label="Qué quieres hacer">
              {[['unirme', 'Unirme'], ['narrativo', 'Partida con IA'], ['dm', 'Mesa con DM']].map(([k, t]) => (
                <button key={k} type="button" role="tab" aria-selected={pestana === k} className={pestana === k ? 'is-on' : ''} onClick={() => elegirPestana(k)}>{t}</button>
              ))}
            </div>

            {pestana === 'unirme' && (
              <div className="zmesa-entrar-col" role="tabpanel">
              {reciente && (
                <button className="zmesa-op" disabled={ocupado} onClick={() => (reciente.rol === 'dm' ? onEntrar(reciente.id) : (setCodigo(reciente.codigo), api.unirse(reciente.codigo, publico).then((id) => onEntrar(id)).catch((e) => setError(e.message))))}>
                  <b>Volver a la mesa {reciente.codigo}</b>
                  <span>{reciente.rol === 'dm' ? 'Eres el DM' : `Como ${personaje || 'tu personaje'}`}</span>
                </button>
              )}
                <p className="zmesa-ayuda">Entra a la mesa de tu DM, o a una partida con IA, con el código de 6 letras que te pasaron.</p>
                {personajes.length > 0 && onElegir && (
                  <div className="zmesa-elegir-pj" role="radiogroup" aria-label="Con qué personaje entras">
                    {personajes.map((x) => (
                      <button key={x.id} role="radio" aria-checked={x.id === actualId} className={x.id === actualId ? 'is-on' : ''} onClick={() => onElegir(x.id)}>
                        {x.arte ? <img src={x.arte} alt="" /> : <span aria-hidden="true">{(x.nombre || '?').slice(0, 1)}</span>}
                        <small>{x.nombre || 'Sin nombre'}</small>
                      </button>
                    ))}
                  </div>
                )}
                {personaje ? <p className="zmesa-ayuda">Entras con <b>{personaje}</b>. Tus PG, CA y estados se verán en la mesa.</p>
                  : <p className="zmesa-ayuda">Todavía no tienes personaje: crea uno o {onPregenerados ? <button className="zmesa-enlace" onClick={onPregenerados}>elige un pregenerado</button> : 'elige un pregenerado'} y vuelve a entrar.</p>}
                <div className="zmesa-fila">
                  <input value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase().slice(0, 6))} placeholder="Código de 6 letras" aria-label="Código de la mesa" autoCapitalize="characters" />
                  <button className="zmesa-btn is-oro" disabled={ocupado || !personaje || codigo.trim().length < 6} onClick={unirse}>Entrar</button>
                </div>
              </div>
            )}

            {pestana === 'narrativo' && (
              <div className="zmesa-entrar-col" role="tabpanel">
              {!ia.habilitado && ia.motivo === 'sin_saldo' && (
                <div className="zmesa-ia-crear is-falta" role="status">
                  <h3>Modo narrativo</h3>
                  <p className="zmesa-ayuda">La IA hace de DM: narra, interpreta a los PNJ y pide las tiradas, y tú juegas con tu personaje. Paga solo quien crea la partida; los demás entran gratis.</p>
                  <Link className="zmesa-btn is-oro" to="/taller/planes">Ver planes · desde S/ 20 por 2 horas</Link>
                  <AvisoSabio linea planes={false} tema="el modo narrativo" />
                </div>
              )}
              {!ia.habilitado && esAdmin && ia.motivo && ia.motivo !== 'sin_saldo' && (
                <div className="zmesa-ia-crear is-falta" role="status">
                  <h3>Modo narrativo</h3>
                  <p className="zmesa-ayuda">No está disponible todavía (este aviso solo lo ves tú, como admin): {MOTIVOS_DM_IA[ia.motivo] || MOTIVOS_DM_IA.error}{ia.detalle ? <><br /><small>Detalle: {ia.detalle}</small></> : null}</p>
                </div>
              )}
                {!ia.habilitado && !ia.motivo && <p className="zmesa-ayuda">Revisando tu cuenta…</p>}
                {!ia.habilitado && ia.motivo && ia.motivo !== 'sin_saldo' && !esAdmin && <p className="zmesa-ayuda">La partida con IA no está disponible en este momento. Puedes unirte a la de un amigo con su código en «Unirme».</p>}
                {ia.habilitado && campanas.length > 0 && (
                  <div className="zmesa-ia-camp">
                    <h3>Tus campañas</h3>
                      {campanas.map((m) => {
                        const c = m.dmIa || {};
                        const jugadas = c.sesiones || [];
                        const ult = jugadas.at(-1);
                        const siguiente = c.enSesion === false ? (Number(c.sesionN) || jugadas.length) + 1 : Number(c.sesionN) || 1;
                        return (
                          <div key={m.id} className="zmesa-ia-tarjeta">
                            <header><b>{m.nombre}</b><small>{m.codigo}</small></header>
                            <small>{jugadas.length ? `${jugadas.length} sesión${jugadas.length > 1 ? 'es' : ''} · última ${fechaCorta(ult?.fin)}${ult?.titulo ? ` · ${ult.titulo}` : ''}` : 'Sin sesiones terminadas'}</small>
                            {diario === m.id ? <DiarioCampana cfg={c} nombre={m.nombre} /> : <>
                              {c.resumen && <p>{c.resumen}</p>}
                              {c.pistas?.length > 0 && <ul>{c.pistas.slice(0, 3).map((x) => <li key={x}>{x}</li>)}</ul>}
                            </>}
                            <button type="button" className="zmesa-enlace" aria-expanded={diario === m.id} onClick={() => setDiario((x) => (x === m.id ? null : m.id))}>{diario === m.id ? 'Cerrar el diario' : 'Ver el diario'}</button>
                            <button className="zmesa-btn is-oro" disabled={ocupado || !personaje} onClick={() => retomar(m)}>
                              {c.enSesion === false || !m.activa ? `Retomar sesión ${siguiente}` : `Volver a la sesión ${siguiente}`}
                            </button>
                          </div>
                        );
                      })}
                  </div>
                )}
                {ia.habilitado && (campanas.length > 0 && !nuevaIa ? (
                  <button type="button" className="zmesa-op" onClick={() => setNuevaIa(true)}>
                    <b>Nueva partida con IA</b>
                    <span>Otra aventura desde cero, con otro código</span>
                  </button>
                ) : (
                  <div className="zmesa-ia-crear">
                    <h3>Nueva partida con IA</h3>
                    <p className="zmesa-ayuda">La IA narra, hace de PNJ y pide tiradas; tú juegas con {personaje ? <b>{personaje}</b> : 'tu personaje'} como los demás. <b>Solo tu cuenta paga</b>: tus amigos entran gratis con el código.</p>
                    {nombreYTope}
                  {ia.pago && !ia.taller?.pase && !ia.taller?.admin && (
                    <small className="zmesa-ayuda">Tus horas incluyen hasta 5 jugadores contándote a ti. Del 6.º al 8.º, cada jugador que entre suma 25 % al tiempo que se descuenta{tope > 5 ? ` (con ${tope} serían ${(1 + 0.25 * (tope - 5)).toFixed(2).replace(/\.?0+$/, '')} minutos por cada minuto de juego)` : ''}. Con el pase del mes los 8 van sin recargo.</small>
                  )}
                  <Opciones titulo="Nivel" k="nivel" lista={NIVELES_DM} />
                  <Opciones titulo="Estilo" k="estilo" lista={ESTILOS_DM} />
                  <Opciones titulo="Duración" k="duracion" lista={DURACIONES_DM} />
                  {motores.length > 1 && <Opciones titulo="Motor de IA" k="motor" lista={motores} />}
                  {ia.pago && ia.taller?.admin ? <small className="zmesa-ayuda">Cuenta de administrador: sin cobro.</small> : ia.pago ? (
                    <small className="zmesa-ayuda">Tu saldo: <b>{horasTexto(ia.taller?.minutos || 0)}</b>{ia.taller?.pase ? ' + tu pase del mes' : ''}. Se descuenta solo el tiempo de juego activo. <Link to="/taller/planes">Recargar</Link></small>
                  ) : <small className="zmesa-ayuda">Costo estimado: {textoCosto(iaCfg.duracion, iaCfg.motor || motores[0]?.[0], (ia.motores || []).find((m) => m.id === (iaCfg.motor || motores[0]?.[0]))?.precio)}.</small>}
                  <button className="zmesa-btn is-oro" disabled={ocupado || !personaje} onClick={crearIa}>Crear partida narrativa</button>
                  {errorIa && <p className="zmesa-error" role="alert">{errorIa}</p>}
                  {!ia.pago && ia.mes != null && <small className="zmesa-ayuda">Gastado este mes: {Number(ia.mes).toFixed(2)} de {ia.topeMes} US$.</small>}
                  </div>
                ))}
              </div>
            )}

            {pestana === 'dm' && (
              <div className="zmesa-entrar-col" role="tabpanel">
                <p className="zmesa-ayuda">Tú eres el DM: pones el mapa y los enemigos, y aplicas el daño. Te dará un código para tus jugadores.</p>
                {nombreYTope}
                <button className="zmesa-btn is-oro" disabled={ocupado} onClick={() => crear(false)}>{demoTactica ? 'Probar la demo' : 'Crear la mesa'}</button>
              {demoTactica && <p className="zmesa-ayuda zmesa-demo-aviso"><b>En construcción:</b> la mesa táctica con DM es una demo de 30 minutos (hasta 2 por día, hasta 4 jugadores) con un escenario fijo, y puede mostrar errores. Para usarla completa, pide que te la liberen.</p>}
              <button className="zmesa-op is-creativo" disabled={ocupado} onClick={() => crear(true)}>
                <b>Preparar una campaña (modo creativo) · gratis y sin límite de tiempo</b>
                <span>Arma tu campaña por escenarios y lugares, con mapas de varios niveles, PNJ, monstruos, trampas y objetos propios en pixel art. Guárdala en tu cuenta (privada o pública) e imprime sus mapas a tamaño real. Invita a 1 jugador para probar los lugares, o abre una prueba con tu grupo (3 jugadores, 2 horas).</span>
              </button>
              </div>
            )}
          </>
        )}
        {error && <p className="zmesa-error" role="alert">{error}</p>}
        <button className="zmesa-btn is-tenue" onClick={onCerrar}>Cerrar</button>
      </section>
    </div>
  );
}
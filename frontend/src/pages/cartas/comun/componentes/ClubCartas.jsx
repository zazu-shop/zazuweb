// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\componentes\ClubCartas.jsx
// Club: lista de amigos (por código, con solicitud y aceptación) y mazos compartidos entre amigos.
// Compartir envía una copia del mazo tal como está guardado en la cuenta; quien lo recibe decide si lo acepta.
// Sirve para D&D (juego="dnd") y Trench Crusade (juego="trench").
import { useCallback, useEffect, useState } from 'react';
import {
  miPerfilClub, listarAmigos, solicitarAmistad, responderAmistad, quitarAmistad, bloquearAmistad,
  compartirMazo, listarRecibidos, rechazarEnvio, aceptarEnvio,
} from '../../../../lib/cartasService';

const fecha = (iso) => new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' });
const diasHasta = (iso) => Math.max(0, Math.ceil((new Date(iso) - Date.now()) / 86400000));
const esJuego = (e, juego) => (juego === 'trench' ? e.juego === 'trench' : e.juego !== 'trench');

export default function ClubCartas({ userId, juego = 'dnd', item, onRecibido }) {
  const banda = juego === 'trench';
  const cosa = banda ? 'banda' : 'personaje';
  const [abierto, setAbierto] = useState(false);
  const [tab, setTab] = useState('compartir');
  const [activo, setActivo] = useState(true); // false si la base de datos aún no tiene el club
  const [perfil, setPerfil] = useState(null);
  const [amigos, setAmigos] = useState([]);
  const [recibidos, setRecibidos] = useState([]);
  const [msg, setMsg] = useState(null); // { tono: 'ok'|'mal', texto }
  const [ocupado, setOcupado] = useState('');
  const [codigo, setCodigo] = useState('');
  const [alias, setAlias] = useState('');
  const [enviados, setEnviados] = useState({}); // amigoId → true (en esta sesión)
  const [confirmar, setConfirmar] = useState(''); // id + acción que pide un segundo toque

  const cargar = useCallback(async (conPerfil) => {
    try {
      const [a, r] = await Promise.all([listarAmigos(), listarRecibidos()]);
      setAmigos(a || []);
      setRecibidos(r || []);
      if (conPerfil) {
        const p = await miPerfilClub();
        setPerfil(p);
        setAlias(p?.alias || '');
      }
      setActivo(true);
    } catch (err) {
      if (/no está activado/.test(err.message)) setActivo(false);
      else setMsg({ tono: 'mal', texto: err.message });
    }
  }, []);

  useEffect(() => { if (userId) cargar(false); }, [userId, cargar]);
  useEffect(() => { setEnviados({}); setConfirmar(''); }, [item?.cloudId]);

  if (!userId || !activo) return null;

  const solicitudes = amigos.filter((a) => a.estado === 'pendiente' && !a.enviada_por_mi);
  const pendientesMias = amigos.filter((a) => a.estado === 'pendiente' && a.enviada_por_mi);
  const aceptados = amigos.filter((a) => a.estado === 'aceptada');
  const bloqueados = amigos.filter((a) => a.estado === 'bloqueada');
  const misRecibidos = recibidos.filter((e) => esJuego(e, juego));
  const otrosRecibidos = recibidos.length - misRecibidos.length;
  const aviso = misRecibidos.length + solicitudes.length;

  const abrir = (t) => {
    setMsg(null);
    setTab(t || (misRecibidos.length ? 'recibidos' : solicitudes.length ? 'amigos' : 'compartir'));
    setAbierto(true);
    cargar(true);
  };

  // Corre una acción con aviso de éxito o error y recarga la lista
  const hacer = async (clave, fn, ok) => {
    setOcupado(clave);
    setMsg(null);
    try {
      const r = await fn();
      if (ok) setMsg({ tono: 'ok', texto: typeof ok === 'function' ? ok(r) : ok });
      await cargar(false);
      return r;
    } catch (err) {
      setMsg({ tono: 'mal', texto: err.message });
      return undefined;
    } finally {
      setOcupado('');
      setConfirmar('');
    }
  };

  const dosToques = (clave, fn) => () => {
    if (confirmar !== clave) { setConfirmar(clave); return; }
    fn();
  };

  const puedeCompartir = item?.cloudId && !item.isExample;

  return (
    <>
      <button className="zc-btn zc-btn-ghost zk-boton" onClick={() => abrir()} title="Amigos y mazos compartidos" aria-label={`Club${aviso ? `: ${aviso} pendientes` : ''}`}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2" /><path d="M3 19c.6-3.4 3-5.2 6-5.2s5.4 1.8 6 5.2" /><circle cx="17" cy="9" r="2.5" /><path d="M16 13.9c2.6.1 4.4 1.7 5 4.6" /></svg>
        <span>Club</span>
        {aviso > 0 && <b className="zk-badge">{aviso}</b>}
      </button>

      {abierto && (
        <div className="zk-back" onClick={(e) => e.target === e.currentTarget && setAbierto(false)}>
          <section className="zk-panel" role="dialog" aria-label="Club: amigos y mazos compartidos">
            <header className="zk-cab">
              <div>
                <p className="eyebrow">Club del Taller</p>
                <h2>{tab === 'compartir' ? `Compartir ${cosa}` : tab === 'recibidos' ? 'Recibidos' : 'Amigos'}</h2>
              </div>
              <button className="zk-cerrar" onClick={() => setAbierto(false)} aria-label="Cerrar">×</button>
            </header>

            <nav className="zk-tabs" role="tablist">
              {[['compartir', 'Compartir', 0], ['recibidos', 'Recibidos', misRecibidos.length], ['amigos', 'Amigos', solicitudes.length]].map(([k, t, n]) => (
                <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'is-on' : ''} onClick={() => { setTab(k); setMsg(null); }}>
                  {t}{n > 0 && <b className="zk-badge">{n}</b>}
                </button>
              ))}
            </nav>

            {msg && <p className={`zk-msg is-${msg.tono}`} role="status">{msg.texto}</p>}

            {/* ---------- Compartir el mazo abierto */}
            {tab === 'compartir' && (
              <div className="zk-cuerpo">
                {!puedeCompartir ? (
                  <p className="zk-nota">Guarda {banda ? 'la banda' : 'el personaje'} en tu cuenta para poder compartirl{banda ? 'a' : 'o'}.</p>
                ) : (
                  <>
                    <p className="zk-nota">
                      Envías una <b>copia</b> de <b>{item.name}</b> tal como está guardad{banda ? 'a' : 'o'} ahora, con su arte.
                      Si después l{banda ? 'a' : 'o'} cambias, la copia de tu amigo no cambia.
                      {item.dirty && <> <b>Tienes cambios sin guardar:</b> no van en la copia.</>}
                    </p>
                    {!aceptados.length ? (
                      <p className="zk-vacio">Aún no tienes amigos en el club. <button className="zk-link" onClick={() => setTab('amigos')}>Agrega uno con su código</button>.</p>
                    ) : (
                      <ul className="zk-lista">
                        {aceptados.map((a) => (
                          <li key={a.id}>
                            <span className="zk-avatar" aria-hidden="true">{a.alias.slice(0, 1).toUpperCase()}</span>
                            <span className="zk-nombre"><b>{a.alias}</b><small>{a.codigo}</small></span>
                            {enviados[a.otro]
                              ? <span className="zk-ok">Enviado ✓</span>
                              : (
                                <button className="zc-btn zc-btn-gold" disabled={ocupado === `env-${a.otro}`}
                                  onClick={async () => {
                                    const r = await hacer(`env-${a.otro}`, () => compartirMazo(item.cloudId, a.otro), `Le enviaste ${item.name} a ${a.alias}.`);
                                    if (r !== undefined) setEnviados((s) => ({ ...s, [a.otro]: true }));
                                  }}>
                                  {ocupado === `env-${a.otro}` ? 'Enviando…' : 'Enviar copia'}
                                </button>
                              )}
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="zk-limite">Hasta 10 envíos por día. Lo que no se acepte vence en 30 días.</p>
                  </>
                )}
              </div>
            )}

            {/* ---------- Recibidos de este juego */}
            {tab === 'recibidos' && (
              <div className="zk-cuerpo">
                {!misRecibidos.length && <p className="zk-vacio">No tienes {banda ? 'bandas' : 'personajes'} esperando.</p>}
                <ul className="zk-lista">
                  {misRecibidos.map((e) => (
                    <li key={e.id} className="zk-recibido">
                      <span className="zk-avatar is-mazo" aria-hidden="true">{banda ? '⚔' : '✦'}</span>
                      <span className="zk-nombre">
                        <b>{e.nombre}</b>
                        <small>de {e.de_alias} · {fecha(e.created_at)} · vence en {diasHasta(e.expira_en)} días</small>
                      </span>
                      <span className="zk-acc">
                        <button className="zc-btn zc-btn-gold" disabled={!!ocupado}
                          onClick={() => hacer(`ac-${e.id}`, async () => {
                            const r = await aceptarEnvio(e, userId);
                            onRecibido?.(r.guardado);
                            return r;
                          }, (r) => `${e.nombre} ya está en tu cuenta${r?.sinArte ? ` (${r.sinArte} imagen${r.sinArte > 1 ? 'es' : ''} ya no existía${r.sinArte > 1 ? 'n' : ''})` : ''}.`)}>
                          {ocupado === `ac-${e.id}` ? 'Copiando…' : 'Aceptar'}
                        </button>
                        <button className="zc-btn zc-btn-ghost" disabled={!!ocupado} onClick={dosToques(`re-${e.id}`, () => hacer(`re-${e.id}`, () => rechazarEnvio(e.id), 'Rechazado.'))}>
                          {confirmar === `re-${e.id}` ? '¿Seguro?' : 'Rechazar'}
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
                {otrosRecibidos > 0 && (
                  <p className="zk-limite">Tienes {otrosRecibidos} {banda ? 'personaje' : 'banda'}{otrosRecibidos > 1 ? 's' : ''} de {banda ? 'D&D' : 'Trench Crusade'} esperando en su propio generador.</p>
                )}
              </div>
            )}

            {/* ---------- Amigos */}
            {tab === 'amigos' && (
              <div className="zk-cuerpo">
                <div className="zk-yo">
                  <div>
                    <p className="zk-sub">Tu código de amigo</p>
                    <p className="zk-codigo">{perfil?.codigo || '…'}</p>
                  </div>
                  <button className="zc-btn" disabled={!perfil} onClick={() => navigator.clipboard?.writeText(perfil.codigo).then(() => setMsg({ tono: 'ok', texto: 'Código copiado. Pásaselo a tu amigo.' }))}>Copiar</button>
                </div>
                <form className="zk-fila" onSubmit={(e) => { e.preventDefault(); if (alias.trim() && alias.trim() !== perfil?.alias) hacer('alias', async () => { const p = await miPerfilClub(alias.trim()); setPerfil(p); return p; }, 'Alias actualizado.'); }}>
                  <label><span className="zk-sub">Cómo te ven tus amigos</span>
                    <input value={alias} maxLength={30} onChange={(e) => setAlias(e.target.value)} placeholder="Tu alias" />
                  </label>
                  <button className="zc-btn" disabled={!alias.trim() || alias.trim() === perfil?.alias || ocupado === 'alias'}>Guardar</button>
                </form>
                <form className="zk-fila" onSubmit={(e) => { e.preventDefault(); if (codigo.trim()) hacer('sol', () => solicitarAmistad(codigo), (r) => (r === 'aceptada' ? 'Ya te había enviado una solicitud: ahora son amigos.' : 'Solicitud enviada.')).then(() => setCodigo('')); }}>
                  <label><span className="zk-sub">Agregar amigo</span>
                    <input value={codigo} maxLength={9} onChange={(e) => setCodigo(e.target.value.toUpperCase())} placeholder="Código, ej. ZK-7Q4M" autoCapitalize="characters" />
                  </label>
                  <button className="zc-btn zc-btn-gold" disabled={!codigo.trim() || ocupado === 'sol'}>Enviar solicitud</button>
                </form>

                {solicitudes.length > 0 && (
                  <>
                    <p className="zk-sub zk-titulo">Te quieren agregar</p>
                    <ul className="zk-lista">
                      {solicitudes.map((a) => (
                        <li key={a.id}>
                          <span className="zk-avatar" aria-hidden="true">{a.alias.slice(0, 1).toUpperCase()}</span>
                          <span className="zk-nombre"><b>{a.alias}</b><small>{fecha(a.created_at)}</small></span>
                          <span className="zk-acc">
                            <button className="zc-btn zc-btn-gold" disabled={!!ocupado} onClick={() => hacer(`ra-${a.id}`, () => responderAmistad(a.id, true), `Ahora eres amigo de ${a.alias}.`)}>Aceptar</button>
                            <button className="zc-btn zc-btn-ghost" disabled={!!ocupado} onClick={() => hacer(`rr-${a.id}`, () => responderAmistad(a.id, false), 'Solicitud rechazada.')}>Rechazar</button>
                            <button className="zc-btn zc-btn-ghost zk-peligro" disabled={!!ocupado} onClick={dosToques(`bl-${a.id}`, () => hacer(`bl-${a.id}`, () => bloquearAmistad(a.id), `Bloqueaste a ${a.alias}.`))}>
                              {confirmar === `bl-${a.id}` ? '¿Bloquear?' : 'Bloquear'}
                            </button>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                <p className="zk-sub zk-titulo">Amigos {aceptados.length ? `(${aceptados.length})` : ''}</p>
                {!aceptados.length && <p className="zk-vacio">Pásale tu código a alguien del club o escribe el suyo arriba.</p>}
                <ul className="zk-lista">
                  {aceptados.map((a) => (
                    <li key={a.id}>
                      <span className="zk-avatar" aria-hidden="true">{a.alias.slice(0, 1).toUpperCase()}</span>
                      <span className="zk-nombre"><b>{a.alias}</b><small>{a.codigo}</small></span>
                      <span className="zk-acc">
                        <button className="zc-btn zc-btn-ghost" disabled={!!ocupado} onClick={dosToques(`qu-${a.id}`, () => hacer(`qu-${a.id}`, () => quitarAmistad(a.id), `Ya no eres amigo de ${a.alias}.`))}>
                          {confirmar === `qu-${a.id}` ? '¿Eliminar?' : 'Eliminar'}
                        </button>
                        <button className="zc-btn zc-btn-ghost zk-peligro" disabled={!!ocupado} onClick={dosToques(`bl-${a.id}`, () => hacer(`bl-${a.id}`, () => bloquearAmistad(a.id), `Bloqueaste a ${a.alias}.`))}>
                          {confirmar === `bl-${a.id}` ? '¿Bloquear?' : 'Bloquear'}
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>

                {pendientesMias.length > 0 && (
                  <>
                    <p className="zk-sub zk-titulo">Solicitudes que enviaste ({pendientesMias.length} de 10)</p>
                    <ul className="zk-lista">
                      {pendientesMias.map((a) => (
                        <li key={a.id}>
                          <span className="zk-avatar is-espera" aria-hidden="true">{a.alias.slice(0, 1).toUpperCase()}</span>
                          <span className="zk-nombre"><b>{a.alias}</b><small>esperando respuesta</small></span>
                          <button className="zc-btn zc-btn-ghost" disabled={!!ocupado} onClick={() => hacer(`ca-${a.id}`, () => quitarAmistad(a.id), 'Solicitud cancelada.')}>Cancelar</button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                {bloqueados.length > 0 && (
                  <>
                    <p className="zk-sub zk-titulo">Bloqueados</p>
                    <ul className="zk-lista">
                      {bloqueados.map((a) => (
                        <li key={a.id}>
                          <span className="zk-avatar is-espera" aria-hidden="true">{a.alias.slice(0, 1).toUpperCase()}</span>
                          <span className="zk-nombre"><b>{a.alias}</b><small>no puede enviarte solicitudes</small></span>
                          <button className="zc-btn zc-btn-ghost" disabled={!!ocupado} onClick={() => hacer(`de-${a.id}`, () => quitarAmistad(a.id), `Desbloqueaste a ${a.alias}.`)}>Desbloquear</button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}

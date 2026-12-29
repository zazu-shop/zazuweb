// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\mazo\Mundo.jsx
// Sección «Mundo» del modo mazo: la música y los sonidos de 8 bits (para jugar en casa o ambientar una sesión) y,
// con la Liga, lo que hay que saber de la temporada. Cada tema tiene su ícono en pixel art y sus variaciones
// (tranquila, oscura, viva, con lluvia…); se buscan por nombre, ritmo, estilo, clase o ambiente.
// En la mesa la música la elige el DM: aquí solo se ajusta el volumen.
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { TEMAS_MUSICA, GOLPES_INFO, TEMAS_LIBRES, ponerMusica, pararMusica, golpeMusica, musicaLibre, temaSonando, usePrefMusica, ponerPrefMusica, musicaCompleta, useMusicaCompleta, suplenteDe } from '../../comun/retro/musica8bit';
import { useAuth } from '../../../../lib/AuthContext';
import { useMusicaCuenta, probarMusica, cargarMusicaPago } from '../../../../lib/musicaService';
import { ICONOS, PALETA } from '../../comun/retro/iconosMusica';
import { SONIDOS, sonar } from '../../comun/retro/sonidos8bit';
import { LIGA } from '../datos/liga';
import AvisoSabio from '../../../../components/AvisoSabio';

const NOMBRE_SONIDO = { tecla: 'Tecla', carta: 'Carta', dado: 'Dados', golpe: 'Golpe', curar: 'Curación', turno: 'Tu turno', aviso: 'Aviso', nivel: 'Subir de nivel', error: 'Error', paso: 'Paso',
  ataque: 'Ataque', fallo: 'Fallo', critico: 'Crítico', muerte: 'Caída', puerta: 'Puerta', ping: 'Señal', ilusion: 'Ilusión' };
const NOMBRE_CLASE = { barbaro: 'Bárbaro', bardo: 'Bardo', clerigo: 'Clérigo', druida: 'Druida', guerrero: 'Guerrero', monje: 'Monje', paladin: 'Paladín', explorador: 'Explorador', picaro: 'Pícaro', hechicero: 'Hechicero', brujo: 'Brujo', mago: 'Mago' };
const RITMOS = [['lento', 'Lento'], ['medio', 'Medio'], ['rápido', 'Rápido']];
const n_ = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const may = (x) => x.charAt(0).toUpperCase() + x.slice(1);

// Ícono de 8×8: un cuadro por pixel, con los bordes nítidos
export function IconoTema({ id, tam = 32 }) {
  const filas = ICONOS[id];
  if (!filas) return <span className="zmu-ico is-vacio" style={{ width: tam, height: tam }} aria-hidden="true" />;
  return (
    <svg className="zmu-ico" width={tam} height={tam} viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
      {filas.flatMap((f, y) => [...f].map((ch, x) => (PALETA[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={PALETA[ch]} /> : null)))}
    </svg>
  );
}

export default function Mundo({ enMesa = false, liga = null, claseId = '' }) {
  const pref = usePrefMusica();
  const [suena, setSuena] = useState(() => temaSonando());
  const [q, setQ] = useState('');
  const [ritmo, setRitmo] = useState('');
  const [estilo, setEstilo] = useState('');
  const [clase, setClase] = useState('');
  const [amb, setAmb] = useState('');
  // Música de Meánbhith (Temporada 3 de la Liga): un atajo para verla sola
  const [soloT3, setSoloT3] = useState(false);
  // Fuera de la mesa, la música completa depende de lo que pagó esta cuenta (en la mesa, de lo que pagó su dueño)
  const { session } = useAuth() || {};
  const cuentaMusica = useMusicaCuenta(session?.user?.id || null);
  const completa = useMusicaCompleta();
  const [probando, setProbando] = useState(false);
  const [errorPrueba, setErrorPrueba] = useState('');
  useEffect(() => {
    if (enMesa) return;
    const si = !!cuentaMusica?.completa;
    musicaCompleta(si);
    if (si) cargarMusicaPago();
  }, [enMesa, cuentaMusica?.completa]);
  const empezarPrueba = async () => {
    setProbando(true); setErrorPrueba('');
    try { await probarMusica(); } catch (e) { setErrorPrueba(e.message); }
    setProbando(false);
  };
  const diasPrueba = cuentaMusica?.prueba_activa ? Math.max(1, Math.ceil((new Date(cuentaMusica.prueba_hasta).getTime() - Date.now()) / 86400000)) : 0;
  const nombreDe = (id) => TEMAS_MUSICA.find((t) => t.id === id)?.nombre || '';
  useEffect(() => {
    // Fuera de la mesa, la música de esta sección puede sonar; en la mesa manda el DM
    if (!enMesa) musicaLibre(true);
    const t = setInterval(() => setSuena(temaSonando()), 800);
    return () => clearInterval(t);
  }, [enMesa]);
  const tocar = (id) => {
    if (!pref.on) ponerPrefMusica({ on: true });
    if (suena === id) { pararMusica(); setSuena(null); return; }
    ponerMusica(id); setSuena(id);
  };

  // Los temas (sin variaciones) con sus variaciones colgando
  // Con la Liga activa, los temas de Meánbhith van primero
  const temas = useMemo(() => TEMAS_MUSICA.filter((t) => !t.base).map((t) => ({ ...t, vars: TEMAS_MUSICA.filter((v) => v.base === t.id) }))
    .sort((a, b) => (liga ? (b.temporada === 't3') - (a.temporada === 't3') : 0)), [liga]);
  const nT3 = temas.filter((t) => t.temporada === 't3').length;
  const opciones = useMemo(() => {
    const est = new Set(); const am = new Set(); const cl = new Set();
    TEMAS_MUSICA.forEach((t) => { t.estilo.forEach((x) => est.add(x)); t.amb.forEach((x) => am.add(x)); t.clase.forEach((x) => cl.add(x)); });
    const orden = (s) => [...s].sort((a, b) => n_(a).localeCompare(n_(b)));
    return { estilo: orden(est), amb: orden(am), clase: orden(cl) };
  }, []);
  // Un tema o una de sus variaciones cumple los filtros
  const cumple = (t) => (!soloT3 || t.temporada === 't3') && (!ritmo || t.ritmo === ritmo) && (!estilo || t.estilo.includes(estilo)) && (!clase || t.clase.includes(clase)) && (!amb || t.amb.includes(amb))
    && (!q.trim() || n_([t.nombre, t.que, t.variante, t.temporada ? 'meanbhith temporada 3 liga ecos del vacio' : '', ...t.estilo, ...t.amb, ...t.clase.map((c) => NOMBRE_CLASE[c] || c), t.ritmo].join(' ')).includes(n_(q.trim())));
  const hayFiltro = !!(q.trim() || ritmo || estilo || clase || amb || soloT3);
  const lista = temas.map((t) => ({ ...t, ok: cumple(t), varsOk: t.vars.filter(cumple).map((v) => v.id) })).filter((t) => t.ok || t.varsOk.length);
  const nVars = lista.reduce((n, t) => n + (hayFiltro ? t.varsOk.length : t.vars.length), 0);
  const fac = liga?.faccion || null; // con la Liga, el modo mazo recibe la facción del personaje
  const sonandoTema = TEMAS_MUSICA.find((t) => t.id === suena);
  const limpiar = () => { setQ(''); setRitmo(''); setEstilo(''); setClase(''); setAmb(''); setSoloT3(false); };

  return (
    <div className="zmu">
      {liga ? (
        <section className="zm-panel zmu-mundo">
          <p className="eyebrow">{LIGA.mundo} · {LIGA.temporada}{LIGA.titulo ? ` · ${LIGA.titulo}` : ''}</p>
          {LIGA.premisa && <p className="zm-small">{LIGA.premisa.mision}</p>}
          {LIGA.historia && (
            <details className="zmu-historia">
              <summary>La historia hasta ahora</summary>
              {[...(LIGA.historia.sinopsis || []), ...(LIGA.historia.campana || [])].map((t) => <p key={t} className="zm-small">{t}</p>)}
            </details>
          )}
          {fac && <p className="zm-small"><b>{fac.name}</b>{fac.lema ? ` · «${fac.lema}»` : ''}{fac.inspiracion ? ` · ${fac.inspiracion}` : ''}</p>}
        </section>
      ) : null}

      <section className="zm-panel zmu-musica">
        <p className="eyebrow">Música</p>
        {enMesa ? (
          <p className="zm-small">En la mesa la música la elige el DM. Aquí puedes subir o bajar el volumen o apagarla en este equipo.</p>
        ) : (
          <p className="zm-small">Melodías de 8 bits para ambientar. Toca un tema para que suene (otra vez para pararlo); debajo de cada uno están sus variaciones. Si no se oye, toca la pantalla una vez: el navegador lo pide.</p>
        )}
        <div className="zmu-ctrl">
          <label className="zmu-check"><input type="checkbox" checked={pref.on} onChange={(e) => ponerPrefMusica({ on: e.target.checked })} /> Música encendida</label>
          <label className="zmu-vol">Volumen
            <input type="range" min="0" max="100" value={Math.round(pref.vol * 100)} onChange={(e) => ponerPrefMusica({ vol: Number(e.target.value) / 100 })} aria-label="Volumen de la música" />
          </label>
          {!enMesa && sonandoTema && (
            <span className="zmu-ahora"><IconoTema id={sonandoTema.base || sonandoTema.id} tam={20} /> {sonandoTema.nombre}
              <button className="zm-baul-btn is-tenue" onClick={() => { pararMusica(); setSuena(null); }}>Parar</button>
            </span>
          )}
        </div>

        {!enMesa && (
          <>
            <div className="zmu-filtros">
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar: bosque, épico, bardo, lluvia…" aria-label="Buscar música" />
              <select value={ritmo} onChange={(e) => setRitmo(e.target.value)} aria-label="Ritmo">
                <option value="">Ritmo: todos</option>
                {RITMOS.map(([k, nm]) => <option key={k} value={k}>{nm}</option>)}
              </select>
              <select value={estilo} onChange={(e) => setEstilo(e.target.value)} aria-label="Estilo">
                <option value="">Estilo: todos</option>
                {opciones.estilo.map((x) => <option key={x} value={x}>{may(x)}</option>)}
              </select>
              <select value={clase} onChange={(e) => setClase(e.target.value)} aria-label="Clase">
                <option value="">Clase: todas</option>
                {opciones.clase.map((x) => <option key={x} value={x}>{NOMBRE_CLASE[x] || x}</option>)}
              </select>
              <select value={amb} onChange={(e) => setAmb(e.target.value)} aria-label="Ambiente">
                <option value="">Ambiente: todos</option>
                {opciones.amb.map((x) => <option key={x} value={x}>{may(x)}</option>)}
              </select>
            </div>
            <button className={`zmu-t3${estilo === 'ópera' ? ' is-on' : ''}`} onClick={() => setEstilo((v) => (v === 'ópera' ? '' : 'ópera'))} aria-pressed={estilo === 'ópera'}>
              <IconoTema id="ultimo_en_pie" tam={18} /> Leyendas · ópera <small>coro, timbales y una voz solista para enemigos legendarios y momentos que deciden la campaña</small>
            </button>
            {nT3 > 0 && (
              <button className={`zmu-t3${soloT3 ? ' is-on' : ''}`} onClick={() => setSoloT3((v) => !v)} aria-pressed={soloT3}>
                <IconoTema id="ecos_vacio" tam={18} /> Meánbhith · Temporada 3 <small>{nT3} temas de Pravia, Edín, las Ciudades Inundadas y más</small>
              </button>
            )}
            {!completa && (
              <div className="zm-small zmu-plan">
                <p>Con la cuenta gratis suenan los {TEMAS_LIBRES.size} temas básicos (pueblo, taberna, bosque, mazmorra, combate, jefe…). Los demás y todas las variaciones se abren con cualquier compra del Taller; mientras tanto, cada uno suena como su básico más parecido. En las mesas suena todo. <Link to="/taller/planes">Ver planes</Link></p>
                {!session ? (
                  <p><Link to="/cuenta/login?volver=/bitacora/cartas">Inicia sesión</Link> para probar gratis toda la discografía por 7 días.</p>
                ) : cuentaMusica && !cuentaMusica.prueba_usada ? (
                  <button type="button" className="zmu-probar" onClick={empezarPrueba} disabled={probando}>
                    {probando ? 'Abriendo…' : 'Probar gratis toda la discografía por 7 días'}
                  </button>
                ) : cuentaMusica?.prueba_usada ? <p>Tu prueba gratis de 7 días ya terminó.</p> : null}
                {errorPrueba && <p className="zmu-error" role="alert">{errorPrueba}</p>}
                <AvisoSabio linea tema="la música de 8 bits" />
              </div>
            )}
            {completa && diasPrueba > 0 && !enMesa && (
              <p className="zm-small zmu-plan">Prueba gratis: te queda{diasPrueba === 1 ? '' : 'n'} {diasPrueba} día{diasPrueba === 1 ? '' : 's'} con toda la discografía. <Link to="/taller/planes">Ver planes</Link></p>
            )}
            <p className="zm-small zmu-cuenta">
              {lista.length} tema{lista.length === 1 ? '' : 's'} · {nVars} variaci{nVars === 1 ? 'ón' : 'ones'}
              {claseId && NOMBRE_CLASE[claseId] && clase !== claseId && <> · <button className="zc-link" onClick={() => setClase(claseId)}>los de tu clase ({NOMBRE_CLASE[claseId]})</button></>}
              {hayFiltro && <> · <button className="zc-link" onClick={limpiar}>quitar filtros</button></>}
            </p>
            {!lista.length && <p className="zm-small">Nada coincide. Prueba con otra palabra o quita algún filtro.</p>}
            <div className="zmu-temas">
              {lista.map((t) => {
                const on = suena === t.id || t.vars.some((v) => v.id === suena);
                return (
                  <div key={t.id} className={`zmu-tema${on ? ' is-on' : ''}${hayFiltro && !t.ok ? ' is-solo-var' : ''}`}>
                    <button className="zmu-tema-main" onClick={() => tocar(t.id)} aria-pressed={suena === t.id} title={t.que}>
                      <IconoTema id={t.id} />
                      <span className="zmu-tema-txt">
                        <b>{suena === t.id ? '❚❚ ' : '▶ '}{t.nombre}{!completa && !t.libre && <span className="zmu-candado">Con pago</span>}</b>
                        <small>{t.que}{!completa && !t.libre ? ` Sin pago suena como «${nombreDe(suplenteDe(t.id))}».` : ''}</small>
                        <em>{[may(t.ritmo), ...t.estilo.map(may), ...t.amb.map(may)].join(' · ')}</em>
                      </span>
                    </button>
                    {t.vars.length > 0 && (
                      <div className="zmu-vars" role="group" aria-label={`Variaciones de ${t.nombre}`}>
                        {t.vars.map((v) => (
                          <button key={v.id} className={`${suena === v.id ? 'is-on' : ''}${hayFiltro && t.varsOk.includes(v.id) ? ' is-match' : ''}${completa ? '' : ' is-cerrada'}`} onClick={() => tocar(v.id)} aria-pressed={suena === v.id} title={completa ? v.que : `${v.que} Con pago (sin pago suena «${nombreDe(suplenteDe(v.id))}»).`}>
                            {suena === v.id ? '❚❚ ' : ''}{v.variante}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </section>

      {!enMesa && (
        <section className="zm-panel">
          <p className="eyebrow">Momentos</p>
          <p className="zm-small">Golpes cortos que suenan encima de la música: una victoria, la entrada al trono…</p>
          <div className="zmu-sonidos">
            {GOLPES_INFO.map((g) => (
              <button key={g.id} className="zmu-son zmu-son-ico" onClick={() => { if (!pref.on) ponerPrefMusica({ on: true }); golpeMusica(g.id); }} title={g.que}>
                <IconoTema id={g.id} tam={18} />{g.nombre}
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="zm-panel">
        <p className="eyebrow">Efectos de sonido</p>
        <div className="zmu-sonidos">
          {Object.keys(SONIDOS).map((k) => <button key={k} className="zmu-son" onClick={() => sonar(k, { forzar: true })}>{NOMBRE_SONIDO[k] || k}</button>)}
        </div>
      </section>
    </div>
  );
}

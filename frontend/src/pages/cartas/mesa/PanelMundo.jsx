// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\PanelMundo.jsx
// Reglas del mundo (solo el DM): niebla, coberturas, flanqueo, daño amigo, diagonales, visión compartida,
// hora del día, descansos para todo el grupo y pruebas grupales. Todo se guarda en el estado de la mesa.
import { useState } from 'react';
import { luzDe, esExteriorNv } from './reglasTablero';
import { confirmar } from './dialogoMesa';
import { ZONAS_LISTA, ZONAS_ENCUENTRO, zonaDeEscena, filaDe, textoCriaturas } from './encuentrosAleatorios';
import { nuevaMision, cambiarMision, quitarMision, cambiarPaso, quitarPaso, agregarPaso, moverMision, progreso, ESTADOS_MISION } from './misiones';
import { MODOS_SALUD } from './CartaMesa';

const HABILIDADES = ['Percepción', 'Sigilo', 'Investigación', 'Perspicacia', 'Supervivencia', 'Atletismo', 'Acrobacias', 'Arcanos', 'Naturaleza', 'Religión', 'Historia', 'Medicina', 'Engaño', 'Persuasión', 'Intimidación', 'Juego de Manos', 'Trato con Animales', 'Interpretación'];
const SALVACIONES = [['s:FUE', 'Salv. Fuerza'], ['s:DES', 'Salv. Destreza'], ['s:CON', 'Salv. Constitución'], ['s:INT', 'Salv. Inteligencia'], ['s:SAB', 'Salv. Sabiduría'], ['s:CAR', 'Salv. Carisma']];
const DIAGONALES = [
  ['normal', 'Libre', 'Diagonal y recto cuestan lo mismo: 5 pies por casilla (regla del PHB 2024).'],
  ['alterno', 'Alterna', 'La 1.ª diagonal cuesta 5 pies, la 2.ª 10 pies, y así (variante opcional).'],
  ['doble', 'Doble', 'Cada diagonal cuesta 10 pies: se mueve mejor en línea recta.'],
];
const HORAS = ['Amanecer', 'Mañana', 'Mediodía', 'Tarde', 'Anochecer', 'Noche', 'Medianoche'];

function Interruptor({ on, onCambio, titulo, texto }) {
  return (
    <button className={`zmw-sw${on ? ' is-on' : ''}`} onClick={() => onCambio(!on)} role="switch" aria-checked={on}>
      <span className="zmw-sw-txt"><b>{titulo}</b><small>{texto}</small></span>
      <span className="zmw-sw-pista" aria-hidden="true"><span /></span>
    </button>
  );
}

// Encuentro aleatorio de la escena: la tabla de su zona, tirar (1 en d6 y luego d20) y ponerlo con un toque
function EncuentroAleatorio({ estado, acc }) {
  const esc = estado.escena || {};
  const clave = esc.id || 'mesa';
  const zona = estado.zonaEnc?.[clave] || zonaDeEscena(esc);
  const [res, setRes] = useState(null); // { d6 } | { d20, fila }
  const [verTabla, setVerTabla] = useState(false);
  const [oculto, setOculto] = useState(false);
  const d = (n) => 1 + Math.floor(Math.random() * n);
  const tirarTabla = () => { const d20 = d(20); setRes({ d20, fila: acc.tirarEncuentro({ zona, d20 }) || filaDe(zona, d20) }); };
  const tirarSiHay = () => { const d6 = d(6); acc.tirarEncuentro({ zona, d6 }); if (d6 === 1) tirarTabla(); else setRes({ d6 }); };
  return (
    <section className="zmw-bloque zmw-enc" data-ico="dados">
      <h3>Encuentro aleatorio</h3>
      <p className="zmesa-ayuda">Tabla de {ZONAS_ENCUENTRO[zona].nombre.toLowerCase()}{esc.nombre ? ` para «${esc.nombre}»` : ''}. Las tiradas solo las ves tú.</p>
      <label className="zmesa-lbl">Zona
        <select value={zona} onChange={(e) => { acc.zonaEncuentro(esc.id, e.target.value); setRes(null); }}>
          {ZONAS_LISTA.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
        </select>
      </label>
      <div className="zmw-fila">
        <button className="zmesa-btn" onClick={tirarSiHay} title="Sale encuentro con un 1 en el d6">¿Hay encuentro? (d6)</button>
        <button className="zmesa-btn" onClick={tirarTabla}>Tirar en la tabla (d20)</button>
      </div>
      {res && (res.d6 && !res.fila
        ? <p className="zmw-enc-res">d6 = {res.d6}: no hay encuentro.</p>
        : res.fila && (
          <div className="zmw-enc-res">
            <p><b>d20 = {res.d20}.</b> {res.fila.texto}</p>
            {res.fila.cria.length > 0 && <>
              <p className="zmw-enc-cria">{textoCriaturas(res.fila)}</p>
              <label className="zmesa-check"><input type="checkbox" checked={oculto} onChange={() => setOculto((v) => !v)} /> Ponerlos ocultos</label>
              <button className="zmesa-btn is-rojo" onClick={() => { acc.ponerEncuentroAleatorio(res.fila, { oculto }); setRes(null); }}>Ponerlos en el mapa</button>
            </>}
          </div>
        ))}
      <button className="zmesa-btn is-tenue" onClick={() => setVerTabla((v) => !v)} aria-expanded={verTabla}>{verTabla ? 'Ocultar la tabla' : 'Ver la tabla'}</button>
      {verTabla && (
        <table className="zmw-enc-tabla">
          <tbody>{ZONAS_ENCUENTRO[zona].filas.map((f) => (
            <tr key={f.de} className={res?.fila === f ? 'is-sale' : ''}>
              <td>{f.de === f.a ? f.de : `${f.de}–${f.a}`}</td>
              <td>{f.texto}{f.cria.length ? <small> {textoCriaturas(f)}</small> : null}</td>
              <td>{f.cria.length > 0 && <button className="zmw-ico" title="Poner este encuentro" aria-label={`Poner: ${textoCriaturas(f)}`} onClick={() => acc.ponerEncuentroAleatorio(f, { oculto })}>+</button>}</td>
            </tr>
          ))}</tbody>
        </table>
      )}
    </section>
  );
}

const ICO_OJO = (abierto) => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />{!abierto && <path d="M4 4l16 16" />}
  </svg>
);

// Campo que se guarda al salir (no en cada tecla): así cada letra no viaja a todos los de la mesa
function CampoDiferido({ valor, onGuardar, area = false, ...props }) {
  const [t, setT] = useState(valor);
  const [antes, setAntes] = useState(valor);
  if (valor !== antes) { setAntes(valor); setT(valor); }
  const guardar = () => { if (t.trim() !== (valor || '').trim()) onGuardar(t.trim()); };
  return area
    ? <textarea {...props} value={t} onChange={(e) => setT(e.target.value)} onBlur={guardar} />
    : <input {...props} value={t} onChange={(e) => setT(e.target.value)} onBlur={guardar} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} />;
}

// Diario de misiones (DM): objetivos con pasos; lo oculto no lo ven los jugadores
function DiarioMisiones({ misiones, acc }) {
  const [nueva, setNueva] = useState('');
  const [abierta, setAbierta] = useState(null);
  const [pasoNuevo, setPasoNuevo] = useState('');
  const guardar = (l) => acc.cambiarMisiones(l);
  const agregar = () => { if (!nueva.trim()) return; const m = nuevaMision(nueva); guardar([...misiones, m]); setNueva(''); setAbierta(m.id); };
  return (
    <section className="zmw-bloque zmw-diario" data-ico="mapa">
      <h3>Diario de misiones</h3>
      <p className="zmesa-ayuda">Lo que el grupo persigue. Los jugadores lo ven en «Mis notas»; lo que ocultes (el ojo tachado) no les aparece hasta que lo muestres.</p>
      {misiones.length > 0 && (
        <ul className="zmw-misiones">
          {misiones.map((m, i) => {
            const { hechos, total } = progreso(m);
            const ab = abierta === m.id;
            return (
              <li key={m.id} className={`zmw-mision is-${m.estado}${m.oculta ? ' is-oculta' : ''}`}>
                <div className="zmw-mision-cab">
                  <button className="zmw-mision-tit" onClick={() => { setAbierta(ab ? null : m.id); setPasoNuevo(''); }} aria-expanded={ab}>
                    <b>{m.titulo || 'Sin título'}</b><small>{ESTADOS_MISION.find(([k]) => k === m.estado)?.[1]}{total ? ` · ${hechos}/${total}` : ''}</small>
                  </button>
                  <button className="zmw-ico" title={m.oculta ? 'Mostrar a los jugadores' : 'Ocultar a los jugadores'} aria-label={m.oculta ? 'Mostrar a los jugadores' : 'Ocultar a los jugadores'} onClick={() => guardar(cambiarMision(misiones, m.id, { oculta: !m.oculta }))}>{ICO_OJO(!m.oculta)}</button>
                </div>
                {ab && (
                  <div className="zmw-mision-cuerpo">
                    <label className="zmesa-lbl">Título<CampoDiferido valor={m.titulo} onGuardar={(t) => t && guardar(cambiarMision(misiones, m.id, { titulo: t }))} /></label>
                    <div className="zmw-chips">
                      {ESTADOS_MISION.map(([k, t]) => <button key={k} className={m.estado === k ? 'is-on' : ''} onClick={() => guardar(cambiarMision(misiones, m.id, { estado: k }))}>{t}</button>)}
                    </div>
                    <ul className="zmw-pasos">
                      {m.pasos.map((p) => (
                        <li key={p.id} className={p.oculto ? 'is-oculta' : ''}>
                          <label><input type="checkbox" checked={!!p.hecho} onChange={() => guardar(cambiarPaso(misiones, m.id, p.id, { hecho: !p.hecho }))} /><span>{p.texto}</span></label>
                          <button className="zmw-ico" title={p.oculto ? 'Mostrar este paso' : 'Ocultar este paso'} aria-label={p.oculto ? 'Mostrar este paso' : 'Ocultar este paso'} onClick={() => guardar(cambiarPaso(misiones, m.id, p.id, { oculto: !p.oculto }))}>{ICO_OJO(!p.oculto)}</button>
                          <button className="zmw-ico" title="Quitar este paso" aria-label="Quitar este paso" onClick={() => guardar(quitarPaso(misiones, m.id, p.id))}>×</button>
                        </li>
                      ))}
                    </ul>
                    <div className="zmw-fila">
                      <input value={pasoNuevo} placeholder="Nuevo paso" aria-label="Nuevo paso" onChange={(e) => setPasoNuevo(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && pasoNuevo.trim()) { guardar(agregarPaso(misiones, m.id, pasoNuevo)); setPasoNuevo(''); } }} />
                      <button className="zmesa-btn" disabled={!pasoNuevo.trim()} onClick={() => { guardar(agregarPaso(misiones, m.id, pasoNuevo)); setPasoNuevo(''); }}>Agregar</button>
                    </div>
                    <label className="zmesa-lbl">Nota para ti<CampoDiferido area rows={2} valor={m.nota || ''} placeholder="Cuándo se descubre, qué recompensa da…" onGuardar={(t) => guardar(cambiarMision(misiones, m.id, { nota: t }))} /></label>
                    <div className="zmw-fila">
                      <button className="zmesa-btn is-tenue" disabled={i === 0} onClick={() => guardar(moverMision(misiones, m.id, -1))}>Subir</button>
                      <button className="zmesa-btn is-tenue" disabled={i === misiones.length - 1} onClick={() => guardar(moverMision(misiones, m.id, 1))}>Bajar</button>
                      <button className="zmesa-btn is-tenue" onClick={async () => { if (await confirmar(`¿Borrar la misión «${m.titulo}»?`, { si: 'Borrar', peligro: true })) { guardar(quitarMision(misiones, m.id)); setAbierta(null); } }}>Borrar</button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <div className="zmw-fila">
        <input value={nueva} placeholder="Nueva misión" aria-label="Nueva misión" onChange={(e) => setNueva(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && agregar()} />
        <button className="zmesa-btn is-oro" disabled={!nueva.trim()} onClick={agregar}>Agregar</button>
      </div>
    </section>
  );
}

// Mostrar algo a los jugadores: una carta, un mapa del tesoro, una imagen. Les aparece y queda en sus notas.
function MostrarNota({ pjs, acc }) {
  const [n, setN] = useState({ titulo: '', texto: '', img: '' });
  const [a, setA] = useState([]); // vacío = todos
  const [subiendo, setSubiendo] = useState(false);
  const lista = a.length ? pjs.filter((p) => a.includes(p.id)) : pjs;
  const subir = async (f) => {
    if (!f) return;
    setSubiendo(true);
    try { setN((x) => ({ ...x, img: '' })); const url = await acc.subirNota(f, `n${Date.now().toString(36)}`); setN((x) => ({ ...x, img: url || '' })); } catch (e) { acc.avisar?.(`No se pudo subir la imagen: ${e.message}`); }
    setSubiendo(false);
  };
  return (
    <section className="zmw-bloque zmw-nota" data-ico="carta">
      <h3>Mostrar a los jugadores</h3>
      <p className="zmesa-ayuda">Una carta, un mapa del tesoro, una inscripción… Les aparece en pantalla y queda guardada en sus notas.</p>
      <div className="zmw-chips">
        <button className={!a.length ? 'is-on' : ''} onClick={() => setA([])}>Todos</button>
        {pjs.map((p) => <button key={p.id} className={a.includes(p.id) ? 'is-on' : ''} onClick={() => setA((l) => (l.includes(p.id) ? l.filter((x) => x !== p.id) : [...l, p.id]))}>{String(p.datos?.nombre || '').split(' ')[0]}</button>)}
      </div>
      <label className="zmesa-lbl">Título<input value={n.titulo} placeholder="Carta del capitán" onChange={(e) => setN({ ...n, titulo: e.target.value })} /></label>
      <label className="zmesa-lbl">Texto<textarea rows={3} value={n.texto} placeholder="«Si lees esto, el cargamento ya está bajo la posada…»" onChange={(e) => setN({ ...n, texto: e.target.value })} /></label>
      <div className="zmesa-fila">
        <label className="zmesa-btn zmesa-archivo">{subiendo ? 'Subiendo…' : n.img ? 'Cambiar imagen' : 'Agregar una imagen'}<input type="file" accept="image/*" hidden onChange={(e) => subir(e.target.files?.[0])} /></label>
        {n.img && <button className="zmesa-btn is-tenue" onClick={() => setN({ ...n, img: '' })}>Quitar imagen</button>}
      </div>
      {n.img && <img className="zmw-nota-img" src={n.img} alt="" />}
      <button className="zmesa-btn is-oro" disabled={!pjs.length || subiendo || !(n.titulo.trim() || n.texto.trim() || n.img)} onClick={() => { acc.mostrarNota(n, lista); setN({ titulo: '', texto: '', img: '' }); }}>
        Mostrar {a.length ? `a ${lista.length}` : 'a todos'}
      </button>
    </section>
  );
}

export default function PanelMundo({ estado, participantes, acc, parte = 'mundo' }) {
  const [quienes, setQuienes] = useState([]);
  const niveles = estado.tactico?.niveles || [];
  const diag = niveles[0]?.diagonales || 'normal';
  const mezcla = niveles.some((n) => (n.diagonales || 'normal') !== diag);
  const verAliados = niveles.every((n) => n.verAliados !== false);
  const pjs = participantes.filter((p) => p.tipo === 'pj');
  const [prueba, setPrueba] = useState({ que: 'h:Percepción', cd: 12, oculta: true });
  // Criaturas del DM en el piso de los jugadores: en una salvación pueden entrar y la app tira por ellas
  const pisoPj = pjs.find((p) => p.pos?.tn)?.pos.tn;
  const mias = participantes.filter((p) => (p.tipo !== 'pj' || p.datos?.prueba) && !p.datos?.guarida && !p.oculto && p.pos?.tn && (!pisoPj || p.pos.tn === pisoPj));
  const [conMias, setConMias] = useState(false);
  const esSalv = prueba.que.startsWith('s:');
  // La hora manda: al elegirla se quitan las luces fijadas a mano en cada piso
  const elegirHora = (hora) => acc.cambiarEstado({ hora, ...(estado.tactico ? { tactico: { ...estado.tactico, niveles: niveles.map(({ oscuro, ...n }) => n) } } : {}) }); // eslint-disable-line no-unused-vars
  const ponerUno = (id, cambio) => acc.cambiarEstado({ tactico: { ...estado.tactico, niveles: niveles.map((n) => (n.id === id ? { ...n, ...cambio } : n)) } });
  const ponerNiveles = (cambio) => acc.cambiarEstado({ tactico: { ...estado.tactico, niveles: niveles.map((n) => ({ ...n, ...cambio })) } });

  return (
    <div className="zmw">
      {parte === 'mundo' && (
      <section className="zmw-bloque" data-ico="vision">
        <h3>Visión</h3>
        <Interruptor on={!estado.sinNiebla} onCambio={(v) => acc.cambiarEstado({ sinNiebla: !v })} titulo="Niebla de guerra"
          texto="Cada jugador ve solo lo que su personaje ve. Apagada, todos ven el mapa entero." />
        <Interruptor on={verAliados} onCambio={(v) => ponerNiveles({ verAliados: v })} titulo="Visión compartida del grupo"
          texto="Los jugadores ven también lo que ven sus aliados." />
      </section>
      )}

      {parte === 'combate' && (
      <section className="zmw-bloque" data-ico="salud">
        <h3>Salud de los enemigos</h3>
        <p className="zmesa-ayuda">Lo que ven los jugadores de la salud de cada enemigo.</p>
        <div className="zmw-opciones" role="radiogroup" aria-label="Salud de los enemigos">
          {MODOS_SALUD.map(([k, t, d]) => {
            const on = (estado.saludEnemigos || 'detalle') === k;
            return (
              <button key={k} role="radio" aria-checked={on} className={`zmw-opcion${on ? ' is-on' : ''}`} onClick={() => acc.cambiarEstado({ saludEnemigos: k })}>
                <b>{t}</b><small>{d}</small>
              </button>
            );
          })}
        </div>
      </section>
      )}

      {parte === 'combate' && (
      <section className="zmw-bloque" data-ico="reglas">
        <h3>Reglas del combate</h3>
        <Interruptor on={!estado.sinCobertura} onCambio={(v) => acc.cambiarEstado({ sinCobertura: !v })} titulo="Coberturas"
          texto="Muros, muebles y criaturas en medio dan +2 o +5 a la CA." />
        <Interruptor on={!!estado.flanqueo} onCambio={(v) => acc.cambiarEstado({ flanqueo: v })} titulo="Flanqueo (regla opcional)"
          texto="Dos aliados en lados opuestos de un enemigo atacan con ventaja." />
        <Interruptor on={!!estado.espalda} onCambio={(v) => acc.cambiarEstado({ espalda: v })} titulo="Ataques por la espalda"
          texto="Atacar a quien está concentrado en otro da ventaja. Se aplica desde la entrega de combate." />
        <Interruptor on={!!estado.fuegoAmigo} onCambio={(v) => acc.cambiarEstado({ fuegoAmigo: v })} titulo="Daño amigo"
          texto="Un ataque fallido a distancia puede dar al aliado que tapa. Se aplica desde la entrega de combate." />
      </section>
      )}

      {parte === 'mundo' && (
      <section className="zmw-bloque" data-ico="diagonal">
        <h3>Movimiento en diagonal</h3>
        <div className="zmw-seg" role="radiogroup" aria-label="Regla de diagonales">
          {DIAGONALES.map(([k, t]) => <button key={k} role="radio" aria-checked={!mezcla && diag === k} className={!mezcla && diag === k ? 'is-on' : ''} onClick={() => ponerNiveles({ diagonales: k })}>{t}</button>)}
        </div>
        <p className="zmesa-ayuda">{mezcla ? 'Cada piso tiene una regla distinta; elige una para todos.' : DIAGONALES.find(([k]) => k === diag)?.[2]}</p>
      </section>
      )}

      {parte === 'mundo' && (
      <section className="zmw-bloque" data-ico="hora">
        <h3>Luz y hora del día</h3>
        <p className="zmesa-ayuda">Elige la hora y listo: cada piso se ilumina solo según sea exterior, interior o cueva. Las antorchas, fogatas, faroles y velas del mapa iluminan alrededor.</p>
        <div className="zmw-chips">
          {HORAS.map((h) => <button key={h} className={estado.hora === h ? 'is-on' : ''} onClick={() => elegirHora(estado.hora === h ? '' : h)}>{h}</button>)}
        </div>
        <ul className="zmw-luz-estado">
          {niveles.map((nv) => {
            const luz = luzDe(nv, estado.hora);
            return <li key={nv.id}><b>{nv.nombre}</b><small className={`is-${luz}`}>{luz === 'noche' ? 'a oscuras' : luz === 'penumbra' ? 'en penumbra' : 'con luz'}{nv.oscuro != null ? ' · a mano' : ''}</small></li>;
          })}
        </ul>
        {niveles.length > 0 && (
          <details className="zmw-luz-mas" open={niveles.some((nv) => nv.oscuro != null)}>
            <summary>Un piso distinto a la hora (opcional)</summary>
            <p className="zmesa-ayuda">Solo si un lugar no sigue la hora: una taberna con las velas apagadas, una cueva con antorchas encendidas.</p>
            {niveles.map((nv) => {
              const exterior = esExteriorNv(nv);
              const opciones = [['auto', 'Según la hora'], ['luz', exterior ? 'Siempre de día' : 'Encendida'], ['osc', exterior ? 'Siempre de noche' : 'Apagada']];
              const actual = nv.oscuro === true ? 'osc' : nv.oscuro === false ? 'luz' : 'auto';
              return (
                <div key={nv.id} className="zmw-luz">
                  <span><b>{nv.nombre}</b></span>
                  <div className="zmw-seg">
                    {opciones.map(([k, t]) => <button key={k} className={actual === k ? 'is-on' : ''} onClick={() => ponerUno(nv.id, { oscuro: k === 'auto' ? undefined : k === 'osc' })}>{t}</button>)}
                  </div>
                </div>
              );
            })}
          </details>
        )}
        {!niveles.length && <p className="zmesa-ayuda">Todavía no hay mapa.</p>}
      </section>
      )}

      {parte === 'grupo' && <EncuentroAleatorio estado={estado} acc={acc} />}
      {parte === 'grupo' && <DiarioMisiones misiones={estado.misiones || []} acc={acc} />}
      {parte === 'grupo' && <MostrarNota pjs={participantes.filter((p) => p.tipo === 'pj')} acc={acc} />}
      {parte === 'grupo' && <>
      <section className="zmw-bloque" data-ico="descanso">
        <h3>Descansos</h3>
        <p className="zmesa-ayuda">Le llega al mazo de cada jugador conectado ({pjs.length}). En el corto, cada uno decide cuántos Dados de Golpe gasta (se le abre «Vida y defensa»). El largo recupera PG, espacios y usos.</p>
        <div className="zmw-fila">
          <button className="zmesa-btn" disabled={!pjs.length} onClick={() => acc.descansoGrupo('corto')}>Descanso corto</button>
          <button className="zmesa-btn is-oro" disabled={!pjs.length} onClick={() => confirmar('¿Descanso largo para todos los jugadores? Recuperan PG, espacios y usos.', { si: 'Descansar' }).then((ok) => ok && acc.descansoGrupo('largo'))}>Descanso largo</button>
        </div>
      </section>
      <section className="zmw-bloque" data-ico="alerta">
        <h3>Alerta</h3>
        <p className="zmesa-ayuda">Cuánto ruido hizo el grupo: sube sola al romper una ventana o disparar una trampa; súbela tú si fallan en Sigilo. Los jugadores la ven arriba.</p>
        <div className="zmw-alerta">
          {Array.from({ length: 5 }, (_, i) => (
            <button key={i} className={i < (estado.alerta || 0) ? 'is-on' : ''} onClick={() => acc.alerta(i + 1 === estado.alerta ? i : i + 1)} aria-label={`Alerta ${i + 1}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" /></svg>
            </button>
          ))}
          <button className="zmesa-btn is-tenue" onClick={() => acc.alerta(0)}>Calmar</button>
        </div>
        {(estado.alerta || 0) >= 5 && <p className="zmesa-ayuda is-peligro">¡Alerta máxima! Llegan los guardias: es buen momento para empezar un combate.</p>}
      </section>
      </>}

      {parte === 'tiradas' && <>
      <section className="zmw-bloque" data-ico="pedir">
        <h3>Pedir una tirada</h3>
        <p className="zmesa-ayuda">A quién:</p>
        <div className="zmw-chips">
          <button className={!quienes.length ? 'is-on' : ''} onClick={() => setQuienes([])}>Todos</button>
          {pjs.map((p) => <button key={p.id} className={quienes.includes(p.id) ? 'is-on' : ''} onClick={() => setQuienes((l) => (l.includes(p.id) ? l.filter((x) => x !== p.id) : [...l, p.id]))}>{String(p.datos?.nombre || '').split(' ')[0]}</button>)}
        </div>
        <div className="zmw-prueba">
          <select value={prueba.que} onChange={(e) => setPrueba({ ...prueba, que: e.target.value })} aria-label="Qué tirada pides">
            <optgroup label="Habilidades">{HABILIDADES.map((h) => <option key={h} value={`h:${h}`}>{h}</option>)}</optgroup>
            <optgroup label="Salvaciones">{SALVACIONES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</optgroup>
          </select>
          <label>CD <input type="number" value={prueba.cd} onChange={(e) => setPrueba({ ...prueba, cd: Number(e.target.value) || 10 })} /></label>
          <label className="zmesa-check"><input type="checkbox" checked={prueba.oculta} onChange={(e) => setPrueba({ ...prueba, oculta: e.target.checked })} /> CD oculta</label>
          <label className="zmesa-check" title="El grupo pasa si la mitad o más la supera"><input type="checkbox" checked={!!prueba.grupal} onChange={(e) => setPrueba({ ...prueba, grupal: e.target.checked })} /> Grupal</label>
          {esSalv && mias.length > 0 && <label className="zmesa-check" title="La app tira la salvación de tus criaturas con su bonificador"><input type="checkbox" checked={conMias} onChange={(e) => setConMias(e.target.checked)} /> Y mis criaturas ({mias.length})</label>}
          <button className="zmesa-btn is-oro" disabled={!pjs.length && !(esSalv && conMias && mias.length)} onClick={() => { const l = [...(quienes.length ? pjs.filter((p) => quienes.includes(p.id)) : pjs), ...(esSalv && conMias ? mias : [])]; acc.pedirGrupal(prueba, l, { grupo: !!prueba.grupal }); }}>{prueba.grupal ? 'Pedir tirada grupal' : 'Pedir tirada'}{quienes.length ? ` (${quienes.length})` : ' a todos'}</button>
        </div>
        <p className="zmesa-ayuda">A cada uno se le abre su tirada con su bonificador. Te sale una tarjeta con quién pasa y quién falla a medida que tiran (tus criaturas, al instante). Grupal: además, si el grupo lo logra (la mitad o más).</p>
      </section>
      </>}
    </div>
  );
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\FocoDM.jsx
// Lo que el DM ve y hace con los elegidos, en el bloque de abajo del mapa: la ficha completa (PG, CA, velocidad,
// iniciativa, VD, estados y ataques), los ataques con un clic contra el objetivo que elija, daño y curación,
// estados, pruebas para los jugadores y quitar u ocultar.
import { useEffect, useState } from 'react';
import CartaMesa, { estadosDe } from './CartaMesa';
import { confirmar } from './dialogoMesa';
import { CONDICIONES } from '../dnd/reglas/condiciones';
import { OPCIONES_DURACION, CARACTERISTICAS as CARS_DUR, textoDuracion } from './duraciones';
import { tirarDados, tirarD20, hostiles, fuera } from './reglasMesa';
import FichaMonstruo from './FichaMonstruo';
import Retrato from './retrato';
import { esGuarida, INICIATIVA_GUARIDA } from './guarida';

// El bestiario SRD se descarga una sola vez, cuando hace falta ver una ficha
let srdCache = null;
// La ficha completa de un NPC: su bloque propio o la del SRD
export const fichaDeSecreto = (secreto, srd) => secreto?.bloque || (secreto?.srd && srd ? srd.SRD_MONSTRUOS.find((x) => x.id === secreto.srd) : null);
export const cargarSrd = () => (srdCache ? Promise.resolve(srdCache) : import('./srdMonstruos').then((m) => { srdCache = m; return m; }));

const HABILIDADES = ['Acrobacias', 'Arcanos', 'Atletismo', 'Engaño', 'Historia', 'Interpretación', 'Intimidación', 'Investigación', 'Juego de Manos', 'Medicina', 'Naturaleza', 'Percepción', 'Perspicacia', 'Persuasión', 'Religión', 'Sigilo', 'Supervivencia', 'Trato con Animales'];
const CARACTERISTICAS = [['FUE', 'Fuerza'], ['DES', 'Destreza'], ['CON', 'Constitución'], ['INT', 'Inteligencia'], ['SAB', 'Sabiduría'], ['CAR', 'Carisma']];
const firma = (n) => (Number(n) >= 0 ? `+${Number(n)}` : `${Number(n)}`);

// «Cimitarra +3 · 1d6+1» (genéricos y bestiario propio) → ataque con un clic
const A_DISTANCIA = /rayo|arco|ballesta|honda|jabalina|dardo|flecha|bolt|bow/i;
export function ataquesDeTexto(atq) {
  const m = /^(.+?)\s*([+-]\d+)\s*·\s*(\d+d\d+(?:\s*[+-]\s*\d+)?)(.*)$/.exec(String(atq || '').trim());
  if (!m) return [];
  const lejos = A_DISTANCIA.test(m[1]);
  const veces = /×\s*(\d)/.exec(m[4])?.[1];
  const nota = m[4].replace(/\(×\s*\d\)/, '').replace(/^[\s,]+/, '').trim();
  return [[m[1].trim(), Number(m[2]), m[3].replace(/\s/g, ''), [veces ? `(×${veces})` : '', nota].filter(Boolean).join(' '), 5, lejos ? 80 : 0, lejos ? 320 : 0, '']];
}

// Números de juego de cualquiera: los NPD desde su secreto, los PJ desde lo que publica su mazo
export function numerosDe(p, secreto) {
  if (p.tipo === 'pj') {
    const d = p.datos || {};
    return { pg: d.pg ?? d.pgMax ?? 0, pgMax: d.pgMax || 0, temp: d.temp || 0, ca: d.ca || 10, vel: d.velocidad || 30, vuelo: 0, ini: d.iniMod || 0, ataques: [] };
  }
  const s = secreto || {};
  return { pg: s.pg ?? 0, pgMax: s.pgMax || 0, temp: 0, ca: s.ca || 10, vel: s.vel || 30, vuelo: p.datos?.vuelo || 0, ini: s.iniMod || 0, ataques: s.ataques?.length ? s.ataques : ataquesDeTexto(s.atq), atq: s.atq || '', notas: s.notas || '' };
}

// Ataque en área de un monstruo (aliento, explosión, onda): lo que se pueda leer de su texto sirve de punto de partida
const FORMAS = [['cono', 'Cono'], ['linea', 'Línea'], ['esfera', 'Esfera (radio)'], ['cubo', 'Cubo'], ['aura', 'A su alrededor']];
export function areaDeTexto(texto) {
  const t = String(texto || '');
  const forma = /cono|cone/i.test(t) ? 'cono' : /l[ií]nea|line/i.test(t) ? 'linea' : /cubo|cube/i.test(t) ? 'cubo' : /radio|esfera|sphere|radius/i.test(t) ? 'esfera' : 'cono';
  const pies = Number(/(\d+)\s*(?:pies|ft|feet)/i.exec(t)?.[1]) || 15;
  const salv = /\b(FUE|DES|CON|INT|SAB|CAR|STR|DEX|WIS|CHA)\b/i.exec(t)?.[1]?.toUpperCase();
  const car = { STR: 'FUE', DEX: 'DES', WIS: 'SAB', CHA: 'CAR' }[salv] || salv || 'DES';
  const cd = Number(/(?:CD|DC)\s*(\d+)/i.exec(t)?.[1]) || 13;
  const dano = /(\d+d\d+(?:\s*[+-]\s*\d+)?)/.exec(t.replace(/^[^·]*·/, ''))?.[1] || '4d6';
  const tipo = /(fuego|frío|ácido|veneno|relámpago|trueno|necrótico|radiante|fire|cold|acid|poison|lightning|thunder)/i.exec(t)?.[1] || '';
  return { nombre: /aliento|breath/i.test(t) ? 'Aliento' : 'Ataque en área', forma, pies, alcance: 0, car, cd, dano, tipo };
}
function AreaMonstruo({ p, n, acc }) {
  const [f, setF] = useState(() => areaDeTexto(`${n.atq || ''} ${n.notas || ''}`));
  const cambiar = (k, v) => setF((x) => ({ ...x, [k]: v }));
  const casillas = Math.max(1, Math.round((Number(f.pies) || 5) / 5));
  const apuntar = () => acc.apuntarAreaDm(p, {
    carta: f.nombre || 'Ataque en área', dano: f.dano, tipoDano: f.tipo, salv: `salv. ${f.car} CD ${f.cd}`, cd: Number(f.cd) || 13, mitad: true,
    area: { forma: f.forma, pies: Number(f.pies) || 5, casillas, alcance: Number(f.alcance) > 0 ? { tipo: 'distancia', pies: Number(f.alcance), casillas: Math.round(Number(f.alcance) / 5) } : { tipo: 'personal', pies: 0, casillas: 0 } },
  });
  return (
    <details className="zfd-area">
      <summary>Ataque en área (aliento, explosión…)</summary>
      <div className="zfd-area-form">
        <label>Nombre<input value={f.nombre} onChange={(e) => cambiar('nombre', e.target.value)} /></label>
        <label>Forma<select value={f.forma} onChange={(e) => cambiar('forma', e.target.value)}>{FORMAS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        <label>{f.forma === 'esfera' || f.forma === 'aura' ? 'Radio' : f.forma === 'cubo' ? 'Lado' : 'Largo'} (pies)<input type="number" step="5" min="5" value={f.pies} onChange={(e) => cambiar('pies', e.target.value)} /></label>
        <label>Alcance (0 = sale de él)<input type="number" step="5" min="0" value={f.alcance} onChange={(e) => cambiar('alcance', e.target.value)} /></label>
        <label>Salvación<select value={f.car} onChange={(e) => cambiar('car', e.target.value)}>{CARACTERISTICAS.map(([k]) => <option key={k}>{k}</option>)}</select></label>
        <label>CD<input type="number" value={f.cd} onChange={(e) => cambiar('cd', e.target.value)} /></label>
        <label>Daño<input value={f.dano} onChange={(e) => cambiar('dano', e.target.value)} /></label>
        <label>Tipo<input value={f.tipo} placeholder="fuego" onChange={(e) => cambiar('tipo', e.target.value)} /></label>
      </div>
      <button className="zmesa-btn is-rojo" onClick={apuntar}>Apuntar en el mapa</button>
      <p className="zmesa-ayuda">Todos ven el área mientras la apuntas. Al lanzarla se tira el daño y te sale la tarjeta para resolver las salvaciones de cada uno (mitad si la superan).</p>
    </details>
  );
}

function Ficha({ p, secreto, participantes, acc, coberturaDe, distanciaDe, combate }) {
  const n = numerosDe(p, secreto);
  // Ficha completa: la propia (criatura creada o variante) o la del SRD
  const [srd, setSrd] = useState(srdCache);
  useEffect(() => { if (secreto?.srd && !srd) cargarSrd().then(setSrd); }, [secreto?.srd]); // eslint-disable-line react-hooks/exhaustive-deps
  const ficha = secreto?.bloque || (secreto?.srd && srd ? srd.SRD_MONSTRUOS.find((x) => x.id === secreto.srd) : null);
  const pct = n.pgMax ? Math.max(0, Math.min(100, (n.pg / n.pgMax) * 100)) : 0;
  const vd = /VD ([\d/]+)/.exec(p.datos?.sub || '')?.[1];
  const [editar, setEditar] = useState(false);
  const [num, setNum] = useState({ pg: n.pg, pgMax: n.pgMax, ca: n.ca });
  useEffect(() => { if (!editar) setNum({ pg: n.pg, pgMax: n.pgMax, ca: n.ca }); }, [n.pg, n.pgMax, n.ca, editar]);
  // Objetivos posibles para sus ataques: los de enfrente que siguen en pie, el más cercano primero
  const objetivos = participantes.filter((o) => o.id !== p.id && hostiles(p.lado, o.lado) && !fuera(o))
    .map((o) => ({ o, d: distanciaDe(p, o) })).sort((a, b) => (a.d ?? 999) - (b.d ?? 999));
  const [obj, setObj] = useState('');
  const objetivo = objetivos.find((x) => x.o.id === obj)?.o || objetivos[0]?.o || null;
  const cob = objetivo && coberturaDe ? coberturaDe(p, objetivo) : null;
  const atacarCon = (a) => {
    if (!objetivo) return;
    const d20 = tirarD20();
    const critico = d20.usado === 20;
    const dano = tirarDados(a[2], critico);
    acc.atacar({ total: d20.usado + Number(a[1]), dano: dano.total, critico, pifia: d20.usado === 1, de: `${p.datos?.nombre} (${a[0]})`, deId: p.id }, [objetivo]);
  };
  const dObj = objetivo ? distanciaDe(p, objetivo) : null;
  return (
    <div className="zfd-ficha">
      <div className="zfd-bloque">
      <h4>Datos</h4>
      <div className="zfd-numeros">
        <div className="zfd-pg">
          <small>Puntos de golpe</small>
          {!editar ? <b>{n.pg}<i> / {n.pgMax}</i>{n.temp ? <em> +{n.temp} temp.</em> : null}</b> : (
            <span className="zfd-editar">
              <input type="number" value={num.pg} onChange={(e) => setNum({ ...num, pg: e.target.value })} aria-label="PG actuales" /> /
              <input type="number" value={num.pgMax} onChange={(e) => setNum({ ...num, pgMax: e.target.value })} aria-label="PG máximos" />
            </span>
          )}
          <span className="zfd-barra"><span style={{ width: `${pct}%`, background: pct > 50 ? '#65a30d' : pct > 25 ? '#d97706' : '#dc2626' }} /></span>
        </div>
        <div className="zfd-ca" title="Clase de armadura">
          <svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20 2 37 8v14c0 11-7 18-17 22C10 40 3 33 3 22V8z" fill="#2a1d3d" stroke="#e8c468" strokeWidth="2" /></svg>
          {!editar ? <b>{n.ca}</b> : <input type="number" value={num.ca} onChange={(e) => setNum({ ...num, ca: e.target.value })} aria-label="CA" />}
          <small>CA</small>
        </div>
        <dl className="zfd-datos">
          <div><dt>Velocidad</dt><dd>{n.vel} pies{n.vuelo ? ` · vuela ${n.vuelo}` : ''}</dd></div>
          <div><dt>Iniciativa</dt><dd>{firma(n.ini)}</dd></div>
          {vd && <div><dt>Desafío</dt><dd>VD {vd}</dd></div>}
          {p.datos?.alcance > 5 && <div><dt>Alcance</dt><dd>{p.datos.alcance} pies</dd></div>}
        </dl>
        {p.tipo === 'npd' && (
          !editar ? <button className="zmt-mini" onClick={() => setEditar(true)}>Corregir números</button> : (
            <span className="zmt-fila">
              <button className="zmt-mini is-on" onClick={() => { acc.editarSecreto(p, { pg: Math.max(0, Number(num.pg) || 0), pgMax: Math.max(1, Number(num.pgMax) || 1), ca: Number(num.ca) || 10 }); setEditar(false); }}>Guardar</button>
              <button className="zmt-mini" onClick={() => setEditar(false)}>Cancelar</button>
            </span>
          )
        )}
      </div>
      </div>
      {estadosDe(p.datos).length > 0 && <p className="zfd-estados">{estadosDe(p.datos).map((e) => <span key={e.k} className={`is-${e.tono}`} style={{ '--c': e.color }}>{e.t}</span>)}</p>}
      {p.tipo === 'npd' && ficha && (
        <div className="zfd-ataques">
          <div className="zfd-ataques-cab">
            <small>Ficha · {combate ? 'un clic tira el d20 y el daño' : 'acciones del libro'}</small>
            {objetivos.length > 0 && (
              <label>contra
                <select value={objetivo?.id || ''} onChange={(e) => setObj(e.target.value)} aria-label="Objetivo">
                  {objetivos.map(({ o, d }) => <option key={o.id} value={o.id}>{o.datos?.nombre}{d != null ? ` · ${d} pies` : ''}</option>)}
                </select>
              </label>
            )}
          </div>
          <FichaMonstruo p={p} ficha={ficha} objetivo={objetivo} acc={acc} onAtacar={atacarCon} dObj={dObj} usosMesa={acc.usosDe?.(p.id)} onUsos={acc.usosDe ? (f) => acc.cambiarUsos(p.id, f) : null} />
          {cob && <p className="zmesa-ayuda">{objetivo.datos?.nombre} tiene {cob.texto}{cob.ca ? ` (+${cob.ca} CA, se suma sola)` : ': no se le puede atacar'} por {cob.por}.</p>}
        </div>
      )}
      {p.tipo === 'npd' && !ficha && (n.ataques.length > 0 || n.atq) && (
        <div className="zfd-ataques">
          <div className="zfd-ataques-cab">
            <small>Ataques {combate ? '· un clic tira el d20 y el daño' : ''}</small>
            {objetivos.length > 0 && (
              <label>contra
                <select value={objetivo?.id || ''} onChange={(e) => setObj(e.target.value)} aria-label="Objetivo del ataque">
                  {objetivos.map(({ o, d }) => <option key={o.id} value={o.id}>{o.datos?.nombre}{d != null ? ` · ${d} pies` : ''}</option>)}
                </select>
              </label>
            )}
          </div>
          {n.ataques.length ? (
            <ul>
              {n.ataques.map((a) => {
                const alcance = Number(a[5]) ? `${a[5]}${a[6] ? `/${a[6]}` : ''} pies` : `${Number(a[4]) || 5} pies`;
                const lejos = dObj != null && (Number(a[5]) ? dObj > (Number(a[6]) || Number(a[5])) : dObj > (Number(a[4]) || 5));
                return (
                  <li key={a[0]}>
                    <span><b>{a[0]}</b> {firma(a[1])} · {a[2]} {a[3]}{a[7] ? ` + ${a[7]}` : ''} <i>{alcance}</i></span>
                    <button className="zmesa-btn is-rojo" disabled={!objetivo} title={lejos ? 'El objetivo está fuera de su alcance' : ''} onClick={() => atacarCon(a)}>{lejos ? 'Atacar (no llega)' : 'Atacar'}</button>
                  </li>
                );
              })}
            </ul>
          ) : <p className="zmesa-ayuda">{n.atq}</p>}
          {cob && <p className="zmesa-ayuda">{objetivo.datos?.nombre} tiene {cob.texto}{cob.ca ? ` (+${cob.ca} CA, se suma sola)` : ': no se le puede atacar'} por {cob.por}.</p>}
          {!objetivos.length && <p className="zmesa-ayuda">No hay a quién atacar: nadie del otro bando sigue en pie.</p>}
        </div>
      )}
      {p.tipo === 'npd' && acc.apuntarAreaDm && <AreaMonstruo p={p} n={n} acc={acc} />}
      {n.notas && <p className="zmesa-ayuda">{n.notas}</p>}
    </div>
  );
}

// Íconos de las acciones del DM sobre los elegidos
const IC = {
  vida: 'M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z',
  estado: 'M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2l.9-5.5-4-3.9 5.5-.8z',
  tirada: 'M12 2l9 5v10l-9 5-9-5V7zM12 2v20M3 7l18 10M21 7L3 17',
  ataque: 'M4 20l6-6M14 4l6 6-9 9-6-6zM14 10l-4 4',
  mas: 'M5 12h.01M12 12h.01M19 12h.01',
};
const Ic = ({ d }) => <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;

// La guarida no es una criatura: no tiene PG, CA ni velocidad. Su ficha muestra qué puede hacer el lugar y
// cuándo juega; sus acciones se eligen en su turno (la tarjeta «¿Qué hace la guarida?»).
function FichaGuarida({ p, guarida, acc, enTurno }) {
  const acciones = guarida?.acciones || [];
  return (
    <div className="zfd zfd-guarida">
      <div className="zfd-cab">
        <span className="zfd-guarida-ico"><Retrato datos={p.datos} iconoClase="zmesa-unidad-ico" /></span>
        <div className="zfd-cuerpo">
          <small className="zfd-lado lado-neutral">El lugar · iniciativa {INICIATIVA_GUARIDA}</small>
          <h3>{p.datos?.nombre || 'Guarida'}</h3>
          <span className="zfd-sub">{enTurno ? 'Es su turno: elige qué hace en la tarjeta de la guarida.' : 'Una vez por ronda, en su turno (pierde los empates), hace una de estas cosas.'}</span>
        </div>
      </div>
      {acciones.length
        ? <ul className="zfd-guarida-lista">{acciones.map((a) => <li key={a.n}><b>{a.n}</b>{a.t ? <span>{a.t}</span> : null}</li>)}</ul>
        : <p className="zmesa-ayuda">Todavía no tiene acciones.</p>}
      <p className="zmesa-ayuda">Sus acciones se cambian en Combate → «En este lugar, el lugar también pelea». Si una pide salvación (por ejemplo «DES CD 15 o caen derribados»), la mesa la pide y tira por tus criaturas.</p>
      <div className="zmt-fila">
        <button className="zmesa-btn is-tenue" onClick={() => confirmar('¿Sacar la guarida de la iniciativa? El lugar deja de actuar en este combate.', { si: 'Sacarla' }).then((ok) => ok && acc.ponerGuarida?.({ ...(guarida || {}), activa: false }))}>Sacar de la iniciativa</button>
      </div>
    </div>
  );
}

export default function FocoDM({ elegidos, participantes, secretos, acc, coberturaDe, distanciaDe, combate, flanqueados, duraciones = [], guarida = null, turnoId = null }) {
  if (elegidos.length === 1 && esGuarida(elegidos[0])) return <FichaGuarida p={elegidos[0]} guarida={guarida} acc={acc} enTurno={turnoId === elegidos[0].id} />;
  return <FocoDMCriaturas elegidos={elegidos.filter((p) => !esGuarida(p))} participantes={participantes} secretos={secretos} acc={acc} coberturaDe={coberturaDe} distanciaDe={distanciaDe} combate={combate} flanqueados={flanqueados} duraciones={duraciones} />;
}

function FocoDMCriaturas({ elegidos, participantes, secretos, acc, coberturaDe, distanciaDe, combate, flanqueados, duraciones = [] }) {
  // Duración del estado que se va a poner (y su salvación al final de cada turno)
  const [dur, setDur] = useState('');
  const [salvCar, setSalvCar] = useState('');
  const [salvCd, setSalvCd] = useState('13');
  const [abierto, setAbierto] = useState(null); // vida · estado · tirada · ataque · mas
  const [cuanto, setCuanto] = useState('5');
  const [prueba, setPrueba] = useState({ que: 'h:Percepción', cd: '15', oculta: true, libre: '' });
  const [manual, setManual] = useState({ de: '', total: '15', dano: '6' });
  const cant = Math.max(1, Math.floor(Number(cuanto) || 1));
  const uno = elegidos.length === 1 ? elegidos[0] : null;
  const npds = elegidos.filter((p) => p.tipo === 'npd');
  const pjs = elegidos.filter((p) => p.tipo === 'pj');
  const atacanteManual = participantes.find((p) => p.id === manual.de) || null;
  const condsDe = new Set(elegidos.flatMap((p) => p.datos?.condiciones || []));
  // Neutrales fuera de combate (la posadera, un mercader): sin «Ataque manual», que solo estorba
  const soloNeutrales = elegidos.length > 0 && elegidos.every((p) => p.lado === 'neutral') && !combate;
  const chips = [['vida', 'Daño o cura', IC.vida], ['estado', 'Estados', IC.estado], ...(pjs.length ? [['tirada', 'Pedir tirada', IC.tirada]] : []), ...(soloNeutrales ? [] : [['ataque', 'Ataque manual', IC.ataque]]), ['mas', 'Ocultar o quitar', IC.mas]];
  return (
    <div className="zfd">
      {uno ? (
        <>
          <div className="zfd-cab">
            <CartaMesa p={uno} secreto={secretos[uno.id]} verNumeros yo={false} flanqueado={flanqueados?.has(uno.id)} />
            <div className="zfd-cuerpo">
              <small className={`zfd-lado lado-${uno.lado}`}>{uno.lado === 'grupo' ? (uno.tipo === 'pj' ? 'Jugador' : 'Aliado del grupo') : uno.lado === 'neutral' ? 'Neutral' : 'Enemigo'}{uno.oculto ? ' · oculto a los jugadores' : ''}{uno.datos?.prueba ? ' · de prueba' : ''}</small>
              <h3>{uno.datos?.nombre}</h3>
              <span className="zfd-sub">{uno.datos?.sub}</span>
            </div>
          </div>
          <Ficha key={uno.id} p={uno} secreto={secretos[uno.id]} participantes={participantes} acc={acc} coberturaDe={coberturaDe} distanciaDe={distanciaDe} combate={combate} />
        </>
      ) : (
        <div className="zfd-varios">
          <small>{elegidos.length} elegidos</small>
          {elegidos.map((p) => { const n = numerosDe(p, secretos[p.id]); return <span key={p.id}>{p.datos?.nombre} <i>{n.pg}/{n.pgMax} · CA {n.ca}</i></span>; })}
        </div>
      )}

      <div className="zfd-chips" role="tablist" aria-label="Acciones sobre los elegidos">
        {chips.map(([k, t, d]) => (
          <button key={k} role="tab" aria-selected={abierto === k} className={`zfd-chip${abierto === k ? ' is-on' : ''}`} onClick={() => setAbierto(abierto === k ? null : k)}><Ic d={d} /><span>{t}</span></button>
        ))}
      </div>

      {abierto === 'vida' && (
        <div className="zfd-caja">
          <div className="zfd-pasos" role="group" aria-label="Cantidad rápida">
            {[1, 2, 5, 10, 20].map((n) => <button key={n} className={`zfd-paso${cant === n ? ' is-on' : ''}`} onClick={() => setCuanto(String(n))}>{n}</button>)}
            <input type="number" min="1" inputMode="numeric" value={cuanto} onChange={(e) => setCuanto(e.target.value)} aria-label="Cantidad" />
          </div>
          <div className="zmt-fila">
            <button className="zmesa-btn is-rojo" onClick={() => acc.aplicar({ dano: cant }, elegidos)}>− {cant} de daño</button>
            <button className="zmesa-btn is-verde" onClick={() => acc.aplicar({ cura: cant }, elegidos)}>+ {cant} PG</button>
          </div>
          {pjs.length > 0 && <p className="zmesa-ayuda">Al jugador le llega en su mazo (resistencias, PG temporales y concentración se calculan allá).</p>}
          {pjs.length > 0 && acc.darInspiracion && <button className="zmesa-btn is-oro" onClick={() => acc.darInspiracion(pjs)}>Dar Inspiración Heroica{pjs.length > 1 ? ` (${pjs.length})` : ''}</button>}
        </div>
      )}

      {abierto === 'estado' && (
        <div className="zfd-caja">
          <p className="zmesa-ayuda">Elige cuánto dura y toca un estado para ponerlo (o tócalo de nuevo para quitarlo).</p>
          <div className="zfd-dur" role="group" aria-label="Duración">
            {OPCIONES_DURACION.map((o) => <button key={o.k} className={`zmesa-chip${dur === o.k ? ' is-on' : ''}`} aria-pressed={dur === o.k} onClick={() => setDur(o.k)}>{o.t}</button>)}
          </div>
          <div className="zfd-dur-salv">
            <label>Salvación al final de cada turno
              <select value={salvCar} onChange={(e) => setSalvCar(e.target.value)}><option value="">ninguna</option>{CARS_DUR.map((c) => <option key={c} value={c}>{c}</option>)}</select>
            </label>
            {salvCar && <label>CD<input type="number" min="1" max="30" value={salvCd} onChange={(e) => setSalvCd(e.target.value)} /></label>}
          </div>
          <div className="zfd-estados-grid">
            {CONDICIONES.map((c) => {
              const on = condsDe.has(c.id);
              return <button key={c.id} className={`zfd-estado${on ? ' is-on' : ''}`} onClick={() => acc.aplicar({ cond: { id: c.id, on: !on }, ...(on ? {} : { dur: { opcion: dur, salv: salvCar ? { car: salvCar, cd: Number(salvCd) || 13 } : null } }) }, elegidos)} title={c.nombre}>{c.nombre}</button>;
            })}
          </div>
          {(() => {
            const ids = new Set(elegidos.map((p) => p.id));
            const activas = duraciones.filter((d) => ids.has(d.obj));
            if (!activas.length) return null;
            const nombre = (id) => participantes.find((p) => p.id === id)?.datos?.nombre || '';
            return (
              <ul className="zfd-dur-lista">
                {activas.map((d) => <li key={d.id}><b>{elegidos.length > 1 ? `${nombre(d.obj)} · ` : ''}{CONDICIONES.find((c) => c.id === d.cond)?.nombre || d.cond}</b> <small>{textoDuracion(d, nombre)}</small></li>)}
              </ul>
            );
          })()}
        </div>
      )}

      {abierto === 'tirada' && pjs.length > 0 && (
        <div className="zfd-caja">
          <div className="zfd-pasos" role="group" aria-label="Tipo de tirada">
            {[['h:Percepción', 'Habilidad'], ['s:DES', 'Salvación'], ['c:FUE', 'Característica'], ['l:', 'Libre']].map(([v, t]) => (
              <button key={t} className={`zfd-paso${prueba.que[0] === v[0] ? ' is-on' : ''}`} onClick={() => setPrueba({ ...prueba, que: v })}>{t}</button>
            ))}
          </div>
          <div className="zmt-fila">
            {prueba.que[0] === 'l' ? (
              <input value={prueba.libre} onChange={(e) => setPrueba({ ...prueba, libre: e.target.value })} placeholder="Qué tira (p. ej. «Suerte», «Aguantar la respiración»)" aria-label="Tirada libre" />
            ) : (
              <select value={prueba.que} onChange={(e) => setPrueba({ ...prueba, que: e.target.value })} aria-label="Qué tirada pedir">
                {prueba.que[0] === 'h' && HABILIDADES.map((h) => <option key={h} value={`h:${h}`}>{h}</option>)}
                {prueba.que[0] === 's' && CARACTERISTICAS.map(([k, nn]) => <option key={k} value={`s:${k}`}>Salvación de {nn}</option>)}
                {prueba.que[0] === 'c' && CARACTERISTICAS.map(([k, nn]) => <option key={k} value={`c:${k}`}>Prueba de {nn}</option>)}
              </select>
            )}
            <label className="zmesa-num">CD<input type="number" value={prueba.cd} onChange={(e) => setPrueba({ ...prueba, cd: e.target.value })} /></label>
            <label className="zmesa-check"><input type="checkbox" checked={prueba.oculta} onChange={(e) => setPrueba({ ...prueba, oculta: e.target.checked })} /> CD oculta</label>
          </div>
          <button className="zmesa-btn is-oro" onClick={() => acc.pedirGrupal({ que: prueba.que[0] === 'l' ? `l:${prueba.libre.trim() || 'Tirada libre'}` : prueba.que, cd: Number(prueba.cd) || 10, oculta: prueba.oculta }, pjs, { grupo: false })}>
            Pedir a {pjs.length === 1 ? pjs[0].datos?.nombre : `${pjs.length} jugadores`}
          </button>
        </div>
      )}

      {abierto === 'ataque' && (
        <div className="zfd-caja">
          <div className="zmt-fila">
            <select value={manual.de} onChange={(e) => setManual({ ...manual, de: e.target.value })} aria-label="Quién ataca">
              <option value="">Atacante…</option>
              {participantes.filter((p) => !elegidos.includes(p)).map((p) => <option key={p.id} value={p.id}>{p.datos?.nombre}</option>)}
            </select>
            <label className="zmesa-num">Total<input type="number" value={manual.total} onChange={(e) => setManual({ ...manual, total: e.target.value })} /></label>
            <label className="zmesa-num">Daño<input type="number" min="0" value={manual.dano} onChange={(e) => setManual({ ...manual, dano: e.target.value })} /></label>
          </div>
          <button className="zmesa-btn is-rojo" onClick={() => acc.atacar({ total: Number(manual.total) || 0, dano: Math.max(0, Number(manual.dano) || 0), de: atacanteManual?.datos?.nombre || '', deId: atacanteManual?.id }, elegidos)}>Atacar a {uno ? uno.datos?.nombre : 'los elegidos'}</button>
          <p className="zmesa-ayuda">Para tiradas tuyas con dados reales. Se compara con la CA más la cobertura; al jugador le llega y decide (por ejemplo, lanzar Escudo).</p>
        </div>
      )}

      {abierto === 'mas' && (
        <div className="zfd-caja zmt-fila">
          {npds.length > 0 && <button className="zmesa-btn" onClick={() => acc.ocultar(npds, !npds[0].oculto)}>{npds[0].oculto ? 'Mostrar a los jugadores' : 'Ocultar a los jugadores'}</button>}
          {uno?.grupo && <button className="zmesa-btn" onClick={() => acc.elegirGrupo(uno)}>Elegir todo el grupo</button>}
          {elegidos.some((p) => p.pos?.tn) && <button className="zmesa-btn" onClick={() => acc.sacarDelMapa(elegidos)}>Sacar del mapa</button>}
          {npds.length > 0 && <button className="zmesa-btn is-tenue" onClick={() => confirmar(`¿Quitar de la mesa a ${npds.map((p) => p.datos?.nombre).join(', ')}?`, { si: 'Quitar', peligro: true }).then((ok) => ok && acc.quitar(npds))}>Quitar de la mesa</button>}
          {pjs.length > 0 && <button className="zmesa-btn is-tenue" onClick={() => confirmar(`¿Expulsar a ${pjs.map((p) => p.datos?.nombre).join(', ')}? No podrá volver a entrar a esta mesa con el código.`, { si: 'Expulsar', peligro: true }).then((ok) => ok && acc.expulsar(pjs))}>Expulsar jugador</button>}
        </div>
      )}
    </div>
  );
}
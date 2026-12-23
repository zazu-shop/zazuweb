// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\PanelDM.jsx
// Herramientas del DM en la columna derecha: escena e iniciativa, quién está en la escena (en círculos, por nivel),
// poner NPD o monstruos (se abre cuando hace falta), personajes de prueba, zonas (solo en esa vista y fuera de
// combate), tiradas ocultas y notas. Lo que se hace con los elegidos va abajo del mapa (FocoDM).
import { useEffect, useState } from 'react';
import { ICONOS, fichaDe } from './npdGenericos';
import CrearCriatura from './CrearCriatura';
import Retrato from './retrato';
import ModoPrueba from './ModoPrueba';
import Bestiario from './Bestiario';
import { confirmar } from './dialogoMesa';
import { entranAlCombate, fueraDelCombate } from './reglasMesa';
// Bestiario propio del DM: criaturas que crea o importa (en su cuenta, con copia en el navegador)
import { leerLocal as leerBestiario, leerExtraLocal, traerBestiario, guardarBestiario as guardarEnCuenta } from './bestiarioCuenta';
import { leerAcciones, textoAcciones, INICIATIVA_GUARIDA } from './guarida';
import { MONEDAS_BOTIN, repartirBotin, textoBotin } from './botin';

// Acepta { n, t, ca, pg, vel, vuelo, ini, atq, i } o nombres largos (nombre, tipo, pv…)
const normalizar = (x) => ({
  id: `b-${(x.id || x.n || x.nombre || 'criatura').toString().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  n: String(x.n || x.nombre || 'Criatura').slice(0, 40), t: String(x.t || x.tipo || '').slice(0, 60),
  ca: Number(x.ca) || 10, pg: Number(x.pg || x.pv) || 1, vel: Number(x.vel || x.velocidad) || 30, vuelo: Number(x.vuelo) || 0,
  ini: Number(x.ini || x.iniciativa) || 0, atq: String(x.atq || x.ataque || '').slice(0, 120), i: ICONOS[x.i || x.icono] ? (x.i || x.icono) : 'humanoide',
  // La ficha completa (si la tiene) y el formulario con que se creó, para poder editarla
  ...fichaDe(x), ...(Array.isArray(x.a) ? { a: x.a } : {}), ...(x.noCombatiente ? { noCombatiente: true } : {}), ...(x.nota ? { nota: String(x.nota) } : {}), ...(x.formulario ? { formulario: x.formulario } : {}),
  n: String(x.n || x.nombre || 'Criatura').slice(0, 40), ca: Number(x.ca) || 10, pg: Number(x.pg || x.pv) || 1, g: 'Tu bestiario',
});
const VACIA = { n: '', t: 'Mediano · humanoide', ca: 12, pg: 10, vel: 30, vuelo: 0, ini: 0, atq: '', i: 'humanoide' };

// Acciones de la guarida de la escena: se escriben una por línea («Nombre: qué hace»)
function Guarida({ estado, acc }) {
  const g = estado.guarida || {};
  const [txt, setTxt] = useState(() => textoAcciones(g.acciones));
  const [nombre, setNombre] = useState(g.nombre || '');
  const guardar = (patch) => acc.ponerGuarida({ activa: !!g.activa, nombre, acciones: leerAcciones(txt), ...patch });
  return (
    <details className="zmesa-dm-caja zmesa-guarida" data-ico="escena" open={!!g.activa}>
      <summary>El lugar también pelea (guarida){g.activa ? ` · actúa en el turno ${INICIATIVA_GUARIDA}` : ''}</summary>
      <p className="zmesa-ayuda">Úsalo solo en la pelea contra un jefe en su propia casa: una cripta que tiembla, un pantano que atrapa, un volcán que escupe fuego.</p>
      <ol className="zmesa-guarida-pasos">
        <li>Marca la casilla de abajo.</li>
        <li>Escribe qué puede hacer el lugar: <b>una cosa por línea</b>, con su nombre, dos puntos y qué pasa.</li>
        <li>En combate, el lugar tiene su propio turno una vez por ronda (en el {INICIATIVA_GUARIDA} de la iniciativa). Cuando llega, te sale una tarjeta para elegir una de esas cosas.</li>
      </ol>
      <label className="zmesa-check"><input type="checkbox" checked={!!g.activa} onChange={(e) => guardar({ activa: e.target.checked })} /> En este lugar, el lugar también pelea</label>
      <label className="zmesa-lbl">Cómo se llama (para la iniciativa)<input value={nombre} placeholder="Ej.: La cripta del rey" onChange={(e) => setNombre(e.target.value)} onBlur={() => guardar({})} /></label>
      <label className="zmesa-lbl">Qué puede hacer el lugar (una por línea)
        <textarea rows={4} value={txt} placeholder={'Temblor: todos en el suelo salvan DES CD 15 o caen derribados.\nNiebla: una nube de 20 pies tapa la vista hasta su próximo turno.'} onChange={(e) => setTxt(e.target.value)} onBlur={() => guardar({})} />
      </label>
      {!txt.trim() && <button className="zmt-mini" onClick={() => { const t = 'Temblor: todos en el suelo salvan DES CD 15 o caen derribados.\nNiebla: una nube de 20 pies tapa la vista hasta su próximo turno.\nDerrumbe: caen piedras en un cuadrado de 10 pies; DES CD 13 o 2d10 contundente.'; setTxt(t); acc.ponerGuarida({ activa: !!g.activa, nombre, acciones: leerAcciones(t) }); }}>Usar un ejemplo</button>}
      {g.activa && !leerAcciones(txt).length && <p className="zmesa-ayuda">Escribe al menos una cosa que haga el lugar para que tenga su turno.</p>}
    </details>
  );
}

// Botín: monedas (se reparten en partes iguales entre los elegidos) y objetos (cada uno a quien se le asigne)
const botinVacio = () => ({ monedas: {}, objetos: [{ nombre: '', cant: 1, sintonia: false, nota: '', para: '' }] });
function Botin({ participantes, acc }) {
  const pjs = participantes.filter((p) => p.tipo === 'pj' && !p.datos?.prueba);
  const [b, setB] = useState(botinVacio);
  const [reciben, setReciben] = useState(() => pjs.map((p) => p.id));
  const ids = reciben.filter((id) => pjs.some((p) => p.id === id));
  const cambiarObj = (i, patch) => setB({ ...b, objetos: b.objetos.map((o, j) => (j === i ? { ...o, ...patch } : o)) });
  const por = repartirBotin({ ...b, objetos: b.objetos.map((o) => ({ ...o, para: o.para || ids[0] })) }, ids);
  const hay = Object.keys(por).length > 0;
  if (!pjs.length) return <section className="zmesa-dm-caja" data-ico="cofre"><h3>Botín</h3><p className="zmesa-ayuda">Cuando haya jugadores en la mesa, aquí repartes monedas y objetos.</p></section>;
  return (
    <details className="zmesa-dm-caja zmesa-botin" data-ico="cofre" open>
      <summary>Botín</summary>
      <div className="zmesa-botin-monedas">
        {MONEDAS_BOTIN.map((k) => <label key={k}>{k}<input type="number" min="0" value={b.monedas[k] || ''} onChange={(e) => setB({ ...b, monedas: { ...b.monedas, [k]: e.target.value } })} /></label>)}
      </div>
      <p className="zmesa-ayuda">Las monedas se reparten en partes iguales entre:</p>
      <div className="zmesa-fila zmesa-px-pjs">
        {pjs.map((p) => { const on = ids.includes(p.id); return <button key={p.id} className={`zmesa-chip${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => setReciben(on ? ids.filter((x) => x !== p.id) : [...ids, p.id])}>{p.datos?.nombre}</button>; })}
      </div>
      <p className="zmesa-ayuda">Objetos (cada uno va a quien elijas):</p>
      {b.objetos.map((o, i) => (
        <div key={i} className="zmesa-botin-obj">
          <input value={o.nombre} placeholder="Espada +1, poción de curación…" onChange={(e) => cambiarObj(i, { nombre: e.target.value })} aria-label="Objeto" />
          <input type="number" min="1" value={o.cant} onChange={(e) => cambiarObj(i, { cant: e.target.value })} aria-label="Cantidad" />
          <select value={o.para || ids[0] || ''} onChange={(e) => cambiarObj(i, { para: e.target.value })} aria-label="Para">
            {pjs.map((p) => <option key={p.id} value={p.id}>{p.datos?.nombre}</option>)}
          </select>
          <label className="zmesa-check" title="Requiere sintonía"><input type="checkbox" checked={!!o.sintonia} onChange={(e) => cambiarObj(i, { sintonia: e.target.checked })} /> sintonía</label>
        </div>
      ))}
      <button className="zmt-mini" onClick={() => setB({ ...b, objetos: [...b.objetos, { nombre: '', cant: 1, sintonia: false, nota: '', para: '' }] })}>+ Otro objeto</button>
      {hay && <ul className="zmesa-px-lista">{Object.entries(por).map(([id, r]) => <li key={id}><span>{pjs.find((p) => p.id === id)?.datos?.nombre}</span><b>{textoBotin(r)}</b></li>)}</ul>}
      <div className="zmesa-fila">
        <button className="zmesa-btn is-oro" disabled={!hay} onClick={() => { acc.darBotin(por); setB(botinVacio()); }}>Dar el botín</button>
      </div>
    </details>
  );
}

// Objetos y pistas de este lugar: lo que el DM dejó en el mapa para que el grupo lo encuentre, para revelarlo o
// entregar su objeto sin buscar la casilla
function PistasLugar({ estado, participantes, acc }) {
  const niveles = estado.tactico?.niveles || [];
  const pjs = participantes.filter((p) => p.tipo === 'pj');
  const [para, setPara] = useState({});
  const lista = niveles.flatMap((nv) => (nv.pistas || []).map((q) => ({ ...q, tn: nv.id, nivel: nv.nombre })));
  return (
    <section className="zmesa-dm-caja zmesa-pistas" data-ico="lupa">
      <h3>Objetos y pistas de este lugar</h3>
      {!lista.length && <p className="zmesa-ayuda">No hay pistas en el mapa. Con clic derecho en una casilla: «Poner una pista aquí…» («aquí hay algo» o «falta algo aquí»).</p>}
      <ul className="zmesa-pistas-lista">
        {lista.map((q) => (
          <li key={q.id} className={q.descubierta ? 'is-hallada' : ''}>
            <span className={`zmesa-pista-marca${q.tipo === 'falta' ? ' is-falta' : ''}`} aria-hidden="true">{q.tipo === 'falta' ? '!' : '?'}</span>
            <div>
              <b>{q.objeto || (q.tipo === 'falta' ? 'Falta algo' : 'Algo que encontrar')}</b>
              <small>{q.texto}</small>
              <small className="zmesa-pista-dato">{niveles.length > 1 ? `${q.nivel} · ` : ''}{q.hab} CD {q.cd}{q.descubierta ? ' · encontrada' : ''}{q.entregado ? ` · la tiene ${q.entregado}` : ''}</small>
              <div className="zmesa-fila">
                {!q.descubierta && <button className="zmt-mini" onClick={() => acc.pista(q.tn, 'revelar', { id: q.id })}>Revelar</button>}
                {q.objeto && !q.entregado && pjs.length > 0 && <>
                  <select value={para[q.id] || pjs[0].id} onChange={(e) => setPara({ ...para, [q.id]: e.target.value })} aria-label={`Quién recibe ${q.objeto}`}>{pjs.map((p) => <option key={p.id} value={p.id}>{p.datos?.nombre}</option>)}</select>
                  <button className="zmt-mini" onClick={() => acc.pista(q.tn, 'entregar', { id: q.id, para: para[q.id] || pjs[0].id })}>Entregar</button>
                </>}
                <button className="zmt-mini" onClick={() => acc.pista(q.tn, 'editar', { id: q.id })}>Editar</button>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function PanelDM({ estado, participantes, secretos, marcados, acc, editarTerreno, setEditarTerreno, vista, onElegir, parte = 'fichas' }) {
  const [npdAbierto, setNpdAbierto] = useState(false);
  const [pruebaAbierta, setPruebaAbierta] = useState(false);
  const marcadosIds = new Set(marcados.map((p) => p.id));
  // Unidades por nivel del mapa táctico (o todas juntas en las otras vistas)
  const niveles = vista === 'tactico' ? estado.tactico?.niveles || [] : [];
  const gruposUnidades = niveles.length > 1 || (niveles.length && participantes.some((p) => !p.pos?.tn))
    ? [...niveles.map((l) => [l.nombre, participantes.filter((p) => p.pos?.tn === l.id)]), ['Sin ubicar', participantes.filter((p) => !niveles.some((l) => l.id === p.pos?.tn))]].filter(([, l]) => l.length)
    : [['', participantes]];
  const [bestiario, setBestiario] = useState(leerBestiario);
  const [extraB, setExtraB] = useState(leerExtraLocal);
  const [enCuenta, setEnCuenta] = useState(null); // null: aún no se sabe · true: en la cuenta · false: solo aquí
  useEffect(() => {
    if (parte !== 'fichas') return undefined;
    let vivo = true;
    traerBestiario().then(({ lista, extra, enCuenta: ok }) => { if (vivo) { setBestiario(lista); setExtraB(extra); setEnCuenta(ok); } });
    return () => { vivo = false; };
  }, [parte]);
  const guardarBestiario = (l) => guardarEnCuenta(l, () => { setEnCuenta(false); acc.avisar('No se pudo guardar el bestiario en tu cuenta; quedó en este navegador.'); });
  const [nueva, setNueva] = useState(null); // criatura que se está creando
  const [npd, setNpd] = useState(null); // criatura elegida en el bestiario
  const [sorpresa, setSorpresa] = useState(null); // lista de sorprendidos mientras se prepara la iniciativa
  const [suman, setSuman] = useState([]); // neutrales o aliados que el DM suma a la iniciativa
  const [lugares, setLugares] = useState((estado.lugares || []).join(', '));
  const [tir, setTir] = useState({ texto: 'Percepción del guardia', mod: '2' });
  const [nota, setNota] = useState('');
  const combate = estado.modo === 'combate';
  const base = bestiario.find((x) => x.id === npd) || null; // solo las tuyas se editan o borran
  const guardarNueva = (ficha) => {
    const c = normalizar(ficha);
    const l = [c, ...bestiario.filter((x) => x.id !== c.id)];
    setBestiario(l); guardarBestiario(l); setNpd(c.id); setNueva(null);
  };
  const importar = async (archivo) => {
    try {
      const datos = JSON.parse(await archivo.text());
      const lista = (Array.isArray(datos) ? datos : datos.criaturas || []).map(normalizar);
      const ids = new Set(lista.map((x) => x.id));
      const l = [...lista, ...bestiario.filter((x) => !ids.has(x.id))].slice(0, 300);
      setBestiario(l); guardarBestiario(l); acc.avisar(`Bestiario: ${lista.length} criaturas importadas.`);
    } catch { acc.avisar('Ese archivo no es un bestiario .json válido.'); }
  };
  const exportar = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(bestiario.map(({ id, ...x }) => x), null, 2)], { type: 'application/json' }));
    a.download = 'bestiario.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  return (
    <div className="zmesa-dm">
      {parte === 'combate' && <Guarida key={estado.escena?.id || 'escena'} estado={estado} acc={acc} />}
      {parte === 'recompensas' && <PistasLugar estado={estado} participantes={participantes} acc={acc} />}
      {parte === 'recompensas' && (combate
        ? <section className="zmesa-dm-caja" data-ico="cofre"><h3>Recompensas</h3><p className="zmesa-ayuda">El botín y la experiencia se reparten cuando termina el combate. Al terminarlo, la mesa calcula la experiencia de los enemigos vencidos.</p></section>
        : <Botin participantes={participantes} acc={acc} />)}
      {parte === 'combate' && <section className={`zmesa-dm-caja${combate ? ' is-vivo' : ''}`} data-ico="espadas" data-tono="rojo">
        <h3>{combate ? `Combate · ronda ${estado.ronda || 1}` : 'Empezar un combate'}</h3>
        {!combate && !sorpresa && <button className="zmesa-btn is-rojo" onClick={() => setSorpresa([])}>Iniciar combate…</button>}
        {sorpresa && (
          <div className="zmesa-sorpresa">
            <p className="zmesa-sorpresa-txt">¿A quién toman por sorpresa? Tocar marca: tira iniciativa con desventaja. Cada uno empieza donde estaba. Entran los que están a la vista en el piso de los jugadores: los ocultos se suman cuando los muestres.</p>
            <ul className="zmesa-sorpresa-lista">
              {entranAlCombate(participantes, new Set(suman)).map((p) => {
                const on = sorpresa.includes(p.id);
                return (
                  <li key={p.id}>
                    <button className={`lado-${p.lado}${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => setSorpresa(on ? sorpresa.filter((x) => x !== p.id) : [...sorpresa, p.id])}>
                      <Retrato datos={p.datos} iconoClase="zmesa-unidad-ico" />
                      <span>{String(p.datos?.nombre || '').split(' ').slice(0, 2).join(' ')}</span>
                      {on && <i>sorprendido</i>}
                    </button>
                  </li>
                );
              })}
            </ul>
            {fueraDelCombate(participantes).length > 0 && <>
              <p className="zmesa-sorpresa-txt">No pelean (neutrales y aliados): no tiran iniciativa. Toca a quien sí entra.</p>
              <ul className="zmesa-sorpresa-lista is-fuera">
                {fueraDelCombate(participantes).map((p) => {
                  const on = suman.includes(p.id);
                  return (
                    <li key={p.id}>
                      <button className={`lado-${p.lado}${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => { setSuman(on ? suman.filter((x) => x !== p.id) : [...suman, p.id]); if (on) setSorpresa(sorpresa.filter((x) => x !== p.id)); }}>
                        <Retrato datos={p.datos} iconoClase="zmesa-unidad-ico" />
                        <span>{String(p.datos?.nombre || '').split(' ').slice(0, 2).join(' ')}</span>
                        <i>{on ? 'pelea' : 'no pelea'}</i>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>}
            <div className="zmesa-fila">
              <button className="zmesa-btn is-rojo" onClick={() => { acc.iniciarCombate(new Set(sorpresa), new Set(suman)); setSorpresa(null); setSuman([]); }}>Tirar iniciativa y empezar</button>
              <button className="zmesa-btn" onClick={() => { setSorpresa(null); setSuman([]); }}>Cancelar</button>
            </div>
          </div>
        )}
        {combate && (
          <div className="zmesa-fila">
            <button className="zmesa-btn" onClick={acc.pasarTurno}>Siguiente turno</button>
            <button className="zmesa-btn" onClick={acc.terminarCombate}>Terminar combate</button>
          </div>
        )}
        {combate && participantes.some((p) => p.tipo === 'pj' && p.iniciativa == null) && (
          <button className="zmesa-btn is-tenue" onClick={acc.tirarFaltantes}>Tirar la iniciativa de quienes no tiraron</button>
        )}
        <p className="zmesa-ayuda">Al empezar, tú tiras por monstruos, NPD y personajes de prueba; a cada jugador se le pide su iniciativa.</p>
      </section>}

      {parte === 'fichas' && <>
      <section className="zmesa-dm-caja" data-ico="escena">
        <h3>En la escena <small>({participantes.length})</small></h3>
        {!participantes.length && <p className="zmesa-ayuda">Todavía no hay nadie. Los jugadores entran con el código; los NPD los pones tú.</p>}
        {gruposUnidades.map(([titulo, lista]) => (
          <div key={titulo} className="zmesa-unidades-grupo">
            {gruposUnidades.length > 1 && <small>{titulo}</small>}
            <ul className="zmesa-unidades">
              {lista.map((p) => {
                const s = secretos[p.id];
                const pct = p.tipo === 'pj' ? (p.datos?.pgMax ? (p.datos.pg ?? p.datos.pgMax) / p.datos.pgMax : 1) : (s?.pgMax ? s.pg / s.pgMax : 1);
                return (
                  <li key={p.id}>
                    <button draggable onDragStart={(e) => { e.dataTransfer.setData('text/zazu-ficha', p.id); e.dataTransfer.effectAllowed = 'move'; }}
                      className={`lado-${p.lado}${marcadosIds.has(p.id) ? ' is-sel' : ''}${p.datos?.caido ? ' is-caido' : ''}${p.oculto ? ' is-oculto' : ''}${p.pos?.tn ? '' : ' sin-ubicar'}`}
                      title={`${p.datos?.nombre}${p.oculto ? ' (oculto)' : ''}`} onClick={(e) => onElegir(p, e)}>
                      <svg viewBox="0 0 44 44" aria-hidden="true">
                        <circle cx="22" cy="22" r="20" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="3" />
                        <circle cx="22" cy="22" r="20" fill="none" stroke={pct > 0.5 ? '#65a30d' : pct > 0.25 ? '#d97706' : '#dc2626'} strokeWidth="3" strokeDasharray={`${Math.max(0, Math.min(1, pct)) * 125.7} 125.7`} transform="rotate(-90 22 22)" />
                      </svg>
                      <Retrato datos={p.datos} iconoClase="zmesa-unidad-ico" />
                      <span>{String(p.datos?.nombre || '').split(' ').slice(0, 2).join(' ')}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <p className="zmesa-ayuda">Toca para elegir (Ctrl o Mayús para varios). Arrástralos al mapa para ponerlos o moverlos.</p>
        {(() => { // Acciones rápidas sobre muchos a la vez
          const npds = participantes.filter((p) => p.tipo !== 'pj');
          if (!npds.length) return null;
          const enemigos = npds.filter((p) => p.lado === 'enemigo' && !p.datos?.caido);
          const ocultos = npds.filter((p) => p.oculto);
          const caidos = npds.filter((p) => p.datos?.caido);
          const elegidosN = npds.filter((p) => marcadosIds.has(p.id));
          return (
            <div className="zmesa-rapidas">
              {enemigos.length > 0 && <button className="zmt-chip" onClick={() => acc.marcar(enemigos.map((p) => p.id))}>Elegir enemigos ({enemigos.length})</button>}
              {ocultos.length > 0 && <button className="zmt-chip" onClick={() => acc.marcar(ocultos.map((p) => p.id))}>Elegir ocultos ({ocultos.length})</button>}
              {ocultos.length > 0 && <button className="zmt-chip" onClick={() => acc.ocultar(ocultos, false)}>Mostrar a los ocultos</button>}
              {elegidosN.length > 0 && <button className="zmt-chip" onClick={() => acc.sacarDelMapa(elegidosN)}>Sacar del mapa ({elegidosN.length})</button>}
              {elegidosN.length > 0 && <button className="zmt-chip is-rojo" onClick={() => confirmar(`¿Quitar de la mesa a ${elegidosN.length === 1 ? elegidosN[0].datos?.nombre : `los ${elegidosN.length} elegidos`}?`, { si: 'Quitar', peligro: true }).then((ok) => ok && acc.quitar(elegidosN))}>Quitar elegidos ({elegidosN.length})</button>}
              {npds.length > 1 && <button className="zmt-chip is-rojo" onClick={() => confirmar(`¿Quitar de la mesa a los ${npds.length} personajes del DM? Los jugadores se quedan.`, { si: 'Quitar a todos', peligro: true }).then((ok) => ok && acc.quitar(npds))}>Quitar a todos los del DM</button>}
              {caidos.length > 0 && <button className="zmt-chip is-rojo" onClick={() => confirmar(`¿Quitar de la escena a ${caidos.length === 1 ? caidos[0].datos?.nombre : `los ${caidos.length} caídos`}?`, { si: 'Quitar', peligro: true }).then((ok) => ok && acc.quitar(caidos))}>Quitar caídos ({caidos.length})</button>}
            </div>
          );
        })()}
        <div className="zmesa-fila">
          <button className={`zmesa-btn${npdAbierto ? ' is-on' : ' is-oro'}`} onClick={() => setNpdAbierto(!npdAbierto)}>{npdAbierto ? 'Cerrar «Poner NPD»' : '+ Poner NPD o monstruo'}</button>
          <button className="zmesa-btn is-tenue" onClick={() => setPruebaAbierta(!pruebaAbierta)}>Personajes de prueba</button>
        </div>
        {pruebaAbierta && <ModoPrueba acc={acc} onCerrar={() => setPruebaAbierta(false)} />}
      </section>

      {npdAbierto && <section className="zmesa-dm-caja" data-ico="npd">
        <h3>Poner NPD <button className="zmt-mini" onClick={() => setNpdAbierto(false)}>Cerrar</button></h3>
        <Bestiario propios={bestiario} extra={extraB} setExtra={setExtraB} participantes={participantes} acc={acc} sel={npd} setSel={setNpd} onAviso={acc.avisar} />
        <h4 className="zmesa-sub">Tu bestiario</h4>
        {!nueva ? (<>
          <div className="zmesa-fila">
            <button className="zmesa-btn" onClick={() => setNueva({ ...VACIA })}>Crear criatura</button>
            {base?.formulario && <button className="zmesa-btn" onClick={() => setNueva(base)}>Editar «{base.n}»</button>}
            {base && <button className="zmesa-btn is-tenue" onClick={() => confirmar(`¿Borrar «${base.n}» de tu bestiario?`, { si: 'Borrar', peligro: true }).then((ok) => { if (!ok) return; const l = bestiario.filter((x) => x.id !== base.id); setBestiario(l); guardarBestiario(l); setNpd(null); })}>Borrar «{base.n}»</button>}
            <label className="zmesa-btn zmesa-archivo">Importar .json<input type="file" accept="application/json,.json" onChange={(e) => e.target.files[0] && importar(e.target.files[0])} /></label>
            {bestiario.length > 0 && <button className="zmesa-btn is-tenue" onClick={exportar}>Descargar bestiario</button>}
          </div>
          {bestiario.length > 0 && enCuenta !== null && <p className={`zmesa-ayuda zmesa-bestiario-estado${enCuenta ? ' is-cuenta' : ''}`}>{enCuenta ? `Tu bestiario (${bestiario.length}) está en tu cuenta: lo tienes en cualquier equipo.` : `Tu bestiario (${bestiario.length}) está solo en este navegador. Inicia sesión para llevarlo a tu cuenta.`}</p>}
        </>) : (
          <div className="zmesa-crear">
            <CrearCriatura inicial={nueva.formulario ? nueva : null} onGuardar={guardarNueva} onCancelar={() => setNueva(null)} />
          </div>
        )}
      </section>}

      {vista === 'zonas' && !combate && <section className="zmesa-dm-caja" data-ico="zonas">
        <h3>Zonas y lugares</h3>
        <p className="zmesa-ayuda">Para la vista por zonas (sin mapa dibujado). Una casilla difícil cuesta el doble de movimiento; una bloqueada no se cruza.</p>
        <div className="zmesa-form">
          <label>Carriles<select value={estado.carriles || 3} onChange={(e) => acc.cambiarEstado({ carriles: Number(e.target.value) })}>
            <option value="1">1 · pasillo</option><option value="3">3 · sala</option><option value="5">5 · campo abierto</option>
          </select></label>
          <label>Franjas por lado<select value={estado.franjas || 3} onChange={(e) => acc.cambiarEstado({ franjas: Number(e.target.value) })}>
            <option value="2">2 · cerca</option><option value="3">3 · normal</option><option value="4">4 · lejos</option>
          </select></label>
        </div>
        <label className="zmesa-check"><input type="checkbox" checked={editarTerreno} onChange={(e) => setEditarTerreno(e.target.checked)} /> Editar casillas (cada toque: difícil → bloqueada → normal)</label>
        <div className="zmesa-fila">
          <label className="zmesa-btn zmesa-archivo">{estado.mapa ? 'Cambiar mapa' : 'Subir mapa (opcional)'}<input type="file" accept="image/*" onChange={(e) => e.target.files[0] && acc.subirMapa(e.target.files[0])} /></label>
          {estado.mapa && <button className="zmesa-btn is-tenue" onClick={() => acc.cambiarEstado({ mapa: '' })}>Quitar mapa</button>}
        </div>
        <label className="zmesa-lbl">Lugares para la exploración
          <input value={lugares} onChange={(e) => setLugares(e.target.value)} onBlur={() => acc.cambiarEstado({ lugares: lugares.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 8) })} />
        </label>
      </section>}

      </>}

      {parte === 'tiradas' && <section className="zmesa-dm-caja" data-ico="oculta">
        <h3>Tirada oculta</h3>
        <p className="zmesa-ayuda">Solo la ves tú: el grupo no se entera de que tiraste.</p>
        <div className="zmesa-fila">
          <input value={tir.texto} onChange={(e) => setTir({ ...tir, texto: e.target.value })} aria-label="Qué se tira" />
          <label className="zmesa-num">Mod.<input type="number" value={tir.mod} onChange={(e) => setTir({ ...tir, mod: e.target.value })} /></label>
          <button className="zmesa-btn" onClick={() => acc.tiradaOculta(tir.texto, Number(tir.mod) || 0)}>d20</button>
        </div>
      </section>}

      {parte === 'rol' && <section className="zmesa-dm-caja" data-ico="nota">
        <h3>Nota a la mesa</h3>
        <div className="zmesa-fila">
          <input value={nota} placeholder="Se escucha un rugido tras la puerta…" onChange={(e) => setNota(e.target.value)} aria-label="Nota a la mesa" />
          <button className="zmesa-btn" onClick={() => { if (nota.trim()) { acc.nota(nota.trim()); setNota(''); } }}>Enviar</button>
        </div>
      </section>}
    </div>
  );
}
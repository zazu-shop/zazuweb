// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\EditorEfectos.jsx
// Editor de «efectos que suman»: se usa en los rasgos de la clase propia y en las cartas personalizadas.
import { useMemo, useState } from 'react';
import { SKILLS, SPELLS } from '../datos/dndData';
import { ABS, ARMADURAS_EF, CAMPO_ELEGIBLE, DANOS, ESCUELAS, HERRAMIENTAS, HERRAMIENTAS_ARTESANO, IDIOMAS, MODOS_VEL, MODOS_CONJURO, SENTIDOS, TIPOS_EFECTO, nuevoEfecto, opcionesDe, textoEfecto } from '../reglas/dndEfectos';

function Num({ label, value, onChange, min = -10, max = 120, step = 1 }) {
  return (
    <label className="zc-field zc-narrow"><span>{label}</span>
      <input type="number" min={min} max={max} step={step} value={value ?? 0} onChange={(e) => onChange(Number(e.target.value) || 0)} />
    </label>
  );
}
function Sel({ label, value, onChange, opciones }) {
  return (
    <label className="zc-field"><span>{label}</span>
      <select value={value ?? ''} onChange={(e) => onChange(e.target.value)}>
        {opciones.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o} value={o}>{o}</option>))}
      </select>
    </label>
  );
}

// Opciones posibles de cada tipo (para marcar entre cuáles elige el jugador)
const POSIBLES = { car: ABS, salv: ABS, hab: SKILLS.map(([n]) => n), pericia: SKILLS.map(([n]) => n), armadura: ARMADURAS_EF.map(([k]) => k), resist: DANOS };

// «Lo elige el jugador»: entre qué opciones (o, en conjuros, con qué filtro)
function Eleccion({ e, set }) {
  if (!CAMPO_ELEGIBLE[e.t]) return null;
  const campo = CAMPO_ELEGIBLE[e.t];
  const activa = !!e.elegir;
  const activar = (on) => {
    if (!on) { const { elegir, ...resto } = e; set({ ...nuevoEfecto(e.t), ...resto, elegir: undefined }, true); return; }
    const inicial = e.t === 'conjuro' ? { nivel: 1, escuelas: [] } : e.t === 'herr' || e.t === 'idioma' ? true : [];
    const { [campo]: _quitado, ...resto } = e;
    set({ ...resto, elegir: inicial }, true);
  };
  const toggle = (v) => { const l = Array.isArray(e.elegir) ? e.elegir : []; set({ elegir: l.includes(v) ? l.filter((x) => x !== v) : [...l, v] }); };
  const ops = activa ? opcionesDe(e) : [];
  return (
    <div className="zef-elegir">
      <label className="zl-check"><input type="checkbox" checked={activa} onChange={(ev) => activar(ev.target.checked)} /><span>Lo elige el jugador</span></label>
      {activa && e.t === 'conjuro' && (
        <div className="zc-row">
          <label className="zc-field zc-narrow"><span>Nivel</span>
            <select value={e.elegir.nivel ?? ''} onChange={(ev) => set({ elegir: { ...e.elegir, nivel: ev.target.value === '' ? '' : Number(ev.target.value) } })}>
              <option value="">Cualquiera</option>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n} value={n}>{n ? n : 'Truco'}</option>)}
            </select>
          </label>
          <div className="zc-field"><span>Escuelas (ninguna = todas)</span>
            <div className="zc-tags">
              {ESCUELAS.map((x) => <button key={x} type="button" className={`zc-tag ${(e.elegir.escuelas || []).includes(x) ? 'is-on' : ''}`}
                onClick={() => { const l = e.elegir.escuelas || []; set({ elegir: { ...e.elegir, escuelas: l.includes(x) ? l.filter((y) => y !== x) : [...l, x] } }); }}>{x}</button>)}
            </div>
          </div>
        </div>
      )}
      {activa && POSIBLES[e.t] && (
        <div className="zc-field"><span>Entre cuáles (ninguna = todas)</span>
          <div className="zc-tags">
            {POSIBLES[e.t].map((v) => <button key={v} type="button" className={`zc-tag ${(e.elegir || []).includes?.(v) ? 'is-on' : ''}`} onClick={() => toggle(v)}>{e.t === 'armadura' ? ARMADURAS_EF.find((x) => x[0] === v)[1] : v}</button>)}
          </div>
        </div>
      )}
      {activa && (e.t === 'herr' || e.t === 'idioma') && <p className="zc-hint">El jugador escribe cuál en su personaje.</p>}
      {activa && Array.isArray(ops) && e.t === 'conjuro' && <p className="zc-hint">{ops.length} conjuros cumplen el filtro.</p>}
    </div>
  );
}

// Campos de cada tipo (si es «a elegir», no se fija el valor)
function Campos({ e, set, conjurosPorNivel }) {
  const skills = SKILLS.map(([n]) => n);
  if (e.elegir && CAMPO_ELEGIBLE[e.t]) {
    if (e.t === 'car') return (<><Num label="Cuánto" value={e.n} onChange={(n) => set({ n })} /><Num label="Máximo" value={e.max} min={1} max={30} onChange={(max) => set({ max })} /></>);
    if (e.t === 'conjuro') return <Sel label="Cómo" value={e.modo} onChange={(modo) => set({ modo })} opciones={MODOS_CONJURO} />;
    return null;
  }
  switch (e.t) {
    case 'car': return (<><Sel label="Característica" value={e.ab} onChange={(ab) => set({ ab })} opciones={ABS} /><Num label="Cuánto" value={e.n} onChange={(n) => set({ n })} /><Num label="Máximo" value={e.max} min={1} max={30} onChange={(max) => set({ max })} /></>);
    case 'caSinArmadura': return (<><Sel label="Suma también" value={e.ab || 'CAR'} onChange={(ab) => set({ ab })} opciones={ABS.filter((a) => a !== 'DES').map((a) => [a, a])} /><Sel label="Con escudo" value={e.escudo === false ? 'no' : 'si'} onChange={(v) => set({ escudo: v === 'si' })} opciones={[['si', 'Vale con escudo'], ['no', 'Sin escudo']]} /></>);
    case 'ca': return (<><Num label="Cuánto" value={e.n} onChange={(n) => set({ n })} /><Sel label="Cuándo" value={e.cuando} onChange={(cuando) => set({ cuando })} opciones={[['siempre', 'Siempre'], ['armadura', 'Solo con armadura'], ['sinArmadura', 'Solo sin armadura']]} /></>);
    case 'vel': return <Num label="Pies" value={e.n} step={5} onChange={(n) => set({ n })} />;
    case 'velEsp': return (<><Sel label="Tipo" value={e.modo} onChange={(modo) => set({ modo })} opciones={MODOS_VEL} /><label className="zl-check"><input type="checkbox" checked={!!e.igualVelocidad} onChange={(ev) => set({ igualVelocidad: ev.target.checked })} /><span>Igual a tu velocidad</span></label>{!e.igualVelocidad && <Num label="Pies" value={e.n} step={5} min={0} max={200} onChange={(n) => set({ n })} />}</>);
    case 'init': return (<><Num label="Cuánto" value={e.n} onChange={(n) => set({ n })} /><label className="zl-check"><input type="checkbox" checked={!!e.prof} onChange={(ev) => set({ prof: ev.target.checked })} /><span>Suma tu competencia</span></label></>);
    case 'pg': return (<><Num label="PG" value={e.n} onChange={(n) => set({ n })} /><label className="zl-check"><input type="checkbox" checked={!!e.porNivel} onChange={(ev) => set({ porNivel: ev.target.checked })} /><span>Por nivel</span></label></>);
    case 'salv': return <Sel label="Salvación" value={e.ab} onChange={(ab) => set({ ab })} opciones={ABS} />;
    case 'hab': case 'pericia': return <Sel label="Habilidad" value={e.skill} onChange={(skill) => set({ skill })} opciones={skills} />;
    case 'armadura': return <Sel label="Tipo" value={e.a} onChange={(a) => set({ a })} opciones={ARMADURAS_EF.map(([k, n]) => [k, n[0].toUpperCase() + n.slice(1)])} />;
    case 'herr': return <label className="zc-field"><span>Cuáles</span><input value={e.texto || ''} maxLength={60} placeholder="Herramientas de manitas" onChange={(ev) => set({ texto: ev.target.value })} /></label>;
    case 'idioma': return <label className="zc-field"><span>Idioma</span><input value={e.texto || ''} maxLength={40} placeholder="Gnomo" onChange={(ev) => set({ texto: ev.target.value })} /></label>;
    case 'resist': return <Sel label="Daño" value={e.texto} onChange={(texto) => set({ texto })} opciones={DANOS} />;
    case 'sentido': return (<><Sel label="Sentido" value={e.texto} onChange={(texto) => set({ texto })} opciones={SENTIDOS} /><Num label="Pies" value={e.n} step={5} min={0} max={300} onChange={(n) => set({ n })} /></>);
    case 'conjuro': return (
      <>
        <label className="zc-field"><span>Conjuro</span>
          <select value={e.spell || ''} onChange={(ev) => set({ spell: ev.target.value })}>
            <option value="">— Elige —</option>
            {conjurosPorNivel.map(([nv, lista]) => (
              <optgroup key={nv} label={nv === 0 ? 'Trucos' : `Nivel ${nv}`}>
                {lista.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <Sel label="Cómo" value={e.modo} onChange={(modo) => set({ modo })} opciones={MODOS_CONJURO} />
      </>
    );
    case 'reemplaza': return (<label className="zc-field"><span>Nombre del rasgo de la clase (como sale en su carta)</span><input value={e.texto || ''} onChange={(ev) => set({ texto: ev.target.value })} placeholder="Ej.: Imposición de Manos" /></label>);
    case 'listaExtra': return (
      <div className="zc-field"><span>Conjuros que se suman a tu lista</span>
        <div className="zc-tags">
          {(e.spells || []).map((id) => <button key={id} type="button" className="zc-tag is-on" onClick={() => set({ spells: e.spells.filter((x) => x !== id) })}>{conjurosPorNivel.flatMap(([, l]) => l).find((x) => x.id === id)?.name || id} ×</button>)}
        </div>
        <select value="" onChange={(ev) => ev.target.value && set({ spells: [...new Set([...(e.spells || []), ev.target.value])] })}>
          <option value="">+ Agregar conjuro…</option>
          {conjurosPorNivel.map(([nv, lista]) => (
            <optgroup key={nv} label={nv === 0 ? 'Trucos' : `Nivel ${nv}`}>{lista.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>
          ))}
        </select>
      </div>
    );
    case 'cupo': return (<><Num label="Trucos" value={e.trucos} min={-5} max={10} onChange={(trucos) => set({ trucos })} /><Num label="Preparados" value={e.preparados} min={-5} max={20} onChange={(preparados) => set({ preparados })} /></>);
    default: return null;
  }
}

export default function EditorEfectos({ value, onChange, ayuda }) {
  const lista = Array.isArray(value) ? value : [];
  const [abierto, setAbierto] = useState(null);
  const [tipo, setTipo] = useState('');
  const conjurosPorNivel = useMemo(() => {
    const m = new Map();
    [...SPELLS].sort((a, b) => a.name.localeCompare(b.name, 'es')).forEach((s) => { if (!m.has(s.lvl)) m.set(s.lvl, []); m.get(s.lvl).push(s); });
    return [...m.entries()].sort((a, b) => a[0] - b[0]);
  }, []);
  const cambiar = (i, patch, reemplazar) => onChange(lista.map((x, j) => {
    if (j !== i) return x;
    const n = reemplazar ? patch : { ...x, ...patch };
    if (n.elegir === undefined) delete n.elegir;
    return n;
  }));
  const agregar = (t) => { if (!t) return; onChange([...lista, nuevoEfecto(t)]); setAbierto(lista.length); setTipo(''); };

  return (
    <div className="zef">
      <span className="zef-tit">Efectos que suman <small className="zc-muted">(opcional)</small></span>
      <p className="zc-hint">{ayuda || 'Se aplican solos a tu hoja y aparecen en el desglose. Lo que no esté en la lista, escríbelo en el texto.'}</p>
      {lista.map((e, i) => (
        <div key={i} className="zef-fila">
          <div className="zef-cab">
            <span>{textoEfecto(e)}</span>
            <button type="button" className="zc-link" onClick={() => setAbierto(abierto === i ? null : i)}>{abierto === i ? 'Listo' : 'Editar'}</button>
            <button type="button" className="zc-link zc-danger" onClick={() => { onChange(lista.filter((_, j) => j !== i)); setAbierto(null); }}>Quitar</button>
          </div>
          {abierto === i && (
            <>
              <div className="zc-row zef-campos"><Campos e={e} set={(p) => cambiar(i, p)} conjurosPorNivel={conjurosPorNivel} /></div>
              <Eleccion e={e} set={(p, reemplazar) => cambiar(i, p, reemplazar)} />
              <div className="zc-row">
                <label className="zc-field zc-narrow"><span>Desde nivel</span>
                  <input type="number" min="1" max="20" value={e.desdeNivel || ''} placeholder="—" onChange={(ev) => { const n = Number(ev.target.value) || 0; const { desdeNivel, ...resto } = e; cambiar(i, n > 1 ? { ...resto, desdeNivel: n } : resto, true); }} />
                </label>
                {e.t === 'conjuro' && (
                  <label className="zc-field zc-narrow"><span>Con espacios de nivel</span>
                    <input type="number" min="1" max="9" value={e.desdeEspacio || ''} placeholder="—" onChange={(ev) => { const n = Number(ev.target.value) || 0; const { desdeEspacio, ...resto } = e; cambiar(i, n > 0 ? { ...resto, desdeEspacio: n } : resto, true); }} />
                  </label>
                )}
              </div>
            </>
          )}
        </div>
      ))}
      <label className="zc-field"><span>Agregar efecto</span>
        <select value={tipo} onChange={(ev) => agregar(ev.target.value)}>
          <option value="">+ Elige qué suma…</option>
          {TIPOS_EFECTO.map((x) => <option key={x.t} value={x.t}>{x.nombre}</option>)}
        </select>
      </label>
    </div>
  );
}

// Herramienta o idioma: de la lista del PHB, o «Otra…» para escribirla (por ejemplo, de otro libro)
function ElegirDeLista({ valor, idioma, onChange }) {
  const lista = idioma ? IDIOMAS : HERRAMIENTAS;
  const [escribir, setEscribir] = useState(false);
  const libre = escribir || (valor && !lista.includes(valor));
  return (
    <>
      <select value={libre ? '__otra' : valor} onChange={(ev) => {
        const v = ev.target.value;
        if (v === '__otra') { setEscribir(true); return; }
        setEscribir(false); onChange(v);
      }}>
        <option value="">— Elige —</option>
        {idioma ? lista.map((h) => <option key={h} value={h}>{h}</option>) : (
          <>
            <optgroup label="Herramientas de artesano">{HERRAMIENTAS_ARTESANO.map((h) => <option key={h} value={h}>{h}</option>)}</optgroup>
            <optgroup label="Otras herramientas, juegos e instrumentos">{lista.filter((h) => !HERRAMIENTAS_ARTESANO.includes(h)).map((h) => <option key={h} value={h}>{h}</option>)}</optgroup>
          </>
        )}
        <option value="__otra">✎ Otra (la escribo)…</option>
      </select>
      {libre && <input value={valor} maxLength={60} placeholder={idioma ? 'Idioma' : 'Herramienta'} autoFocus={escribir && !valor} onChange={(ev) => onChange(ev.target.value)} />}
    </>
  );
}

// Lo que el jugador elige de sus rasgos y dotes (efectos «a elegir»): ch.elecEf[clave] = valor
export function EleccionesEfectos({ ch, d, update }) {
  const lista = d.eleccionesEf || [];
  if (!lista.length) return null;
  const faltan = lista.filter((x) => !x.valor).length;
  const set = (clave, v) => update((c) => ({ elecEf: { ...(c.elecEf || {}), [clave]: v } }));
  // Agrupadas por el rasgo o la dote que las da; cada fila dice solo qué eliges (habilidad, truco, idioma…)
  const grupos = lista.reduce((g, x) => { (g[x.label] = g[x.label] || []).push(x); return g; }, {});
  const QUE = { hab: 'Habilidad', pericia: 'Pericia', idioma: 'Idioma', herr: 'Herramienta', salv: 'Salvación', armadura: 'Armadura', dote: 'Dote' };
  const queEs = (e) => (e.t === 'conjuro' ? (/truco/i.test(textoEfecto(e)) ? 'Truco' : 'Conjuro') : QUE[e.t] || textoEfecto(e).replace(/\s*\(a elegir\)\s*$/, ''));
  return (
    <div className="zc-box zef-elecciones">
      <h4>Elige lo que dan tus rasgos y dotes <small className="zc-muted">· {lista.length - faltan} de {lista.length}</small></h4>
      <p className={`zc-hint ${faltan ? 'zb-aviso' : ''}`}>{faltan ? `Te falta elegir ${faltan}. Hasta que elijas, ese beneficio no se suma.` : 'Todo elegido.'}</p>
      <div className="zef-grupos">
        {Object.entries(grupos).map(([fuente, items]) => {
          const m = fuente.match(/^(.*?)\s*\((.*)\)$/);
          return (
            <section key={fuente} className={`zef-grupo${items.every((x) => x.valor) ? ' is-listo' : ''}`}>
              <header><b>{m ? m[1] : fuente}</b>{m && <small>{m[2]}</small>}</header>
              {items.map((x) => (
                <label key={x.clave} className={`zef-fila${x.valor ? ' is-ok' : ''}`}>
                  <span title={textoEfecto(x.e)}>{queEs(x.e)}</span>
                  <div className="zef-ctrl">
                    {x.opciones === null ? (
                      <ElegirDeLista valor={ch.elecEf?.[x.clave] || ''} idioma={x.e.t === 'idioma'} onChange={(v) => set(x.clave, v)} />
                    ) : (
                      <select value={x.valor} onChange={(ev) => set(x.clave, ev.target.value)}>
                        <option value="">— Elige —</option>
                        {x.opciones.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
                      </select>
                    )}
                  </div>
                </label>
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}

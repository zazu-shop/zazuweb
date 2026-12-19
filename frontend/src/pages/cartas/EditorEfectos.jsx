// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\EditorEfectos.jsx
// Editor de «efectos que suman»: se usa en los rasgos de la clase propia y en las cartas personalizadas.
import { useMemo, useState } from 'react';
import { SKILLS, SPELLS } from './dnd/dndData';
import { ABS, ARMADURAS_EF, DANOS, SENTIDOS, TIPOS_EFECTO, nuevoEfecto, textoEfecto } from './dnd/dndEfectos';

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

// Campos de cada tipo
function Campos({ e, set, conjurosPorNivel }) {
  const skills = SKILLS.map(([n]) => n);
  switch (e.t) {
    case 'car': return (<><Sel label="Característica" value={e.ab} onChange={(ab) => set({ ab })} opciones={ABS} /><Num label="Cuánto" value={e.n} onChange={(n) => set({ n })} /><Num label="Máximo" value={e.max} min={1} max={30} onChange={(max) => set({ max })} /></>);
    case 'ca': return (<><Num label="Cuánto" value={e.n} onChange={(n) => set({ n })} /><Sel label="Cuándo" value={e.cuando} onChange={(cuando) => set({ cuando })} opciones={[['siempre', 'Siempre'], ['armadura', 'Solo con armadura'], ['sinArmadura', 'Solo sin armadura']]} /></>);
    case 'vel': return <Num label="Pies" value={e.n} step={5} onChange={(n) => set({ n })} />;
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
        <Sel label="Cómo" value={e.modo} onChange={(modo) => set({ modo })} opciones={[['siempre', 'Siempre preparado (no cuenta)'], ['gratis', '1 vez gratis por descanso largo']]} />
      </>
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
  const cambiar = (i, patch) => onChange(lista.map((x, j) => (j === i ? { ...x, ...patch } : x)));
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
          {abierto === i && <div className="zc-row zef-campos"><Campos e={e} set={(p) => cambiar(i, p)} conjurosPorNivel={conjurosPorNivel} /></div>}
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
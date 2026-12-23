// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\PanelClasePropia.jsx
// Editor de la «clase propia»: datos base, magia, lista de conjuros y rasgos por nivel.
// Se puede exportar/importar como archivo .json para que todo el club use la misma (por ejemplo, el Artificer).
import { useMemo, useRef, useState } from 'react';
import { SPELLS, SKILLS } from '../datos/dndData';
import { CLASE_PROPIA_VACIA } from '../reglas/clasePropia';
import { opcionesLibro } from '../datos/ligaT3';
import { TIPO_CLASE } from '../reglas/bibliotecaTipos';
import { BarraBiblioteca, Plegable } from '../biblioteca/BibliotecaDnd';
import EditorRasgos from './EditorRasgos';

const ABS = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
const ARMADURAS = [['Ligera', 'Ligera'], ['Media', 'Media'], ['Pesada', 'Pesada'], ['escudo', 'Escudo']];
export default function PanelClasePropia({ ch, update, userId, esAdmin = false }) {
  const def = { ...CLASE_PROPIA_VACIA, ...(ch.clasePropia || {}) };
  const set = (patch) => update((c) => ({ clasePropia: { ...CLASE_PROPIA_VACIA, ...(c.clasePropia || {}), ...patch } }));
  const [busca, setBusca] = useState('');
  const [verLista, setVerLista] = useState(false);
  const [msg, setMsg] = useState('');
  const archivo = useRef(null);
  const aplicar = (nueva) => update(() => ({ clasePropia: nueva }));
  const elegidos = new Set(def.conjuros || []);

  const candidatos = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return SPELLS.filter((s) => !q || s.name.toLowerCase().includes(q) || (s.en || '').toLowerCase().includes(q))
      .sort((a, b) => a.lvl - b.lvl || a.name.localeCompare(b.name, 'es'));
  }, [busca]);

  const toggle = (lista, v) => (lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v]);
  const exportar = () => {
    const blob = new Blob([JSON.stringify({ tipo: 'zazu-clase-propia', version: 1, clase: def }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${(def.name || 'clase').replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'clase'}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const importar = async (file) => {
    try {
      const j = JSON.parse(await file.text());
      const c = j?.tipo === 'zazu-clase-propia' ? j.clase : null;
      if (!c || typeof c !== 'object') throw new Error();
      set({ ...CLASE_PROPIA_VACIA, ...c, conjuros: (c.conjuros || []).filter((id) => SPELLS.some((s) => s.id === id)) });
      setMsg(`Clase «${c.name}» cargada.`);
    } catch {
      setMsg('Ese archivo no es una clase exportada desde el Taller.');
    }
  };


  return (
    <div className="zc-box zcp">
      <h4>{def?.bib ? 'Clase del club' : 'Clase propia'}</h4>
      <Plegable def={def} resumen={TIPO_CLASE.resumen(def)}>
      <p className="zc-hint">Para clases de otros libros (por ejemplo, el Artificer). Escribe sus datos con el libro en la mano y publícala en la biblioteca del club{esAdmin ? ', o pásala como archivo .json' : ''}.</p>
      <BarraBiblioteca tipo={TIPO_CLASE} def={def} userId={userId} aplicar={aplicar} setMsg={setMsg} />
      <div className="zcp-acc">
        <button className="zc-btn" onClick={exportar}>Exportar clase (.json)</button>
        {esAdmin && <button className="zc-btn" onClick={() => archivo.current?.click()}>Importar clase</button>}
        {esAdmin && <input ref={archivo} type="file" accept="application/json,.json" hidden onChange={(e) => { if (e.target.files?.[0]) importar(e.target.files[0]); e.target.value = ''; }} />}
      </div>
      {msg && <p className="zc-hint" role="status">{msg}</p>}

      <div className="zc-row">
        <label className="zc-field"><span>Nombre de la clase</span><input value={def.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} /></label>
        <label className="zc-field"><span>Libro</span>
          <select value={def.libro || ''} onChange={(e) => set({ libro: e.target.value })}>
            <option value="">—</option>
            {opcionesLibro(def.libro).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </label>
      </div>
      <div className="zc-row">
        <label className="zc-field zc-narrow"><span>Dado de golpe</span>
          <select value={def.hitDie} onChange={(e) => set({ hitDie: Number(e.target.value) })}>
            {[6, 8, 10, 12].map((n) => <option key={n} value={n}>d{n}</option>)}
          </select>
        </label>
        <div className="zc-field"><span>Salvaciones (2)</span>
          <div className="zc-tags">
            {ABS.map((a) => (
              <button key={a} type="button" className={`zc-tag ${def.saves.includes(a) ? 'is-on' : ''}`}
                onClick={() => set({ saves: def.saves.includes(a) ? def.saves.filter((x) => x !== a) : [...def.saves, a].slice(-2) })}>{a}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="zc-row">
        <label className="zc-field zc-narrow"><span>Armas</span>
          <select value={def.armas} onChange={(e) => set({ armas: e.target.value })}>
            <option value="simples">Simples</option><option value="marciales">Simples y marciales</option>
          </select>
        </label>
        <div className="zc-field"><span>Armaduras</span>
          <div className="zc-tags">
            {ARMADURAS.map(([k, n]) => <button key={k} type="button" className={`zc-tag ${def.armaduras.includes(k) ? 'is-on' : ''}`} onClick={() => set({ armaduras: toggle(def.armaduras, k) })}>{n}</button>)}
          </div>
        </div>
      </div>
      <div className="zc-row">
        <label className="zc-field zc-narrow"><span>Habilidades a elegir</span>
          <input type="number" min="0" max="6" value={def.hab.n} onChange={(e) => set({ hab: { ...def.hab, n: Math.max(0, Math.min(6, Number(e.target.value) || 0)) } })} />
        </label>
        <label className="zc-field"><span>Niveles con mejora de característica</span>
          <input value={def.asi.join(', ')} placeholder="4, 8, 12, 16, 19" onChange={(e) => set({ asi: e.target.value.split(/[^\d]+/).map(Number).filter((n) => n >= 1 && n <= 20) })} />
        </label>
      </div>
      <details className="zcp-det">
        <summary>De qué lista elige sus habilidades {def.hab.lista.length ? `(${def.hab.lista.length})` : '(cualquiera)'}</summary>
        <div className="zc-tags">
          {SKILLS.map(([n]) => <button key={n} type="button" className={`zc-tag ${def.hab.lista.includes(n) ? 'is-on' : ''}`} onClick={() => set({ hab: { ...def.hab, lista: toggle(def.hab.lista, n) } })}>{n}</button>)}
        </div>
      </details>

      <p className="zl-sub">Magia</p>
      <div className="zc-row">
        <label className="zc-field"><span>¿Lanza conjuros?</span>
          <select value={def.caster} onChange={(e) => set({ caster: e.target.value })}>
            <option value="">No</option>
            <option value="full">Lanzador completo (como el Mago)</option>
            <option value="half">Medio lanzador (como el Paladín; el Artificer)</option>
            <option value="third">Tercio de lanzador (desde nivel 3)</option>
          </select>
        </label>
        {def.caster && (
          <label className="zc-field zc-narrow"><span>Característica</span>
            <select value={def.castAbility} onChange={(e) => set({ castAbility: e.target.value })}>
              {['INT', 'SAB', 'CAR'].map((a) => <option key={a}>{a}</option>)}
            </select>
          </label>
        )}
        {def.caster && (
          <label className="zc-field zc-narrow"><span>Trucos en nivel 1</span>
            <input type="number" min="0" max="6" value={def.trucos} onChange={(e) => set({ trucos: Math.max(0, Math.min(6, Number(e.target.value) || 0)) })} />
          </label>
        )}
        {def.caster && (
          <label className="zc-field zc-narrow"><span>Gana un truco en</span>
            <input value={(def.trucosSuben || [4, 10]).join(', ')} placeholder="4, 10" onChange={(e) => set({ trucosSuben: e.target.value.split(/[^\d]+/).map(Number).filter((n) => n >= 2 && n <= 20) })} />
          </label>
        )}
      </div>
      {def.caster && (
        <>
          <p className="zc-hint">Gana un truco más en los niveles {(def.trucosSuben || [4, 10]).join(' y ')}. Los preparados siguen la tabla de su tipo de lanzador. <b>{elegidos.size}</b> conjuros en su lista.{' '}
            <button className="zc-link" onClick={() => setVerLista((v) => !v)}>{verLista ? 'Cerrar lista' : 'Elegir su lista de conjuros'}</button>
          </p>
          {verLista && (
            <div className="zcp-lista">
              <input className="zc-spell-search" placeholder="Buscar en español o inglés…" value={busca} onChange={(e) => setBusca(e.target.value)} />
              <div className="zc-tags">
                {candidatos.map((s) => (
                  <button key={s.id} type="button" className={`zc-tag zc-tag-spell ${elegidos.has(s.id) ? 'is-on' : ''}`}
                    onClick={() => set({ conjuros: toggle(def.conjuros, s.id) })}>
                    {s.name} <small className="zc-en">{s.lvl === 0 ? 'truco' : `nv ${s.lvl}`}</small>
                  </button>
                ))}
              </div>
              <p className="zc-hint">Si un conjuro de su lista no está aquí, agrégalo en «Conjuros propios» (paso 4).</p>
            </div>
          )}
        </>
      )}

      <p className="zl-sub">Rasgos por nivel ({def.rasgos.length})</p>
      <p className="zc-hint">Cada rasgo se vuelve una carta al llegar a su nivel. Los de subclase usan el nombre de abajo. Puedes usar {'{prof}'}, {'{spellDC}'}, {'{INTn}'}… y se recalculan.</p>
      <label className="zc-field"><span>Nombre de la subclase</span><input value={def.subclase} maxLength={40} onChange={(e) => set({ subclase: e.target.value })} /></label>
      <EditorRasgos rasgos={def.rasgos} onChange={(rasgos) => set({ rasgos })} conSub
        ayudaEfectos="Se aplican al llegar a este nivel de la clase: +CA, competencias, conjuros siempre preparados… Aparecen en el desglose." />
      </Plegable>
    </div>
  );
}
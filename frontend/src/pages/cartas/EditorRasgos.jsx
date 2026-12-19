// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\EditorRasgos.jsx
// Lista de rasgos por nivel (clase propia, subclase escrita a mano y especie propia). Cada rasgo se vuelve
// una carta al llegar a su nivel y puede traer efectos que suman a la hoja.
import { useState } from 'react';
import EditorEfectos from './EditorEfectos';

const COSTES = [['Pasiva', 'Pasiva'], ['1A', 'Acción'], ['BA', 'Acción adicional'], ['1R', 'Reacción'], ['Gratis', 'Gratis'], ['1/Turno', '1 por turno']];
const RASGO_VACIO = { level: 1, name: '', cost: 'Pasiva', desc: '', left: '', right: '', uses: null, sub: false };

// conSub: muestra «Es de la subclase» · nivelMin: primer nivel posible · etiquetaNivel: «Nivel» o «Nivel de personaje»
export default function EditorRasgos({ rasgos, onChange, conSub = false, nivelMin = 1, etiquetaNivel = 'Nivel', ayudaEfectos }) {
  const lista = rasgos || [];
  const [draft, setDraft] = useState(null);
  const porNivel = [...lista].sort((a, b) => a.level - b.level);
  const guardar = () => {
    if (!draft?.name?.trim()) return;
    const r = { ...draft, id: draft.id || `r${Date.now()}`, level: Math.max(nivelMin, Math.min(20, Number(draft.level) || nivelMin)) };
    onChange(lista.some((x) => x.id === r.id) ? lista.map((x) => (x.id === r.id ? r : x)) : [...lista, r]);
    setDraft(null);
  };
  return (
    <>
      {porNivel.map((r) => (
        <div key={r.id} className="zc-custom-row">
          <span><b className="zcp-nv">Nv {r.level}</b> {r.name} <small className="zc-muted">{r.sub ? '· subclase' : ''}{r.uses?.n ? ` · ${r.uses.n}/${r.uses.rest}` : ''}{r.efectos?.length ? ` · ${r.efectos.length} efecto${r.efectos.length === 1 ? '' : 's'}` : ''}</small></span>
          <button className="zc-link" onClick={() => setDraft({ ...RASGO_VACIO, ...r })}>Editar</button>
          <button className="zc-link zc-danger" onClick={() => onChange(lista.filter((x) => x.id !== r.id))}>Quitar</button>
        </div>
      ))}
      {draft ? (
        <div className="zc-draft">
          <div className="zc-row">
            <label className="zc-field zc-narrow"><span>{etiquetaNivel}</span><input type="number" min={nivelMin} max="20" value={draft.level} onChange={(e) => setDraft({ ...draft, level: e.target.value })} /></label>
            <label className="zc-field"><span>Nombre</span><input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
          </div>
          <div className="zc-row">
            <label className="zc-field"><span>Coste</span>
              <select value={draft.cost} onChange={(e) => setDraft({ ...draft, cost: e.target.value })}>
                {COSTES.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
              </select>
            </label>
            <label className="zc-field zc-narrow"><span>Usos</span>
              <input type="number" min="0" max="20" value={draft.uses?.n || 0} onChange={(e) => setDraft({ ...draft, uses: Number(e.target.value) ? { n: Number(e.target.value), rest: draft.uses?.rest || 'DL' } : null })} />
            </label>
            {draft.uses?.n > 0 && (
              <label className="zc-field zc-narrow"><span>Se recupera</span>
                <select value={draft.uses.rest} onChange={(e) => setDraft({ ...draft, uses: { ...draft.uses, rest: e.target.value } })}>
                  <option value="DL">Descanso largo</option><option value="DC">Descanso corto</option>
                </select>
              </label>
            )}
          </div>
          <label className="zc-field"><span>Texto (admite &lt;b&gt;negrita&lt;/b&gt;)</span><textarea rows="4" value={draft.desc} onChange={(e) => setDraft({ ...draft, desc: e.target.value })} /></label>
          <div className="zc-row">
            <label className="zc-field"><span>Pie izquierdo</span><input value={draft.left} onChange={(e) => setDraft({ ...draft, left: e.target.value })} /></label>
            <label className="zc-field"><span>Pie derecho</span><input value={draft.right} onChange={(e) => setDraft({ ...draft, right: e.target.value })} /></label>
          </div>
          <EditorEfectos value={draft.efectos} onChange={(efectos) => setDraft({ ...draft, efectos })} ayuda={ayudaEfectos} />
          {conSub && <label className="zl-check"><input type="checkbox" checked={!!draft.sub} onChange={(e) => setDraft({ ...draft, sub: e.target.checked })} /><span>Es de la subclase</span></label>}
          <div className="zc-row-end">
            <button className="zc-btn zc-btn-ghost" onClick={() => setDraft(null)}>Cancelar</button>
            <button className="zc-btn zc-btn-gold" onClick={guardar} disabled={!draft.name.trim()}>Guardar rasgo</button>
          </div>
        </div>
      ) : (
        <button className="zc-btn" onClick={() => setDraft({ ...RASGO_VACIO, level: nivelMin })}>+ Rasgo</button>
      )}
    </>
  );
}
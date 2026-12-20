// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\PanelEspeciePropia.jsx
// Editor de la «especie propia» (especies de otros libros): tamaño, velocidad, visión y rasgos por nivel con efectos.
import { useState } from 'react';
import { opcionesLibro } from '../datos/ligaT3';
import { ESPECIE_PROPIA_VACIA } from '../reglas/especiePropia';
import { TIPO_ESPECIE } from '../reglas/bibliotecaTipos';
import { BarraBiblioteca, Plegable } from '../biblioteca/BibliotecaDnd';
import EditorRasgos from './EditorRasgos';

export default function PanelEspeciePropia({ ch, update, userId }) {
  const def = { ...ESPECIE_PROPIA_VACIA, ...(ch.especiePropia || {}) };
  const set = (patch) => update((c) => ({ especiePropia: { ...ESPECIE_PROPIA_VACIA, ...(c.especiePropia || {}), ...patch } }));
  const aplicar = (nueva) => update(() => ({ especiePropia: nueva }));
  const [msg, setMsg] = useState('');
  return (
    <div className="zc-box zcp">
      <h4>{def?.bib ? 'Especie del club' : 'Especie propia'}</h4>
      <Plegable def={def} resumen={TIPO_ESPECIE.resumen(def)}>
      <p className="zc-hint">Para especies de otros libros. Sus rasgos salen como cartas al llegar al nivel de personaje que indiques, y sus efectos (resistencias, conjuros, competencias…) se suman a tu hoja.</p>
      <BarraBiblioteca tipo={TIPO_ESPECIE} def={def} userId={userId} aplicar={aplicar} setMsg={setMsg} />
      {msg && <p className="zc-hint" role="status">{msg}</p>}
      <div className="zc-row">
        <label className="zc-field"><span>Nombre de la especie</span><input value={def.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} /></label>
        <label className="zc-field"><span>Libro</span>
          <select value={def.libro || ''} onChange={(e) => set({ libro: e.target.value })}>
            <option value="">—</option>
            {opcionesLibro(def.libro).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </label>
      </div>
      <div className="zc-row">
        <label className="zc-field zc-narrow"><span>Tamaño</span>
          <select value={def.size} onChange={(e) => set({ size: e.target.value })}>
            {['Pequeño', 'Mediano', 'Pequeño o Mediano'].map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
        <label className="zc-field zc-narrow"><span>Velocidad (pies)</span><input type="number" min="0" max="60" step="5" value={def.speed} onChange={(e) => set({ speed: Number(e.target.value) || 0 })} /></label>
        <label className="zc-field zc-narrow"><span>Visión en la oscuridad</span>
          <select value={def.darkvision} onChange={(e) => set({ darkvision: Number(e.target.value) })}>
            {[0, 60, 120].map((n) => <option key={n} value={n}>{n ? `${n} pies` : 'No'}</option>)}
          </select>
        </label>
      </div>
      <p className="zl-sub">Rasgos ({def.rasgos.length})</p>
      <p className="zc-hint">Pon 1 en el nivel si lo tiene desde el inicio. Los conjuros de la especie van como efecto «Conjuro» (1 vez gratis por descanso largo).</p>
      <EditorRasgos rasgos={def.rasgos} onChange={(rasgos) => set({ rasgos })} etiquetaNivel="Nivel de personaje"
        ayudaEfectos="Se aplican desde ese nivel de personaje: resistencias, sentidos, competencias, conjuros… Aparecen en el desglose." />
      </Plegable>
    </div>
  );
}

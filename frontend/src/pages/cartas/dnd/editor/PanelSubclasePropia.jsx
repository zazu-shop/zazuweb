// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\PanelSubclasePropia.jsx
// Subclase escrita a mano para una clase cargada (por ejemplo, una subclase de Pícaro de otro libro):
// nombre, libro, si lanza conjuros y sus rasgos por nivel (cartas con efectos). Se comparte en la biblioteca.
import { useMemo, useState } from 'react';
import { CLASSES } from '../datos/dndData';
import { opcionesLibro } from '../datos/ligaT3';
import { tipoSubclase } from '../reglas/bibliotecaTipos';
import { BarraBiblioteca, Plegable } from '../biblioteca/BibliotecaDnd';
import EditorRasgos from './EditorRasgos';

const VACIA = { name: '', libro: '', caster: '', castAbility: '', rasgos: [] };

export default function PanelSubclasePropia({ ch, update, userId, nombreClase, paraClase }) {
  const def = { ...VACIA, ...(ch.customSubclass || {}) };
  const set = (patch) => update((c) => ({ customSubclass: { ...VACIA, ...(c.customSubclass || {}), ...patch } }));
  const aplicar = (nueva) => update(() => ({ customSubclass: { ...VACIA, ...nueva } }));
  const tipo = useMemo(() => tipoSubclase(paraClase || ch.classId, nombreClase), [paraClase, ch.classId, nombreClase]);
  const [msg, setMsg] = useState('');
  return (
    <div className="zcp zcp-sub">
      <Plegable def={def} resumen={tipo.resumen(def)}>
      {(ch.classId !== 'propia' || paraClase) && <BarraBiblioteca tipo={tipo} def={def} userId={userId} aplicar={aplicar} setMsg={setMsg} sugerir={`Antes de escribirla, busca si alguien ya publicó esa subclase de ${nombreClase}.`} />}
      {msg && <p className="zc-hint" role="status">{msg}</p>}
      <div className="zc-row">
        <label className="zc-field"><span>Nombre</span>
          <input value={def.name} maxLength={40} placeholder="Ej: Embaucador Arcano" onChange={(e) => set({ name: e.target.value })} />
        </label>
        <label className="zc-field"><span>Libro</span>
          <select value={def.libro || ''} onChange={(e) => set({ libro: e.target.value })}>
            <option value="">—</option>
            {opcionesLibro(def.libro).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
          </select>
        </label>
      </div>
      <label className="zc-field"><span>¿Lanza conjuros?</span>
        <select value={def.caster ? def.castAbility : ''} onChange={(e) => set({ castAbility: e.target.value, caster: e.target.value ? 'third' : '' })}>
          <option value="">No (o ya lanza por su clase)</option>
          <option value="INT">Sí, 1/3 lanzador con INT</option>
          <option value="SAB">Sí, 1/3 lanzador con SAB</option>
          <option value="CAR">Sí, 1/3 lanzador con CAR</option>
        </select>
      </label>
      {def.caster && (
        <label className="zc-field"><span>Lista de conjuros</span>
          <select value={def.lista || ''} onChange={(e) => set({ lista: e.target.value })}>
            <option value="">Según su característica (INT Mago, SAB Clérigo, CAR Bardo)</option>
            {Object.entries(CLASSES).filter(([id, c]) => c.list && id !== 'propia').map(([id, c]) => <option key={id} value={c.list}>{c.name}</option>)}
          </select>
        </label>
      )}
      <p className="zl-sub">Rasgos de la subclase ({def.rasgos.length})</p>
      <p className="zc-hint">Cada rasgo sale como carta al llegar a su nivel de {nombreClase}. Los conjuros que siempre tiene preparados van como efecto «Conjuro».</p>
      <EditorRasgos rasgos={def.rasgos} onChange={(rasgos) => set({ rasgos })} nivelMin={3}
        ayudaEfectos="Se aplican al llegar a este nivel de la clase. Aparecen en el desglose." />
      </Plegable>
    </div>
  );
}

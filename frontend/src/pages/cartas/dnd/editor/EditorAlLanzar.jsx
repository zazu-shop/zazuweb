// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\EditorAlLanzar.jsx
// «Al lanzarlo»: lo que un conjuro propio o del club hace solo en el modo mazo y en la mesa (ver reglas/alLanzar.js).
import { CONDICIONES } from '../reglas/condiciones';
import { limpiarAlLanzar, textoAlLanzar } from '../reglas/alLanzar';

const CAR = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
const n = (v) => (v === '' ? '' : Math.max(0, Math.trunc(Number(v) || 0)));

export default function EditorAlLanzar({ valor, onCambiar }) {
  const a = valor || {};
  // Se guarda tal cual mientras se escribe; al guardar el conjuro se limpia (limpiarAlLanzar)
  const set = (patch) => onCambiar({ ...a, ...patch });
  const txtLista = (v) => (Array.isArray(v) ? v.join(', ') : v || '');
  const ext = a.extra || {}; const z = a.zona || {}; const inv = a.invoca || {};
  const setExt = (p) => set({ extra: { cuando: '1 vez por ronda', ...ext, ...p } });
  const setZ = (p) => set({ zona: { ...z, ...p } });
  const setInv = (p) => set({ invoca: { nombre: 'Invocación', casillas: 1, ...inv, ...p } });
  const resumen = textoAlLanzar(limpiarAlLanzar(a));
  return (
    <details className="zc-draft-sub" open={resumen.length > 0}>
      <summary><b>Al lanzarlo</b> <small className="zc-muted">{resumen.length ? resumen.map((t) => t.replace(/<[^>]+>/g, '')).join(' · ') : 'nada automático (opcional)'}</small></summary>
      <p className="zc-hint">Lo que el modo mazo y la mesa aplican solos. Los números «por nivel» se suman por cada nivel de espacio por encima del nivel del conjuro.</p>
      <div className="zc-row">
        <label className="zc-field zc-narrow"><span>PG temporales</span><input type="number" min="0" value={a.temp ?? ''} onChange={(e) => set({ temp: n(e.target.value) })} /></label>
        <label className="zc-field zc-narrow"><span>+ por nivel</span><input type="number" min="0" value={a.tempNivel ?? ''} onChange={(e) => set({ tempNivel: n(e.target.value) })} /></label>
        <label className="zl-check zp-check"><input type="checkbox" checked={!!a.terminaSinTemp} onChange={(e) => set({ terminaSinTemp: e.target.checked })} /><span>Termina sin esos PG</span></label>
        <label className="zc-field zc-narrow"><span>+ Velocidad</span><input type="number" min="0" step="5" value={a.vel ?? ''} onChange={(e) => set({ vel: n(e.target.value) })} /></label>
      </div>
      <div className="zc-row">
        <span className="zc-field-label">Ventaja en salvaciones</span>
        {CAR.map((c) => (
          <label key={c} className="zl-check zp-check"><input type="checkbox" checked={(a.ventSalv || []).includes(c)} onChange={(e) => set({ ventSalv: e.target.checked ? [...(a.ventSalv || []), c] : (a.ventSalv || []).filter((x) => x !== c) })} /><span>{c}</span></label>
        ))}
      </div>
      <label className="zc-field"><span>Resistencias tuyas (separadas por coma)</span><input value={txtLista(a.resist)} placeholder="fuego, frío…" onChange={(e) => set({ resist: e.target.value })} /></label>
      <div className="zc-row">
        <label className="zc-field"><span>Daño extra al impactar</span><input value={ext.dmg || ''} placeholder="2d6" onChange={(e) => (e.target.value ? setExt({ dmg: e.target.value }) : set({ extra: null }))} /></label>
        <label className="zc-field zc-narrow"><span>+ por nivel</span><input value={ext.nivel || ''} placeholder="1d6" onChange={(e) => setExt({ nivel: e.target.value })} /></label>
        <label className="zc-field"><span>Tipo</span><input value={ext.tipo || ''} placeholder="necrótico" onChange={(e) => setExt({ tipo: e.target.value })} /></label>
        <label className="zc-field"><span>Cuándo</span><input value={ext.cuando || ''} placeholder="1 vez por ronda" onChange={(e) => setExt({ cuando: e.target.value })} /></label>
      </div>
      <p className="zc-field-label">Zona que queda en el mapa (su área es la del alcance: «Emanación 10 pies», «esfera de 20 pies»…)</p>
      <div className="zc-row">
        <label className="zl-check zp-check"><input type="checkbox" checked={!!z.desvDistancia} onChange={(e) => setZ({ desvDistancia: e.target.checked })} /><span>Desventaja a distancia contra quien está dentro</span></label>
        <label className="zc-field"><span>Resistencias dentro</span><input value={txtLista(z.resist)} placeholder="fuego" onChange={(e) => setZ({ resist: e.target.value })} /></label>
        <label className="zc-field zc-narrow"><span>Crece (pies/nivel)</span><input type="number" min="0" step="5" value={z.nivelPies ?? ''} onChange={(e) => setZ({ nivelPies: n(e.target.value) })} /></label>
      </div>
      <p className="zc-field-label">Invocación en el mapa (enjambre, espíritu…)</p>
      <div className="zc-row">
        <label className="zc-field"><span>Nombre</span><input value={a.invoca ? inv.nombre || '' : ''} placeholder="Enjambre de alimañas" onChange={(e) => (e.target.value ? setInv({ nombre: e.target.value }) : set({ invoca: null }))} /></label>
        {a.invoca && (
          <>
            <label className="zc-field zc-narrow"><span>Tamaño</span>
              <select value={inv.casillas || 1} onChange={(e) => setInv({ casillas: Number(e.target.value) })}>
                <option value={1}>Mediano (1×1)</option><option value={2}>Grande (2×2)</option><option value={3}>Enorme (3×3)</option><option value={4}>Gigantesco (4×4)</option>
              </select>
            </label>
            <label className="zc-field zc-narrow"><span>Se mueve (pies)</span><input type="number" min="0" step="5" value={inv.sigue ?? ''} onChange={(e) => setInv({ sigue: n(e.target.value) })} /></label>
            <label className="zc-field zc-narrow"><span>Cobertura (+CA)</span><input type="number" min="0" max="5" value={inv.cobertura ?? ''} onChange={(e) => setInv({ cobertura: n(e.target.value) })} /></label>
          </>
        )}
      </div>
      {a.invoca && (
        <div className="zc-row">
          <label className="zc-field"><span>Daño al morder</span><input value={inv.dano || ''} placeholder="3d10" onChange={(e) => setInv({ dano: e.target.value })} /></label>
          <label className="zc-field zc-narrow"><span>+ por nivel</span><input value={inv.nivel || ''} placeholder="1d10" onChange={(e) => setInv({ nivel: e.target.value })} /></label>
          <label className="zc-field"><span>Tipo</span><input value={inv.tipo || ''} placeholder="perforante" onChange={(e) => setInv({ tipo: e.target.value })} /></label>
          <label className="zc-field zc-narrow"><span>Salvación</span><select value={inv.salva || 'DES'} onChange={(e) => setInv({ salva: e.target.value })}>{CAR.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
          <label className="zc-field zc-narrow"><span>Si falla</span><select value={inv.cond || ''} onChange={(e) => setInv({ cond: e.target.value })}><option value="">—</option>{CONDICIONES.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}</select></label>
          <label className="zl-check zp-check"><input type="checkbox" checked={inv.mitad !== false} onChange={(e) => setInv({ mitad: e.target.checked })} /><span>Mitad si la supera</span></label>
        </div>
      )}
    </details>
  );
}
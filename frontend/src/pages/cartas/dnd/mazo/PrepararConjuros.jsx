// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\mazo\PrepararConjuros.jsx
// Lista para marcar los conjuros preparados del día (Clérigo, Druida, Paladín y Mago cambian tras un Descanso Largo).
// Se usa en el paso 4 del asistente y en el modo mazo.

// base: lista de antes del descanso (Paladín y Explorador solo cambian UNO respecto de ella)
export default function PrepararConjuros({ pool, preparados, max, esMago, onCambio, compacto = false, base = null }) {
  const marcados = new Set(preparados);
  const n = marcados.size;
  const deBase = base ? new Set(base) : null;
  const nuevos = deBase ? [...marcados].filter((id) => !deBase.has(id)).length : 0;
  const tope = deBase ? Math.min(max, deBase.size) : max; // cambiar, no sumar
  const porNivel = {};
  [...pool].sort((a, b) => String(a.name).localeCompare(String(b.name), 'es', { sensitivity: 'base' })).forEach((s) => { (porNivel[s.lvl] = porNivel[s.lvl] || []).push(s); });
  const cambiar = (id) => {
    const nuevo = new Set(marcados);
    if (nuevo.has(id)) nuevo.delete(id);
    else nuevo.add(id);
    onCambio([...nuevo]);
  };
  return (
    <div className={`zc-preparar ${compacto ? 'is-compact' : ''}`}>
      <p className="zc-preparar-cuenta">
        Preparados: <b className={n > max ? 'zc-warn' : n === max ? 'is-ok' : ''}>{n} de {max}</b>
        {n < max ? <span> · te {max - n === 1 ? 'queda 1' : `quedan ${max - n}`}</span> : n > max ? <span className="zc-warn"> · sobran {n - max}</span> : <span className="is-ok"> · completo</span>}
      </p>
      {deBase && <p className="zc-hint">{nuevos ? 'Ya cambiaste tu conjuro de este descanso. Para elegir otro, vuelve a marcar el que quitaste.' : 'Desmarca uno y marca el nuevo: solo se puede cambiar uno por descanso largo.'}</p>}
      {pool.length === 0 && <p className="zc-hint">Primero elige conjuros {esMago ? 'para tu libro' : 'de tu lista'} en el paso 4.</p>}
      {Object.keys(porNivel).sort((a, b) => a - b).map((nv) => (
        <div key={nv} className="zc-preparar-nivel">
          <small>Nivel {nv}</small>
          {porNivel[nv].map((s) => {
            const on = marcados.has(s.id);
            return (
              <label key={s.id} className={`zc-preparar-item ${on ? 'is-on' : ''}`}>
                <input type="checkbox" checked={on} disabled={!on && (n >= tope || (deBase && !deBase.has(s.id) && nuevos >= 1))} onChange={() => cambiar(s.id)} />
                <span><b>{s.name}</b> <small>{s.en}</small>{esMago && s.ritual && !on ? <small className="zc-ritual"> · se puede lanzar como ritual igual</small> : null}</span>
              </label>
            );
          })}
        </div>
      ))}
    </div>
  );
}
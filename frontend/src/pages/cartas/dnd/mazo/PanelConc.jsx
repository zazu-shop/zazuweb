// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\mazo\PanelConc.jsx
// Panel de Concentración del modo mazo: rondas, daño recibido y salvación para mantenerla.

export function tiempoRondas(r) {
  if (r < 10) return `${r} ronda${r === 1 ? '' : 's'}`;
  if (r < 600) return `${r} rondas (~${Math.ceil(r / 10)} min)`;
  return `~${Math.round((r / 600) * 10) / 10} h`;
}

// Conjuro de concentración activo: rondas, salvación al recibir daño y soltar
export default function PanelConc({ conc, dano, aviso, onRonda, onSoltar, onMantener, onSalvar, onVer, onCerrarAviso }) {
  if (!conc) {
    return (
      <section className="zm-panel zm-conc is-fin" role="status">
        <p className="zm-conc-aviso">{aviso}</p>
        <button className="zm-chip-btn" onClick={onCerrarAviso}>Entendido</button>
      </section>
    );
  }
  const acabo = conc.ronda > conc.rondas;
  return (
    <section className={`zm-panel zm-conc ${acabo ? 'is-fin' : ''}`} aria-label="Concentración">
      <div className="zm-conc-cab">
        <span className="zm-conc-ico" aria-hidden="true">◉</span>
        <div className="zm-conc-txt">
          <p className="eyebrow">Concentrado en</p>
          <button className="zm-conc-nom" onClick={onVer}>{conc.name} <span aria-hidden="true">›</span></button>
          <small>{acabo ? `Duraba ${conc.dur}: ya terminó.` : `${conc.dur} · quedan ${tiempoRondas(conc.rondas - conc.ronda + 1)}`}</small>
        </div>
        {conc.rondas <= 100 && !acabo && (
          <div className="zm-conc-ronda" aria-label="Ronda">
            <span>ronda</span>
            <div>
              <button onClick={() => onRonda(-1)} aria-label="Ronda anterior">−</button>
              <b>{conc.ronda}<small>/{conc.rondas}</small></b>
              <button onClick={() => onRonda(1)} aria-label="Siguiente ronda">+</button>
            </div>
          </div>
        )}
      </div>
      {dano && !acabo && (
        <div className="zm-conc-dano">
          <p>Recibiste <b>{dano.dano}</b> de daño: salvación de Constitución <b>CD {dano.cd}</b> o pierdes la concentración.</p>
          <div className="zm-conc-acc">
            <button className="zm-chip-btn is-main" onClick={onSalvar}>Tirar salvación</button>
            <button className="zm-chip-btn" onClick={onMantener}>La pasé</button>
            <button className="zm-chip-btn is-mal" onClick={() => onSoltar('fallaste la salvación')}>Fallé</button>
          </div>
        </div>
      )}
      <div className="zm-conc-acc">
        {acabo
          ? <button className="zm-chip-btn is-main" onClick={() => onSoltar('')}>Quitar</button>
          : <button className="zm-chip-btn" onClick={() => onSoltar('')}>Terminar concentración</button>}
      </div>
      {!acabo && <p className="zm-small">Solo un conjuro de concentración a la vez. También se pierde si quedas Incapacitado.</p>}
    </section>
  );
}
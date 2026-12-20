// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\mazo\PanelConc.jsx
// Panel de Concentración del modo mazo: rondas, daño recibido y salvación para mantenerla.

export function tiempoRondas(r) {
  if (r < 10) return `${r} ronda${r === 1 ? '' : 's'}`;
  if (r < 600) return `${r} rondas (~${Math.ceil(r / 10)} min)`;
  return `~${Math.round((r / 600) * 10) / 10} h`;
}

// Conjuro de concentración activo, en una fila: nombre, tiempo, ronda y soltar. Si es una marca (Maleficio,
// Marca del Cazador) dice qué suma y a quién. Al recibir daño aparece la salvación para mantenerla.
export default function PanelConc({ conc, dano, aviso, marca = '', onRonda, onSoltar, onMantener, onSalvar, onVer, onCerrarAviso }) {
  if (!conc) {
    return (
      <section className="zm-panel zm-conc is-fin" role="status">
        <p className="zm-conc-aviso">{aviso}</p>
        <button className="zm-chip-btn" onClick={onCerrarAviso}>Entendido</button>
      </section>
    );
  }
  const acabo = conc.ronda > conc.rondas;
  const corta = conc.rondas <= 100; // en conjuros de 1 min o menos se lleva la cuenta de rondas
  return (
    <section className={`zm-panel zm-conc zm-conc-fila ${acabo ? 'is-fin' : ''}`} aria-label="Concentración"
      title="Solo un conjuro de concentración a la vez. Se pierde si quedas Incapacitado o fallas la salvación al recibir daño.">
      <div className="zm-conc-cab">
        <span className="zm-conc-ico" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></svg></span>
        <div className="zm-conc-txt">
          <button className="zm-conc-nom" onClick={onVer}>{conc.name} <span aria-hidden="true">›</span></button>
          <small>{acabo ? `ya terminó (${conc.dur})` : `concentración · ${corta ? `ronda ${conc.ronda}/${conc.rondas}` : `quedan ${tiempoRondas(conc.rondas - conc.ronda + 1)}`}`}</small>
        </div>
        {corta && !acabo && (
          <div className="zm-conc-pasos" aria-label="Ronda">
            <button onClick={() => onRonda(-1)} aria-label="Ronda anterior">−</button>
            <button onClick={() => onRonda(1)} aria-label="Siguiente ronda">+</button>
          </div>
        )}
        <button className={`zm-conc-soltar ${acabo ? 'is-main' : ''}`} onClick={() => onSoltar('')} aria-label={acabo ? 'Quitar' : `Terminar la concentración en ${conc.name}`}>
          {acabo ? 'Quitar' : 'Soltar'}
        </button>
      </div>
      {marca && !acabo && (
        <p className="zm-conc-marca"><b>{marca}</b> al impactar <b>solo a la criatura marcada</b>: elígelo en «Sumar al daño» de tus tiradas. Si cae a 0 PG, mueves la marca con tu Acción Adicional.</p>
      )}
      {dano && !acabo && (
        <div className="zm-conc-dano">
          <p>Recibiste <b>{dano.dano}</b> de daño: salvación de CON <b>CD {dano.cd}</b> o la pierdes.</p>
          <div className="zm-conc-acc">
            <button className="zm-chip-btn is-main" onClick={onSalvar}>Tirar salvación</button>
            <button className="zm-chip-btn" onClick={onMantener}>La pasé</button>
            <button className="zm-chip-btn is-mal" onClick={() => onSoltar('fallaste la salvación')}>Fallé</button>
          </div>
        </div>
      )}
    </section>
  );
}
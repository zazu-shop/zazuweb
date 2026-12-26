// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\mazo\AccionesComunes.jsx
// Las acciones que cualquier personaje puede hacer en su turno (PHB 2024), aunque no tenga una carta para ellas:
// Esquivar se activa como estado, Esconderse tira Sigilo, Agarrar y Empujar muestran su CD.
import { NOMBRE_CAR } from '../datos/caracteristicas';

const masMenos = (n) => (n >= 0 ? `+${n}` : `${n}`);

// En un combate de la mesa: bloqueo dice por qué no puedes (no es tu turno, ya usaste la acción) y onGastar
// cobra tu acción y lo anota en la crónica. Correr y Destrabarse los cobra la mesa al moverte.
export default function AccionesComunes({ velocidad, fue = 0, prof = 2, sigilo = null, esquivando = false, onEsquivar, onTirar, inmovil = false, enCombate = false, bloqueo = '', onGastar = () => {} }) {
  const usar = (texto) => <button type="button" disabled={!!bloqueo} title={bloqueo || 'Gasta tu acción del turno'} onClick={() => onGastar(texto)}>Usar</button>;
  const cd = 8 + fue + prof;
  const tirarSigilo = () => sigilo && (onGastar('intenta esconderse (Sigilo CD 15).'), onTirar({
    titulo: 'Esconderse · Sigilo', tipo: 'golpe', golpe: sigilo.mod, prueba: `Prueba de habilidad · ${NOMBRE_CAR[sigilo.ab] || 'Destreza'}`, desglose: sigilo.desglose,
    ventaja: (sigilo.desventaja || []).length ? 'desventaja' : 'normal',
    notasVentaja: [...(sigilo.desventaja || []).map((f) => `Desventaja por ${f}`), 'CD 15: si la superas quedas Invisible mientras no te vean ni te oigan, y el resultado es la CD para encontrarte.'],
  }));
  return (
    <details className="zm-panel zm-acciones-comunes">
      <summary><p className="eyebrow">Acciones de cualquiera</p><small>Esquivar, Correr, Esconderse, Agarrar…</small></summary>
      <ul>
        <li>
          <div><b>Esquivar</b> <small>acción</small><p>Hasta tu próximo turno los ataques contra ti tienen Desventaja y tienes Ventaja en salvaciones de DES. Se pierde si quedas Incapacitado o tu velocidad baja a 0.</p></div>
          <button type="button" onClick={onEsquivar} disabled={esquivando || inmovil || !!bloqueo} title={bloqueo || undefined} aria-pressed={esquivando}>{esquivando ? 'Esquivando' : 'Esquivar'}</button>
        </li>
        <li><div><b>Correr</b> <small>acción</small><p>Este turno te mueves <b>{velocidad} pies</b> más (tu velocidad otra vez).{enCombate ? ' En la mesa se cobra sola al moverte de más.' : ''}</p></div></li>
        <li><div><b>Destrabarse</b> <small>acción</small><p>Este turno tu movimiento no provoca ataques de oportunidad.{enCombate ? ' En la mesa lo eliges al moverte.' : ''}</p></div></li>
        <li>
          <div><b>Esconderse</b> <small>acción</small><p>Fuera de la vista de los enemigos, tras cobertura de tres cuartos o total, o en una zona muy oscura: prueba de Sigilo CD 15.</p></div>
          {sigilo && <button type="button" onClick={tirarSigilo} disabled={!!bloqueo} title={bloqueo || undefined}>Sigilo {masMenos(sigilo.mod)}</button>}
        </li>
        <li><div><b>Agarrar o Empujar</b> <small>golpe sin armas, en tu acción de Ataque</small><p>El objetivo (hasta un tamaño más que tú, a tu alcance) hace una salvación de FUE o DES (la elige el objetivo) contra <b>CD {cd}</b>. Si falla: queda Agarrado, o lo empujas 5 pies o lo Derribas. Necesitas una mano libre para agarrar.</p></div></li>
        <li><div><b>Ayudar</b> <small>acción</small><p>Ventaja para un aliado en su próxima prueba (si eres competente en ella) o en su próximo ataque contra un enemigo a 5 pies de ti.</p></div>{enCombate && usar('usa la acción Ayudar.')}</li>
        <li><div><b>Buscar · Estudiar · Influir</b> <small>acción</small><p>Una prueba de SAB (Buscar), INT (Estudiar) o CAR (Influir) que pide el DM. Tíralas desde «Salvaciones y habilidades».</p></div>{enCombate && usar('usa su acción para buscar, estudiar o influir.')}</li>
        <li><div><b>Preparar</b> <small>acción</small><p>Eliges un detonante y una acción (o moverte); la haces con tu reacción cuando ocurra. Un conjuro preparado pide Concentración.</p></div>{enCombate && usar('prepara una acción.')}</li>
        <li><div><b>Usar un objeto</b> <small>acción</small><p>Beber una poción, usar un objeto mágico que lo pida… Además, cada turno puedes interactuar gratis con un objeto (sacar un arma, abrir una puerta).</p></div>{enCombate && usar('usa un objeto.')}</li>
      </ul>
    </details>
  );
}
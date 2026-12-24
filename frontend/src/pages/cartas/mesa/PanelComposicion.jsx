// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\PanelComposicion.jsx
// «Composición del grupo»: qué papeles cubre el grupo, quién los cubre y qué falta, con sugerencias.
// Lo ven todos (jugadores y DM). Solo avisa: nunca impide armar el grupo que quieran.
import { useMemo } from 'react';
import SeccionMesa from '../dnd/mazo/SeccionMesa';
import { miembrosDelGrupo, resumenGrupo, NOMBRE_CLASE } from './composicion';

const ESTADO = { bien: 'Cubierto', flojo: 'Flojo', falta: 'Falta' };

export default function PanelComposicion({ participantes, plegado = false }) {
  const miembros = useMemo(() => miembrosDelGrupo(participantes), [participantes]);
  const r = useMemo(() => resumenGrupo(miembros), [miembros]);
  if (!miembros.length) return null;
  const faltan = r.roles.filter((x) => x.estado !== 'bien');
  return (
    <SeccionMesa activo id="mesa-composicion" titulo="Composición del grupo" abiertaInicial={!plegado} resumen={faltan.length ? `${faltan.length} por cubrir` : 'completo'}>
      <div className="zmesa-compo">
        <ul className="zmesa-compo-roles">
          {r.roles.map((x) => (
            <li key={x.k} className={`is-${x.estado}`} title={`${x.nombre}: ${x.que}`}>
              <b>{x.nombre}</b>
              <span className="zmesa-compo-pips" aria-label={`${ESTADO[x.estado]} (${x.max} de 3)`}>{[1, 2, 3].map((i) => <i key={i} className={i <= x.max ? 'on' : ''} />)}</span>
              <small>{x.quienes.length ? x.quienes.join(', ') : ESTADO[x.estado]}</small>
            </li>
          ))}
        </ul>
        <ul className="zmesa-compo-miembros">
          {r.filas.map((f) => <li key={f.id}><b>{f.nombre}</b><small>{NOMBRE_CLASE[f.clase] || ''}</small></li>)}
        </ul>
        {(r.avisos.length > 0 || faltan.length > 0) && (
          <div className="zmesa-compo-avisos">
            {r.avisos.map((a) => <p key={a} className="is-aviso">{a}</p>)}
            {faltan.map((x) => <p key={x.k} className={`is-${x.estado}`}><b>{x.nombre} · {ESTADO[x.estado].toLowerCase()}.</b> {x.sugerencia}</p>)}
          </div>
        )}
      </div>
    </SeccionMesa>
  );
}
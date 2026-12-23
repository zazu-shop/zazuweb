// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\MapaMesa.jsx
// Minimapa opcional: la imagen que sube el DM con una ficha redonda por participante, para ver dónde está
// cada uno de verdad. Las distancias y los ataques de oportunidad siguen saliendo de las casillas;
// el mapa es solo la ubicación. Se arrastra la ficha propia (el DM, cualquiera).
import { useRef, useState } from 'react';
import { ICONOS } from './npdGenericos';

export default function MapaMesa({ url, participantes, esDm, yoId, sel, turnoIds, onElegir, onSoltar }) {
  const caja = useRef(null);
  const [arrastre, setArrastre] = useState(null); // { id, mx, my }
  const posDe = (p, i) => {
    if (arrastre?.id === p.id) return arrastre;
    if (Number.isFinite(p.pos?.mx)) return { mx: p.pos.mx, my: p.pos.my };
    return { mx: 0.06 + (i % 12) * 0.075, my: 0.92 }; // sin ubicar: en fila abajo
  };
  const desde = (e) => {
    const r = caja.current.getBoundingClientRect();
    return { mx: Math.min(0.98, Math.max(0.02, (e.clientX - r.left) / r.width)), my: Math.min(0.98, Math.max(0.02, (e.clientY - r.top) / r.height)) };
  };
  return (
    <section className="zmesa-mapa" aria-label="Mapa de la escena">
      <div className="zmesa-mapa-caja" ref={caja}
        onPointerMove={(e) => arrastre && setArrastre({ ...arrastre, ...desde(e) })}
        onPointerUp={(e) => { if (!arrastre) return; const fin = desde(e); const a = arrastre; setArrastre(null); if (Math.hypot(fin.mx - a.x0, fin.my - a.y0) > 0.01) onSoltar(a.id, fin.mx, fin.my); }}
        onPointerLeave={() => setArrastre(null)}>
        <img src={url} alt="Mapa de la escena" draggable={false} />
        {participantes.map((p, i) => {
          const { mx, my } = posDe(p, i);
          const mueve = esDm || p.id === yoId;
          return (
            <button key={p.id} type="button" className={`zmesa-ficha lado-${p.lado}${sel === p.id ? ' is-sel' : ''}${turnoIds.has(p.id) ? ' is-activa' : ''}${p.datos?.caido ? ' is-caido' : ''}${p.oculto ? ' is-oculto' : ''}`}
              style={{ left: `${mx * 100}%`, top: `${my * 100}%`, touchAction: mueve ? 'none' : 'auto' }}
              onClick={(e) => onElegir(p, e)}
              onPointerDown={(e) => { if (!mueve) return; e.currentTarget.releasePointerCapture?.(e.pointerId); setArrastre({ id: p.id, mx, my, x0: mx, y0: my }); }}
              aria-label={`${p.datos?.nombre}${mueve ? ' (arrástrala para moverla)' : ''}`}>
              {p.datos?.arte ? <img src={p.datos.arte} alt="" draggable={false} /> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICONOS[p.datos?.icono] || ICONOS.humanoide} /></svg>}
              <span>{p.datos?.nombre}</span>
            </button>
          );
        })}
      </div>
      <p className="zmesa-leyenda">El mapa muestra dónde está cada uno; las distancias y los ataques de oportunidad se calculan con las casillas.</p>
    </section>
  );
}
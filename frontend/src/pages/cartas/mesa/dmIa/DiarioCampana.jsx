// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\dmIa\DiarioCampana.jsx
// Diario de una campaña narrativa: sesiones, lo que pasó, logros (hitos con su experiencia), pistas abiertas, PNJ
// conocidos y lugares visitados. Se ve en la mesa («Lo que pasó») y en «Tus campañas narrativas», y se puede bajar
// como texto. Todo sale de la configuración de la mesa: abrirlo no consulta nada más a Supabase.
import { diarioDe, textoDiario, fechaCorta, duracionTexto } from './campana';

export default function DiarioCampana({ cfg = {}, nombre = '', compacto = false }) {
  const d = diarioDe(cfg);
  const bajar = () => {
    const url = URL.createObjectURL(new Blob([textoDiario(nombre, cfg)], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url; a.download = `Diario ${String(nombre || 'campaña').replace(/[^\p{L}\p{N} _.-]/gu, '').trim() || 'campaña'}.txt`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const vacio = !d.resumen && !d.sesiones.length && !d.hitos.length && !d.pistas.length && !d.pnj.length;
  return (
    <div className="zdmia-resumen zdmia-diario" role="region" aria-label={`Diario de ${nombre || 'la campaña'}`}>
      <small>
        {d.aventura ? `${d.aventura} · ` : ''}
        {d.sesionActual ? `Sesión ${d.sesionActual} en curso` : `${d.sesiones.length} sesión${d.sesiones.length === 1 ? '' : 'es'} jugada${d.sesiones.length === 1 ? '' : 's'}`}
        {d.sesionActual && d.sesiones.length ? ` · ${d.sesiones.length} jugada${d.sesiones.length > 1 ? 's' : ''}` : ''}
      </small>
      {d.resumen ? <p>{d.resumen}</p> : <p className="zdmia-pensando">Aún no hay resumen: el DM lo hace cuando la conversación avanza o al terminar la sesión.</p>}
      {d.final && <p><b>Final.</b> {d.final}</p>}
      {d.hitos.length > 0 && <><b>Logros{d.pxTotal ? ` · ${d.pxTotal} PX por personaje` : ''}</b><ul>{d.hitos.map((h) => <li key={`${h.id}-${h.en || ''}`}>{h.texto || h.id}{h.px ? <i> · {h.px} PX</i> : null}</li>)}</ul></>}
      {d.pistas.length > 0 && <><b>Pistas abiertas</b><ul>{d.pistas.map((p) => <li key={p}>{p}</li>)}</ul></>}
      {d.pnj.length > 0 && <><b>Conocidos</b><ul>{d.pnj.map((p) => <li key={p.nombre}><i>{p.nombre}</i> · {p.nota}</li>)}</ul></>}
      {!compacto && d.lugares.length > 0 && <><b>Lugares</b><p>{d.lugares.join(' · ')}</p></>}
      {d.sesiones.length > 0 && <ol className="zdmia-sesiones">{d.sesiones.map((x) => <li key={x.n}><span>Sesión {x.n} · {x.titulo}</span><span>{fechaCorta(x.fin)} · {duracionTexto(x.minutos)}</span></li>)}</ol>}
      {!vacio && <button type="button" className="zmesa-enlace zdmia-bajar" onClick={bajar}>Descargar el diario (.txt)</button>}
    </div>
  );
}
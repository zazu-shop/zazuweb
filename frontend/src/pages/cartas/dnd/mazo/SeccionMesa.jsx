// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\mazo\SeccionMesa.jsx
// En el modo mesa cada parte del mazo (vida, reacciones, salvaciones, baúl…) es una sección que se pliega y que
// se puede fijar en la pantalla: fijada, flota sobre el mapa como una ventanita que se arrastra a donde quieras.
// Recuerda en este navegador si estaba abierta, fijada y dónde. Fuera de la mesa no cambia nada.
// «plano»: ocupa todo un panel de la barra lateral (ya tiene su título arriba); no se pliega, solo se fija.
import { createContext, useContext, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

// En la mesa, el modo mazo dice qué secciones se ven (la pestaña elegida en la barra derecha) y cada sección
// avisa si tiene algo que mostrar, para que solo aparezcan los íconos que sirven a ese personaje
export const CtxSecciones = createContext(null);
let zArriba = 10; // la ventana fijada que tocas pasa adelante

const leer = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? def; } catch { return def; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } };

export default function SeccionMesa({ activo, id, titulo, resumen = '', abiertaInicial = true, plano = false, fijadoComo = null, posInicial = '', children }) {
  const clave = `zazu_sec_${id}`;
  const [st, setSt] = useState(() => leer(clave, { abierta: abiertaInicial, fijada: false, x: 90, y: 130 }));
  const [destino, setDestino] = useState(null);
  const ctx = useContext(CtxSecciones);
  const hay = !!children;
  useEffect(() => {
    if (!activo || !hay || !ctx) return undefined;
    ctx.registrar(id, true);
    return () => ctx.registrar(id, false);
  }, [activo, hay, id, ctx?.registrar]); // eslint-disable-line react-hooks/exhaustive-deps
  const oculta = !!ctx?.visibles && !ctx.visibles.includes(id);
  useEffect(() => { if (activo) guardar(clave, st); }, [st, activo]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!activo || !st.fijada) return undefined;
    const buscar = () => setDestino(document.getElementById('zmesa-fijados'));
    buscar();
    const t = setTimeout(buscar, 300);
    return () => clearTimeout(t);
  }, [activo, st.fijada]);
  if (!activo) return children;
  if (!children) return null; // la parte no aplica a este personaje

  const arrastrar = (e) => {
    if (e.target.closest('button')) return;
    const caja = e.currentTarget.parentElement; const marco = caja.parentElement.getBoundingClientRect(); const r = caja.getBoundingClientRect();
    const dx = e.clientX - r.left; const dy = e.clientY - r.top;
    const mover = (ev) => setSt((s) => ({ ...s, x: Math.max(0, Math.min(marco.width - 140, ev.clientX - marco.left - dx)), y: Math.max(0, Math.min(marco.height - 50, ev.clientY - marco.top - dy)) }));
    const soltar = () => { window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', soltar); };
    window.addEventListener('pointermove', mover); window.addEventListener('pointerup', soltar);
  };
  // Esquina de abajo a la derecha: cambia el tamaño de la ventana fijada (se recuerda)
  const redimensionar = (e) => {
    e.preventDefault(); e.stopPropagation();
    const caja = e.currentTarget.parentElement; const r = caja.getBoundingClientRect(); const marco = caja.parentElement.getBoundingClientRect();
    const x0 = e.clientX; const y0 = e.clientY;
    const mover = (ev) => setSt((s) => ({ ...s, w: Math.round(Math.max(220, Math.min(marco.right - r.left - 4, r.width + ev.clientX - x0))), h: Math.round(Math.max(120, Math.min(marco.bottom - r.top - 4, r.height + ev.clientY - y0))) }));
    const soltar = () => { window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', soltar); };
    window.addEventListener('pointermove', mover); window.addEventListener('pointerup', soltar);
  };
  // Al fijar, la ventana nueva se corre un poco para no quedar encima de las otras fijadas
  const fijar = () => setSt((s) => {
    if (s.fijada) return { ...s, fijada: false, abierta: true };
    const capa = document.getElementById('zmesa-fijados');
    if (posInicial === 'derecha' && capa) return { ...s, fijada: true, abierta: true, x: Math.max(0, capa.clientWidth - 270), y: 150 };
    const n = document.querySelectorAll('#zmesa-fijados .zsm-flot').length;
    return { ...s, fijada: true, abierta: true, ...(n ? { x: 90 + n * 34, y: 200 + n * 34 } : {}) };
  });
  const alFrente = (e) => { zArriba += 1; e.currentTarget.style.zIndex = zArriba; };
  const pin = <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 3h6l-1 6 4 3v2H6v-2l4-3zM12 14v7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" /></svg>;
  return (
    <>
      {oculta ? null : plano ? (
        <section className={`zsm is-plano${st.fijada ? ' is-fijada' : ''}`}>
          {!st.fijada && <button className="zsm-pin zsm-pin-plano" onClick={fijar} title="Fijar en la pantalla (sobre el mapa)">{pin}<span>Fijar en pantalla</span></button>}
          {!st.fijada && children}
          {st.fijada && <p className="zsm-nota">Fijado en la pantalla. <button onClick={fijar}>Devolverlo aquí</button></p>}
        </section>
      ) : (
      <section data-sec={id} className={`zsm${st.abierta ? ' is-abierta' : ''}${st.fijada ? ' is-fijada' : ''}`}>
        <header className="zsm-cab">
          <button className="zsm-titulo" onClick={() => setSt((s) => ({ ...s, abierta: !s.abierta }))} aria-expanded={st.abierta}>
            <span className="zsm-flecha" aria-hidden="true">{st.abierta ? '▾' : '▸'}</span>{titulo}{resumen ? <small>{resumen}</small> : null}
          </button>
          <button className={`zsm-pin${st.fijada ? ' is-on' : ''}`} onClick={fijar} title={st.fijada ? 'Devolver al panel' : 'Fijar en la pantalla (sobre el mapa)'} aria-pressed={st.fijada}>{pin}</button>
        </header>
        {st.abierta && !st.fijada && <div className="zsm-cuerpo">{children}</div>}
        {st.fijada && <p className="zsm-nota">Fijada en la pantalla. <button onClick={fijar}>Devolverla aquí</button></p>}
      </section>
      )}
      {st.fijada && destino && createPortal(
        <div data-sec={id} onPointerDown={alFrente} className={`zsm-flot${st.w ? ' is-medida' : ''}${fijadoComo ? ' is-compacta' : ''}`} style={{ left: st.x, top: st.y, ...(st.w ? { width: st.w } : {}), ...(st.h && st.abierta ? { height: st.h, maxHeight: 'none' } : {}) }}>
          <header className="zsm-flot-cab" onPointerDown={arrastrar} title="Arrastra para moverla">
            <b>{titulo}</b>
            <button onClick={() => setSt((s) => ({ ...s, abierta: !s.abierta }))} title={st.abierta ? 'Plegar' : 'Desplegar'}>{st.abierta ? '–' : '+'}</button>
            <button onClick={fijar} title="Devolver al panel">{pin}</button>
          </header>
          {(st.abierta || plano) && <div className="zsm-flot-cuerpo zm-home zm-incrustado">{fijadoComo || children}</div>}
          {st.abierta && <span className="zsm-flot-redim" onPointerDown={redimensionar} title="Arrastra para cambiar el tamaño" aria-hidden="true" />}
        </div>,
        destino,
      )}
    </>
  );
}
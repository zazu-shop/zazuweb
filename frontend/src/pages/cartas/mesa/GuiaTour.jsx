// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\GuiaTour.jsx
// Guía paso a paso sobre la pantalla (como en muchos programas): oscurece todo menos una zona, la rodea con un marco
// dorado y explica para qué sirve. Cada paso dice dónde está su zona con una lista de selectores (el primero que
// esté visible); si una zona no está en pantalla (sin mapa todavía, otro tamaño de pantalla…), ese paso se salta.
// Se recuerda en el navegador que ya se vio (localStorage «zazu_guia_<id>») y se puede volver a abrir.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

const MARGEN = 8; // aire alrededor de la zona resaltada
const vista = (id) => { try { return localStorage.getItem(`zazu_guia_${id}`) === '1'; } catch { return false; } };
export const guiaVista = vista;
const marcarVista = (id) => { try { localStorage.setItem(`zazu_guia_${id}`, '1'); } catch { /* sin almacenamiento */ } };

// El primer elemento visible de la lista de selectores (ancho y alto reales, dentro de la pantalla)
function buscar(selectores = []) {
  for (const s of selectores) {
    let el = null;
    try { el = typeof s === 'function' ? s() : document.querySelector(s); } catch { el = null; }
    if (!el) continue;
    const r = el.getBoundingClientRect();
    if (r.width > 4 && r.height > 4 && getComputedStyle(el).visibility !== 'hidden') return el;
  }
  return null;
}

/**
 * pasos: [{ en: ['selector', …], titulo, texto }]
 * abierta: si se muestra · onCerrar(): al terminar o saltar (ya quedó marcada como vista)
 */
export default function GuiaTour({ id, pasos, abierta, onCerrar }) {
  const [i, setI] = useState(0);
  const [caja, setCaja] = useState(null); // rectángulo de la zona del paso actual
  const [tarjeta, setTarjeta] = useState({ top: 0, left: 0 });
  const refTarjeta = useRef(null);
  const [visibles, setVisibles] = useState(null); // null: todavía no se miró qué zonas hay

  // Al abrir: solo los pasos cuya zona existe ahora
  useEffect(() => {
    if (!abierta) { setVisibles(null); return; }
    setVisibles(pasos.filter((p) => buscar(p.en)));
    setI(0);
  }, [abierta]); // eslint-disable-line react-hooks/exhaustive-deps

  const paso = abierta && visibles ? visibles[i] : null;
  const total = visibles?.length || 0;

  const cerrar = useCallback(() => { marcarVista(id); onCerrar?.(); }, [id, onCerrar]);

  // Medir la zona (y seguirla si la pantalla cambia: paneles que se abren, giro del celular, desplazamiento)
  useLayoutEffect(() => {
    if (!paso) return undefined;
    let vivo = true;
    const medir = () => {
      if (!vivo) return;
      const el = buscar(paso.en);
      if (!el) { setCaja(null); return; }
      const r = el.getBoundingClientRect();
      setCaja({ x: r.left - MARGEN, y: r.top - MARGEN, w: r.width + MARGEN * 2, h: r.height + MARGEN * 2 });
    };
    const el = buscar(paso.en);
    el?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    medir();
    const t = setInterval(medir, 400);
    window.addEventListener('resize', medir);
    window.addEventListener('scroll', medir, true);
    return () => { vivo = false; clearInterval(t); window.removeEventListener('resize', medir); window.removeEventListener('scroll', medir, true); };
  }, [paso]);

  // Ubicar la explicación: debajo de la zona si cabe, si no arriba, si no a un lado; siempre dentro de la pantalla.
  // En pantallas angostas va abajo, de lado a lado.
  useLayoutEffect(() => {
    if (!paso) return;
    const t = refTarjeta.current;
    const W = window.innerWidth; const H = window.innerHeight;
    const tw = t?.offsetWidth || 320; const th = t?.offsetHeight || 160;
    // Pantallas angostas: de lado a lado, abajo; arriba si la zona está en la mitad de abajo (la caja de texto)
    if (W < 640 || !caja) { setTarjeta(caja && caja.y + caja.h / 2 > H / 2 ? { arriba: true } : { abajo: true }); return; }
    const centroX = caja.x + caja.w / 2;
    const left = Math.max(12, Math.min(W - tw - 12, centroX - tw / 2));
    if (caja.y + caja.h + th + 14 < H) { setTarjeta({ top: caja.y + caja.h + 10, left }); return; }
    if (caja.y - th - 14 > 0) { setTarjeta({ top: caja.y - th - 10, left }); return; }
    const top = Math.max(12, Math.min(H - th - 12, caja.y + caja.h / 2 - th / 2));
    setTarjeta(caja.x + caja.w + tw + 14 < W ? { top, left: caja.x + caja.w + 10 } : { top, left: Math.max(12, caja.x - tw - 10) });
  }, [caja, paso]);

  // Teclado: flechas para moverse, Esc para salir
  useEffect(() => {
    if (!paso) return undefined;
    const tecla = (e) => {
      // Mientras la guía está abierta, las teclas son suyas (las flechas no mueven la ficha en el mapa)
      if (['Escape', 'ArrowRight', 'ArrowLeft', 'Enter'].includes(e.key)) e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); cerrar(); }
      else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); if (i < total - 1) setI(i + 1); else cerrar(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); if (i > 0) setI(i - 1); }
    };
    window.addEventListener('keydown', tecla, true);
    return () => window.removeEventListener('keydown', tecla, true);
  }, [paso, i, total, cerrar]);

  // Si la guía se abrió y ninguna zona está en pantalla, se cierra sola (sin marcarla como vista)
  useEffect(() => { if (abierta && visibles && visibles.length === 0) onCerrar?.(); }, [abierta, visibles]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!paso) return null;
  return createPortal(
    <div className="zguia" role="dialog" aria-modal="true" aria-label={`Guía: ${paso.titulo}`}>
      {/* El fondo oscuro con un hueco en la zona (sombra enorme alrededor del marco); los clics no pasan */}
      <div className="zguia-velo" onClick={(e) => e.stopPropagation()} />
      {caja && <div className="zguia-hueco" style={{ left: caja.x, top: caja.y, width: caja.w, height: caja.h }} />}
      <div ref={refTarjeta} className={`zguia-tarjeta${tarjeta.abajo ? ' is-abajo' : ''}${tarjeta.arriba ? ' is-arriba' : ''}`} style={tarjeta.abajo || tarjeta.arriba ? undefined : { top: tarjeta.top, left: tarjeta.left }}>
        <small className="zguia-n">{i + 1} de {total}</small>
        <h3>{paso.titulo}</h3>
        <p>{paso.texto}</p>
        <div className="zguia-botones">
          <button type="button" className="zguia-saltar" onClick={cerrar}>Saltar la guía</button>
          <span>
            {i > 0 && <button type="button" className="zmesa-btn" onClick={() => setI(i - 1)}>Anterior</button>}
            <button type="button" className="zmesa-btn is-oro" autoFocus onClick={() => (i < total - 1 ? setI(i + 1) : cerrar())}>{i < total - 1 ? 'Siguiente' : 'Listo, a jugar'}</button>
          </span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
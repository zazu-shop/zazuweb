// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\liga\Carrusel.jsx
// Carrusel sin barra de desplazamiento a la vista (como el de Planes): se mueve con las flechas, los puntos o el
// dedo. Hay un punto por cada posición a la que se puede llegar, no uno por tarjeta.
import { Children, useEffect, useRef, useState } from 'react';

export default function Carrusel({ etiqueta, clase = '', children }) {
  const pista = useRef(null);
  const [en, setEn] = useState(0);
  const [posiciones, setPosiciones] = useState(1);
  const n = Children.count(children);
  const medir = () => {
    const el = pista.current; const t = el?.children?.[0];
    if (!el || !t) return;
    const hueco = parseFloat(getComputedStyle(el).columnGap) || 0;
    const paso = t.getBoundingClientRect().width + hueco;
    const visibles = Math.max(1, Math.floor((el.clientWidth + hueco + 2) / paso));
    const p = Math.max(1, el.children.length - visibles + 1);
    setPosiciones(p);
    setEn(Math.min(p - 1, Math.round(el.scrollLeft / paso)));
  };
  useEffect(() => {
    medir();
    const el = pista.current;
    if (typeof ResizeObserver === 'undefined' || !el) { window.addEventListener('resize', medir); return () => window.removeEventListener('resize', medir); }
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    return () => ro.disconnect();
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  const irA = (i) => {
    const el = pista.current; const t = el?.children?.[Math.max(0, Math.min(posiciones - 1, i))];
    if (t) el.scrollTo({ left: t.offsetLeft - el.children[0].offsetLeft, behavior: 'smooth' });
  };
  const teclas = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); irA(en + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); irA(en - 1); }
  };
  return (
    <div className={`zlt-carr ${clase}`}>
      <div className="zlt-carr-fila">
        {posiciones > 1 && <button type="button" className="zlt-carr-nav" aria-label="Anterior" disabled={en === 0} onClick={() => irA(en - 1)}>‹</button>}
        <div className="zlt-carr-pista" ref={pista} onScroll={medir} onKeyDown={teclas} aria-label={etiqueta} tabIndex={0}>{children}</div>
        {posiciones > 1 && <button type="button" className="zlt-carr-nav" aria-label="Siguiente" disabled={en >= posiciones - 1} onClick={() => irA(en + 1)}>›</button>}
      </div>
      {posiciones > 1 && (
        <div className="zlt-carr-puntos">
          {Array.from({ length: posiciones }, (_, i) => <button key={i} type="button" aria-label={`Ir a la posición ${i + 1}`} className={i === en ? 'is-on' : ''} onClick={() => irA(i)} />)}
        </div>
      )}
    </div>
  );
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\CartaTrench.jsx
// Carta de Trench Crusade (63.5 × 88.9 mm, igual que las de D&D). Componente propio: los cambios aquí
// no tocan las cartas de D&D. El texto se reduce solo si no cabe.
import { Brillo } from '../comun/componentes/Carta';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { dibujo, esVectorial } from '../comun/arte/arteVectorial';
import { conSaltos } from '../comun/saltos';

// Etiquetas y títulos largos: letra más compacta en vez de cortarlos
const largo = (t, n) => (String(t || '').length > n + 8 ? 'is-muy-largo' : String(t || '').length > n ? 'is-largo' : '');

export default function CartaTrench({ card, art, onClick, completa = null }) {
  const bodyRef = useRef(null);

  // Ajusta el tamaño del texto para que quepa (búsqueda binaria)
  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el) return undefined;
    const ajustar = () => {
      let lo = 6.2;
      let hi = 12.5;
      el.style.fontSize = hi + 'px';
      if (el.scrollHeight <= el.clientHeight + 1) return;
      for (let i = 0; i < 7; i++) {
        const mid = (lo + hi) / 2;
        el.style.fontSize = mid + 'px';
        if (el.scrollHeight > el.clientHeight + 1) hi = mid; else lo = mid;
      }
      el.style.fontSize = lo + 'px';
    };
    ajustar();
    let vivo = true;
    if (document.fonts?.status !== 'loaded') document.fonts?.ready.then(() => { if (vivo) ajustar(); });
    return () => { vivo = false; };
  }, [card.desc, card.layout]);

  // Arte: imagen subida, dibujo elegido ("vec:<id>") o el dibujo propio de la carta
  const elegido = esVectorial(art);
  const svg = useMemo(() => (elegido ? dibujo(art.slice(4)) : art ? '' : card.svg), [art, elegido, card.svg]);

  return (
    <article className={`zc-card tc-card zc-theme-${card.theme} ${card.layout ? `zc-layout-${card.layout}` : ''} ${completa ? 'zc-full' : ''}`} onClick={onClick}
      style={completa ? { '--zc-full': `url("${completa}")` } : undefined}>
      {completa && <span className="zc-full-bg" aria-hidden="true" />}
      <div className="zc-frame">
        <div className="zc-gem">
          <span className="zc-gem-cost">{card.cost}</span>
          {card.costSub ? <span className="zc-gem-sub">{card.costSub}</span> : null}
        </div>
        <div className="zc-pill">{card.tag}</div>
        <div className="zc-art">
          {art && !elegido ? <img src={art} alt="" /> : <div className="zc-art-svg" dangerouslySetInnerHTML={{ __html: svg }} />}
        </div>
        <div className={`zc-ribbon ${largo(card.name, 24)}`}><h3>{card.name}</h3></div>
        <div className="zc-parchment">
          <div ref={bodyRef} className="zc-body" dangerouslySetInnerHTML={{ __html: conSaltos(card.desc) }} />
          <div className="zc-footer">
            <span className={`zc-badge-left ${largo(card.left, 22)}`}>{card.left}</span>
            <span className={`zc-badge-right ${largo(card.right, 14)}`}>{card.right}</span>
          </div>
        </div>
      </div>
      {completa && <Brillo />}
    </article>
  );
}
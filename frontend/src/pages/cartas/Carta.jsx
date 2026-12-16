// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\Carta.jsx
import { useLayoutEffect, useMemo, useRef } from 'react';
import { vectorArt, dibujo, esVectorial } from './arteVectorial';

// Casillas de usos para marcar a lápiz en la carta impresa
function usosHtml(u) {
  if (!u || !u.n) return '';
  const descanso = u.rest === 'DC' ? 'Descanso corto' : u.short ? `${u.short === 1 ? 'uno' : u.short} en Descanso corto y todos en Descanso largo` : 'Descanso largo';
  const marcas = u.n <= 10 ? '<span class="zc-uses-boxes">' + '○'.repeat(u.n).split('').join(' ') + '</span>' : `____ / ${u.n}`;
  return `<div class="zc-uses"><b>${u.label === 'gratis' ? 'Uso gratis' : 'Usos'}:</b> ${marcas} <i>· se recupera en ${descanso}</i></div>`;
}

// Carta de juego (63.5 × 88.9 mm). El texto se reduce solo si no cabe.
export default function Carta({ card, art, onClick }) {
  const bodyRef = useRef(null);

  // Ajusta el tamaño del texto para que quepa (búsqueda binaria: pocas mediciones)
  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el) return undefined;
    const ajustar = () => {
      let lo = 6.4;
      let hi = card.kind === 'hero' ? 10.5 : 12.5;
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
    // Cuando terminan de cargar las fuentes cambian las medidas: se vuelve a ajustar
    let vivo = true;
    if (document.fonts?.status !== 'loaded') document.fonts?.ready.then(() => { if (vivo) ajustar(); });
    return () => { vivo = false; };
  }, [card.desc, card.req, card.uses, card.kind]);

  // Sin imagen subida: dibujo vectorial (no ocupa espacio y se imprime nítido)
  // o el dibujo elegido a mano ("vec:<id>")
  const elegido = esVectorial(art);
  const svg = useMemo(() => (elegido ? dibujo(art.slice(4)) : art ? '' : vectorArt(card)), [art, elegido, card.key, card.kind, card.school]);

  return (
    <article className={`zc-card zc-theme-${card.theme} ${card.kind === 'hero' ? 'zc-hero' : ''}`} onClick={onClick}>
      <div className="zc-frame">
        <div className="zc-gem">
          <span className="zc-gem-cost">{card.cost}</span>
          {card.costSub ? <span className="zc-gem-sub">{card.costSub}</span> : null}
        </div>
        <div className="zc-pill">{card.tag}</div>

        <div className="zc-art">
          {art && !elegido ? (
            <img src={art} alt="" />
          ) : (
            <div className="zc-art-svg" dangerouslySetInnerHTML={{ __html: svg }} />
          )}
        </div>

        <div className="zc-ribbon"><h3>{card.name}</h3></div>

        <div className="zc-parchment">
          <div
            ref={bodyRef}
            className="zc-body"
            dangerouslySetInnerHTML={{ __html: (card.desc || '') + (card.req ? `<div class="zc-req"><b>Requisitos:</b> ${card.req}</div>` : '') + usosHtml(card.uses) }}
          />
          <div className="zc-footer">
            <span className="zc-badge-left">{card.left}</span>
            <span className={`zc-badge-right ${card.passive ? 'is-passive' : ''}`}>{card.right}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

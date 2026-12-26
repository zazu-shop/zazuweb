// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\retro\CartaRetro.jsx
// Carta en modo retro (el diseño aprobado): coste invertido y tipo arriba, una franja con un ícono de trazo grueso
// (o el sprite de pixel art del personaje en su carta de héroe), el nombre en letra pixelada, el dato clave, el texto
// de reglas y el pie. Mide lo mismo que la carta normal (240 × 336), así encaja en la grilla, la mano y la vista grande.
import { useLayoutEffect, useMemo, useRef } from 'react';
import { SpriteSvg, haySprite } from '../../mesa/sprites';
import { vectorArt, dibujo, esVectorial } from '../arte/arteVectorial';
import { usePixelArte } from './pixelArte';
import { useRetro } from './retro';

const ICONOS = {
  reaccion: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
  weapon: 'M4 20l9-9M14 4l6 6-8 8-6-6zM3 21l3-3',
  spell: 'M12 3v18M3 12h18M6 6l12 12M18 6L6 18',
  cantrip: 'M12 5v14M5 12h14',
  class: 'M4 5h7v14H4zM13 5h7v14h-7z',
  subclass: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  granted: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z',
  species: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0',
  hero: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0',
  custom: 'M12 3l8 9-8 9-8-9z',
  item: 'M9 3h6l-1 4h-4zM7 8h10l2 12H5z', // objeto mágico: frasco
};
export const iconoRetro = (card) => (/^1R$/i.test(card?.cost || '') ? ICONOS.reaccion : ICONOS[card?.theme] || ICONOS.custom);

const usosTexto = (u) => (u?.n ? `${u.label === 'gratis' ? 'gratis' : `${u.n} uso${u.n === 1 ? '' : 's'}`} · ${u.rest === 'DC' ? 'desc. corto' : u.rest === 'T' ? 'temporada' : 'desc. largo'}` : '');

export default function CartaRetro({ card, art = '', sprite = '', onClick }) {
  const cuerpo = useRef(null);
  const modo = useRetro() || 'claro';
  // Su dibujo de siempre, en pixel art: la imagen subida o el dibujo vectorial (elegido a mano o automático)
  const fuente = useMemo(() => {
    if (art && !esVectorial(art)) return { img: art };
    const svg = esVectorial(art) ? dibujo(art.slice(4)) : card.svg || vectorArt(card);
    return svg ? { svg } : null;
  }, [art, card.key, card.kind, card.school, card.svg]); // eslint-disable-line react-hooks/exhaustive-deps
  const pixel = usePixelArte(card.kind === 'hero' && haySprite(sprite) ? null : fuente, modo);
  // El texto se achica hasta caber (pocas mediciones)
  useLayoutEffect(() => {
    const el = cuerpo.current;
    if (!el) return;
    let lo = 7; let hi = 11.5;
    el.style.fontSize = `${hi}px`;
    if (el.scrollHeight <= el.clientHeight + 1) return;
    for (let i = 0; i < 6; i++) {
      const mid = (lo + hi) / 2;
      el.style.fontSize = `${mid}px`;
      if (el.scrollHeight > el.clientHeight + 1) hi = mid; else lo = mid;
    }
    el.style.fontSize = `${lo}px`;
  }, [card.desc, card.req, card.uses, card.reaccion]);

  const conSprite = card.kind === 'hero' && haySprite(sprite);
  const reac = card.reaccion ? `<p class="zr-carta-reac"><b>Reacción</b>${card.reaccion.cuando ? `: ${card.reaccion.cuando}` : ''}</p>` : '';
  const html = reac + (card.desc || card.sinTexto || '') + (card.req ? `<p class="zr-carta-req"><b>Requisitos:</b> ${card.req}</p>` : '');
  // El pie no repite los usos si la etiqueta de la izquierda ya los dice («2 usos/DL»)
  const usos = /uso/i.test(card.left || '') ? '' : usosTexto(card.uses);
  return (
    <article className={`zr-carta${card.kind === 'hero' ? ' is-heroe' : ''}${card.fac ? ` zr-fac zr-fac-${card.fac.id}` : ''}`} onClick={onClick}
      style={card.fac ? { '--fac': card.fac.color, '--fac2': card.fac.color2 } : undefined}>
      <header className="zr-carta-cab">
        <span className="zr-carta-coste">{card.cost}{card.costSub ? <small>{card.costSub}</small> : null}</span>
        <span className="zr-carta-tipo">{card.tag}</span>
      </header>
      <div className="zr-carta-arte">
        {conSprite
          ? <SpriteSvg k={sprite} className="zr-sprite" />
          : pixel ? <img className="zr-carta-pixel zr-sin-filtro" src={pixel} alt="" />
          : <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" strokeLinejoin="miter"><path d={iconoRetro(card)} /></svg>}
      </div>
      <h3 className="zr-carta-nom">{card.name}{card.en ? <small>{card.en}</small> : null}</h3>
      {card.right && <b className="zr-carta-clave">{card.right}</b>}
      <div ref={cuerpo} className="zr-carta-texto" dangerouslySetInnerHTML={{ __html: html }} />
      <footer className="zr-carta-pie"><span>{card.left}</span><span>{usos}</span></footer>
    </article>
  );
}
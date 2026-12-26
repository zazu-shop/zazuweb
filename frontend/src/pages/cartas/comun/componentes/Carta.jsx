// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\componentes\Carta.jsx
import { useLayoutEffect, useMemo, useRef } from 'react';
import { vectorArt, dibujo, esVectorial } from '../arte/arteVectorial';
import { alcanceDe, dibujoArea, dibujoAlcance, textosReverso, PIES_CASILLA } from '../../dnd/datos/dndAlcance';
import { libroDe } from '../../dnd/datos/ligaT3';
import { usePixelArte } from '../retro/pixelArte';
import { conSaltos } from '../saltos';

// Multiclase: abreviatura, color y nombre de cada clase
export const SELLO_CLASE = {
  barbaro: ['BÁR', '#b91c1c', 'Bárbaro'], bardo: ['BAR', '#db2777', 'Bardo'], clerigo: ['CLÉ', '#ca8a04', 'Clérigo'], druida: ['DRU', '#15803d', 'Druida'],
  guerrero: ['GUE', '#78716c', 'Guerrero'], monje: ['MON', '#0891b2', 'Monje'], paladin: ['PAL', '#d97706', 'Paladín'], explorador: ['EXP', '#4d7c0f', 'Explorador'],
  picaro: ['PÍC', '#334155', 'Pícaro'], hechicero: ['HEC', '#dc2626', 'Hechicero'], brujo: ['BRU', '#7e22ce', 'Brujo'], mago: ['MAG', '#1d4ed8', 'Mago'],
  propia: ['PRO', '#0f766e', 'Clase propia'],
};

// Casillas de usos para marcar a lápiz en la carta impresa
function usosHtml(u) {
  if (!u || !u.n) return '';
  const descanso = u.rest === 'DC' ? 'Descanso corto' : u.rest === 'T' ? 'la próxima temporada' : u.short ? `${u.short === 1 ? 'uno' : u.short} en Descanso corto y todos en Descanso largo` : 'Descanso largo';
  const marcas = u.n <= 10 ? '<span class="zc-uses-boxes">' + '○'.repeat(u.n).split('').join(' ') + '</span>' : `____ / ${u.n}`;
  // Objetos: cargas que no vuelven (C) o que se recargan con su propio plazo (X: la Campanilla del magen, 1d6 días)
  const cola = u.rest === 'C' ? 'no se recuperan' : u.rest === 'X' ? 'recarga según el objeto' : u.rec ? `vuelven ${u.rec} al amanecer` : `se recupera en ${descanso}`;
  return `<div class="zc-uses"><b>${u.label === 'gratis' ? 'Uso gratis' : u.rest === 'C' ? 'Cargas' : 'Usos'}:</b> ${marcas} <i>· ${cola}</i></div>`;
}

// Carta de juego (63.5 × 88.9 mm). El texto se reduce solo si no cabe.
// Dorso de carta con el arte del jugador (o el dorso de la casa si no subió ninguno)
export function DorsoArte({ card, fondo, onClick }) {
  return (
    <article className={`zc-card zc-back zc-dorso zc-theme-${card.theme}`} onClick={onClick}>
      {fondo
        ? <img className="zc-dorso-img" src={fondo} alt="" />
        : (
          <div className="zc-frame zc-dorso-casa">
            <svg viewBox="0 0 100 140" aria-hidden="true">
              <rect x="6" y="6" width="88" height="128" rx="6" fill="none" stroke="#E8C468" strokeWidth="1.2" />
              <rect x="11" y="11" width="78" height="118" rx="4" fill="none" stroke="#E8C468" strokeWidth=".5" strokeDasharray="2 2" />
              <circle cx="50" cy="70" r="28" fill="rgba(124,77,190,.35)" stroke="#E8C468" strokeWidth="1.2" />
              <polygon points="50,46 56,63 74,63 60,74 65,92 50,81 35,92 40,74 26,63 44,63" fill="rgba(232,196,104,.3)" stroke="#E8C468" strokeWidth="1" />
              <text x="50" y="122" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="9" fill="#E8C468" letterSpacing="3">ZAZU</text>
            </svg>
          </div>
        )}
    </article>
  );
}

// Reverso: alcance y área en cuadrícula (1 casilla = 5 pies)
//   modo 'cuadricula': siempre la cuadrícula (las cartas sin distancias muestran el arte del dorso)
//   modo 'mixto': la cuadrícula sobre el arte del dorso cuando la carta tiene distancias; si no, el arte
//   modo 'arte': solo el arte del dorso
export function Reverso({ card, onClick, fondo = null, modo = 'mixto' }) {
  const info = useMemo(() => alcanceDe(card), [card.key, card.desc, card.rango]);
  const figura = useMemo(() => {
    if (!info) return '';
    if (info.area) return dibujoArea(info.area);
    if (info.alcance && (info.alcance.tipo === 'toque' || info.alcance.tipo === 'cuerpo')) return dibujoAlcance(info.alcance);
    if (info.alcance?.tipo === 'distancia') return dibujoAlcance(info.alcance);
    return '';
  }, [info]);
  const lineas = info ? textosReverso(info) : [];
  if (modo === 'arte' || !info) return <DorsoArte card={card} fondo={fondo} onClick={onClick} />;
  const conFondo = modo === 'mixto' && fondo;
  return (
    <article className={`zc-card zc-back zc-theme-${card.theme} ${conFondo ? 'zc-back-con-arte' : ''}`} onClick={onClick}
      style={conFondo ? { '--zc-dorso': `url("${fondo}")` } : undefined}>
      <div className="zc-frame">
        <div className="zc-back-head">
          <h3>{card.name}</h3>
          <small>Cuadrícula · 1 casilla = {PIES_CASILLA} pies</small>
        </div>
        <>
            <dl className="zc-back-datos">
              {lineas.map((l) => (
                <div key={l.k}><dt>{l.k}</dt><dd><b>{l.v}</b>{l.s ? <small>{l.s}</small> : null}</dd></div>
              ))}
            </dl>
            {figura && <div className="zc-back-grid" dangerouslySetInnerHTML={{ __html: figura }} />}
            <p className="zc-back-ley">
              <span className="zc-ley-yo" /> tú
              {info.area ? <><span className="zc-ley-area" /> área{info.area.forma === 'esfera' || info.area.forma === 'cilindro' ? <> · <span className="zc-ley-punto" /> centro</> : null}</> : <><span className="zc-ley-area" /> hasta donde llegas, en cualquier dirección</>}
              {info.area && info.alcance?.tipo === 'distancia' ? <> · lo colocas hasta a {info.alcance.casillas} casillas</> : null}
            </p>
        </>
      </div>
    </article>
  );
}

// Etiquetas del pie: si el texto es largo, letra más compacta en vez de cortarlo con «…»
const largo = (t, n) => (String(t || '').length > n + 8 ? 'is-muy-largo' : String(t || '').length > n ? 'is-largo' : '');

// pixel: el arte en pixel art de colores (el estilo del juego en el modo mazo y la mesa; el editor y lo impreso no)
export default function Carta({ card, art, onClick, reverso = false, fondoReverso = null, modoReverso = 'mixto', completa = null, pixel = false }) {
  if (reverso) return <Reverso card={card} onClick={onClick} fondo={fondoReverso} modo={modoReverso} />;
  return <CartaFrente card={card} art={art} onClick={onClick} completa={completa} pixel={pixel} />;
}

// Brillo holográfico y destellos de las cartas especiales (arte en toda la carta)
export function Brillo() {
  return (
    <>
      <span className="zc-holo" aria-hidden="true" />
      <span className="zc-destellos" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</span>
    </>
  );
}

// Aviso de reacción: se puede usar fuera de tu turno (el disparador solo si el texto no lo dice ya)
function reaccionHtml(card) {
  if (!card.reaccion) return '';
  const cuando = card.reaccion.cuando;
  const yaDice = cuando && String(card.desc || '').replace(/<[^>]+>/g, '').toLowerCase().includes(cuando.slice(0, 18).toLowerCase());
  return `<div class="zc-reac"><b>⟲ Reacción</b> · también fuera de tu turno${cuando && !yaDice ? `: ${cuando}` : ''}</div>`;
}

function CartaFrente({ card, art, onClick, completa = null, pixel = false }) {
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
  }, [card.desc, card.req, card.uses, card.kind, card.layout, card.reaccion]);

  // Sin imagen subida: dibujo vectorial (no ocupa espacio y se imprime nítido)
  // o el dibujo elegido a mano ("vec:<id>")
  const elegido = esVectorial(art);
  const svg = useMemo(() => (elegido ? dibujo(art.slice(4)) : art ? '' : card.svg || vectorArt(card)), [art, elegido, card.key, card.kind, card.school, card.svg]);
  const fuentePx = useMemo(() => (!pixel ? null : art && !elegido ? { img: art } : svg ? { svg } : null), [pixel, art, elegido, svg]);
  const artePx = usePixelArte(fuentePx, 'color', card.kind === 'hero' ? [60, 60] : [64, 48]);

  return (
    <article className={`zc-card zc-theme-${card.theme} ${card.kind === 'hero' ? 'zc-hero' : ''} ${card.layout ? `zc-layout-${card.layout}` : ''} ${completa ? 'zc-full' : ''}${card.fac ? ` zc-fac zc-fac-${card.fac.id}` : ''}`} onClick={onClick}
      style={{ ...(completa ? { '--zc-full': `url("${completa}")` } : {}), ...(card.fac ? { '--fac': card.fac.color, '--fac2': card.fac.color2 } : {}) }}>
      {completa && <span className="zc-full-bg" aria-hidden="true" />}
      <div className="zc-frame">
        <div className="zc-gem">
          <span className="zc-gem-cost">{card.cost}</span>
          {card.costSub ? <span className="zc-gem-sub">{card.costSub}</span> : null}
        </div>
        <div className="zc-pill">{card.tag}</div>
        {card.libro && libroDe(card.libro)?.abrev && (
          // Libro del que sale la carta (PHB = lo cargado de base) · en rojo si no está en los libros de la partida
          <span className={`zc-sello-libro ${card.fueraDeLibros ? 'is-fuera' : ''}`} title={`${libroDe(card.libro).name}${card.fueraDeLibros ? ' · no está en los libros de esta partida' : ''}`}>{libroDe(card.libro).abrev}</span>
        )}
        {card.clase && SELLO_CLASE[card.clase] && (
          // Multiclase: sello de color de la clase a la que pertenece la carta
          <span className="zc-sello-clase" style={{ '--sc': SELLO_CLASE[card.clase][1] }} title={SELLO_CLASE[card.clase][2]}>{SELLO_CLASE[card.clase][0]}</span>
        )}

        <div className="zc-art">
          {artePx ? (
            <img className="zc-art-pixel" src={artePx} alt="" />
          ) : art && !elegido ? (
            <img src={art} alt="" />
          ) : (
            <div className="zc-art-svg" dangerouslySetInnerHTML={{ __html: svg }} />
          )}
        </div>

        <div className={`zc-ribbon ${largo(card.name, 24)}`}><h3>{card.name}</h3>{card.en ? <small className="zc-ribbon-en">{card.en}</small> : null}</div>

        <div className="zc-parchment">
          <div
            ref={bodyRef}
            className="zc-body"
            dangerouslySetInnerHTML={{ __html: reaccionHtml(card) + (conSaltos(card.desc) || (card.sinTexto ? `<span class="zc-sintexto">${card.sinTexto}</span>` : '')) + (card.req ? `<div class="zc-req"><b>Requisitos:</b> ${card.req}</div>` : '') + usosHtml(card.uses) }}
          />
          <div className="zc-footer">
            <span className={`zc-badge-left ${largo(card.left, 22)}`}>{card.left}</span>
            <span className={`zc-badge-right ${card.passive ? 'is-passive' : ''} ${largo(card.right, 14)}`}>{card.right}</span>
          </div>
        </div>
      </div>
      {completa && <Brillo />}
    </article>
  );
}
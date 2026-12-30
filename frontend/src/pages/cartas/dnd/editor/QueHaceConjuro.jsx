// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\QueHaceConjuro.jsx
// «¿Qué hace?» de un truco o conjuro mientras se elige (editor y asistente de subir de nivel): como las cartas están
// ocultas y en el celular no se ven bien, un botón «?» junto a cada conjuro abre su ficha con el texto, el tiempo,
// el alcance, la duración y los componentes, y los números del personaje ya puestos (CD, dados de truco).
//   <BotonQueHace conjuro={s} d={d} elegido={…} onElegir={() => …} />   (va junto al botón del conjuro)
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { fichaConjuro } from '../reglas/dndCalc';

// El texto de los conjuros trae <b>, <i> y <br>; también puede venir de contenido del club: se escapa todo y se
// vuelven a permitir solo esas marcas
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
export const htmlSeguro = (t) => String(t || '').replace(/[&<>"]/g, (c) => ESC[c])
  .replace(/&lt;(\/?)(b|i|em|strong)&gt;/gi, '<$1$2>').replace(/&lt;br\s*\/?&gt;/gi, '<br>');

// destino: dentro de la página de cartas (para que tome sus colores, la Liga y el modo retro); si no, el body
export function FichaConjuro({ conjuro, d, elegido = null, bloqueado = '', onElegir = null, onCerrar, destino = null }) {
  const f = fichaConjuro(conjuro, d);
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onCerrar(); } };
    window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true);
  }, [onCerrar]);
  if (!f) return null;
  const datos = [['Tiempo', f.tiempo + (f.ritual ? ' · o como ritual (+10 min)' : '')], ['Alcance', f.alcance], ['Duración', f.duracion + (f.conc && !/conc/i.test(f.duracion) ? ' · Concentración' : '')], ['Componentes', f.componentes]].filter(([, v]) => v);
  return createPortal(
    <div className="zc-qh-velo" role="dialog" aria-modal="true" aria-labelledby="zc-qh-titulo" onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }}>
      <section className="zc-qh">
        <header className="zc-qh-cab">
          <div>
            <p className="zc-qh-eyebrow">{f.nivelTexto}{f.escuela ? ` · ${f.escuela}` : ''}{f.conc ? ' · Concentración' : ''}{f.ritual ? ' · Ritual' : ''}</p>
            <h3 id="zc-qh-titulo">{f.nombre}</h3>
            {f.en && <small className="zc-qh-en">{f.en}</small>}
          </div>
          <button type="button" className="zc-qh-x" onClick={onCerrar} aria-label="Cerrar">×</button>
        </header>
        {datos.length > 0 && <dl className="zc-qh-datos">{datos.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        <div className="zc-qh-texto" dangerouslySetInnerHTML={{ __html: htmlSeguro(f.texto) || 'Sin descripción.' }} />
        <footer className="zc-qh-pie">
          {bloqueado ? <p className="zc-qh-nota">{bloqueado}</p> : onElegir && (
            <button type="button" className={`zc-btn${elegido ? ' zc-btn-ghost' : ' zc-btn-gold'}`} onClick={() => { onElegir(); onCerrar(); }}>{elegido ? 'Quitar' : 'Elegir'}</button>
          )}
          <button type="button" className="zc-btn zc-btn-ghost" onClick={onCerrar}>Cerrar</button>
        </footer>
      </section>
    </div>,
    destino || document.body,
  );
}

/** El conjuro con su botón «?» al lado (no cambia el tamaño del botón del conjuro: va en una esquina) */
export function ConQueHace({ conjuro, d, elegido, bloqueado, onElegir, children }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef(null);
  return (
    <span className="zc-tag-qh" ref={caja}>
      {children}
      <button type="button" className="zc-qh-boton" onClick={(e) => { e.stopPropagation(); setAbierto(true); }} aria-label={`Qué hace ${conjuro.name}`} title="¿Qué hace?">?</button>
      {abierto && <FichaConjuro conjuro={conjuro} d={d} elegido={elegido} bloqueado={bloqueado} onElegir={onElegir} onCerrar={() => setAbierto(false)} destino={caja.current?.closest('.zc-page, .zm-overlay')} />}
    </span>
  );
}

// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\componentes\EditorArte.jsx
import { useEffect, useRef, useState } from 'react';

// Editor de encuadre: mueves y haces zoom sobre la imagen antes de guardarla en la carta.
// Solo se guarda el recorte final (640 × 320 para el arte; 640 × 896 para el reverso de carta completa),
// así cada imagen sigue pesando poco.
const ANCHO = 640;

function cargar(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:/.test(src)) img.crossOrigin = 'anonymous'; // imágenes ya subidas a Supabase
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export default function EditorArte({ src, titulo, onGuardar, onCancelar, alto = 320 }) {
  const W = ANCHO;
  const H = alto;
  const esCarta = alto > ANCHO;
  const [img, setImg] = useState(null);
  const [error, setError] = useState('');
  const [vista, setVista] = useState({ s: 1, x: 0, y: 0 }); // escala y posición en píxeles de salida
  const marco = useRef(null);
  const arrastre = useRef(null);

  // Escalas de referencia: "llenar" cubre todo el marco; "completa" muestra la imagen entera
  const llenar = img ? Math.max(W / img.width, H / img.height) : 1;
  const completa = img ? Math.min(W / img.width, H / img.height) : 1;
  const minimo = Math.min(llenar, completa);
  const maximo = llenar * 4;

  const centrar = (s, im = img) => ({ s, x: (W - im.width * s) / 2, y: (H - im.height * s) / 2 });

  useEffect(() => {
    let vivo = true;
    cargar(src).then((im) => {
      if (!vivo) return;
      setImg(im);
      // Por defecto: llenar el marco, centrado
      const s = Math.max(W / im.width, H / im.height);
      setVista({ s, x: (W - im.width * s) / 2, y: (H - im.height * s) / 2 });
    }).catch(() => setError('No se pudo abrir la imagen.'));
    return () => { vivo = false; };
  }, [src]);

  // Mantiene la imagen dentro del marco (si es más chica que el marco, puede moverse dentro de él)
  const limitar = (v) => {
    if (!img) return v;
    const iw = img.width * v.s;
    const ih = img.height * v.s;
    const x = iw >= W ? Math.min(0, Math.max(W - iw, v.x)) : Math.max(0, Math.min(W - iw, v.x));
    const y = ih >= H ? Math.min(0, Math.max(H - ih, v.y)) : Math.max(0, Math.min(H - ih, v.y));
    return { ...v, x, y };
  };

  // Zoom alrededor de un punto del marco (el centro, o donde está el cursor)
  const zoom = (nueva, cx = W / 2, cy = H / 2) => setVista((v) => {
    const s = Math.max(minimo, Math.min(maximo, nueva));
    const k = s / v.s;
    return limitar({ s, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k });
  });

  const factor = () => (marco.current ? W / marco.current.clientWidth : 1);

  const bajar = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    arrastre.current = { px: e.clientX, py: e.clientY, x: vista.x, y: vista.y };
  };
  const mover = (e) => {
    const a = arrastre.current;
    if (!a) return;
    const f = factor();
    setVista((v) => limitar({ ...v, x: a.x + (e.clientX - a.px) * f, y: a.y + (e.clientY - a.py) * f }));
  };
  const soltar = () => { arrastre.current = null; };
  const rueda = (e) => {
    const r = marco.current.getBoundingClientRect();
    const f = factor();
    zoom(vista.s * (e.deltaY < 0 ? 1.08 : 1 / 1.08), (e.clientX - r.left) * f, (e.clientY - r.top) * f);
  };

  // Teclado: flechas mueven, + y − hacen zoom
  const tecla = (e) => {
    const paso = e.shiftKey ? 40 : 10;
    const mapa = { ArrowLeft: [paso, 0], ArrowRight: [-paso, 0], ArrowUp: [0, paso], ArrowDown: [0, -paso] };
    if (mapa[e.key]) { e.preventDefault(); setVista((v) => limitar({ ...v, x: v.x + mapa[e.key][0], y: v.y + mapa[e.key][1] })); }
    if (e.key === '+' || e.key === '=') zoom(vista.s * 1.1);
    if (e.key === '-') zoom(vista.s / 1.1);
    if (e.key === 'Escape') onCancelar();
  };

  const guardar = () => {
    const canvas = document.createElement('canvas');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    // Fondo para cuando la imagen no llena el marco ("Ver completa")
    const g = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.6);
    g.addColorStop(0, '#3a2156'); g.addColorStop(1, '#0d0a12');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, vista.x, vista.y, img.width * vista.s, img.height * vista.s);
    try {
      let url = canvas.toDataURL('image/webp', 0.8);
      if (!url.startsWith('data:image/webp')) url = canvas.toDataURL('image/jpeg', 0.8);
      onGuardar(url);
    } catch {
      setError('Esta imagen no se puede recortar desde el servidor. Súbela de nuevo desde tu equipo.');
    }
  };

  const pct = img ? Math.round(((vista.s - minimo) / (maximo - minimo)) * 100) : 0;

  return (
    <div className="zc-modal no-print" role="dialog" aria-modal="true" aria-label="Ajustar imagen" onClick={(e) => e.target === e.currentTarget && onCancelar()}>
      <div className="zc-modal-box zc-editor-arte">
        <h4>Ajustar imagen{titulo ? ` · ${titulo}` : ''}</h4>
        <p className="zc-hint">Arrastra la imagen para moverla y usa el zoom (o la rueda del ratón / dos dedos). {esCarta ? 'El marco es la carta completa (63 × 89 mm).' : 'Lo que queda dentro del arco es lo que se ve en la carta.'}</p>
        {error && <p className="zc-warn">{error}</p>}
        <div
          ref={marco}
          className={`zc-editor-marco ${esCarta ? 'is-carta' : ''}`}
          tabIndex={0}
          onPointerDown={bajar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}
          onWheel={rueda} onKeyDown={tecla}
        >
          {img && (
            <img
              src={img.src} alt="" draggable={false}
              style={{
                left: `${(vista.x / W) * 100}%`, top: `${(vista.y / H) * 100}%`,
                width: `${((img.width * vista.s) / W) * 100}%`, height: `${((img.height * vista.s) / H) * 100}%`,
              }}
            />
          )}
          {!esCarta && <div className="zc-editor-arco" aria-hidden="true" />}
        </div>
        <div className="zc-editor-ctrl">
          <button className="zc-btn zc-btn-ghost" onClick={() => zoom(vista.s / 1.15)} aria-label="Alejar">−</button>
          <input type="range" min="0" max="100" value={pct} aria-label="Zoom"
            onChange={(e) => zoom(minimo + (Number(e.target.value) / 100) * (maximo - minimo))} />
          <button className="zc-btn zc-btn-ghost" onClick={() => zoom(vista.s * 1.15)} aria-label="Acercar">+</button>
        </div>
        <div className="zc-editor-ctrl">
          <button className="zc-link" onClick={() => img && setVista(limitar({ ...centrar(llenar), y: 0 }))}>Llenar (arriba)</button>
          <button className="zc-link" onClick={() => img && setVista(centrar(llenar))}>Llenar (centro)</button>
          <button className="zc-link" onClick={() => img && setVista(centrar(completa))}>Ver completa</button>
        </div>
        <div className="zc-nav">
          <button className="zc-btn zc-btn-ghost" onClick={onCancelar}>Cancelar</button>
          <button className="zc-btn" disabled={!img} onClick={guardar}>Usar este encuadre</button>
        </div>
      </div>
    </div>
  );
}

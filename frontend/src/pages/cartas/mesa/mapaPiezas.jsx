// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\mapaPiezas.jsx
// Piezas del dibujo del mapa táctico que se usan en la mesa y fuera de ella (impresión, ejemplos de Planes):
// colores del terreno, los muebles vistos desde arriba y las casillas de un nivel (suelo, muros, puertas, rejas, agua).
// No dependen del estado de la mesa: reciben el nivel y el tamaño de la casilla (C) y devuelven SVG.
import { OBJETOS, COBERTURA, celda, esReja, ambienteDe } from './reglasTablero';
import { SPRITE_DE_OBJETO, Sprite } from './sprites';
import { cuadriculaDeSprite, cuadriculaDeDatos, escalar, pasadasPara, PixelGrid } from './escalaPixel';

export const COLOR_TERRENO = { '~': '#1d4f7a', ',': '#3f8fa8', '=': '#7a5534', b: '#6b4728', '^': '#b4380c' };
const mezclar = (c1, c2, t) => { const h = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16); return `#${[0, 1, 2].map((i) => Math.round(h(c1, i) * t + h(c2, i) * (1 - t)).toString(16).padStart(2, '0')).join('')}`; };
export const colorCelda = (ch, a) => (ch === '~' && a.agua ? a.agua : ch === ',' ? mezclar(a.agua || '#2f7fa0', a.suelo || '#8f7d52', 0.6) : COLOR_TERRENO[ch]);

// ---------- Muebles dibujados (vista desde arriba)
// mmCasilla: al imprimir en alta calidad, los mm reales de cada casilla: el pixel art se agranda con Scale2x
// (más píxeles) según lo que va a medir en el papel. En pantalla va 0 y se dibuja tal cual.
export function Mueble({ o, C, elegido = false, fantasma = false, pixel = false, mmCasilla = 0 }) {
  const d = OBJETOS[o.k] || {};
  // Los que tienen frente se dibujan en su posición base (mirando arriba) y se giran
  const giro = d.dirigido ? (o.rot || 0) : 0;
  const W0 = o.w * C; const H0 = o.h * C;
  const W = d.dirigido ? (d.w || o.w) * (o.esc || 1) * C : W0; const H = d.dirigido ? (d.h || o.h) * (o.esc || 1) * C : H0; const p = Math.min(Math.max(0.5, C * 0.08), Math.min(W, H) / 4);
  const hor = W >= H; const cx = W / 2; const cy = H / 2; const r = Math.min(W, H) / 2 - p;
  const linea = { stroke: 'rgba(0,0,0,.45)', strokeWidth: Math.max(1, C * 0.05), fill: 'none' };
  const tablas = (n) => Array.from({ length: n - 1 }, (_, i) => (hor
    ? <line key={i} x1={p * 2} x2={W - p * 2} y1={p + ((H - 2 * p) * (i + 1)) / n} y2={p + ((H - 2 * p) * (i + 1)) / n} {...linea} />
    : <line key={i} y1={p * 2} y2={H - p * 2} x1={p + ((W - 2 * p) * (i + 1)) / n} x2={p + ((W - 2 * p) * (i + 1)) / n} {...linea} />));
  const caja = (rx = 3, color = d.color) => (
    <rect
      x={p}
      y={p}
      width={Math.max(0, W - 2 * p)}
      height={Math.max(0, H - 2 * p)}
      rx={rx}
      fill={color}
      stroke="rgba(0,0,0,.55)"
    />
  );
  const llama = (s = r) => <path d={`M${cx} ${cy - s * 0.8}c${s * 0.5} ${s * 0.5} ${s * 0.6} ${s * 0.9} 0 ${s * 1.5}c${-s * 0.6} ${-s * 0.6} ${-s * 0.5} ${-s} 0 ${-s * 1.5}z`} fill="#f59e0b" stroke="#b45309" />;
  let cuerpo;
  if (pixel && SPRITE_DE_OBJETO[o.k]) {
    // Pixel art: el sprite ocupa el objeto (los que tienen frente giran con él)
    const k = SPRITE_DE_OBJETO[o.k];
    return (
      <g transform={`translate(${o.x * C} ${o.y * C})`} opacity={fantasma ? 0.55 : 1} pointerEvents="none">
        <title>{d.nombre}</title>
        {(() => {
          const ww = giro ? W : W0; const hh = giro ? H : H0;
          let dib = <Sprite k={k} w={ww} h={hh} />;
          if (mmCasilla > 0) {
            const g = cuadriculaDeSprite(k);
            const n = g ? pasadasPara((Math.max(ww, hh) / C) * mmCasilla, Math.max(g.length, g[0].length)) : 0;
            if (n) dib = <PixelGrid g={escalar(g, n, k)} w={ww} h={hh} />;
          }
          return giro ? <g transform={`translate(${W0 / 2} ${H0 / 2}) rotate(${giro}) translate(${-W / 2} ${-H / 2})`}>{dib}</g> : dib;
        })()}
        {elegido && <rect x="1" y="1" width={W0 - 2} height={H0 - 2} fill="none" stroke="#e8c468" strokeWidth="2.5" strokeDasharray="5 3" />}
      </g>
    );
  }
  if (o.px?.f?.length) {
    // Objeto propio: su pixel art (en su posición base, y girado si se giró)
    const pw = o.px.f[0].length; const ph = o.px.f.length;
    const rot = o.rot || 0; const de = rot % 180 === 90;
    const Wb = de ? H0 : W0; const Hb = de ? W0 : H0; const kx = Wb / pw; const ky = Hb / ph;
    const rects = [];
    const gp = mmCasilla > 0 ? cuadriculaDeDatos(o.px) : null;
    const np = gp ? pasadasPara((Math.max(Wb, Hb) / C) * mmCasilla, Math.max(pw, ph)) : 0;
    if (np) rects.push(<PixelGrid key="g" g={escalar(gp, np, `${o.pid || o.id}:${pw}x${ph}`)} w={Wb} h={Hb} />);
    else o.px.f.forEach((fila, py) => {
      let px = 0;
      while (px < fila.length) {
        const c = fila[px]; if (c === '.') { px++; continue; }
        let n = 1; while (fila[px + n] === c) n++;
        rects.push(<rect key={`${px},${py}`} x={px * kx} y={py * ky} width={n * kx + 0.02} height={ky + 0.02} fill={o.px.p[c] || '#ff00ff'} />);
        px += n;
      }
    });
    return (
      <g transform={`translate(${o.x * C} ${o.y * C})`} opacity={fantasma ? 0.55 : 1} pointerEvents="none">
        <title>{o.titulo || o.nombre || 'Objeto propio'}</title>
        <g transform={rot ? `translate(${W0 / 2} ${H0 / 2}) rotate(${rot}) translate(${-Wb / 2} ${-Hb / 2})` : undefined} shapeRendering="crispEdges">{rects}</g>
        {elegido && <rect x="1" y="1" width={W0 - 2} height={H0 - 2} fill="none" stroke="#e8c468" strokeWidth="2.5" strokeDasharray="5 3" />}
      </g>
    );
  }
  if (d.etiqueta) {
    return (
      <g transform={`translate(${o.x * C} ${o.y * C})`} pointerEvents="none">
        <title>{`Etiqueta: ${o.nombre || 'sin texto'}`}</title>
        {elegido && <rect x="1" y="1" width={W0 - 2} height={H0 - 2} fill="none" stroke="#e8c468" strokeWidth="2" strokeDasharray="4 3" />}
        {!o.nombre && <path d={`M${W0 * 0.3} ${H0 * 0.25}h${W0 * 0.4}l${-W0 * 0.2} ${H0 * 0.45}z`} fill="#e8c468" opacity=".7" />}
      </g>
    );
  }
  switch (o.k) {
    case 'mesa': case 'escritorio': cuerpo = <>{caja(4)}{tablas(3)}{o.k === 'escritorio' && <circle cx={hor ? W * 0.75 : cx} cy={hor ? cy : H * 0.75} r={C * 0.1} fill="#e7dcc4" />}</>; break;
    case 'banco': cuerpo = <>{hor ? <rect x={p} y={H * 0.3} width={W - 2 * p} height={H * 0.4} rx="2" fill={d.color} stroke="rgba(0,0,0,.55)" /> : <rect y={p} x={W * 0.3} height={H - 2 * p} width={W * 0.4} rx="2" fill={d.color} stroke="rgba(0,0,0,.55)" />}</>; break;
    case 'cama': cuerpo = <>{caja(4, '#5a3b2a')}<rect x={p * 2} y={p * 2} width={W - 4 * p} height={H - 4 * p} rx="3" fill="#8a6f8f" />{hor ? <rect x={p * 2} y={p * 2} width={W * 0.22} height={H - 4 * p} rx="3" fill="#e7dcc4" /> : <rect x={p * 2} y={p * 2} width={W - 4 * p} height={H * 0.22} rx="3" fill="#e7dcc4" />}</>; break;
    case 'ropero': case 'estante': cuerpo = <>{caja(2)}{o.k === 'ropero' ? (hor ? <line x1={cx} x2={cx} y1={p} y2={H - p} {...linea} /> : <line y1={cy} y2={cy} x1={p} x2={W - p} {...linea} />) : tablas(4)}</>; break;
    case 'bar': cuerpo = <>{caja(4)}{hor ? <line x1={p * 2} x2={W - p * 2} y1={cy} y2={cy} stroke="#c9a46a" strokeWidth={C * 0.08} /> : <line y1={p * 2} y2={H - p * 2} x1={cx} x2={cx} stroke="#c9a46a" strokeWidth={C * 0.08} />}</>; break;
    case 'chimenea': cuerpo = <>{caja(2, '#5c5651')}<rect x={W * 0.25} y={H * 0.25} width={W * 0.5} height={H * 0.5} fill="#1c1410" />{llama(Math.min(W, H) * 0.25)}</>; break;
    case 'trono': cuerpo = <>{caja(3, '#5a1f2a')}<rect x={p} y={p} width={W - 2 * p} height={H * 0.3} rx="2" fill={d.color} /><rect x={W * 0.3} y={H * 0.4} width={W * 0.4} height={H * 0.4} fill="#8a2a3a" /></>; break;
    case 'alfombra': cuerpo = <><rect x={p} y={p} width={W - 2 * p} height={H - 2 * p} fill={d.color} opacity=".85" /><rect x={p * 3} y={p * 3} width={W - 6 * p} height={H - 6 * p} fill="none" stroke="#c9a46a" strokeWidth={Math.max(1, C * 0.05)} opacity=".8" /></>; break;
    case 'barril': cuerpo = <><circle cx={cx} cy={cy} r={r} fill={d.color} stroke="rgba(0,0,0,.55)" /><circle cx={cx} cy={cy} r={r * 0.65} {...linea} /><circle cx={cx} cy={cy} r={r * 0.2} fill="rgba(0,0,0,.4)" /></>; break;
    case 'trampa': case 'foso': case 'dardos': case 'guadana': case 'redtrampa': case 'bloque': case 'runa': case 'gas': case 'glifo': case 'pinchos': case 'cuerda': case 'placa': case 'alarma': {
      const off = o.desactivada; const tinta = off ? '#94a3b8' : '#fca5a5'; const sw = Math.max(1, C * 0.05);
      const icono = {
        foso: <rect x={W * 0.25} y={H * 0.25} width={W * 0.5} height={H * 0.5} fill="#0c0a09" stroke={tinta} strokeWidth={sw} />,
        dardos: <path d={`M${W * 0.2} ${cy}H${W * 0.8}M${W * 0.65} ${cy - C * 0.1}L${W * 0.8} ${cy}L${W * 0.65} ${cy + C * 0.1}M${W * 0.2} ${cy - C * 0.18}H${W * 0.6}`} stroke={tinta} strokeWidth={sw} fill="none" />,
        guadana: <path d={`M${W * 0.2} ${H * 0.3}Q${cx} ${H * 0.95} ${W * 0.8} ${H * 0.3}`} stroke={tinta} strokeWidth={sw * 1.6} fill="none" />,
        redtrampa: <path d={Array.from({ length: 5 }, (_, i) => `M${p + (W - 2 * p) * (i / 4)} ${p}V${H - p}M${p} ${p + (H - 2 * p) * (i / 4)}H${W - p}`).join('')} stroke={tinta} strokeWidth={sw * 0.7} fill="none" />,
        bloque: <rect x={W * 0.2} y={H * 0.2} width={W * 0.6} height={H * 0.6} fill="none" stroke={tinta} strokeWidth={sw * 1.4} strokeDasharray="3 2" />,
        runa: <><circle cx={cx} cy={cy} r={r * 0.7} fill="none" stroke={off ? tinta : '#e879f9'} strokeWidth={sw} /><path d={`M${cx} ${cy - r * 0.5}L${cx + r * 0.4} ${cy + r * 0.35}H${cx - r * 0.4}z`} fill="none" stroke={off ? tinta : '#f0abfc'} strokeWidth={sw} /></>,
        gas: [[0.35, 0.45], [0.6, 0.4], [0.5, 0.62]].map(([fx, fy], i) => <circle key={i} cx={W * fx} cy={H * fy} r={Math.min(W, H) * 0.18} fill={off ? 'rgba(148,163,184,.4)' : 'rgba(132,204,22,.45)'} />),
        cuerda: <><line x1={p} x2={W - p} y1={cy} y2={cy} stroke={off ? tinta : '#e7e5e4'} strokeWidth={Math.max(1, C * 0.04)} strokeDasharray="6 2" /><circle cx={p * 1.5} cy={cy} r={C * 0.08} fill="#78350f" /><circle cx={W - p * 1.5} cy={cy} r={C * 0.08} fill="#78350f" /></>,
        placa: <rect x={W * 0.2} y={H * 0.2} width={W * 0.6} height={H * 0.6} fill="#57534e" stroke={tinta} strokeWidth={sw} />,
        alarma: [0.35, 0.65].map((f) => <path key={f} d={`M${W * f - C * 0.1} ${H * 0.62}Q${W * f} ${H * 0.2} ${W * f + C * 0.1} ${H * 0.62}z`} fill={off ? tinta : '#facc15'} />),
        glifo: <path d={`M${cx} ${cy - r * 0.7}L${cx + r * 0.2} ${cy - r * 0.2}L${cx + r * 0.7} ${cy}L${cx + r * 0.2} ${cy + r * 0.2}L${cx} ${cy + r * 0.7}L${cx - r * 0.2} ${cy + r * 0.2}L${cx - r * 0.7} ${cy}L${cx - r * 0.2} ${cy - r * 0.2}z`} fill={off ? tinta : '#fbbf24'} />,
      }[o.k] || [0.3, 0.5, 0.7].map((f) => <path key={f} d={`M${W * f - C * 0.08} ${H * 0.68}L${W * f} ${H * 0.32}L${W * f + C * 0.08} ${H * 0.68}z`} fill={tinta} />);
      cuerpo = <><rect x={p} y={p} width={W - 2 * p} height={H - 2 * p} rx="3" fill={off ? 'rgba(100,116,139,.35)' : 'rgba(185,28,28,.3)'} stroke={off ? '#64748b' : '#ef4444'} strokeDasharray="4 3" strokeWidth={sw} />{icono}</>;
      break;
    }
    // ---- Barcos y costa (base: proa arriba)
    case 'mastil': cuerpo = <><circle cx={cx} cy={cy} r={r * 0.55} fill={d.color} stroke="#2a1d10" strokeWidth={C * 0.05} /><line x1={p} x2={W - p} y1={cy} y2={cy} stroke="#3b2814" strokeWidth={C * 0.08} /><circle cx={cx} cy={cy} r={r * 0.2} fill="#a07a4c" /></>; break;
    case 'timon': cuerpo = <><circle cx={cx} cy={cy} r={r * 0.75} fill="none" stroke={d.color} strokeWidth={C * 0.08} />{[0, 45, 90, 135].map((a) => <line key={a} x1={cx - Math.cos(a * Math.PI / 180) * r} y1={cy - Math.sin(a * Math.PI / 180) * r} x2={cx + Math.cos(a * Math.PI / 180) * r} y2={cy + Math.sin(a * Math.PI / 180) * r} stroke="#4a3018" strokeWidth={C * 0.05} />)}<circle cx={cx} cy={cy} r={r * 0.2} fill="#c9a46a" /></>; break;
    case 'canon': cuerpo = <><rect x={W * 0.15} y={H * 0.45} width={W * 0.7} height={H * 0.45} rx="2" fill="#5a3d24" stroke="#2a1d10" /><rect x={W * 0.3} y={p} width={W * 0.4} height={H * 0.75} rx={W * 0.2} fill={d.color} stroke="#000" /><circle cx={cx} cy={p + W * 0.12} r={W * 0.1} fill="#000" /></>; break;
    case 'ancla': cuerpo = <path d={`M${cx} ${H * 0.15}V${H * 0.85}M${W * 0.3} ${H * 0.3}H${W * 0.7}M${W * 0.18} ${H * 0.62}Q${cx} ${H * 1.02} ${W * 0.82} ${H * 0.62}`} stroke="#9ca3af" strokeWidth={C * 0.08} fill="none" strokeLinecap="round" />; break;
    case 'red': cuerpo = <><rect x={p} y={p} width={W - 2 * p} height={H - 2 * p} rx={C * 0.2} fill="rgba(160,138,92,.18)" /><path d={Array.from({ length: 7 }, (_, i) => `M${p + (W - 2 * p) * (i / 6)} ${p}L${W - p} ${p + (H - 2 * p) * (1 - i / 6)}M${p} ${p + (H - 2 * p) * (i / 6)}L${p + (W - 2 * p) * (i / 6)} ${H - p}`).join('')} stroke={d.color} strokeWidth={Math.max(1, C * 0.03)} fill="none" /></>; break;
    case 'bote': cuerpo = <><path d={`M${cx} ${p}Q${W - p} ${H * 0.2} ${W - p} ${H * 0.6}L${W * 0.75} ${H - p}H${W * 0.25}L${p} ${H * 0.6}Q${p} ${H * 0.2} ${cx} ${p}z`} fill={d.color} stroke="#2a1d10" strokeWidth={C * 0.05} />{[0.35, 0.55, 0.75].map((f) => <line key={f} x1={p * 2} x2={W - p * 2} y1={H * f} y2={H * f} stroke="#4a3018" strokeWidth={C * 0.06} />)}</>; break;
    case 'balsa': cuerpo = <>{caja(1)}{tablas(4)}</>; break;
    case 'escotilla': cuerpo = <>{caja(1, '#3b2814')}<path d={`M${p * 2} ${p * 2}H${W - p * 2}V${H - p * 2}H${p * 2}zM${cx} ${p * 2}V${H - p * 2}M${p * 2} ${cy}H${W - p * 2}`} stroke="#a07a4c" strokeWidth={Math.max(1, C * 0.04)} fill="none" /></>; break;
    case 'cabrestante': cuerpo = <><circle cx={cx} cy={cy} r={r * 0.8} fill={d.color} stroke="#2a1d10" /><circle cx={cx} cy={cy} r={r * 0.4} fill="none" stroke="#c9a46a" strokeWidth={C * 0.04} />{[0, 60, 120].map((a) => <line key={a} x1={cx - Math.cos(a * Math.PI / 180) * r} y1={cy - Math.sin(a * Math.PI / 180) * r} x2={cx + Math.cos(a * Math.PI / 180) * r} y2={cy + Math.sin(a * Math.PI / 180) * r} stroke="#4a3018" strokeWidth={C * 0.06} />)}</>; break;
    case 'bolardo': cuerpo = <><circle cx={cx} cy={cy} r={r * 0.5} fill={d.color} stroke="#000" /><circle cx={cx} cy={cy} r={r * 0.8} fill="none" stroke="#c9a46a" strokeWidth={C * 0.04} strokeDasharray="2 2" /></>; break;
    case 'palmera': cuerpo = <>{Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2; return <path key={i} d={`M${cx} ${cy}Q${cx + Math.cos(a + 0.4) * r * 0.7} ${cy + Math.sin(a + 0.4) * r * 0.7} ${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}`} stroke={i % 2 ? '#3f7a2c' : '#4f8f36'} strokeWidth={C * 0.22} strokeLinecap="round" fill="none" />; })}<circle cx={cx} cy={cy} r={r * 0.16} fill="#7a5230" /><circle cx={cx + r * 0.15} cy={cy + r * 0.1} r={r * 0.08} fill="#5a3d24" /></>; break;
    case 'coral': cuerpo = <>{[0.25, 0.5, 0.75].map((f, i) => <circle key={f} cx={W * f} cy={cy + (i % 2 ? -1 : 1) * H * 0.1} r={Math.min(W, H) * 0.3} fill={['#e0707a', '#f59e8b', '#c084fc'][i]} opacity=".85" />)}</>; break;
    case 'restos': cuerpo = <>{tablas(1)}<path d={`M${p} ${H * 0.3}L${W * 0.7} ${p}L${W - p} ${H * 0.2}L${W * 0.35} ${H * 0.55}zM${W * 0.2} ${H * 0.7}L${W * 0.85} ${H * 0.5}L${W * 0.9} ${H * 0.7}L${W * 0.3} ${H - p}z`} fill={d.color} stroke="#2a1d10" /><circle cx={W * 0.7} cy={H * 0.8} r={C * 0.18} fill="#7c5a2a" stroke="#2a1d10" /></>; break;
    // ---- Magia y mazmorra
    case 'caldero': cuerpo = <><circle cx={cx} cy={cy} r={r * 0.85} fill="#1c1917" stroke="#57534e" strokeWidth={C * 0.06} /><circle cx={cx} cy={cy} r={r * 0.6} fill="#65a30d" opacity=".8" /><circle cx={cx - r * 0.2} cy={cy - r * 0.1} r={r * 0.12} fill="#bef264" /></>; break;
    case 'atril': cuerpo = <><rect x={W * 0.3} y={H * 0.4} width={W * 0.4} height={H * 0.45} fill={d.color} /><rect x={W * 0.15} y={H * 0.2} width={W * 0.7} height={H * 0.32} fill="#e7dcc4" stroke="#5e3d22" /><line x1={cx} x2={cx} y1={H * 0.2} y2={H * 0.52} stroke="#5e3d22" /></>; break;
    case 'alquimia': cuerpo = <>{caja(3)}{[0.25, 0.5, 0.75].map((f, i) => <circle key={f} cx={W * f} cy={cy} r={Math.min(W, H) * 0.14} fill={['#22d3ee', '#a3e635', '#f472b6'][i]} stroke="#111" />)}</>; break;
    case 'circulo': cuerpo = <><circle cx={cx} cy={cy} r={r} fill="rgba(139,92,246,.12)" stroke={d.color} strokeWidth={Math.max(1, C * 0.06)} /><circle cx={cx} cy={cy} r={r * 0.75} fill="none" stroke={d.color} strokeWidth={Math.max(1, C * 0.03)} strokeDasharray="4 3" /><path d={Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5; return `${i ? 'L' : 'M'}${cx + Math.cos(a) * r * 0.75} ${cy + Math.sin(a) * r * 0.75}`; }).join('') + 'z'} fill="none" stroke="#c4b5fd" strokeWidth={Math.max(1, C * 0.03)} /></>; break;
    case 'portal': cuerpo = <><ellipse cx={cx} cy={cy} rx={W / 2 - p} ry={H / 2 - p} fill="rgba(34,211,238,.25)" stroke={d.color} strokeWidth={C * 0.08} /><ellipse cx={cx} cy={cy} rx={W / 4} ry={H / 5} fill="rgba(165,243,252,.5)" /></>; break;
    case 'cristal': cuerpo = <polygon points={`${cx},${p} ${W - p * 2},${cy} ${cx},${H - p} ${p * 2},${cy}`} fill={d.color} stroke="#ede9fe" strokeWidth={Math.max(1, C * 0.03)} />; break;
    case 'estalagmita': cuerpo = <><circle cx={cx} cy={cy} r={r} fill="#3f3832" /><circle cx={cx} cy={cy} r={r * 0.6} fill={d.color} /><circle cx={cx} cy={cy} r={r * 0.22} fill="#8a8078" /></>; break;
    case 'hongos': cuerpo = <>{[[0.35, 0.4, 0.3], [0.68, 0.55, 0.26], [0.4, 0.75, 0.18]].map(([fx, fy, fr], i) => <g key={i}><circle cx={W * fx} cy={H * fy} r={Math.min(W, H) * fr} fill={i === 1 ? '#a855f7' : d.color} stroke="#2e1065" /><circle cx={W * fx - C * 0.1} cy={H * fy - C * 0.08} r={C * 0.06} fill="#f5d0fe" /></g>)}</>; break;
    case 'telarana': cuerpo = <path d={`${Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return `M${cx} ${cy}L${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}`; }).join('')}${[0.35, 0.65, 0.95].map((f) => Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return `${i ? 'L' : 'M'}${cx + Math.cos(a) * r * f} ${cy + Math.sin(a) * r * f}`; }).join('')).join('')}`} stroke={d.color} strokeWidth={Math.max(1, C * 0.025)} fill="none" opacity=".8" />; break;
    case 'escombros': cuerpo = <>{[[0.3, 0.3, 0.2], [0.65, 0.35, 0.16], [0.45, 0.65, 0.22], [0.75, 0.72, 0.12]].map(([fx, fy, fr], i) => <polygon key={i} points={`${W * fx - C * fr},${H * fy} ${W * fx},${H * fy - C * fr} ${W * fx + C * fr},${H * fy + C * fr * 0.3} ${W * fx},${H * fy + C * fr}`} fill={i % 2 ? '#57534e' : d.color} stroke="#292524" />)}</>; break;
    case 'huesos': cuerpo = <path d={`M${W * 0.25} ${H * 0.3}L${W * 0.75} ${H * 0.7}M${W * 0.75} ${H * 0.3}L${W * 0.25} ${H * 0.7}`} stroke={d.color} strokeWidth={C * 0.1} strokeLinecap="round" />; break;
    case 'sangre': cuerpo = <path d={`M${cx} ${H * 0.2}C${W * 0.85} ${H * 0.25} ${W * 0.8} ${H * 0.8} ${cx} ${H * 0.78}C${W * 0.2} ${H * 0.8} ${W * 0.15} ${H * 0.35} ${cx} ${H * 0.2}z`} fill={d.color} opacity=".75" />; break;
    case 'lapida': cuerpo = <path d={`M${W * 0.25} ${H * 0.85}V${H * 0.35}Q${cx} ${H * 0.05} ${W * 0.75} ${H * 0.35}V${H * 0.85}z`} fill={d.color} stroke="#292524" />; break;
    case 'palanca': cuerpo = <><rect x={W * 0.3} y={H * 0.6} width={W * 0.4} height={H * 0.25} fill={d.color} stroke="#111" /><line x1={cx} y1={H * 0.65} x2={W * 0.72} y2={H * 0.18} stroke="#a8a29e" strokeWidth={C * 0.08} strokeLinecap="round" /><circle cx={W * 0.72} cy={H * 0.18} r={C * 0.08} fill="#b91c1c" /></>; break;
    // ---- Campamento y guerra
    case 'tienda': cuerpo = <><polygon points={`${p},${H - p} ${cx},${p} ${W - p},${H - p}`} fill={d.color} stroke="#4a3a24" strokeWidth={C * 0.05} /><line x1={cx} y1={p} x2={cx} y2={H - p} stroke="#4a3a24" strokeWidth={C * 0.04} /><polygon points={`${cx - W * 0.12},${H - p} ${cx},${H * 0.6} ${cx + W * 0.12},${H - p}`} fill="#2a1f16" /></>; break;
    case 'armero': cuerpo = <>{caja(2)}{[0.25, 0.45, 0.65, 0.85].map((f) => <line key={f} x1={W * f} y1={p * 1.5} x2={W * f - C * 0.1} y2={H - p * 1.5} stroke="#cbd5e1" strokeWidth={Math.max(1, C * 0.05)} />)}</>; break;
    case 'diana': cuerpo = <>{[1, 0.7, 0.4, 0.15].map((f, i) => <circle key={f} cx={cx} cy={cy} r={r * f} fill={i % 2 ? '#b91c1c' : '#e7dcc4'} />)}</>; break;
    case 'muneco': cuerpo = <><line x1={p * 2} x2={W - p * 2} y1={cy} y2={cy} stroke="#5a3d24" strokeWidth={C * 0.1} /><circle cx={cx} cy={cy} r={r * 0.55} fill={d.color} stroke="#5a3d24" /><circle cx={cx} cy={cy} r={r * 0.2} fill="#b91c1c" /></>; break;
    case 'empalizada': cuerpo = <>{Array.from({ length: Math.max(o.w, o.h) * 2 }, (_, i) => { const n = Math.max(o.w, o.h) * 2; const t = (i + 0.5) / n; return <circle key={i} cx={hor ? W * t : cx} cy={hor ? cy : H * t} r={Math.min(W, H) * 0.24} fill={d.color} stroke="#2a1d10" />; })}</>; break;
    case 'sacos': cuerpo = <>{[0.28, 0.72].map((f) => <ellipse key={f} cx={hor ? W * f : cx} cy={hor ? cy : H * f} rx={hor ? W * 0.22 : W * 0.38} ry={hor ? H * 0.38 : H * 0.22} fill={d.color} stroke="#6b5530" />)}</>; break;
    case 'cartel': cuerpo = <><rect x={W * 0.15} y={H * 0.25} width={W * 0.7} height={H * 0.35} fill={d.color} stroke="#2a1d10" /><line x1={cx} x2={cx} y1={H * 0.6} y2={H * 0.9} stroke="#2a1d10" strokeWidth={C * 0.06} /></>; break;
    case 'catapulta': cuerpo = <>{caja(2, '#4a3420')}<line x1={cx} y1={H * 0.85} x2={cx} y2={H * 0.15} stroke="#7a5230" strokeWidth={C * 0.14} /><circle cx={cx} cy={H * 0.18} r={C * 0.2} fill="#57534e" stroke="#111" /><line x1={p} x2={W - p} y1={H * 0.7} y2={H * 0.7} stroke="#2a1d10" strokeWidth={C * 0.08} /></>; break;
    case 'puertasecreta': cuerpo = o.descubierta || o.verDm
      ? <><rect x={p} y={p} width={W - 2 * p} height={H - 2 * p} fill={o.abierta ? 'rgba(87,83,78,.25)' : '#3f3a36'} stroke="#a8a29e" strokeDasharray="5 3" strokeWidth={Math.max(1, C * 0.06)} /><circle cx={W * 0.7} cy={cy} r={C * 0.07} fill="#e7dcc4" /></>
      : <rect x="0" y="0" width={W} height={H} fill="#2b2622" />; break;
    case 'cofre': cuerpo = <>{caja(2)}<line x1={p} x2={W - p} y1={H * 0.42} y2={H * 0.42} {...linea} /><rect x={cx - C * 0.08} y={H * 0.36} width={C * 0.16} height={C * 0.16} fill="#fde68a" /></>; break;
    case 'cajas': cuerpo = <>{caja(1)}<path d={`M${p} ${p}L${W - p} ${H - p}M${W - p} ${p}L${p} ${H - p}`} {...linea} /></>; break;
    case 'altar': cuerpo = <>{caja(2)}<rect x={p * 2} y={p * 2} width={W - 4 * p} height={H - 4 * p} fill="none" stroke="#c9a46a" strokeWidth={Math.max(1, C * 0.04)} /><circle cx={W * 0.3} cy={cy} r={C * 0.07} fill="#fde68a" /><circle cx={W * 0.7} cy={cy} r={C * 0.07} fill="#fde68a" /></>; break;
    case 'estatua': cuerpo = <><rect x={p} y={p} width={W - 2 * p} height={H - 2 * p} fill="#4a4642" /><circle cx={cx} cy={cy} r={r * 0.75} fill={d.color} /><circle cx={cx} cy={cy - r * 0.15} r={r * 0.3} fill="#b5b0aa" /></>; break;
    case 'columna': cuerpo = <><circle cx={cx} cy={cy} r={r} fill={d.color} stroke="rgba(0,0,0,.6)" /><circle cx={cx} cy={cy} r={r * 0.7} fill="none" stroke="#8f8a84" /></>; break;
    case 'sarcofago': case 'ataud': {
      const pts = hor ? `${p},${cy} ${W * 0.2},${p} ${W - p},${H * 0.15} ${W - p},${H * 0.85} ${W * 0.2},${H - p}` : `${cx},${p} ${W - p},${H * 0.2} ${W * 0.85},${H - p} ${W * 0.15},${H - p} ${p},${H * 0.2}`;
      cuerpo = <><polygon points={pts} fill={d.color} stroke="rgba(0,0,0,.6)" />{o.k === 'sarcofago' ? <circle cx={cx} cy={hor ? cy : H * 0.3} r={C * 0.12} fill="#8f8a84" /> : <path d={hor ? `M${W * 0.4} ${cy}h${W * 0.3}M${W * 0.5} ${cy - C * 0.15}v${C * 0.3}` : `M${cx} ${H * 0.3}v${H * 0.35}M${cx - C * 0.15} ${H * 0.42}h${C * 0.3}`} stroke="#c9a46a" strokeWidth={Math.max(1, C * 0.06)} />}</>;
      break;
    }
    case 'brasero': cuerpo = <><circle cx={cx} cy={cy} r={r} fill="#2a2522" stroke="#6b6560" />{llama(r * 0.8)}</>; break;
    case 'antorcha': cuerpo = <><rect x={cx - r * 0.18} y={cy - r * 0.1} width={r * 0.36} height={r * 0.9} rx={r * 0.1} fill="#5e3a1e" stroke="#2a1a10" />{llama(r * 0.55)}</>; break;
    case 'candelabro': cuerpo = <><circle cx={cx} cy={cy + r * 0.45} r={r * 0.35} fill="#c9a14a" stroke="#6a4a1a" /><path d={`M${cx - r * 0.6} ${cy}h${r * 1.2}M${cx} ${cy}v${r * 0.45}`} stroke="#c9a14a" strokeWidth={r * 0.12} />{[-0.6, 0, 0.6].map((dx) => <circle key={dx} cx={cx + dx * r} cy={cy - r * 0.25} r={r * 0.14} fill="#fde68a" />)}</>; break;
    case 'vela': cuerpo = <><rect x={cx - r * 0.2} y={cy - r * 0.2} width={r * 0.4} height={r * 0.7} fill="#ece6d6" stroke="#8a7a5a" /><circle cx={cx} cy={cy - r * 0.42} r={r * 0.16} fill="#fbbf24" /></>; break;
    case 'fogata': cuerpo = <><circle cx={cx} cy={cy} r={r} fill="none" stroke="#6b6560" strokeWidth={C * 0.1} strokeDasharray={`${C * 0.12} ${C * 0.06}`} />{llama(r * 0.75)}</>; break;
    case 'jaula': cuerpo = <>{caja(1, '#1f1c1a')}{Array.from({ length: 4 }, (_, i) => <line key={i} x1={p + ((W - 2 * p) * (i + 1)) / 5} x2={p + ((W - 2 * p) * (i + 1)) / 5} y1={p} y2={H - p} stroke="#8f8a84" strokeWidth={Math.max(1, C * 0.04)} />)}</>; break;
    case 'arbol': cuerpo = <><circle cx={cx} cy={cy} r={r} fill="#2f4a24" stroke="#1d2e16" strokeWidth={C * 0.06} /><circle cx={cx - r * 0.3} cy={cy - r * 0.25} r={r * 0.45} fill="#3f5f2e" /><circle cx={cx + r * 0.3} cy={cy + r * 0.2} r={r * 0.4} fill="#3a5629" /><circle cx={cx} cy={cy} r={r * 0.12} fill="#5a3d24" /></>; break;
    case 'arbusto': cuerpo = <><circle cx={cx - r * 0.3} cy={cy} r={r * 0.6} fill="#3d5a2a" /><circle cx={cx + r * 0.3} cy={cy - r * 0.2} r={r * 0.55} fill="#4a6b33" /><circle cx={cx + r * 0.1} cy={cy + r * 0.35} r={r * 0.5} fill="#36502a" /></>; break;
    case 'roca': cuerpo = <polygon points={`${W * 0.2},${H * 0.3} ${W * 0.5},${p} ${W - p},${H * 0.35} ${W * 0.85},${H - p} ${W * 0.3},${H * 0.9} ${p},${H * 0.6}`} fill={d.color} stroke="#3a3632" />; break;
    case 'tronco': cuerpo = <>{hor ? <rect x={p} y={H * 0.25} width={W - 2 * p} height={H * 0.5} rx={H * 0.25} fill={d.color} /> : <rect y={p} x={W * 0.25} height={H - 2 * p} width={W * 0.5} rx={W * 0.25} fill={d.color} />}<circle cx={hor ? W - p - H * 0.25 : cx} cy={hor ? cy : H - p - W * 0.25} r={Math.min(W, H) * 0.2} fill="#a07a4c" stroke="#5a3d24" /></>; break;
    case 'pozo': cuerpo = <><circle cx={cx} cy={cy} r={r} fill="#6b6560" /><circle cx={cx} cy={cy} r={r * 0.6} fill="#1e3a5f" /></>; break;
    case 'carreta': cuerpo = <>{caja(2)}{tablas(3)}{hor ? <><rect x={W * 0.2} y={0} width={C * 0.4} height={p * 1.5} fill="#2a1f16" /><rect x={W * 0.2} y={H - p * 1.5} width={C * 0.4} height={p * 1.5} fill="#2a1f16" /></> : <><rect y={H * 0.2} x={0} height={C * 0.4} width={p * 1.5} fill="#2a1f16" /><rect y={H * 0.2} x={W - p * 1.5} height={C * 0.4} width={p * 1.5} fill="#2a1f16" /></>}</>; break;
    case 'heno': cuerpo = <>{caja(4)}{Array.from({ length: 5 }, (_, i) => <line key={i} x1={p + (W - 2 * p) * (i / 5)} y1={H - p} x2={p + (W - 2 * p) * ((i + 1) / 5)} y2={p} stroke="#7a6220" strokeWidth={Math.max(1, C * 0.04)} />)}</>; break;
    case 'yunque': cuerpo = <path d={`M${W * 0.15} ${H * 0.3}h${W * 0.7}l${-W * 0.12} ${H * 0.18}h${-W * 0.1}v${H * 0.2}h${W * 0.1}v${H * 0.15}h${-W * 0.46}v${-H * 0.15}h${W * 0.1}v${-H * 0.2}h${-W * 0.22}z`} fill="#3a3633" stroke="#111" />; break;
    case 'pasaje': cuerpo = <><rect x={p} y={p} width={W - 2 * p} height={H - 2 * p} rx={C * 0.12} fill="rgba(161,98,7,.35)" stroke="#fbbf24" strokeWidth={Math.max(1, C * 0.05)} strokeDasharray="4 2" /><path d={`M${W * 0.3} ${cy}H${W * 0.7}M${W * 0.55} ${H * 0.35}L${W * 0.7} ${cy}L${W * 0.55} ${H * 0.65}`} stroke="#fde68a" strokeWidth={Math.max(1, C * 0.07)} fill="none" strokeLinecap="round" /></>; break;
    case 'trampilla': cuerpo = <>{caja(1)}{tablas(3)}<circle cx={W * 0.75} cy={cy} r={C * 0.08} fill="#c9a46a" /></>; break;
    case 'escalera': { const n = Math.max(o.w, o.h) * 3; const arr = { length: n }; cuerpo = <>{caja(1, '#8a7a58')}{Array.from({ length: n }, (_, i) => (hor
      ? <line key={i} y1={p} y2={H - p} x1={p + ((W - 2 * p) * (i + 1)) / (arr.length + 1)} x2={p + ((W - 2 * p) * (i + 1)) / (arr.length + 1)} stroke="rgba(0,0,0,.5)" />
      : <line key={i} x1={p} x2={W - p} y1={p + ((H - 2 * p) * (i + 1)) / (arr.length + 1)} y2={p + ((H - 2 * p) * (i + 1)) / (arr.length + 1)} stroke="rgba(0,0,0,.5)" />))}</>; break; }
    case 'farol': cuerpo = <><circle cx={cx} cy={cy} r={r * 0.45} fill="#2a2520" stroke="#111" /><circle cx={cx} cy={cy} r={r * 0.9} fill="rgba(255,200,90,.18)" /><circle cx={cx} cy={cy} r={r * 0.25} fill="#fcd34d" /></>; break;
    case 'fuente': cuerpo = <><circle cx={cx} cy={cy} r={r} fill="#8a929c" stroke="#4b5563" strokeWidth={C * 0.06} /><circle cx={cx} cy={cy} r={r * 0.78} fill="#3b82c4" /><circle cx={cx} cy={cy} r={r * 0.2} fill="#cbd5e1" /><circle cx={cx} cy={cy} r={r * 0.45} fill="none" stroke="rgba(255,255,255,.35)" /></>; break;
    case 'puesto': cuerpo = <>{caja(2, '#6b4a2a')}{Array.from({ length: 4 }, (_, i) => <rect key={i} x={p + ((W - 2 * p) * i) / 4} y={p} width={(W - 2 * p) / 8} height={H - 2 * p} fill={i % 2 ? '#e7dcc4' : '#b91c1c'} opacity=".85" />)}</>; break;
    case 'seto': cuerpo = <>{Array.from({ length: Math.max(o.w, o.h) * 2 }, (_, i, ) => { const n = Math.max(o.w, o.h) * 2; const t = (i + 0.5) / n; return <circle key={i} cx={hor ? p + (W - 2 * p) * t : cx} cy={hor ? cy : p + (H - 2 * p) * t} r={Math.min(W, H) * 0.42} fill={i % 2 ? '#3f6b2c' : '#355a26'} />; })}</>; break;
    case 'macetero': cuerpo = <><rect x={W * 0.18} y={H * 0.18} width={W * 0.64} height={H * 0.64} rx={C * 0.08} fill="#7a4a2e" stroke="#3b2414" /><circle cx={cx} cy={cy} r={r * 0.5} fill="#4a7a34" /></>; break;
    case 'silla': cuerpo = <><rect x={W * 0.22} y={H * 0.22} width={W * 0.56} height={H * 0.56} rx="2" fill={d.color} stroke="rgba(0,0,0,.55)" /><rect x={W * 0.22} y={H * 0.16} width={W * 0.56} height={H * 0.14} fill="#4a2f18" /></>; break;
    case 'camadoble': cuerpo = <>{caja(4, '#5a3b2a')}<rect x={p * 2} y={p * 2} width={W - 4 * p} height={H - 4 * p} rx="3" fill="#8a6f8f" /><rect x={p * 2.5} y={p * 2.5} width={W / 2 - 3 * p} height={H * 0.18} rx="3" fill="#e7dcc4" /><rect x={W / 2 + p * 0.5} y={p * 2.5} width={W / 2 - 3 * p} height={H * 0.18} rx="3" fill="#e7dcc4" /></>; break;
    default: cuerpo = caja(3);
  }
  return (
    <g transform={`translate(${o.x * C} ${o.y * C})`} opacity={fantasma ? 0.55 : 1} pointerEvents="none">
      <title>{`${d.nombre || ''}${d.cobertura ? ` · ${COBERTURA[d.cobertura].texto}` : ''}`}</title>
      {giro ? <g transform={`translate(${W0 / 2} ${H0 / 2}) rotate(${giro}) translate(${-W / 2} ${-H / 2})`}>{cuerpo}</g> : cuerpo}
      {elegido && <rect x="1" y="1" width={W0 - 2} height={H0 - 2} fill="none" stroke="#e8c468" strokeWidth="2.5" strokeDasharray="5 3" />}
    </g>
  );
}

// Casillas de un nivel: suelo, terreno, muros, ventanas, puertas y rejas (sin muebles ni fichas).
// amb: los colores del ambiente (la impresión puede pasar unos más claros para gastar menos tinta)
export function casillasDe(nv, C, amb = ambienteDe(nv), pref = 'zmt') { // pref: prefijo de los patrones (<defs>) de ese SVG
  const muroR = (k, x, y) => <rect key={k} x={x * C} y={y * C} width={C} height={C} fill={amb.muro} stroke={amb.borde} strokeWidth="1" />;
  const casillas = [];
  for (let y = 0; y < nv.h; y++) for (let x = 0; x < nv.w; x++) {
    const ch = nv.filas[y][x];
    if (ch === ' ') continue;
    const muroLado = (dx, dy) => '#wdDLrogG'.includes(celda(nv, x + dx, y + dy)) && celda(nv, x + dx, y + dy) !== ' ';
    if (ch === '#') { casillas.push(muroR(`${x},${y}`, x, y)); continue; }
    if (ch in COLOR_TERRENO) {
      casillas.push(<rect key={`${x},${y}`} x={x * C} y={y * C} width={C} height={C} fill={colorCelda(ch, amb)} opacity={nv.fondo?.url ? 0.45 : 1} />);
      const patron = `${pref}-${{ '~': 'olas', ',': 'bajio', '=': 'tablas', b: 'tablas', '^': 'lava' }[ch]}`;
      casillas.push(<rect key={`t${x},${y}`} x={x * C} y={y * C} width={C} height={C} fill={`url(#${patron})`} />);
      // Borda: una baranda gruesa solo en los lados que dan afuera del barco o del puente
      if (ch === 'b') for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const v = celda(nv, x + dx, y + dy);
        if (v === '=' || v === 'b' || v === '.' || v === 'd') continue;
        const g = Math.max(2, C * 0.22);
        casillas.push(<rect key={`bb${x},${y},${dx},${dy}`} x={x * C + (dx === 1 ? C - g : 0)} y={y * C + (dy === 1 ? C - g : 0)} width={dx ? g : C} height={dy ? g : C} fill="#3b2410" stroke="#1c1006" strokeWidth="1" />);
      }
      // Orilla: espuma donde el agua toca tierra
      if (ch === '~') for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const v = celda(nv, x + dx, y + dy); if (v !== ' ' && v !== '~' && v !== ',') casillas.push(<line key={`e${x},${y},${dx},${dy}`} x1={x * C + (dx === 1 ? C : 0)} y1={y * C + (dy === 1 ? C : 0)} x2={x * C + (dx === -1 ? 0 : dx === 1 ? C : C)} y2={y * C + (dy === -1 ? 0 : dy === 1 ? C : C)} stroke="rgba(255,255,255,.45)" strokeWidth={Math.max(1, C * 0.06)} />); }
      continue;
    }
    casillas.push(<rect key={`${x},${y}`} x={x * C} y={y * C} width={C} height={C} fill={ch === 'x' ? amb.dificil : amb.suelo} opacity={nv.fondo?.url ? 0.35 : 1} />);
    if (amb.tablas && ch !== 'w') casillas.push(<rect key={`t${x},${y}`} x={x * C} y={y * C} width={C} height={C} fill={`url(#${pref}-tablas)`} />);
    if (amb.adoquin && ch !== 'w') casillas.push(<rect key={`a${x},${y}`} x={x * C} y={y * C} width={C} height={C} fill={`url(#${pref}-adoquin)`} />);
    if (ch === 'x') casillas.push(<rect key={`h${x},${y}`} x={x * C} y={y * C} width={C} height={C} fill={`url(#${pref}-dificil)`} />);
    if (esReja(ch)) {
      // Barrotes y rejas: hierro en franjas; se ve el suelo entre ellos (dejan ver). La reja abierta queda contra el marco.
      const vertical = muroLado(0, -1) || muroLado(0, 1);
      const n = 4; const g = Math.max(2, Math.round(C * 0.09)); const hierro = ch === 'G' ? '#b7791f' : '#4b5563'; const luz = '#9ca3af';
      if (ch === 'o') {
        casillas.push(vertical
          ? <rect key={`ro${x},${y}`} x={x * C + C * 0.06} y={y * C + C * 0.08} width={C * 0.88} height={g * 1.6} fill={hierro} stroke="#111" strokeWidth="1" />
          : <rect key={`ro${x},${y}`} x={x * C + C * 0.08} y={y * C + C * 0.06} width={g * 1.6} height={C * 0.88} fill={hierro} stroke="#111" strokeWidth="1" />);
        continue;
      }
      // travesaño
      casillas.push(vertical
        ? <rect key={`rt${x},${y}`} x={x * C + C * 0.5 - g / 2} y={y * C} width={g} height={C} fill="#1f2937" />
        : <rect key={`rt${x},${y}`} x={x * C} y={y * C + C * 0.5 - g / 2} width={C} height={g} fill="#1f2937" />);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n;
        casillas.push(vertical
          ? <rect key={`rb${x},${y},${i}`} x={x * C + C * 0.22} y={y * C + t * C - g / 2} width={C * 0.56} height={g} fill={hierro} stroke="#111" strokeWidth="1" />
          : <rect key={`rb${x},${y},${i}`} x={x * C + t * C - g / 2} y={y * C + C * 0.22} width={g} height={C * 0.56} fill={hierro} stroke="#111" strokeWidth="1" />);
        casillas.push(vertical
          ? <rect key={`rl${x},${y},${i}`} x={x * C + C * 0.22} y={y * C + t * C - g / 2} width={C * 0.56} height={1} fill={luz} />
          : <rect key={`rl${x},${y},${i}`} x={x * C + t * C - g / 2} y={y * C + C * 0.22} width={1} height={C * 0.56} fill={luz} />);
      }
      if (ch === 'g' || ch === 'G') casillas.push(<rect key={`rc${x},${y}`} x={x * C + C * 0.4} y={y * C + C * 0.4} width={C * 0.2} height={C * 0.2} fill={ch === 'G' ? '#fde68a' : '#6b7280'} stroke="#111" strokeWidth="1" />);
      continue;
    }
    if (ch === 'w' || 'dDL'.includes(ch)) {
      const vertical = muroLado(0, -1) || muroLado(0, 1);
      if (ch === 'w') {
        casillas.push(muroR(`m${x},${y}`, x, y));
        casillas.push(vertical
          ? <rect key={`v${x},${y}`} x={x * C + C * 0.36} y={y * C + 1} width={C * 0.28} height={C - 2} fill="#7dd3fc" opacity=".8" />
          : <rect key={`v${x},${y}`} x={x * C + 1} y={y * C + C * 0.36} width={C - 2} height={C * 0.28} fill="#7dd3fc" opacity=".8" />);
        continue;
      }
      const abierta = ch === 'd';
      const color = ch === 'L' ? '#b7791f' : '#8b5a2b';
      // Hoja de la puerta: cerrada cruza el vano; abierta queda girada contra el marco
      casillas.push(vertical
        ? (abierta ? <rect key={`p${x},${y}`} x={x * C + C * 0.08} y={y * C + C * 0.1} width={C * 0.84} height={C * 0.16} fill={color} /> : <rect key={`p${x},${y}`} x={x * C + C * 0.38} y={y * C} width={C * 0.24} height={C} fill={color} stroke="#3b2410" />)
        : (abierta ? <rect key={`p${x},${y}`} x={x * C + C * 0.1} y={y * C + C * 0.08} width={C * 0.16} height={C * 0.84} fill={color} /> : <rect key={`p${x},${y}`} x={x * C} y={y * C + C * 0.38} width={C} height={C * 0.24} fill={color} stroke="#3b2410" />));
      if (ch === 'L') casillas.push(<circle key={`l${x},${y}`} cx={x * C + C / 2} cy={y * C + C / 2} r={C * 0.12} fill="#fde68a" />);
    }
  }
  return casillas;
}

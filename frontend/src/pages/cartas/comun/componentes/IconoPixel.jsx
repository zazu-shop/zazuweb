// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\componentes\IconoPixel.jsx
// Íconos en pixel art: el trazo del ícono (un camino de 24×24) se dibuja una vez en una grilla chica, se queda con
// los cuadros que tocó y se pinta como bloques, con un contorno oscuro alrededor, como los íconos de un juego de
// 16 bits. Toma el color del texto (dorado si el botón está elegido, por ejemplo). Se calcula una vez por ícono.
const hechos = new Map();

// Cuadros encendidos de un camino SVG en una grilla de n×n
function rasterizar(d, n, grosor) {
  const clave = `${n}|${grosor}|${d}`;
  if (hechos.has(clave)) return hechos.get(clave);
  let res = null;
  try {
    const c = document.createElement('canvas'); c.width = n; c.height = n;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.scale(n / 24, n / 24);
    g.lineWidth = grosor; g.lineCap = 'square'; g.lineJoin = 'miter'; g.strokeStyle = '#000';
    g.stroke(new Path2D(d));
    const px = g.getImageData(0, 0, n, n).data;
    const on = new Uint8Array(n * n);
    for (let i = 0; i < n * n; i++) on[i] = px[i * 4 + 3] > 96 ? 1 : 0;
    // Contorno: cuadros vecinos (también en diagonal) de los encendidos
    const borde = new Uint8Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (on[y * n + x]) continue;
      for (let dy = -1; dy <= 1 && !borde[y * n + x]; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx; const yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < n && yy < n && on[yy * n + xx]) { borde[y * n + x] = 1; break; }
      }
    }
    // Filas de cuadros seguidos → un rectángulo por tramo (camino corto)
    const camino = (m) => {
      let s = '';
      for (let y = 0; y < n; y++) {
        let x = 0;
        while (x < n) {
          if (!m[y * n + x]) { x++; continue; }
          const x0 = x; while (x < n && m[y * n + x]) x++;
          s += `M${x0} ${y}h${x - x0}v1h${x0 - x}z`;
        }
      }
      return s;
    };
    res = { tinta: camino(on), borde: camino(borde) };
  } catch { res = null; }
  hechos.set(clave, res);
  return res;
}

export default function IconoPixel({ d, tam = 22, n = 16, grosor = 2.4, className = '' }) {
  const r = typeof document !== 'undefined' ? rasterizar(d, n, grosor) : null;
  if (!r) return <svg viewBox="0 0 24 24" width={tam} height={tam} aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.7" /></svg>;
  return (
    <svg className={`zpx-ico ${className}`} viewBox={`-1 -1 ${n + 2} ${n + 2}`} width={tam} height={tam} shapeRendering="crispEdges" aria-hidden="true">
      <path d={r.borde} fill="rgba(7, 5, 12, .85)" />
      <path d={r.tinta} fill="currentColor" />
    </svg>
  );
}
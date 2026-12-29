// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\mapaImpreso.jsx
// Mapas para imprimir: el tamaño real de cada casilla, cuántas hojas hacen falta y el dibujo del nivel en SVG
// (sin el estado de la mesa). Lo usan la ventana «Imprimir mapa» de la mesa y los ejemplos de Planes.
//
// Medidas: cada casilla son 5 pies del juego. El estándar de las miniaturas de 28–32 mm es una pulgada por
// casilla (25,4 mm); hay además un tamaño compacto (menos papel) y uno grande (más cómodo de ver y mover).
import { OBJETOS, ambienteDe, objetoOculto, tamanoCasillas } from './reglasTablero';
import { Mueble, casillasDe } from './mapaPiezas';
import { Sprite, spriteDeFicha, spriteDe, SPRITE_DE_OBJETO, pixelesSprite } from './sprites';
import { cuadriculaDeSprite, escalar, pasadasPara, PixelGrid } from './escalaPixel';

export const TAMANOS_CASILLA = [
  { id: 'compacto', nombre: 'Compacto', mm: 20, texto: 'Menos papel. Para fichas de cartón o miniaturas con base de 20 mm.' },
  { id: 'estandar', nombre: 'Estándar', mm: 25.4, texto: 'Una pulgada: la medida de las miniaturas de 28–32 mm con base de 25 mm.' },
  { id: 'grande', nombre: 'Grande', mm: 30, texto: 'Más cómodo de ver y de mover fichas, para mesas con niños o poca luz.' },
];
export const PAPELES = {
  a4: { nombre: 'A4', w: 210, h: 297 },
  a3: { nombre: 'A3', w: 297, h: 420 },
  a2: { nombre: 'A2', w: 420, h: 594 },
};
export const MARGEN_MM = 10; // lo que casi toda impresora deja sin imprimir
export const mmDe = (id) => (TAMANOS_CASILLA.find((t) => t.id === id) || TAMANOS_CASILLA[1]).mm;
export const cm = (mm) => `${String(Math.round(mm) / 10).replace('.', ',')} cm`; // coma decimal, como en el resto del sitio

/** Cuántas hojas de un papel hacen falta para un mapa de w × h casillas, eligiendo la orientación que use menos.
 *  Devuelve también cuántas casillas entran por hoja y el tamaño final del mapa armado. */
export function planHojas(w, h, mm, papel = 'a4') {
  const P = PAPELES[papel] || PAPELES.a4;
  const opciones = [['vertical', P.w, P.h], ['horizontal', P.h, P.w]].map(([orient, pw, ph]) => {
    const col = Math.max(1, Math.floor((pw - 2 * MARGEN_MM) / mm));
    const fil = Math.max(1, Math.floor((ph - 2 * MARGEN_MM) / mm));
    const nx = Math.ceil(w / col); const ny = Math.ceil(h / fil);
    return { orient, pw, ph, col, fil, nx, ny, hojas: nx * ny };
  });
  const mejor = opciones.sort((a, b) => a.hojas - b.hojas || (b.col * b.fil) - (a.col * a.fil))[0];
  return { ...mejor, papel, mm, anchoMm: Math.round(w * mm * 10) / 10, altoMm: Math.round(h * mm * 10) / 10, unaHoja: mejor.hojas === 1 };
}

// Colores de impresión que gastan menos tinta: el suelo y el fondo se aclaran; muros y muebles quedan igual
const aclarar = (c, t) => {
  if (!/^#[0-9a-f]{6}$/i.test(c || '')) return c;
  const h = (i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2].map((i) => Math.round(h(i) * (1 - t) + 255 * t).toString(16).padStart(2, '0')).join('')}`;
};
export function ambienteImpreso(nv, ahorro = false) {
  const a = ambienteDe(nv);
  if (!ahorro) return a;
  return { ...a, fondo: '#ffffff', suelo: aclarar(a.suelo, 0.78), dificil: aclarar(a.dificil, 0.7), muro: aclarar(a.muro, 0.25), agua: a.agua ? aclarar(a.agua, 0.55) : a.agua, rejilla: 'rgba(0,0,0,.28)' };
}

const BORDE_LADO = { enemigo: '#dc2626', neutral: '#64748b', grupo: '#65a30d', aliado: '#65a30d' };
/** Fichas de un nivel para imprimir, desde los participantes de la mesa (pos.tx/ty/tn) o los PNJ de una escena */
export function fichasDelNivel(nv, participantes = [], npcs = []) {
  const desdeMesa = participantes.filter((p) => p?.pos && Number.isInteger(p.pos.tx) && p.pos.tn === nv.id).map((p) => ({
    id: p.id, nombre: p.nombre || p.datos?.nombre || '', x: p.pos.tx, y: p.pos.ty, tam: tamanoCasillas(p), lado: p.lado || 'neutral', oculto: !!p.oculto, sprite: spriteDeFicha(p.datos || {}),
  }));
  const desdeEscena = npcs.filter((n) => n && (!n.nivel || n.nivel === nv.id) && Number.isInteger(n.x)).map((n, i) => ({
    id: `npc${i}`, nombre: n.nombre, x: n.x, y: n.y, tam: n.tam || 1, lado: n.lado || 'neutral', oculto: !!n.oculto, sprite: n.sprite || spriteDe({ n: n.nombre, t: n.rol || '' }),
  }));
  return [...desdeMesa, ...desdeEscena];
}

/** Una ficha redonda: borde del color de su lado y el dibujo en pixel art */
export function FichaImpresa({ f, C, cx, cy, conNombre = false, mmCasilla = 0 }) {
  const d = f.tam * C; const r = d / 2 - Math.max(1, C * 0.04);
  // En alta calidad, una criatura grande gana píxeles (Scale2x) según lo que mide en el papel
  const g = mmCasilla > 0 ? cuadriculaDeSprite(f.sprite) : null;
  const n = g ? pasadasPara(f.tam * mmCasilla * 0.78, Math.max(g.length, g[0].length)) : 0;
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#f4efe0" stroke={BORDE_LADO[f.lado] || BORDE_LADO.neutral} strokeWidth={Math.max(1.5, C * 0.07)} />
      {n ? <PixelGrid g={escalar(g, n, f.sprite)} x={cx - r * 0.78} y={cy - r * 0.86} w={r * 1.56} h={r * 1.56} /> : <Sprite k={f.sprite} x={cx - r * 0.78} y={cy - r * 0.86} w={r * 1.56} h={r * 1.56} />}
      {conNombre && f.nombre && <text x={cx} y={cy + d / 2 + C * 0.32} textAnchor="middle" fontSize={Math.max(7, C * 0.24)} fontFamily="Georgia, serif" fill="#1c1917">{String(f.nombre).slice(0, 22)}</text>}
    </g>
  );
}

/** La silueta de una criatura para recortar: su pixel art con un contorno oscuro de un píxel (la línea de corte), sin
 *  círculo ni fondo, así se imprime en hoja de cualquier color. Devuelve la cuadrícula con el contorno ya puesto. */
export const CONTORNO = '#1c1917';
export function siluetaDe(k) {
  const s = pixelesSprite(k);
  if (!s) return null;
  const h = s.f.length; const w = s.f[0]?.length || 0;
  const lleno = (x, y) => y >= 0 && y < h && x >= 0 && x < w && s.f[y][x] !== '.';
  const filas = [];
  for (let y = -1; y <= h; y++) {
    const fila = [];
    for (let x = -1; x <= w; x++) {
      if (lleno(x, y)) fila.push(s.p[s.f[y][x]] || '#ff00ff');
      else if ([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([dx, dy]) => lleno(x + dx, y + dy))) fila.push(CONTORNO);
      else fila.push(null);
    }
    filas.push(fila);
  }
  return { w: w + 2, h: h + 2, filas };
}
/** La silueta con más píxeles: el contorno se hace a la medida original y después todo se agranda con Scale2x,
 *  así la línea de corte no se afina */
export function siluetaGrande(k, mmLado = 0) {
  const sil = siluetaDe(k);
  if (!sil || !mmLado) return sil;
  const n = pasadasPara(mmLado, Math.max(sil.w, sil.h));
  if (!n) return sil;
  const filas = escalar(sil.filas, n, `sil:${k}`);
  return { w: filas[0].length, h: filas.length, filas };
}
export function SiluetaImpresa({ f, x = 0, y = 0, d = 48, mmLado = 0 }) {
  const sil = siluetaGrande(f.sprite, mmLado);
  if (!sil) return null;
  const k = d / Math.max(sil.w, sil.h);
  const ox = x + (d - sil.w * k) / 2; const oy = y + (d - sil.h * k) / 2;
  const rects = [];
  sil.filas.forEach((fila, py) => {
    let px = 0;
    while (px < fila.length) {
      const c = fila[px]; if (!c) { px++; continue; }
      let n = 1; while (fila[px + n] === c) n++;
      rects.push(<rect key={`${px},${py}`} x={ox + px * k} y={oy + py * k} width={n * k + 0.02} height={k + 0.02} fill={c} />);
      px += n;
    }
  });
  return <g shapeRendering="crispEdges">{rects}</g>;
}

/**
 * El nivel completo en SVG, en unidades de casilla × C (C px por casilla).
 *   version: 'jugadores' (sin trampas, secretos ni criaturas escondidas) o 'dm' (todo, con las trampas marcadas)
 *   fichas: las del nivel (fichasDelNivel) · conFichas: dibujarlas en el mapa · rejilla: líneas de casilla
 *   fondo: dirección (o data URL) de la imagen de fondo del nivel, si tiene · ahorro: colores claros
 *   id: para usar el dibujo con <use> en las hojas de impresión
 *   mmCasilla: los mm reales de la casilla al imprimir en alta calidad (el pixel art gana píxeles al agrandarse)
 */
export function MapaSvg({ nv, C = 48, version = 'jugadores', fichas = [], conFichas = true, rejilla = true, fondo = null, ahorro = false, id = null, ancho = null, className = '', mmCasilla = 0 }) {
  const amb = ambienteImpreso(nv, ahorro);
  const W = nv.w * C; const H = nv.h * C;
  const esDm = version === 'dm';
  const objetos = (nv.obj || []).filter(Boolean)
    .filter((o) => esDm || !objetoOculto(o) || o.k === 'puertasecreta')
    .map((o) => (esDm && OBJETOS[o.k]?.soloDm ? { ...o, verDm: true } : o));
  const visibles = fichas.filter((f) => esDm || !f.oculto);
  const pid = `zmi-${id || `${nv.id || 'nv'}-${Math.round(C)}`}`.replace(/[^\w-]/g, '');
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} width={ancho || W} height={ancho ? (ancho * H) / W : H} className={className} role="img" aria-label={`Mapa: ${nv.nombre || 'nivel'}`}>
      <defs>
        <pattern id={`${pid}-rej`} width={C} height={C} patternUnits="userSpaceOnUse"><path d={`M ${C} 0 L 0 0 0 ${C}`} fill="none" stroke={amb.rejilla} strokeWidth={Math.max(1, C * 0.02)} /></pattern>
        <pattern id={`${pid}-adoquin`} width={C / 2} height={C / 2} patternUnits="userSpaceOnUse"><rect x="1" y="1" width={C / 2 - 2} height={C / 2 - 2} rx={C * 0.08} fill="none" stroke="rgba(0,0,0,.28)" strokeWidth="1" /></pattern>
        <pattern id={`${pid}-tablas`} width={C} height={C / 3} patternUnits="userSpaceOnUse"><path d={`M0 ${C / 3 - 0.5}H${C}M${C * 0.6} 0V${C / 3}`} stroke="rgba(0,0,0,.22)" strokeWidth="1" /></pattern>
        <pattern id={`${pid}-olas`} width={C} height={C / 2} patternUnits="userSpaceOnUse"><path d={`M0 ${C / 4}q${C / 4} ${-C / 8} ${C / 2} 0t${C / 2} 0`} fill="none" stroke="rgba(190,230,255,.45)" strokeWidth={Math.max(1, C * 0.04)} /></pattern>
        <pattern id={`${pid}-bajio`} width={C / 2} height={C / 2} patternUnits="userSpaceOnUse"><circle cx={C / 4} cy={C / 4} r={Math.max(0.8, C * 0.035)} fill="rgba(230,250,255,.5)" /></pattern>
        <pattern id={`${pid}-lava`} width={C} height={C} patternUnits="userSpaceOnUse"><path d={`M0 ${C * 0.6}Q${C * 0.3} ${C * 0.3} ${C * 0.5} ${C * 0.55}T${C} ${C * 0.4}`} fill="none" stroke="rgba(254,240,138,.55)" strokeWidth={Math.max(1, C * 0.06)} /></pattern>
        <pattern id={`${pid}-dificil`} width={C / 6} height={C / 6} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2={C / 6} stroke={ahorro ? 'rgba(120,90,30,.35)' : 'rgba(232,196,104,.25)'} strokeWidth={C / 16} /></pattern>
      </defs>
      <rect width={W} height={H} fill={amb.fondo} />
      {fondo && nv.fondo && <image href={fondo} x={(nv.fondo.x || 0) * C} y={(nv.fondo.y || 0) * C} width={nv.fondo.ancho * C} height={nv.fondo.ancho * (nv.fondo.aspecto || 1) * C} opacity={nv.fondo.opacidad ?? 1} preserveAspectRatio="none" />}
      {casillasDe(nv, C, amb, pid)}
      {objetos.map((o, i) => <Mueble key={o.id || `${o.k}-${o.x}-${o.y}-${i}`} o={o} C={C} pixel={!!SPRITE_DE_OBJETO[o.k]} mmCasilla={mmCasilla} />)}
      {objetos.filter((o) => o.nombre).map((o, i) => {
        const tam = Math.max(8, C * 0.26); const x = (o.x + o.w / 2) * C; const y = OBJETOS[o.k]?.etiqueta ? (o.y + o.h / 2) * C - tam * 0.75 : (o.y + o.h) * C + C * 0.08;
        const anchoT = Math.max(C * 1.6, String(o.nombre).length * tam * 0.56 + C * 0.3);
        return <g key={`n${i}`}><rect x={x - anchoT / 2} y={y} width={anchoT} height={tam * 1.5} rx={tam * 0.2} fill="#1c1917" opacity=".82" /><text x={x} y={y + tam * 1.08} textAnchor="middle" fontSize={tam} fontFamily="Georgia, serif" fill="#fde68a">{o.nombre}</text></g>;
      })}
      {rejilla && <rect width={W} height={H} fill={`url(#${pid}-rej)`} pointerEvents="none" />}
      {conFichas && visibles.map((f) => <FichaImpresa key={f.id} f={f} C={C} cx={(f.x + f.tam / 2) * C} cy={(f.y + f.tam / 2) * C} mmCasilla={mmCasilla} />)}
    </svg>
  );
}

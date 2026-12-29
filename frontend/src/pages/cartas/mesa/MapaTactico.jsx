// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\MapaTactico.jsx
// Mapa táctico: casillas de 5 pies con salas, puertas (simples y dobles), ventanas, terreno difícil y muebles
// dibujados como piezas reconocibles. Al jugar solo se ve el mapa, grande y ajustado al dibujo. El DM abre
// «Editar mapa» y la paleta pasa a la columna derecha: lugares listos y amueblados, construir, objetos, el mueble
// elegido (moverlo, girarlo, enlazar escaleras) y el mapa (tamaño, guardar, deshacer).
import { TEMAS_MUSICA } from '../comun/retro/musica8bit';
import { escuchar as escucharBus } from './busMesa';
import { MUSICA_DE_AMBIENTE } from './musicaMesa';
import IconoPixel from '../comun/componentes/IconoPixel';
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ICONOS } from './npdGenericos';
import { vidaDe, estadosDe } from './CartaMesa';
import { confirmar, pedirTexto } from './dialogoMesa';
import {
  OBJETOS, COBERTURA, PIES, nivelVacio, celda, pintar, sala, borrarRect, alternarPuerta, alternarPuertaDoble, alternarVentana, alternarReja, esPuerta, esReja, estadoPuerta,
  redimensionar, objetoEn, ponerObjeto, moverObjeto, girarObjeto, quitarObjeto, enlazarEscalera, escaleraBajo, llegadaEscalera,
  limitesDibujo, recortarAlDibujo, recortar, girarZona, estampar, ZONAS_BASE, TERRENOS, esTrampa, datosTrampa, ACTIVADORES, TAMANOS, tamanoCasillas, tienePosT, AMBIENTES, ambienteDe, TEMATICAS, decorarTematica,
  puntoDeLlegada, transitable,
  esExteriorNv, luzDe, radioLuz, tinteDe, objetoOculto, lucesDe, descubrirObjeto, pistaEn,
} from './reglasTablero';
import { CAMPANAS, tacticoDesdeEscena } from './escenasCampana';
import { SENALES, ORDEN_SENALES, MARCAS_ICONO, ilusionesEn, ilusionEn, nombreIlusion } from './senalesMesa';
import { ZONAS_EXTRA } from './zonasExtra';
import { SPRITE_DE_OBJETO, Sprite, spriteDeFicha, haySprite } from './sprites';
import { useVision } from './useVision';
import { useArte } from '../../../lib/arteCache';


const PRESETS = [[2, 10], [10, 2], [5, 5], [6, 4], [10, 5], [10, 8], [12, 10], [20, 20]];
const HERR = [
  ['muebles', 'Mover muebles', 'M12 3v18M3 12h18M12 3 9 6M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3'],
  ['sala', 'Sala', 'M4 4h16v16H4z'],
  ['muro', 'Muro', 'M3 6h18v12H3zM3 12h18M9 6v6M15 12v6'],
  ['puerta', 'Puerta', 'M7 21V3h10v18M14 12h.01M4 21h16'],
  ['puerta2', 'Puerta doble', 'M4 21V3h16v18M12 3v18M10 12h.01M14 12h.01'],
  ['ventana', 'Ventana', 'M5 4h14v16H5zM12 4v16M5 12h14'],
  ['barrotes', 'Barrotes (se ve a través)', 'M3 4h18M3 20h18M6 4v16M10 4v16M14 4v16M18 4v16'],
  ['reja', 'Reja (puerta de barrotes)', 'M5 21V3h14v18M8 3v18M12 3v18M16 3v18M5 12h14'],
  ['suelo', 'Suelo', 'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18'],
  ['dificil', 'Terreno difícil', 'M3 19l5-7 3 4 3-6 7 9z'],
  ['agua', 'Agua profunda', 'M2 9c3-3 5 3 8 0s5 3 8 0 4 2 4 2M2 15c3-3 5 3 8 0s5 3 8 0 4 2 4 2'],
  ['bajio', 'Agua poco profunda', 'M2 13c3-2 5 2 8 0s5 2 8 0 4 1 4 1M6 18h.01M12 19h.01M18 18h.01'],
  ['tablones', 'Tablones / cubierta', 'M3 5h18v14H3zM3 10h18M3 15h18M9 5v5M15 10v5M8 15v4'],
  ['borda', 'Borda o baranda', 'M3 8h18M3 16h18M5 8v8M10 8v8M14 8v8M19 8v8'],
  ['lava', 'Lava o brasas', 'M4 19c2-5 4-2 5-7 1 4 3 3 4 0 1 4 4 2 7 7zM9 6l1-2M14 5l1-2'],
  ['borrar', 'Borrar', 'M4 20h16M7 16l9-9 4 4-9 9H7z'],
  ['seleccion', 'Guardar zona', 'M4 4h4M12 4h4M20 4v4M20 12v4M4 12v4M4 20h4M12 20h4M20 20h-1M4 8v1'],
];
const AYUDA = {
  muebles: 'Arrastra un mueble para moverlo; tócalo para girarlo, quitarlo o, si es escalera, elegir a dónde lleva.',
  sala: 'Arrastra para dibujar o elige un tamaño y toca dónde va. Los muros se ponen solos; dos salas pegadas comparten muro.',
  muro: 'Arrastra para levantar muros.',
  puerta: 'Toca un muro: abierta → cerrada → con llave → muro.',
  puerta2: 'Toca un muro: pone dos hojas juntas (abierta → cerrada → con llave → muro).',
  ventana: 'Toca un muro: ventana ↔ muro. No se cruza, pero se ve y se ataca a través (tres cuartos de cobertura).',
  barrotes: 'Arrastra para levantar una línea de barrotes: celdas de calabozo, jaulas, rejas de un patio. No se cruzan, pero se ve, se habla y se ataca entre ellos (media cobertura).',
  reja: 'Toca un muro o unos barrotes para poner una puerta de reja: cerrada → abierta → con llave → barrotes. Se abre y se cierra como una puerta, pero se ve a través.',
  suelo: 'Arrastra para poner suelo sin muros: patios, campo abierto, cuevas.',
  dificil: 'Arrastra sobre el suelo: escombros, barro, maleza. Moverse ahí cuesta el doble.',
  agua: 'Arrastra para poner mar, río o lago hondo: se cruza nadando (el doble sin velocidad de nado).',
  bajio: 'Arrastra para poner orilla, charcos o pantano: terreno difícil.',
  tablones: 'Arrastra para poner la cubierta de un barco, un muelle o un puente (suelo de madera en cualquier ambiente).',
  borda: 'Arrastra por el borde del barco o del puente: se trepa (cuesta el doble) y da media cobertura.',
  lava: 'Arrastra para poner lava o brasas: al pisarla le avisa al DM para que decida el daño.',
  borrar: 'Arrastra para borrar casillas y muebles.',
  seleccion: 'Arrastra sobre un área para guardarla como zona y reutilizarla.',
  objeto: 'Toca dónde va; puedes poner varios. «Girar» (o la tecla R) lo va rotando de a 90°. Esc para dejar de poner.',
  zona: 'Toca dónde va la esquina superior izquierda; puedes estamparla varias veces. Esc para dejar de poner.',
};

// Colores del agua, la madera y la lava (el agua toma el tono del ambiente si lo tiene)
const COLOR_TERRENO = { '~': '#1d4f7a', ',': '#3f8fa8', '=': '#7a5534', b: '#6b4728', '^': '#b4380c' };
const mezclar = (c1, c2, t) => { const h = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16); return `#${[0, 1, 2].map((i) => Math.round(h(c1, i) * t + h(c2, i) * (1 - t)).toString(16).padStart(2, '0')).join('')}`; };
const colorCelda = (ch, a) => (ch === '~' && a.agua ? a.agua : ch === ',' ? mezclar(a.agua || '#2f7fa0', a.suelo || '#8f7d52', 0.6) : COLOR_TERRENO[ch]);

// ---------- Muebles dibujados (vista desde arriba)
function Mueble({ o, C, elegido = false, fantasma = false, pixel = false }) {
  const d = OBJETOS[o.k] || {};
  // Los que tienen frente se dibujan en su posición base (mirando arriba) y se giran
  const giro = d.dirigido ? (o.rot || 0) : 0;
  const W0 = o.w * C; const H0 = o.h * C;
  const W = d.dirigido ? (d.w || o.w) * C : W0; const H = d.dirigido ? (d.h || o.h) * C : H0; const p = Math.min(Math.max(0.5, C * 0.08), Math.min(W, H) / 4);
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
        {giro ? <g transform={`translate(${W0 / 2} ${H0 / 2}) rotate(${giro}) translate(${-W / 2} ${-H / 2})`}><Sprite k={k} w={W} h={H} /></g> : <Sprite k={k} w={W0} h={H0} />}
        {elegido && <rect x="1" y="1" width={W0 - 2} height={H0 - 2} fill="none" stroke="#e8c468" strokeWidth="2.5" strokeDasharray="5 3" />}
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
      <title>{d.nombre}{d.cobertura ? ` · ${COBERTURA[d.cobertura].texto}` : ''}</title>
      {giro ? <g transform={`translate(${W0 / 2} ${H0 / 2}) rotate(${giro}) translate(${-W / 2} ${-H / 2})`}>{cuerpo}</g> : cuerpo}
      {elegido && <rect x="1" y="1" width={W0 - 2} height={H0 - 2} fill="none" stroke="#e8c468" strokeWidth="2.5" strokeDasharray="5 3" />}
    </g>
  );
}

// En el mapa, cada mueble solo se vuelve a dibujar si cambia (no al pasar el mouse)
const MuebleMapa = memo(Mueble);

// Vista pequeña de una zona para la paleta
function Miniatura({ datos, lado = 92 }) {
  const C = Math.max(2, Math.floor(lado / Math.max(datos.w, datos.h)));
  const a = ambienteDe(datos);
  return (
    <svg width={datos.w * C} height={datos.h * C} aria-hidden="true" style={{ background: a.fondo }}>
      {datos.filas.flatMap((f, y) => [...f].map((ch, x) => (ch === ' ' ? null : <rect key={`${x},${y}`} x={x * C} y={y * C} width={C} height={C} fill={ch in COLOR_TERRENO ? colorCelda(ch, a) : ch === '#' ? a.muro : ch === 'w' ? '#7dd3fc' : esReja(ch) ? '#4b5563' : 'dDL'.includes(ch) ? '#a0703a' : ch === 'x' ? a.dificil : a.suelo} />)))}
      {datos.obj.map((o, i) => <Mueble key={i} o={o} C={C} />)}
    </svg>
  );
}
const Icono = ({ d }) => <IconoPixel d={d} tam={18} />; // íconos en pixel art

// Arte de una ficha en el mapa, desde la caché del navegador
function ArteFicha({ url, r, clip }) {
  const src = useArte(url);
  return src ? <image href={src} x={-r} y={-r} width={r * 2} height={r * 2} clipPath={clip} preserveAspectRatio="xMidYMid slice" /> : null;
}

export default function MapaTactico({
  tactico, esDm, participantes, sel, turnoIds, yoId, onElegir, onMoverFicha, planear, combate, onCambiar,
  plantillas = [], onGuardarPlantilla, onBorrarPlantilla, editando = false, onEditar, slotEditor, onDesplazar,
  onLimpiarNivel, onSacarTodos, onPostura, onRevisar, onAmbiente, onSubirFondo, onQuitarFondo, onEscena, onCampana, onBorrarMapa, campanasExtra = [], onNuevaCampana, onTraerGrupo, onPuerta, onRomper, onPista, onPedir, secretos = {}, sinNiebla = false, hora = '', declaraciones = [],
  apuntando = false, onApuntar, onFijarArea, areasMapa = [], invocaciones = [], claveMemoria = '', pixel = true,
  senales = [], onSenal, magiaIlusion = [], onIlusion, onQuitarIlusion, onInvestigarIlusion, destino = null,
}) {
  // Borrador local para editar sin esperar a la red; se publica con una pequeña espera
  const [borrador, setBorrador] = useState(tactico);
  const pendiente = useRef(0);
  const historial = useRef([]);
  useEffect(() => { if (!pendiente.current) setBorrador(tactico); }, [tactico]);
  const publicar = (t) => {
    setBorrador(t);
    clearTimeout(pendiente.current);
    pendiente.current = setTimeout(() => { pendiente.current = 0; onCambiar(t); }, 600);
  };
  const cambiar = (t) => { historial.current = [...historial.current.slice(-39), borrador]; publicar(t); };
  const deshacer = () => { const ant = historial.current.pop(); if (ant) publicar(ant); };
  const [nivelId, setNivelId] = useState(() => participantes.find((p) => p.id === yoId)?.pos?.tn || borrador.niveles[0]?.id);
  const miNivel = participantes.find((p) => p.id === yoId)?.pos?.tn;
  useEffect(() => { if (miNivel && !esDm) setNivelId(miNivel); }, [miNivel]); // eslint-disable-line react-hooks/exhaustive-deps
  const nv = borrador.niveles.find((x) => x.id === nivelId) || borrador.niveles[0];
  const ponerNivel = (nuevo) => cambiar({ ...borrador, niveles: borrador.niveles.map((x) => (x.id === nuevo.id ? nuevo : x)) });
  useEffect(() => { onAmbiente?.(nv?.ambiente || 'neutro'); }, [nv?.ambiente]); // eslint-disable-line react-hooks/exhaustive-deps

  const [herr, setHerr] = useState('muebles');
  const [preset, setPreset] = useState(null);
  const [obj, setObj] = useState('mesa');
  const [girado, setGirado] = useState(0); // giro al poner objetos: 0, 90, 180 o 270
  const [zonaSel, setZonaSel] = useState(null);
  const [rect, setRect] = useState(null);
  const [seleccion, setSeleccion] = useState(null);
  const [nombreZona, setNombreZona] = useState('');
  const [hover, setHover] = useState(null);
  const [ficha, setFicha] = useState(null);
  // DM IA: quién está hablando (un jugador por voz o un PNJ que interpreta el DM): su ficha brilla unos segundos
  const [hablan, setHablan] = useState({});
  useEffect(() => escucharBus('iaHabla', (h) => {
    if (!h?.pid) return;
    setHablan((x) => ({ ...x, [h.pid]: !!h.on }));
    if (h.on && h.dura) setTimeout(() => setHablan((x) => ({ ...x, [h.pid]: false })), h.dura);
  }), []);
  const [colocar, setColocar] = useState(null);
  const [objSel, setObjSel] = useState(null);
  const [arrObj, setArrObj] = useState(null); // { id, ox, oy, x, y }
  const [zoom, setZoom] = useState(1);
  const [barraMas, setBarraMas] = useState(false); // herramientas del DM en la barra del mapa (plegadas: no tapan la vista)
  const [verComo, setVerComo] = useState('dm'); // 'dm' = vista general, o el id de un participante
  const [pestana, setPestana] = useState(null); // lugares · construir · objetos · mapa
  const svg = useRef(null);
  const lienzo = useRef(null);
  const paneo = useRef(null);
  const [menu, setMenu] = useState(null); // menú del clic derecho: { x, y, sx, sy }
  const [ultimo, setUltimo] = useState(null); // última ficha que movió el DM: sus acciones cercanas salen solas
  const [puntero, setPuntero] = useState(null);
  const [subiendo, setSubiendo] = useState(false);
  const [globo, setGlobo] = useState(null); // respaldo instantáneo local
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => {
    if (!globo) return undefined;
    const t = setTimeout(() => setGlobo(null), 4000);
    return () => clearTimeout(t);
  }, [globo]);

  useEffect(() => {
    const hayAccion = participantes.some((p) => p.datos?.accion?.at && Date.now() - p.datos.accion.at < 4500);
    if (!hayAccion) return undefined;
    const t = setTimeout(() => setAhora(Date.now()), 500);
    return () => clearTimeout(t);
  }, [participantes, ahora]);

  // Tamaño de casilla: lo dibujado ocupa el ancho disponible (y entra en la altura de la pantalla)
  const [caja, setCaja] = useState({ w: 900, h: 600 });
  useLayoutEffect(() => {
    const el = lienzo.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    // offsetWidth/Height incluyen la barra de desplazamiento: así el tamaño no oscila cuando aparece o se va
    // (eso hacía parpadear el mapa con menús abiertos); y solo se recalcula si cambia de verdad
    let raf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setCaja((c) => {
        const w = el.offsetWidth; const h = Math.max(320, el.offsetHeight);
        return Math.abs(c.w - w) < 12 && Math.abs(c.h - h) < 12 ? c : { w, h };
      }));
    });
    ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  const lim = useMemo(() => limitesDibujo(nv) || { x0: 0, y0: 0, w: nv.w, h: nv.h }, [nv]);
  const base = Math.max(22, Math.min(72, Math.floor(Math.min((caja.w - 8) / (lim.w + 1), (caja.h - 8) / (lim.h + 1)))));
  const C = Math.round(base * zoom);
  useEffect(() => {
    const el = lienzo.current;
    if (!el) return undefined;
    const rueda = (e) => {
      if (!e.ctrlKey && !e.metaKey) return; // la rueda sola desplaza; con Ctrl acerca o aleja
      e.preventDefault();
      setZoom((z) => Math.max(0.5, Math.min(3, +(z * (e.deltaY < 0 ? 1.12 : 1 / 1.12)).toFixed(2))));
    };
    el.addEventListener('wheel', rueda, { passive: false });
    return () => el.removeEventListener('wheel', rueda);
  }, []);
  // Al cambiar de nivel, la vista va a lo dibujado (o a tu personaje). Al abrir un menú o cambiar el zoom,
  // la casilla que estaba en el centro sigue en el centro: no se pierde de vista a los personajes.
  const centroVista = useRef(null);
  const ultimoC = useRef(C);
  // Dónde empieza el mapa dentro del área que se desplaza (hay un margen alrededor para poder llevar cualquier
  // esquina al centro aunque un panel tape un costado)
  const origen = (el) => { const sv = el.querySelector('svg'); if (!sv) return [0, 0]; const a = sv.getBoundingClientRect(); const b = el.getBoundingClientRect(); return [a.left - b.left + el.scrollLeft, a.top - b.top + el.scrollTop]; };
  useLayoutEffect(() => {
    const el = lienzo.current;
    if (!el) return;
    const mio = yoId ? participantes.find((p) => p.id === yoId && p.pos?.tn === nv.id) : null;
    const [ox, oy] = origen(el);
    if (mio && !esDm) el.scrollTo({ left: Math.max(0, ox + (mio.pos.tx + 0.5) * C - el.clientWidth / 2), top: Math.max(0, oy + (mio.pos.ty + 0.5) * C - el.clientHeight / 2) });
    else el.scrollTo({ left: Math.max(0, ox + (lim.x0 + lim.w / 2) * C - el.clientWidth / 2), top: Math.max(0, oy + (lim.y0 - 0.5) * C - Math.max(0, (el.clientHeight - lim.h * C) / 2)) });
    ultimoC.current = C;
  }, [nv.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const el = lienzo.current;
    if (!el || ultimoC.current === C) return;
    const c0 = ultimoC.current;
    const [ox, oy] = origen(el);
    const cx = centroVista.current ? centroVista.current.x : (el.scrollLeft + el.clientWidth / 2 - ox) / c0;
    const cy = centroVista.current ? centroVista.current.y : (el.scrollTop + el.clientHeight / 2 - oy) / c0;
    el.scrollTo({ left: Math.max(0, ox + cx * C - el.clientWidth / 2), top: Math.max(0, oy + cy * C - el.clientHeight / 2) });
    ultimoC.current = C;
  }, [C]);
  useEffect(() => { // recuerda el centro mientras el usuario se desplaza
    const el = lienzo.current;
    if (!el) return undefined;
    const alMover = () => { const [ox, oy] = origen(el); centroVista.current = { x: (el.scrollLeft + el.clientWidth / 2 - ox) / ultimoC.current, y: (el.scrollTop + el.clientHeight / 2 - oy) / ultimoC.current }; };
    el.addEventListener('scroll', alMover, { passive: true });
    return () => el.removeEventListener('scroll', alMover);
  }, []);

  const editor = esDm && editando;
  const dibuja = editor && herr !== 'muebles';
  const casillaDe = (e) => { const r = svg.current.getBoundingClientRect(); return { x: Math.floor((e.clientX - r.left) / C), y: Math.floor((e.clientY - r.top) / C) }; };
  const enMapa = ({ x, y }) => x >= 0 && y >= 0 && x < nv.w && y < nv.h;
  const ordenar = (a, b) => ({ x0: Math.min(a.x, b.x), y0: Math.min(a.y, b.y), w: Math.abs(a.x - b.x) + 1, h: Math.abs(a.y - b.y) + 1 });
  const fichas = participantes.filter((p) => tienePosT(p) && p.pos.tn === nv.id);

  const obsId = esDm ? (verComo === 'dm' ? null : verComo) : yoId;
  const observador = obsId ? fichas.find((p) => p.id === obsId) || null : null;

  // Iluminación y visión según postura (debajo = 2 casillas, encima en oscuridad = +2 casillas)
  const esExterior = esExteriorNv(nv);
  const luz = luzDe(nv, hora);
  const esOscuro = luz === 'noche';
  const posturaObs = observador?.datos?.postura || '';
  const radioBase = radioLuz(luz);
  const radioVision = posturaObs === 'debajo'
    ? Math.min(radioBase, 2)
    : posturaObs === 'encima' && luz !== 'dia'
      ? radioBase + 2
      : radioBase;
  const verAliados = nv.verAliados !== false; // true por defecto

  // null = sin niebla (vista general del DM, editando o niebla apagada). Se calcula en un Web Worker y se
  // reutiliza mientras no cambie el dibujo, la posición o la luz (un cambio de turno ya no la recalcula)
  const visibles = useVision(nv, observador, {
    radio: radioVision,
    diagonales: nv.diagonales || 'normal',
    conLuces: luz !== 'dia',
    activo: !!observador && !editor && !sinNiebla,
  });
  const fondoUrl = useArte(nv.fondo?.url || '');

  // Niebla con memoria: lo que tu personaje ya vio queda en penumbra (se ve el lugar, no quién está)
  const claveVisto = observador && claveMemoria ? `zazu_visto_${claveMemoria}_${observador.id}_${nv.id}` : '';
  const [recordadas, setRecordadas] = useState(() => new Set());
  useEffect(() => { try { setRecordadas(new Set(claveVisto ? JSON.parse(localStorage.getItem(claveVisto) || '[]') : [])); } catch { setRecordadas(new Set()); } }, [claveVisto]);
  useEffect(() => {
    if (!visibles || !claveVisto) return;
    setRecordadas((r) => {
      let cambio = false; const n = new Set(r);
      visibles.forEach((k) => { if (!n.has(k)) { n.add(k); cambio = true; } });
      if (!cambio) return r;
      try { localStorage.setItem(claveVisto, JSON.stringify([...n])); } catch { /* sin almacenamiento */ }
      return n;
    });
  }, [visibles, claveVisto]);

  const fichasVisibles = useMemo(() => {
    if (!visibles) return fichas;
    return fichas.filter((p) => {
      if (p.id === observador?.id) return true;
      if (verAliados && p.lado === 'grupo') return true;
      return visibles.has(`${p.pos.tx},${p.pos.ty}`);
    });
  }, [fichas, visibles, observador, verAliados]);

  const nivelExiste = (tn) => borrador.niveles.some((l) => l.id === tn);
  const sinUbicar = participantes.filter((p) => (!tienePosT(p) || !nivelExiste(p.pos.tn)) && (esDm || p.id === yoId));
  const puedeMover = (p) => esDm || p.id === yoId;
  const objElegido = objSel ? nv.obj.find((o) => o.id === objSel) : null;

  // Dejar de poner: vuelve a «Mover muebles» y suelta lo elegido (Esc, «Listo» o al volver a abrir el editor)
  const soltarHerramienta = () => { setHerr('muebles'); setZonaSel(null); setPreset(null); setSeleccion(null); setObjSel(null); setRect(null); };
  useEffect(() => { if (editor) soltarHerramienta(); }, [editor]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!editor) return undefined;
    const tecla = (e) => {
      if (e.key === 'Escape') { soltarHerramienta(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { e.preventDefault(); deshacer(); }
      if (objSel && (e.key === 'Delete' || e.key === 'Backspace') && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) { ponerNivel(quitarObjeto(nv, objSel)); setObjSel(null); }
      if (objSel && e.key.toLowerCase() === 'r' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) ponerNivel(girarObjeto(nv, objSel));
      else if (herr === 'objeto' && e.key.toLowerCase() === 'r' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) setGirado((g) => (g + 90) % 360);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  });

  const ultimaArea = useRef(null);
  const abajo = (e) => {
    const c = casillaDe(e);
    if (!enMapa(c)) return;
    // Apuntando un área: el clic la fija
    if (apuntando) { onFijarArea?.(c.x, c.y, nv.id); return; }
    // Alt + clic: «¡miren aquí!» para toda la mesa
    if (e.altKey && !editor && onSenal) { onSenal('mira', c.x, c.y, nv.id); return; }
    if (colocar) { const p = participantes.find((x) => x.id === colocar); setColocar(null); if (p) onMoverFicha(p.id, c.x, c.y, nv.id); return; }
    if (!editor || herr === 'muebles' && !objetoEn(nv, c.x, c.y)) {
      // Arrastrar el mapa con el mouse para moverse por él
      const el = lienzo.current;
      paneo.current = { x: e.clientX, y: e.clientY, sl: el.scrollLeft, st: el.scrollTop };
      svg.current.setPointerCapture?.(e.pointerId);
      if (!editor) return;
    }
    if (herr === 'muebles') {
      const o = objetoEn(nv, c.x, c.y);
      setObjSel(o?.id || null);
      if (o) { setArrObj({ id: o.id, ox: c.x - o.x, oy: c.y - o.y, x: o.x, y: o.y }); svg.current.setPointerCapture?.(e.pointerId); }
      return;
    }
    if (herr === 'puerta') { ponerNivel(alternarPuerta(nv, c.x, c.y)); return; }
    if (herr === 'puerta2') { ponerNivel(alternarPuertaDoble(nv, c.x, c.y)); return; }
    if (herr === 'ventana') { ponerNivel(alternarVentana(nv, c.x, c.y)); return; }
    if (herr === 'reja') { ponerNivel(alternarReja(nv, c.x, c.y)); return; }
    if (herr === 'objeto') { ponerNivel(ponerObjeto(nv, obj, c.x, c.y, girado)); return; }
    if (herr === 'zona' && zonaSel) { ponerNivel(estampar(nv, zonaSel.datos, c.x, c.y)); return; }
    if (herr === 'sala' && preset) { ponerNivel(sala(nv, c.x, c.y, preset[0] + 2, preset[1] + 2)); return; }
    setRect({ x0: c.x, y0: c.y, x1: c.x, y1: c.y });
    svg.current.setPointerCapture?.(e.pointerId);
  };
  const mover = (e) => {
    const c = casillaDe(e);
    if (paneo.current) { const el = lienzo.current; el.scrollLeft = paneo.current.sl - (e.clientX - paneo.current.x); el.scrollTop = paneo.current.st - (e.clientY - paneo.current.y); return; }
    setHover(enMapa(c) ? c : null);
    if (apuntando && enMapa(c) && (ultimaArea.current?.x !== c.x || ultimaArea.current?.y !== c.y)) { ultimaArea.current = c; onApuntar?.(c.x, c.y, nv.id); }
    const mr = lienzo.current?.getBoundingClientRect();
    if (mr) setPuntero({ x: e.clientX - mr.left, y: e.clientY - mr.top });
    if (rect) setRect({ ...rect, x1: Math.max(0, Math.min(nv.w - 1, c.x)), y1: Math.max(0, Math.min(nv.h - 1, c.y)) });
    if (arrObj) setArrObj({ ...arrObj, x: c.x - arrObj.ox, y: c.y - arrObj.oy });
    if (ficha && (ficha.x !== c.x || ficha.y !== c.y)) {
      const p = participantes.find((x) => x.id === ficha.id);
      setFicha({ ...ficha, x: c.x, y: c.y, plan: p && planear && enMapa(c) ? planear(p, c.x, c.y, nv.id) : null });
    }
  };
  const arriba = (e) => {
    if (paneo.current) { paneo.current = null; return; }
    if (arrObj) { const a = arrObj; setArrObj(null); const o = nv.obj.find((x) => x.id === a.id); if (o && (o.x !== a.x || o.y !== a.y)) ponerNivel(moverObjeto(nv, a.id, a.x, a.y)); return; }
    if (ficha) {
      const p = participantes.find((x) => x.id === ficha.id);
      const f = ficha; setFicha(null);
      if (!p) return;
      if (f.x === p.pos.tx && f.y === p.pos.ty) onElegir(p, e); // un toque sin moverse: elegirla
      else if (enMapa(f)) { onMoverFicha(p.id, f.x, f.y, nv.id); setUltimo(p.id); }
      return;
    }
    if (!rect) return;
    const r = ordenar({ x: rect.x0, y: rect.y0 }, { x: rect.x1, y: rect.y1 });
    setRect(null);
    const celdas = []; for (let y = r.y0; y < r.y0 + r.h; y++) for (let x = r.x0; x < r.x0 + r.w; x++) celdas.push([x, y]);
    if (herr === 'sala') ponerNivel(sala(nv, r.x0, r.y0, Math.max(3, r.w), Math.max(3, r.h)));
    if (herr === 'muro') ponerNivel(pintar(nv, celdas, '#'));
    if (herr === 'barrotes') ponerNivel(pintar(nv, celdas, 'r'));
    if (herr === 'suelo') ponerNivel(pintar(nv, celdas, '.'));
    if (herr === 'dificil') ponerNivel(pintar(nv, celdas.filter(([x, y]) => '. x'.includes(celda(nv, x, y))), 'x'));
    const terreno = { agua: '~', bajio: ',', tablones: '=', borda: 'b', lava: '^' }[herr];
    if (terreno) ponerNivel(pintar(nv, celdas, terreno));
    if (herr === 'borrar') ponerNivel(borrarRect(nv, r.x0, r.y0, r.w, r.h));
    if (herr === 'seleccion') setSeleccion(r);
  };

  const previa = useMemo(() => {
    if (rect) return ordenar({ x: rect.x0, y: rect.y0 }, { x: rect.x1, y: rect.y1 });
    if (!hover || !dibuja) return null;
    if (herr === 'sala' && preset) return { x0: hover.x, y0: hover.y, w: preset[0] + 2, h: preset[1] + 2 };
    if (herr === 'zona' && zonaSel) return { x0: hover.x, y0: hover.y, w: zonaSel.datos.w, h: zonaSel.datos.h };
    if (herr === 'objeto') { const d = OBJETOS[obj]; const de = girado % 180 === 90; return { x0: hover.x, y0: hover.y, w: de ? d.h : d.w, h: de ? d.w : d.h }; }
    return { x0: hover.x, y0: hover.y, w: 1, h: 1 };
  }, [rect, hover, dibuja, herr, preset, zonaSel, obj, girado]);

  const zonas = [...ZONAS_BASE, ...ZONAS_EXTRA, ...plantillas.filter((x) => x.tipo === 'zona').map((z) => ({ ...z, uso: `${z.datos.w}×${z.datos.h} · guardada por ti` }))];
  const mapas = plantillas.filter((x) => x.tipo === 'mapa');
  const usarZonaComoMapa = async (z) => {
    if (nv.filas.some((f) => f.trim()) && !(await confirmar(`¿Reemplazar «${nv.nombre}» por ${z.nombre}? Puedes deshacerlo.`, { si: 'Reemplazar' }))) return;
    const vacio = { ...nivelVacio(nv.nombre, z.datos.w + 2, z.datos.h + 2), id: nv.id };
    ponerNivel(estampar(vacio, z.datos, 1, 1));
  };

  // Escalera bajo mi ficha (o la elegida, si soy el DM): botón para usarla
  const enEscalera = useMemo(() => {
    const quien = participantes.find((p) => p.id === (esDm ? sel || ultimo : yoId));
    if (!quien || !puedeMover(quien) || quien.pos?.tn !== nv.id) return null;
    const o = escaleraBajo(nv, quien);
    return o ? { quien, o, destino: borrador.niveles.find((l) => l.id === o.a) } : null;
  }, [participantes, sel, yoId, nv, borrador.niveles, esDm, ultimo]); // eslint-disable-line react-hooks/exhaustive-deps


  // Acciones junto a la ficha: aparecen solas al estar cerca de algo (no hace falta tocar al personaje)
  const chipsDe = enEscalera ? { quien: enEscalera.quien } : null; // lo demás se hace con clic derecho
  // Nombre de lo que hay bajo el puntero
  // Una sola etiqueta: quién está en la casilla (con su postura) y, debajo, qué hay en ella
  const tip = useMemo(() => {
    if (!hover) return null;
    const quienes = fichasVisibles.filter((p) => { const s = tamanoCasillas(p); return hover.x >= p.pos.tx && hover.x < p.pos.tx + s && hover.y >= p.pos.ty && hover.y < p.pos.ty + s; })
      .map((p) => `${p.datos?.nombre || ''}${p.datos?.postura === 'encima' ? ' (encima)' : p.datos?.postura === 'debajo' ? ' (debajo)' : ''}`).filter(Boolean);
    const o = objetoEn(nv, hover.x, hover.y);
    const lugar = o && OBJETOS[o.k] && !(!esDm && objetoOculto(o))
      ? (() => { const d = OBJETOS[o.k]; return `${d.nombre}${d.cobertura ? ` · ${COBERTURA[d.cobertura].texto}` : ''}${d.paso === 'bloquea' ? ' · no se cruza' : d.paso === 'dificil' ? ' · terreno difícil' : ''}`; })()
      : ({ '#': 'Muro', w: 'Ventana · no se cruza, se ve a través', d: 'Puerta abierta', D: 'Puerta cerrada', L: 'Puerta con llave', x: 'Terreno difícil · cada casilla cuesta el doble' })[celda(nv, hover.x, hover.y)] || '';
    if (!quienes.length && !lugar) return null;
    return { quienes, lugar };
  }, [hover, nv, fichasVisibles, esDm]);
  // Acciones del clic derecho sobre una casilla: dependen de qué hay y de si tu ficha está al lado
  const ilusiones = useMemo(() => ilusionesEn(participantes, nv.id), [participantes, nv.id]);
  const accionesEn = (x, y) => {
    const quien = participantes.find((p) => p.id === (esDm ? sel || ultimo : yoId));
    const junto = quien && tienePosT(quien) && quien.pos.tn === nv.id && Math.max(Math.abs(quien.pos.tx - x), Math.abs(quien.pos.ty - y)) <= tamanoCasillas(quien);
    const lejos = quien ? (junto ? '' : 'acércate primero') : (esDm ? 'elige una ficha' : '');
    const ch = celda(nv, x, y); const o0 = objetoEn(nv, x, y); const oculto = !esDm && o0 && objetoOculto(o0); const o = oculto ? null : o0; const lista = [];
    let titulo = 'Suelo';
    // Una ilusión en esa casilla: quien la hizo (o el DM) la deshace; los demás pueden investigarla
    const il = ilusionEn(ilusiones, x, y);
    if (il) {
      if (esDm || il.pid === yoId) lista.push({ t: `Deshacer la ilusión (${nombreIlusion(il)})`, f: () => onQuitarIlusion?.(il) });
      else if (quien) lista.push({ t: `Investigar: ¿${nombreIlusion(il).toLowerCase()} es real?`, no: Math.max(Math.abs(quien.pos.tx - x), Math.abs(quien.pos.ty - y)) > 6 ? 'muy lejos' : '', f: () => onInvestigarIlusion?.(quien, il) });
    }
    if (esPuerta(ch)) {
      const e = estadoPuerta(ch); const que = esReja(ch) ? 'reja' : 'puerta';
      titulo = `${que === 'reja' ? 'Reja' : 'Puerta'} ${e === 'd' ? 'abierta' : e === 'L' ? 'con llave' : 'cerrada'}`;
      if (esDm) {
        if (e !== 'd') lista.push({ t: 'Abrir', f: () => onPuerta?.(nv.id, x, y, 'd') });
        if (e !== 'D') lista.push({ t: e === 'L' ? 'Quitar la llave' : 'Cerrar', f: () => onPuerta?.(nv.id, x, y, 'D') });
        if (e !== 'L') lista.push({ t: 'Echar llave', f: () => onPuerta?.(nv.id, x, y, 'L') });
        if (onRomper) lista.push({ t: `Romper la ${que}`, d: `queda una ${que} rota`, f: () => onRomper(nv.id, x, y) });
      } else {
        lista.push({ t: e === 'd' ? `Cerrar la ${que}` : `Abrir la ${que}`, no: lejos, f: () => onPedir?.(quien, { accion: e === 'd' ? 'cerrar' : 'abrir', nombre: titulo.toLowerCase(), tn: nv.id, x, y }) });
        if (e === 'L') lista.push({ t: 'Forzar la cerradura', no: lejos, f: () => onPedir?.(quien, { accion: 'forzar', nombre: titulo.toLowerCase(), tn: nv.id, x, y }) });
        if (e !== 'd') lista.push({ t: `Romper la ${que}`, no: lejos, f: () => onPedir?.(quien, { accion: 'romper', nombre: `la ${que}`, tn: nv.id, x, y }) });
      }
      lista.push({ t: 'Revisar', no: lejos, f: () => onRevisar?.(quien, { tipo: 'puerta', nombre: titulo, x, y }, nv.id) });
    } else if (ch === 'r') {
      titulo = 'Barrotes';
      lista.push({ t: 'Mirar entre los barrotes', no: lejos, f: () => onRevisar?.(quien, { tipo: 'ventana', nombre: 'los barrotes', x, y }, nv.id) });
      if (esDm) lista.push({ t: 'Doblar los barrotes (abre un hueco)', f: () => (onRomper ? onRomper(nv.id, x, y) : onPuerta?.(nv.id, x, y, '.')) });
      else lista.push({ t: 'Doblar los barrotes', no: lejos, f: () => onPedir?.(quien, { accion: 'romper', nombre: 'los barrotes', tn: nv.id, x, y }) });
    } else if (ch === 'w') {
      titulo = 'Ventana';
      lista.push({ t: 'Mirar por la ventana', no: lejos, f: () => onRevisar?.(quien, { tipo: 'ventana', nombre: 'la ventana', x, y }, nv.id) });
      if (esDm) lista.push({ t: 'Romper la ventana', f: () => (onRomper ? onRomper(nv.id, x, y) : onPuerta?.(nv.id, x, y, '.')) });
      else lista.push({ t: 'Romper la ventana', no: lejos, f: () => onPedir?.(quien, { accion: 'romper', nombre: 'la ventana', tn: nv.id, x, y }) });
    } else if (o && OBJETOS[o.k]) {
      const d = OBJETOS[o.k]; titulo = d.nombre;
      if (d.escalera && (!d.opcional || o.a)) {
        const dest = borrador.niveles.find((l) => l.id === o.a);
        const encima = quien && escaleraBajo(nv, quien)?.id === o.id;
        lista.push({ t: dest ? `Usar: ir a ${dest.nombre}` : 'No lleva a ningún nivel', no: !dest ? 'sin destino' : encima ? '' : 'párate encima', f: usarEscalera });
      }
      if (d.revisar) lista.push({ t: `Revisar ${d.nombre.toLowerCase()}`, no: lejos, f: () => onRevisar?.(quien, { tipo: 'objeto', obj: o, nombre: d.nombre, x, y }, nv.id) });
      if (o.k === 'cofre' && !esDm) lista.push({ t: o.abierto ? 'Mirar dentro' : 'Abrir el cofre', no: lejos, f: () => onPedir?.(quien, { accion: 'abrir-obj', nombre: 'el cofre', tn: nv.id, x, y, objId: o.id }) });
      if (esTrampa(o) && !esDm && o.descubierta && !o.desactivada) lista.push({ t: 'Desactivar la trampa', no: lejos, f: () => onPedir?.(quien, { accion: 'desactivar', nombre: 'la trampa', tn: nv.id, x, y, objId: o.id }) });
      if (o.k === 'puertasecreta' && !esDm && o.descubierta) lista.push({ t: o.abierta ? 'Cerrar la puerta secreta' : 'Abrir la puerta secreta', no: lejos, f: () => onPedir?.(quien, { accion: o.abierta ? 'cerrar-secreta' : 'abrir-secreta', nombre: 'la puerta secreta', tn: nv.id, x, y, objId: o.id }) });
      if (esDm && !d.soloDm && o.oculto) lista.push({ t: o.descubierta ? 'Ocultar el paso secreto' : 'Mostrar el paso secreto', f: () => ponerNivel(descubrirObjeto(nv, o.id, !o.descubierta)) });
      if (esDm && d.soloDm) {
        lista.push({ t: o.descubierta ? 'Ocultar a los jugadores' : 'Mostrar a los jugadores', f: () => ponerNivel(descubrirObjeto(nv, o.id, !o.descubierta)) });
        if (esTrampa(o)) lista.push({ t: o.desactivada ? 'Volver a armarla' : 'Desactivarla', f: () => ponerNivel({ ...nv, obj: nv.obj.map((x2) => (x2.id === o.id ? { ...x2, desactivada: !o.desactivada } : x2)) }) });
        if (o.k === 'puertasecreta') lista.push({ t: o.abierta ? 'Cerrarla' : 'Abrirla', f: () => ponerNivel({ ...nv, obj: nv.obj.map((x2) => (x2.id === o.id ? { ...x2, abierta: !o.abierta } : x2)) }) });
      }
      if (d.encima) lista.push({ t: quien?.datos?.postura === 'encima' && quien.pos.tx === x && quien.pos.ty === y ? 'Ya estás encima' : 'Subirse encima', d: 'cuesta 10 pies de movimiento', no: lejos, f: () => onPostura?.(quien, 'encima', d.nombre, x, y, nv.id) });
      if (d.debajo) lista.push({ t: quien?.datos?.postura === 'debajo' && quien.pos.tx === x && quien.pos.ty === y ? 'Ya estás debajo' : 'Meterse debajo', d: 'cuesta 10 pies de movimiento', no: lejos, f: () => onPostura?.(quien, 'debajo', d.nombre, x, y, nv.id) });
    } else if (ch === 'x') titulo = 'Terreno difícil';
    else if (TERRENOS[ch]) titulo = TERRENOS[ch].nombre;
    else if (ch === '#' || (oculto && o0.k === 'puertasecreta')) titulo = 'Muro';
    // Buscar: pasadizos en un muro, trampas en el suelo (el DM decide si encuentra algo)
    if (!esDm && quien && (titulo === 'Muro' || titulo === 'Suelo' || titulo === 'Terreno difícil')) lista.push({ t: titulo === 'Muro' ? 'Buscar pasadizos' : 'Buscar trampas', no: lejos && Math.max(Math.abs(quien.pos.tx - x), Math.abs(quien.pos.ty - y)) > 2 ? 'acércate primero' : '', f: () => onPedir?.(quien, { accion: 'buscar', nombre: titulo === 'Muro' ? 'pasadizos en el muro' : 'trampas en el suelo', tn: nv.id, x, y, objId: oculto ? o0.id : null }) });
    // Pistas del DM: «aquí hay algo» / «falta algo aquí»; el jugador investiga o mira con atención
    const q = pistaEn(nv, x, y);
    if (esDm && onPista) {
      if (q) {
        lista.push({ t: 'Editar la pista', d: q.texto.slice(0, 60), f: () => onPista(nv.id, 'editar', { id: q.id }) });
        if (!q.descubierta) lista.push({ t: 'Revelarla a los jugadores', f: () => onPista(nv.id, 'revelar', { id: q.id }) });
        if (q.objeto && !q.entregado) participantes.filter((p) => p.tipo === 'pj').forEach((p) => lista.push({ t: `Darle «${q.objeto}» a ${String(p.datos?.nombre || '').split(' ')[0]}`, f: () => onPista(nv.id, 'entregar', { id: q.id, para: p.id }) }));
        lista.push({ t: 'Quitar la pista', f: () => onPista(nv.id, 'quitar', { id: q.id }) });
      } else if (ch !== ' ') lista.push({ t: 'Poner una pista aquí…', d: '«aquí hay algo» o «falta algo aquí»', f: () => onPista(nv.id, 'editar', { x, y }) });
    }
    if (!esDm && quien && ch !== ' ') {
      const dist = tienePosT(quien) && quien.pos.tn === nv.id ? Math.max(Math.abs(quien.pos.tx - x), Math.abs(quien.pos.ty - y)) : 99;
      // Qué se investiga, dicho para el DM: el lugar con nombre («El gran sauce»), el objeto o la zona
      const queEs = o && !OBJETOS[o.k]?.suelo ? (o.nombre || `el ${String(OBJETOS[o.k]?.nombre || 'objeto').toLowerCase()}`) : 'esta zona';
      lista.push({ t: 'Investigar aquí', d: 'Investigación: revisar a fondo', no: dist > 2 ? 'acércate primero' : '', f: () => onPedir?.(quien, { accion: 'investigar', nombre: queEs, tn: nv.id, x, y }) });
      lista.push({ t: 'Observar con atención', d: 'Percepción: notar algo', no: dist > 8 ? 'muy lejos' : '', f: () => onPedir?.(quien, { accion: 'percibir', nombre: queEs, tn: nv.id, x, y }) });
    }
    // Romper: el DM deja lo roto (muro roto, agujero en el piso…); luego, si quiere, le elige a dónde lleva
    if (esDm && onRomper && titulo === 'Muro') lista.push({ t: 'Romper el muro', d: 'queda un muro roto: se pasa', f: () => onRomper(nv.id, x, y) });
    if (esDm && onRomper && titulo === 'Suelo' && !o && ['.', 'x', '='].includes(ch)) lista.push({ t: 'Romper el piso', d: 'agujero: en «Editar mapa» eliges a qué lugar lleva', f: () => onRomper(nv.id, x, y) });
    if (!esDm && quien && titulo === 'Muro') lista.push({ t: 'Intentar romper el muro', no: lejos, f: () => onPedir?.(quien, { accion: 'romper', nombre: 'el muro', tn: nv.id, x, y }) });
    if (esDm && transitable(nv, x, y) && onTraerGrupo) lista.push({ t: 'Traer al grupo aquí', f: () => onTraerGrupo(nv.id, x, y) });
    if (!esDm && magiaIlusion.length && onIlusion) lista.push({ t: 'Crear una ilusión aquí', d: magiaIlusion.map((m) => m.n).join(', '), f: () => onIlusion(x, y, nv.id) });
    return { titulo, lista };
  };
  useEffect(() => { if (!menu) return undefined; const cerrar = (e) => { if (e.key === 'Escape' || e.type === 'pointerdown') setMenu(null); }; window.addEventListener('keydown', cerrar); window.addEventListener('pointerdown', cerrar); return () => { window.removeEventListener('keydown', cerrar); window.removeEventListener('pointerdown', cerrar); }; }, [menu]);
  const usarEscalera = () => {
    const { quien, o, destino } = enEscalera;
    const ll = llegadaEscalera(borrador, nv.id, o);
    if (!ll) return;
    onMoverFicha(quien.id, ll.tx, ll.ty, ll.tn, `usa la ${OBJETOS[o.k].nombre.toLowerCase()} y pasa a ${destino.nombre}`);
    setNivelId(destino.id);
  };
  const enlazar = (o, destinoId) => cambiar(enlazarEscalera(borrador, nv.id, o.id, destinoId));
  const nuevoNivel = async () => {
    const nombre = await pedirTexto('Nombre del nivel o zona (por ejemplo «Primer piso», «Sótano», «Bosque»)', borrador.niveles.length === 1 ? 'Primer piso' : 'Sótano', { si: 'Crear' });
    if (!nombre) return null;
    const n = nivelVacio(nombre.slice(0, 30), nv.w, nv.h);
    cambiar({ ...borrador, niveles: [...borrador.niveles, n] });
    setNivelId(n.id);
    return n;
  };

  // ---------- Paleta del editor (va a la columna derecha si hay hueco)
  const tab = pestana || (limitesDibujo(nv) ? 'objetos' : 'lugares');
  const grupos = Object.entries(OBJETOS).reduce((m, [k, d]) => { (m[d.grupo] ||= []).push([k, d]); return m; }, {});
  const paleta = editor && (
    <section className="zmt-panel" aria-label="Editar mapa">
      <header className="zmt-panel-cab">
        <h3>Editar mapa</h3>
        <button className="zmesa-btn" disabled={!historial.current.length} onClick={deshacer} title="Ctrl+Z">Deshacer</button>
        <button className="zmesa-btn is-oro" onClick={() => { soltarHerramienta(); onEditar(false); }}>Listo</button>
      </header>

      <div className="zmt-pestanas" role="tablist" aria-label="Partes del editor">
        {[['lugares', 'Lugares listos'], ['construir', 'Construir'], ['objetos', 'Objetos'], ['mapa', 'Mapa']].map(([k, t]) => (
          <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'is-on' : ''} onClick={() => setPestana(k)}>{t}</button>
        ))}
      </div>

      {objElegido && (() => {
        const d = OBJETOS[objElegido.k];
        return (
          <div className="zmt-bloque is-elegido">
            <h4>{d.nombre}</h4>
            <p className="zmesa-ayuda">{d.cobertura ? `Da ${COBERTURA[d.cobertura].texto} (+${COBERTURA[d.cobertura].ca} CA)` : 'No da cobertura'} · {d.paso === 'bloquea' ? 'no se puede cruzar' : d.paso === 'dificil' ? 'cruzarlo cuesta el doble' : 'se camina encima'}.</p>
            {(() => {
              const cambiarO = (patch) => ponerNivel({ ...nv, obj: nv.obj.map((x) => (x.id === objElegido.id ? { ...x, ...patch } : x)) });
              const o = objElegido;
              if (esTrampa(o)) {
                const t = datosTrampa(o);
                return (
                  <div className="zmt-props">
                    <label className="zmt-campo">Salvación
                      <select value={t.salv || 'DES'} onChange={(e) => cambiarO({ salv: e.target.value })}>{['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'].map((c) => <option key={c}>{c}</option>)}</select>
                    </label>
                    <label className="zmt-campo">CD<input type="number" value={t.cd ?? 13} onChange={(e) => cambiarO({ cd: Number(e.target.value) || 10 })} /></label>
                    <label className="zmt-campo">Daño<input value={t.dano ?? ''} onChange={(e) => cambiarO({ dano: e.target.value })} /></label>
                    <label className="zmt-campo">Qué es<input value={t.nombreT ?? ''} placeholder="Foso con pinchos, runa de fuego…" onChange={(e) => cambiarO({ nombreT: e.target.value })} /></label>
                    <label className="zmt-campo">Además<input value={t.efecto ?? ''} placeholder="Queda apresado, cae 10 pies…" onChange={(e) => cambiarO({ efecto: e.target.value })} /></label>
                    <label className="zmt-campo">Se activa
                      <select value={t.activador || 'pisar'} onChange={(e) => cambiarO({ activador: e.target.value })}>{Object.entries(ACTIVADORES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
                    </label>
                    {(() => {
                      const otras = nv.obj.filter((x) => x.id !== o.id && esTrampa(x));
                      return (
                        <label className="zmt-campo">Dispara otra trampa
                          <select value={o.dispara || ''} onChange={(e) => cambiarO({ dispara: e.target.value })}>
                            <option value="">ninguna (hace su propio daño)</option>
                            {otras.map((x) => <option key={x.id} value={x.id}>{datosTrampa(x).nombreT || OBJETOS[x.k].nombre} ({x.x + 1}, {x.y + 1})</option>)}
                          </select>
                          <small>Por ejemplo: la cuerda tensada suelta el bloque que cae dos casillas más allá.</small>
                        </label>
                      );
                    })()}
                    <label className="zmt-campo">CD para encontrarla<input type="number" value={o.cdBuscar ?? ''} placeholder={String(t.cd ?? 15)} onChange={(e) => cambiarO({ cdBuscar: e.target.value === '' ? undefined : Number(e.target.value) || 10 })} /></label>
                    <label className="zmesa-check"><input type="checkbox" checked={!!t.magica} onChange={(e) => cambiarO({ magica: e.target.checked })} /> Mágica (se detecta con Detectar Magia)</label>
                    <label className="zmesa-check"><input type="checkbox" checked={!!o.descubierta} onChange={(e) => cambiarO({ descubierta: e.target.checked })} /> Los jugadores la ven</label>
                    <label className="zmesa-check"><input type="checkbox" checked={!!o.desactivada} onChange={(e) => cambiarO({ desactivada: e.target.checked })} /> Desactivada</label>
                  </div>
                );
              }
              if (o.k === 'puertasecreta') {
                return (
                  <div className="zmt-props">
                    <label className="zmt-campo">CD para encontrarla<input type="number" value={o.cd ?? 15} onChange={(e) => cambiarO({ cd: Number(e.target.value) || 10 })} /></label>
                    <label className="zmesa-check"><input type="checkbox" checked={!!o.descubierta} onChange={(e) => cambiarO({ descubierta: e.target.checked })} /> Descubierta</label>
                    <label className="zmesa-check"><input type="checkbox" checked={!!o.abierta} onChange={(e) => cambiarO({ abierta: e.target.checked })} /> Abierta</label>
                  </div>
                );
              }
              if (o.k === 'cofre') {
                return (
                  <div className="zmt-props">
                    <label className="zmt-campo">Contenido<textarea value={o.contenido ?? ''} placeholder="30 po, una poción de curación…" onChange={(e) => cambiarO({ contenido: e.target.value })} /></label>
                    <label className="zmt-campo">Cerradura (CD, 0 = sin llave)<input type="number" value={o.llave ?? 0} onChange={(e) => cambiarO({ llave: Number(e.target.value) || 0 })} /></label>
                    <label className="zmt-campo">Trampa (CD, 0 = sin trampa)<input type="number" value={o.trampaCd ?? 0} onChange={(e) => cambiarO({ trampaCd: Number(e.target.value) || 0 })} /></label>
                    {o.trampaCd ? <label className="zmt-campo">Daño de la trampa<input value={o.trampaDano ?? '2d4 veneno'} onChange={(e) => cambiarO({ trampaDano: e.target.value })} /></label> : null}
                    <label className="zmesa-check"><input type="checkbox" checked={!!o.mimico} onChange={(e) => cambiarO({ mimico: e.target.checked })} /> Es un mímico</label>
                  </div>
                );
              }
              if (d.revisar) {
                return (
                  <div className="zmt-props">
                    <label className="zmt-campo">Qué encuentran al revisarlo (solo lo ves tú)<textarea value={o.nota ?? ''} placeholder="Una carta sellada, 12 po, nada…" onChange={(e) => cambiarO({ nota: e.target.value })} /></label>
                  </div>
                );
              }
              return null;
            })()}
            <div className="zmt-fila">
              <button className="zmesa-btn" onClick={() => ponerNivel(girarObjeto(nv, objElegido.id))}>Girar (R){d.dirigido ? ` · mira a ${['arriba', 'la derecha', 'abajo', 'la izquierda'][((objElegido.rot || 0) / 90) % 4]}` : ''}</button>
              <button className="zmesa-btn is-rojo" onClick={() => { ponerNivel(quitarObjeto(nv, objElegido.id)); setObjSel(null); }}>Quitar (Supr)</button>
            </div>
            {d.escalera && (
              <label className="zmt-campo">Lleva a
                <select value={objElegido.a || ''} onChange={async (e) => {
                  if (e.target.value !== '+') { enlazar(objElegido, e.target.value); return; }
                  const nombre = await pedirTexto('Nombre del nuevo nivel', objElegido.k === 'trampilla' ? 'Sótano' : 'Primer piso', { si: 'Crear' });
                  if (!nombre) return;
                  const n = nivelVacio(nombre.slice(0, 30), nv.w, nv.h);
                  cambiar(enlazarEscalera({ ...borrador, niveles: [...borrador.niveles, n] }, nv.id, objElegido.id, n.id));
                }}>
                  <option value="">{d.opcional ? 'ningún lugar (solo deja pasar aquí)' : 'ningún nivel todavía'}</option>
                  {borrador.niveles.filter((l) => l.id !== nv.id).map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
                  <option value="+">+ crear un nivel nuevo</option>
                </select>
                <small>{d.vuelta ? `Allá se crea solo el ${OBJETOS[d.vuelta].nombre.toLowerCase()} para volver.` : 'Allá se crea sola la escalera de vuelta.'}</small>
              </label>
            )}
          </div>
        );
      })()}

      {tab === 'lugares' && <div className="zmt-bloque is-tomo" data-ico="lugares">
        <h4>Campañas completas</h4>
        <p className="zmesa-ayuda">Carga la campaña con todos sus escenarios: empiezas en el primero y pasas a los siguientes desde «La escena». Cada escenario tiene sus lugares (abajo, en la barra de lugares) y recuerda cómo quedó.</p>
        {onNuevaCampana && <button className="zmesa-btn is-oro" onClick={() => { onNuevaCampana(); onEditar(false); }}>+ Campaña nueva (modo creativo)</button>}
        {onCampana && [['Campañas', [...campanasExtra, ...CAMPANAS.filter((c) => !c.oneshot)], ''], ['Oneshots: aventuras de una sesión', CAMPANAS.filter((c) => c.oneshot), 'Uno o dos escenarios con los personajes y monstruos listos: carga el oneshot y, en «La escena», en el panel de la escena toca «Poner a los N en el mapa».']].map(([grupo, lista, ayuda]) => <div key={grupo}>
        {ayuda && <><h4 style={{ marginTop: 14 }}>{grupo}</h4><p className="zmesa-ayuda">{ayuda}</p></>}
        <div className="zmt-campanas">
          {lista.map((c) => (
            <button key={c.id} className="zmt-campana" onClick={async () => {
              if (await confirmar(`¿Cargar «${c.titulo}» (${c.escenas.length} escena${c.escenas.length === 1 ? '' : 's'})? Reemplaza el mapa actual.`, { si: 'Cargar campaña' })) { onCampana(c); onEditar(false); }
            }}>
              <b>{c.titulo}{c._grupo ? <i className="zmt-campana-tag">{c._grupo === 'Mis campañas' ? (c._publica ? 'tuya · pública' : 'tuya') : 'pública'}</i> : null}</b>
              <small>{c.subtitulo} · {c.escenas.length} escena{c.escenas.length === 1 ? '' : 's'}</small>
              {c.resumen && <em>{c.resumen}</em>}
              <span className="zmt-campana-escenas">
                {c.escenas.map((e, i) => (
                  <span key={e.id} className="zmt-campana-esc" title={`${e.nombre}${e.resumen ? ` — ${e.resumen}` : ''}`}>
                    {e.niveles?.[0] && <Miniatura datos={e.niveles[0]} lado={86} />}
                    <small>{i + 1}. {e.nombre}{e.niveles?.length > 1 ? ` · ${e.niveles.length} niveles` : ''}</small>
                  </span>
                ))}
              </span>
            </button>
          ))}
        </div></div>)}
        <details className="zmt-tamanos"><summary>Cargar solo una escena suelta</summary>
        <div className="zmt-fila">
          <select
            className="zmesa-btn"
            defaultValue=""
            onChange={async (e) => {
              const esc = CAMPANAS.flatMap((c) => c.escenas).find((x) => x.id === e.target.value);
              const sel = e.target;
              if (esc && await confirmar(`¿Cargar «${esc.nombre}»? Reemplaza los niveles actuales.`, { si: 'Cargar' })) {
                const nuevo = tacticoDesdeEscena(esc);
                const camp = CAMPANAS.find((c) => c.escenas.includes(esc));
                if (onEscena) onEscena(esc, camp?.titulo || '', nuevo); else cambiar(nuevo);
                setNivelId(nuevo.niveles[0]?.id);
              }
              sel.value = '';
            }}
          >
            <option value="">Elegir una escena…</option>
            {CAMPANAS.map((c) => (
              <optgroup key={c.id} label={c.titulo}>
                {c.escenas.map((esc) => (
                  <option key={esc.id} value={esc.id}>{esc.nombre}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        </details>

        {[['mar', 'Mar, barcos y costa', 'Cubiertas, bodegas, abordajes, puertos, islas y cuevas marinas. El agua honda se cruza nadando.'], ['interior', 'Interiores', 'Cuartos, pasillos, salones, laboratorios, guaridas y templos: cada uno puede ser un nivel distinto.'], ['exterior', 'Exteriores', 'Calles, plazas, jardines, campamentos, pantanos, oasis, cementerios y campo abierto.'], ['fiestas', 'Fiestas: feria, Navidad y Halloween', 'Feria con carpas y su carpa de circo por dentro, la cocina de la feria, una plaza navideña y un huerto de calabazas.'], ['propia', 'Tus zonas', 'Las que guardaste.']].map(([zona, titulo, ayuda]) => {
          const lista = zonas.filter((z) => (z.base ? z.zona || 'interior' : 'propia') === zona);
          if (!lista.length) return null;
          return (
        <div key={zona} className="zmt-grupo-lugares">
        <h4 style={{ marginTop: 12 }}>{titulo}</h4>
        <p className="zmesa-ayuda">{ayuda} Ya vienen amueblados: úsalos como mapa o estámpalos, y luego mueve lo que quieras.</p>
        <div className="zmt-plantillas">
          {lista.map((z) => (
            <div key={z.id} className={`zmt-plantilla${zonaSel?.id === z.id && herr === 'zona' ? ' is-on' : ''}`}>
              <button className="zmt-plantilla-ver" onClick={() => { setZonaSel({ ...z }); setHerr('zona'); setObjSel(null); }} title={z.uso}>
                <Miniatura datos={z.datos} />
                <b>{z.nombre}</b>
                <small>{z.uso}</small>
              </button>
              <div className="zmt-fila">
                <button className="zmt-mini" onClick={() => usarZonaComoMapa(z)}>Usar como mapa</button>
                {!z.base && <button className="zmt-mini is-rojo" onClick={() => confirmar(`¿Borrar la zona «${z.nombre}»?`, { si: 'Borrar', peligro: true }).then((ok) => ok && onBorrarPlantilla(z.id))}>Borrar</button>}
              </div>
            </div>
          ))}
        </div>
        </div>
          );
        })}
        {herr === 'zona' && zonaSel && <div className="zmt-fila"><span className="zmesa-ayuda">{AYUDA.zona}</span><button className="zmesa-btn" onClick={() => setZonaSel({ ...zonaSel, datos: girarZona(zonaSel.datos) })}>Girar 90°</button></div>}
        <details className="zmt-tamanos">
          <summary>Tamaños recomendados</summary>
          <ul>{TAMANOS.map(([t, m]) => <li key={t}><b>{t}</b> {m}</li>)}</ul>
          <p className="zmesa-ayuda">Más chico se siente apretado y obliga a pelear cuerpo a cuerpo; más grande alarga los combates.</p>
        </details>
      </div>}

      {tab === 'construir' && <div className="zmt-bloque is-tomo" data-ico="construir">
        <div className="zmt-herr">
          {HERR.map(([k, t, d]) => <button key={k} className={herr === k ? 'is-on' : ''} aria-pressed={herr === k} onClick={() => { setHerr(k); setSeleccion(null); }}><Icono d={d} /><span>{t}</span></button>)}
        </div>
        <p className="zmesa-ayuda">{AYUDA[herr]}</p>
        {herr !== 'muebles' && <button className="zmt-mini" onClick={soltarHerramienta}>Dejar de poner (Esc)</button>}
        {herr === 'sala' && (
          <div className="zmt-fila">
            <button className={`zmt-mini${!preset ? ' is-on' : ''}`} onClick={() => setPreset(null)}>Arrastrar</button>
            {PRESETS.map((pr) => <button key={pr.join('x')} className={`zmt-mini${preset?.join() === pr.join() ? ' is-on' : ''}`} onClick={() => setPreset(pr)}>{pr[0]}×{pr[1]}</button>)}
          </div>
        )}
        {herr === 'seleccion' && seleccion && (
          <div className="zmt-fila">
            <input value={nombreZona} onChange={(e) => setNombreZona(e.target.value)} placeholder={`Nombre (${seleccion.w}×${seleccion.h})`} aria-label="Nombre de la zona" />
            <button className="zmesa-btn is-oro" disabled={!nombreZona.trim()} onClick={() => { onGuardarPlantilla('zona', nombreZona.trim(), recortar(nv, seleccion.x0, seleccion.y0, seleccion.w, seleccion.h)); setNombreZona(''); setSeleccion(null); }}>Guardar zona</button>
          </div>
        )}
      </div>}

      {tab === 'objetos' && <div className="zmt-bloque is-tomo" data-ico="objetos">
        <p className="zmesa-ayuda">{herr === 'objeto' ? AYUDA.objeto : 'Elige un objeto y toca el mapa. Para mover los que ya están, usa «Mover muebles».'} {herr === 'objeto' && <button className="zmt-mini" onClick={() => setGirado((g) => (g + 90) % 360)} title="También con la tecla R">Girar (R) · {girado}°</button>}</p>
        <button className={`zmt-mini${herr === 'muebles' ? ' is-on' : ''}`} onClick={() => setHerr('muebles')}>Mover muebles</button>
        {Object.entries(grupos).map(([g, lista]) => (
          <div key={g} className="zmt-grupo">
            <small>{g}</small>
            <div className="zmt-objetos">
              {lista.map(([k, d]) => (
                <button key={k} className={herr === 'objeto' && obj === k ? 'is-on' : ''} title={`${d.nombre}${d.cobertura ? ` · ${COBERTURA[d.cobertura].texto}` : ''}`} onClick={() => { setObj(k); setHerr('objeto'); setObjSel(null); }}>
                  <svg width="34" height="34" viewBox={`0 0 ${Math.max(d.w, d.h) * 17} ${Math.max(d.w, d.h) * 17}`} aria-hidden="true"><Mueble o={{ k, x: (Math.max(d.w, d.h) - d.w) / 2, y: (Math.max(d.w, d.h) - d.h) / 2, w: d.w, h: d.h }} C={17} pixel={pixel} /></svg>
                  <span>{d.nombre}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>}

      {tab === 'mapa' && <div className="zmt-bloque is-tomo" data-ico="mapa">
        <h4>{nv.nombre}</h4>
        <label className="zmt-campo">Ambiente (colores y luz)
          <select value={nv.ambiente || 'neutro'} onChange={(e) => ponerNivel({ ...nv, ambiente: e.target.value })}>
            {Object.entries(AMBIENTES).map(([k, a]) => <option key={k} value={k}>{a.nombre}</option>)}
          </select>
        </label>
        {/* Música del lugar: automática según el ambiente, una fija o ninguna (en combate suena la de combate) */}
        <label className="zmt-campo">Música del lugar
          <select value={nv.musica || ''} onChange={(e) => { const { musica: _m, ...resto } = nv; ponerNivel(e.target.value ? { ...resto, musica: e.target.value } : resto); }}>
            <option value="">Automática: {TEMAS_MUSICA.find((t) => t.id === (MUSICA_DE_AMBIENTE[nv.ambiente || 'neutro'] || 'pueblo'))?.nombre}</option>
            <option value="off">Sin música</option>
            {TEMAS_MUSICA.filter((t) => t.grupo === 'escenas' && !t.base).map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
          </select>
        </label>
        <div className="zmt-tematica">
          <b>Temática de fiesta</b>
          <p className="zmesa-ayuda">Adorna el lugar sin cambiar su mapa: tiñe la luz y reparte adornos contra los muros, lejos de puertas y pasos. Se quitan todos juntos.</p>
          <div className="zmt-fila">
            {[['', 'Ninguna'], ...Object.entries(TEMATICAS).map(([k, t]) => [k, t.nombre])].map(([k, n]) => (
              <button key={k || 'nada'} className={`zmt-mini${(nv.tematica || '') === k ? ' is-on' : ''}`} onClick={() => ponerNivel(decorarTematica(nv, k))}>{n}</button>
            ))}
          </div>
          {nv.tematica && (
            <div className="zmt-fila">
              <button className="zmt-mini" onClick={() => ponerNivel(decorarTematica(nv, nv.tematica, Math.floor(Math.random() * 1e6)))}>Otro reparto</button>
              {borrador.niveles.length > 1 && <button className="zmt-mini" onClick={() => cambiar({ ...borrador, niveles: borrador.niveles.map((l) => decorarTematica(l, nv.tematica)) })}>A todos los lugares</button>}
            </div>
          )}
        </div>
        <div className="zmt-fondo">
          <b>Imagen de fondo</b>
          <p className="zmesa-ayuda">Un mapa en imagen (aunque no tenga rejilla) bajo las casillas. Es temporal: un solo archivo por mesa, que se borra al quitarlo o al cerrar la mesa. Lo que no dibujes cuenta como suelo.</p>
          <div className="zmt-fila">
            <label className="zmesa-btn zmesa-archivo">{subiendo ? 'Subiendo…' : nv.fondo?.url ? 'Cambiar imagen' : 'Subir imagen'}
              <input type="file" accept="image/*" disabled={subiendo} onChange={async (e) => {
                const f = e.target.files[0]; if (!f || !onSubirFondo) return;
                setSubiendo(true);
                try {
                  const url = await onSubirFondo(f);
                  const img = new Image();
                  img.onload = () => { ponerNivel({ ...nv, fondo: { url, aspecto: img.height / img.width, ancho: nv.fondo?.ancho || nv.w, x: 0, y: 0, opacidad: 1 } }); setSubiendo(false); };
                  img.onerror = () => setSubiendo(false);
                  img.src = url;
                } catch { setSubiendo(false); }
              }} />
            </label>
            {nv.fondo?.url && <button className="zmesa-btn is-rojo" onClick={() => { onQuitarFondo?.(); const { fondo, ...resto } = nv; ponerNivel(resto); }}>Quitar imagen</button>}
          </div>
          {nv.fondo?.url && (
            <div className="zmt-fila">
              <label className="zmt-campo">Ancho en casillas<input type="range" min="5" max={Math.max(80, nv.w)} value={nv.fondo.ancho} onChange={(e) => ponerNivel({ ...nv, fondo: { ...nv.fondo, ancho: Number(e.target.value) } })} /><small>{nv.fondo.ancho} casillas = {nv.fondo.ancho * PIES} pies</small></label>
              <label className="zmt-campo">Opacidad<input type="range" min="0.3" max="1" step="0.05" value={nv.fondo.opacidad ?? 1} onChange={(e) => ponerNivel({ ...nv, fondo: { ...nv.fondo, opacidad: Number(e.target.value) } })} /></label>
              <button className="zmt-mini" onClick={() => { const alto = Math.ceil(nv.fondo.ancho * nv.fondo.aspecto); ponerNivel(redimensionar(nv, Math.max(nv.w, nv.fondo.ancho), Math.max(nv.h, alto))); }}>Ajustar el mapa a la imagen</button>
            </div>
          )}
        </div>
        <p className="zmesa-ayuda">La visión (niebla, aliados), la luz y el movimiento en diagonal se ajustan en «Mundo: luz, visión y movimiento», a la derecha.</p>
        <div className="zmt-fila">
          <label className="zmt-campo is-num">Ancho<input type="number" min="5" max="80" value={nv.w} onChange={(e) => ponerNivel(redimensionar(nv, Number(e.target.value) || nv.w, nv.h))} /></label>
          <label className="zmt-campo is-num">Alto<input type="number" min="5" max="80" value={nv.h} onChange={(e) => ponerNivel(redimensionar(nv, nv.w, Number(e.target.value) || nv.h))} /></label>
          <button className="zmesa-btn" onClick={() => { const r = recortarAlDibujo(nv); ponerNivel(r.nv); if ((r.dx || r.dy) && onDesplazar) onDesplazar(nv.id, r.dx, r.dy); }}>Ajustar al dibujo</button>
        </div>
        <div className="zmt-fila">
          <button className="zmesa-btn" onClick={async () => { const nom = await pedirTexto('Nombre del nivel', nv.nombre, { si: 'Renombrar' }); if (nom) ponerNivel({ ...nv, nombre: nom.slice(0, 30) }); }}>Renombrar nivel</button>
          {borrador.niveles.length > 1 && (
            <button
              className="zmesa-btn is-rojo"
              onClick={async () => {
                if (await confirmar(`¿Borrar el nivel «${nv.nombre}»?`, { si: 'Borrar', peligro: true })) {
                  const idBorrado = nv.id;
                  const resto = borrador.niveles.filter((l) => l.id !== idBorrado);
                  cambiar({ ...borrador, niveles: resto });
                  setNivelId(resto[0].id);
                  onLimpiarNivel?.(idBorrado);
                }
              }}
            >
              Borrar nivel
            </button>
          )}
          <button
            className="zmesa-btn"
            onClick={async () => {
              if (await confirmar('¿Sacar a todas las fichas del mapa para volver a ubicarlas?', { si: 'Sacarlas' })) {
                onSacarTodos?.();
              }
            }}
          >
            Sacar todas las fichas del mapa
          </button>
        </div>
        {onBorrarMapa && (
          <div className="zmt-fila">
            <button className="zmesa-btn is-rojo" onClick={async () => {
              if (await confirmar('¿Borrar todo el mapa? Se van todos los niveles, la campaña cargada y los personajes del DM; los jugadores quedan sin ubicar. No se puede deshacer.', { si: 'Borrar todo', peligro: true })) { onBorrarMapa(); setNivelId(null); }
            }}>Borrar todo el mapa</button>
          </div>
        )}
        <div className="zmt-fila">
          <button className="zmesa-btn" onClick={async () => { const nom = await pedirTexto('Nombre del mapa (con todos sus niveles)', '', { si: 'Guardar' }); if (nom) onGuardarPlantilla('mapa', nom.trim().slice(0, 40), borrador); }}>Guardar mapa</button>
          {mapas.length > 0 && (
            <select value="" onChange={async (e) => { const m = mapas.find((x) => x.id === e.target.value); if (m && await confirmar(`¿Cargar «${m.nombre}»? Reemplaza el mapa actual.`, { si: 'Cargar' })) { cambiar(m.datos); setNivelId(m.datos.niveles[0]?.id); } }} aria-label="Cargar un mapa guardado">
              <option value="">Cargar mapa…</option>
              {mapas.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
            </select>
          )}
        </div>
        <p className="zmesa-ayuda">Para otro piso, sótano o lugar aparte usa «+ Nivel» arriba del mapa; con una escalera o trampilla se pasa de uno a otro.</p>
      </div>}
    </section>
  );

  // ---------- Casillas
  const amb = ambienteDe(nv);
  const muroR = (k, x, y) => <rect key={k} x={x * C} y={y * C} width={C} height={C} fill={amb.muro} stroke={amb.borde} strokeWidth="1" />;
  // Las casillas se arman solo cuando cambia el nivel o el zoom (no al mover el mouse): el mapa responde más rápido
  const casillas = useMemo(() => {
  const casillas = [];
  for (let y = 0; y < nv.h; y++) for (let x = 0; x < nv.w; x++) {
    const ch = nv.filas[y][x];
    if (ch === ' ') continue;
    const muroLado = (dx, dy) => '#wdDLrogG'.includes(celda(nv, x + dx, y + dy)) && celda(nv, x + dx, y + dy) !== ' ';
    if (ch === '#') { casillas.push(muroR(`${x},${y}`, x, y)); continue; }
    if (ch in COLOR_TERRENO) {
      casillas.push(<rect key={`${x},${y}`} x={x * C} y={y * C} width={C} height={C} fill={colorCelda(ch, amb)} opacity={nv.fondo?.url ? 0.45 : 1} />);
      const patron = { '~': 'zmt-olas', ',': 'zmt-bajio', '=': 'zmt-tablas', b: 'zmt-tablas', '^': 'zmt-lava' }[ch];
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
    if (amb.tablas && ch !== 'w') casillas.push(<rect key={`t${x},${y}`} x={x * C} y={y * C} width={C} height={C} fill="url(#zmt-tablas)" />);
    if (amb.adoquin && ch !== 'w') casillas.push(<rect key={`a${x},${y}`} x={x * C} y={y * C} width={C} height={C} fill="url(#zmt-adoquin)" />);
    if (ch === 'x') casillas.push(<rect key={`h${x},${y}`} x={x * C} y={y * C} width={C} height={C} fill="url(#zmt-dificil)" />);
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
  }, [nv, C]); // eslint-disable-line react-hooks/exhaustive-deps
  // Trampas y puertas secretas: el DM las ve siempre; los jugadores, solo descubiertas (la puerta secreta parece muro)
  const objetosValidos = (nv.obj || []).filter(Boolean).filter((o) => esDm || editor || !objetoOculto(o) || o.k === 'puertasecreta').map((o) => (esDm && OBJETOS[o.k]?.soloDm ? { ...o, verDm: true } : o));
  const textoCeldas = { ...Object.fromEntries(Object.entries(TERRENOS).map(([k, t]) => [k, [t.nombre, t.texto]])), x: ['Terreno difícil', 'escombros, barro o maleza: cada casilla cuesta el doble de movimiento.'], '#': ['Muro', 'no se cruza ni se ve a través.'], w: ['Ventana', 'no se cruza; se ve y se ataca a través (tres cuartos).'], r: ['Barrotes', 'no se cruzan; se ve, se habla y se ataca entre ellos (media cobertura).'], g: ['Reja cerrada', 'como una puerta, pero se ve a través.'], G: ['Reja con llave', 'hay que forzarla, doblar los barrotes o tener la llave.'], o: ['Reja abierta', 'se cruza.'], d: ['Puerta abierta', 'se cruza.'], D: ['Puerta cerrada', 'hay que abrirla.'], L: ['Puerta con llave', 'hay que forzarla o tener la llave.'] };
  const hay = new Set(nv.filas.join(''));
  const presentes = {
    celdas: Object.entries(textoCeldas).filter(([k]) => hay.has(k)).map(([k, [n, t]]) => [k, n, t]),
    objetos: [...new Set(objetosValidos.map((o) => o.k))].filter((k) => OBJETOS[k]).map((k) => [k, OBJETOS[k]]),
  };
  const objetosVista = objetosValidos.map((o) => (arrObj && arrObj.id === o.id ? { ...o, x: arrObj.x, y: arrObj.y } : o));

  return (
    <section className={`zmt${editor ? ' is-editando' : ''}`} aria-label="Mapa táctico">
      <div className="zmt-barra">
        <div className="zmt-niveles" role="tablist" aria-label="Niveles">
          {borrador.niveles.filter((l) => esDm || l.id === nv.id || participantes.some((p) => p.lado === 'grupo' && p.pos?.tn === l.id)).map((l) => (
            <button key={l.id} role="tab" aria-selected={l.id === nv.id} className={l.id === nv.id ? 'is-on' : ''} onClick={() => { setNivelId(l.id); setObjSel(null); }}>
              {l.nombre}{fichasEn(participantes, l.id)}
            </button>
          ))}
          {esDm && editor && <button onClick={nuevoNivel}>+ Nivel</button>}
        </div>
        <div className="zmt-zoom" role="group" aria-label="Zoom">
          <button onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))} aria-label="Alejar">−</button>
          <button onClick={() => setZoom(1)} className={zoom === 1 ? 'is-on' : ''}>Ajustar</button>
          <button onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(1)))} aria-label="Acercar">+</button>
        </div>
        {esDm && !editor && barraMas && (
          <select className="zmt-vercomo" value={verComo} onChange={(e) => setVerComo(e.target.value)} aria-label="Punto de vista de la niebla">
            <option value="dm">Vista general (DM)</option>
            {fichas.filter((p) => p.lado === 'grupo').map((p) => (
              <option key={p.id} value={p.id}>Ver como {p.datos?.nombre}</option>
            ))}
          </select>
        )}
        {esDm && !editor && barraMas && onTraerGrupo && <button className="zmesa-btn" title="Pone a todo el grupo junto a la escalera de este nivel (o en el centro)" onClick={() => { const [x, y] = puntoDeLlegada(nv); onTraerGrupo(nv.id, x, y); }}>Traer al grupo aquí</button>}
        {esDm && !editor && <button className="zmesa-btn is-oro zmt-editar" onClick={() => onEditar(true)}>Editar mapa</button>}
        {esDm && !editor && <button className={`zmt-mas${barraMas ? ' is-on' : ''}`} onClick={() => setBarraMas(!barraMas)} title={barraMas ? 'Menos herramientas' : 'Ver como, traer al grupo, luz'} aria-expanded={barraMas}>{barraMas ? '‹' : '⋯'}</button>}
        {esDm && !editor && barraMas && (
          <button
            className="zmesa-btn"
            onClick={() => ponerNivel({ ...nv, oscuro: !esOscuro })}
            title={esExterior ? 'Cambiar entre día y noche' : 'Encender o apagar la luz del recinto'}
          >
            {esExterior
              ? (esOscuro ? 'Amanece' : 'Llega la noche')
              : (esOscuro ? 'Encender luz' : 'Apagar luz')}
          </button>
        )}
      </div>

      {editor && !slotEditor && paleta}
      {editor && slotEditor && createPortal(paleta, slotEditor)}

      {sinUbicar.length > 0 && (
        <div className="zmt-sin">
          <span>Sin ubicar:</span>
          {sinUbicar.map((p) => <button key={p.id} className={colocar === p.id ? 'is-on' : ''} onClick={() => setColocar(colocar === p.id ? null : p.id)}>{p.datos?.nombre}</button>)}
          {colocar && <small>toca una casilla para ponerlo</small>}
        </div>
      )}

      <div className="zmt-marco">
        {!editor && !limitesDibujo(nv) && (
          <div className="zmt-vacio">
            {esDm ? <><p>El mapa está vacío.</p><button className="zmesa-btn is-oro" onClick={() => onEditar(true)}>Editar mapa: elegir un lugar listo o dibujar</button></> : <p>El DM todavía está armando el mapa.</p>}
          </div>
        )}
        <div className="zmt-lienzo" ref={lienzo}
          onDragOver={(e) => { if (esDm && e.dataTransfer.types.includes('text/zazu-ficha')) { e.preventDefault(); setHover(casillaDe(e)); } }}
          onDrop={(e) => { const id = e.dataTransfer.getData('text/zazu-ficha'); if (!id || !esDm) return; e.preventDefault(); const c = casillaDe(e); if (enMapa(c)) { onMoverFicha(id, c.x, c.y, nv.id); setUltimo(id); } }}>
          <div className="zmt-lienzo-in" style={{ width: nv.w * C, height: nv.h * C }}>
          <svg ref={svg} width={nv.w * C} height={nv.h * C} className={dibuja ? 'is-dibujando' : editor ? 'is-muebles' : ''}
            onPointerDown={(e) => { if (e.button === 2) return; setMenu(null); abajo(e); }} onPointerMove={mover} onPointerUp={arriba} onPointerLeave={() => setHover(null)}
            onContextMenu={(e) => { e.preventDefault(); if (editor) return; const c = casillaDe(e); const mr = lienzo.current.getBoundingClientRect(); if (enMapa(c)) setMenu({ ...c, sx: e.clientX - mr.left, sy: e.clientY - mr.top, cx: e.clientX, cy: e.clientY }); }}>
            <defs>
              <radialGradient id="zmt-luzgrad"><stop offset="0" stopColor="rgba(255,196,110,.42)" /><stop offset=".45" stopColor="rgba(255,170,80,.2)" /><stop offset="1" stopColor="rgba(255,150,60,0)" /></radialGradient>
              {pixel && (() => {
                // Pixel art para todo lo dibujado: se toma un punto de cada bloque y se agranda (sin suavizado), con contorno oscuro
                const B = Math.max(2, Math.round(C / 12));
                return (
                  <filter id="zmt-pixel" x="0" y="0" width="1" height="1" filterUnits="objectBoundingBox" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                    <feFlood x={B / 2} y={B / 2} width="1" height="1" floodColor="#000" />
                    <feComposite width={B} height={B} />
                    <feTile result="malla" />
                    <feComposite in="SourceGraphic" in2="malla" operator="in" />
                    <feMorphology operator="dilate" radius={B / 2} result="px" />
                    <feMorphology in="px" operator="dilate" radius={Math.max(1, B / 2)} result="borde" />
                    <feFlood floodColor="#140f18" floodOpacity=".85" />
                    <feComposite in2="borde" operator="in" result="contorno" />
                    <feMerge><feMergeNode in="contorno" /><feMergeNode in="px" /></feMerge>
                  </filter>
                );
              })()}
              <pattern id="zmt-rejilla" width={C} height={C} patternUnits="userSpaceOnUse"><path d={`M ${C} 0 L 0 0 0 ${C}`} fill="none" stroke={amb.rejilla} strokeWidth="1" /></pattern>
              <pattern id="zmt-adoquin" width={C / 2} height={C / 2} patternUnits="userSpaceOnUse"><rect x="1" y="1" width={C / 2 - 2} height={C / 2 - 2} rx={C * 0.08} fill="none" stroke="rgba(0,0,0,.28)" strokeWidth="1" /></pattern>
              <pattern id="zmt-tablas" width={C} height={C / 3} patternUnits="userSpaceOnUse"><path d={`M0 ${C / 3 - 0.5}H${C}M${C * 0.6} 0V${C / 3}`} stroke="rgba(0,0,0,.22)" strokeWidth="1" /></pattern>
              <radialGradient id="zmt-luz" cx="50%" cy="45%" r="70%"><stop offset="0" stopColor={amb.luz || 'rgba(0,0,0,0)'} /><stop offset="1" stopColor="rgba(0,0,0,.35)" /></radialGradient>
              <pattern id="zmt-olas" width={C} height={C / 2} patternUnits="userSpaceOnUse"><path d={`M0 ${C / 4}q${C / 4} ${-C / 8} ${C / 2} 0t${C / 2} 0`} fill="none" stroke="rgba(190,230,255,.28)" strokeWidth={Math.max(1, C * 0.04)} /></pattern>
              <pattern id="zmt-bajio" width={C / 2} height={C / 2} patternUnits="userSpaceOnUse"><circle cx={C / 4} cy={C / 4} r={Math.max(0.8, C * 0.035)} fill="rgba(230,250,255,.35)" /></pattern>
              <pattern id="zmt-lava" width={C} height={C} patternUnits="userSpaceOnUse"><path d={`M0 ${C * 0.6}Q${C * 0.3} ${C * 0.3} ${C * 0.5} ${C * 0.55}T${C} ${C * 0.4}`} fill="none" stroke="rgba(254,240,138,.55)" strokeWidth={Math.max(1, C * 0.06)} /><circle cx={C * 0.75} cy={C * 0.75} r={C * 0.06} fill="rgba(254,215,170,.7)" /></pattern>
              <pattern id="zmt-dificil" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="rgba(232,196,104,.25)" strokeWidth="3" /></pattern>
              {fichas.map((p) => (p.datos?.arte || pixel) && <clipPath key={p.id} id={`zmt-clip-${p.id}`}><circle cx={0} cy={0} r={(tamanoCasillas(p) * C) / 2 - 2} /></clipPath>)}
              <filter id="zmt-niebla-suave" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation={Math.max(4, C * 0.28)} />
              </filter>
            </defs>
            <rect width={nv.w * C} height={nv.h * C} fill={amb.fondo} />
            {nv.fondo?.url && fondoUrl && <image href={fondoUrl} x={(nv.fondo.x || 0) * C} y={(nv.fondo.y || 0) * C} width={nv.fondo.ancho * C} height={nv.fondo.ancho * (nv.fondo.aspecto || 1) * C} opacity={nv.fondo.opacidad ?? 1} preserveAspectRatio="none" pointerEvents="none" />}
            {casillas}
            {(() => {
              const dibujar = (o, i) => <MuebleMapa key={o.id || `${o.k}-${o.x}-${o.y}-${i}`} o={o} C={C} pixel={pixel} elegido={editor && o.id === objSel} fantasma={arrObj?.id === o.id} />;
              if (!pixel) return objetosVista.map(dibujar);
              // Los que tienen sprite propio van tal cual; los demás pasan por el filtro de píxeles
              const conSprite = objetosVista.filter((o) => SPRITE_DE_OBJETO[o.k]);
              return <>
                <g filter="url(#zmt-pixel)"><rect x="0" y="0" width={nv.w * C} height={nv.h * C} fill="none" />{objetosVista.filter((o) => !SPRITE_DE_OBJETO[o.k]).map(dibujar)}</g>
                {conSprite.map(dibujar)}
              </>;
            })()}
            {/* Ilusiones de los jugadores: se ven, pero titilan y tienen un borde de magia (no son parte del mundo) */}
            {ilusiones.map((il) => {
              const x0 = il.x * C; const y0 = il.y * C; const W = (il.w || 1) * C; const H = (il.h || 1) * C;
              const titulo = `Ilusión de ${il.de}${il.carta ? ` (${il.carta})` : ''}: ${nombreIlusion(il)}`;
              if (il.tipo === 'objeto') return (
                <g key={il.id} className="zmt-ilusion" pointerEvents="none"><title>{titulo}</title>
                  {il.obj === 'muro' ? <rect x={x0} y={y0} width={W} height={H} fill={amb.muro} stroke={amb.borde} /> : <Mueble o={{ k: il.obj, x: il.x, y: il.y, w: il.w, h: il.h, rot: il.rot || 0 }} C={C} pixel={pixel} />}
                  <rect x={x0 + 1} y={y0 + 1} width={W - 2} height={H - 2} fill="none" className="zmt-ilusion-borde" />
                  <path d={`M${x0 + W - 7} ${y0 + 1}h2v3h3v2h-3v3h-2v-3h-3v-2h3z`} className="zmt-ilusion-chispa" />
                </g>
              );
              if (il.tipo === 'sonido') {
                const cx = x0 + C / 2; const cy = y0 + C / 2; const r1 = Math.max(C * 0.9, il.texto.length * 4.2); const r2 = r1 * 0.72;
                const puntas = Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; const r = i % 2 ? r2 : r1; return `${Math.round(cx + Math.cos(a) * r)},${Math.round(cy + Math.sin(a) * r * 0.62)}`; }).join(' ');
                return (
                  <g key={il.id} className="zmt-ilusion is-sonido" pointerEvents="none"><title>{titulo}</title>
                    <polygon points={puntas} className="zmt-ono-globo" />
                    <text x={cx} y={cy + 5} textAnchor="middle" className="zmt-ono">{il.texto}</text>
                  </g>
                );
              }
              if (il.tipo === 'luz') return (
                <g key={il.id} className="zmt-ilusion is-luz" pointerEvents="none"><title>{titulo}</title>
                  {[[0.5, 0.5], [-0.6, 0.2], [1.5, 0.9], [0.3, 1.6]].slice(0, il.n || 4).map(([dx, dy], i) => (
                    <g key={i}><circle cx={x0 + dx * C} cy={y0 + dy * C} r={C * 0.9} fill="url(#zmt-luzgrad)" /><rect x={x0 + dx * C - 3} y={y0 + dy * C - 3} width="6" height="6" className="zmt-ilu-luz" /></g>
                  ))}
                </g>
              );
              return (
                <g key={il.id} className="zmt-ilusion is-marca" pointerEvents="none"><title>{titulo}</title>
                  <rect x={x0 + 2} y={y0 + 2} width={C - 4} height={C - 4} className="zmt-ilusion-borde" fill="none" />
                  {MARCAS_ICONO[il.texto]
                    ? <g transform={`translate(${x0 + C * 0.15} ${y0 + C * 0.15})`} className="zmt-marca-ico"><IconoPixel d={MARCAS_ICONO[il.texto]} tam={C * 0.7} /></g>
                    : <text x={x0 + C / 2} y={y0 + C / 2 + 5} textAnchor="middle" className="zmt-marca">{il.texto}</text>}
                </g>
              );
            })}
            <rect width={nv.w * C} height={nv.h * C} fill="url(#zmt-rejilla)" pointerEvents="none" />
            {lim && <rect x={lim.x0 * C} y={lim.y0 * C} width={lim.w * C} height={lim.h * C} fill="url(#zmt-luz)" pointerEvents="none" style={{ mixBlendMode: 'soft-light' }} />}
            {/* Pistas: el DM las ve siempre (al pasar el mouse, lo que hay o lo que falta); el jugador, las que encontró */}
            {(nv.pistas || []).filter((q) => esDm || q.descubierta).map((q) => {
              const falta = q.tipo === 'falta'; const r0 = C * 0.2; const cx0 = (q.x + 1) * C - r0 - 1; const cy0 = q.y * C + r0 + 1;
              const titulo = esDm ? `${falta ? 'Falta algo aquí' : 'Aquí hay algo'} (${q.hab} CD ${q.cd}): ${q.texto}${q.objeto ? ` · Objeto: ${q.objeto}${q.entregado ? ` (lo tiene ${q.entregado})` : ''}` : ''}${q.descubierta ? ' · ya lo encontraron' : ''}` : q.texto;
              return (
                <g key={`q${q.id}`} className={`zmt-pista${falta ? ' is-falta' : ''}${q.descubierta ? ' is-hallada' : ''}`} opacity={esDm && q.descubierta ? 0.55 : 1}>
                  <title>{titulo}</title>
                  {esDm && <rect x={q.x * C + 1} y={q.y * C + 1} width={C - 2} height={C - 2} fill="none" stroke={falta ? '#f87171' : '#fbbf24'} strokeWidth={Math.max(1, C * 0.04)} strokeDasharray="3 3" />}
                  <circle cx={cx0} cy={cy0} r={r0} fill={falta ? '#7f1d1d' : '#78350f'} stroke={falta ? '#fca5a5' : '#fde68a'} strokeWidth={Math.max(1, C * 0.03)} />
                  <text x={cx0} y={cy0} textAnchor="middle" dominantBaseline="central" fontSize={r0 * 1.4} fontWeight="700" fill="#fff7e0" pointerEvents="none">{q.descubierta && !esDm ? '★' : falta ? '!' : '?'}</text>
                </g>
              );
            })}
            {objetosValidos.filter((o) => OBJETOS[o.k]?.escalera).map((o, i) => {
              const dest = borrador.niveles.find((l) => l.id === o.a);
              return <text key={`e${o.id || `${o.k}-${o.x}-${o.y}-${i}`}`} x={(o.x + o.w / 2) * C} y={o.y * C - 4} textAnchor="middle" className="zmt-txt" pointerEvents="none">{dest ? `→ ${dest.nombre}` : esDm && !OBJETOS[o.k]?.opcional ? '→ ?' : ''}</text>;
            })}
            {/* Lugares con nombre propio («El gran sauce»): su nombre en una cinta bajo el objeto */}
            {objetosValidos.filter((o) => o.nombre).map((o, i) => {
              const x = (o.x + o.w / 2) * C; const y = (o.y + o.h) * C + 4;
              const ancho = Math.max(C * 2, String(o.nombre).length * 7.2 + 14);
              return (
                <g key={`n${o.id || i}`} pointerEvents="none" className="zmt-lugar">
                  <rect x={x - ancho / 2} y={y} width={ancho} height="18" rx="2" />
                  <text x={x} y={y + 13} textAnchor="middle">{o.nombre}</text>
                </g>
              );
            })}
            {previa && <rect x={previa.x0 * C} y={previa.y0 * C} width={previa.w * C} height={previa.h * C} fill="rgba(232,196,104,.12)" stroke="#e8c468" strokeDasharray="5 4" pointerEvents="none" />}
            {herr === 'zona' && zonaSel && hover && dibuja && (
              <g opacity=".5" pointerEvents="none">
                {(zonaSel.datos.obj || []).filter(Boolean).map((o, i) => (
                  <Mueble key={i} o={{ ...o, x: o.x + hover.x, y: o.y + hover.y }} C={C} />
                ))}
              </g>
            )}
            {herr === 'objeto' && hover && dibuja && (() => { const d = OBJETOS[obj]; return <g opacity=".6" pointerEvents="none"><Mueble o={{ k: obj, x: hover.x, y: hover.y, w: girado % 180 === 90 ? d.h : d.w, h: girado % 180 === 90 ? d.w : d.h, rot: girado }} C={C} pixel={pixel} /></g>; })()}
            {seleccion && <rect x={seleccion.x0 * C} y={seleccion.y0 * C} width={seleccion.w * C} height={seleccion.h * C} fill="rgba(76,42,122,.2)" stroke="#cbb6f0" strokeDasharray="6 4" pointerEvents="none" />}
            {visibles && (
              <g filter={luz !== 'dia' ? 'url(#zmt-niebla-suave)' : undefined} pointerEvents="none">
                {Array.from({ length: nv.h }, (_, y) =>
                  Array.from({ length: nv.w }, (_, x) => {
                    if (celda(nv, x, y) === ' ' || visibles.has(`${x},${y}`)) return null;
                    return <rect key={`fog-${x},${y}`} x={x * C - 1} y={y * C - 1} width={C + 2} height={C + 2} fill={recordadas.has(`${x},${y}`) ? 'rgba(7, 5, 11, 0.6)' : 'rgba(7, 5, 11, 0.92)'} />;
                  })
                )}
              </g>
            )}
            {/* Tinte global de iluminación: visible para el DM y para los jugadores */}
            <rect
              width={nv.w * C}
              height={nv.h * C}
              fill={esOscuro ? 'rgba(5, 8, 22, 0.58)' : 'rgba(255, 240, 200, 0.10)'}
              pointerEvents="none"
            />
            {tinteDe(nv, hora) && <rect width={nv.w * C} height={nv.h * C} fill={tinteDe(nv, hora)} pointerEvents="none" />}
            {/* Fuentes de luz: de noche o en penumbra, un halo cálido alrededor de antorchas, fogatas, faroles y velas */}
            {luz !== 'dia' && lucesDe(nv).map((l) => <circle key={`luz-${l.id}`} className="zmt-luz" cx={l.x * C} cy={l.y * C} r={l.r * C} fill="url(#zmt-luzgrad)" pointerEvents="none" />)}
            {/* El camino que se planea va encima de la niebla y del tinte de la noche: si no, de noche no se ve */}
            {ficha?.plan?.camino && (() => {
              const p = participantes.find((x) => x.id === ficha.id);
              const s = p ? tamanoCasillas(p) : 1;
              const pts = ficha.plan.camino.map(([x, y]) => `${(x + s / 2) * C},${(y + s / 2) * C}`).join(' ');
              const color = ficha.plan.alcanza === 'si' ? '#a3c47a' : ficha.plan.alcanza === 'corriendo' ? '#e8c468' : '#ef4444';
              const [lx, ly] = ficha.plan.camino.at(-1);
              return (
                <g pointerEvents="none">
                  <polyline points={pts} fill="none" stroke={color} strokeWidth="3" strokeDasharray="6 4" strokeLinecap="round" />
                  <text x={(lx + s / 2) * C} y={ly * C - 6} textAnchor="middle" className="zmt-plan-txt" fill={color}>
                    {ficha.plan.pies} pies{combate && ficha.plan.resto != null ? ` de ${ficha.plan.resto}` : ''}{ficha.plan.alcanza === 'corriendo' ? ' · corriendo' : ficha.plan.alcanza === 'no' ? ' · no llega' : ''}{ficha.plan.ataques?.length ? ` · AdO ${ficha.plan.ataques.length}` : ''}
                  </text>
                </g>
              );
            })()}
            {ficha?.plan?.bloqueado && <rect x={ficha.x * C} y={ficha.y * C} width={C} height={C} fill="rgba(239,68,68,.25)" stroke="#ef4444" pointerEvents="none" />}
            {/* Áreas de conjuros: la que se está apuntando (todos la ven) y las que quedaron puestas */}
            {areasMapa.filter((a) => a.tn === nv.id).map((a) => (
              <g key={`area-${a.id}`} className={`zmt-area${a.fija ? ' is-fija' : ''}${a.fuera ? ' is-fuera' : ''}`} pointerEvents="none">
                {a.celdas.map((k) => { const [x, y] = k.split(',').map(Number); return <rect key={k} x={x * C} y={y * C} width={C} height={C} fill={a.fuera ? 'rgba(100,116,139,.35)' : a.color} stroke={a.fuera ? '#94a3b8' : a.borde} strokeWidth="1" />; })}
                {a.celdas[0] && (() => { const xy = a.celdas.map((k) => k.split(',').map(Number)); const y0 = Math.min(...xy.map((q) => q[1])); const xs = xy.filter((q) => q[1] === y0).map((q) => q[0]); return <text x={((Math.min(...xs) + Math.max(...xs) + 1) / 2) * C} y={y0 * C - 6} textAnchor="middle" className="zmt-area-txt">{a.etiqueta}{a.fuera ? ' · no llega' : ''}</text>; })()}
              </g>
            ))}
            {/* Invocaciones de los jugadores (enjambres): una mancha de bichos en pixel que se mueve un poco */}
            {invocaciones.filter((i) => i.tn === nv.id).map((i) => (
              <g key={`inv-${i.id}`} className="zmt-invoca" pointerEvents="none">
                <rect x={i.x * C + 2} y={i.y * C + 2} width={i.s * C - 4} height={i.s * C - 4} rx={C * 0.3} className="zmt-invoca-caja" />
                <g className="zmt-invoca-bichos">
                  {Array.from({ length: i.s * i.s * 14 }, (_, k) => {
                    const h = Math.abs(Math.sin((k + 1) * 12.9898 + i.x * 78.233 + i.y * 37.719) * 43758.5453);
                    const fx = h % 1; const fy = (h * 7.13) % 1;
                    return <rect key={k} x={i.x * C + 4 + fx * (i.s * C - 10)} y={i.y * C + 4 + fy * (i.s * C - 10)} width={k % 3 ? 3 : 4} height={k % 3 ? 2 : 3} className={k % 4 ? 'is-a' : 'is-b'} />;
                  })}
                </g>
                <text x={(i.x + i.s / 2) * C} y={i.y * C - 6} textAnchor="middle" className="zmt-area-txt">{i.nombre}{i.de ? ` · ${i.de}` : ''}</text>
              </g>
            ))}
            {/* Lo declarado en este turno: flecha del atacante a su objetivo */}
            {declaraciones.map((d) => {
              const a = fichasVisibles.find((p) => p.id === d.de); const b = fichasVisibles.find((p) => p.id === d.a);
              if (!a || !b) return null;
              const sa = tamanoCasillas(a); const sb = tamanoCasillas(b);
              const x1 = (a.pos.tx + sa / 2) * C; const y1 = (a.pos.ty + sa / 2) * C; const x2 = (b.pos.tx + sb / 2) * C; const y2 = (b.pos.ty + sb / 2) * C;
              const L = Math.hypot(x2 - x1, y2 - y1) || 1; const ux = (x2 - x1) / L; const uy = (y2 - y1) / L;
              const ra = (sa * C) / 2; const rb = (sb * C) / 2 + 4;
              const ex = x2 - ux * rb; const ey = y2 - uy * rb;
              return (
                <g key={`dec-${d.de}`} className="zmt-declara" pointerEvents="none">
                  <line x1={x1 + ux * ra} y1={y1 + uy * ra} x2={ex} y2={ey} stroke="#f5b942" strokeWidth={3} strokeDasharray="8 6" strokeLinecap="round" />
                  <path d={`M ${ex} ${ey} L ${ex - ux * 12 - uy * 7} ${ey - uy * 12 + ux * 7} L ${ex - ux * 12 + uy * 7} ${ey - uy * 12 - ux * 7} Z`} fill="#f5b942" />
                  <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 8} textAnchor="middle" className="zmt-declara-txt">{d.carta}</text>
                </g>
              );
            })}
            {fichasVisibles.map((p, _i, todas) => {
              const s = tamanoCasillas(p);
              const x = ficha?.id === p.id ? ficha.x : p.pos.tx; const y = ficha?.id === p.id ? ficha.y : p.pos.ty;
              // Casilla compartida (uno encima o debajo de un mueble y otro al lado): se corren y achican un poco
              const compartida = s === 1 && fichas.some((o) => o.id !== p.id && o.pos?.tn === p.pos.tn && o.pos.tx === x && o.pos.ty === y);
              const corr = !compartida ? [0, 0] : p.datos?.postura === 'encima' ? [-0.2, -0.2] : p.datos?.postura === 'debajo' ? [0.2, 0.2] : [0.2, -0.2];
              const cx = (x + s / 2 + corr[0]) * C; const cy = (y + s / 2 + corr[1]) * C; const r = ((s * C) / 2 - 2) * (compartida ? 0.72 : 1);
              const borde = turnoIds.has(p.id) ? '#e8c468' : p.lado === 'enemigo' ? '#ef4444' : p.lado === 'neutral' ? '#94a3b8' : '#a3c47a';
              const accionRemota = p.datos?.accion?.at && (ahora - p.datos.accion.at < 4500)
                ? p.datos.accion.texto
                : null;
              const textoGlobo = globo?.id === p.id ? globo.texto : accionRemota;

              return (
                <g
                  key={p.id}
                  transform={`translate(${cx} ${cy})`}
                  opacity={p.datos?.postura === 'debajo' ? 0.55 : 1}
                  className={`zmt-ficha${sel === p.id ? ' is-sel' : ''}${p.datos?.caido ? ' is-caido' : ''}${p.oculto ? ' is-oculto' : ''}${hablan[p.id] ? ' is-habla' : ''}`}
                  style={{ cursor: editor ? 'default' : puedeMover(p) ? 'grab' : 'pointer' }}
                  pointerEvents={editor ? 'none' : undefined}
                  onPointerDown={(e) => { if (editor) return; e.stopPropagation(); if (puedeMover(p)) { setFicha({ id: p.id, x: p.pos.tx, y: p.pos.ty }); svg.current.setPointerCapture?.(e.pointerId); } }}
                  onClick={(e) => { e.stopPropagation(); if (!puedeMover(p)) onElegir(p, e); }}
                >
                  {pixel && haySprite(spriteDeFicha(p.datos))
                    ? <><ellipse cy={r * 0.74} rx={r * 0.66} ry={r * 0.22} fill="rgba(0,0,0,.34)" pointerEvents="none" /><circle r={r} fill="transparent" stroke={borde} strokeOpacity={sel === p.id ? 0.95 : 0.3} strokeWidth={sel === p.id ? 2.5 : 1.4} strokeDasharray={sel === p.id ? undefined : '3 4'} /></>
                    : <circle r={r} fill="#15101c" stroke={borde} strokeWidth={sel === p.id ? 4 : 2.5} />}
                  {turnoIds.has(p.id) && !p.datos?.caido && !editor && ( // quién juega ahora: anillo dorado que late y una flecha encima
                    <g className="zmt-turno-marca" pointerEvents="none">
                      <circle r={r + 6} className="zmt-turno-anillo" />
                      <path d={`M ${-10} ${-r - 26} L 10 ${-r - 26} L 0 ${-r - 12} Z`} className="zmt-turno-flecha" />
                    </g>
                  )}
                  {(() => { // anillo de vida: el DM y el grupo ven números; de los enemigos, el grupo ve cómo están
                    const v = vidaDe(p, secretos[p.id], esDm);
                    if (v.pct >= 100 || p.datos?.caido) return null;
                    const rr = r + 3.5; const L = 2 * Math.PI * rr;
                    return <circle r={rr} fill="none" stroke={v.gris ? '#9ca3af' : v.pct > 50 ? '#84cc16' : v.pct > 25 ? '#f59e0b' : '#ef4444'} strokeWidth="3" strokeDasharray={`${(L * v.pct) / 100} ${L}`} transform="rotate(-90)" pointerEvents="none"><title>{v.texto}</title></circle>;
                  })()}
                  {pixel && haySprite(spriteDeFicha(p.datos))
                    ? <g pointerEvents="none" className="zmt-sprite"><Sprite k={spriteDeFicha(p.datos)} x={-r * 0.98} y={-r * 1.12} w={r * 1.96} h={r * 1.96} /></g>
                    : p.datos?.arte
                    ? <ArteFicha url={p.datos.arte} r={r} clip={`url(#zmt-clip-${p.id})`} />
                    : <path d={ICONOS[p.datos?.icono] || ICONOS.humanoide} transform={`translate(${-r * 0.6} ${-r * 0.6}) scale(${(r * 1.2) / 24})`} fill="none" stroke="#f3d98b" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />}
                  {C >= 26 && (() => {
                    // Nombres sin pisarse: si hay alguien pegado al lado, uno va arriba y otro abajo (según la
                    // columna) y el nombre se acorta al ancho que le toca; con alguien justo debajo, va arriba
                    const en = (dx, dy) => todas.some((o) => o.id !== p.id && o.pos?.tn === p.pos.tn && o.pos.tx === x + dx && o.pos.ty === y + dy);
                    const alLado = s === 1 && (en(-1, 0) || en(1, 0));
                    const arriba = s === 1 && ((alLado && x % 2 === 1) || (en(0, 1) && !en(0, -1)));
                    const fs = Math.max(10, Math.min(15, C * 0.34));
                    const nom = String(p.datos?.nombre || '');
                    const num = /\d$/.test(nom) ? ` ${nom.split(' ').pop()}` : '';
                    const max = Math.max(3, Math.floor(((alLado ? 1.9 : 2.6) * C * s) / (fs * 0.52)) - num.length);
                    const base = nom.split(' ')[0];
                    const txt = `${base.length > max ? `${base.slice(0, Math.max(2, max - 1))}…` : base}${num}`;
                    return <text y={arriba ? -r - Math.max(5, C * 0.14) : r + Math.max(11, C * 0.36)} textAnchor="middle" className="zmt-nombre" style={{ fontSize: fs }}><title>{nom}</title>{txt}</text>;
                  })()}
                  {(() => { // estados alrededor del retrato (y un aura del color del primer efecto activo)
                    const todos = estadosDe(p.datos).filter((e) => e.k !== 'reac' && e.k !== 'post');
                    if (!todos.length) return null;
                    const lista = todos.length > 6 ? [...todos.slice(0, 5), { k: 'mas', t: todos.slice(5).map((e) => e.t).join(', '), letra: `+${todos.length - 5}`, color: '#334155' }] : todos;
                    const br = Math.max(7, Math.min(11, C * 0.2));
                    const aura = todos.find((e) => e.efecto);
                    return (
                      <>
                        {aura && <circle r={r + 7} fill="none" stroke={aura.color} strokeWidth="3" opacity="0.75" className="zmt-aura" pointerEvents="none"><title>{aura.t}</title></circle>}
                        {lista.map((e, i) => {
                          const ang = -Math.PI / 4 + (i * Math.PI) / 4.2; // desde arriba a la derecha, en sentido horario
                          const bx = Math.cos(ang) * (r + 2); const by = Math.sin(ang) * (r + 2);
                          return (
                            <g key={e.k} transform={`translate(${bx} ${by})`}>
                              <title>{e.t}</title>
                              <circle r={br} fill={e.color} stroke="#0b0710" strokeWidth="1.5" />
                              <text y={br * 0.38} textAnchor="middle" fontSize={br * (String(e.letra).length > 1 ? 0.8 : 1.05)} fontWeight="700" fill="#fff" fontFamily="Cinzel, serif" pointerEvents="none">{e.letra}</text>
                            </g>
                          );
                        })}
                      </>
                    );
                  })()}
                  {textoGlobo && (
                    <g transform={`translate(0 ${-r - 12})`} pointerEvents="none">
                      <rect
                        x={-Math.max(46, textoGlobo.length * 3.4)}
                        y={-22}
                        width={Math.max(92, textoGlobo.length * 6.8)}
                        height={22}
                        rx={8}
                        fill="rgba(20, 14, 28, 0.94)"
                        stroke="#e8c468"
                        strokeWidth={1.2}
                      />
                      <text y={-8} textAnchor="middle" fill="#f7efe1" fontSize={11} fontWeight="600">
                        {textoGlobo}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
            {/* Hacia dónde seguir (lo marca el DM automático al terminar una escena): una bandera que late con su cartel */}
            {destino && destino.tn === nv.id && !editor && (() => {
              const cx = (destino.x + 0.5) * C; const cy = (destino.y + 0.5) * C;
              const txt = destino.texto || 'Por aquí'; const ancho = Math.max(80, txt.length * 7 + 26);
              return (
                <g className="zmt-destino" pointerEvents="none">
                  <rect x={destino.x * C} y={destino.y * C} width={C} height={C} className="zmt-destino-casilla" />
                  <rect x={cx - C} y={cy - C} width={C * 2} height={C * 2} className="zmt-destino-onda" />
                  <path d={`M ${cx - C * 0.18} ${cy + C * 0.35} V ${cy - C * 0.4} M ${cx - C * 0.18} ${cy - C * 0.4} L ${cx + C * 0.3} ${cy - C * 0.24} L ${cx - C * 0.18} ${cy - C * 0.08}`} className="zmt-destino-bandera" />
                  <g transform={`translate(${Math.min(Math.max(cx - ancho / 2, 2), nv.w * C - ancho - 2)} ${destino.y * C - 30 < 2 ? (destino.y + 1) * C + 6 : destino.y * C - 30})`}>
                    <rect width={ancho} height={24} className="zmt-destino-fondo" />
                    <text x={ancho / 2} y={17} textAnchor="middle" className="zmt-destino-txt">{txt}</text>
                  </g>
                </g>
              );
            })()}
            {/* Señales de la mesa: encima de todo (también de la niebla), unos segundos */}
            {senales.filter((sn) => sn.tn === nv.id).map((sn) => {
              const d = SENALES[sn.k]; const cx = (sn.x + 0.5) * C; const cy = (sn.y + 0.5) * C;
              const etiqueta = `${sn.de ? `${sn.de}: ` : ''}${d.corto}`; const ancho = Math.max(70, etiqueta.length * 7 + 30);
              return (
                <g key={sn.id} className={`zmt-senal is-${sn.k}`} style={{ '--sen': d.color }} pointerEvents="none">
                  <rect x={sn.x * C} y={sn.y * C} width={C} height={C} className="zmt-senal-casilla" />
                  <rect x={cx - C} y={cy - C} width={C * 2} height={C * 2} className="zmt-senal-onda" />
                  <rect x={cx - C} y={cy - C} width={C * 2} height={C * 2} className="zmt-senal-onda is-2" />
                  <g transform={`translate(${Math.min(Math.max(cx - ancho / 2, 2), nv.w * C - ancho - 2)} ${sn.y * C - 30 < 2 ? (sn.y + 1) * C + 6 : sn.y * C - 30})`} className="zmt-senal-cartel">
                    <rect width={ancho} height={24} className="zmt-senal-fondo" />
                    <g transform="translate(4 3)" style={{ color: d.color }}><IconoPixel d={d.d} tam={18} /></g>
                    <text x={26} y={17} className="zmt-senal-txt">{etiqueta}</text>
                  </g>
                </g>
              );
            })}
          </svg>
          {!editor && chipsDe && (() => {
            const q = chipsDe.quien; const s2 = tamanoCasillas(q);
            const cx = (q.pos.tx + s2 / 2) * C; const cy = (q.pos.ty + s2) * C + 6;
            return (
              // Cerca de un borde del mapa, los chips se alinean hacia adentro (centrados se cortaban)
              <div className="zmt-chips" style={{ left: cx, top: cy, transform: `translateX(${cx < 170 ? '-24px' : cx > nv.w * C - 170 ? 'calc(-100% + 24px)' : '-50%'})` }} role="group" aria-label={`Acciones de ${q.datos?.nombre}`}>
                {enEscalera && (enEscalera.destino
                  ? <button className="zmt-chip is-oro" onClick={usarEscalera}>Usar {OBJETOS[enEscalera.o.k].nombre.toLowerCase()}: ir a {enEscalera.destino.nombre}</button>
                  : <span className="zmt-chip is-tenue">{esDm ? 'Esta escalera no lleva a ningún nivel (enlázala en Editar mapa)' : 'La escalera no lleva a ningún lado'}</span>)}
              </div>
            );
          })()}
          </div>
        </div>
        {tip && !ficha && !arrObj && !menu && puntero && <div className="zmt-tip" style={{ left: puntero.x + 16, top: puntero.y + 14 }}>{tip.quienes.map((q) => <b key={q}>{q}</b>)}{tip.lugar && <span>{tip.lugar}</span>}</div>}
        {menu && (() => {
          const acciones = accionesEn(menu.x, menu.y);
          // El menú va por encima de todo (también de los menús emergentes de los costados): se ubica en la pantalla
          const raiz = lienzo.current?.closest('.zmesa') || document.body;
          const vw = window.innerWidth; const vh = window.innerHeight;
          return createPortal(
            <div className={`zmt-menu is-pantalla${menu.cy > vh - 260 ? ' is-arriba' : ''}${menu.cx > vw - 260 ? ' is-izq' : ''}`} style={{ position: 'fixed', left: menu.cx, top: menu.cy, zIndex: 80 }} role="menu" onPointerDown={(e) => e.stopPropagation()}>
              <b>{acciones.titulo}</b>
              {onSenal && (
                <div className="zmt-menu-senales" role="group" aria-label="Señalar a la mesa">
                  <small>Señalar a la mesa</small>
                  <div>
                    {ORDEN_SENALES.map((k) => (
                      <button key={k} role="menuitem" title={SENALES[k].texto} aria-label={SENALES[k].texto} style={{ '--sen': SENALES[k].color }} onClick={() => { setMenu(null); onSenal(k, menu.x, menu.y, nv.id); }}>
                        <IconoPixel d={SENALES[k].d} tam={18} />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {acciones.lista.map((a) => <button key={a.t} role="menuitem" disabled={a.no} title={a.no || a.d || ''} onClick={() => { setMenu(null); a.f(); }}>{a.t}{a.no ? <small>{a.no}</small> : a.d ? <small className="is-info">{a.d}</small> : null}</button>)}
              {!acciones.lista.length && !onSenal && <small>Nada que hacer aquí.</small>}
            </div>,
            raiz,
          );
        })()}
      </div>
      {!editor && (
        <details className="zmt-leyenda zmt-leyenda-flotante">
          <summary>Qué hay en esta escena</summary>
          <ul>
            {presentes.celdas.map(([k, nombre, texto]) => (
              <li key={k}><svg width="26" height="26" aria-hidden="true">
                <rect width="26" height="26" fill={k === '#' || k === 'w' ? amb.muro : amb.suelo} />
                {k === 'x' && <path d="M0 26L26 0M-6 14L14 -6M12 32L32 12" stroke="rgba(232,196,104,.45)" strokeWidth="3" />}
                {k === 'w' && <rect x="10" y="1" width="6" height="24" fill="#7dd3fc" />}
                {k === 'D' && <rect x="10" width="6" height="26" fill="#8b5a2b" />}
                {k === 'L' && <><rect x="10" width="6" height="26" fill="#b7791f" /><circle cx="13" cy="13" r="3" fill="#fde68a" /></>}
                {k === 'd' && <rect x="3" y="3" width="4" height="20" fill="#8b5a2b" />}
                {'rgG'.includes(k) && [5, 10, 15, 20].map((bx) => <rect key={bx} x={bx} y="3" width="2" height="20" fill={k === 'G' ? '#b7791f' : '#4b5563'} />)}
                {k === 'o' && <rect x="3" y="3" width="3" height="20" fill="#4b5563" />}
              </svg><span><b>{nombre}</b> {texto}</span></li>
            ))}
            {presentes.objetos.map(([k, d]) => (
              <li key={k}><svg width="26" height="26" viewBox={`0 0 ${Math.max(d.w, d.h) * 13} ${Math.max(d.w, d.h) * 13}`} aria-hidden="true">
                <rect width="100%" height="100%" fill={amb.suelo} />
                <Mueble o={{ k, x: (Math.max(d.w, d.h) - d.w) / 2, y: (Math.max(d.w, d.h) - d.h) / 2, w: d.w, h: d.h }} C={13} pixel={pixel} />
              </svg><span><b>{d.nombre}</b> {d.cobertura ? `${COBERTURA[d.cobertura].texto} (+${COBERTURA[d.cobertura].ca} CA)` : 'sin cobertura'} · {d.paso === 'bloquea' ? 'no se cruza' : d.paso === 'dificil' ? 'cruzarlo cuesta el doble' : 'se pisa'}</span></li>
            ))}
          </ul>
        </details>
      )}
      <p className="zmesa-leyenda">Casillas de {PIES} pies. {editor ? 'Ctrl+Z deshace. Con un mueble elegido: R lo gira, Supr lo quita.' : `Arrastra tu ficha para moverte; para cambiar de nivel, párate en una escalera y pulsa «Usar».${combate ? ' En combate se cuenta tu movimiento del turno y se avisan los ataques de oportunidad.' : ''}`}</p>
    </section>
  );
}

// Color de cada estado en las fichas del mapa
const fichasEn = (participantes, id) => { const n = participantes.filter((p) => p.pos?.tn === id).length; return n ? ` · ${n}` : ''; };
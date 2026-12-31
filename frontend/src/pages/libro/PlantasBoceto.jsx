// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\libro\PlantasBoceto.jsx
// Bocetos botánicos a tinta (SVG) de cada planta del libro, con un temblor de pluma (filtro) y una aguada suave.
//   <DefsBoceto />                         una vez por página (filtros y tramas)
//   <Planta id="nomeolvides" titulo="…" /> boceto de 200 × 260
//   <Floritura variante="divisor" />       adornos: divisor, esquina, marco
// Todo es dibujo propio, hecho con trazos simples: hojas, tallos, pétalos y bayas.

import { memo } from 'react';

const rad = (g) => (g * Math.PI) / 180;
const f = (n) => Math.round(n * 10) / 10;

// ---------- piezas sueltas ----------
// Hoja de base (x,y), hacia el ángulo g (0 = derecha, 90 = abajo), largo l y ancho a. dientes: borde aserrado
function hoja(x, y, g, l, a, { dientes = 0, venas = 3, tinte = 'verde', key } = {}) {
  let borde;
  if (dientes) {
    const pts = [];
    const n = dientes;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const w = Math.sin(Math.PI * Math.pow(t, 0.8)) * a;
      pts.push([t * l, -w - (i % 2 ? a * 0.12 : 0)]);
    }
    for (let i = n; i >= 0; i--) {
      const t = i / n;
      const w = Math.sin(Math.PI * Math.pow(t, 0.8)) * a;
      pts.push([t * l, w + (i % 2 ? a * 0.12 : 0)]);
    }
    borde = `M0,0 ${pts.map(([px, py]) => `L${f(px)},${f(py)}`).join(' ')} Z`;
  } else {
    borde = `M0,0 C${f(l * 0.25)},${f(-a * 1.1)} ${f(l * 0.7)},${f(-a * 0.9)} ${f(l)},0 C${f(l * 0.7)},${f(a * 0.9)} ${f(l * 0.25)},${f(a * 1.1)} 0,0 Z`;
  }
  const vs = [];
  for (let i = 1; i <= venas; i++) {
    const t = i / (venas + 1);
    vs.push(`M${f(l * t)},0 Q${f(l * t + l * 0.08)},${f(-a * 0.35)} ${f(l * t + l * 0.16)},${f(-a * 0.6)}`);
    vs.push(`M${f(l * t)},0 Q${f(l * t + l * 0.08)},${f(a * 0.35)} ${f(l * t + l * 0.16)},${f(a * 0.6)}`);
  }
  return (
    <g key={key} transform={`translate(${f(x)} ${f(y)}) rotate(${f(g)})`}>
      <path d={borde} className={`zk-tinte zk-${tinte}`} />
      <path d={borde} />
      <path d={`M0,0 L${f(l * 0.92)},0`} className="zk-fino" />
      <path d={vs.join(' ')} className="zk-fino" />
    </g>
  );
}

// Flor de n pétalos redondos en (x,y), radio r
function flor(x, y, r, n = 5, { tinte = 'azul', giro = 0, centro = 0.28, forma = 'redondo', key } = {}) {
  const pet = [];
  for (let i = 0; i < n; i++) {
    const g = giro + (360 / n) * i;
    const d = forma === 'punta'
      ? `M0,0 C${f(r * 0.3)},${f(-r * 0.35)} ${f(r * 0.8)},${f(-r * 0.25)} ${f(r)},0 C${f(r * 0.8)},${f(r * 0.25)} ${f(r * 0.3)},${f(r * 0.35)} 0,0 Z`
      : `M0,0 C${f(r * 0.2)},${f(-r * 0.55)} ${f(r * 1.05)},${f(-r * 0.55)} ${f(r)},0 C${f(r * 1.05)},${f(r * 0.55)} ${f(r * 0.2)},${f(r * 0.55)} 0,0 Z`;
    pet.push(<g key={i} transform={`rotate(${f(g)})`}><path d={d} className={`zk-tinte zk-${tinte}`} /><path d={d} /></g>);
  }
  return (
    <g key={key} transform={`translate(${f(x)} ${f(y)})`}>
      {pet}
      <circle r={f(r * centro)} className="zk-tinte zk-ocre" />
      <circle r={f(r * centro)} />
    </g>
  );
}

function baya(x, y, r, { tinte = 'negro', key } = {}) {
  return (
    <g key={key}>
      <circle cx={f(x)} cy={f(y)} r={f(r)} className={`zk-tinte zk-${tinte}`} />
      <circle cx={f(x)} cy={f(y)} r={f(r)} />
      <path d={`M${f(x - r * 0.45)},${f(y - r * 0.15)} q${f(r * 0.2)},${f(-r * 0.4)} ${f(r * 0.55)},${f(-r * 0.4)}`} className="zk-fino" />
    </g>
  );
}

const tallo = (d, key, grueso = false) => <path key={key} d={d} className={grueso ? 'zk-grueso' : undefined} />;

// Puntos a lo largo de una curva cuadrática (para colgar hojas)
const enCurva = (x0, y0, cx, cy, x1, y1, t) => [
  (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1,
  (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y1,
];

// ---------- cada planta ----------
const PLANTAS = {
  nomeolvides: () => {
    const out = [tallo('M100,250 C98,200 92,150 104,96', 't'), tallo('M101,170 C120,150 128,130 140,112', 't2'), tallo('M99,196 C78,176 70,152 62,132', 't3')];
    out.push(hoja(100, 220, -150, 46, 9, { key: 'h1' }), hoja(101, 205, -25, 42, 8, { key: 'h2' }), hoja(100, 160, -160, 34, 7, { key: 'h3' }));
    [[104, 92, 9], [118, 80, 8], [92, 78, 8], [108, 66, 7], [140, 108, 8], [152, 96, 7], [62, 128, 8], [52, 116, 7], [128, 70, 5]].forEach(([x, y, r], i) => out.push(flor(x, y, r, 5, { key: `f${i}`, giro: i * 17 })));
    out.push(<path key="esc" d="M108,62 c6,-8 16,-8 18,-1 c2,6 -5,9 -8,5" />, baya(126, 56, 2.4, { tinte: 'azul', key: 'b1' }), baya(132, 52, 2, { tinte: 'azul', key: 'b2' }));
    return out;
  },
  cicuta: () => {
    const out = [tallo('M100,250 L100,104', 't', true)];
    for (let y = 240; y > 120; y -= 18) out.push(<circle key={`m${y}`} cx={y % 36 ? 98.5 : 101.5} cy={y} r="1.2" className="zk-tinte zk-purpura zk-lleno" />);
    const rayos = [-70, -45, -20, 0, 20, 45, 70];
    rayos.forEach((g, i) => {
      const x = 100 + Math.sin(rad(g)) * 56; const y = 104 - Math.cos(rad(g)) * 44;
      out.push(<path key={`r${i}`} d={`M100,104 Q${f(100 + Math.sin(rad(g)) * 26)},${f(90 - Math.cos(rad(g)) * 18)} ${f(x)},${f(y)}`} className="zk-fino" />);
      for (let k = -2; k <= 2; k++) {
        const gx = x + k * 5; const gy = y - 6 + Math.abs(k) * 2;
        out.push(<path key={`s${i}${k}`} d={`M${f(x)},${f(y)} L${f(gx)},${f(gy)}`} className="zk-fino" />, <circle key={`p${i}${k}`} cx={f(gx)} cy={f(gy)} r="2" className="zk-tinte zk-blanco" />, <circle key={`q${i}${k}`} cx={f(gx)} cy={f(gy)} r="2" />);
      }
    });
    // hojas muy divididas
    [[100, 200, -160], [100, 172, -20], [100, 146, -150]].forEach(([x, y, g], i) => {
      const L = 56;
      out.push(<path key={`ej${i}`} d={`M${x},${y} l${f(Math.cos(rad(g)) * L)},${f(Math.sin(rad(g)) * L)}`} className="zk-fino" />);
      for (let t = 0.2; t <= 1; t += 0.2) {
        const px = x + Math.cos(rad(g)) * L * t; const py = y + Math.sin(rad(g)) * L * t;
        out.push(hoja(px, py, g - 55, 12 - t * 4, 3.2, { dientes: 6, venas: 0, key: `a${i}${t}` }), hoja(px, py, g + 55, 12 - t * 4, 3.2, { dientes: 6, venas: 0, key: `b${i}${t}` }));
      }
    });
    return out;
  },
  belladona: () => {
    const out = [tallo('M96,250 C94,200 100,150 110,100', 't', true), tallo('M100,170 C120,160 140,150 150,130', 't2'), tallo('M106,124 C90,110 80,96 70,90', 't3')];
    out.push(hoja(97, 214, -165, 58, 18, { key: 'h1' }), hoja(98, 190, -15, 54, 16, { key: 'h2' }), hoja(108, 110, -60, 40, 13, { key: 'h3' }));
    // campana
    const camp = 'M150,130 C140,134 136,148 138,160 L162,160 C164,148 160,134 150,130 Z';
    out.push(<path key="c" d={camp} className="zk-tinte zk-purpura" />, <path key="c2" d={camp} />, <path key="c3" d="M138,160 q4,5 8,0 q4,5 8,0 q4,5 8,0" />, <path key="c4" d="M144,138 L144,158 M150,134 L150,158 M156,138 L156,158" className="zk-fino" />);
    // baya con cáliz estrellado
    out.push(baya(68, 96, 11, { key: 'b' }));
    out.push(<path key="cal" d="M68,85 l-10,-8 M68,85 l10,-9 M68,85 l-14,1 M68,85 l14,2 M68,85 l0,-12" />);
    return out;
  },
  zelkova: () => {
    const out = [tallo('M30,240 C70,210 110,160 172,40', 't', true)];
    for (let i = 0; i < 7; i++) {
      const [x, y] = enCurva(30, 240, 110, 180, 172, 40, 0.12 + i * 0.13);
      const lado = i % 2 ? 1 : -1;
      out.push(hoja(x, y, -60 + lado * 55, 40 - i * 2.4, 12 - i * 0.6, { dientes: 14, venas: 5, key: `h${i}` }));
    }
    // corteza que se desprende en escamas
    out.push(<path key="e1" d="M36,232 q6,-4 10,0 q-4,6 -10,0 Z" className="zk-tinte zk-ocre" />, <path key="e2" d="M36,232 q6,-4 10,0 q-4,6 -10,0 Z" />, <path key="e3" d="M58,214 q6,-5 11,-1 q-4,6 -11,1 Z" />);
    return out;
  },
  ortiga: () => {
    const out = [tallo('M100,252 L100,40', 't', true)];
    [[220, 50, 20], [176, 44, 17], [134, 38, 14], [94, 30, 11], [60, 22, 8]].forEach(([y, l, a], i) => {
      out.push(hoja(100, y, 170 + (i % 2 ? 8 : 0), l, a, { dientes: 16, venas: 3, key: `i${i}` }), hoja(100, y, 10 - (i % 2 ? 8 : 0), l, a, { dientes: 16, venas: 3, key: `d${i}` }));
      out.push(<path key={`fl${i}`} d={`M100,${y + 2} q-14,10 -18,30 M100,${y + 2} q14,10 18,30`} className="zk-fino zk-punteado" />);
    });
    for (let y = 245; y > 50; y -= 12) out.push(<path key={`pe${y}`} d={`M100,${y} l-4,-3 M100,${y - 5} l4,-3`} className="zk-fino" />);
    return out;
  },
  'cizaña': () => {
    const out = [tallo('M100,252 C100,200 98,140 104,30', 't'), tallo('M96,252 C60,220 40,190 28,150', 'h1'), tallo('M104,252 C140,214 158,180 170,140', 'h2'), tallo('M98,252 C84,200 72,170 60,120', 'h3')];
    for (let i = 0; i < 9; i++) {
      const y = 46 + i * 15; const lado = i % 2 ? 1 : -1;
      const x = 103 - i * 0.4;
      const d = `M${f(x)},${y} c${lado * 8},-2 ${lado * 14},-10 ${lado * 12},-18 c${-lado * 6},2 ${-lado * 12},8 ${-lado * 12},18 Z`;
      out.push(<path key={`e${i}`} d={d} className="zk-tinte zk-ocre" />, <path key={`f${i}`} d={d} />, <path key={`g${i}`} d={`M${f(x + lado * 10)},${y - 16} l${lado * 6},-8`} className="zk-fino" />);
    }
    return out;
  },
  siempreviva: () => {
    const out = [<ellipse key="suelo" cx="100" cy="210" rx="86" ry="14" className="zk-tinte zk-ocre" />, <path key="teja" d="M14,214 q86,-26 172,0" className="zk-fino" />];
    const anillo = (cx, cy, n, r1, w, giro, k) => {
      for (let i = 0; i < n; i++) {
        const g = giro + (360 / n) * i;
        const d = `M0,0 C${f(r1 * 0.3)},${f(-w)} ${f(r1 * 0.8)},${f(-w * 0.6)} ${f(r1)},0 C${f(r1 * 0.8)},${f(w * 0.6)} ${f(r1 * 0.3)},${f(w)} 0,0 Z`;
        out.push(<g key={`${k}${i}`} transform={`translate(${cx} ${cy}) rotate(${f(g)}) scale(1 0.62)`}><path d={d} className="zk-tinte zk-verde" /><path d={d} /><path d={`M${f(r1 * 0.85)},0 l${f(r1 * 0.15)},0`} className="zk-tinte zk-purpura zk-grueso" /></g>);
      }
    };
    anillo(100, 170, 12, 62, 14, 0, 'a'); anillo(100, 168, 10, 42, 11, 18, 'b'); anillo(100, 166, 8, 22, 8, 5, 'c');
    anillo(38, 196, 7, 18, 6, 10, 'd'); anillo(160, 198, 7, 16, 5, 30, 'e');
    out.push(<path key="estolon" d="M70,186 q-14,6 -26,8 M130,188 q14,6 24,8" className="zk-fino" />);
    return out;
  },
  azufaifo: () => {
    const out = [tallo('M24,236 L64,196 L56,160 L100,128 L94,92 L140,64 L136,30', 't', true)];
    [[64, 196], [56, 160], [100, 128], [94, 92], [140, 64]].forEach(([x, y], i) => {
      out.push(<path key={`p${i}`} d={`M${x},${y} l14,-4 M${x},${y} l-6,-13`} className="zk-grueso" />);
      out.push(hoja(x, y, i % 2 ? -10 : 170, 34, 13, { venas: 2, key: `h${i}` }));
      if (i % 2 === 0) out.push(<ellipse key={`fr${i}`} cx={x + (i % 4 ? -14 : 18)} cy={y + 20} rx="9" ry="12" className="zk-tinte zk-rojo" />, <ellipse key={`fs${i}`} cx={x + (i % 4 ? -14 : 18)} cy={y + 20} rx="9" ry="12" />, <path key={`fc${i}`} d={`M${x + (i % 4 ? -14 : 18)},${y + 8} l0,-6`} />);
    });
    return out;
  },
  'lirio-lluvia': () => {
    const out = [tallo('M100,252 C100,200 102,150 104,96', 't'), tallo('M94,252 C70,200 60,170 50,120', 'h1'), tallo('M90,252 C80,210 76,180 74,150', 'h2'), tallo('M106,252 C130,206 140,176 152,130', 'h3'), tallo('M110,252 C120,214 124,190 128,160', 'h4')];
    out.push(flor(104, 74, 30, 6, { tinte: 'rosa', forma: 'punta', giro: -90, centro: 0.12, key: 'f' }));
    for (let i = 0; i < 6; i++) { const g = rad(-90 + 60 * i + 30); out.push(<path key={`e${i}`} d={`M104,74 l${f(Math.cos(g) * 14)},${f(Math.sin(g) * 14)}`} className="zk-fino" />, <circle key={`a${i}`} cx={f(104 + Math.cos(g) * 15)} cy={f(74 + Math.sin(g) * 15)} r="1.6" className="zk-lleno" />); }
    out.push(<path key="gotas" d="M40,40 q3,6 0,9 q-3,-3 0,-9 M160,30 q3,6 0,9 q-3,-3 0,-9 M70,22 q3,6 0,9 q-3,-3 0,-9" className="zk-tinte zk-azul" />, <path key="gotas2" d="M40,40 q3,6 0,9 q-3,-3 0,-9 M160,30 q3,6 0,9 q-3,-3 0,-9 M70,22 q3,6 0,9 q-3,-3 0,-9" />);
    return out;
  },
  musgo: () => {
    const out = [<path key="piedra" d="M14,230 C20,170 70,150 110,156 C160,160 190,190 188,232 Z" className="zk-tinte zk-gris" />, <path key="piedra2" d="M14,230 C20,170 70,150 110,156 C160,160 190,190 188,232 Z" />];
    for (let i = 0; i < 34; i++) {
      const x = 24 + ((i * 47) % 158); const y = 168 + ((i * 29) % 46) - (x > 60 && x < 150 ? 10 : 0);
      out.push(<path key={`m${i}`} d={`M${x},${y} l-4,-6 M${x},${y} l0,-8 M${x},${y} l4,-6 M${x},${y} l-6,-2 M${x},${y} l6,-2`} className="zk-fino zk-verdeTrazo" />);
    }
    [[70, 160, 60], [96, 154, 76], [124, 158, 66], [150, 170, 54]].forEach(([x, y, h], i) => out.push(<path key={`s${i}`} d={`M${x},${y} q${i % 2 ? 6 : -6},${-h / 2} 0,${-h}`} className="zk-fino" />, <ellipse key={`c${i}`} cx={x} cy={y - h - 4} rx="3" ry="6" transform={`rotate(${i % 2 ? 20 : -20} ${x} ${y - h - 4})`} className="zk-tinte zk-ocre" />, <ellipse key={`d${i}`} cx={x} cy={y - h - 4} rx="3" ry="6" transform={`rotate(${i % 2 ? 20 : -20} ${x} ${y - h - 4})`} />));
    return out;
  },
  zarza: () => {
    const out = [tallo('M20,250 C40,120 140,60 186,150', 't', true)];
    for (let t = 0.08; t < 0.95; t += 0.07) { const [x, y] = enCurva(20, 250, 80, 40, 186, 150, t); out.push(<path key={`e${t}`} d={`M${f(x)},${f(y)} l-5,-5 l6,1 Z`} className="zk-lleno" />); }
    const [hx, hy] = enCurva(20, 250, 80, 40, 186, 150, 0.35);
    [-110, -70, -30, 10, 50].forEach((g, i) => out.push(hoja(hx, hy, g, 30, 10, { dientes: 12, venas: 2, key: `h${i}` })));
    const [mx, my] = enCurva(20, 250, 80, 40, 186, 150, 0.72);
    [[0, 0], [7, 2], [-6, 3], [2, 8], [-3, -6], [6, -5], [9, 9], [-8, 10]].forEach(([dx, dy], i) => out.push(baya(mx + dx, my + 26 + dy, 4.2, { key: `b${i}` })));
    out.push(<path key="pedunculo" d={`M${f(mx)},${f(my)} L${f(mx)},${f(my + 18)}`} />);
    const [fx, fy] = enCurva(20, 250, 80, 40, 186, 150, 0.55);
    out.push(flor(fx + 10, fy - 22, 11, 5, { tinte: 'rosa', key: 'fl' }));
    return out;
  },
  zinnia: () => {
    const out = [tallo('M100,252 L100,100', 't', true)];
    out.push(hoja(100, 200, 200, 50, 14, { key: 'h1' }), hoja(100, 200, -20, 50, 14, { key: 'h2' }), hoja(100, 150, 195, 40, 11, { key: 'h3' }), hoja(100, 150, -15, 40, 11, { key: 'h4' }));
    [[46, 16, 0], [36, 14, 12], [26, 12, 5]].forEach(([r, n, giro], k) => {
      for (let i = 0; i < n; i++) {
        const g = giro + (360 / n) * i;
        const d = `M0,-4 L${f(r)},-6 Q${f(r + 5)},0 ${f(r)},6 L0,4 Z`;
        out.push(<g key={`p${k}${i}`} transform={`translate(100 74) rotate(${f(g)}) scale(1 0.7)`}><path d={d} className={`zk-tinte ${k === 0 ? 'zk-rojo' : 'zk-naranja'}`} /><path d={d} /></g>);
      }
    });
    out.push(<circle key="c" cx="100" cy="72" r="12" className="zk-tinte zk-ocre" />, <circle key="c2" cx="100" cy="72" r="12" />);
    for (let i = 0; i < 10; i++) out.push(<circle key={`d${i}`} cx={f(100 + Math.cos(i * 0.9) * 6)} cy={f(72 + Math.sin(i * 0.9) * 6)} r="1.3" className="zk-lleno" />);
    return out;
  },
  romero: () => {
    const out = [tallo('M90,252 C92,200 86,150 96,40', 't', true), tallo('M92,190 C120,160 134,130 150,90', 't2'), tallo('M90,160 C66,130 56,110 46,74', 't3')];
    const agujas = (x0, y0, cx, cy, x1, y1, k) => { for (let t = 0.05; t < 0.98; t += 0.05) { const [x, y] = enCurva(x0, y0, cx, cy, x1, y1, t); out.push(<path key={`${k}${t}`} d={`M${f(x)},${f(y)} l-14,-6 M${f(x)},${f(y)} l14,-6`} className="zk-verdeTrazo" />); } };
    agujas(90, 252, 86, 150, 96, 40, 'a'); agujas(92, 190, 134, 130, 150, 90, 'b'); agujas(90, 160, 56, 110, 46, 74, 'c');
    [[96, 40], [150, 90], [46, 74], [100, 70], [140, 110]].forEach(([x, y], i) => out.push(<path key={`f${i}`} d={`M${x},${y} q-6,-8 -2,-12 q4,4 6,10 q4,-8 8,-6 q-2,6 -12,8 Z`} className="zk-tinte zk-azul" />));
    return out;
  },
  muerdago: () => {
    const out = [tallo('M8,70 C60,60 120,70 192,50', 'anfitrion', true), <path key="anf2" d="M8,78 C60,68 120,78 192,58" className="zk-fino" />];
    const rama = (x, y, g, l, n, k) => {
      if (n === 0) return;
      const x2 = x + Math.cos(rad(g)) * l; const y2 = y + Math.sin(rad(g)) * l;
      out.push(<path key={`r${k}`} d={`M${f(x)},${f(y)} L${f(x2)},${f(y2)}`} />);
      if (n === 1) {
        out.push(hoja(x2, y2, g - 35, 26, 7, { venas: 1, key: `ha${k}` }), hoja(x2, y2, g + 35, 26, 7, { venas: 1, key: `hb${k}` }));
        out.push(baya(x2, y2 + 4, 4, { tinte: 'blanco', key: `ba${k}` }), baya(x2 + 6, y2, 3.6, { tinte: 'blanco', key: `bb${k}` }));
        return;
      }
      rama(x2, y2, g - 28, l * 0.82, n - 1, `${k}a`); rama(x2, y2, g + 28, l * 0.82, n - 1, `${k}b`);
    };
    rama(100, 70, 90, 36, 3, 'm');
    return out;
  },
  cardo: () => {
    const out = [tallo('M100,252 L100,110', 't', true)];
    [[210, 1], [180, -1], [150, 1]].forEach(([y, s], i) => out.push(hoja(100, y, s > 0 ? -25 : 205, 56 - i * 8, 13, { dientes: 10, venas: 2, key: `h${i}` })));
    for (let y = 240; y > 120; y -= 14) out.push(<path key={`e${y}`} d={`M100,${y} l-6,-4 M100,${y - 7} l6,-4`} className="zk-fino" />);
    const cab = 'M70,108 C70,80 130,80 130,108 C130,124 70,124 70,108 Z';
    out.push(<path key="cab" d={cab} className="zk-tinte zk-verde" />, <path key="cab2" d={cab} />);
    for (let i = 0; i < 9; i++) out.push(<path key={`b${i}`} d={`M${74 + i * 6.5},${100 + (i % 2) * 8} l${i < 4 ? -6 : 6},-6`} />);
    for (let i = 0; i < 15; i++) { const g = rad(200 + i * 10); out.push(<path key={`p${i}`} d={`M100,86 l${f(Math.cos(g) * 30)},${f(Math.sin(g) * 34)}`} className="zk-purpuraTrazo" />); }
    return out;
  },
  asfodelo: () => {
    const out = [tallo('M100,252 L100,24', 't'), tallo('M96,252 C70,220 56,200 44,170', 'h1'), tallo('M104,252 C130,220 146,200 158,170', 'h2'), tallo('M98,252 C86,220 80,200 74,184', 'h3')];
    for (let i = 0; i < 9; i++) {
      const y = 36 + i * 16; const x = 100 + (i % 2 ? 14 : -14) * (i > 0 ? 1 : 0);
      out.push(<path key={`p${i}`} d={`M100,${y + 6} L${x},${y}`} className="zk-fino" />);
      out.push(flor(x, y, 9 - i * 0.4, 6, { tinte: 'blanco', forma: 'punta', giro: i * 11, centro: 0.15, key: `f${i}` }));
      for (let k = 0; k < 6; k++) { const g = rad(i * 11 + k * 60); out.push(<path key={`v${i}${k}`} d={`M${x},${y} l${f(Math.cos(g) * 7)},${f(Math.sin(g) * 7)}`} className="zk-purpuraTrazo zk-fino" />); }
    }
    return out;
  },
  amaranto: () => {
    const out = [tallo('M100,252 L100,60', 't', true)];
    out.push(hoja(100, 210, 200, 54, 18, { key: 'h1' }), hoja(100, 180, -20, 50, 16, { key: 'h2' }), hoja(100, 140, 195, 40, 13, { key: 'h3' }));
    [[100, 60, 20, 150], [100, 70, -26, 120], [100, 80, 36, 104], [100, 66, -6, 170]].forEach(([x, y, dx, l], k) => {
      for (let t = 0; t < 1; t += 0.045) {
        const px = x + dx * Math.sin(t * 1.4) + t * dx * 0.4; const py = y + t * l * 0.5;
        out.push(<circle key={`c${k}${t}`} cx={f(px)} cy={f(py)} r={f(4.2 - t * 2)} className="zk-tinte zk-rojo" />, <circle key={`d${k}${t}`} cx={f(px)} cy={f(py)} r={f(4.2 - t * 2)} className="zk-fino" />);
      }
    });
    return out;
  },
  roble: () => {
    const out = [tallo('M40,240 C70,200 90,170 110,120', 't', true)];
    const hojaRoble = 'M0,0 C6,-8 10,-6 12,-14 C16,-8 22,-10 24,-18 C28,-10 34,-12 38,-20 C42,-10 48,-12 56,-14 C52,-6 56,-2 64,0 C56,2 52,6 56,14 C48,12 42,10 38,20 C34,12 28,10 24,18 C22,10 16,8 12,14 C10,6 6,8 0,0 Z';
    [[110, 120, -60, 1.5], [90, 168, -150, 1.2], [76, 194, -20, 1.1]].forEach(([x, y, g, s], i) => out.push(<g key={`h${i}`} transform={`translate(${x} ${y}) rotate(${g}) scale(${s})`}><path d={hojaRoble} className="zk-tinte zk-verde" /><path d={hojaRoble} /><path d="M0,0 L60,0 M14,0 l4,-8 M26,0 l4,-10 M40,0 l4,-10 M14,0 l4,8 M26,0 l4,10 M40,0 l4,10" className="zk-fino" /></g>));
    [[130, 200], [152, 214]].forEach(([x, y], i) => out.push(<path key={`pe${i}`} d={`M110,180 Q${x - 10},${y - 30} ${x},${y - 12}`} className="zk-fino" />, <ellipse key={`b${i}`} cx={x} cy={y} rx="9" ry="13" className="zk-tinte zk-ocre" />, <ellipse key={`c${i}`} cx={x} cy={y} rx="9" ry="13" />, <path key={`k${i}`} d={`M${x - 11},${y - 6} Q${x},${y - 20} ${x + 11},${y - 6} Q${x},${y - 1} ${x - 11},${y - 6} Z`} className="zk-tinte zk-marron" />, <path key={`l${i}`} d={`M${x - 11},${y - 6} Q${x},${y - 20} ${x + 11},${y - 6} Q${x},${y - 1} ${x - 11},${y - 6} Z M${x - 6},${y - 10} l12,0 M${x - 8},${y - 7} l16,0`} className="zk-fino" />));
    return out;
  },
  laurel: () => {
    const out = [tallo('M30,240 C70,190 120,130 170,40', 't', true)];
    for (let i = 0; i < 8; i++) { const [x, y] = enCurva(30, 240, 110, 150, 170, 40, 0.1 + i * 0.11); out.push(hoja(x, y, -60 + (i % 2 ? 60 : -60), 44 - i * 2, 10, { venas: 3, key: `h${i}` })); }
    out.push(baya(118, 150, 5, { key: 'b1' }), baya(126, 156, 4.4, { key: 'b2' }));
    return out;
  },
  cala: () => {
    const out = [tallo('M100,252 C100,210 98,170 100,128', 't', true), tallo('M110,252 C130,220 140,200 150,180', 't2')];
    const hojaFlecha = 'M0,0 C-26,-10 -34,-44 -6,-70 C10,-50 30,-30 22,0 C14,-6 6,-6 0,0 Z';
    out.push(<g key="hoja" transform="translate(150 182) rotate(20)"><path d={hojaFlecha} className="zk-tinte zk-verde" /><path d={hojaFlecha} /><path d="M8,-4 Q2,-36 -6,-66" className="zk-fino" /></g>);
    const espata = 'M100,128 C70,110 62,70 74,40 C90,36 124,44 134,26 C130,60 128,104 100,128 Z';
    out.push(<path key="e" d={espata} className="zk-tinte zk-blanco" />, <path key="e2" d={espata} />, <path key="e3" d="M100,128 C96,100 100,80 110,60" className="zk-fino" />);
    out.push(<path key="sp" d="M100,120 C98,100 100,78 104,62 C108,64 110,70 108,80 C106,96 104,110 100,120 Z" className="zk-tinte zk-ocre" />, <path key="sp2" d="M100,120 C98,100 100,78 104,62 C108,64 110,70 108,80 C106,96 104,110 100,120 Z" />);
    return out;
  },
  semilla: () => {
    const out = [<path key="suelo" d="M10,190 C60,182 140,196 190,186 L190,256 L10,256 Z" className="zk-tinte zk-marron" />, <path key="suelo2" d="M10,190 C60,182 140,196 190,186" />];
    for (let i = 0; i < 18; i++) out.push(<circle key={`g${i}`} cx={20 + ((i * 53) % 160)} cy={204 + ((i * 17) % 44)} r="1.4" className="zk-lleno" />);
    const sem = 'M100,226 C80,226 76,206 86,196 C96,188 116,192 116,208 C116,220 110,226 100,226 Z';
    out.push(<path key="s" d={sem} className="zk-tinte zk-ocre" />, <path key="s2" d={sem} />, <path key="s3" d="M90,204 q10,6 20,0" className="zk-fino" />);
    out.push(<path key="raiz" d="M98,226 q-4,14 2,24 M100,236 q8,6 12,14 M99,240 q-8,4 -12,10" className="zk-fino" />);
    out.push(tallo('M104,194 C106,160 98,130 102,100', 'brote'));
    out.push(hoja(102, 104, -150, 34, 12, { venas: 2, key: 'c1' }), hoja(102, 104, -30, 34, 12, { venas: 2, key: 'c2' }));
    return out;
  },
  zuzon: () => {
    const out = [tallo('M100,252 C98,200 104,150 100,90', 't', true), tallo('M101,140 C120,120 130,100 136,80', 't2'), tallo('M100,120 C82,100 74,84 70,66', 't3')];
    [[100, 220, 200], [100, 196, -20], [100, 170, 195], [101, 150, -15]].forEach(([x, y, g], i) => out.push(hoja(x, y, g, 42 - i * 4, 9, { dientes: 10, venas: 2, key: `h${i}` })));
    // cabezuelas cilíndricas amarillas y vilanos que vuelan
    [[100, 86], [136, 76], [70, 62]].forEach(([x, y], i) => out.push(<path key={`c${i}`} d={`M${x - 5},${y + 8} L${x - 4},${y - 6} L${x + 4},${y - 6} L${x + 5},${y + 8} Z`} className="zk-tinte zk-amarillo" />, <path key={`d${i}`} d={`M${x - 5},${y + 8} L${x - 4},${y - 6} L${x + 4},${y - 6} L${x + 5},${y + 8} Z M${x - 4},${y} l8,0`} />));
    [[120, 40, 10], [156, 26, 8], [60, 30, 9], [176, 54, 6]].forEach(([x, y, r], i) => {
      const rayos = []; for (let k = 0; k < 14; k++) { const g = rad(k * (360 / 14)); rayos.push(`M${x},${y} l${f(Math.cos(g) * r)},${f(Math.sin(g) * r)}`); }
      out.push(<path key={`v${i}`} d={rayos.join(' ')} className="zk-fino" />, <path key={`w${i}`} d={`M${x},${y} l0,${r + 8}`} className="zk-fino" />, <circle key={`x${i}`} cx={x} cy={y + r + 9} r="1.6" className="zk-lleno" />);
    });
    return out;
  },
  zulla: () => {
    const out = [tallo('M100,252 C100,200 96,150 100,60', 't', true)];
    // hoja compuesta de folíolos ovalados
    [[100, 210, -160], [100, 176, -20]].forEach(([x, y, g], i) => {
      out.push(<path key={`ej${i}`} d={`M${x},${y} l${f(Math.cos(rad(g)) * 66)},${f(Math.sin(rad(g)) * 66)}`} className="zk-fino" />);
      for (let t = 0.2; t <= 1.01; t += 0.2) { const px = x + Math.cos(rad(g)) * 66 * t; const py = y + Math.sin(rad(g)) * 66 * t; out.push(hoja(px, py, g - 70, 14, 6, { venas: 0, key: `a${i}${t}` }), hoja(px, py, g + 70, 14, 6, { venas: 0, key: `b${i}${t}` })); }
    });
    // espiga de flores rojas de quilla
    for (let i = 0; i < 12; i++) {
      const g = rad(i * 30); const r = 14 + (i % 3) * 4; const x = 100 + Math.cos(g) * r; const y = 66 + Math.sin(g) * r * 0.8 - i * 0.6;
      const d = `M${f(x)},${f(y)} c-6,-2 -8,-10 -2,-12 c6,0 8,8 2,12 Z`;
      out.push(<path key={`p${i}`} d={d} className="zk-tinte zk-rojo" />, <path key={`q${i}`} d={d} />);
    }
    return out;
  },
  zamia: () => {
    const out = [<path key="tronco" d="M86,252 C84,220 86,200 90,186 L110,186 C114,200 116,220 114,252 Z" className="zk-tinte zk-marron" />, <path key="tronco2" d="M86,252 C84,220 86,200 90,186 L110,186 C114,200 116,220 114,252 Z" />];
    for (let y = 196; y < 250; y += 9) out.push(<path key={`r${y}`} d={`M88,${y} q12,5 24,0`} className="zk-fino" />);
    [[-150, 92], [-120, 108], [-85, 118], [-55, 108], [-28, 90]].forEach(([g, l], i) => {
      const x2 = 100 + Math.cos(rad(g)) * l; const y2 = 186 + Math.sin(rad(g)) * l;
      const cx = 100 + Math.cos(rad(g + (g < -90 ? 20 : -20))) * l * 0.6; const cy = 186 + Math.sin(rad(g)) * l * 0.4 - 30;
      out.push(<path key={`f${i}`} d={`M100,186 Q${f(cx)},${f(cy)} ${f(x2)},${f(y2)}`} />);
      for (let t = 0.15; t < 0.98; t += 0.09) {
        const [px, py] = enCurva(100, 186, cx, cy, x2, y2, t);
        out.push(<path key={`l${i}${t}`} d={`M${f(px)},${f(py)} l${f(-9 + t * 3)},${f(-6)} M${f(px)},${f(py)} l${f(9 - t * 3)},${f(-6)}`} className="zk-verdeTrazo" />);
      }
    });
    out.push(<ellipse key="cono" cx="100" cy="176" rx="10" ry="16" className="zk-tinte zk-ocre" />, <ellipse key="cono2" cx="100" cy="176" rx="10" ry="16" />, <path key="cono3" d="M91,170 l18,0 M90,178 l20,0 M92,186 l16,0 M94,164 l12,0" className="zk-fino" />);
    return out;
  },
};

export const PLANTAS_IDS = Object.keys(PLANTAS);

export function DefsBoceto() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <filter id="zk-pluma" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="ruido" />
          <feDisplacementMap in="SourceGraphic" in2="ruido" scale="2.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="zk-aguada" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="3" result="r" />
          <feDisplacementMap in="SourceGraphic" in2="r" scale="5" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation="0.6" />
        </filter>
      </defs>
    </svg>
  );
}

// Los trazos de cada planta se calculan una sola vez
const CACHE = new Map();
const trazosDe = (id) => { if (!CACHE.has(id)) CACHE.set(id, PLANTAS[id]()); return CACHE.get(id); };

/** Boceto de una planta (200 × 260). titulo: texto para lectores de pantalla.
 *  grande: con temblor de pluma y aguada corrida (filtros SVG, caros). Los chicos (índice, línea del tiempo, tarjetas)
 *  van sin filtros: así la página no se pone lenta en el celular */
export const Planta = memo(function Planta({ id, titulo, className = '', grande = false }) {
  if (!PLANTAS[id]) return null;
  const trazos = trazosDe(id);
  return (
    <svg viewBox="0 0 200 260" className={`zk-planta ${className}`} role={titulo ? 'img' : undefined} aria-label={titulo || undefined} aria-hidden={titulo ? undefined : 'true'}>
      {/* la aguada (color) va debajo; la tinta encima, y un segundo trazo fino corrido que da el aire de boceto */}
      <g className="zk-capa-aguada" filter={grande ? 'url(#zk-aguada)' : undefined}>{trazos}</g>
      <g className="zk-capa-tinta" filter={grande ? 'url(#zk-pluma)' : undefined}>{trazos}</g>
      <g className="zk-capa-repaso" transform="translate(0.8 0.6)">{trazos}</g>
    </svg>
  );
});

// ---------- florituras ----------
const ESPIRAL = 'M0,0 C10,-14 30,-14 34,0 C37,10 26,16 20,9 C16,4 21,-1 25,2';
export const Floritura = memo(function Floritura({ variante = 'divisor', className = '' }) {
  if (variante === 'esquina') {
    return (
      <svg viewBox="0 0 120 120" className={`zk-flor zk-flor-esquina ${className}`} aria-hidden="true">
        <g>
          <path d="M6,114 C6,60 30,30 64,20 C84,14 100,10 114,6" />
          <path d="M14,114 C16,74 34,48 60,36" className="zk-fino" />
          <g transform="translate(64 20) rotate(-20)"><path d={ESPIRAL} /></g>
          <g transform="translate(28 64) rotate(-70)"><path d={ESPIRAL} /></g>
          {hoja(40, 44, -40, 22, 6, { venas: 1, key: 'a' })}
          {hoja(86, 14, -10, 20, 5, { venas: 1, key: 'b' })}
          {hoja(10, 90, -80, 20, 5, { venas: 1, key: 'c' })}
          <circle cx="6" cy="114" r="3" className="zk-lleno" />
        </g>
      </svg>
    );
  }
  // divisor: tallo horizontal con espirales, hojas y una flor central
  return (
    <svg viewBox="0 0 400 48" className={`zk-flor zk-flor-divisor ${className}`} aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <g>
        <path d="M20,24 C80,10 140,38 200,24 C260,10 320,38 380,24" />
        <path d="M60,24 C100,20 140,30 176,24" className="zk-fino" />
        <path d="M224,24 C260,18 300,30 340,24" className="zk-fino" />
        <g transform="translate(120 22) rotate(180) scale(0.7)"><path d={ESPIRAL} /></g>
        <g transform="translate(280 26) scale(0.7)"><path d={ESPIRAL} /></g>
        {hoja(160, 26, -150, 22, 6, { venas: 1, key: 'a' })}
        {hoja(240, 22, -30, 22, 6, { venas: 1, key: 'b' })}
        {hoja(70, 22, -160, 16, 4, { venas: 0, key: 'c' })}
        {hoja(330, 26, -20, 16, 4, { venas: 0, key: 'd' })}
        {flor(200, 24, 9, 5, { tinte: 'purpura', key: 'f' })}
        <circle cx="20" cy="24" r="2.5" className="zk-lleno" />
        <circle cx="380" cy="24" r="2.5" className="zk-lleno" />
      </g>
    </svg>
  );
});

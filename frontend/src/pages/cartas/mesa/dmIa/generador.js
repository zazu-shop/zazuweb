// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\dmIa\generador.js
// Generador de mapas de la mesa (sin IA): con un tipo de lugar y una semilla arma un nivel del mapa táctico
// distinto cada vez, con las piezas de siempre (salas, puertas, muebles, árboles…). La misma semilla da el
// mismo mapa: para retomar una campaña basta guardar el tipo y la semilla.
// Cada lugar del mapa tiene nombre («Sala 2 · Biblioteca», «Plaza»): así el DM IA sabe dónde está cada uno.
// Reglas de calidad: todo el suelo queda conectado con la entrada, hay espacio para pelear y nada encerrado.
import { nivelVacio, sala, pintar, ponerObjeto, celda, esPuerta, PISABLE, OBJETOS } from '../reglasTablero';

export const TIPOS_LUGAR = {
  aldea: { nombre: 'Aldea', ambiente: 'jardin', w: 40, h: 28 },
  taberna: { nombre: 'Taberna', ambiente: 'taberna', w: 26, h: 18 },
  mazmorra: { nombre: 'Mazmorra', ambiente: 'cripta', w: 40, h: 28 },
  castillo: { nombre: 'Castillo', ambiente: 'castillo', w: 40, h: 28 },
  cripta: { nombre: 'Cripta', ambiente: 'cripta', w: 36, h: 26 },
  cueva: { nombre: 'Cueva', ambiente: 'cueva', w: 40, h: 28 },
  bosque: { nombre: 'Bosque', ambiente: 'bosque', w: 40, h: 28 },
};
// Lo que el DM puede escribir en @escena tipo=… y el mapa más parecido que se sabe generar
const ALIAS = { pueblo: 'aldea', villa: 'aldea', ciudad: 'aldea', mercado: 'aldea', granja: 'aldea', puerto: 'aldea', campamento: 'bosque',
  posada: 'taberna', mesón: 'taberna', meson: 'taberna', bar: 'taberna', tienda: 'taberna', casa: 'taberna',
  fortaleza: 'castillo', torre: 'castillo', palacio: 'castillo', templo: 'castillo', iglesia: 'castillo', mansion: 'castillo', monasterio: 'castillo',
  calabozo: 'mazmorra', ruinas: 'mazmorra', guarida: 'mazmorra', sotano: 'mazmorra', alcantarilla: 'mazmorra', cloacas: 'mazmorra',
  catacumbas: 'cripta', tumba: 'cripta', mausoleo: 'cripta', cementerio: 'cripta', osario: 'cripta',
  caverna: 'cueva', mina: 'cueva', gruta: 'cueva', tunel: 'cueva', subterraneo: 'cueva',
  camino: 'bosque', claro: 'bosque', selva: 'bosque', pantano: 'bosque', montana: 'bosque', colina: 'bosque', rio: 'bosque', campo: 'bosque', pradera: 'bosque' };
const sinTildes = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export const tipoDeLugar = (t) => { const q = sinTildes(t); return TIPOS_LUGAR[q] ? q : ALIAS[q] || Object.keys(TIPOS_LUGAR).find((k) => q.includes(k)) || Object.entries(ALIAS).find(([a]) => q.includes(a))?.[1] || 'mazmorra'; };

// Azar con semilla (mulberry32)
export function azarDe(semilla) {
  let a = (Number(semilla) >>> 0) || 1;
  const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { r, int: (a0, b0) => a0 + Math.floor(r() * (b0 - a0 + 1)), de: (l) => l[Math.floor(r() * l.length)], si: (p) => r() < p };
}
export const nuevaSemilla = () => Math.floor(Math.random() * 1e9) + 1;

// ---------- Utilidades sobre el nivel
const suelo = (c) => PISABLE.has(c) || esPuerta(c);
function libreParaObjeto(nv, k, x, y) {
  const d = OBJETOS[k]; if (!d) return false;
  for (let yy = y; yy < y + d.h; yy++) for (let xx = x; xx < x + d.w; xx++) {
    if (celda(nv, xx, yy) !== '.') return false;
    if (nv.obj.some((o) => xx >= o.x && xx < o.x + o.w && yy >= o.y && yy < o.y + o.h)) return false;
    // nunca delante de una puerta
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => esPuerta(celda(nv, xx + dx, yy + dy)))) return false;
  }
  return true;
}
/** Pone objetos al azar dentro de un rectángulo (contra los muros si estorban) */
function amueblar(nv, A, rect, lista, n, { contraMuro = true } = {}) {
  let out = nv; let puestos = 0;
  for (let i = 0; i < n * 30 && puestos < n; i++) {
    const k = A.de(lista); const d = OBJETOS[k]; if (!d) continue;
    const x = A.int(rect.x + 1, rect.x + rect.w - 1 - d.w); const y = A.int(rect.y + 1, rect.y + rect.h - 1 - d.h);
    if (x < 0 || y < 0 || !libreParaObjeto(out, k, x, y)) continue;
    if (contraMuro && d.paso === 'bloquea') {
      const toca = (xx, yy) => celda(out, xx, yy) === '#';
      let junto = false;
      for (let yy = y; yy < y + d.h; yy++) for (let xx = x; xx < x + d.w; xx++) if (toca(xx - 1, yy) || toca(xx + 1, yy) || toca(xx, yy - 1) || toca(xx, yy + 1)) junto = true;
      if (!junto) continue;
    }
    const antes = out.obj.length; out = ponerObjeto(out, k, x, y);
    if (out.obj.length > antes && conectado(out)) puestos++; else out = { ...out, obj: out.obj.filter((o) => !(o.k === k && o.x === x && o.y === y)) };
  }
  return out;
}
const bloqueado = (nv, x, y) => nv.obj.some((o) => OBJETOS[o.k]?.paso === 'bloquea' && x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h);
/** Casillas de suelo alcanzables desde la entrada (o desde la primera casilla de suelo) */
export function alcanzables(nv, desde = nv.entrada) {
  const ini = desde || (() => { for (let y = 0; y < nv.h; y++) for (let x = 0; x < nv.w; x++) if (suelo(celda(nv, x, y))) return { x, y }; return null; })();
  const vistos = new Set(); if (!ini) return vistos;
  const cola = [[ini.x, ini.y]];
  while (cola.length) {
    const [x, y] = cola.pop(); const k = `${x},${y}`;
    if (vistos.has(k) || !suelo(celda(nv, x, y)) || bloqueado(nv, x, y)) continue;
    vistos.add(k);
    cola.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  return vistos;
}
function conectado(nv) {
  let total = 0; for (let y = 0; y < nv.h; y++) for (let x = 0; x < nv.w; x++) if (suelo(celda(nv, x, y)) && !bloqueado(nv, x, y)) total++;
  return alcanzables(nv).size === total;
}

// ---------- Salas unidas por pasillos (mazmorra, castillo, cripta)
const ROLES_SALA = {
  mazmorra: [['Almacén', ['barril', 'cajas', 'sacos', 'barril']], ['Celdas', ['grilletes', 'camastro', 'jaula']], ['Guardia', ['mesa', 'silla', 'armero', 'antorcha']], ['Altar oscuro', ['altar', 'brasero', 'huesos', 'sangre']], ['Biblioteca', ['estante', 'atril', 'escritorio']], ['Tesoro', ['cofre', 'cofre', 'estatua']], ['Laboratorio', ['alquimia', 'caldero', 'estante']]],
  castillo: [['Salón', ['banquete', 'silla', 'chimenea', 'estandarte']], ['Trono', ['trono', 'alfombra', 'estandarte', 'armadura']], ['Dormitorio', ['camadoble', 'ropero', 'alfombra']], ['Cocina', ['fogon', 'mesa', 'barril', 'cajas']], ['Armería', ['armero', 'armadura', 'cofre']], ['Biblioteca', ['estante', 'escritorio', 'atril']], ['Capilla', ['altar', 'banco', 'columna']]],
  cripta: [['Osario', ['huesos', 'calavera', 'lapida']], ['Sarcófagos', ['sarcofago', 'sarcofago', 'columna']], ['Capilla', ['altar', 'brasero', 'estatua']], ['Tumba', ['ataud', 'ataud', 'vela']], ['Galería', ['columna', 'estatua', 'telarana']]],
};
function generarSalas(tipo, A, W, H) {
  let nv = { ...nivelVacio(TIPOS_LUGAR[tipo].nombre, W, H) };
  const salas = [];
  // Partición en hojas y una sala dentro de cada una
  const hojas = [];
  const partir = (x, y, w, h, prof) => {
    if (prof > 3 || (w < 16 && h < 14)) { hojas.push({ x, y, w, h }); return; }
    const vertical = w / h > 1.15 ? true : h / w > 1.15 ? false : A.si(0.5);
    if (vertical && w >= 16) { const c = A.int(Math.floor(w * 0.38), Math.floor(w * 0.62)); partir(x, y, c, h, prof + 1); partir(x + c, y, w - c, h, prof + 1); }
    else if (!vertical && h >= 14) { const c = A.int(Math.floor(h * 0.38), Math.floor(h * 0.62)); partir(x, y, w, c, prof + 1); partir(x, y + c, w, h - c, prof + 1); }
    else hojas.push({ x, y, w, h });
  };
  partir(0, 0, W, H, 0);
  for (const h of hojas) {
    const w = A.int(Math.min(7, h.w - 2), Math.max(7, h.w - 2)); const hh = A.int(Math.min(6, h.h - 2), Math.max(6, h.h - 2));
    if (w < 6 || hh < 5) continue;
    const x = h.x + A.int(1, Math.max(1, h.w - w - 1)); const y = h.y + A.int(1, Math.max(1, h.h - hh - 1));
    salas.push({ x, y, w, h: hh });
    nv = sala(nv, x, y, w, hh);
  }
  // Pasillos en L entre salas seguidas (y uno extra para que haya un círculo)
  const centro = (s) => ({ x: s.x + Math.floor(s.w / 2), y: s.y + Math.floor(s.h / 2) });
  const orden = salas.map((s, i) => ({ s, i, c: centro(s) })).sort((a, b) => a.c.x + a.c.y * 0.5 - (b.c.x + b.c.y * 0.5));
  const unir = (a, b) => {
    const pa = centro(a); const pb = centro(b);
    const celdasPas = [];
    const horizontalPrimero = A.si(0.5);
    const tramo = (x0, y0, x1, y1) => { const dx = Math.sign(x1 - x0); const dy = Math.sign(y1 - y0); let x = x0; let y = y0; celdasPas.push([x, y]); while (x !== x1 || y !== y1) { if (x !== x1) x += dx; else y += dy; celdasPas.push([x, y]); } };
    if (horizontalPrimero) { tramo(pa.x, pa.y, pb.x, pa.y); tramo(pb.x, pa.y, pb.x, pb.y); } else { tramo(pa.x, pa.y, pa.x, pb.y); tramo(pa.x, pb.y, pb.x, pb.y); }
    const filas = [...nv.filas];
    for (const [x, y] of celdasPas) {
      const c = celda(nv, x, y);
      const ch = c === '#' ? 'D' : c === ' ' ? '.' : c;
      filas[y] = filas[y].slice(0, x) + ch + filas[y].slice(x + 1);
      // muros a los lados del pasillo, donde no hay nada
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const xx = x + dx; const yy = y + dy;
        if (yy >= 0 && yy < H && xx >= 0 && xx < W && filas[yy][xx] === ' ') filas[yy] = filas[yy].slice(0, xx) + '#' + filas[yy].slice(xx + 1);
      }
    }
    nv = { ...nv, filas };
  };
  for (let i = 1; i < orden.length; i++) unir(orden[i - 1].s, orden[i].s);
  if (orden.length > 3) unir(orden[0].s, orden[Math.floor(orden.length / 2) + 1].s);
  // Puertas de más seguidas (dos en fila en el muro) se dejan en una: la de al lado vuelve a suelo
  const filas = [...nv.filas];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (filas[y][x] === 'D' && ((x > 0 && filas[y][x - 1] === 'D') || (y > 0 && filas[y - 1][x] === 'D'))) filas[y] = filas[y].slice(0, x) + '.' + filas[y].slice(x + 1);
  // Una puerta debe tener muro a ambos lados (en una línea): si no, es suelo
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) if (filas[y][x] === 'D') {
    const muroH = filas[y][x - 1] === '#' && filas[y][x + 1] === '#';
    const muroV = filas[y - 1][x] === '#' && filas[y + 1][x] === '#';
    if (!muroH && !muroV) filas[y] = filas[y].slice(0, x) + '.' + filas[y].slice(x + 1);
  }
  nv = { ...nv, filas };
  // Roles y muebles
  const roles = [...ROLES_SALA[tipo]];
  const lugares = [];
  orden.forEach(({ s }, i) => {
    const [nombre, muebles] = i === 0 ? ['Entrada', tipo === 'castillo' ? ['estandarte', 'antorcha', 'armadura'] : ['antorcha', 'escombros', 'barril']] : roles.splice(A.int(0, roles.length - 1), 1)[0] || A.de(ROLES_SALA[tipo]);
    lugares.push({ id: `l${i + 1}`, nombre: `${i === 0 ? '' : `Sala ${i + 1} · `}${nombre}`, x: s.x, y: s.y, w: s.w, h: s.h });
    nv = amueblar(nv, A, s, muebles, Math.max(2, Math.round((s.w * s.h) / 22)));
  });
  const e = orden[0].s;
  return { nv, lugares, entrada: { x: e.x + Math.floor(e.w / 2), y: e.y + Math.floor(e.h / 2) } };
}

// ---------- Cueva (autómata celular)
function generarCueva(A, W, H) {
  let g = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (x === 0 || y === 0 || x === W - 1 || y === H - 1 ? 1 : A.si(0.45) ? 1 : 0)));
  for (let it = 0; it < 5; it++) {
    g = g.map((fila, y) => fila.map((_, x) => {
      if (x === 0 || y === 0 || x === W - 1 || y === H - 1) return 1;
      let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && g[y + dy][x + dx]) n++;
      return n >= 5 ? 1 : n <= 3 ? 0 : g[y][x];
    }));
  }
  let nv = { ...nivelVacio('Cueva', W, H), filas: g.map((f) => f.map((v) => (v ? '#' : '.')).join('')) };
  // Solo la región más grande: el resto vuelve a roca
  let mejor = new Set();
  const vistos = new Set();
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (celda(nv, x, y) === '.' && !vistos.has(`${x},${y}`)) { const r = alcanzables(nv, { x, y }); r.forEach((k) => vistos.add(k)); if (r.size > mejor.size) mejor = r; }
  nv = { ...nv, filas: nv.filas.map((f, y) => [...f].map((c, x) => (c === '.' && !mejor.has(`${x},${y}`) ? '#' : c)).join('')) };
  // Paredes que no tocan suelo quedan vacías (se ven como roca de fondo)
  nv = { ...nv, filas: nv.filas.map((f, y) => [...f].map((c, x) => (c === '#' && ![[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([dx, dy]) => celda(nv, x + dx, y + dy) === '.') ? ' ' : c)).join('')) };
  const celdas = [...mejor].map((k) => k.split(',').map(Number));
  celdas.sort((a, b) => a[0] - b[0]);
  const entrada = { x: celdas[0][0], y: celdas[0][1] };
  // Charcos
  const charcos = celdas.filter(() => A.si(0.03)).flatMap(([x, y]) => [[x, y], [x + 1, y], [x, y + 1]]).filter(([x, y]) => celda(nv, x, y) === '.' && Math.abs(x - entrada.x) + Math.abs(y - entrada.y) > 4);
  nv = pintar(nv, charcos, ',');
  // Tres zonas de oeste a este
  const tercio = Math.ceil(W / 3);
  const lugares = [['Boca de la cueva', 0], ['Galería', tercio], ['Fondo de la cueva', tercio * 2]].map(([nombre, x], i) => ({ id: `l${i + 1}`, nombre, x, y: 0, w: tercio, h: H }));
  lugares.forEach((l, i) => { nv = amueblar(nv, A, { ...l, x: l.x, w: l.w }, i === 2 ? ['hongos', 'huesos', 'cofre', 'roca'] : ['roca', 'hongos', 'huesos', 'telarana'], 5, { contraMuro: false }); });
  return { nv, lugares, entrada };
}

// Una casa sobre terreno abierto: muro en todo el borde (sala() no pinta muro sobre suelo)
function casa(nv, x0, y0, w, h) {
  const borde = []; const dentro = [];
  for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) (x === x0 || y === y0 || x === x0 + w - 1 || y === y0 + h - 1 ? borde : dentro).push([x, y]);
  return pintar(pintar(nv, borde, '#'), dentro, '.');
}

// ---------- Aldea
function generarAldea(A, W, H) {
  let nv = { ...nivelVacio('Aldea', W, H), filas: Array.from({ length: H }, () => '.'.repeat(W)) };
  const px = Math.floor(W / 2) - 5; const py = Math.floor(H / 2) - 4;
  const lugares = [{ id: 'l1', nombre: 'Plaza', x: px, y: py, w: 10, h: 8 }];
  nv = ponerObjeto(nv, A.si(0.5) ? 'pozo' : 'fuente', px + 4, py + 3);
  nv = amueblar(nv, A, { x: px, y: py, w: 10, h: 8 }, ['puesto', 'carreta', 'barril', 'farol', 'cajas'], 4, { contraMuro: false });
  const nombres = ['Herrería', 'Casa del alcalde', 'Granero', 'Casa', 'Casa', 'Templo', 'Tienda', 'Casa'];
  const huecos = [[2, 2], [px + 1, 1], [W - 10, 2], [2, H - 8], [px + 1, H - 7], [W - 10, H - 8], [2, py], [W - 10, py]];
  let n = 1;
  for (const [hx, hy] of huecos) {
    const w = A.int(6, 8); const h = A.int(5, 6);
    if (hx + w >= W || hy + h >= H) continue;
    nv = casa(nv, hx, hy, w, h);
    // puerta hacia la plaza
    const cx = hx + Math.floor(w / 2); const cy = hy + Math.floor(h / 2);
    const haciaAbajo = cy < py; const haciaArriba = cy > py + 8;
    const [dx, dy] = haciaAbajo ? [cx, hy + h - 1] : haciaArriba ? [cx, hy] : [hx < px ? hx + w - 1 : hx, cy];
    nv = pintar(nv, [[dx, dy]], 'D');
    const nombre = nombres[(n - 1) % nombres.length];
    const muebles = nombre === 'Herrería' ? ['yunque', 'armero', 'barril'] : nombre === 'Templo' ? ['altar', 'banco', 'vela'] : nombre === 'Granero' ? ['heno', 'heno', 'barril'] : nombre === 'Tienda' ? ['estante', 'mesa', 'cofre'] : ['cama', 'mesa', 'silla', 'chimenea', 'barril'];
    nv = amueblar(nv, A, { x: hx, y: hy, w, h }, muebles, 3);
    n++;
    lugares.push({ id: `l${n}`, nombre, x: hx, y: hy, w, h });
  }
  // Árboles y arbustos en las afueras (lejos de la plaza y de las puertas)
  for (let i = 0; i < 40; i++) {
    const k = A.de(['arbol', 'arbusto', 'arbusto', 'roca', 'heno']);
    const x = A.int(0, W - 2); const y = A.int(0, H - 2);
    if (x > px - 3 && x < px + 13 && y > py - 3 && y < py + 11) continue;
    if (libreParaObjeto(nv, k, x, y)) { const prev = nv; nv = ponerObjeto(nv, k, x, y); if (!conectado(nv)) nv = prev; }
  }
  return { nv, lugares, entrada: { x: Math.floor(W / 2), y: H - 1 } };
}

// ---------- Bosque
function generarBosque(A, W, H) {
  let nv = { ...nivelVacio('Bosque', W, H), filas: Array.from({ length: H }, () => '.'.repeat(W)) };
  const claro = { x: A.int(10, W - 20), y: A.int(6, H - 14), w: 10, h: 8 };
  const lugares = [{ id: 'l1', nombre: 'Sendero', x: 0, y: Math.floor(H / 2) - 2, w: W, h: 5 }, { id: 'l2', nombre: 'Claro', ...claro }];
  if (A.si(0.6)) { const x = A.int(2, W - 8); const rio = []; for (let y = 0; y < H; y++) { const xx = x + Math.round(Math.sin(y / 3) * 2); rio.push([xx, y], [xx + 1, y]); } nv = pintar(nv, rio, ','); lugares.push({ id: 'l3', nombre: 'Arroyo', x: x - 2, y: 0, w: 6, h: H }); }
  nv = ponerObjeto(nv, 'fogata', claro.x + 4, claro.y + 3);
  nv = amueblar(nv, A, claro, ['tienda', 'tronco', 'roca', 'sacos'], 3, { contraMuro: false });
  for (let i = 0; i < 90; i++) {
    const k = A.de(['arbol', 'arbol', 'arbol', 'arbusto', 'roca', 'tronco']);
    const x = A.int(0, W - 2); const y = A.int(0, H - 2);
    if (y >= Math.floor(H / 2) - 2 && y <= Math.floor(H / 2) + 2) continue;
    if (x >= claro.x - 1 && x <= claro.x + claro.w && y >= claro.y - 1 && y <= claro.y + claro.h) continue;
    if (libreParaObjeto(nv, k, x, y)) { const prev = nv; nv = ponerObjeto(nv, k, x, y); if (!conectado(nv)) nv = prev; }
  }
  return { nv, lugares, entrada: { x: 0, y: Math.floor(H / 2) } };
}

// ---------- Taberna
function generarTaberna(A, W, H) {
  let nv = nivelVacio('Taberna', W, H);
  nv = sala(nv, 1, 1, W - 2, H - 2);
  // La cocina a un lado o al otro, de tamaño variable; a veces un reservado en la esquina de abajo
  const izq = A.si(0.5);
  const cw = A.int(6, 8); const ch = A.int(6, 8);
  const cocina = { x: izq ? 1 : W - 1 - cw, y: 1, w: cw, h: ch };
  nv = casa(nv, cocina.x, cocina.y, cocina.w, cocina.h);
  nv = pintar(nv, [[izq ? cocina.x + cw - 1 : cocina.x, cocina.y + A.int(2, ch - 3)]], 'D');
  const lugares = [{ id: 'l2', nombre: 'Cocina', ...cocina }];
  let reservado = null;
  if (A.si(0.6)) {
    const rw = A.int(5, 7); const rh = A.int(5, 6);
    reservado = { x: izq ? W - 1 - rw : 1, y: H - 1 - rh, w: rw, h: rh };
    nv = casa(nv, reservado.x, reservado.y, rw, rh);
    nv = pintar(nv, [[reservado.x + Math.floor(rw / 2), reservado.y]], 'D');
    lugares.push({ id: 'l3', nombre: 'Reservado', ...reservado });
  }
  const puerta = A.int(Math.floor(W / 2) - 3, Math.floor(W / 2) + 3);
  nv = pintar(nv, [[puerta, H - 2]], 'D');
  const barX = izq ? cocina.x + cw + 1 : cocina.x - 3;
  nv = ponerObjeto(nv, 'bar', barX, A.int(2, 3));
  nv = ponerObjeto(nv, 'chimenea', izq ? W - 5 : 3, 1);
  const salon = { x: izq ? cocina.x + cw : 1, y: 1, w: W - 2 - cw, h: H - 2 };
  nv = amueblar(nv, A, salon, ['mesa', 'mesa', 'mesa', 'banco', 'silla', 'barril'], A.int(7, 11), { contraMuro: false });
  nv = amueblar(nv, A, cocina, ['fogon', 'barril', 'cajas', 'estante'], 3);
  if (reservado) nv = amueblar(nv, A, reservado, ['mesa', 'silla', 'silla', 'estante'], 2);
  return { nv, lugares: [{ id: 'l1', nombre: 'Salón', ...salon }, ...lugares], entrada: { x: puerta, y: H - 3 } };
}

/**
 * Genera un nivel del mapa táctico. tipo: aldea · taberna · mazmorra · castillo · cripta · cueva · bosque
 * Devuelve el nivel listo para estado.tactico.niveles, con nv.lugares, nv.entrada y nv.gen = { tipo, semilla }.
 */
export function generarLugar(tipo, semilla = nuevaSemilla(), { nombre = '' } = {}) {
  const t = tipoDeLugar(tipo);
  const def = TIPOS_LUGAR[t];
  for (let intento = 0; intento < 6; intento++) {
    const A = azarDe(semilla + intento * 7919);
    const g = t === 'cueva' ? generarCueva(A, def.w, def.h)
      : t === 'aldea' ? generarAldea(A, def.w, def.h)
        : t === 'bosque' ? generarBosque(A, def.w, def.h)
          : t === 'taberna' ? generarTaberna(A, def.w, def.h)
            : generarSalas(t, A, def.w, def.h);
    const nv = { ...g.nv, nombre: nombre || def.nombre, ambiente: def.ambiente, ...(t === 'aldea' || t === 'bosque' ? { zona: 'exterior' } : {}), lugares: g.lugares, entrada: g.entrada, gen: { tipo: t, semilla } };
    if (calidad(nv).ok) return nv;
  }
  const A = azarDe(semilla);
  const g = generarTaberna(A, 26, 18);
  return { ...g.nv, ambiente: 'taberna', lugares: g.lugares, entrada: g.entrada, gen: { tipo: 'taberna', semilla } };
}

/** Reglas de calidad: suelo conectado, suficiente espacio y la entrada sobre suelo */
export function calidad(nv) {
  let total = 0; for (let y = 0; y < nv.h; y++) for (let x = 0; x < nv.w; x++) if (suelo(celda(nv, x, y)) && !bloqueado(nv, x, y)) total++;
  const alc = alcanzables(nv).size;
  const enSuelo = !!nv.entrada && suelo(celda(nv, nv.entrada.x, nv.entrada.y));
  return { ok: enSuelo && total >= 120 && alc === total && (nv.lugares || []).length >= 2, total, alcanzables: alc };
}

/** En qué lugar con nombre cae una casilla */
export function lugarEn(nv, x, y) {
  const l = (nv?.lugares || []).filter((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h);
  return l.sort((a, b) => a.w * a.h - b.w * b.h)[0] || null;
}

/** Casillas libres cerca de un punto (para colocar a alguien) */
export function libresCerca(nv, x0, y0, n, ocupadas = new Set()) {
  const out = []; const vistos = new Set(); const cola = [[x0, y0]];
  while (cola.length && out.length < n) {
    const [x, y] = cola.shift(); const k = `${x},${y}`;
    if (vistos.has(k) || x < 0 || y < 0 || x >= nv.w || y >= nv.h) continue;
    vistos.add(k);
    const c = celda(nv, x, y);
    if (!suelo(c) && c !== ' ') continue;
    if (PISABLE.has(c) && !bloqueado(nv, x, y) && !nv.obj.some((o) => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h) && !ocupadas.has(k)) out.push({ x, y });
    cola.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  return out;
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\zonasExtra.js
// Más lugares listos para el DM: barcos (cubierta, bodega, abordaje), puerto, isla, cala, cueva marina, río con
// puente, pantano, oasis, volcán, laboratorio, guarida de araña, cementerio, campamento, claro feérico, pasillo de
// trampas, puente con faro, bastión, adarve, mansión (dos pisos), calabozo, puesto de la horda y santuario lunar. Se dibujan con un pequeño lienzo de casillas y se amueblan con los objetos del mapa.
// Mapas propios (no copiados de ningún libro).
import { ponerObjeto, OBJETOS } from './reglasTablero';

// ---------- Lienzo: una cuadrícula de caracteres (ver la leyenda en reglasTablero.js)
function lienzo(w, h, ch = ' ') {
  const g = Array.from({ length: h }, () => Array.from({ length: w }, () => ch));
  const dentro = (x, y) => y >= 0 && y < h && x >= 0 && x < w;
  const pon = (x, y, c) => { if (dentro(x, y)) g[y][x] = c; };
  const api = {
    g, w, h, pon,
    get: (x, y) => (dentro(x, y) ? g[y][x] : ' '),
    rect: (x0, y0, ww, hh, c) => { for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + ww; x++) pon(x, y, c); return api; },
    // Sala: muro en el borde y suelo dentro
    sala: (x0, y0, ww, hh, suelo = '.') => { api.rect(x0, y0, ww, hh, '#'); api.rect(x0 + 1, y0 + 1, ww - 2, hh - 2, suelo); return api; },
    elipse: (cx, cy, rx, ry, c, solo = null) => {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const d = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2;
        if (d <= 1 && (!solo || solo.includes(api.get(x, y)))) pon(x, y, c);
      }
      return api;
    },
    linea: (x0, y0, x1, y1, c, ancho = 1, solo = null) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      const ponSi = (x, y) => { if (!solo || solo.includes(api.get(x, y))) pon(x, y, c); };
      for (let i = 0; i <= n; i++) {
        const x = Math.round(x0 + ((x1 - x0) * i) / n); const y = Math.round(y0 + ((y1 - y0) * i) / n);
        for (let a = 0; a < ancho; a++) (Math.abs(x1 - x0) >= Math.abs(y1 - y0) ? ponSi(x, y + a) : ponSi(x + a, y));
      }
      return api;
    },
    // Casco de un barco visto desde arriba: popa plana a la izquierda, proa en punta a la derecha.
    // Cubierta de tablones ('=') con borda ('b') alrededor. Devuelve el centro (fila) del casco.
    casco: (x0, y0, largo, ancho, cubierta = '=', borda = 'b') => {
      const cy = y0 + ancho / 2;
      const medio = (i) => { const t = i / (largo - 1); return t < 0.62 ? ancho / 2 : (ancho / 2) * Math.max(0.12, 1 - ((t - 0.62) / 0.38) ** 1.4); };
      const dentroCasco = (x, y) => { const i = x - x0; if (i < 0 || i >= largo) return false; return Math.abs(y + 0.5 - cy) <= medio(i); };
      for (let y = y0; y < y0 + ancho; y++) for (let x = x0; x < x0 + largo; x++) {
        if (!dentroCasco(x, y)) continue;
        const bordeC = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !dentroCasco(x + dx, y + dy));
        pon(x, y, bordeC ? borda : cubierta);
      }
      return Math.floor(cy);
    },
  };
  return api;
}

// Pasa el lienzo a datos de zona y pone los objetos: [tipo, x, y, giro, datos extra]
function armarZona(L, objetos, ambiente) {
  let nv = { id: 'tmp', nombre: '', w: L.w, h: L.h, filas: L.g.map((f) => f.join('')), obj: [] };
  objetos.forEach(([k, x, y, rot = 0, extra = null]) => {
    if (!OBJETOS[k]) return;
    nv = ponerObjeto(nv, k, x, y, rot);
    if (extra) nv = { ...nv, obj: nv.obj.map((o) => (o.k === k && o.x === x && o.y === y ? { ...o, ...extra } : o)) };
  });
  return { w: nv.w, h: nv.h, filas: nv.filas, obj: nv.obj.map(({ id, ...o }) => o), ambiente };
}
const zona = (id, nombre, uso, zonaTipo, datos) => ({ id: `base-${id}`, nombre, tipo: id, uso, base: true, datos, zona: zonaTipo });

// ---------- Barcos
function cubiertaGaleon() {
  const L = lienzo(30, 13, '~');
  const cy = L.casco(2, 1, 26, 11);
  return armarZona(L, [
    ['mastil', 8, cy], ['mastil', 14, cy], ['mastil', 20, cy],
    ['timon', 4, cy, 90], ['escotilla', 11, cy, 0, { a: '' }], ['escotilla', 17, cy - 2],
    ['canon', 7, 2, 0], ['canon', 12, 2, 0], ['canon', 17, 2, 0], ['canon', 7, cy + 3, 180], ['canon', 12, cy + 3, 180], ['canon', 17, cy + 3, 180],
    ['cabrestante', 23, cy], ['ancla', 25, cy - 1], ['barril', 4, cy - 3], ['barril', 4, cy + 3], ['cajas', 21, cy + 2], ['cajas', 21, cy - 2],
    ['red', 15, cy + 1],
  ], 'mar');
}
function bodegaBarco() {
  const L = lienzo(28, 11, ' ');
  L.casco(1, 0, 26, 11, '.', '#');
  const cy = 5;
  return armarZona(L, [
    ['escalera', 11, cy - 1, 0, { a: '' }], ['cajas', 3, 3], ['cajas', 3, 4], ['cajas', 4, 3], ['barril', 3, 6], ['barril', 4, 7], ['barril', 5, 6],
    ['cama', 7, 2, 90], ['cama', 7, 7, 90], ['jaula', 15, 2], ['jaula', 16, 2], ['cofre', 20, cy], ['mesa', 15, cy + 1], ['heno', 18, 7], ['estante', 9, 8],
  ], 'madera');
}
function abordaje() {
  const L = lienzo(32, 26, '~');
  const c1 = L.casco(2, 1, 27, 10);
  const c2 = L.casco(1, 14, 25, 10);
  // Tablón de abordaje y garfios: cruzan el agua entre los dos cascos
  L.linea(12, 10, 12, 14, '=', 2); L.linea(19, 10, 19, 14, '=', 1);
  return armarZona(L, [
    ['mastil', 9, c1], ['mastil', 16, c1], ['mastil', 22, c1], ['timon', 4, c1, 90], ['canon', 15, 8, 180], ['canon', 23, 7, 180], ['cajas', 13, c1 - 2],
    ['mastil', 8, c2], ['mastil', 15, c2], ['timon', 3, c2, 90], ['canon', 7, 15, 0], ['canon', 16, 15, 0], ['barril', 21, c2], ['cajas', 5, c2 + 2],
    ['restos', 27, 12], ['bote', 28, 19, 90],
  ], 'mar');
}
function puerto() {
  const L = lienzo(32, 22, '~');
  L.rect(0, 0, 32, 8, '.');
  L.sala(1, 0, 8, 5); L.pon(4, 4, 'd'); L.pon(2, 4, 'w'); L.pon(7, 4, 'w');
  L.sala(10, 0, 9, 5); L.pon(14, 4, 'd'); L.pon(17, 4, 'w');
  L.sala(23, 0, 8, 5); L.pon(26, 4, 'D'); L.pon(29, 4, 'w');
  // Muelles de madera que entran al agua
  L.rect(3, 8, 3, 9, '='); L.rect(14, 8, 3, 6, '='); L.rect(24, 8, 3, 11, '='); L.rect(17, 11, 6, 2, '=');
  const cy = L.casco(6, 14, 15, 7);
  return armarZona(L, [
    ['bolardo', 3, 9], ['bolardo', 5, 15], ['bolardo', 14, 9], ['bolardo', 26, 9], ['bolardo', 24, 17],
    ['barril', 9, 6], ['barril', 10, 6], ['cajas', 20, 6], ['cajas', 21, 6], ['cajas', 20, 7], ['red', 12, 5], ['farol', 6, 7], ['farol', 22, 7], ['puesto', 15, 6], ['carreta', 27, 5, 90],
    ['mastil', 11, cy], ['timon', 7, cy, 90], ['barril', 14, cy], ['bote', 1, 12], ['bote', 28, 13], ['ancla', 19, 9],
  ], 'puerto');
}
function isla() {
  const L = lienzo(34, 26, '~');
  L.elipse(17, 13, 14, 10.5, ',');
  L.elipse(17, 13, 12.5, 9, '.');
  L.elipse(18, 12, 8, 6, 'x', ['.']); // selva
  L.elipse(23, 15, 2.5, 2, '~'); L.elipse(23, 15, 3.5, 2.8, ',', ['.', 'x']); // laguna
  L.rect(9, 4, 4, 3, '#'); L.pon(11, 6, '.'); // roca con una cueva
  return armarZona(L, [
    ['palmera', 6, 9], ['palmera', 26, 6], ['palmera', 9, 19], ['palmera', 25, 17], ['palmera', 14, 7],
    ['arbol', 17, 10], ['arbol', 20, 8], ['arbusto', 13, 12], ['arbusto', 21, 12], ['arbusto', 16, 15], ['hongos', 12, 15],
    ['restos', 4, 15], ['cajas', 7, 16], ['barril', 6, 17], ['bote', 3, 11], ['fogata', 15, 18], ['roca', 28, 12], ['roca', 22, 20],
    ['pasaje', 11, 6, 0, { a: '' }], ['coral', 1, 3], ['coral', 30, 22], ['lapida', 19, 19],
  ], 'isla');
}
function cala() {
  const L = lienzo(26, 16, '~');
  L.rect(0, 0, 26, 6, '.'); L.rect(0, 6, 26, 3, ','); L.elipse(5, 3, 5, 3, '#', ['.']); L.elipse(22, 2, 4, 2.5, '#', ['.']);
  L.rect(8, 9, 10, 2, ',');
  return armarZona(L, [
    ['palmera', 11, 0], ['palmera', 16, 1], ['roca', 9, 4], ['roca', 18, 5], ['restos', 13, 4], ['coral', 3, 12], ['coral', 10, 13], ['coral', 19, 11], ['coral', 22, 14],
    ['balsa', 15, 11], ['red', 6, 7], ['fogata', 13, 2], ['cofre', 20, 4, 0, { contenido: 'Una brújula que siempre apunta al barco hundido.' }],
  ], 'isla');
}
function cuevaMarina() {
  const L = lienzo(26, 18, '#');
  L.elipse(13, 9, 11.5, 7.8, '.');
  L.elipse(14, 10, 6.5, 4.5, '~'); L.elipse(14, 10, 7.5, 5.3, ',', ['.']);
  L.rect(0, 8, 3, 3, '~'); L.rect(2, 8, 2, 3, ','); // salida al mar
  return armarZona(L, [
    ['estalagmita', 5, 4], ['estalagmita', 21, 5], ['estalagmita', 19, 14], ['estalagmita', 6, 14], ['cristal', 22, 9],
    ['cofre', 20, 3, 0, { contenido: '300 po en monedas antiguas y un tridente con conchas.' }], ['huesos', 8, 4], ['restos', 4, 11], ['balsa', 12, 9],
    ['pasaje', 12, 2, 0, { a: '' }], ['dardos', 17, 4],
  ], 'cueva');
}
function rioPuente() {
  const L = lienzo(28, 18, '.');
  L.rect(0, 7, 28, 4, '~'); L.rect(0, 6, 28, 1, ','); L.rect(0, 11, 28, 1, ',');
  L.rect(12, 5, 4, 8, '='); L.rect(12, 5, 1, 8, 'b'); L.rect(15, 5, 1, 8, 'b'); L.pon(12, 5, '='); L.pon(15, 5, '='); L.pon(12, 12, '='); L.pon(15, 12, '=');
  L.rect(20, 1, 4, 3, 'x'); L.rect(2, 13, 5, 3, 'x');
  return armarZona(L, [
    ['arbol', 1, 1], ['arbol', 6, 2], ['arbol', 24, 13], ['arbol', 19, 15], ['arbusto', 9, 3], ['arbusto', 18, 14], ['roca', 25, 3], ['roca', 8, 14],
    ['tronco', 3, 5], ['bote', 22, 7, 90], ['cartel', 11, 4], ['carreta', 13, 14],
  ], 'bosque');
}
// ---------- Tierra adentro
function pantano() {
  const L = lienzo(26, 18, '.');
  [[5, 5, 3, 2], [18, 4, 4, 2.5], [11, 12, 4, 3], [4, 14, 3, 2.5]].forEach(([x, y, rx, ry]) => { L.elipse(x, y, rx + 1.2, ry + 1, ','); L.elipse(x, y, rx, ry, '~'); });
  L.rect(9, 1, 3, 2, 'x'); L.rect(15, 9, 3, 2, 'x');
  L.linea(8, 9, 16, 9, '=', 1);
  L.sala(19, 12, 7, 6, '='); L.pon(19, 14, 'd'); L.pon(22, 12, 'w'); // la choza de la bruja, sobre pilotes
  return armarZona(L, [
    ['arbol', 0, 0], ['arbol', 23, 0], ['arbol', 9, 15], ['hongos', 1, 8], ['hongos', 20, 9], ['tronco', 11, 6], ['tronco', 2, 10, 90], ['arbusto', 16, 1], ['arbusto', 24, 7],
    ['huesos', 13, 4], ['caldero', 21, 14], ['estante', 23, 15], ['telarana', 6, 0], ['atril', 24, 13],
  ], 'pantano');
}
function oasis() {
  const L = lienzo(26, 18, '.');
  L.elipse(13, 9, 4.5, 3, '~'); L.elipse(13, 9, 5.5, 3.8, ',', ['.']);
  L.rect(0, 0, 5, 3, 'x'); L.rect(20, 14, 6, 4, 'x');
  return armarZona(L, [
    ['palmera', 6, 6], ['palmera', 18, 5], ['palmera', 9, 13], ['palmera', 17, 12], ['tienda', 2, 9], ['tienda', 21, 3, 90], ['fogata', 5, 12], ['sacos', 20, 9],
    ['roca', 1, 15], ['roca', 24, 0], ['huesos', 12, 15], ['pozo', 22, 10], ['carreta', 9, 1, 90],
  ], 'desierto');
}
function temploVolcan() {
  const L = lienzo(26, 20, '#');
  L.elipse(13, 10, 11.5, 8.8, '.');
  L.linea(0, 6, 25, 9, '^', 2, ['.']); L.linea(4, 15, 22, 13, '^', 2, ['.']);
  L.rect(11, 6, 3, 4, '='); L.rect(10, 12, 3, 4, '=');
  return armarZona(L, [
    ['altar', 12, 2], ['brasero', 9, 2], ['brasero', 16, 2], ['estatua', 6, 3], ['estatua', 19, 3], ['cristal', 4, 11], ['cristal', 21, 11], ['yunque', 16, 17], ['columna', 8, 17], ['columna', 19, 16],
    ['glifo', 12, 4], ['circulo', 11, 16, 0, { nota: 'Un círculo de invocación aún tibio: alguien lo usó hace poco.' }],
  ], 'volcan');
}
function laboratorio() {
  const L = lienzo(16, 12, ' ');
  L.sala(0, 0, 16, 12); L.pon(7, 11, 'D'); L.pon(0, 5, 'w'); L.pon(15, 5, 'w');
  return armarZona(L, [
    ['alquimia', 2, 1], ['alquimia', 11, 1], ['estante', 6, 1], ['estante', 1, 9], ['caldero', 7, 4], ['circulo', 10, 6], ['atril', 3, 5], ['cristal', 13, 4],
    ['jaula', 1, 4], ['cofre', 13, 9, 0, { llave: 15, contenido: 'Dos pociones de curación y un pergamino de Proyectil Mágico.' }], ['alfombra', 4, 7, 90], ['runa', 7, 9],
  ], 'castillo');
}
function guaridaArana() {
  const L = lienzo(24, 18, '#');
  L.elipse(12, 9, 10.5, 7.8, '.'); L.elipse(5, 13, 3, 2.5, 'x', ['.']); L.elipse(18, 4, 3.5, 2.5, 'x', ['.']);
  L.rect(0, 8, 3, 2, '.');
  return armarZona(L, [
    ['telarana', 9, 3], ['telarana', 14, 7], ['telarana', 5, 7], ['telarana', 17, 12], ['huesos', 11, 11], ['huesos', 7, 4], ['sangre', 12, 12], ['estalagmita', 3, 4], ['estalagmita', 20, 9],
    ['hongos', 15, 14], ['cofre', 20, 6, 0, { contenido: 'Una armadura de cuero élfica envuelta en seda.' }], ['redtrampa', 4, 8], ['restos', 9, 14],
  ], 'cueva');
}
function cementerio() {
  const L = lienzo(26, 18, '.');
  L.rect(0, 0, 26, 1, '#'); L.rect(0, 17, 26, 1, '#'); L.rect(0, 0, 1, 18, '#'); L.rect(25, 0, 1, 18, '#'); L.rect(12, 17, 2, 1, 'd');
  L.sala(16, 2, 8, 6); L.pon(19, 7, 'L');
  L.rect(2, 12, 4, 3, 'x');
  return armarZona(L, [
    ...[3, 6, 9, 12].flatMap((x) => [['lapida', x, 3], ['lapida', x, 6], ['lapida', x, 9]]), ['lapida', 18, 11], ['lapida', 21, 11], ['lapida', 18, 14], ['lapida', 21, 14],
    ['sarcofago', 18, 3], ['sarcofago', 21, 3], ['arbol', 8, 12], ['farol', 13, 15], ['farol', 11, 15], ['estatua', 14, 2], ['huesos', 4, 12], ['foso', 15, 11],
  ], 'jardin');
}
function campamento() {
  const L = lienzo(28, 20, '.');
  L.rect(0, 0, 28, 20, '.'); L.rect(20, 14, 6, 4, 'x');
  return armarZona(L, [
    ['empalizada', 0, 0], ['empalizada', 3, 0], ['empalizada', 6, 0], ['empalizada', 9, 0], ['empalizada', 15, 0], ['empalizada', 18, 0], ['empalizada', 21, 0], ['empalizada', 24, 0],
    ['tienda', 2, 3], ['tienda', 6, 3], ['tienda', 2, 8], ['tienda', 22, 3, 90], ['tienda', 22, 8, 90], ['fogata', 13, 9], ['tronco', 11, 7], ['tronco', 14, 11],
    ['armero', 9, 14], ['diana', 17, 16], ['diana', 19, 16], ['muneco', 13, 15], ['muneco', 15, 15], ['sacos', 11, 1], ['carreta', 5, 14], ['cartel', 12, 2], ['catapulta', 23, 14],
  ], 'bosque');
}
function claroFeerico() {
  const L = lienzo(24, 18, '.');
  L.elipse(12, 9, 4, 3, ',', ['.']); L.rect(0, 0, 24, 2, 'x'); L.rect(0, 16, 24, 2, 'x');
  return armarZona(L, [
    ['circulo', 11, 8], ['portal', 11, 3], ['hongos', 3, 4], ['hongos', 18, 11], ['hongos', 4, 12], ['arbol', 0, 7], ['arbol', 21, 5], ['arbol', 19, 14], ['arbusto', 8, 5], ['arbusto', 16, 6],
    ['cristal', 7, 13], ['cristal', 16, 3], ['glifo', 12, 12],
  ], 'feerico');
}
function pasilloTrampas() {
  const L = lienzo(30, 9, ' ');
  L.sala(0, 2, 30, 5); L.pon(0, 4, 'd'); L.pon(29, 4, 'L');
  L.sala(12, 0, 6, 3); L.pon(14, 2, '.'); // la puerta secreta (el objeto) tapa este hueco
  return armarZona(L, [
    ['foso', 4, 4], ['dardos', 7, 3], ['guadana', 10, 5], ['pinchos', 15, 4], ['gas', 19, 3], ['cuerda', 22, 3, 90, { disparaEn: [24, 3], efecto: 'Suelta el bloque del techo, una casilla más allá.' }], ['bloque', 24, 3], ['runa', 27, 4],
    ['puertasecreta', 14, 2, 0, { cd: 15 }], ['palanca', 13, 1], ['cofre', 16, 1, 0, { contenido: 'La llave de la puerta del fondo.' }], ['brasero', 1, 3], ['estatua', 26, 5],
  ], 'cripta');
}

// ---------- Puentes, faros, fortalezas, mansiones y calabozos
// Puente largo sobre el mar hasta un islote con un faro y la casa del farero. A mitad de camino, un tramo roto.
function puenteFaro() {
  const L = lienzo(46, 18, '~');
  L.elipse(2, 9, 6, 10, '.'); L.elipse(1, 9, 4, 7, 'x', ['.']);
  L.elipse(39, 8, 7, 7.5, ',', ['~']); L.elipse(39, 8, 6, 6.5, '.');
  L.rect(6, 7, 28, 1, 'b'); L.rect(6, 8, 28, 2, '='); L.rect(6, 10, 28, 1, 'b');
  L.rect(19, 8, 2, 2, 'x'); L.pon(19, 7, '~'); L.pon(20, 7, '~'); // el tramo roto: tablones flojos y la baranda caída
  L.sala(36, 10, 7, 6); L.pon(38, 10, 'd'); L.pon(42, 12, 'w');
  return armarZona(L, [
    ['faro', 38, 4, 0, { nota: 'La luz del faro está apagada… o eso parece desde la costa.' }], ['farol', 6, 6], ['farol', 33, 6], ['farol', 12, 10], ['farol', 28, 7],
    ['roca', 0, 2], ['roca', 3, 15], ['roca', 44, 3], ['roca', 33, 14], ['restos', 22, 13], ['bote', 35, 1, 90], ['bolardo', 34, 5],
    ['cama', 41, 11], ['mesa', 37, 13], ['barril', 37, 11], ['escalera', 40, 13, 0, { a: '' }], ['cartel', 6, 11],
  ], 'mar');
}
// Dentro del faro: la planta del farero con la escalera de caracol y, arriba, la linterna
function faroPlanta() {
  const L = lienzo(16, 14, ' ');
  L.elipse(8, 7, 7.5, 6.8, '#'); L.elipse(8, 7, 6.2, 5.6, '.'); L.pon(8, 13, 'D'); L.pon(1, 7, 'w'); L.pon(14, 7, 'w');
  return armarZona(L, [
    ['escalera', 7, 2, 0, { a: '' }], ['estante', 3, 4], ['cofre', 11, 4, 0, { llave: 13, contenido: 'El diario del farero: anota los barcos que «guió» a las rocas.' }], ['mesa', 4, 9], ['barril', 11, 9], ['cajas', 12, 8], ['vela', 6, 8],
  ], 'castillo');
}
function faroLinterna() {
  const L = lienzo(14, 14, ' ');
  L.elipse(7, 7, 6.5, 6.5, 'b'); L.elipse(7, 7, 5.2, 5.2, '=');
  return armarZona(L, [['faro', 6, 6, 0, { nota: 'La gran lente gira. Desde aquí se ve todo el mar… y los barcos que se acercan.' }], ['escalera', 3, 6, 0, { a: '' }], ['balista', 10, 5, 90], ['barril', 8, 10], ['cajas', 4, 9], ['vela', 9, 3]], 'castillo');
}
// Bastión: muralla con cuatro torres, rastrillo de reja en la entrada, patio y torre del homenaje
function bastion() {
  const L = lienzo(36, 28, '.');
  L.sala(0, 0, 36, 28);
  [[0, 0], [29, 0], [0, 21], [29, 21]].forEach(([x, y]) => { L.sala(x, y, 7, 7); });
  L.pon(3, 6, 'd'); L.pon(32, 6, 'd'); L.pon(3, 21, 'd'); L.pon(32, 21, 'd');
  L.rect(16, 27, 4, 1, 'G'); L.rect(15, 24, 1, 4, '#'); L.rect(20, 24, 1, 4, '#'); L.rect(16, 24, 4, 1, 'g'); // la casa de guardia con dos rastrillos
  L.sala(11, 3, 14, 10); L.pon(17, 12, 'D'); L.pon(18, 12, 'D'); L.pon(11, 7, 'w'); L.pon(24, 7, 'w');
  L.rect(5, 15, 6, 4, 'x');
  return armarZona(L, [
    ['balista', 2, 2], ['balista', 32, 2], ['balista', 2, 23], ['balista', 32, 23], ['estandarte', 4, 1], ['estandarte', 31, 1],
    ['trono', 17, 4], ['estandarte', 15, 4], ['estandarte', 20, 4], ['banquete', 14, 7], ['llamaverde', 12, 4], ['llamaverde', 23, 4], ['armero', 21, 10],
    ['armero', 8, 14], ['sacos', 26, 15], ['sacos', 26, 17], ['muneco', 13, 19], ['muneco', 15, 19], ['diana', 22, 20], ['carreta', 8, 19, 90], ['pozo', 27, 11], ['fogata', 10, 17],
    ['escalera', 1, 4, 0, { a: '' }], ['heno', 7, 23], ['barril', 23, 23], ['cajas', 24, 23],
  ], 'castillo');
}
// Adarve: el camino sobre la muralla, entre almenas, con una torre en cada punta
function adarve() {
  const L = lienzo(36, 9, ' ');
  L.rect(0, 2, 36, 5, '.'); L.sala(0, 0, 7, 9); L.sala(29, 0, 7, 9); L.pon(6, 4, 'd'); L.pon(29, 4, 'd');
  L.rect(7, 1, 22, 1, ' '); L.rect(7, 7, 22, 1, ' ');
  const obj = [];
  for (let x = 7; x < 29; x += 2) { obj.push(['almena', x, 2]); }
  obj.push(['balista', 2, 2], ['balista', 33, 2], ['escalera', 2, 6, 0, { a: '' }], ['escalera', 33, 6, 0, { a: '' }], ['llamaverde', 12, 5], ['llamaverde', 24, 5], ['sacos', 16, 5], ['estandarte', 4, 1]);
  return armarZona(L, obj, 'castillo');
}
// Mansión, planta baja: vestíbulo con escalera, comedor, biblioteca, salón de música y cocina
function mansion() {
  const L = lienzo(32, 24, ' ');
  L.sala(0, 0, 32, 24);
  L.rect(11, 0, 1, 24, '#'); L.rect(20, 0, 1, 24, '#'); L.rect(0, 12, 11, 1, '#'); L.rect(21, 12, 11, 1, '#');
  L.rect(15, 23, 2, 1, 'd'); L.pon(11, 6, 'd'); L.pon(11, 17, 'D'); L.pon(20, 6, 'd'); L.pon(20, 17, 'D'); L.pon(5, 12, 'D'); L.pon(26, 12, 'D');
  [[0, 4], [0, 18], [31, 4], [31, 18], [4, 0], [26, 0], [5, 23], [26, 23]].forEach(([x, y]) => L.pon(x, y, 'w'));
  return armarZona(L, [
    // vestíbulo
    ['alfombra', 14, 14], ['alfombra', 14, 17], ['escalera', 15, 2, 0, { a: '' }], ['armadura', 12, 4], ['armadura', 19, 4], ['reloj', 12, 20], ['candelabro', 19, 20], ['estatua', 12, 10], ['estatua', 19, 10],
    // comedor
    ['banquete', 3, 4], ['banquete', 3, 7], ['chimenea', 1, 1], ['candelabro', 9, 2], ['candelabro', 9, 9], ['silla', 2, 5], ['silla', 7, 5],
    // biblioteca
    ['estante', 22, 1], ['estante', 25, 1], ['estante', 28, 1], ['estante', 22, 10], ['atril', 26, 6], ['escritorio', 23, 5], ['silla', 24, 4], ['alfombra', 27, 4, 90],
    // salón de música
    ['clavicordio', 3, 15], ['reloj', 9, 14], ['camadoble', 6, 19], ['macetero', 1, 21], ['armadura', 9, 21], ['vela', 2, 14],
    // cocina
    ['mesa', 24, 17], ['barril', 30, 14], ['barril', 30, 15], ['cajas', 22, 21], ['caldero', 28, 20], ['chimenea', 25, 22, 0], ['trampilla', 22, 14, 0, { a: '' }],
  ], 'madera');
}
// Mansión, piso alto: dormitorios, la galería de retratos y un estudio con una puerta secreta
function mansionAlta() {
  const L = lienzo(32, 18, ' ');
  L.sala(0, 0, 32, 18); L.rect(0, 7, 32, 4, '.'); L.rect(0, 7, 1, 4, '#'); L.rect(31, 7, 1, 4, '#'); L.rect(1, 6, 30, 1, '#'); L.rect(1, 11, 30, 1, '#');
  L.rect(10, 0, 1, 7, '#'); L.rect(21, 0, 1, 7, '#'); L.rect(10, 11, 1, 7, '#'); L.rect(21, 11, 1, 7, '#');
  L.pon(5, 6, 'D'); L.pon(15, 6, 'D'); L.pon(26, 6, 'L'); L.pon(5, 11, 'D'); L.pon(26, 11, 'D');
  [[0, 3], [31, 3], [0, 14], [31, 14], [4, 0], [15, 0], [26, 0], [4, 17], [26, 17]].forEach(([x, y]) => L.pon(x, y, 'w'));
  L.pon(15, 11, '.'); // el hueco que tapa la puerta secreta (el objeto)
  return armarZona(L, [
    ['camadoble', 2, 1], ['ropero', 8, 1], ['cofre', 7, 4, 0, { contenido: 'Joyas de la señora: 120 po y un camafeo con un retrato.' }],
    ['cama', 12, 1], ['cama', 14, 1], ['ropero', 19, 1], ['escritorio', 17, 4],
    ['escritorio', 23, 2], ['estante', 28, 1], ['atril', 29, 4], ['cofre', 23, 5, 0, { llave: 15, contenido: 'Cartas del conde con el sello de una secta.' }],
    ['alfombra', 4, 8, 90], ['alfombra', 12, 8, 90], ['alfombra', 20, 8, 90], ['armadura', 1, 8], ['armadura', 30, 8], ['reloj', 15, 7], ['escalera', 2, 9, 0, { a: '' }],
    ['camadoble', 2, 13], ['ropero', 8, 13], ['puertasecreta', 15, 11, 0, { cd: 15 }], ['circulo', 12, 13, 0, { nota: 'Un círculo de invocación tapado con una alfombra.' }], ['caldero', 18, 15], ['vela', 11, 16], ['vela', 19, 12],
    ['cama', 23, 13], ['estante', 28, 15], ['barril', 30, 12],
  ], 'madera');
}
// Calabozo: un pasillo con celdas de barrotes a cada lado, la sala de guardia y el cuarto del verdugo
function calabozo() {
  const L = lienzo(30, 16, ' ');
  L.sala(0, 0, 30, 16); L.rect(1, 6, 22, 4, '.');
  L.rect(1, 5, 22, 1, 'r'); L.rect(1, 10, 22, 1, 'r');
  [6, 12, 18].forEach((x) => { L.rect(x, 1, 1, 4, '#'); L.rect(x, 11, 1, 4, '#'); });
  [3, 9, 15, 20].forEach((x) => { L.pon(x, 5, 'G'); L.pon(x, 10, 'g'); });
  L.rect(23, 0, 1, 16, '#'); L.pon(23, 7, 'd'); L.pon(23, 8, 'd'); L.rect(24, 9, 6, 1, '#'); L.pon(26, 9, 'D');
  L.pon(0, 7, 'L');
  return armarZona(L, [
    ['camastro', 1, 1], ['grilletes', 4, 1], ['camastro', 7, 1], ['huesos', 10, 3], ['camastro', 13, 1], ['grilletes', 16, 2], ['camastro', 19, 1], ['sangre', 21, 3],
    ['camastro', 1, 13], ['grilletes', 4, 14], ['camastro', 7, 13], ['camastro', 13, 13], ['grilletes', 16, 13], ['jaula', 20, 13],
    ['mesa', 25, 2], ['silla', 25, 1], ['silla', 26, 4], ['armero', 27, 6], ['antorcha', 24, 1], ['cofre', 28, 1, 0, { contenido: 'Las llaves de las celdas y las pertenencias de los presos.' }],
    ['brasero', 25, 11], ['grilletes', 28, 12], ['yunque', 27, 14], ['antorcha', 24, 14], ['antorcha', 11, 7], ['escalera', 1, 7, 0, { a: '' }],
  ], 'cripta');
}
// Puesto de avanzada de una horda: empalizada, tótems, tiendas y una gran hoguera (para un asedio a lo grande)
function puestoHorda() {
  const L = lienzo(32, 22, '.');
  L.rect(0, 0, 32, 22, '.'); L.rect(22, 16, 8, 4, 'x'); L.rect(0, 0, 6, 3, 'x');
  const obj = [];
  for (let x = 0; x < 30; x += 3) if (x < 12 || x > 18) obj.push(['empalizada', x, 0]);
  for (let x = 0; x < 30; x += 3) if (x < 12 || x > 18) obj.push(['empalizada', x, 21]);
  obj.push(['totem', 13, 0], ['totem', 18, 0], ['totem', 13, 21], ['totem', 18, 21]);
  obj.push(['tienda', 2, 4], ['tienda', 6, 4], ['tienda', 2, 9, 90], ['tienda', 25, 4, 90], ['tienda', 25, 9, 90], ['tienda', 6, 14],
    ['fogata', 15, 10], ['tronco', 12, 8], ['tronco', 17, 12], ['totem', 15, 7], ['estandarte', 14, 13], ['estandarte', 17, 7],
    ['armero', 21, 15], ['catapulta', 27, 15], ['jaula', 10, 16], ['jaula', 11, 16], ['huesos', 20, 4], ['sangre', 21, 4], ['yunque', 10, 3], ['carreta', 2, 17, 90], ['llamaverde', 22, 9]);
  return armarZona(L, obj, 'desierto');
}
// Santuario lunar en un bosque antiguo: obeliscos con runas, un estanque y un círculo de piedra
function santuarioLunar() {
  const L = lienzo(28, 20, '.');
  L.rect(0, 0, 28, 2, 'x'); L.rect(0, 18, 28, 2, 'x'); L.elipse(14, 10, 3.2, 2.4, '~'); L.elipse(14, 10, 4.4, 3.4, ',', ['.']);
  return armarZona(L, [
    ['obelisco', 7, 4], ['obelisco', 20, 4], ['obelisco', 7, 15], ['obelisco', 20, 15], ['obelisco', 4, 10], ['obelisco', 23, 10],
    ['circulo', 13, 15, 0, { nota: 'Si la luna toca el círculo, se abre un paso al bosque de las hadas.' }], ['portal', 13, 3], ['estatua', 14, 6],
    ['arbol', 0, 4], ['arbol', 25, 6], ['arbol', 1, 14], ['arbol', 24, 14], ['arbusto', 10, 2], ['arbusto', 17, 17], ['hongos', 9, 12], ['cristal', 18, 12], ['llamaverde', 11, 7], ['llamaverde', 17, 7],
  ], 'feerico');
}

// ---------- Fiestas: feria y circo, Navidad, Halloween
function feria() {
  const L = lienzo(36, 26, '.');
  // Valla de feria (se trepa) con la entrada abajo
  L.rect(0, 0, 36, 1, 'b'); L.rect(0, 25, 36, 1, 'b'); L.rect(0, 0, 1, 26, 'b'); L.rect(35, 0, 1, 26, 'b');
  L.rect(15, 25, 6, 1, '.');
  L.elipse(10, 21, 3, 1.4, 'x'); L.elipse(26, 6, 2.5, 1.4, 'x');
  // La cocina de la feria: una barraca de madera
  L.sala(25, 15, 10, 9); L.pon(25, 19, 'd'); L.pon(29, 15, 'w'); L.pon(34, 19, 'w');
  return armarZona(L, [
    ['carpa', 2, 2], ['carpa', 7, 2], ['carpa', 3, 17],
    ['puestoferia', 12, 1], ['puestoferia', 15, 1], ['puestoferia', 18, 1], ['puestoferia', 21, 1],
    ['carrusel', 15, 8],
    ['tragamonedas', 2, 8], ['tragamonedas', 2, 10], ['tragamonedas', 2, 12], ['ruleta', 6, 8], ['ruleta', 6, 12],
    ['tiroblanco', 28, 2], ['diana', 32, 2], ['globos', 31, 4],
    ['jaulacirco', 28, 8], ['jaulacirco', 31, 8],
    ['mesalarga', 17, 16], ['mesalarga', 17, 18], ['mesalarga', 17, 20],
    ['fogon', 27, 16], ['fogon', 31, 16], ['barril', 33, 21], ['barril', 33, 22], ['cajas', 26, 22], ['mesa', 29, 19], ['caldero', 26, 17],
    ['banderines', 9, 6], ['banderines', 21, 6], ['banderines', 11, 14],
    ['globos', 13, 22], ['globos', 22, 23], ['farol', 12, 6], ['farol', 24, 13], ['farol', 8, 16], ['farol', 15, 23], ['farol', 22, 11],
  ], 'feria');
}
function carpaCirco() {
  const L = lienzo(30, 24, ' ');
  L.elipse(15, 12, 14.6, 11.6, '#'); L.elipse(15, 12, 13.6, 10.6, '.', ['#']);
  // Entrada abajo y bambalinas arriba, tras el telón
  L.rect(14, 22, 2, 2, '.'); L.pon(14, 23, 'd'); L.pon(15, 23, 'd');
  for (let x = 0; x < 30; x++) if (L.get(x, 6) === '.') L.pon(x, 6, '#');
  L.pon(15, 6, 'D');
  return armarZona(L, [
    ['pista', 13, 11],
    ['gradas', 12, 17], ['gradas', 15, 17], ['gradas', 9, 10, 90], ['gradas', 9, 13, 90], ['gradas', 20, 10, 90], ['gradas', 20, 13, 90],
    ['escenario', 13, 7], ['brasero', 6, 10], ['brasero', 23, 10], ['brasero', 6, 17], ['brasero', 23, 17],
    ['jaulacirco', 9, 3], ['jaulacirco', 19, 3], ['cofre', 13, 2], ['barril', 16, 2], ['barril', 17, 2], ['ropero', 12, 4], ['globos', 17, 4],
    ['banderines', 4, 15, 90], ['banderines', 25, 15, 90],
  ], 'carpa');
}
function plazaNavidad() {
  const L = lienzo(30, 22, '.');
  L.sala(1, 0, 8, 6); L.pon(4, 5, 'd'); L.pon(2, 5, 'w'); L.pon(7, 5, 'w');
  L.sala(10, 0, 9, 6); L.pon(14, 5, 'd'); L.pon(11, 5, 'w'); L.pon(17, 5, 'w');
  L.sala(21, 0, 8, 6); L.pon(24, 5, 'D'); L.pon(27, 5, 'w');
  L.sala(20, 14, 9, 8); L.pon(23, 14, 'd'); L.pon(28, 17, 'w');
  L.elipse(6, 16, 4, 2.4, ',');
  return armarZona(L, [
    ['arbolnavidad', 14, 10], ['regalo', 13, 11], ['regalo', 16, 11], ['regalo', 14, 12], ['regalo', 15, 12],
    ['muneconieve', 3, 9], ['muneconieve', 10, 12], ['trineo', 11, 17], ['bastoncaramelo', 12, 9], ['bastoncaramelo', 17, 9],
    ['guirnalda', 11, 6], ['guirnalda', 15, 6], ['guirnalda', 2, 6], ['coronanavidad', 5, 6],
    ['puestoferia', 22, 8], ['puestoferia', 25, 8], ['farol', 8, 7], ['farol', 20, 7], ['farol', 19, 12], ['farol', 9, 19],
    ['banco', 16, 16], ['banco', 16, 18], ['fogata', 3, 19],
    ['chimenea', 24, 15], ['arbolnavidad', 25, 18], ['mesa', 21, 17], ['regalo', 24, 20], ['regalo', 27, 18], ['camadoble', 2, 2], ['chimenea', 13, 1], ['mesa', 11, 3], ['estante', 22, 1], ['barril', 27, 1],
  ], 'navidad');
}
function huertoCalabazas() {
  const L = lienzo(30, 22, '.');
  L.sala(1, 1, 9, 7); L.pon(5, 7, 'D'); L.pon(1, 4, 'w'); L.pon(9, 3, 'w');
  for (const y of [11, 13, 15, 17]) L.rect(12, y, 15, 1, 'x');
  // El rincón del cementerio, con su verja
  L.rect(0, 12, 11, 1, 'b'); L.rect(10, 12, 1, 10, 'b'); L.pon(10, 16, '.');
  return armarZona(L, [
    ['chimenea', 6, 2], ['mesa', 3, 3], ['cama', 2, 5], ['caldero', 8, 5], ['calabaza', 4, 6],
    ...[[13, 11], [16, 11], [20, 11], [24, 11], [14, 13], [18, 13], [22, 13], [26, 13], [13, 15], [17, 15], [21, 15], [25, 15], [15, 17], [19, 17], [23, 17]].map(([x, y]) => ['calabaza', x, y]),
    ['espantapajaros', 19, 12], ['espantapajaros', 24, 16],
    ['arbolseco', 26, 2], ['arbolseco', 12, 2], ['pozo', 14, 8], ['carreta', 21, 2], ['heno', 25, 8], ['murcielagos', 28, 10], ['murcielagos', 11, 9],
    ['lapida', 2, 14], ['lapida', 5, 14], ['lapida', 8, 14], ['lapida', 2, 17], ['lapida', 5, 17], ['lapida', 2, 20], ['calavera', 8, 17], ['arbolseco', 6, 19], ['telarana', 8, 20],
    ['fogata', 17, 20], ['tronco', 19, 20],
  ], 'halloween');
}
function cocinaFeria() {
  const L = lienzo(16, 11, ' ');
  L.sala(0, 0, 16, 11); L.pon(7, 10, 'd'); L.pon(15, 4, 'w'); L.sala(11, 0, 5, 5); L.pon(13, 4, 'D');
  return armarZona(L, [
    ['fogon', 1, 1], ['fogon', 4, 1], ['caldero', 7, 1], ['mesalarga', 2, 4], ['mesalarga', 2, 7], ['banco', 2, 5], ['banco', 4, 5], ['banco', 2, 8], ['banco', 4, 8],
    ['barril', 12, 1], ['barril', 13, 1], ['cajas', 14, 1], ['cajas', 12, 3], ['estante', 9, 1], ['mesa', 10, 7],
  ], 'madera');
}

export const ZONAS_EXTRA = [
  zona('galeon', 'Cubierta de un galeón', 'En alta mar, 26×11: tres mástiles, cañones a cada lado, timón en la popa y escotillas a la bodega.', 'mar', cubiertaGaleon()),
  zona('bodega', 'Bodega del barco', 'Interior 24×9 con la forma del casco: carga, jaulas, hamacas y la escalera a cubierta.', 'mar', bodegaBarco()),
  zona('abordaje', 'Abordaje entre dos barcos', '30×24 en alta mar: dos cascos unidos por tablones, ideal para una batalla naval.', 'mar', abordaje()),
  zona('puerto', 'Puerto con muelles', '32×22: almacenes, tres muelles, un barco amarrado y botes en el agua.', 'mar', puerto()),
  zona('isla', 'Isla tropical', '34×26: playa, selva (terreno difícil), laguna, naufragio y una cueva en la roca.', 'mar', isla()),
  zona('cala', 'Cala con arrecife', '26×16: playa, bajíos y coral; una balsa y restos de un barco.', 'mar', cala()),
  zona('cuevamarina', 'Cueva marina', '26×18: gruta con una poza honda, salida al mar y un tesoro hundido.', 'mar', cuevaMarina()),
  zona('rio', 'Río y puente', '28×18: un río hondo que se cruza por un puente con baranda o nadando.', 'exterior', rioPuente()),
  zona('pantano', 'Pantano', '26×18: charcas hondas y bajíos, pasarela de tablones, hongos y la choza de una bruja.', 'exterior', pantano()),
  zona('oasis', 'Oasis en el desierto', '26×18: agua, palmeras, tiendas de una caravana y un pozo.', 'exterior', oasis()),
  zona('volcan', 'Templo del volcán', '26×20: ríos de lava con dos puentes, altar y un círculo de invocación.', 'interior', temploVolcan()),
  zona('laboratorio', 'Laboratorio arcano', 'Interior 14×10: mesas de alquimia, caldero, círculo rúnico y un cofre con cerradura.', 'interior', laboratorio()),
  zona('arana', 'Guarida de la araña', '24×18: telarañas que frenan, huesos y una red que cae del techo.', 'interior', guaridaArana()),
  zona('cementerio', 'Cementerio', '26×18: tumbas, mausoleo cerrado con llave y una fosa abierta.', 'exterior', cementerio()),
  zona('campamento', 'Campamento militar', '28×20: tiendas, empalizada, armero, dianas y una catapulta.', 'exterior', campamento()),
  zona('feerico', 'Claro feérico', '24×18: círculo de hongos, portal y cristales; luz extraña.', 'exterior', claroFeerico()),
  zona('puentefaro', 'Puente largo y faro', '46×18 sobre el mar: un puente de tablones con un tramo roto lleva a un islote con un faro y la casa del farero.', 'mar', puenteFaro()),
  zona('faroplanta', 'Faro por dentro', 'Interior redondo 14×12: la planta del farero, la escalera de caracol y un cofre con un diario.', 'interior', faroPlanta()),
  zona('farolinterna', 'Linterna del faro', 'La cima del faro, 12×12: la gran lente, la baranda y una balista vieja.', 'interior', faroLinterna()),
  zona('bastion', 'Bastión', '36×28: muralla con cuatro torres y balistas, casa de guardia con dos rastrillos de reja, patio de armas y torre del homenaje.', 'interior', bastion()),
  zona('adarve', 'Adarve de la muralla', '36×9: el camino de ronda entre almenas (cobertura de tres cuartos), con una torre en cada punta.', 'interior', adarve()),
  zona('mansion', 'Mansión, planta baja', 'Interior 30×22: vestíbulo con escalera, comedor de gala, biblioteca, salón de música y cocina con trampilla.', 'interior', mansion()),
  zona('mansionalta', 'Mansión, piso alto', 'Interior 30×16: dormitorios, la galería de retratos y un estudio oculto tras una puerta secreta.', 'interior', mansionAlta()),
  zona('calabozo', 'Calabozo', 'Interior 28×14: ocho celdas con barrotes (se ve dentro), rejas con llave, sala de guardia y el cuarto del verdugo.', 'interior', calabozo()),
  zona('horda', 'Puesto de avanzada de la horda', '32×22: empalizada, tótems, tiendas, jaulas de prisioneros y una gran hoguera.', 'exterior', puestoHorda()),
  zona('santuario', 'Santuario lunar', '28×20: obeliscos rúnicos alrededor de un estanque, un círculo de piedra y un portal entre los árboles.', 'exterior', santuarioLunar()),
  zona('feria', 'Feria y circo', '36×26 con valla: carpas, puestos, carrusel, máquinas de la fortuna, tiro al blanco, jaulas de animales, mesas largas y la barraca de la cocina.', 'fiestas', feria()),
  zona('carpacirco', 'Carpa del circo por dentro', 'Interior redondo 28×22: la pista en el centro, gradas, escenario y, tras el telón, las jaulas y los baúles de los artistas.', 'fiestas', carpaCirco()),
  zona('cocinaferia', 'Cocina de la feria', 'Interior 14×9: fogones, caldero, mesas largas con bancos y una despensa.', 'fiestas', cocinaFeria()),
  zona('plazanavidad', 'Plaza navideña', '30×22 nevada: el gran árbol con regalos, muñecos de nieve, puestos, un estanque helado y casas por dentro.', 'fiestas', plazaNavidad()),
  zona('huerto', 'Huerto de calabazas', '30×22 de noche: la granja, el campo de calabazas con espantapájaros, árboles secos y el viejo cementerio.', 'fiestas', huertoCalabazas()),
  zona('trampas', 'Pasillo de las trampas', 'Interior 28×3: ocho trampas (una cuerda tensada suelta un bloque), una puerta secreta con palanca y la llave escondida.', 'interior', pasilloTrampas()),
];
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\retro\pixelArte.js
// Pixel art de las cartas en modo retro, sacado de su mismo dibujo: el SVG (o la imagen subida) se dibuja chico en
// un lienzo y cada punto se lleva a los 4 tonos de la pantalla LCD con tramado ordenado (como las consolas viejas).
// Así cada carta tiene su equivalente en pixel art sin dibujarlo a mano, y un dibujo nuevo lo tiene solo.
// Se calcula una vez por dibujo y modo, y se guarda en memoria.
// Modo 'color' (el estilo normal del juego): el mismo dibujo en pixel art de colores, con pocos tonos por canal y
// tramado, como los juegos de 16 bits. Sirve para el arte de las cartas y el retrato del personaje.
import { useEffect, useState } from 'react';

export const PALETAS = {
  claro: ['#b7c29a', '#97a57a', '#5d6b47', '#1f2a1a'],
  oscuro: ['#1d2419', '#3b4732', '#7d8c66', '#b9c99c'],
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// Lleva una imagen (RGBA) a los tonos de la paleta. Lo claro del dibujo es tinta: el fondo oscuro queda como pantalla.
export function cuantizar(datos, ancho, alto, paleta) {
  const tonos = paleta.map(hex);
  const lum = new Float32Array(ancho * alto);
  let min = 1; let max = 0;
  for (let i = 0; i < ancho * alto; i++) {
    const a = datos[i * 4 + 3] / 255;
    const l = a * (0.299 * datos[i * 4] + 0.587 * datos[i * 4 + 1] + 0.114 * datos[i * 4 + 2]) / 255;
    lum[i] = l; if (l < min) min = l; if (l > max) max = l;
  }
  const rango = Math.max(0.2, max - min);
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      const i = y * ancho + x;
      let t = (lum[i] - min) / rango;
      t = t < 0.12 ? 0 : t; // el fondo queda limpio
      const umbral = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16 - 0.5;
      const k = Math.max(0, Math.min(3, Math.round(t * 3 + umbral * 0.85)));
      const [r, g, b] = tonos[k];
      datos[i * 4] = r; datos[i * 4 + 1] = g; datos[i * 4 + 2] = b; datos[i * 4 + 3] = k === 0 ? 0 : 255; // el fondo, transparente
    }
  }
  return datos;
}

// Pixel art de colores: pocos niveles por canal con tramado ordenado (el fondo del dibujo se conserva)
export function cuantizarColor(datos, ancho, alto, niveles = 7) {
  const paso = 255 / (niveles - 1);
  for (let y = 0; y < alto; y++) {
    for (let x = 0; x < ancho; x++) {
      const i = (y * ancho + x) * 4;
      const umbral = ((BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16 - 0.5) * paso * 0.3; // tramado suave: sin ruido de tablero
      for (let c = 0; c < 3; c++) datos[i + c] = Math.max(0, Math.min(255, Math.round((datos[i + c] + umbral) / paso) * paso));
      datos[i + 3] = datos[i + 3] < 100 ? 0 : 255;
    }
  }
  return datos;
}

// El resplandor de fondo de los dibujos se quita (si no, queda una mancha tramada detrás del glifo)
const sinResplandor = (svg) => svg
  .replace(/<rect([^>]*?)fill="url\(#[^)]+\)"/, '<rect$1fill="#000"')
  .replace(/<svg(?![^>]*xmlns=)/, '<svg xmlns="http://www.w3.org/2000/svg"')
  .replace(/preserveAspectRatio="[^"]*"/g, '')
  .replace('<svg ', '<svg preserveAspectRatio="xMidYMid meet" width="120" height="90" ');

// En color el fondo del dibujo se queda (es parte de la escena); solo se le da tamaño para poder dibujarlo
const conTamano = (svg) => svg
  .replace(/<svg(?![^>]*xmlns=)/, '<svg xmlns="http://www.w3.org/2000/svg"')
  .replace(/preserveAspectRatio="[^"]*"/g, '')
  .replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" width="120" height="90" ');

const hechos = new Map(); // clave → dataURL | promesa
export const ANCHO_R = 44; export const ALTO_R = 33;

function cargarImagen(src) {
  return new Promise((ok, mal) => { const img = new Image(); img.crossOrigin = 'anonymous'; img.onload = () => ok(img); img.onerror = mal; img.src = src; });
}

// tam: [ancho, alto] del lienzo chico (por defecto, el de la franja de la carta retro)
export function pixelizar({ svg = '', img = '' }, modo, tam = null) {
  const [ANCHO, ALTO] = tam || (modo === 'color' ? [64, 48] : [ANCHO_R, ALTO_R]);
  const clave = `${modo}|${ANCHO}x${ALTO}|${img || svg}`;
  if (hechos.has(clave)) return Promise.resolve(hechos.get(clave));
  const p = (async () => {
    if (typeof document === 'undefined') return '';
    const fuente = img || `data:image/svg+xml;charset=utf-8,${encodeURIComponent(modo === 'color' ? conTamano(svg) : sinResplandor(svg))}`;
    const im = await cargarImagen(fuente);
    const c = document.createElement('canvas'); c.width = ANCHO; c.height = ALTO;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = modo === 'color' ? '#120d16' : '#000'; g.fillRect(0, 0, ANCHO, ALTO);
    g.imageSmoothingQuality = 'high';
    // Imagen subida: recorte al centro; dibujo: entero
    const iw = im.naturalWidth || 120; const ih = im.naturalHeight || 90;
    const k = img || modo === 'color' ? Math.max(ANCHO / iw, ALTO / ih) : Math.min(ANCHO / iw, ALTO / ih);
    g.drawImage(im, (ANCHO - iw * k) / 2, (ALTO - ih * k) / 2, iw * k, ih * k);
    const d = g.getImageData(0, 0, ANCHO, ALTO);
    if (modo === 'color') cuantizarColor(d.data, ANCHO, ALTO); else cuantizar(d.data, ANCHO, ALTO, PALETAS[modo] || PALETAS.claro);
    g.putImageData(d, 0, 0);
    return c.toDataURL('image/png');
  })().catch(() => '').then((url) => { hechos.set(clave, url); return url; });
  hechos.set(clave, p);
  return p;
}

// '' mientras se calcula (o si no se pudo: imagen de otro sitio que no deja leerse)
export function usePixelArte(fuente, modo, tam = null) {
  const [an, al] = tam || (modo === 'color' ? [64, 48] : [ANCHO_R, ALTO_R]);
  const clave = fuente && modo ? `${modo}|${an}x${al}|${fuente.img || fuente.svg}` : '';
  const ya = clave ? hechos.get(clave) : '';
  const [, setListo] = useState(0);
  useEffect(() => {
    if (!clave || typeof ya === 'string') return undefined;
    let vivo = true;
    pixelizar(fuente, modo, tam).then(() => { if (vivo) setListo((n) => n + 1); });
    return () => { vivo = false; };
  }, [clave]); // eslint-disable-line react-hooks/exhaustive-deps
  return typeof ya === 'string' ? ya : '';
}
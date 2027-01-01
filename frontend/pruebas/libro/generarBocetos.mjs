// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\libro\generarBocetos.mjs
// Crea los bocetos del libro como imágenes WebP ya dibujadas, en public/libro/bocetos/:
//   hoja.webp   todas las plantas en una sola hoja (índice, línea del tiempo, tarjetas, nombres): un solo pedido
//   <id>.webp   cada planta en grande (sin ñ ni tildes en el nombre: cizana.webp) (cabecera del capítulo y leyenda)
// y src/pages/libro/bocetosHoja.js con el orden de la hoja.
// Las imágenes ya traen el temblor de pluma y la aguada: el celular no tiene que dibujar nada, solo mostrarlas.
// Se corre cuando se agrega o cambia una planta en src/pages/libro/PlantasBoceto.jsx:
//   npm i -D playwright        (una sola vez)
//   npx playwright install chromium   (una sola vez)
//   node pruebas/libro/generarBocetos.mjs
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, '..', '..');
const cache = join(raiz, 'node_modules', '.cache', 'bocetos');
const destino = join(raiz, 'public', 'libro', 'bocetos');
mkdirSync(cache, { recursive: true });
mkdirSync(destino, { recursive: true });

// 1. SVG de cada planta (con filtros de pluma), hecho con el mismo componente del libro
const entrada = join(cache, 'entrada.jsx');
writeFileSync(entrada, `
import { renderToStaticMarkup } from 'react-dom/server';
import { PlantaSvg, plantasIds } from ${JSON.stringify(join(raiz, 'src', 'pages', 'libro', 'PlantasBoceto.jsx'))};
export const ids = plantasIds();
export const dibujar = (id, estilo) => renderToStaticMarkup(<PlantaSvg id={id} pluma estilo={estilo} />);
`);
const salida = join(cache, 'bocetos.mjs');
await build({ entryPoints: [entrada], bundle: true, platform: 'node', format: 'esm', outfile: salida, logLevel: 'error', jsx: 'automatic',
  external: ['react', 'react/*', 'react-dom', 'react-dom/*'] }); // React se carga tal cual desde node_modules
const { ids, dibujar } = await import(pathToFileURL(salida).href + '?t=' + Date.now());

// Mismo estilo que tenía .zk-planta en libroZelkova.css, con la tinta ya resuelta
const TINTA = '#2f2419';
const ESTILO = `
path,circle,ellipse{fill:none;stroke:${TINTA};stroke-width:1.15;stroke-linecap:round;stroke-linejoin:round}
.zk-fino{stroke-width:.6}.zk-grueso{stroke-width:2.2}.zk-punteado{stroke-dasharray:1 3;stroke-width:1.4}
.zk-lleno{fill:${TINTA};stroke:none}.zk-verdeTrazo{stroke:#4d6b3a}.zk-purpuraTrazo{stroke:#7a3d8f}
.zk-capa-aguada *{stroke:none!important}
.zk-capa-aguada .zk-lleno,.zk-capa-aguada .zk-verdeTrazo,.zk-capa-aguada .zk-purpuraTrazo{fill:none!important}
.zk-capa-aguada .zk-tinte{opacity:.5}
.zk-capa-aguada .zk-verde{fill:#8fae6b}.zk-capa-aguada .zk-azul{fill:#7fa7d9}.zk-capa-aguada .zk-purpura{fill:#9b6bb5}
.zk-capa-aguada .zk-rojo{fill:#c25147}.zk-capa-aguada .zk-naranja{fill:#e0904a}.zk-capa-aguada .zk-rosa{fill:#e3a0b4}
.zk-capa-aguada .zk-ocre{fill:#d6ab55}.zk-capa-aguada .zk-amarillo{fill:#e9c844}
.zk-capa-aguada .zk-blanco{fill:#fffdf6;opacity:.95}.zk-capa-aguada .zk-negro{fill:#2b1d2e;opacity:.8}
.zk-capa-aguada .zk-gris{fill:#a7a196}.zk-capa-aguada .zk-marron{fill:#8a6a45}
.zk-capa-tinta .zk-tinte,.zk-capa-repaso .zk-tinte{stroke:none!important;fill:none!important}
.zk-capa-repaso{opacity:.28}.zk-capa-repaso .zk-lleno{opacity:0}
`.replace(/\n/g, '');
const svgs = ids.map((id) => dibujar(id, ESTILO).replace(' class="zk-planta"', ''));

// 2. Se dibujan en un navegador (canvas) y se guardan como WebP con transparencia
let chromium;
try { ({ chromium } = await import('playwright')); } catch {
  console.log('✘ Falta playwright. Instálalo una vez con:  npm i -D playwright  y  npx playwright install chromium');
  process.exit(1);
}
const COLS = 6;
const CHICA = { w: 200, h: 260 }; // celda de la hoja: sirve hasta ~100 px en pantalla
const GRANDE = { w: 400, h: 520 }; // cabecera del capítulo y leyenda: hasta ~200 px en pantalla
const navegador = await chromium.launch();
const pagina = await navegador.newPage();
const { hoja, grandes } = await pagina.evaluate(async ({ svgs, COLS, CHICA, GRANDE }) => {
  const cargar = (svg) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  const imgs = await Promise.all(svgs.map(cargar));
  const webp = (c) => c.toDataURL('image/webp', 0.86).split(',')[1];
  const filas = Math.ceil(imgs.length / COLS);
  const c = document.createElement('canvas'); c.width = COLS * CHICA.w; c.height = filas * CHICA.h;
  const x = c.getContext('2d');
  imgs.forEach((im, n) => x.drawImage(im, (n % COLS) * CHICA.w, Math.floor(n / COLS) * CHICA.h, CHICA.w, CHICA.h));
  const grandes = imgs.map((im) => { const g = document.createElement('canvas'); g.width = GRANDE.w; g.height = GRANDE.h; g.getContext('2d').drawImage(im, 0, 0, GRANDE.w, GRANDE.h); return webp(g); });
  return { hoja: webp(c), grandes };
}, { svgs, COLS, CHICA, GRANDE });
await navegador.close();

let bytes = 0;
const guardar = (nombre, b64) => { const buf = Buffer.from(b64, 'base64'); writeFileSync(join(destino, nombre), buf); bytes += buf.length; };
guardar('hoja.webp', hoja);
const archivo = (id) => id.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // cizaña → cizana.webp (sin ñ ni tildes en el nombre)
ids.forEach((id, n) => guardar(`${archivo(id)}.webp`, grandes[n]));
const version = Date.now().toString(36); // cambia con cada generación: el navegador no usa una hoja vieja
writeFileSync(join(raiz, 'src', 'pages', 'libro', 'bocetosHoja.js'),
`// Ruta: C:\\Users\\TIP\\Documents\\zazuweb\\frontend\\src\\pages\\libro\\bocetosHoja.js
// Archivo creado por pruebas/libro/generarBocetos.mjs: no editar a mano.
// Orden de las plantas en public/libro/bocetos/hoja.webp (${COLS} columnas).
export const HOJA = { cols: ${COLS}, filas: ${Math.ceil(ids.length / COLS)}, version: '${version}' };
export const ORDEN = ${JSON.stringify(ids)};
`);
console.log(`✔ hoja.webp + ${ids.length} bocetos grandes en public/libro/bocetos (${Math.round(bytes / 1024)} KB)`);

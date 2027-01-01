// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\libro\generarBocetos.mjs
// Crea los bocetos del libro como archivos SVG estáticos en public/libro/bocetos/:
//   <id>.svg        sin filtros (índice, línea del tiempo, tarjetas y todo en celular)
//   <id>-pluma.svg  con temblor de pluma y aguada (solo los grandes, en computadora)
// La página los muestra como <img>: el navegador los dibuja una vez y los guarda, en vez de tener
// miles de trazos vivos en la página (eso era lo que ponía lento al celular).
// Se corre cuando se agrega o cambia una planta en src/pages/libro/PlantasBoceto.jsx:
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

const entrada = join(cache, 'entrada.jsx');
writeFileSync(entrada, `
import { renderToStaticMarkup } from 'react-dom/server';
import { PlantaSvg, plantasIds } from ${JSON.stringify(join(raiz, 'src', 'pages', 'libro', 'PlantasBoceto.jsx'))};
export const ids = plantasIds();
export const dibujar = (id, pluma, estilo) => renderToStaticMarkup(<PlantaSvg id={id} pluma={pluma} estilo={estilo} />);
`);
const salida = join(cache, 'bocetos.mjs');
await build({ entryPoints: [entrada], bundle: true, platform: 'node', format: 'esm', outfile: salida, logLevel: 'error', jsx: 'automatic',
  external: ['react', 'react/*', 'react-dom', 'react-dom/*'] }); // React se carga tal cual desde node_modules
const { ids, dibujar } = await import(pathToFileURL(salida).href + '?t=' + Date.now());

// Mismo estilo que libroZelkova.css (.zk-planta), con la tinta ya resuelta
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

let bytes = 0;
for (const id of ids) {
  for (const pluma of [false, true]) {
    const svg = dibujar(id, pluma, ESTILO).replace(' class="zk-planta"', '');
    writeFileSync(join(destino, `${id}${pluma ? '-pluma' : ''}.svg`), svg);
    bytes += svg.length;
  }
}
console.log(`✔ ${ids.length * 2} bocetos en public/libro/bocetos (${Math.round(bytes / 1024)} KB sin comprimir)`);

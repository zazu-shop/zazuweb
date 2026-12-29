// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\correr.mjs
// Pruebas del Taller de cartas de D&D. Se corren con:  npm run probar-cartas
// Empaqueta cada prueba con esbuild (viene con Vite) y la ejecuta en Node. Si alguna encuentra problemas,
// los lista y termina con error (sirve para revisar antes de subir cambios).
import { build } from 'esbuild';
import { mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const salida = join(aqui, '..', '..', 'node_modules', '.cache', 'pruebas-cartas');
mkdirSync(salida, { recursive: true });
const pruebas = readdirSync(aqui).filter((f) => f.endsWith('.prueba.js')).sort();
const filtro = process.argv[2]; // npm run probar-cartas -- mazos  (solo las que contengan «mazos»)

let fallas = 0;
const t0 = Date.now();
for (const archivo of pruebas.filter((f) => !filtro || f.includes(filtro))) {
  const destino = join(salida, archivo.replace(/\.js$/, '.mjs'));
  await build({
    entryPoints: [join(aqui, archivo)], bundle: true, platform: 'node', format: 'esm', outfile: destino, logLevel: 'error', jsx: 'automatic', // como Vite: los .jsx no necesitan importar React
    loader: { '.png': 'empty', '.jpg': 'empty', '.webp': 'empty', '.svg': 'empty', '.css': 'empty' },
  });
  const inicio = Date.now();
  const { default: probar } = await import(pathToFileURL(destino).href);
  const { nombre, total, problemas } = await probar();
  const ok = problemas.length === 0;
  if (!ok) fallas++;
  console.log(`${ok ? '✔' : '✘'} ${nombre}: ${total} casos, ${problemas.length} problemas (${((Date.now() - inicio) / 1000).toFixed(1)} s)`);
  if (!ok) console.log([...new Set(problemas)].slice(0, 25).map((p) => `   · ${p}`).join('\n'));
}
console.log(`\n${fallas ? `✘ ${fallas} prueba(s) con problemas` : '✔ Todo en orden'} · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(fallas ? 1 : 0);

// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\ia\piloto.mjs
// Piloto: ¿el DM IA se equivoca menos con herramientas que con órdenes @? ¿Cuánto cuesta cada forma?
// Manda 20 situaciones de partida al modelo real (Ollama) de tres formas y escribe un informe.
//
// Desde la carpeta frontend:
//   node --env-file=.env.local pruebas/ia/piloto.mjs --seco         ← sin llamar a la IA: tamaño de lo que se manda
//   node --env-file=.env.local pruebas/ia/piloto.mjs                ← las 20 situaciones × 3 formas (≈ 60 llamadas)
//   node --env-file=.env.local pruebas/ia/piloto.mjs --repetir=2    ← cada una dos veces (más confiable, el doble de gasto)
//   node --env-file=.env.local pruebas/ia/piloto.mjs --modos=A,B --solo=bajar
// Lee OLLAMA_API_KEY (y si están, OLLAMA_URL, DM_IA_MODELO) del entorno. La clave nunca se muestra ni se guarda.
// El informe queda en pruebas/ia/informes/ (sin claves): pásame el .md.
import { build } from 'esbuild';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const arg = (k, d = '') => (process.argv.find((a) => a.startsWith(`--${k}=`)) || '').split('=')[1] || (process.argv.includes(`--${k}`) ? true : d);
const seco = !!arg('seco');
const modos = String(arg('modos', 'A,B,C')).toUpperCase().split(',').filter((m) => ['A', 'B', 'C'].includes(m));
const repetir = Math.max(1, Math.min(5, Number(arg('repetir', 1)) || 1));
const solo = arg('solo', '') === true ? '' : arg('solo', '');

const cache = join(aqui, '..', '..', 'node_modules', '.cache', 'piloto-ia');
mkdirSync(cache, { recursive: true });
const destino = join(cache, 'piloto.nucleo.mjs');
await build({ entryPoints: [join(aqui, 'piloto.nucleo.js')], bundle: true, platform: 'node', format: 'esm', outfile: destino, logLevel: 'error',
  loader: { '.png': 'empty', '.jpg': 'empty', '.webp': 'empty', '.svg': 'empty', '.css': 'empty' } });
const nucleo = await import(pathToFileURL(destino).href);
const { SITUACIONES } = nucleo;

if (seco) {
  // Sin llamar a nadie: cuánto pesa lo que se mandaría en cada forma (≈ 4 caracteres por token)
  const lista = SITUACIONES.filter((s) => !solo || String(solo).split(',').some((x) => x.trim() && s.id.includes(x.trim())));
  for (const modo of modos) {
    const pesos = lista.map((s) => {
      const { msgs } = nucleo._armar(s, modo);
      const herr = nucleo.MODOS[modo].herramientas ? JSON.stringify(nucleo.herramientasPara(nucleo.MODOS[modo].herramientas)).length : 0;
      return { msgs: msgs.reduce((a, x) => a + x.content.length, 0), herr };
    });
    const prom = (k) => Math.round(pesos.reduce((a, x) => a + x[k], 0) / (pesos.length || 1) / 4);
    console.log(`${modo} · ${nucleo.MODOS[modo].nombre}: ≈ ${prom('msgs')} tokens de mensajes + ${prom('herr')} de herramientas por llamada`);
  }
  process.exit(0);
}

if (!process.env.OLLAMA_API_KEY) {
  console.error('Falta OLLAMA_API_KEY. Corre el piloto desde la carpeta frontend así:\n  node --env-file=.env.local pruebas/ia/piloto.mjs');
  process.exit(1);
}
const modelo = process.env.DM_IA_MODELO || 'gpt-oss:120b';
const llamadas = SITUACIONES.filter((s) => !solo || String(solo).split(',').some((x) => x.trim() && s.id.includes(x.trim()))).length * modos.length * repetir;
console.log(`Piloto con ${modelo}: ${llamadas} respuestas (formas ${modos.join(', ')}). Gasto estimado: menos de US$ ${(llamadas * 0.0015).toFixed(2)}.`);
console.log('Empieza en 5 s (Ctrl+C para cancelar)…');
await new Promise((r) => setTimeout(r, 5000));

const t0 = Date.now();
const res = await nucleo.default({ fetchFn: fetch, env: process.env, modos, repetir, solo, alAvanzar: (l) => console.log(l) });
const fecha = new Date().toISOString().slice(0, 16).replace('T', ' ');
const dir = join(aqui, 'informes'); mkdirSync(dir, { recursive: true });
const base = join(dir, `piloto-${fecha.replace(/[: ]/g, '-')}`);
writeFileSync(`${base}.md`, nucleo.informe(res, { modelo, fecha }));
writeFileSync(`${base}.json`, JSON.stringify({ modelo, fecha, ...res }, null, 1));
console.log('');
for (const r of res.resumen) console.log(`${r.modo} · ${r.nombre}: ${r.perfectas}/${r.respuestas} perfectas · ${Math.round(r.aciertos * 100)}% aciertos · ${Math.round(r.tokensIn)}+${Math.round(r.tokensOut)} tokens · US$ ${r.usd.toFixed(5)} · ${r.seg.toFixed(1)} s`);
console.log(`\nListo en ${Math.round((Date.now() - t0) / 1000)} s. Informe: ${base}.md`);
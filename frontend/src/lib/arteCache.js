// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\lib\arteCache.js
// Artes de personajes y fondos de mapa guardados en el navegador (Cache Storage): se descargan de Supabase una
// sola vez y en las siguientes sesiones salen del equipo. Cada versión subida tiene su propia dirección (?v=…),
// así que un arte nuevo nunca muestra el viejo. Se guardan como mucho 200; los más antiguos se borran.
// Sin Cache Storage, o si la imagen no deja leerse, se usa la dirección de siempre.
import { useEffect, useState } from 'react';

const NOMBRE = 'zazu-arte-v1';
const MAX = 200;
const listos = new Map(); // url → url local (blob:) o la misma url si no se pudo guardar
const enCurso = new Map();

export const cacheable = (u) => typeof u === 'string' && /^https?:\/\//.test(u) && typeof caches !== 'undefined' && typeof URL?.createObjectURL === 'function';

async function podar(c) {
  try { const ks = await c.keys(); for (const k of ks.slice(0, Math.max(0, ks.length - MAX))) await c.delete(k); } catch { /* sin espacio para podar: no pasa nada */ }
}

export function cargarArte(u) {
  if (!cacheable(u)) return Promise.resolve(u);
  if (listos.has(u)) return Promise.resolve(listos.get(u));
  if (enCurso.has(u)) return enCurso.get(u);
  const p = (async () => {
    let local = u;
    try {
      const c = await caches.open(NOMBRE);
      let r = await c.match(u);
      if (!r) {
        const f = await fetch(u, { mode: 'cors' });
        if (!f.ok) throw new Error(String(f.status));
        await c.put(u, f.clone());
        r = f;
        podar(c);
      }
      local = URL.createObjectURL(await r.blob());
    } catch { local = u; }
    listos.set(u, local);
    enCurso.delete(u);
    return local;
  })();
  enCurso.set(u, p);
  return p;
}

// Dirección para mostrar: '' mientras se busca en el equipo (así no se descarga dos veces), luego la local
export function useArte(u) {
  const [, setListo] = useState(0);
  const ya = cacheable(u) ? listos.get(u) : u;
  useEffect(() => {
    if (ya !== undefined || !cacheable(u)) return undefined;
    let vivo = true;
    cargarArte(u).then(() => { if (vivo) setListo((n) => n + 1); });
    return () => { vivo = false; };
  }, [u, ya]);
  return ya ?? '';
}
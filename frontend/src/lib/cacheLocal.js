// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\lib\cacheLocal.js
// Caché del navegador en IndexedDB (clave → valor): guarda lo que ya se descargó para no volver a pedirlo a
// Supabase al recargar. Si el navegador no tiene IndexedDB (o está en modo privado y falla), no guarda nada y
// todo sigue funcionando igual.
const BASE = 'zazu-cache';
const ALMACEN = 'kv';
let abierta = null;

function abrir() {
  if (abierta) return abierta;
  abierta = new Promise((ok) => {
    try {
      if (typeof indexedDB === 'undefined') { ok(null); return; }
      const r = indexedDB.open(BASE, 1);
      r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(ALMACEN)) r.result.createObjectStore(ALMACEN); };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ok(null);
      r.onblocked = () => ok(null);
    } catch { ok(null); }
  });
  return abierta;
}

function pedir(modo, hacer) {
  return abrir().then((db) => new Promise((ok) => {
    if (!db) { ok(null); return; }
    try {
      const q = hacer(db.transaction(ALMACEN, modo).objectStore(ALMACEN));
      q.onsuccess = () => ok(q.result ?? null);
      q.onerror = () => ok(null);
    } catch { ok(null); }
  }));
}

export const leerCache = (clave) => pedir('readonly', (s) => s.get(clave));
export const guardarCache = (clave, valor) => pedir('readwrite', (s) => s.put(valor, clave));
export const borrarCache = (clave) => pedir('readwrite', (s) => s.delete(clave));
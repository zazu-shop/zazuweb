// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\lib\musicaService.js
// La música de pago de 8 bits: si la cuenta la oye toda (pago, prueba de 7 días), empezar la prueba y descargar las
// partituras del servidor (/api/musica). Todo se guarda solo en memoria (nada en el navegador): al cerrar la página,
// las partituras se van, y la próxima vez el servidor vuelve a revisar el permiso.
import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';
import { agregarTemasPago, temasPagoCargados } from '../pages/cartas/comun/retro/musica8bit';

let cache = null; let cacheEn = 0; let cacheDe = null;
const oyentes = new Set();
const avisar = () => oyentes.forEach((f) => f(cache));

/** { sesion, completa, prueba_hasta, prueba_usada, prueba_activa } (una consulta cada 5 minutos como mucho) */
export async function estadoMusica({ fresco = false } = {}) {
  if (!supabase) return null;
  if (!fresco && cache && Date.now() - cacheEn < 5 * 60000) return cache;
  try {
    const { data, error } = await supabase.rpc('taller_musica_estado');
    cache = error ? null : data;
  } catch { cache = null; }
  cacheEn = Date.now(); avisar();
  return cache;
}

/** Lo que la cuenta oye fuera de una mesa (según el último estado conocido) */
export const musicaDeLaCuenta = () => !!cache?.completa;

/** Empieza la prueba gratis de 7 días (una por cuenta) */
export async function probarMusica() {
  const { data, error } = await supabase.rpc('taller_probar_musica');
  if (error) throw new Error(/ya usaste/i.test(error.message) ? 'Ya usaste tu prueba gratis de la música.' : /inicia/i.test(error.message) ? 'Inicia sesión para probar la música.' : 'No se pudo empezar la prueba. Inténtalo en un momento.');
  cache = data; cacheEn = Date.now(); avisar();
  return data;
}

/** Hook: el estado de la música de la cuenta */
export function useMusicaCuenta(userId) {
  const [estado, setEstado] = useState(cache);
  useEffect(() => {
    oyentes.add(setEstado);
    const otra = userId !== cacheDe; // cambió la cuenta (salir y entrar con otra): no usar lo guardado de la anterior
    cacheDe = userId;
    if (!userId) { cache = null; setEstado(null); return () => oyentes.delete(setEstado); }
    estadoMusica({ fresco: otra }).then(setEstado);
    return () => oyentes.delete(setEstado);
  }, [userId]);
  return estado;
}

// Descarga las partituras de pago (una vez por página). mesa: la mesa en la que está (ahí suena todo).
let enCurso = null;
export async function cargarMusicaPago({ mesa = null } = {}) {
  if (temasPagoCargados()) return true;
  if (enCurso) return enCurso;
  enCurso = (async () => {
    try {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      if (!token) return false;
      const r = await fetch(`/api/musica${mesa ? `?mesa=${encodeURIComponent(mesa)}` : ''}`, { headers: { Authorization: `Bearer ${token}` } });
      if (!r.ok) return false;
      const j = await r.json();
      if (!j?.temas) return false;
      agregarTemasPago(j.temas);
      return true;
    } catch { return false; } finally { enCurso = null; }
  })();
  return enCurso;
}

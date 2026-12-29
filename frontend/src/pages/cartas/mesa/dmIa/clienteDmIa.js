// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\dmIa\clienteDmIa.js
// Llamar al DM IA desde el navegador: va al servidor de Zazu (/api/dm-ia) con la sesión del jugador.
// Las claves de la IA (Ollama, Gemini) nunca pasan por aquí. La respuesta llega en vivo, trozo a trozo.
import { supabase } from '../../../../lib/supabaseClient';

async function token() {
  if (!supabase) return '';
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || '';
}

/** ¿El usuario puede crear mesas con DM IA? Devuelve { habilitado, hoy, mes, topeDia, topeMes } */
/** Por qué el modo narrativo no aparece (lo ve solo el administrador, para saber qué falta configurar) */
export const MOTIVOS_DM_IA = {
  sin_sesion: 'Inicia sesión con tu cuenta.',
  sesion_vencida: 'Tu sesión venció: sal y vuelve a entrar.',
  sin_api: 'No responde /api/dm-ia. En tu PC: reinicia «npm run dev» (con viteApiLocal.js en vite.config.js). En el sitio: despliega en Vercel la carpeta api (dm-ia.js y _lib).',
  sin_config: 'En Vercel faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY.',
  sin_motor: 'En Vercel falta la clave de la IA: agrega GEMINI_API_KEY (gratis, para probar) u OLLAMA_API_KEY y vuelve a desplegar.',
  sin_tabla: 'Falta correr en Supabase el archivo migrations_dm_ia_fase4.sql (y antes migrations_dm_ia.sql).',
  sin_permiso: 'Tu cuenta no tiene permiso: agrégala en el panel de admin, pestaña «Narrativo».',
  error: 'El servidor respondió con un error: revisa los registros de la función dm-ia en Vercel.',
};
export async function estadoDmIa() {
  try {
    const t = await token();
    if (!t) return { habilitado: false, motivo: 'sin_sesion' };
    const r = await fetch('/api/dm-ia', { headers: { Authorization: `Bearer ${t}` } });
    if (!r.ok) {
      // Para el aviso del admin: el código y lo que dijo el servidor (en Vercel, «FUNCTION_INVOCATION_FAILED» y su id)
      const cuerpo = await r.text().catch(() => '');
      return { habilitado: false, motivo: r.status === 404 ? 'sin_api' : 'error', detalle: `HTTP ${r.status}${cuerpo ? ` · ${cuerpo.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 160)}` : ''}` };
    }
    return await r.json();
  } catch { return { habilitado: false, motivo: 'sin_api' }; }
}

/**
 * Pide una respuesta al DM. onTrozo(textoAcumulado) se llama mientras escribe.
 * Devuelve el texto completo. Lanza un Error con un mensaje legible si algo falla.
 */
export async function pedirAlDm({ mesaId, historial, contexto, resumen = '' }, onTrozo, { senal } = {}) {
  const t = await token();
  if (!t) throw new Error('Inicia sesión para jugar en modo narrativo');
  const r = await fetch('/api/dm-ia', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
    body: JSON.stringify({ mesa_id: mesaId, historial, contexto, resumen }),
    signal: senal,
  });
  if (!r.ok || !r.body) {
    const j = await r.json().catch(() => ({}));
    const err = new Error(j.error || 'El DM no responde: inténtalo de nuevo');
    err.status = r.status; // 429 o 503: la IA está ocupada, vale la pena reintentar
    if (j.tope) err.tope = { cual: j.tope, puedeAmpliar: !!j.puedeAmpliar, quedaMes: Number(j.quedaMes) || 0, topeHoy: Number(j.topeHoy) || 0 }; // 402
    throw err;
  }
  const lector = r.body.getReader();
  const dec = new TextDecoder();
  let texto = '';
  for (;;) {
    const { value, done } = await lector.read();
    if (done) break;
    texto += dec.decode(value, { stream: true });
    onTrozo?.(texto);
  }
  return texto;
}

/** Resumen de campaña (solo el dueño): { titulo, resumen, pistas, pnj }. Lanza un Error legible si falla. */
export async function pedirResumen({ mesaId, historial, resumen = '' }) {
  const t = await token();
  if (!t) throw new Error('Inicia sesión para guardar el resumen');
  const r = await fetch('/api/dm-ia', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
    body: JSON.stringify({ mesa_id: mesaId, historial, resumen, modo: 'resumen' }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'No se pudo hacer el resumen');
  return j;
}

/** Trama secreta de la campaña (solo el dueño): el servidor la arma y la guarda; aquí vuelven solo { titulo, gancho, hitos } */
export async function pedirTrama({ mesaId, contexto = '' }) {
  const t = await token();
  if (!t) throw new Error('Inicia sesión para preparar la aventura');
  const r = await fetch('/api/dm-ia', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
    body: JSON.stringify({ mesa_id: mesaId, contexto, modo: 'trama' }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'No se pudo preparar la aventura');
  return j;
}

// ---------- Administración: quién puede crear mesas con DM IA (sin volver a desplegar)
const rpc = async (nombre, args) => {
  if (!supabase) throw new Error('Sin conexión con la base');
  const { data, error } = await supabase.rpc(nombre, args);
  if (error) throw new Error(error.message);
  return data;
};
export const listarDuenosIa = () => rpc('admin_dm_ia_duenos');
export const agregarDuenoIa = (email) => rpc('admin_dm_ia_agregar', { p_email: email });
export const quitarDuenoIa = (userId) => rpc('admin_dm_ia_quitar', { p_user_id: userId });
// Planes y consumo (SQL de la fase 5): el plan y el tope propio de un dueño; el consumo por mes y mesa
export const PLANES_DM_IA = [['invitado', 'Invitado'], ['prueba', 'Prueba'], ['mensual', 'Mensual'], ['por_uso', 'Por uso']];
export const cambiarPlanIa = (userId, plan, tope) => rpc('admin_dm_ia_plan', { p_user_id: userId, p_plan: plan, p_tope: tope === '' || tope == null ? null : Number(tope) });
export const consumoDmIa = (meses = 6) => rpc('dm_ia_consumo', { p_meses: meses });
/** Agrupa el consumo por mes: [{ mes, costo, respuestas, filas: [...] }] (filas por mesa, de mayor a menor gasto) */
export function consumoPorMes(filas = []) {
  const m = new Map();
  for (const f of filas) {
    const k = String(f.mes).slice(0, 7);
    if (!m.has(k)) m.set(k, { mes: k, costo: 0, respuestas: 0, filas: [] });
    const g = m.get(k);
    g.costo += Number(f.costo) || 0; g.respuestas += Number(f.respuestas) || 0; g.filas.push(f);
  }
  return [...m.values()].sort((a, b) => b.mes.localeCompare(a.mes)).map((g) => ({ ...g, filas: g.filas.sort((a, b) => (Number(b.costo) || 0) - (Number(a.costo) || 0)) }));
}

/** El dueño amplía el tope de gasto de hoy (de 0,5 a 5 US$ por vez; hasta 20 extra en el día). Devuelve lo ampliado hoy. */
export const ampliarTopeHoy = (usd) => rpc('dm_ia_ampliar_hoy', { p_usd: usd });
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\lib\tallerService.js
// Saldo, compras y extras del Taller (ver supabase/migrations_cobros.sql y api/taller-pago.js).
// El estado se lee una vez y se guarda en memoria unos minutos: abrir el mazo o imprimir no consulta la base.
import { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';

let cache = null; let cacheEn = 0; let enCurso = null;
const oyentes = new Set();
const avisar = () => oyentes.forEach((f) => f(cache));

/** El estado del Taller de la cuenta (null sin sesión o sin el SQL de cobros) */
export async function estadoTaller({ fresco = false } = {}) {
  if (!supabase) return null;
  if (!fresco && cache && Date.now() - cacheEn < 5 * 60000) return cache;
  if (enCurso) return enCurso;
  enCurso = (async () => {
    try {
      const { data, error } = await supabase.rpc('taller_estado');
      cache = error || !data?.sesion ? null : data;
    } catch { cache = null; }
    cacheEn = Date.now(); enCurso = null; avisar();
    return cache;
  })();
  return enCurso;
}
export const olvidarTaller = () => { cache = null; cacheEn = 0; };

/** Hook: el estado del Taller (se vuelve a leer al cambiar la sesión) */
export function useTaller(userId) {
  const [estado, setEstado] = useState(cache);
  useEffect(() => {
    oyentes.add(setEstado);
    if (userId) estadoTaller().then(setEstado); else setEstado(null);
    return () => oyentes.delete(setEstado);
  }, [userId]);
  return estado;
}

export async function productosTaller() {
  if (!supabase) return [];
  const { data, error } = await supabase.from('taller_productos').select('id, nombre, detalle, tipo, precio, minutos, dias, cupos').eq('activo', true).order('orden');
  if (error) throw new Error(error.message);
  return data || [];
}
export async function historialTaller() {
  const { data, error } = await supabase.rpc('taller_historial');
  if (error) throw new Error(error.message);
  return data || { compras: [], movimientos: [] };
}
export async function canjearCodigo(codigo) {
  const { data, error } = await supabase.rpc('taller_canjear', { p_codigo: codigo });
  if (error) throw new Error(error.message);
  await estadoTaller({ fresco: true });
  return data;
}
/** Gasta uno de los 2 armados automáticos gratis del día (con pase o admin no gasta). Lanza un error con el motivo si no quedan. */
export async function usarArmado() {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('taller_usar_armado');
  if (error) {
    if (/taller_usar_armado|PGRST202|42883/i.test(`${error.code} ${error.message}`) && !/TALLER_ARMADO/.test(error.message)) return null; // sin el SQL todavía: no se bloquea
    throw new Error(String(error.message || 'No se pudo armar.').replace(/^TALLER_ARMADO:\s*/, ''));
  }
  await estadoTaller({ fresco: true });
  return data;
}
/** Desbloquea un mapa para imprimirlo en alta calidad (gasta un token, salvo con pase o si ya estaba) */
export async function desbloquearMapa(mapaId, nombre = '') {
  const { data, error } = await supabase.rpc('taller_desbloquear_mapa', { p_mapa: mapaId, p_nombre: String(nombre || '').slice(0, 80) });
  if (error) throw new Error(String(error.message || 'No se pudo desbloquear el mapa.').replace(/^TALLER_MAPA:\s*/, ''));
  await estadoTaller({ fresco: true });
  return data;
}
/** Imprimir el mazo de un personaje: solo lo anota (los frentes en estilo normal son gratis y sin límite). */
export async function registrarImpresion(personajeId) {
  if (!supabase || !personajeId) return false;
  const { data, error } = await supabase.rpc('taller_registrar_impresion', { p_personaje: personajeId });
  if (error) return true; // sin el SQL de cobros no se bloquea nada
  await estadoTaller({ fresco: true });
  return !!data;
}
export async function codigoDePedido(numero) {
  if (!supabase) return null;
  const { data } = await supabase.rpc('taller_codigo_de_pedido', { p_order_number: numero });
  return data || null;
}

async function token() {
  const { data } = await supabase.auth.getSession();
  return data?.session?.access_token || '';
}
async function llamarPago(cuerpo) {
  const t = await token();
  if (!t) throw new Error('Inicia sesión para comprar');
  const r = await fetch('/api/taller-pago', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` }, body: JSON.stringify(cuerpo) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'No se pudo abrir Mercado Pago');
  return j;
}
/** Compra un producto: devuelve la dirección de Mercado Pago */
export const comprar = (producto, personaje = null) => llamarPago({ accion: 'comprar', producto, ...(personaje ? { personaje_id: personaje.id, personaje: personaje.nombre } : {}) });
export const renovarPase = (activar) => llamarPago({ accion: 'renovar', activar });
/** ¿El error al guardar un personaje es por falta de lugar en la nube? */
export const esFaltaDeCupo = (msg = '') => /TALLER_CUPOS/.test(String(msg));
export const textoError = (msg = '') => String(msg).replace(/^.*?(TALLER_CUPOS|TALLER_DEMO|TALLER_SALDO):\s*/, '');
export const esFaltaDeSaldo = (msg = '') => /TALLER_SALDO/.test(String(msg));

// ---------- Administrador (las funciones de la base rechazan a quien no es admin)
const rpcAdmin = async (fn, args = {}) => {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data;
};
export const adminResumenTaller = () => rpcAdmin('admin_taller_resumen');
export const adminLiberados = () => rpcAdmin('admin_taller_liberados').then((d) => d || []);
export const adminMesasActivas = () => rpcAdmin('admin_mesas_activas').then((d) => d || []);
export const adminRegalar = ({ email, minutos = 0, cupos = 0, dias = 0, tactico = null }) =>
  rpcAdmin('admin_taller_regalar', { p_email: email, p_minutos: Number(minutos) || 0, p_cupos: Number(cupos) || 0, p_dias: Number(dias) || 0, p_tactico: tactico });
// Saldo de la cuenta de Ollama (lo pide el servidor con su clave): { ollama, error }
export async function adminSaldoOllama() {
  try {
    const { data } = await supabase.auth.getSession();
    const t = data?.session?.access_token;
    if (!t) return { ollama: null, error: 'Sin sesión' };
    const r = await fetch('/api/dm-ia?ollama=1', { headers: { Authorization: `Bearer ${t}` } });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j) return { ollama: null, error: j?.error || `El servidor respondió ${r.status}` };
    return { ollama: j.ollama || null, error: j.error || '' };
  } catch (e) { return { ollama: null, error: e.message }; }
}

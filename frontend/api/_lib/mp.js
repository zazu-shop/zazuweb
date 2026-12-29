// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\api\_lib\mp.js
// Utilidades compartidas por las funciones de Mercado Pago (carpeta con "_" = no es un endpoint).
import crypto from "node:crypto";

// Acepta "zazuweb-plum.vercel.app", "https://zazuweb-plum.vercel.app/" o con ruta: siempre devuelve "https://dominio".
function normalizarSitio(valor) {
  let v = String(valor || "").trim();
  if (!v) return "";
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
  try {
    return new URL(v).origin;
  } catch {
    return "";
  }
}

export function leerEntorno(env = process.env) {
  return {
    mpToken: env.MP_ACCESS_TOKEN || "",
    mpSecret: env.MP_WEBHOOK_SECRET || "",
    supabaseUrl: (env.SUPABASE_URL || env.VITE_SUPABASE_URL || "").replace(/\/$/, ""),
    supabaseKey: env.SUPABASE_SERVICE_ROLE_KEY || "",
    siteUrl: normalizarSitio(env.SITE_URL),
  };
}

// Llama a una función de Postgres (RPC) con la clave secreta de Supabase.
export async function rpc(entorno, fetchFn, nombre, args) {
  const cabeceras = { "Content-Type": "application/json", apikey: entorno.supabaseKey };
  // Las claves antiguas (JWT) también van en Authorization; las nuevas "sb_secret_…" solo en apikey.
  if (entorno.supabaseKey.startsWith("eyJ")) cabeceras.Authorization = `Bearer ${entorno.supabaseKey}`;

  const r = await fetchFn(`${entorno.supabaseUrl}/rest/v1/rpc/${nombre}`, {
    method: "POST",
    headers: cabeceras,
    body: JSON.stringify(args),
  });
  const texto = await r.text();
  if (!r.ok) throw new Error(`RPC ${nombre} falló (${r.status}): ${texto}`);
  return texto ? JSON.parse(texto) : null;
}

// Lee o cambia una tabla con la clave secreta de Supabase (PostgREST).
export async function rest(entorno, fetchFn, ruta, opciones = {}) {
  const cabeceras = { "Content-Type": "application/json", apikey: entorno.supabaseKey, Prefer: "return=minimal" };
  if (entorno.supabaseKey.startsWith("eyJ")) cabeceras.Authorization = `Bearer ${entorno.supabaseKey}`;
  const r = await fetchFn(`${entorno.supabaseUrl}${ruta}`, { ...opciones, headers: { ...cabeceras, ...(opciones.headers || {}) } });
  const texto = await r.text();
  if (!r.ok) throw new Error(`Supabase ${ruta.split("?")[0]} falló (${r.status}): ${texto.slice(0, 200)}`);
  return texto ? JSON.parse(texto) : null;
}

// Dirección del sitio para las vueltas y avisos de Mercado Pago. Orden: SITE_URL; en producción, el dominio que
// Vercel da al proyecto (VERCEL_PROJECT_PRODUCTION_URL); y solo en vistas previas o en local, el de la petición.
// Así nadie puede cambiar a dónde avisa Mercado Pago mandando otra cabecera Host.
export function sitioDe(entorno, env = {}, req = {}) {
  if (entorno.siteUrl) return entorno.siteUrl;
  if (env.VERCEL_ENV === "production" && env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${String(env.VERCEL_PROJECT_PRODUCTION_URL).replace(/^https?:\/\//, "").replace(/\/$/, "")}`;
  const host = String(req.headers?.["x-forwarded-host"] || req.headers?.host || "").split(",")[0].trim();
  return /^[a-z0-9.-]+(:\d+)?$/i.test(host) ? `${/^(localhost|127\.)/.test(host) ? "http" : "https"}://${host}` : "";
}

// Llama a la API de Mercado Pago.
export async function mp(entorno, fetchFn, ruta, opciones = {}) {
  const r = await fetchFn(`https://api.mercadopago.com${ruta}`, {
    ...opciones,
    headers: {
      Authorization: `Bearer ${entorno.mpToken}`,
      "Content-Type": "application/json",
      ...(opciones.headers || {}),
    },
  });
  const texto = await r.text();
  if (!r.ok) throw new Error(`Mercado Pago ${ruta} falló (${r.status}): ${texto}`);
  return texto ? JSON.parse(texto) : null;
}

// Verifica la firma "x-signature" que Mercado Pago agrega a cada aviso.
// Plantilla oficial: id:<data.id>;request-id:<x-request-id>;ts:<ts>;   (se omite la parte que no venga)
export function verificarFirma({ secreto, firma, requestId, dataId }) {
  if (!secreto || !firma) return false;

  const partes = {};
  String(firma)
    .split(",")
    .forEach((par) => {
      const i = par.indexOf("=");
      if (i > 0) partes[par.slice(0, i).trim()] = par.slice(i + 1).trim();
    });
  if (!partes.ts || !partes.v1) return false;

  let manifiesto = "";
  if (dataId !== undefined && dataId !== null && dataId !== "") manifiesto += `id:${String(dataId).toLowerCase()};`;
  if (requestId) manifiesto += `request-id:${requestId};`;
  manifiesto += `ts:${partes.ts};`;

  const esperado = crypto.createHmac("sha256", secreto).update(manifiesto).digest("hex");
  const a = Buffer.from(esperado);
  const b = Buffer.from(partes.v1);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
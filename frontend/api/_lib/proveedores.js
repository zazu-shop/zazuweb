// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\api\_lib\proveedores.js
// Motores de IA del DM: Ollama Cloud (de pago, el principal) y Gemini (capa gratuita de la API de Google, para
// probar sin gastar). Las dos claves viven solo en el servidor (variables de Vercel). Cada mesa elige su motor
// (estado.dmIa.motor); si ese motor no está configurado, se usa el otro.
//
// Variables:
//   OLLAMA_API_KEY, OLLAMA_URL, DM_IA_MODELO, DM_IA_POR_MINUTO, DM_IA_PRECIO_IN/OUT      (Ollama)
//   GEMINI_API_KEY, DM_IA_MODELO_GEMINI, DM_IA_POR_MINUTO_GEMINI, DM_IA_PRECIO_GEMINI_IN/OUT  (Gemini)
//   DM_IA_MOTOR: el motor por defecto para mesas nuevas ("ollama" o "gemini")
import dns from "node:dns";
import { MODELO_POR_DEFECTO, PRECIOS, leerStream } from "./dmIa.js";

export const MODELO_GEMINI = "gemini-3.8-flash";
const URL_GEMINI = "https://generativelanguage.googleapis.com/v1beta/openai";

export function leerProveedores(env = {}) {
  const lista = {};
  if (env.OLLAMA_API_KEY) {
    const modelo = env.DM_IA_MODELO || MODELO_POR_DEFECTO;
    const base = PRECIOS[modelo] || PRECIOS[MODELO_POR_DEFECTO];
    lista.ollama = {
      id: "ollama", nombre: "Ollama", gratis: false, clave: env.OLLAMA_API_KEY,
      url: (env.OLLAMA_URL || "https://ollama.com").replace(/\/$/, ""), modelo,
      porMinuto: Number(env.DM_IA_POR_MINUTO) || 12,
      precio: [Number(env.DM_IA_PRECIO_IN) || base[0], Number(env.DM_IA_PRECIO_OUT) || base[1]],
    };
  }
  if (env.GEMINI_API_KEY) {
    lista.gemini = {
      id: "gemini", nombre: "Gemini (prueba)", gratis: !Number(env.DM_IA_PRECIO_GEMINI_IN), clave: env.GEMINI_API_KEY,
      url: URL_GEMINI, modelo: env.DM_IA_MODELO_GEMINI || MODELO_GEMINI,
      // La capa gratuita de Gemini permite pocas llamadas por minuto (y las comparte todo el proyecto)
      porMinuto: Number(env.DM_IA_POR_MINUTO_GEMINI) || 8,
      precio: [Number(env.DM_IA_PRECIO_GEMINI_IN) || 0, Number(env.DM_IA_PRECIO_GEMINI_OUT) || 0],
    };
  }
  return lista;
}

/** El motor de la mesa: el que eligió (si está configurado), o el de por defecto, o el que haya */
export function proveedorDeMesa(lista, cfg = {}, defecto = "") {
  return lista[cfg?.motor] || lista[defecto] || lista.ollama || lista.gemini || null;
}

/** Lo que el navegador puede saber de los motores (sin claves) */
export const publicos = (lista) => Object.values(lista).map((p) => ({ id: p.id, nombre: p.nombre, modelo: p.modelo, gratis: p.gratis, precio: p.precio }));

export const costoDe = (p, tokensIn, tokensOut) => (tokensIn * p.precio[0] + tokensOut * p.precio[1]) / 1e6;

const estimar = (mensajes) => Math.ceil(mensajes.reduce((t, m) => t + String(m.content || "").length, 0) / 4);

// Algunas redes (sobre todo en Windows con Node 18) intentan IPv6 primero y se cuelgan: «fetch failed». Con IPv4
// primero se conecta igual en todas partes (en Vercel no cambia nada).
try { dns.setDefaultResultOrder?.("ipv4first"); } catch { /* sin dns: navegador o pruebas */ }

/** fetch con un reintento si falla la conexión (no la respuesta), y un error que dice por qué */
async function conectar(p, fetchFn, url, init) {
  for (let intento = 0; ; intento += 1) {
    try {
      // Tope de 2 minutos por respuesta: si el motor se cuelga, no queda la función de Vercel corriendo (y cobrando)
      const senal = typeof AbortSignal !== "undefined" && AbortSignal.timeout ? AbortSignal.timeout(120000) : undefined;
      return await fetchFn(url, senal ? { ...init, signal: senal } : init);
    } catch (e) {
      const causa = e?.cause?.code || e?.cause?.name || e?.code || "";
      console.error(`[dm-ia] ${p.id}: no se pudo conectar con ${url.replace(/\/api\/.*|\/chat\/.*/, "")} (${causa || "sin código"}): ${e?.cause?.message || e?.message || e}`);
      if (e?.name === "TimeoutError" || e?.name === "AbortError") { const err = new Error(`${p.nombre} tardó demasiado en responder: inténtalo de nuevo`); err.status = 503; throw err; }
      if (intento === 0) { await new Promise((r) => setTimeout(r, 1200)); continue; }
      const err = new Error(`No se pudo conectar con ${p.nombre}${causa ? ` (${causa})` : ""}: revisa tu internet, el antivirus o el proxy de esta PC`);
      err.status = 502;
      throw err;
    }
  }
}

function errorDe(p, status) {
  const err = new Error(
    status === 402 ? "La cuenta de Ollama se quedó sin saldo"
      : status === 429 ? (p.id === "gemini" ? "Gemini gratis llegó a su límite: espera un minuto" : "El DM necesita un respiro: espera unos segundos")
        : status === 401 || status === 403 ? `La clave de ${p.nombre} no es válida (revísala en Vercel o en .env.local)`
          : status === 503 ? `${p.nombre} está saturado ahora: inténtalo en un minuto${p.id === "gemini" ? " o cambia el motor a Ollama" : ""}`
          : "El DM no responde: inténtalo de nuevo",
  );
  err.status = status === 402 || status === 429 || status === 503 ? status : 502;
  return err;
}

// Gemini (compatible con OpenAI): el razonamiento cuenta dentro de los tokens de salida, por eso se le da más margen
const cuerpoGemini = (p, { messages, maxTokens, temperatura, stream }, simple = false) => ({
  model: p.modelo, messages, temperature: temperatura, max_tokens: maxTokens * 2 + 512,
  ...(simple ? {} : { reasoning_effort: "low" }),
  ...(stream ? { stream: true, ...(simple ? {} : { stream_options: { include_usage: true } }) } : {}),
});

async function pedirGemini(p, opciones, fetchFn) {
  const ir = (simple) => conectar(p, fetchFn, `${p.url}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${p.clave}`, "Content-Type": "application/json" },
    body: JSON.stringify(cuerpoGemini(p, opciones, simple)),
  });
  const r = await ir(false);
  // Si el modelo no acepta alguna opción (razonamiento o uso en el streaming), se reintenta una vez sin ellas
  return r.status === 400 ? ir(true) : r;
}

/** Respuesta en streaming: onTexto recibe cada trozo. Devuelve { tokensIn, tokensOut }. */
export async function chatStream(p, { messages, maxTokens, temperatura = 0.8 }, fetchFn, onTexto) {
  let r;
  if (p.id === "gemini") {
    r = await pedirGemini(p, { messages, maxTokens, temperatura, stream: true }, fetchFn);
  } else {
    r = await conectar(p, fetchFn, `${p.url}/api/chat`, {
      method: "POST",
      headers: { Authorization: `Bearer ${p.clave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: p.modelo, messages, stream: true, think: p.modelo.startsWith("gpt-oss") ? "low" : false, options: { num_predict: maxTokens, temperature: temperatura } }),
    });
  }
  if (!r.ok || !r.body) {
    const t = await r.text().catch(() => "");
    console.error(`[dm-ia] ${p.id}`, r.status, t.slice(0, 300));
    throw errorDe(p, r.status);
  }
  const modelo = p.modelo;
  return { r, modelo, leer: async () => ({ ...(await (p.id === "gemini" ? leerSse(r.body, onTexto, estimar(messages)) : leerStream(r.body, onTexto))), modelo }) };
}

/** Respuesta entera (para resumen y trama, que vuelven en JSON). Devuelve { texto, tokensIn, tokensOut }. */
export async function chatJson(p, { messages, maxTokens, temperatura = 0.7 }, fetchFn) {
  let r;
  if (p.id === "gemini") {
    r = await pedirGemini(p, { messages, maxTokens, temperatura, stream: false }, fetchFn);
  } else {
    r = await conectar(p, fetchFn, `${p.url}/api/chat`, {
      method: "POST",
      headers: { Authorization: `Bearer ${p.clave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: p.modelo, messages, stream: false, format: "json", think: p.modelo.startsWith("gpt-oss") ? "low" : false, options: { num_predict: maxTokens, temperature: temperatura } }),
    });
  }
  if (!r.ok) {
    const t = await r.text().catch(() => "");
    console.error(`[dm-ia] ${p.id} json`, r.status, t.slice(0, 300));
    throw errorDe(p, r.status);
  }
  const j = await r.json();
  if (p.id === "gemini") {
    const texto = j?.choices?.[0]?.message?.content || "";
    return { texto, modelo: p.modelo, tokensIn: Number(j?.usage?.prompt_tokens) || estimar(messages), tokensOut: Number(j?.usage?.completion_tokens) || Math.ceil(texto.length / 4) };
  }
  return { texto: j?.message?.content || "", tokensIn: Number(j.prompt_eval_count) || 0, tokensOut: Number(j.eval_count) || 0 };
}

/** Lee el streaming de Gemini (formato OpenAI: líneas «data: {...}» y «data: [DONE]») */
export async function leerSse(cuerpo, onTexto, entradaEstimada = 0) {
  const lector = cuerpo.getReader();
  const dec = new TextDecoder();
  let resto = "";
  let salida = 0;
  const uso = { tokensIn: 0, tokensOut: 0 };
  const linea = (l) => {
    const s = l.trim();
    if (!s.startsWith("data:")) return;
    const d = s.slice(5).trim();
    if (!d || d === "[DONE]") return;
    let j;
    try { j = JSON.parse(d); } catch { return; }
    const t = j?.choices?.[0]?.delta?.content;
    if (t) { onTexto(t); salida += t.length; }
    if (j?.usage) {
      uso.tokensIn = Number(j.usage.prompt_tokens) || uso.tokensIn;
      uso.tokensOut = Number(j.usage.completion_tokens) || uso.tokensOut;
    }
  };
  for (;;) {
    const { value, done } = await lector.read();
    if (done) break;
    resto += dec.decode(value, { stream: true });
    const partes = resto.split("\n");
    resto = partes.pop();
    partes.forEach(linea);
  }
  linea(resto);
  if (!uso.tokensIn) uso.tokensIn = entradaEstimada;
  if (!uso.tokensOut) uso.tokensOut = Math.ceil(salida / 4);
  return uso;
}
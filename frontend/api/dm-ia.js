// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\api\dm-ia.js
// El DM IA de las mesas narrativas.
// GET  /api/dm-ia   → ¿puede este usuario crear mesas con DM IA? Su gasto, sus topes y los motores configurados.
// POST /api/dm-ia   { mesa_id, historial: [{ role, content }], contexto, resumen }  → narración en streaming (texto plano)
// POST /api/dm-ia   { mesa_id, historial, resumen, modo: 'resumen' }  → JSON { titulo, resumen, pistas, pnj } (el dueño o el relevo)
// POST /api/dm-ia   { mesa_id, contexto, modo: 'trama' }  → arma y guarda la trama secreta → { titulo, gancho, hitos } (solo el dueño)
// Cabecera: Authorization: Bearer <token de sesión de Supabase del jugador>
//
// Seguridad y costos:
// - Las claves de los motores (OLLAMA_API_KEY, GEMINI_API_KEY) solo existen aquí, en el servidor. Cada mesa
//   elige su motor (Ollama de pago o Gemini gratis para probar); ver _lib/proveedores.js.
// - Solo responde en mesas narrativas cuyo DUEÑO está habilitado: en la tabla dm_ia_duenos (la maneja el admin
//   desde /admin/dm-ia, sin volver a desplegar) o, como respaldo, en DM_IA_DUENOS (ids separados por comas).
//   Quien pide puede ser cualquier jugador de la mesa (el relevo si el dueño se cae), pero SIEMPRE paga el dueño.
// - Topes: respuestas por minuto por mesa (según el motor), gasto diario y mensual por dueño (variables DM_IA_*).
// - Cada respuesta se anota en dm_ia_uso (motor, tokens y costo), base para cobrar más adelante.
import { leerEntorno } from "./_lib/mp.js";
import { limpiarPedido, mensajesDelDm, mensajesResumen, leerResumen, instruccionesTrama, leerTrama, historialDeEventos, hayPendienteEn, memoriaDe, soloResultadosPendientes, PRECIOS } from "./_lib/dmIa.js";
import { leerProveedores, proveedorDeMesa, publicos, costoDe, chatStream, chatJson } from "./_lib/proveedores.js";

function cabecerasSb(entorno) {
  const h = { "Content-Type": "application/json", apikey: entorno.supabaseKey };
  if (entorno.supabaseKey.startsWith("eyJ")) h.Authorization = `Bearer ${entorno.supabaseKey}`;
  return h;
}

async function sb(entorno, fetchFn, ruta, opciones = {}) {
  const r = await fetchFn(`${entorno.supabaseUrl}${ruta}`, { ...opciones, headers: { ...cabecerasSb(entorno), ...(opciones.headers || {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(`Supabase ${ruta.split("?")[0]} (${r.status}): ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}

export function leerEntornoDm(env = process.env) {
  return {
    ...leerEntorno(env),
    proveedores: leerProveedores(env),
    motorPorDefecto: env.DM_IA_MOTOR || "",
    duenos: String(env.DM_IA_DUENOS || "").split(",").map((s) => s.trim()).filter(Boolean),
    topeDia: Number(env.DM_IA_TOPE_DIA_USD) || 1,
    topeMes: Number(env.DM_IA_TOPE_MES_USD) || 5,
    maxSalida: Number(env.DM_IA_MAX_TOKENS) || 700,
    topeSitio: Number(env.DM_IA_TOPE_SITIO_DIA_USD) || 15,
    usdPorHora: Number(env.DM_IA_USD_POR_HORA) || 0.5, // uso justo: lo que cubre una hora vendida
    pausaMin: Number(env.DM_IA_PAUSA_MIN) || 10,       // tras esto sin respuestas, el reloj del saldo se pausa
    porMinutoDueno: Number(env.DM_IA_POR_MINUTO_DUENO) || 30,
    modeloRapido: String(env.DM_IA_MODELO_RAPIDO || "").trim(),
    env,
  };
}

// ¿Este usuario puede tener mesas con DM IA? (la variable de entorno o la tabla que maneja el admin), diciendo por qué no (para el aviso que ve el admin): { ok, sinTabla, topeMes }
// topeMes: el tope propio de ese dueño (su plan), si el admin le puso uno; si no, vale el de Vercel
async function consultarDueno(e, fetchFn, uid) {
  if (!uid) return { ok: false };
  const ruta = (cols) => `/rest/v1/dm_ia_duenos?user_id=eq.${encodeURIComponent(uid)}&select=${cols}`;
  try {
    let f;
    try { f = await sb(e, fetchFn, ruta("user_id,plan,tope_mes_usd,extra_dia,extra_hoy_usd")); } catch { f = await sb(e, fetchFn, ruta("user_id")); } // sin el SQL de la fase 5
    const tope = f?.[0]?.tope_mes_usd;
    // Lo que el dueño amplió el tope solo por hoy (día UTC, como el gasto)
    const extraHoy = f?.[0]?.extra_dia === hoyLima() ? Number(f[0].extra_hoy_usd) || 0 : 0;
    return { ok: e.duenos.includes(uid) || !!f?.length, plan: f?.[0]?.plan || "", extraHoy, ...(tope != null && tope !== "" ? { topeMes: Number(tope) } : {}) };
  } catch (err) {
    if (e.duenos.includes(uid)) return { ok: true };
    console.error("[dm-ia] dueños:", err.message);
    return { ok: false, sinTabla: true };
  }
}
// ¿Lleva la mesa ahora en lugar del dueño? (el relevo vigente de la tabla mesa_relevo; sin la tabla, no)
async function esRelevoDe(e, fetchFn, mesaId, uid, ahora) {
  try {
    const f = await sb(e, fetchFn, `/rest/v1/mesa_relevo?mesa_id=eq.${encodeURIComponent(mesaId)}&user_id=eq.${encodeURIComponent(uid)}&hasta=gt.${encodeURIComponent(ahora.toISOString())}&select=user_id`);
    return !!f?.length;
  } catch {
    return false;
  }
}
// Horas compradas del Taller (modo de pago): { puede, admin, pase, minutos } · sin el SQL de cobros: null
// El día de Perú (UTC−5, sin horario de verano): el tope de cada día cambia a la medianoche de Lima
const hoyLima = (t = Date.now()) => new Date(t - 5 * 3600000).toISOString().slice(0, 10);
async function tallerDe(e, fetchFn, uid) {
  try {
    return await sb(e, fetchFn, "/rest/v1/rpc/taller_puede_narrar", { method: "POST", body: JSON.stringify({ p_user: uid }) });
  } catch {
    return null;
  }
}
// ¿Es administrador del sitio? (se pregunta a Supabase con la sesión del propio usuario)
async function esAdminDe(e, fetchFn, token) {
  try {
    const r = await fetchFn(`${e.supabaseUrl}/rest/v1/rpc/is_admin`, { method: "POST", headers: { "Content-Type": "application/json", apikey: e.supabaseKey, Authorization: `Bearer ${token}` }, body: "{}" });
    return r.ok && (await r.json()) === true;
  } catch {
    return false;
  }
}

export function crearHandlerDmIa({ fetchFn = globalThis.fetch, env = process.env, ahora = () => new Date() } = {}) {
  return async function handler(req, res) {
    if (req.method !== "POST" && req.method !== "GET") {
      res.setHeader("Allow", "GET, POST");
      return res.status(405).json({ error: "Método no permitido" });
    }
    const e = leerEntornoDm(env);
    // GET: ¿este usuario puede crear mesas con DM IA? (y cuánto lleva gastado). No llama a la IA.
    if (req.method === "GET") {
      // Si no está habilitado, «motivo» dice por qué (la pantalla se lo muestra solo al administrador)
      const tk = String(req.headers?.authorization || "").replace(/^Bearer\s+/i, "");
      if (!tk) return res.status(200).json({ habilitado: false, motivo: "sin_sesion" });
      if (!e.supabaseUrl || !e.supabaseKey) return res.status(200).json({ habilitado: false, motivo: "sin_config" });
      try {
        const ru = await fetchFn(`${e.supabaseUrl}/auth/v1/user`, { headers: { apikey: e.supabaseKey, Authorization: `Bearer ${tk}` } });
        if (!ru.ok) return res.status(200).json({ habilitado: false, motivo: "sesion_vencida" });
        const u = await ru.json();
        // Panel de admin: el saldo de la cuenta de Ollama (GET https://ollama.com/api/balance). Responde
        // { included: { balance_usd, allowance_usd, period } | { session, weekly } (planes viejos), purchased: { balance_usd } }
        if (req.query?.ollama) {
          if (!(await esAdminDe(e, fetchFn, tk))) return res.status(403).json({ error: "Solo administradores" });
          if (!e.proveedores.ollama) return res.status(200).json({ ollama: null, error: "Falta OLLAMA_API_KEY en el servidor" });
          try {
            const cab = { headers: { Authorization: `Bearer ${e.proveedores.ollama.clave}` }, signal: AbortSignal.timeout(15000) };
            // Saldo y gasto real de los últimos 30 días (GET /api/usage?range=30d → totals.usage_usd)
            const [rb, ru] = await Promise.all([
              fetchFn(`${e.proveedores.ollama.url}/api/balance`, cab),
              fetchFn(`${e.proveedores.ollama.url}/api/usage?range=30d`, cab).catch(() => null),
            ]);
            const j = await rb.json().catch(() => null);
            const uso = ru?.ok ? await ru.json().catch(() => null) : null;
            if (!rb.ok) return res.status(200).json({ ollama: null, error: j?.error || `Ollama respondió ${rb.status}` });
            const inc = j?.included || {};
            const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : null);
            const incluido = num(inc.balance_usd);
            const comprado = num(j?.purchased?.balance_usd);
            return res.status(200).json({ ollama: {
              incluido, tope: num(inc.allowance_usd), hasta: inc.period?.until || null, comprado,
              total: incluido == null && comprado == null ? null : (incluido || 0) + (comprado || 0),
              gasto: uso?.totals ? { usd: num(uso.totals.usage_usd) ?? 0, solicitudes: num(uso.totals.request_count) ?? 0, entrada: num(uso.totals.input_tokens) ?? 0, salida: num(uso.totals.output_tokens) ?? 0, desde: uso.from || null } : null,
              legado: inc.session || inc.weekly ? { sesion: num(inc.session?.remaining_percent), semana: num(inc.weekly?.remaining_percent), reinicia: inc.weekly?.resets_at || null } : null,
            } });
          } catch (err) {
            return res.status(200).json({ ollama: null, error: `No se pudo consultar Ollama: ${err.cause?.code || err.message}` });
          }
        }
        const motores = publicos(e.proveedores);
        if (!motores.length) return res.status(200).json({ habilitado: false, motivo: "sin_motor" });
        let d = await consultarDueno(e, fetchFn, u.id);
        // El administrador queda habilitado solo: se anota en la tabla la primera vez (así sus jugadores pueden ser relevo)
        if (!d.ok && !d.sinTabla && await esAdminDe(e, fetchFn, tk)) {
          try {
            await sb(e, fetchFn, "/rest/v1/dm_ia_duenos", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify({ user_id: u.id, email: u.email || "" }) });
            d = { ok: true };
          } catch (err) {
            console.error("[dm-ia] admin a la tabla:", err.message);
          }
        }
        // Sin permiso del admin: se juega con horas compradas en el Taller (o el pase del mes)
        const t = d.ok ? null : await tallerDe(e, fetchFn, u.id);
        if (!d.ok && !t?.puede) return res.status(200).json({ habilitado: false, motivo: t ? "sin_saldo" : d.sinTabla ? "sin_tabla" : "sin_permiso", ...(t ? { taller: t } : {}) });
        if (!d.ok) return res.status(200).json({ habilitado: true, pago: true, taller: t, motores, motorPorDefecto: proveedorDeMesa(e.proveedores, {}, e.motorPorDefecto).id });
        const habilitado = true;
        const g = (await sb(e, fetchFn, "/rest/v1/rpc/dm_ia_gasto", { method: "POST", body: JSON.stringify({ p_dueno: u.id }) }))?.[0] || {};
        return res.status(200).json({ habilitado, hoy: Number(g.hoy) || 0, mes: Number(g.mes) || 0, respuestasHoy: Number(g.respuestas_hoy) || 0, topeDia: e.topeDia + (d.extraHoy || 0), topeMes: d.topeMes ?? e.topeMes, plan: d.plan || "", motores, motorPorDefecto: proveedorDeMesa(e.proveedores, {}, e.motorPorDefecto)?.id || ""  });
      } catch (err) {
        console.error("[dm-ia] estado:", err.message);
        return res.status(200).json({ habilitado: false, motivo: "error" });
      }
    }
    const faltan = ["supabaseUrl", "supabaseKey"].filter((k) => !e[k]);
    if (!Object.keys(e.proveedores).length) faltan.push("OLLAMA_API_KEY o GEMINI_API_KEY");
    if (faltan.length) {
      console.error("[dm-ia] Faltan variables de entorno:", faltan.join(", "));
      return res.status(503).json({ error: "El DM IA aún no está configurado" });
    }

    const token = String(req.headers?.authorization || "").replace(/^Bearer\s+/i, "");
    if (!token) return res.status(401).json({ error: "Inicia sesión para jugar con el DM IA" });
    const pedido = limpiarPedido(req.body || {});
    if (!pedido.mesaId || (pedido.modo !== "trama" && !pedido.historial.length)) return res.status(400).json({ error: "Pedido incompleto" });

    let usuario, mesa, prov, duenoMesa, tallerDueno = null;
    try {
      const ru = await fetchFn(`${e.supabaseUrl}/auth/v1/user`, { headers: { apikey: e.supabaseKey, Authorization: `Bearer ${token}` } });
      if (!ru.ok) return res.status(401).json({ error: "Tu sesión venció: vuelve a entrar" });
      usuario = await ru.json();
      const mesas = await sb(e, fetchFn, `/rest/v1/mesas?id=eq.${encodeURIComponent(pedido.mesaId)}&select=id,dm_id,activa,dmIa:estado->dmIa`); // solo la parte del DM: el mapa no viaja (tráfico de Supabase)
      mesa = mesas?.[0];
      if (!mesa || !mesa.activa) return res.status(404).json({ error: "Esa mesa no existe o está cerrada" });
      const cfg = mesa.dmIa;
      if (!cfg?.activo) return res.status(403).json({ error: "Esta mesa no tiene DM IA" });
      duenoMesa = await consultarDueno(e, fetchFn, mesa.dm_id);
      // El administrador del sitio no tiene topes en dólares aunque esté en la lista de permisos (solo el del sitio)
      if (duenoMesa.ok) {
        const t = await tallerDe(e, fetchFn, mesa.dm_id);
        if (t?.admin) tallerDueno = t;
      }
      // Sin permiso del admin, el dueño juega con sus horas del Taller (modo de pago)
      if (!duenoMesa.ok) {
        tallerDueno = await tallerDe(e, fetchFn, mesa.dm_id);
        if (!tallerDueno) return res.status(403).json({ error: "El dueño de esta mesa no tiene DM IA habilitado" });
        if (!tallerDueno.puede) return res.status(402).json({ error: "Se acabaron las horas del modo narrativo de esta partida", tope: "saldo", puedeAmpliar: false });
      }
      // La trama la arma solo el dueño (al crear la partida); el resumen también el relevo, para que la campaña
      // se siga guardando aunque el dueño no esté
      if (pedido.modo !== "dm" && usuario.id !== mesa.dm_id
          && !(pedido.modo === "resumen" && (await esRelevoDe(e, fetchFn, mesa.id, usuario.id, ahora())))) {
        return res.status(403).json({ error: "Solo el dueño de la mesa puede hacer esto" });
      }
      if (usuario.id !== mesa.dm_id) {
        const p = await sb(e, fetchFn, `/rest/v1/mesa_participantes?mesa_id=eq.${mesa.id}&user_id=eq.${usuario.id}&select=id`);
        if (!p?.length) return res.status(403).json({ error: "No estás en esta mesa" });
      }
      prov = proveedorDeMesa(e.proveedores, cfg, e.motorPorDefecto);
      // Topes
      const desde = new Date(ahora().getTime() - 60000).toISOString();
      const recientes = await sb(e, fetchFn, `/rest/v1/dm_ia_uso?mesa_id=eq.${mesa.id}&created_at=gte.${encodeURIComponent(desde)}&select=id&limit=${prov.porMinuto + 1}`);
      if ((recientes?.length || 0) >= prov.porMinuto) return res.status(429).json({ error: "El DM necesita un respiro: espera unos segundos" });
      // Y por dueño, sumando todas sus mesas: muchas partidas a la vez no disparan el gasto
      const delDueno = await sb(e, fetchFn, `/rest/v1/dm_ia_uso?dueno_id=eq.${mesa.dm_id}&created_at=gte.${encodeURIComponent(desde)}&select=id&limit=${e.porMinutoDueno + 1}`);
      if ((delDueno?.length || 0) >= e.porMinutoDueno) return res.status(429).json({ error: "Hay muchas partidas a la vez: espera unos segundos" });
      // Tope general del sitio (todas las cuentas), por si algo se descontrola
      const sitio = await sb(e, fetchFn, "/rest/v1/rpc/dm_ia_gasto_sitio", { method: "POST", body: "{}" }).catch(() => null);
      if (sitio != null && Number(sitio) >= e.topeSitio) return res.status(503).json({ error: "El modo narrativo está muy ocupado hoy: vuelve a intentarlo más tarde" });
      // Quien paga con horas del Taller no tiene topes en dólares: su límite es su saldo (y el uso justo). Para él
      // ni se consulta el gasto (una lectura menos a Supabase por respuesta)
      if (!tallerDueno) {
        const gasto = (await sb(e, fetchFn, "/rest/v1/rpc/dm_ia_gasto", { method: "POST", body: JSON.stringify({ p_dueno: mesa.dm_id }) }))?.[0] || {};
        const topeHoy = e.topeDia + (duenoMesa.extraHoy || 0);
        const topeMes = duenoMesa.topeMes ?? e.topeMes;
        // El del mes primero: ampliar el de hoy no sirve si el mes ya se acabó
        if (Number(gasto.mes) >= topeMes) return res.status(402).json({ error: "Se alcanzó el tope de gasto del mes del DM IA", tope: "mes", topeMes });
        if (Number(gasto.hoy) >= topeHoy) return res.status(402).json({ error: "Se alcanzó el tope de gasto de hoy del DM IA", tope: "dia", topeHoy, puedeAmpliar: usuario.id === mesa.dm_id, quedaMes: Math.max(0, Math.round((topeMes - Number(gasto.mes)) * 100) / 100) });
      }
    } catch (err) {
      console.error("[dm-ia] verificación:", err.message);
      return res.status(502).json({ error: "No pudimos verificar la mesa" });
    }

    const anotar = async (uso) => {
      try {
        await sb(e, fetchFn, "/rest/v1/dm_ia_uso", {
          method: "POST",
          headers: { Prefer: "return=minimal" },
          body: JSON.stringify({
            mesa_id: mesa.id, dueno_id: mesa.dm_id, autor_id: usuario.id, modelo: prov.id === "ollama" ? prov.modelo : `${prov.id}:${prov.modelo}`,
            tokens_in: uso.tokensIn, tokens_out: uso.tokensOut, costo_usd: costoDe(prov, uso.tokensIn, uso.tokensOut),
          }),
        });
      } catch (err) {
        console.error("[dm-ia] no se anotó el uso:", err.message);
      }
    };

    const descontarMinutos = async (minutos) => {
      const m = Math.round(Math.max(0, minutos) * 100) / 100;
      if (!(m > 0)) return;
      try {
        await sb(e, fetchFn, "/rest/v1/rpc/taller_descontar", { method: "POST", body: JSON.stringify({ p_user: mesa.dm_id, p_minutos: m, p_mesa: mesa.id }) });
      } catch (err) {
        console.error("[dm-ia] no se descontó el tiempo:", err.message);
      }
    };

    // Una sola respuesta en JSON (sin streaming): para el resumen y para la trama
    // En modo de pago también se descuenta (solo por su costo: no es tiempo de juego)
    const pedirJson = async (messages, maxTokens, temperatura = 0.7) => {
      const x = await chatJson(prov, { messages, maxTokens, temperatura }, fetchFn);
      await Promise.all([anotar(x), tallerDueno && !tallerDueno.admin ? descontarMinutos(costoDe(prov, x.tokensIn, x.tokensOut) / (e.usdPorHora / 60)) : null]);
      return x.texto;
    };

    // Trama secreta: se arma una vez, se guarda en dm_ia_tramas y al navegador solo vuelven el título y el gancho
    if (pedido.modo === "trama") {
      try {
        // Si ya hay trama (otra pestaña la pidió, o se recargó la página), no se paga otra
        const ya = (await sb(e, fetchFn, `/rest/v1/dm_ia_tramas?mesa_id=eq.${mesa.id}&select=trama`))?.[0]?.trama;
        if (ya?.titulo) return res.status(200).json({ titulo: ya.titulo, gancho: ya.gancho, hitos: ya.hitos?.length || 0 });
        const texto = await pedirJson([{ role: "system", content: instruccionesTrama(mesa.dmIa, pedido.contexto) }, { role: "user", content: "Prepara la aventura." }], 1600);
        const trama = leerTrama(texto);
        if (!trama) return res.status(502).json({ error: "La trama no salió bien: se juega sin trama" });
        await sb(e, fetchFn, "/rest/v1/dm_ia_tramas", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify({ mesa_id: mesa.id, trama, updated_at: ahora().toISOString() }) });
        return res.status(200).json({ titulo: trama.titulo, gancho: trama.gancho, hitos: trama.hitos.length });
      } catch (err) {
        console.error("[dm-ia] trama:", err.message);
        return res.status(err.status || 502).json({ error: err.status ? err.message : "No se pudo armar la trama" });
      }
    }

    // Resumen de campaña: una sola respuesta en JSON (sin streaming)
    if (pedido.modo === "resumen") {
      try {
        return res.status(200).json(leerResumen(await pedirJson(mensajesResumen(pedido), 900, 0.3)));
      } catch (err) {
        console.error("[dm-ia] resumen:", err.message);
        return res.status(err.status || 502).json({ error: [402, 429, 503].includes(err.status) ? err.message : "No se pudo hacer el resumen" });
      }
    }

    // La conversación y la memoria las arma el servidor desde la base: lo que mande el navegador no cuenta (así
    // nadie inventa mensajes del DM ni cuela órdenes). Si no hay nada nuevo de los jugadores, no se paga una
    // respuesta. Si la lectura falla, se sigue con lo que mandó el navegador (ya recortado).
    try {
      // Solo lo que hace falta de cada evento (no todo «datos»): menos tráfico con Supabase en cada respuesta
      const filas = await sb(e, fetchFn, `/rest/v1/mesa_eventos?mesa_id=eq.${mesa.id}&visibilidad=eq.todos&tipo=in.(ia-dm,ia-jug,ia-res,ia-ronda,ia-sesion)&order=id.desc&limit=48&select=id,tipo,texto,visibilidad,crudo:datos->>crudo,de:datos->>de,a:datos->>a`);
      const evs = Array.isArray(filas) ? filas.map((f) => ({ id: f.id, tipo: f.tipo, texto: f.texto, visibilidad: f.visibilidad, datos: f.datos || { crudo: f.crudo || undefined, de: f.de || undefined, a: f.a || undefined } })) : null;
      if (Array.isArray(evs)) {
        if (!hayPendienteEn(evs)) return res.status(409).json({ error: "No hay nada nuevo que responder" });
        const h = historialDeEventos(evs, mesa.dmIa?.resumenHasta);
        if (h.length) { pedido.historial = h; pedido.resumen = memoriaDe(mesa.dmIa || {}); pedido.desdeBase = true; }
        // Narrar un resultado o una ronda es simple: si hay un modelo rápido configurado, va con él (más barato y
        // contesta antes). Escenas, diálogos y decisiones siguen con el modelo principal.
        if (e.modeloRapido && prov.id === "ollama" && soloResultadosPendientes(evs)) {
          const base = PRECIOS[e.modeloRapido];
          prov = { ...prov, modelo: e.modeloRapido, ...(base ? { precio: base } : {}) };
        }
      }
    } catch (err) {
      console.error("[dm-ia] conversación (lectura):", err.message);
    }

    // La trama secreta (si la campaña tiene) va con las instrucciones del DM
    try {
      const tr = await sb(e, fetchFn, `/rest/v1/dm_ia_tramas?mesa_id=eq.${mesa.id}&select=trama`);
      if (tr?.[0]?.trama?.titulo) pedido.trama = tr[0].trama;
    } catch (err) {
      console.error("[dm-ia] trama (lectura):", err.message);
    }

    // Modo de pago: se descuenta el tiempo activo desde la respuesta anterior de esta mesa (si pasaron más de 10
    // minutos sin respuestas, se cuenta solo hasta ahí: el silencio no llama a la IA). Uso justo: si una respuesta
    // costó más de lo que cubre ese tiempo, se descuenta lo que cubre su costo.
    let ultimaRespuesta = null;
    if (tallerDueno && !tallerDueno.admin) {
      try {
        const u = await sb(e, fetchFn, `/rest/v1/dm_ia_uso?mesa_id=eq.${mesa.id}&select=created_at&order=created_at.desc&limit=1`);
        ultimaRespuesta = u?.[0]?.created_at ? new Date(u[0].created_at) : null;
      } catch { ultimaRespuesta = null; }
    }
    const descontar = async (u) => {
      const desde = ultimaRespuesta ? (ahora().getTime() - ultimaRespuesta.getTime()) / 60000 : 1;
      const tiempo = Math.min(e.pausaMin, Math.max(0.5, desde));
      const porCosto = costoDe(prov, u.tokensIn, u.tokensOut) / (e.usdPorHora / 60);
      await descontarMinutos(Math.max(tiempo, porCosto));
    };

    // Una respuesta a la vez por mesa: dos pestañas o un doble envío no pagan dos veces (sin el SQL, no hay candado)
    const candado = async (tomar) => {
      try {
        const r = await sb(e, fetchFn, "/rest/v1/rpc/dm_ia_candado", { method: "POST", body: JSON.stringify({ p_mesa: mesa.id, p_tomar: tomar }) });
        return r !== false;
      } catch { return true; }
    };
    if (!(await candado(true))) return res.status(409).json({ error: "El DM ya está respondiendo" });

    let flujo;
    try {
      flujo = await chatStream(prov, { messages: mensajesDelDm(mesa.dmIa, pedido), maxTokens: e.maxSalida, temperatura: 0.8 }, fetchFn, (t) => res.write(t));
    } catch (err) {
      await candado(false);
      console.error(`[dm-ia] ${prov.id}:`, err.message);
      return res.status(err.status || 502).json({ error: err.status ? err.message : "El DM no responde: inténtalo de nuevo" });
    }

    res.statusCode = 200;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Accel-Buffering", "no");
    let uso = { tokensIn: 0, tokensOut: 0 };
    try {
      uso = await flujo.leer();
    } catch (err) {
      console.error("[dm-ia] stream:", err.message);
      res.write("\n[El DM se cortó: vuelve a intentarlo]");
    }
    // Se anota el gasto y se descuenta ANTES de cerrar la respuesta: en Vercel, lo que queda después de res.end()
    // puede no llegar a correr (se perdería el registro y el cobro)
    await Promise.all([anotar(uso), candado(false), tallerDueno && !tallerDueno.admin ? descontar(uso) : null]);
    res.end();
    return undefined;
  };
}

export default crearHandlerDmIa();
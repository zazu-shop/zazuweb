// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\api\taller-pago.js
// Compras del Taller con Mercado Pago (Checkout Pro) y la renovación automática del pase del mes.
// POST /api/taller-pago  { accion: "comprar", producto: "horas2" | "horas6" | "pase_mes" | "cupos3" | "extras" | "mapas3", personaje_id?, personaje? }
//   → { init_point }   (la dirección de Mercado Pago a la que va el cliente)
// POST /api/taller-pago  { accion: "renovar", activar: true | false }
//   → activar: { init_point } de la suscripción · desactivar: { ok: true }
// Cabecera: Authorization: Bearer <token de sesión de Supabase>
//
// Seguridad: el PRECIO sale de la tabla taller_productos, nunca del navegador. La compra queda «pendiente» y solo
// el webhook (que consulta el pago a Mercado Pago) la acredita. Ver supabase/migrations_cobros.sql.
import { leerEntorno, mp, sitioDe } from "./_lib/mp.js";

const cabecerasSb = (e) => ({ "Content-Type": "application/json", apikey: e.supabaseKey, ...(e.supabaseKey.startsWith("eyJ") ? { Authorization: `Bearer ${e.supabaseKey}` } : {}) });
async function sb(e, fetchFn, ruta, opciones = {}) {
  const r = await fetchFn(`${e.supabaseUrl}${ruta}`, { ...opciones, headers: { ...cabecerasSb(e), ...(opciones.headers || {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(`Supabase ${ruta.split("?")[0]} (${r.status}): ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}
const referencia = () => `TL-${Array.from({ length: 10 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("")}`;

export function crearHandlerTallerPago({ fetchFn = globalThis.fetch, env = process.env } = {}) {
  return async function handler(req, res) {
    if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Método no permitido" }); }
    const e = leerEntorno(env);
    const faltan = ["mpToken", "supabaseUrl", "supabaseKey"].filter((k) => !e[k]);
    if (faltan.length) {
      console.error("[taller-pago] Faltan variables de entorno:", faltan.join(", "));
      return res.status(500).json({ error: "Los pagos todavía no están configurados" });
    }
    const token = String(req.headers?.authorization || "").replace(/^Bearer\s+/i, "");
    if (!token) return res.status(401).json({ error: "Inicia sesión para comprar" });
    const cuerpo = req.body && typeof req.body === "object" ? req.body : {};
    const sitio = sitioDe(e, env, req);
    if (!sitio) return res.status(500).json({ error: "Falta configurar SITE_URL" });

    let usuario;
    try {
      const ru = await fetchFn(`${e.supabaseUrl}/auth/v1/user`, { headers: { apikey: e.supabaseKey, Authorization: `Bearer ${token}` } });
      if (!ru.ok) return res.status(401).json({ error: "Tu sesión venció: vuelve a entrar" });
      usuario = await ru.json();
    } catch (err) {
      console.error("[taller-pago] sesión:", err.message);
      return res.status(502).json({ error: "No pudimos verificar tu sesión" });
    }

    try {
      // ---------- Renovación automática del pase (suscripción de Mercado Pago)
      if (cuerpo.accion === "renovar") {
        const saldo = (await sb(e, fetchFn, `/rest/v1/taller_saldos?user_id=eq.${usuario.id}&select=preapproval_id,renovar`))?.[0] || {};
        if (!cuerpo.activar) {
          if (saldo.preapproval_id) await mp(e, fetchFn, `/preapproval/${encodeURIComponent(saldo.preapproval_id)}`, { method: "PUT", body: JSON.stringify({ status: "cancelled" }) });
          await sb(e, fetchFn, `/rest/v1/taller_saldos?user_id=eq.${usuario.id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ renovar: false, updated_at: new Date().toISOString() }) });
          return res.status(200).json({ ok: true });
        }
        // Ya renueva solo: no se crea otra suscripción (cobraría dos veces)
        if (saldo.renovar && saldo.preapproval_id) return res.status(409).json({ error: "Tu pase ya se renueva solo cada mes" });
        // Una suscripción que se empezó y no se terminó de aprobar se cancela antes de crear la nueva
        if (saldo.preapproval_id) {
          try { await mp(e, fetchFn, `/preapproval/${encodeURIComponent(saldo.preapproval_id)}`, { method: "PUT", body: JSON.stringify({ status: "cancelled" }) }); } catch { /* ya no existía o ya estaba cancelada */ }
        }
        const pase = (await sb(e, fetchFn, "/rest/v1/taller_productos?id=eq.pase_mes&activo=eq.true&select=precio,nombre"))?.[0];
        if (!pase) return res.status(404).json({ error: "El pase del mes no está a la venta" });
        const sus = await mp(e, fetchFn, "/preapproval", {
          method: "POST",
          headers: { "X-Idempotency-Key": `sus-${usuario.id}-${Date.now()}` },
          body: JSON.stringify({
            reason: `${pase.nombre} · Taller de Zazu`,
            external_reference: `TS-${usuario.id}`,
            payer_email: usuario.email,
            back_url: `${sitio}/taller/planes?renovar=1`,
            auto_recurring: { frequency: 1, frequency_type: "months", transaction_amount: Number(pase.precio), currency_id: "PEN" },
            status: "pending",
          }),
        });
        if (!sus?.init_point) throw new Error("Mercado Pago no devolvió la dirección de la suscripción");
        await sb(e, fetchFn, "/rest/v1/rpc/taller_saldo_asegurar", { method: "POST", body: JSON.stringify({ p_user: usuario.id }) }).catch(() => {});
        await sb(e, fetchFn, `/rest/v1/taller_saldos?user_id=eq.${usuario.id}`, { method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ preapproval_id: sus.id, updated_at: new Date().toISOString() }) });
        return res.status(200).json({ init_point: sus.init_point });
      }

      // ---------- Compra de un producto
      if (cuerpo.accion !== "comprar") return res.status(400).json({ error: "Acción desconocida" });
      const id = String(cuerpo.producto || "");
      if (!/^[a-z0-9_]{2,20}$/.test(id)) return res.status(400).json({ error: "Producto inválido" });
      const producto = (await sb(e, fetchFn, `/rest/v1/taller_productos?id=eq.${id}&activo=eq.true&select=id,nombre,tipo,precio`))?.[0];
      if (!producto) return res.status(404).json({ error: "Ese producto no está a la venta" });

      // El pase de extras es de UN personaje guardado en la cuenta de quien compra
      let personajeId = null; let personaje = "";
      if (producto.tipo === "extras") {
        personajeId = String(cuerpo.personaje_id || "");
        if (!/^[0-9a-f-]{36}$/i.test(personajeId)) return res.status(400).json({ error: "Guarda el personaje en tu cuenta antes de comprarle el pase de extras" });
        const mazo = (await sb(e, fetchFn, `/rest/v1/mazos_dnd?id=eq.${personajeId}&user_id=eq.${usuario.id}&select=id,nombre`))?.[0];
        if (!mazo) return res.status(404).json({ error: "Ese personaje no está en tu cuenta" });
        personaje = String(mazo.nombre || "").slice(0, 60);
        const ya = await sb(e, fetchFn, `/rest/v1/taller_pases?user_id=eq.${usuario.id}&personaje_id=eq.${personajeId}&select=personaje_id`);
        if (ya?.length) return res.status(409).json({ error: `${personaje} ya tiene el pase de extras` });
      }
      // Con deuda por un reembolso, solo se pueden comprar horas (que la saldan)
      const saldo = (await sb(e, fetchFn, `/rest/v1/taller_saldos?user_id=eq.${usuario.id}&select=minutos,cupos`))?.[0];
      if (saldo && (Number(saldo.minutos) < 0 || Number(saldo.cupos) < 0) && producto.tipo !== "horas") {
        return res.status(409).json({ error: "Tienes un saldo pendiente por un reembolso: compra horas para saldarlo o escríbenos" });
      }

      // Freno: como mucho 8 compras sin pagar en la última hora (cada clic en «Comprar» deja una). Las pendientes de
      // más de 3 días se borran: Mercado Pago ya no las va a pagar y solo ocupan espacio
      const haceUnaHora = new Date(Date.now() - 3600000).toISOString();
      const abiertas = await sb(e, fetchFn, `/rest/v1/taller_compras?user_id=eq.${usuario.id}&estado=eq.pendiente&creado=gte.${encodeURIComponent(haceUnaHora)}&select=id&limit=9`);
      if ((abiertas?.length || 0) >= 8) return res.status(429).json({ error: "Abriste muchos pagos sin terminar. Espera un rato o termina uno de ellos." });
      sb(e, fetchFn, `/rest/v1/taller_compras?user_id=eq.${usuario.id}&estado=eq.pendiente&creado=lt.${encodeURIComponent(new Date(Date.now() - 3 * 86400000).toISOString())}`, { method: "DELETE", headers: { Prefer: "return=minimal" } }).catch(() => {});

      const ref = referencia();
      await sb(e, fetchFn, "/rest/v1/taller_compras", {
        method: "POST", headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ referencia: ref, user_id: usuario.id, producto_id: producto.id, personaje_id: personajeId, personaje, monto: Number(producto.precio) }),
      });
      const volver = `${sitio}/taller/planes?compra=${ref}`;
      const pref = await mp(e, fetchFn, "/checkout/preferences", {
        method: "POST",
        headers: { "X-Idempotency-Key": `pref-${ref}` },
        body: JSON.stringify({
          items: [{ id: producto.id, title: `${producto.nombre}${personaje ? ` · ${personaje}` : ""} — Taller de Zazu`, quantity: 1, unit_price: Number(producto.precio), currency_id: "PEN" }],
          payer: { email: usuario.email },
          external_reference: ref,
          // En local (http://localhost) Mercado Pago no puede llegar al aviso ni acepta volver solo: se omiten
          ...(sitio.startsWith("https://") ? { notification_url: `${sitio}/api/mp-webhook` } : {}),
          back_urls: { success: volver, pending: volver, failure: volver },
          ...(sitio.startsWith("https://") ? { auto_return: "approved" } : {}),
          statement_descriptor: "ZAZU TALLER",
        }),
      });
      if (!pref?.init_point) throw new Error("Mercado Pago no devolvió la dirección de pago");
      return res.status(200).json({ init_point: pref.init_point, referencia: ref });
    } catch (err) {
      console.error("[taller-pago]", err.message);
      return res.status(502).json({ error: "No se pudo abrir Mercado Pago. Intenta de nuevo." });
    }
  };
}

export default crearHandlerTallerPago();

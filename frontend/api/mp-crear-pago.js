// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\api\mp-crear-pago.js
// POST /api/mp-crear-pago   { "order_number": "ZZ-XXXXXXXX" }
// Crea la preferencia de pago en Mercado Pago (Checkout Pro) y devuelve la dirección a la que
// hay que enviar al cliente. El MONTO sale de la base de datos, nunca de lo que mande el navegador.
import { leerEntorno, rpc, mp, sitioDe } from "./_lib/mp.js";

export function crearHandlerCrearPago({ fetchFn = globalThis.fetch, env = process.env } = {}) {
  return async function handler(req, res) {
    if (req.method !== "POST") {
      res.setHeader("Allow", "POST");
      return res.status(405).json({ error: "Método no permitido" });
    }

    const entorno = leerEntorno(env);
    const faltan = ["mpToken", "supabaseUrl", "supabaseKey"].filter((k) => !entorno[k]);
    if (faltan.length) {
      console.error("[mp-crear-pago] Faltan variables de entorno:", faltan.join(", "));
      return res.status(500).json({ error: "Los pagos con Mercado Pago aún no están configurados" });
    }

    const numero = String(req.body?.order_number || "").trim();
    if (!numero) return res.status(400).json({ error: "Falta el número de pedido" });

    // Si el cliente abrió Mercado Pago en una pestaña nueva, la página de resultado puede cerrarla sola.
    const sufijo = req.body?.nueva_pestana === true ? "&pestana=nueva" : "";

    try {
      const pedido = await rpc(entorno, fetchFn, "obtener_pedido_para_pago", { p_order_number: numero });
      if (!pedido) return res.status(404).json({ error: "No encontramos ese pedido" });
      if (pedido.payment_method !== "mercadopago") {
        return res.status(409).json({ error: "Este pedido no es de Mercado Pago" });
      }
      if (pedido.status !== "pendiente_verificacion") {
        return res.status(409).json({ error: "Este pedido ya no está pendiente de pago" });
      }

      const sitio = sitioDe(entorno, env, req);
      const ref = encodeURIComponent(pedido.order_number);

      const preferencia = await mp(entorno, fetchFn, "/checkout/preferences", {
        method: "POST",
        headers: { "X-Idempotency-Key": `pref-${pedido.order_number}-${Date.now()}` },
        body: JSON.stringify({
          items: [
            {
              id: pedido.order_number,
              title: `Pedido ${pedido.order_number} — Zazu Shop`,
              quantity: 1,
              unit_price: Number(pedido.total),
              currency_id: "PEN",
            },
          ],
          payer: { email: pedido.customer_email, name: pedido.customer_name },
          external_reference: pedido.order_number,
          // En local (http://localhost) Mercado Pago no puede llegar al aviso ni acepta volver solo: se omiten
          ...(sitio.startsWith("https://") ? { notification_url: `${sitio}/api/mp-webhook` } : {}),
          back_urls: {
            // /carrito ya existe en el sitio; con ?pedido= el carrito muestra el resultado del pago
            success: `${sitio}/carrito?pedido=${ref}${sufijo}`,
            pending: `${sitio}/carrito?pedido=${ref}${sufijo}`,
            failure: `${sitio}/carrito?pedido=${ref}${sufijo}`,
          },
          ...(sitio.startsWith("https://") ? { auto_return: "approved" } : {}),
          statement_descriptor: "ZAZU SHOP",
        }),
      });

      if (!preferencia?.init_point) throw new Error("Mercado Pago no devolvió la dirección de pago");
      return res.status(200).json({ init_point: preferencia.init_point });
    } catch (err) {
      console.error("[mp-crear-pago]", err.message);
      return res.status(502).json({ error: "No se pudo abrir Mercado Pago. Intenta de nuevo." });
    }
  };
}

export default crearHandlerCrearPago();
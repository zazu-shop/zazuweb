// POST /api/mp-webhook
// Mercado Pago avisa aquí cada vez que cambia un pago. No confiamos en lo que dice el aviso:
// consultamos el pago directamente a Mercado Pago y recién entonces marcamos el pedido como pagado
// (solo si el monto cubre el total del pedido).
import { leerEntorno, rpc, mp, verificarFirma } from "./_lib/mp.js";

export function crearHandlerWebhook({ fetchFn = globalThis.fetch, env = process.env } = {}) {
  return async function handler(req, res) {
    const entorno = leerEntorno(env);
    const faltan = ["mpToken", "supabaseUrl", "supabaseKey"].filter((k) => !entorno[k]);
    if (faltan.length) {
      console.error("[mp-webhook] Faltan variables de entorno:", faltan.join(", "));
      return res.status(500).json({ error: "No configurado" });
    }

    const query = req.query || {};
    const cuerpo = req.body && typeof req.body === "object" ? req.body : {};
    const tipo = cuerpo.type || cuerpo.topic || query.type || query.topic;
    const idQuery = query["data.id"] ?? query.id;
    const dataId = idQuery ?? cuerpo?.data?.id;

    // Solo nos interesan los avisos de pagos; el resto (merchant_order, etc.) se reconoce y se ignora.
    if (tipo !== "payment" || !dataId) return res.status(200).json({ ignorado: true });

    if (entorno.mpSecret) {
      const valida = verificarFirma({
        secreto: entorno.mpSecret,
        firma: req.headers["x-signature"],
        requestId: req.headers["x-request-id"],
        dataId: idQuery ?? dataId,
      });
      if (!valida) {
        console.error("[mp-webhook] Firma inválida para el pago", dataId);
        return res.status(401).json({ error: "Firma inválida" });
      }
    }

    try {
      const pago = await mp(entorno, fetchFn, `/v1/payments/${encodeURIComponent(dataId)}`);

      if (pago.status !== "approved") return res.status(200).json({ estado: pago.status });
      if (!pago.external_reference) return res.status(200).json({ ignorado: "sin referencia" });

      const resultado = await rpc(entorno, fetchFn, "marcar_pedido_pagado_mp", {
        p_order_number: pago.external_reference,
        p_payment_id: String(pago.id),
        p_amount: pago.transaction_amount,
        p_currency: pago.currency_id,
      });

      if (resultado !== "pagado" && resultado !== "ya_pagado") {
        // Requiere atención humana: pago aprobado que no se pudo aplicar al pedido.
        console.error(
          `[mp-webhook] ATENCIÓN: pago ${pago.id} aprobado (S/ ${pago.transaction_amount}) para ${pago.external_reference} → ${resultado}`
        );
      }
      return res.status(200).json({ resultado });
    } catch (err) {
      console.error("[mp-webhook]", err.message);
      // 500 = Mercado Pago reintenta el aviso más tarde
      return res.status(500).json({ error: "Error procesando el aviso" });
    }
  };
}

export default crearHandlerWebhook();
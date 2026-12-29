// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\api\mp-webhook.js
// POST /api/mp-webhook
// Mercado Pago avisa aquí cada vez que cambia un pago. No confiamos en lo que dice el aviso:
// consultamos el pago directamente a Mercado Pago y recién entonces lo aplicamos (solo si el monto cubre el total).
// Según la referencia del pago:
//   ZZ-…  pedido de la tienda → marcar_pedido_pagado_mp (y, si pasa de S/ 90, un código de regalo del Taller)
//   TL-…  compra del Taller  → taller_acreditar_pago; si se reembolsa o hay contracargo → taller_revertir_pago
//   suscripción del pase (avisos subscription_preapproval y subscription_authorized_payment) → taller_renovar_pase
// Cada pago se aplica una sola vez aunque Mercado Pago repita el aviso (las funciones de la base lo controlan).
import { leerEntorno, rpc, mp, verificarFirma, rest } from "./_lib/mp.js";

// Si se revirtió un pase (la base apaga «renovar»), la suscripción de Mercado Pago también se cancela: si no, el mes
// siguiente volvería a cobrar. Se busca la cuenta por la compra revertida.
async function cortarSuscripcionSiHaceFalta(entorno, fetchFn, pago) {
  try {
    const compra = (await rest(entorno, fetchFn, `/rest/v1/taller_compras?mp_payment_id=eq.${encodeURIComponent(String(pago.id))}&select=user_id,producto_id`))?.[0];
    if (!compra || compra.producto_id !== "pase_mes") return;
    const saldo = (await rest(entorno, fetchFn, `/rest/v1/taller_saldos?user_id=eq.${compra.user_id}&select=renovar,preapproval_id`))?.[0];
    if (!saldo?.preapproval_id || saldo.renovar) return;
    await mp(entorno, fetchFn, `/preapproval/${encodeURIComponent(saldo.preapproval_id)}`, { method: "PUT", body: JSON.stringify({ status: "cancelled" }) });
  } catch (err) {
    console.error("[mp-webhook] ATENCIÓN: no se pudo cancelar la suscripción tras el reembolso:", err.message);
  }
}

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

    // Solo nos interesan los pagos y la suscripción del pase; el resto (merchant_order, etc.) se reconoce y se ignora.
    const TIPOS = ["payment", "subscription_preapproval", "subscription_authorized_payment"];
    if (!TIPOS.includes(tipo) || !dataId) return res.status(200).json({ ignorado: true });

    // En producción la firma es obligatoria: sin la clave del webhook, cualquiera podría mandar avisos
    if (!entorno.mpSecret && env.VERCEL_ENV === "production") {
      console.error("[mp-webhook] Falta MP_WEBHOOK_SECRET en Vercel: los avisos no se aceptan hasta configurarla");
      return res.status(500).json({ error: "No configurado" });
    }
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
      // ---------- Suscripción del pase del mes
      if (tipo === "subscription_preapproval") {
        const sus = await mp(entorno, fetchFn, `/preapproval/${encodeURIComponent(dataId)}`);
        const uid = String(sus.external_reference || "").replace(/^TS-/, "");
        if (!/^[0-9a-f-]{36}$/i.test(uid)) return res.status(200).json({ ignorado: "sin referencia" });
        const activa = sus.status === "authorized";
        const ahoraIso = new Date().toISOString();
        if (activa) {
          // Una sola suscripción por cuenta: si quedó otra autorizada de antes, se cancela (si no, cobraría dos veces)
          const previa = (await rest(entorno, fetchFn, `/rest/v1/taller_saldos?user_id=eq.${uid}&select=preapproval_id`))?.[0]?.preapproval_id;
          if (previa && previa !== sus.id) {
            try { await mp(entorno, fetchFn, `/preapproval/${encodeURIComponent(previa)}`, { method: "PUT", body: JSON.stringify({ status: "cancelled" }) }); } catch (err) { console.error(`[mp-webhook] ATENCIÓN: no se pudo cancelar la suscripción anterior ${previa} de ${uid}:`, err.message); }
          }
          await rest(entorno, fetchFn, `/rest/v1/taller_saldos?user_id=eq.${uid}`, { method: "PATCH", body: JSON.stringify({ renovar: true, preapproval_id: sus.id, updated_at: ahoraIso }) });
        } else {
          // Un aviso de una suscripción vieja (pendiente o cancelada) no apaga la que está vigente: solo cuenta si es la guardada
          await rest(entorno, fetchFn, `/rest/v1/taller_saldos?user_id=eq.${uid}&preapproval_id=eq.${encodeURIComponent(sus.id)}`, { method: "PATCH", body: JSON.stringify({ renovar: false, updated_at: ahoraIso }) });
        }
        return res.status(200).json({ suscripcion: sus.status });
      }
      if (tipo === "subscription_authorized_payment") {
        const cobro = await mp(entorno, fetchFn, `/authorized_payments/${encodeURIComponent(dataId)}`);
        // Si trae el pago, manda su estado (un cobro «processed» puede tener el pago rechazado); si no, el del cobro
        const aprobado = cobro.payment?.status ? cobro.payment.status === "approved" : cobro.status === "processed";
        if (!aprobado) return res.status(200).json({ estado: cobro.status });
        const sus = await mp(entorno, fetchFn, `/preapproval/${encodeURIComponent(cobro.preapproval_id)}`);
        const uid = String(sus.external_reference || "").replace(/^TS-/, "");
        if (!/^[0-9a-f-]{36}$/i.test(uid)) return res.status(200).json({ ignorado: "sin referencia" });
        const r = await rpc(entorno, fetchFn, "taller_renovar_pase", { p_user: uid, p_cobro_id: String(cobro.id), p_monto: cobro.transaction_amount, p_moneda: cobro.currency_id, p_payment_id: cobro.payment?.id ? String(cobro.payment.id) : null });
        if (r !== "pagado" && r !== "ya_pagado") console.error(`[mp-webhook] ATENCIÓN: cobro de suscripción ${cobro.id} de ${uid} → ${r}`);
        return res.status(200).json({ resultado: r });
      }

      const pago = await mp(entorno, fetchFn, `/v1/payments/${encodeURIComponent(dataId)}`);
      const ref = String(pago.external_reference || "");
      if (!ref) return res.status(200).json({ ignorado: "sin referencia" });

      // ---------- Compras del Taller
      if (ref.startsWith("TL-")) {
        if (["refunded", "charged_back"].includes(pago.status)) {
          const r = await rpc(entorno, fetchFn, "taller_revertir_pago", { p_payment_id: String(pago.id), p_motivo: pago.status === "charged_back" ? "contracargo" : "reembolso" });
          if (r === "revertido") await cortarSuscripcionSiHaceFalta(entorno, fetchFn, pago);
          return res.status(200).json({ resultado: r });
        }
        if (pago.status !== "approved") return res.status(200).json({ estado: pago.status });
        const r = await rpc(entorno, fetchFn, "taller_acreditar_pago", { p_referencia: ref, p_payment_id: String(pago.id), p_monto: pago.transaction_amount, p_moneda: pago.currency_id });
        if (r !== "pagado" && r !== "ya_pagado") console.error(`[mp-webhook] ATENCIÓN: pago ${pago.id} aprobado (S/ ${pago.transaction_amount}) para ${ref} → ${r}`);
        return res.status(200).json({ resultado: r });
      }
      // Los cobros de la suscripción se acreditan por su propio aviso (arriba): aquí no se aplican dos veces. Pero un
      // reembolso o contracargo de uno de esos cobros sí se revierte (el pase guardó el id de este pago)
      if (ref.startsWith("TS-")) {
        if (["refunded", "charged_back"].includes(pago.status)) {
          const r = await rpc(entorno, fetchFn, "taller_revertir_pago", { p_payment_id: String(pago.id), p_motivo: pago.status === "charged_back" ? "contracargo" : "reembolso" });
          if (r === "revertido") await cortarSuscripcionSiHaceFalta(entorno, fetchFn, pago);
          return res.status(200).json({ resultado: r });
        }
        return res.status(200).json({ ignorado: "suscripción" });
      }

      // ---------- Pedidos de la tienda
      if (["refunded", "charged_back"].includes(pago.status)) {
        console.error(`[mp-webhook] ATENCIÓN: el pago ${pago.id} del pedido ${ref} quedó ${pago.status}: revísalo en el panel de pedidos`);
        // El código de regalo de ese pedido, si no se usó, deja de valer
        try { await rest(entorno, fetchFn, `/rest/v1/taller_codigos?origen=eq.${encodeURIComponent(`pedido:${ref}`)}&usado_por=is.null`, { method: "PATCH", body: JSON.stringify({ vence: new Date().toISOString() }) }); } catch (err) { console.error("[mp-webhook] código de regalo:", err.message); }
        return res.status(200).json({ estado: pago.status });
      }
      if (pago.status !== "approved") return res.status(200).json({ estado: pago.status });

      const resultado = await rpc(entorno, fetchFn, "marcar_pedido_pagado_mp", {
        p_order_number: pago.external_reference,
        p_payment_id: String(pago.id),
        p_amount: pago.transaction_amount,
        p_currency: pago.currency_id,
      });

      // Compra de S/ 90 o más: un código canjeable por un personaje más en el Taller (si falla, el pedido igual queda pagado)
      if (resultado === "pagado" || resultado === "ya_pagado") {
        try { await rpc(entorno, fetchFn, "taller_codigo_pedido", { p_order_number: pago.external_reference }); } catch (err) { console.error("[mp-webhook] código de regalo:", err.message); }
      }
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
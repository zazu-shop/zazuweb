import { supabase } from "./supabaseClient";

/**
 * Crea el pedido en el SERVIDOR (función crear_pedido_tienda de Supabase).
 *
 * El navegador solo manda QUÉ piezas y cuántas, más los datos del cliente. Los precios, el cupón,
 * el descuento de amigo, el costo de envío, el stock y el total los calcula la base de datos, así
 * nadie puede alterar el monto desde el navegador. Devuelve los valores ya calculados.
 */
export async function crearPedido({
  cliente,
  items,
  shipping = {},
  couponCode = null,
  referralCode = null,
  paymentMethod = "yape_manual",
}) {
  if (!supabase) {
    throw new Error("Supabase no está configurado (revisa frontend/.env).");
  }

  const { data, error } = await supabase.rpc("crear_pedido_tienda", {
    p_cliente: { name: cliente.name, email: cliente.email, phone: cliente.phone },
    p_items: items.map((item) => ({ product_id: item.id, qty: item.qty })),
    p_envio: {
      method: shipping.method,
      dni: shipping.dni,
      address: shipping.address,
      reference: shipping.reference,
      timeRange: shipping.timeRange,
    },
    p_cupon: couponCode,
    p_referido: referralCode,
    p_metodo: paymentMethod,
  });

  if (error) throw new Error(error.message);

  return {
    orderId: data.order_id,
    orderNumber: data.order_number,
    total: Number(data.total),
    subtotal: Number(data.subtotal),
    discountCoupon: Number(data.discount_coupon),
    discountReferral: Number(data.discount_referral),
    shippingCost: Number(data.shipping_cost),
  };
}

/**
 * Pide al servidor (función de Vercel) la dirección de pago de Mercado Pago para un pedido.
 * El monto lo toma el servidor de la base de datos, no de lo que mande el navegador.
 */
export async function iniciarPagoMercadoPago(orderNumber, { nuevaPestana = false } = {}) {
  const respuesta = await fetch("/api/mp-crear-pago", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ order_number: orderNumber, nueva_pestana: nuevaPestana }),
  });
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok || !datos.init_point) {
    throw new Error(datos.error || `No se pudo abrir Mercado Pago (error ${respuesta.status})`);
  }
  return datos.init_point;
}
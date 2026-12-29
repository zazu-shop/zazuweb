// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\Carrito.jsx
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useCart } from "../lib/CartContext";
import { useAuth } from "../lib/AuthContext";
import { supabase } from "../lib/supabaseClient";
import { crearPedido, iniciarPagoMercadoPago } from "../lib/ordersService";
import { descargarResumenPedido } from "../lib/receiptGenerator";
import { validarCodigoReferido } from "../lib/loyaltyService";
import ChispasDoradas from "../components/ChispasDoradas";
import PagoResultado from "./PagoResultado";
import "./carrito.css";
import { abrirPestana } from "../lib/abrirPestana";

const WHATSAPP_NUMERO = import.meta.env.VITE_WHATSAPP_NUMERO || "";
const REFERIDO_DESCUENTO_PORCENTAJE = 10;

// Mercado Pago solo aparece cuando se activa en Vercel con VITE_MERCADOPAGO_ACTIVO=true
// (después de configurar las claves). Mientras tanto la tienda funciona como siempre, con Yape por QR.
const MP_ACTIVO = import.meta.env.VITE_MERCADOPAGO_ACTIVO === "true";

// Abre una pestaña en blanco al instante (dentro del clic del cliente, para que el navegador no la
// bloquee); después se le pone la dirección de Mercado Pago. Así la tienda queda en esta pestaña.
function abrirVentanaPago() {
  const ventana = abrirPestana("about:blank", "_blank");
  try { if (ventana) ventana.opener = null; } catch { /* algunos navegadores no lo dejan cambiar */ }
  return ventana;
}

// Mensajes del servidor que sí se muestran tal cual al cliente (stock, cupón, datos…)
const MENSAJE_AMIGABLE = /Solo quedan|cupón|código|disponible|carrito|Revisa|Completa|Cantidad|método|número de pedido/i;

const FORM_INICIAL = {
  name: "",
  email: "",
  phone: "",
  shippingMethod: "delivery", // delivery | recojo_tienda | otros
  dni: "",
  address: "",
  reference: "",
  timeRange: "",
};

const COSTO_DELIVERY = 10;

const ETIQUETAS_ENVIO = {
  delivery: "Delivery a domicilio (Pueblo Libre y alrededores)",
  recojo_tienda: "Recojo en tienda",
  otros: "Otros (coordinamos después de tu compra)",
};

export default function Carrito() {
  const { items, updateQty, removeItem, totalPrice, clearCart } = useCart();
  const { session } = useAuth();
  const [params] = useSearchParams();

  const [vista, setVista] = useState("resumen"); // resumen | formulario | confirmado
  const [form, setForm] = useState(FORM_INICIAL);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);
  const [pedido, setPedido] = useState(null);
  const [generandoResumen, setGenerandoResumen] = useState(false);
  const [errorResumen, setErrorResumen] = useState(null);
  const [metodoPago, setMetodoPago] = useState(MP_ACTIVO ? "mercadopago" : "yape_manual");
  const [redirigiendo, setRedirigiendo] = useState(false);
  const [errorPago, setErrorPago] = useState(null);
  const [mostrarQr, setMostrarQr] = useState(false);
  const [esperandoPago, setEsperandoPago] = useState(false);
  const [pagoConfirmado, setPagoConfirmado] = useState(false);

  // Mientras el cliente paga en la otra pestaña, aquí se revisa cada 5 s si ya se confirmó el pago.
  useEffect(() => {
    if (!esperandoPago || !pedido || !supabase) return undefined;
    let activo = true;
    let intentos = 0;
    let temporizador;

    const consultar = async () => {
      const { data } = await supabase.rpc("estado_pedido_tienda", { p_order_number: pedido.orderNumber });
      if (!activo) return;
      if (data === "pagado" || data === "completado") {
        setPagoConfirmado(true);
        setEsperandoPago(false);
        return;
      }
      if (data === "cancelado") {
        setEsperandoPago(false);
        return;
      }
      intentos += 1;
      if (intentos < 240) temporizador = setTimeout(consultar, 5000); // hasta 20 minutos
    };

    temporizador = setTimeout(consultar, 4000);
    return () => {
      activo = false;
      clearTimeout(temporizador);
    };
  }, [esperandoPago, pedido]);

  const [cuponInput, setCuponInput] = useState("");
  const [cupon, setCupon] = useState(null);
  const [cuponEstado, setCuponEstado] = useState("idle"); // idle | validando | valido | invalido

  const [referidoInput, setReferidoInput] = useState(() => localStorage.getItem("zazu_ref_code") || "");
  const [referidoUserId, setReferidoUserId] = useState(null);
  const [referidoEstado, setReferidoEstado] = useState("idle"); // idle | validando | valido | invalido

  const costoEnvio = form.shippingMethod === "delivery" ? COSTO_DELIVERY : 0;
  const descuentoCupon = cupon ? (totalPrice * cupon.discount_percent) / 100 : 0;
  const descuentoReferido = referidoUserId ? (totalPrice * REFERIDO_DESCUENTO_PORCENTAJE) / 100 : 0;
  const descuentoTotal = descuentoCupon + descuentoReferido;
  const totalConEnvio = Math.max(0, totalPrice - descuentoTotal) + costoEnvio;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validarCupon = async () => {
    if (!cuponInput.trim() || !supabase) return;
    setCuponEstado("validando");

    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", cuponInput.trim().toUpperCase())
      .eq("active", true)
      .maybeSingle();

    const vencido = data?.expires_at && new Date(data.expires_at) < new Date();

    if (error || !data || vencido) {
      setCupon(null);
      setCuponEstado("invalido");
      return;
    }

    setCupon(data);
    setCuponEstado("valido");
  };

  const quitarCupon = () => {
    setCupon(null);
    setCuponInput("");
    setCuponEstado("idle");
  };

  const validarReferido = async () => {
    if (!referidoInput.trim()) return;
    setReferidoEstado("validando");

    const userId = await validarCodigoReferido(referidoInput);

    if (!userId || userId === session?.user?.id) {
      // null = no existe; también rechazamos que alguien use su propio código
      setReferidoUserId(null);
      setReferidoEstado("invalido");
      return;
    }

    setReferidoUserId(userId);
    setReferidoEstado("valido");
  };

  const quitarReferido = () => {
    setReferidoUserId(null);
    setReferidoInput("");
    setReferidoEstado("idle");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const metodo = MP_ACTIVO ? metodoPago : "yape_manual";
    const ventana = metodo === "mercadopago" ? abrirVentanaPago() : null;
    setEnviando(true);
    setError(null);

    try {
      const snapshotItems = items.map((i) => ({ ...i }));

      // El servidor calcula precios, descuentos, envío y total. Lo que se ve en pantalla antes
      // de este paso es solo una vista previa; el monto que vale es el que devuelve el servidor.
      const r = await crearPedido({
        cliente: form,
        items: snapshotItems,
        shipping: {
          method: form.shippingMethod,
          dni: form.dni,
          address: form.address,
          reference: form.reference,
          timeRange: form.timeRange,
        },
        couponCode: cupon ? cupon.code : null,
        referralCode: referidoEstado === "valido" ? referidoInput.trim() : null,
        paymentMethod: metodo,
      });

      // Los sellos (compra y referido) se otorgan cuando el admin marca el
      // pedido como "Entregado", no aquí — así evitamos sellos infinitos
      // por pedidos que nunca se llegan a pagar.
      localStorage.removeItem("zazu_ref_code");

      setPedido({
        orderNumber: r.orderNumber,
        name: form.name,
        email: form.email,
        phone: form.phone,
        items: snapshotItems,
        total: r.total,
        shippingMethod: form.shippingMethod,
        shippingCost: r.shippingCost,
        couponCode: cupon?.code || null,
        discount: r.discountCoupon + r.discountReferral,
        metodo,
        totalCambio: Math.abs(r.total - totalConEnvio) > 0.009,
      });
      clearCart();
      setVista("confirmado");

      if (metodo === "mercadopago") await abrirMercadoPago(r.orderNumber, ventana);
    } catch (err) {
      if (ventana && !ventana.closed) ventana.close();
      console.error("[Zazu] Error al crear pedido:", err.message);
      setError(
        MENSAJE_AMIGABLE.test(err.message || "")
          ? err.message
          : "No se pudo registrar el pedido. Intenta de nuevo."
      );
    } finally {
      setEnviando(false);
    }
  };

  // Abre Mercado Pago en otra pestaña (el monto lo fija el servidor). Si el navegador no permite
  // pestañas nuevas, se usa esta misma como respaldo.
  const abrirMercadoPago = async (numeroPedido, ventanaPrevia = null) => {
    setRedirigiendo(true);
    setErrorPago(null);
    const ventana = ventanaPrevia || abrirVentanaPago();
    const enPestanaNueva = Boolean(ventana && !ventana.closed);
    try {
      const url = await iniciarPagoMercadoPago(numeroPedido, { nuevaPestana: enPestanaNueva });
      if (ventana && !ventana.closed) {
        ventana.location.href = url;
        setEsperandoPago(true);
        setRedirigiendo(false);
      } else {
        window.location.assign(url);
      }
    } catch (err) {
      if (ventana && !ventana.closed) ventana.close();
      console.error("[Zazu] No se pudo abrir Mercado Pago:", err.message);
      setErrorPago("No pudimos abrir Mercado Pago ahora. Puedes intentarlo de nuevo o pagar con Yape (QR).");
      setRedirigiendo(false);
    }
  };

  const handleDescargarResumen = async () => {
    setGenerandoResumen(true);
    setErrorResumen(null);
    try {
      await descargarResumenPedido(pedido);
    } catch (err) {
      console.error("[Zazu] Error al generar el resumen:", err);
      setErrorResumen("No se pudo generar la imagen del resumen. Intenta de nuevo.");
    } finally {
      setGenerandoResumen(false);
    }
  };

  // Mercado Pago devuelve al cliente a /carrito?pedido=ZZ-…: se muestra el resultado del pago.
  if (params.get("pedido")) return <PagoResultado />;

  if (items.length === 0 && vista !== "confirmado") {
    return (
      <section className="section container zz-carrito__vacio">
        <p className="eyebrow">Tu carrito</p>
        <h1>Aún no hay nada aquí</h1>
        <p className="lead">Explora el bazar y encuentra tu próxima pieza.</p>
        <Link to="/bazar" className="btn">Ir al Bazar</Link>
      </section>
    );
  }

  const mensajeWhatsapp = pedido
    ? encodeURIComponent(
        `Hola Zazu Shop, soy ${pedido.name}. Ya yapeé mi pedido ${pedido.orderNumber} por S/ ${pedido.total.toFixed(2)} (envío: ${ETIQUETAS_ENVIO[pedido.shippingMethod]}). Les adjunto la captura del pago.`
      )
    : "";

  return (
    <section className="section">
      {vista === "confirmado" && <ChispasDoradas />}
      <div className="container zz-carrito">
        {/* ---- Columna izquierda: items del carrito o resumen del pedido confirmado ---- */}
        <div className="zz-carrito__col-izq">
          <p className="eyebrow">{vista === "confirmado" ? "Pedido registrado" : "Tu carrito"}</p>
          <h1>{vista === "confirmado" ? pedido.orderNumber : "Piezas seleccionadas"}</h1>

          <div className="zz-carrito__lista">
            {(vista === "confirmado" ? pedido.items : items).map((item) => (
              <div className="zz-carrito__item" key={item.id}>
                {item.image_url ? (
                  <img src={item.image_url} alt={item.name} />
                ) : (
                  <div className="zz-carrito__item-placeholder" />
                )}

                <div className="zz-carrito__item-info">
                  <h3>{item.name}</h3>
                  <p className="zz-carrito__item-price">S/ {item.price}</p>
                </div>

                {vista === "confirmado" ? (
                  <span className="zz-carrito__item-qty-static">×{item.qty}</span>
                ) : (
                  <div className="zz-carrito__item-qty">
                    <button onClick={() => updateQty(item.id, item.qty - 1)}>−</button>
                    <span>{item.qty}</span>
                    <button onClick={() => updateQty(item.id, item.qty + 1)}>+</button>
                  </div>
                )}

                <p className="zz-carrito__item-subtotal">
                  S/ {(item.qty * Number(item.price)).toFixed(2)}
                </p>

                {vista !== "confirmado" && (
                  <button className="zz-carrito__remove" onClick={() => removeItem(item.id)} aria-label="Quitar">
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          {vista !== "confirmado" && (
            <div className="zz-carrito__resumen">
              <button className="btn btn-ghost" onClick={clearCart}>Vaciar carrito</button>
              <p className="zz-carrito__total">Total: S/ {totalPrice.toFixed(2)}</p>
            </div>
          )}

          {vista === "confirmado" && (
            <>
              <p className="zz-carrito__envio-info">
                Envío: {ETIQUETAS_ENVIO[pedido.shippingMethod]}
                {pedido.shippingCost > 0 && ` — S/ ${pedido.shippingCost.toFixed(2)}`}
              </p>
              {pedido.discount > 0 && (
                <p className="zz-carrito__envio-info">
                  Descuentos aplicados: -S/ {pedido.discount.toFixed(2)}
                </p>
              )}
            </>
          )}
        </div>

        {/* ---- Columna derecha: resumen / formulario / confirmación ---- */}
        <aside className="zz-carrito__col-der">
          {vista === "resumen" && (
            <div className="zz-panel">
              <h2>Resumen</h2>
              {items.map((item) => (
                <div className="zz-checkout__linea" key={item.id}>
                  <span>{item.name} × {item.qty}</span>
                  <span>S/ {(item.price * item.qty).toFixed(2)}</span>
                </div>
              ))}
              <div className="zz-checkout__linea zz-checkout__total">
                <span>Total</span>
                <span>S/ {totalPrice.toFixed(2)}</span>
              </div>
              <button className="btn zz-panel__cta" onClick={() => setVista("formulario")}>
                Proceder al pago →
              </button>
            </div>
          )}

          {vista === "formulario" && (
            <div className="zz-panel">
              <h2>Tus datos</h2>
              <form className="zz-form" onSubmit={handleSubmit}>
                <label>
                  Nombre completo
                  <input type="text" name="name" value={form.name} onChange={handleChange} required />
                </label>
                <label>
                  Correo
                  <input type="email" name="email" value={form.email} onChange={handleChange} required />
                </label>
                <label>
                  Celular (WhatsApp)
                  <input type="tel" name="phone" value={form.phone} onChange={handleChange} required />
                </label>

                <label>
                  Cupón de descuento (opcional)
                  <div className="zz-cupon__fila">
                    <input
                      type="text"
                      value={cuponInput}
                      onChange={(e) => setCuponInput(e.target.value)}
                      placeholder="BRUJA10"
                      disabled={cuponEstado === "valido"}
                    />
                    {cuponEstado === "valido" ? (
                      <button type="button" className="btn btn-ghost" onClick={quitarCupon}>Quitar</button>
                    ) : (
                      <button type="button" className="btn btn-ghost" onClick={validarCupon} disabled={cuponEstado === "validando"}>
                        {cuponEstado === "validando" ? "Validando…" : "Aplicar"}
                      </button>
                    )}
                  </div>
                </label>
                {cuponEstado === "valido" && (
                  <p className="zz-cupon__ok">✓ Cupón {cupon.code}: -{cupon.discount_percent}%</p>
                )}
                {cuponEstado === "invalido" && (
                  <p className="zz-form__status zz-form__status--error">Ese cupón no es válido o ya venció.</p>
                )}

                <label>
                  Código de un amigo (opcional)
                  <div className="zz-cupon__fila">
                    <input
                      type="text"
                      value={referidoInput}
                      onChange={(e) => setReferidoInput(e.target.value)}
                      placeholder="ZAZUAB12C"
                      disabled={referidoEstado === "valido"}
                    />
                    {referidoEstado === "valido" ? (
                      <button type="button" className="btn btn-ghost" onClick={quitarReferido}>Quitar</button>
                    ) : (
                      <button type="button" className="btn btn-ghost" onClick={validarReferido} disabled={referidoEstado === "validando"}>
                        {referidoEstado === "validando" ? "Validando…" : "Aplicar"}
                      </button>
                    )}
                  </div>
                </label>
                {referidoEstado === "valido" && (
                  <p className="zz-cupon__ok">✓ Código válido: -{REFERIDO_DESCUENTO_PORCENTAJE}% por referido</p>
                )}
                {referidoEstado === "invalido" && (
                  <p className="zz-form__status zz-form__status--error">
                    Ese código no es válido o es el tuyo propio.
                  </p>
                )}

                <fieldset className="zz-envio">
                  <legend>Método de envío</legend>

                  <label className="zz-envio__opcion">
                    <input
                      type="radio"
                      name="shippingMethod"
                      value="delivery"
                      checked={form.shippingMethod === "delivery"}
                      onChange={handleChange}
                    />
                    <span>Delivery — Pueblo Libre y alrededores (S/ {COSTO_DELIVERY.toFixed(2)})</span>
                  </label>

                  <label className="zz-envio__opcion">
                    <input
                      type="radio"
                      name="shippingMethod"
                      value="recojo_tienda"
                      checked={form.shippingMethod === "recojo_tienda"}
                      onChange={handleChange}
                    />
                    <span>Recojo en tienda (gratis)</span>
                  </label>

                  <label className="zz-envio__opcion">
                    <input
                      type="radio"
                      name="shippingMethod"
                      value="otros"
                      checked={form.shippingMethod === "otros"}
                      onChange={handleChange}
                    />
                    <span>Otros — lo coordinamos después de tu compra (gratis)</span>
                  </label>
                </fieldset>

                {form.shippingMethod === "delivery" && (
                  <div className="zz-envio__campos">
                    <label>
                      DNI
                      <input type="text" name="dni" value={form.dni} onChange={handleChange} required />
                    </label>
                    <label>
                      Dirección exacta
                      <input type="text" name="address" value={form.address} onChange={handleChange} required />
                    </label>
                    <label>
                      Referencia
                      <input type="text" name="reference" value={form.reference} onChange={handleChange} />
                    </label>
                    <label>
                      Rango horario deseado
                      <input
                        type="text"
                        name="timeRange"
                        placeholder="Ej. 3pm — 6pm"
                        value={form.timeRange}
                        onChange={handleChange}
                        required
                      />
                    </label>
                  </div>
                )}

                {MP_ACTIVO && (
                  <fieldset className="zz-envio">
                    <legend>Forma de pago</legend>
                    <label className="zz-envio__opcion">
                      <input
                        type="radio"
                        name="metodoPago"
                        value="mercadopago"
                        checked={metodoPago === "mercadopago"}
                        onChange={() => setMetodoPago("mercadopago")}
                      />
                      <span>Mercado Pago (tarjeta y otros medios) — se confirma automáticamente</span>
                    </label>
                    <label className="zz-envio__opcion">
                      <input
                        type="radio"
                        name="metodoPago"
                        value="yape_manual"
                        checked={metodoPago === "yape_manual"}
                        onChange={() => setMetodoPago("yape_manual")}
                      />
                      <span>Yape con QR — nos envías la captura por WhatsApp</span>
                    </label>
                  </fieldset>
                )}

                {descuentoTotal > 0 && (
                  <div className="zz-checkout__linea">
                    <span>Descuentos aplicados</span>
                    <span>-S/ {descuentoTotal.toFixed(2)}</span>
                  </div>
                )}

                <div className="zz-checkout__linea zz-checkout__total">
                  <span>Total con envío</span>
                  <span>S/ {totalConEnvio.toFixed(2)}</span>
                </div>

                <button className="btn" type="submit" disabled={enviando}>
                  {enviando
                    ? "Generando pedido…"
                    : MP_ACTIVO && metodoPago === "mercadopago"
                    ? "Continuar a Mercado Pago"
                    : "Generar número de pedido"}
                </button>

                {error && <p className="zz-form__status zz-form__status--error">{error}</p>}
              </form>
              <button className="zz-panel__back" onClick={() => setVista("resumen")}>
                ← Volver al resumen
              </button>
            </div>
          )}

          {vista === "confirmado" && (
            <div className="zz-panel zz-panel--confirmado">
              {pedido.totalCambio && (
                <p className="zz-checkout__aviso">
                  El total se recalculó con los precios y descuentos vigentes:{" "}
                  <strong>S/ {pedido.total.toFixed(2)}</strong>.
                </p>
              )}

              {pedido.metodo === "mercadopago" && (
                <>
                  <h2>{pagoConfirmado ? "¡Pago confirmado!" : "Pago con Mercado Pago"}</h2>
                  <p className="zz-panel__monto">S/ {pedido.total.toFixed(2)}</p>

                  {pagoConfirmado ? (
                    <>
                      <p className="zz-panel__instrucciones">
                        Ya registramos el pago de tu pedido <strong>{pedido.orderNumber}</strong>. Puedes ver cómo
                        avanza en Seguimiento.
                      </p>
                      <div className="zz-panel__acciones">
                        <Link className="btn" to="/seguimiento">Ver mi pedido</Link>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="zz-panel__instrucciones">
                        Tu pedido <strong>{pedido.orderNumber}</strong> quedó registrado.{" "}
                        {redirigiendo
                          ? "Abriendo Mercado Pago…"
                          : esperandoPago
                          ? "Completa el pago en la pestaña de Mercado Pago. Aquí verás la confirmación automáticamente; no cierres esta página."
                          : "Completa el pago en Mercado Pago; cuando se confirme, tu pedido se marcará como pagado automáticamente."}
                      </p>
                      {!redirigiendo && (
                        <div className="zz-panel__acciones">
                          <button className="btn" onClick={() => abrirMercadoPago(pedido.orderNumber)}>
                            {esperandoPago ? "Abrir Mercado Pago de nuevo" : "Pagar con Mercado Pago"}
                          </button>
                        </div>
                      )}
                      {errorPago && <p className="zz-form__status zz-form__status--error">{errorPago}</p>}
                      {!mostrarQr && !redirigiendo && (
                        <button className="zz-panel__back" onClick={() => setMostrarQr(true)}>
                          Prefiero pagar con Yape (QR)
                        </button>
                      )}
                    </>
                  )}
                </>
              )}

              {(pedido.metodo !== "mercadopago" || (mostrarQr && !pagoConfirmado)) && (
                <>
                  <h2>Paga con Yape</h2>
                  <img src="/pago/yape-qr.png" alt="Código QR de Yape de Zazu Shop" className="zz-checkout__qr" />
                  <p className="zz-panel__monto">S/ {pedido.total.toFixed(2)}</p>

                  <p className="zz-panel__instrucciones">
                    1. Escanea el QR y paga el monto exacto.<br />
                    2. Toma una captura del pago.<br />
                    3. Envíanosla por WhatsApp mencionando tu número de pedido{" "}
                    <strong>{pedido.orderNumber}</strong>.
                  </p>

                  <div className="zz-panel__acciones">
                    {WHATSAPP_NUMERO ? (
                      <a
                        className="btn"
                        href={`https://wa.me/${WHATSAPP_NUMERO}?text=${mensajeWhatsapp}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Enviar captura por WhatsApp
                      </a>
                    ) : (
                      <p className="zz-checkout__aviso">
                        Falta configurar <code>VITE_WHATSAPP_NUMERO</code> en <code>frontend/.env</code>.
                      </p>
                    )}
                  </div>
                </>
              )}

              <div className="zz-panel__acciones">
                <button className="btn btn-ghost" onClick={handleDescargarResumen} disabled={generandoResumen}>
                  {generandoResumen ? "Generando…" : "Descargar resumen del pedido"}
                </button>
              </div>

              {errorResumen && (
                <p className="zz-form__status zz-form__status--error">{errorResumen}</p>
              )}

              <Link to="/bazar" className="zz-panel__back">Seguir explorando el Bazar</Link>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}
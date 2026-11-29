import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { iniciarPagoMercadoPago } from "../lib/ordersService";
import ChispasDoradas from "../components/ChispasDoradas";
import "./carrito.css";

const INTENTOS_MAX = 20; // 20 intentos × 3 s = 1 minuto esperando la confirmación
const ESPERA_MS = 3000;

// A esta página vuelve el cliente desde Mercado Pago: /pago/resultado?pedido=ZZ-XXXXXXXX&status=...
// El "status" de la dirección es solo una pista; lo que vale es el estado real del pedido en la
// base de datos, que cambia cuando el servidor recibe el aviso de pago de Mercado Pago.
export default function PagoResultado() {
  const [params] = useSearchParams();
  const numero = (params.get("pedido") || "").trim();
  const retorno = params.get("status") || params.get("collection_status") || "";
  const fracaso = ["rejected", "failure", "null"].includes(retorno);

  const [estado, setEstado] = useState("consultando"); // consultando | pagado | pendiente | cancelado | desconocido
  const [esperaTerminada, setEsperaTerminada] = useState(false);
  const [reintentando, setReintentando] = useState(false);
  const [errorReintento, setErrorReintento] = useState(null);

  useEffect(() => {
    if (!numero || !supabase) {
      setEstado("desconocido");
      return undefined;
    }

    let activo = true;
    let intentos = 0;
    let temporizador;

    const consultar = async () => {
      const { data, error } = await supabase.rpc("estado_pedido_tienda", { p_order_number: numero });
      if (!activo) return;

      if (error || !data) return setEstado("desconocido");
      if (data === "pagado" || data === "completado") return setEstado("pagado");
      if (data === "cancelado") return setEstado("cancelado");

      setEstado("pendiente");
      intentos += 1;
      if (intentos < INTENTOS_MAX && !fracaso) temporizador = setTimeout(consultar, ESPERA_MS);
      else setEsperaTerminada(true);
    };

    consultar();
    return () => {
      activo = false;
      clearTimeout(temporizador);
    };
  }, [numero, fracaso]);

  const reintentar = async () => {
    setReintentando(true);
    setErrorReintento(null);
    try {
      window.location.assign(await iniciarPagoMercadoPago(numero));
    } catch (err) {
      setErrorReintento(err.message);
      setReintentando(false);
    }
  };

  return (
    <section className="section container zz-carrito__vacio" style={{ maxWidth: 560 }}>
      {estado === "pagado" && <ChispasDoradas />}
      <p className="eyebrow">Pedido {numero || "—"}</p>

      {estado === "consultando" && <h1>Revisando tu pago…</h1>}

      {estado === "pagado" && (
        <>
          <h1>¡Pago confirmado!</h1>
          <p className="lead">Ya registramos el pago de tu pedido. Puedes ver cómo avanza en Seguimiento.</p>
          <Link to="/seguimiento" className="btn">Ver mi pedido</Link>
        </>
      )}

      {estado === "pendiente" && fracaso && (
        <>
          <h1>El pago no se completó</h1>
          <p className="lead">No se hizo ningún cobro. Tu pedido sigue guardado y puedes intentarlo de nuevo.</p>
          <div className="zz-panel__acciones" style={{ justifyContent: "center" }}>
            <button className="btn" onClick={reintentar} disabled={reintentando}>
              {reintentando ? "Abriendo…" : "Intentar de nuevo con Mercado Pago"}
            </button>
          </div>
          {errorReintento && <p className="zz-form__status zz-form__status--error">{errorReintento}</p>}
        </>
      )}

      {estado === "pendiente" && !fracaso && !esperaTerminada && (
        <>
          <h1>Estamos confirmando tu pago…</h1>
          <p className="lead">Esto toma unos segundos. No cierres esta página.</p>
        </>
      )}

      {estado === "pendiente" && !fracaso && esperaTerminada && (
        <>
          <h1>Tu pago aún no se refleja</h1>
          <p className="lead">
            Si ya pagaste, no te preocupes: se actualizará solo. Revisa en Seguimiento más tarde y, si hay dudas,
            escríbenos con tu número de pedido.
          </p>
          <Link to="/seguimiento" className="btn">Ir a Seguimiento</Link>
        </>
      )}

      {estado === "cancelado" && (
        <>
          <h1>Este pedido fue cancelado</h1>
          <Link to="/bazar" className="btn">Volver al Bazar</Link>
        </>
      )}

      {estado === "desconocido" && (
        <>
          <h1>No encontramos este pedido</h1>
          <Link to="/" className="btn">Volver al inicio</Link>
        </>
      )}
    </section>
  );
}
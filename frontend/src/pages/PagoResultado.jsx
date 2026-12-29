// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\PagoResultado.jsx
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { iniciarPagoMercadoPago } from "../lib/ordersService";
import { codigoDePedido } from "../lib/tallerService";
import { useAuth } from "../lib/AuthContext";
import ChispasDoradas from "../components/ChispasDoradas";
import "./carrito.css";

const INTENTOS_MAX = 20; // 20 intentos × 3 s = 1 minuto esperando la confirmación
const ESPERA_MS = 3000;

// A esta página vuelve el cliente desde Mercado Pago: /pago/resultado?pedido=ZZ-XXXXXXXX&status=...
// El "status" de la dirección es solo una pista; lo que vale es el estado real del pedido en la
// base de datos, que cambia cuando el servidor recibe el aviso de pago de Mercado Pago.
// Compras de S/ 90 o más: un código para el Taller de cartas (un personaje más en la cuenta). Lo ve quien compró,
// con su sesión; si no tiene cuenta, se le invita a entrar para verlo.
function RegaloTaller({ numero }) {
  const { session } = useAuth() || {};
  const [regalo, setRegalo] = useState(null);
  useEffect(() => {
    if (!session || !numero) return undefined;
    let vivo = true; let n = 0;
    const leer = async () => { // el código se crea al llegar el aviso del pago: puede tardar unos segundos
      const r = await codigoDePedido(numero).catch(() => null);
      if (!vivo) return;
      if (r?.codigo) setRegalo(r); else if (++n < 6) setTimeout(leer, 3000);
    };
    leer();
    return () => { vivo = false; };
  }, [session, numero]);
  if (!regalo) return null;
  return (
    <div className="zz-pago__regalo">
      <p><b>Un regalo para el Taller de cartas:</b> con este código sumas un lugar para un personaje más en tu cuenta.</p>
      <code>{regalo.codigo}</code>
      <p className="zz-pago__nota">{regalo.usado ? "Ya lo canjeaste." : `Vence el ${new Date(regalo.vence).toLocaleDateString("es-PE")}. Si no juegas, puedes regalarlo.`} <Link to="/taller/planes">Canjearlo</Link></p>
    </div>
  );
}

export default function PagoResultado() {
  const [params] = useSearchParams();
  const numero = (params.get("pedido") || "").trim();
  const retorno = params.get("status") || params.get("collection_status") || "";
  const fracaso = ["rejected", "failure", "null"].includes(retorno);
  const eraPestanaNueva = params.get("pestana") === "nueva"; // la abrió el carrito para pagar

  const [estado, setEstado] = useState("consultando"); // consultando | pagado | pendiente | cancelado | desconocido
  const [esperaTerminada, setEsperaTerminada] = useState(false);
  const [reintentando, setReintentando] = useState(false);
  const [errorReintento, setErrorReintento] = useState(null);
  const [cierreFallido, setCierreFallido] = useState(false);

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

  // Si esta es la pestaña que el carrito abrió para pagar, se cierra sola al confirmarse el pago.
  // (Un navegador solo deja cerrar pestañas abiertas por el propio sitio; si no lo permite, se avisa.)
  useEffect(() => {
    if (estado !== "pagado" || !eraPestanaNueva) return undefined;
    const t = setTimeout(() => {
      window.close();
      setTimeout(() => setCierreFallido(true), 500);
    }, 2500);
    return () => clearTimeout(t);
  }, [estado, eraPestanaNueva]);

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
          <RegaloTaller numero={numero} />
          {eraPestanaNueva && (
            <p className="zz-pago__nota" style={{ marginTop: "1.2rem" }}>
              {cierreFallido
                ? "Tu navegador no permitió cerrar esta pestaña: puedes cerrarla tú. La confirmación ya aparece en la pestaña de la tienda."
                : "Esta pestaña se cerrará sola en unos segundos. La confirmación también aparece en la pestaña de la tienda."}
            </p>
          )}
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
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cuenta\TallerCuenta.jsx
// «Mi cuenta» · Taller de cartas: saldo de horas, pase del mes (con aviso antes de que venza y la renovación
// automática), personajes en la nube, pases de extras e historial. El regalo de un pedido de la tienda.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTaller, historialTaller, renovarPase, estadoTaller, codigoDePedido } from "../../lib/tallerService";
import { horasTexto, precioTexto, CUPOS_GRATIS } from "../../lib/tallerReglas";
import AvisoSabio from "../../components/AvisoSabio";

const fecha = (x) => (x ? new Date(x).toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" }) : "");
const TIPO = { compra: "Compra", regalo: "Regalo", canje: "Canje", reembolso: "Reembolso" };

export default function TallerCuenta({ userId }) {
  const estado = useTaller(userId);
  const [hist, setHist] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { if (userId) historialTaller().then(setHist).catch(() => setHist(null)); }, [userId]);
  if (!estado) return null;
  const dias = estado.pase_activo ? Math.ceil((new Date(estado.pase_hasta).getTime() - Date.now()) / 86400000) : 0;
  const renovar = async (activar) => {
    setEnviando(true); setError("");
    try { const r = await renovarPase(activar); if (r.init_point) { window.location.assign(r.init_point); return; } await estadoTaller({ fresco: true }); } catch (e) { setError(e.message); }
    setEnviando(false);
  };
  return (
    <div className="zz-panel zz-cuenta__taller">
      <div className="zz-cuenta__taller-cab">
        <div><p className="eyebrow">Taller de cartas</p><h2>Tu saldo</h2></div>
        <Link to="/taller/planes" className="btn btn-ghost">Ver planes</Link>
      </div>
      {!estado.admin && <AvisoSabio linea planes={false} tema="mi saldo del Taller" />}
      {estado.admin ? <p>Cuenta de administrador: todo libre.</p> : (
        <ul className="zz-cuenta__taller-saldo">
          <li><small>Modo narrativo</small><b>{horasTexto(estado.minutos)}</b>{estado.pase_activo && <span>+ {horasTexto(estado.pase_min_restantes)} del pase</span>}</li>
          <li><small>Personajes en tu cuenta</small><b>{estado.personajes_nube} de {estado.pase_activo ? "∞" : (Number(estado.cupos_base) || CUPOS_GRATIS) + Number(estado.cupos_extra || 0)}</b></li>
          <li><small>Pase del mes</small><b>{estado.pase_activo ? `${dias} día${dias === 1 ? "" : "s"}` : "sin pase"}</b>{estado.pase_activo && <span>hasta el {fecha(estado.pase_hasta)}</span>}</li>
          <li><small>Pases de extras</small><b>{(estado.pases || []).length}</b></li>
          <li><small>Mapas para imprimir</small><b>{estado.pase_activo ? "todos" : `${Math.max(0, Number(estado.tokens_mapa) || 0)} token${Number(estado.tokens_mapa) === 1 ? "" : "s"}`}</b>{!estado.pase_activo && (estado.mapas || []).length > 0 && <span>{estado.mapas.length} desbloqueado{estado.mapas.length === 1 ? "" : "s"}</span>}</li>
        </ul>
      )}
      {!estado.admin && (Number(estado.minutos) < 0 || Number(estado.cupos_extra) < 0) && (
        <p className="zz-cuenta__taller-alerta" role="alert">Tienes un saldo pendiente por un reembolso o contracargo. Mientras tanto solo puedes comprar horas (que lo saldan). <Link to="/taller/planes">Ver planes</Link></p>
      )}
      {estado.pase_activo && dias <= 5 && !estado.renovar && !estado.admin && (
        <p className="zz-cuenta__taller-alerta" role="status">Tu pase vence en {dias} día{dias === 1 ? "" : "s"}. <Link to="/taller/planes">Renuévalo</Link> o activa la renovación automática.</p>
      )}
      {estado.pase_activo && !estado.admin && (
        <label className="zz-cuenta__taller-renovar">
          <input type="checkbox" checked={!!estado.renovar} disabled={enviando} onChange={(e) => renovar(e.target.checked)} />
          Renovar el pase solo cada mes (con Mercado Pago; lo cancelas cuando quieras)
        </label>
      )}
      {error && <p className="zz-form__status zz-form__status--error">{error}</p>}
      {hist && (hist.compras.length > 0 || hist.movimientos.length > 0) && (
        <details className="zz-cuenta__taller-hist">
          <summary>Historial</summary>
          <ul>
            {hist.movimientos.map((m, i) => (
              <li key={i}><span>{fecha(m.created_at)}</span><span>{TIPO[m.tipo] || m.tipo} · {m.detalle}</span><span>{[m.minutos ? horasTexto(m.minutos) : "", m.cupos ? `${m.cupos > 0 ? "+" : ""}${m.cupos} lugar${Math.abs(m.cupos) === 1 ? "" : "es"}` : "", m.dias ? `${m.dias > 0 ? "+" : ""}${m.dias} días` : ""].filter(Boolean).join(" · ")}</span></li>
            ))}
          </ul>
          {hist.compras.length > 0 && <p className="zz-pago__nota">Pagos: {hist.compras.map((c) => `${c.nombre} ${precioTexto(c.monto)}${c.estado === "revertido" ? " (reembolsado)" : ""}`).join(" · ")}</p>}
        </details>
      )}
    </div>
  );
}

/** El código del Taller que regaló un pedido de S/ 90 o más (se muestra en la lista de pedidos) */
export function RegaloDePedido({ pedido }) {
  const [regalo, setRegalo] = useState(null);
  const valido = ["pagado", "completado"].includes(pedido.status) && Number(pedido.total) >= 90;
  useEffect(() => { if (valido) codigoDePedido(pedido.order_number).then(setRegalo).catch(() => {}); }, [valido, pedido.order_number]);
  if (!regalo?.codigo) return null;
  const vencido = !regalo.usado && new Date(regalo.vence).getTime() < Date.now();
  return (
    <p className="zz-pago__nota">Regalo para el Taller: <b>{regalo.codigo}</b> {regalo.usado ? "(ya canjeado)" : vencido ? "(venció)" : <>· vence el {fecha(regalo.vence)} · <Link to="/taller/planes">canjear</Link></>}</p>
  );
}

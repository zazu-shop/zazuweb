// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\admin\AdminTaller.jsx
// Panel de administración del Taller: lo que entra (Mercado Pago, en soles), lo que gasta la IA (US$), las horas
// vendidas que aún no se usan, pases activos y deudas. Desde aquí se regalan horas, cupos o días de pase y se libera
// la mesa táctica a una cuenta (mientras no haya Supabase Pro).
import { useEffect, useState } from "react";
import { adminResumenTaller, adminLiberados, adminRegalar, adminSaldoOllama } from "../../lib/tallerService";
import "./admin.css";

// Solo para estimar la ganancia en el panel; el cobro real siempre es en soles
const SOLES_POR_DOLAR = 3.75;
const soles = (n) => `S/ ${(Number(n) || 0).toFixed(2)}`;
const usd = (n) => `${(Number(n) || 0).toFixed(2)} US$`;
// Gastos de IA: suelen ser centavos, así que con 4 decimales (y «menos de 0.0001» si es más chico)
const usdFino = (n) => { const x = Number(n) || 0; return x > 0 && x < 0.0001 ? "< 0.0001 US$" : `${x.toFixed(x >= 1 ? 2 : 4)} US$`; };
const horas = (min) => `${Math.floor((Number(min) || 0) / 60)} h ${Math.round((Number(min) || 0) % 60)} min`;
const fecha = (f) => (f ? new Date(f).toLocaleString("es-PE", { dateStyle: "short", timeStyle: "short" }) : "—");
const ESTADOS = { pagado: "Pagada", revertido: "Devuelta", rechazado: "Rechazada" };

export default function AdminTaller() {
  const [r, setR] = useState(null); // null: cargando · false: falta el SQL
  const [liberados, setLiberados] = useState([]);
  const [ollama, setOllama] = useState(undefined);
  const [form, setForm] = useState({ email: "", minutos: "", cupos: "", dias: "", tactico: "igual" });
  const [ocupado, setOcupado] = useState(false);
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);

  const cargar = () => {
    adminResumenTaller().then(setR).catch(() => setR(false));
    adminLiberados().then(setLiberados).catch(() => setLiberados([]));
  };
  useEffect(() => { cargar(); adminSaldoOllama().then(setOllama); }, []);

  const regalar = async (e, extra = null) => {
    e?.preventDefault?.();
    const datos = extra || {
      email: form.email.trim(), minutos: form.minutos, cupos: form.cupos, dias: form.dias,
      tactico: form.tactico === "igual" ? null : form.tactico === "si",
    };
    if (!datos.email) return;
    setOcupado(true); setError(null); setMsg(null);
    try {
      await adminRegalar(datos);
      setMsg(`Listo: ${datos.email} actualizado.`);
      if (!extra) setForm({ email: "", minutos: "", cupos: "", dias: "", tactico: "igual" });
      cargar();
    } catch (err) { setError(err.message); } finally { setOcupado(false); }
  };
  const campo = (k) => ({ value: form[k], onChange: (e) => setForm((f) => ({ ...f, [k]: e.target.value })) });

  const gastoSoles = r ? Number(r.gasto_ia_mes_usd) * SOLES_POR_DOLAR : 0;
  const o = ollama?.ollama || null;
  const consultarOllama = () => { setOllama(undefined); adminSaldoOllama().then(setOllama); };
  const textoOllama = !o ? (ollama?.error || "no disponible")
    : o.legado ? `Plan anterior: ${o.legado.sesion ?? "?"} % de la sesión y ${o.legado.semana ?? "?"} % de la semana`
      : [o.tope > 0 && `incluido ${usd(o.incluido)} de ${usd(o.tope)}${o.hasta ? ` hasta el ${new Date(o.hasta).toLocaleDateString("es-PE")}` : ""}`, o.comprado != null && `comprado ${usd(o.comprado)}`].filter(Boolean).join(" · ");

  return (
    <div className="zz-panel zz-taller-admin">
      <div className="zz-admin__header" style={{ marginBottom: "var(--space-sm)" }}>
        <h2>Cobros del Taller</h2>
        <button className="btn btn-ghost" onClick={cargar}>Actualizar</button>
      </div>
      {r === null && <p className="zz-bazar__status">Cargando…</p>}
      {r === false && <p className="zz-bazar__status">No se pudo leer el resumen. ¿Corriste migrations_cobros.sql?</p>}
      {r && (
        <>
          <div className="zz-taller-kpis">
            <div><small>Ingresos del mes</small><b>{soles(r.ingresos_mes)}</b><span>{r.compras_mes} compras · {r.reembolsos_mes} devueltas</span></div>
            <div>
              <small>Gasto de IA del mes</small>
              <b>{usdFino(r.gasto_ia_mes_usd)}</b>
              <span>registrado en las partidas · ≈ {soles(gastoSoles)}</span>
              {o?.gasto && <span>Según Ollama, últimos 30 días: <b className="zz-taller-fino">{usdFino(o.gasto.usd)}</b> · {o.gasto.solicitudes} solicitudes · {Math.round((o.gasto.entrada + o.gasto.salida) / 1000)} mil tokens</span>}
            </div>
            <div className={Number(r.ingresos_mes) - gastoSoles < 0 ? "is-mal" : ""}><small>Margen estimado</small><b>{soles(Number(r.ingresos_mes) - gastoSoles)}</b><span>sin comisión de Mercado Pago</span></div>
            <div><small>Horas vendidas sin usar</small><b>{horas(r.minutos_sin_usar)}</b><span>incluye lo que queda de los pases</span></div>
            <div><small>Pases activos</small><b>{r.pases_activos}</b><span>{r.deudas ? `${r.deudas} cuentas con deuda` : "sin deudas"}</span></div>
            <div className={o?.total != null && o.total < 5 ? "is-mal" : ""}>
              <small>Saldo en Ollama</small>
              <b>{ollama === undefined ? "…" : o?.total != null ? usd(o.total) : o?.legado ? `${o.legado.semana ?? "?"} %` : "—"}</b>
              <span>{ollama === undefined ? "consultando" : textoOllama}</span>
              {ollama !== undefined && <button type="button" className="zmesa-enlace zz-taller-mini" onClick={consultarOllama}>Volver a consultar</button>}
            </div>
          </div>
          <p className="zz-admin__tabla-dim" style={{ fontSize: "0.8rem" }}>Ingresos total: {soles(r.ingresos_total)}. El margen usa {SOLES_POR_DOLAR} soles por dólar solo como referencia.</p>

          <h3 style={{ margin: "1.5rem 0 .5rem" }}>Últimas compras</h3>
          {!r.ultimas?.length ? <p className="zz-admin__tabla-dim">Todavía no hay compras.</p> : (
            <div className="zz-admin__tabla-wrap">
              <table className="zz-admin__tabla-productos">
                <thead><tr><th>Referencia</th><th>Producto</th><th>Cuenta</th><th>Monto</th><th>Estado</th><th>Fecha</th></tr></thead>
                <tbody>
                  {r.ultimas.map((c) => (
                    <tr key={c.referencia}>
                      <td>{c.referencia}</td><td>{c.nombre}</td><td className="zz-admin__tabla-dim">{c.email || "—"}</td>
                      <td>{soles(c.monto)}</td><td>{ESTADOS[c.estado] || c.estado}</td><td className="zz-admin__tabla-dim">{fecha(c.pagado_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <h3 style={{ margin: "1.5rem 0 .5rem" }}>Regalar o liberar</h3>
      <form className="zz-form zz-taller-regalo" onSubmit={regalar}>
        <label>Correo de la cuenta<input type="email" required {...campo("email")} placeholder="jugador@correo.com" /></label>
        <label>Minutos<input type="number" min="-6000" max="6000" {...campo("minutos")} placeholder="0" /></label>
        <label>Cupos<input type="number" min="-30" max="30" {...campo("cupos")} placeholder="0" /></label>
        <label>Días de pase<input type="number" min="0" max="365" {...campo("dias")} placeholder="0" /></label>
        <label>Mesa táctica
          <select {...campo("tactico")}>
            <option value="igual">Sin cambios</option>
            <option value="si">Liberar</option>
            <option value="no">Volver a la demo</option>
          </select>
        </label>
        <button className="btn btn-primary" disabled={ocupado}>{ocupado ? "Guardando…" : "Aplicar"}</button>
      </form>
      <p className="zz-admin__tabla-dim" style={{ fontSize: "0.8rem" }}>Un número negativo quita (por ejemplo, para corregir un error). Cada regalo queda en el historial de la cuenta.</p>
      {error && <p className="zz-form__status zz-form__status--error">{error}</p>}
      {msg && <p className="zz-form__status zz-form__status--ok">{msg}</p>}

      <h3 style={{ margin: "1.5rem 0 .5rem" }}>Mesa táctica liberada</h3>
      {!liberados.length ? <p className="zz-admin__tabla-dim">Nadie más que tú: las demás cuentas usan la demo de 30 minutos.</p> : (
        <ul className="zz-taller-liberados">
          {liberados.map((l) => (
            <li key={l.user_id}>
              <span>{l.email}</span>
              <button className="zz-admin__eliminar" disabled={ocupado} onClick={() => regalar(null, { email: l.email, tactico: false })}>Volver a la demo</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
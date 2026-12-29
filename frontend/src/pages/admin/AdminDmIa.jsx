// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\admin\AdminDmIa.jsx
// Panel de administración: quién puede crear mesas narrativas con DM IA. Se da o se quita el permiso con el correo
// de la cuenta, sin tocar Vercel ni volver a desplegar. Cada dueño tiene un plan (base del cobro futuro) y, si se
// quiere, su propio tope de gasto por mes. Abajo, el consumo por mes y por mesa. Lo que gasten se cobra siempre a las cuentas de IA del sitio (Ollama; Gemini en su capa gratuita no cobra).
import { useEffect, useState } from "react";
import { listarDuenosIa, agregarDuenoIa, quitarDuenoIa, cambiarPlanIa, consumoDmIa, consumoPorMes, PLANES_DM_IA } from "../cartas/mesa/dmIa/clienteDmIa";
import AdminTaller from "./AdminTaller";
import "./admin.css";

export default function AdminDmIa() {
  const [duenos, setDuenos] = useState([]);
  const [estado, setEstado] = useState("cargando"); // cargando | listo | error
  const [email, setEmail] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const [porQuitar, setPorQuitar] = useState(null); // confirmación en dos toques, sin ventanas del navegador

  const [consumo, setConsumo] = useState(null); // null: cargando · []: nada · false: falta el SQL
  const [planes, setPlanes] = useState({}); // user_id → { plan, tope } mientras se edita
  const cargar = () => listarDuenosIa().then((d) => { setDuenos(d || []); setEstado("listo"); }).catch((e) => { setError(e.message); setEstado("error"); });
  const cargarConsumo = () => consumoDmIa(6).then((f) => setConsumo(consumoPorMes(f || []))).catch(() => setConsumo(false));
  useEffect(() => { cargar(); cargarConsumo(); }, []);
  const editado = (d) => planes[d.user_id] || { plan: d.plan || "invitado", tope: d.tope_mes_usd ?? "" };
  const guardarPlan = async (d) => {
    const x = editado(d);
    setError(null); setMensaje(null);
    try {
      await cambiarPlanIa(d.user_id, x.plan, x.tope);
      setPlanes((p) => { const n = { ...p }; delete n[d.user_id]; return n; });
      setMensaje(`Plan de ${d.email} guardado.`);
      await cargar();
    } catch (err) { setError(err.message); }
  };
  const usd = (n) => `${(Number(n) || 0).toFixed(2)} US$`;

  const agregar = async (e) => {
    e.preventDefault();
    setGuardando(true); setError(null); setMensaje(null);
    try {
      await agregarDuenoIa(email.trim());
      setMensaje(`${email.trim()} ya puede crear partidas en modo narrativo.`);
      setEmail("");
      await cargar();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };
  const quitar = async (d) => {
    if (porQuitar !== d.user_id) { setPorQuitar(d.user_id); setTimeout(() => setPorQuitar((x) => (x === d.user_id ? null : x)), 4000); return; }
    setPorQuitar(null); setError(null);
    try { await quitarDuenoIa(d.user_id); await cargar(); } catch (err) { setError(err.message); }
  };

  return (
    <section className="section container">
      <div className="zz-admin__header">
        <div>
          <p className="eyebrow">Panel de administración</p>
          <h1>Modo narrativo y cobros</h1>
        </div>
      </div>

      <AdminTaller />

      <div className="zz-panel" style={{ marginTop: "2.5rem" }}>
        <h2>Dar permiso sin cobro</h2>
        <p className="zz-admin__tabla-dim" style={{ fontSize: "0.85rem", margin: "0.5rem 0 var(--space-sm)" }}>
          La persona debe tener cuenta en el sitio. Podrá crear partidas en modo narrativo (la IA hace de DM) y jugar en ellas; lo que use se cobra a tu cuenta de IA (Ollama; Gemini gratis mientras esté en su capa gratuita), con los topes de gasto del día y del mes. Los jugadores que invite no necesitan permiso.
        </p>
        <form className="zz-form" onSubmit={agregar}>
          <label>
            Correo de la cuenta
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <button className="btn" type="submit" disabled={guardando}>{guardando ? "Guardando…" : "Dar permiso"}</button>
          {mensaje && <p className="zz-form__status zz-form__status--ok">{mensaje}</p>}
          {error && <p className="zz-form__status zz-form__status--error">{error}</p>}
        </form>
      </div>

      <h2 style={{ margin: "2.5rem 0 1rem" }}>Con permiso</h2>
      <p className="zz-admin__tabla-dim" style={{ fontSize: "0.85rem", margin: "-0.5rem 0 1rem" }}>
        Quien está en esta lista no paga horas: su uso sale de tu cuenta de IA. No es ilimitado: tiene el tope de cada día
        ({"Vercel: DM_IA_TOPE_DIA_USD, 1 US$ si no lo cambiaste; él puede ampliarlo"}) y el del mes (el que pongas aquí, o el general:
        DM_IA_TOPE_MES_USD, 5 US$ si no lo cambiaste). El plan es solo una etiqueta para ti; no cambia los límites.
        Tu cuenta de administrador no tiene esos topes aunque esté aquí.
      </p>
      {estado === "cargando" && <p className="zz-bazar__status">Cargando…</p>}
      {estado === "error" && <p className="zz-bazar__status">No se pudo cargar la lista. ¿Ya corriste migrations_dm_ia_fase4.sql en Supabase?</p>}
      {estado === "listo" && duenos.length === 0 && (
        <p className="zz-bazar__status">Nadie todavía. Tú, como admin, quedas habilitado solo al abrir «Modo mesa» (los ids de DM_IA_DUENOS en Vercel también siguen valiendo).</p>
      )}
      {estado === "listo" && duenos.length > 0 && (
        <div className="zz-admin__tabla-wrap">
          <table className="zz-admin__tabla-productos">
            <thead><tr><th>Correo</th><th>Desde</th><th>Plan</th><th>Tope del mes</th><th>Este mes</th><th></th></tr></thead>
            <tbody>
              {duenos.map((d) => (
                <tr key={d.user_id}>
                  <td>{d.email}</td>
                  <td className="zz-admin__tabla-dim">{new Date(d.created_at).toLocaleDateString("es-PE")}</td>
                  <td>
                    <select value={editado(d).plan} onChange={(e) => setPlanes((p) => ({ ...p, [d.user_id]: { ...editado(d), plan: e.target.value } }))} aria-label={`Plan de ${d.email}`}>
                      {PLANES_DM_IA.map(([id, n]) => <option key={id} value={id}>{n}</option>)}
                    </select>
                  </td>
                  <td>
                    <input type="number" min="0" max="1000" step="0.5" style={{ width: "6.5rem" }} value={editado(d).tope} placeholder="el general"
                      onChange={(e) => setPlanes((p) => ({ ...p, [d.user_id]: { ...editado(d), tope: e.target.value } }))} aria-label={`Tope del mes de ${d.email} en dólares`} />
                    {planes[d.user_id] && <button className="btn" style={{ marginLeft: "0.4rem" }} onClick={() => guardarPlan(d)}>Guardar</button>}
                  </td>
                  <td>{d.gasto_mes != null ? usd(d.gasto_mes) : "—"}</td>
                  <td><button className="zz-admin__eliminar" onClick={() => quitar(d)}>{porQuitar === d.user_id ? "¿Seguro? Toca otra vez" : "Quitar permiso"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2 style={{ margin: "2.5rem 0 1rem" }}>Consumo</h2>
      <p className="zz-admin__tabla-dim" style={{ fontSize: "0.85rem", margin: "0 0 var(--space-sm)" }}>
        Cada respuesta de la IA queda anotada con sus tokens y su costo, y la paga el dueño de la mesa. Gemini en su capa gratuita suma 0. Con esto se puede cobrar por suscripción o por uso más adelante.
      </p>
      {consumo === null && <p className="zz-bazar__status">Cargando…</p>}
      {consumo === false && <p className="zz-bazar__status">No se pudo leer el consumo. ¿Ya corriste migrations_dm_ia_fase5.sql en Supabase?</p>}
      {Array.isArray(consumo) && consumo.length === 0 && <p className="zz-bazar__status">Todavía no hay consumo en los últimos 6 meses.</p>}
      {Array.isArray(consumo) && consumo.map((g) => (
        <div className="zz-admin__tabla-wrap" key={g.mes} style={{ marginBottom: "1.5rem" }}>
          <h3 style={{ margin: "0 0 0.5rem" }}>{new Date(`${g.mes}-01T12:00:00`).toLocaleDateString("es-PE", { month: "long", year: "numeric" })} · {usd(g.costo)} · {g.respuestas} respuestas</h3>
          <table className="zz-admin__tabla-productos">
            <thead><tr><th>Mesa</th><th>Dueño</th><th>Respuestas</th><th>Tokens (entrada / salida)</th><th>Costo</th></tr></thead>
            <tbody>
              {g.filas.map((f) => (
                <tr key={`${g.mes}-${f.mesa_id}`}>
                  <td>{f.mesa}</td>
                  <td className="zz-admin__tabla-dim">{f.dueno || "—"}</td>
                  <td>{f.respuestas}</td>
                  <td className="zz-admin__tabla-dim">{Number(f.tokens_in).toLocaleString("es-PE")} / {Number(f.tokens_out).toLocaleString("es-PE")}</td>
                  <td>{usd(f.costo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  );
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\admin\AdminMesas.jsx
// Panel de administración: mesas del modo mesa (activas primero) con su DM, jugadores y última actividad.
// El administrador puede ver quién juega, expulsar (no podrá volver a esa mesa) y cerrar o borrar mesas.
import { useEffect, useState } from "react";
import { mesaApi } from "../../lib/mesaService";
import "./admin.css";

const hace = (fecha) => {
  const min = Math.round((Date.now() - new Date(fecha).getTime()) / 60000);
  if (min < 2) return "ahora";
  if (min < 60) return `hace ${min} min`;
  if (min < 48 * 60) return `hace ${Math.round(min / 60)} h`;
  return new Date(fecha).toLocaleDateString("es-PE");
};

export default function AdminMesas() {
  const api = mesaApi();
  const [mesas, setMesas] = useState([]);
  const [estado, setEstado] = useState("cargando");
  const [abierta, setAbierta] = useState(null);
  const [jugadores, setJugadores] = useState([]);
  const [error, setError] = useState(null);
  const [soloActivas, setSoloActivas] = useState(true);

  const cargar = () => api.adminMesas().then((d) => { setMesas(d); setEstado("listo"); }).catch((e) => { setError(e.message); setEstado("error"); });
  useEffect(() => { cargar(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const verJugadores = async (m) => {
    if (abierta === m.id) { setAbierta(null); return; }
    setAbierta(m.id); setJugadores([]);
    try { setJugadores(await api.adminJugadores(m.id)); } catch (e) { setError(e.message); }
  };
  const accion = async (fn) => { setError(null); try { await fn(); await cargar(); } catch (e) { setError(e.message); } };
  const lista = mesas.filter((m) => !soloActivas || m.activa);

  return (
    <section className="section container">
      <div className="zz-admin__header">
        <div>
          <p className="eyebrow">Panel de administración</p>
          <h1>Mesas del taller de cartas</h1>
        </div>
        <div className="zz-admin__header-acciones">
          <label style={{ display: "flex", gap: ".4rem", alignItems: "center" }}>
            <input type="checkbox" checked={soloActivas} onChange={(e) => setSoloActivas(e.target.checked)} /> Solo activas
          </label>
          <button className="btn btn-ghost" onClick={cargar}>Actualizar</button>
        </div>
      </div>
      <p className="zz-admin__tabla-dim" style={{ marginBottom: "1rem" }}>
        Cualquiera con cuenta puede crear una mesa y ser su DM. Aquí ves todas: puedes revisar quién juega, expulsar a alguien
        (no podrá volver a entrar a esa mesa) o cerrar las que no correspondan.
      </p>
      {error && <p className="zz-form__status zz-form__status--error">{error}</p>}
      {estado === "cargando" && <p className="zz-bazar__status">Cargando…</p>}
      {estado === "error" && <p className="zz-bazar__status">No se pudo cargar la lista. ¿Corriste migrations_mesa.sql (v2)?</p>}
      {estado === "listo" && !lista.length && <p className="zz-bazar__status">{soloActivas ? "No hay mesas activas." : "Aún no hay mesas."}</p>}
      {estado === "listo" && lista.length > 0 && (
        <div className="zz-admin__tabla-wrap">
          <table className="zz-admin__tabla-productos">
            <thead>
              <tr><th>Mesa</th><th>DM</th><th>Jugadores</th><th>Estado</th><th>Actividad</th><th></th></tr>
            </thead>
            <tbody>
              {lista.map((m) => [
                <tr key={m.id}>
                  <td><b>{m.nombre}</b><br /><span className="zz-admin__tabla-dim">Código {m.codigo}</span></td>
                  <td>{m.dm_email || "—"}</td>
                  <td>{m.jugadores} <span className="zz-admin__tabla-dim">· {m.npd} NPD</span></td>
                  <td>{m.activa ? (m.modo === "combate" ? "En combate" : "Abierta") : "Cerrada"}</td>
                  <td className="zz-admin__tabla-dim">{hace(m.updated_at)}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button className="btn btn-ghost" onClick={() => verJugadores(m)}>{abierta === m.id ? "Ocultar" : "Jugadores"}</button>{" "}
                    {m.activa
                      ? <button className="zz-admin__eliminar" onClick={() => confirm(`¿Cerrar la mesa «${m.nombre}»? Nadie podrá entrar de nuevo.`) && accion(() => api.cerrarMesa(m.id))}>Cerrar</button>
                      : <button className="zz-admin__eliminar" onClick={() => confirm(`¿Borrar la mesa «${m.nombre}» con todo su historial?`) && accion(() => api.borrarMesa(m.id))}>Borrar</button>}
                  </td>
                </tr>,
                abierta === m.id && (
                  <tr key={`${m.id}-j`}>
                    <td colSpan={6}>
                      {!jugadores.length ? <span className="zz-admin__tabla-dim">Sin jugadores.</span> : (
                        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: ".4rem" }}>
                          {jugadores.map((j) => (
                            <li key={j.participante_id} style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
                              <b>{j.personaje || "Sin nombre"}</b>
                              <span className="zz-admin__tabla-dim">{j.email}</span>
                              <button className="zz-admin__eliminar" onClick={() => confirm(`¿Expulsar a ${j.personaje} (${j.email})? No podrá volver a entrar a esta mesa.`) && accion(async () => { await api.expulsar(j.participante_id); setJugadores(await api.adminJugadores(m.id)); })}>Expulsar</button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                  </tr>
                ),
              ])}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
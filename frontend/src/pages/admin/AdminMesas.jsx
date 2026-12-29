// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\admin\AdminMesas.jsx
// Panel de administración: mesas del modo mesa (activas primero) con su DM, jugadores y última actividad.
// Arriba, las que se están jugando ahora (narrativas, tácticas o demos), con refresco cada minuto.
// El administrador puede ver quién juega, expulsar (no podrá volver a esa mesa) y cerrar o borrar mesas.
import { useEffect, useState } from "react";
import { mesaApi } from "../../lib/mesaService";
import { adminMesasActivas } from "../../lib/tallerService";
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
  const [enVivo, setEnVivo] = useState(null); // null: cargando · false: falta migrations_cobros.sql

  const cargarVivo = () => adminMesasActivas().then(setEnVivo).catch(() => setEnVivo(false));
  useEffect(() => {
    cargarVivo();
    const t = setInterval(() => { if (!document.hidden) cargarVivo(); }, 60000);
    return () => clearInterval(t);
  }, []);

  const cargar = () => api.adminMesas().then((d) => { setMesas(d); setEstado("listo"); }).catch((e) => { setError(e.message); setEstado("error"); });
  useEffect(() => { cargar(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const verJugadores = async (m) => {
    if (abierta === m.id) { setAbierta(null); return; }
    setAbierta(m.id); setJugadores([]);
    try { setJugadores(await api.adminJugadores(m.id)); } catch (e) { setError(e.message); }
  };
  // Confirmación en dos toques (sin ventanas del navegador): el primer toque arma el botón 4 s
  const [armado, setArmado] = useState(null);
  const dosToques = (clave, fn) => {
    if (armado !== clave) { setArmado(clave); setTimeout(() => setArmado((x) => (x === clave ? null : x)), 4000); return; }
    setArmado(null); accion(fn);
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
          <button className="btn btn-ghost" onClick={() => { cargar(); cargarVivo(); }}>Actualizar</button>
        </div>
      </div>
      <p className="zz-admin__tabla-dim" style={{ marginBottom: "1rem" }}>
        Cualquiera con cuenta puede crear una mesa y ser su DM. Aquí ves todas: puedes revisar quién juega, expulsar a alguien
        (no podrá volver a entrar a esa mesa) o cerrar las que no correspondan.
      </p>
      <div className="zz-panel" style={{ marginBottom: "1.5rem" }}>
        <h2>Jugándose ahora</h2>
        {enVivo === null && <p className="zz-bazar__status">Cargando…</p>}
        {enVivo === false && <p className="zz-admin__tabla-dim">Para ver esto corre migrations_cobros.sql.</p>}
        {Array.isArray(enVivo) && !enVivo.length && <p className="zz-admin__tabla-dim">Ninguna mesa tuvo movimiento en la última hora.</p>}
        {Array.isArray(enVivo) && enVivo.length > 0 && (
          <>
            <div className="zz-taller-kpis is-chico">
              <div><small>Narrativas</small><b>{enVivo.filter((m) => m.narrativa).length}</b></div>
              <div><small>Tácticas</small><b>{enVivo.filter((m) => !m.narrativa && !m.demo).length}</b></div>
              <div><small>Demos</small><b>{enVivo.filter((m) => m.demo).length}</b></div>
              <div><small>Jugadores</small><b>{enVivo.reduce((t, m) => t + (m.jugadores || 0), 0)}</b></div>
            </div>
            <div className="zz-admin__tabla-wrap">
              <table className="zz-admin__tabla-productos">
                <thead><tr><th>Mesa</th><th>Tipo</th><th>Anfitrión</th><th>Jugadores</th><th>Último movimiento</th></tr></thead>
                <tbody>
                  {enVivo.map((m) => (
                    <tr key={m.id}>
                      <td><b>{m.nombre}</b><br /><span className="zz-admin__tabla-dim">Código {m.codigo}</span></td>
                      <td><span className={`zz-mesa-tipo is-${m.narrativa ? "narrativa" : m.demo ? "demo" : "tactica"}`}>{m.narrativa ? "Narrativa (IA)" : m.demo ? "Demo táctica" : "Táctica"}</span>{m.modo === "combate" ? <span className="zz-admin__tabla-dim"> · en combate</span> : null}</td>
                      <td className="zz-admin__tabla-dim">{m.dueno || "—"}</td>
                      <td>{m.jugadores}</td>
                      <td className="zz-admin__tabla-dim">{hace(m.ultimo)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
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
                      ? <button className="zz-admin__eliminar" title="Nadie podrá entrar de nuevo" onClick={() => dosToques(`c${m.id}`, () => api.cerrarMesa(m.id))}>{armado === `c${m.id}` ? "¿Cerrar? Toca otra vez" : "Cerrar"}</button>
                      : <button className="zz-admin__eliminar" title="Se borra con todo su historial" onClick={() => dosToques(`b${m.id}`, () => api.borrarMesa(m.id))}>{armado === `b${m.id}` ? "¿Borrar todo? Toca otra vez" : "Borrar"}</button>}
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
                              <button className="zz-admin__eliminar" title="No podrá volver a entrar a esta mesa" onClick={() => dosToques(`e${j.participante_id}`, async () => { await api.expulsar(j.participante_id); setJugadores(await api.adminJugadores(m.id)); })}>{armado === `e${j.participante_id}` ? "¿Expulsar? Toca otra vez" : "Expulsar"}</button>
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
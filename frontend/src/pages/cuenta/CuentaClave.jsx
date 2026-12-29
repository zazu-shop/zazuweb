// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cuenta\CuentaClave.jsx
// Elegir una contraseña nueva: llegando desde el enlace del correo de recuperación
// (Supabase abre la sesión solo al leer la dirección) o desde «Mi cuenta › Seguridad».
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, errorDeCuenta } from "../../lib/AuthContext";
import "./cuenta.css";

export default function CuentaClave() {
  const { session, cargando: cargandoAuth, cambiarClave } = useAuth();
  const navigate = useNavigate();
  const [clave, setClave] = useState("");
  const [repetir, setRepetir] = useState("");
  const [ver, setVer] = useState(false);
  const [error, setError] = useState(null);
  const [listo, setListo] = useState(false);
  const [cargando, setCargando] = useState(false);

  if (cargandoAuth) return null;

  if (!session) {
    return (
      <section className="section container zz-cuenta zz-cuenta--angosta">
        <p className="eyebrow">Mi cuenta</p>
        <h1>Enlace vencido</h1>
        <p className="lead zz-cuenta__intro">
          Este enlace ya se usó o venció. Pide otro desde la página de ingreso, en «¿Olvidaste tu contraseña?».
        </p>
        <Link className="btn" to="/cuenta/login">Ir a iniciar sesión</Link>
      </section>
    );
  }

  const guardar = async (e) => {
    e.preventDefault();
    setError(null);
    if (clave !== repetir) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setCargando(true);
    try {
      await cambiarClave(clave);
      setListo(true);
    } catch (err) {
      setError(errorDeCuenta(err));
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="section container zz-cuenta zz-cuenta--angosta">
      <p className="eyebrow">Mi cuenta</p>
      <h1>Contraseña nueva</h1>
      <p className="lead zz-cuenta__intro">Para la cuenta <b className="zz-cuenta__correo">{session.user.email}</b>.</p>

      {listo ? (
        <>
          <p className="zz-form__status zz-form__status--ok" role="status">Listo, tu contraseña quedó cambiada.</p>
          <button className="btn" onClick={() => navigate("/cuenta", { replace: true })}>Ir a mi cuenta</button>
        </>
      ) : (
        <form className="zz-form zz-cuenta__form" onSubmit={guardar}>
          <label>
            Contraseña nueva
            <span className="zz-cuenta__clave">
              <input type={ver ? "text" : "password"} autoComplete="new-password" value={clave}
                onChange={(e) => setClave(e.target.value)} required minLength={8} />
              <button type="button" className="zz-cuenta__ver" onClick={() => setVer((v) => !v)} aria-pressed={ver}>
                {ver ? "Ocultar" : "Ver"}
              </button>
            </span>
          </label>
          <label>
            Repítela
            <input type={ver ? "text" : "password"} autoComplete="new-password" value={repetir}
              onChange={(e) => setRepetir(e.target.value)} required minLength={8} />
          </label>
          <button className="btn" type="submit" disabled={cargando}>{cargando ? "Guardando…" : "Guardar contraseña"}</button>
          {error && <p className="zz-form__status zz-form__status--error" role="alert">{error}</p>}
        </form>
      )}
    </section>
  );
}
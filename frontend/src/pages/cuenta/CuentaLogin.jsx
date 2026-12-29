// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cuenta\CuentaLogin.jsx
// Ingresar, crear cuenta o pedir el enlace para recuperar la contraseña.
import { useState } from "react";
import { Navigate, useNavigate, Link, useSearchParams } from "react-router-dom";
import { useAuth, errorDeCuenta } from "../../lib/AuthContext";
import "./cuenta.css";

const TITULO = { login: "Inicia sesión", registro: "Crea tu cuenta", recuperar: "Recupera tu contraseña" };
const BOTON = { login: "Ingresar", registro: "Crear cuenta", recuperar: "Enviarme el enlace" };

export default function CuentaLogin() {
  const { login, registrar, recuperarClave, session, cargando: cargandoAuth } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  // Permite volver a la página de origen (ej. /cuenta/login?volver=/bitacora/cartas)
  const volver = params.get("volver");
  const destino = volver && volver.startsWith("/") && !volver.startsWith("//") ? volver : "/cuenta";
  const [modo, setModo] = useState(["registro", "recuperar"].includes(params.get("modo")) ? params.get("modo") : "login");
  const [form, setForm] = useState({ email: "", password: "", repetir: "" });
  const [verClave, setVerClave] = useState(false);
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [cargando, setCargando] = useState(false);

  if (cargandoAuth) return null;
  if (session) return <Navigate to={destino} replace />;

  const cambiarModo = (m) => {
    setModo(m);
    setError(null);
    setAviso(null);
    setForm((f) => ({ ...f, password: "", repetir: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setAviso(null);
    if (modo === "registro" && form.password !== form.repetir) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setCargando(true);
    try {
      if (modo === "login") {
        await login(form.email.trim(), form.password);
        navigate(destino, { replace: true });
      } else if (modo === "registro") {
        const { conSesion } = await registrar(form.email.trim(), form.password);
        if (conSesion) navigate(destino, { replace: true });
        else setAviso(`Te enviamos un correo a ${form.email.trim()}. Ábrelo y confirma tu cuenta para ingresar (revisa también spam).`);
      } else {
        await recuperarClave(form.email.trim());
        setAviso("Si ese correo tiene cuenta, te llegará un enlace para elegir una contraseña nueva. Vence en una hora.");
      }
    } catch (err) {
      setError(errorDeCuenta(err));
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="section container zz-cuenta zz-cuenta--angosta">
      <p className="eyebrow">Mi cuenta</p>
      <h1>{TITULO[modo]}</h1>
      {modo === "recuperar" ? (
        <p className="lead zz-cuenta__intro">Escribe el correo de tu cuenta y te mandamos un enlace para elegir otra contraseña.</p>
      ) : (
        <>
          <p className="lead zz-cuenta__intro">Con una cuenta guardas todo en un solo lugar:</p>
          <ul className="zz-cuenta__ventajas">
            <li>Tus personajes y mazos del Taller de cartas, en cualquier dispositivo.</li>
            <li>Tus horas del modo narrativo y tu pase del mes.</li>
            <li>El historial de tus pedidos, tu tarjeta de sellos y tu código de referido.</li>
          </ul>
        </>
      )}

      <form className="zz-form zz-cuenta__form" onSubmit={handleSubmit}>
        <label>
          Correo
          <input
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
        </label>

        {modo !== "recuperar" && (
          <label>
            Contraseña
            <span className="zz-cuenta__clave">
              <input
                type={verClave ? "text" : "password"}
                autoComplete={modo === "login" ? "current-password" : "new-password"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={modo === "registro" ? 8 : 6}
              />
              <button type="button" className="zz-cuenta__ver" onClick={() => setVerClave((v) => !v)} aria-pressed={verClave}>
                {verClave ? "Ocultar" : "Ver"}
              </button>
            </span>
          </label>
        )}

        {modo === "registro" && (
          <label>
            Repite la contraseña
            <input
              type={verClave ? "text" : "password"}
              autoComplete="new-password"
              value={form.repetir}
              onChange={(e) => setForm({ ...form, repetir: e.target.value })}
              required
              minLength={8}
            />
          </label>
        )}

        {modo === "login" && (
          <button type="button" className="zz-cuenta__olvido" onClick={() => cambiarModo("recuperar")}>
            ¿Olvidaste tu contraseña?
          </button>
        )}

        <button className="btn" type="submit" disabled={cargando}>
          {cargando ? "Un momento…" : BOTON[modo]}
        </button>

        {error && <p className="zz-form__status zz-form__status--error" role="alert">{error}</p>}
        {aviso && <p className="zz-form__status zz-form__status--ok" role="status">{aviso}</p>}
      </form>

      {modo === "login" && (
        <button className="zz-cuenta__cambiar" onClick={() => cambiarModo("registro")}>¿No tienes cuenta? Crea una</button>
      )}
      {modo !== "login" && (
        <button className="zz-cuenta__cambiar" onClick={() => cambiarModo("login")}>
          {modo === "registro" ? "¿Ya tienes cuenta? Inicia sesión" : "Volver a iniciar sesión"}
        </button>
      )}

      <p className="zz-cuenta__seguimiento">
        La cuenta es opcional para comprar en el Bazar. ¿Compraste como invitado? Usa <Link to="/seguimiento">Seguimiento de pedido</Link>.
      </p>
    </section>
  );
}
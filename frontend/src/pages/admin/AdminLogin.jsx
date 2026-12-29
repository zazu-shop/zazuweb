// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\admin\AdminLogin.jsx
// Ingreso al panel (enlace del año en el pie). Es el mismo usuario de Supabase que «Mi cuenta»:
// la protección real está en la base (is_admin y las reglas RLS), no en esta página.
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth, errorDeCuenta } from "../../lib/AuthContext";
import "./admin.css";

export default function AdminLogin() {
  const { login, logout, session, esAdmin, adminListo, cargando: cargandoAuth } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  if (cargandoAuth || (session && !adminListo)) {
    return (
      <section className="section container zz-admin-login">
        <p className="zz-bazar__status">Verificando acceso…</p>
      </section>
    );
  }

  // Admin con sesión abierta: directo al panel (al terminar de ingresar también cae aquí)
  if (session && esAdmin) return <Navigate to="/admin/tablero" replace />;

  // Sesión de un cliente: antes rebotaba sin fin entre esta página y el panel
  if (session) {
    return (
      <section className="section container zz-admin-login">
        <p className="eyebrow">Panel de administración</p>
        <h1>Sin permiso</h1>
        <p className="zz-admin-login__nota">
          La cuenta <b>{session.user.email}</b> no es de administrador.
        </p>
        <div className="zz-admin-login__acciones">
          <Link className="btn" to="/cuenta">Ir a mi cuenta</Link>
          <button className="btn btn-ghost" onClick={() => logout()}>Entrar con otra cuenta</button>
        </div>
      </section>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError(null);
    try {
      await login(form.email.trim(), form.password);
    } catch (err) {
      setError(errorDeCuenta(err));
    } finally {
      setCargando(false);
    }
  };

  return (
    <section className="section container zz-admin-login">
      <p className="eyebrow">Panel de administración</p>
      <h1>Acceso restringido</h1>

      <form className="zz-form zz-admin-login__form" onSubmit={handleSubmit}>
        <label>
          Correo
          <input type="email" autoComplete="email" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </label>
        <label>
          Contraseña
          <input type="password" autoComplete="current-password" value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </label>

        <button className="btn" type="submit" disabled={cargando}>
          {cargando ? "Ingresando…" : "Ingresar"}
        </button>

        {error && <p className="zz-form__status zz-form__status--error" role="alert">{error}</p>}
      </form>
      <p className="zz-admin-login__nota">
        <Link to="/cuenta/login?modo=recuperar">¿Olvidaste tu contraseña?</Link>
      </p>
    </section>
  );
}
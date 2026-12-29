// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\components\AdminBar.jsx
// Menú del panel de administración. En escritorio es una columna fija a la izquierda (la página se corre a la
// derecha); en pantallas angostas, un botón «Panel · sección ▾» que despliega la lista.
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import { SECCIONES_ADMIN } from "../lib/adminSecciones";
import "./adminBar.css";

export default function AdminBar() {
  const { pathname } = useLocation();
  const { esAdmin, logout } = useAuth();
  const [abierto, setAbierto] = useState(false);

  // La barra se ve en el área de administración (la bitácora vieja se retiró; el Taller de cartas es público)
  const visible = esAdmin && pathname.startsWith("/admin") && !pathname.startsWith("/admin/login");

  // La página deja lugar a la columna mientras la barra se ve
  useEffect(() => {
    document.body.classList.toggle("con-adminbar", visible);
    return () => document.body.classList.remove("con-adminbar");
  }, [visible]);
  // Al cambiar de sección se cierra el menú del celular
  useEffect(() => { setAbierto(false); }, [pathname]);

  if (!visible) return null;
  const actual = SECCIONES_ADMIN.find((s) => pathname.startsWith(s.to))?.label || "Panel";

  return (
    <nav className={`zz-adminbar${abierto ? " is-abierto" : ""}`} aria-label="Administración">
      <button type="button" className="zz-adminbar__toggle" onClick={() => setAbierto((v) => !v)} aria-expanded={abierto}>
        <span>Panel · <b>{actual}</b></span>
        <span aria-hidden="true">{abierto ? "▴" : "▾"}</span>
      </button>
      <div className="zz-adminbar__lista">
        <p className="zz-adminbar__titulo">Panel</p>
        {SECCIONES_ADMIN.map((s) => (
          <NavLink key={s.to} to={s.to} className={({ isActive }) => `zz-adminbar__link${isActive ? " zz-adminbar__link--activo" : ""}`}>
            {s.label}
          </NavLink>
        ))}
        <div className="zz-adminbar__pie">
          <Link to="/cuenta" className="zz-adminbar__link">Mi cuenta</Link>
          <button type="button" className="zz-adminbar__link zz-adminbar__salir" onClick={() => logout()}>Salir</button>
        </div>
      </div>
    </nav>
  );
}
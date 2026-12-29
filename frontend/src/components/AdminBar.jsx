// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\components\AdminBar.jsx
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";
import "./adminBar.css";

const SECCIONES = [
  { to: "/admin/pedidos", label: "Pedidos" },
  { to: "/admin/productos", label: "Productos" },
  { to: "/admin/cupones", label: "Cupones" },
  { to: "/admin/visitas", label: "Visitas" },
  { to: "/admin/festines", label: "Festines" },
  { to: "/admin/mesas", label: "Mesas" },
  { to: "/admin/dm-ia", label: "Narrativo" },
];

export default function AdminBar() {
  const { pathname } = useLocation();
  const { esAdmin, logout } = useAuth();

  // La barra se ve en el área de administración (la bitácora vieja se retiró; el Taller de cartas es público)
  const enAreaPrivada = pathname.startsWith("/admin") && !pathname.startsWith("/admin/login");

  // Si no es admin, o no está en el área privada, no renderiza nada
  if (!esAdmin || !enAreaPrivada) return null;

  return (
    <nav className="zz-adminbar" aria-label="Administración">
      <div className="container zz-adminbar__inner">
        {SECCIONES.map((s) => (
          <NavLink
            key={s.to}
            to={s.to}
            className={({ isActive }) =>
              `btn btn-ghost zz-adminbar__link ${isActive ? "zz-adminbar__link--activo" : ""}`
            }
          >
            {s.label}
          </NavLink>
        ))}
        <button className="btn btn-ghost zz-adminbar__salir" onClick={logout}>
          Salir
        </button>
      </div>
    </nav>
  );
}
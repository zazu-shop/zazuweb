// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\components\ProtectedRoute.jsx
// Solo deja pasar al panel con sesión de administrador; espera a saberlo antes de decidir
import { Navigate } from "react-router-dom";
import { useAuth } from "../lib/AuthContext";

export default function ProtectedRoute({ children }) {
  const { session, esAdmin, adminListo, cargando } = useAuth();

  if (cargando || !adminListo) {
    return (
      <section className="section container">
        <p className="zz-bazar__status">Verificando acceso…</p>
      </section>
    );
  }

  // Sin sesión: a ingresar. Con sesión pero sin permiso: el ingreso le explica que no es admin
  if (!session || !esAdmin) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
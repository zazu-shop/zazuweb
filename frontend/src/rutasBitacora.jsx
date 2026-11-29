import { Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import EditorRoute from "./components/EditorRoute";
import PagoResultado from "./pages/PagoResultado";
import Bitacora from "./pages/bitacora/Bitacora";
import Personaje from "./pages/bitacora/Personaje";
import ExportarFicha from "./pages/bitacora/ExportarFicha";
import Sesion from "./pages/bitacora/Sesion";
import Cronica from "./pages/bitacora/Cronica";
import EditorPanel from "./pages/bitacora/EditorPanel";
import EditarPersonaje from "./pages/bitacora/EditarPersonaje";
import EditarSesion from "./pages/bitacora/EditarSesion";
import EditarCronica from "./pages/bitacora/EditarCronica";
import AdminEditores from "./pages/admin/AdminEditores";

// Rutas extra del sitio: bitácora de D&D, editores del admin y resultado del pago con Mercado Pago.
// Se pegan en App.jsx con una sola línea: {rutasBitacora}  (dentro de <Routes>).
export const rutasBitacora = [
  <Route key="pago-resultado" path="/pago/resultado" element={<PagoResultado />} />,
  <Route key="bit-inicio" path="/bitacora" element={<Bitacora />} />,
  <Route key="bit-personaje" path="/bitacora/personaje/:slug" element={<Personaje />} />,
  <Route key="bit-exportar" path="/bitacora/personaje/:slug/exportar" element={<ExportarFicha />} />,
  <Route key="bit-sesion" path="/bitacora/sesion/:slug" element={<Sesion />} />,
  <Route key="bit-cronica" path="/bitacora/cronica/:slug" element={<Cronica />} />,
  <Route key="bit-editar" path="/bitacora/editar" element={<EditorRoute><EditorPanel /></EditorRoute>} />,
  <Route
    key="bit-editar-personaje"
    path="/bitacora/editar/personaje/:id"
    element={<EditorRoute><EditarPersonaje /></EditorRoute>}
  />,
  <Route
    key="bit-editar-sesion"
    path="/bitacora/editar/sesion/:id"
    element={<EditorRoute><EditarSesion /></EditorRoute>}
  />,
  <Route
    key="bit-editar-cronica"
    path="/bitacora/editar/cronica/:id"
    element={<EditorRoute><EditarCronica /></EditorRoute>}
  />,
  <Route
    key="admin-editores"
    path="/admin/editores"
    element={<ProtectedRoute><AdminEditores /></ProtectedRoute>}
  />,
];
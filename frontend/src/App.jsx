// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\App.jsx
import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import SvgDefs from "./components/SvgDefs";
import Navbar from "./components/Navbar";
import AdminBar from "./components/AdminBar"; // <-- Importado aquí
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import WhatsAppFloat from "./components/WhatsAppFloat";
import BackToTop from "./components/BackToTop";
import VisitTracker from "./components/VisitTracker";
import { CartProvider } from "./lib/CartContext";
import { WishlistProvider } from "./lib/WishlistContext";
import { AuthProvider } from "./lib/AuthContext";

import Home from "./pages/Home";
import Grimorio from "./pages/Grimorio";
import Bazar from "./pages/Bazar";
import Baul from "./pages/Baul";
import ProductoDetalle from "./pages/ProductoDetalle";
import Carrito from "./pages/Carrito";
import PedidoPersonalizado from "./pages/PedidoPersonalizado";
import Seguimiento from "./pages/Seguimiento";
import PoliticaEnvios from "./pages/PoliticaEnvios";
import Terminos from "./pages/Terminos";
import FAQ from "./pages/FAQ";
import Instagram from "./pages/Instagram";
import Sorteos from "./pages/Sorteos";
import Cuidados from "./pages/Cuidados";
import Favoritos from "./pages/Favoritos";
import CuentaLogin from "./pages/cuenta/CuentaLogin";
import CuentaPerfil from "./pages/cuenta/CuentaPerfil";
import CuentaClave from "./pages/cuenta/CuentaClave";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminPedidos from "./pages/admin/AdminPedidos";
import AdminPedidoDetalle from "./pages/admin/AdminPedidoDetalle";
import AdminProductos from "./pages/admin/AdminProductos";
import AdminCupones from "./pages/admin/AdminCupones";
import AdminVisitas from "./pages/admin/AdminVisitas";
import NotFound from "./pages/NotFound";
import Festin from "./pages/Festin";
import AdminFestines from "./pages/admin/AdminFestines";
import AdminFestinPedidos from "./pages/admin/AdminFestinPedidos";
import AdminMesas from "./pages/admin/AdminMesas";
import AdminDmIa from "./pages/admin/AdminDmIa";
import CartasDnd from "./pages/cartas/CartasDnd";
import CartasTrench from "./pages/cartas/trench/CartasTrench";
import Planes from "./pages/taller/Planes";
// Manual del jugador del modo mesa: se abre en su propia ventana y se descarga solo entonces
const ManualMesa = lazy(() => import("./pages/cartas/mesa/ManualMesa"));
const LibroZelkova = lazy(() => import("./pages/libro/LibroZelkova"));
const LectorZelkova = lazy(() => import("./pages/libro/LectorZelkova"));
// Tablero del admin: se descarga solo al abrirlo
const AdminTablero = lazy(() => import("./pages/admin/AdminTablero"));
const TemporadaLiga = lazy(() => import("./pages/cartas/dnd/liga/TemporadaLiga"));

export default function App() {
  const location = useLocation();

  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <VisitTracker />
          <SvgDefs />
          <Navbar />
          <AdminBar /> {/* <-- Añadido aquí para que sea global */}
          
          <main>
            <div key={location.pathname} className="zz-page-fade">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/grimorio" element={<Grimorio />} />
                <Route path="/bazar" element={<Bazar />} />
                <Route path="/baul" element={<Baul />} />
                <Route path="/bazar/:id" element={<ProductoDetalle />} />
                <Route path="/carrito" element={<Carrito />} />
                <Route path="/favoritos" element={<Favoritos />} />
                <Route path="/pedido-personalizado" element={<PedidoPersonalizado />} />
                <Route path="/seguimiento" element={<Seguimiento />} />
                <Route path="/politica-envios" element={<PoliticaEnvios />} />
                <Route path="/terminos" element={<Terminos />} />
                <Route path="/faq" element={<FAQ />} />
                <Route path="/instagram" element={<Instagram />} />
                <Route path="/sorteos" element={<Sorteos />} />
                <Route path="/cuidados" element={<Cuidados />} />
                <Route path="/cuenta/login" element={<CuentaLogin />} />
                <Route path="/cuenta/clave" element={<CuentaClave />} />
                <Route path="/cuenta" element={<CuentaPerfil />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={<Navigate to="/admin/tablero" replace />} />
                <Route path="/admin/tablero" element={<ProtectedRoute><Suspense fallback={null}><AdminTablero /></Suspense></ProtectedRoute>} />
                
                <Route
                  path="/admin/pedidos"
                  element={
                    <ProtectedRoute>
                      <AdminPedidos />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/pedidos/:id"
                  element={
                    <ProtectedRoute>
                      <AdminPedidoDetalle />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/productos"
                  element={
                    <ProtectedRoute>
                      <AdminProductos />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/cupones"
                  element={
                    <ProtectedRoute>
                      <AdminCupones />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/visitas"
                  element={
                    <ProtectedRoute>
                      <AdminVisitas />
                    </ProtectedRoute>
                  }
                />
                
                <Route path="/festin/:slug" element={<Festin />} />
                <Route
                  path="/admin/festines"
                  element={
                    <ProtectedRoute>
                      <AdminFestines />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/festines/:id/pedidos"
                  element={
                    <ProtectedRoute>
                      <AdminFestinPedidos />
                    </ProtectedRoute>
                  }
                />

                {/* La bitácora vieja (crónicas, personajes con XP y oro, editores) se retiró: sus direcciones llevan al Taller */}
                <Route path="/bitacora/editar/*" element={<Navigate to="/bitacora/cartas" replace />} />
                <Route path="/bitacora/cartas" element={<CartasDnd />} />
                <Route path="/manual-mesa" element={<Suspense fallback={null}><ManualMesa /></Suspense>} />
                <Route path="/bitacora/cartas/trench" element={<CartasTrench />} />
                <Route path="/bitacora/cartas/liga" element={<Suspense fallback={null}><TemporadaLiga /></Suspense>} />
                <Route path="/bitacora" element={<Navigate to="/bitacora/cartas" replace />} />
                <Route path="/bitacora/personaje/*" element={<Navigate to="/bitacora/cartas" replace />} />
                <Route path="/bitacora/cronica/*" element={<Navigate to="/bitacora/cartas" replace />} />
                <Route path="/taller/planes" element={<Planes />} />
                <Route path="/libro/zelkova" element={<Suspense fallback={null}><LibroZelkova /></Suspense>} />
                <Route path="/libro/zelkova/leer/:capId" element={<Suspense fallback={null}><LectorZelkova /></Suspense>} />
                <Route path="/libro/zelkova/leer" element={<Navigate to="/libro/zelkova/leer/nomeolvides" replace />} />
                <Route path="/libro" element={<Navigate to="/libro/zelkova" replace />} />
                <Route path="/admin/mesas" element={<ProtectedRoute><AdminMesas /></ProtectedRoute>} />
                <Route path="/admin/dm-ia" element={<ProtectedRoute><AdminDmIa /></ProtectedRoute>} />
                
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </main>
          <Footer />
          <BackToTop />
          <WhatsAppFloat />
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}
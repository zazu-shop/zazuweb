// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cuenta\CuentaPerfil.jsx
// «Mi cuenta»: accesos rápidos, Taller de cartas (saldo), recompensas del Bazar,
// pedidos (paginados en la base, de 5 en 5) y seguridad.
import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import { useAuth } from "../../lib/AuthContext";
import { SECCIONES_ADMIN } from "../../lib/adminSecciones";
import { obtenerMiCodigoReferido, contarSellos, reclamarRecompensaTarjeta } from "../../lib/loyaltyService";
import OrderTimeline from "../../components/OrderTimeline";
import StampCard from "../../components/StampCard";
import TallerCuenta, { RegaloDePedido } from "./TallerCuenta";
import "./cuenta.css";
import { idCuenta } from "../../lib/idCuenta";

const ESTADOS_LABEL = {
  pendiente_verificacion: "Pendiente de verificación",
  pagado: "Pagado",
  completado: "Entregado",
  cancelado: "Cancelado",
};
const CERRADOS = ["completado", "cancelado"];
const PEDIDOS_POR_PAGINA = 5;

const ACCESOS = [
  { to: "/bitacora/cartas", titulo: "Mis personajes", texto: "Editor, mazos y modo mesa" },
  { to: "/bitacora/cartas/liga", titulo: "Temporada de la Liga", texto: "Lore, reglas y baneos" },
  { to: "/taller/planes", titulo: "Planes y horas", texto: "Modo narrativo y pase del mes" },
  { to: "/bazar", titulo: "Bazar", texto: "Objetos arcanos y regalos" },
];

const fechaLarga = (x) => new Date(x).toLocaleDateString("es-PE", { year: "numeric", month: "long", day: "numeric" });

// Copiar con respaldo para navegadores sin permiso de portapapeles
async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const t = document.createElement("textarea");
    t.value = texto;
    t.setAttribute("readonly", "");
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.appendChild(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  }
}

function BotonCopiar({ texto, etiqueta = "Copiar", className = "btn btn-ghost" }) {
  const [hecho, setHecho] = useState(false);
  const copiar = async () => {
    if (await copiarTexto(texto)) {
      setHecho(true);
      setTimeout(() => setHecho(false), 2000);
    }
  };
  return <button type="button" className={className} onClick={copiar}>{hecho ? "¡Copiado!" : etiqueta}</button>;
}

function Pedido({ pedido }) {
  const cerrado = CERRADOS.includes(pedido.status);
  const items = pedido.order_items || [];
  return (
    <article className={`zz-panel zz-cuenta__pedido${cerrado ? " is-cerrado" : ""}`}>
      <div className="zz-seguimiento__header">
        <div>
          <p className="eyebrow">{pedido.order_number}</p>
          <p className="zz-seguimiento__fecha">{fechaLarga(pedido.created_at)}</p>
        </div>
        <span className={`zz-admin__badge zz-admin__badge--${pedido.status}`}>
          {ESTADOS_LABEL[pedido.status] || pedido.status}
        </span>
      </div>

      {!cerrado && <OrderTimeline status={pedido.status} />}

      {cerrado ? (
        <details className="zz-cuenta__pedido-det">
          <summary>
            {items.length} producto{items.length === 1 ? "" : "s"} · S/ {Number(pedido.total).toFixed(2)}
          </summary>
          <Lineas items={items} total={pedido.total} />
        </details>
      ) : (
        <Lineas items={items} total={pedido.total} />
      )}
      <RegaloDePedido pedido={pedido} />
    </article>
  );
}

function Lineas({ items, total }) {
  return (
    <>
      {items.map((item) => (
        <div className="zz-checkout__linea" key={item.id}>
          <span>{item.name} × {item.qty}</span>
          <span>S/ {(item.price * item.qty).toFixed(2)}</span>
        </div>
      ))}
      <div className="zz-checkout__linea zz-checkout__total">
        <span>Total</span>
        <span>S/ {Number(total).toFixed(2)}</span>
      </div>
    </>
  );
}

export default function CuentaPerfil() {
  const { session, esAdmin, cargando: cargandoAuth, logout } = useAuth();
  const userId = session?.user?.id;
  const [pedidos, setPedidos] = useState([]);
  const [totalPedidos, setTotalPedidos] = useState(0);
  const [estado, setEstado] = useState("cargando");
  const [pagina, setPagina] = useState(1);
  const [codigoReferido, setCodigoReferido] = useState(null);
  const [totalSellos, setTotalSellos] = useState(0);
  const [cupones, setCupones] = useState([]);
  const [confirmarTodos, setConfirmarTodos] = useState(false);

  // Pedidos: solo la página que se ve (menos tráfico en Supabase)
  useEffect(() => {
    if (!userId) return;
    let activo = true;
    setEstado("cargando");
    const desde = (pagina - 1) * PEDIDOS_POR_PAGINA;
    supabase
      .from("orders")
      .select("id, order_number, status, total, created_at, order_items(id, name, qty, price)", { count: "exact" })
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(desde, desde + PEDIDOS_POR_PAGINA - 1)
      .then(({ data, error, count }) => {
        if (!activo) return;
        if (error) {
          setEstado("error");
          return;
        }
        setPedidos(data || []);
        setTotalPedidos(count || 0);
        setEstado("listo");
      });
    return () => {
      activo = false;
    };
  }, [userId, pagina]);

  useEffect(() => {
    if (!userId) return;
    obtenerMiCodigoReferido().then(setCodigoReferido).catch(() => {});
    contarSellos(userId).then(setTotalSellos).catch(() => {});
  }, [userId]);

  // Cuando hay tarjetas completadas, reclama (o recupera) el cupón de cada
  // una — es idempotente, no genera duplicados si ya se reclamó antes.
  useEffect(() => {
    const tarjetasCompletas = Math.floor(totalSellos / 10);
    if (tarjetasCompletas === 0) return;
    let activo = true;
    Promise.all(Array.from({ length: tarjetasCompletas }, (_, i) => reclamarRecompensaTarjeta(i + 1)))
      .then((codigos) => {
        if (activo) setCupones(codigos.filter(Boolean));
      })
      .catch(() => {});
    return () => {
      activo = false;
    };
  }, [totalSellos]);

  if (cargandoAuth) return null;
  if (!session) return <Navigate to="/cuenta/login" replace />;

  const enlaceReferido = codigoReferido ? `${window.location.origin}/bazar?ref=${codigoReferido}` : "";
  const puedeCompartir = typeof navigator !== "undefined" && typeof navigator.share === "function";
  const compartir = () =>
    navigator
      .share({ title: "Zazu — Taller de Objetos Arcanos", text: "Usa mi código y llévate 10% en tu compra:", url: enlaceReferido })
      .catch(() => {});

  const totalPaginas = Math.max(1, Math.ceil(totalPedidos / PEDIDOS_POR_PAGINA));
  const desde = session.user.created_at ? new Date(session.user.created_at).getFullYear() : 0;

  return (
    <section className="section container zz-cuenta">
      <header className="zz-cuenta__header">
        <div className="zz-cuenta__quien">
          <p className="eyebrow">Mi cuenta{esAdmin ? " · administrador" : ""}</p>
          <h1 className="zz-cuenta__correo">{session.user.email}</h1>
          {desde > 0 && <p className="zz-cuenta__desde">Con nosotros desde {desde}</p>}
          {idCuenta(session.user.id) && (
            <p className="zz-cuenta__id">Tu ID: <b>{idCuenta(session.user.id).replace(/^ID /, '')}</b> <BotonCopiar texto={idCuenta(session.user.id)} etiqueta="Copiar" className="zz-cuenta__id-copiar" />
              <small>Compártelo para recibir un personaje prestado del club, sin dar tu correo.</small></p>
          )}
        </div>
        <button className="btn btn-ghost" onClick={() => logout()}>Cerrar sesión</button>
      </header>

      {esAdmin && (
        <section className="zz-cuenta__admin" aria-label="Administración">
          <div className="zz-cuenta__titulo-fila">
            <h2 className="zz-cuenta__titulo">Administración</h2>
            <span className="zz-cuenta__enlace">Solo tú ves este bloque</span>
          </div>
          <nav className="zz-cuenta__accesos">
            {SECCIONES_ADMIN.map((a) => (
              <Link key={a.to} to={a.to} className="zz-cuenta__acceso is-admin">
                <b>{a.label}</b>
                <span>{a.texto}</span>
              </Link>
            ))}
          </nav>
        </section>
      )}

      <nav className="zz-cuenta__accesos" aria-label="Accesos rápidos">
        {ACCESOS.map((a) => (
          <Link key={a.to} to={a.to} className="zz-cuenta__acceso">
            <b>{a.titulo}</b>
            <span>{a.texto}</span>
          </Link>
        ))}
      </nav>

      <nav className="zz-cuenta__secciones" aria-label="Secciones de la cuenta">
        <a href="#taller">Taller</a>
        <a href="#recompensas">Recompensas</a>
        <a href="#pedidos">Pedidos{totalPedidos ? ` (${totalPedidos})` : ""}</a>
        <a href="#seguridad">Seguridad</a>
      </nav>

      <div id="taller" className="zz-cuenta__bloque">
        <TallerCuenta userId={userId} />
      </div>

      <div id="recompensas" className="zz-cuenta__bloque">
        <h2 className="zz-cuenta__titulo">Recompensas del Bazar</h2>
        <div className="zz-cuenta__grid-superior">
          <StampCard total={totalSellos} />

          <div className="zz-cuenta__referidos">
            <p className="eyebrow">Invita y gana</p>
            <h3>Tu código de referido</h3>
            <p className="zz-cuenta__texto">
              Cuando un amigo lo usa en su compra, él obtiene 10% de descuento y tú ganas un sello extra.
            </p>
            {codigoReferido ? (
              <div className="zz-cuenta__codigo-fila">
                <span className="zz-cuenta__codigo">{codigoReferido}</span>
                <BotonCopiar texto={enlaceReferido} etiqueta="Copiar enlace" />
                {puedeCompartir && <button className="btn btn-ghost" onClick={compartir}>Compartir</button>}
              </div>
            ) : (
              <p className="zz-bazar__status">Generando tu código…</p>
            )}
          </div>
        </div>

        {cupones.length > 0 && (
          <div className="zz-cuenta__cupones">
            <p className="eyebrow">Cupones por tarjetas completadas</p>
            <div className="zz-cuenta__cupones-lista">
              {cupones.map((code, i) => (
                <div className="zz-cuenta__cupon" key={code}>
                  <span className="zz-cuenta__cupon-codigo">{code}</span>
                  <span className="zz-cuenta__cupon-desc">15% de descuento · tarjeta {i + 1}</span>
                  <BotonCopiar texto={code} className="zz-cuenta__mini" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div id="pedidos" className="zz-cuenta__bloque">
        <div className="zz-cuenta__titulo-fila">
          <h2 className="zz-cuenta__titulo">Mis pedidos</h2>
          <Link to="/seguimiento" className="zz-cuenta__enlace">¿Compraste sin cuenta?</Link>
        </div>

        {estado === "cargando" && <p className="zz-bazar__status">Cargando tus pedidos…</p>}
        {estado === "error" && <p className="zz-bazar__status">No se pudieron cargar tus pedidos.</p>}

        {estado === "listo" && pedidos.length === 0 && (
          <div className="zz-cuenta__vacio">
            <p>Aún no tienes pedidos con esta cuenta. Si compraste antes de crearla, búscalo en <Link to="/seguimiento">Seguimiento de pedido</Link>.</p>
            <Link className="btn" to="/bazar">Ir al Bazar</Link>
          </div>
        )}

        {estado === "listo" && pedidos.length > 0 && (
          <>
            <div className="zz-cuenta__pedidos">
              {pedidos.map((pedido) => <Pedido key={pedido.id} pedido={pedido} />)}
            </div>
            {totalPaginas > 1 && (
              <div className="zz-admin__paginacion">
                <button className="btn btn-ghost" onClick={() => setPagina((p) => Math.max(1, p - 1))} disabled={pagina === 1}>
                  ← Recientes
                </button>
                <span>{pagina} / {totalPaginas}</span>
                <button className="btn btn-ghost" onClick={() => setPagina((p) => Math.min(totalPaginas, p + 1))} disabled={pagina === totalPaginas}>
                  Antiguos →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div id="seguridad" className="zz-cuenta__bloque zz-panel zz-cuenta__seguridad">
        <h2 className="zz-cuenta__titulo">Seguridad</h2>
        <div className="zz-cuenta__seg-fila">
          <div>
            <b>Contraseña</b>
            <span>Cámbiala cuando quieras.</span>
          </div>
          <Link className="btn btn-ghost" to="/cuenta/clave">Cambiar contraseña</Link>
        </div>
        <div className="zz-cuenta__seg-fila">
          <div>
            <b>Sesiones</b>
            <span>Si usaste tu cuenta en otro equipo, ciérrala en todos a la vez.</span>
          </div>
          {confirmarTodos ? (
            <span className="zz-cuenta__confirmar">
              ¿Seguro?
              <button className="btn" onClick={() => logout(true)}>Sí, cerrar todas</button>
              <button className="btn btn-ghost" onClick={() => setConfirmarTodos(false)}>No</button>
            </span>
          ) : (
            <button className="btn btn-ghost" onClick={() => setConfirmarTodos(true)}>Cerrar en todos los dispositivos</button>
          )}
        </div>
      </div>
    </section>
  );
}

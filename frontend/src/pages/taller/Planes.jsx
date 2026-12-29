// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\taller\Planes.jsx
// Planes del Taller: qué es gratis, qué incluye cada compra y el saldo de la cuenta. Desde aquí se paga con
// Mercado Pago (el precio lo pone el servidor). Al volver de Mercado Pago (?compra=TL-…) muestra si el pago llegó.
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../lib/AuthContext";
import { productosTaller, estadoTaller, useTaller, comprar, renovarPase, canjearCodigo, historialTaller } from "../../lib/tallerService";
import { listarMazos } from "../../lib/cartasService";
import { precioTexto, horasTexto, CUPOS_GRATIS, MAZOS_GRATIS } from "../../lib/tallerReglas";
import "./planes.css";

// Las muestras traen los datos de D&D (cartas de verdad): se cargan aparte
const MuestrasTaller = lazy(() => import("./MuestrasTaller"));

const GRATIS = [
  "Crear todos los personajes que quieras, con su ficha y su resumen",
  `Guardar ${CUPOS_GRATIS} personajes en tu cuenta (mazo, sincronización y mesa en línea)`,
  `Imprimir el mazo de ${MAZOS_GRATIS} personajes, con los dibujos del Taller`,
  "Unirte a cualquier mesa con tu personaje",
];
const ICONO = { horas: "⌛", pase: "★", cupos: "＋", extras: "✦" };
const fecha = (x) => (x ? new Date(x).toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" }) : "");

export default function Planes() {
  const { session } = useAuth() || {};
  const uid = session?.user?.id || null;
  const estado = useTaller(uid);
  const [params, setParams] = useSearchParams();
  const [productos, setProductos] = useState(null);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState("");
  const [mazos, setMazos] = useState([]);
  const [paraExtras, setParaExtras] = useState("");
  const [codigo, setCodigo] = useState("");
  const [aviso, setAviso] = useState("");
  const [vuelta, setVuelta] = useState(null); // { ref, estado: 'esperando' | 'pagado' | 'pendiente' }

  useEffect(() => { productosTaller().then(setProductos).catch(() => setProductos([])); }, []);
  useEffect(() => {
    if (!uid) return;
    listarMazos().then((l) => setMazos((l || []).filter((m) => !m.datos?.campana && !m.datos?.isExample))).catch(() => setMazos([]));
  }, [uid]);

  // Vuelta de Mercado Pago: se espera a que el aviso del pago llegue (unos segundos) y se actualiza el saldo
  const ref = params.get("compra");
  useEffect(() => {
    if (!ref || !uid) return undefined;
    setVuelta({ ref, estado: "esperando" });
    let vivo = true; let n = 0;
    const mirar = async () => {
      n += 1;
      try {
        const h = await historialTaller();
        const c = (h.compras || []).find((x) => x.referencia === ref);
        if (c?.estado === "pagado") { await estadoTaller({ fresco: true }); if (vivo) setVuelta({ ref, estado: "pagado", nombre: c.nombre }); return; }
      } catch { /* se reintenta */ }
      if (vivo && n < 12) setTimeout(mirar, 2500); else if (vivo) setVuelta({ ref, estado: "pendiente" });
    };
    mirar();
    return () => { vivo = false; };
  }, [ref, uid]);
  // Vuelta de la suscripción: Mercado Pago avisa en unos segundos; se relee el estado hasta ver la renovación activa
  const volvioDeSuscribir = !!params.get("renovar");
  useEffect(() => {
    if (!volvioDeSuscribir || !uid) return undefined;
    let vivo = true; let n = 0;
    const mirar = async () => {
      n += 1;
      const x = await estadoTaller({ fresco: true });
      if (vivo && !x?.renovar && n < 8) setTimeout(mirar, 3000);
    };
    mirar();
    return () => { vivo = false; };
  }, [volvioDeSuscribir, uid]);
  const cerrarVuelta = () => { setVuelta(null); setParams((p) => { p.delete("compra"); p.delete("renovar"); return p; }, { replace: true }); };

  const pagar = async (p) => {
    setError("");
    if (p.tipo === "extras") {
      const m = mazos.find((x) => x.id === paraExtras);
      if (!m) { setError("Elige el personaje al que le das el pase de extras."); return; }
      setEnviando(p.id);
      try { const r = await comprar(p.id, { id: m.id, nombre: m.nombre }); window.location.assign(r.init_point); } catch (e) { setError(e.message); setEnviando(""); }
      return;
    }
    setEnviando(p.id);
    try { const r = await comprar(p.id); window.location.assign(r.init_point); } catch (e) { setError(e.message); setEnviando(""); }
  };
  const cambiarRenovacion = async (activar) => {
    setError(""); setEnviando("renovar");
    try {
      const r = await renovarPase(activar);
      if (r.init_point) { window.location.assign(r.init_point); return; }
      await estadoTaller({ fresco: true });
      setAviso("La renovación automática quedó desactivada. Tu pase sigue hasta su fecha.");
    } catch (e) { setError(e.message); }
    setEnviando("");
  };
  const canjear = async (ev) => {
    ev.preventDefault(); setError(""); setAviso("");
    try {
      const r = await canjearCodigo(codigo.trim());
      setAviso(r.tipo === "cupo" ? `Listo: sumaste ${r.cantidad} lugar${r.cantidad > 1 ? "es" : ""} para personajes.` : `Listo: sumaste ${horasTexto(r.cantidad)} del modo narrativo.`);
      setCodigo("");
    } catch (e) { setError(e.message); }
  };

  // Carrusel de planes: desliza con el dedo o con las flechas. Hay un punto por cada posición a la que se puede
  // llegar (con 4 tarjetas a la vista y 5 planes, son 2), no uno por plan
  const pista = useRef(null);
  const [enPlan, setEnPlan] = useState(0);
  const [posiciones, setPosiciones] = useState(1);
  const medir = () => {
    const el = pista.current; const t = el?.children?.[0];
    if (!el || !t) return;
    const hueco = parseFloat(getComputedStyle(el).columnGap) || 0;
    const paso = t.getBoundingClientRect().width + hueco;
    // la última tarjeta visible no lleva hueco después: por eso se suma uno al ancho
    const visibles = Math.max(1, Math.floor((el.clientWidth + hueco + 2) / paso));
    const n = Math.max(1, el.children.length - visibles + 1);
    setPosiciones(n);
    setEnPlan(Math.min(n - 1, Math.round(el.scrollLeft / paso)));
  };
  useEffect(() => {
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [productos]); // eslint-disable-line react-hooks/exhaustive-deps
  const irA = (i) => {
    const el = pista.current; const t = el?.children?.[Math.max(0, Math.min(posiciones - 1, i))];
    if (t) el.scrollTo({ left: t.offsetLeft - el.children[0].offsetLeft, behavior: "smooth" });
  };

  const sinExtras = useMemo(() => mazos.filter((m) => !(estado?.pases || []).includes(m.id)), [mazos, estado?.pases]);
  const venceProntoPase = estado?.pase_activo && new Date(estado.pase_hasta).getTime() - Date.now() < 5 * 86400000;

  return (
    <section className="section container zz-planes">
      <header className="zz-planes__cab">
        <p className="eyebrow">Taller de cartas</p>
        <h1>Planes del Taller</h1>
        <p className="lead">Crear personajes y jugar con su mazo es gratis. Pagas solo lo que usas: horas con la IA como DM, extras para tus cartas o lugar para más personajes.</p>
      </header>

      {vuelta && (
        <div className={`zz-planes__aviso is-${vuelta.estado}`} role="status">
          {vuelta.estado === "esperando" && <p>Esperando la confirmación de Mercado Pago…</p>}
          {vuelta.estado === "pagado" && <p><b>¡Pago recibido!</b> {vuelta.nombre} ya está en tu cuenta.</p>}
          {vuelta.estado === "pendiente" && <p>Mercado Pago todavía no confirma el pago. Si pagaste en efectivo o por transferencia puede tardar; llegará solo a tu cuenta.</p>}
          <button type="button" className="btn btn-ghost" onClick={cerrarVuelta}>Cerrar</button>
        </div>
      )}
      {params.get("renovar") && !vuelta && (
        <div className="zz-planes__aviso is-pagado" role="status"><p>Si Mercado Pago aprobó la suscripción, tu pase se renovará solo cada mes. Puedes desactivarlo cuando quieras.</p><button type="button" className="btn btn-ghost" onClick={cerrarVuelta}>Cerrar</button></div>
      )}

      {estado && (
        <div className="zz-planes__saldo" aria-label="Tu saldo">
          {estado.admin ? <p><b>Cuenta de administrador:</b> todo libre.</p> : (
            <>
              <div><small>Modo narrativo</small><b className={Number(estado.minutos) < 0 ? "is-deuda" : ""}>{horasTexto(estado.minutos)}</b>{estado.pase_activo && <span>+ {horasTexto(estado.pase_min_restantes)} del pase</span>}</div>
              <div><small>Personajes en tu cuenta</small><b>{estado.personajes_nube} de {estado.pase_activo ? "∞" : CUPOS_GRATIS + Number(estado.cupos_extra || 0)}</b></div>
              <div><small>Pase del mes</small><b>{estado.pase_activo ? `hasta el ${fecha(estado.pase_hasta)}` : "sin pase"}</b>{estado.renovar && <span>se renueva solo</span>}</div>
              <div><small>Pases de extras</small><b>{(estado.pases || []).length}</b></div>
            </>
          )}
        </div>
      )}
      {venceProntoPase && !estado.renovar && <p className="zz-planes__nota">Tu pase vence el {fecha(estado.pase_hasta)}. Renuévalo o activa la renovación automática para no perder lo que incluye.</p>}
      {estado && Number(estado.minutos) < 0 && <p className="zz-planes__nota">Tienes un saldo pendiente por un reembolso. Compra horas para saldarlo; mientras tanto no puedes comprar otras cosas.</p>}
      {error && <p className="zz-form__status zz-form__status--error" role="alert">{error}</p>}
      {aviso && <p className="zz-form__status zz-form__status--ok" role="status">{aviso}</p>}

      <div className="zz-planes__gratis">
        <h2>Gratis, siempre</h2>
        <ul>{GRATIS.map((t) => <li key={t}>{t}</li>)}</ul>
      </div>

      <div className="zz-planes__amigos">
        <b>Juega con tus amigos: paga solo quien crea la partida.</b>
        <span>Con tus horas o tu pase abres la mesa narrativa y compartes el código. Tus amigos entran gratis con su personaje; ellos no necesitan comprar nada. Incluye hasta 5 jugadores contándote a ti; del 6.º al 8.º cada uno suma 25 % al tiempo descontado (con el pase del mes, los 8 sin recargo).</span>
      </div>

      <div className="zz-planes__carrusel">
        <button type="button" className="zz-planes__nav is-prev" aria-label="Plan anterior" disabled={enPlan === 0} onClick={() => irA(enPlan - 1)}>‹</button>
        <div className="zz-planes__grilla" ref={pista} onScroll={medir} aria-label="Planes" tabIndex={0}>
        {(productos || []).map((p) => (
          <article key={p.id} className={`zz-planes__plan is-${p.tipo}${p.tipo === "pase" ? " is-destacado" : ""}`}>
            <span className="zz-planes__icono" aria-hidden="true">{ICONO[p.tipo]}</span>
            <h3>{p.nombre}</h3>
            <p className="zz-planes__precio">{precioTexto(p.precio)}{p.tipo === "pase" && <small> por 30 días</small>}{p.tipo === "horas" && <small> · {precioTexto(Math.round((p.precio / (p.minutos / 60)) * 100) / 100)} la hora</small>}</p>
            <p>{p.detalle}</p>
            {p.tipo === "horas" && <ul><li>Paga solo quien crea la partida: tus amigos juegan gratis</li><li>5 jugadores incluidos; del 6.º al 8.º, +25 % por jugador</li><li>Se descuenta el tiempo de juego activo: el silencio no cuenta</li><li>{p.minutos <= 120 ? "Ideal para aventuras de una sesión, dificultad fácil a media" : "Para campañas con trama secreta y varias sesiones, dificultad media a difícil"}</li></ul>}
            {p.tipo === "pase" && <ul><li>Modo narrativo hasta 30 horas en el mes, hasta 8 jugadores sin recargo</li><li>Extras para todos tus personajes</li><li>Personajes sin límite en tu cuenta</li><li>Avisamos en tu cuenta antes de que venza</li></ul>}
            {p.tipo === "extras" && (uid ? (
              sinExtras.length ? (
                <label className="zz-planes__elegir">Para
                  <select value={paraExtras} onChange={(e) => setParaExtras(e.target.value)}>
                    <option value="">Elige un personaje</option>
                    {sinExtras.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
                  </select>
                </label>
              ) : <small className="zz-planes__nota">{mazos.length ? "Todos tus personajes guardados ya tienen el pase." : "Guarda un personaje en tu cuenta para comprarle el pase."}</small>
            ) : null)}
            {estado?.admin ? <small className="zz-planes__nota">Incluido en tu cuenta de administrador.</small>
              : !uid ? <Link className="btn" to="/cuenta/login">Entra para comprar</Link>
                : <button type="button" className="btn" disabled={!!enviando || (p.tipo === "extras" && !paraExtras)} onClick={() => pagar(p)}>{enviando === p.id ? "Abriendo Mercado Pago…" : p.tipo === "pase" && estado?.pase_activo ? "Sumar 30 días" : "Comprar"}</button>}
            {p.tipo === "pase" && uid && !estado?.admin && (
              estado?.renovar
                ? <button type="button" className="zmesa-enlace zz-planes__renovar" disabled={!!enviando} onClick={() => cambiarRenovacion(false)}>Desactivar la renovación automática</button>
                : <button type="button" className="zmesa-enlace zz-planes__renovar" disabled={!!enviando} onClick={() => cambiarRenovacion(true)}>O suscríbete: se renueva solo cada mes y lo cancelas cuando quieras</button>
            )}
          </article>
        ))}
        </div>
        <button type="button" className="zz-planes__nav is-next" aria-label="Plan siguiente" disabled={enPlan >= posiciones - 1} onClick={() => irA(enPlan + 1)}>›</button>
      </div>
      {posiciones > 1 && (
        <div className="zz-planes__puntos" role="tablist" aria-label="Ir a los planes">
          {Array.from({ length: posiciones }, (_, i) => <button key={i} type="button" role="tab" aria-selected={enPlan === i} aria-label={`Posición ${i + 1} de ${posiciones}`} className={enPlan === i ? "is-on" : ""} onClick={() => irA(i)} />)}
        </div>
      )}
      {productos === null && <p className="zz-bazar__status">Cargando planes…</p>}
      {productos && productos.length === 0 && <p className="zz-bazar__status">Los planes todavía no están disponibles.</p>}

      <Suspense fallback={null}><MuestrasTaller /></Suspense>

      <div className="zz-planes__extra">
        <div>
          <h2>Mesa táctica</h2>
          <p>La mesa con mapa táctico y DM humano está <b>en construcción</b>: puedes probarla en una demo de 30 minutos con pregenerados (hasta 2 por día) y puede mostrar errores. Si quieres usarla completa, escríbenos.</p>
        </div>
        {uid && (
          <form className="zz-planes__canje" onSubmit={canjear}>
            <h2>¿Tienes un código?</h2>
            <p>Las compras de S/ 90 o más en la tienda regalan un lugar para un personaje.</p>
            <input value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase())} placeholder="ZZ-XXXX-XXXX" aria-label="Código de regalo" maxLength={14} />
            <button type="submit" className="btn btn-ghost" disabled={codigo.trim().length < 8}>Canjear</button>
          </form>
        )}
      </div>
      <p className="zz-planes__pie">Precios en soles. Pagos con Mercado Pago (tarjeta u otros medios que ofrezca). Lee los <Link to="/terminos">términos</Link>: el arte que subes debe ser tuyo o tener permiso.</p>
    </section>
  );
}
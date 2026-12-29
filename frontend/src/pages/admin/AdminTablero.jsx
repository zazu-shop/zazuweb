// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\admin\AdminTablero.jsx
// Tablero del administrador: compras, uso de IA, mesas, usuarios y personajes en una vista.
// Una sola llamada (admin_tablero) y se guarda 2 minutos en memoria: volver al tablero no
// vuelve a consultar Supabase; «Actualizar» sí.
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabaseClient";
import "./admin.css";
import "./adminTablero.css";

const VIGENCIA_MS = 2 * 60 * 1000;
let cache = null; // { t, datos }

const n = (x) => Number(x || 0).toLocaleString("es-PE");
const soles = (x) => `S/ ${Number(x || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const usd = (x) => `US$ ${Number(x || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: Number(x) < 1 ? 4 : 2 })}`;
const fechaCorta = (x) => new Date(x).toLocaleDateString("es-PE", { day: "numeric", month: "short" });
const haceCuanto = (x) => {
  const min = Math.round((Date.now() - new Date(x).getTime()) / 60000);
  if (min < 1) return "recién";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  return d < 30 ? `hace ${d} día${d === 1 ? "" : "s"}` : fechaCorta(x);
};
const diaDe = (iso) => new Date(`${iso}T12:00:00`);

function Cifra({ titulo, valor, nota, alerta = false, to }) {
  const cuerpo = (
    <>
      <small>{titulo}</small>
      <b>{valor}</b>
      {nota && <span>{nota}</span>}
    </>
  );
  const clase = `zt-cifra${alerta ? " is-alerta" : ""}`;
  return to ? <Link to={to} className={`${clase} is-enlace`}>{cuerpo}</Link> : <div className={clase}>{cuerpo}</div>;
}

function Grupo({ titulo, to, ancho = false, children }) {
  return (
    <section className={`zt-grupo zt-caja${ancho ? " is-ancho" : ""}`}>
      <div className="zt-grupo__cab">
        <h2>{titulo}</h2>
        {to && <Link to={to} className="zt-grupo__ver">Ver detalle →</Link>}
      </div>
      <div className="zt-cifras">{children}</div>
    </section>
  );
}

/** Barras de 30 días, una sola serie: tooltip al pasar el mouse o al enfocar con teclado */
function Barras({ titulo, dias, campo, formato = n }) {
  const [foco, setFoco] = useState(null);
  const valores = dias.map((d) => Number(d[campo] || 0));
  const max = Math.max(...valores, 0);
  const total = valores.reduce((a, b) => a + b, 0);
  const sel = foco != null ? dias[foco] : null;
  return (
    <figure className="zt-barras">
      <figcaption>
        <span>{titulo}</span>
        <b>{sel ? `${formato(sel[campo])} · ${fechaCorta(diaDe(sel.dia))}` : `${formato(total)} en 30 días`}</b>
      </figcaption>
      <div className="zt-barras__plot" onMouseLeave={() => setFoco(null)}>
        {dias.map((d, i) => {
          const v = valores[i];
          const alto = max > 0 ? Math.max(v > 0 ? 4 : 0, (v / max) * 100) : 0;
          return (
            <button
              type="button"
              key={d.dia}
              className={`zt-barras__col${foco === i ? " is-foco" : ""}`}
              onMouseEnter={() => setFoco(i)}
              onFocus={() => setFoco(i)}
              onBlur={() => setFoco(null)}
              aria-label={`${fechaCorta(diaDe(d.dia))}: ${formato(v)}`}
            >
              <span className="zt-barras__barra" style={{ height: `${alto}%` }} />
            </button>
          );
        })}
      </div>
      <div className="zt-barras__eje">
        <span>{dias[0] ? fechaCorta(diaDe(dias[0].dia)) : ""}</span>
        <span>máx. {formato(max)}</span>
        <span>hoy</span>
      </div>
    </figure>
  );
}

function TablaDias({ dias }) {
  return (
    <div className="zt-tabla-scroll">
      <table className="zt-tabla">
        <thead><tr><th>Día</th><th>Registros</th><th>Pedidos</th><th>Compras Taller</th><th>IA (US$)</th></tr></thead>
        <tbody>
          {[...dias].reverse().map((d) => (
            <tr key={d.dia}>
              <td>{fechaCorta(diaDe(d.dia))}</td><td>{n(d.registros)}</td><td>{n(d.pedidos)}</td><td>{n(d.compras)}</td>
              <td>{Number(d.ia_usd || 0).toFixed(4)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminTablero() {
  const [datos, setDatos] = useState(cache?.datos || null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [verTabla, setVerTabla] = useState(false);

  const cargar = useCallback(async (forzar = false) => {
    if (!forzar && cache && Date.now() - cache.t < VIGENCIA_MS) {
      setDatos(cache.datos);
      return;
    }
    setCargando(true);
    setError(null);
    const { data, error: err } = await supabase.rpc("admin_tablero");
    setCargando(false);
    if (err) {
      setError(/admin_tablero/.test(err.message) || /function/i.test(err.message)
        ? "Falta correr migrations_admin_tablero.sql en Supabase."
        : err.message);
      return;
    }
    cache = { t: Date.now(), datos: data };
    setDatos(data);
  }, []);

  useEffect(() => { cargar(); }, [cargar]);

  const u = datos?.usuarios || {};
  const b = datos?.bazar || {};
  const t = datos?.taller || {};
  const ia = datos?.ia || {};
  const m = datos?.mesas || {};
  const p = datos?.personajes || {};
  const bib = datos?.biblioteca || {};
  const dias = datos?.dias || [];
  const promedio = p.usuarios ? (p.total / p.usuarios).toFixed(1) : "0";

  return (
    <section className="section container zz-admin zt">
      <div className="zt-cab">
        <div>
          <p className="eyebrow">Panel de administración</p>
          <h1>Tablero</h1>
          {datos?.generado && <p className="zt-cab__nota">Datos de {haceCuanto(datos.generado)} · mes en curso, hora de Lima</p>}
        </div>
        <button className="btn btn-ghost" onClick={() => cargar(true)} disabled={cargando}>
          {cargando ? "Actualizando…" : "Actualizar"}
        </button>
      </div>

      {error && <p className="zz-form__status zz-form__status--error" role="alert">{error}</p>}
      {!datos && !error && <p className="zz-bazar__status">Cargando el tablero…</p>}

      {datos && (
        <>
          {(b.por_verificar > 0 || b.por_entregar > 0 || t.deudas > 0) && (
            <div className="zt-pendientes" role="status">
              <b>Pendiente:</b>
              {b.por_verificar > 0 && <Link to="/admin/pedidos">{n(b.por_verificar)} pedido{b.por_verificar === 1 ? "" : "s"} por verificar el pago</Link>}
              {b.por_entregar > 0 && <Link to="/admin/pedidos">{n(b.por_entregar)} por entregar</Link>}
              {t.deudas > 0 && <Link to="/admin/dm-ia">{n(t.deudas)} cuenta{t.deudas === 1 ? "" : "s"} con saldo negativo</Link>}
            </div>
          )}

          <div className="zt-filas">
          <Grupo titulo="Ventas del mes" to="/admin/pedidos">
            <Cifra titulo="Bazar" valor={soles(b.ingresos_mes)} nota={`${n(b.pedidos_mes)} pedidos`} />
            <Cifra titulo="Taller de cartas" valor={soles(t.ingresos_mes)} nota={`${n(t.compras_mes)} compras${t.reembolsos_mes ? ` · ${n(t.reembolsos_mes)} reembolsos` : ""}`} alerta={t.reembolsos_mes > 0} />
            <Cifra titulo="Total" valor={soles(Number(b.ingresos_mes || 0) + Number(t.ingresos_mes || 0))} />
            <Cifra titulo="Pases del mes activos" valor={n(t.pases_activos)} />
          </Grupo>

          <Grupo titulo="Uso de la IA" to="/admin/dm-ia">
            <Cifra titulo="Gasto hoy" valor={usd(ia.costo_hoy)} />
            <Cifra titulo="Gasto del mes" valor={usd(ia.costo_mes)} nota={`${n(ia.llamadas_mes)} respuestas del DM`} />
            <Cifra titulo="Tokens del mes" valor={n(ia.tokens_mes)} nota={ia.llamadas_mes ? `${n(Math.round(ia.tokens_mes / ia.llamadas_mes))} por respuesta` : null} />
            <Cifra titulo="Tiempo narrativo cobrado" valor={`${n(Math.round(ia.minutos_mes))} min`} nota="este mes" />
          </Grupo>

          <Grupo titulo="Mesas" to="/admin/mesas">
            <Cifra titulo="Activas ahora" valor={n(m.activas_ahora)} nota="con movimiento en la última hora" alerta={m.activas_ahora > 0} />
            <Cifra titulo="Abiertas" valor={n(m.abiertas)} nota={`${n(m.narrativas_abiertas)} con DM IA`} />
            <Cifra titulo="Creadas" valor={n(m.creadas_30d)} nota="últimos 30 días" />
            <Cifra titulo="Demos tácticas" valor={n(m.demos_30d)} nota="últimos 30 días" />
          </Grupo>

          <Grupo titulo="Usuarios">
            <Cifra titulo="Registrados" valor={n(u.total)} nota={`${n(u.con_alias)} con alias del club`} />
            <Cifra titulo="Nuevos" valor={n(u.nuevos_7d)} nota={`esta semana · ${n(u.nuevos_mes)} este mes`} />
            <Cifra titulo="Activos" valor={n(u.activos_30d)} nota="ingresaron en 30 días" />
            <Cifra titulo="Con personajes" valor={n(p.usuarios)} nota={u.total ? `${Math.round((p.usuarios / u.total) * 100)} % de las cuentas` : null} />
          </Grupo>

          </div>

          <Grupo titulo="Personajes y mazos" ancho>
            <Cifra titulo="Personajes en la nube" valor={n(p.total)} nota={`de ${n(p.usuarios)} usuarios · ${promedio} por usuario`} />
            <Cifra titulo="Creados" valor={n(p.creados_7d)} nota="esta semana" />
            <Cifra titulo="Editados" valor={n(p.editados_7d)} nota="esta semana" />
            <Cifra titulo="Con partida en curso" valor={n(p.con_partida)} nota={`${n(p.impresos_gratis)} mazos impresos gratis`} />
            <Cifra titulo="Envíos de mazo" valor={n(p.envios_pendientes)} nota="sin aceptar" />
            <Cifra titulo="Biblioteca del club" valor={n(bib.entradas)} nota={`${n(bib.cambios_30d)} cambios en 30 días`} />
          </Grupo>

          <section className="zt-grupo zt-caja">
            <div className="zt-grupo__cab">
              <h2>Últimos 30 días</h2>
              <button className="zt-grupo__ver" onClick={() => setVerTabla((v) => !v)} aria-pressed={verTabla}>
                {verTabla ? "Ver gráficos" : "Ver como tabla"}
              </button>
            </div>
            {verTabla ? <TablaDias dias={dias} /> : (
              <div className="zt-graficos">
                <Barras titulo="Registros" dias={dias} campo="registros" />
                <Barras titulo="Pedidos del Bazar" dias={dias} campo="pedidos" />
                <Barras titulo="Compras del Taller" dias={dias} campo="compras" />
                <Barras titulo="Gasto de IA" dias={dias} campo="ia_usd" formato={usd} />
              </div>
            )}
          </section>

          <div className="zt-listas">
            <section className="zt-grupo zt-caja">
              <div className="zt-grupo__cab"><h2>Personajes por usuario</h2></div>
              {(p.por_usuario || []).length === 0 ? <p className="zt-vacio">Nadie tiene personajes todavía.</p> : (
                <table className="zt-tabla">
                  <thead><tr><th>Cuenta</th><th>Personajes</th><th>Última edición</th></tr></thead>
                  <tbody>
                    {p.por_usuario.map((x) => (
                      <tr key={x.email}><td className="zt-correo">{x.email}</td><td>{n(x.personajes)}</td><td>{haceCuanto(x.ultimo)}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            <section className="zt-grupo zt-caja">
              <div className="zt-grupo__cab"><h2>Últimos personajes tocados</h2></div>
              {(p.ultimos_editados || []).length === 0 ? <p className="zt-vacio">Sin movimiento.</p> : (
                <table className="zt-tabla">
                  <thead><tr><th>Personaje</th><th>Cuenta</th><th>Cuándo</th></tr></thead>
                  <tbody>
                    {p.ultimos_editados.map((x, i) => (
                      <tr key={i}>
                        <td>{x.nombre} {x.nuevo && <span className="zt-etiqueta">nuevo</span>}</td>
                        <td className="zt-correo">{x.email}</td>
                        <td>{haceCuanto(x.editado)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            <section className="zt-grupo zt-caja">
              <div className="zt-grupo__cab"><h2>Quién gasta más IA (mes)</h2></div>
              {(ia.top_duenos || []).length === 0 ? <p className="zt-vacio">Sin uso este mes.</p> : (
                <table className="zt-tabla">
                  <thead><tr><th>Dueño de la mesa</th><th>Respuestas</th><th>Gasto</th></tr></thead>
                  <tbody>
                    {ia.top_duenos.map((x) => (
                      <tr key={x.email}><td className="zt-correo">{x.email}</td><td>{n(x.llamadas)}</td><td>{usd(x.costo)}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            <section className="zt-grupo zt-caja">
              <div className="zt-grupo__cab"><h2>Ventas del Taller por producto (mes)</h2></div>
              {(t.por_producto || []).length === 0 ? <p className="zt-vacio">Sin ventas este mes.</p> : (
                <table className="zt-tabla">
                  <thead><tr><th>Producto</th><th>Ventas</th><th>Monto</th></tr></thead>
                  <tbody>
                    {t.por_producto.map((x) => (
                      <tr key={x.nombre}><td>{x.nombre}</td><td>{n(x.cantidad)}</td><td>{soles(x.monto)}</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          </div>
        </>
      )}
    </section>
  );
}
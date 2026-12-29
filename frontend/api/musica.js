// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\api\musica.js
// Partituras de los temas de 8 bits que se abren con pago.
// GET /api/musica            → { temas } si la cuenta tiene algo pagado o la prueba de 7 días; si no, 403
// GET /api/musica?mesa=<id>  → también si es DM o jugador de esa mesa abierta (en las mesas suena todo)
// Cabecera: Authorization: Bearer <token de sesión de Supabase>
//
// Las partituras no están en la página (el navegador de una cuenta gratis no las tiene): se mandan solo después de
// que la base confirma el permiso (taller_musica_permitida, ver supabase/migrations_musica.sql).
import { leerEntorno, rpc } from "./_lib/mp.js";
import { TEMAS_PAGO } from "./_lib/musicaPago.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function crearHandlerMusica({ fetchFn = globalThis.fetch, env = process.env } = {}) {
  return async function handler(req, res) {
    if (req.method !== "GET") { res.setHeader("Allow", "GET"); return res.status(405).json({ error: "Método no permitido" }); }
    res.setHeader("Cache-Control", "private, no-store");
    const e = leerEntorno(env);
    if (!e.supabaseUrl || !e.supabaseKey) return res.status(500).json({ error: "La música todavía no está configurada" });
    const token = String(req.headers?.authorization || "").replace(/^Bearer\s+/i, "");
    if (!token) return res.status(401).json({ error: "Inicia sesión para oír toda la música" });
    const mesa0 = String(req.query?.mesa || "");
    const mesa = UUID.test(mesa0) ? mesa0 : null;

    let usuario;
    try {
      const ru = await fetchFn(`${e.supabaseUrl}/auth/v1/user`, { headers: { apikey: e.supabaseKey, Authorization: `Bearer ${token}` } });
      if (!ru.ok) return res.status(401).json({ error: "Tu sesión venció: vuelve a entrar" });
      usuario = await ru.json();
    } catch (err) {
      console.error("[musica] sesión:", err.message);
      return res.status(502).json({ error: "No pudimos verificar tu sesión" });
    }
    try {
      const ok = await rpc(e, fetchFn, "taller_musica_permitida", { p_user: usuario.id, p_mesa: mesa });
      if (ok !== true) return res.status(403).json({ error: "Esta música se abre con cualquier compra del Taller o con la prueba gratis de 7 días" });
      return res.status(200).json({ temas: TEMAS_PAGO });
    } catch (err) {
      console.error("[musica] permiso:", err.message);
      return res.status(502).json({ error: "No pudimos revisar tu permiso; inténtalo en un momento" });
    }
  };
}

export default crearHandlerMusica();
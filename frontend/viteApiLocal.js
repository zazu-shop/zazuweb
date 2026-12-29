// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\viteApiLocal.js
// Solo para «npm run dev»: Vite no ejecuta las funciones de la carpeta api (eso lo hace Vercel al publicar).
// Este complemento las atiende en tu PC, así /api/dm-ia funciona en http://localhost:5173 igual que en el sitio.
//
// Las claves se leen de frontend/.env.local (NUNCA con el prefijo VITE_, para que no lleguen al navegador):
//   GEMINI_API_KEY=...              (o OLLAMA_API_KEY=...)
//   SUPABASE_URL=...                (si no está, usa VITE_SUPABASE_URL)
//   SUPABASE_SERVICE_ROLE_KEY=...   (la clave secreta de Supabase: solo en tu PC y en Vercel)
// .env.local ya está en .gitignore. No se usa al compilar ni al publicar.
import tls from "node:tls";
import { loadEnv } from "vite";

// Lo que Vercel agrega a la respuesta y que Node no trae: res.status(...).json(...)
function adaptar(res) {
  res.status = (codigo) => { res.statusCode = codigo; return res; };
  res.json = (dato) => {
    if (!res.headersSent) res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify(dato));
    return res;
  };
  return res;
}

// Lee el cuerpo JSON del pedido (máximo 1 MB, como mucho más de lo que manda el DM)
function leerCuerpo(req) {
  return new Promise((resolver, rechazar) => {
    let texto = "";
    req.on("data", (trozo) => {
      texto += trozo;
      if (texto.length > 1_000_000) { rechazar(new Error("Pedido demasiado grande")); req.destroy(); }
    });
    req.on("end", () => {
      if (!texto) return resolver({});
      try { resolver(JSON.parse(texto)); } catch { resolver({}); }
    });
    req.on("error", rechazar);
  });
}

export default function apiLocal() {
  return {
    name: "zazu-api-local",
    apply: "serve", // solo en desarrollo
    configureServer(server) {
      // Variables del servidor (sin prefijo) desde .env y .env.local, sin pisar las que ya tenga la consola
      const env = loadEnv(server.config.mode, server.config.root, "");
      for (const [k, v] of Object.entries(env)) if (!k.startsWith("VITE_") && process.env[k] === undefined) process.env[k] = v;
      if (!process.env.SUPABASE_URL && env.VITE_SUPABASE_URL) process.env.SUPABASE_URL = env.VITE_SUPABASE_URL;
      // Antivirus o proxy que revisa las conexiones seguras (Kaspersky, ESET, Avast, una red de empresa…): pone su
      // propio certificado y Node lo rechaza («SELF_SIGNED_CERT_IN_CHAIN»), aunque el navegador lo acepte. En tu PC,
      // Node también confía en los certificados de Windows, como el navegador. Solo en desarrollo: en Vercel no corre.
      try {
        if (typeof tls.setDefaultCACertificates === "function" && typeof tls.getCACertificates === "function") {
          const todos = [...new Set([...tls.getCACertificates("default"), ...tls.getCACertificates("system")])];
          tls.setDefaultCACertificates(todos);
        } else {
          console.warn("[api local] Este Node no puede usar los certificados de Windows: si ves SELF_SIGNED_CERT_IN_CHAIN, actualiza Node a la versión LTS actual.");
        }
      } catch (err) {
        console.warn("[api local] no se pudieron sumar los certificados del sistema:", err.message);
      }

      server.middlewares.use(async (req, res, next) => {
        const ruta = (req.url || "").split("?")[0];
        const m = /^\/api\/([a-z0-9-]+)$/i.exec(ruta);
        if (!m) return next();
        let modulo;
        try {
          modulo = await server.ssrLoadModule(`/api/${m[1]}.js`);
        } catch {
          return next(); // no existe esa función
        }
        const handler = modulo?.default;
        if (typeof handler !== "function") return next();
        try {
          req.body = req.method === "POST" || req.method === "PUT" ? await leerCuerpo(req) : {};
          req.query = Object.fromEntries(new URL(req.url, "http://localhost").searchParams);
          await handler(req, adaptar(res));
        } catch (err) {
          console.error(`[api local] /api/${m[1]}:`, err);
          if (!res.headersSent) adaptar(res).status(500).json({ error: "Error en la función local: mira la consola de npm run dev" });
          else res.end();
        }
        return undefined;
      });
    },
  };
}
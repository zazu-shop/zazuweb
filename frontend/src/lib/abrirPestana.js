// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\lib\abrirPestana.js
// Abre una pestaña o ventana nueva sin romper la página cuando el navegador no lo permite.
// Algunos navegadores dentro de apps (Instagram, Facebook, TikTok) y algunas extensiones quitan o cambian
// window.open: en vez de lanzar «window.open is not a function», devuelve null y quien llama usa su respaldo
// (por ejemplo, ir a Mercado Pago en esta misma pestaña).
export function abrirPestana(url = "", nombre = "_blank", opciones) {
  try {
    if (typeof window === "undefined" || typeof window.open !== "function") return null;
    const w = opciones === undefined ? window.open(url, nombre) : window.open(url, nombre, opciones);
    return w || null;
  } catch {
    return null;
  }
}

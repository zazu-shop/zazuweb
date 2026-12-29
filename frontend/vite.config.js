// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import apiLocal from "./viteApiLocal.js";

// Datos de D&D (clases, conjuros, dotes…) y dibujos de las cartas en archivos aparte: se descargan en paralelo
// con la página y, como cambian poco, el navegador los reutiliza de una publicación a otra.
const PARTES = [
  // «detalles.js» (los textos largos de las cartas) queda fuera: se descarga solo al abrir el modo mazo
  ["cartas-datos-dnd", /\/pages\/cartas\/dnd\/datos\/(?!pregenerados|detalles)[^/]+\.js$/],
  ["cartas-arte", /\/pages\/cartas\/comun\/arte\//],
];

export default defineConfig({
  // apiLocal: en «npm run dev» atiende /api/* (DM IA, pagos) como lo hace Vercel; no afecta a la compilación
  plugins: [react(), apiLocal()],
  server: {
    port: 5173,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const ruta = id.replace(/\\/g, "/");
          for (const [nombre, patron] of PARTES) if (patron.test(ruta)) return nombre;
          return undefined;
        },
      },
    },
  },
});
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Datos de D&D (clases, conjuros, dotes…) y dibujos de las cartas en archivos aparte: se descargan en paralelo
// con la página y, como cambian poco, el navegador los reutiliza de una publicación a otra.
const PARTES = [
  ["cartas-datos-dnd", /\/pages\/cartas\/dnd\/datos\/(?!pregenerados)[^/]+\.js$/],
  ["cartas-arte", /\/pages\/cartas\/comun\/arte\//],
];

export default defineConfig({
  plugins: [react()],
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
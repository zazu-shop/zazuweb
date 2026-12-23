// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\vision.worker.js
// Hilo aparte para la visión del mapa: la línea de visión de cada casilla con sus luces se calcula aquí, sin trabar
// la página mientras se mueve una ficha o se arrastra el mapa.
import { calcularPedido } from './visionMesa';

self.onmessage = (e) => {
  const { id, pedido } = e.data || {};
  try {
    self.postMessage({ id, firma: pedido.firma, claves: [...calcularPedido(pedido)] });
  } catch (err) {
    self.postMessage({ id, firma: pedido?.firma, error: String(err?.message || err) });
  }
};
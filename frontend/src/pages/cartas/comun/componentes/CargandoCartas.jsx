// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\componentes\CargandoCartas.jsx
// Pantalla breve mientras se descarga el generador de cartas. Estilos en línea: no depende del CSS
// de las cartas, que todavía no llegó. Sin animaciones si el dispositivo pide movimiento reducido.
const ESTILO = `
.zcl { min-height: 60vh; display: grid; place-items: center; gap: 14px; padding: 48px 16px; color: #cfc4ae; text-align: center; }
.zcl-sello { width: 54px; height: 54px; border-radius: 50%; border: 2px solid rgba(232, 196, 104, .25); border-top-color: #e8c468; animation: zclGiro 1s linear infinite; }
.zcl p { margin: 0; font: italic 18px/1.4 'Cormorant Garamond', Georgia, serif; letter-spacing: .02em; }
@keyframes zclGiro { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .zcl-sello { animation: none; } }
`;

export default function CargandoCartas({ texto = 'Cargando…' }) {
  return (
    <div className="zcl" role="status" aria-live="polite">
      <style>{ESTILO}</style>
      <span className="zcl-sello" aria-hidden="true" />
      <p>{texto}</p>
    </div>
  );
}

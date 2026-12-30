// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\HistoriaPersonaje.jsx
// «Su historia»: lo que el jugador cuenta de su personaje (apariencia, personalidad y de dónde viene). Va en el paso
// Resumen del editor; se lee plegado en el modo mazo y sale en la ficha y el resumen exportados.
// Se guarda en ch.historia = { apariencia, personalidad, texto }.
import { useEffect, useRef, useState } from 'react';
import { TOPES_HISTORIA, limpiarHistoria } from '../reglas/historia';

const VACIA = { apariencia: '', personalidad: '', texto: '' };

export default function HistoriaPersonaje({ historia, nombre, onCambiar }) {
  const [h, setH] = useState(() => ({ ...VACIA, ...(historia || {}) }));
  // Si cambia el personaje (otro elegido), se carga su historia
  const ultima = useRef(historia);
  useEffect(() => {
    if (historia !== ultima.current) { ultima.current = historia; setH({ ...VACIA, ...(historia || {}) }); }
  }, [historia]);
  // Se guarda al dejar de escribir un momento y al salir del campo (no en cada tecla)
  const espera = useRef(0);
  const guardar = (nueva) => {
    clearTimeout(espera.current);
    const limpia = limpiarHistoria(nueva);
    if (JSON.stringify(limpia) === JSON.stringify(limpiarHistoria(ultima.current))) return; // sin cambios: no marca nada
    ultima.current = limpia;
    onCambiar(limpia);
  };
  const cambiar = (k, v) => {
    const nueva = { ...h, [k]: v.slice(0, TOPES_HISTORIA[k]) };
    setH(nueva);
    clearTimeout(espera.current);
    espera.current = setTimeout(() => guardar(nueva), 700);
  };
  useEffect(() => () => clearTimeout(espera.current), []);
  const campo = (k, etiqueta, ayuda, filas) => (
    <label className="zhis-campo">
      <span>{etiqueta}<small>{h[k].length} / {TOPES_HISTORIA[k]}</small></span>
      <textarea rows={filas} value={h[k]} placeholder={ayuda} maxLength={TOPES_HISTORIA[k]}
        onChange={(e) => cambiar(k, e.target.value)} onBlur={() => guardar(h)} />
    </label>
  );
  return (
    <div className="zc-box zhis">
      <h4>La historia de {nombre || 'tu personaje'}</h4>
      <p className="zc-hint">Opcional. Lo que escribas aquí lo lees en su mazo («Su historia») y sale en la ficha exportada. No cambia ninguna regla.</p>
      {campo('apariencia', 'Apariencia', 'Cómo se ve: estatura, cicatrices, ropa, una seña que lo distingue…', 2)}
      {campo('personalidad', 'Personalidad', 'Cómo es: qué lo hace reír, qué no soporta, una manía, qué valora más…', 2)}
      {campo('texto', 'Su historia', '¿De dónde viene? ¿Qué lo hizo salir a la aventura? ¿A quién le debe algo, o quién lo busca? Deja una línea en blanco entre párrafos.', 8)}
    </div>
  );
}

// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\components\DialogoZazu.jsx
// Preguntas y avisos con la estética de la página, en vez de window.confirm / window.alert.
//   const { preguntar, avisar, dialogo } = useDialogo();
//   if (!(await preguntar('¿Eliminar?', { si: 'Eliminar', peligro: true }))) return;
//   avisar('No se pudo guardar.');
//   ...y en el JSX: {dialogo}
import { useCallback, useState } from "react";
import "./dialogoZazu.css";

export function useDialogo() {
  const [d, setD] = useState(null);
  const preguntar = useCallback((texto, { si = "Aceptar", no = "Cancelar", peligro = false } = {}) =>
    new Promise((resolve) => setD({ texto, si, no, peligro, resolve })), []);
  const avisar = useCallback((texto) =>
    new Promise((resolve) => setD({ texto, si: "Entendido", no: null, resolve })), []);
  const cerrar = (ok) => { d?.resolve(ok); setD(null); };

  const dialogo = d ? (
    <div className="zz-dialogo" role="alertdialog" aria-modal="true" aria-label={d.texto}
      onClick={(e) => { if (e.target === e.currentTarget) cerrar(false); }}
      onKeyDown={(e) => { if (e.key === "Escape") cerrar(false); }}>
      <div className={`zz-dialogo__caja${d.peligro ? " is-peligro" : ""}`}>
        <p>{d.texto}</p>
        <div className="zz-dialogo__botones">
          {d.no && <button type="button" className="btn btn-ghost" onClick={() => cerrar(false)} autoFocus>{d.no}</button>}
          <button type="button" className={`btn ${d.peligro ? "zz-dialogo__peligro" : "btn-primary"}`} onClick={() => cerrar(true)} autoFocus={!d.no}>{d.si}</button>
        </div>
      </div>
    </div>
  ) : null;

  return { preguntar, avisar, dialogo };
}

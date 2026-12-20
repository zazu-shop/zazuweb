// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\componentes\MisImagenes.jsx
// "Mis imágenes": reúne las imágenes que ya subiste en todos tus mazos (D&D y Trench) para reusarlas
// sin volver a cargarlas. Al guardar, la página copia la imagen a la carpeta del mazo nuevo
// (ver cartasService.subirArte), así borrar o cambiar el mazo original no la rompe.

const ALMACENES = [
  { clave: 'zazu_cartas_dnd_v1', lista: 'characters', juego: 'D&D' },
  { clave: 'zazu_cartas_tc_v1', lista: 'bandas', juego: 'Trench' },
];

// Formato de cada imagen: 'carta' = franja horizontal del arte (2:1) · 'completa' = carta entera (vertical)
export const formatoDe = (clave) => (clave === 'reverso' || String(clave).startsWith('full_') ? 'completa' : 'carta');
const sinVersion = (src) => String(src).split('?')[0];

// Todas las imágenes guardadas (las de este navegador y las de tu cuenta, que se sincronizan aquí)
export function imagenesGuardadas(formato) {
  const vistas = new Map();
  ALMACENES.forEach(({ clave, lista, juego }) => {
    let datos = null;
    try { datos = JSON.parse(localStorage.getItem(clave)); } catch { /* sin almacenamiento */ }
    (datos?.[lista] || []).forEach((mazo) => {
      Object.entries(mazo.art || {}).forEach(([k, src]) => {
        if (typeof src !== 'string' || src.startsWith('vec:') || !src) return;
        if (formatoDe(k) !== formato) return;
        const id = sinVersion(src);
        if (!vistas.has(id)) vistas.set(id, { src, claves: new Set(), mazos: new Set(), juego });
        vistas.get(id).claves.add(k);
        vistas.get(id).mazos.add(mazo.name || 'Sin nombre');
      });
    });
  });
  return [...vistas.values()].map((x) => ({ ...x, claves: [...x.claves], mazos: [...x.mazos] }));
}

// Panel para elegir una imagen ya usada. `clave` pone primero las de la misma carta (p. ej. el mismo conjuro).
export default function MisImagenes({ clave, actual, onElegir, onCerrar }) {
  const formato = formatoDe(clave);
  const todas = imagenesGuardadas(formato)
    .filter((x) => sinVersion(x.src) !== sinVersion(actual || ''))
    .sort((a, b) => Number(b.claves.includes(clave)) - Number(a.claves.includes(clave)));
  return (
    <div className="zc-galeria zc-mis-imagenes">
      <div className="zc-row-end"><small className="eyebrow">Mis imágenes · {formato === 'completa' ? 'carta completa' : 'arte de carta'}</small><button className="zc-link" onClick={onCerrar}>Cerrar</button></div>
      {!todas.length && <p className="zc-hint">Todavía no tienes otras imágenes de este formato. Las que subas en cualquier mazo aparecerán aquí.</p>}
      <div className={`zc-mis-grid is-${formato}`}>
        {todas.map((x) => (
          <button key={x.src} title={`${x.juego} · ${x.mazos.join(', ')}`} onClick={() => onElegir(x.src)}>
            <img src={x.src} alt="" loading="lazy" />
            <small>{x.claves.includes(clave) ? 'Misma carta · ' : ''}{x.mazos.join(', ')}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\componentes\EstadoGuardado.jsx
// Aviso corto de dónde está guardado el personaje o la banda. Va en la barra superior, a la derecha
// (junto a Modo mazo y Guardar), en lugar del cartel largo que había debajo.
import { Link } from 'react-router-dom';

export default function EstadoGuardado({ userId, item, volver, femenino = false }) {
  const o = femenino ? 'a' : 'o';
  let tono = 'ok';
  let titulo = `Guardad${o} en tu cuenta`;
  let detalle = 'Solo tú lo ves';
  let ayuda = `Está guardad${o} en tu cuenta. Solo tú puedes verl${o} y editarl${o}.`;

  if (!userId) {
    tono = 'local';
    titulo = 'Solo en este navegador';
    detalle = <Link to={`/cuenta/login?volver=${volver}`}>Inicia sesión para guardar</Link>;
    ayuda = 'Se guarda solo en este navegador. Inicia sesión para abrirlo desde cualquier dispositivo.';
  } else if (item.isExample) {
    tono = 'aviso';
    titulo = 'Ejemplo';
    detalle = 'Guárdalo para conservarlo';
    ayuda = `Es un ejemplo. Edítal${o} y usa Guardar para dejarl${o} en tu cuenta.`;
  } else if (!item.cloudId) {
    tono = 'aviso';
    titulo = 'Aún no está en tu cuenta';
    detalle = 'Usa Guardar';
    ayuda = `Todavía no está en tu cuenta: por ahora vive solo en este navegador.`;
  } else if (item.dirty) {
    tono = 'aviso';
    titulo = 'Cambios sin guardar';
    detalle = 'Usa Guardar';
    ayuda = 'Tiene cambios que todavía no subiste a tu cuenta.';
  }

  return (
    <div className={`zc-estado is-${tono}`} title={ayuda} role="status">
      <span className="zc-estado-dot" aria-hidden="true" />
      <span className="zc-estado-txt"><b>{titulo}</b><small>{detalle}</small></span>
    </div>
  );
}

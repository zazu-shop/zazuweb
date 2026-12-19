// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\PanelLibros.jsx
// «Libros de esta partida»: el PHB 2024 siempre; el jugador marca los demás que usa su mesa.
// Lo de otros libros no se borra: queda marcado como «fuera de tus libros». Aquí también se importa a la biblioteca.
import { LIBROS, libroDe, libroParaMarcar } from './dnd/ligaT3';
import ImportarBiblioteca from './ImportarBiblioteca';

const DONDE = { clase: 'clase', especie: 'especie', subclase: 'subclase', trasfondo: 'trasfondo', carta: 'carta', conjuro: 'conjuro' };

export default function PanelLibros({ ch, d, update, userId }) {
  const activos = d.libros;
  const cambiar = (id) => update(() => {
    const actual = [...activos].filter((x) => x !== 'phb');
    return { libros: actual.includes(id) ? actual.filter((x) => x !== id) : [...actual, id] };
  });
  const fuera = d.fueraDeLibros || [];
  const librosFuera = [...new Set(fuera.map((x) => libroParaMarcar(x.libro)).filter(Boolean))];
  return (
    <div className="zc-box">
      <h4>Libros de esta partida</h4>
      <p className="zc-hint">Lo cargado de base es del <b>Player's Handbook 2024</b>. Marca los otros libros que usa tu mesa: la biblioteca del club muestra solo lo de esos libros, y lo que venga de otro se marca para que el DM lo vea.</p>
      <div className="zlb-chips" role="group" aria-label="Libros de esta partida">
        {LIBROS.map((l) => (
          <button key={l.id} type="button" className={`zlb-chip ${activos.has(l.id) ? 'is-on' : ''}`} aria-pressed={activos.has(l.id)}
            disabled={l.id === 'phb'} title={l.id === 'phb' ? 'Siempre activo' : ''} onClick={() => cambiar(l.id)}>
            {l.abrev && <b>{l.abrev}</b>}{l.name}
          </button>
        ))}
      </div>
      {!Array.isArray(ch.libros) && activos.size > 1 && <p className="zc-hint">Marcados según lo que este personaje ya usa.</p>}
      {activos.size === 1 && <p className="zc-hint">Solo con el PHB no se muestran la clase y la especie propias ni la biblioteca del club. Marca un libro (o «Otro / casero») para usarlas.</p>}
      {fuera.length > 0 && (
        <>
          <p className="zb-aviso">{fuera.length === 1 ? 'Una cosa es' : `${fuera.length} cosas son`} de libros que no están marcados:</p>
          <ul className="zlb-fuera">
            {fuera.map((x, i) => <li key={i}>{x.nombre} <small className="zc-muted">· {DONDE[x.donde]} · {libroDe(x.libro)?.name || x.libro}</small></li>)}
          </ul>
          <div className="zcp-acc">
            {librosFuera.map((l) => <button key={l} className="zc-btn" onClick={() => cambiar(l)}>Agregar {libroDe(l)?.abrev || l}</button>)}
          </div>
        </>
      )}
      {activos.size > 1 && <ImportarBiblioteca userId={userId} />}
    </div>
  );
}
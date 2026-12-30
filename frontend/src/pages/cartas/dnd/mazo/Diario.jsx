// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\mazo\Diario.jsx
// Diario del personaje (modo mazo › Equipo › Diario): su historia (la misma del editor, se puede retocar aquí) y las
// entradas que el jugador va anotando partida a partida. Se guarda con el personaje (ch.historia y ch.diario) aunque
// esté bloqueado, como el baúl.
//   ch.diario = [{ id, fecha (ISO), texto }]   (la más nueva primero; hasta 300 entradas de 2000 caracteres)
import { useState } from 'react';
import HistoriaPersonaje from '../editor/HistoriaPersonaje';
import { limpiarHistoria } from '../reglas/historia';

export const TOPE_ENTRADA = 2000;
export const TOPE_ENTRADAS = 300;

const fechaTexto = (iso) => {
  const f = new Date(iso);
  if (Number.isNaN(f.getTime())) return '';
  return f.toLocaleDateString('es-PE', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** Lista limpia de entradas (para guardar o importar): texto recortado, sin vacías, con su tope */
export function limpiarDiario(lista) {
  return (Array.isArray(lista) ? lista : [])
    .map((e) => ({ id: String(e?.id || ''), fecha: String(e?.fecha || ''), texto: String(e?.texto || '').replace(/\r/g, '').trim().slice(0, TOPE_ENTRADA) }))
    .filter((e) => e.id && e.texto)
    .slice(0, TOPE_ENTRADAS);
}

export default function Diario({ nombre, historia, diario, onCambio }) {
  const h = limpiarHistoria(historia);
  const entradas = limpiarDiario(diario);
  const [editarHistoria, setEditarHistoria] = useState(false);
  const [nueva, setNueva] = useState('');
  const [borrar, setBorrar] = useState('');
  const [editando, setEditando] = useState(null); // { id, texto }

  const anotar = () => {
    const texto = nueva.trim();
    if (!texto) return;
    const e = { id: `d${Date.now().toString(36)}`, fecha: new Date().toISOString(), texto: texto.slice(0, TOPE_ENTRADA) };
    onCambio({ diario: [e, ...entradas].slice(0, TOPE_ENTRADAS) });
    setNueva('');
  };
  const guardarEdicion = () => {
    if (!editando) return;
    const texto = editando.texto.trim();
    onCambio({ diario: texto ? entradas.map((e) => (e.id === editando.id ? { ...e, texto: texto.slice(0, TOPE_ENTRADA) } : e)) : entradas.filter((e) => e.id !== editando.id) });
    setEditando(null);
  };

  return (
    <section className="zm-panel zm-diario" aria-label="Diario">
      <p className="eyebrow">Diario de {nombre || 'tu personaje'}</p>

      <div className="zm-diario-historia">
        <div className="zm-diario-cab">
          <h4>Su historia</h4>
          <button type="button" className="zm-diario-link" onClick={() => setEditarHistoria(!editarHistoria)}>{editarHistoria ? 'Listo' : h ? 'Editar' : 'Escribirla'}</button>
        </div>
        {editarHistoria ? (
          <HistoriaPersonaje historia={historia} nombre={nombre} onCambiar={(x) => onCambio({ historia: x })} />
        ) : h ? (
          <>
            {h.apariencia && <p><b>Apariencia.</b> {h.apariencia}</p>}
            {h.personalidad && <p><b>Personalidad.</b> {h.personalidad}</p>}
            {h.texto && String(h.texto).split(/\n{2,}/).map((p, i) => <p key={i} className="zm-diario-parrafo">{p}</p>)}
          </>
        ) : <p className="zm-small">Todavía no la escribiste: de dónde viene, cómo es, qué busca.</p>}
      </div>

      <div className="zm-diario-entradas">
        <h4>Lo que fue pasando</h4>
        <form className="zm-diario-nueva" onSubmit={(ev) => { ev.preventDefault(); anotar(); }}>
          <textarea rows={3} value={nueva} maxLength={TOPE_ENTRADA} onChange={(e) => setNueva(e.target.value)}
            placeholder="Qué pasó hoy: a quién conociste, qué encontraste, qué prometiste…" aria-label="Nueva entrada del diario" />
          <div className="zm-diario-pie">
            <small>{nueva.length} / {TOPE_ENTRADA}</small>
            <button type="submit" className="zm-btn" disabled={!nueva.trim()}>Anotar</button>
          </div>
        </form>
        {entradas.length ? (
          <ol className="zm-diario-lista">
            {entradas.map((e) => (
              <li key={e.id}>
                <div className="zm-diario-cab">
                  <time dateTime={e.fecha}>{fechaTexto(e.fecha)}</time>
                  <span>
                    <button type="button" className="zm-diario-link" onClick={() => { setBorrar(''); setEditando(editando?.id === e.id ? null : { id: e.id, texto: e.texto }); }}>{editando?.id === e.id ? 'Cancelar' : 'Editar'}</button>
                    <button type="button" className={`zm-diario-link${borrar === e.id ? ' is-peligro' : ''}`} onClick={() => { if (borrar !== e.id) { setBorrar(e.id); return; } setBorrar(''); onCambio({ diario: entradas.filter((x) => x.id !== e.id) }); }}>
                      {borrar === e.id ? '¿Borrar? Toca otra vez' : 'Borrar'}
                    </button>
                  </span>
                </div>
                {editando?.id === e.id ? (
                  <form className="zm-diario-nueva" onSubmit={(ev) => { ev.preventDefault(); guardarEdicion(); }}>
                    <textarea rows={4} value={editando.texto} maxLength={TOPE_ENTRADA} onChange={(ev) => setEditando({ ...editando, texto: ev.target.value })} aria-label="Editar la entrada" />
                    <div className="zm-diario-pie"><small>{editando.texto.length} / {TOPE_ENTRADA}</small><button type="submit" className="zm-btn">Guardar</button></div>
                  </form>
                ) : String(e.texto).split(/\n{2,}/).map((p, i) => <p key={i} className="zm-diario-parrafo">{p}</p>)}
              </li>
            ))}
          </ol>
        ) : <p className="zm-small">Aún no hay entradas. Anota lo importante de cada partida para no olvidarlo.</p>}
      </div>
    </section>
  );
}

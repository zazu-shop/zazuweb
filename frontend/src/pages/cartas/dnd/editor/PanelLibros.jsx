// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\PanelLibros.jsx
// «Libros de esta partida»: el PHB 2024 siempre; el jugador marca los demás que usa su mesa.
// Lo de otros libros no se borra: queda marcado como «fuera de tus libros». Aquí también se importa a la biblioteca.
import { useState } from 'react';
import { LIBROS, libroDe, libroParaMarcar, librosDelModo } from '../datos/ligaT3';
import { tipoDe } from '../reglas/bibliotecaTipos';
import { lazy, Suspense } from 'react';
import { importarSeguro } from '../../comun/cargaSegura';

const ImportarBiblioteca = lazy(importarSeguro(() => import('../biblioteca/ImportarBiblioteca')));
import { listarBiblioteca, obtenerDeBiblioteca } from '../../../../lib/cartasService';

// Todo lo que este personaje trae de la biblioteca del club (clase, especie, subclase, trasfondo, cartas, conjuros)
const vinculados = (ch) => [ch.clasePropia, ch.especiePropia, ch.customSubclass, ch.customBg, ...(ch.customCards || []), ...(ch.customSpells || [])].filter((x) => x?.bib?.id);

// Trae las versiones nuevas del club de todo lo vinculado (reemplaza la copia del personaje)
async function buscarActualizaciones(ch) {
  const lista = (await listarBiblioteca(null)) || [];
  const ver = new Map(lista.map((x) => [x.id, x.version]));
  const nueva = (def) => !!def?.bib?.id && (ver.get(def.bib.id) || 0) > (Number(def.bib.version) || 0);
  const traer = async (def) => { const item = await obtenerDeBiblioteca(def.bib.id); return item ? tipoDe(item.tipo, item.para_clase).importar(item) : null; };
  const patch = {}; const nombres = [];
  for (const k of ['clasePropia', 'especiePropia', 'customSubclass']) {
    if (!nueva(ch[k])) continue;
    const n = await traer(ch[k]);
    if (n) { patch[k] = n; nombres.push(n.name); }
  }
  if (!ch.backgroundId && nueva(ch.customBg)) {
    const n = await traer(ch.customBg);
    if (n) {
      // La dote de origen elegida se mantiene; cambian características, habilidades, herramienta y página
      patch.customBg = { ...ch.customBg, abilities: [0, 1, 2].map((i) => n.abilities?.[i] || ''), skills: [0, 1].map((i) => n.skills?.[i] || ''), tool: n.tool || '', libro: n.libro || '', ...(n.pagina ? { pagina: n.pagina } : {}), bib: n.bib };
      patch.customBackground = n.name; nombres.push(n.name);
    }
  }
  for (const k of ['customCards', 'customSpells']) {
    const l = ch[k] || [];
    if (!l.some(nueva)) continue;
    patch[k] = await Promise.all(l.map(async (c) => { if (!nueva(c)) return c; const n = await traer(c); if (!n) return c; nombres.push(n.name); return { ...c, ...n, id: c.id }; }));
  }
  return { patch, nombres };
}

const DONDE = { clase: 'clase', especie: 'especie', subclase: 'subclase', trasfondo: 'trasfondo', carta: 'carta', conjuro: 'conjuro' };

export default function PanelLibros({ ch, d, update, userId, esAdmin = false }) {
  const activos = d.libros;
  const liga = !!ch.liga?.activa;
  const cambiar = (id) => update(() => {
    const actual = [...activos].filter((x) => x !== 'phb');
    return { libros: actual.includes(id) ? actual.filter((x) => x !== id) : [...actual, id] };
  });
  const [estadoAct, setEstadoAct] = useState('');
  const conVinculo = userId && vinculados(ch).length > 0;
  const actualizar = async () => {
    setEstadoAct('Buscando versiones nuevas en el club…');
    try {
      const { patch, nombres } = await buscarActualizaciones(ch);
      if (!nombres.length) { setEstadoAct('Todo lo que usa este personaje ya está en la última versión del club.'); return; }
      update(() => patch);
      setEstadoAct(`Actualizado a la última versión del club: ${nombres.join(', ')}.`);
    } catch (e) {
      setEstadoAct(`No se pudo revisar la biblioteca: ${e.message || e}`);
    }
  };
  const fuera = d.fueraDeLibros || [];
  const librosFuera = [...new Set(fuera.map((x) => libroParaMarcar(x.libro)).filter(Boolean))];
  return (
    <div className="zc-box">
      <h4>Libros de esta partida <small className="zc-muted zlb-cuenta">· {librosDelModo(ch).filter((l) => activos.has(l.id)).length} de {librosDelModo(ch).length} marcados</small></h4>
      <p className="zc-hint">Lo cargado de base es del <b>Player's Handbook 2024</b>. La biblioteca del club muestra solo lo de los libros marcados, y lo que venga de otro se marca para que el DM lo vea.</p>
      {liga
        ? <p className="zc-hint">Con las reglas de la <b>Liga</b> marca solo lo que permite la mesa; los libros de 2014 no se ofrecen.</p>
        : <p className="zc-hint">En <b>D&amp;D 2024</b> libre vale todo: {Array.isArray(ch.libros) ? 'desmarca lo que tu mesa no use o vuelve a marcarlo todo.' : 'vienen todos los libros marcados. Desmarca los que tu mesa no use.'}</p>}
      <div className="zlb-chips" role="group" aria-label="Libros de esta partida">
        {librosDelModo(ch).map((l) => (
          <button key={l.id} type="button" className={`zlb-chip ${activos.has(l.id) ? 'is-on' : ''}`} aria-pressed={activos.has(l.id)}
            disabled={l.id === 'phb'} title={l.id === 'phb' ? 'Siempre activo' : ''} onClick={() => cambiar(l.id)}>
            {l.abrev && <b>{l.abrev}</b>}{l.name}
          </button>
        ))}
      </div>
      {!liga && Array.isArray(ch.libros) && activos.size < LIBROS.length && (
        <div className="zcp-acc"><button type="button" className="zc-btn" onClick={() => update(() => ({ libros: null }))}>Marcar todos los libros</button></div>
      )}
      {liga && !Array.isArray(ch.libros) && activos.size > 1 && <p className="zc-hint">Marcados según lo que este personaje ya usa.</p>}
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
      {userId && (
        <div className="zb-panel">
          <p className="zl-sub">Actualizar desde el club</p>
          {conVinculo ? (
            <>
              <p className="zc-hint">Este personaje usa {vinculados(ch).length === 1 ? 'una cosa' : `${vinculados(ch).length} cosas`} de la biblioteca del club. Si alguien las mejoró (textos, pies, efectos…), aquí las traes todas de una vez. Reemplaza la copia del personaje: si le habías cambiado algo a mano, se pierde.</p>
              <div className="zcp-acc"><button type="button" className="zc-btn zc-btn-gold" onClick={actualizar}>Traer versiones nuevas</button></div>
              {estadoAct && <p className="zc-hint" role="status">{estadoAct}</p>}
            </>
          ) : (
            <p className="zc-hint">Este personaje todavía no usa nada de la biblioteca del club (solo cosas de los libros base o hechas a mano), así que no hay nada que actualizar. Cuando elijas una especie, clase, subclase, trasfondo, dote o conjuro del club, aquí aparece el botón «Traer versiones nuevas».</p>
          )}
        </div>
      )}
      {/* Cargar un libro entero por .json es tarea de administración: los jugadores no lo ven */}
      {esAdmin && <Suspense fallback={null}><ImportarBiblioteca userId={userId} /></Suspense>}
    </div>
  );
}
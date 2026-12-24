// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\admin\MazoDefinitivo.jsx
// «Deck definitivo» (solo administradores): todas las cartas que arma la página en una lista para revisarlas,
// con filtros por tipo, clase y problemas (sin texto, pies vacíos, marcadores sin llenar, sin detalle).
// Lo del club se trae solo si se pide (para no gastar tráfico de la base).
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Carta from '../../comun/componentes/Carta';
import { recetasBase, recetasClub, cartasDe, problemasDe } from '../reglas/mazoCompleto';
import { detalleDe, detalleDeCarta } from '../datos/detalles';
import { CLASSES } from '../datos/dndData';
import { listarBibliotecaConDatos } from '../../../../lib/cartasService';

const POR_PAGINA = 36;
const TIPOS = [['', 'Todo'], ['class', 'Rasgos de clase'], ['subclass', 'Subclases'], ['species', 'Especies'], ['feat', 'Dotes'], ['background', 'Trasfondos'], ['spell', 'Conjuros'], ['weapon', 'Armas'], ['club', 'Del club']];
const PROBLEMAS = [['', 'Todas'], ['algo', 'Con algún problema'], ['sin detalle', 'Sin detalle'], ['sin texto', 'Sin texto'], ['pies vacíos', 'Pies vacíos'], ['marcador sin llenar', 'Marcador sin llenar']];
const n_ = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/<[^>]+>/g, ' ').toLowerCase();

export default function MazoDefinitivo({ onCerrar }) {
  const [club, setClub] = useState(null); // null: sin traer · 'cargando' · { tipo: [items] }
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [tipo, setTipo] = useState('');
  const [clase, setClase] = useState('');
  const [problema, setProblema] = useState('');
  const [pagina, setPagina] = useState(0);
  const [verDet, setVerDet] = useState(null);

  const cartas = useMemo(() => {
    const recetas = [...recetasBase(), ...(club && club !== 'cargando' ? recetasClub(club) : [])];
    return cartasDe(recetas).map((c) => ({ ...c, det: detalleDe(c, [c.claseId]), problemas: problemasDe(c, !!detalleDe(c, [c.claseId])) }));
  }, [club]);

  const traerClub = async () => {
    setClub('cargando'); setError('');
    try {
      const tipos = ['especie', 'clase', 'subclase', 'dote', 'conjuro'];
      const res = await Promise.all(tipos.map((t) => listarBibliotecaConDatos(t).then((l) => l || []).catch(() => [])));
      setClub(Object.fromEntries(tipos.map((t, i) => [t, res[i]])));
    } catch (e) { setError(e.message || String(e)); setClub(null); }
  };

  const filtradas = cartas.filter((c) => {
    if (tipo === 'club' ? c.origen !== 'club' : tipo && c.kind !== tipo) return false;
    if (clase && c.claseId !== clase) return false;
    if (problema === 'algo' ? !c.problemas.length : problema && !c.problemas.includes(problema)) return false;
    if (q && !n_(`${c.name} ${c.en || ''} ${c.desc} ${c.tag || ''}`).includes(n_(q))) return false;
    return true;
  });
  useEffect(() => { setPagina(0); }, [q, tipo, clase, problema, club]);
  const paginas = Math.max(1, Math.ceil(filtradas.length / POR_PAGINA));
  const vista = filtradas.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA);
  const cuenta = (p) => cartas.filter((c) => c.problemas.includes(p)).length;
  const detalle = verDet ? (verDet.det || detalleDeCarta(verDet)) : null;

  return createPortal(
    <div className="zm-overlay zmd" role="dialog" aria-label="Deck definitivo">
      <header className="zmd-cab">
        <div>
          <p className="eyebrow">Solo administradores</p>
          <h2>Deck definitivo <small>{cartas.length} cartas · {filtradas.length} con estos filtros</small></h2>
        </div>
        <button className="zc-btn" onClick={onCerrar}>Cerrar</button>
      </header>
      <div className="zmd-filtros">
        <input className="zmd-q" placeholder="Buscar por nombre o texto" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={tipo} onChange={(e) => setTipo(e.target.value)} aria-label="Tipo">{TIPOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
        <select value={clase} onChange={(e) => setClase(e.target.value)} aria-label="Clase">
          <option value="">Todas las clases</option>
          {Object.entries(CLASSES).filter(([id]) => id !== 'propia').map(([id, c]) => <option key={id} value={id}>{c.name}</option>)}
        </select>
        <select value={problema} onChange={(e) => setProblema(e.target.value)} aria-label="Problemas">{PROBLEMAS.map(([v, t]) => <option key={v} value={v}>{t}{v && v !== 'algo' ? ` (${cuenta(v)})` : ''}</option>)}</select>
        {club === null && <button className="zc-btn zc-btn-gold" onClick={traerClub}>Incluir lo del club</button>}
        {club === 'cargando' && <span className="zc-muted">Trayendo la biblioteca…</span>}
        {club && club !== 'cargando' && <span className="zc-muted">Con lo del club ({Object.values(club).reduce((t, l) => t + l.length, 0)} entradas)</span>}
      </div>
      {error && <p className="zb-aviso">No se pudo traer la biblioteca: {error}</p>}
      <div className="zc-deck zmd-deck">
        {vista.map((c) => (
          <div key={c.uid} className="zc-cut zmd-cut">
            <Carta card={c} art={null} onClick={() => setVerDet(c)} />
            <div className="zmd-pie">
              <small>{c.origen}{c.libroOrigen && c.libroOrigen !== 'phb' ? ` · ${c.libroOrigen}` : ''}{c.claseId && ['class', 'subclass'].includes(c.kind) ? ` · ${CLASSES[c.claseId]?.name || c.claseId}` : ''}</small>
              {c.problemas.map((p) => <span key={p} className="zmd-prob">{p}</span>)}
            </div>
          </div>
        ))}
      </div>
      {!vista.length && <p className="zc-hint">Ninguna carta con estos filtros.</p>}
      <nav className="zmd-pags">
        <button className="zc-btn" disabled={pagina === 0} onClick={() => setPagina(pagina - 1)}>← Anterior</button>
        <span>Página {pagina + 1} de {paginas}</span>
        <button className="zc-btn" disabled={pagina >= paginas - 1} onClick={() => setPagina(pagina + 1)}>Siguiente →</button>
      </nav>
      {verDet && (
        <div className="zm-sheet-back" onClick={(e) => e.target === e.currentTarget && setVerDet(null)}>
          <section className="zm-sheet zm-detalle" role="dialog" aria-label={`Detalle de ${verDet.name}`}>
            <p className="eyebrow">{verDet.det ? `Detalle · ${verDet.det.fuente || ''}` : 'Sin detalle propio (se muestra el texto de la carta)'}</p>
            <h2>{verDet.name}</h2>
            {detalle && <div className="zm-detalle-texto" dangerouslySetInnerHTML={{ __html: detalle.texto }} />}
            <p className="zm-small">Clave: <code>{verDet.key}</code>{verDet.problemas.length ? ` · ${verDet.problemas.join(', ')}` : ''}</p>
            <button className="zm-cast" onClick={() => setVerDet(null)}>Cerrar</button>
          </section>
        </div>
      )}
    </div>,
    document.body,
  );
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\GaleriaPregenerados.jsx
// Galería de personajes pregenerados: filtros por estilo de juego, nivel (3 o Rookie 1) y, para los
// administradores, el arte de cada uno (carta completa y retrato) que ven todos los jugadores.
// Se carga aparte (lazy) solo cuando se abre.
import { useEffect, useMemo, useState } from 'react';
import { PREGENERADOS, ESTILOS, crearDesdePregenerado, aptoLiga } from '../datos/pregenerados';
import { CLASSES, SPECIES } from '../datos/dndData';
import { SELLO_CLASE } from '../../comun/componentes/Carta';
import EditorArte from '../../comun/componentes/EditorArte';
import { FORMATOS, MAX_MB, leerParaEditar } from '../../comun/imagenes';
import { supabase } from '../../../../lib/supabaseClient';
import { listarArtePregenerados, guardarArtePregenerado } from '../../../../lib/cartasService';


export default function GaleriaPregenerados({ ligaOn = false, mesaRookie = false, esAdmin = false, onElegir, onCerrar }) {
  const [filtros, setFiltros] = useState([]);
  const [nivel, setNivel] = useState(mesaRookie ? 1 : 3);
  const [arte, setArte] = useState({});
  const [aviso, setAviso] = useState('');
  const [encuadre, setEncuadre] = useState(null); // { id, clave, src, alto }
  const [subiendo, setSubiendo] = useState('');

  useEffect(() => {
    if (!supabase) return;
    listarArtePregenerados().then(setArte).catch(() => { /* sin tabla aún: se ven sin arte */ });
  }, []);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && !encuadre && onCerrar();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [encuadre, onCerrar]);

  // Datos de cada carta: especie, clase y subclase con sus nombres
  const lista = useMemo(() => PREGENERADOS.map((p) => {
    const ch = p.personaje();
    const cl = CLASSES[ch.classId];
    const sp = SPECIES[ch.speciesId];
    const sub = (cl?.subclasses || []).find((s) => s.id === ch.subclassId);
    const lin = sp?.lineages?.[ch.lineage];
    return { p, ch, clase: cl?.name || '', especie: `${sp?.name || ''}${lin ? ` (${lin.name.replace(/\s*\(.*\)$/, '').replace(/:.*$/, '').replace(new RegExp(`^${sp?.name || ''}\\s*`, 'i'), '').trim()})` : ''}`, sub: sub?.name || '', sello: SELLO_CLASE[ch.classId] || SELLO_CLASE.propia };
  }), []);
  const visibles = lista.filter((x) => !filtros.length || filtros.some((f) => x.p.estilos.includes(f)));
  const cuantos = (id) => lista.filter((x) => x.p.estilos.includes(id)).length;
  const alternar = (id) => setFiltros((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));

  const elegir = (x) => {
    const ch = crearDesdePregenerado({ ...x.p, arte: arte[x.p.id] }, { nivel, liga: ligaOn ? { mesa: nivel === 1 ? 'rookies' : 'regular' } : null });
    onElegir(ch, x.ch.name);
  };

  // Administradores: subir la carta completa o el retrato (se recorta con el mismo editor de «Mis mazos»)
  const abrirArchivo = (id, clave) => {
    const inp = document.createElement('input');
    inp.type = 'file'; inp.accept = FORMATOS.join(',');
    inp.onchange = async () => {
      const file = inp.files?.[0];
      if (!file) return;
      if (!FORMATOS.includes(file.type)) { setAviso('Formato no admitido. Usa JPG, PNG, WebP, GIF o AVIF.'); return; }
      if (file.size > MAX_MB * 1024 * 1024) { setAviso(`La imagen pesa más de ${MAX_MB} MB.`); return; }
      try {
        const src = await leerParaEditar(file);
        setEncuadre({ id, clave, src, alto: clave === 'full_hero' ? 896 : 320, titulo: clave === 'full_hero' ? 'Carta completa del pregenerado' : 'Retrato del pregenerado' });
      } catch { setAviso('No se pudo leer esa imagen.'); }
    };
    inp.click();
  };
  const guardarArte = async (id, clave, dataUrl) => {
    setEncuadre(null);
    setSubiendo(`${id}:${clave}`); setAviso('');
    try {
      const nuevo = await guardarArtePregenerado(id, clave, dataUrl, arte[id] || {});
      setArte((a) => ({ ...a, [id]: nuevo }));
      setAviso(dataUrl ? 'Imagen guardada: ya la ven todos los jugadores.' : 'Imagen quitada.');
    } catch (e) {
      // Se muestra el detalle de Supabase para saber qué paso falló (la imagen o el registro)
      const pista = /row-level|permission|policy/i.test(e.message) ? ' · Revisa que corriste la versión 2 de migrations_pregenerados.sql y que tu cuenta está en la tabla admins.'
        : /relation|does not exist/i.test(e.message) ? ' · Falta crear la tabla: corre migrations_pregenerados.sql.' : '';
      setAviso(`No se pudo guardar. ${e.message}${pista}`);
    } finally { setSubiendo(''); }
  };

  return (
    <div className="zc-modal zpg no-print" role="dialog" aria-modal="true" aria-label="Personajes pregenerados" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="zc-modal-box zpg-caja">
        <header className="zpg-cab">
          <div>
            <p className="zpg-kicker">Taller de cartas</p>
            <h4>Pregenerados</h4>
            <p className="zc-hint">Elige uno y se crea una copia tuya, lista para jugar: puedes cambiarla y guardarla como tu personaje. Todos siguen las reglas de la casa: compra de 27 puntos, solo el PHB y nada de lo vetado en la Liga; para otra mesa se editan fácil.</p>
          </div>
          <button className="zpg-cerrar" onClick={onCerrar} aria-label="Cerrar">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>

        <div className="zpg-barra">
          <div className="zlb-chips zpg-chips" role="group" aria-label="Estilo de juego">
            <button type="button" className={`zlb-chip ${!filtros.length ? 'is-on' : ''}`} aria-pressed={!filtros.length} onClick={() => setFiltros([])}>Todos <small>{lista.length}</small></button>
            {ESTILOS.map((e) => (
              <button key={e.id} type="button" className={`zlb-chip ${filtros.includes(e.id) ? 'is-on' : ''}`} aria-pressed={filtros.includes(e.id)} onClick={() => alternar(e.id)}>
                {e.nombre} <small>{cuantos(e.id)}</small>
              </button>
            ))}
          </div>
          <div className="zpg-nivel" role="radiogroup" aria-label="Nivel">
            <button role="radio" aria-checked={nivel === 3} className={nivel === 3 ? 'is-on' : ''} onClick={() => setNivel(3)}>Nivel 3</button>
            <button role="radio" aria-checked={nivel === 1} className={nivel === 1 ? 'is-on' : ''} onClick={() => setNivel(1)}>Nivel 1 · Rookie</button>
          </div>
        </div>
        {aviso && <p className="zc-hint zpg-aviso" role="status">{aviso}</p>}

        <ul className="zpg-lista">
          {visibles.map((x) => {
            const a = arte[x.p.id] || {};
            const img = a.full_hero || a.hero;
            return (
              <li key={x.p.id} className="zpg-carta" style={{ '--sello': x.sello[1] }}>
                <div className={`zpg-arte ${img ? 'con-imagen' : ''}`}>
                  {img ? <img src={img} alt="" loading="lazy" decoding="async" /> : (
                    <span className="zpg-sello" aria-hidden="true"><b>{x.sello[0]}</b><small>{x.clase}</small></span>
                  )}
                  <span className="zpg-dif">{x.p.dificultad}</span>
                  {ligaOn && aptoLiga(x.p) && <span className="zpg-liga" title="Cumple las reglas de la Liga">Liga</span>}
                </div>
                <div className="zpg-txt">
                  <h5>{x.ch.name}</h5>
                  <p className="zpg-linea">{x.especie} · {x.clase}{x.sub ? <small> · {x.sub}</small> : null}</p>
                  <p className="zpg-resumen">{x.p.resumen}</p>
                  <div className="zpg-estilos">{x.p.estilos.map((e) => <span key={e}>{ESTILOS.find((y) => y.id === e)?.nombre}</span>)}</div>
                  <button className="zc-btn zc-btn-gold zpg-elegir" onClick={() => elegir(x)}>Jugar con {x.ch.name.split(' ')[0]}</button>
                  {esAdmin && (
                    <div className="zpg-admin">
                      <span>Admin · arte</span>
                      {['full_hero', 'hero'].map((clave) => (
                        <span key={clave} className="zpg-admin-par">
                          <button className="zc-link" disabled={!!subiendo} onClick={() => abrirArchivo(x.p.id, clave)}>
                            {subiendo === `${x.p.id}:${clave}` ? 'Subiendo…' : `${a[clave] ? 'Cambiar' : 'Subir'} ${clave === 'full_hero' ? 'carta completa' : 'retrato'}`}
                          </button>
                          {a[clave] && <button className="zc-link zpg-quitar" disabled={!!subiendo} onClick={() => guardarArte(x.p.id, clave, null)} aria-label={`Quitar ${clave === 'full_hero' ? 'carta completa' : 'retrato'}`}>quitar</button>}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
          {!visibles.length && <li className="zc-hint">Ninguno con esa combinación.</li>}
        </ul>
      </div>
      {encuadre && (
        <EditorArte src={encuadre.src} titulo={encuadre.titulo} alto={encuadre.alto}
          onCancelar={() => setEncuadre(null)}
          onGuardar={(url) => guardarArte(encuadre.id, encuadre.clave, url)} />
      )}
    </div>
  );
}
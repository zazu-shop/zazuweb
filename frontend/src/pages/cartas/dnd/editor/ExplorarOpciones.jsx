// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\ExplorarOpciones.jsx
// «¿Qué da?»: una ventana para ver qué beneficio trae cada especie (con sus linajes), clase, subclase, trasfondo o
// dote antes de elegirla. Arma un personaje de prueba con esa opción y muestra las cartas que saldrían, con su
// detalle (texto del SRD o nuestro resumen) y el nivel en que llega cada una. Desde aquí también se puede elegir.
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { newCharacter, buildDeck } from '../reglas/dndCalc';
import { SPECIES, CLASSES, BACKGROUNDS } from '../datos/dndData';
import { FEATS, ORIGIN_FEATS } from '../datos/dndDotes';
import { detalleDe } from '../datos/detalles';
import { obtenerDeBiblioteca } from '../../../../lib/cartasService';

// Lo traído de la biblioteca del club se guarda mientras la página esté abierta (no se pide dos veces)
const cacheClub = new Map();
const traerClub = (id) => {
  if (!cacheClub.has(id)) cacheClub.set(id, obtenerDeBiblioteca(id).catch((e) => { cacheClub.delete(id); throw e; }));
  return cacheClub.get(id);
};

const n_ = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const TITULOS = { especie: 'Especies', clase: 'Clases', subclase: 'Subclases', trasfondo: 'Trasfondos', dote: 'Dotes' };
const NIVEL = (c) => Number((String(c.tag || '').match(/Nv (\d+)/) || [])[1]) || 1;

// Las opciones de cada tipo: [id, nombre, resumen corto]
function opcionesDe(tipo, ch) {
  if (tipo === 'especie') return Object.entries(SPECIES).filter(([id]) => id !== 'propia').map(([id, s]) => [id, s.name, `${s.size} · ${s.speed} pies${s.darkvision ? ` · visión ${s.darkvision}` : ''}`]);
  if (tipo === 'clase') return Object.entries(CLASSES).filter(([id]) => id !== 'propia').map(([id, c]) => [id, c.name, [c.hitDie ? `d${c.hitDie}` : '', c.saves ? `salv. ${c.saves.join(' y ')}` : '', c.caster ? 'lanza conjuros' : ''].filter(Boolean).join(' · ')]);
  if (tipo === 'subclase') return (CLASSES[ch.classId]?.subclasses || []).map((s) => [s.id, s.name, s.libro && s.libro !== 'phb' ? s.libro.toUpperCase() : '']);
  if (tipo === 'trasfondo') return Object.entries(BACKGROUNDS).map(([id, b]) => [id, b.name, (b.abilities || []).join(' · ')]);
  return [...ORIGIN_FEATS.map((f) => [f.id, f.name, 'De origen']), ...FEATS.filter((f) => !f.asi).map((f) => [f.id, f.name, f.type === 'epic' ? 'Épica' : 'General'])];
}

// Las cartas que da una opción (personaje de prueba): especie con un linaje, clase y subclase hasta nivel 20
function cartasDe(tipo, id, ch, lineage, club) {
  const base = { ...newCharacter(), level: 20, scoresAre: 'total', scores: { FUE: 14, DES: 14, CON: 14, INT: 14, SAB: 14, CAR: 14 }, libros: null };
  let pj; let filtro;
  if (club) {
    // Entrada de un libro del club: el personaje de prueba la lleva como «propia»
    const lv = tipo === 'especie' ? Math.max(1, Number(ch.level) || 1) : tipo === 'trasfondo' ? 1 : 20;
    pj = { ...base, level: lv, ...(tipo === 'subclase' ? { classId: ch.classId, clasePropia: ch.clasePropia } : {}), ...(tipo === 'dote' ? { classId: 'guerrero' } : {}), ...club };
    filtro = { especie: (c) => c.kind === 'species', clase: (c) => c.kind === 'class', subclase: (c) => c.kind === 'subclass', trasfondo: (c) => /^feat_|^bg_/.test(c.key || '') || c.trasfondo, dote: (c) => c.kind === 'custom' }[tipo];
  } else if (tipo === 'especie') { pj = { ...base, level: Math.max(1, Number(ch.level) || 1), speciesId: id, lineage }; filtro = (c) => c.kind === 'species'; }
  else if (tipo === 'clase') { pj = { ...base, classId: id, subclassId: '' }; filtro = (c) => c.kind === 'class'; }
  else if (tipo === 'subclase') { pj = { ...base, classId: ch.classId, subclassId: id }; filtro = (c) => c.kind === 'subclass'; }
  else if (tipo === 'trasfondo') { pj = { ...base, level: 1, backgroundId: id }; filtro = (c) => /^feat_|^bg_/.test(c.key || '') || c.trasfondo; }
  else {
    const origen = ORIGIN_FEATS.some((f) => f.id === id);
    pj = origen ? { ...base, level: 1, backgroundId: '', customBackground: 'Prueba', customBg: { abilities: ['FUE', 'DES', 'CON'], skills: ['', ''], tool: '', feat: id } } : { ...base, classId: 'guerrero', feats: { 4: { id } } };
    filtro = (c) => c.featId === id || c.key === `feat_${id}` || (c.key || '').endsWith(`_${id}`);
  }
  try {
    return buildDeck(pj).cards.filter(filtro).map((c) => ({ ...c, hidden: false })).sort((a, b) => NIVEL(a) - NIVEL(b));
  } catch { return []; }
}

// club: entradas de los libros del club de este tipo [{ id, nombre, libro (abreviatura) }]
// armarClub(tipo, item): lo que se le pone al personaje de prueba para esa entrada; onElegirClub(entrada)
export default function ExplorarOpciones({ tipo, ch, onElegir, onCerrar, club = [], armarClub = null, onElegirClub = null, actualClub = '' }) {
  const opciones = useMemo(() => [
    ...opcionesDe(tipo, ch),
    ...club.map((x) => [`bib:${x.id}`, x.nombre, x.libro ? `${x.libro} · del club` : 'Del club']),
  ], [tipo, ch.classId, club]);
  const falta = (k) => (ch.porElegir || []).includes(k); // personaje nuevo: aún no eligió especie o clase
  const actual = { especie: falta('especie') ? '' : ch.speciesId, clase: falta('clase') ? '' : ch.classId, subclase: ch.useCustomSubclass ? '' : ch.subclassId, trasfondo: ch.backgroundId }[tipo] || (actualClub ? `bib:${actualClub}` : '');
  const [sel, setSel] = useState(opciones.some((o) => o[0] === actual) ? actual : opciones[0]?.[0] || '');
  const [q, setQ] = useState('');
  const sp = tipo === 'especie' ? SPECIES[sel] : null;
  const linajes = sp ? (Array.isArray(sp.lineages) ? sp.lineages.map((l) => [l.id, l.name]) : Object.entries(sp.lineages || {}).map(([k, l]) => [k, l.name || k])) : [];
  const [linaje, setLinaje] = useState(tipo === 'especie' && sel === ch.speciesId ? ch.lineage || '' : '');
  const linajeUsado = linajes.some(([k]) => k === linaje) ? linaje : linajes[0]?.[0] || '';
  const esClub = sel.startsWith('bib:');
  // Lo del club se trae al elegirlo en la lista (solo entonces: cuida el tráfico)
  const [delClub, setDelClub] = useState({ id: '', patch: null, error: '' });
  useEffect(() => {
    if (!esClub || !armarClub) return undefined;
    let vivo = true;
    const id = sel.slice(4);
    setDelClub({ id, patch: null, error: '' });
    traerClub(id).then((item) => { if (vivo) setDelClub({ id, patch: item ? armarClub(tipo, item) : null, error: item ? '' : 'No está en la biblioteca.' }); })
      .catch(() => { if (vivo) setDelClub({ id, patch: null, error: 'No se pudo traer de la biblioteca. Prueba de nuevo.' }); });
    return () => { vivo = false; };
  }, [sel, esClub, tipo]); // eslint-disable-line react-hooks/exhaustive-deps
  const patchClub = esClub && delClub.id === sel.slice(4) ? delClub.patch : null;
  const cartas = useMemo(() => (!sel ? [] : esClub ? (patchClub ? cartasDe(tipo, sel, ch, '', patchClub) : []) : cartasDe(tipo, sel, ch, linajeUsado)),
    [tipo, sel, esClub, patchClub, linajeUsado, ch.classId, ch.level]); // eslint-disable-line react-hooks/exhaustive-deps
  const cargandoClub = esClub && !patchClub && !delClub.error;
  const bg = tipo === 'trasfondo' ? BACKGROUNDS[sel] : null;
  const lista = opciones.filter((o) => !q || n_(`${o[1]} ${o[2]}`).includes(n_(q)));
  const nombreSel = opciones.find((o) => o[0] === sel)?.[1] || '';

  return createPortal(
    <div className="zm-overlay zxo" role="dialog" aria-label={`Qué da cada ${tipo}`} onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <section className="zxo-panel">
        <header className="zxo-cab">
          <h2>{TITULOS[tipo]} <small>¿qué da cada una?</small></h2>
          <button className="zc-btn" onClick={onCerrar}>Cerrar</button>
        </header>
        <div className="zxo-cuerpo">
          <nav className="zxo-lista" aria-label={TITULOS[tipo]}>
            <input placeholder="Buscar" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" />
            {lista.map(([id, nombre, extra]) => (
              <button key={id} className={`${sel === id ? 'is-on' : ''}${actual === id ? ' is-tuya' : ''}`} onClick={() => { setSel(id); setLinaje(''); }}>
                <b>{nombre}</b>{extra ? <small>{extra}</small> : null}{actual === id ? <i>la tuya</i> : null}
              </button>
            ))}
          </nav>
          <div className="zxo-detalle">
            <h3>{nombreSel}</h3>
            {sp && <p className="zc-hint">{sp.size} · {sp.speed} pies{sp.darkvision ? ` · visión en la oscuridad ${sp.darkvision} pies` : ''}{sp.creatureType ? ` · ${sp.creatureType}` : ''}</p>}
            {linajes.length > 0 && (
              <label className="zc-field"><span>Linaje</span>
                <select value={linajeUsado} onChange={(e) => setLinaje(e.target.value)}>{linajes.map(([k, nm]) => <option key={k} value={k}>{nm}</option>)}</select>
              </label>
            )}
            {bg && (
              <p className="zc-hint"><b>Mejoras:</b> {bg.abilities.join(', ')} (+2/+1 o +1 a las tres) · <b>Habilidades:</b> {bg.skills.join(', ')} · <b>Herramienta:</b> {bg.tool}</p>
            )}
            {tipo === 'clase' && <p className="zc-hint">Rasgos de la clase del nivel 1 al 20 (la subclase se elige en nivel 3 y suma los suyos).</p>}
            {esClub && <p className="zc-hint">De un libro del club{opciones.find((o) => o[0] === sel)?.[2]?.includes(' · ') ? ` (${opciones.find((o) => o[0] === sel)[2].split(' · ')[0]})` : ''}. Los rasgos son los que cargó el club en la biblioteca.</p>}
            {cargandoClub && <p className="zc-hint">Trayendo de la biblioteca…</p>}
            {esClub && delClub.error && <p className="zc-hint">{delClub.error}</p>}
            {!cartas.length && !cargandoClub && !(esClub && delClub.error) && <p className="zc-hint">No hay rasgos que mostrar.</p>}
            {cartas.map((c) => {
              const det = detalleDe(c, [c.clase || (tipo === 'clase' ? sel : ch.classId)]);
              return (
                <article key={c.key} className="zxo-carta">
                  <h4>{c.name}{(tipo === 'clase' || tipo === 'subclase') ? <small>nivel {NIVEL(c)}</small> : null}{c.cost && c.cost !== 'Pasiva' ? <small>{c.cost === '1A' ? 'Acción' : c.cost === 'BA' ? 'Acción adicional' : c.cost === '1R' ? 'Reacción' : c.cost}</small> : null}</h4>
                  <div className="zm-detalle-texto" dangerouslySetInnerHTML={{ __html: det?.texto || c.desc || '' }} />
                </article>
              );
            })}
            {sel && sel !== actual && (esClub ? onElegirClub : onElegir) && (
              <div className="zxo-pie"><button className="zc-btn zc-btn-gold" onClick={() => {
                if (esClub) onElegirClub(club.find((x) => `bib:${x.id}` === sel)); else onElegir(sel, linajeUsado);
                onCerrar();
              }}>Elegir {nombreSel}</button></div>
            )}
          </div>
        </div>
      </section>
    </div>,
    document.body,
  );
}
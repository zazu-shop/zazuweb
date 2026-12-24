// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\ContenidoPropio.jsx
// Contenido de libros que no están cargados en el generador:
//  · BonosOtrasFuentes: +/− a características, CA, velocidad, iniciativa y PG por nivel (sí cambian los cálculos).
//  · ConjurosPropios: conjuros escritos por el jugador, con su carta, su tirada y su concentración.
import { useContext, useEffect, useMemo, useState } from 'react';
import { libroDe, libroEn, opcionesLibro, prohibidoLiga } from '../datos/ligaT3';
import { TIPO_CONJURO } from '../reglas/bibliotecaTipos';
import { ESCUELAS } from '../reglas/dndEfectos';
import EditorAlLanzar from './EditorAlLanzar';
import { limpiarAlLanzar } from '../reglas/alLanzar';
import { claveNombre } from '../reglas/bibliotecaDiff';
import { BuscarEnClub, ClubDeItem, LibrosCtx } from '../biblioteca/BibliotecaDnd';
import { listarBibliotecaConDatos } from '../../../../lib/cartasService';

// Conjuros del club de los libros marcados (con sus datos), guardados 1 minuto
let cacheConjurosClub = null;
function useConjurosClub(activo) {
  const [lista, setLista] = useState(() => cacheConjurosClub?.lista || []);
  const [cargando, setCargando] = useState(false);
  useEffect(() => {
    if (!activo) return undefined;
    if (cacheConjurosClub && Date.now() - cacheConjurosClub.t < 60000) { setLista(cacheConjurosClub.lista); return undefined; }
    let vivo = true;
    setCargando(true);
    listarBibliotecaConDatos('conjuro').then((l) => { cacheConjurosClub = { t: Date.now(), lista: l || [] }; if (vivo) setLista(l || []); })
      .catch(() => {}).finally(() => { if (vivo) setCargando(false); });
    return () => { vivo = false; };
  }, [activo]);
  return { lista: activo ? lista : [], cargando };
}

const ABS = [['FUE', 'Fuerza'], ['DES', 'Destreza'], ['CON', 'Constitución'], ['INT', 'Inteligencia'], ['SAB', 'Sabiduría'], ['CAR', 'Carisma']];
const OTROS = [['ca', 'CA'], ['vel', 'Velocidad (pies)'], ['init', 'Iniciativa'], ['pgNivel', 'PG por nivel']];
const fmt = (n) => (n > 0 ? `+${n}` : `${n}`);

function Paso({ label, valor, set, paso = 1, min = -10, max = 10 }) {
  const v = Number(valor) || 0;
  return (
    <div className={`zp-paso ${v ? 'is-on' : ''}`}>
      <span>{label}</span>
      <div className="zc-stepper">
        <button type="button" onClick={() => set(Math.max(min, v - paso))} aria-label={`Bajar ${label}`}>−</button>
        <b>{v ? fmt(v) : '0'}</b>
        <button type="button" onClick={() => set(Math.min(max, v + paso))} aria-label={`Subir ${label}`}>+</button>
      </div>
    </div>
  );
}

export function BonosOtrasFuentes({ ch, d, update }) {
  const b = ch.bonos || {};
  const set = (k, v) => update({ bonos: { ...b, [k]: v } });
  const activos = [...ABS, ...OTROS].filter(([k]) => Number(b[k]));
  return (
    <details className="zc-box zp-bonos" open={activos.length > 0 || undefined}>
      <summary>
        <b>Bonos de otras fuentes</b>
        <small>{activos.length ? activos.map(([k, n]) => `${k === 'vel' || k === 'ca' || k === 'init' || k === 'pgNivel' ? n.split(' ')[0] : k} ${fmt(Number(b[k]))}`).join(' · ') : 'Dotes u objetos de libros que no están cargados'}</small>
      </summary>
      <p className="zc-hint">Se suman a los cálculos de todo el mazo (sin tope de 20). Úsalo solo para lo que el generador no calcula solo; si el rasgo ya existe aquí, no lo repitas.</p>
      <label className="zc-field"><span>¿De dónde viene? (se ve en el desglose)</span>
        <input value={b.fuente || ''} maxLength={60} placeholder="Ej. dote Spellfire Spark (Heroes of Faerún)" onChange={(e) => set('fuente', e.target.value)} />
      </label>
      <div className="zp-grilla">
        {ABS.map(([k, n]) => <Paso key={k} label={n} valor={b[k]} set={(v) => set(k, v)} min={-6} max={6} />)}
      </div>
      <div className="zp-grilla">
        {OTROS.map(([k, n]) => <Paso key={k} label={n} valor={b[k]} set={(v) => set(k, v)} paso={k === 'vel' ? 5 : 1} min={k === 'vel' ? -30 : -5} max={k === 'vel' ? 60 : 10} />)}
      </div>
      {activos.length > 0 && (
        <p className="zc-hint">Resultado: CA <b>{d.ac}</b> · Velocidad <b>{d.speed}</b> · Iniciativa <b>{fmt(d.initiative)}</b> · PG <b>{d.hp}</b>.{' '}
          <button className="zc-link" onClick={() => update({ bonos: { fuente: b.fuente || '' } })}>Poner todo en 0</button>
        </p>
      )}
    </details>
  );
}

const VACIO = { name: '', lvl: 1, t: '1A', r: '60 pies', dur: 'Instantáneo', conc: false, ritual: false, tipo: 'ataque', salva: 'DES', dmg: '', tipoDano: '', desc: '', libro: '' };

export function ConjurosPropios({ ch, d, update, ligaOn, userId, setMsg }) {
  const lista = ch.customSpells || [];
  const [draft, setDraft] = useState(null);
  const set = (patch) => setDraft((x) => ({ ...x, ...patch }));
  const guardar = () => {
    if (!draft?.name?.trim()) return;
    const al = limpiarAlLanzar(draft.alLanzar);
    const listo = { ...draft, alLanzar: al || undefined };
    if (!al) delete listo.alLanzar;
    update((c) => {
      const l = c.customSpells || [];
      return { customSpells: l.some((x) => x.id === listo.id) ? l.map((x) => (x.id === listo.id ? listo : x)) : [...l, listo] };
    });
    setDraft(null);
  };
  // Conjuro que llega de la biblioteca (o que se acaba de publicar): reemplaza al suyo o se agrega
  const guardarClub = (n) => update((c) => {
    const l = c.customSpells || [];
    const i = l.findIndex((x) => (n.id && x.id === n.id) || (n.bib && x.bib?.id === n.bib.id));
    const conj = { ...n, id: i >= 0 ? l[i].id : n.id || `cs${Date.now()}` };
    return { customSpells: i >= 0 ? l.map((x, j) => (j === i ? conj : x)) : [...l, conj] };
  });
  const aviso = draft && ligaOn ? prohibidoLiga(draft, 'conjuro') : '';

  // Conjuros de los libros marcados que tiene la lista de tu clase (y que ya puedes lanzar)
  const ctx = useContext(LibrosCtx);
  const otrosLibros = !!ctx?.otros;
  const [abierto, setAbierto] = useState(false);
  const [filtro, setFiltro] = useState('');
  const { lista: club, cargando } = useConjurosClub(!!userId && otrosLibros);
  const misClases = useMemo(() => {
    const cl = d.multi ? d.clasesMc.map((x) => x.classId) : [ch.classId];
    return new Set(cl.map((c) => (c === 'propia' ? claveNombre(ch.clasePropia?.name || '') : c)).filter(Boolean));
  }, [d.multi, d.clasesMc, ch.classId, ch.clasePropia?.name]);
  const yaTengo = (x) => lista.some((s) => s.bib?.id === x.id || claveNombre(s.name) === claveNombre(x.nombre));
  const deMisLibros = club.filter((x) => x.libro && d.libros && libroEn(x.libro, d.libros) && !yaTengo(x))
    .filter((x) => { const cls = x.datos?.clases; return !Array.isArray(cls) || !cls.length || cls.some((c) => misClases.has(c)); })
    .filter((x) => Number(x.datos?.lvl) <= Math.max(0, d.maxSpellLevel || 0))
    .sort((a, b) => (Number(a.datos?.lvl) - Number(b.datos?.lvl)) || a.nombre.localeCompare(b.nombre));
  const visibles = deMisLibros.filter((x) => !filtro || claveNombre(`${x.nombre} ${libroDe(x.libro)?.abrev || ''}`).includes(claveNombre(filtro)));
  const agregar = (x) => { guardarClub(TIPO_CONJURO.importar(x)); if (setMsg) setMsg(`«${x.nombre}» agregado a tus conjuros propios.`); };

  return (
    <details className="zc-box zim-plegable" open={abierto || !!draft} onToggle={(e) => setAbierto(e.currentTarget.open)}>
      <summary><h4 className="zl-sub">Conjuros propios{lista.length ? ` (${lista.length})` : ''}</h4>
        <small className="zc-muted">{deMisLibros.length ? `${deMisLibros.length} ${deMisLibros.length === 1 ? "disponible" : "disponibles"} de tus libros para tu clase` : 'de otros libros'}</small></summary>
      <p className="zc-hint">Para conjuros de otros libros que no están en la lista. En el texto puedes usar {'{spellDC}'}, {'{spellAtk}'} o {'{castMod}'} y se recalculan solos. Tienen carta, tirada en «Tus tiradas», concentración y espacio igual que los demás{d.caster ? ` (CD ${d.spellDC}, ataque ${fmt(d.spellAtk)})` : ''}. No cuentan en el límite de preparados.</p>
      {otrosLibros && userId && (
        <div className="zcp-club">
          <p className="zl-sub">De tus libros, para tu clase</p>
          {cargando && !club.length ? <p className="zc-hint">Buscando en la biblioteca del club…</p> : !deMisLibros.length ? (
            <p className="zc-hint">No hay conjuros del club de tus libros para tu clase y nivel (o ya los agregaste).</p>
          ) : (
            <>
              {deMisLibros.length > 8 && <input className="zc-spell-search" placeholder="Buscar por nombre o libro…" value={filtro} onChange={(e) => setFiltro(e.target.value)} />}
              <div className="zcp-club-lista">
                {visibles.map((x) => {
                  const veto = ligaOn ? prohibidoLiga({ name: x.nombre, libro: x.libro }, 'conjuro') : '';
                  return (
                    <button key={x.id} type="button" className={`zc-tag zc-tag-spell ${veto ? 'is-vetado' : ''}`} title={veto || 'Agregar a tus conjuros propios'} onClick={() => agregar(x)}>
                      + {x.nombre} <small>{Number(x.datos?.lvl) ? `Nv ${x.datos.lvl}` : 'Truco'} · {libroDe(x.libro)?.abrev || x.libro}{veto ? ' · prohibido en la Liga' : ''}</small>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
      {lista.map((s) => (
        <div key={s.id} className="zc-custom-row">
          <span>{s.name} <small className="zc-muted">{Number(s.lvl) ? `Nv ${s.lvl}` : 'Truco'}{libroDe(s.libro)?.abrev ? ` · ${libroDe(s.libro).abrev}` : ''}{s.conc ? ' · conc.' : ''}</small>
            {ligaOn && prohibidoLiga(s, 'conjuro') ? <small className="zc-warn"> · prohibido en la Liga</small> : null}{s.libro && d.libros && !libroEn(s.libro, d.libros) ? <small className="zc-fuera"> · fuera de tus libros</small> : null}
            {d.conjurosRepetidos?.has(s.id) ? <small className="zc-warn"> · ya lo tienes: no se repite en el mazo ni cuenta</small> : null}
          </span>
          <ClubDeItem tipo={TIPO_CONJURO} def={s} userId={userId} aplicar={guardarClub} setMsg={setMsg} />
          <button className="zc-link" onClick={() => setDraft({ ...VACIO, ...s, dur: s.dur ?? s.d ?? '', tipo: s.tipo || 'auto' })}>Editar</button>
          <button className="zc-link zc-danger" onClick={() => update((c) => ({ customSpells: (c.customSpells || []).filter((x) => x.id !== s.id) }))}>Quitar</button>
        </div>
      ))}
      {draft ? (
        <div className="zc-draft">
          <div className="zc-row">
            <label className="zc-field"><span>Nombre</span><input value={draft.name} onChange={(e) => set({ name: e.target.value })} /></label>
            <label className="zc-field zc-narrow"><span>Nivel</span>
              <select value={draft.lvl} onChange={(e) => set({ lvl: Number(e.target.value) })}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n} value={n}>{n === 0 ? 'Truco' : n}</option>)}
              </select>
            </label>
          </div>
          <div className="zc-row">
            <label className="zc-field"><span>Tiempo</span>
              <select value={draft.t} onChange={(e) => set({ t: e.target.value })}>
                <option value="1A">Acción</option><option value="BA">Acción adicional</option><option value="1R">Reacción</option>
                <option value="1 min">1 minuto</option><option value="10 min">10 minutos</option><option value="1 h">1 hora</option>
              </select>
            </label>
            <label className="zc-field"><span>Alcance</span><input value={draft.r} onChange={(e) => set({ r: e.target.value })} /></label>
            <label className="zc-field"><span>Escuela</span>
              <select value={draft.school || ''} onChange={(e) => set({ school: e.target.value })}>
                <option value="">—</option>{ESCUELAS.map((x) => <option key={x} value={x}>{x}</option>)}
              </select>
            </label>
          </div>
          <div className="zc-row">
            <label className="zc-field"><span>Duración</span><input value={draft.dur} placeholder="Instantáneo, 1 min, 1 h…" onChange={(e) => set({ dur: e.target.value })} /></label>
            <label className="zl-check zp-check"><input type="checkbox" checked={!!draft.conc} onChange={(e) => set({ conc: e.target.checked })} /><span>Concentración</span></label>
            <label className="zl-check zp-check"><input type="checkbox" checked={!!draft.ritual} onChange={(e) => set({ ritual: e.target.checked })} /><span>Ritual</span></label>
          </div>
          <div className="zc-row">
            <label className="zc-field"><span>Componentes</span><input value={draft.c || ''} maxLength={12} placeholder="V, S, M" onChange={(e) => set({ c: e.target.value.toUpperCase() })} /></label>
            <label className="zc-field"><span>Material con costo</span><input value={draft.m || ''} maxLength={120} placeholder="solo si tiene precio o se consume" onChange={(e) => set({ m: e.target.value })} /></label>
          </div>
          <div className="zc-row">
            <label className="zc-field"><span>Cómo funciona</span>
              <select value={draft.tipo} onChange={(e) => set({ tipo: e.target.value })}>
                <option value="ataque">Ataque de conjuro</option>
                <option value="salvacion">Salvación del objetivo</option>
                <option value="curacion">Curación</option>
                <option value="utilidad">Utilidad (sin tirada)</option>
                <option value="auto">Leerla del texto (como antes)</option>
              </select>
            </label>
            {draft.tipo === 'salvacion' && (
              <label className="zc-field zc-narrow"><span>Salvación</span>
                <select value={draft.salva} onChange={(e) => set({ salva: e.target.value })}>
                  {ABS.map(([k]) => <option key={k} value={k}>{k}</option>)}
                </select>
              </label>
            )}
          </div>
          {draft.tipo === 'auto' && (
            <label className="zc-field"><span>Pie derecho (de ahí sale la tirada)</span><input value={draft.right || ''} placeholder="2d6 de fuego · CD {spellDC}" onChange={(e) => set({ right: e.target.value })} /></label>
          )}
          {draft.tipo !== 'utilidad' && draft.tipo !== 'auto' && (
            <div className="zc-row">
              <label className="zc-field"><span>{draft.tipo === 'curacion' ? 'Curación' : 'Daño'}</span>
                <input value={draft.dmg} placeholder={draft.tipo === 'curacion' ? '2d8+{castMod}' : '3d6'} onChange={(e) => set({ dmg: e.target.value.replace(/\s+/g, '') })} />
              </label>
              {draft.tipo !== 'curacion' && <label className="zc-field"><span>Tipo de daño</span><input value={draft.tipoDano} placeholder="fuego, necrótico…" onChange={(e) => set({ tipoDano: e.target.value })} /></label>}
            </div>
          )}
          <label className="zc-field"><span>Texto de la carta (admite &lt;b&gt;negrita&lt;/b&gt;)</span><textarea rows="4" value={draft.desc} onChange={(e) => set({ desc: e.target.value })} /></label>
          <EditorAlLanzar valor={draft.alLanzar} onCambiar={(v) => set({ alLanzar: v })} />
          <label className="zc-field"><span>Libro</span>
            <select value={draft.libro || ''} onChange={(e) => set({ libro: e.target.value })}>
              <option value="">—</option>
              {opcionesLibro(draft.libro).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </label>
          {aviso && <p className="zc-warn">{aviso}</p>}
          <div className="zc-row-end">
            <button className="zc-btn zc-btn-ghost" onClick={() => setDraft(null)}>Cancelar</button>
            <button className="zc-btn zc-btn-gold" onClick={guardar} disabled={!draft.name.trim()}>Guardar conjuro</button>
          </div>
        </div>
      ) : (
        <div className="zcp-acc">
          <button className="zc-btn" onClick={() => setDraft({ ...VACIO, id: 'cs' + Date.now() })}>+ Conjuro propio</button>
          <BuscarEnClub tipo={TIPO_CONJURO} userId={userId} agregar={guardarClub} setMsg={setMsg} texto="Buscar conjuros del club" />
        </div>
      )}
    </details>
  );
}
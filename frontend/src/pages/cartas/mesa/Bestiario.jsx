// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\Bestiario.jsx
// Bestiario del DM: todas las criaturas juntas (las tuyas, el pueblo y los NPD, y los 330 monstruos del SRD),
// con buscador en español o inglés, filtros (tipo, tamaño, VD, vuela o nada), favoritas y recientes.
// Al elegir una se ve su ficha completa antes de ponerla. Con «+» va al encuentro: varias criaturas
// distintas, con su dificultad según el grupo (reglas de 2024), que se ponen todas juntas o se guardan.
import { useEffect, useMemo, useState } from 'react';
import { TODOS_NPD, ICONOS, filasNpd } from './npdGenericos';
import { spriteDe, SpriteSvg, haySprite } from './sprites';
import FichaMonstruo from './FichaMonstruo';
import { filtrar, tipoDe, tamanoDe, ORDEN_TAMANOS, pxDe, nivelPj, dificultad, DIFICULTADES } from './encuentros';
import { guardarExtra } from './bestiarioCuenta';
import { confirmar, pedirTexto } from './dialogoMesa';

const VDS = ['0', '1/8', '1/4', '1/2', ...Array.from({ length: 30 }, (_, i) => String(i + 1))];
const FUENTES = [['todas', 'Todas'], ['fav', 'Favoritas'], ['rec', 'Recientes'], ['tuyas', 'Tuyas'], ['npd', 'Pueblo y NPD'], ['srd', 'Monstruos SRD']];
const SIN_ACCIONES = { nota() {}, salvacionDm() {}, apuntarAreaDm() {} };
const LADOS = [['enemigo', 'Enemigo'], ['neutral', 'Neutral'], ['grupo', 'Aliado']];
const firmaPx = (n) => n.toLocaleString('es');

function Retrato({ base }) {
  const k = spriteDe(base);
  if (haySprite(k)) return <SpriteSvg k={k} className="zbe-sprite" />;
  return <svg className="zbe-sprite is-ico" viewBox="0 0 24 24" aria-hidden="true"><path d={ICONOS[base.i] || ICONOS.humanoide} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export default function Bestiario({ propios, extra, setExtra, participantes, acc, sel, setSel, onAviso }) {
  const [srd, setSrd] = useState(null);
  useEffect(() => { let vivo = true; import('./srdMonstruos').then((m) => vivo && setSrd(m)); return () => { vivo = false; }; }, []);
  const [fuente, setFuente] = useState('todas');
  const [f, setF] = useState({ q: '', tipo: '', tam: '', vdMin: '', vdMax: '', mov: '', orden: 'vd' });
  const [ver, setVer] = useState(60);
  const [enc, setEnc] = useState([]); // [{ id, cant }]
  const [lado, setLado] = useState('enemigo');
  const [oculto, setOculto] = useState(false);
  const [cant, setCant] = useState(1);
  const [nombre, setNombre] = useState('');
  const [grupoManual, setGrupoManual] = useState({ n: 4, nivel: 1 });
  const fav = extra.fav || []; const rec = extra.recientes || [];

  const propiosG = useMemo(() => propios.map((x) => ({ ...x, g: 'Tu bestiario' })), [propios]);
  const todas = useMemo(() => [...propiosG, ...TODOS_NPD, ...(srd?.SRD_MONSTRUOS || []).map((x) => ({ ...x, g: 'SRD' }))], [propiosG, srd]);
  const porId = useMemo(() => new Map(todas.map((x) => [x.id, x])), [todas]);
  const fuenteLista = useMemo(() => {
    if (fuente === 'fav') return fav.map((id) => porId.get(id)).filter(Boolean);
    if (fuente === 'rec') return rec.map((id) => porId.get(id)).filter(Boolean);
    if (fuente === 'tuyas') return propiosG;
    if (fuente === 'npd') return TODOS_NPD;
    if (fuente === 'srd') return srd?.SRD_MONSTRUOS.map((x) => ({ ...x, g: 'SRD' })) || [];
    return todas;
  }, [fuente, fav, rec, porId, propiosG, srd, todas]);
  const tipos = useMemo(() => [...new Set(fuenteLista.map(tipoDe))].sort(), [fuenteLista]);
  const tams = useMemo(() => ORDEN_TAMANOS.filter((t) => fuenteLista.some((x) => tamanoDe(x) === t)), [fuenteLista]);
  const lista = useMemo(() => (fuente === 'rec' && !f.q && !f.tipo && !f.tam && !f.vdMin && !f.vdMax && !f.mov ? fuenteLista : filtrar(fuenteLista, f)), [fuenteLista, f, fuente]);
  useEffect(() => { setVer(60); }, [fuente, f]);

  const base = porId.get(sel) || null;
  // La ficha completa: la de una criatura propia o variante va entera; la del pueblo se busca en el SRD
  const ficha = useMemo(() => {
    if (!base) return null;
    if (base.car || base.acc || base.rasgos) return base;
    const ref = base.srd && srd ? srd.SRD_MONSTRUOS.find((x) => x.id === base.srd) : null;
    return ref ? { ...ref, n: base.n, t: base.t, cr: base.cr ?? ref.cr, a: base.a || ref.a } : base;
  }, [base, srd]);

  const pjs = participantes.filter((p) => p.tipo === 'pj');
  const niveles = pjs.length ? pjs.map(nivelPj) : Array.from({ length: Math.max(1, Number(grupoManual.n) || 1) }, () => Number(grupoManual.nivel) || 1);
  const items = enc.map((e) => ({ ...e, base: porId.get(e.id) })).filter((e) => e.base);
  const dif = dificultad(items, niveles);

  const ponerFav = (id) => setExtra(guardarExtra({ fav: fav.includes(id) ? fav.filter((x) => x !== id) : [id, ...fav].slice(0, 200) }));
  const anotarRecientes = (ids) => setExtra(guardarExtra({ recientes: [...new Set([...ids, ...rec])].slice(0, 16) }));
  const sumar = (id, n = 1) => setEnc((l) => (l.some((x) => x.id === id) ? l.map((x) => (x.id === id ? { ...x, cant: Math.max(0, Math.min(20, x.cant + n)) } : x)).filter((x) => x.cant > 0) : n > 0 ? [...l, { id, cant: n }] : l));

  const ponerUna = () => {
    if (!base) return;
    acc.agregarNpd(filasNpd(base, { cantidad: cant, nombre, lado, oculto }));
    anotarRecientes([base.id]); setNombre('');
  };
  const ponerEncuentro = () => {
    if (!items.length) return;
    acc.agregarNpd(items.flatMap((it) => filasNpd(it.base, { cantidad: it.cant, lado, oculto })));
    anotarRecientes(items.map((it) => it.id));
    onAviso?.(`Encuentro puesto: ${items.map((it) => `${it.base.n}${it.cant > 1 ? ` ×${it.cant}` : ''}`).join(', ')}. Arrástralos al mapa desde «En la escena».`);
    setEnc([]);
  };
  const guardarEncuentro = async () => {
    if (!items.length) return;
    const n = await pedirTexto('Nombre del encuentro', items.map((it) => it.base.n).slice(0, 2).join(' y '), { si: 'Guardar' });
    if (!n) return;
    const nuevo = { id: `e-${Date.now().toString(36)}`, n: n.trim().slice(0, 50), l: enc, lado, px: dif.px };
    setExtra(guardarExtra({ encuentros: [nuevo, ...(extra.encuentros || [])].slice(0, 60) }));
  };
  const cargarEncuentro = (e) => { setEnc(e.l.filter((x) => porId.has(x.id))); setLado(e.lado || 'enemigo'); };
  const borrarEncuentro = (e) => confirmar(`¿Borrar el encuentro «${e.n}»?`, { si: 'Borrar', peligro: true })
    .then((ok) => ok && setExtra(guardarExtra({ encuentros: (extra.encuentros || []).filter((x) => x.id !== e.id) })));

  const opciones = (
    <div className="zbe-enc-opc">
      <span className="zbe-seg" role="radiogroup" aria-label="Bando">
        {LADOS.map(([k, t]) => <button key={k} role="radio" aria-checked={lado === k} className={lado === k ? 'is-on' : ''} onClick={() => setLado(k)}>{t}</button>)}
      </span>
      <label className="zmesa-check"><input type="checkbox" checked={oculto} onChange={(e) => setOculto(e.target.checked)} /> Entran ocultos</label>
    </div>
  );
  const cuentas = { todas: todas.length, fav: fav.length, rec: rec.length, tuyas: propiosG.length, npd: TODOS_NPD.length, srd: srd?.SRD_MONSTRUOS.length || 330 };
  const marcas = dif.presupuesto[2] ? dif.presupuesto.map((x) => (x / dif.presupuesto[2]) * 80) : [0, 0, 0];

  return (
    <div className="zbe">
      <div className="zbe-fuentes" role="tablist" aria-label="De dónde">
        {FUENTES.map(([k, t]) => (
          <button key={k} role="tab" aria-selected={fuente === k} className={fuente === k ? 'is-on' : ''} onClick={() => setFuente(k)}>
            {t} <small>{cuentas[k]}</small>
          </button>
        ))}
      </div>

      <div className="zbe-busca">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        <input value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} placeholder="Buscar: lobo, goblin, dragon, no muerto…" aria-label="Buscar criatura" />
        {f.q && <button className="zbe-x" onClick={() => setF({ ...f, q: '' })} aria-label="Borrar búsqueda">×</button>}
      </div>
      <div className="zbe-filtros">
        <select value={f.tipo} onChange={(e) => setF({ ...f, tipo: e.target.value })} aria-label="Tipo de criatura">
          <option value="">Todo tipo</option>{tipos.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={f.tam} onChange={(e) => setF({ ...f, tam: e.target.value })} aria-label="Tamaño">
          <option value="">Todo tamaño</option>{tams.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <span className="zbe-vd">
          VD
          <select value={f.vdMin} onChange={(e) => setF({ ...f, vdMin: e.target.value })} aria-label="VD desde"><option value="">desde</option>{VDS.map((x) => <option key={x} value={x}>{x}</option>)}</select>
          <select value={f.vdMax} onChange={(e) => setF({ ...f, vdMax: e.target.value })} aria-label="VD hasta"><option value="">hasta</option>{VDS.map((x) => <option key={x} value={x}>{x}</option>)}</select>
        </span>
        <button className={f.mov === 'vuela' ? 'is-on' : ''} onClick={() => setF({ ...f, mov: f.mov === 'vuela' ? '' : 'vuela' })}>Vuela</button>
        <button className={f.mov === 'nada' ? 'is-on' : ''} onClick={() => setF({ ...f, mov: f.mov === 'nada' ? '' : 'nada' })}>Nada</button>
        <select value={f.orden} onChange={(e) => setF({ ...f, orden: e.target.value })} aria-label="Ordenar">
          <option value="vd">Por VD</option><option value="nombre">Por nombre</option><option value="pg">Por PG</option>
        </select>
        {(f.tipo || f.tam || f.vdMin || f.vdMax || f.mov) && <button className="zbe-limpiar" onClick={() => setF({ ...f, tipo: '', tam: '', vdMin: '', vdMax: '', mov: '' })}>Limpiar</button>}
      </div>

      <p className="zbe-conteo">{!srd && (fuente === 'todas' || fuente === 'srd') ? 'Cargando los monstruos del SRD…' : `${lista.length} ${lista.length === 1 ? 'criatura' : 'criaturas'}`}</p>
      <ul className="zbe-lista">
        {lista.slice(0, ver).map((x) => {
          const en = enc.find((e) => e.id === x.id);
          return (
            <li key={x.id} className={sel === x.id ? 'is-sel' : ''}>
              <button className="zbe-fila" onClick={() => setSel(sel === x.id ? null : x.id)} aria-pressed={sel === x.id}>
                <Retrato base={x} />
                <span className="zbe-txt"><b>{x.n}</b><small>CA {x.ca} · PG {x.pg} · {String(x.t).split('·').pop().trim()}{x.vuelo ? ' · vuela' : ''}{x.nado ? ' · nada' : ''}</small></span>
                <i className="zbe-vdb">{x.cr != null ? `VD ${x.cr}` : '—'}</i>
              </button>
              <button className={`zbe-fav${fav.includes(x.id) ? ' is-on' : ''}`} onClick={() => ponerFav(x.id)} aria-label={fav.includes(x.id) ? `Quitar ${x.n} de favoritas` : `Marcar ${x.n} como favorita`} title="Favorita">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z" /></svg>
              </button>
              <button className={`zbe-mas${en ? ' is-on' : ''}`} onClick={() => sumar(x.id)} title="Agregar al encuentro" aria-label={`Agregar ${x.n} al encuentro`}>{en ? `×${en.cant}` : '+'}</button>
            </li>
          );
        })}
        {lista.length > ver && <li className="zbe-vermas"><button className="zmesa-btn is-tenue" onClick={() => setVer(ver + 60)}>Ver {Math.min(60, lista.length - ver)} más</button></li>}
        {!lista.length && <li className="zmesa-ayuda">{fuente === 'fav' ? 'Todavía no marcaste favoritas: toca la estrella de una criatura.' : fuente === 'rec' ? 'Aquí aparecen las últimas que pusiste.' : fuente === 'tuyas' ? 'Todavía no creaste criaturas: usa «Crear criatura» abajo.' : 'Nada con esa búsqueda.'}</li>}
      </ul>
      {(fuente === 'todas' || fuente === 'srd') && srd && <details className="zbe-licencia"><summary>Monstruos del SRD 5.2.1 (CC-BY 4.0)</summary><p className="zmesa-srd-atrib">{srd.ATRIBUCION_SRD}</p></details>}

      {base && (
        <div className="zbe-vista">
          <div className="zbe-vista-cab">
            <Retrato base={base} />
            <div>
              <h4>{base.n}</h4>
              <small>{base.t}{base.cr != null ? ` · VD ${base.cr} · ${firmaPx(pxDe(base))} PX` : ''} · {base.g}</small>
            </div>
          </div>
          <div className="zbe-stats">
            <span><b>{base.ca}</b>CA</span><span><b>{base.pg}</b>PG</span><span><b>{base.vel}</b>pies</span>
            {base.vuelo ? <span><b>{base.vuelo}</b>vuelo</span> : null}{base.nado ? <span><b>{base.nado}</b>nado</span> : null}
            <span><b>{base.ini >= 0 ? `+${base.ini}` : base.ini}</b>inic.</span>
          </div>
          {base.atq && <p className="zbe-atq">{base.atq}</p>}
          {ficha && (ficha.car || ficha.acc || ficha.rasgos) ? (
            <details className="zbe-ficha"><summary>Ficha completa</summary><FichaMonstruo p={{ datos: { nombre: base.n } }} ficha={ficha} objetivo={null} acc={SIN_ACCIONES} onAtacar={() => {}} dObj={null} /></details>
          ) : base.nota ? <p className="zmesa-ayuda">{base.nota}</p> : null}
          <div className="zbe-poner">
            <label>Cuántos<input type="number" min="1" max="20" value={cant} onChange={(e) => setCant(e.target.value)} /></label>
            <label>Nombre<input value={nombre} placeholder={base.n} onChange={(e) => setNombre(e.target.value)} /></label>
          </div>
          {opciones}
          <div className="zmesa-fila">
            <button className="zmesa-btn is-oro" onClick={ponerUna}>Poner {Number(cant) > 1 ? `${cant} × ` : ''}{nombre || base.n}</button>
            <button className="zmesa-btn" onClick={() => sumar(base.id, Math.max(1, Number(cant) || 1))}>Al encuentro</button>
          </div>
        </div>
      )}

      <div className={`zbe-enc${items.length ? '' : ' is-vacio'}`}>
        <h4>Encuentro {items.length > 0 && <small>{items.reduce((s, it) => s + it.cant, 0)} criaturas · {firmaPx(dif.px)} PX</small>}</h4>
        {!items.length && <p className="zmesa-ayuda">Toca «+» en las criaturas para armar un encuentro mixto (por ejemplo, un jefe y cuatro goblins) y ver su dificultad antes de ponerlo.</p>}
        {items.length > 0 && <>
          <ul className="zbe-enc-lista">
            {items.map((it) => (
              <li key={it.id}>
                <Retrato base={it.base} />
                <span><b>{it.base.n}</b><small>VD {it.base.cr ?? '—'} · {firmaPx(pxDe(it.base) * it.cant)} PX</small></span>
                <span className="zbe-cant">
                  <button onClick={() => sumar(it.id, -1)} aria-label={`Uno menos de ${it.base.n}`}>−</button>
                  <b>{it.cant}</b>
                  <button onClick={() => sumar(it.id, 1)} aria-label={`Uno más de ${it.base.n}`}>+</button>
                </span>
              </li>
            ))}
          </ul>
          <div className={`zbe-dif is-${dif.nivel.toLowerCase().replace(/\s+/g, '-').normalize('NFD').replace(/[\u0300-\u036f]/g, '')}`}>
            <div className="zbe-dif-barra" aria-hidden="true">
              <i style={{ width: `${Math.min(100, dif.pct * 80)}%` }} />
              {marcas.map((m, i) => <span key={i} style={{ left: `${m}%` }} title={`${DIFICULTADES[i]}: ${firmaPx(dif.presupuesto[i])} PX`} />)}
            </div>
            <p><b>Dificultad: {dif.nivel}</b> · {DIFICULTADES.map((d, i) => `${d} ${firmaPx(dif.presupuesto[i])}`).join(' · ')} PX</p>
            <small>
              {pjs.length ? `Para el grupo en la mesa: ${pjs.length} ${pjs.length === 1 ? 'personaje' : 'personajes'} (nivel ${[...new Set(niveles)].join(', ')}).` : (
                <>Sin jugadores en la mesa, calcula para
                  <input type="number" min="1" max="8" value={grupoManual.n} onChange={(e) => setGrupoManual({ ...grupoManual, n: e.target.value })} aria-label="Cuántos personajes" /> personajes de nivel
                  <input type="number" min="1" max="20" value={grupoManual.nivel} onChange={(e) => setGrupoManual({ ...grupoManual, nivel: e.target.value })} aria-label="Nivel de los personajes" />.</>
              )}
            </small>
          </div>
          {opciones}
          <div className="zmesa-fila">
            <button className="zmesa-btn is-rojo" onClick={ponerEncuentro}>Poner el encuentro</button>
            <button className="zmesa-btn" onClick={guardarEncuentro}>Guardar</button>
            <button className="zmesa-btn is-tenue" onClick={() => setEnc([])}>Vaciar</button>
          </div>
        </>}
        {(extra.encuentros || []).length > 0 && (
          <div className="zbe-guardados">
            <small>Tus encuentros</small>
            <ul>
              {extra.encuentros.map((e) => (
                <li key={e.id}>
                  <button onClick={() => cargarEncuentro(e)} title={e.l.map((x) => `${porId.get(x.id)?.n || '?'} ×${x.cant}`).join(', ')}><b>{e.n}</b><small>{firmaPx(e.px || 0)} PX</small></button>
                  <button className="zbe-borrar" onClick={() => borrarEncuentro(e)} aria-label={`Borrar el encuentro ${e.n}`}>×</button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
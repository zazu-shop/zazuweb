// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\mazo\Companeros.jsx
// Compañeros e invocaciones en el modo mazo: un panel con cada criatura (CA, PG con daño y curación, velocidad,
// ataques para tirar y rasgos) y la hoja para invocarla (forma y tipo; el familiar toma su ficha del SRD).
import { useEffect, useState } from 'react';
import { FORMAS_FAMILIAR, FORMAS_CADENA, fichaSrd, nuevoCompanero } from '../reglas/companeros';

const num = (v) => Math.max(0, Math.floor(Number(v) || 0));

export function PanelCompaneros({ lista = [], onCambio, tirar, onOtra }) {
  const [cuanto, setCuanto] = useState({});
  const [info, setInfo] = useState({});
  const cambiar = (uid, patch) => onCambio(lista.map((c) => (c.uid === uid ? { ...c, ...patch } : c)));
  const pg = (c, signo) => {
    const n = num(cuanto[c.uid]) || 1;
    const nuevo = Math.max(0, Math.min(c.pgMax, c.pg + signo * n));
    if (nuevo === 0) { onCambio(lista.filter((x) => x.uid !== c.uid)); return; } // a 0 PG desaparece
    cambiar(c.uid, { pg: nuevo });
    setCuanto({ ...cuanto, [c.uid]: '' });
  };
  return (
    <details className="zm-panel zm-baul zcom" open={lista.length > 0}>
      <summary className="zm-ef-sum">
        <svg className="zm-baul-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14c-2 0-3-1.5-3-3s1-3 3-3 3 1.5 3 3M17 14c2 0 3-1.5 3-3s-1-3-3-3-3 1.5-3 3M8 20c0-2.5 1.8-5 4-5s4 2.5 4 5M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5" /></svg>
        <span className="eyebrow">Compañeros</span>
        <small>{lista.length ? lista.map((c) => c.nombre).join(' · ') : 'ninguno'}</small>
        <svg className="zm-ef-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </summary>
      {!lista.length && <p className="zm-small">Cuando invoques a tu familiar, tu corcel o un espíritu, aparece aquí con su ficha.</p>}
      {lista.map((c) => (
        <section key={c.uid} className="zcom-cp">
          <div className="zcom-cab">
            <span className="zcom-ca" title="Clase de Armadura"><b>{c.ca}</b><small>CA</small></span>
            <div className="zcom-id">
              <b>{c.nombre}</b>
              <small>{[c.tipo, c.vel, c.nivelConjuro ? `nv ${c.nivelConjuro}` : ''].filter(Boolean).join(' · ')}</small>
            </div>
            <button className={`zcom-info${info[c.uid] ? ' is-on' : ''}`} onClick={() => setInfo({ ...info, [c.uid]: !info[c.uid] })} aria-expanded={!!info[c.uid]} aria-label={`Información de ${c.nombre}`} title="Rasgos y ataques">i</button>
          </div>
          {c.berserk && (c.loco || c.pg <= c.pgMax / 2) && (
            <div className={`zcom-loco${c.loco ? ' is-on' : ''}`} role="status">
              {c.loco ? (
                <>
                  <b>Fuera de control</b>
                  <small>No te obedece: ataca a lo más cercano (o a un objeto). No puedes despedirlo. Quien tenga la campanilla usa Influir y supera Carisma (Persuasión) CD 15 para recuperarlo.</small>
                  <button className="zm-baul-btn" onClick={() => cambiar(c.uid, { loco: false, ultimo: '' })}>Recuperé el control</button>
                </>
              ) : (
                <>
                  <small>Maltrecho: al empezar su turno tira 1d6; con un 6 enloquece.{c.ultimo ? ` Último: ${c.ultimo}.` : ''}</small>
                  <button className="zm-baul-btn" onClick={() => { const r = 1 + Math.floor(Math.random() * 6); cambiar(c.uid, { loco: r === 6, ultimo: `sacó ${r}` }); }}>Tirar 1d6</button>
                </>
              )}
            </div>
          )}
          <div className="zcom-vida">
            <b className={c.pg <= c.pgMax / 2 ? 'is-baja' : ''}>{c.pg}<small>/{c.pgMax} PG</small></b>
            <div className="zm-baul-barra" role="progressbar" aria-valuemin={0} aria-valuemax={c.pgMax} aria-valuenow={c.pg} aria-label={`PG de ${c.nombre}`}><i style={{ width: `${(c.pg / c.pgMax) * 100}%` }} /></div>
            <div className="zcom-pgbtn">
              <button onClick={() => pg(c, -1)} aria-label={`Daño a ${c.nombre}`}>−</button>
              <input type="number" inputMode="numeric" min="1" placeholder="1" value={cuanto[c.uid] || ''} onChange={(e) => setCuanto({ ...cuanto, [c.uid]: e.target.value })} aria-label={`Cantidad para ${c.nombre}`} />
              <button onClick={() => pg(c, 1)} aria-label={`Curar a ${c.nombre}`}>+</button>
            </div>
          </div>
          {info[c.uid] && (
            <div className="zcom-detalle">
              {c.ataques.map((a, i) => (
                <button key={i} className="zcom-atq" onClick={() => tirar({ name: `${a.n} (${c.nombre})`, hit: a.hit, dmg: a.dmg, tipo: a.tipo })} title="Tirar">
                  <b>{a.n}{a.veces > 1 ? ` ×${a.veces}` : ''}</b><span>{a.hit} · {a.dmg} {a.tipo}</span>
                </button>
              ))}
              {c.rasgos.length > 0 && <ul className="zcom-rasgos">{c.rasgos.map((r, i) => <li key={i}>{r}</li>)}</ul>}
              <div className="zcom-pie">
                {c.de && <small>De {c.de}</small>}
                <button className="zmo-al-baul" onClick={() => onCambio(lista.filter((x) => x.uid !== c.uid))} title={c.loco ? 'Enloquecido no se puede despedir: desaparece al pasar la hora o al morir' : ''}>{c.loco ? 'Pasó la hora' : 'Despedir'}</button>
              </div>
            </div>
          )}
        </section>
      ))}
      <div className="zcom-otra"><button className="zc-link" onClick={onOtra}>+ Otra criatura (a mano)</button></div>
    </details>
  );
}

// Hoja para invocar: elige forma y tipo; los espíritus que no están en el SRD se completan a mano
export function ElegirCompanero({ pedido, ctx, cadena = false, onListo, onCerrar }) {
  const { def, card, nivel } = pedido;
  const [tipo, setTipo] = useState(def?.tipos?.[0] || '');
  const [forma, setForma] = useState('');
  const [srd, setSrd] = useState(null);
  const [manual, setManual] = useState({ nombre: def ? '' : 'Criatura', ca: '', pg: '', vel: '30 pies', atq: '', hit: ctx.spellAtk != null ? `+${ctx.spellAtk}` : '+0', dmg: '', tipoDano: '' });
  useEffect(() => {
    if (!def?.srd) return undefined;
    let vivo = true;
    import('../../mesa/srdMonstruos').then((m) => { if (vivo) setSrd(m.SRD_MONSTRUOS || []); }).catch(() => setSrd([]));
    return () => { vivo = false; };
  }, [def]);
  const formas = def?.srd ? [...FORMAS_FAMILIAR, ...(cadena ? FORMAS_CADENA : [])] : [];
  const ficha = def?.calc ? def.calc({ ...ctx, nivelConjuro: nivel }, tipo) : null;
  const elegidaSrd = def?.srd && forma ? fichaSrd((srd || []).find((m) => m.n === forma), forma) : null;
  const listo = () => {
    if (def?.srd) {
      if (!elegidaSrd) return;
      const es = formas.find(([en]) => en === forma)?.[1] || forma;
      onListo(nuevoCompanero(def, card, es, tipo, elegidaSrd, nivel));
      return;
    }
    if (ficha) { onListo(nuevoCompanero(def, card, '', tipo, ficha, nivel)); return; }
    const f = { ca: num(manual.ca) || 10, pg: num(manual.pg) || 1, vel: manual.vel, ataques: manual.atq ? [{ n: manual.atq, hit: manual.hit, dmg: manual.dmg, tipo: manual.tipoDano }] : [], rasgos: [] };
    onListo(nuevoCompanero(def ? { ...def, nombre: manual.nombre || def.nombre } : { nombre: manual.nombre || 'Criatura' }, card, '', tipo, f, nivel));
  };
  return (
    <div className="zm-sheet-back" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <section className="zm-sheet zcom-hoja" role="dialog" aria-label="Invocar">
        <p className="eyebrow">{card?.name || 'Compañero'}{nivel ? ` · nivel ${nivel}` : ''}</p>
        <h2>{def?.objeto ? `Invocar: ${def.nombre}` : def ? `¿Cómo es tu ${def.nombre.toLowerCase()}?` : 'Otra criatura'}</h2>
        {def?.tipos?.length > 0 && (
          <div className="zcom-chips" role="radiogroup" aria-label="Tipo">
            {def.tipos.map((t) => <button key={t} role="radio" aria-checked={tipo === t} className={`zcom-chip${tipo === t ? ' is-on' : ''}`} onClick={() => setTipo(t)}>{t}</button>)}
          </div>
        )}
        {def?.srd && (
          <>
            <p className="zm-small">Forma{cadena ? ' (con el Pacto de la Cadena tienes más)' : ''}:</p>
            {!srd && <p className="zm-small">Cargando fichas…</p>}
            <div className="zcom-chips">
              {formas.map(([en, es]) => <button key={en} className={`zcom-chip${forma === en ? ' is-on' : ''}`} disabled={!srd} onClick={() => setForma(en)}>{es}</button>)}
            </div>
            {elegidaSrd && <p className="zm-small">CA {elegidaSrd.ca} · {elegidaSrd.pg} PG · {elegidaSrd.vel}</p>}
          </>
        )}
        {ficha && <p className="zm-small">CA {ficha.ca} · {ficha.pg} PG · {ficha.vel} · {ficha.ataques.map((a) => `${a.n} ${a.hit}, ${a.dmg} ${a.tipo}`).join(' · ')}</p>}
        {!def?.srd && !ficha && (
          <div className="zcom-manual">
            {def?.nota && <p className="zm-small">{def.nota}</p>}
            <label>Nombre<input value={manual.nombre} placeholder={def?.nombre || 'Criatura'} onChange={(e) => setManual({ ...manual, nombre: e.target.value })} /></label>
            <label>CA<input type="number" inputMode="numeric" value={manual.ca} onChange={(e) => setManual({ ...manual, ca: e.target.value })} /></label>
            <label>PG<input type="number" inputMode="numeric" value={manual.pg} onChange={(e) => setManual({ ...manual, pg: e.target.value })} /></label>
            <label>Velocidad<input value={manual.vel} onChange={(e) => setManual({ ...manual, vel: e.target.value })} /></label>
            <label>Ataque<input value={manual.atq} placeholder="Garra" onChange={(e) => setManual({ ...manual, atq: e.target.value })} /></label>
            <label>Bonificador<input value={manual.hit} onChange={(e) => setManual({ ...manual, hit: e.target.value })} /></label>
            <label>Daño<input value={manual.dmg} placeholder="1d8+3" onChange={(e) => setManual({ ...manual, dmg: e.target.value })} /></label>
            <label>Tipo de daño<input value={manual.tipoDano} placeholder="cortante" onChange={(e) => setManual({ ...manual, tipoDano: e.target.value })} /></label>
          </div>
        )}
        {def?.nota && (def.srd || ficha) && <p className="zm-small">{def.nota}</p>}
        <div className="zcom-acc">
          <button className="zm-cast" disabled={def?.srd && !elegidaSrd} onClick={listo}>Invocar</button>
          <button className="zm-baul-btn is-tenue" onClick={onCerrar}>Cancelar</button>
        </div>
      </section>
    </div>
  );
}
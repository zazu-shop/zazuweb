// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\Dados.jsx
// Tirador de dados animado del modo mazo: d20 + golpe (con Ventaja/Desventaja), daño y crítico, y dados sueltos.
import { useEffect, useRef, useState } from 'react';

/** Pequeño d20 de línea (reemplaza al emoji de dado, que rompía la estética). */
export function IconoDado({ className = 'zd-ico' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path d="M12 2.5 20.5 7.3v9.4L12 21.5 3.5 16.7V7.3Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 7.5 16.6 15H7.4Z M12 2.5v5 M3.5 7.3 7.4 15 M20.5 7.3 16.6 15 M7.4 15 12 21.5 16.6 15" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" opacity=".75" />
    </svg>
  );
}

const azar = (caras) => 1 + Math.floor(Math.random() * caras);

// "2d6+3", "1d10", "+1d6", "1d4+1", "3d8 / 1d10" → { grupos: [{n, caras}], suma }
export function leerTirada(texto, permitirFijo = false) {
  const t = String(texto || '').split('/')[0].replace(/\s+/g, '').replace(/−/g, '-');
  const grupos = [];
  let suma = 0;
  const re = /([+-]?)(\d*)d(\d+)|([+-]\d+)(?![d\d])/g;
  let m;
  while ((m = re.exec(t))) {
    if (m[3]) grupos.push({ n: Number(m[2] || 1) * (m[1] === '-' ? -1 : 1), caras: Number(m[3]) });
    else if (m[4]) suma += Number(m[4]);
  }
  if (/[a-ce-zñ]/i.test(t)) return null; // texto ("dado del arma +2"): no se puede tirar
  if (permitirFijo && !grupos.length && /^[+]?\d+$/.test(t)) return { grupos: [], suma: Number(t) };
  return grupos.length ? { grupos, suma } : null; // un número fijo (p. ej. sin armas: 3) no necesita dados
}
// "+5", "d20 +5" → 5
export const leerGolpe = (texto) => { const m = String(texto || '').replace(/−/g, '-').match(/^(?:d20\s*)?([+-]\d+)$/); return m ? Number(m[1]) : null; };

const caraD20 = (n, clase) => (
  <svg viewBox="0 0 100 100" className={`zd-dado ${clase}`} aria-hidden="true">
    <polygon points="50,4 92,27 92,73 50,96 8,73 8,27" />
    <polygon points="50,20 78,66 22,66" className="zd-cara" />
    <text x="50" y="58" textAnchor="middle">{n}</text>
  </svg>
);

export default function Dados({ tirada, onCerrar, extras = [] }) {
  // tirada: { titulo, tipo: 'golpe'|'dano'|'libre', golpe, dano, tipoDano, caras, veces, nombreVez }
  // Flujo: golpe → preparar (elegir extras) → daño. El daño directo también pasa por «preparar», salvo curaciones.
  const esCura = /^PG/i.test(tirada.tipoDano || '');
  const veces = tirada.veces || 1; // proyectiles o rayos: cada uno tira su propio dado
  const nombreVez = tirada.nombreVez || 'Proyectil';
  const inicial = tirada.tipo === 'dano' && !esCura ? 'preparar' : tirada.tipo;
  const [modo, setModo] = useState(inicial);
  const [critico, setCritico] = useState(false);
  const [impactan, setImpactan] = useState(veces);
  const [ventaja, setVentaja] = useState('normal');
  // Extras que se suman al daño: los de "al impactar" (Ataque Furtivo, Maleficio, Furia…) y dados libres
  const [sumar, setSumar] = useState([]); // [{ id, name, dmg, tipo }]
  const alternar = (x) => setSumar((l) => (l.some((y) => y.id === x.id) ? l.filter((y) => y.id !== x.id) : [...l, x]));
  const sumarDado = (caras) => setSumar((l) => [...l, { id: `libre-${Date.now()}-${caras}`, name: `+1d${caras}`, dmg: `1d${caras}`, tipo: '' }]);
  const [res, setRes] = useState(null);
  const [girando, setGirando] = useState(false);
  const [visto, setVisto] = useState('?');
  const [visto2, setVisto2] = useState('?'); // segundo d20 (Ventaja / Desventaja)
  const [dosDados, setDosDados] = useState(false);
  const timer = useRef(null);

  const tirarFuente = (fu, x2) => {
    const f = leerTirada(fu.dmg, true) || { grupos: [], suma: 0 };
    const tiros = [];
    f.grupos.forEach((g) => {
      const n = Math.abs(g.n) * (x2 ? 2 : 1);
      for (let i = 0; i < n; i++) tiros.push(azar(g.caras) * Math.sign(g.n));
    });
    const dados = tiros.reduce((t, x) => t + x, 0);
    return { name: fu.name, tipo: fu.tipo, tiros, dados, mod: f.suma, total: dados + f.suma };
  };

  const tirar = (comoCritico = false, tipoForzado, ventajaUsada = ventaja) => {
    const tipo = tipoForzado || modo;
    setModo(tipo);
    setGirando(true);
    setDosDados(tipo === 'golpe' && ventajaUsada !== 'normal');
    let r;
    if (tipo === 'golpe') {
      // Un d20 por proyectil/rayo (Rayo Abrasador, Estallido Sobrenatural); uno solo en lo demás
      const golpes = Array.from({ length: veces }, () => {
        const a = azar(20);
        const b = azar(20);
        const usado = ventajaUsada === 'ventaja' ? Math.max(a, b) : ventajaUsada === 'desventaja' ? Math.min(a, b) : a;
        return { dados: ventajaUsada === 'normal' ? [a] : [a, b], usado, total: usado + tirada.golpe, nat20: usado === 20, nat1: usado === 1 };
      });
      const g0 = golpes[0];
      r = { tipo, ventaja: ventajaUsada, golpes, ...g0, mod: tirada.golpe, nat20: golpes.some((g) => g.nat20), nat1: golpes.every((g) => g.nat1) };
    } else if (tipo === 'libre') {
      const v = azar(tirada.caras);
      r = { tipo, dados: [v], total: v, caras: tirada.caras };
    } else {
      // Daño base (una vez por proyectil que impacta) + extras elegidos; en crítico se duplican los dados, no los fijos
      const base = { name: tirada.titulo, dmg: tirada.dano, tipo: tirada.tipoDano };
      const n = veces > 1 ? impactan : 1;
      const partes = [
        ...Array.from({ length: n }, (_, i) => ({ ...tirarFuente(base, comoCritico), name: n > 1 ? `${nombreVez} ${i + 1}` : base.name })),
        ...sumar.map((fu) => tirarFuente(fu, comoCritico)),
      ];
      const dados = partes.reduce((t, x) => t + x.dados, 0);
      const fijos = partes.reduce((t, x) => t + x.mod, 0);
      r = { tipo, partes, dados, fijos, total: Math.max(0, dados + fijos), critico: comoCritico };
    }
    // Animación: números al azar ~0,7 s y luego el resultado
    clearInterval(timer.current);
    const caras = tipo === 'golpe' ? 20 : tipo === 'libre' ? tirada.caras : (leerTirada(tirada.dano)?.grupos[0]?.caras || 6);
    const inicio = Date.now();
    timer.current = setInterval(() => {
      setVisto(azar(caras));
      setVisto2(azar(caras));
      if (Date.now() - inicio > 700) {
        clearInterval(timer.current);
        setGirando(false);
        setRes(r);
        if (r.tipo === 'golpe' && r.dados.length > 1) { setVisto(r.dados[0]); setVisto2(r.dados[1]); } else setVisto(r.tipo === 'golpe' ? r.usado : r.total);
        if (r.tipo === 'golpe' && veces > 1) setImpactan(r.golpes.filter((g) => !g.nat1).length);
        if (navigator.vibrate) navigator.vibrate(r.nat20 ? [40, 40, 80] : 30);
      }
    }, 60);
  };

  useEffect(() => { if (inicial !== 'preparar') tirar(false, inicial); return () => clearInterval(timer.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fmt = (n) => (n >= 0 ? `+${n}` : `${n}`);
  const signo = (n) => (n >= 0 ? `+ ${n}` : `− ${Math.abs(n)}`);
  const clase = girando ? 'is-rolling' : res?.nat20 ? 'is-crit' : res?.nat1 ? 'is-fail' : '';
  // Fórmula legible de una fuente de daño; en crítico se duplican solo los dados
  const formula = (dmg, x2) => {
    const f = leerTirada(dmg, true);
    if (!f) return dmg;
    const dados = f.grupos.map((g) => `${Math.abs(g.n) * (x2 ? 2 : 1)}d${g.caras}`).join(' + ');
    return `${dados}${f.suma ? ` ${signo(f.suma)}` : ''}` || String(f.suma);
  };
  const fuentesDano = [{ id: 'base', name: tirada.titulo, dmg: tirada.dano, tipo: tirada.tipoDano }, ...sumar];
  const prepararDano = (x2) => { clearInterval(timer.current); setGirando(false); setCritico(!!x2); setRes(null); setModo('preparar'); };
  const titulo = modo === 'golpe' ? 'Tirada de ataque' : modo === 'libre' ? `d${tirada.caras}` : modo === 'preparar' ? (critico ? 'Preparar daño crítico' : 'Preparar daño')
    : esCura ? (tirada.tipoDano === 'PG temporales' ? 'PG temporales' : 'Curación') : res?.critico ? 'Daño crítico' : 'Daño';

  return (
    <div className="zd-back" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <section className={`zd-panel ${esCura ? 'is-cura' : ''}`} role="dialog" aria-label={`Tirada: ${tirada.titulo}`}>
        <p className="eyebrow">{titulo}</p>
        <h2>{tirada.titulo}</h2>
        {modo === 'preparar' ? (
          <div className="zd-receta" aria-live="polite">
            {fuentesDano.map((fu) => (
              <p key={fu.id}>
                <span>{fu.id === 'base' ? (veces > 1 ? `${impactan} × ${nombreVez.toLowerCase()}` : 'Base') : fu.name}{fu.tipo ? <em className="zd-tipo">{fu.tipo}</em> : null}</span>
                <b>{fu.id === 'base' && veces > 1 ? `${impactan} × (${formula(fu.dmg, critico)})` : formula(fu.dmg, critico)}</b>
              </p>
            ))}
            {critico && <p className="zd-receta-nota">Crítico: se duplican todos los dados del ataque, también los extras; los números fijos se suman una sola vez.</p>}
          </div>
        ) : (
          <div className="zd-mesa">
            {modo === 'golpe' && dosDados ? (
              // Ventaja / Desventaja: dos d20; el que vale queda iluminado y el otro se apaga
              (() => {
                const elegido = !girando && res?.dados?.length > 1 ? (res.ventaja === 'ventaja' ? (res.dados[0] >= res.dados[1] ? 0 : 1) : (res.dados[0] <= res.dados[1] ? 0 : 1)) : -1;
                const cl = (i) => (girando ? 'is-rolling' : i === elegido ? `${clase} is-elegido` : 'is-descartado');
                return (
                  <div className="zd-par">
                    {caraD20(visto, cl(0))}
                    {caraD20(visto2, cl(1))}
                    {!girando && res && <p className="zd-par-nota">{res.ventaja === 'ventaja' ? 'Ventaja: vale el mayor' : 'Desventaja: vale el menor'}</p>}
                  </div>
                );
              })()
            ) : modo === 'golpe' || (modo === 'libre' && tirada.caras === 20) ? caraD20(visto, clase) : (
              <div className={`zd-dado-num ${clase}`}><span>{visto}</span></div>
            )}
          </div>
        )}
        {res && !girando && modo !== 'preparar' && (
          <div className="zd-detalle" aria-live="polite">
            {res.tipo === 'golpe' && res.golpes.length === 1 && (
              <>
                <p className="zd-total"><b>{res.total}</b> para impactar</p>
                <p className="zd-cuenta">
                  d20 {res.dados.length > 1 ? `(${res.dados.join(' y ')}: ${res.ventaja === 'ventaja' ? 'Ventaja, el mayor' : 'Desventaja, el menor'}) ` : ''}{res.usado} {fmt(res.mod)}
                </p>
                {res.nat20 && <p className="zd-crit">¡20 natural! Impacto crítico: los dados de daño se duplican.</p>}
                {res.nat1 && <p className="zd-pifia">1 natural: fallas sin importar el total.</p>}
              </>
            )}
            {res.tipo === 'golpe' && res.golpes.length > 1 && (
              <>
                <p className="zd-cuenta">Un ataque por {nombreVez.toLowerCase()}; compáralos con la CA de cada objetivo:</p>
                {res.golpes.map((g, i) => (
                  <p key={i} className={`zd-cuenta zd-golpe-n ${g.nat20 ? 'is-crit' : g.nat1 ? 'is-fail' : ''}`}>
                    <span className="zd-parte">{nombreVez} {i + 1}:</span> <b>{g.total}</b> = d20 {g.usado} {fmt(res.mod)}{g.nat20 ? ' · ¡crítico!' : g.nat1 ? ' · falla' : ''}
                  </p>
                ))}
              </>
            )}
            {res.tipo === 'dano' && (
              <>
                <p className="zd-total"><b>{res.total}</b> {esCura ? tirada.tipoDano : res.partes.length > 1 ? 'de daño en total' : tirada.tipoDano || 'de daño'}</p>
                {res.fijos !== 0 && <p className="zd-suma"><span>dados <b>{res.dados}</b></span><span>{res.fijos > 0 ? '+' : '−'} bono <b>{Math.abs(res.fijos)}</b></span><span>= <b>{res.total}</b></span></p>}
                {res.partes.map((pt, i) => (
                  <p key={i} className="zd-cuenta">
                    <span className="zd-parte">{pt.name}{pt.tipo && !esCura ? ` (${pt.tipo})` : ''}:</span> <b>{pt.total}</b>
                    {pt.tiros.length ? <> = <span className="zd-tiros">{pt.tiros.length > 1 ? `[${pt.tiros.join('+')}] ${pt.dados}` : pt.dados}</span>{pt.mod ? <span className="zd-fijo"> {signo(pt.mod)}</span> : ''}</> : ''}
                  </p>
                ))}
              </>
            )}
            {res.tipo === 'libre' && <p className="zd-total"><b>{res.total}</b> en el d{res.caras}</p>}
          </div>
        )}
        <div className="zd-acciones">
          {modo === 'golpe' && (
            <div className="zd-ventaja" role="group" aria-label="Ventaja">
              {[['desventaja', 'Desventaja'], ['normal', 'Normal'], ['ventaja', 'Ventaja']].map(([k, l]) => (
                <button key={k} className={ventaja === k ? 'is-on' : ''} onClick={() => { setVentaja(k); tirar(false, 'golpe', k); }}>{l}</button>
              ))}
            </div>
          )}
          {modo === 'preparar' && (
            <div className="zd-extras">
              {veces > 1 && (
                <div className="zd-impactan">
                  <span>{nombreVez}s que impactan</span>
                  <button onClick={() => setImpactan((n) => Math.max(1, n - 1))} aria-label="Uno menos">−</button>
                  <b>{impactan}</b>
                  <button onClick={() => setImpactan((n) => Math.min(veces + 9, n + 1))} aria-label="Uno más">+</button>
                </div>
              )}
              <button className={`zd-critico ${critico ? 'is-on' : ''}`} onClick={() => setCritico((v) => !v)}>
                <span>{critico ? '✓' : ''}</span> Impacto crítico <small>(dados ×2)</small>
              </button>
              <p>Sumar al daño</p>
              <div className="zd-chips">
                {extras.map((x) => (
                  <button key={x.id} className={sumar.some((y) => y.id === x.id) ? 'is-on' : ''} onClick={() => alternar(x)}>
                    {x.name} <b>{x.dmg}</b>{x.tipo ? <em className="zd-tipo">{x.tipo}</em> : null}
                  </button>
                ))}
                {[4, 6, 8, 10, 12].map((c) => <button key={c} className="zd-libre" onClick={() => sumarDado(c)}>+d{c}</button>)}
              </div>
              {sumar.filter((x) => x.id.startsWith('libre-')).length > 0 && (
                <p className="zd-sumados">Dados libres: {sumar.filter((x) => x.id.startsWith('libre-')).map((x) => x.dmg).join(' + ')}{' '}
                  <button className="zd-quitar" onClick={() => setSumar((l) => l.filter((x) => !x.id.startsWith('libre-')))}>quitar</button></p>
              )}
            </div>
          )}
          <div className="zd-botones">
            {tirada.dano && modo === 'golpe' && res && !girando && !res.nat1 && (
              <button className="zd-btn zd-btn-main" onClick={() => prepararDano(res.nat20)}>
                <span><IconoDado /> {res.nat20 ? '¡crítico!' : 'impacta'}</span><b>Preparar daño</b>
              </button>
            )}
            {modo === 'preparar' && (
              <button className="zd-btn zd-btn-main" onClick={() => tirar(critico, 'dano')}>
                <span><IconoDado /> {critico ? 'crítico · dados ×2' : `${fuentesDano.length} ${fuentesDano.length === 1 ? 'fuente' : 'fuentes'}`}</span><b>{critico ? 'Tirar daño crítico' : 'Tirar daño'}</b>
              </button>
            )}
            {modo === 'dano' && !girando && (
              <button className="zd-btn zd-btn-main" onClick={() => tirar(res?.critico, 'dano')}><span><IconoDado /> {esCura ? 'curación' : res?.critico ? 'crítico · dados ×2' : 'daño'}</span><b>Tirar de nuevo</b></button>
            )}
            {(modo === 'golpe' || modo === 'libre') && (
              <button className="zd-btn" disabled={girando} onClick={() => tirar(false, modo)}><span><IconoDado /> {modo === 'golpe' ? 'golpe' : 'dado'}</span><b>Tirar otra vez</b></button>
            )}
            {modo === 'dano' && !esCura && !girando && (
              <button className="zd-btn" onClick={() => prepararDano(res?.critico)}><span>extras</span><b>Cambiar extras</b></button>
            )}
            {(modo === 'dano' || modo === 'preparar') && tirada.golpe != null && (
              <button className="zd-btn" onClick={() => { setCritico(false); tirar(false, 'golpe'); }}><span><IconoDado /> golpe</span><b>Nuevo ataque</b></button>
            )}
            <button className="zd-btn zd-btn-ghost" onClick={onCerrar}><span>mesa</span><b>Cerrar</b></button>
          </div>
        </div>
      </section>
    </div>
  );
}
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
  // tirada: { titulo, tipo: 'golpe'|'dano'|'libre', golpe, dano, caras }
  // golpe → preparar (elegir extras) → daño. El daño directo también pasa por «preparar», salvo curaciones.
  const esCura = /PG recuperados/i.test(tirada.tipoDano || '');
  const inicial = tirada.tipo === 'dano' && !esCura ? 'preparar' : tirada.tipo;
  const [modo, setModo] = useState(inicial);
  const [critico, setCritico] = useState(false);
  const [ventaja, setVentaja] = useState('normal');
  // Extras que se suman al daño: los de "al impactar" (Ataque Furtivo, Maleficio, Furia…) y dados libres
  const [sumar, setSumar] = useState([]); // [{ id, name, dmg, tipo }]
  const alternar = (x) => setSumar((l) => (l.some((y) => y.id === x.id) ? l.filter((y) => y.id !== x.id) : [...l, x]));
  const sumarDado = (caras) => setSumar((l) => [...l, { id: `libre-${Date.now()}-${caras}`, name: `+1d${caras}`, dmg: `1d${caras}`, tipo: '' }]);
  const [res, setRes] = useState(null);
  const [girando, setGirando] = useState(false);
  const [visto, setVisto] = useState('?');
  const timer = useRef(null);

  const tirar = (comoCritico = false, tipoForzado, ventajaUsada = ventaja) => {
    const tipo = tipoForzado || modo;
    setModo(tipo);
    setGirando(true);
    let r;
    if (tipo === 'golpe') {
      const a = azar(20);
      const b = azar(20);
      const usado = ventajaUsada === 'ventaja' ? Math.max(a, b) : ventajaUsada === 'desventaja' ? Math.min(a, b) : a;
      r = { tipo, ventaja: ventajaUsada, dados: ventajaUsada === 'normal' ? [a] : [a, b], usado, mod: tirada.golpe, total: usado + tirada.golpe, nat20: usado === 20, nat1: usado === 1 };
    } else if (tipo === 'libre') {
      const v = azar(tirada.caras);
      r = { tipo, dados: [v], total: v, caras: tirada.caras };
    } else {
      // Daño base + extras elegidos; en crítico se duplican los dados (no los números fijos)
      const fuentes = [{ name: tirada.titulo, dmg: tirada.dano, tipo: tirada.tipoDano }, ...sumar];
      const partes = fuentes.map((fu) => {
        const f = leerTirada(fu.dmg, true) || { grupos: [], suma: 0 };
        const tiros = [];
        f.grupos.forEach((g) => {
          const veces = Math.abs(g.n) * (comoCritico ? 2 : 1);
          for (let i = 0; i < veces; i++) tiros.push({ v: azar(g.caras) * Math.sign(g.n), caras: g.caras });
        });
        return { name: fu.name, tipo: fu.tipo, tiros, mod: f.suma, total: tiros.reduce((t, x) => t + x.v, 0) + f.suma };
      });
      r = { tipo, partes, total: Math.max(0, partes.reduce((t, x) => t + x.total, 0)), critico: comoCritico };
    }
    // Animación: números al azar ~0,7 s y luego el resultado
    clearInterval(timer.current);
    const caras = tipo === 'golpe' ? 20 : tipo === 'libre' ? tirada.caras : (leerTirada(tirada.dano)?.grupos[0]?.caras || 6);
    const inicio = Date.now();
    timer.current = setInterval(() => {
      setVisto(azar(caras));
      if (Date.now() - inicio > 700) {
        clearInterval(timer.current);
        setGirando(false);
        setRes(r);
        setVisto(r.tipo === 'golpe' ? r.usado : r.total);
        if (navigator.vibrate) navigator.vibrate(r.nat20 ? [40, 40, 80] : 30);
      }
    }, 60);
  };

  useEffect(() => { if (inicial !== 'preparar') tirar(false, inicial); return () => clearInterval(timer.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fmt = (n) => (n >= 0 ? `+${n}` : `${n}`);
  // Fórmula legible de una fuente de daño; en crítico se duplican solo los dados
  const formula = (dmg, x2) => {
    const f = leerTirada(dmg, true);
    if (!f) return dmg;
    const dados = f.grupos.map((g) => `${Math.abs(g.n) * (x2 ? 2 : 1)}d${g.caras}`).join(' + ');
    return `${dados}${f.suma ? ` ${f.suma > 0 ? '+' : '−'} ${Math.abs(f.suma)}` : ''}` || String(f.suma);
  };
  const fuentesDano = [{ id: 'base', name: tirada.titulo, dmg: tirada.dano, tipo: tirada.tipoDano }, ...sumar];
  const prepararDano = (x2) => { clearInterval(timer.current); setGirando(false); setCritico(!!x2); setRes(null); setModo('preparar'); };
  const clase = girando ? 'is-rolling' : res?.nat20 ? 'is-crit' : res?.nat1 ? 'is-fail' : '';

  return (
    <div className="zd-back" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <section className="zd-panel" role="dialog" aria-label={`Tirada: ${tirada.titulo}`}>
        <p className="eyebrow">{modo === 'golpe' ? 'Tirada de ataque' : modo === 'libre' ? `d${tirada.caras}` : modo === 'preparar' ? (critico ? 'Preparar daño crítico' : 'Preparar daño') : res?.critico ? 'Daño crítico' : 'Daño'}</p>
        <h2>{tirada.titulo}</h2>
        {modo === 'preparar' ? (
          <div className="zd-receta" aria-live="polite">
            {fuentesDano.map((fu) => (
              <p key={fu.id}><span>{fu.id === 'base' ? 'Arma / conjuro' : fu.name}{fu.tipo && fu.id !== 'base' ? ` (${fu.tipo})` : fu.id === 'base' && fu.tipo ? ` (${fu.tipo})` : ''}</span><b>{formula(fu.dmg, critico)}</b></p>
            ))}
            {critico && <p className="zd-receta-nota">Crítico: se duplican todos los dados del ataque, también los extras; los números fijos se suman una sola vez.</p>}
          </div>
        ) : (
        <div className="zd-mesa">
          {modo === 'golpe' || (modo === 'libre' && tirada.caras === 20) ? caraD20(visto, clase) : (
            <div className={`zd-dado-num ${clase}`}><span>{visto}</span></div>
          )}
        </div>
        )}
        {res && !girando && modo !== 'preparar' && (
          <div className="zd-detalle" aria-live="polite">
            {res.tipo === 'golpe' && (
              <>
                <p className="zd-total"><b>{res.total}</b> para impactar</p>
                <p className="zd-cuenta">
                  d20 {res.dados.length > 1 ? `(${res.dados.join(' y ')}: ${res.ventaja === 'ventaja' ? 'Ventaja, el mayor' : 'Desventaja, el menor'}) ` : ''}{res.usado} {fmt(res.mod)}
                </p>
                {res.nat20 && <p className="zd-crit">¡20 natural! Impacto crítico: los dados de daño se duplican.</p>}
                {res.nat1 && <p className="zd-pifia">1 natural: fallas sin importar el total.</p>}
              </>
            )}
            {res.tipo === 'dano' && (
              <>
                <p className="zd-total"><b>{res.total}</b> {res.partes.length > 1 ? 'de daño en total' : tirada.tipoDano || 'de daño'}</p>
                {res.partes.map((pt, i) => (
                  <p key={i} className="zd-cuenta">
                    <span className="zd-parte">{pt.name}{pt.tipo ? ` (${pt.tipo})` : ''}:</span> <b>{pt.total}</b>
                    {pt.tiros.length ? ` = ${pt.tiros.map((x) => `${x.v}`).join('+')}${pt.mod ? fmt(pt.mod) : ''}` : ''}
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
              <button className={`zd-critico ${critico ? 'is-on' : ''}`} onClick={() => setCritico((v) => !v)}>
                <span>{critico ? '✓' : ''}</span> Impacto crítico <small>(dados ×2)</small>
              </button>
              <p>Sumar al daño</p>
              <div className="zd-chips">
                {extras.map((x) => (
                  <button key={x.id} className={sumar.some((y) => y.id === x.id) ? 'is-on' : ''} onClick={() => alternar(x)}>
                    {x.name} <b>{x.dmg}</b>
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
              <button className="zd-btn zd-btn-main" onClick={() => tirar(res?.critico, 'dano')}><span><IconoDado /> {res?.critico ? 'crítico · dados ×2' : 'daño'}</span><b>Tirar de nuevo</b></button>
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
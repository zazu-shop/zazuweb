// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\Dados.jsx
// Tirador de dados animado del modo mazo: d20 + golpe (con Ventaja/Desventaja), daño y crítico, y dados sueltos.
import { useEffect, useRef, useState } from 'react';

const azar = (caras) => 1 + Math.floor(Math.random() * caras);

// "2d6+3", "1d10", "+1d6", "1d4+1", "3d8 / 1d10" → { grupos: [{n, caras}], suma }
export function leerTirada(texto) {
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

export default function Dados({ tirada, onCerrar }) {
  // tirada: { titulo, tipo: 'golpe'|'dano'|'libre', golpe, dano, caras }
  const [modo, setModo] = useState(tirada.tipo); // golpe → luego daño
  const [ventaja, setVentaja] = useState('normal');
  const [res, setRes] = useState(null);
  const [girando, setGirando] = useState(false);
  const [visto, setVisto] = useState('?');
  const timer = useRef(null);

  const tirar = (comoCritico = false, tipoForzado) => {
    const tipo = tipoForzado || modo;
    setModo(tipo);
    setGirando(true);
    let r;
    if (tipo === 'golpe') {
      const a = azar(20);
      const b = azar(20);
      const usado = ventaja === 'ventaja' ? Math.max(a, b) : ventaja === 'desventaja' ? Math.min(a, b) : a;
      r = { tipo, dados: ventaja === 'normal' ? [a] : [a, b], usado, mod: tirada.golpe, total: usado + tirada.golpe, nat20: usado === 20, nat1: usado === 1 };
    } else if (tipo === 'libre') {
      const v = azar(tirada.caras);
      r = { tipo, dados: [v], total: v, caras: tirada.caras };
    } else {
      const f = leerTirada(tirada.dano);
      const tiros = [];
      f.grupos.forEach((g) => {
        const veces = Math.abs(g.n) * (comoCritico ? 2 : 1);
        for (let i = 0; i < veces; i++) tiros.push({ v: azar(g.caras) * Math.sign(g.n), caras: g.caras });
      });
      r = { tipo, tiros, mod: f.suma, total: Math.max(0, tiros.reduce((t, x) => t + x.v, 0) + f.suma), critico: comoCritico };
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

  useEffect(() => { tirar(false, tirada.tipo); return () => clearInterval(timer.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fmt = (n) => (n >= 0 ? `+${n}` : `${n}`);
  const clase = girando ? 'is-rolling' : res?.nat20 ? 'is-crit' : res?.nat1 ? 'is-fail' : '';

  return (
    <div className="zd-back" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <section className="zd-panel" role="dialog" aria-label={`Tirada: ${tirada.titulo}`}>
        <p className="eyebrow">{modo === 'golpe' ? 'Tirada de ataque' : modo === 'libre' ? `d${tirada.caras}` : res?.critico ? 'Daño crítico' : 'Daño'}</p>
        <h2>{tirada.titulo}</h2>
        <div className="zd-mesa">
          {modo === 'golpe' || (modo === 'libre' && tirada.caras === 20) ? caraD20(visto, clase) : (
            <div className={`zd-dado-num ${clase}`}><span>{visto}</span></div>
          )}
        </div>
        {res && !girando && (
          <div className="zd-detalle" aria-live="polite">
            {res.tipo === 'golpe' && (
              <>
                <p className="zd-total"><b>{res.total}</b> para impactar</p>
                <p className="zd-cuenta">
                  d20 {res.dados.length > 1 ? `(${res.dados.join(' y ')}, ${ventaja === 'ventaja' ? 'el mayor' : 'el menor'}) ` : ''}{res.usado} {fmt(res.mod)}
                </p>
                {res.nat20 && <p className="zd-crit">¡20 natural! Impacto crítico: los dados de daño se duplican.</p>}
                {res.nat1 && <p className="zd-pifia">1 natural: fallas sin importar el total.</p>}
              </>
            )}
            {res.tipo === 'dano' && (
              <>
                <p className="zd-total"><b>{res.total}</b> {tirada.tipoDano || 'de daño'}</p>
                <p className="zd-cuenta">{res.tiros.map((x) => `${x.v} (d${x.caras})`).join(' + ')}{res.mod ? ` ${fmt(res.mod)}` : ''}</p>
              </>
            )}
            {res.tipo === 'libre' && <p className="zd-total"><b>{res.total}</b> en el d{res.caras}</p>}
          </div>
        )}
        <div className="zd-acciones">
          {modo === 'golpe' && (
            <div className="zd-ventaja" role="group" aria-label="Ventaja">
              {[['desventaja', 'Desventaja'], ['normal', 'Normal'], ['ventaja', 'Ventaja']].map(([k, l]) => (
                <button key={k} className={ventaja === k ? 'is-on' : ''} onClick={() => setVentaja(k)}>{l}</button>
              ))}
            </div>
          )}
          <div className="zd-botones">
            <button className="zm-btn" disabled={girando} onClick={() => tirar(false, modo)}>Tirar otra vez</button>
            {tirada.dano && modo === 'golpe' && res && !girando && !res.nat1 && (
              <button className="zm-cast" onClick={() => tirar(res.nat20, 'dano')}>{res.nat20 ? 'Tirar daño crítico' : 'Impacta: tirar daño'}</button>
            )}
            <button className="zm-btn zd-cerrar" onClick={onCerrar}>Cerrar</button>
          </div>
        </div>
      </section>
    </div>
  );
}
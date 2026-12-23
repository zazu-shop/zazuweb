// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\PanelDados.jsx
// Dados sueltos de la mesa: se arma la tirada tocando dados (2d6 + 1d20…), con modificador, ventaja o desventaja
// en el d20 y un motivo. Para el jugador sale pública por defecto; para el DM, oculta. También sirve para anotar
// el resultado de un dado físico. Usa los mismos dados dibujados del modo mazo.
import { useState } from 'react';
import { CaraDado } from '../comun/componentes/Dados';

const CARAS = [4, 6, 8, 10, 12, 20, 100];
const azar = (c) => 1 + Math.floor(Math.random() * c);
const firma = (n) => (n >= 0 ? `+${n}` : `${n}`);

export default function PanelDados({ esDm, eventos = [], onTirar }) {
  const [pila, setPila] = useState({});
  const [mod, setMod] = useState(0);
  const [modo, setModo] = useState('normal');
  const [oculta, setOculta] = useState(esDm);
  const [motivo, setMotivo] = useState('');
  const [res, setRes] = useState(null);
  const [fisico, setFisico] = useState('');

  const grupos = CARAS.filter((c) => pila[c] > 0).map((c) => ({ caras: c, n: pila[c] }));
  const soloD20 = grupos.length === 1 && grupos[0].caras === 20 && grupos[0].n === 1;
  const receta = grupos.map((g) => `${g.n}d${g.caras === 100 ? '%' : g.caras}`).join(' + ') + (mod ? ` ${firma(mod)}` : '');
  const sumar = (c, d) => setPila((p) => ({ ...p, [c]: Math.max(0, Math.min(20, (p[c] || 0) + d)) }));

  const tirar = () => {
    if (!grupos.length) return;
    const partes = grupos.map((g) => {
      if (soloD20 && modo !== 'normal') {
        const a = azar(20); const b = azar(20);
        const usado = modo === 'ventaja' ? Math.max(a, b) : Math.min(a, b);
        return { caras: 20, tiros: [usado], descartado: usado === a ? b : a };
      }
      return { caras: g.caras, tiros: Array.from({ length: g.n }, () => azar(g.caras)) };
    });
    const total = partes.reduce((s, p) => s + p.tiros.reduce((a, b) => a + b, 0), 0) + mod;
    const nat = soloD20 ? partes[0].tiros[0] : null;
    const detalle = partes.map((p) => `[${p.tiros.join(', ')}${p.descartado != null ? ` · descarta ${p.descartado}` : ''}]`).join(' ');
    const extra = nat === 20 ? ' (20 natural)' : nat === 1 ? ' (1 natural)' : '';
    const como = soloD20 && modo !== 'normal' ? ` con ${modo}` : '';
    onTirar(`${motivo.trim() || 'Tirada libre'}: ${receta}${como} → ${detalle} = ${total}${extra}`, oculta, { total, tipo: 'libre', caras: partes[0].caras, nat20: nat === 20, nat1: nat === 1, titulo: motivo.trim() || 'Tirada libre' });
    setRes({ partes, total, nat, n: (res?.n || 0) + 1 });
  };
  const anotarFisico = () => {
    const n = Number(fisico);
    if (!fisico || Number.isNaN(n)) return;
    onTirar(`${motivo.trim() || 'Dado físico'}: sacó ${n} en la mesa${mod ? ` ${firma(mod)} = ${n + mod}` : ''}`, oculta);
    setFisico('');
  };
  const recientes = eventos.filter((e) => e.tipo === 'tirada').slice(-8).reverse();

  return (
    <div className="zmd">
      <div className="zmd-dados" role="group" aria-label="Elige los dados">
        {CARAS.map((c) => (
          <button key={c} className={`zmd-dado${pila[c] ? ' is-on' : ''}`} onClick={() => sumar(c, 1)} onContextMenu={(e) => { e.preventDefault(); sumar(c, -1); }} title={`Agregar 1d${c} (clic derecho para quitar)`}>
            <CaraDado caras={c} n={c === 100 ? 'd%' : `d${c}`} />
            {pila[c] > 0 && <i className="zmd-cuenta">×{pila[c]}</i>}
          </button>
        ))}
      </div>
      <div className="zmd-receta">
        <b>{receta || 'Toca los dados para armar la tirada'}</b>
        {grupos.length > 0 && <button className="zmd-limpiar" onClick={() => { setPila({}); setMod(0); setRes(null); }}>Limpiar</button>}
      </div>
      <div className="zmd-fila">
        <label className="zmd-mod">Modificador
          <span><button onClick={() => setMod((m) => m - 1)} aria-label="Restar 1">−</button><b>{firma(mod)}</b><button onClick={() => setMod((m) => m + 1)} aria-label="Sumar 1">+</button></span>
        </label>
        {soloD20 && (
          <div className="zmd-modo" role="group" aria-label="Ventaja o desventaja">
            {[['desventaja', 'Desv.'], ['normal', 'Normal'], ['ventaja', 'Ventaja']].map(([k, t]) => (
              <button key={k} className={modo === k ? 'is-on' : ''} onClick={() => setModo(k)} aria-pressed={modo === k}>{t}</button>
            ))}
          </div>
        )}
      </div>
      <input className="zmd-motivo" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Motivo (Percepción, trampa, botín…)" aria-label="Motivo de la tirada" />
      <div className="zmd-fila">
        <div className="zmd-vis" role="group" aria-label="Quién ve la tirada">
          <button className={!oculta ? 'is-on' : ''} onClick={() => setOculta(false)} aria-pressed={!oculta}>Pública</button>
          <button className={oculta ? 'is-on' : ''} onClick={() => setOculta(true)} aria-pressed={oculta}>Solo el DM</button>
        </div>
        <button className="zmesa-btn is-oro zmd-tirar" onClick={tirar} disabled={!grupos.length}>Tirar</button>
      </div>
      {res && (
        <div className="zmd-res" key={res.n}>
          <div className="zmd-res-dados">
            {res.partes.flatMap((p, i) => p.tiros.map((t, j) => <CaraDado key={`${i}-${j}`} caras={p.caras} n={t} clase={p.caras === 20 && t === 20 ? 'is-crit' : p.caras === 20 && t === 1 ? 'is-pifia' : ''} />))}
          </div>
          <p><b>{res.total}</b>{res.nat === 20 ? ' · 20 natural' : res.nat === 1 ? ' · 1 natural' : ''}{oculta ? ' · solo la ve el DM' : ''}</p>
        </div>
      )}
      <div className="zmd-fisico">
        <span>¿Tiraste un dado de verdad?</span>
        <input type="number" value={fisico} onChange={(e) => setFisico(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && anotarFisico()} placeholder="17" aria-label="Resultado del dado físico" />
        <button className="zmesa-btn" onClick={anotarFisico} disabled={!fisico}>Anotar</button>
      </div>
      {esDm && recientes.length > 0 && ( /* el jugador ya las ve en la crónica; al DM le sirve por las «solo DM» */
        <>
          <h3 className="zmd-sub">Últimas tiradas</h3>
          <ol className="zmesa-cronica-lista">
            {recientes.map((e) => <li key={e.id} className={`is-tirada${e.visibilidad === 'dm' ? ' is-dm' : ''}`}>{e.visibilidad === 'dm' && <i>solo DM</i>}{e.texto}</li>)}
          </ol>
        </>
      )}
    </div>
  );
}
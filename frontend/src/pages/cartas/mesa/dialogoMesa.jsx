// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\dialogoMesa.jsx
// Preguntas de la mesa con la estética de la página (en vez de las ventanas del navegador):
//   confirmar('¿Cerrar la mesa?', { si: 'Cerrar', peligro: true })  → Promise<boolean>
//   pedirTexto('Nombre del nivel', 'Sótano')                          → Promise<string | null>
//   pedirPista({ tipo, texto, hab, cd, objeto })                       → Promise<pista | null>
// <DialogosMesa /> va una sola vez dentro de la mesa y muestra la pregunta pendiente.
import { useEffect, useRef, useState } from 'react';
import { HAB_PISTA } from './reglasTablero';

let mostrar = null; // lo registra <DialogosMesa />
const cola = [];

function abrir(d) {
  return new Promise((resolve) => {
    const item = { ...d, resolve };
    if (mostrar) mostrar(item); else cola.push(item);
  });
}
export const confirmar = (texto, { si = 'Sí', no = 'Cancelar', peligro = false, titulo = '' } = {}) => abrir({ tipo: 'si-no', texto, si, no, peligro, titulo });
export const pedirTexto = (texto, inicial = '', { si = 'Aceptar', no = 'Cancelar' } = {}) => abrir({ tipo: 'texto', texto, inicial, si, no });
// Pista del DM en una casilla: qué hay (o qué falta), con qué prueba se encuentra y qué objeto da
export const pedirPista = (inicial = {}) => abrir({ tipo: 'pista', titulo: inicial.id ? 'Editar la pista' : 'Pista en esta casilla', texto: 'Solo tú la ves en el mapa (al pasar el mouse). Los jugadores la encuentran investigando o mirando con atención.', inicial: { tipo: 'hay', texto: '', hab: 'Investigación', cd: 12, objeto: '', ...inicial }, si: 'Guardar', no: 'Cancelar' });

export function DialogosMesa() {
  const [d, setD] = useState(null);
  const [valor, setValor] = useState('');
  const campo = useRef(null);
  useEffect(() => {
    mostrar = (item) => { setValor(item.inicial || ''); setD(item); };
    if (cola.length) mostrar(cola.shift());
    return () => { mostrar = null; };
  }, []);
  useEffect(() => { if (d?.tipo === 'texto') setTimeout(() => campo.current?.select(), 30); }, [d]);
  if (!d) return null;
  const cerrar = (res) => { d.resolve(res); setD(null); if (cola.length) setTimeout(() => mostrar?.(cola.shift()), 0); };
  const aceptar = () => cerrar(d.tipo === 'texto' ? (valor.trim() || null) : d.tipo === 'pista' ? (String(valor.texto || '').trim() ? { ...valor, texto: valor.texto.trim(), objeto: String(valor.objeto || '').trim(), cd: Math.max(1, Math.min(30, Number(valor.cd) || 12)) } : null) : true);
  const cancelar = () => cerrar(d.tipo === 'texto' || d.tipo === 'pista' ? null : false);
  const cambiar = (patch) => setValor({ ...valor, ...patch });
  return (
    <div className="zmesa-velo is-dialogo" onClick={(e) => e.target === e.currentTarget && cancelar()}
      onKeyDown={(e) => { if (e.key === 'Escape') cancelar(); if (e.key === 'Enter' && d.tipo !== 'texto') aceptar(); }}>
      <section className={`zmesa-ruta zmesa-dialogo${d.peligro ? ' is-peligro' : ''}`} role="alertdialog" aria-modal="true" aria-label={d.titulo || d.texto}>
        {d.titulo && <h2>{d.titulo}</h2>}
        <p className="zmesa-dialogo-txt">{d.texto}</p>
        {d.tipo === 'texto' && (
          <input ref={campo} className="zmesa-dialogo-campo" value={valor} onChange={(e) => setValor(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') aceptar(); }} aria-label={d.texto} />
        )}
        {d.tipo === 'pista' && (
          <div className="zmesa-dialogo-pista">
            <div className="zmesa-fila" role="radiogroup" aria-label="Tipo de pista">
              {[['hay', 'Aquí hay algo'], ['falta', 'Falta algo aquí']].map(([k, t]) => <button key={k} type="button" role="radio" aria-checked={valor.tipo === k} className={`zmesa-chip${valor.tipo === k ? ' is-on' : ''}`} onClick={() => cambiar({ tipo: k })}>{t}</button>)}
            </div>
            <label className="zmesa-lbl">{valor.tipo === 'falta' ? 'Qué necesita el lugar' : 'Qué encuentran'}
              <textarea rows={3} value={valor.texto} placeholder={valor.tipo === 'falta' ? 'El altar se activa si ponen un objeto de oro.' : 'Bajo la tabla suelta hay una llave oxidada.'} onChange={(e) => cambiar({ texto: e.target.value })} />
            </label>
            <div className="zmesa-fila">
              <label className="zmesa-lbl">Prueba<select value={valor.hab} onChange={(e) => cambiar({ hab: e.target.value })}>{HAB_PISTA.map((h) => <option key={h}>{h}</option>)}</select></label>
              <label className="zmesa-lbl">CD<input type="number" min="1" max="30" value={valor.cd} onChange={(e) => cambiar({ cd: e.target.value })} /></label>
            </div>
            {valor.tipo === 'hay' && <label className="zmesa-lbl">Objeto que se llevan (opcional)<input value={valor.objeto || ''} placeholder="Llave oxidada" onChange={(e) => cambiar({ objeto: e.target.value })} /></label>}
          </div>
        )}
        <div className="zmesa-fila zmesa-dialogo-botones">
          <button className="zmesa-btn" onClick={cancelar}>{d.no}</button>
          <button className={`zmesa-btn ${d.peligro ? 'is-rojo' : 'is-oro'}`} onClick={aceptar} autoFocus={d.tipo !== 'texto'}>{d.si}</button>
        </div>
      </section>
    </div>
  );
}
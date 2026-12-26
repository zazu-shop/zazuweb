// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\SelectorConjuros.jsx
// Bloque de conjuros por nivel (Trucos, Nivel 1, Nivel 2…), cada uno plegable con su contador. Lo usan el editor
// (paso «Conjuros») y el asistente de subir de nivel, así se ven y se cuentan igual en los dos.
//   grupos: [[conjuro, …], …] por nivel · renderItem(conjuro) dibuja cada botón
//   contador(L, grupo) → texto del contador ('0/2', '3 elegidos') y si se pasa del tope
//   buscando: con búsqueda todo queda abierto y sin plegar
import { useState } from 'react';

export default function SelectorConjuros({ grupos, renderItem, contador, buscando = false, abiertoInicial = (L) => L === 0, abiertos: abiertosExt, setAbiertos: setAbiertosExt }) {
  const [abiertosInt, setAbiertosInt] = useState({});
  const abiertos = abiertosExt || abiertosInt;
  const setAbiertos = setAbiertosExt || setAbiertosInt;
  return (
    <div className="zc-selector-conj">
      {grupos.map((group) => {
        const L = group[0].lvl;
        const abierto = buscando ? true : (abiertos[L] ?? abiertoInicial(L));
        const titulo = L === 0 ? 'Trucos' : `Nivel ${L}`;
        const c = contador ? contador(L, group) : null;
        return (
          <div key={L} className={`zc-spell-group${buscando ? '' : ' is-plegable'}${abierto ? ' is-open' : ''}`}>
            {buscando ? <h5>{titulo}</h5> : (
              <button type="button" className="zc-spell-cab" aria-expanded={abierto} onClick={() => setAbiertos((m) => ({ ...m, [L]: !abierto }))}>
                <span>{titulo}</span>
                {c && <b className={c.pasado ? 'zc-warn' : ''}>{c.texto}</b>}
                <i aria-hidden="true">{abierto ? '▾' : '▸'}</i>
              </button>
            )}
            {abierto && <div className="zc-tags">{group.map(renderItem)}</div>}
          </div>
        );
      })}
    </div>
  );
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\CampoMesa.jsx
// El escenario. En combate: cuadrícula gruesa (franjas a lo largo, carriles a lo ancho, casillas de 15 pies) con la
// línea del frente al medio. En exploración: columnas por lugar («Entrada», «Sala»…), sin distancias.
// Se mueve tocando una carta y luego una casilla, o arrastrando la carta en escritorio.
import { useState } from 'react';
import CartaMesa from './CartaMesa';
import { columnas, filas, clave, nombreColumna, nombreCarril, tienePos, PIES_CASILLA } from './reglasMesa';

function Cartas({ lista, ctx, celda, siempreChica = false }) {
  const [abierta, setAbierta] = useState(false);
  // Varios del mismo grupo en la casilla: una carta apilada (se despliega al tocar el contador)
  const grupos = new Map();
  lista.forEach((p) => { const k = p.grupo || p.id; grupos.set(k, [...(grupos.get(k) || []), p]); });
  return [...grupos.values()].flatMap((g) => {
    if (g.length < 3 || abierta) return g.map((p) => <Carta key={p.id} p={p} ctx={ctx} chica={siempreChica || lista.length > 2} />);
    return [
      <div key={g[0].id} className="zmc-monton">
        <Carta p={g[0]} ctx={ctx} pila={g.length} chica={siempreChica || lista.length > 2} />
        <button type="button" className="zmc-desplegar" onClick={() => setAbierta(true)} aria-label={`Ver los ${g.length} de ${celda}`}>ver los {g.length}</button>
      </div>,
    ];
  });
}

function Carta({ p, ctx, pila = 0, chica = false }) {
  const puedeMover = ctx.esDm || p.id === ctx.yoId;
  return (
    <CartaMesa p={p} secreto={ctx.secretos[p.id]} verNumeros={ctx.esDm} pila={pila} chica={chica}
      activa={ctx.turnoIds.has(p.id)} seleccionada={ctx.sel === p.id} marcada={ctx.marcados.has(p.id) && ctx.sel !== p.id} yo={p.id === ctx.yoId}
      flanqueado={ctx.flanqueados.has(p.id)}
      onClick={(e) => ctx.onElegir(p, e)}
      arrastrable={puedeMover && ctx.modo === 'combate'}
      onDragStart={(e) => { e.dataTransfer.setData('text/plain', p.id); e.dataTransfer.effectAllowed = 'move'; ctx.onArrastrar(p.id); }} />
  );
}

export default function CampoMesa(props) {
  const { estado, participantes, moviendo, editarTerreno, onCasilla, onLugar, esDm } = props;
  const ctx = props;
  if (estado.modo !== 'combate') {
    const lugares = [...(estado.lugares || []), ''];
    return (
      <section className="zmesa-lugares" aria-label="Lugares de la escena">
        {lugares.map((l) => {
          const aqui = participantes.filter((p) => (p.pos?.lugar || '') === l);
          if (!l && !aqui.length) return null;
          return (
            <div key={l || 'sin'} className={`zmesa-lugar${moviendo ? ' is-destino' : ''}`}
              onClick={() => moviendo && onLugar(l)} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onLugar(l, e.dataTransfer.getData('text/plain')); }}>
              <h3>{l || 'Sin lugar'}</h3>
              <div className="zmesa-lugar-cartas"><Cartas lista={aqui} ctx={ctx} celda={l} /></div>
              {!aqui.length && <p className="zmesa-vacio">nadie aquí</p>}
            </div>
          );
        })}
      </section>
    );
  }

  const C = columnas(estado);
  const R = filas(estado);
  const F = C / 2;
  const celdas = estado.celdas || {};
  const ubicados = participantes.filter(tienePos);
  const sinUbicar = participantes.filter((p) => !tienePos(p));
  const mover = participantes.find((p) => p.id === moviendo);
  const pies = (c, r) => (mover && tienePos(mover) ? Math.max(Math.abs(mover.pos.c - c), Math.abs(mover.pos.r - r)) * PIES_CASILLA : null);
  return (
    <section className="zmesa-campo" aria-label="Campo de batalla">
      {sinUbicar.length > 0 && (
        <div className="zmesa-sinubicar">
          <span>Sin ubicar{esDm ? '' : ' (el DM o tú lo colocan)'}:</span>
          <div className="zmesa-lugar-cartas"><Cartas lista={sinUbicar} ctx={ctx} celda="sin ubicar" /></div>
        </div>
      )}
      <div className="zmesa-grid" style={{ gridTemplateColumns: `76px repeat(${C}, minmax(128px, 1fr))`, '--cols': C }}>
        <span />
        {Array.from({ length: C }, (_, c) => {
          const n = nombreColumna(c, estado);
          return <span key={c} className={`zmesa-col is-${n.lado}${c === F - 1 ? ' is-frente-izq' : ''}${c === F ? ' is-frente-der' : ''}`}>{n.nombre}</span>;
        })}
        {Array.from({ length: R }, (_, r) => [
          <span key={`l${r}`} className="zmesa-carril">{nombreCarril(r, estado)}</span>,
          ...Array.from({ length: C }, (_, c) => {
            const k = clave(c, r);
            const tipo = celdas[k] || '';
            const aqui = ubicados.filter((p) => p.pos.c === c && p.pos.r === r);
            const p = pies(c, r);
            const destino = editarTerreno || (!!moviendo && tipo !== 'bloqueada');
            return (
              <div key={k} className={`zmesa-celda lado-${c < F ? 'grupo' : 'enemigo'}${tipo ? ` is-${tipo}` : ''}${c === F - 1 ? ' is-frente-izq' : ''}${c === F ? ' is-frente-der' : ''}${destino ? ' is-destino' : ''}`}
                onClick={() => (editarTerreno ? ctx.onTerreno(c, r) : moviendo && onCasilla(c, r))}
                onDragOver={(e) => { if (tipo !== 'bloqueada') e.preventDefault(); }}
                onDrop={(e) => { e.preventDefault(); onCasilla(c, r, e.dataTransfer.getData('text/plain')); }}
                aria-label={`${nombreColumna(c, estado).nombre} ${nombreColumna(c, estado).lado === 'grupo' ? 'del grupo' : 'enemiga'}, ${nombreCarril(r, estado)}${tipo === 'dificil' ? ', terreno difícil' : tipo === 'bloqueada' ? ', bloqueada' : ''}`}>
                {tipo === 'dificil' && <span className="zmesa-terreno">difícil</span>}
                {tipo === 'bloqueada' && <span className="zmesa-terreno">bloqueada</span>}
                {moviendo && p != null && tipo !== 'bloqueada' && <span className="zmesa-pies">{p === 0 ? 'aquí' : `${p} p`}</span>}
                <Cartas lista={aqui} ctx={ctx} celda={k} siempreChica />
              </div>
            );
          }),
        ])}
      </div>
      <p className="zmesa-leyenda">Cada casilla mide {PIES_CASILLA} pies. En la misma casilla se está cuerpo a cuerpo. {esDm ? 'Toca una carta y luego una casilla para moverla, o arrástrala.' : 'Toca tu carta y luego una casilla para moverte, o arrástrala.'}</p>
    </section>
  );
}
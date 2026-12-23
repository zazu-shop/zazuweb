// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\CrearIlusion.jsx
// Ventana para crear una ilusión en la casilla elegida del mapa: qué carta se usa (Ilusión menor, Imagen silenciosa,
// Prestidigitación…), qué se crea (un objeto falso, un sonido, una marca o luces) y cómo es. Lo que se puede crear
// depende de la carta: Ilusión menor hace un objeto de una casilla o un sonido; Imagen silenciosa, algo de hasta
// 3×3 casillas sin sonido; Prestidigitación, una marca o un efecto pequeño.
import { useMemo, useState } from 'react';
import { TIPOS_ILUSION, SONIDOS_SUGERIDOS, MARCAS_SUGERIDAS, objetosIlusion, ladoMaximo, nuevaIlusion } from './senalesMesa';

export default function CrearIlusion({ magia = [], punto, onCrear, onCerrar }) {
  const [ci, setCi] = useState(0);
  const m = magia[ci] || magia[0];
  const [tipo, setTipo] = useState(m?.tipos?.[0] || 'objeto');
  const tipos = m?.tipos || [];
  const tipoOk = tipos.includes(tipo) ? tipo : tipos[0];
  const max = ladoMaximo(m);
  const objetos = useMemo(() => objetosIlusion(max), [max]);
  const [obj, setObj] = useState('cajas');
  const [rot, setRot] = useState(0);
  const [lado, setLado] = useState([1, 1]);
  const [texto, setTexto] = useState('');
  const [luces, setLuces] = useState(4);
  if (!m || !punto) return null;
  const objOk = objetos.some(([k]) => k === obj) ? obj : objetos[1]?.[0] || 'muro';
  const crear = () => {
    const il = nuevaIlusion({
      carta: m.n, tipo: tipoOk, obj: objOk, rot,
      texto: tipoOk === 'luz' ? String(luces) : texto.trim() || (tipoOk === 'sonido' ? SONIDOS_SUGERIDOS[0] : MARCAS_SUGERIDAS[0]),
      x: punto.x, y: punto.y, tn: punto.tn, w: Math.min(lado[0], max), h: Math.min(lado[1], max),
    });
    if (il) onCrear(il);
  };
  return (
    <div className="zmesa-ilu zflot" role="dialog" aria-label="Crear una ilusión">
      <header className="zmesa-ilu-cab">
        <b>Crear una ilusión</b>
        <button className="zmesa-hilo-x" onClick={onCerrar} aria-label="Cerrar">×</button>
      </header>
      {magia.length > 1 && (
        <div className="zmesa-fila" role="group" aria-label="Con qué carta">
          {magia.map((x, i) => <button key={x.n} className={`zmesa-chip${i === ci ? ' is-on' : ''}`} aria-pressed={i === ci} onClick={() => { setCi(i); setTipo(x.tipos[0]); }}>{x.n}</button>)}
        </div>
      )}
      {tipos.length > 1 && (
        <div className="zmesa-fila" role="group" aria-label="Qué creas">
          {tipos.map((k) => <button key={k} className={`zmesa-chip${k === tipoOk ? ' is-on' : ''}`} aria-pressed={k === tipoOk} onClick={() => setTipo(k)}>{TIPOS_ILUSION[k].nombre}</button>)}
        </div>
      )}
      <small className="zmesa-ayuda">{m.n}: {TIPOS_ILUSION[tipoOk]?.ayuda}{tipoOk === 'objeto' ? ` Hasta ${max}×${max} casillas.` : ''}</small>
      {tipoOk === 'objeto' && (
        <>
          <div className="zmesa-ilu-objetos" role="listbox" aria-label="Qué objeto">
            {objetos.map(([k, d]) => <button key={k} role="option" aria-selected={k === objOk} className={`zmesa-chip${k === objOk ? ' is-on' : ''}`} onClick={() => setObj(k)}>{d.nombre}</button>)}
          </div>
          {objOk === 'muro'
            ? max > 1 && (
              <div className="zmesa-fila">
                <span>Tamaño:</span>
                {[[1, 1], [2, 1], [1, 2], [3, 1], [1, 3], [2, 2], [3, 3], [4, 1], [1, 4]].filter(([w, h]) => w <= max && h <= max).map(([w, h]) => (
                  <button key={`${w}x${h}`} className={`zmesa-chip${lado[0] === w && lado[1] === h ? ' is-on' : ''}`} onClick={() => setLado([w, h])}>{w}×{h}</button>
                ))}
              </div>
            )
            : <div className="zmesa-fila"><button className="zmesa-chip" onClick={() => setRot((r) => (r + 90) % 360)}>Girar · {rot}°</button></div>}
        </>
      )}
      {(tipoOk === 'sonido' || tipoOk === 'marca') && (
        <>
          <div className="zmesa-fila" role="group" aria-label="Sugerencias">
            {(tipoOk === 'sonido' ? SONIDOS_SUGERIDOS : MARCAS_SUGERIDAS).map((t) => <button key={t} className={`zmesa-chip${texto === t ? ' is-on' : ''}`} onClick={() => setTexto(t)}>{t}</button>)}
          </div>
          <input value={texto} maxLength={24} onChange={(e) => setTexto(e.target.value)} placeholder={tipoOk === 'sonido' ? 'O escribe el sonido: ¡Pum!, una voz…' : 'O escribe una palabra'} aria-label="Texto" />
        </>
      )}
      {tipoOk === 'luz' && (
        <div className="zmesa-fila" role="group" aria-label="Cuántas luces">
          <span>Luces:</span>
          {[1, 2, 3, 4].map((n) => <button key={n} className={`zmesa-chip${luces === n ? ' is-on' : ''}`} onClick={() => setLuces(n)}>{n}</button>)}
        </div>
      )}
      <div className="zmesa-fila">
        <button className="zmesa-btn is-oro" onClick={crear}>Crear</button>
        <button className="zmesa-btn is-tenue" onClick={onCerrar}>Cancelar</button>
      </div>
    </div>
  );
}
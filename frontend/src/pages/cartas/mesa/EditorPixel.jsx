// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\EditorPixel.jsx
// Editor de pixel art para objetos propios del mapa: se dibuja a 16 píxeles por casilla (como los del juego), se
// puede partir de un dibujo del Taller y, al guardar, se le aplican las mejoras del Taller (sombra, luz y contorno).
// El objeto queda en «Mis objetos» del editor de mapas, se pone como cualquier mueble y sale igual al imprimir.
import { useEffect, useMemo, useRef, useState } from 'react';
import { OBJETOS } from './reglasTablero';
import { SPRITE_DE_OBJETO } from './sprites';
import { PX_CASILLA, PALETA_PX, aFilas, deFilas, desdeSprite, reescalar, mejorarPixeles } from './objetosPropios';
import './editorPixel.css';

const TAMANOS = [[1, 1], [2, 1], [1, 2], [2, 2]];
const PASOS = [['dificil', 'Se cruza con dificultad', 'mesas, cajas, arbustos: media cobertura'], ['bloquea', 'Bloquea el paso', 'muros, estatuas, rocas: tres cuartos de cobertura'], ['libre', 'Se pisa', 'alfombras, charcos, marcas en el suelo']];
const HERRAMIENTAS = [['lapiz', 'Lápiz', 'B'], ['borrar', 'Borrar', 'E'], ['balde', 'Relleno', 'G'], ['gotas', 'Tomar color', 'I']];
const BASES = Object.entries(OBJETOS).filter(([k, d]) => SPRITE_DE_OBJETO[k] && !d.propio).map(([k, d]) => [k, d.nombre, d.grupo]).sort((a, b) => a[2].localeCompare(b[2]) || a[1].localeCompare(b[1]));
const nuevoIdPropio = () => `px${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export default function EditorPixel({ inicial = null, onGuardar, onCerrar }) {
  const [w, setW] = useState(inicial?.w || 1);
  const [h, setH] = useState(inicial?.h || 1);
  const cols = w * PX_CASILLA; const rows = h * PX_CASILLA;
  const [px, setPx] = useState(() => (inicial?.raw ? deFilas(inicial.raw.f, inicial.raw.p) : inicial?.f ? deFilas(inicial.f, inicial.p) : Array(cols * rows).fill(null)));
  const [color, setColor] = useState('#8b5a2b');
  const [herr, setHerr] = useState('lapiz');
  const [nombre, setNombre] = useState(inicial?.nombre || '');
  const [paso, setPaso] = useState(inicial?.paso || 'dificil');
  const [sombra, setSombra] = useState(inicial?.mejoras ? !!inicial.mejoras.sombra : true);
  const [contorno, setContorno] = useState(inicial?.mejoras ? !!inicial.mejoras.contorno : true);
  const [base, setBase] = useState('');
  const historial = useRef([]);
  const pintando = useRef(false);
  const lienzo = useRef(null);

  const guardarPaso = () => { historial.current = [...historial.current.slice(-49), px]; };
  const deshacer = () => { const ult = historial.current.pop(); if (ult) setPx(ult); };
  useEffect(() => {
    const tecla = (e) => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); deshacer(); return; }
      if (e.key === 'Escape') { onCerrar(); return; }
      const t = HERRAMIENTAS.find(([, , atajo]) => atajo.toLowerCase() === e.key.toLowerCase()); if (t) setHerr(t[0]);
    };
    window.addEventListener('keydown', tecla); return () => window.removeEventListener('keydown', tecla);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  const celdaDe = (e) => {
    const r = lienzo.current.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * cols); const y = Math.floor(((e.clientY - r.top) / r.height) * rows);
    return x >= 0 && y >= 0 && x < cols && y < rows ? y * cols + x : -1;
  };
  const aplicar = (i, primero = false) => {
    if (i < 0) return;
    if (herr === 'gotas') { if (px[i]) { setColor(px[i]); setHerr('lapiz'); } return; }
    if (herr === 'balde') {
      if (!primero) return;
      const obj = px[i]; const nuevo = herr === 'balde' ? color : null;
      if (obj === nuevo) return;
      guardarPaso();
      const out = [...px]; const pila = [i];
      while (pila.length) { const j = pila.pop(); if (out[j] !== obj) continue; out[j] = nuevo; const x = j % cols; const y = Math.floor(j / cols); if (x > 0) pila.push(j - 1); if (x < cols - 1) pila.push(j + 1); if (y > 0) pila.push(j - cols); if (y < rows - 1) pila.push(j + cols); }
      setPx(out); return;
    }
    const v = herr === 'borrar' ? null : color;
    setPx((ant) => { if (ant[i] === v) return ant; const out = [...ant]; out[i] = v; return out; });
  };
  const ultimo = useRef(-1);
  const abajo = (e) => { e.preventDefault(); lienzo.current.setPointerCapture?.(e.pointerId); if (herr === 'lapiz' || herr === 'borrar') guardarPaso(); pintando.current = true; const i = celdaDe(e); ultimo.current = i; aplicar(i, true); };
  // Al arrastrar rápido, se rellenan las casillas entre un punto y el siguiente (sin huecos en la línea)
  const mover = (e) => {
    if (!pintando.current || (herr !== 'lapiz' && herr !== 'borrar')) return;
    const i = celdaDe(e); if (i < 0 || i === ultimo.current) return;
    const a0 = ultimo.current;
    if (a0 >= 0) {
      let x0 = a0 % cols; let y0 = Math.floor(a0 / cols); const x1 = i % cols; const y1 = Math.floor(i / cols);
      const dx = Math.abs(x1 - x0); const dy = -Math.abs(y1 - y0); const sx = x0 < x1 ? 1 : -1; const sy = y0 < y1 ? 1 : -1; let err = dx + dy;
      for (let n = 0; n < 200; n++) { aplicar(y0 * cols + x0); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
    } else aplicar(i);
    ultimo.current = i;
  };
  const arriba = () => { pintando.current = false; ultimo.current = -1; };

  const cambiarTam = (nw, nh) => { guardarPaso(); setPx(reescalar(px, cols, rows, nw * PX_CASILLA, nh * PX_CASILLA)); setW(nw); setH(nh); };
  const usarBase = (k) => {
    setBase(k); if (!k) return;
    const d = OBJETOS[k]; const nw = Math.max(1, Math.min(2, d.w)); const nh = Math.max(1, Math.min(2, d.h));
    guardarPaso(); setW(nw); setH(nh); setPx(desdeSprite(SPRITE_DE_OBJETO[k], nw * PX_CASILLA, nh * PX_CASILLA));
    if (!nombre) setNombre(`${d.nombre} propio`.slice(0, 40));
    setPaso(d.paso === 'bloquea' ? 'bloquea' : d.paso === 'libre' ? 'libre' : 'dificil');
  };
  const espejo = (vertical) => {
    guardarPaso();
    const out = []; for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) out.push(vertical ? px[(rows - 1 - y) * cols + x] : px[y * cols + (cols - 1 - x)]);
    setPx(out);
  };
  const final = useMemo(() => mejorarPixeles(px, cols, rows, { sombra, contorno }), [px, cols, rows, sombra, contorno]);
  const vacio = !px.some(Boolean);
  const guardar = () => {
    const fin = aFilas(final, cols); const raw = aFilas(px, cols);
    onGuardar({ id: inicial?.id || nuevoIdPropio(), nombre: nombre.trim().slice(0, 40) || 'Objeto propio', w, h, paso, f: fin.f, p: fin.p, raw, mejoras: { sombra, contorno } });
  };
  const rectsDe = (arr) => arr.map((c, i) => (c ? <rect key={i} x={i % cols} y={Math.floor(i / cols)} width="1.02" height="1.02" fill={c} /> : null));

  return (
    <div className="zpx-velo" role="dialog" aria-modal="true" aria-label="Crear objeto propio" onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }}>
      <section className="zpx">
        <header className="zpx-cab">
          <div><p className="zpx-eyebrow">Mis objetos · pixel art</p><h2>{inicial ? 'Editar objeto propio' : 'Crear objeto propio'}</h2></div>
          <button type="button" className="zpx-x" onClick={onCerrar} aria-label="Cerrar">×</button>
        </header>
        <div className="zpx-cuerpo">
          <div className="zpx-izq">
            <div className="zpx-herr" role="toolbar" aria-label="Herramientas">
              {HERRAMIENTAS.map(([k, t, atajo]) => <button key={k} type="button" className={herr === k ? 'is-on' : ''} aria-pressed={herr === k} onClick={() => setHerr(k)} title={`${t} (${atajo})`}>{t}</button>)}
              <button type="button" onClick={() => espejo(false)} title="Voltear de izquierda a derecha">Espejo ↔</button>
              <button type="button" onClick={() => espejo(true)} title="Voltear de arriba abajo">Espejo ↕</button>
              <button type="button" onClick={deshacer} disabled={!historial.current.length} title="Ctrl+Z">Deshacer</button>
              <button type="button" onClick={() => { guardarPaso(); setPx(Array(cols * rows).fill(null)); }}>Limpiar</button>
            </div>
            <svg ref={lienzo} className="zpx-lienzo" viewBox={`0 0 ${cols} ${rows}`} style={{ aspectRatio: `${cols} / ${rows}` }}
              onPointerDown={abajo} onPointerMove={mover} onPointerUp={arriba} onPointerCancel={arriba} onContextMenu={(e) => e.preventDefault()} shapeRendering="crispEdges">
              <defs><pattern id="zpx-ajedrez" width="2" height="2" patternUnits="userSpaceOnUse"><rect width="2" height="2" fill="#1f1829" /><rect width="1" height="1" fill="#2a2138" /><rect x="1" y="1" width="1" height="1" fill="#2a2138" /></pattern></defs>
              <rect width={cols} height={rows} fill="url(#zpx-ajedrez)" />
              {rectsDe(px)}
              {Array.from({ length: w - 1 }, (_, i) => <line key={`v${i}`} x1={(i + 1) * PX_CASILLA} x2={(i + 1) * PX_CASILLA} y1="0" y2={rows} stroke="#e8c468" strokeWidth=".12" strokeDasharray=".5 .5" />)}
              {Array.from({ length: h - 1 }, (_, i) => <line key={`h${i}`} y1={(i + 1) * PX_CASILLA} y2={(i + 1) * PX_CASILLA} x1="0" x2={cols} stroke="#e8c468" strokeWidth=".12" strokeDasharray=".5 .5" />)}
            </svg>
            <div className="zpx-paleta" role="radiogroup" aria-label="Color">
              {PALETA_PX.map((c) => <button key={c} type="button" role="radio" aria-checked={color === c} className={color === c ? 'is-on' : ''} style={{ background: c }} onClick={() => { setColor(c); if (herr === 'borrar' || herr === 'gotas') setHerr('lapiz'); }} title={c} />)}
              <label className="zpx-otro" title="Otro color"><input type="color" value={color} onChange={(e) => { setColor(e.target.value); setHerr('lapiz'); }} aria-label="Otro color" /></label>
            </div>
          </div>

          <div className="zpx-der">
            <label className="zpx-campo">Nombre<input value={nombre} maxLength={40} onChange={(e) => setNombre(e.target.value)} placeholder="Tótem del clan, carro roto…" /></label>
            <label className="zpx-campo">Empezar desde un dibujo del Taller
              <select value={base} onChange={(e) => usarBase(e.target.value)}>
                <option value="">— lienzo en blanco o lo que ya dibujaste —</option>
                {BASES.map(([k, n, g]) => <option key={k} value={k}>{g} · {n}</option>)}
              </select>
            </label>
            <fieldset className="zpx-grupo"><legend>Tamaño en casillas</legend>
              <div className="zpx-chips">{TAMANOS.map(([a, b]) => <button key={`${a}x${b}`} type="button" className={w === a && h === b ? 'is-on' : ''} aria-pressed={w === a && h === b} onClick={() => cambiarTam(a, b)}>{a} × {b}</button>)}</div>
              <small>{cols} × {rows} píxeles. En el mapa se puede agrandar hasta 4 veces.</small>
            </fieldset>
            <fieldset className="zpx-grupo"><legend>Cómo se cruza</legend>
              {PASOS.map(([k, t, ej]) => <label key={k} className="zpx-radio"><input type="radio" name="zpx-paso" checked={paso === k} onChange={() => setPaso(k)} /> <span><b>{t}</b><small>{ej}</small></span></label>)}
            </fieldset>
            <fieldset className="zpx-grupo"><legend>Mejoras del Taller al guardar</legend>
              <label className="zpx-radio"><input type="checkbox" checked={sombra} onChange={(e) => setSombra(e.target.checked)} /> <span><b>Sombra y luz</b><small>oscurece abajo a la derecha y aclara arriba a la izquierda</small></span></label>
              <label className="zpx-radio"><input type="checkbox" checked={contorno} onChange={(e) => setContorno(e.target.checked)} /> <span><b>Contorno oscuro</b><small>un píxel alrededor, como los dibujos del juego (deja un borde libre para que se vea)</small></span></label>
            </fieldset>
            <div className="zpx-previa">
              <div><svg viewBox={`0 0 ${cols} ${rows}`} style={{ width: cols * 3 }} shapeRendering="crispEdges" aria-hidden="true">{rectsDe(final)}</svg><small>Así queda</small></div>
              <div className="zpx-en-mapa"><svg viewBox={`-2 -2 ${cols + 4} ${rows + 4}`} style={{ width: (cols + 4) * 2 }} shapeRendering="crispEdges" aria-hidden="true"><rect x="-2" y="-2" width={cols + 4} height={rows + 4} fill="#3b2a19" /><path d={`M${-2} 0H${cols + 2}M${-2} ${rows}H${cols + 2}M0 -2V${rows + 2}M${cols} -2V${rows + 2}`} stroke="rgba(255,190,120,.25)" strokeWidth=".2" />{rectsDe(final)}</svg><small>En el mapa</small></div>
            </div>
          </div>
        </div>
        <footer className="zpx-pie">
          <button type="button" className="zpx-btn" onClick={onCerrar}>Cancelar</button>
          <button type="button" className="zpx-btn is-oro" disabled={vacio} onClick={guardar}>{inicial ? 'Guardar cambios' : 'Guardar en Mis objetos'}</button>
        </footer>
      </section>
    </div>
  );
}

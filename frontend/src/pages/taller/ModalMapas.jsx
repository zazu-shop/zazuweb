// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\taller\ModalMapas.jsx
// Planes › «Mapas para imprimir»: ventana flotante que explica la impresión de mapas con escenarios reales de las
// campañas del Taller, dibujados con sus PNJ y monstruos: el tamaño de cada casilla, cuántas hojas hacen falta en
// A4, A3 y A2, la versión del DM y qué es gratis, qué trae un token de mapa y qué trae el pase del mes.
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { CAMPANAS } from '../cartas/mesa/escenasCampana';
import { MapaSvg, FichaImpresa, fichasDelNivel, planHojas, cm, PAPELES, TAMANOS_CASILLA } from '../cartas/mesa/mapaImpreso';
import { spriteDe } from '../cartas/mesa/sprites';
import AvisoSabio from '../../components/AvisoSabio';
import './modalMapas.css';

// La ventana de impresión (y su generador de hojas) se carga al tocar «Imprimir»
const ImprimirMapa = lazy(() => import('../cartas/mesa/VentanaImprimir'));

// Escenarios de las campañas del Taller, de tamaños y ambientes distintos
const EJEMPLOS = [
  { nivel: 'nv-pos-taberna', titulo: 'Taberna', texto: 'Interior pequeño, ideal para empezar.' },
  { nivel: 'nv-hal-cripta', titulo: 'Cripta', texto: 'Mazmorra con sarcófagos y no muertos.' },
  { nivel: 'ep-bosque', titulo: 'Bosque', texto: 'Exterior grande para un combate con lobos.' },
  { nivel: 'nv-trono', titulo: 'Corte del rey', texto: 'Salón del trono de la fortaleza real.' },
  { nivel: 'nv-playa', titulo: 'Playa', texto: 'Costa con restos de un naufragio.' },
  { nivel: 'nv-volcan', titulo: 'Volcán', texto: 'Templo entre ríos de lava.' },
  { nivel: 'ep-puerto', titulo: 'Puerto', texto: 'Muelles con barcos, agua y mucha gente.' },
  { nivel: 'nv-valcourt-baja', titulo: 'Mansión', texto: 'Planta baja de una mansión en plena gala.' },
  { nivel: 'nv-faro-calabozo', titulo: 'Calabozo', texto: 'Celdas con barrotes y rejas bajo un islote.' },
];
// Todos los mapas de las campañas y oneshots del Taller, por campaña y escena, para imprimirlos sin abrir una mesa
const limpiarNv = (nv) => ({ ...nv, obj: (nv.obj || []).filter(Boolean).map((o, i) => ({ ...o, id: o.id || `${nv.id}-o${i}` })) });
const TODAS = () => CAMPANAS.map((c) => ({ id: c.id, titulo: c.titulo.replace(/^\d+\.\s*/, ''), oneshot: !!c.oneshot,
  escenas: (c.escenas || []).map((e) => ({ id: e.id, nombre: e.nombre, npcs: e.npcs || [], niveles: (e.niveles || []).filter(Boolean).map(limpiarNv) })).filter((e) => e.niveles.length) }))
  .filter((c) => c.escenas.length);
function buscar(id) {
  for (const c of CAMPANAS) for (const e of c.escenas || []) for (const nv of (e.niveles || []).filter(Boolean)) {
    if (nv.id === id) return { nv: { ...nv, obj: (nv.obj || []).filter(Boolean) }, npcs: e.npcs || [], campana: c.titulo.replace(/^\d+\.\s*/, ''), escena: e.nombre };
  }
  return null;
}
const mmTxt = (mm) => `${String(mm).replace('.', ',')} mm`;

export default function ModalMapas({ onCerrar }) {
  const ejemplos = useMemo(() => EJEMPLOS.map((x) => ({ ...x, ...buscar(x.nivel) })).filter((x) => x.nv), []);
  const [i, setI] = useState(0);
  const [version, setVersion] = useState('jugadores');
  const [tam, setTam] = useState('estandar');
  const ej = ejemplos[i] || ejemplos[0];
  const campanas = useMemo(TODAS, []);
  const [campId, setCampId] = useState(campanas[0]?.id || '');
  const camp = campanas.find((c) => c.id === campId) || campanas[0];
  const [escId, setEscId] = useState('');
  const esc = camp?.escenas.find((e) => e.id === escId) || camp?.escenas[0];
  const [imprimir, setImprimir] = useState(null); // { niveles, nivelId, npcs }
  const fichas = useMemo(() => (ej ? fichasDelNivel(ej.nv, [], ej.npcs) : []), [ej]);
  useEffect(() => {
    const tecla = (e) => { if (e.key === 'Escape' && !document.querySelector('.zim-velo')) onCerrar(); };
    window.addEventListener('keydown', tecla);
    const antes = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', tecla); document.body.style.overflow = antes; };
  }, [onCerrar]);
  if (!ej) return null;
  const mmSel = TAMANOS_CASILLA.find((t) => t.id === tam).mm;
  const plan = planHojas(ej.nv.w, ej.nv.h, mmSel, 'a4');
  const muestra = [
    { nombre: 'Mediana', tam: 1, lado: 'grupo', sprite: spriteDe({ n: 'guerrero' }), ej: 'personajes, bandidos, esqueletos' },
    { nombre: 'Grande', tam: 2, lado: 'enemigo', sprite: spriteDe({ n: 'ogre' }), ej: 'ogros, osos, caballos' },
    { nombre: 'Enorme', tam: 3, lado: 'enemigo', sprite: spriteDe({ n: 'red dragon', t: 'dragon' }), ej: 'dragones jóvenes, gigantes' },
  ];

  return (
    <div className="zmm-velo" role="dialog" aria-modal="true" aria-labelledby="zmm-titulo" onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }}>
      <article className="zmm">
        <header className="zmm-cab">
          <div>
            <p className="eyebrow">Taller · modo creativo</p>
            <h2 id="zmm-titulo">Mapas para imprimir</h2>
            <p className="zmm-lead">Arma tus mapas en el modo creativo (o usa los de las campañas del Taller) e imprímelos a tamaño real para jugar en la mesa con miniaturas o fichas de cartón.</p>
          </div>
          <button type="button" className="zmm-x" onClick={onCerrar} aria-label="Cerrar">×</button>
        </header>

        <section className="zmm-sec">
          <h3>Escenarios de ejemplo</h3>
          <div className="zmm-tabs" role="tablist" aria-label="Escenarios">
            {ejemplos.map((x, k) => <button key={x.nivel} type="button" role="tab" aria-selected={k === i} className={k === i ? 'is-on' : ''} onClick={() => setI(k)}>{x.titulo}</button>)}
          </div>
          <div className="zmm-ejemplo">
            <figure className="zmm-figura">
              <MapaSvg nv={ej.nv} C={22} version={version} fichas={fichas} id={`ej-${ej.nivel}`} className="zmm-mapa" />
              <figcaption><b>{ej.escena}</b> · de «{ej.campana}» · {ej.texto}</figcaption>
              <button type="button" className="btn btn-ghost zmm-imprimir" onClick={() => setImprimir({ niveles: [ej.nv], nivelId: ej.nv.id, npcs: ej.npcs })}>Imprimir este mapa</button>
            </figure>
            <div className="zmm-datos">
              <div className="zmm-chips" role="group" aria-label="Versión">
                <button type="button" className={version === 'jugadores' ? 'is-on' : ''} aria-pressed={version === 'jugadores'} onClick={() => setVersion('jugadores')}>Para los jugadores</button>
                <button type="button" className={version === 'dm' ? 'is-on' : ''} aria-pressed={version === 'dm'} onClick={() => setVersion('dm')}>Para el DM</button>
              </div>
              <p className="zmm-nota">{version === 'dm' ? 'La versión del DM muestra también las trampas, las puertas secretas y las criaturas escondidas.' : 'La de los jugadores solo muestra lo que se ve al entrar: sin trampas ni criaturas escondidas.'}</p>
              <dl className="zmm-medidas">
                <div><dt>Casillas</dt><dd>{ej.nv.w} × {ej.nv.h}</dd></div>
                <div><dt>Fichas</dt><dd>{fichas.filter((f) => version === 'dm' || !f.oculto).length} PNJ y monstruos</dd></div>
                <div><dt>Armado mide</dt><dd>{cm(plan.anchoMm)} × {cm(plan.altoMm)}</dd></div>
              </dl>
              <div className="zmm-chips" role="group" aria-label="Tamaño de casilla">
                {TAMANOS_CASILLA.map((t) => <button key={t.id} type="button" className={tam === t.id ? 'is-on' : ''} aria-pressed={tam === t.id} onClick={() => setTam(t.id)}>{t.nombre} · {mmTxt(t.mm)}</button>)}
              </div>
              <table className="zmm-tabla">
                <caption>Hojas que hacen falta con casillas {{ compacto: 'compactas', estandar: 'estándar', grande: 'grandes' }[tam]} ({mmTxt(mmSel)})</caption>
                <thead><tr><th>Papel</th><th>Hojas</th><th>Orientación</th></tr></thead>
                <tbody>
                  {Object.entries(PAPELES).map(([k, p]) => { const pl = planHojas(ej.nv.w, ej.nv.h, mmSel, k); return <tr key={k}><td>{p.nombre} <small>({cm(p.w)} × {cm(p.h)})</small></td><td>{pl.hojas}{pl.hojas > 1 ? ` (${pl.nx} × ${pl.ny})` : ''}</td><td>{pl.orient}</td></tr>; })}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="zmm-sec">
          <h3>Imprime los mapas de las campañas del Taller</h3>
          <p>Todos los escenarios de las campañas y oneshots se pueden imprimir, sin abrir una mesa. Los que armes en el modo creativo se imprimen desde la mesa, con <b>Editar mapa › Imprimir mapa</b>.</p>
          <div className="zmm-galeria">
            <label>Campaña
              <select value={camp?.id || ''} onChange={(e) => { setCampId(e.target.value); setEscId(''); }}>
                <optgroup label="Campañas">{campanas.filter((c) => !c.oneshot).map((c) => <option key={c.id} value={c.id}>{c.titulo}</option>)}</optgroup>
                <optgroup label="Oneshots">{campanas.filter((c) => c.oneshot).map((c) => <option key={c.id} value={c.id}>{c.titulo}</option>)}</optgroup>
              </select>
            </label>
            <label>Escena
              <select value={esc?.id || ''} onChange={(e) => setEscId(e.target.value)}>{(camp?.escenas || []).map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}</select>
            </label>
          </div>
          {esc && (
            <ul className="zmm-niveles">
              {esc.niveles.map((nv) => (
                <li key={nv.id}>
                  <button type="button" onClick={() => setImprimir({ niveles: esc.niveles, nivelId: nv.id, npcs: esc.npcs })} aria-label={`Imprimir ${nv.nombre}`}>
                    <MapaSvg nv={nv} C={8} version="jugadores" fichas={fichasDelNivel(nv, [], esc.npcs)} rejilla={false} id={`g-${nv.id}`} className="zmm-mini" />
                    <b>{nv.nombre}</b><small>{nv.w} × {nv.h} casillas · {cm(nv.w * 25.4)} × {cm(nv.h * 25.4)}</small>
                    <span className="zmm-niveles-accion">Imprimir</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="zmm-sec">
          <h3>El tamaño de cada casilla</h3>
          <p>Cada casilla son 5 pies del juego. El estándar es <b>una pulgada (25,4 mm)</b>, la medida de las miniaturas de 28–32 mm con base de 25 mm. Puedes elegir entre tres tamaños:</p>
          <div className="zmm-casillas">
            {TAMANOS_CASILLA.map((t) => (
              <div key={t.id} className="zmm-casilla">
                <svg viewBox="-6 -6 46 46" style={{ width: `${(t.mm / 30) * 104}px` }} aria-hidden="true">
                  <rect x="1" y="1" width="32" height="32" fill="#3b2a19" stroke="#e8c468" strokeWidth="1" />
                  <circle cx="17" cy="17" r={(25 / t.mm) * 16} fill="none" stroke="#7dd3fc" strokeDasharray="2 1.5" strokeWidth="1" />
                </svg>
                <b>{t.nombre} · {mmTxt(t.mm)}</b>
                <small>{t.texto}</small>
              </div>
            ))}
          </div>
          <p className="zmm-nota">El círculo celeste es una base de 25 mm. Al imprimir, elige «Tamaño real» o escala 100 % para que cada casilla mida exacto.</p>
        </section>

        <section className="zmm-sec">
          <h3>Fichas de PNJ y monstruos en alta calidad</h3>
          <p>Las fichas salen en el mapa y también en una hoja aparte para recortar y pegar en cartón. Ocupan tantas casillas como su tamaño:</p>
          <div className="zmm-fichas">
            {muestra.map((f) => (
              <div key={f.nombre} className="zmm-ficha">
                <svg viewBox={`0 0 ${f.tam * 40} ${f.tam * 40}`} style={{ width: `${f.tam * 46}px` }} aria-hidden="true"><FichaImpresa f={{ ...f, id: f.nombre }} C={40} cx={(f.tam * 40) / 2} cy={(f.tam * 40) / 2} /></svg>
                <b>{f.nombre} · {f.tam} × {f.tam}</b>
                <small>{cm(f.tam * 25.4)} en estándar · {f.ej}</small>
              </div>
            ))}
          </div>
        </section>

        <section className="zmm-sec">
          <h3>Más píxeles al agrandar</h3>
          <p>Los dibujos del juego miden 16 × 16 píxeles. Impreso en grande, un dragón de 3 × 3 casillas mide 7,6 cm y se vería en bloques. En alta calidad cada dibujo se agranda con <b>Scale2x</b>: duplica sus píxeles mirando a los vecinos, así las curvas y diagonales quedan suaves y los bordes siguen nítidos (hasta 128 × 128 píxeles).</p>
          <div className="zmm-fichas">
            {[['Tal cual (16 × 16)', 0], ['Con más píxeles (64 × 64)', 25.4]].map(([t, mm]) => (
              <div key={t} className="zmm-ficha">
                <svg viewBox="0 0 120 120" style={{ width: 150 }} aria-hidden="true"><FichaImpresa f={{ ...muestra[2], id: t }} C={40} cx={60} cy={60} mmCasilla={mm} /></svg>
                <b>{t}</b>
              </div>
            ))}
          </div>
        </section>

        <section className="zmm-sec">
          <h3>Qué incluye cada opción</h3>
          <div className="zmm-planes">
            <div className="zmm-plan">
              <h4>Gratis</h4>
              <ul><li>Modo creativo sin límite de tiempo: campañas por escenarios y lugares, mapas de varios niveles</li><li>Crear y guardar tus mapas</li><li>Imprimir en A4, partido en hojas, con índice para armarlo</li><li>Casilla estándar de 2,54 cm (1 pulgada, la de las miniaturas)</li><li>Versión de los jugadores, nítida y sin marca</li><li>Probar la campaña con tu grupo: 3 jugadores durante 2 horas</li></ul>
            </div>
            <div className="zmm-plan">
              <h4>Token de mapa</h4>
              <ul><li>Cada token desbloquea <b>un mapa para siempre</b>, aunque lo edites</li><li>A3 y A2 además del A4, en una pieza o en hojas</li><li>Casillas de 2 y 3 cm además de la estándar</li><li>Versión del DM y fichas para recortar (también en PNG sin fondo)</li><li>Más píxeles al agrandar criaturas y objetos</li></ul>
            </div>
            <div className="zmm-plan is-destacado">
              <h4>Pase del mes</h4>
              <ul><li>Todo lo del token, <b>en todos tus mapas</b> mientras dure el pase</li><li>Sin gastar tokens</li><li>Además: modo narrativo, extras de personajes, música completa y más</li></ul>
            </div>
          </div>
        </section>

        <section className="zmm-sec">
          <h3>Cómo se imprime</h3>
          <ol className="zmm-pasos">
            <li>En la mesa, abre <b>Editar mapa</b> (o el modo creativo) y toca <b>Imprimir mapa</b>.</li>
            <li>Elige el nivel, el tamaño de la casilla, el papel y si va con fichas, la rejilla y el ahorro de tinta.</li>
            <li>Revisa en la vista previa cómo se parte en hojas y toca <b>Imprimir</b>.</li>
            <li>En el cuadro de impresión elige <b>Tamaño real</b> (100 %). Para una imprenta, <b>Guardar como PDF</b> y lleva ese archivo.</li>
          </ol>
          <AvisoSabio linea planes={false} tema="la impresión de mapas" />
        </section>

        <footer className="zmm-pie"><button type="button" className="btn" onClick={onCerrar}>Entendido</button></footer>
        {imprimir && <Suspense fallback={null}><ImprimirMapa {...imprimir} onCerrar={() => setImprimir(null)} /></Suspense>}
      </article>
    </div>
  );
}

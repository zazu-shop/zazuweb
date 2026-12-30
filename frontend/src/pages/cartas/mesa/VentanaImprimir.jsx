// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\VentanaImprimir.jsx
// Ventana «Imprimir mapa» del DM (también en el modo creativo, y desde Planes para los mapas de las campañas): elige el nivel, el tamaño de la casilla, el papel y
// qué va en la hoja, y ve cómo se parte el mapa antes de imprimir.
//   · Gratis: A4 partido en hojas, casilla estándar (2,54 cm), versión de los jugadores; nítido y sin marca.
//   · Alta calidad (pase del mes, admin o el mapa desbloqueado con un token): además A3 y A2, casillas de 2 y 3 cm,
//     versión del DM, hoja de fichas de PNJ y monstruos para recortar (y en PNG) y «más píxeles al agrandar».
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../lib/AuthContext';
import { useTaller, desbloquearMapa } from '../../../lib/tallerService';
import { impresionMapa } from '../../../lib/tallerReglas';
import { useArte } from '../../../lib/arteCache';
import AvisoSabio from '../../../components/AvisoSabio';
import { MapaSvg, fichasDelNivel, planHojas, mmDe, cm, PAPELES, TAMANOS_CASILLA } from './mapaImpreso';
import { imprimirMapa, descargarFichasPng } from './hojasImpresion';
import './ventanaImprimir.css';

const VISTA = 24; // unidades por casilla en la vista previa

export default function ImprimirMapa({ niveles = [], nivelId, participantes = [], npcs = [], onCerrar }) {
  const { session, esAdmin } = useAuth() || {};
  const taller = useTaller(session?.user?.id || null);
  const [idNivel, setIdNivel] = useState(nivelId || niveles[0]?.id);
  const nv = niveles.find((l) => l.id === idNivel) || niveles[0];
  const [tam, setTam] = useState('estandar');
  const [papel, setPapel] = useState('a4');
  const [version, setVersion] = useState('jugadores');
  const [conFichas, setConFichas] = useState(true);
  const [rejilla, setRejilla] = useState(true);
  const [ahorro, setAhorro] = useState(false);
  const [recortables, setRecortables] = useState(true);
  const [detalle, setDetalle] = useState(true); // más píxeles al agrandar (Scale2x)
  const [estiloFichas, setEstiloFichas] = useState('silueta'); // silueta sin fondo (cualquier color de hoja) o ficha redonda
  const [ocupado, setOcupado] = useState('');
  const [error, setError] = useState('');
  const fondo = useArte(nv?.fondo?.url);
  const acceso = impresionMapa(taller, esAdmin, nv?.id);
  const alta = acceso.alta;
  const papelUsado = alta ? papel : 'a4';
  const versionUsada = alta ? version : 'jugadores';
  const tamUsado = alta ? tam : 'estandar';
  const fichas = useMemo(() => (nv ? fichasDelNivel(nv, participantes, npcs) : []), [nv, participantes, npcs]); // npcs: los de una escena de campaña (fuera de la mesa)
  const visibles = fichas.filter((f) => versionUsada === 'dm' || !f.oculto);
  if (!nv) return null;
  const mm = mmDe(tamUsado);
  const plan = planHojas(nv.w, nv.h, mm, papelUsado);

  const desbloquear = async () => {
    setError(''); setOcupado('token');
    try { await desbloquearMapa(nv.id, nv.nombre); } catch (e) { setError(e.message); }
    setOcupado('');
  };
  const imprimir = async () => {
    setError(''); setOcupado('imprimir');
    try {
      await imprimirMapa({ nv, fichas, fondo, opciones: { alta, tam: tamUsado, papel: papelUsado, version: versionUsada, conFichas, rejilla, ahorro, recortables: alta && recortables, estiloFichas, detalle } });
    } catch (e) { setError(e.message || 'No se pudo preparar el mapa para imprimir.'); }
    setOcupado('');
  };

  // División en hojas sobre la vista previa
  const cortes = [];
  for (let iy = 0; iy < plan.ny; iy++) for (let ix = 0; ix < plan.nx; ix++) {
    const w = Math.min(plan.col, nv.w - ix * plan.col); const h = Math.min(plan.fil, nv.h - iy * plan.fil);
    cortes.push({ n: iy * plan.nx + ix + 1, x: ix * plan.col, y: iy * plan.fil, w, h });
  }

  return (
    <div className="zim-velo" role="dialog" aria-modal="true" aria-label="Imprimir mapa" onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }} onKeyDown={(e) => { if (e.key === 'Escape') onCerrar(); }}>
      <section className="zim">
        <header className="zim-cab">
          <div><p className="zim-eyebrow">Mapa a tamaño real</p><h2>Imprimir mapa</h2></div>
          <button type="button" className="zim-x" onClick={onCerrar} aria-label="Cerrar">×</button>
        </header>

        <div className="zim-cuerpo">
          <div className="zim-previa">
            {niveles.length > 1 && (
              <label className="zim-lbl">Nivel
                <select value={nv.id} onChange={(e) => setIdNivel(e.target.value)}>{niveles.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}</select>
              </label>
            )}
            <div className="zim-lienzo">
              <MapaSvg nv={nv} C={VISTA} version={versionUsada} fichas={fichas} conFichas={conFichas} rejilla={rejilla} ahorro={ahorro} fondo={fondo} id="previa" className="zim-mapa" />
              {plan.hojas > 1 && (
                <svg className="zim-cortes" viewBox={`0 0 ${nv.w * VISTA} ${nv.h * VISTA}`} preserveAspectRatio="none" aria-hidden="true">
                  {cortes.map((c) => <g key={c.n}><rect x={c.x * VISTA} y={c.y * VISTA} width={c.w * VISTA} height={c.h * VISTA} /><text x={(c.x + c.w / 2) * VISTA} y={(c.y + c.h / 2) * VISTA}>{c.n}</text></g>)}
                </svg>
              )}
            </div>
            <p className="zim-resumen">
              <b>{nv.w} × {nv.h} casillas</b> · armado mide <b>{cm(plan.anchoMm)} × {cm(plan.altoMm)}</b> · {plan.unaHoja ? `entra en una hoja ${PAPELES[papelUsado].nombre}` : `${plan.hojas} hojas ${PAPELES[papelUsado].nombre} (${plan.orient})`}
            </p>
          </div>

          <div className="zim-opciones">
            <fieldset>
              <legend>Tamaño de cada casilla (5 pies)</legend>
              <div className="zim-chips">
                {TAMANOS_CASILLA.map((t) => {
                  const cerrado = !alta && t.id !== 'estandar';
                  return (
                    <button type="button" key={t.id} disabled={cerrado} className={`zim-chip${tamUsado === t.id ? ' is-on' : ''}${cerrado ? ' is-cerrado' : ''}`} aria-pressed={tamUsado === t.id} onClick={() => setTam(t.id)} title={cerrado ? 'Alta calidad: pase del mes o un token de mapa' : ''}>
                      <b>{cerrado ? '🔒 ' : ''}{t.nombre}</b><small>{String(t.mm).replace('.', ',')} mm</small>
                    </button>
                  );
                })}
              </div>
              <p className="zim-ayuda">{TAMANOS_CASILLA.find((t) => t.id === tamUsado)?.texto}</p>
            </fieldset>

            <fieldset>
              <legend>Papel</legend>
              <div className="zim-chips">
                {Object.entries(PAPELES).map(([k, p]) => {
                  const pl = planHojas(nv.w, nv.h, mm, k); const cerrado = !alta && k !== 'a4';
                  return (
                    <button type="button" key={k} disabled={cerrado} className={`zim-chip${papelUsado === k ? ' is-on' : ''}${cerrado ? ' is-cerrado' : ''}`} aria-pressed={papelUsado === k} onClick={() => setPapel(k)} title={cerrado ? 'Alta calidad: pase del mes o un token de mapa' : ''}>
                      <b>{cerrado ? '🔒 ' : ''}{p.nombre}</b><small>{pl.unaHoja ? '1 hoja' : `${pl.hojas} hojas`}</small>
                    </button>
                  );
                })}
              </div>
              <p className="zim-ayuda">A4 y A3 salen en casi cualquier impresora; A2 es para imprenta o plotter. Si no entra en una hoja, sale partido con un índice para armarlo.</p>
            </fieldset>

            <fieldset>
              <legend>Qué se imprime</legend>
              <div className="zim-chips">
                <button type="button" className={`zim-chip${versionUsada === 'jugadores' ? ' is-on' : ''}`} aria-pressed={versionUsada === 'jugadores'} onClick={() => setVersion('jugadores')}><b>Para los jugadores</b><small>sin trampas ni secretos</small></button>
                <button type="button" disabled={!alta} className={`zim-chip${versionUsada === 'dm' ? ' is-on' : ''}${!alta ? ' is-cerrado' : ''}`} aria-pressed={versionUsada === 'dm'} onClick={() => setVersion('dm')}><b>{!alta ? '🔒 ' : ''}Para el DM</b><small>con trampas y escondidos</small></button>
              </div>
              <label className="zim-check"><input type="checkbox" checked={conFichas} onChange={(e) => setConFichas(e.target.checked)} /> Fichas en el mapa ({visibles.length})</label>
              <label className="zim-check"><input type="checkbox" checked={rejilla} onChange={(e) => setRejilla(e.target.checked)} /> Líneas de las casillas</label>
              <label className="zim-check"><input type="checkbox" checked={ahorro} onChange={(e) => setAhorro(e.target.checked)} /> Ahorro de tinta (suelo y fondo claros)</label>
              <label className={`zim-check${!alta ? ' is-cerrado' : ''}`} title="El pixel art de 16×16 se agranda con Scale2x: curvas y diagonales suaves, bordes nítidos"><input type="checkbox" disabled={!alta} checked={alta && detalle} onChange={(e) => setDetalle(e.target.checked)} /> {!alta ? '🔒 ' : ''}Más píxeles al agrandar (criaturas y objetos grandes sin bloques)</label>
              <label className={`zim-check${!alta ? ' is-cerrado' : ''}`}><input type="checkbox" disabled={!alta || !visibles.length} checked={alta && recortables && visibles.length > 0} onChange={(e) => setRecortables(e.target.checked)} /> {!alta ? '🔒 ' : ''}Hoja de fichas de PNJ y monstruos para recortar{visibles.length ? ` (${visibles.length})` : ' (no hay fichas en este nivel)'}</label>
              {alta && recortables && visibles.length > 0 && (
                <div className="zim-sub">
                  <div className="zim-chips">
                    <button type="button" className={`zim-chip${estiloFichas === 'silueta' ? ' is-on' : ''}`} aria-pressed={estiloFichas === 'silueta'} onClick={() => setEstiloFichas('silueta')}><b>Silueta sin fondo</b><small>en hoja de cualquier color</small></button>
                    <button type="button" className={`zim-chip${estiloFichas === 'redonda' ? ' is-on' : ''}`} aria-pressed={estiloFichas === 'redonda'} onClick={() => setEstiloFichas('redonda')}><b>Ficha redonda</b><small>con borde del color de su lado</small></button>
                  </div>
                  <button type="button" className="zmesa-btn" disabled={!!ocupado} onClick={async () => { setError(''); setOcupado('png'); try { await descargarFichasPng({ fichas: visibles, tam: tamUsado, nombre: nv.nombre, detalle }); } catch (e) { setError(e.message); } setOcupado(''); }}>
                    {ocupado === 'png' ? 'Preparando…' : 'Descargar las fichas en PNG (fondo transparente)'}
                  </button>
                </div>
              )}
            </fieldset>

            <div className={`zim-calidad${alta ? ' is-alta' : ''}`}>
              {acceso.porPase && <p><b>Alta calidad incluida</b> en tu {esAdmin || taller?.admin ? 'cuenta de administrador' : 'pase del mes'}: cualquier papel y tamaño de casilla, versión del DM y fichas para recortar.</p>}
              {!acceso.porPase && acceso.desbloqueado && <p><b>Este mapa ya está desbloqueado</b>: alta calidad para siempre, aunque lo edites.</p>}
              {!acceso.desbloqueado && (
                <>
                  <p><b>Gratis:</b> A4 partido en hojas, casilla estándar de 2,54 cm, nítido y sin marca. La alta calidad (A3 y A2, casillas de 2 y 3 cm, versión del DM, fichas para recortar y más píxeles al agrandar) viene con el pase del mes o con un token de mapa.</p>
                  {acceso.puedeDesbloquear
                    ? <button type="button" className="zmesa-btn is-oro" disabled={!!ocupado} onClick={desbloquear}>{ocupado === 'token' ? 'Desbloqueando…' : `Desbloquear este mapa (usa 1 de tus ${acceso.tokens} tokens)`}</button>
                    : session ? <Link className="zmesa-btn is-oro" to="/taller/planes" target="_blank" rel="noopener">Ver planes y tokens de mapa</Link>
                      : <Link className="zmesa-btn" to="/cuenta/login" target="_blank" rel="noopener">Inicia sesión para la alta calidad</Link>}
                </>
              )}
            </div>
            {error && <p className="zim-error" role="alert">{error}</p>}
            <p className="zim-ayuda">En el cuadro de impresión elige <b>Tamaño real</b> o <b>escala 100 %</b> (no «Ajustar a la página»): así cada casilla mide lo que dice. Para una imprenta, elige <b>Guardar como PDF</b>.</p>
            <AvisoSabio linea tema="la impresión de mapas" />
          </div>
        </div>

        <footer className="zim-pie">
          <button type="button" className="zmesa-btn" onClick={onCerrar}>Cerrar</button>
          <button type="button" className="zmesa-btn is-oro" disabled={!!ocupado} onClick={imprimir}>
            {ocupado === 'imprimir' ? 'Preparando…' : `Imprimir · ${plan.hojas + (plan.hojas > 1 ? 1 : 0)} hoja${plan.hojas > 1 ? 's' : ''}${alta && recortables && visibles.length ? ' + fichas' : ''}`}
          </button>
        </footer>
      </section>
    </div>
  );
}

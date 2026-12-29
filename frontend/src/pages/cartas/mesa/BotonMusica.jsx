// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\BotonMusica.jsx
// Botón de la música en la barra de la mesa. Cada uno enciende o apaga la música en su equipo y elige su volumen.
// El DM además elige qué suena para toda la mesa: automática (según el lugar y el combate), un tema fijo o nada.
import { useEffect, useRef, useState } from 'react';
import IconoPixel from '../comun/componentes/IconoPixel';
import { ponerPrefMusica, usePrefMusica, useMusicaCompleta, TEMAS_MUSICA } from '../comun/retro/musica8bit';

export default function BotonMusica({ esDm = false, estado = {}, acc, suena = null }) {
  const pref = usePrefMusica();
  const completa = useMusicaCompleta();
  const op = (t) => <option key={t.id} value={t.id}>{t.nombre}{!completa && !t.libre ? ' (con pago)' : ''}</option>;
  const [abierto, setAbierto] = useState(false);
  const caja = useRef(null);
  useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => { if (caja.current && !caja.current.contains(e.target) && !e.target.closest?.('.zmesa-musica-btn')) setAbierto(false); };
    document.addEventListener('pointerdown', fuera, true);
    return () => document.removeEventListener('pointerdown', fuera, true);
  }, [abierto]);
  const nombre = (id) => TEMAS_MUSICA.find((t) => t.id === id)?.nombre || '';
  const eleccion = estado.musica || '';
  return (
    <>
      <button type="button" data-guia="musica" className={`zmesa-rail-btn zmesa-musica-btn${pref.on ? '' : ' is-off'}`} onClick={() => setAbierto((v) => !v)} aria-expanded={abierto} title={pref.on ? `Música: ${suena ? nombre(suena) : 'en silencio'}` : 'Música apagada en tu equipo'}>
        <IconoPixel d={pref.on ? 'M9 17V5l10-2v12M9 17a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM19 15a3 3 0 1 1-3-3 3 3 0 0 1 3 3z' : 'M9 17V5l10-2v12M9 17a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM3 3l18 18'} />
        <span>Música</span>
      </button>
      {abierto && (
        <div className="zmesa-musica-pop" ref={caja} role="dialog" aria-label="Música y ambiente">
          <b>Música y ambiente</b>
          <label className="zmesa-check"><input type="checkbox" checked={pref.on} onChange={(e) => ponerPrefMusica({ on: e.target.checked })} /> Oírla en este equipo</label>
          <label className="zmesa-musica-vol">Volumen
            <input type="range" min="0" max="100" value={Math.round(pref.vol * 100)} onChange={(e) => ponerPrefMusica({ vol: Number(e.target.value) / 100 })} aria-label="Volumen de la música" />
          </label>
          <small>{suena ? `Suena: ${nombre(suena)}.` : 'Ahora no suena nada.'} Si no la oyes, toca la pantalla una vez: el navegador lo pide.</small>
          {esDm && !completa && <small>Sin pago, los temas «(con pago)» suenan como su básico más parecido. Se abren todos con cualquier compra del Taller.</small>}
          {esDm && (
            <label className="zmesa-musica-dm">Para toda la mesa
              <select value={eleccion} onChange={(e) => acc.cambiarMusica(e.target.value)} aria-label="Música para toda la mesa">
                <option value="">Automática (lugar, hora y combate)</option>
                <option value="off">Sin música</option>
                <optgroup label="Fija (fuera de combate)">
                  {TEMAS_MUSICA.filter((t) => t.grupo === 'escenas' && !t.base).map(op)}
                </optgroup>
                <optgroup label="Momentos (fuera de combate)">
                  {TEMAS_MUSICA.filter((t) => t.grupo === 'momentos' && !t.base && !['combate', 'jefe'].includes(t.id)).map(op)}
                </optgroup>
              </select>
            </label>
          )}
        </div>
      )}
    </>
  );
}
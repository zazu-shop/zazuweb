// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\ArmarAuto.jsx
// Ventana «Armar automáticamente»: eliges especie y clase (y si quieres, linaje, trasfondo y nombre) y el Taller
// arma un personaje de nivel 1 completo con las reglas 2024. Muestra cómo quedó antes de usarlo.
import { useMemo, useState } from 'react';
import { SPECIES, BACKGROUNDS, SPELLS, WEAPONS } from '../datos/dndData';
import { CLASSES } from '../datos/dndClases';
import { buildDeck } from '../reglas/dndCalc';
import { armarAutomatico, nombreAlAzar, TRASFONDO_DE } from '../reglas/armarAuto';
import { LIGA } from '../datos/liga';

const alfa = (a, b) => a[1].name.localeCompare(b[1].name, 'es');
const ESPECIES = Object.entries(SPECIES).filter(([id]) => id !== 'propia').sort(alfa);
const CLASES = Object.entries(CLASSES).filter(([id]) => id !== 'propia').sort(alfa);
const TRASFONDOS = Object.entries(BACKGROUNDS).sort(alfa);
const firma = (n) => (n >= 0 ? `+${n}` : `${n}`);

export default function ArmarAuto({ ligaOn = false, quedan = Infinity, onUsar, onPrestar = null, onCerrar }) {
  const [especie, setEspecie] = useState('humano');
  const [linaje, setLinaje] = useState('');
  const [clase, setClase] = useState('guerrero');
  const [trasfondo, setTrasfondo] = useState('');
  const [nombre, setNombre] = useState(() => nombreAlAzar());
  const [error, setError] = useState('');
  const [usando, setUsando] = useState(false);
  const linajes = SPECIES[especie]?.lineages ? Object.entries(SPECIES[especie].lineages) : [];

  // Se arma de nuevo con cada cambio: así se ve cómo queda antes de usarlo
  const res = useMemo(() => {
    try {
      const r = armarAutomatico({ speciesId: especie, classId: clase, backgroundId: trasfondo, lineage: linaje, nombre });
      const { d } = buildDeck(r.ch);
      return { ...r, d };
    } catch (e) { return { error: e.message }; }
  }, [especie, clase, trasfondo, linaje, nombre]);

  const usar = async (prestar = false) => {
    if (!res?.ch) { setError(res?.error || 'No se pudo armar.'); return; }
    const ch = { ...res.ch, id: `pj_${Date.now()}`, isExample: false, dirty: true };
    if (ligaOn) ch.liga = { ...ch.liga, activa: true, temporada: LIGA.id };
    setUsando(true); setError('');
    const fallo = await (prestar && onPrestar ? onPrestar(ch) : onUsar(ch)); // devuelve el motivo si algo falla
    if (fallo) { setError(fallo); setUsando(false); }
  };
  const d = res?.d;
  const nombreDe = (lista, id) => lista.find((x) => x.id === id)?.name || id;
  const conjuros = d ? (res.ch.spells || []).map((id) => nombreDe(SPELLS, id)) : [];

  return (
    <div className="zaa" role="dialog" aria-modal="true" aria-label="Armar automáticamente" onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }}>
      <div className="zaa-caja">
        <header className="zaa-cab">
          <div>
            <p className="zpg-kicker">Taller de cartas</p>
            <h3>Armar automáticamente</h3>
            <p className="zc-hint">Elige especie y clase: el Taller arma un personaje de nivel 1 completo (características, trasfondo, habilidades, equipo y conjuros) con las reglas 2024. Después lo cambias como quieras.</p>
          </div>
          <button type="button" className="zc-btn zc-btn-ghost" onClick={onCerrar} aria-label="Cerrar">✕</button>
        </header>

        <div className="zaa-campos">
          <label>Especie
            <select value={especie} onChange={(e) => { setEspecie(e.target.value); setLinaje(''); }}>
              {ESPECIES.map(([id, s]) => <option key={id} value={id}>{s.name}</option>)}
            </select>
          </label>
          {linajes.length > 0 && (
            <label>{SPECIES[especie].lineageLabel || 'Linaje'}
              <select value={linaje} onChange={(e) => setLinaje(e.target.value)}>
                <option value="">El que mejor va con la clase</option>
                {linajes.map(([id, l]) => <option key={id} value={id}>{l.name}</option>)}
              </select>
            </label>
          )}
          <label>Clase
            <select value={clase} onChange={(e) => setClase(e.target.value)}>
              {CLASES.map(([id, c]) => <option key={id} value={id}>{c.name}</option>)}
            </select>
          </label>
          <label>Trasfondo
            <select value={trasfondo} onChange={(e) => setTrasfondo(e.target.value)}>
              <option value="">Automático ({BACKGROUNDS[TRASFONDO_DE[clase]]?.name})</option>
              {TRASFONDOS.map(([id, b]) => <option key={id} value={id}>{b.name}</option>)}
            </select>
          </label>
          <label className="zaa-nombre">Nombre
            <span>
              <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={40} />
              <button type="button" className="zc-btn zc-btn-ghost" onClick={() => setNombre(nombreAlAzar())} title="Otro nombre al azar">Otro</button>
            </span>
          </label>
        </div>

        {res?.error ? <p className="zaa-error" role="alert">{res.error}</p> : d && (
          <div className="zaa-vista" aria-live="polite">
            <p className="zaa-titulo"><b>{res.ch.name}</b> · {d.sp?.name}{d.lineage?.name ? ` (${d.lineage.name})` : ''} · {d.cl?.name} 1 · {d.bgInfo?.name || BACKGROUNDS[res.ch.backgroundId]?.name}</p>
            <ul className="zaa-stats">
              {['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'].map((a) => <li key={a}><small>{a}</small><b>{d.scores[a]}</b><span>{firma(d.m[a])}</span></li>)}
            </ul>
            <ul className="zaa-datos">
              <li><small>PG</small><b>{d.hp}</b></li>
              <li><small>CA</small><b>{d.ac}</b></li>
              <li><small>Iniciativa</small><b>{firma(d.initiative)}</b></li>
              <li><small>Velocidad</small><b>{d.speed} pies</b></li>
            </ul>
            <p><small>Habilidades:</small> {[...(d.profSkills || res.ch.skills || [])].join(', ')}</p>
            <p><small>Equipo:</small> {d.armor?.name || 'Sin armadura'}{res.ch.shield ? ' y escudo' : ''} · {(res.ch.weapons || []).map((id) => nombreDe(WEAPONS, id)).join(', ')}</p>
            {conjuros.length > 0 && <p><small>Conjuros:</small> {conjuros.join(', ')}</p>}
            {res.pendientes.length > 0 && <p className="zaa-error">Falta elegir a mano: {res.pendientes.join('; ')}</p>}
          </div>
        )}
        {error && <p className="zaa-error" role="alert">{error}</p>}
        <div className="zaa-pie">
          <button type="button" className="zc-btn zc-btn-ghost" onClick={onCerrar}>Cancelar</button>
          {Number.isFinite(quedan) && <small className="zaa-quedan">{quedan === 1 ? 'Te queda 1 armado gratis hoy' : `Te quedan ${quedan} armados gratis hoy`} · sin límite con el pase del mes</small>}
          {onPrestar && <button type="button" className="zc-btn zc-btn-ghost" onClick={() => usar(true)} disabled={!res?.ch || usando} title="Se guarda en tu cuenta y le das una copia por 7 días a alguien del club">Prestar 7 días…</button>}
          <button type="button" className="zc-btn zc-btn-gold" onClick={() => usar(false)} disabled={!res?.ch || usando}>{usando ? 'Armando…' : 'Usar este personaje'}</button>
        </div>
      </div>
    </div>
  );
}

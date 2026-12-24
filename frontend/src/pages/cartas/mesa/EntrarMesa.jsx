// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\EntrarMesa.jsx
// Ventana para entrar al modo mesa: unirse con el código del DM (con el personaje abierto) o crear una mesa
// como DM. Recuerda la última mesa para volver con un toque.
import { abrirManual } from './abrirManual';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { mesaApi, mesaLocal } from '../../../lib/mesaService';
import '../comun/estilos/11-mesa.css';
import '../comun/estilos/13-rpg.css';

const RECIENTE = 'zazu_mesa_reciente';
export const leerReciente = () => { try { return JSON.parse(localStorage.getItem(RECIENTE)); } catch { return null; } };
export const guardarReciente = (m) => { try { localStorage.setItem(RECIENTE, JSON.stringify(m)); } catch { /* sin almacenamiento */ } };

export default function EntrarMesa({ publico, personaje, conCuenta, codigoInicial = '', onEntrar, onCerrar, personajes = [], actualId = null, onElegir = null, onPregenerados = null }) {
  const [codigo, setCodigo] = useState(codigoInicial);
  const [nombre, setNombre] = useState('');
  const [tope, setTope] = useState(6); // jugadores como máximo en la mesa
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  const reciente = leerReciente();
  const api = mesaApi();
  const puede = conCuenta || mesaLocal();

  const unirse = async () => {
    if (!codigo.trim()) return;
    setOcupado(true); setError('');
    try {
      const id = await api.unirse(codigo.trim().toUpperCase(), publico);
      guardarReciente({ id, codigo: codigo.trim().toUpperCase(), rol: 'jugador' });
      onEntrar(id);
    } catch (e) { setError(e.message); } finally { setOcupado(false); }
  };
  const crear = async (creativo = false) => {
    setOcupado(true); setError('');
    try {
      const m = await api.crearMesa(creativo ? `Taller · ${nombre.trim() || 'Campaña nueva'}` : nombre.trim(), { tope });
      // Modo creativo: al abrir la mesa se arranca una campaña en blanco con el editor de mapas abierto
      if (creativo) { try { localStorage.setItem(`zazu_creativo_${m.id}`, nombre.trim() || 'Campaña nueva'); } catch { /* sin almacenamiento */ } }
      guardarReciente({ id: m.id, codigo: m.codigo, nombre: m.nombre, rol: 'dm' });
      onEntrar(m.id);
    } catch (e) { setError(e.message); } finally { setOcupado(false); }
  };

  return (
    <div className="zmesa-velo is-fijo" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <section className="zmesa-ruta zmesa-entrar" role="dialog" aria-label="Modo mesa">
        <h2>Modo mesa</h2>
        <p className="zmesa-ayuda">Jueguen juntos en vivo: cada uno ve a los demás, el DM pone enemigos y aplica daño, y las tiradas quedan en la crónica. La voz va por su llamada de siempre.</p>
        <button type="button" className="zmesa-btn zmesa-manual-btn" onClick={() => abrirManual()} title="Se abre en otra ventana para tenerlo a la mano">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.5-5.5-1.5-8 0-2.5-1.5-5.5-1.5-8 0z" /><path d="M12 5.5V19" /></svg>
          Manual del jugador
        </button>
        {!puede ? (
          <p>Para jugar en mesa necesitas una cuenta: así cada uno ve solo lo que le toca. <Link to={`/cuenta/login?volver=${encodeURIComponent(`/bitacora/cartas${codigo ? `?mesa=${codigo}` : ''}`)}`}>Inicia sesión</Link>{codigo ? ' y vuelves directo a esta mesa' : ''}.</p>
        ) : (
          <>
            {reciente && (
              <button className="zmesa-op" disabled={ocupado} onClick={() => (reciente.rol === 'dm' ? onEntrar(reciente.id) : (setCodigo(reciente.codigo), api.unirse(reciente.codigo, publico).then((id) => onEntrar(id)).catch((e) => setError(e.message))))}>
                <b>Volver a la mesa {reciente.codigo}</b>
                <span>{reciente.rol === 'dm' ? 'Eres el DM' : `Como ${personaje || 'tu personaje'}`}</span>
              </button>
            )}
            <div className="zmesa-entrar-col">
              <h3>Unirme como jugador</h3>
              {personajes.length > 0 && onElegir && (
                <div className="zmesa-elegir-pj" role="radiogroup" aria-label="Con qué personaje entras">
                  {personajes.map((x) => (
                    <button key={x.id} role="radio" aria-checked={x.id === actualId} className={x.id === actualId ? 'is-on' : ''} onClick={() => onElegir(x.id)}>
                      {x.arte ? <img src={x.arte} alt="" /> : <span aria-hidden="true">{(x.nombre || '?').slice(0, 1)}</span>}
                      <small>{x.nombre || 'Sin nombre'}</small>
                    </button>
                  ))}
                </div>
              )}
              {personaje ? <p className="zmesa-ayuda">Entras con <b>{personaje}</b>. Tus PG, CA y estados se verán en la mesa.</p>
                : <p className="zmesa-ayuda">Todavía no tienes personaje: crea uno o {onPregenerados ? <button className="zmesa-enlace" onClick={onPregenerados}>elige un pregenerado</button> : 'elige un pregenerado'} y vuelve a entrar.</p>}
              <div className="zmesa-fila">
                <input value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase().slice(0, 6))} placeholder="Código de 6 letras" aria-label="Código de la mesa" autoCapitalize="characters" />
                <button className="zmesa-btn is-oro" disabled={ocupado || !personaje || codigo.trim().length < 6} onClick={unirse}>Entrar</button>
              </div>
            </div>
            <div className="zmesa-entrar-col">
              <h3>Crear una mesa (serás el DM)</h3>
              <div className="zmesa-fila">
                <input value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="La Cripta del Ogro" aria-label="Nombre de la mesa" />
                <button className="zmesa-btn" disabled={ocupado} onClick={() => crear(false)}>Crear</button>
              </div>
              <label className="zmesa-num zmesa-tope">Jugadores como máximo
                <select value={tope} onChange={(e) => setTope(Number(e.target.value))} aria-label="Jugadores como máximo">
                  {[2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <p className="zmesa-ayuda">Te dará un código para dictar a tus jugadores. Lo habitual son 4 o 5; con más de 6 los combates se alargan.</p>
              <button className="zmesa-op is-creativo" disabled={ocupado} onClick={() => crear(true)}>
                <b>Preparar una campaña (modo creativo)</b>
                <span>Solo tú: dibuja escenas, pon NPC y monstruos, y guárdala en tu cuenta, privada o pública. El día del juego la cargas en tu mesa.</span>
              </button>
            </div>
          </>
        )}
        {error && <p className="zmesa-error" role="alert">{error}</p>}
        <button className="zmesa-btn is-tenue" onClick={onCerrar}>Cerrar</button>
      </section>
    </div>
  );
}
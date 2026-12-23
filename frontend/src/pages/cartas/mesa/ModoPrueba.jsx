// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\ModoPrueba.jsx
// Personajes de prueba: el DM suma pregenerados a la mesa como aliados que él mismo maneja, para probar el mapa,
// los turnos, los ataques y las reglas sin esperar a un jugador. Entran con sus PG, CA, velocidad, iniciativa y
// los ataques de sus armas, y se resuelven como cualquier NPD (los números los ve solo el DM).
import { useEffect, useState } from 'react';
import { publicoDePj } from './reglasMesa';

export const ataquesDeCartas = (cards, alcances) => {
  const armas = (cards || []).filter((c) => c.kind === 'weapon');
  // Las ocultas solo si no hay otras (algunos personajes guardan sus armas en cartas propias)
  return (armas.some((c) => !c.hidden) ? armas.filter((c) => !c.hidden) : armas)
  .map((c) => {
    const [hit, dmg] = String(c.right || '').split('·').map((x) => x.trim());
    const bono = Number(String(hit || '').replace(/[^\d-]/g, '')) || 0;
    const al = alcances.find((a) => a.nombre === c.name);
    const distancia = c.aDistancia || (al && al.pies > 10);
    return [c.name, bono, (dmg || '1d4').replace(/\s.*$/, ''), '', distancia ? 5 : Math.max(5, al?.pies || 5), distancia ? al?.pies || 0 : 0, distancia ? al?.largo || 0 : 0, ''];
  })
  .slice(0, 6);
};

export default function ModoPrueba({ acc, onCerrar }) {
  const [mod, setMod] = useState(null);
  const [elegidos, setElegidos] = useState([]);
  const [nivel, setNivel] = useState(3);
  useEffect(() => {
    Promise.all([import('../dnd/datos/pregenerados'), import('../dnd/reglas/dndCalc')]).then(([p, c]) => setMod({ ...p, buildDeck: c.buildDeck }));
  }, []);
  const sumar = () => {
    const filas = mod.PREGENERADOS.filter((p) => elegidos.includes(p.id)).map((p, i) => {
      const ch = mod.crearDesdePregenerado(p, { nivel });
      const { d, cards } = mod.buildDeck(ch);
      const pub = publicoDePj(ch, d, cards);
      const ataques = ataquesDeCartas(cards, pub.alcances || []);
      return {
        lado: 'grupo', orden: i,
        datos: { ...pub, sub: `${pub.sub} · prueba`, salud: 'Ileso', condiciones: [], prueba: true, alcance: 5 },
        secreto: { pg: d.hp, pgMax: d.hp, ca: d.ac, vel: Number(d.speed) || 30, iniMod: Number(d.initiative) || 0, ataques, atq: '', notas: `${p.rol}. Personaje de prueba: lo manejas tú.` },
      };
    });
    if (filas.length) acc.agregarNpd(filas);
    onCerrar();
  };
  return (
    <div className="zmesa-prueba">
      <p className="zmesa-ayuda">Suma pregenerados como aliados que manejas tú, para probar la mesa sin esperar a nadie. Los mueves, atacas con sus armas y les haces daño igual que a un NPD.</p>
      {!mod ? <p className="zmesa-ayuda">Cargando pregenerados…</p> : (
        <>
          <ul>
            {mod.PREGENERADOS.map((p) => (
              <li key={p.id}><label className="zmesa-check">
                <input type="checkbox" checked={elegidos.includes(p.id)} onChange={(e) => setElegidos(e.target.checked ? [...elegidos, p.id] : elegidos.filter((x) => x !== p.id))} />
                {p.personaje().name || p.id} <small>· {p.rol}</small>
              </label></li>
            ))}
          </ul>
          <div className="zmesa-fila">
            <label className="zmesa-num">Nivel<select value={nivel} onChange={(e) => setNivel(Number(e.target.value))}>{[1, 2, 3].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
            <button className="zmesa-btn is-oro" disabled={!elegidos.length} onClick={sumar}>Sumar {elegidos.length || ''} a la mesa</button>
            <button className="zmesa-btn is-tenue" onClick={onCerrar}>Cerrar</button>
          </div>
          <p className="zmesa-ayuda">Para probar como jugador de verdad (con su mazo y las ventanas de reacción), abre la mesa en otra ventana de incógnito con otra cuenta y entra con el código.</p>
        </>
      )}
    </div>
  );
}
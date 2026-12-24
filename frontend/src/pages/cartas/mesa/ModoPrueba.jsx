// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\ModoPrueba.jsx
// Personajes de prueba: el DM suma pregenerados a la mesa como aliados que él mismo maneja, para probar el mapa,
// los turnos, los ataques y las reglas sin esperar a un jugador. Entran con sus PG, CA, velocidad, iniciativa y
// los ataques de sus armas, y se resuelven como cualquier NPD (los números los ve solo el DM).
import { useEffect, useState } from 'react';
import { publicoDePj } from './reglasMesa';
import { alcanceCarta, costeDe } from './reglasCombate';

export const ataquesDeCartas = (cards, alcances) => {
  const armas = (cards || []).filter((c) => c.kind === 'weapon');
  // Las ocultas solo si no hay otras (algunos personajes guardan sus armas en cartas propias)
  return (armas.some((c) => !c.hidden) ? armas.filter((c) => !c.hidden) : armas)
  .map((c) => {
    const [hit, dmg] = String(c.right || '').split('·').map((x) => x.trim());
    const bono = Number(String(hit || '').replace(/[^\d-]/g, '')) || 0;
    const al = alcances.find((a) => a.nombre === c.name);
    const ac = alcanceCarta(c); // si la lista de alcances no la trae (p. ej. Ballesta de Mano), se lee de la carta
    const pies = al?.pies || ac.pies; const largo = al?.largo || ac.largo || 0;
    const distancia = c.aDistancia || pies > 10;
    return [c.name, bono, (dmg || '1d4').replace(/\s.*$/, ''), '', distancia ? 5 : Math.max(5, pies || 5), distancia ? pies || 0 : 0, distancia ? largo : 0, ''];
  })
  .slice(0, 6);
};

const dadosDe = (t) => (String(t || '').replace(/\s+/g, '').replace('−', '-').match(/^\d+d\d+(?:[+-]\d+)?/) || [null])[0];
// Trucos con tirada de ataque (Descarga de Fuego, Rayo de Escarcha…): el motor los usa como un arma más
export const trucosDeAtaque = (cards, rolls, alcances) => (rolls || [])
  .filter((r) => r.grupo === 'Trucos' && /^[+-]?\d+$/.test(String(r.hit || '').trim()) && dadosDe(r.dmg))
  .map((r) => {
    const c = (cards || []).find((x) => x.key === r.key) || {};
    const al = alcances.find((a) => a.nombre === r.name); const ac = alcanceCarta(c);
    const pies = al?.pies || ac.pies || 5; const lejos = pies > 10;
    return [r.name, Number(r.hit), dadosDe(r.dmg), '', lejos ? 5 : Math.max(5, pies), lejos ? pies : 0, lejos ? al?.largo || 0 : 0, r.tipo || ''];
  })
  .slice(0, 3);
// Lo que cura a otro (Palabra Sanadora, Curar Heridas…): con qué dados, a qué distancia y si es acción adicional
export const curasDe = (cards, rolls, alcances) => (rolls || [])
  .filter((r) => r.grupo === 'Curación' && dadosDe(r.dmg) && !/temporales/i.test(r.tipo || ''))
  .map((r) => {
    const c = (cards || []).find((x) => x.key === r.key) || {};
    if (/personal|self/i.test(String(c.rango || ''))) return null; // solo a sí mismo (Segundo Aliento…)
    if (!/^(1A|BA)\b/.test(String(c.cost || ''))) return null; // las que tardan minutos (Plegaria de Curación) no son de pelea
    const al = alcances.find((a) => a.nombre === r.name); const ac = alcanceCarta(c);
    return { nombre: r.name, dados: dadosDe(r.dmg), alcance: Math.max(5, al?.pies || ac.pies || 5), adicional: costeDe(c) === 'b', nivel: r.nivel || 0 };
  })
  .filter(Boolean)
  .slice(0, 3);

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
      const { d, cards, rolls } = mod.buildDeck(ch);
      const pub = publicoDePj(ch, d, cards);
      const ataques = [...ataquesDeCartas(cards, pub.alcances || []), ...trucosDeAtaque(cards, rolls, pub.alcances || [])];
      const curas = curasDe(cards, rolls, pub.alcances || []);
      return {
        lado: 'grupo', orden: i,
        datos: { ...pub, sub: `${pub.sub} · prueba`, salud: 'Ileso', condiciones: [], prueba: true, alcance: 5 },
        secreto: { pg: d.hp, pgMax: d.hp, ca: d.ac, vel: Number(d.speed) || 30, iniMod: Number(d.initiative) || 0, ataques, curas, atq: '', notas: `${p.rol}. Personaje de prueba: lo manejas tú (o el DM automático).` },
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
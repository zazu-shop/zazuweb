// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\SubirNivel.jsx
// Asistente al subir de nivel: compara el personaje en el nivel anterior y en el nuevo, muestra lo que gana
// (rasgos, PG, competencia, espacios, trucos, conjuros) y lleva al paso donde se elige lo que toca.
import { useEffect, useMemo } from 'react';
import { buildDeck, masteryCount } from '../reglas/dndCalc';

const PASOS = { clase: 1, caracteristicas: 2, conjuros: 3 };
const plano = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

function comparar(ch, hasta) {
  const desde = hasta - 1;
  const a = buildDeck({ ...ch, level: desde, hpOverride: '' });
  const b = buildDeck({ ...ch, level: hasta, hpOverride: '' });
  const da = a.d; const db = b.d;
  const claves = new Set(a.cards.map((c) => c.key));
  const rasgos = b.cards.filter((c) => ['class', 'subclass'].includes(c.kind) && !claves.has(c.key));
  const gana = [];
  if (db.hp > da.hp) gana.push(['PG máximos', `${da.hp} → ${db.hp} (+${db.hp - da.hp})`]);
  if (db.prof > da.prof) gana.push(['Bono de competencia', `+${da.prof} → +${db.prof}`]);
  const esp = (d) => (d.slots || []).map((n, i) => `${n}×Nv${i + 1}`).join(' · ');
  if (esp(db) !== esp(da) && (db.slots || []).length) gana.push(['Espacios de conjuro', esp(db)]);
  if (db.pact && JSON.stringify(db.pact) !== JSON.stringify(da.pact)) gana.push(['Magia de Pacto', `${db.pact.n} espacio${db.pact.n > 1 ? 's' : ''} de nivel ${db.pact.lvl}`]);
  if ((db.maxSpellLevel || 0) > (da.maxSpellLevel || 0)) gana.push(['Conjuros nuevos', `ya puedes preparar conjuros de nivel ${db.maxSpellLevel}`]);
  const ca = da.conjurosCuenta; const cb = db.conjurosCuenta;

  const elegir = [];
  if (!da.sub && db.sub) elegir.push({ que: 'Tu subclase', detalle: `Empieza en el nivel ${hasta}.`, paso: PASOS.clase });
  if ((db.asiLevels || []).includes(hasta)) elegir.push({ que: 'Mejora de característica o dote', detalle: 'En «Mejoras por nivel»: +2 a una característica, +1 a dos, o una dote.', paso: PASOS.caracteristicas });
  if (cb && ca && cb.trucos > ca.trucos) elegir.push({ que: `${cb.trucos - ca.trucos} truco${cb.trucos - ca.trucos > 1 ? 's' : ''} más`, detalle: `Ahora conoces ${cb.trucos}.`, paso: PASOS.conjuros });
  if (cb && ca && cb.preparados > ca.preparados) elegir.push({ que: `${cb.preparados - ca.preparados} conjuro${cb.preparados - ca.preparados > 1 ? 's' : ''} preparado${cb.preparados - ca.preparados > 1 ? 's' : ''} más`, detalle: `Ahora preparas ${cb.preparados}.`, paso: PASOS.conjuros });
  if (cb?.libro && ca?.libro && cb.libro > ca.libro) elegir.push({ que: `${cb.libro - ca.libro} conjuros para tu libro`, detalle: 'Copia los nuevos en tu libro de conjuros.', paso: PASOS.conjuros });
  if (db.skillBudget.total > da.skillBudget.total) elegir.push({ que: `${db.skillBudget.total - da.skillBudget.total} habilidad${db.skillBudget.total - da.skillBudget.total > 1 ? 'es' : ''} más`, detalle: 'Competencia nueva en una habilidad.', paso: PASOS.caracteristicas });
  if (db.expertiseBudget > da.expertiseBudget) elegir.push({ que: `${db.expertiseBudget - da.expertiseBudget} pericia${db.expertiseBudget - da.expertiseBudget > 1 ? 's' : ''} más`, detalle: 'Duplica la competencia en habilidades que ya tienes.', paso: PASOS.caracteristicas });
  const mA = masteryCount(ch.classId, desde, ch); const mB = masteryCount(ch.classId, hasta, ch);
  if (mB > mA) elegir.push({ que: `${mB - mA} maestría${mB - mA > 1 ? 's' : ''} de arma más`, detalle: `Ahora dominas ${mB}.`, paso: PASOS.conjuros });
  (db.elecciones || []).forEach((e) => {
    const antes = (da.elecciones || []).find((x) => x.e.key === e.e.key)?.cuantas || 0;
    if (e.cuantas > antes) elegir.push({ que: `${e.e.titulo}: ${e.cuantas - antes} más`, detalle: `Ahora tienes ${e.cuantas}.`, paso: PASOS.clase });
  });
  return { rasgos, gana, elegir, sub: db.sub?.name || '' };
}

export default function SubirNivel({ ch, hasta, onIr, onCerrar }) {
  const r = useMemo(() => { try { return comparar(ch, hasta); } catch { return null; } }, [ch, hasta]);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onCerrar]);
  if (!r) return null;
  return (
    <div className="zc-modal zsn no-print" role="dialog" aria-modal="true" aria-label={`Subiste a nivel ${hasta}`} onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <div className="zc-modal-box zsn-caja">
        <p className="zpg-kicker">Subir de nivel</p>
        <h4>{ch.name || 'Tu personaje'} llega a nivel {hasta}</h4>
        {r.gana.length > 0 && (
          <ul className="zsn-gana">
            {r.gana.map(([k, v]) => <li key={k}><span>{k}</span><b>{v}</b></li>)}
          </ul>
        )}
        {r.rasgos.length > 0 && (
          <>
            <p className="zsn-sub">Rasgos nuevos</p>
            <ul className="zsn-rasgos">
              {r.rasgos.map((c) => <li key={c.key}><b>{c.name}</b> <small>{c.tag}</small><span>{plano(c.desc).slice(0, 180)}{plano(c.desc).length > 180 ? '…' : ''}</span></li>)}
            </ul>
          </>
        )}
        <p className="zsn-sub">Te toca elegir</p>
        {r.elegir.length ? (
          <ul className="zsn-elegir">
            {r.elegir.map((x, i) => (
              <li key={i}>
                <div><b>{x.que}</b><small>{x.detalle}</small></div>
                <button className="zc-btn" onClick={() => onIr(x.paso)}>Elegir</button>
              </li>
            ))}
          </ul>
        ) : <p className="zc-hint">Nada: este nivel no pide elecciones. Las cartas nuevas ya están en tu mazo.</p>}
        <div className="zc-nav"><button className="zc-btn zc-btn-gold" onClick={onCerrar}>Listo</button></div>
      </div>
    </div>
  );
}
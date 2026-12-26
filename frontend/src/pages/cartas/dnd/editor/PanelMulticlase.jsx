// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\PanelMulticlase.jsx
// Multiclase (PHB 2024): clases añadidas con su nivel y subclase y resumen de lo que cambia. Requisito de 13 en la
// característica principal de la clase que dejas y de la que entras: sin él no se puede añadir esa clase.
import { CLASSES } from '../datos/dndData';
import { MC_REQUISITO } from '../reglas/dndCalc';

const NOMBRE = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };
const GANA = {
  barbaro: 'escudos y armas marciales', bardo: 'armadura ligera, 1 habilidad y 1 instrumento', clerigo: 'armadura ligera, media y escudos',
  druida: 'armadura ligera, media y escudos', explorador: 'armadura ligera, media, escudos, armas marciales y 1 habilidad',
  guerrero: 'armadura ligera, media, escudos y armas marciales', monje: 'nada extra', paladin: 'armadura ligera, media, escudos y armas marciales',
  picaro: 'armadura ligera, 1 habilidad y herramientas de ladrón', hechicero: 'nada extra', brujo: 'armadura ligera', mago: 'nada extra',
};

// ¿Cumple el 13 en la característica principal? Devuelve el texto que falta o ''
export function falta(classId, scores) {
  const req = MC_REQUISITO[classId] || [];
  const malos = req.filter((r) => (Array.isArray(r) ? !r.some((a) => Number(scores[a]) >= 13) : Number(scores[r]) < 13));
  return malos.map((r) => (Array.isArray(r) ? r.map((a) => NOMBRE[a]).join(' o ') : NOMBRE[r])).join(' y ');
}

export default function PanelMulticlase({ ch, d, update, subPropiaClub = [], usarSubClub = null }) {
  const lista = Array.isArray(ch.multiclase) ? ch.multiclase : [];
  const on = !!ch.multiclaseOn;
  const usadas = new Set([ch.classId, ...lista.map((x) => x.classId)]);
  const libres = Object.keys(CLASSES).filter((id) => !usadas.has(id));
  const setLista = (l) => update({ multiclase: l });
  const cambiar = (i, patch) => setLista(lista.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const totalPedido = (Number(ch.level) || 1) + lista.reduce((t, x) => t + (Number(x.level) || 0), 0);
  const avisos = [];
  const faltaInicial = falta(ch.classId, d.scores);
  const libresOk = libres.filter((id) => !falta(id, d.scores));
  if (on) {
    const fp = falta(ch.classId, d.scores);
    if (fp && lista.length) avisos.push(`Para salir de ${d.cl.name} necesitas 13 en ${fp}.`);
    lista.forEach((x) => { const f = falta(x.classId, d.scores); if (f) avisos.push(`Para entrar a ${CLASSES[x.classId].name} necesitas 13 en ${f}.`); });
    if (totalPedido > 20) avisos.push(`La suma de niveles es ${totalPedido}: el máximo es 20.`);
  }

  return (
    <div className={`zc-box zmcl ${on ? 'is-on' : ''}`}>
      <label className="zl-interruptor">
        <input type="checkbox" checked={on} disabled={!on && (!!faltaInicial || !libresOk.length)} onChange={(e) => update({ multiclaseOn: e.target.checked, multiclase: e.target.checked && !lista.length ? [{ classId: libresOk[0], level: 1, subclassId: '' }] : lista })} />
        <span>
          <b>Multiclase</b>
          <small>{d.cl.name} es tu clase inicial (nivel {d.lvl}). Suma otras clases con su propio nivel.{!on && faltaInicial ? ` Para salir de ${d.cl.name} necesitas 13 en ${faltaInicial}.` : ''}</small>
        </span>
      </label>

      {on && (
        <div className="zl-cuerpo">
          {lista.map((x, i) => {
            const c = CLASSES[x.classId];
            if (!c) return null;
            const L = Number(x.level) || 1;
            return (
              <div key={i} className="zmcl-fila">
                <label className="zc-field"><span>Clase</span>
                  <select value={x.classId} onChange={(e) => cambiar(i, { classId: e.target.value, subclassId: '' })}>
                    <option value={x.classId}>{c.name}</option>
                    {libres.map((id) => { const f = falta(id, d.scores); return <option key={id} value={id} disabled={!!f}>{CLASSES[id].name}{f ? ` — necesitas 13 en ${f}` : ''}</option>; })}
                  </select>
                </label>
                <div className="zc-field"><span>Nivel</span>
                  <div className="zc-stepper">
                    <button type="button" onClick={() => cambiar(i, { level: Math.max(1, L - 1) })} disabled={L <= 1} aria-label={`Bajar nivel de ${c.name}`}>−</button>
                    <input type="number" min="1" max="19" value={L} aria-label={`Nivel de ${c.name}`} onChange={(e) => cambiar(i, { level: Math.max(1, Math.min(19, 20 - (totalPedido - L), Number(e.target.value) || 1)) })} />
                    <button type="button" onClick={() => cambiar(i, { level: Math.min(19, L + 1) })} disabled={totalPedido >= 20} aria-label={`Subir nivel de ${c.name}`}>+</button>
                  </div>
                </div>
                <label className="zc-field"><span>Subclase</span>
                  {L >= 3 ? (
                    <select value={x.subclassId || c.subclasses[0]?.id || ''} onChange={(e) => {
                      const v = e.target.value;
                      if (v.startsWith('club:')) { const it = subPropiaClub.find((y) => `club:${y.id}` === v); if (it && usarSubClub) usarSubClub(i, it); return; }
                      cambiar(i, { subclassId: v, subPropia: null });
                    }}>
                      {/* La clase propia trae una subclase interna solo si se la escribieron; si no, se ofrecen las del club */}
                      {c.subclasses.filter((s) => x.classId !== 'propia' || s.features.length).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                      {x.classId === 'propia' && subPropiaClub.map((y) => <option key={y.id} value={`club:${y.id}`}>{y.nombre} · club</option>)}
                      {x.classId === 'propia' && x.subPropia && !subPropiaClub.some((y) => `club:${y.id}` === x.subclassId) && <option value={x.subclassId}>{x.subPropia.name}</option>}
                    </select>
                  ) : <small className="zc-muted">desde {c.name} 3</small>}
                </label>
                <button className="zc-btn zc-btn-ghost zmcl-quitar" onClick={() => { const l = lista.filter((_, j) => j !== i); update({ multiclase: l, multiclaseOn: l.length > 0 }); }} aria-label={`Quitar ${c.name}`}>Quitar</button>
                <small className="zc-muted zmcl-gana">Al entrar ganas: {GANA[x.classId] || 'lo que diga su libro (anótalo como carta personalizada)'}. Dado de golpe d{c.hitDie}{c.caster ? ` · conjuros con ${c.castAbility}` : ''}.</small>
              </div>
            );
          })}
          {libres.length > 0 && totalPedido < 20 && (
            <button className="zc-btn" disabled={!libresOk.length || !!faltaInicial || totalPedido >= 20} onClick={() => setLista([...lista, { classId: libresOk[0], level: 1, subclassId: '' }])}>+ Añadir otra clase</button>
          )}
          <p className="zc-hint">
            Nivel de personaje <b>{d.lvlTotal}</b> ({d.clasesMc.map((x) => `${x.cl.name} ${x.level}`).join(' / ')}) · Competencia <b>+{d.prof}</b> · Dados de golpe {d.clasesMc.map((x) => `${x.level}d${x.cl.hitDie}`).join(' + ')}.
            {' '}Las salvaciones son solo las de {d.cl.name}. Los PG suman el promedio de cada clase. {d.lanzadores.length > 1 ? 'Los espacios de conjuro se combinan (nivel de lanzador); cada clase usa su propia característica, CD y lista.' : ''}
            {' '}Rasgos como Ataque Extra o Defensa sin Armadura no se acumulan.
          </p>
          {avisos.length > 0 && <ul className="zl-avisos" aria-live="polite">{avisos.map((a) => <li key={a}>{a}</li>)}</ul>}
        </div>
      )}
    </div>
  );
}
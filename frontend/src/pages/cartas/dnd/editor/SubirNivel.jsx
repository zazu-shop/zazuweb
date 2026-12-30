// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\SubirNivel.jsx
// Asistente al subir de nivel: compara el personaje en el nivel anterior y en el nuevo, muestra lo que gana
// (rasgos, PG, competencia, espacios, trucos, conjuros) y deja elegir AQUÍ MISMO lo que toca en ese nivel:
// la subclase, la mejora de característica o la dote, y los trucos y conjuros nuevos. Lo menos común
// (habilidades, pericias, maestrías, opciones de clase) lleva a su sección del editor.
import { useEffect, useMemo } from 'react';
import { buildDeck, masteryCount } from '../reglas/dndCalc';
import { CLASSES, FEATS, featById, ORIGIN_FEATS, ORIGEN_EN_MEJORA, SPELLS, ABILITIES, FIGHTING_STYLES, TIPOS_ADEPTO } from '../datos/dndData';
import { antesDe, dotesTomadas, motivoDote, motivoEleccion } from '../reglas/revisar';
import { LIGA, libroEn } from '../datos/liga';
import SelectorConjuros from './SelectorConjuros';
import { ConQueHace } from './QueHaceConjuro';

const PASOS = { clase: 1, caracteristicas: 2, conjuros: 3, equipo: 4 };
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
  if (!da.sub && db.sub) elegir.push({ que: 'Tu subclase', detalle: `Empieza en el nivel ${hasta}.`, paso: PASOS.clase, aqui: 'subclase' });
  if ((db.asiLevels || []).includes(hasta)) elegir.push({ que: 'Mejora de característica o dote', detalle: '+2 a una característica, +1 a dos, o una dote.', paso: PASOS.caracteristicas, aqui: db.multi ? '' : 'mejora' });
  if (cb && ca && cb.trucos > ca.trucos) elegir.push({ que: `${cb.trucos - ca.trucos} truco${cb.trucos - ca.trucos > 1 ? 's' : ''} más`, detalle: `Ahora conoces ${cb.trucos}.`, paso: PASOS.conjuros, aqui: db.multi ? '' : 'trucos' });
  if (cb && ca && cb.preparados > ca.preparados) elegir.push({ aqui: db.multi ? '' : 'conjuros', que: `${cb.preparados - ca.preparados} conjuro${cb.preparados - ca.preparados > 1 ? 's' : ''} preparado${cb.preparados - ca.preparados > 1 ? 's' : ''} más`, detalle: `Ahora preparas ${cb.preparados}.`, paso: PASOS.conjuros });
  if (cb?.libro && ca?.libro && cb.libro > ca.libro) elegir.push({ que: `${cb.libro - ca.libro} conjuros para tu libro`, detalle: 'Copia los nuevos en tu libro de conjuros.', paso: PASOS.conjuros });
  if (db.skillBudget.total > da.skillBudget.total) elegir.push({ que: `${db.skillBudget.total - da.skillBudget.total} habilidad${db.skillBudget.total - da.skillBudget.total > 1 ? 'es' : ''} más`, detalle: 'Competencia nueva en una habilidad.', paso: PASOS.caracteristicas });
  if (db.expertiseBudget > da.expertiseBudget) elegir.push({ que: `${db.expertiseBudget - da.expertiseBudget} pericia${db.expertiseBudget - da.expertiseBudget > 1 ? 's' : ''} más`, detalle: 'Duplica la competencia en habilidades que ya tienes.', paso: PASOS.caracteristicas });
  const mA = masteryCount(ch.classId, desde, ch); const mB = masteryCount(ch.classId, hasta, ch);
  if (mB > mA) elegir.push({ que: `${mB - mA} maestría${mB - mA > 1 ? 's' : ''} de arma más`, detalle: `Ahora dominas ${mB}.`, paso: PASOS.equipo });
  (db.elecciones || []).forEach((e) => {
    const antes = (da.elecciones || []).find((x) => x.e.key === e.e.key)?.cuantas || 0;
    if (e.cuantas > antes) elegir.push({ que: `${e.e.titulo}: ${e.cuantas - antes} más`, detalle: `Ahora tienes ${e.cuantas}.`, paso: PASOS.clase });
  });
  // Cambios opcionales de las reglas 2024 al ganar un nivel de la clase
  const opcional = [];
  const cl = ch.classId;
  if (cb?.trucos > 0 && ['bardo', 'clerigo', 'druida', 'hechicero', 'brujo', 'mago'].includes(cl)) opcional.push({ que: 'Cambiar 1 truco', detalle: 'Al ganar un nivel puedes reemplazar un truco que conoces por otro de tu lista.', paso: PASOS.conjuros, aqui: db.multi ? '' : 'trucos' });
  if (cb?.preparados > 0 && ['bardo', 'hechicero', 'brujo'].includes(cl)) opcional.push({ que: 'Cambiar 1 conjuro', detalle: 'Al ganar un nivel puedes reemplazar un conjuro de tu lista por otro de un nivel que ya puedas lanzar.', paso: PASOS.conjuros, aqui: db.multi ? '' : 'conjuros' });
  (db.elecciones || []).forEach((e) => {
    if (e.e.key === 'invocaciones') opcional.push({ que: 'Cambiar 1 invocación', detalle: 'Al ganar un nivel de Brujo puedes reemplazar una invocación por otra que cumpla sus requisitos.', paso: PASOS.clase });
    if (e.e.key === 'metamagia') opcional.push({ que: 'Cambiar 1 opción de Metamagia', detalle: 'Al ganar un nivel de Hechicero puedes reemplazar una opción por otra.', paso: PASOS.clase });
    if (e.e.key === 'maniobras') opcional.push({ que: 'Cambiar 1 maniobra', detalle: 'Al ganar un nivel de Guerrero puedes reemplazar una maniobra por otra.', paso: PASOS.clase });
  });
  if (cl === 'guerrero' && ch.fightingStyle) opcional.push({ que: 'Cambiar tu estilo de combate', detalle: 'Al ganar un nivel de Guerrero puedes cambiar la dote de estilo de combate por otra.', paso: PASOS.equipo });
  return { rasgos, gana, elegir, opcional, sub: db.sub?.name || '', db };
}

// ---------- Lo que se elige dentro del asistente
function ElegirSubclase({ ch, update }) {
  const subs = CLASSES[ch.classId]?.subclasses || [];
  if (!subs.length) return null;
  return (
    <div className="zsn-opciones">
      {subs.map((x) => (
        <button key={x.id} className={`zc-choice ${ch.subclassId === x.id ? 'is-on' : ''}`} onClick={() => update({ subclassId: x.id })}>
          <b>{x.name}</b>{x.en ? <small className="zc-en">{x.en}</small> : null}
        </button>
      ))}
    </div>
  );
}

function ElegirMejora({ ch, hasta, update }) {
  const { d } = useMemo(() => buildDeck(ch), [ch]);
  const entry = (ch.feats || {})[hasta] || {};
  const feat = featById(entry.id);
  const asi = FEATS.find((x) => x.asi);
  const set = (patch) => update((c) => ({ feats: { ...(c.feats || {}), [hasta]: { ...((c.feats || {})[hasta] || {}), ...patch } } }));
  // Reglas 2024: sin repetir (salvo las repetibles) y con sus requisitos; las que no valen no se ofrecen
  const dAntes = useMemo(() => antesDe(ch, hasta), [ch, hasta]);
  const tomadas = dotesTomadas(d, hasta);
  const dotes = [
    ...FEATS.filter((x) => !x.asi && (hasta === 19 || x.type !== 'epic')),
    ...ORIGIN_FEATS.filter((x) => ORIGEN_EN_MEJORA(x.id)).map((x) => ({ ...x, origen: true })),
  ].filter((x) => x.id === feat?.id || !motivoDote(x, dAntes, tomadas));
  const modo = !entry.id ? '' : feat?.asi ? 'asi' : 'dote';
  return (
    <div className="zsn-mejora">
      <div className="zsn-opciones">
        <button className={`zc-choice ${modo === 'asi' ? 'is-on' : ''}`} onClick={() => asi && set({ id: asi.id, abilities: [], spell: '' })}><b>Subir características</b><small>+2 a una o +1 a dos</small></button>
        <button className={`zc-choice ${modo === 'dote' ? 'is-on' : ''}`} onClick={() => set({ id: dotes[0]?.id || '', abilities: [], spell: '' })}><b>Tomar una dote</b><small>general o de origen (PHB)</small></button>
      </div>
      {modo === 'asi' && (
        <div className="zc-row">
          {[0, 1].map((k) => (
            <label key={k} className="zc-field"><span>{k ? 'Otro +1 (repite para +2)' : '+1 a'}</span>
              <select value={(entry.abilities || [])[k] || ''} onChange={(e) => { const a = [...(entry.abilities || [])]; a[k] = e.target.value; set({ abilities: a }); }}>
                <option value="">Elige…</option>
                {ABILITIES.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </label>
          ))}
        </div>
      )}
      {modo === 'dote' && (
        <div className="zc-row">
          <label className="zc-field"><span>Dote</span>
            <select value={feat?.id || entry.id} onChange={(e) => set({ id: e.target.value, abilities: [], spell: '' })}>
              {dotes.map((x) => <option key={x.id} value={x.id}>{x.name}{x.type === 'epic' ? ' (don épico)' : x.origen ? ' (de origen)' : ''}</option>)}
            </select>
          </label>
          {feat?.abil?.length > 0 && (
            <label className="zc-field"><span>+1 a</span>
              <select value={(entry.abilities || [])[0] || ''} onChange={(e) => set({ abilities: [e.target.value] })}>
                <option value="">Elige…</option>
                {feat.abil.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </label>
          )}
          {/* Lo que pide elegir cada dote, aquí mismo (igual que en el editor) */}
          {feat?.id === 'estilo-combate' && (
            <label className="zc-field"><span>Estilo</span>
              <select value={entry.estilo || ''} onChange={(e) => set({ estilo: e.target.value })}>
                <option value="">Elige…</option>
                {Object.entries(FIGHTING_STYLES).map(([id, f]) => { const usado = id === d.fightingStyle || (d.feats || []).some((x) => String(x.clave || x.level) !== String(hasta) && x.feat?.id === 'estilo-combate' && x.entry?.estilo === id); return <option key={id} value={id} disabled={usado && entry.estilo !== id}>{f.name}{usado ? ' — ya lo tienes' : ''}</option>; })}
              </select>
            </label>
          )}
          {feat?.id === 'adepto-elemental' && (
            <label className="zc-field"><span>Tipo de daño</span>
              <select value={entry.tipo || ''} onChange={(e) => set({ tipo: e.target.value })}>
                <option value="">Elige…</option>
                {TIPOS_ADEPTO.map((t) => { const usado = (d.feats || []).some((x) => String(x.clave || x.level) !== String(hasta) && x.feat?.id === 'adepto-elemental' && x.entry?.tipo === t); return <option key={t} value={t} disabled={usado && entry.tipo !== t}>{t}{usado ? ' — ya lo tienes' : ''}</option>; })}
              </select>
            </label>
          )}
          {feat?.spellChoice && (
            <label className="zc-field"><span>Conjuro de nivel {feat.spellChoice.lvl}</span>
              <select value={entry.spell || ''} onChange={(e) => set({ spell: e.target.value })}>
                <option value="">Elige…</option>
                {SPELLS.filter((sp) => sp.lvl === feat.spellChoice.lvl && feat.spellChoice.schools.includes(sp.school)).map((sp) => <option key={sp.id} value={sp.id}>{sp.name}</option>)}
              </select>
            </label>
          )}
          {feat?.magicInitiate && (() => {
            const mi = entry.mi || {};
            const setMi = (k, v) => set({ mi: { ...mi, [k]: v } });
            const trucos = SPELLS.filter((x) => (!x.libro || libroEn(x.libro, d.libros)) && x.lvl === 0 && x.cls.includes(feat.magicInitiate));
            const nivel1 = SPELLS.filter((x) => (!x.libro || libroEn(x.libro, d.libros)) && x.lvl === 1 && x.cls.includes(feat.magicInitiate));
            return (
              <>
                {['c1', 'c2'].map((k, i) => (
                  <label key={k} className="zc-field"><span>Truco {i + 1}</span>
                    <select value={mi[k] || ''} onChange={(e) => setMi(k, e.target.value)}>
                      <option value="">Elige…</option>
                      {trucos.map((x) => <option key={x.id} value={x.id} disabled={x.id === (k === 'c1' ? mi.c2 : mi.c1)}>{x.name}</option>)}
                    </select>
                  </label>
                ))}
                <label className="zc-field"><span>Nivel 1</span>
                  <select value={mi.s1 || ''} onChange={(e) => setMi('s1', e.target.value)}>
                    <option value="">Elige…</option>
                    {nivel1.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  </select>
                </label>
              </>
            );
          })()}
        </div>
      )}
      {modo === 'dote' && feat && motivoEleccion(feat, entry, d, hasta) && <p className="zc-warn">{motivoEleccion(feat, entry, d, hasta)}.</p>}
      {modo === 'dote' && feat?.card?.desc && <small className="zc-muted">{feat.card.desc.replace(/<[^>]+>/g, '').slice(0, 220)}</small>}
    </div>
  );
}

// Trucos o conjuros de tu lista que aún no tienes (los del nivel nuevo, primero)
function ElegirConjuros({ ch, db, trucos, update }) {
  const cuenta = db.conjurosCuenta || {};
  const liga = !!ch.liga?.activa;
  const max = db.maxSpellLevel || 0;
  const lista = SPELLS.filter((sp) => (!sp.libro || libroEn(sp.libro, db.libros)) && db.spellList && sp.cls.includes(db.spellList) && (trucos ? sp.lvl === 0 : sp.lvl > 0 && sp.lvl <= max)
    && !db.granted?.has(sp.id) && !db.siempre?.has(sp.id) && !(liga && LIGA.conjurosProhibidos.includes(sp.id)))
    .sort((a, b) => a.lvl - b.lvl || a.name.localeCompare(b.name, 'es'));
  const grupos = [...new Set(lista.map((x) => x.lvl))].map((L) => lista.filter((x) => x.lvl === L));
  const elegidos = trucos ? cuenta.trucosElegidos : cuenta.preparadosElegidos;
  const tope = trucos ? cuenta.trucos : cuenta.preparados;
  const toggle = (id) => update((c) => ({ spells: (c.spells || []).includes(id) ? c.spells.filter((x) => x !== id) : [...(c.spells || []), id] }));
  return (
    <div className="zsn-conjuros">
      <p className="zc-hint">{trucos ? 'Trucos' : 'Conjuros'}: <b className={elegidos > tope ? 'zc-warn' : ''}>{elegidos} de {tope}</b>{!trucos ? ` · abierto el nivel ${max}, el nuevo` : ''}</p>
      {/* El mismo bloque del editor: cada nivel se pliega y cuenta lo tuyo */}
      <SelectorConjuros grupos={grupos} abiertoInicial={(L) => (trucos ? true : L === max)}
        contador={(L, g) => {
          if (L === 0) return { texto: `${elegidos}/${tope}`, pasado: elegidos > tope };
          // Cada nivel: los que elegiste en él sobre lo que te queda (tu tope menos lo elegido en los otros niveles)
          const n = g.filter((x) => (ch.spells || []).includes(x.id)).length;
          return { texto: `${n}/${Math.max(0, tope - (elegidos - n))}`, pasado: elegidos > tope };
        }}
        renderItem={(sp) => (
          <ConQueHace key={sp.id} conjuro={sp} d={db} elegido={(ch.spells || []).includes(sp.id)} onElegir={() => toggle(sp.id)}>
            <button className={`zc-tag zc-tag-spell ${(ch.spells || []).includes(sp.id) ? 'is-on' : ''}`} onClick={() => toggle(sp.id)} title={sp.en || ''}>
              {sp.name}{sp.ritual ? ' ®' : ''}<small className="zc-en">{sp.en}</small>
            </button>
          </ConQueHace>
        )} />
    </div>
  );
}

// sobreMazo: se abrió desde el baúl del modo mazo; al terminar se vuelve al mazo (y se guarda) sin pasar por el editor
export default function SubirNivel({ ch, hasta, onIr, onCerrar, update = null, sobreMazo = false }) {
  const r = useMemo(() => { try { return comparar(ch, hasta); } catch { return null; } }, [ch, hasta]);
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onCerrar]);
  if (!r) return null;
  return (
    <div className={`zc-modal zsn no-print${sobreMazo ? ' is-sobre-mazo' : ''}`} role="dialog" aria-modal="true" aria-label={`Subiste a nivel ${hasta}`} onClick={(e) => e.target === e.currentTarget && onCerrar()}>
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
              <li key={i} className={x.aqui && update ? 'is-aqui' : ''}>
                <div><b>{x.que}</b><small>{x.detalle}</small></div>
                {x.aqui && update ? (
                  <div className="zsn-aqui">
                    {x.aqui === 'subclase' && <ElegirSubclase ch={ch} update={update} />}
                    {x.aqui === 'mejora' && <ElegirMejora ch={ch} hasta={hasta} update={update} />}
                    {x.aqui === 'trucos' && <ElegirConjuros ch={ch} db={r.db} trucos update={update} />}
                    {x.aqui === 'conjuros' && <ElegirConjuros ch={ch} db={r.db} update={update} />}
                    <button className="zc-link" onClick={() => onIr(x.paso)}>Más opciones en el editor</button>
                  </div>
                ) : <button className="zc-btn" onClick={() => onIr(x.paso)}>Elegir en el editor</button>}
              </li>
            ))}
          </ul>
        ) : <p className="zc-hint">Nada: este nivel no pide elecciones. Las cartas nuevas ya están en tu mazo.</p>}
        {r.opcional?.length > 0 && (
          <>
            <p className="zsn-sub">Si quieres, también puedes</p>
            <ul className="zsn-elegir is-opcional">
              {r.opcional.map((x, i) => (
                <li key={i} className={x.aqui && update ? 'is-aqui' : ''}>
                  <div><b>{x.que}</b><small>{x.detalle}</small></div>
                  {x.aqui && update ? (
                    <details className="zsn-aqui">
                      <summary>Cambiar aquí</summary>
                      {x.aqui === 'trucos' && <ElegirConjuros ch={ch} db={r.db} trucos update={update} />}
                      {x.aqui === 'conjuros' && <ElegirConjuros ch={ch} db={r.db} update={update} />}
                    </details>
                  ) : <button className="zc-btn" onClick={() => onIr(x.paso)}>Cambiar en el editor</button>}
                </li>
              ))}
            </ul>
          </>
        )}
        {sobreMazo && <p className="zc-hint">Al tocar «Listo» vuelves a tu mazo con el nivel nuevo (y se guarda en tu cuenta si el personaje ya estaba guardado). Lo que diga «en el editor» te lleva allí.</p>}
        <div className="zc-nav"><button className="zc-btn zc-btn-gold" onClick={onCerrar}>{sobreMazo ? 'Listo, volver al mazo' : 'Listo'}</button></div>
      </div>
    </div>
  );
}

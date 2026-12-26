// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\PanelLiga.jsx
// Opción «Reglas de la Liga de Aventureros» (El Café de Javier): facción de origen, mesa, rango de beneficios y avisos.
import { LIGA, faccionLiga, nivelInicioLiga, beneficiosLiga, avisosLiga, religionLiga, encajaReligion } from '../datos/ligaT3';
import { CLASSES } from '../datos/dndData';
import { SPECIES } from '../datos/dndData';

const VACIA = { activa: false, mesa: 'regular', faccion: '', religion: '', pildoraII: '', rango: 0, alineamiento: '', creacion: true, recomendacion: { patron: '', condicion: '' }, ciudad: '', secreto: '', bastion: { nombre: '', tipo: '' } };

export default function PanelLiga({ ch, d, metodo, update }) {
  const liga = { ...VACIA, ...(ch.liga || {}) };
  if (!liga.activa) return null;
  const set = (patch) => update({ liga: { ...liga, ...patch } });
  const ben = beneficiosLiga(liga);
  const avisos = avisosLiga({ ...ch, scoreMethod: metodo }, d);
  const f = faccionLiga(liga.faccion);
  const inicio = nivelInicioLiga(liga);

  return (
    <div className="zc-box zl-liga is-on">
      <div className="zl-cab">
        {LIGA.tema?.emblema && <img className="zl-emblema" src={LIGA.tema.emblema} alt="" />}
        <b>Reglas de la {LIGA.nombre}</b>
        <small>{LIGA.sede} · se activan o quitan desde «Reglas» en la barra de arriba</small>
      </div>
      {(
        <div className="zl-cuerpo">
          {LIGA.premisa && (
            <details className="zl-mas">
              <summary>De qué trata la {LIGA.temporada}{LIGA.titulo ? `: ${LIGA.titulo}` : ''}</summary>
              <div className="zl-premisa">
                {(LIGA.formato || LIGA.inicio) && <p className="zc-muted">{[LIGA.formato, LIGA.inicio && `inicio: ${LIGA.inicio}`].filter(Boolean).join(' · ')}</p>}
                {LIGA.historia?.sinopsis && (<><h5>Sinopsis</h5>{LIGA.historia.sinopsis.map((t) => <p key={t}>{t}</p>)}</>)}
                {LIGA.historia?.campana && (<><h5>La campaña</h5>{LIGA.historia.campana.map((t) => <p key={t}>{t}</p>)}</>)}
                {LIGA.historia?.mundo && (<><h5>{LIGA.mundo}</h5>{LIGA.historia.mundo.map((t) => <p key={t}>{t}</p>)}
                  <ul>{LIGA.facciones.map((x) => <li key={x.id}><b>{x.name}</b>{x.ubicacion ? `, en ${x.ubicacion}` : ''}.</li>)}</ul></>)}
                <h5>Inspiración</h5>
                <p>{LIGA.premisa.inspiracion}</p>
                <p><b>{LIGA.premisa.mision}</b></p>
                <p className="zc-muted">{LIGA.premisa.ambientacion}</p>
                <ul>{LIGA.facciones.filter((x) => x.inspiracion).map((x) => <li key={x.id}><b>{x.name}:</b> {x.inspiracion}</li>)}</ul>
              </div>
            </details>
          )}
          <div className="zl-fila">
            <label className="zc-field"><span>Mesa</span>
              <select value={liga.mesa} onChange={(e) => set({ mesa: e.target.value })}>
                {Object.entries(LIGA.mesas).map(([k, m]) => <option key={k} value={k}>{m.nombre} · nv {m.nivel}</option>)}
              </select>
            </label>
            {liga.mesa === 'rookies' && <p className="zc-muted zl-info">Rookies: mismas prohibiciones, compra de puntos y reglas de la casa que la sesión regular; solo cambia el nivel de inicio (y no hay rango).</p>}
            {liga.mesa !== 'rookies' && (
              <label className="zc-field" title="Rango que alcanzaste la temporada anterior: da cartas de beneficio"><span>Rango anterior</span>
                <select value={liga.rango} onChange={(e) => set({ rango: Number(e.target.value) })}>
                  {LIGA.rangos.map((r) => <option key={r.n} value={r.n}>{r.nombre}{r.cartas ? ` · ${r.cartas.length} carta${r.cartas.length > 1 ? 's' : ''}` : ''}{r.nivelInicio ? ` · inicio nv ${r.nivelInicio}` : ''}</option>)}
                </select>
              </label>
            )}
            <label className="zc-field"><span>Alineamiento</span>
              <select value={liga.alineamiento} onChange={(e) => set({ alineamiento: e.target.value })}>
                <option value="">Elige…</option>
                {LIGA.alineamientos.map((a) => <option key={a}>{a}</option>)}
              </select>
            </label>
          </div>
          <p className="zc-muted zl-info">Nivel de inicio de un personaje nuevo: <b>{inicio}</b>{liga.mesa === 'regular' && inicio > 3 ? ' (por tu rango)' : ''}.</p>
          <p className="zl-sub">Facción de origen <em>(obligatoria)</em></p>
          <div className="zl-facciones">
            {LIGA.facciones.map((x) => (
              <button key={x.id} className={`zl-faccion ${liga.faccion === x.id ? 'is-on' : ''}`} style={{ '--fac': x.color, '--fac2': x.color2 }} onClick={() => set({ faccion: x.id })}>
                {x.escudo && <img className="zl-escudo" src={x.escudo} alt="" loading="lazy" />}
                <b>{x.name}</b>
                <i>«{x.lema}»</i>
                <small>Suele verse: {x.especies.map((e) => SPECIES[e]?.name || e).join(', ')}</small>
              </button>
            ))}
          </div>
          {f && <p className="zc-muted zl-info">{f.gobierno} {f.geografia} <b>Religión:</b> {f.religion}{f.inspiracion ? <> <b>Inspiración:</b> {f.inspiracion}</> : null}{f.nombres ? <> Para tu nombre, piensa en nombres {f.nombres}.</> : null}</p>}

          {(LIGA.religiones || []).length > 0 && (() => {
            const rel = religionLiga(liga.religion);
            const encaja = rel ? encajaReligion(rel, ch.classId) : '';
            return (
              <>
                <p className="zl-sub">Fe <em>(opcional · se vuelve una carta)</em></p>
                <label className="zc-field"><span>Religión o deidad</span>
                  <select value={liga.religion || ''} onChange={(e) => set({ religion: e.target.value })}>
                    <option value="">Sin fe declarada</option>
                    {LIGA.religiones.map((r) => <option key={r.id} value={r.id}>{r.nombre} · {r.alineamiento}{encajaReligion(r, ch.classId) ? ' · encaja con tu clase' : ''}</option>)}
                  </select>
                </label>
                {rel && (
                  <div className="zl-religion">
                    <p><b>{rel.nombre}</b> <small>{rel.alineamiento} · {rel.region}</small></p>
                    <p className="zc-muted">{rel.texto}</p>
                    {encaja && <p className="zl-info">Tu clase ({CLASSES[ch.classId]?.name || ch.classId}) es de las que siguen esta fe: <b>{encaja}</b>.</p>}
                  </div>
                )}
              </>
            );
          })()}

          {(ben.includes('recomendacion') || ben.includes('nombre-conocido') || ben.includes('archivo')) && <p className="zl-sub">Tus beneficios (se vuelven cartas)</p>}
          {ben.includes('recomendacion') && (
            <div className="zl-fila">
              <label className="zc-field"><span>Carta de Recomendación · quién te recomienda</span>
                <input value={liga.recomendacion.patron} maxLength={80} placeholder="Ej. el Curaca de la costa" onChange={(e) => set({ recomendacion: { ...liga.recomendacion, patron: e.target.value } })} />
              </label>
              <label className="zc-field"><span>Condición concreta (no una habilidad entera)</span>
                <input value={liga.recomendacion.condicion} maxLength={120} placeholder="Ej. ubicar tu camino en la jungla al sur de Nueva Lyon" onChange={(e) => set({ recomendacion: { ...liga.recomendacion, condicion: e.target.value } })} />
              </label>
            </div>
          )}
          {ben.includes('nombre-conocido') && (
            <label className="zc-field"><span>Nombre Conocido · ciudad de {LIGA.mundo}</span>
              <input value={liga.ciudad} maxLength={60} list="zl-lugares" onChange={(e) => set({ ciudad: e.target.value })} />
              <datalist id="zl-lugares">{(LIGA.lugares || []).map((x) => <option key={x} value={x.replace(/ \(.*\)$/, '')} />)}</datalist>
            </label>
          )}
          {ben.includes('archivo') && (
            <label className="zc-field"><span>Fragmento del Archivo · el secreto que te dio el DM</span>
              <textarea rows={2} value={liga.secreto} maxLength={400} onChange={(e) => set({ secreto: e.target.value })} />
            </label>
          )}
          {ben.includes('pildora-ii') && (
            <label className="zc-field"><span>Rango II · elige una opción (2 consumibles, se vuelven carta)</span>
              <select value={liga.pildoraII || ''} onChange={(e) => set({ pildoraII: e.target.value })}>
                <option value="">Elige…</option>
                {Object.entries(LIGA.pildorasII).map(([k, o]) => <option key={k} value={k}>{o.nombre} ×{o.n}</option>)}
              </select>
            </label>
          )}
          {(() => {
            // Lo que da el rango y no es carta: va al Baúl (los mágicos los aprueba el DM)
            const objs = liga.mesa === 'rookies' ? [] : LIGA.rangos.filter((r) => r.n <= (Number(liga.rango) || 0) && r.objetos).flatMap((r) => r.objetos.map((o) => `${r.nombre}: ${o}`));
            return objs.length > 0 && (
              <div className="zl-objetos">
                <p className="zl-sub">Objetos de tu rango <em>(anótalos en el Baúl)</em></p>
                <ul>{objs.map((o) => <li key={o}>{o}</li>)}</ul>
                <p className="zc-muted">Los objetos mágicos y los favores los aprueba el DM, deben encajar en {LIGA.mundo} y respetar la lista de objetos de inicio restringidos.</p>
              </div>
            );
          })()}
          {ben.some((b) => ['favor', 'tablilla'].includes(b)) && (
            <p className="zc-muted">{[ben.includes('favor') && 'Favor de Facción', ben.includes('tablilla') && 'Tablilla de Cera'].filter(Boolean).join(' y ')}: cartas de 1 uso por temporada (no se recuperan al descansar).</p>
          )}

          <details className="zl-mas">
            <summary>Bastión (opcional)</summary>
            <div className="zl-fila">
              <label className="zc-field"><span>Nombre</span>
                <input value={liga.bastion.nombre} maxLength={60} onChange={(e) => set({ bastion: { ...liga.bastion, nombre: e.target.value } })} />
              </label>
              <label className="zc-field"><span>Tipo</span>
                <select value={liga.bastion.tipo} onChange={(e) => set({ bastion: { ...liga.bastion, tipo: e.target.value } })}>
                  <option value="">—</option>
                  <option value="islote">Islote (patrón de facción obligatorio)</option>
                  <option value="isla">Isla artificial (patrón opcional)</option>
                </select>
              </label>
            </div>
            {liga.bastion.tipo === 'islote' && <p className="zc-muted">En un islote, todos los miembros del bastión deben ser de la misma facción.</p>}
            <ul>{(LIGA.bastionReglas || []).map((r) => <li key={r}>{r}</li>)}</ul>
            {LIGA.lugares?.length > 0 && <p className="zc-muted">Lugares del Mar del Medio y alrededores: {LIGA.lugares.join(', ')}.</p>}
          </details>

          <details className="zl-mas">
            <summary>Religiones de {LIGA.mundo} (lore de la temporada)</summary>
            <div className="zl-religiones">
              {(LIGA.religiones || []).map((r) => (
                <article key={r.id} className={liga.religion === r.id ? 'is-on' : ''}>
                  <b>{r.nombre}</b> <small>{r.alineamiento} · {r.region}</small>
                  <p>{r.texto}</p>
                  {r.detalles?.length > 0 && <ul>{r.detalles.map((x) => <li key={x}>{x}</li>)}</ul>}
                  <p className="zc-muted"><b>Clases y subclases afines:</b> {r.clases.map(([c, t]) => `${CLASSES[c]?.name || c}: ${t}`).join(' · ')}</p>
                </article>
              ))}
            </div>
          </details>

          <details className="zl-mas">
            <summary>Detalles baneados para la Liga</summary>
            <p className="zc-muted">Lo que queda fuera de la {LIGA.nombre}. Vale igual para la mesa de Rookies. La app lo marca cuando aparece (en tus cartas, conjuros, dotes o en lo cargado del club), pero el DM tiene la última palabra.</p>
            <dl className="zl-baneados">
              {(LIGA.baneados || []).map((g) => (
                <div key={g.que}><dt>{g.que}</dt><dd><ul>{g.items.map((x) => <li key={x}>{x}</li>)}</ul></dd></div>
              ))}
            </dl>
          </details>

          <details className="zl-mas">
            <summary>Reglas de la casa y prohibiciones</summary>
            <ul>{LIGA.houseRules.map((r) => <li key={r}>{r}</li>)}</ul>
            <p className="zl-sub">Progresión</p>
            <ul>{(LIGA.progresion || []).map((r) => <li key={r}>{r}</li>)}</ul>
            <p className="zl-sub">Loot y tienda</p>
            <ul>{(LIGA.lootTienda || []).map((r) => <li key={r}>{r}</li>)}</ul>
            <p className="zl-sub">Objetos propios de la Liga</p>
            <ul>{(LIGA.homebrew || []).map(([n, t]) => <li key={n}><b>{n}:</b> {t}</li>)}</ul>
            <p className="zc-muted"><b>Prohibido:</b> {LIGA.prohibidosTexto} <i>Buenas Bayas</i> queda oculta; lo prohibido de otros libros (cargado del club o en tus conjuros y cartas propias) se marca en rojo y sale en los avisos de arriba.</p>
          </details>

          {avisos.length > 0 && (
            <ul className="zl-avisos" aria-live="polite">{avisos.map((a) => <li key={a}>{a}</li>)}</ul>
          )}
        </div>
      )}
    </div>
  );
}
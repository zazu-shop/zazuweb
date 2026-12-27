// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\mazo\Baul.jsx
// Baúl del personaje (modo mazo): experiencia, monedas y objetos que quiere conservar.
// Se guarda dentro del personaje (ch.baul), así que viaja con él a la cuenta, a la ficha y al resumen.
import { VenderObjeto } from './Mochila';
import { sumarMonedas, textoMonedas } from '../reglas/mochila';
import { useState } from 'react';
import { MONEDAS, XP_NIVEL, ORO_CLASE, ORO_TRASFONDO, MAX_SINTONIA, baulVacio, nivelPorXp, sintonizados, totalEnOro, objetoDesdeCatalogo } from '../reglas/baul';
import { SPELLS } from '../datos/dndData';
import { usoObjeto } from '../datos/usoObjetos';
import { TIPOS_DANO, buscarObjetos, objetoCatalogo, RAREZAS, TIPOS_OBJ, LIBROS_OBJ, textoSintonia, motivoSinSintonia, ligaObjeto } from '../datos/objetosMagicos';

const IconoBaul = () => (
  <svg className="zm-baul-ico" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 10a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v1H3z" />
    <path d="M3 11h18v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
    <path d="M7 5.5V20M17 5.5V20" />
    <rect x="10" y="9.5" width="4" height="4" rx=".6" />
  </svg>
);

const num = (v) => Math.max(0, Math.floor(Number(v) || 0));
const miles = (n) => Number(n || 0).toLocaleString('es');

export default function Baul({ baul: crudo, nivel, claseId = '', puedeSubir = true, onCambio, onSubirNivel, onAMochila = null, abiertoInicial = false, liga = false, quien = null, maxSint = MAX_SINTONIA, armas = [] }) {
  const baul = { ...baulVacio(), ...(crudo || {}), monedas: { ...baulVacio().monedas, ...(crudo?.monedas || {}) } };
  const [abierto, setAbierto] = useState(abiertoInicial);
  const [xpMas, setXpMas] = useState('');
  const [moneda, setMoneda] = useState('po');
  const [cant, setCant] = useState('');
  const [nuevo, setNuevo] = useState({ nombre: '', cant: 1 });
  const [aviso, setAviso] = useState('');
  const [avisoObj, setAvisoObj] = useState('');
  const [vendiendo, setVendiendo] = useState(null);
  const [verInfo, setVerInfo] = useState(null);
  const [verUso, setVerUso] = useState(null); // objeto no mágico con su «para qué sirve» abierto
  const usoDe = (o) => (o.cat ? '' : usoObjeto({ ref: o.mochila?.ref || '', nombre: o.nombre }));

  const cambiar = (patch) => onCambio({ ...baul, ...patch });

  // ---- Experiencia
  // Nunca menos que el mínimo de tu nivel: un nivel 3 empieza con 900 XP aunque no haya anotado nada
  const xp = Math.max(num(baul.xp), XP_NIVEL[Math.max(0, nivel - 1)]);
  const nivelXp = nivelPorXp(xp);
  const sig = nivel < 20 ? XP_NIVEL[nivel] : null; // XP para el nivel siguiente al actual
  const desde = XP_NIVEL[Math.max(0, nivel - 1)];
  const pct = sig == null ? 100 : Math.max(0, Math.min(100, ((xp - desde) / (sig - desde)) * 100));
  const sumarXp = (signo) => {
    const n = num(xpMas);
    if (!n) return;
    cambiar({ xp: Math.max(0, xp + signo * n) });
    setXpMas('');
  };

  // ---- Monedas
  const moverMonedas = (signo) => {
    const n = num(cant);
    if (!n) return;
    const actual = num(baul.monedas[moneda]);
    if (signo < 0 && n > actual) { setAviso(`Solo tienes ${miles(actual)} ${MONEDAS.find((m) => m.id === moneda).abrev}.`); return; }
    setAviso('');
    cambiar({ monedas: { ...baul.monedas, [moneda]: actual + signo * n } });
    setCant('');
  };

  // ---- Objetos
  const objetos = baul.objetos || [];
  // Del catálogo: el objeto llega con su sintonía, bonos, característica y descripción
  const sugerencias = buscarObjetos(nuevo.nombre, 8);
  const agregarCatalogo = (cat) => {
    const v = liga ? ligaObjeto({ cat: cat.id }) : null;
    cambiar({ objetos: [...objetos, objetoDesdeCatalogo(cat, num(nuevo.cant) || 1)] });
    setNuevo({ nombre: '', cant: 1 });
    setAvisoObj(v?.veto ? `${cat.nombre}: ${v.motivo}` : '');
  };
  const agregar = () => {
    const nombre = nuevo.nombre.trim();
    if (!nombre) return;
    const exacto = sugerencias.find((o) => o.nombre.toLowerCase() === nombre.toLowerCase() || o.en.toLowerCase() === nombre.toLowerCase());
    if (exacto) { agregarCatalogo(exacto); return; }
    cambiar({ objetos: [...objetos, { id: `o${Date.now()}`, nombre, cant: Math.max(1, num(nuevo.cant)), nota: '' }] });
    setNuevo({ nombre: '', cant: 1 });
  };
  const editarObj = (id, patch) => cambiar({ objetos: objetos.map((o) => (o.id === id ? { ...o, ...patch } : o)) });
  const quitarObj = (id) => cambiar({ objetos: objetos.filter((o) => o.id !== id) });

  const oro = totalEnOro(baul.monedas);
  return (
    <details className="zm-panel zm-baul" open={abierto} onToggle={(e) => setAbierto(e.currentTarget.open)}>
      <summary className="zm-ef-sum">
        <IconoBaul />
        <span className="eyebrow">Baúl</span>
        <small>{miles(xp)} XP · {miles(Math.floor(oro))} po{objetos.length ? ` · ${objetos.length} objeto${objetos.length > 1 ? 's' : ''}` : ''}</small>
        {nivelXp > nivel && <b className="zm-ef-n" title="Tienes XP para subir de nivel"><svg viewBox="0 0 24 24" aria-hidden="true" style={{ width: 13, height: 13, fill: 'none', stroke: 'currentColor', strokeWidth: 3 }}><path d="M12 19V5M5 12l7-7 7 7" /></svg></b>}
        <svg className="zm-ef-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </summary>

      {/* Experiencia */}
      <section className="zm-baul-sec">
        <h4>Experiencia</h4>
        <div className="zm-baul-xp">
          <b>{miles(xp)}</b><span>XP</span>
          <small>{sig == null ? 'Nivel máximo' : xp >= sig ? `Alcanzas el nivel ${nivelXp}` : `faltan ${miles(sig - xp)} para nivel ${nivel + 1}`}</small>
        </div>
        <div className="zm-baul-barra" role="progressbar" aria-valuemin={desde} aria-valuemax={sig ?? xp} aria-valuenow={xp} aria-label="Experiencia hacia el siguiente nivel"><i style={{ width: `${pct}%` }} /></div>
        <div className="zm-baul-fila">
          <input type="number" inputMode="numeric" min="0" placeholder="XP" value={xpMas} onChange={(e) => setXpMas(e.target.value)} aria-label="Experiencia ganada o a quitar" />
          <button className="zm-baul-btn" onClick={() => sumarXp(1)}>Ganar</button>
          <button className="zm-baul-btn is-tenue" onClick={() => sumarXp(-1)}>Quitar</button>
        </div>
        {nivelXp > nivel && (
          <div className="zm-baul-subir">
            <p>Tu experiencia alcanza el <b>nivel {nivelXp}</b>.{puedeSubir ? ' Al subir se abre aquí el asistente para que elijas lo que da el nivel nuevo, y vuelves al mazo.' : ' Sube de nivel desde el editor (multiclase: eliges en qué clase).'}</p>
            {onSubirNivel && <button className="zm-baul-btn" onClick={() => onSubirNivel(puedeSubir ? nivel + 1 : null)}>{puedeSubir ? `Subir a nivel ${nivel + 1}` : 'Ir al editor'}</button>}
          </div>
        )}
      </section>

      {/* Monedas */}
      <section className="zm-baul-sec">
        <h4>Monedas <small>≈ {miles(Math.floor(oro * 100) / 100)} po en total</small></h4>
        <div className="zm-baul-monedas" role="radiogroup" aria-label="Moneda">
          {MONEDAS.map((m) => (
            <button key={m.id} role="radio" aria-checked={moneda === m.id} className={`zm-moneda is-${m.id}${moneda === m.id ? ' is-on' : ''}`} onClick={() => setMoneda(m.id)} title={m.nombre}>
              <i aria-hidden="true" />
              <b>{miles(num(baul.monedas[m.id]))}</b>
              <small>{m.abrev}</small>
            </button>
          ))}
        </div>
        <div className="zm-baul-fila">
          <input type="number" inputMode="numeric" min="0" placeholder={MONEDAS.find((m) => m.id === moneda).abrev} value={cant} onChange={(e) => setCant(e.target.value)} aria-label={`Cantidad de ${MONEDAS.find((m) => m.id === moneda).nombre}`} />
          <button className="zm-baul-btn" onClick={() => moverMonedas(1)}>Ganar</button>
          <button className="zm-baul-btn is-tenue" onClick={() => moverMonedas(-1)}>Gastar</button>
        </div>
        {aviso && <p className="zm-small zm-baul-aviso" role="status">{aviso}</p>}
        {totalEnOro(baul.monedas) === 0 && !(baul.objetos || []).length && (
          <div className="zm-baul-subir">
            <p>¿Recién creado? Si elegiste <b>solo oro</b> como equipo inicial: {ORO_CLASE[claseId] ? <><b>{ORO_CLASE[claseId]} po</b> de la clase y </> : ''}<b>{ORO_TRASFONDO} po</b> del trasfondo (opción B del PHB 2024).</p>
            <button className="zm-baul-btn" onClick={() => cambiar({ monedas: { ...baul.monedas, po: (ORO_CLASE[claseId] || 0) + ORO_TRASFONDO } })}>Sumar oro inicial</button>
          </div>
        )}
      </section>

      {/* Objetos */}
      <section className="zm-baul-sec">
        <h4>Objetos <small>lo que quieres conservar{sintonizados(baul) ? ` · ${sintonizados(baul)}/${maxSint} sintonizados` : ''}</small></h4>
        {liga && (
          <div className="zm-baul-sintcomp" title="Liga, regla de la casa 4: los espacios de sintonía se comparten con familiares e invocaciones">
            <span>Sintonías que usan tus familiares o invocaciones</span>
            <div className="zm-baul-cant">
              <button onClick={() => cambiar({ sintoniaComp: Math.max(0, num(baul.sintoniaComp) - 1) })} aria-label="Una menos">−</button>
              <b>{num(baul.sintoniaComp)}</b>
              <button disabled={sintonizados(baul) >= maxSint} onClick={() => cambiar({ sintoniaComp: num(baul.sintoniaComp) + 1 })} aria-label="Una más">+</button>
            </div>
          </div>
        )}
        {!objetos.length && <p className="zm-small">Vacío (y no muerde).</p>}
        <ul className="zm-baul-objs">
          {[...objetos].sort((a, b) => String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es', { sensitivity: 'base' })).map((o) => (
            // Del catálogo: los ajustes a mano (mágico, sintonía, bonos) se esconden hasta abrir «qué hace»
            <li key={o.id} className={o.cat && verInfo !== o.id ? 'is-cat' : ''}>
              <div className="zm-baul-obj">
                <input className="zm-baul-nombre" value={o.nombre} onChange={(e) => editarObj(o.id, { nombre: e.target.value })} aria-label="Nombre del objeto" />
                <div className="zm-baul-cant">
                  <button onClick={() => (o.cant > 1 ? editarObj(o.id, { cant: o.cant - 1 }) : quitarObj(o.id))} aria-label={o.cant > 1 ? `Uno menos de ${o.nombre}` : `Quitar ${o.nombre}`}>−</button>
                  <b>{o.cant}</b>
                  <button onClick={() => editarObj(o.id, { cant: o.cant + 1 })} aria-label={`Uno más de ${o.nombre}`}>+</button>
                </div>
                {onAMochila && !o.magico && (
                  <button className="zmo-al-baul" title="Llevarlo encima (cuenta su peso)" onClick={() => { const err = onAMochila(o); setAvisoObj(err || ''); }}>A la mochila</button>
                )}
                {usoDe(o) && (
                  <button className={`zmo-icono is-info${verUso === o.id ? ' is-on' : ''}`} onClick={() => setVerUso(verUso === o.id ? null : o.id)} title="Para qué sirve" aria-label={`Para qué sirve ${o.nombre}`} aria-expanded={verUso === o.id}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5M12 7.6v.2" /></svg>
                  </button>
                )}
                <button className={`zmo-icono is-vender${vendiendo === o.id ? ' is-on' : ''}`} onClick={() => setVendiendo(vendiendo === o.id ? null : o.id)} title="Vender" aria-label={`Vender ${o.nombre}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M14.5 9.2c-.5-.8-1.5-1.2-2.5-1.2-1.4 0-2.5.8-2.5 1.9 0 2.6 5 1.4 5 4.1 0 1.1-1.1 2-2.5 2-1.1 0-2.1-.5-2.6-1.3M12 6.5V8M12 16v1.5" /></svg>
                </button>
                <button className="zm-baul-x" onClick={() => quitarObj(o.id)} aria-label={`Sacar ${o.nombre} del baúl`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              </div>
              {verUso === o.id && <p className="zmo-info">{usoDe(o)}</p>}
              {vendiendo === o.id && (
                <VenderObjeto item={{ ...o, ref: o.mochila?.ref || '' }} onCancelar={() => setVendiendo(null)} onVender={(n, pc) => {
                  // Vendido: sale del baúl y el dinero entra en las monedas
                  const resto = o.cant - n;
                  cambiar({ objetos: resto > 0 ? objetos.map((x) => (x.id === o.id ? { ...x, cant: resto } : x)) : objetos.filter((x) => x.id !== o.id), monedas: sumarMonedas(baul.monedas, pc * n) });
                  setVendiendo(null);
                  setAvisoObj(`Vendiste ${n > 1 ? `${n} × ` : ''}${o.nombre} por ${textoMonedas(pc * n)}.`);
                }} />
              )}
              {(() => {
                const cat = objetoCatalogo(o.cat);
                const v = liga && o.magico ? ligaObjeto(o) : null;
                const sinSint = cat && quien ? motivoSinSintonia(cat.sint, quien) : '';
                if (!cat && !v && !quien?.sinComp?.includes(o.id)) return null;
                return (
                  <div className="zm-baul-cat">
                    {cat && (
                      <button className={`zm-baul-catcab${verInfo === o.id ? ' is-on' : ''}`} onClick={() => setVerInfo(verInfo === o.id ? null : o.id)} aria-expanded={verInfo === o.id}>
                        <span>{TIPOS_OBJ[cat.tipo]} · {RAREZAS[cat.rareza]}{cat.sint ? ` · ${textoSintonia(cat.sint).replace('Requiere ', '')}` : ''}</span>
                        <small>{verInfo === o.id ? 'ocultar' : 'qué hace'}</small>
                      </button>
                    )}
                    {cat && (cat.tipo === 'W' || cat.arma > 0) && (armas.length > 0 ? (
                      <label className="zm-baul-elige"><span>¿Qué arma es?</span>
                        <select value={o.armaDe || ''} onChange={(e) => editarObj(o.id, { armaDe: e.target.value })} aria-label={`Arma de ${o.nombre}`}>
                          <option value="">ninguna de las mías</option>
                          {armas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                        </select>
                      </label>
                    ) : <small className="zm-baul-ayuda">Añade el arma en el editor (Equipo) para que su bono pase al ataque.</small>)}
                    {cat?.ef?.resElige && (
                      <label className="zm-baul-elige"><span>Resistencia a</span>
                        <select value={o.resTipo || ''} onChange={(e) => editarObj(o.id, { resTipo: e.target.value })} aria-label={`Tipo de daño de ${o.nombre}`}>
                          <option value="">elige (lo dice el DM)</option>
                          {(cat.ef.resElige === 'todos' ? TIPOS_DANO : cat.ef.resElige).map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </label>
                    )}
                    {cat?.id === 'spell-scroll' && (
                      <div className="zm-baul-elige">
                        <span>Conjuro</span>
                        <input list={`perg-${o.id}`} defaultValue={SPELLS.find((x) => x.id === o.conjuro)?.name || ''} placeholder="Escribe el conjuro"
                          onChange={(e) => { const sp = SPELLS.find((x) => x.name.toLowerCase() === e.target.value.trim().toLowerCase()); if (sp) editarObj(o.id, { conjuro: sp.id, nivelPerg: sp.lvl, nombre: `Pergamino: ${sp.name}` }); }} aria-label="Conjuro del pergamino" />
                        <datalist id={`perg-${o.id}`}>{SPELLS.map((x) => <option key={x.id} value={x.name} />)}</datalist>
                        {o.conjuro && (
                          <select value={o.nivelPerg ?? 0} onChange={(e) => editarObj(o.id, { nivelPerg: Number(e.target.value) })} aria-label="Nivel del pergamino">
                            {Array.from({ length: 10 }, (_, n) => n).filter((n) => n >= (SPELLS.find((x) => x.id === o.conjuro)?.lvl || 0)).map((n) => <option key={n} value={n}>{n === 0 ? 'truco' : `nivel ${n}`}</option>)}
                          </select>
                        )}
                      </div>
                    )}
                    {cat && verInfo === o.id && <p className="zm-baul-desc">{cat.desc}<br /><i>{LIBROS_OBJ[cat.libro]} · {cat.en}</i></p>}
                    {sinSint && <p className="zm-small zm-baul-aviso is-mal">{sinSint} No puedes sintonizarlo.</p>}
                    {quien?.sinComp?.includes(o.id) && <p className="zm-small zm-baul-aviso is-mal">Liga: sin competencia con {cat?.comp === 'escudo' ? 'escudos' : 'esta armadura'} no usas su magia (no suma a la CA).</p>}
                    {v && (
                      <p className={`zm-baul-liga${v.veto || (o.deInicio && v.inicio !== 'si') ? ' is-mal' : v.inicio === 'restringido' ? ' is-medio' : ''}`}>
                        <b>Liga:</b> {v.motivo}{v.notas.length ? ` ${v.notas.join(' ')}` : ''}
                      </p>
                    )}
                    {v && !v.veto && (
                      <label className="zm-baul-inicio" title="Objeto mágico de la tabla de beneficios (Rango II común; Rangos VII y IX poco común). Lo aprueba el DM.">
                        <input type="checkbox" checked={!!o.deInicio} onChange={(e) => editarObj(o.id, { deInicio: e.target.checked })} /> Lo tengo como objeto de inicio (beneficio de rango)
                      </label>
                    )}
                  </div>
                );
              })()}
              <input className="zm-baul-nota" value={o.nota || ''} placeholder="Nota (cargas, de dónde salió…)" onChange={(e) => editarObj(o.id, { nota: e.target.value })} aria-label={`Nota de ${o.nombre}`} />
              <div className="zm-baul-magia">
                <label><input type="checkbox" checked={!!o.magico} onChange={(e) => editarObj(o.id, { magico: e.target.checked })} /> Mágico</label>
                {o.magico && (
                  <>
                    <label><input type="checkbox" checked={!!o.sintonia} onChange={(e) => editarObj(o.id, { sintonia: e.target.checked, sintonizado: e.target.checked ? o.sintonizado : false })} /> Pide sintonía</label>
                    {o.sintonia && (
                      // Sintonizarse o dejar un objeto lleva un descanso corto: queda pendiente y se completa al descansar
                      o.sintonizando || o.desintonizando ? (
                        <button className="zm-sinto is-espera" onClick={() => editarObj(o.id, { sintonizando: false, desintonizando: false })} title="Se completa al terminar un descanso corto o largo. Tócalo para cancelar.">
                          {o.sintonizando ? 'Se sintoniza al descansar' : 'Lo sueltas al descansar'}
                        </button>
                      ) : (
                        <button className={`zm-sinto${o.sintonizado ? ' is-on' : ''}`} disabled={!o.sintonizado && (sintonizados(baul) >= maxSint || !!(quien && motivoSinSintonia(objetoCatalogo(o.cat)?.sint, quien)))}
                          onClick={() => editarObj(o.id, o.sintonizado ? { desintonizando: true } : { sintonizando: true })} title={!o.sintonizado && sintonizados(baul) >= maxSint ? `Ya tienes ${maxSint} espacios de sintonía ocupados` : 'Sintonizarse (o dejar de estarlo) lleva un descanso corto dedicado al objeto'}>
                          {o.sintonizado ? 'Sintonizado' : 'Sintonizar'}
                        </button>
                      )
                    )}
                    <div className="zm-baul-car" title="Característica que cambia mientras funciona (sin sintonía o sintonizado)">
                      <span>Característica</span>
                      <select value={o.car?.ab || ''} onChange={(e) => editarObj(o.id, { car: e.target.value ? { modo: 'fija', n: 19, ...(o.car || {}), ab: e.target.value } : null })} aria-label={`Característica que cambia ${o.nombre}`}>
                        <option value="">ninguna</option>
                        {['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'].map((a) => <option key={a} value={a}>{a}</option>)}
                      </select>
                      {o.car?.ab && (
                        <>
                          <select value={o.car.modo || 'fija'} onChange={(e) => editarObj(o.id, { car: { ...o.car, modo: e.target.value, n: e.target.value === 'suma' ? 2 : 19, tope: e.target.value === 'suma' ? 30 : undefined } })} aria-label="Cómo la cambia">
                            <option value="fija">queda en</option>
                            <option value="suma">suma</option>
                          </select>
                          <input type="number" min="1" max="30" value={o.car.n || ''} onChange={(e) => editarObj(o.id, { car: { ...o.car, n: Math.max(1, Math.min(30, Number(e.target.value) || 0)) } })} aria-label="Valor" />
                          {o.car.modo === 'suma' && <label className="zm-baul-tope"><span>hasta</span><input type="number" min="1" max="30" value={o.car.tope || 30} onChange={(e) => editarObj(o.id, { car: { ...o.car, tope: Math.max(1, Math.min(30, Number(e.target.value) || 30)) } })} aria-label="Tope" /></label>}
                        </>
                      )}
                      <small>{!o.car?.ab ? 'Guanteletes de Fuerza de Ogro: FUE «queda en» 19 · Tomo o Manual: «suma» 2 hasta 30' : o.car.modo === 'suma' ? `+${o.car.n} a ${o.car.ab} (máx. ${o.car.tope || 30})` : `${o.car.ab} pasa a ${o.car.n} si la tuya es menor (no se suma)`}</small>
                    </div>
                    <div className="zm-baul-bonos" title="Bonos que suma mientras funciona (sin sintonía o sintonizado)">
                      {[['ca', 'CA'], ['salv', 'Salvaciones'], ['conj', 'CD y ataque de conjuros'], ['atq', 'Solo ataque de conjuros']].map(([k, l]) => (
                        <label key={k}><span>{l}</span>
                          <input type="number" min="0" max="5" value={o.bonos?.[k] || ''} placeholder="+0" onChange={(e) => editarObj(o.id, { bonos: { ...(o.bonos || {}), [k]: Math.max(0, Math.min(5, Number(e.target.value) || 0)) } })} aria-label={`Bono a ${l} de ${o.nombre}`} />
                        </label>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
        {avisoObj && <p className="zm-small zm-baul-aviso" role="status">{avisoObj}</p>}
        {sugerencias.length > 0 && (
          <ul className="zm-baul-sug" aria-label="Objetos mágicos del catálogo">
            {sugerencias.map((cat) => {
              const v = liga ? ligaObjeto({ cat: cat.id }) : null;
              return (
                <li key={cat.id}>
                  <button onClick={() => agregarCatalogo(cat)}>
                    <b>{cat.nombre}</b>
                    <small>{RAREZAS[cat.rareza]} · {cat.en}{cat.sint ? ' · sintonía' : ''}{v?.veto ? ' · vetado en la Liga' : ''}</small>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <div className="zm-baul-fila zm-baul-nuevo">
          <input placeholder="Nuevo objeto (o busca uno mágico)" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && agregar()} aria-label="Nombre del objeto nuevo" />
          <input type="number" inputMode="numeric" min="1" value={nuevo.cant} onChange={(e) => setNuevo({ ...nuevo, cant: e.target.value })} aria-label="Cantidad" />
          <button className="zm-baul-btn" onClick={agregar}>Guardar</button>
        </div>
      </section>
    </details>
  );
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\mazo\Mochila.jsx
// Mochila del personaje: lo que lleva encima (el baúl es lo que guarda). Muestra lo puesto (armadura, escudo,
// armas), lo que hay en la mochila y el peso total contra la capacidad de carga: pasada la capacidad no se
// puede cargar más. También reparte el equipo inicial de la clase y el trasfondo (opciones del PHB 2024).
// La usan el editor (paso «Conjuros y equipo») y el modo mazo; onCambio recibe un parche del personaje.
import { useMemo, useState } from 'react';
import { cargaDe, noCabe, fmtLb, abrir, juntar, elegirEn, catalogo, pesoDeRef, opcionesClase, opcionesTrasfondo, equipoInicial, mochilaVacia, precioDe, sumarMonedas, textoMonedas } from '../reglas/mochila';
import { opcionesElegible } from '../datos/equipo';
import { baulVacio } from '../reglas/baul';
import { usoObjeto } from '../datos/usoObjetos';

const IconoMochila = () => (
  <svg className="zm-baul-ico" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 6V5a4 4 0 0 1 8 0v1" />
    <path d="M5 10a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z" />
    <path d="M8 13h8v4H8zM12 13v1.5" />
  </svg>
);
const num = (v) => Math.max(0, Math.floor(Number(v) || 0));
const n_ = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
// Grupos de la mochila: nombre, color y orden (cada tipo se distingue por su color y se puede plegar)
const GRUPOS = [
  ['arma', 'Armas de repuesto', 'arma'], ['armadura', 'Armaduras sin poner', 'armadura'], ['municion', 'Munición', 'municion'],
  ['consumible', 'Consumibles', 'consumible'], ['equipo', 'Equipo', 'equipo'], ['foco', 'Canalizadores', 'foco'],
  ['herramienta', 'Herramientas', 'herramienta'], ['artesano', 'Herramientas', 'herramienta'], ['instrumento', 'Instrumentos', 'instrumento'],
  ['juego', 'Juegos', 'instrumento'], ['ropa', 'Ropa', 'ropa'], ['propio', 'Otros', 'propio'],
];
const grupoDe = (cat) => GRUPOS.find((g) => g[0] === cat) || GRUPOS[GRUPOS.length - 1];

// Vender: cuántos y a qué precio (por defecto, la mitad del precio del libro; se puede cambiar)
export function VenderObjeto({ item, onVender, onCancelar }) {
  const libro = precioDe(item);
  const [cant, setCant] = useState(1);
  const [precio, setPrecio] = useState(libro ? String(Math.floor(libro / 2) / 100) : '');
  const n = Math.max(1, Math.min(Number(item.cant) || 1, Math.floor(Number(cant) || 1)));
  const pcCada = Math.max(0, Math.round((Number(String(precio).replace(',', '.')) || 0) * 100));
  return (
    <div className="zmo-vender">
      <p className="zm-small">{libro ? `Precio del libro: ${textoMonedas(libro)} c/u · lo usado se vende a la mitad.` : 'No tiene precio en el libro: pon lo que te paguen.'}</p>
      <div className="zm-baul-fila">
        {item.cant > 1 && <label>Cuántos<input type="number" inputMode="numeric" min="1" max={item.cant} value={cant} onChange={(e) => setCant(e.target.value)} /></label>}
        <label>po c/u<input inputMode="decimal" value={precio} onChange={(e) => setPrecio(e.target.value)} placeholder="0" /></label>
        <button className="zm-baul-btn" onClick={() => onVender(n, pcCada)}>Vender por {textoMonedas(pcCada * n)}</button>
        <button className="zm-baul-btn is-tenue" onClick={onCancelar}>Cancelar</button>
      </div>
    </div>
  );
}

export default function Mochila({ ch, d, onCambio, enEditor = false, abiertoInicial = false }) {
  const mochila = { ...mochilaVacia(), ...(ch.mochila || {}) };
  const items = mochila.items || [];
  const carga = cargaDe(ch, d);
  const [abierto, setAbierto] = useState(abiertoInicial);
  const [buscar, setBuscar] = useState('');
  const [cant, setCant] = useState(1);
  const [propio, setPropio] = useState({ nombre: '', peso: '' });
  const [aviso, setAviso] = useState('');
  const [opC, setOpC] = useState('A');
  const [opT, setOpT] = useState('A');
  const [vendiendo, setVendiendo] = useState(null);
  const [info, setInfo] = useState(null); // id del objeto con su «para qué sirve» abierto
  const cat = useMemo(() => catalogo(), []);

  const guardar = (nuevos, extra = {}) => onCambio({ mochila: { ...mochila, items: nuevos }, ...extra });
  const avisar = (t) => { setAviso(t); return !t; };

  // ---- Agregar del catálogo (los paquetes se abren en su contenido) o algo propio
  const hallado = buscar.trim() ? cat.find((x) => n_(x.nombre) === n_(buscar) || n_(x.en) === n_(buscar)) : null;
  // Sugerencias mientras escribes (en español o inglés; «kit» también encuentra los «Útiles de…»)
  const claves = (x) => n_(`${x.nombre} ${x.en || ''} ${/^(útiles|herramientas) de/i.test(x.nombre) ? `kit ${x.nombre.replace(/^(útiles|herramientas) de /i, '')}` : ''}`);
  const sugerencias = useMemo(() => {
    const t = n_(buscar);
    if (t.length < 2 || hallado) return [];
    const palabras = t.split(/\s+/).filter(Boolean).map((w) => (w.length > 4 ? w.replace(/(es|s)$/, '') : w));
    return cat.filter((x) => palabras.every((w) => claves(x).includes(w))).slice(0, 8);
  }, [buscar, hallado, cat]); // eslint-disable-line react-hooks/exhaustive-deps
  const agregar = () => {
    if (!hallado) { setAviso('Elige un objeto de la lista (o agrégalo como propio, abajo).'); return; }
    const n = Math.max(1, num(cant));
    if (!avisar(noCabe(carga, pesoDeRef(hallado.ref, n)))) return;
    guardar(juntar([...items, ...abrir(hallado.ref, n)]));
    setBuscar(''); setCant(1);
  };
  const agregarPropio = () => {
    const nombre = propio.nombre.trim();
    if (!nombre) return;
    const peso = Math.max(0, Number(String(propio.peso).replace(',', '.')) || 0);
    if (!avisar(noCabe(carga, peso))) return;
    guardar([...items, { id: `m${Date.now().toString(36)}`, ref: '', nombre, cant: 1, peso, cat: 'propio', nota: '', propio: true }]);
    setPropio({ nombre: '', peso: '' });
  };
  const cambiarCant = (it, delta) => {
    if (delta > 0 && !avisar(noCabe(carga, it.peso * delta))) return;
    setAviso('');
    const c = it.cant + delta;
    guardar(c > 0 ? items.map((x) => (x.id === it.id ? { ...x, cant: c } : x)) : items.filter((x) => x.id !== it.id));
  };
  const quitar = (it) => { setAviso(''); guardar(items.filter((x) => x.id !== it.id)); };
  // Al baúl: deja de pesar y queda guardado allí
  const alBaul = (it) => {
    const baul = { ...baulVacio(), ...(ch.baul || {}) };
    const objetos = [...(baul.objetos || []), { id: `o${Date.now()}`, nombre: it.nombre, cant: it.cant, nota: [it.nota, `${fmtLb(it.peso)} c/u`].filter(Boolean).join(' · '), mochila: { ref: it.ref, peso: it.peso, cat: it.cat } }];
    setAviso('');
    guardar(items.filter((x) => x.id !== it.id), { baul: { ...baul, objetos } });
  };
  // Vender: sale de la mochila y el dinero va al baúl
  const vender = (it, n, pcCada) => {
    const baul = { ...baulVacio(), ...(ch.baul || {}) };
    const resto = it.cant - n;
    guardar(resto > 0 ? items.map((x) => (x.id === it.id ? { ...x, cant: resto } : x)) : items.filter((x) => x.id !== it.id), { baul: { ...baul, monedas: sumarMonedas(baul.monedas, pcCada * n) } });
    setVendiendo(null);
    setAviso(`Vendiste ${n > 1 ? `${n} × ` : ''}${it.nombre} por ${textoMonedas(pcCada * n)} (al baúl).`);
  };
  const cambiarEleccion = (it, ref) => {
    const nuevo = elegirEn(it, ref);
    if (nuevo.peso > it.peso && !avisar(noCabe(carga, (nuevo.peso - it.peso) * it.cant))) return;
    guardar(items.map((x) => (x.id === it.id ? nuevo : x)));
  };

  // ---- Equipo inicial
  const opsC = opcionesClase(ch.classId);
  const opsT = opcionesTrasfondo(ch);
  const recibir = () => {
    const r = equipoInicial(ch, opsC.length ? opC : null, opT);
    const baul = { ...baulVacio(), ...(ch.baul || {}) };
    onCambio({
      weapons: r.weapons, armorId: r.armorId, shield: r.shield,
      mochila: { ...mochila, items: juntar([...items, ...r.items]), inicial: { clase: opsC.length ? opC : '', trasfondo: opT } },
      ...(r.oro ? { baul: { ...baul, monedas: { ...baul.monedas, po: (Number(baul.monedas?.po) || 0) + r.oro } } } : {}),
    });
    setAviso(r.oro ? `Listo: ${r.oro} po al baúl.` : '');
  };

  const grupos = Object.entries(items.reduce((g, x) => { const k = grupoDe(x.cat)[1]; (g[k] = g[k] || []).push(x); return g; }, {}))
    .map(([k, l]) => [k, [...l].sort((a, b) => String(a.nombre || '').localeCompare(String(b.nombre || ''), 'es', { sensitivity: 'base' }))])
    .sort((a, b) => GRUPOS.findIndex((g) => g[1] === a[0]) - GRUPOS.findIndex((g) => g[1] === b[0]));
  const pct = Math.min(100, (carga.total / Math.max(1, carga.lb)) * 100);

  const cuerpo = (
    <>
      <section className="zm-baul-sec">
        <h4>Carga <small>{carga.motivo} = {fmtLb(carga.lb)}</small></h4>
        <div className="zm-baul-xp">
          <b className={carga.excedido ? 'zmo-pasado' : ''}>{fmtLb(carga.total)}</b><span>de {fmtLb(carga.lb)}</span>
          <small>{carga.excedido ? 'Sobrecargado: no puedes cargar nada más' : `te quedan ${fmtLb(carga.libre)}`}</small>
        </div>
        <div className={`zm-baul-barra ${carga.excedido ? 'zmo-barra-pasada' : pct > 85 ? 'zmo-barra-casi' : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={carga.lb} aria-valuenow={carga.total} aria-label="Peso que llevas"><i style={{ width: `${pct}%` }} /></div>
        {carga.excedido && <p className="zm-small zm-baul-aviso">Llevas más de lo que puedes cargar. Deja cosas en el baúl o quítatelas para volver a moverte con normalidad.</p>}
        <p className="zm-small zmo-nota">Las monedas del baúl no cuentan: el baúl es lo que guardas, no lo que llevas.</p>
      </section>

      {!mochila.inicial && (opsC.length > 0 || opsT.length > 0) && (
        <section className="zm-baul-sec">
          <h4>Equipo inicial <small>PHB 2024</small></h4>
          {opsC.length > 0 && (
            <div className="zmo-opciones" role="radiogroup" aria-label="Equipo de la clase">
              <p className="zm-small">De tu clase:</p>
              {opsC.map((o) => (
                <label key={o.k} className={`zmo-opcion${opC === o.k ? ' is-on' : ''}`}>
                  <input type="radio" name="zmo-clase" checked={opC === o.k} onChange={() => setOpC(o.k)} />
                  <b>{o.k}</b><span>{o.texto}</span>
                </label>
              ))}
            </div>
          )}
          <div className="zmo-opciones" role="radiogroup" aria-label="Equipo del trasfondo">
            <p className="zm-small">De tu trasfondo{ch.backgroundId ? '' : ' (propio: solo el oro)'}:</p>
            {opsT.map((o) => (
              <label key={o.k} className={`zmo-opcion${opT === o.k ? ' is-on' : ''}`}>
                <input type="radio" name="zmo-tras" checked={opT === o.k} onChange={() => setOpT(o.k)} />
                <b>{o.k}</b><span>{o.texto}</span>
              </label>
            ))}
          </div>
          <p className="zm-small zmo-nota">Las armas pasan a tus armas (la primera de cada una; las demás, a la mochila); la armadura y el escudo, puestos si no llevas otros; el oro, al baúl.</p>
          <button className="zm-baul-btn" onClick={recibir}>Recibir el equipo inicial</button>
        </section>
      )}

      <details className="zm-baul-sec zmo-sec">
        <summary><h4>Puesto <small>{fmtLb(carga.fijo)}{enEditor ? ' · se cambia en armadura y armas' : ' · se cambia en el editor'}</small></h4></summary>
        {!carga.puesto.length && <p className="zm-small">Nada puesto.</p>}
        <ul className="zmo-puesto">
          {carga.puesto.map((x, i) => <li key={i}><span>{x.nombre}</span><small>{fmtLb(x.peso)}</small></li>)}
        </ul>
      </details>

      <details className="zm-baul-sec zmo-sec" open>
        <summary><h4>En la mochila <small>{fmtLb(carga.enMochila)}</small></h4></summary>
        {!items.length && <p className="zm-small">Vacía.</p>}
        {grupos.map(([g, lista]) => {
          const color = grupoDe(lista[0].cat)[2];
          return (
            <details key={g} className={`zmo-grupo is-${color}`} open={lista.length <= 3}>
              <summary><i aria-hidden="true" /><b>{g}</b><small>{lista.reduce((t, x) => t + x.cant, 0)} · {fmtLb(lista.reduce((t, x) => t + x.peso * x.cant, 0))}</small></summary>
              <ul className="zmo-lista">
                {lista.map((it) => (
                  <li key={it.id} className="zmo-item">
                    <div className="zmo-item-n">
                      {it.elegir ? (
                        <select className="zmo-elegir" value={it.ref} onChange={(e) => cambiarEleccion(it, e.target.value)} aria-label={`Elige ${it.nombre}`}>
                          {opcionesElegible(it.elegir).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                        </select>
                      ) : <span>{it.nombre}</span>}
                      <small>{fmtLb(it.peso * it.cant)}{it.nota ? ` · ${it.nota}` : ''}</small>
                    </div>
                    <div className="zm-baul-cant zmo-cantidad">
                      <button onClick={() => cambiarCant(it, -1)} aria-label={it.cant > 1 ? `Uno menos de ${it.nombre}` : `Quitar ${it.nombre}`}>−</button>
                      <b>{it.cant}</b>
                      <button onClick={() => cambiarCant(it, 1)} aria-label={`Uno más de ${it.nombre}`}>+</button>
                    </div>
                    {usoObjeto(it) && (
                      <button className={`zmo-icono is-info${info === it.id ? ' is-on' : ''}`} onClick={() => setInfo(info === it.id ? null : it.id)} title="Para qué sirve" aria-label={`Para qué sirve ${it.nombre}`} aria-expanded={info === it.id}>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5M12 7.6v.2" /></svg>
                      </button>
                    ) || <span className="zmo-icono-vacio" aria-hidden="true" />}
                    <button className="zmo-icono" onClick={() => alBaul(it)} title="Guardarlo en el baúl (deja de pesar)" aria-label={`Guardar ${it.nombre} en el baúl`}>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v1H3zM3 11h18v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM10 9.5h4v4h-4z" /></svg>
                    </button>
                    <button className={`zmo-icono is-vender${vendiendo === it.id ? ' is-on' : ''}`} onClick={() => setVendiendo(vendiendo === it.id ? null : it.id)} title="Vender" aria-label={`Vender ${it.nombre}`}>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path d="M14.5 9.2c-.5-.8-1.5-1.2-2.5-1.2-1.4 0-2.5.8-2.5 1.9 0 2.6 5 1.4 5 4.1 0 1.1-1.1 2-2.5 2-1.1 0-2.1-.5-2.6-1.3M12 6.5V8M12 16v1.5" /></svg>
                    </button>
                    <button className="zmo-icono is-tirar" onClick={() => quitar(it)} aria-label={`Tirar ${it.nombre}`}>
                      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
                    </button>
                    {info === it.id && <p className="zmo-info">{usoObjeto(it)}</p>}
                    {vendiendo === it.id && <VenderObjeto item={it} onVender={(n, pc) => vender(it, n, pc)} onCancelar={() => setVendiendo(null)} />}
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
        <div className="zm-baul-fila zm-baul-nuevo">
          <input placeholder="Buscar objeto, paquete, arma…" value={buscar} onChange={(e) => { setBuscar(e.target.value); setAviso(''); }} onKeyDown={(e) => e.key === 'Enter' && agregar()} aria-label="Objeto para la mochila" />
          <input type="number" inputMode="numeric" min="1" value={cant} onChange={(e) => setCant(e.target.value)} aria-label="Cantidad" className="zmo-cant" />
          <button className="zm-baul-btn" onClick={agregar}>Cargar</button>
        </div>
        {sugerencias.length > 0 && (
          <ul className="zm-baul-sug" aria-label="Objetos del Manual">
            {sugerencias.map((x) => (
              <li key={x.ref}><button onClick={() => setBuscar(x.nombre)}><b>{x.nombre}</b><small>{fmtLb(x.peso)}{x.precio ? ` · ${x.precio}` : ''}{x.en ? ` · ${x.en}` : ''}</small></button></li>
            ))}
          </ul>
        )}
        {hallado && <p className="zm-small zmo-nota">{hallado.nombre}: {fmtLb(pesoDeRef(hallado.ref, Math.max(1, num(cant))))}{hallado.precio ? ` · ${hallado.precio}` : ''}{hallado.cat === 'paquete' ? ' · se abre en su contenido' : ''}</p>}
        <div className="zm-baul-fila zm-baul-nuevo">
          <input placeholder="Otro objeto (de un libro, botín…)" value={propio.nombre} onChange={(e) => setPropio({ ...propio, nombre: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && agregarPropio()} aria-label="Nombre del objeto propio" />
          <input inputMode="decimal" placeholder="lb" value={propio.peso} onChange={(e) => setPropio({ ...propio, peso: e.target.value })} aria-label="Peso en libras" className="zmo-cant" />
          <button className="zm-baul-btn is-tenue" onClick={agregarPropio}>Cargar</button>
        </div>
        {aviso && <p className="zm-small zm-baul-aviso" role="status">{aviso}</p>}
        {mochila.inicial && (
          <p className="zm-small zmo-nota">Equipo inicial recibido{mochila.inicial.clase ? ` (clase ${mochila.inicial.clase}` : ' ('}{`, trasfondo ${mochila.inicial.trasfondo})`}.{' '}
            <button className="zc-link" onClick={() => onCambio({ mochila: { ...mochila, inicial: null } })}>Volver a elegirlo</button>
          </p>
        )}
      </details>
    </>
  );

  if (enEditor) {
    return (
      <div className="zc-box zm-baul zmo-editor">
        <h4>Mochila <small className="zc-muted">· {fmtLb(carga.total)} de {fmtLb(carga.lb)}</small></h4>
        <p className="zc-hint">Lo que llevas encima. Cuenta el peso de la armadura, el escudo, las armas y la mochila; si te pasas de tu capacidad de carga no puedes cargar más. Lo que no lleves, guárdalo en el baúl.</p>
        {cuerpo}
      </div>
    );
  }
  return (
    <details className="zm-panel zm-baul zmo" open={abierto} onToggle={(e) => setAbierto(e.currentTarget.open)}>
      <summary className="zm-ef-sum">
        <IconoMochila />
        <span className="eyebrow">Mochila</span>
        <small>{fmtLb(carga.total)} de {fmtLb(carga.lb)}{items.length ? ` · ${items.length} cosa${items.length > 1 ? 's' : ''}` : ''}</small>
        {carga.excedido && <b className="zm-ef-n" title="Sobrecargado">!</b>}
        <svg className="zm-ef-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </summary>
      {cuerpo}
    </details>
  );
}
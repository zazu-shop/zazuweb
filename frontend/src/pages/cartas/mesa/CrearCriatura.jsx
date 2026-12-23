// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\CrearCriatura.jsx
// El DM crea su propia criatura con la ficha completa, como en el libro: tamaño y tipo, CA, PG, velocidades,
// características y salvaciones, habilidades, sentidos, idiomas, resistencias, rasgos, acciones (ataques
// cuerpo a cuerpo o a distancia, salvaciones con área, ataque múltiple), conjuros (de las cartas del juego),
// acciones adicionales, reacciones y legendarias. Para rol: personalidad, qué quiere y qué esconde.
import { useMemo, useState } from 'react';
import { SPELLS } from '../dnd/datos/dndData';
import { ICONOS } from './npdGenericos';
import { leerEspacios } from './conjurosNpd';

const TAMANOS = ['Diminuto', 'Pequeño', 'Mediano', 'Grande', 'Enorme', 'Gargantuesco'];
const TIPOS = ['humanoide', 'bestia', 'monstruosidad', 'no muerto', 'infernal', 'feérico', 'elemental', 'dragón', 'gigante', 'aberración', 'celestial', 'constructo', 'cieno', 'planta'];
const VDS = ['0', '1/8', '1/4', '1/2', ...Array.from({ length: 30 }, (_, i) => String(i + 1))];
const CARS = [['FUE', 'Fuerza'], ['DES', 'Destreza'], ['CON', 'Constitución'], ['INT', 'Inteligencia'], ['SAB', 'Sabiduría'], ['CAR', 'Carisma']];
const DANOS = ['contundente', 'cortante', 'perforante', 'fuego', 'frío', 'ácido', 'veneno', 'relámpago', 'trueno', 'necrótico', 'radiante', 'fuerza', 'psíquico'];
const FORMAS = [['uno', 'Una criatura'], ['cono', 'Cono'], ['linea', 'Línea'], ['esfera', 'Esfera (radio)'], ['cubo', 'Cubo'], ['aura', 'A su alrededor']];
const FRECUENCIAS = ['At Will', '3/Day', '2/Day', '1/Day', 'Slots'];
const NOMBRE_FREC = { 'At Will': 'A voluntad', '3/Day': '3/día', '2/Day': '2/día', '1/Day': '1/día', Slots: 'Con espacios' };
const mod = (v) => Math.floor((Number(v) - 10) / 2);
const firma = (n) => (n >= 0 ? `+${n}` : `${n}`);
// Bonificador de competencia según el VD (como en el libro)
export const bcDeVd = (vd) => { const n = vd.includes('/') ? 0 : Number(vd); return n >= 29 ? 9 : n >= 25 ? 8 : n >= 21 ? 7 : n >= 17 ? 6 : n >= 13 ? 5 : n >= 9 ? 4 : n >= 5 ? 3 : 2; };

const NUEVA = {
  n: '', uso: 'combate', tam: 'Mediano', tipo: 'humanoide', cr: '1', ca: 13, pg: 22, vel: 30, vuelo: 0, nado: 0, trepar: 0, i: 'humanoide',
  car: { FUE: 12, DES: 12, CON: 12, INT: 10, SAB: 10, CAR: 10 }, salv: [], hab: '', sent: '', idi: 'Común', res: '', inm: '', vul: '',
  rasgos: [], acc: [{ tipo: 'cuerpo', n: 'Arma', bono: 3, alcance: 5, rango: 0, largo: 0, dano: '1d8+1', td: 'cortante', texto: '' }], multi: '',
  conj: { cd: 12, atq: 4, car: 'SAB', lista: [], esp: '' }, adic: [], reac: [], leg: [], legUsos: 3,
  rol: { personalidad: '', quiere: '', secreto: '' },
};

// De lo que llena el DM a la ficha que usa la mesa (mismo formato que el bestiario del SRD)
export function fichaDeFormulario(f) {
  const pb = bcDeVd(f.cr);
  const car = Object.fromEntries(CARS.map(([k]) => [k, [Number(f.car[k]) || 10, mod(f.car[k]) + (f.salv.includes(k) ? pb : 0)]]));
  const acc = [];
  if (f.multi.trim()) acc.push({ n: 'Ataque múltiple', k: 'multi', t: f.multi.trim() });
  f.acc.forEach((a) => {
    if (!a.n.trim()) return;
    if (a.tipo === 'cuerpo' || a.tipo === 'distancia') {
      const tipoAt = a.tipo === 'cuerpo' ? (Number(a.rango) ? 'Melee or Ranged' : 'Melee') : 'Ranged';
      acc.push({ n: a.n.trim(), k: 'ataque', at: [tipoAt, Number(a.bono) || 0, a.tipo === 'cuerpo' ? Number(a.alcance) || 5 : 0, Number(a.rango) || 0, Number(a.largo) || 0], d: [[a.dano.replace(/\s/g, ''), a.td]],
        t: `${a.tipo === 'cuerpo' ? 'Cuerpo a cuerpo' : 'A distancia'}: ${firma(Number(a.bono) || 0)}${a.tipo === 'cuerpo' ? `, alcance ${a.alcance || 5} pies` : ''}${Number(a.rango) ? `, rango ${a.rango}${Number(a.largo) ? `/${a.largo}` : ''} pies` : ''}. Impacto: ${a.dano} ${a.td}.${a.texto ? ` ${a.texto}` : ''}` });
    } else if (a.tipo === 'salv') {
      acc.push({ n: a.n.trim(), k: 'salv', ...(a.rec ? { rec: a.rec } : {}), s: { car: a.car || 'DES', cd: Number(a.cd) || 12, forma: a.forma || 'uno', pies: Number(a.pies) || 0, d: a.dano ? [[a.dano.replace(/\s/g, ''), a.td]] : [], mitad: !!a.mitad, efecto: a.texto || '' },
        t: `Salvación de ${CARS.find(([k]) => k === a.car)?.[1] || 'Destreza'} CD ${a.cd}${a.forma && a.forma !== 'uno' ? `, cada criatura en ${a.forma === 'esfera' ? `una esfera de ${a.pies} pies de radio` : `un ${FORMAS.find(([k]) => k === a.forma)?.[1].toLowerCase()} de ${a.pies} pies`}` : ', una criatura'}. Falla: ${a.dano ? `${a.dano} ${a.td}` : ''}${a.texto ? ` ${a.texto}` : ''}.${a.mitad ? ' Éxito: mitad del daño.' : ''}` });
    } else acc.push({ n: a.n.trim(), k: 'otro', t: a.texto });
  });
  const lista = FRECUENCIAS.map((fr) => [fr, f.conj.lista.filter((x) => x.f === fr && x.id).map((x) => x.id)]).filter(([, l]) => l.length);
  if (lista.length) acc.push({ n: 'Lanzamiento de conjuros', k: 'conjuros', cd: Number(f.conj.cd) || 12, atq: Number(f.conj.atq) || 4, car: f.conj.car, l: lista, ...(leerEspacios(f.conj.esp).length ? { esp: leerEspacios(f.conj.esp) } : {}), t: `Usa ${CARS.find(([k]) => k === f.conj.car)?.[1]} (CD ${f.conj.cd}, ${firma(Number(f.conj.atq) || 0)} para atacar con conjuros).` });
  const simples = (l) => l.filter((x) => x.n.trim()).map((x) => ({ n: x.n.trim(), k: 'otro', t: x.texto }));
  const primero = acc.find((x) => x.k === 'ataque');
  const notas = [f.rol.personalidad && `Personalidad: ${f.rol.personalidad}`, f.rol.quiere && `Quiere: ${f.rol.quiere}`, f.rol.secreto && `Esconde: ${f.rol.secreto}`].filter(Boolean).join(' · ');
  return {
    n: f.n.trim().slice(0, 40), t: `${f.tam} · ${f.tipo}`, cr: f.cr, ca: Number(f.ca) || 10, pg: Number(f.pg) || 1, vel: Number(f.vel) || 0, vuelo: Number(f.vuelo) || 0, nado: Number(f.nado) || 0, trepar: Number(f.trepar) || 0,
    ini: mod(f.car.DES), i: f.i, pb, car,
    ...(f.hab ? { hab: f.hab } : {}), sent: f.sent || `Percepción pasiva ${10 + mod(f.car.SAB)}`, idi: f.idi || 'Ninguno',
    ...(f.res ? { res: f.res } : {}), ...(f.inm ? { inm: f.inm } : {}), ...(f.vul ? { vul: f.vul } : {}),
    rasgos: f.rasgos.filter((x) => x.n.trim()).map((x) => [x.n.trim(), x.texto]),
    acc, adic: simples(f.adic), reac: simples(f.reac), leg: simples(f.leg), ...(f.leg.some((x) => x.n.trim()) ? { legUsos: Number(f.legUsos) || 3 } : {}),
    atq: primero ? `${primero.n} ${firma(primero.at[1])} · ${primero.d[0][0]}${f.multi ? ' (multiataque)' : ''}` : '',
    a: acc.filter((x) => x.k === 'ataque').map((x) => [x.n, x.at[1], x.d[0][0], x.d[0][1], x.at[2], x.at[3], x.at[4], '']),
    ...(f.uso === 'rol' ? { noCombatiente: true } : {}), ...(notas ? { nota: notas } : {}),
    formulario: f,
  };
}

function Lista({ titulo, items, setItems, nuevo, render, ayuda }) {
  return (
    <fieldset className="zcc-lista">
      <legend>{titulo}</legend>
      {ayuda && <p className="zmesa-ayuda">{ayuda}</p>}
      {items.map((x, i) => (
        <div key={i} className="zcc-item">
          {render(x, (patch) => setItems(items.map((y, j) => (j === i ? { ...y, ...patch } : y))))}
          <button className="zmt-mini is-rojo" onClick={() => setItems(items.filter((_, j) => j !== i))} aria-label="Quitar">Quitar</button>
        </div>
      ))}
      <button className="zmt-mini" onClick={() => setItems([...items, { ...nuevo }])}>+ Agregar</button>
    </fieldset>
  );
}

export default function CrearCriatura({ inicial = null, onGuardar, onCancelar }) {
  const [f, setF] = useState(() => ({ ...NUEVA, ...(inicial?.formulario || {}) }));
  const cambiar = (patch) => setF((x) => ({ ...x, ...patch }));
  const pb = bcDeVd(f.cr);
  const conjuros = useMemo(() => SPELLS.map((s) => ({ id: s.id, n: s.name, lvl: s.lvl })), []);
  const nombreConj = (id) => conjuros.find((s) => s.id === id)?.n || id;
  const campoTxt = (x, set, k, ph = '') => <input value={x[k] ?? ''} placeholder={ph} onChange={(e) => set({ [k]: e.target.value })} />;
  return (
    <div className="zcc">
      <div className="zmesa-vista" role="group" aria-label="Para qué">
        {[['combate', 'Para combate'], ['rol', 'Para rol (no pelea)']].map(([k, t]) => <button key={k} className={f.uso === k ? 'is-on' : ''} aria-pressed={f.uso === k} onClick={() => cambiar({ uso: k })}>{t}</button>)}
      </div>
      <fieldset className="zcc-lista">
        <legend>Lo básico</legend>
        <div className="zmesa-form">
          <label>Nombre<input value={f.n} onChange={(e) => cambiar({ n: e.target.value })} placeholder="Jefa de la guardia del puerto" /></label>
          <label>Tamaño<select value={f.tam} onChange={(e) => cambiar({ tam: e.target.value })}>{TAMANOS.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label>Tipo<select value={f.tipo} onChange={(e) => cambiar({ tipo: e.target.value })}>{TIPOS.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label>Desafío (VD)<select value={f.cr} onChange={(e) => cambiar({ cr: e.target.value })}>{VDS.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label>CA<input type="number" value={f.ca} onChange={(e) => cambiar({ ca: e.target.value })} /></label>
          <label>PG<input type="number" value={f.pg} onChange={(e) => cambiar({ pg: e.target.value })} /></label>
          <label>Velocidad<input type="number" step="5" value={f.vel} onChange={(e) => cambiar({ vel: e.target.value })} /></label>
          <label>Vuelo<input type="number" step="5" value={f.vuelo} onChange={(e) => cambiar({ vuelo: e.target.value })} /></label>
          <label>Nado<input type="number" step="5" value={f.nado} onChange={(e) => cambiar({ nado: e.target.value })} /></label>
          <label>Trepar<input type="number" step="5" value={f.trepar} onChange={(e) => cambiar({ trepar: e.target.value })} /></label>
          <label>Ícono<select value={f.i} onChange={(e) => cambiar({ i: e.target.value })}>{Object.keys(ICONOS).map((k) => <option key={k}>{k}</option>)}</select></label>
        </div>
        <p className="zmesa-ayuda">Bonificador de competencia por su VD: +{pb}. Iniciativa {firma(mod(f.car.DES))} (Destreza).</p>
      </fieldset>
      <fieldset className="zcc-lista">
        <legend>Características y salvaciones</legend>
        <div className="zcc-cars">
          {CARS.map(([k, t]) => (
            <label key={k} title={t}><b>{k}</b>
              <input type="number" min="1" max="30" value={f.car[k]} onChange={(e) => cambiar({ car: { ...f.car, [k]: e.target.value } })} />
              <small>{firma(mod(f.car[k]))}</small>
              <span className="zmesa-check"><input type="checkbox" checked={f.salv.includes(k)} onChange={(e) => cambiar({ salv: e.target.checked ? [...f.salv, k] : f.salv.filter((x) => x !== k) })} /> salv. {firma(mod(f.car[k]) + (f.salv.includes(k) ? pb : 0))}</span>
            </label>
          ))}
        </div>
        <div className="zmesa-form">
          <label>Habilidades<input value={f.hab} onChange={(e) => cambiar({ hab: e.target.value })} placeholder={`Percepción ${firma(mod(f.car.SAB) + pb)}, Sigilo ${firma(mod(f.car.DES) + pb)}`} /></label>
          <label>Sentidos<input value={f.sent} onChange={(e) => cambiar({ sent: e.target.value })} placeholder={`Visión en la oscuridad 60 pies; Percepción pasiva ${10 + mod(f.car.SAB)}`} /></label>
          <label>Idiomas<input value={f.idi} onChange={(e) => cambiar({ idi: e.target.value })} /></label>
          <label>Resistencias<input value={f.res} onChange={(e) => cambiar({ res: e.target.value })} placeholder="Frío, Veneno" /></label>
          <label>Inmunidades<input value={f.inm} onChange={(e) => cambiar({ inm: e.target.value })} placeholder="Veneno; Envenenado" /></label>
          <label>Vulnerabilidades<input value={f.vul} onChange={(e) => cambiar({ vul: e.target.value })} /></label>
        </div>
      </fieldset>
      <Lista titulo="Rasgos" items={f.rasgos} setItems={(l) => cambiar({ rasgos: l })} nuevo={{ n: '', texto: '' }}
        render={(x, set) => <>{campoTxt(x, set, 'n', 'Tácticas de manada')}{campoTxt(x, set, 'texto', 'Ventaja si un aliado está a 5 pies del objetivo')}</>} />
      <fieldset className="zcc-lista">
        <legend>Acciones</legend>
        <label className="zmesa-lbl">Ataque múltiple (si tiene)<input value={f.multi} onChange={(e) => cambiar({ multi: e.target.value })} placeholder="Hace dos ataques con la espada larga." /></label>
        {f.acc.map((a, i) => {
          const set = (patch) => cambiar({ acc: f.acc.map((y, j) => (j === i ? { ...y, ...patch } : y)) });
          return (
            <div key={i} className="zcc-accion">
              <div className="zmesa-form">
                <label>Tipo<select value={a.tipo} onChange={(e) => set({ tipo: e.target.value })}>
                  <option value="cuerpo">Ataque cuerpo a cuerpo</option><option value="distancia">Ataque a distancia</option><option value="salv">Salvación (aliento, veneno, grito…)</option><option value="otro">Otra acción</option>
                </select></label>
                <label>Nombre{campoTxt(a, set, 'n', 'Espada larga')}</label>
                {(a.tipo === 'cuerpo' || a.tipo === 'distancia') && <>
                  <label>Bono al ataque<input type="number" value={a.bono} onChange={(e) => set({ bono: e.target.value })} placeholder={`${pb + mod(a.tipo === 'cuerpo' ? f.car.FUE : f.car.DES)}`} /></label>
                  {a.tipo === 'cuerpo' && <label>Alcance (pies)<input type="number" step="5" value={a.alcance} onChange={(e) => set({ alcance: e.target.value })} /></label>}
                  <label>Rango (pies){a.tipo === 'cuerpo' ? ' si se lanza' : ''}<input type="number" step="5" value={a.rango} onChange={(e) => set({ rango: e.target.value })} /></label>
                  <label>Rango largo<input type="number" step="5" value={a.largo} onChange={(e) => set({ largo: e.target.value })} /></label>
                  <label>Daño{campoTxt(a, set, 'dano', '1d8+3')}</label>
                  <label>Tipo de daño<select value={a.td} onChange={(e) => set({ td: e.target.value })}>{DANOS.map((t) => <option key={t}>{t}</option>)}</select></label>
                </>}
                {a.tipo === 'salv' && <>
                  <label>Salvación<select value={a.car || 'DES'} onChange={(e) => set({ car: e.target.value })}>{CARS.map(([k]) => <option key={k}>{k}</option>)}</select></label>
                  <label>CD<input type="number" value={a.cd ?? 8 + pb + mod(f.car.CON)} onChange={(e) => set({ cd: e.target.value })} /></label>
                  <label>A quién<select value={a.forma || 'uno'} onChange={(e) => set({ forma: e.target.value })}>{FORMAS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
                  {a.forma && a.forma !== 'uno' && <label>Tamaño (pies)<input type="number" step="5" value={a.pies || 15} onChange={(e) => set({ pies: e.target.value })} /></label>}
                  <label>Daño{campoTxt(a, set, 'dano', '6d6')}</label>
                  <label>Tipo de daño<select value={a.td || 'fuego'} onChange={(e) => set({ td: e.target.value })}>{DANOS.map((t) => <option key={t}>{t}</option>)}</select></label>
                  <label>Recarga<select value={a.rec || ''} onChange={(e) => set({ rec: e.target.value })}><option value="">Siempre</option><option value="5-6">Recarga 5–6</option><option value="6">Recarga 6</option></select></label>
                  <span className="zmesa-check"><input type="checkbox" checked={!!a.mitad} onChange={(e) => set({ mitad: e.target.checked })} /> Mitad del daño si la supera</span>
                </>}
              </div>
              <label className="zmesa-lbl">{a.tipo === 'otro' ? 'Qué hace' : 'Además (efecto, condición…)'}<input value={a.texto || ''} onChange={(e) => set({ texto: e.target.value })} placeholder={a.tipo === 'salv' ? 'Queda Envenenado 1 minuto' : 'y el objetivo queda Derribado'} /></label>
              <button className="zmt-mini is-rojo" onClick={() => cambiar({ acc: f.acc.filter((_, j) => j !== i) })}>Quitar acción</button>
            </div>
          );
        })}
        <button className="zmt-mini" onClick={() => cambiar({ acc: [...f.acc, { tipo: 'cuerpo', n: '', bono: pb + mod(f.car.FUE), alcance: 5, rango: 0, largo: 0, dano: '1d6', td: 'contundente', texto: '' }] })}>+ Agregar acción</button>
      </fieldset>
      <fieldset className="zcc-lista">
        <legend>Conjuros (de las cartas del juego)</legend>
        <div className="zmesa-form">
          <label>Característica<select value={f.conj.car} onChange={(e) => cambiar({ conj: { ...f.conj, car: e.target.value } })}>{['INT', 'SAB', 'CAR'].map((k) => <option key={k}>{k}</option>)}</select></label>
          <label>CD de salvación<input type="number" value={f.conj.cd} onChange={(e) => cambiar({ conj: { ...f.conj, cd: e.target.value } })} placeholder={`${8 + pb + mod(f.car[f.conj.car])}`} /></label>
          <label>Ataque con conjuros<input type="number" value={f.conj.atq} onChange={(e) => cambiar({ conj: { ...f.conj, atq: e.target.value } })} placeholder={`${pb + mod(f.car[f.conj.car])}`} /></label>
          <label>Espacios por nivel (opcional)<input value={f.conj.esp || ''} onChange={(e) => cambiar({ conj: { ...f.conj, esp: e.target.value } })} placeholder="4, 3, 2 = 4 de nivel 1, 3 de nivel 2, 2 de nivel 3" /></label>
        </div>
        <p className="zmesa-ayuda">Sugerido por sus números: CD {8 + pb + mod(f.car[f.conj.car])}, ataque {firma(pb + mod(f.car[f.conj.car]))}.</p>
        <datalist id="zcc-conjuros">{conjuros.map((s) => <option key={s.id} value={s.n}>{s.lvl ? `Nivel ${s.lvl}` : 'Truco'}</option>)}</datalist>
        {f.conj.lista.map((x, i) => (
          <div key={i} className="zcc-item">
            <select value={x.f} onChange={(e) => cambiar({ conj: { ...f.conj, lista: f.conj.lista.map((y, j) => (j === i ? { ...y, f: e.target.value } : y)) } })}>{FRECUENCIAS.map((fr) => <option key={fr} value={fr}>{NOMBRE_FREC[fr]}</option>)}</select>
            <input list="zcc-conjuros" defaultValue={nombreConj(x.id)} placeholder="Bola de Fuego" onBlur={(e) => { const s = conjuros.find((c) => c.n.toLowerCase() === e.target.value.trim().toLowerCase()); cambiar({ conj: { ...f.conj, lista: f.conj.lista.map((y, j) => (j === i ? { ...y, id: s?.id || '' } : y)) } }); }} />
            {!x.id && <small className="is-peligro">elige uno de la lista</small>}
            <button className="zmt-mini is-rojo" onClick={() => cambiar({ conj: { ...f.conj, lista: f.conj.lista.filter((_, j) => j !== i) } })}>Quitar</button>
          </div>
        ))}
        <button className="zmt-mini" onClick={() => cambiar({ conj: { ...f.conj, lista: [...f.conj.lista, { f: 'At Will', id: '' }] } })}>+ Agregar conjuro</button>
      </fieldset>
      <Lista titulo="Acciones adicionales" items={f.adic} setItems={(l) => cambiar({ adic: l })} nuevo={{ n: '', texto: '' }} render={(x, set) => <>{campoTxt(x, set, 'n', 'Escabullirse')}{campoTxt(x, set, 'texto', 'Se Destraba o se Esconde')}</>} />
      <Lista titulo="Reacciones" items={f.reac} setItems={(l) => cambiar({ reac: l })} nuevo={{ n: '', texto: '' }} render={(x, set) => <>{campoTxt(x, set, 'n', 'Parada')}{campoTxt(x, set, 'texto', '+2 a la CA contra un ataque cuerpo a cuerpo')}</>} />
      <Lista titulo="Acciones legendarias" items={f.leg} setItems={(l) => cambiar({ leg: l })} nuevo={{ n: '', texto: '' }} ayuda="Solo para jefes: las usa justo después del turno de otra criatura." render={(x, set) => <>{campoTxt(x, set, 'n', 'Coletazo')}{campoTxt(x, set, 'texto', 'Hace un ataque con la cola')}</>} />
      {f.leg.length > 0 && <label className="zmesa-lbl">Usos legendarios por ronda<input type="number" min="1" max="5" value={f.legUsos} onChange={(e) => cambiar({ legUsos: e.target.value })} /></label>}
      <fieldset className="zcc-lista">
        <legend>Para el rol</legend>
        <div className="zmesa-form">
          <label>Personalidad<input value={f.rol.personalidad} onChange={(e) => cambiar({ rol: { ...f.rol, personalidad: e.target.value } })} placeholder="Gruñona pero leal" /></label>
          <label>Qué quiere<input value={f.rol.quiere} onChange={(e) => cambiar({ rol: { ...f.rol, quiere: e.target.value } })} placeholder="Que nadie toque su barco" /></label>
          <label>Qué esconde<input value={f.rol.secreto} onChange={(e) => cambiar({ rol: { ...f.rol, secreto: e.target.value } })} placeholder="Debe dinero a los piratas" /></label>
        </div>
      </fieldset>
      <div className="zmesa-fila">
        <button className="zmesa-btn is-oro" disabled={!f.n.trim()} onClick={() => onGuardar(fichaDeFormulario(f))}>Guardar en mi bestiario</button>
        <button className="zmesa-btn is-tenue" onClick={onCancelar}>Cancelar</button>
      </div>
    </div>
  );
}
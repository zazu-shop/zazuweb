// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\FichaMonstruo.jsx
// La ficha completa de un monstruo o NPD para el DM, como en el libro: características y salvaciones, habilidades,
// sentidos, idiomas, resistencias, rasgos y sus acciones listas para usar:
//   · tirada de ataque (cuerpo a cuerpo o a distancia) contra el objetivo elegido;
//   · salvación (aliento, veneno, mirada…): contra una criatura o apuntando el área en el mapa, con su recarga;
//   · conjuros: los nombres del bestiario se buscan en las cartas del juego, y se lanzan con la CD del monstruo;
//   · acciones adicionales, reacciones y legendarias (con sus usos por ronda).
import { useMemo, useState } from 'react';
import { SPELLS } from '../dnd/datos/dndData';
import { areaDeCarta } from './areasMesa';
import { tirarDados } from './reglasMesa';
import { esConcentracion, espacioPara, espaciosLibres, reponerDelDia, FREC_ESPACIOS } from './conjurosNpd';

const NOMBRE_CAR = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };
const CAR_TEXTO = { fuerza: 'FUE', destreza: 'DES', constitución: 'CON', constitucion: 'CON', inteligencia: 'INT', sabiduría: 'SAB', sabiduria: 'SAB', carisma: 'CAR' };
const FREC = { 'At Will': 'A voluntad', '3/Day': '3/día', '2/Day': '2/día', '1/Day': '1/día', Slots: 'Con espacios' };
const FORMA = { cono: 'cono', linea: 'línea', esfera: 'esfera', cubo: 'cubo', aura: 'a su alrededor', uno: 'una criatura' };
const firma = (n) => (Number(n) >= 0 ? `+${Number(n)}` : `${Number(n)}`);
const plano = (t) => String(t || '').replace(/<[^>]+>/g, '');

// Un nombre del bestiario («Fireball», «Bola de Fuego» o su id) → la carta del juego
export function conjuroPorNombre(x) {
  const k = String(x || '').trim().toLowerCase();
  return SPELLS.find((s) => s.id === k || (s.en && s.en.toLowerCase() === k) || s.name.toLowerCase() === k) || null;
}
// Texto de la carta con los números del monstruo
function textoConjuro(s, cd, atq, nivel = 1) {
  const dados = 1 + (nivel >= 5) + (nivel >= 11) + (nivel >= 17);
  return String(s.desc || '')
    .replace(/\{spellDC\}/g, cd ?? '—').replace(/\{spellAtk\}/g, firma(atq ?? 0))
    .replace(/\{cantrip:d(\d+)\}/g, (_, c) => `${dados}d${c}`)
    .replace(/\{[^}]+\}/g, '');
}
// Lo que hace falta para usarla en la mesa: área, salvación, ataque y daño
function usoConjuro(s, cd, atq, nivel) {
  const t = plano(textoConjuro(s, cd, atq, nivel));
  const area = areaDeCarta({ kind: 'spell', name: s.name, rango: s.r, desc: s.desc });
  const car = CAR_TEXTO[(/salvaci[oó]n de (\w+)/i.exec(t)?.[1] || '').toLowerCase()] || (/salvaci[oó]n de (FUE|DES|CON|INT|SAB|CAR)/i.exec(t)?.[1] || '').toUpperCase() || '';
  const dano = /(\d+d\d+(?:\s*[+-]\s*\d+)?)/.exec(t)?.[1]?.replace(/\s/g, '') || '';
  const tipo = /\d+d\d+(?:\s*[+-]\s*\d+)?\s*(?:de\s*)?(ácido|frío|fuego|fuerza|relámpago|necrótico|veneno|psíquico|radiante|trueno|contundente|cortante|perforante)/i.exec(t)?.[1] || '';
  const ataque = /ataque de conjuro/i.test(t);
  const cura = /recupera|curas?\b|PG/i.test(s.right || '') && /recupera/i.test(t);
  return { area, car, dano, tipo, ataque, cura, mitad: /mitad/i.test(t), texto: t };
}

export default function FichaMonstruo({ p, ficha, objetivo, acc, onAtacar, dObj, usosMesa = null, onUsos = null }) {
  const [abierto, setAbierto] = useState(null); // conjuro o rasgo abierto
  // Usos (conjuros por día, recargas gastadas, legendarias de la ronda): en la mesa viven en su estado (no se
  // pierden al recargar y la mesa los repone sola); en la vista previa del bestiario, aquí mismo.
  const [usosLocal, setUsosLocal] = useState({});
  const usos = usosMesa || usosLocal;
  const setUsos = (f) => (onUsos ? onUsos(f) : setUsosLocal(f));
  const [recarga, setRecarga] = useState({}); // nombre → resultado del último d6
  const n = Number(String(ficha.cr || '1').split('/').reduce((a, b) => a / b)) || 1;
  const gastar = (k) => setUsos((u) => ({ ...u, [k]: (u[k] || 0) + 1 }));
  const nombre = p.datos?.nombre || ficha.n;
  const conjurosTodos = useMemo(() => {
    const l = [];
    (ficha.acc || []).filter((a) => a.k === 'conjuros').forEach((a) => (a.l || []).forEach(([fr, nombres]) => nombres.forEach((x) => l.push({ fr, x, cd: a.cd, atq: a.atq, esp: a.esp }))));
    return l;
  }, [ficha]);
  const cdConj = (ficha.acc || []).find((a) => a.k === 'conjuros')?.cd;
  const atqConj = (ficha.acc || []).find((a) => a.k === 'conjuros')?.atq;

  // Ataque con tirada: todo el daño que no depende de una condición se suma
  const atacar = (a) => {
    const partes = (a.d || []).filter((x) => !x[2]);
    const dano = partes.map((x) => x[0]).join('+') || '0';
    onAtacar([a.n, a.at[1], dano, partes[0]?.[1] || '', a.at[2] || 5, a.at[3] || 0, a.at[4] || 0, '']);
  };
  // Salvación: contra el objetivo elegido o apuntando el área en el mapa
  const usarSalv = (a) => {
    const s = a.s || {};
    const dano = (s.d || []).map((x) => x[0]).join('+');
    const datos = { carta: a.n, dano: dano || '0', tipoDano: s.d?.[0]?.[1] || '', salv: `salv. ${s.car} CD ${s.cd}`, cd: s.cd, mitad: !!s.mitad, efecto: s.efecto || '' };
    if (!s.forma || s.forma === 'uno') { if (objetivo) acc.salvacionDm(p, datos, [objetivo]); }
    else acc.apuntarAreaDm(p, { ...datos, area: { forma: s.forma, pies: s.pies || 5, casillas: Math.max(1, Math.round((s.pies || 5) / 5)), alcance: { tipo: 'personal', pies: 0, casillas: 0 } } });
    if (a.rec) { setUsos((u) => ({ ...u, [`rec:${a.n}`]: Number(String(a.rec).split('-')[0]) || 6 })); setRecarga((r) => ({ ...r, [a.n]: null })); }
  };
  const tirarRecarga = (a) => {
    const v = 1 + Math.floor(Math.random() * 6);
    const min = Number(String(a.rec).split('-')[0]) || 6;
    setRecarga((r) => ({ ...r, [a.n]: v }));
    if (v >= min) setUsos((u) => ({ ...u, [`rec:${a.n}`]: 0 }));
  };
  const lanzar = (s, u, x) => {
    const conc = esConcentracion(s);
    // Con espacios: se gasta el más bajo que sirva (un truco no gasta)
    const nivelEsp = x.fr === FREC_ESPACIOS && s.lvl > 0 ? espacioPara(s.lvl, x.esp, usos) : null;
    const datos = { carta: s.name, dano: u.dano || '0', tipoDano: u.tipo, salv: u.car ? `salv. ${u.car} CD ${x.cd}` : '', cd: x.cd, mitad: u.mitad, ...(conc ? { conc: true, persistente: true } : {}) };
    if (u.area && u.car) acc.apuntarAreaDm(p, { ...datos, area: u.area });
    else if (u.car && objetivo) acc.salvacionDm(p, datos, [objetivo]);
    else if (u.ataque && objetivo) onAtacar([s.name, x.atq ?? atqConj ?? 0, u.dano || '0', u.tipo, 5, 120, 0, '']);
    else acc.nota(`${nombre} lanza ${s.name}${nivelEsp ? ` (espacio de nivel ${nivelEsp})` : ''}.`);
    if (x.fr === FREC_ESPACIOS) { if (nivelEsp) gastar(`esp:${nivelEsp}`); } else if (x.fr !== 'At Will') gastar(`conj:${x.x}`);
    if (conc) acc.concentrarNpd?.(p, s.name);
  };
  const quedan = (x) => {
    if (x.fr === FREC_ESPACIOS) { const s = conjuroPorNombre(x.x); return !s || !s.lvl ? Infinity : espacioPara(s.lvl, x.esp, usos) ? 1 : 0; }
    const max = Number(String(x.fr).split('/')[0]); return Number.isFinite(max) ? max - (usos[`conj:${x.x}`] || 0) : Infinity;
  };
  const hayDelDia = Object.keys(usos).some((k) => (k.startsWith('conj:') || k.startsWith('esp:')) && usos[k]);

  const accion = (a, i, seccion) => {
    if (a.k === 'conjuros') {
      return (
        <li key={i} className="zfm-acc is-conjuros">
          <b>Conjuros</b> <small>{a.car ? `${NOMBRE_CAR[a.car]} · ` : ''}CD {a.cd ?? '—'}{a.atq != null ? ` · ${firma(a.atq)} al atacar` : ''}</small>
          {a.esp?.length > 0 && <p className="zfm-espacios">Espacios: {espaciosLibres(a.esp, usos).map((v, i) => <span key={i} className={v ? '' : 'is-gastado'}>Nv {i + 1} {v}/{a.esp[i]}</span>)}</p>}
          {hayDelDia && <button className="zmt-mini" onClick={() => setUsos((u) => reponerDelDia(u))}>Descanso largo: reponer conjuros y espacios</button>}
          {(a.l || []).map(([fr, nombres]) => (
            <div key={fr} className="zfm-frec">
              <span>{FREC[fr] || fr}</span>
              {nombres.map((x) => {
                const s = conjuroPorNombre(x);
                const it = { fr, x, cd: a.cd, atq: a.atq, esp: a.esp };
                const q = quedan(it);
                return <button key={x} className={`zfm-conj${abierto === `c:${x}` ? ' is-on' : ''}${!s ? ' is-sin' : ''}${q <= 0 ? ' is-gastado' : ''}`} onClick={() => setAbierto(abierto === `c:${x}` ? null : `c:${x}`)} title={s ? `${s.name} (${x})` : `${x}: no está en las cartas del juego`}>{s ? s.name : x}{Number.isFinite(q) ? ` · ${Math.max(0, q)}` : ''}</button>;
              })}
            </div>
          ))}
          {conjurosTodos.filter((x) => abierto === `c:${x.x}`).map((x) => {
            const s = conjuroPorNombre(x.x);
            if (!s) return <p key={x.x} className="zmesa-ayuda">«{x.x}» no está entre las cartas de conjuros: úsalo según el texto del SRD.</p>;
            const u = usoConjuro(s, x.cd, x.atq, n);
            return (
              <div key={x.x} className="zfm-detalle">
                <b>{s.name}</b> <small>{s.lvl ? `Nivel ${s.lvl}` : 'Truco'} · {s.school} · {s.r} · {s.d}</small>
                <p dangerouslySetInnerHTML={{ __html: textoConjuro(s, x.cd, x.atq, n) }} />
                <div className="zmesa-fila">
                  <button className="zmesa-btn is-rojo" disabled={quedan(x) <= 0 || ((u.ataque || (u.car && !u.area)) && !objetivo)} onClick={() => lanzar(s, u, x)}>
                    {u.area && u.car ? 'Apuntar en el mapa' : u.car ? `Salvación de ${objetivo?.datos?.nombre || '…'}` : u.ataque ? `Atacar a ${objetivo?.datos?.nombre || '…'}` : 'Lanzar y anunciarlo'}
                  </button>
                  {quedan(x) <= 0 && <small>Ya no le quedan usos hoy.</small>}
                </div>
              </div>
            );
          })}
          <details className="zfm-srd"><summary>Texto del libro</summary><p>{a.t}</p></details>
        </li>
      );
    }
    if (a.k === 'ataque') {
      const [tipo, bono, alcance, rango, largo] = a.at;
      const lejos = dObj != null && (rango ? dObj > (largo || rango) : dObj > (alcance || 5));
      return (
        <li key={i} className="zfm-acc">
          <span><b>{a.n}</b> {tipo === 'Ranged' ? 'A distancia' : tipo === 'Melee' ? 'Cuerpo a cuerpo' : 'Cuerpo a cuerpo o a distancia'} {firma(bono)}
            {alcance ? ` · alcance ${alcance} pies` : ''}{rango ? ` · rango ${rango}${largo ? `/${largo}` : ''} pies` : ''}
            {' · '}{(a.d || []).map((x, j) => <i key={j} className={x[2] ? 'is-cond' : ''}>{j ? ' + ' : ''}{x[0]} {x[1]}{x[2] ? ' (si se cumple la condición)' : ''}</i>)}</span>
          {seccion !== 'leg' && <button className="zmesa-btn is-rojo" disabled={!objetivo} title={lejos ? 'No llega' : ''} onClick={() => atacar(a)}>{lejos ? 'Atacar (no llega)' : 'Atacar'}</button>}
          {a.t && <details className="zfm-srd"><summary>Texto</summary><p>{a.t}</p></details>}
        </li>
      );
    }
    if (a.k === 'salv') {
      const s = a.s || {};
      const usado = a.rec && usos[`rec:${a.n}`];
      return (
        <li key={i} className="zfm-acc is-salv">
          <span><b>{a.n}</b>{a.rec ? <em> Recarga {a.rec.replace('-', '–')}</em> : null}{a.dia ? <em> {a.dia}/día</em> : null} Salvación de {NOMBRE_CAR[s.car]} CD {s.cd} · {FORMA[s.forma] || 'una criatura'}{s.pies ? ` de ${s.pies} pies` : ''}
            {s.d?.length ? ` · ${s.d.map((x) => `${x[0]} ${x[1]}`).join(' + ')}` : ''}{s.mitad ? ' · mitad si la supera' : ''}</span>
          <div className="zmesa-fila">
            <button className="zmesa-btn is-rojo" disabled={usado || ((!s.forma || s.forma === 'uno') && !objetivo)} onClick={() => usarSalv(a)}>{!s.forma || s.forma === 'uno' ? `Contra ${objetivo?.datos?.nombre || '…'}` : 'Apuntar en el mapa'}</button>
            {usado ? <button className="zmesa-btn" onClick={() => tirarRecarga(a)}>Tirar recarga (d6){recarga[a.n] ? ` · salió ${recarga[a.n]}` : ''}</button> : recarga[a.n] ? <small>Recargada ({recarga[a.n]})</small> : null}
          </div>
          <details className="zfm-srd"><summary>Texto</summary><p>{a.t}</p></details>
        </li>
      );
    }
    if (a.k === 'lanza') {
      return (
        <li key={i} className="zfm-acc">
          <span><b>{a.n}</b>{a.dia ? <em> {a.dia}/día</em> : null} Lanza: {(a.l || []).map((x) => { const s = conjuroPorNombre(x); return <button key={x} className={`zfm-conj${!s ? ' is-sin' : ''}`} onClick={() => setAbierto(abierto === `l:${x}` ? null : `l:${x}`)}>{s ? s.name : x}</button>; })}</span>
          {(a.l || []).filter((x) => abierto === `l:${x}`).map((x) => {
            const s = conjuroPorNombre(x);
            if (!s) return <p key={x} className="zmesa-ayuda">«{x}» no está entre las cartas de conjuros.</p>;
            const u = usoConjuro(s, cdConj, atqConj, n);
            return (
              <div key={x} className="zfm-detalle">
                <p dangerouslySetInnerHTML={{ __html: textoConjuro(s, cdConj, atqConj, n) }} />
                <button className="zmesa-btn is-rojo" disabled={(u.ataque || (u.car && !u.area)) && !objetivo} onClick={() => lanzar(s, u, { fr: 'At Will', x, cd: cdConj, atq: atqConj })}>{u.area && u.car ? 'Apuntar en el mapa' : u.car ? 'Salvación del objetivo' : u.ataque ? 'Atacar' : 'Lanzar y anunciarlo'}</button>
              </div>
            );
          })}
          <details className="zfm-srd"><summary>Texto</summary><p>{a.t}</p></details>
        </li>
      );
    }
    return <li key={i} className="zfm-acc is-texto is-corto" title="Toca para leer todo" onClick={(e) => e.currentTarget.classList.toggle('is-corto')}><b>{a.n}{a.rec ? ` (Recarga ${a.rec.replace('-', '–')})` : ''}{a.dia ? ` (${a.dia}/día)` : ''}.</b> {a.t}</li>;
  };

  const legQuedan = (ficha.legUsos || 3) - (usos.leg || 0);
  return (
    <div className="zfm">
      {[['acc', 'Acciones'], ['adic', 'Acciones adicionales'], ['reac', 'Reacciones']].map(([k, t]) => ficha[k]?.length > 0 && (
        <div key={k} className="zfm-sec"><h5>{t}</h5><ul>{ficha[k].map((a, i) => accion(a, i, k))}</ul></div>
      ))}
      {ficha.leg?.length > 0 && (
        <div className="zfm-sec"><h5>Acciones legendarias <small>{legQuedan} de {ficha.legUsos || 3} esta ronda</small></h5>
          <ul>{ficha.leg.map((a, i) => (
            <li key={i} className="zfm-acc is-texto">
              <b>{a.n}.</b> {a.t}
              <button className="zmt-mini" disabled={legQuedan <= 0} onClick={() => { gastar('leg'); acc.nota(`${nombre} usa una acción legendaria: ${a.n}.`); }}>Usar</button>
            </li>
          ))}</ul>
          <button className="zmt-mini" onClick={() => setUsos((u) => ({ ...u, leg: 0 }))}>Empieza su turno: recupera los usos</button>
        </div>
      )}
      <details className="zfm-mas">
        <summary>Características, sentidos y rasgos{ficha.rasgos?.length ? ` (${ficha.rasgos.length})` : ''}</summary>
      {ficha.car && Object.keys(ficha.car).length > 0 && (
        <div className="zfm-cars">
          {['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'].map((k) => {
            const [v, sv] = ficha.car[k] || [10, 0];
            const m = Math.floor((v - 10) / 2);
            return (
              <button key={k} className="zfm-car" title={`Tirar salvación de ${NOMBRE_CAR[k]} (${firma(sv)})`}
                onClick={() => { const d = tirarDados('1d20').total; acc.nota(`${nombre}: salvación de ${NOMBRE_CAR[k]} ${d}${firma(sv)} = ${d + sv}`); }}>
                <b>{k}</b><span>{v}</span><small>{firma(m)}{sv !== m ? ` · salv ${firma(sv)}` : ''}</small>
              </button>
            );
          })}
        </div>
      )}
      <dl className="zfm-datos">
        {ficha.hab && <div><dt>Habilidades</dt><dd>{ficha.hab}</dd></div>}
        {ficha.res && <div><dt>Resistencias</dt><dd>{ficha.res}</dd></div>}
        {ficha.inm && <div><dt>Inmunidades</dt><dd>{ficha.inm}</dd></div>}
        {ficha.vul && <div><dt>Vulnerable</dt><dd>{ficha.vul}</dd></div>}
        {ficha.sent && <div><dt>Sentidos</dt><dd>{ficha.sent}</dd></div>}
        {ficha.idi && <div><dt>Idiomas</dt><dd>{ficha.idi}</dd></div>}
        {(ficha.vel || ficha.trepar || ficha.nado) ? <div><dt>Velocidad</dt><dd>{ficha.vel} pies{ficha.vuelo ? ` · vuelo ${ficha.vuelo}` : ''}{ficha.nado ? ` · nado ${ficha.nado}` : ''}{ficha.trepar ? ` · trepar ${ficha.trepar}` : ''}{ficha.excavar ? ` · excavar ${ficha.excavar}` : ''}</dd></div> : null}
        {ficha.cr != null && <div><dt>Desafío</dt><dd>VD {ficha.cr} · competencia +{ficha.pb || 2}</dd></div>}
        {ficha.equipo && <div><dt>Equipo</dt><dd>{ficha.equipo}</dd></div>}
      </dl>
      {ficha.rasgos?.length > 0 && (
        <div className="zfm-sec"><h5>Rasgos</h5>
          <ul>{ficha.rasgos.map(([nm, t], i) => <li key={i} className="zfm-acc is-texto"><b>{nm}.</b> {t}</li>)}</ul>
        </div>
      )}
      </details>
    </div>
  );
}
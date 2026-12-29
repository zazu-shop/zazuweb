// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\componentes\Dados.jsx
// Tirador de dados animado del modo mazo: d20 + golpe (con Ventaja/Desventaja), daño y crítico, y dados sueltos.
import { useEffect, useRef, useState } from 'react';

/** Pequeño d20 de línea (reemplaza al emoji de dado, que rompía la estética). */
export function IconoDado({ className = 'zd-ico' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path d="M12 2.5 20.5 7.3v9.4L12 21.5 3.5 16.7V7.3Z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 7.5 16.6 15H7.4Z M12 2.5v5 M3.5 7.3 7.4 15 M20.5 7.3 16.6 15 M7.4 15 12 21.5 16.6 15" fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" opacity=".75" />
    </svg>
  );
}

const azar = (caras) => 1 + Math.floor(Math.random() * caras);

// "2d6+3", "1d10", "+1d6", "1d4+1", "3d8 / 1d10" → { grupos: [{n, caras}], suma }
export function leerTirada(texto, permitirFijo = false) {
  const t = String(texto || '').split('/')[0].replace(/\s+/g, '').replace(/−/g, '-');
  const grupos = [];
  let suma = 0;
  const re = /([+-]?)(\d*)d(\d+)|([+-]\d+)(?![d\d])/g;
  let m;
  while ((m = re.exec(t))) {
    if (m[3]) grupos.push({ n: Number(m[2] || 1) * (m[1] === '-' ? -1 : 1), caras: Number(m[3]) });
    else if (m[4]) suma += Number(m[4]);
  }
  if (/[a-ce-zñ]/i.test(t)) return null; // texto ("dado del arma +2"): no se puede tirar
  if (permitirFijo && !grupos.length && /^[+]?\d+$/.test(t)) return { grupos: [], suma: Number(t) };
  return grupos.length ? { grupos, suma } : null; // un número fijo (p. ej. sin armas: 3) no necesita dados
}
// "+5", "d20 +5" → 5
export const leerGolpe = (texto) => { const m = String(texto || '').replace(/−/g, '-').match(/^(?:d20\s*)?([+-]\d+)$/); return m ? Number(m[1]) : null; };

// Silueta de cada dado (vista de frente): cuerpo + líneas de las caras + número
const FORMAS = {
  4: { cuerpo: '50,5 96,88 4,88', caras: 'M50,5 L50,62 M50,62 L4,88 M50,62 L96,88', ty: 74, fs: 22 },
  6: { cuerpo: '10,10 90,10 90,90 10,90', caras: 'M22,22 L78,22 L78,78 L22,78 Z', ty: 61, fs: 32 },
  8: { cuerpo: '50,3 95,50 50,97 5,50', caras: 'M50,3 L22,60 L78,60 Z M5,50 L22,60 M95,50 L78,60 M50,97 L22,60 M50,97 L78,60', ty: 53, fs: 22 },
  10: { cuerpo: '50,3 96,42 50,97 4,42', caras: 'M50,3 L27,54 L50,68 L73,54 Z M4,42 L27,54 M96,42 L73,54 M50,97 L50,68', ty: 52, fs: 20 },
  12: { cuerpo: '50,3 97,37 79,94 21,94 3,37', caras: 'M50,22 L75,40 L66,71 L34,71 L25,40 Z M50,3 L50,22 M97,37 L75,40 M79,94 L66,71 M21,94 L34,71 M3,37 L25,40', ty: 56, fs: 22 },
  20: { cuerpo: '50,4 92,27 92,73 50,96 8,73 8,27', caras: 'M50,20 L78,66 L22,66 Z M50,4 L50,20 M92,27 L78,66 M92,73 L78,66 M50,96 L78,66 M50,96 L22,66 M8,73 L22,66 M8,27 L22,66 M8,27 L50,20 M92,27 L50,20', ty: 58, fs: 26 },
};
FORMAS[100] = { ...FORMAS[10], fs: 17 };

/** Un dado dibujado con su forma real (d4, d6, d8, d10, d12, d20, d100). */
export function CaraDado({ caras = 20, n, clase = '', tono = '', etiqueta = false }) {
  const f = FORMAS[caras] || FORMAS[6];
  const txt = String(n ?? '?');
  return (
    <svg viewBox="0 0 100 100" className={`zd-dado zd-d${caras} ${tono ? `tono-${tono}` : ''} ${clase}`} aria-hidden="true">
      <polygon className="zd-cuerpo" points={f.cuerpo} />
      <path className="zd-cara" d={f.caras} />
      <text x="50" y={etiqueta && caras === 4 ? 64 : f.ty} textAnchor="middle" style={{ fontSize: txt.length > 2 ? f.fs * 0.8 : f.fs }}>{txt}</text>
      {etiqueta && <text className="zd-dado-tipo" x="50" y={caras === 4 ? 84 : caras === 20 ? 90 : caras === 6 ? 84 : 86} textAnchor="middle">d{caras === 100 ? '%' : caras}</text>}
    </svg>
  );
}
const caraD20 = (n, clase) => <CaraDado caras={20} n={n} clase={clase} />;

// Color del dado según el tipo de daño (y verde para curar)
const TONOS = { fuego: 'fuego', frío: 'frio', necrótico: 'necro', radiante: 'radiante', psíquico: 'psiquico', fuerza: 'fuerza', relámpago: 'rayo', trueno: 'trueno', veneno: 'veneno', ácido: 'acido' };
// «fuerza» es un tipo de daño, no la característica: se escribe «daño de fuerza» para que no se confunda
const ADJETIVOS = ['perforante', 'cortante', 'contundente', 'necrótico', 'radiante', 'psíquico'];
export const nombreTipo = (tipo) => {
  const t = String(tipo || '').trim();
  if (!t || /^PG/i.test(t) || /\s(o|y)\s|del arma/.test(t)) return t; // \b falla con tildes (frío)
  return ADJETIVOS.includes(t.toLowerCase()) ? `daño ${t}` : `daño de ${t}`;
};
const tonoDe = (tipo, cura) => (cura ? 'cura' : TONOS[String(tipo || '').toLowerCase()] || '');

// Una línea para la crónica del modo mesa: «Ballesta ligera: 17 para impactar (con ventaja)»
function resumenTirada(tirada, r, esCura) {
  const t = tirada.titulo || 'Tirada';
  if (r.tipo === 'golpe') {
    const vals = (r.golpes || [r]).map((g) => `${g.total}${g.nat20 ? ' (¡20 natural!)' : g.nat1 ? ' (1 natural)' : ''}`).join(', ');
    return `${t}: ${vals}${tirada.prueba ? '' : ' para impactar'}${r.ventaja && r.ventaja !== 'normal' ? ` con ${r.ventaja}` : ''}`;
  }
  if (r.tipo === 'libre') return `${t}: ${r.total} (${r.dados.join(' + ')}${r.fijo ? ` ${r.fijo > 0 ? '+' : '−'} ${Math.abs(r.fijo)}` : ''})`;
  return `${t}: ${r.total} ${esCura ? 'PG recuperados' : 'de daño'}${r.critico ? ' (crítico)' : ''}`;
}

// suerte: puntos de Afortunado que quedan · inspiracion: tiene Inspiración Heroica · tirada.mediano: repite los 1 naturales
// esperaDm: en la mesa, tras tirar el golpe la ventana espera a que el DM anuncie si impacta (se cierra sola y
// vuelve abierta en «Preparar daño» cuando lo anuncia)
export default function Dados({ tirada, onCerrar, extras = [], onAplicar = null, onResultado = null, suerte = 0, onSuerte = null, inspiracion = false, onInspiracion = null, esperaDm = false }) {
  // tirada: { titulo, tipo: 'golpe'|'dano'|'libre', golpe, dano, tipoDano, caras, veces, nombreVez }
  // Flujo: golpe → preparar (elegir extras) → daño. El daño directo también pasa por «preparar», salvo curaciones.
  const esCura = /^PG/i.test(tirada.tipoDano || '');
  const veces = tirada.veces || 1; // proyectiles o rayos: cada uno tira su propio dado
  const nombreVez = tirada.nombreVez || 'Proyectil';
  // Nada se tira al abrir: primero se prepara (ventaja, dados que suman o restan, daño, etc.) y luego se lanza
  const inicial = tirada.tipo === 'dano' ? 'preparar' : tirada.tipo;
  const [modo, setModo] = useState(inicial);
  const [critico, setCritico] = useState(!!tirada.critico); // llega en true si el DM anunció un crítico
  const [impactan, setImpactan] = useState(Math.min(veces, Math.max(1, Number(tirada.impactan) || veces))); // el DM puede anunciar cuántos impactaron
  // Tipo de daño elegido cuando el conjuro deja escoger (Orbe Cromático, Estallido Hechicero, Arma Elemental…)
  const [tipoSel, setTipoSel] = useState({}); // { base | p0 | p1 | idExtra: 'fuego' }
  const elegirTipo = (id, t) => setTipoSel((x) => ({ ...x, [id]: x[id] === t ? '' : t }));
  // Formas de usar el arma o el conjuro (una mano / dos manos, ataque extra Ligera, ileso / herido…)
  const opciones = tirada.opciones || null;
  const [opIdx, setOpIdx] = useState(0);
  const opcion = opciones ? opciones[Math.min(opIdx, opciones.length - 1)] : null;
  const danoBase = opcion ? opcion.dmg : tirada.dano;
  const armasGrandes = opcion ? !!opcion.gwf : !!tirada.gwf; // Combate con Armas Grandes: 1 y 2 cuentan como 3
  const [ventaja, setVentaja] = useState(['ventaja', 'desventaja'].includes(tirada.ventaja) ? tirada.ventaja : 'normal'); // un rasgo puede darla de entrada
  // Extras que se suman al daño: los de "al impactar" (Ataque Furtivo, Maleficio, Furia…) y dados libres
  // Las marcadas «auto» (Maleficio o Marca del Cazador contra su objetivo marcado) empiezan ya elegidas
  const [sumar, setSumar] = useState(() => extras.filter((x) => x.auto)); // [{ id, name, dmg, tipo }]
  const alternar = (x) => setSumar((l) => (l.some((y) => y.id === x.id) ? l.filter((y) => y.id !== x.id) : [...l, x]));
  const sumarDado = (caras) => setSumar((l) => [...l, { id: `libre-${Date.now()}-${caras}`, name: `+1d${caras}`, dmg: `1d${caras}`, tipo: '' }]);
  const [res, setRes] = useState(null);
  const [girando, setGirando] = useState(false);
  const [visto, setVisto] = useState('?');
  const [visto2, setVisto2] = useState('?'); // segundo d20 (Ventaja / Desventaja)
  const [tiros, setTiros] = useState([]); // dados visibles en daño y dados sueltos: [{ caras, v, tono }]
  const [dosDados, setDosDados] = useState(false);
  // Preparar el d20: dados que suman o restan (Bendición, Guía, Perdición, Inspiración…) y un número fijo
  const [modD20, setModD20] = useState(() => tirada.modD20Inicial || []); // [{ id, signo: 1|-1, caras }] (los dados que te dieron aliados vienen puestos)
  const [signoD20, setSignoD20] = useState(1);
  const fijoD20 = 0; // los bonos fijos situacionales los declara el DM
  // Dado suelto: cuántos y número fijo
  const [cantLibre, setCantLibre] = useState(1);
  const [fijoLibre, setFijoLibre] = useState(0);
  const timer = useRef(null);
  const [suerteAntes, setSuerteAntes] = useState(false); // gastar un punto de suerte para tirar con Ventaja
  const [cambio, setCambio] = useState(''); // qué cambió la tirada (Inspiración, Afortunado, Suerte del mediano)

  const tirarFuente = (fu, x2, gwf = false) => {
    const f = leerTirada(fu.dmg, true) || { grupos: [], suma: 0 };
    const tiros = [];
    const carasT = [];
    f.grupos.forEach((g) => {
      const n = Math.abs(g.n) * (x2 ? 2 : 1);
      for (let i = 0; i < n; i++) { const v = azar(g.caras); tiros.push((gwf && v < 3 ? 3 : v) * Math.sign(g.n)); carasT.push(g.caras); }
    });
    const dados = tiros.reduce((t, x) => t + x, 0);
    return { name: fu.name, tipo: fu.tipo, tiros, carasT, dados, mod: f.suma, total: dados + f.suma };
  };

  // extraR: datos que viajan con el resultado (repite: reemplaza a la tirada anterior) · mejorDe: d20 que ya salió (Afortunado después de tirar)
  const tirar = (comoCritico = false, tipoForzado, ventajaUsada = ventaja, extraR = {}, mejorDe = null) => {
    const tipo = tipoForzado || modo;
    if (tipo === 'golpe' && suerteAntes) { onSuerte?.(); setSuerteAntes(false); setCambio('Afortunado: Ventaja'); ventajaUsada = 'ventaja'; }
    setModo(tipo);
    setGirando(true);
    setDosDados(tipo === 'golpe' && ventajaUsada !== 'normal');
    let r;
    if (tipo === 'golpe') {
      // Un d20 por proyectil/rayo (Rayo Abrasador, Estallido Sobrenatural); uno solo en lo demás
      const golpes = Array.from({ length: veces }, () => {
        // Augurio (Adivinación): el d20 ya está decidido de antemano
        // Suerte del mediano: un 1 natural se vuelve a tirar (y vale el nuevo)
        const d20 = () => { const v = azar(20); if (v === 1 && tirada.mediano) { setCambio('Suerte del mediano: repitió un 1'); return azar(20); } return v; };
        if (mejorDe != null) {
          const c = d20(); const usado = Math.max(mejorDe, c);
          const extras = modD20.map((m) => ({ ...m, v: azar(m.caras) * m.signo }));
          return { dados: [mejorDe, c], usado, extras, fijo: fijoD20, total: usado + tirada.golpe + extras.reduce((t, x) => t + x.v, 0) + fijoD20, nat20: usado === 20, nat1: usado === 1 };
        }
        const a = tirada.d20Fijo != null ? tirada.d20Fijo : d20();
        const b = tirada.d20Fijo != null ? tirada.d20Fijo : d20();
        const usado = ventajaUsada === 'ventaja' ? Math.max(a, b) : ventajaUsada === 'desventaja' ? Math.min(a, b) : a;
        const extras = modD20.map((m) => ({ ...m, v: azar(m.caras) * m.signo }));
        const sumaExtras = extras.reduce((t, x) => t + x.v, 0);
        return { dados: ventajaUsada === 'normal' ? [a] : [a, b], usado, extras, fijo: fijoD20, total: usado + tirada.golpe + sumaExtras + fijoD20, nat20: usado === 20, nat1: usado === 1 };
      });
      const golpesP = golpes;
      const g0 = golpesP[0];
      r = { tipo, ventaja: mejorDe != null ? 'ventaja' : ventajaUsada, golpes: golpesP, ...g0, mod: tirada.golpe, nat20: golpesP.some((g) => g.nat20), nat1: golpesP.every((g) => g.nat1), ...extraR };
    } else if (tipo === 'libre') {
      const dadosL = Array.from({ length: cantLibre }, () => azar(tirada.caras));
      const sumaL = dadosL.reduce((t, x) => t + x, 0);
      r = { tipo, dados: dadosL, suma: sumaL, fijo: fijoLibre, total: sumaL + fijoLibre, caras: tirada.caras };
    } else {
      // Daño base (una vez por proyectil que impacta) + extras elegidos; en crítico se duplican los dados, no los fijos
      const n = veces > 1 ? impactan : 1;
      const bases = fuentesBase();
      let partes = [
        ...(tirada.partes ? bases.map((fu) => ({ ...tirarFuente(fu, comoCritico), name: tirada.titulo }))
          : Array.from({ length: n }, (_, i) => ({ ...tirarFuente(bases[0], comoCritico, armasGrandes), name: n > 1 ? `${nombreVez} ${i + 1}` : bases[0].name }))),
        ...sumar.map((fu) => tirarFuente({ ...fu, tipo: fu.tipo || tipoSel[fu.id] || '' }, comoCritico)),
      ];
      // Descarga Caótica: el tipo lo decide el primer d8
      if (tirada.tipoAzar && tirada.tipos && partes[0]?.tiros.length) {
        const t = tirada.tipos[(Math.abs(partes[0].tiros[0]) - 1) % tirada.tipos.length];
        partes = partes.map((x, i) => (i === 0 ? { ...x, tipo: t, azarTipo: `el primer d8 sacó ${Math.abs(partes[0].tiros[0])}` } : x));
      }
      const dados = partes.reduce((t, x) => t + x.dados, 0);
      const fijos = partes.reduce((t, x) => t + x.mod, 0);
      r = { tipo, partes, dados, fijos, total: Math.max(0, dados + fijos), critico: comoCritico, armasGrandes };
    }
    // Dados que se dibujan en la mesa (daño: todos, con el color de su tipo; dado suelto: uno)
    const lista = r.tipo === 'dano'
      ? r.partes.flatMap((pt) => pt.tiros.map((v, i) => ({ caras: pt.carasT[i], v: Math.abs(v), tono: tonoDe(pt.tipo, esCura) })))
      : r.tipo === 'libre' ? r.dados.map((v) => ({ caras: r.caras, v, tono: '' })) : [];
    // Animación: números al azar ~0,7 s y luego el resultado
    clearInterval(timer.current);
    const caras = tipo === 'golpe' ? 20 : tipo === 'libre' ? tirada.caras : (leerTirada(danoBase)?.grupos[0]?.caras || 6);
    const inicio = Date.now();
    timer.current = setInterval(() => {
      setVisto(azar(caras));
      setVisto2(azar(caras));
      setTiros(lista.map((t) => ({ ...t, v: azar(t.caras) })));
      if (Date.now() - inicio > 700) {
        clearInterval(timer.current);
        setGirando(false);
        setRes(r);
        setTiros(lista);
        onResultado?.(resumenTirada(tirada, r, esCura), r);
        if (r.tipo === 'golpe' && r.dados.length > 1) { setVisto(r.dados[0]); setVisto2(r.dados[1]); } else setVisto(r.tipo === 'golpe' ? r.usado : r.total);
        if (r.tipo === 'golpe' && veces > 1) setImpactan(r.golpes.filter((g) => !g.nat1).length);
        if (navigator.vibrate) navigator.vibrate(r.nat20 ? [40, 40, 80] : 30);
      }
    }, 60);
  };

  // Dados físicos: quien juega con sus propios dados escribe lo que sacó y la app suma lo de su ficha.
  // En el d20 se escribe el dado natural (con ventaja, el que vale); en el daño, el total de los dados.
  const [fisico, setFisico] = useState('');
  const anotarFisico = () => {
    const v = Math.min(999, Math.round(Number(fisico)));
    if (!Number.isFinite(v) || v < 1) return;
    clearInterval(timer.current);
    let r;
    if (modo === 'golpe') {
      const n = Math.min(20, v);
      const g = { dados: [n], usado: n, extras: [], fijo: fijoD20, total: n + (Number(tirada.golpe) || 0) + fijoD20, nat20: n === 20, nat1: n === 1 };
      r = { tipo: 'golpe', ventaja: 'normal', golpes: [g], ...g, mod: tirada.golpe, fisico: true };
      setVisto(n);
    } else if (modo === 'libre') {
      r = { tipo: 'libre', dados: [v], suma: v, fijo: 0, total: v, caras: tirada.caras, fisico: true };
      setVisto(v);
    } else {
      r = { tipo: 'dano', partes: [], dados: v, fijos: 0, total: v, critico: !!critico, fisico: true };
      setVisto(v);
    }
    setGirando(false); setDosDados(false); setTiros([]); setRes(r); setFisico('');
    onResultado?.(`${resumenTirada(tirada, r, esCura)} · con dados físicos`, r);
  };

  useEffect(() => () => clearInterval(timer.current), []);
  // Golpe tirado en la mesa: se deja ver el resultado un momento y la ventana se va hasta que el DM decide
  const esperando = esperaDm && !!tirada.dano && modo === 'golpe' && !!res && !girando && !res.nat1;
  useEffect(() => {
    if (!esperando) return undefined;
    const t = setTimeout(() => onCerrar(), 2600);
    return () => clearTimeout(t);
  }, [esperando, res]); // eslint-disable-line react-hooks/exhaustive-deps
  // Volver a preparar el d20 o el dado suelto (sin tirar)
  const volverAPreparar = (v = ventaja) => { clearInterval(timer.current); setGirando(false); setRes(null); setVisto('?'); setVisto2('?'); setTiros([]); setDosDados(v !== 'normal'); };
  const agregarModD20 = (caras) => setModD20((l) => [...l, { id: `${Date.now()}-${l.length}`, signo: signoD20, caras }]);
  const preparandoD20 = (modo === 'golpe' || modo === 'libre') && !res && !girando;
  // De dónde sale el bonificador: «Destreza +3 · Competencia +2»
  const desgloseTxt = (tirada.desglose || []).filter(([, v]) => v !== 0 || tirada.desglose.length === 1).map(([n, v]) => `${n} ${v >= 0 ? `+${v}` : v}`).join(' · ');

  const fmt = (n) => (n >= 0 ? `+${n}` : `${n}`);
  const signo = (n) => (n >= 0 ? `+ ${n}` : `− ${Math.abs(n)}`);
  const clase = girando ? 'is-rolling' : res?.nat20 ? 'is-crit' : res?.nat1 ? 'is-fail' : '';
  // Fórmula legible de una fuente de daño; en crítico se duplican solo los dados
  const formula = (dmg, x2) => {
    const f = leerTirada(dmg, true);
    if (!f) return dmg;
    const dados = f.grupos.map((g) => `${Math.abs(g.n) * (x2 ? 2 : 1)}d${g.caras}`).join(' + ');
    return `${dados}${f.suma ? ` ${signo(f.suma)}` : ''}` || String(f.suma);
  };
  function fuentesBase() {
    if (tirada.partes) return tirada.partes.map((pt, i) => ({ id: `p${i}`, name: tirada.titulo, dmg: pt.dmg, tipo: pt.tipo || tipoSel[`p${i}`] || '', tipos: pt.tipos }));
    return [{ id: 'base', name: opcion ? `${tirada.titulo} · ${opcion.label.toLowerCase()}` : tirada.titulo, dmg: danoBase, tipo: tirada.tipoDano || (tirada.tipoAzar ? '' : tipoSel.base) || '', tipos: tirada.tipos }];
  }
  const fuentesDano = [...fuentesBase(), ...sumar.map((x) => ({ ...x, tipo: x.tipo || tipoSel[x.id] || '' }))];
  // Fuentes que dejan elegir el tipo de daño (y aún no lo tienen fijo)
  const porElegir = fuentesDano.filter((fu) => fu.tipos?.length > 1 && !(fu.id === 'base' && tirada.tipoAzar) && !(fu.id.startsWith('p') && tirada.partes?.[Number(fu.id.slice(1))]?.tipo));
  const prepararDano = (x2) => { clearInterval(timer.current); setGirando(false); setCritico(!!x2); setRes(null); setModo('preparar'); };
  const titulo = modo === 'golpe' ? (tirada.prueba || 'Tirada de ataque') : modo === 'libre' ? `d${tirada.caras}` : modo === 'preparar' ? (esCura ? 'Preparar curación' : critico ? 'Preparar daño crítico' : 'Preparar daño')
    : esCura ? (tirada.tipoDano === 'PG temporales' ? 'PG temporales' : 'Curación') : res?.critico ? 'Daño crítico' : 'Daño';

  return (
    <div className="zd-back" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <section className={`zd-panel ${esCura ? 'is-cura' : ''}`} role="dialog" aria-label={`Tirada: ${tirada.titulo}`}>
        <p className="eyebrow">{titulo}</p>
        <h2>{tirada.titulo}</h2>
        {modo === 'preparar' ? (
          <div className="zd-receta" aria-live="polite">
            {fuentesDano.map((fu) => (
              <p key={fu.id}>
                <span>{fu.id === 'base' ? (veces > 1 ? `${impactan} × ${nombreVez.toLowerCase()}` : opcion ? opcion.label : 'Base') : fu.id.startsWith('p') ? `Parte ${Number(fu.id.slice(1)) + 1}` : fu.name}{fu.tipo ? <em className="zd-tipo">{nombreTipo(fu.tipo)}</em> : fu.tipos?.length > 1 ? <em className="zd-tipo zd-tipo-falta">{fu.id === 'base' && tirada.tipoAzar ? 'tipo al azar' : 'elige el tipo'}</em> : null}</span>
                <b>{fu.id === 'base' && veces > 1 ? `${impactan} × (${formula(fu.dmg, critico)})` : formula(fu.dmg, critico)}</b>
              </p>
            ))}
            {armasGrandes && <p className="zd-receta-nota">Armas Grandes: los 1 y 2 de los dados del arma cuentan como 3.</p>}
            {opcion?.nota && <p className="zd-receta-nota">{opcion.label}: {opcion.nota}.</p>}
            {tirada.tipoAzar && <p className="zd-receta-nota">El tipo de daño lo decide el primer d8: {tirada.tipos.map((t, i) => `${i + 1} ${t}`).join(' · ')}.</p>}
            {critico && <p className="zd-receta-nota">Crítico: se duplican todos los dados del ataque, también los extras; los números fijos se suman una sola vez.</p>}
          </div>
        ) : (
          <div className="zd-mesa">
            {modo === 'golpe' && dosDados ? (
              // Ventaja / Desventaja: dos d20; el que vale queda iluminado y el otro se apaga
              (() => {
                const elegido = !girando && res?.dados?.length > 1 ? (res.ventaja === 'ventaja' ? (res.dados[0] >= res.dados[1] ? 0 : 1) : (res.dados[0] <= res.dados[1] ? 0 : 1)) : -1;
                const cl = (i) => (girando ? 'is-rolling' : i === elegido ? `${clase} is-elegido` : 'is-descartado');
                return (
                  <div className="zd-par">
                    {caraD20(visto, cl(0))}
                    {caraD20(visto2, cl(1))}
                    {!girando && res && <p className="zd-par-nota">{res.ventaja === 'ventaja' ? 'Ventaja: vale el mayor' : 'Desventaja: vale el menor'}</p>}
                  </div>
                );
              })()
            ) : modo === 'golpe' ? caraD20(visto, clase) : tiros.length ? (
              // Cada dado con su forma; muchos dados se hacen más pequeños para caber
              <div className={`zd-bandeja ${tiros.length === 1 ? 'is-uno' : tiros.length <= 4 ? 'is-pocos' : tiros.length <= 10 ? 'is-varios' : 'is-muchos'}`}>
                {tiros.slice(0, 24).map((t, i) => (
                  <CaraDado key={i} caras={t.caras} n={t.v} tono={t.tono} etiqueta={tiros.length > 1}
                    clase={`${girando ? 'is-rolling' : ''} ${!girando && t.v === t.caras ? 'is-max' : ''} ${!girando && t.v === 1 && t.caras > 1 ? 'is-min' : ''}`} />
                ))}
                {tiros.length > 24 && <span className="zd-bandeja-mas">+{tiros.length - 24}</span>}
              </div>
            ) : (
              <div className={`zd-dado-num ${clase}`}><span>{visto}</span></div>
            )}
          </div>
        )}
        {res && !girando && modo !== 'preparar' && (
          <div className="zd-detalle" aria-live="polite">
            {res.tipo === 'golpe' && res.golpes.length === 1 && (
              <>
                <p className="zd-total"><b>{res.total}</b> {tirada.prueba ? 'en total' : 'para impactar'}</p>
                <p className="zd-cuenta">
                  d20 {res.dados.length > 1 ? `(${res.dados.join(' y ')}: ${res.ventaja === 'ventaja' ? 'Ventaja, el mayor' : 'Desventaja, el menor'}) ` : ''}{res.usado} {fmt(res.mod)}
                  {res.golpes[0].extras.map((x) => <span key={x.id} className="zd-fijo"> {x.signo > 0 ? '+' : '−'} 1d{x.caras} ({Math.abs(x.v)})</span>)}
                  {res.golpes[0].fijo ? <span className="zd-fijo"> {signo(res.golpes[0].fijo)}</span> : null}
                </p>
                {desgloseTxt && <p className="zd-desglose">{fmt(res.mod)} = {desgloseTxt}</p>}
                {!tirada.prueba && res.nat20 && <p className="zd-crit">¡20 natural! Impacto crítico: los dados de daño se duplican.</p>}
                {!tirada.prueba && res.nat1 && <p className="zd-pifia">1 natural: fallas sin importar el total.</p>}
                {tirada.prueba && (res.nat20 || res.nat1) && <p className="zd-cuenta">{res.nat20 ? '20' : '1'} natural: en pruebas y salvaciones cuenta solo el total (no es éxito ni fallo automático).</p>}
              </>
            )}
            {res.tipo === 'golpe' && res.golpes.length > 1 && (
              <>
                <p className="zd-cuenta">Un ataque por {nombreVez.toLowerCase()}; compáralos con la CA de cada objetivo:</p>
                {res.golpes.map((g, i) => (
                  <p key={i} className={`zd-cuenta zd-golpe-n ${g.nat20 ? 'is-crit' : g.nat1 ? 'is-fail' : ''}`}>
                    <span className="zd-parte">{nombreVez} {i + 1}:</span> <b>{g.total}</b> = d20 {g.usado} {fmt(res.mod)}{g.extras.map((x) => ` ${x.signo > 0 ? '+' : '−'} ${Math.abs(x.v)}`).join('')}{g.fijo ? ` ${signo(g.fijo)}` : ''}{g.nat20 ? ' · ¡crítico!' : g.nat1 ? ' · falla' : ''}
                  </p>
                ))}
              </>
            )}
            {res.tipo === 'dano' && (
              <>
                <p className="zd-total"><b>{res.total}</b> {esCura ? tirada.tipoDano : res.partes.length > 1 ? 'de daño en total' : res.partes[0]?.tipo ? `de ${nombreTipo(res.partes[0].tipo)}` : 'de daño'}</p>
                {res.armasGrandes && <p className="zd-cuenta zd-nota-gwf">Armas Grandes: los 1 y 2 del arma ya cuentan como 3.</p>}
                {res.fijos !== 0 && <p className="zd-suma"><span>dados <b>{res.dados}</b></span><span>{res.fijos > 0 ? '+' : '−'} fijo <b>{Math.abs(res.fijos)}</b></span><span>= <b>{res.total}</b></span></p>}
                {res.partes.map((pt, i) => (
                  <p key={i} className="zd-cuenta">
                    <span className="zd-parte">{pt.name}{pt.tipo && !esCura ? ` (${nombreTipo(pt.tipo)})` : ''}:</span> <b>{pt.total}</b>{pt.azarTipo ? <small className="zd-azar"> · {pt.azarTipo}: {pt.tipo}</small> : null}
                    {pt.tiros.length ? <> = <span className="zd-tiros">{pt.tiros.length > 1 ? `[${pt.tiros.join('+')}] ${pt.dados}` : pt.dados}</span>{pt.mod ? <span className="zd-fijo"> {signo(pt.mod)}</span> : ''}</> : ''}
                  </p>
                ))}
              </>
            )}
            {res.tipo === 'libre' && (
              <>
                <p className="zd-total"><b>{res.total}</b> {res.dados.length > 1 || res.fijo ? 'en total' : `en el d${res.caras}`}</p>
                {(res.dados.length > 1 || res.fijo !== 0) && <p className="zd-cuenta">{res.dados.length}d{res.caras} [{res.dados.join(' + ')}] {res.suma}{res.fijo ? ` ${signo(res.fijo)}` : ''}</p>}
              </>
            )}
          </div>
        )}
        {preparandoD20 && modo === 'golpe' && (
          <div className="zd-prep">
            {desgloseTxt && <p className="zd-desglose">Tu bonificador <b>{fmt(tirada.golpe)}</b> = {desgloseTxt}</p>}
            <p className="zd-prep-tit">Dados que suman o restan al d20 <small>(Bendición, Guía, Inspiración Bárdica, Perdición…)</small></p>
            <div className="zd-prep-fila">
              <div className="zd-signo" role="group" aria-label="Sumar o restar">
                <button className={signoD20 > 0 ? 'is-on' : ''} onClick={() => setSignoD20(1)}>+ suma</button>
                <button className={signoD20 < 0 ? 'is-on is-resta' : ''} onClick={() => setSignoD20(-1)}>− resta</button>
              </div>
              {[4, 6, 8, 10, 12].map((c) => <button key={c} className="zd-prep-dado" onClick={() => agregarModD20(c)}>d{c}</button>)}
            </div>
            {modD20.length > 0 && (
              <div className="zd-prep-tags">
                {modD20.map((m) => (
                  <button key={m.id} className={`zd-prep-tag ${m.signo < 0 ? 'is-resta' : ''}`} onClick={() => setModD20((l) => l.filter((x) => x.id !== m.id))} title="Quitar">
                    {m.signo > 0 ? '+' : '−'} 1d{m.caras} <span aria-hidden="true">×</span>
                  </button>
                ))}
              </div>
            )}
            <p className="zd-prep-res">Vas a tirar: <b>{ventaja === 'normal' ? '1d20' : `2d20 (${ventaja === 'ventaja' ? 'Ventaja' : 'Desventaja'})`} {fmt(tirada.golpe)}{modD20.map((m) => ` ${m.signo > 0 ? '+' : '−'} 1d${m.caras}`).join('')}{fijoD20 ? ` ${signo(fijoD20)}` : ''}</b></p>
          </div>
        )}
        {preparandoD20 && modo === 'libre' && (
          <div className="zd-prep">
            <div className="zd-prep-fila">
              <span className="zd-prep-lbl">Cuántos d{tirada.caras}</span>
              <button className="zd-prep-mm" onClick={() => setCantLibre((n) => Math.max(1, n - 1))} aria-label="Uno menos">−</button>
              <b className="zd-prep-num">{cantLibre}</b>
              <button className="zd-prep-mm" onClick={() => setCantLibre((n) => Math.min(20, n + 1))} aria-label="Uno más">+</button>
            </div>
            <div className="zd-prep-fila">
              <span className="zd-prep-lbl">Sumar al total</span>
              <button className="zd-prep-mm" onClick={() => setFijoLibre((n) => n - 1)} aria-label="Restar 1">−</button>
              <b className="zd-prep-num">{fijoLibre >= 0 ? `+${fijoLibre}` : fijoLibre}</b>
              <button className="zd-prep-mm" onClick={() => setFijoLibre((n) => n + 1)} aria-label="Sumar 1">+</button>
            </div>
            <p className="zd-prep-res">Vas a tirar: <b>{cantLibre}d{tirada.caras}{fijoLibre ? ` ${signo(fijoLibre)}` : ''}</b></p>
          </div>
        )}
        <div className="zd-acciones">
          {modo === 'golpe' && tirada.notasVentaja?.length > 0 && <p className="zd-notas-vent">{tirada.notasVentaja.join(' · ')}</p>}
          {modo === 'golpe' && suerte > 0 && !res && (
            <button className={`zd-critico ${suerteAntes ? 'is-on' : ''}`} onClick={() => setSuerteAntes((v) => !v)}>
              <span>{suerteAntes ? '✓' : ''}</span> Afortunado: tirar con Ventaja <small>(gasta 1 de {suerte} puntos)</small>
            </button>
          )}
          {modo === 'golpe' && res && cambio && <p className="zd-notas-vent">{cambio}</p>}
          {modo === 'golpe' && res && !girando && veces === 1 && (inspiracion || suerte > 0) && (
            <div className="zd-cambiar" role="group" aria-label="Cambiar la tirada">
              {inspiracion && <button className="zd-btn" onClick={() => { onInspiracion?.(); setCambio('Inspiración Heroica: tirada repetida'); tirar(false, 'golpe', res.ventaja, { repite: true }); }}><span>Inspiración Heroica</span><b>Repetir el d20</b></button>}
              {suerte > 0 && <button className="zd-btn" onClick={() => { onSuerte?.(); setCambio(`Afortunado: otro d20 (quedan ${suerte - 1})`); tirar(false, 'golpe', 'normal', { repite: true }, res.usado); }}><span>Afortunado ({suerte})</span><b>Otro d20, el mayor</b></button>}
            </div>
          )}
          {modo === 'golpe' && (
            <div className="zd-ventaja" role="group" aria-label="Ventaja">
              {[['desventaja', 'Desventaja'], ['normal', 'Normal'], ['ventaja', 'Ventaja']].map(([k, l]) => (
                <button key={k} className={ventaja === k ? 'is-on' : ''} disabled={girando} onClick={() => { setVentaja(k); volverAPreparar(k); }}>{l}</button>
              ))}
            </div>
          )}
          {modo === 'preparar' && (
            <div className="zd-extras">
              {opciones && (
                <div className="zd-opciones" role="radiogroup" aria-label="Cómo lo usas">
                  <p>¿Cómo lo usas?</p>
                  <div className="zd-opciones-fila">
                    {opciones.map((o, i) => (
                      <button key={o.label} role="radio" aria-checked={opIdx === i} className={opIdx === i ? 'is-on' : ''} onClick={() => setOpIdx(i)}>
                        <span>{o.label}</span><b>{formula(o.dmg, critico)}</b>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {veces > 1 && (
                <div className="zd-impactan">
                  <span>{nombreVez}s que impactan</span>
                  <button onClick={() => setImpactan((n) => Math.max(1, n - 1))} aria-label="Uno menos">−</button>
                  <b>{impactan}</b>
                  <button onClick={() => setImpactan((n) => Math.min(veces + 9, n + 1))} aria-label="Uno más">+</button>
                </div>
              )}
              {porElegir.map((fu) => (
                <div key={fu.id} className="zd-opciones">
                  <p>Tipo de daño{fu.id === 'base' ? '' : fu.id.startsWith('p') ? ` · parte ${Number(fu.id.slice(1)) + 1}` : ` · ${fu.name}`}</p>
                  <div className="zd-tipos">
                    {fu.tipos.map((t) => (
                      <button key={t} className={`zd-tipo-btn tono-${({ 'frío': 'frio', 'necrótico': 'necro', 'psíquico': 'psiquico', 'relámpago': 'rayo', 'ácido': 'acido' })[t] || t} ${(tipoSel[fu.id] || '') === t ? 'is-on' : ''}`} onClick={() => elegirTipo(fu.id, t)}>{t}</button>
                    ))}
                  </div>
                </div>
              ))}
              <button className={`zd-critico ${critico ? 'is-on' : ''}`} onClick={() => setCritico((v) => !v)}>
                <span>{critico ? '✓' : ''}</span> Impacto crítico <small>(dados ×2)</small>
              </button>
              <p>Sumar al daño</p>
              <div className="zd-chips">
                {extras.map((x) => (
                  <button key={x.id} className={sumar.some((y) => y.id === x.id) ? 'is-on' : ''} onClick={() => alternar(x)}>
                    {x.name} <b>{x.dmg}</b>{x.tipo ? <em className="zd-tipo">{nombreTipo(x.tipo)}</em> : null}
                  </button>
                ))}
                {[4, 6, 8, 10, 12].map((c) => <button key={c} className="zd-libre" onClick={() => sumarDado(c)}>+d{c}</button>)}
              </div>
              {sumar.filter((x) => x.id.startsWith('libre-')).length > 0 && (
                <p className="zd-sumados">Dados libres: {sumar.filter((x) => x.id.startsWith('libre-')).map((x) => x.dmg).join(' + ')}{' '}
                  <button className="zd-quitar" onClick={() => setSumar((l) => l.filter((x) => !x.id.startsWith('libre-')))}>quitar</button></p>
              )}
            </div>
          )}
          <div className="zd-botones">
            {esperando && (
              <div className="zd-espera" role="status">
                <b>Esperando al DM</b>
                <span>{veces > 1 ? `Le llegaron tus ${veces} golpes. Cuando anuncie cuántos impactan` : `Le llegó tu ${res.total}${res.nat20 ? ' (20 natural)' : ''}. Cuando anuncie que impacta`}, esta ventana se abre sola para preparar el daño.</span>
                <button className="zd-espera-ya" onClick={() => prepararDano(res.nat20)}>El DM ya lo dijo: preparar daño</button>
              </div>
            )}
            {!esperaDm && tirada.dano && modo === 'golpe' && res && !girando && !res.nat1 && (
              <button className="zd-btn zd-btn-main" onClick={() => prepararDano(res.nat20)}>
                <span><IconoDado /> {res.nat20 ? '¡crítico!' : 'impacta'}</span><b>Preparar daño</b>
              </button>
            )}
            {modo === 'preparar' && (
              <button className="zd-btn zd-btn-main" onClick={() => tirar(critico, 'dano')}>
                <span><IconoDado /> {critico ? 'crítico · dados ×2' : `${fuentesDano.length} ${fuentesDano.length === 1 ? 'fuente' : 'fuentes'}`}</span><b>{esCura ? 'Tirar curación' : critico ? 'Tirar daño crítico' : 'Tirar daño'}</b>
              </button>
            )}
            {modo === 'dano' && !girando && (
              <button className="zd-btn zd-btn-main" onClick={() => tirar(res?.critico, 'dano')}><span><IconoDado /> {esCura ? 'curación' : res?.critico ? 'crítico · dados ×2' : 'daño'}</span><b>Tirar de nuevo</b></button>
            )}
            {preparandoD20 && (
              <button className="zd-btn zd-btn-main" onClick={() => tirar(false, modo)}>
                <span><IconoDado /> {modo === 'golpe' ? (ventaja === 'normal' ? 'd20' : `2d20 · ${ventaja}`) : `${cantLibre}d${tirada.caras}`}</span>
                <b>{modo === 'golpe' ? (tirada.prueba ? 'Tirar d20' : veces > 1 ? `Tirar ${veces} ataques` : 'Tirar ataque') : 'Tirar'}</b>
              </button>
            )}
            {(modo === 'golpe' || modo === 'libre') && res && (
              <>
                <button className="zd-btn" disabled={girando} onClick={() => tirar(false, modo)}><span><IconoDado /> igual que antes</span><b>Tirar otra vez</b></button>
                <button className="zd-btn" disabled={girando} onClick={() => volverAPreparar()}><span>ventaja, dados, fijo</span><b>Cambiar tirada</b></button>
              </>
            )}
            {modo === 'dano' && esCura && res && !girando && onAplicar && (
              <button className="zd-btn zd-btn-main" onClick={() => { onAplicar(res.total, tirada.tipoDano); onCerrar(); }}>
                <span>{tirada.tipoDano === 'PG temporales' ? 'no se suman: quedan los más altos' : 'si te lo lanzas a ti'}</span><b>{tirada.tipoDano === 'PG temporales' ? `Ponerme ${res.total} temporales` : `Curarme ${res.total}`}</b>
              </button>
            )}
            {modo === 'dano' && !esCura && !girando && (
              <button className="zd-btn" onClick={() => prepararDano(res?.critico)}><span>extras</span><b>Cambiar extras</b></button>
            )}
            {/* En la mesa, un ataque nuevo se declara de nuevo (objetivo y aviso al DM): aquí no se ofrece */}
            {(modo === 'dano' || modo === 'preparar') && tirada.golpe != null && !tirada.mesaAtaque && (
              <button className="zd-btn" onClick={() => { setCritico(false); setModo('golpe'); volverAPreparar(); }}><span><IconoDado /> golpe</span><b>Nuevo ataque</b></button>
            )}
            {(preparandoD20 || modo === 'preparar') && (
              <form className="zd-fisico" onSubmit={(e) => { e.preventDefault(); anotarFisico(); }}>
                <label>
                  <span>{modo === 'golpe' ? 'Tiré con mis dados: el d20 salió' : 'Tiré con mis dados: en total'}</span>
                  <input type="number" inputMode="numeric" min="1" max={modo === 'golpe' ? 20 : 999} value={fisico} onChange={(e) => setFisico(e.target.value)} aria-label={modo === 'golpe' ? 'Lo que salió en el d20' : 'Total de los dados'} />
                </label>
                <button type="submit" className="zd-btn" disabled={!fisico}><span>{modo === 'golpe' ? `se suma ${tirada.golpe >= 0 ? '+' : ''}${tirada.golpe ?? 0}` : 'sin sumar nada'}</span><b>Anotar</b></button>
              </form>
            )}
            <button className="zd-btn zd-btn-ghost" onClick={onCerrar}><span>mesa</span><b>Cerrar</b></button>
          </div>
        </div>
      </section>
    </div>
  );
}
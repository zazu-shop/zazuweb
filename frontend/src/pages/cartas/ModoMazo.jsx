// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\ModoMazo.jsx
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Carta, { Brillo, SELLO_CLASE } from './Carta';
import { alcanceDe } from './dnd/dndAlcance';
import PrepararConjuros from './PrepararConjuros';
import Dados, { CaraDado, IconoDado, leerTirada, leerGolpe } from './Dados';
import { estadosDisponibles, efectosActivos, sumarADano, usaFuerza, tinteEstado } from './dnd/estadosMazo';
import SaberArcano, { daSaber } from './SaberArcano';
import Sigil from '../../components/Sigil';

// Modo mazo (pensado para el celular en plena partida):
//  · "Personaje": resumen grande con PG, CA, espacios de conjuro, usos y descansos.
//  · "Cartas": una carta por pantalla; búsqueda y filtros en un panel lateral.

const TIPOS = [
  { key: 'all', label: 'Todas' },
  { key: 'hero', label: 'Héroe', kinds: ['hero'] },
  { key: 'cantrip', label: 'Trucos', test: (c) => c.theme === 'cantrip' },
  { key: 'spell', label: 'Conjuros', test: (c) => c.theme === 'spell' },
  { key: 'granted', label: 'Conjuros de dotes', test: (c) => c.kind === 'spell' && !!c.via },
  { key: 'species', label: 'Especie', kinds: ['species'] },
  { key: 'class', label: 'Clase y subclase', kinds: ['class', 'subclass'] },
  { key: 'weapon', label: 'Armas', kinds: ['weapon'] },
  { key: 'custom', label: 'Dotes y extras', kinds: ['custom', 'feat', 'background', 'liga'] },
];
// Multiclase: un filtro por cada clase que aparece en las cartas

const ACCIONES = [
  { key: 'all', label: 'Cualquier uso' },
  { key: 'A', label: 'Acción', test: (c) => /^1A$/i.test(c.cost) },
  { key: 'BA', label: 'Acción adicional', test: (c) => /^BA$/i.test(c.cost) },
  { key: 'R', label: 'Reacción', test: (c) => /^1R$/i.test(c.cost) },
  { key: 'P', label: 'Pasiva', test: (c) => /pasiva/i.test(c.cost) },
  { key: 'rit', label: 'Ritual', test: (c) => /ritual/i.test(c.costSub || '') || c.ritual },
];

const sinTildes = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const textoPlano = (html) => String(html || '').replace(/<[^>]+>/g, ' ');

// Estado de partida (PG, CA, espacios, usos): se guarda en este navegador, aparte del personaje,
// para que marcar un espacio no cuente como "cambio sin guardar".
const ESTADO_KEY = 'zazu_cartas_estado_v1';
// Conjuros que, lanzados sobre ti, cambian tu CA o tus PG temporales (se aplican solos al lanzarlos)
const PROPIOS = {
  escudo: { ca: 5, dur: 'hasta el inicio de tu próximo turno' },
  'escudo-fe': { ca: 2, dur: 'concentración · 10 min', conc: true },
  acelerar: { ca: 2, dur: 'concentración · 1 min', conc: true },
  'armadura-mago': { ca: 'mago', dur: '8 horas · sin armadura' },
  'piel-corteza': { ca: 'corteza', dur: '1 hora · tu CA no baja de 17' },
  'armadura-agathys': { temp: (nivel) => 5 * nivel, dur: '1 hora' },
};
const estadoVacio = () => ({ hp: null, temp: 0, tempDe: '', acMod: 0, buffs: [], activos: [], used: {}, pactUsed: 0, uses: {} });
function leerEstado(charId) {
  try { return { ...estadoVacio(), ...(JSON.parse(localStorage.getItem(ESTADO_KEY)) || {})[charId] }; } catch { return estadoVacio(); }
}
function guardarEstado(charId, estado) {
  try {
    const todo = JSON.parse(localStorage.getItem(ESTADO_KEY)) || {};
    todo[charId] = estado;
    localStorage.setItem(ESTADO_KEY, JSON.stringify(todo));
  } catch { /* sin almacenamiento: dura mientras la página esté abierta */ }
}

const RESERVA_ACCION = 0; // los botones flotan sobre la carta: no se reserva espacio
const CARD_W = 240;
const CARD_H = 336;
const fmt = (n) => (n >= 0 ? `+${n}` : `${n}`);

/** Parte la etiqueta del botón flotante en «línea chica» + «línea grande», como los botones de golpe/daño. */
function textoFab(op) {
  const L = op.label || '';
  let m = L.match(/^Lanzar · (.+)$/); if (m) return { chico: m[1], grande: 'Lanzar' };
  m = L.match(/^Usar gratis \((.+)\)$/); if (m) return { chico: `gratis · ${m[1]}`, grande: 'Lanzar' };
  m = L.match(/^Uso gratis gastado · (.+)$/); if (m) return { chico: 'gratis ya usado', grande: m[1] };
  return { chico: 'no disponible', grande: L };
}

export default function ModoMazo({ liga = null, cards, artFor, completaFor = () => null, startKey, onClose, title, charId, stats, preparar, onPreparar }) {
  const [view, setView] = useState(startKey ? 'cards' : 'home');
  const [drawer, setDrawer] = useState(false);
  const [girada, setGirada] = useState(null);
  const [verPreparar, setVerPreparar] = useState(false); // panel para cambiar los conjuros preparados
  const [hojaPreparar, setHojaPreparar] = useState(false); // ventana que aparece tras el Descanso largo
  const [saber, setSaber] = useState(null);
  const [siempreAbierto, setSiempreAbierto] = useState(false); // panel de Saber arcano abierto (nombre de lo que lo abrió)
  const [tirada, setTirada] = useState(null); // dados animados en pantalla // carta mostrando el reverso (cuadrícula)
  const [q, setQ] = useState('');
  const [tipo, setTipo] = useState('all');
  const [accion, setAccion] = useState('all');
  const [index, setIndex] = useState(0);
  const [scale, setScale] = useState(1);
  // Vista de cartas: una a una (deslizando) o en grilla; se recuerda en este navegador
  const [grilla, setGrillaRaw] = useState(() => { try { return localStorage.getItem('zazu_mazo_grilla') === '1'; } catch { return false; } });
  const setGrilla = (v) => { setGrillaRaw(v); try { localStorage.setItem('zazu_mazo_grilla', v ? '1' : '0'); } catch { /* sin almacenamiento */ } };
  const gridRef = useRef(null);
  const [grid, setGrid] = useState({ g: 0.6, cols: 2 });
  const [estado, setEstado] = useState(() => leerEstado(charId));
  const [hpAmount, setHpAmount] = useState('1');
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const pendingKey = useRef(startKey || null);

  useEffect(() => { guardarEstado(charId, estado); }, [charId, estado]);

  // Bloquea el desplazamiento de la página de atrás mientras el modo mazo está abierto
  useEffect(() => {
    const html = document.documentElement;
    // (el body ya lo bloquea el efecto del teclado; aquí solo el <html>, y al cerrar se libera sí o sí)
    html.style.overflow = 'hidden';
    return () => { html.style.overflow = ''; };
  }, []);

  const hpMax = stats?.hpMax || 0;
  const hp = Math.min(hpMax, estado.hp == null ? hpMax : estado.hp);
  // Efectos de conjuros sobre ti: los de concentración valen mientras sigas concentrado en ellos
  const buffs = (estado.buffs || []).filter((b) => !b.conc || estado.conc?.key === b.key);
  // Estados activos (Furia, Esquivar, Arma Sagrada…): sus efectos se suman a la CA, salvaciones y tiradas
  const datosEstado = { mods: stats?.mods || {}, rageDmg: stats?.rageDmg || 0, nivelDruida: stats?.nivelDruida || 0 };
  const disponibles = useMemo(() => estadosDisponibles(cards), [cards]);
  const activos = (estado.activos || []).filter((a) => disponibles.some((x) => x.id === a.id));
  const ef = efectosActivos(activos, datosEstado);
  const acSinBuffs = (stats?.ac || 10) + (estado.acMod || 0) + ef.ca;
  const caDe = (b, previa) => (b.ca === 'mago' ? stats?.acMagoDelta || 0 : b.ca === 'corteza' ? Math.max(0, 17 - previa) : Number(b.ca) || 0);
  const buffsCA = buffs.filter((b) => b.ca).reduce((l, b) => { const previa = acSinBuffs + l.reduce((t, x) => t + x.n, 0); return [...l, { ...b, n: caDe(b, previa) }]; }, []);
  const ac = acSinBuffs + buffsCA.reduce((t, b) => t + b.n, 0);
  const slots = stats?.slots || [];
  const pact = stats?.pact || null;
  const set = (patch) => setEstado((e) => ({ ...e, ...(typeof patch === 'function' ? patch(e) : patch) }));

  // ---------- Vida, temporales y CA
  const cantidad = () => Math.max(1, Math.floor(Number(hpAmount) || 1));
  const danar = () => set((e) => {
    const n = cantidad();
    const actual = Math.min(hpMax, e.hp == null ? hpMax : e.hp);
    const absorbido = Math.min(e.temp || 0, n); // el daño se lleva primero los PG temporales
    const hpNuevo = Math.max(0, actual - (n - absorbido));
    const patch = { temp: (e.temp || 0) - absorbido, hp: hpNuevo };
    // Concentración: a 0 PG se pierde; si no, cualquier daño pide una salvación de CON (CD 10 o la mitad, máx. 30)
    if (e.conc && hpNuevo === 0) Object.assign(patch, { conc: null, concDano: null, concAviso: `${e.conc.name} terminó: quedaste a 0 PG.` });
    else if (e.conc) patch.concDano = { dano: n, cd: Math.min(30, Math.max(10, Math.floor(n / 2))) };
    return patch;
  });
  const curar = () => set((e) => ({ hp: Math.min(hpMax, Math.min(hpMax, e.hp == null ? hpMax : e.hp) + cantidad()) }));
  const sumarTemp = (n) => set((e) => ({ temp: Math.max(0, (e.temp || 0) + n), ...((e.temp || 0) + n <= 0 ? { tempDe: '' } : {}) }));
  // PG temporales de un conjuro o rasgo: no se suman, te quedas con los más altos
  const ponerTemp = (n, de) => set((e) => (n > (e.temp || 0) ? { temp: n, tempDe: de } : {}));
  const quitarBuff = (key) => set((e) => ({ buffs: (e.buffs || []).filter((b) => b.key !== key) }));
  const sumarCA = (n) => set((e) => ({ acMod: (e.acMod || 0) + n }));
  const [avisoEstado, setAvisoEstado] = useState('');
  // Panel «Efectos activos»: plegable; se abre solo cuando se suma un efecto nuevo
  const nEfectos = activos.length + buffs.length + (estado.conc ? 1 : 0);
  const [efAbierto, setEfAbierto] = useState(nEfectos > 0);
  const nPrevio = useRef(nEfectos);
  useEffect(() => { if (nEfectos > nPrevio.current) setEfAbierto(true); nPrevio.current = nEfectos; }, [nEfectos]);
  const activar = (def) => {
    if (activos.some((a) => a.id === def.id)) return;
    const card = def.card;
    if (def.gastaUso && card?.uses && quedan(card) <= 0) { setAvisoEstado(`No te quedan usos de ${def.nombre}: se recuperan con el descanso.`); return; }
    if (def.gastaUso && card?.uses) sumarUso(card, 1);
    const f = def.efectos(datosEstado) || {};
    set((e) => ({
      activos: [...(e.activos || []).filter((a) => a.id !== def.id), { id: def.id, key: card?.key || '', desde: Date.now() }],
      // Furia (y parecidos): sueltas la Concentración al entrar
      ...(def.sinConjuros && e.conc ? { conc: null, concDano: null, concAviso: `${e.conc.name} terminó: entraste en ${def.nombre}.` } : {}),
    }));
    if (f.temp) ponerTemp(f.temp, def.nombre);
    setAvisoEstado('');
    if (navigator.vibrate) navigator.vibrate(def.id === 'furia' ? [40, 30, 80] : 30);
  };
  const terminar = (id) => set((e) => ({ activos: (e.activos || []).filter((a) => a.id !== id) }));

  // ---------- Espacios de conjuro
  const tocarEspacio = (nivel, i) => set((e) => {
    const usados = e.used?.[nivel] || 0;
    return { used: { ...e.used, [nivel]: i < usados ? i : i + 1 } };
  });
  const tocarPacto = (i) => set((e) => ({ pactUsed: i < (e.pactUsed || 0) ? i : i + 1 }));

  // ---------- Usos limitados de cada carta
  // Multiclase: un filtro por clase (las cartas de clase, subclase y conjuros llevan c.clase)
  const tiposTodos = useMemo(() => {
    const ids = [...new Set(cards.map((c) => c.clase).filter(Boolean))];
    return ids.length > 1 ? [...TIPOS, ...ids.map((id) => ({ key: `clase_${id}`, label: `Clase: ${SELLO_CLASE[id]?.[2] || id}`, test: (c) => c.clase === id }))] : TIPOS;
  }, [cards]);
  const [utilAbierto, setUtilAbiertoRaw] = useState(() => { try { return localStorage.getItem('zazu_mazo_util') === '1'; } catch { return false; } });
  const setUtilAbierto = (v) => { setUtilAbiertoRaw(v); try { localStorage.setItem('zazu_mazo_util', v ? '1' : '0'); } catch { /* sin almacenamiento */ } };
  const usados = (c) => Math.min(c.uses?.n || 0, estado.uses?.[c.key] || 0);
  const quedan = (c) => (c.uses?.n || 0) - usados(c);
  const tocarUso = (c, i) => set((e) => {
    const u = Math.min(c.uses.n, e.uses?.[c.key] || 0);
    return { uses: { ...e.uses, [c.key]: i < u ? i : i + 1 } };
  });
  const sumarUso = (c, delta) => set((e) => ({ uses: { ...e.uses, [c.key]: Math.max(0, Math.min(c.uses.n, (e.uses?.[c.key] || 0) + delta)) } }));

  // Los usos «por temporada» (Liga) no vuelven con el descanso largo
  const descansoLargo = () => set((e) => ({ hp: null, temp: 0, tempDe: '', acMod: 0, buffs: [], activos: [], used: {}, pactUsed: 0, conc: null, concDano: null,
    uses: Object.fromEntries(Object.entries(e.uses || {}).filter(([k]) => cards.find((c) => c.key === k)?.uses?.rest === 'T')) }));
  const descansoCorto = () => set((e) => {
    const uses = { ...e.uses };
    // Un descanso corto dura 1 hora: termina los conjuros de concentración de hasta 1 h
    const conc = e.conc && e.conc.rondas - e.conc.ronda >= 600 ? { ...e.conc, ronda: e.conc.ronda + 600 } : null;
    cards.forEach((c) => {
      if (c.uses?.rest === 'DC') delete uses[c.key];
      else if (c.uses?.short && uses[c.key]) uses[c.key] = Math.max(0, uses[c.key] - c.uses.short); // p. ej. Furia: recupera 1
    });
    // Los estados cortos (Furia, Esquivar…) no sobreviven a la hora de descanso
    const activos = (e.activos || []).filter((a) => !disponibles.find((x) => x.id === a.id)?.corto);
    return { pactUsed: 0, uses, conc, concDano: conc ? e.concDano : null, activos };
  });

  // ---------- Lanzar conjuros
  const opcionLanzar = (c) => {
    if (!c || c.kind !== 'spell' || !c.spellLevel) return null;
    if (c.via && c.uses && quedan(c) > 0) return { tipo: 'gratis', label: `Usar gratis (${c.via})` };
    const pre = c.via ? 'Uso gratis gastado · ' : '';
    if (pact) {
      if (pact.lvl < c.spellLevel) return { tipo: 'nada', label: `${pre}necesita espacio Nv ${c.spellLevel} (tu pacto es Nv ${pact.lvl})` };
      if ((estado.pactUsed || 0) < pact.n) return { tipo: 'pacto', label: `Lanzar · espacio de pacto Nv ${pact.lvl}` };
      return { tipo: 'nada', label: `${pre}sin espacios de pacto (Desc. corto)` };
    }
    if (c.spellLevel > slots.length) {
      return { tipo: 'nada', label: slots.length ? `${pre}necesita espacio Nv ${c.spellLevel}; tu máximo es Nv ${slots.length}` : `${pre}no tienes espacios de conjuro` };
    }
    for (let L = c.spellLevel; L <= slots.length; L++) {
      if ((estado.used?.[L] || 0) < slots[L - 1]) return { tipo: 'espacio', nivel: L, label: `Lanzar · gasta espacio Nv ${L}` };
    }
    return { tipo: 'nada', label: c.ritual ? `${pre}sin espacios: lánzalo como Ritual` : `${pre}sin espacios Nv ${c.spellLevel}+ (Desc. largo)` };
  };
  // Animación al lanzar: círculo arcano, destellos y aviso de lo gastado
  const [hechizo, setHechizo] = useState(null);
  const fxTimer = useRef(null);
  useEffect(() => () => clearTimeout(fxTimer.current), []);
  // Concentración: solo un conjuro a la vez. Si ya mantienes uno, se pide confirmar antes de soltarlo.
  // Abre los dados de una tirada de «Tus tiradas»: ataque si tiene golpe, si no daño o curación
  // Tiradas ajustadas por los estados activos: Furia suma al daño con Fuerza, Arma Sagrada al ataque con armas
  // y Ataque Temerario da Ventaja. La lista «Tus tiradas» y los dados usan los mismos números.
  const conEstados = (r) => {
    const fue = usaFuerza(r);
    const masDano = fue ? ef.danoFUE : 0;
    const masAtq = r.grupo === 'Armas' ? ef.atqArma : 0;
    const vent = fue && ef.ventAtqFUE.length > 0;
    if (!masDano && !masAtq && !vent) return r;
    const g = leerGolpe(r.hit);
    return {
      ...r,
      hit: masAtq && g != null ? fmt(g + masAtq) : r.hit,
      desglose: masAtq ? [...(r.desglose || []), ['Arma Sagrada', masAtq]] : r.desglose,
      dmg: masDano ? sumarADano(r.dmg, masDano) : r.dmg,
      opciones: masDano && r.opciones ? r.opciones.map((o) => ({ ...o, dmg: sumarADano(o.dmg, masDano) })) : r.opciones,
      nota: [r.nota, masDano ? `Furia +${masDano}` : '', masAtq ? `Arma Sagrada +${masAtq}` : '', vent ? 'Ventaja (Temerario)' : ''].filter(Boolean).join(' · '),
      ventaja: vent ? 'ventaja' : r.ventaja,
      notasVentaja: [masDano ? `Furia: +${masDano} al daño (ya sumado)` : '', masAtq ? `Arma Sagrada: +${masAtq} al ataque (ya sumado)` : '', vent ? 'Ventaja por Ataque Temerario' : ''].filter(Boolean),
      conEstado: true,
    };
  };
  const abrirTirada = (r0) => {
    const r = conEstados(r0);
    const golpe = leerGolpe(r.hit);
    const dano = leerTirada(r.dmg) ? r.dmg : null;
    const cura = r.grupo === 'Curación';
    const comun = { titulo: r.name, veces: r.veces, nombreVez: r.nombreVez, opciones: r.opciones, gwf: r.gwf, tipos: r.tipos, partes: r.partes, tipoAzar: r.tipoAzar, ventaja: r.ventaja, notasVentaja: r.notasVentaja };
    if (!cura && golpe != null && r.hit !== 'sin tirada') { setTirada({ ...comun, tipo: 'golpe', golpe, desglose: r.desglose, dano, tipoDano: r.tipo }); return; }
    if (dano) setTirada({ ...comun, tipo: 'dano', dano, tipoDano: cura ? (r.tipo === 'PG temporales' ? 'PG temporales' : 'PG recuperados') : r.tipo, ...(/^salv\. /.test(r.hit) ? { prueba: r.hit.replace(/^salv\. /, 'Salvación ') } : {}) });
  };
  const [cambioConc, setCambioConc] = useState(null); // carta que se quiere lanzar
  const concentrar = (c) => set({ conc: { key: c.key, name: c.name, dur: c.conc.dur, rondas: c.conc.rondas, ronda: 1 }, concDano: null, concAviso: '' });
  const lanzar = (c, confirmado = false) => {
    if (ef.sinConjuros && c?.kind === 'spell') { set({ concAviso: `En ${ef.sinConjuros} no puedes lanzar conjuros ni concentrarte. Termínala primero.` }); return; }
    if (c?.conc && estado.conc && !confirmado) { setCambioConc(c); return; }
    if (c?.spellLevel === 0) { if (c.conc) concentrar(c); return; } // truco con concentración: no gasta nada
    const op = opcionLanzar(c);
    if (!op || op.tipo === 'nada') return;
    if (c.conc) concentrar(c);
    const aviso = op.tipo === 'gratis' ? 'Uso gratis gastado' : op.tipo === 'pacto' ? 'Espacio de pacto gastado' : op.tipo === 'espacio' ? `Espacio Nv ${op.nivel} gastado` : '¡Lanzado!';
    setHechizo({ key: c.key, n: Date.now(), libre: op.tipo === 'gratis', aviso });
    clearTimeout(fxTimer.current);
    fxTimer.current = setTimeout(() => setHechizo(null), 1600);
    if (navigator.vibrate) navigator.vibrate([20, 40, 60]);
    if (op.tipo === 'gratis') sumarUso(c, 1);
    if (op.tipo === 'pacto') set((e) => ({ pactUsed: (e.pactUsed || 0) + 1 }));
    if (op.tipo === 'espacio') set((e) => ({ used: { ...e.used, [op.nivel]: (e.used?.[op.nivel] || 0) + 1 } }));
    // Efecto sobre ti (Escudo, Armadura de Mago, Armadura de Agathys…)
    const p = PROPIOS[c.spellId];
    const nivel = op.nivel || (op.tipo === 'pacto' ? pact?.lvl : c.spellLevel) || c.spellLevel || 1;
    if (p?.ca) set((e) => ({ buffs: [...(e.buffs || []).filter((b) => b.key !== c.key), { key: c.key, name: c.name, ca: p.ca, dur: p.dur, conc: !!p.conc }] }));
    if (p?.temp) ponerTemp(p.temp(nivel), c.name);
    // Si el conjuro tira dados (ataque, daño o curación), se abre su tirada
    const r = (stats?.rolls || []).find((x) => x.key === c.key);
    if (r && !p) setTimeout(() => abrirTirada(r), 650);
    // Detectar Magia, Identificar…: se abre el saber arcano para buscar lo que percibes
    else if (daSaber(c)) setTimeout(() => setSaber(c.name), 650);
  };

  // ---------- Filtros
  // Filtra con un tipo, una forma de uso y la búsqueda (los contadores usan la misma regla)
  const filtrar = (tk, ak) => {
    const t = tiposTodos.find((x) => x.key === tk);
    const a = ACCIONES.find((x) => x.key === ak);
    const query = sinTildes(q.trim());
    return cards.filter((c) => {
      if (c.hidden) return false;
      if (t?.kinds && !t.kinds.includes(c.kind)) return false;
      if (t?.test && !t.test(c)) return false;
      if (a?.test && !a.test(c)) return false;
      if (!query) return true;
      const hay = sinTildes([c.name, c.tag, c.cost, c.costSub, c.left, c.right, c.req, textoPlano(c.desc)].join(' '));
      return query.split(/\s+/).every((w) => hay.includes(w));
    });
  };
  const visibles = useMemo(() => filtrar(tipo, accion), [cards, q, tipo, accion]); // eslint-disable-line react-hooks/exhaustive-deps
  // Cada número del panel cuenta lo que verías al elegirlo, con los demás filtros que ya tienes puestos (sin ocultas)
  const conteoTipo = (k) => filtrar(k, accion).length;
  const conteoAccion = (k) => filtrar(tipo, k).length;
  const filtrosActivos = (tipo !== 'all') + (accion !== 'all') + (q.trim() ? 1 : 0);
  const limpiar = () => { setQ(''); setTipo('all'); setAccion('all'); };

  // Escala la carta para que llene la pantalla disponible
  useLayoutEffect(() => {
    if (view !== 'cards') return undefined;
    if (grilla) {
      // Grilla: columnas de ~180 px que llenan el ancho; la carta se escala para caber
      const medirG = () => {
        const w = gridRef.current?.clientWidth || 0;
        if (!w) return;
        const cols = Math.max(2, Math.floor((w + 10) / 190));
        setGrid({ cols, g: Math.min(1, (w - (cols - 1) * 10) / cols / CARD_W) });
      };
      medirG();
      const roG = new ResizeObserver(medirG);
      if (gridRef.current) roG.observe(gridRef.current);
      return () => roG.disconnect();
    }
    const medir = () => {
      const el = stageRef.current;
      if (!el) return;
      // Se reserva siempre el espacio de los botones flotantes: la carta no cambia de tamaño entre una y otra
      const s = Math.min((el.clientWidth - 24) / CARD_W, (el.clientHeight - 16 - RESERVA_ACCION) / CARD_H, 2.4);
      setScale(Math.max(0.6, s));
    };
    medir();
    const ro = new ResizeObserver(medir);
    if (stageRef.current) ro.observe(stageRef.current);
    return () => ro.disconnect();
  }, [view, grilla]);

  function irA(i, behavior = 'smooth') {
    const track = trackRef.current;
    if (!track || !visibles.length) return;
    const n = Math.max(0, Math.min(visibles.length - 1, i));
    track.scrollTo({ left: n * track.clientWidth, behavior });
    setIndex(n);
  }

  // Abrir una carta concreta (desde el mazo o desde la lista de usos)
  const abrirCarta = (key) => { limpiar(); pendingKey.current = key; setGrilla(false); setView('cards'); };
  useEffect(() => {
    if (view !== 'cards' || grilla) return;
    const key = pendingKey.current;
    pendingKey.current = null;
    requestAnimationFrame(() => {
      const i = key ? visibles.findIndex((c) => c.key === key) : -1;
      irA(i > 0 ? i : 0, 'instant');
      if (i <= 0) setIndex(Math.max(0, i));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, q, tipo, accion, grilla]);

  // Bloquea el scroll de la página detrás y escucha teclado
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'Escape') { if (drawer) setDrawer(false); else onClose(); }
      if (view !== 'cards') return;
      if (e.key === 'ArrowRight') irA(index + 1);
      if (e.key === 'ArrowLeft') irA(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev === 'hidden' ? '' : prev; window.removeEventListener('keydown', onKey); };
  });

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    const n = Math.round(track.scrollLeft / track.clientWidth);
    if (n !== index) setIndex(n);
  };

  const conUsos = cards.filter((c) => c.uses && !c.hidden);
  const hpPct = hpMax ? Math.round((hp / hpMax) * 100) : 0;
  const filtroLabel = [tiposTodos.find((t) => t.key === tipo)?.label, accion !== 'all' ? ACCIONES.find((a) => a.key === accion)?.label : '', q.trim() ? `«${q.trim()}»` : '']
    .filter(Boolean).join(' · ');

  // ======================================================================
  const vistaPersonaje = (
    <div className="zm-home">
      {!stats?.especial && (
        <section className="zm-hero">
          <div className="zm-portrait">
            {stats?.portrait ? <img src={stats.portrait} alt="" /> : <span>{(title || '?').charAt(0)}</span>}
          </div>
          <div>
            <h2>{title}</h2>
            <p>{stats?.subtitle}</p>
          </div>
          {liga?.faccion?.escudo && <img className="zm-liga-escudo" src={liga.faccion.escudo} alt={liga.faccion.name} title={`«${liga.faccion.lema}»`} />}
        </section>
      )}

      <div className={stats?.especial ? 'zm-hero-especial' : 'zm-hero-hp'}>
      {stats?.especial && (
        // Carta especial: solo la imagen con su brillo y los datos del personaje (sin texto de reglas)
        <div className="zc-card zc-full zm-carta-especial" style={{ '--zc-full': `url("${stats.especial}")` }}>
          <span className="zc-full-bg" aria-hidden="true" />
          <div className="zm-especial-datos">
            <b>{title}</b>
            <span>{stats.especie}</span>
            <span>{stats.clase}{stats.subclase ? ` · ${stats.subclase}` : ''}</span>
            <em>Nivel {stats.nivel}</em>
          </div>
          <Brillo />
        </div>
      )}
      <section className="zm-panel zm-hp">
        <p className="eyebrow">Puntos de golpe</p>
        <div className="zm-hp-num">
          <b className={hp <= hpMax / 2 ? 'is-low' : ''}>{hp}</b><span>/ {hpMax}</span>
          {estado.temp > 0 && <em>+{estado.temp} temporales{estado.tempDe ? ` · ${estado.tempDe}` : ''}</em>}
        </div>
        <div className="zm-hp-bar" aria-hidden="true">
          <i style={{ width: `${hpPct}%` }} />
        </div>
        <div className="zm-hp-ctrl">
          <button className="zm-btn zm-btn-dmg" onClick={danar}>− Daño</button>
          <input type="number" inputMode="numeric" min="1" value={hpAmount} onChange={(e) => setHpAmount(e.target.value)} aria-label="Cantidad de daño o curación" />
          <button className="zm-btn zm-btn-heal" onClick={curar}>+ Curar</button>
        </div>
        <div className="zm-temp">
          <span>PG temporales</span>
          <button onClick={() => sumarTemp(-1)} aria-label="Quitar 1 PG temporal">−</button>
          <b>{estado.temp || 0}</b>
          <button onClick={() => sumarTemp(1)} aria-label="Sumar 1 PG temporal">+</button>
        </div>
      </section>
      </div>

      {(estado.conc || estado.concAviso) && (
        <PanelConc
          conc={estado.conc} dano={estado.concDano} aviso={estado.concAviso}
          onRonda={(d) => set((e) => ({ conc: { ...e.conc, ronda: Math.max(1, e.conc.ronda + d) } }))}
          onSoltar={(motivo) => set((e) => ({ conc: null, concDano: null, concAviso: motivo ? `${e.conc.name} terminó: ${motivo}.` : '' }))}
          onMantener={() => set({ concDano: null })}
          onVer={() => abrirCarta(estado.conc.key)}
          onCerrarAviso={() => set({ concAviso: '' })}
          onSalvar={() => {
            const con = stats?.pruebas?.salvaciones?.find((x) => x.ab === 'CON');
            // Ventaja si un rasgo la da en CON siempre o para mantener la Concentración (Lanzador de Guerra…)
            const conVent = (con?.ventaja?.length || con?.ventajaSi?.some((v) => /concentraci/i.test(v.cuando))) ? 'ventaja' : 'normal';
            setTirada({ titulo: `Concentración · ${estado.conc.name}`, tipo: 'golpe', golpe: con?.mod || 0, prueba: `Salvación de Constitución · CD ${estado.concDano.cd}`, desglose: con?.desglose, ventaja: conVent,
              notasVentaja: [...(con?.ventaja || []).map((f) => `Ventaja por ${f}`), ...(con?.ventajaSi || []).filter((v) => /concentraci/i.test(v.cuando)).map((v) => `Ventaja por ${v.fuente}`)] });
          }}
        />
      )}

      <div className="zm-pair">
        <section className="zm-panel zm-ac">
          <p className="eyebrow">Armadura</p>
          <div className="zm-shield" aria-label={`CA ${ac}`}>
            <svg viewBox="0 0 100 116" aria-hidden="true"><path d="M50 4 L92 18 V54 C92 84 72 102 50 112 C28 102 8 84 8 54 V18 Z" /></svg>
            <b className={ac !== stats?.ac ? 'is-mod' : ''}>{ac}</b>
          </div>
          <p className="zm-small">{estado.acMod || buffsCA.length || ef.ca ? `base ${stats?.ac}${estado.acMod ? ` ${fmt(estado.acMod)} a mano` : ''}` : 'sin cambios'}</p>
          {(buffsCA.length > 0 || ef.ca > 0) && (
            // El detalle de cada efecto está en «Efectos activos», más abajo
            <p className="zm-ac-desde">{[...buffsCA.filter((b) => b.n).map((b) => `${fmt(b.n)} ${b.name}`), ...activos.map((a) => disponibles.find((x) => x.id === a.id)).filter((x) => x && (x.efectos(datosEstado) || {}).ca).map((x) => `${fmt(x.efectos(datosEstado).ca)} ${x.nombre}`)].join(' · ')}</p>
          )}
          <div className="zm-ac-ctrl">
            <button onClick={() => sumarCA(-1)} aria-label="Bajar CA">−1</button>
            <button onClick={() => sumarCA(1)} aria-label="Subir CA">+1</button>
            <button onClick={() => sumarCA(5)}>+5</button>
            {estado.acMod ? <button onClick={() => set({ acMod: 0 })} aria-label="Quitar cambios de CA">↺</button> : null}
          </div>
        </section>

        <section className="zm-panel zm-init">
          <p className="eyebrow">Iniciativa</p>
          <b className="zm-big">{stats?.init != null ? fmt(stats.init) : '—'}</b>
          <p className="zm-small">súmalo al d20 al empezar un combate</p>
          {stats?.init != null && (
            <button className="zm-init-tirar" onClick={() => setTirada({ titulo: 'Iniciativa', tipo: 'golpe', golpe: stats.init, prueba: 'Prueba de iniciativa', desglose: stats.initDesglose })}>
              Tirar iniciativa <IconoDado />
            </button>
          )}
        </section>
      </div>

      {stats?.reacciones && (
        <section className="zm-panel zm-reacciones">
          <p className="eyebrow">Reacciones · fuera de tu turno</p>
          <p className="zm-small">Tienes <b>1 reacción por ronda</b>: se recupera al empezar tu turno.</p>
          <ul>
            <li className="zm-reac-base"><b>Ataque de oportunidad</b><span>cuando un enemigo que ves sale de tu alcance, un ataque cuerpo a cuerpo</span></li>
            {stats.reacciones.map((r) => (
              <li key={r.key}>
                <button className="zm-reac-nom" onClick={() => abrirCarta(r.key)} title="Ver la carta">{r.name} ›</button>
                <span>{r.cuando || 'ver la carta'}{r.uses ? ` · ${r.uses.n} ${r.uses.n === 1 ? 'uso' : 'usos'}` : ''}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <details className={`zm-panel zm-efectos${nEfectos ? ' has-algo' : ''}`} id="zm-efectos" open={efAbierto} onToggle={(e) => setEfAbierto(e.currentTarget.open)}>
        <summary className="zm-ef-sum">
          <span className="eyebrow">Efectos activos</span>
          {nEfectos > 0 ? <b className="zm-ef-n">{nEfectos}</b> : <small>ninguno</small>}
          <svg className="zm-ef-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
        </summary>
        {!activos.length && !buffs.length && !estado.conc && <p className="zm-small">Nada activo. Activa un estado aquí o desde su carta.</p>}
        <ul className="zm-ef-lista">
          {activos.map((a) => {
            const def = disponibles.find((x) => x.id === a.id);
            // Rasgos que se suman mientras dura (Frenesí, Furia Divina, Furia de lo Salvaje…)
            const extras = def.id === 'furia' ? cards.filter((c) => !c.hidden && c.kind !== 'spell' && c.key !== def.card?.key && /en furia|entrar en furia|mientras (est[aá]s|dure) (en )?(tu )?furia/i.test(`${textoPlano(c.desc)} ${c.left || ''}`)) : [];
            return (
              <li key={a.id} className="zm-ef" style={tinteEstado(def.color)}>
                <div className="zm-ef-cab">
                  <IconoEstado id={def.id} />
                  <b>{def.nombre}</b>
                  <small>{def.dur}</small>
                  <button className="zm-ef-x" onClick={() => terminar(a.id)} aria-label={`Terminar ${def.nombre}`}>Terminar</button>
                </div>
                <ul className="zm-ef-txt">{def.texto(datosEstado).map((t, i) => <li key={i} dangerouslySetInnerHTML={{ __html: t }} />)}</ul>
                {extras.length > 0 && <p className="zm-ef-extra">También mientras dure: {extras.map((c, i) => <span key={c.key}>{i ? ', ' : ''}<button className="zm-ef-link" onClick={() => abrirCarta(c.key)}>{c.name}</button></span>)}</p>}
                {def.recordar && <p className="zm-ef-rec">{def.recordar}</p>}
                {def.card && <button className="zm-ef-link" onClick={() => abrirCarta(def.card.key)}>Ver la carta ›</button>}
              </li>
            );
          })}
          {buffs.map((b) => {
            const n = buffsCA.find((x) => x.key === b.key)?.n;
            return (
              <li key={b.key} className="zm-ef" style={tinteEstado('#b48cff')}>
                <div className="zm-ef-cab">
                  <IconoEstado id="conjuro" />
                  <b>{b.name}</b>
                  <small>{b.dur}</small>
                  <button className="zm-ef-x" onClick={() => quitarBuff(b.key)} aria-label={`Terminar ${b.name}`}>Terminar</button>
                </div>
                <ul className="zm-ef-txt"><li>{b.ca ? (n ? <><b>{fmt(n)}</b> a la CA</> : 'No cambia tu CA ahora (ya es mayor)') : 'Conjuro sobre ti'}</li></ul>
                <button className="zm-ef-link" onClick={() => abrirCarta(b.key)}>Ver la carta ›</button>
              </li>
            );
          })}
          {estado.conc && <li className="zm-ef zm-ef-conc" style={tinteEstado('#7fb2ff')}><div className="zm-ef-cab"><IconoEstado id="conc" /><b>Concentración: {estado.conc.name}</b><small>{estado.conc.dur}</small></div></li>}
        </ul>
        {avisoEstado && <p className="zm-ef-aviso">{avisoEstado}</p>}
        {disponibles.some((x) => !activos.some((a) => a.id === x.id)) && (
          <div className="zm-ef-activar">
            <span>Activar:</span>
            {disponibles.filter((x) => !activos.some((a) => a.id === x.id)).map((x) => (
              <button key={x.id} className="zm-ef-btn" style={tinteEstado(x.color)} onClick={() => activar(x)}
                disabled={x.gastaUso && x.card?.uses && quedan(x.card) <= 0}>
                <IconoEstado id={x.id} /> {x.nombre}{x.gastaUso && x.card?.uses ? <small> · {quedan(x.card)}/{x.card.uses.n}</small> : null}
              </button>
            ))}
          </div>
        )}
      </details>

      {stats?.pruebas && <Pruebas pruebas={stats.pruebas} onTirar={setTirada} estadoVent={{ salv: ef.ventSalv, prueba: ef.ventPrueba }} />}

      {(() => {
        // Lo que te beneficia siempre (resistencias, ventajas, no dormir…): para recordarlo cuando te lanzan algo
        const pasivas = cards.filter((c) => !c.hidden && ['species', 'class', 'subclass', 'background', 'feat', 'custom', 'liga'].includes(c.kind)
          && (!c.cost || c.cost === 'Pasiva'));
        // Un sentido que ya es una carta pasiva (Visión en la Oscuridad) no se repite
        const norm = (t) => sinTildes(String(t || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
        const sentidos = (stats?.senses || []).filter((x) => !pasivas.some((c) => norm(x).startsWith(norm(c.name))));
        if (!sentidos.length && !pasivas.length) return null;
        const plano = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        return (
          <details className="zm-panel zm-util zm-siempre" open={siempreAbierto} onToggle={(e) => setSiempreAbierto(e.currentTarget.open)}>
            <summary>
              <span><span className="eyebrow">Siempre activo</span><small>{sentidos.length + pasivas.length} protecciones, sentidos y rasgos que ya tienes</small></span>
              <span className="zm-util-flecha" aria-hidden="true">▾</span>
            </summary>
            {sentidos.length > 0 && <p className="zm-siempre-sent">{sentidos.join(' · ')}</p>}
            {pasivas.length > 0 && (
              <ul>
                {pasivas.map((c) => (
                  <li key={c.key}>
                    <button className="zm-util-item" onClick={() => abrirCarta(c.key)}>
                      <b>{c.name}<span className="zm-ir" aria-hidden="true"> ›</span></b>
                      {[c.right, c.left].map(plano).filter((x) => x && !/^siempre activo$/i.test(x)).length > 0 && (
                        <span className="zm-util-tags">{[c.right, c.left].map(plano).filter((x) => x && !/^siempre activo$/i.test(x)).map((x) => <small key={x}>{x}</small>)}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </details>
        );
      })()}

      {cards.some((c) => !c.hidden && daSaber(c)) && (
        <button className="zm-panel zm-saber" onClick={() => setSaber('Buscar')}>
          <span className="eyebrow">Saber arcano 🔎</span>
          <small>{cards.filter((c) => !c.hidden && daSaber(c)).map((c) => c.name).join(' · ')}</small>
        </button>
      )}

      {stats?.rolls?.length > 0 && (
        <section className="zm-panel zm-rolls">
          <p className="eyebrow">Tus tiradas</p>
          <p className="zm-small">Toca <b>golpe <IconoDado /></b> para tirar d20 y, si impactas, el <b>daño</b>. Toca el nombre para ver su carta.</p>
          {[
            ['Armas', ''],
            ['Trucos', 'a voluntad: no gastan espacios'],
            ['Conjuros', 'gastan un espacio de conjuro (o su uso gratis)'],
            ['Curación', ''],
            ['Extras al impactar', ''],
          ].map(([g, sub]) => {
            const lista = stats.rolls.filter((r) => r.grupo === g).map(conEstados);
            if (!lista.length) return null;
            const cura = g === 'Curación';
            return (
              <div key={g} className={`zm-roll-group zm-grupo-${{ Armas: 'armas', Trucos: 'trucos', Conjuros: 'conjuros', 'Curación': 'curacion' }[g] || 'otros'}`}>
                <h4>{g}{sub ? <small> · {sub}</small> : null}</h4>
                {lista.map((r) => {
                  const golpe = leerGolpe(r.hit);
                  const dano = leerTirada(r.dmg) ? r.dmg : null;
                  return (
                    <div key={r.name} className={`zm-roll${r.conEstado ? ' is-estado' : ''}`}>
                      <button className="zm-roll-name" onClick={() => r.key && abrirCarta(r.key)} disabled={!r.key} title={r.key ? 'Ver la carta' : ''}>
                        <b>{r.name}{r.key ? <span className="zm-ir" aria-hidden="true"> ›</span> : null}</b>
                        {r.coste && <em className={`zm-coste ${r.nivel === 0 ? 'is-libre' : 'is-espacio'}`}>{r.coste}</em>}
                        {r.nota && <small>{r.nota}</small>}
                      </button>
                      {cura || r.hit === 'sin tirada'
                        ? <div className="zm-die zm-die-hit"><span>tirada</span><b>no</b></div>
                        : golpe != null
                          ? <button className="zm-die zm-die-hit is-roll" onClick={() => setTirada({ titulo: r.name, tipo: 'golpe', golpe, desglose: r.desglose, dano, tipoDano: r.tipo, veces: r.veces, nombreVez: r.nombreVez, opciones: r.opciones, gwf: r.gwf, tipos: r.tipos, partes: r.partes, tipoAzar: r.tipoAzar, ventaja: r.ventaja, notasVentaja: r.notasVentaja })}><span>{r.veces ? `${r.veces} golpes` : 'golpe'} <IconoDado /></span><b>d20 {r.hit}</b></button>
                          : /^salv\. /.test(r.hit)
                            ? <div className="zm-die zm-die-hit zm-die-salv"><span>salvación</span><b>{r.hit.replace(/^salv\. /, '')}</b></div>
                            : <div className="zm-die zm-die-hit"><span>golpe</span><b>{r.hit}</b></div>}
                      {r.efecto
                        ? <div className="zm-die zm-die-efecto"><span>efecto</span><b>{r.efecto}</b></div>
                        : dano
                          ? <button className={`zm-die ${cura ? 'zm-die-heal' : 'zm-die-dmg'} is-roll`} onClick={() => setTirada({ titulo: r.name, tipo: 'dano', dano, tipoDano: cura ? (r.tipo === 'PG temporales' ? 'PG temporales' : 'PG recuperados') : r.tipo, veces: r.veces, nombreVez: r.nombreVez, opciones: r.opciones, gwf: r.gwf, tipos: r.tipos, partes: r.partes, tipoAzar: r.tipoAzar })}><span>{cura ? (r.tipo === 'PG temporales' ? 'PG temp.' : 'cura') : r.partes ? 'daños' : r.tipos ? (r.tipoAzar ? 'tipo al azar' : 'tipo a elegir') : (r.tipo || 'daño')} <IconoDado /></span><b>{r.veces ? `${r.veces}× ${r.dmg}` : r.dmg}</b></button>
                          : <div className={`zm-die ${cura ? 'zm-die-heal' : 'zm-die-dmg'}`}><span>{cura ? 'cura' : (r.tipo || 'daño')}</span><b>{r.dmg}</b></div>}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </section>
      )}

      {(() => {
        // Utilidades: lo que se usa y no tira dados (niebla, alarma, sentido sísmico…): no aparece en "Tus tiradas"
        const enTiradas = new Set((stats?.rolls || []).map((r) => r.key).filter(Boolean));
        const util = cards.filter((c) => !c.hidden && ['spell', 'species', 'class', 'subclass', 'background', 'feat', 'custom', 'liga'].includes(c.kind)
          && c.cost && c.cost !== 'Pasiva' && !enTiradas.has(c.key));
        if (!util.length) return null;
        const conjuros = util.filter((c) => c.kind === 'spell');
        const rasgos = util.filter((c) => c.kind !== 'spell');
        const COSTE = { '1A': 'Acción', BA: 'Adicional', '1R': 'Reacción', Gratis: 'Gratis', '1/Turno': '1 por turno' };
        const fila = (c) => {
          const n = c.uses?.n || 0;
          const quedan = n - usados(c);
          return (
            <li key={c.key}>
              <button className="zm-util-item" onClick={() => abrirCarta(c.key)}>
                <b>{c.name}<span className="zm-ir" aria-hidden="true"> ›</span></b>
                <span className="zm-util-tags">
                  <em className={`zm-coste ${c.spellLevel === 0 ? 'is-libre' : c.kind === 'spell' ? 'is-espacio' : ''}`}>{COSTE[c.cost] || c.cost}</em>
                  {c.kind === 'spell' && <small>{c.spellLevel === 0 ? 'truco' : `nv ${c.spellLevel}`}</small>}
                  {c.conc && <small className="is-conc">◉ conc. {c.conc.dur}</small>}
                  {c.ritual && <small>ritual</small>}
                  {c.via && <small>{c.via}</small>}
                  {n > 0 && <small className={quedan ? '' : 'is-agotado'}>{quedan}/{n} {c.uses.rest === 'DC' ? 'por DC' : c.uses.rest === 'T' ? 'por temporada' : 'por DL'}</small>}
                </span>
              </button>
            </li>
          );
        };
        return (
          <details className="zm-panel zm-util" open={utilAbierto} onToggle={(e) => setUtilAbierto(e.currentTarget.open)}>
            <summary>
              <span><span className="eyebrow">Utilidades</span><small>{util.length} carta{util.length > 1 ? 's' : ''} que se usan sin tirar dados</small></span>
              <span className="zm-util-flecha" aria-hidden="true">▾</span>
            </summary>
            {conjuros.length > 0 && (<><h4>Conjuros</h4><ul>{conjuros.map(fila)}</ul></>)}
            {rasgos.length > 0 && (<><h4>Rasgos y dotes</h4><ul>{rasgos.map(fila)}</ul></>)}
          </details>
        );
      })()}

      {(slots.length > 0 || pact) && (
        <section className="zm-panel zm-slots-big">
          <p className="eyebrow">Espacios de conjuro</p>
          <p className="zm-small">Toca un orbe para gastarlo; tócalo otra vez para recuperarlo.</p>
          {pact ? (
            <div className="zm-slot-line">
              <span>Pacto · Nv {pact.lvl}</span>
              <div>{Array.from({ length: pact.n }, (_, i) => (
                <button key={i} className={`zm-orb ${i < (estado.pactUsed || 0) ? 'is-used' : ''}`} onClick={() => tocarPacto(i)} aria-label={`Espacio de pacto ${i + 1}`} />
              ))}</div>
            </div>
          ) : slots.map((n, li) => (
            <div key={li} className="zm-slot-line">
              <span>Nivel {li + 1}</span>
              <div>{Array.from({ length: n }, (_, i) => (
                <button key={i} className={`zm-orb ${i < (estado.used?.[li + 1] || 0) ? 'is-used' : ''}`} onClick={() => tocarEspacio(li + 1, i)} aria-label={`Espacio de nivel ${li + 1}, número ${i + 1}`} />
              ))}</div>
              <em>{n - (estado.used?.[li + 1] || 0)}/{n}</em>
            </div>
          ))}
        </section>
      )}

      {conUsos.length > 0 && (
        <section className="zm-panel zm-uses-big">
          <p className="eyebrow">Usos por descanso</p>
          {conUsos.map((c) => (
            <div key={c.key} className="zm-use-line">
              <button className="zm-use-name" onClick={() => abrirCarta(c.key)}>
                {c.name}<small>{c.uses.label === 'gratis' ? 'gratis · ' : ''}{c.uses.rest === 'DC' ? 'desc. corto' : c.uses.rest === 'T' ? 'por temporada' : c.uses.short ? `+${c.uses.short} en corto · todos en largo` : 'desc. largo'}</small>
              </button>
              {c.uses.n <= 10 ? (
                <div>{Array.from({ length: c.uses.n }, (_, i) => (
                  <button key={i} className={`zm-gem ${i < usados(c) ? 'is-used' : ''}`} onClick={() => tocarUso(c, i)} aria-label={`${c.name}: uso ${i + 1}`} />
                ))}</div>
              ) : (
                <div className="zm-uses-count">
                  <button className="zm-mini" onClick={() => sumarUso(c, 1)} aria-label="Gastar uno">−</button>
                  <b>{quedan(c)}</b>/{c.uses.n}
                  <button className="zm-mini" onClick={() => sumarUso(c, -1)} aria-label="Recuperar uno">+</button>
                </div>
              )}
            </div>
          ))}
        </section>
      )}

      <section className="zm-panel zm-tray">
        <p className="eyebrow">Dados sueltos</p>
        <div className="zm-tray-row">
          {[4, 6, 8, 10, 12, 20, 100].map((c) => (
            <button key={c} onClick={() => setTirada({ titulo: `d${c}`, tipo: 'libre', caras: c })} aria-label={`Tirar d${c}`}>
              <CaraDado caras={c} n={c === 100 ? '%' : c} />
            </button>
          ))}
        </div>
      </section>

      <section className="zm-rests-big">
        <button onClick={descansoCorto}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c-1 3 2 4 2 7a2 2 0 1 1-4 0c0-1 .5-2 1-2.5C8 9 6 11.5 6 14a6 6 0 0 0 12 0c0-4.5-3-8-6-11z" /></svg>
          <b>Descanso corto</b><small>Usos de desc. corto{pact ? ' y espacios de pacto' : ''}</small>
        </button>
        <button onClick={() => { descansoLargo(); if (preparar) setHojaPreparar(true); }}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4a8.5 8.5 0 1 0 11.5 11.5z" /></svg>
          <b>Descanso largo</b><small>PG, espacios y todos los usos{preparar ? '; puedes cambiar tus conjuros' : ''}</small>
        </button>
      </section>

      {preparar && (
        <section className="zm-panel zm-preparar">
          <button className="zm-preparar-toggle" onClick={() => setVerPreparar((v) => !v)} aria-expanded={verPreparar}>
            <span className="eyebrow">Conjuros preparados</span>
            <b>{preparar.preparados.length} / {preparar.max}</b>
            <span>{verPreparar ? 'Cerrar' : 'Cambiar'}</span>
          </button>
          {verPreparar && (
            <>
              <p className="zm-small">Tras un Descanso Largo eliges qué conjuros {preparar.esMago ? 'de tu libro ' : ''}llevas preparados. Solo esos aparecen en tus cartas.</p>
              <PrepararConjuros compacto pool={preparar.pool} preparados={preparar.preparados} max={preparar.max} esMago={preparar.esMago} onCambio={onPreparar} />
            </>
          )}
        </section>
      )}
    </div>
  );

  // ======================================================================
  const actual = visibles[index];
  const tieneReverso = actual ? !!alcanceDe(actual) : false;
  const op = opcionLanzar(actual);
  const u = actual?.uses && !actual.via ? actual.uses : null;
  const concTruco = actual?.kind === 'spell' && actual.spellLevel === 0 && actual.conc;
  const estadoCarta = actual ? disponibles.find((x) => x.card?.key === actual.key) : null; // Furia, Arma Sagrada… desde su carta

  const vistaCartas = (
    <div className="zm-cards">
      <div className="zm-cards-bar">
        <button className="zm-filter-btn" onClick={() => setDrawer(true)} aria-label="Abrir búsqueda y filtros">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4 2v-8z" /></svg>
          Filtros{filtrosActivos ? <i>{filtrosActivos}</i> : null}
        </button>
        <span className="zm-filter-label">{filtroLabel}</span>
        <span className="zm-count">{grilla ? `${visibles.length} cartas` : visibles.length ? `${index + 1} / ${visibles.length}` : '0'}</span>
        <button className={`zm-vista-btn ${grilla ? 'is-on' : ''}`} onClick={() => setGrilla(!grilla)} aria-label={grilla ? 'Ver una carta a la vez' : 'Ver en grilla'} title={grilla ? 'Una a una' : 'Grilla'}>
          {grilla
            ? <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="12" height="18" rx="2" /></svg>
            : <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1" /><rect x="13" y="3" width="8" height="8" rx="1" /><rect x="3" y="13" width="8" height="8" rx="1" /><rect x="13" y="13" width="8" height="8" rx="1" /></svg>}
        </button>
      </div>
      <button className="zm-mini-status" onClick={() => setView('home')}>
        PG <b className={hp <= hpMax / 2 ? 'is-low' : ''}>{hp}</b>/{hpMax}{estado.temp ? <em> +{estado.temp}</em> : null}
        <span>CA <b className={ac !== stats?.ac ? 'is-mod' : ''}>{ac}</b></span>
        {(slots.length > 0 || pact) && <span>Espacios {pact ? `${pact.n - (estado.pactUsed || 0)}/${pact.n}` : slots.map((n, i) => n - (estado.used?.[i + 1] || 0)).join('·')}</span>}
      </button>

      {grilla ? (
        <div className="zm-grilla" ref={gridRef} style={{ gridTemplateColumns: `repeat(${grid.cols}, minmax(0, 1fr))` }}>
          {visibles.length === 0 && (
            <div className="zm-empty">
              <p>Ninguna carta coincide{q ? <> con «{q}»</> : null}.</p>
              <button className="zm-btn" onClick={limpiar}>Limpiar filtros</button>
            </div>
          )}
          {visibles.map((c) => (
            <button key={c.key} className="zm-grilla-item" onClick={() => { pendingKey.current = c.key; setGrilla(false); }} aria-label={`Abrir ${c.name}`}>
              <span className="zm-grilla-carta" style={{ width: CARD_W * grid.g, height: CARD_H * grid.g }}>
                <span style={{ display: 'block', transform: `scale(${grid.g})`, transformOrigin: 'top left', width: CARD_W, height: CARD_H }}>
                  <Carta card={c} art={artFor(c)} completa={completaFor(c)} />
                </span>
              </span>
            </button>
          ))}
        </div>
      ) : (
      <div className="zm-stage" ref={stageRef}>
        {tieneReverso && (
          <button className={`zm-flip ${girada === actual.key ? 'is-on' : ''}`} onClick={() => setGirada(girada === actual.key ? null : actual.key)}>
            {girada === actual.key ? '↺ Frente' : '▦ Casillas'}
          </button>
        )}
        {visibles.length === 0 ? (
          <div className="zm-empty">
            <p>Ninguna carta coincide{q ? <> con «{q}»</> : null}.</p>
            <button className="zm-btn" onClick={limpiar}>Limpiar filtros</button>
          </div>
        ) : (
          <div className="zm-track" ref={trackRef} onScroll={onScroll}>
            {visibles.map((c, i) => (
              <div className={`zm-slide ${i === index ? 'is-actual' : ''}`} key={c.key}>
                <div className={`zm-scale ${hechizo?.key === c.key ? 'is-lanzando' : ''}`} style={{ width: CARD_W * scale, height: CARD_H * scale }}>
                  {Math.abs(i - index) <= 1 ? (
                    <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: CARD_W, height: CARD_H }}>
                      <Carta card={c} art={artFor(c)} completa={completaFor(c)} reverso={girada === c.key} onClick={() => alcanceDe(c) && setGirada(girada === c.key ? null : c.key)} />
                    </div>
                  ) : null}
                  {hechizo?.key === c.key && (
                    <div className={`zm-fx ${hechizo.libre ? 'is-libre' : ''}`} key={hechizo.n} aria-hidden="true">
                      <span className="zm-fx-flash" />
                      <span className="zm-fx-anillo" />
                      <span className="zm-fx-anillo zm-fx-anillo2" />
                      <svg className="zm-fx-sello" viewBox="0 0 200 200">
                        <circle cx="100" cy="100" r="92" />
                        <circle cx="100" cy="100" r="78" strokeDasharray="4 7" />
                        <polygon points="100,22 167,139 33,139" />
                        <polygon points="100,178 33,61 167,61" />
                        <circle cx="100" cy="100" r="30" />
                        {Array.from({ length: 12 }, (_, i) => <line key={i} x1="100" y1="8" x2="100" y2="16" transform={`rotate(${i * 30} 100 100)`} />)}
                      </svg>
                      {Array.from({ length: 14 }, (_, i) => (
                        <i key={i} className="zm-fx-chispa" style={{ '--a': `${i * (360 / 14) + (i % 2) * 9}deg`, '--d': `${90 + (i % 4) * 28}px`, '--t': `${0.15 + (i % 5) * 0.05}s` }} />
                      ))}
                      <b className="zm-fx-aviso">{hechizo.aviso}</b>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        {visibles.length > 1 && (
          <>
            <button className="zm-arrow zm-prev" onClick={() => irA(index - 1)} disabled={index === 0} aria-label="Carta anterior">‹</button>
            <button className="zm-arrow zm-next" onClick={() => irA(index + 1)} disabled={index >= visibles.length - 1} aria-label="Carta siguiente">›</button>
          </>
        )}
        {(op || u || concTruco || estadoCarta) && (
          <div className="zm-action">
            {u && (
              <div className="zm-uses" aria-label={`Usos de ${actual.name}`}>
                <span>Usos · {u.rest === 'DC' ? 'desc. corto' : u.rest === 'T' ? 'por temporada' : u.short ? `+${u.short} en corto, todos en largo` : 'desc. largo'}</span>
                {u.n <= 10 ? (
                  Array.from({ length: u.n }, (_, i) => (
                    <button key={i} className={`zm-gem ${i < usados(actual) ? 'is-used' : ''}`} onClick={() => tocarUso(actual, i)} aria-label={`Uso ${i + 1}`} />
                  ))
                ) : (
                  <span className="zm-uses-count">
                    <button className="zm-mini" onClick={() => sumarUso(actual, 1)} aria-label="Gastar uno">−</button>
                    <b>{quedan(actual)}</b>/{u.n}
                    <button className="zm-mini" onClick={() => sumarUso(actual, -1)} aria-label="Recuperar uno">+</button>
                  </span>
                )}
              </div>
            )}
            {concTruco && (
              <button className={`zm-fab ${estado.conc?.key === actual.key ? 'is-free' : ''}`} onClick={() => estado.conc?.key !== actual.key && lanzar(actual)}>
                <span className="zm-fab-ico" aria-hidden="true">◉</span>
                <span className="zm-fab-txt"><small>{estado.conc?.key === actual.key ? 'ya te concentras en él' : `truco · conc. ${actual.conc.dur}`}</small><b>{estado.conc?.key === actual.key ? 'Activo' : 'Concentrarme'}</b></span>
              </button>
            )}
            {estadoCarta && (() => { const on = activos.some((a) => a.id === estadoCarta.id); return (
              <button className={`zm-fab zm-fab-estado ${on ? 'is-on' : ''}`} style={tinteEstado(estadoCarta.color)}
                disabled={!on && estadoCarta.gastaUso && actual.uses && quedan(actual) <= 0}
                onClick={() => (on ? terminar(estadoCarta.id) : activar(estadoCarta))}>
                <span className="zm-fab-ico" aria-hidden="true"><IconoEstado id={estadoCarta.id} /></span>
                <span className="zm-fab-txt"><small>{on ? `activo · ${estadoCarta.dur}` : estadoCarta.gastaUso && actual.uses ? (quedan(actual) > 0 ? 'gasta 1 uso' : 'sin usos') : estadoCarta.dur}</small><b>{on ? 'Terminar' : estadoCarta.id === 'furia' ? 'Entrar en Furia' : `Activar`}</b></span>
              </button>
            ); })()}
            {op && (() => { const t = textoFab(op); return <button className={`zm-fab ${op.tipo === 'nada' ? 'is-off' : ''} ${op.tipo === 'gratis' ? 'is-free' : ''}`} disabled={op.tipo === 'nada'} onClick={() => lanzar(actual)}><span className="zm-fab-ico" aria-hidden="true">✦</span><span className="zm-fab-txt"><small>{t.chico}</small><b>{t.grande}</b></span></button>; })()}
          </div>
        )}
      </div>
      )}

    </div>
  );

  // ======================================================================
  const panelFiltros = (
    <>
      <div className={`zm-backdrop ${drawer ? 'is-open' : ''}`} onClick={() => setDrawer(false)} aria-hidden="true" />
      <aside className={`zm-drawer ${drawer ? 'is-open' : ''}`} aria-hidden={!drawer} aria-label="Búsqueda y filtros">
        <div className="zm-drawer-head">
          <h3>Buscar en el mazo</h3>
          <button onClick={() => setDrawer(false)} aria-label="Cerrar filtros">×</button>
        </div>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="escudo, ventaja, 2d6…"
          aria-label="Buscar carta"
        />
        <h4>Tipo de carta</h4>
        <div className="zm-drawer-list">
          {tiposTodos.map((t) => {
            const n = conteoTipo(t.key);
            if (t.key !== 'all' && !n) return null;
            return (
              <button key={t.key} className={tipo === t.key ? 'is-on' : ''} onClick={() => setTipo(t.key)}>
                <span>{t.label}</span><small>{n}</small>
              </button>
            );
          })}
        </div>
        <h4>Cómo se usa</h4>
        <div className="zm-drawer-list">
          {ACCIONES.map((a) => (
            <button key={a.key} className={accion === a.key ? 'is-on' : ''} onClick={() => setAccion(a.key)}>
              <span>{a.label}</span><small>{conteoAccion(a.key)}</small>
            </button>
          ))}
        </div>
        <div className="zm-drawer-foot">
          <button className="zm-link" onClick={limpiar}>Limpiar filtros</button>
          <button className="zm-btn" onClick={() => setDrawer(false)}>Ver {visibles.length} cartas</button>
        </div>
      </aside>
    </>
  );

  return createPortal(
    <div className={`zm-overlay${liga ? ' zm-liga' : ''}${activos.some((a) => a.id === 'furia') ? ' en-furia' : ''}`} role="dialog" aria-modal="true" aria-label="Modo mazo"
      style={liga?.faccion ? { '--fac': liga.faccion.color, '--fac2': liga.faccion.color2 } : undefined}>
      <header className="zm-head">
        <button className="zm-close" onClick={onClose} aria-label="Salir del modo mazo">×</button>
        <div className="zm-title">
          <small>Mazo de</small>
          <h1>{title}</h1>
        </div>
        <span className="zm-head-sigil" aria-hidden="true"><Sigil size={40} /></span>
      </header>
      {activos.length > 0 && (
        // Señal siempre visible (también viendo las cartas) de los estados en curso
        <div className="zm-estados-bar">
          {activos.map((a) => { const def = disponibles.find((x) => x.id === a.id); return (
            <button key={a.id} className={`zm-estado-chip is-${a.id}`} style={tinteEstado(def.color)} onClick={() => { setView('home'); setEfAbierto(true); setTimeout(() => document.getElementById('zm-efectos')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); }}>
              <IconoEstado id={def.id} /> {def.aviso}
            </button>
          ); })}
        </div>
      )}

      <main className="zm-body">{view === 'home' ? vistaPersonaje : vistaCartas}</main>

      <nav className="zm-tabs" aria-label="Secciones del modo mazo">
        <button className={view === 'home' ? 'is-on' : ''} onClick={() => setView('home')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-7 9a7 7 0 0 1 14 0z" /></svg>
          Personaje
        </button>
        <button className={view === 'cards' ? 'is-on' : ''} onClick={() => setView('cards')}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm5 5l-3 4 3 4 3-4z" /></svg>
          Cartas
        </button>
      </nav>

      {view === 'cards' && panelFiltros}

      {saber && (
        <SaberArcano origen={saber === 'Buscar' ? '' : saber} onCerrar={() => setSaber(null)}
          fuentes={saber === 'Buscar' ? cards.filter((c) => !c.hidden && daSaber(c)) : cards.filter((c) => c.name === saber)}
          extras={cards.filter((c) => c.kind === 'spell' && c.custom).map((c) => ({ id: c.spellId, name: c.name, en: c.en || '', lvl: c.spellLevel || 0, school: c.school || '', d: c.conc ? `Conc., ${c.conc.dur}` : '', desc: c.desc || '', right: c.right || '', r: c.rango || '' }))} />
      )}
      {tirada && <Dados key={JSON.stringify(tirada)} tirada={tirada} onCerrar={() => setTirada(null)} onAplicar={(n, tipo) => { if (tipo === 'PG temporales') ponerTemp(n, tirada.titulo); else set((e) => ({ hp: Math.min(hpMax, Math.min(hpMax, e.hp == null ? hpMax : e.hp) + n) })); }} extras={(stats?.rolls || []).filter((r) => r.grupo === 'Extras al impactar').map((r) => ({ id: r.name, name: r.name, dmg: r.dmg, tipo: r.tipo, tipos: r.tipos }))} />}

      {cambioConc && estado.conc && (() => {
        const v = estado.conc;
        const quedanR = Math.max(0, v.rondas - v.ronda + 1);
        const mismo = v.key === cambioConc.key;
        return (
          <div className="zd-back" onClick={(e) => e.target === e.currentTarget && setCambioConc(null)}>
            <section className="zd-panel zm-conc-pop" role="alertdialog" aria-label="Cambiar de concentración">
              <p className="eyebrow">Concentración</p>
              <h2>{mismo ? `Volver a lanzar ${v.name}` : `¿Soltar ${v.name}?`}</h2>
              <p>Te estás concentrando en <b>{v.name}</b> · {v.dur}, ronda {Math.min(v.ronda, v.rondas)} de {v.rondas} · {quedanR ? `le quedan ${tiempoRondas(quedanR)}` : 'ya debería haber terminado'}.</p>
              <p>{mismo ? 'Lanzarlo de nuevo reinicia su duración; el efecto anterior termina.' : <>Si lanzas <b>{cambioConc.name}</b> ({cambioConc.conc.dur}), <b>{v.name}</b> termina ahora.</>} {cambioConc.spellLevel > 0 ? 'Lo que gastaste en el anterior no se recupera.' : ''}</p>
              <div className="zd-botones">
                <button className="zd-btn zd-btn-main" onClick={() => { const c = cambioConc; setCambioConc(null); lanzar(c, true); }}>
                  <span>{mismo ? `◉ ${v.name} · reinicia la duración` : `◉ suelta ${v.name} · lanza ${cambioConc.name}`}</span><b>{mismo ? 'Lanzar de nuevo' : 'Cambiar concentración'}</b>
                </button>
                <button className="zd-btn zd-btn-ghost" onClick={() => setCambioConc(null)}><span>mantener</span><b>Cancelar</b></button>
              </div>
            </section>
          </div>
        );
      })()}
      {hojaPreparar && preparar && (
        <div className="zm-sheet-back" onClick={(e) => e.target === e.currentTarget && setHojaPreparar(false)}>
          <section className="zm-sheet" role="dialog" aria-label="Preparar conjuros">
            <p className="eyebrow">Descanso largo completado</p>
            <h2>¿Cambias tus conjuros preparados?</h2>
            <p className="zm-small">PG, espacios y usos ya se recuperaron. Marca los conjuros {preparar.esMago ? 'de tu libro ' : ''}que llevarás hoy: solo esos aparecen en tus cartas.</p>
            <div className="zm-sheet-list">
              <PrepararConjuros compacto pool={preparar.pool} preparados={preparar.preparados} max={preparar.max} esMago={preparar.esMago} onCambio={onPreparar} />
            </div>
            <button className="zm-cast" onClick={() => setHojaPreparar(false)}>Listo</button>
          </section>
        </div>
      )}
    </div>,
    document.body,
  );
}

// ---------- Salvaciones, habilidades y pruebas de característica ----------
// Duración legible a partir de rondas (1 ronda = 6 s)
function tiempoRondas(r) {
  if (r < 10) return `${r} ronda${r === 1 ? '' : 's'}`;
  if (r < 600) return `${r} rondas (~${Math.ceil(r / 10)} min)`;
  return `~${Math.round((r / 600) * 10) / 10} h`;
}

// Conjuro de concentración activo: rondas, salvación al recibir daño y soltar
function PanelConc({ conc, dano, aviso, onRonda, onSoltar, onMantener, onSalvar, onVer, onCerrarAviso }) {
  if (!conc) {
    return (
      <section className="zm-panel zm-conc is-fin" role="status">
        <p className="zm-conc-aviso">{aviso}</p>
        <button className="zm-chip-btn" onClick={onCerrarAviso}>Entendido</button>
      </section>
    );
  }
  const acabo = conc.ronda > conc.rondas;
  return (
    <section className={`zm-panel zm-conc ${acabo ? 'is-fin' : ''}`} aria-label="Concentración">
      <div className="zm-conc-cab">
        <span className="zm-conc-ico" aria-hidden="true">◉</span>
        <div className="zm-conc-txt">
          <p className="eyebrow">Concentrado en</p>
          <button className="zm-conc-nom" onClick={onVer}>{conc.name} <span aria-hidden="true">›</span></button>
          <small>{acabo ? `Duraba ${conc.dur}: ya terminó.` : `${conc.dur} · quedan ${tiempoRondas(conc.rondas - conc.ronda + 1)}`}</small>
        </div>
        {conc.rondas <= 100 && !acabo && (
          <div className="zm-conc-ronda" aria-label="Ronda">
            <span>ronda</span>
            <div>
              <button onClick={() => onRonda(-1)} aria-label="Ronda anterior">−</button>
              <b>{conc.ronda}<small>/{conc.rondas}</small></b>
              <button onClick={() => onRonda(1)} aria-label="Siguiente ronda">+</button>
            </div>
          </div>
        )}
      </div>
      {dano && !acabo && (
        <div className="zm-conc-dano">
          <p>Recibiste <b>{dano.dano}</b> de daño: salvación de Constitución <b>CD {dano.cd}</b> o pierdes la concentración.</p>
          <div className="zm-conc-acc">
            <button className="zm-chip-btn is-main" onClick={onSalvar}>Tirar salvación</button>
            <button className="zm-chip-btn" onClick={onMantener}>La pasé</button>
            <button className="zm-chip-btn is-mal" onClick={() => onSoltar('fallaste la salvación')}>Fallé</button>
          </div>
        </div>
      )}
      <div className="zm-conc-acc">
        {acabo
          ? <button className="zm-chip-btn is-main" onClick={() => onSoltar('')}>Quitar</button>
          : <button className="zm-chip-btn" onClick={() => onSoltar('')}>Terminar concentración</button>}
      </div>
      {!acabo && <p className="zm-small">Solo un conjuro de concentración a la vez. También se pierde si quedas Incapacitado.</p>}
    </section>
  );
}

const NOMBRE_CAR = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };
const masMenos = (n) => (n >= 0 ? `+${n}` : `${n}`);

function Pruebas({ pruebas: base, onTirar, estadoVent = { salv: {}, prueba: {} } }) {
  const [todas, setTodas] = useState(false);
  // Ventajas de los estados activos (Furia: FUE; Esquivar: salvaciones de DES)
  const pruebas = {
    ...base,
    salvaciones: base.salvaciones.map((x) => (estadoVent.salv[x.ab] ? { ...x, ventaja: [...(x.ventaja || []), ...estadoVent.salv[x.ab]],
      // la condicional «con Furia activa» ya está cubierta por el estado activo
      ventajaSi: (x.ventajaSi || []).filter((v) => !estadoVent.salv[x.ab].includes(v.fuente)) } : x)),
  };
  const ventPrueba = (ab) => estadoVent.prueba[ab] || [];
  const tirar = (titulo, mod, prueba, desglose, ventaja = 'normal', notas = []) => onTirar({ titulo, tipo: 'golpe', golpe: mod, prueba, desglose, ventaja, notasVentaja: notas });
  const suyas = pruebas.habilidades.filter((h) => h.nivel);
  const resto = pruebas.habilidades.filter((h) => !h.nivel);
  const chipHab = (h) => (
    <button key={h.name} className={`zm-prueba is-${h.nivel || 'nada'}`} onClick={() => tirar(h.name, h.mod, `Prueba de habilidad · ${NOMBRE_CAR[h.ab]}`, h.desglose, ventPrueba(h.ab).length ? 'ventaja' : 'normal', ventPrueba(h.ab).map((f) => `Ventaja por ${f}`))}>
      <span className="zm-prueba-nom">{h.name}<small>{h.ab}{h.nivel === 'pericia' ? ' · pericia' : h.nivel === 'comp' ? ' · competente' : ''}</small></span>
      <b>{masMenos(h.mod)}</b>
    </button>
  );
  return (
    <section className="zm-panel zm-pruebas">
      <p className="eyebrow">Salvaciones y habilidades</p>
      <p className="zm-small">Toca una para tirar el d20. En la tirada eliges Ventaja o Desventaja si hace falta.</p>
      <h4 className="zm-pruebas-tit">Tiradas de salvación</h4>
      <div className="zm-pruebas-salv">
        {pruebas.salvaciones.map((x) => (
          <button key={x.ab} className={`zm-prueba is-${x.comp ? 'comp' : 'nada'}${x.ventaja?.length ? ' has-vent' : x.ventajaSi?.length ? ' has-vent-si' : ''}`}
            onClick={() => tirar(`Salvación de ${NOMBRE_CAR[x.ab]}`, x.mod, 'Tirada de salvación', x.desglose, x.ventaja?.length ? 'ventaja' : 'normal', [...(x.ventaja || []).map((f) => `Ventaja por ${f}`), ...(x.ventajaSi || []).map((v) => `Ventaja ${v.cuando} (${v.fuente})`)])}
            title={[x.comp ? 'Competente' : '', ...(x.ventaja || []).map((f) => `Ventaja: ${f}`), ...(x.ventajaSi || []).map((v) => `Ventaja ${v.cuando}: ${v.fuente}`)].filter(Boolean).join(' · ')}>
            <span className="zm-prueba-nom">{x.ab}{x.comp && <i aria-label="competente">●</i>}{x.ventaja?.length ? <em className="zm-vent" aria-label="con ventaja">V</em> : x.ventajaSi?.length ? <em className="zm-vent is-si" aria-label="ventaja en algunos casos">V*</em> : null}</span>
            <b>{masMenos(x.mod)}</b>
          </button>
        ))}
      </div>
      {(pruebas.salvaciones.some((x) => x.ventaja?.length || x.ventajaSi?.length) || pruebas.ventajasGenerales?.length > 0) && (
        <ul className="zm-ventajas">
          {Object.entries(pruebas.salvaciones.reduce((m, x) => { (x.ventaja || []).forEach((f) => { (m[f] = m[f] || []).push(x.ab); }); return m; }, {}))
            .map(([f, abs]) => <li key={'a' + f}><em className="zm-vent">V</em> <b>{abs.join(', ').replace(/, ([^,]+)$/, ' y $1')}</b> siempre: {f}</li>)}
          {pruebas.salvaciones.flatMap((x) => (x.ventajaSi || []).map((v) => <li key={'c' + x.ab + v.fuente}><em className="zm-vent is-si">V*</em> <b>{NOMBRE_CAR[x.ab]}</b> {v.cuando}: {v.fuente}</li>))}
          {(pruebas.ventajasGenerales || []).map((v) => <li key={'g' + v.fuente}><em className="zm-vent is-si">V*</em> Cualquier salvación {v.cuando}: {v.fuente}</li>)}
        </ul>
      )}
      {suyas.length > 0 && (
        <>
          <h4 className="zm-pruebas-tit">Tus habilidades</h4>
          <div className="zm-pruebas-hab">{suyas.map(chipHab)}</div>
        </>
      )}
      <button className="zm-pruebas-mas" onClick={() => setTodas((v) => !v)} aria-expanded={todas}>
        {todas ? 'Ocultar el resto' : `Ver todas las habilidades y pruebas (${resto.length + 6})`} <span aria-hidden="true">{todas ? '▴' : '▾'}</span>
      </button>
      {todas && (
        <>
          <h4 className="zm-pruebas-tit">Otras habilidades</h4>
          <div className="zm-pruebas-hab">{resto.map(chipHab)}</div>
          <h4 className="zm-pruebas-tit">Pruebas de característica</h4>
          <div className="zm-pruebas-salv">
            {pruebas.caracteristicas.map((x) => (
              <button key={x.ab} className="zm-prueba is-nada" onClick={() => tirar(`Prueba de ${NOMBRE_CAR[x.ab]}`, x.mod, 'Prueba de característica', x.desglose, ventPrueba(x.ab).length ? 'ventaja' : 'normal', ventPrueba(x.ab).map((f) => `Ventaja por ${f}`))}>
                <span className="zm-prueba-nom">{x.ab}</span><b>{masMenos(x.mod)}</b>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

// Íconos de los estados y efectos (trazo fino, con el color del estado): sin emojis, se ven igual en todo dispositivo
const ICONOS_ESTADO = {
  furia: <path d="M12 3c.8 3.2 4.6 5 4.6 9.4a4.6 4.6 0 0 1-9.2 0c0-2.2 1-3.4 2.1-4.3.2 1.7 1 2.7 2 3.1-.2-3.2.4-5.6.5-8.2z" />,
  temerario: <path d="M5 4l10 10M19 4L9 14M13.5 15.5l3 3M10.5 15.5l-3 3M15 19l4-4M9 19l-4-4" />,
  'arma-sagrada': <><circle cx="12" cy="12" r="3.2" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" /></>,
  'cancion-espada': <><path d="M9 17.5V6l10-2v11.5" /><circle cx="6.8" cy="17.5" r="2.3" /><circle cx="16.8" cy="15.5" r="2.3" /></>,
  'forma-salvaje': <><ellipse cx="12" cy="15.5" rx="4" ry="3.4" /><circle cx="6.2" cy="10.5" r="1.7" /><circle cx="9.6" cy="6.9" r="1.7" /><circle cx="14.4" cy="6.9" r="1.7" /><circle cx="17.8" cy="10.5" r="1.7" /></>,
  esquivar: <path d="M12 3l7 3v5.2c0 4.6-3 7.8-7 9.8-4-2-7-5.2-7-9.8V6z" />,
  conjuro: <path d="M12 3.5l1.9 6.6 6.6 1.9-6.6 1.9-1.9 6.6-1.9-6.6-6.6-1.9 6.6-1.9z" />,
  conc: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></>,
};
function IconoEstado({ id }) {
  return <svg className="zm-ef-ico" viewBox="0 0 24 24" aria-hidden="true">{ICONOS_ESTADO[id] || ICONOS_ESTADO.conjuro}</svg>;
}
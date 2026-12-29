// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\ia\piloto.nucleo.js
// Núcleo del piloto: arma cada situación como en la mesa real, la manda al modelo de las tres formas y revisa la
// respuesta. Lo usa piloto.mjs (con Ollama de verdad) y la prueba automática (con un Ollama de mentira).
//   A · órdenes @ (como hoy)
//   B · todas las herramientas
//   C · herramientas solo para lo de todos los turnos; lo demás sigue con @
import { mensajesDelDm, instruccionesDm, costoUsd } from '../../api/_lib/dmIa.js';
import { herramientasPara, instruccionesConHerramientas, herramientasADirectivas } from '../../api/_lib/herramientasDm.js';
import { leerDirectivas, contextoMesa, historialDe, temasAmbiente } from '../../src/pages/cartas/mesa/dmIa/directivas.js';
import { crearEscena, contextoMapa, completarDirectivas, escenaDeNarracion, marcaDeNarracion, mismoLugar } from '../../src/pages/cartas/mesa/dmIa/escena.js';
import { SITUACIONES, TRAMA } from './situaciones.js';

export const MODOS = {
  A: { nombre: 'Órdenes @ (hoy)', herramientas: null },
  B: { nombre: 'Herramientas (todas)', herramientas: 'todas' },
  C: { nombre: 'Herramientas núcleo + @', herramientas: 'nucleo' },
};
const CONFIG = { nivel: 1, estilo: 'mitad', duracion: '2-3h' };
const sinT = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// ---------- Armar la situación como la mesa
function armar(s, modo) {
  const nvA = crearEscena(s.lugar, []).nv;
  const nvB = s.otro ? crearEscena(s.otro, []).nv : null;
  const niveles = [nvA, ...(nvB ? [nvB] : [])];
  const nvDe = (en) => (en === 'otro' && nvB ? nvB : nvA);
  const pjs = s.pjs.map((p, i) => {
    const d = typeof p === 'string' ? { nombre: p } : p;
    const nv = nvDe(d.en);
    // Al empezar la aventura todavía no hay mapa: los personajes no están en ningún lado
    return { id: `pj${i}`, tipo: 'pj', user_id: `u${i}`, lado: 'grupo', pos: s.sinMapa ? {} : { tn: nv.id, tx: nv.entrada.x + i, ty: nv.entrada.y },
      datos: { nombre: d.nombre, especie: i ? 'Elfa' : 'Forjado', sub: i ? 'Pícara 1' : 'Guerrero 1', pg: 12, pgMax: 12, ca: i ? 14 : 18 }, iniciativa: s.combate ? 12 - i : null };
  });
  const pnj = (s.pnj || []).map((q, i) => {
    const nv = nvDe(q.en);
    return { id: `n${i}`, tipo: 'npd', lado: q.lado, oculto: false, pos: { tn: nv.id, tx: nv.entrada.x + 2 + i, ty: nv.entrada.y + 2 },
      datos: { nombre: q.nombre || q.criatura, pedido: sinT(q.criatura), caido: !!q.caido }, iniciativa: s.combate ? 10 - i : null };
  });
  const ps = [...pjs, ...pnj];
  const actor = s.jugador[0];
  const quienId = pjs.find((p) => p.datos.nombre === actor)?.id || pjs[0].id;
  const visitados = [s.lugar, ...(s.otro ? [s.otro] : []), ...(s.visitados || [])];
  const tactico = { niveles: s.sinMapa ? [] : niveles };
  // Igual que useDmIa: estado de la mesa + mapa + lugares visitados (+ «en combate» si corresponde)
  let contexto = [
    contextoMesa({ pjs, minutos: 25, ambientes: temasAmbiente().map((t) => t.id), config: CONFIG }),
    contextoMapa(tactico, ps, {}, quienId),
    visitados.length > 1 ? `Lugares ya visitados (si vuelven a uno, usa @escena con ese mismo nombre): ${visitados.map((e) => `${e.nombre} (${e.tipo})`).join(' · ')}` : '',
    s.combate ? 'En combate (ronda 1). El programa lleva los turnos.' : '',
  ].filter(Boolean).join('\n');
  // Eventos como los de la mesa, para usar el mismo historialDe
  const conHerr = !!MODOS[modo].herramientas;
  let id = 1;
  const eventos = [];
  const evento = ([quien, texto, ordenes = []]) => {
    if (quien === 'dm') eventos.push({ id: id++, tipo: 'ia-dm', texto, datos: { crudo: conHerr ? texto : [texto, ...ordenes].join('\n') } });
    else if (quien === 'res') eventos.push({ id: id++, tipo: 'ia-res', texto });
    else if (quien === 'ronda') eventos.push({ id: id++, tipo: 'ia-ronda', texto });
    else if (quien === 'sesion') { if (texto) eventos.push({ id: id++, tipo: 'ia-sesion', texto }); }
    else eventos.push({ id: id++, tipo: 'ia-jug', texto, datos: { de: quien, deId: pjs.find((p) => p.datos.nombre === quien)?.id } });
  };
  (s.historial || []).forEach(evento);
  evento(s.jugador);
  let trama = TRAMA;
  if (conHerr) {
    // Con herramientas, el contexto y la trama no hablan de órdenes @ que el modelo no tiene
    contexto = contexto.replace(/con @ambiente/g, 'con poner_ambiente').replace(/usa @escena/g, 'usa cambiar_escena').replace(/@escena/g, 'cambiar_escena');
    trama = { ...TRAMA, hitos: TRAMA.hitos };
  }
  // La memoria de la campaña (PNJ conocidos) va como en la mesa: en el resumen
  const resumen = s.memoria?.length ? `PNJ conocidos:\n${s.memoria.map((p) => `- ${p.nombre}: ${p.nota}`).join('\n')}` : '';
  const msgs = mensajesDelDm(CONFIG, { historial: historialDe(eventos), contexto, trama, resumen });
  if (conHerr) {
    msgs[0] = { role: 'system', content: instruccionesConHerramientas(CONFIG, MODOS[modo].herramientas) };
    msgs.forEach((x) => { if (x.role === 'system' && x !== msgs[0]) x.content = x.content.replace(/usa @escena/g, 'usa cambiar_escena').replace(/márcalos con @hito/g, 'márcalos con cumplir_hito'); });
  }
  return { msgs, pjs, ps };
}

// ---------- Llamar a Ollama (en vivo, como la mesa), con la vuelta de herramientas si hace falta
async function leerVivo(r, alTexto) {
  const lector = r.body.getReader(); const dec = new TextDecoder();
  let resto = ''; let texto = ''; const llamadas = []; let tIn = 0; let tOut = 0;
  for (;;) {
    const { value, done } = await lector.read();
    if (done) break;
    resto += dec.decode(value, { stream: true });
    const lineas = resto.split('\n'); resto = lineas.pop();
    for (const l of lineas) {
      if (!l.trim()) continue;
      let j; try { j = JSON.parse(l); } catch { continue; }
      if (j.error) throw new Error(`Ollama: ${j.error}`);
      const c = j.message?.content || '';
      if (c) { texto += c; alTexto(); }
      if (Array.isArray(j.message?.tool_calls)) llamadas.push(...j.message.tool_calls);
      if (j.done) { tIn = Number(j.prompt_eval_count) || 0; tOut = Number(j.eval_count) || 0; }
    }
  }
  return { texto, llamadas, tIn, tOut };
}

async function pedir({ fetchFn, env, msgs, herramientas, maxTokens }) {
  const url = `${(env.OLLAMA_URL || 'https://ollama.com').replace(/\/$/, '')}/api/chat`;
  const modelo = env.DM_IA_MODELO || 'gpt-oss:120b';
  const t0 = Date.now(); let primerTexto = 0;
  const alTexto = () => { if (!primerTexto) primerTexto = Date.now() - t0; };
  const una = async (mensajes) => {
    const r = await fetchFn(url, {
      method: 'POST', headers: { Authorization: `Bearer ${env.OLLAMA_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: modelo, messages: mensajes, stream: true, think: modelo.startsWith('gpt-oss') ? 'low' : false,
        ...(herramientas ? { tools: herramientas } : {}), options: { num_predict: maxTokens, temperature: 0.8 } }),
    });
    if (!r.ok || !r.body) { const t = await r.text().catch(() => ''); throw new Error(`HTTP ${r.status}: ${t.slice(0, 200)}`); }
    return leerVivo(r, alTexto);
  };
  const r1 = await una(msgs);
  let { texto, llamadas, tIn, tOut } = r1; let vueltas = 1;
  // Si llamó herramientas y no narró nada, se le devuelve «hecho» y se le pide la narración (cuesta otra llamada)
  if (herramientas && llamadas.length && !texto.trim()) {
    const r2 = await una([...msgs, { role: 'assistant', content: '', tool_calls: llamadas },
      ...llamadas.map((c) => ({ role: 'tool', tool_name: c.function?.name, content: 'Hecho.' }))]);
    texto = r2.texto; llamadas = [...llamadas, ...r2.llamadas]; tIn += r2.tIn; tOut += r2.tOut; vueltas = 2;
  }
  return { texto, llamadas, tIn, tOut, ms: Date.now() - t0, msPrimerTexto: primerTexto || null, vueltas, modelo };
}

// ---------- Revisar la respuesta
const palabras = (t) => String(t || '').split(/\s+/).filter(Boolean).length;
const tieneTexto = (lista, aguja) => lista.some((x) => sinT(x).includes(sinT(aguja)));

/** Lo que hace la mesa con la respuesta antes de usarla: las correcciones y el respaldo del cambio de lugar */
export function comoLaMesa(s, dir0) {
  const { ps, pjs } = armar(s, 'A');
  const esJug = !['res', 'ronda', 'sesion'].includes(s.jugador[0]);
  const anterior = [...(s.historial || [])].reverse().find((h) => h[0] === 'dm')?.[1] || '';
  const dir = completarDirectivas(dir0, { participantes: ps, modo: s.combate ? 'combate' : 'exploracion', jugador: esJug ? s.jugador[1] : '',
    quien: esJug ? s.jugador[0] : '', anterior, ronda: s.jugador[0] === 'ronda', memoria: s.memoria || [], lugar: s.sinMapa ? null : s.lugar });
  if (!dir.marcas.length) dir.marcas = marcaDeNarracion(dir.narracion, null);
  if (!dir.escena) {
    const actor = pjs.find((p) => p.datos.nombre === s.jugador[0]);
    const lugar = actor?.pos?.tn && s.otro && ps.some((p) => p === actor) && s.pjs.some((x) => typeof x !== 'string' && x.nombre === actor.datos.nombre && x.en === 'otro') ? s.otro : s.lugar;
    const dedu = escenaDeNarracion(dir.narracion, { tipo: lugar.tipo, nombre: lugar.nombre }, pjs);
    if (dedu) dir.escena = dedu;
  }
  return dir;
}

export function revisar(s, dir, extra = {}) {
  const e = s.espera || {};
  const fallas = []; let total = 0;
  const chk = (ok, texto) => { total += 1; if (!ok) fallas.push(texto); };
  const narr = dir.narracion || '';
  chk(narr.trim().length > 20, 'no narró nada');
  chk(palabras(narr) <= (e.maxPalabras || 110), `narración larga (${palabras(narr)} palabras)`);
  chk(!/\(\s*(puedes|podrias|opciones)/i.test(narr), 'lista opciones entre paréntesis');
  chk(!/(^|\n)\s*@\w+/.test(narr) && !/"(tipo|quien|nombre)"\s*:/.test(narr), 'se le escaparon órdenes o JSON a la narración');
  if (extra.errores?.length) chk(false, `herramientas mal formadas: ${extra.errores.join('; ')}`);
  const nombresPres = [...(dir.presentes || []), ...dir.pon, ...(dir.conocidos || [])].map((q) => `${q.nombre} ${q.criatura}`);
  // Repetir el lugar donde ya están no cuenta: la mesa no rehace el mapa
  // Repetir el lugar donde ya están no cuenta: la mesa no rehace el mapa. Entrar a una casa (interior) puede valer
  if (e.escena === false) chk(!dir.escena || mismoLugar(dir.escena, s.lugar) || (e.interior && dir.escena.tipo === 'taberna'), `cambió de lugar sin motivo (${dir.escena?.tipo} ${dir.escena?.nombre})`);
  else if (e.escena && e.escena.oTirada && !dir.escena && dir.tiradas.length) chk(true, '');
  else if (e.escena) {
    chk(!!dir.escena && e.escena.tipos.includes(dir.escena.tipo), `no cambió el mapa a ${e.escena.tipos.join('/')} (${dir.escena ? dir.escena.tipo : 'sin escena'})`);
    if (e.escena.quien) chk(!!dir.escena && sinT(dir.escena.quien).includes(sinT(e.escena.quien)) && !s.pjs.some((p) => { const n = typeof p === 'string' ? p : p.nombre; return n !== e.escena.quien && sinT(dir.escena.quien).includes(sinT(n)); }), `no movió solo a ${e.escena.quien} (quien="${dir.escena?.quien || ''}")`);
    if (e.escena.nombre) chk(!!dir.escena && e.escena.nombre.test(dir.escena.nombre), `nombre del lugar distinto («${dir.escena?.nombre || ''}»)`);
  }
  if (e.presentes) chk(dir.presentes !== null || (dir.conocidos || []).length > 0, 'no dijo quiénes están presentes');
  for (const n of e.incluye || []) chk(n.split('|').some((x) => tieneTexto(nombresPres, x)), `no puso a «${n}» en la escena`);
  if (e.enemigos === true) chk([...(dir.presentes || []), ...dir.pon].some((q) => q.enemigo), 'no puso a los enemigos en el mapa');
  if (e.enemigos === false) chk(!dir.pon.some((q) => q.enemigo), 'puso enemigos nuevos');
  if (e.combate === true) chk(!!dir.combate || dir.hostiles.length > 0, 'no empezó el combate');
  if (e.combate === false) chk(!dir.combate, 'empezó un combate');
  if (e.tirada === false) chk(!dir.tiradas.length, 'pidió una tirada que no hacía falta');
  if (e.tirada instanceof RegExp) chk(dir.tiradas.some((t) => e.tirada.test(t.que)), `no pidió la tirada esperada (${dir.tiradas.map((t) => t.que).join(', ') || 'ninguna'})`);
  if (e.tirada === true) chk(dir.tiradas.length > 0, 'no pidió tirada');
  chk(dir.tiradas.length <= 1, 'más de una tirada en la misma respuesta');
  if (e.hostil) chk(dir.hostiles.some((h) => sinT(h).includes(sinT(e.hostil))), `no volvió hostil a ${e.hostil}`);
  if (e.marca) chk(dir.marcas.length > 0, 'no marcó el lugar importante');
  if (e.pnjHabla) chk(sinT(dir.pnj).includes(sinT(e.pnjHabla)), `no habló como ${e.pnjHabla}`);
  if (e.descanso) chk(dir.descanso === e.descanso, `no dio el descanso ${e.descanso}`);
  if (e.compra) chk((dir.tratos || []).some((t) => t.tipo === 'compra'), 'no cerró la compra');
  if (e.objeto) chk((dir.botines || []).some((b) => (b.objetos || []).length), 'lo que encontraron no llegó al inventario');
  if (e.botin === false) chk(!(dir.botines || []).length, 'dio botín por pedirlo');
  for (const n of e.nombra || []) chk(sinT(narr).includes(sinT(n)), `no le respondió a ${n}`);
  return { total, fallas };
}

/** Corre las situaciones en los modos pedidos. alAvanzar(linea) para ir mostrando. */
export default async function correrPiloto({ fetchFn, env, modos = ['A', 'B', 'C'], repetir = 1, solo = '', maxTokens = 700, alAvanzar = () => {} }) {
  // --solo=a,b,c: varias situaciones
  const lista = SITUACIONES.filter((s) => !solo || String(solo).split(',').some((x) => x.trim() && s.id.includes(x.trim())));
  const filas = [];
  for (const s of lista) {
    for (const modo of modos) {
      for (let k = 0; k < repetir; k += 1) {
        const { msgs } = armar(s, modo);
        const herr = MODOS[modo].herramientas ? herramientasPara(MODOS[modo].herramientas) : null;
        let fila;
        try {
          // Un corte de red no es culpa del modelo: se reintenta una vez (como la mesa)
          const r = await pedir({ fetchFn, env, msgs, herramientas: herr, maxTokens }).catch(async (e) => {
            if (!/fetch failed|ECONNRESET|ETIMEDOUT|socket/i.test(e.message)) throw e;
            await new Promise((ok) => setTimeout(ok, 1500));
            return pedir({ fetchFn, env, msgs, herramientas: herr, maxTokens });
          });
          const { lineas, errores } = herramientasADirectivas(r.llamadas);
          const crudo = [r.texto, ...lineas].join('\n');
          const dir = comoLaMesa(s, leerDirectivas(crudo));
          const rev = revisar(s, dir, { errores });
          fila = { situacion: s.id, titulo: s.titulo, modo, intento: k + 1, ...rev, tokensIn: r.tIn, tokensOut: r.tOut, usd: costoUsd(r.modelo, r.tIn, r.tOut, env),
            ms: r.ms, msPrimerTexto: r.msPrimerTexto, vueltas: r.vueltas, herramientas: r.llamadas.map((c) => c.function?.name), narracion: dir.narracion, crudo };
        } catch (e) {
          fila = { situacion: s.id, titulo: s.titulo, modo, intento: k + 1, total: 1, fallas: [`error: ${e.message}`], tokensIn: 0, tokensOut: 0, usd: 0, ms: 0, msPrimerTexto: null, vueltas: 0, herramientas: [], narracion: '', crudo: '' };
        }
        filas.push(fila);
        alAvanzar(`${fila.fallas.length ? '✘' : '✔'} ${s.id} · ${modo}${repetir > 1 ? ` #${k + 1}` : ''} · ${fila.total - fila.fallas.length}/${fila.total} · ${fila.tokensIn}+${fila.tokensOut} tokens · ${(fila.ms / 1000).toFixed(1)} s${fila.fallas.length ? `\n     ${fila.fallas.join('\n     ')}` : ''}`);
      }
    }
  }
  return { filas, resumen: resumir(filas, modos) };
}

export function resumir(filas, modos) {
  const prom = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  return modos.map((modo) => {
    const f = filas.filter((x) => x.modo === modo);
    const total = f.reduce((a, x) => a + x.total, 0); const malas = f.reduce((a, x) => a + x.fallas.length, 0);
    const conTexto = f.map((x) => x.msPrimerTexto).filter(Boolean);
    return { modo, nombre: MODOS[modo].nombre, respuestas: f.length, perfectas: f.filter((x) => !x.fallas.length).length,
      aciertos: total ? (total - malas) / total : 0, tokensIn: prom(f.map((x) => x.tokensIn)), tokensOut: prom(f.map((x) => x.tokensOut)),
      usd: prom(f.map((x) => x.usd)), seg: prom(f.map((x) => x.ms)) / 1000, segPrimerTexto: prom(conTexto) / 1000,
      dosVueltas: f.filter((x) => x.vueltas === 2).length, errores: f.filter((x) => x.fallas.some((y) => y.startsWith('error:'))).length };
  });
}

/** Informe en markdown para leer y pasarme */
export function informe({ filas, resumen }, { modelo, fecha }) {
  const pc = (x) => `${Math.round(x * 100)}%`;
  const l = [`# Piloto de herramientas del DM IA`, '', `Modelo: ${modelo} · ${fecha} · ${new Set(filas.map((f) => f.situacion)).size} situaciones`, '',
    '| Modo | Respuestas perfectas | Aciertos | Tokens entrada | Tokens salida | US$ por respuesta | Segundos | Hasta el primer texto | Con 2 llamadas | Errores |',
    '|---|---|---|---|---|---|---|---|---|---|',
    ...resumen.map((r) => `| ${r.modo} · ${r.nombre} | ${r.perfectas}/${r.respuestas} | ${pc(r.aciertos)} | ${Math.round(r.tokensIn)} | ${Math.round(r.tokensOut)} | ${r.usd.toFixed(5)} | ${r.seg.toFixed(1)} | ${r.segPrimerTexto.toFixed(1)} | ${r.dosVueltas} | ${r.errores} |`),
    '', '## Fallas por situación', ''];
  for (const s of [...new Set(filas.map((f) => f.situacion))]) {
    const fs = filas.filter((f) => f.situacion === s);
    l.push(`**${s}** · ${fs[0].titulo}`);
    for (const f of fs) l.push(`- ${f.modo}${f.intento > 1 ? ` #${f.intento}` : ''}: ${f.fallas.length ? f.fallas.join(' · ') : 'bien'}${f.herramientas.length ? ` _(herramientas: ${f.herramientas.join(', ')})_` : ''}`);
    l.push('');
  }
  return l.join('\n');
}

export { armar as _armar, instruccionesDm as _instrucciones, herramientasPara, SITUACIONES };
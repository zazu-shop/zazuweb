// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\useMotorDm.js
// DM automático: corre en el navegador del DM y, cuando está encendido, juega su parte de la mesa con las mismas
// acciones que el DM usa a mano. Resuelve los golpes, daños, salvaciones, trampas y pedidos de los jugadores;
// juega los turnos de los enemigos, aliados y la guarida; empieza y termina los combates; narra; y sigue el guion
// de la escena (disparadores por zona, charlas, salida a la escena siguiente). Las decisiones salen de motorDm.js.
// Todo pasa por una cola: una cosa a la vez, con pausas para que los jugadores vean lo que ocurre.
import { useEffect, useRef, useState } from 'react';
import { planTurno, elegirAccionGuarida, enemigosALaVista, emboscadosCerca, finDeCombate, disparadoresActivos, charlasCerca, salidaAlcanzada, enTregua, elegirCura, frase, esJefe, PAUSA, rivalesDe } from './motorDm';
import { tirarD20, tirarDados, fuera } from './reglasMesa';
import { claveTurno, movimientoDelTurno, tienePosT, puntoDeLlegada, distanciaT, casillasLibresCerca } from './reglasTablero';
import { ataquesPorAccionNpd } from './reglasCombate';
import { numerosDe } from './FocoDM';
import { esGuarida } from './guarida';
import { leerSalvacion } from './grupal';
import { repartirBotin } from './botin';

const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

export default function useMotorDm(ctx) {
  const r = useRef(ctx); r.current = ctx;
  const curasUsadas = useRef({}); // curas que gastó cada aliado en este combate // siempre lo último (participantes, acciones…), aunque el efecto sea viejo
  const cola = useRef(Promise.resolve());
  const enCola = useRef(new Set()); // claves de lo que ya está esperando turno en la cola
  const caidos = useRef(null); // quiénes estaban caídos (para narrar a los que caen)
  const avisoSalida = useRef(0);
  const { activo, estado = {}, participantes = [], porResolver = [], trampas = [], peticiones = [], reparto } = ctx;

  // Una tarea a la vez; si ya hay una igual esperando, no se repite
  const encolar = (clave, fn, espera = 0) => {
    if (enCola.current.has(clave)) return;
    enCola.current.add(clave);
    cola.current = cola.current.then(async () => {
      try { if (espera) await dormir(espera); if (r.current.activo) await fn(); } catch (e) { console.warn('DM automático:', e); } finally { enCola.current.delete(clave); }
    });
  };
  // Toda escritura va por «hacer»: así los demás se enteran al momento (aviso por el canal)
  const nota = (texto, extra = {}) => r.current.hacer(() => r.current.api.evento(r.current.mesaId, { tipo: 'nota', texto, datos: { narra: true }, ...extra }));
  // Memoria del motor: lo que ya pasó (disparadores, presentaciones, salidas). La copia local manda; la de la mesa
  // sirve para seguir igual si el DM recarga la página.
  const memoria = useRef(null);
  if (memoria.current == null && estado.motor) memoria.current = { ...estado.motor };
  const mem = () => (memoria.current || (memoria.current = { ...(r.current.ref.current.mesa?.estado?.motor || {}) }));
  const recordar = (patch) => {
    Object.assign(mem(), patch);
    const e0 = r.current.ref.current.mesa.estado;
    return r.current.hacer(() => r.current.api.cambiarMesa(r.current.mesaId, { ...e0, motor: { ...mem() } }));
  };
  const hechos = () => mem().hechos || [];
  const marcar = (...ids) => recordar({ hechos: [...new Set([...hechos(), ...ids])].slice(-400) });
  // La salida de la escena, marcada en el mapa con hacia dónde lleva
  const marcarSalida = async (esc, guion) => {
    const sal = guion?.salida; if (!sal) return;
    const e0 = r.current.ref.current.mesa?.estado || {};
    const sig = sal.a ? r.current.campanaDe(e0)?.escenas?.find((x) => x.id === sal.a) : null;
    await r.current.acc.ponerDestino({ tn: sal.nivel, x: sal.x, y: sal.y, texto: sig ? `Hacia: ${sig.nombre}` : sal.fin ? 'Final de la aventura' : 'Salida' });
    await nota(sig ? `El camino sigue hacia ${sig.nombre}: la salida está marcada en el mapa con una bandera verde.` : 'La salida está marcada en el mapa con una bandera verde.');
  };
  const escenaActual = () => {
    const e0 = r.current.ref.current.mesa?.estado || {};
    const camp = r.current.campanaDe(e0);
    return camp?.escenas?.find((x) => x.id === e0.campana?.actual) || null;
  };

  // ---------- 1. Lo que los jugadores tiran y espera al DM: golpes, daños, curaciones
  const claveRes = porResolver.map((e) => e.id).join();
  useEffect(() => {
    if (!activo) return;
    porResolver.filter((e) => !e.datos?.ataque?.area).forEach((e) => encolar(`res:${e.id}`, async () => r.current.resolverAtaqueAuto(e), PAUSA.resolver));
  }, [activo, claveRes]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- 2. Trampas que se disparan
  const claveTr = trampas.map((t) => t.id).join();
  useEffect(() => {
    if (!activo) return;
    trampas.forEach((t) => encolar(`tr:${t.id}`, async () => { if (!r.current.ref.current.mesa?.estado?.grupal) await r.current.dispararTrampaAuto(t); }, PAUSA.resolver));
  }, [activo, claveTr, !!estado.grupal]); // eslint-disable-line react-hooks/exhaustive-deps

  // Una prueba pedida que nadie termina de tirar no frena la partida: a los 45 s el DM tira por los que faltan
  const claveGr = estado.grupal ? `${estado.grupal.desde}:${estado.grupal.texto}` : '';
  useEffect(() => {
    if (!activo || !claveGr) return undefined;
    const t = setTimeout(() => encolar(`grf:${claveGr}`, async () => r.current.acc.tirarGrupalFaltantes()), PAUSA.iniFaltante);
    return () => clearTimeout(t);
  }, [activo, claveGr]); // eslint-disable-line react-hooks/exhaustive-deps
  // ---------- 3. Tiradas pedidas (grupales o de uno): cuando están todas, se anuncian y se aplica su desenlace
  const g = estado.grupal;
  const listoGrupal = g ? r.current.resultadosGrupal(g).listo : false;
  useEffect(() => {
    if (!activo || !g || !listoGrupal) return;
    encolar(`gr:${g.desde}:${g.texto}`, async () => r.current.resolverGrupal(), PAUSA.grupal);
  }, [activo, g?.desde, listoGrupal]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- 4. Pedidos de los jugadores (abrir, forzar, buscar, investigar…)
  const clavePet = peticiones.map((e) => e.id).join();
  useEffect(() => {
    if (!activo) return;
    peticiones.forEach((e) => encolar(`pet:${e.id}`, async () => r.current.resolverPeticionAuto(e), PAUSA.resolver));
  }, [activo, clavePet, !!estado.grupal]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- 5. Experiencia del combate: se reparte sola
  useEffect(() => {
    if (!activo || !reparto) return;
    // En una campaña con guion la experiencia se guarda y se reparte al final de la aventura; si no, al momento
    encolar('px', async () => { const esc = escenaActual(); return esc?.guion ? r.current.guardarPxEnPozo(undefined, esc.nombre) : r.current.repartirPx(); }, PAUSA.resolver);
  }, [activo, !!reparto]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- 6. Turnos en combate: los del DM (enemigos, aliados y la guarida)
  const combate = estado.modo === 'combate';
  const kTurno = claveTurno(estado);
  // Jugadores que no están conectados (se fueron o se les cortó): su turno no traba la pelea. Solo se sabe cuando
  // la presencia ya llegó (este navegador se ve a sí mismo en la lista)
  const conectados = ctx.presentes || [];
  const presenciaLista = conectados.length > 0 && (!ctx.uid || conectados.includes(ctx.uid));
  const ausente = (p) => presenciaLista && p?.tipo === 'pj' && !!p.user_id && !conectados.includes(p.user_id);
  const actoresAhora = combate && estado.turno ? participantes.filter((p) => ctx.turnoIds?.has(p.id)) : [];
  const turnoAusente = actoresAhora.length > 0 && actoresAhora.every((p) => p.tipo === 'pj') && actoresAhora.every(ausente);
  useEffect(() => {
    if (!activo || !combate || estado.esperaIni || !turnoAusente) return undefined;
    // Se le da un momento por si vuelve; si no, esquiva y pasa (en el modo narrativo el DM lo cuenta)
    const t = setTimeout(() => encolar(`aus:${kTurno}`, async () => {
      if (claveTurno(r.current.ref.current.mesa.estado) !== kTurno) return;
      const ps = r.current.participantes.filter((p) => r.current.turnoIds.has(p.id));
      if (!ps.length || !ps.every((p) => ausente(p))) return;
      await nota(`${ps.map((p) => p.datos?.nombre).join(' y ')} no está${ps.length > 1 ? 'n' : ''} en la mesa: toma${ps.length > 1 ? 'n' : ''} la acción de Esquivar y pasa${ps.length > 1 ? 'n' : ''} el turno.`);
      await r.current.acc.pasarTurno();
    }), PAUSA.ausente);
    return () => clearTimeout(t);
  }, [activo, combate, kTurno, estado.esperaIni, turnoAusente]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!activo || !combate || estado.esperaIni || !estado.turno) return;
    const { participantes: ps, turnoIds } = r.current;
    const actores = ps.filter((p) => turnoIds.has(p.id));
    if (!actores.length || actores.some((p) => p.tipo === 'pj')) return; // turno de un jugador: él juega
    encolar(`turno:${kTurno}`, async () => {
      if (claveTurno(r.current.ref.current.mesa.estado) !== kTurno) return; // ya pasó
      const turno = r.current.participantes.find((p) => p.id === estado.turno);
      if (esGuarida(turno)) await jugarGuarida(turno);
      else for (const p of actores) { await jugarNpd(p.id); await dormir(PAUSA.golpe); }
      await dormir(PAUSA.pasar);
      if (claveTurno(r.current.ref.current.mesa.estado) === kTurno) await r.current.acc.pasarTurno();
    }, PAUSA.turno);
  }, [activo, combate, kTurno, estado.esperaIni]); // eslint-disable-line react-hooks/exhaustive-deps
  // Jugadores que no tiran iniciativa: tras un rato, el DM tira por ellos
  useEffect(() => {
    if (!activo || !combate || !estado.esperaIni) return undefined;
    // A los jugadores desconectados no se los espera: el DM tira por ellos enseguida; a los demás, tras un rato
    const aus = participantes.filter((p) => p.tipo === 'pj' && p.iniciativa == null && ausente(p)).map((p) => p.id);
    const t1 = aus.length ? setTimeout(() => encolar(`ini-aus:${aus.join()}`, async () => { if (r.current.ref.current.mesa?.estado?.esperaIni) await r.current.acc.tirarFaltantes(aus); }), PAUSA.ausenteIni) : 0;
    const t = setTimeout(() => encolar('ini', async () => { if (r.current.ref.current.mesa?.estado?.esperaIni) await r.current.acc.tirarFaltantes(); }), PAUSA.iniFaltante);
    return () => { clearTimeout(t); clearTimeout(t1); };
  }, [activo, combate, estado.esperaIni, participantes.filter((p) => p.tipo === 'pj' && p.iniciativa == null && ausente(p)).map((p) => p.id).join()]); // eslint-disable-line react-hooks/exhaustive-deps

  async function jugarNpd(id) {
    const { participantes: ps, secretos, nivelDe, acc, api, mesaId, actualizarLocal } = r.current;
    const yo = ps.find((p) => p.id === id);
    if (!yo || fuera(yo) || !tienePosT(yo)) return;
    const e0 = r.current.ref.current.mesa.estado;
    const sec = secretos[yo.id] || {};
    const n = numerosDe(yo, sec);
    const nv = nivelDe(yo.pos.tn);
    // Un aliado que sabe curar levanta primero al compañero caído (si le llega). Con acción adicional aún puede atacar.
    let sinAccion = false;
    const cu = elegirCura(yo, ps, sec.curas, curasUsadas.current[yo.id] || 0);
    if (cu) {
      const t = tirarDados(cu.cura.dados);
      curasUsadas.current[yo.id] = (curasUsadas.current[yo.id] || 0) + 1;
      await acc.aplicar({ cura: t.total }, [cu.objetivo]);
      await acc.nota(`${yo.datos?.nombre} lanza ${cu.cura.nombre} sobre ${cu.objetivo.datos?.nombre}: recupera ${t.total} PG y se levanta.`);
      await dormir(PAUSA.golpe);
      sinAccion = !cu.cura.adicional;
    }
    const plan = planTurno({ yo, participantes: ps, nv, ataques: n.ataques, nAtaques: ataquesPorAccionNpd(sec), velocidad: n.vel || 30, usado: movimientoDelTurno(yo, e0).usado, secreto: sec });
    if (plan.accion === 'huir') await nota(frase('huye', { nombre: yo.datos?.nombre }));
    if (plan.mover && (plan.mover.x !== yo.pos.tx || plan.mover.y !== yo.pos.ty)) {
      const m = plan.mover;
      const pos = { ...yo.pos, tx: m.x, ty: m.y, mk: claveTurno(e0), mu: m.pies, mc: !!plan.corre };
      actualizarLocal(yo.id, { pos });
      const oa = ps.filter((x) => (m.atacantes || []).includes(x.id));
      await r.current.hacer(async () => {
      await api.cambiarParticipante(yo.id, { pos });
      await api.evento(mesaId, { tipo: 'movimiento', texto: `${yo.datos?.nombre} ${plan.corre ? 'corre' : 'avanza'} ${m.pies} pies${plan.corre ? ' (usa su acción)' : ''}${oa.length ? ` · provoca ataque de oportunidad de ${oa.map((x) => x.datos?.nombre).join(', ')}` : ''}.`, visibilidad: yo.oculto ? 'dm' : 'todos', datos: { oaNpd: oa.filter((x) => x.tipo === 'npd').map((x) => x.id) } });
      await Promise.all(oa.filter((x) => x.tipo === 'pj').map((x) => api.evento(mesaId, { tipo: 'orden', texto: `${x.datos?.nombre} puede atacar a ${yo.datos?.nombre} al pasar.`, datos: { objetivo: x.id, oportunidad: { de: yo.datos?.nombre, deId: yo.id } } })));
      });
      await dormir(PAUSA.golpe);
    }
    for (const gl of sinAccion ? [] : plan.golpes) {
      const ahora = r.current.participantes;
      const quien = ahora.find((p) => p.id === yo.id);
      if (!quien || fuera(quien)) return;
      let obj = ahora.find((p) => p.id === gl.objetivoId);
      // Si su objetivo ya cayó, sigue con otro que tenga a su alcance
      if (!obj || fuera(obj)) {
        const alc = Math.max(5, Number(gl.arma[4]) || 5);
        const lejos = Number(gl.arma[5]) > 30 ? Number(gl.arma[6]) || Number(gl.arma[5]) : 0;
        obj = rivalesDe(quien, ahora).filter((o) => (distanciaT(quien, o)?.pies ?? 999) <= Math.max(alc, lejos)).sort((a, b) => (distanciaT(quien, a)?.pies ?? 999) - (distanciaT(quien, b)?.pies ?? 999))[0];
        if (!obj) return;
      }
      const d20 = tirarD20(!!gl.desventaja);
      const critico = d20.usado === 20;
      const dano = tirarDados(gl.arma[2], critico);
      await acc.atacar({ total: d20.usado + Number(gl.arma[1]), dano: dano.total, critico, pifia: d20.usado === 1, de: `${quien.datos?.nombre} (${gl.arma[0]})`, deId: quien.id }, [obj]);
      await dormir(PAUSA.golpe);
    }
  }

  async function jugarGuarida(turno) {
    const e0 = r.current.ref.current.mesa.estado;
    const acciones = e0.guarida?.acciones || [];
    if (!acciones.length) return;
    const a = elegirAccionGuarida(acciones, mem().guarida || '');
    if (!a) return;
    await nota(frase('guarida', { accion: a.n.toLowerCase() }));
    await r.current.acc.nota(`${turno.datos?.nombre}: ${a.n}.${a.t ? ` ${a.t}` : ''}`);
    // Las que piden salvación se resuelven solas; las de zona sin salvación quedan narradas
    if (leerSalvacion(a.t) && !r.current.ref.current.mesa?.estado?.grupal) r.current.salvacionGuarida(turno, a);
    await recordar({ guarida: a.n });
  }

  // ---------- 7. Caídas: el narrador las cuenta (y si el jefe queda maltrecho)
  const claveCaidos = participantes.map((p) => `${p.id}:${p.datos?.caido ? 1 : 0}:${p.datos?.salud || ''}`).join();
  useEffect(() => {
    if (!activo) { caidos.current = null; return; }
    const ahora = new Map(participantes.map((p) => [p.id, p]));
    const antes = caidos.current;
    caidos.current = new Map(participantes.map((p) => [p.id, { caido: !!p.datos?.caido, salud: p.datos?.salud }]));
    if (!antes || !combate) return;
    ahora.forEach((p, id) => {
      const a = antes.get(id); if (!a || p.oculto) return;
      if (!a.caido && p.datos?.caido) encolar(`cae:${id}:${kTurno}`, () => nota(frase(p.tipo === 'pj' ? 'caePj' : 'cae', { nombre: p.datos?.nombre })));
      else if (p.tipo !== 'pj' && esJefe(p, r.current.secretos[id]) && a.salud !== p.datos?.salud && ['Malherido', 'A punto de caer'].includes(p.datos?.salud)) encolar(`jefe:${id}:${p.datos?.salud}`, () => nota(frase('jefeHerido', { nombre: p.datos?.nombre })));
    });
  }, [activo, claveCaidos]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- 8. Fin del combate: victoria o derrota
  useEffect(() => {
    if (!activo || !combate) return;
    const fin = finDeCombate(participantes);
    if (!fin) return;
    encolar(`fin:${kTurno}`, async () => {
      const ps = r.current.participantes;
      if (finDeCombate(ps) !== fin) return;
      const esc = escenaActual();
      const guion = esc?.guion || {};
      await r.current.acc.terminarCombate();
      curasUsadas.current = {};
      if (fin === 'derrota') {
        await nota(guion.derrota || frase('derrota'));
        // No se levantan en plena pelea: horas después despiertan estables con 1 PG en la entrada de la escena,
        // y el motor no empieza otra pelea mientras se queden ahí (tregua), para que puedan descansar y curarse
        await dormir(PAUSA.combate);
        const e0 = r.current.ref.current.mesa.estado; const niveles = e0.tactico?.niveles || [];
        const caidosPj = ps.filter((p) => p.lado === 'grupo' && (p.tipo === 'pj' || p.iniciativa != null) && p.datos?.caido);
        const ll = guion.llegada;
        const nv = (ll && niveles.find((l) => l.id === ll.nivel)) || r.current.nivelDe(caidosPj[0]?.pos?.tn) || niveles[0];
        if (nv) {
          const [x, y] = ll && nv.id === ll.nivel ? [ll.x, ll.y] : puntoDeLlegada(nv);
          await r.current.acc.traerGrupo(nv.id, x, y);
          await recordar({ tregua: { tn: nv.id, x, y } });
        }
        if (caidosPj.length) await r.current.acc.aplicar({ cura: 1 }, caidosPj);
        await nota(guion.despiertan || frase('despiertan'));
        return;
      }
      await nota(frase('victoria'));
      // Escena limpia (sin enemigos en pie, ni ocultos): su desenlace, su botín y el paso de la misión
      const quedan = ps.some((p) => p.lado === 'enemigo' && !fuera(p) && tienePosT(p) && !p.datos?.noCombatiente);
      if (esc && !quedan && !hechos().includes(`limpia:${esc.id}`)) {
        await marcar(`limpia:${esc.id}`);
        if (guion.victoria) await nota(guion.victoria);
        // Lo que es de la historia (objetos, pistas) se entrega ya; el oro va al cofre del grupo y se reparte al final
        if (guion.botin) {
          const pjs = ps.filter((p) => p.tipo === 'pj' && !p.datos?.prueba).map((p) => p.id);
          const por = repartirBotin({ objetos: guion.botin.objetos || [] }, pjs);
          if (Object.keys(por).length) await r.current.acc.darBotin(por);
          const po = Number(guion.botin.monedas?.po) || 0;
          if (po) await r.current.sumarPozo({ po }, `${po} po van al cofre del grupo`, esc.nombre, 'botín');
        }
        if (guion.paso != null) await r.current.pasoMision(guion.paso);
        await marcarSalida(esc, guion);
        await nota('Antes de seguir pueden tomar un descanso corto (1 hora): cada uno gasta Dados de Golpe para curarse desde su mazo, en «Salvaciones y descansos».');
      }
    }, PAUSA.combate);
  }, [activo, combate, claveCaidos]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- 9. Llegada a una escena: su presentación, sus personajes y el grupo en el mapa
  const escId = estado.campana?.actual || '';
  useEffect(() => {
    if (!activo || !escId) return;
    encolar(`intro:${escId}`, async () => {
      if (hechos().includes(`intro:${escId}`)) return;
      const esc = escenaActual(); if (!esc) return;
      const e0 = r.current.ref.current.mesa.estado;
      await marcar(`intro:${escId}`);
      if (!(e0.campana?.puestos || []).includes(esc.id) && esc.npcs?.length) await r.current.acc.ponerNpcsEscena(esc);
      // Si el grupo no está en esta escena, llega al punto de entrada
      const ids = new Set((e0.tactico?.niveles || []).map((l) => l.id));
      const pjs = r.current.participantes.filter((p) => p.lado === 'grupo' && p.tipo === 'pj');
      if (pjs.length && !pjs.some((p) => ids.has(p.pos?.tn))) {
        const ll = esc.guion?.llegada;
        const nv = (ll && e0.tactico.niveles.find((l) => l.id === ll.nivel)) || e0.tactico.niveles[0];
        if (nv) { const [x, y] = ll && nv.id === ll.nivel ? [ll.x, ll.y] : puntoDeLlegada(nv); await r.current.acc.traerGrupo(nv.id, x, y); }
      }
      if (esc.guion?.titulo) await nota(`— ${esc.guion.titulo} —`);
      await nota(esc.guion?.intro || esc.resumen || `El grupo llega a ${esc.nombre}.`);
      // Una escena sin enemigos (de paso): la salida se marca desde el principio
      const nvIds = new Set((esc.niveles || []).map((l) => l.id));
      const hayEnemigos = r.current.participantes.some((p) => p.lado === 'enemigo' && !fuera(p) && nvIds.has(p.pos?.tn)) || (esc.npcs || []).some((n) => (n.lado || 'enemigo') === 'enemigo' && !n.noCombatiente);
      if (!hayEnemigos && esc.guion?.salida) await marcarSalida(esc, esc.guion);
    }, PAUSA.disparador);
  }, [activo, escId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- 10. Explorando: emboscadas, enemigos a la vista, disparadores del guion, charlas y la salida
  // Tras una charla o un disparador se vuelve a mirar la escena (puede haber más que hacer sin que nadie se mueva)
  const [otraVuelta, setOtraVuelta] = useState(0);
  const otraVez = () => setTimeout(() => setOtraVuelta((n) => n + 1), 60); // después de soltar la cola
  const clavePos = participantes.filter((p) => p.tipo === 'pj').map((p) => `${p.pos?.tn}:${p.pos?.tx},${p.pos?.ty}`).join('|');
  const claveVis = participantes.filter((p) => p.lado === 'enemigo').map((p) => `${p.id}${p.oculto ? 'o' : ''}${p.datos?.caido ? 'c' : ''}:${p.pos?.tx},${p.pos?.ty}`).join('|');
  useEffect(() => {
    if (!activo || combate || !escId && !participantes.some((p) => p.lado === 'enemigo')) return;
    encolar('explorar', async () => {
      const { participantes: ps, nivelDe, acc } = r.current;
      const e0 = r.current.ref.current.mesa.estado;
      if (e0.modo === 'combate' || e0.grupal) return;
      // Los personajes de prueba los maneja el motor: fuera de combate siguen al grupo (si se quedan a más de 30 pies
      // o sin ubicar, aparecen junto a un jugador)
      const guia = ps.find((p) => p.tipo === 'pj' && !fuera(p) && tienePosT(p));
      const lejos = guia ? ps.filter((p) => p.tipo === 'npd' && p.lado === 'grupo' && p.datos?.prueba && !fuera(p)
        && (!tienePosT(p) || p.pos.tn !== guia.pos.tn || (distanciaT(p, guia)?.pies ?? 999) > 30)) : [];
      const nvGuia = guia && nivelDe(guia.pos.tn);
      if (lejos.length && nvGuia) {
        const ocupadas = new Set(ps.filter((p) => tienePosT(p) && p.pos.tn === guia.pos.tn).map((p) => `${p.pos.tx},${p.pos.ty}`));
        const sitios = casillasLibresCerca(nvGuia, guia.pos.tx, guia.pos.ty, lejos.length, ocupadas);
        await r.current.hacer(async () => {
          for (let i = 0; i < lejos.length && i < sitios.length; i++) {
            const pos = { ...(lejos[i].pos || {}), tn: guia.pos.tn, tx: sitios[i][0], ty: sitios[i][1] };
            r.current.actualizarLocal(lejos[i].id, { pos });
            await r.current.api.cambiarParticipante(lejos[i].id, { pos });
          }
        });
      }
      // Tregua tras una derrota: mientras el grupo siga en la entrada no pasa nada; al avanzar, se acaba
      if (mem().tregua) {
        if (enTregua(mem().tregua, ps)) return;
        await recordar({ tregua: null });
      }
      const esc = escenaActual(); const guion = esc?.guion || {};
      // Emboscada: un oculto al que alguien pasa pegado
      const emb = emboscadosCerca(ps);
      if (emb.length) {
        const tn = emb[0].pos.tn;
        const grupoOculto = ps.filter((p) => p.lado === 'enemigo' && p.oculto && !fuera(p) && p.pos?.tn === tn && (p.grupo ? emb.some((x) => x.grupo === p.grupo) : emb.includes(p)));
        await acc.ocultar(grupoOculto, false);
        await nota(frase('emboscada', { quien: emb[0].datos?.nombre }));
        await dormir(400);
        await acc.iniciarCombate(new Set());
        return;
      }
      // Disparadores del guion (el primero que toque)
      const [d] = disparadoresActivos(guion, ps, hechos());
      if (d) { await marcar(d.id); await r.current.dispararGuion(d, esc); otraVez(); return; }
      // Charlas: quien tiene algo que decir y un jugador está al lado
      const [ch] = charlasCerca(guion, ps, hechos());
      if (ch) { await marcar(ch.id); await nota(`${ch.npc.datos?.nombre}: «${ch.texto}»`); otraVez(); return; }
      // Enemigos a la vista: empieza la pelea
      const vistos = enemigosALaVista(ps, nivelDe);
      if (vistos.length) {
        await nota(frase('combate', { quien: vistos[0].datos?.nombre }));
        await acc.iniciarCombate(new Set());
        return;
      }
      // La salida de la escena
      const s = salidaAlcanzada(guion, ps);
      if (s?.bloqueada) { if (Date.now() - avisoSalida.current > 20000) { avisoSalida.current = Date.now(); await nota(frase('bloqueada')); } return; }
      if (s && !hechos().includes(`salida:${esc.id}`)) {
        await marcar(`salida:${esc.id}`);
        if (guion.salida.texto) await nota(guion.salida.texto);
        if (guion.salida.fin) { await nota(guion.salida.fin); await r.current.acc.ponerDestino(null); await r.current.pedirRecompensa(true); await nota('Fin de la aventura. El DM tiene la recompensa sugerida (oro y experiencia del cofre) y decide cómo repartirla.'); await recordar({ terminada: true }); return; }
        if (guion.salida.a) { await dormir(PAUSA.combate); await r.current.acc.ponerDestino(null); await acc.irAEscena(guion.salida.a); }
      }
    }, PAUSA.disparador);
  }, [activo, combate, clavePos, claveVis, escId, !!estado.grupal, otraVuelta]); // eslint-disable-line react-hooks/exhaustive-deps
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\dmIa\useDmIa.js
// El DM IA dentro de la mesa. Un solo navegador lo llama (el «relevo»: el dueño si está; si no, otro jugador).
// Ese navegador junta los mensajes nuevos, pide la respuesta al servidor, la muestra en vivo a todos (por el
// canal, sin guardar cada trozo) y al final la guarda en la crónica y ejecuta lo que pidió: tiradas a quien
// corresponda (llegan al mazo de cada jugador, que tira con su ficha), pruebas de grupo y la música.
// Cuando todos tiraron, la app compara con la CD y le pasa al DM el resultado ya resuelto.
// Fase 2: el DM también arma el mapa (@escena), pone PNJ, criaturas y trampas (@pon, @trampa) y empieza peleas
// (@combate). Eso solo lo hace el navegador del dueño (es quien puede escribir el mapa); el combate lo juega el
// motor de la mesa (DM automático) y el DM IA narra una vez por ronda.
// Fase 3: campañas. Cada tramo largo de conversación el DM lo resume (el historial que se manda queda corto);
// al terminar la sesión se guarda y la mesa se cierra; al retomarla, el DM abre con un repaso.
import { useEffect, useRef, useState } from 'react';
import { escuchar } from '../busMesa';
import { pedirAlDm, pedirResumen, pedirTrama, ampliarTopeHoy } from './clienteDmIa';
import { mesaLocal } from '../../../../lib/mesaService';
import { eventosDesde, necesitaResumen, aplicarResumen, cerrarSesion, abrirSesion, memoriaParaDm, textoInicioSesion, faltanJugadores, contextoGrupo, pxHito, hitosNuevos, jugadoresDe } from './campana';
import { nivelPj } from '../encuentros';
import { bloqueoDe, leerDirectivas, crudoSeguro, sinOrdenes, destinatarios, protagonismo, tirarDados, textoDados, topeOro, contextoMesa, historialDe, hayPendiente, quienRelevo, temasAmbiente, temaDeAmbiente, pedidoAbierto, resolverPedido, textoResultado } from './directivas';
import { escenaDeNarracion, moverAEscena, guardarMarcas, nivelFoco, traerConocidos, completarDirectivas, marcaDeNarracion, crudoCorregido, colocarCriaturas, ponerTrampas, nivelDelGrupoIa, contextoMapa, pnjCercano, participanteDe, resumenRonda, limitarPorDificultad, enemigosDeNarracion, pnjDeNarracion, faltantes, ponerMarcas, objetoDeMarca } from './escena';
import { filasNpd } from '../npdGenericos';
import { cargarSrd } from '../FocoDM';

const textoBotinSimple = (r) => [...Object.entries(r.monedas || {}).map(([k, v]) => `${v} ${k}`), ...(r.objetos || []).map((o) => o.nombre)].join(', ');

const ESPERA_AGRUPAR = 1500;   // ms: mensajes casi a la vez van juntos en una sola respuesta
const ESPERA_TIRADAS = 120000; // ms: tras esto se resuelve con lo que haya
const CADA_VIVO = 500;         // ms entre trozos enviados por el canal (menos mensajes de tiempo real en Supabase)

export function useDmIa({ activo, mesa, uid, presentes, eventos, participantes, secretos = {}, acc, api, hacer, canal, setAviso, suplente = false }) {
  const [vivo, setVivo] = useState(null);       // { t: texto en vivo } mientras el DM escribe
  const [enviados, setEnviados] = useState([]); // mensajes míos que todavía no volvieron de la base
  const [escribiendo, setEscribiendo] = useState(false);
  const ocupado = useRef(false);
  const timer = useRef(0);
  const cdsOcultas = useRef({});                 // id de pedido → CD oculta (solo en el navegador que la pidió)
  const inicio = useRef(Date.now());
  const ref = useRef({});
  const reintentos = useRef(0); // reintentos seguidos cuando la IA está saturada
  const esperaVoz = useRef(null);                // espera a que el DM termine de hablar antes de la iniciativa
  const palabrasDm = useRef(0);                  // largo de la última narración (para la pausa de lectura sin voz)
  useEffect(() => () => clearTimeout(esperaVoz.current), []);
  const combatePend = useRef(null);              // { nivel, npd, desde }: empezar la pelea cuando el mapa y las criaturas ya llegaron
  ref.current = { mesa, eventos, participantes, presentes, uid, acc, secretos, suplente };
  const pjs = participantes.filter((p) => p.tipo === 'pj');
  const relevo = activo && mesa ? quienRelevo(mesa.dm_id, presentes, participantes) : null;
  const soyRelevo = !!uid && relevo === uid;
  ref.current.soyRelevo = soyRelevo;

  // Lo que escribe el DM en vivo llega por el canal a todos (también al relevo, que lo pone él mismo)
  // Si el DM no pudo responder, todos lo ven (no solo el navegador que lo llamó) y cualquiera puede reintentar
  const [fallo, setFallo] = useState('');
  useEffect(() => (activo ? escuchar('iaVivo', (v) => {
    setVivo(v?.t ? v : null); setEscribiendo(!!v?.t || !!v?.pensando);
    if (v?.fallo) setFallo(v.fallo); else if (v?.t || v?.pensando) setFallo('');
  }) : undefined), [activo]);
  const avisarFallo = (texto) => { setFallo(texto); canal.current?.avisar({ ia: { t: '', fallo: texto } }); };

  const llamar = async () => {
    if (ocupado.current) return;
    const { mesa: m, eventos: evs, participantes: ps } = ref.current;
    if (!hayPendiente(evs) || pedidoAbierto(evs)) return;
    if (faltanJugadores(ps, m.estado?.dmIa)) return; // el DM empieza cuando hay grupo (mínimo 2)
    ocupado.current = true; setEscribiendo(true); setFallo('');
    canal.current?.avisar({ ia: { t: '', pensando: true } }); // los demás ven «el DM está pensando…» enseguida
    let ultimoEnvio = 0;
    const cfg = m.estado?.dmIa || {};
    try {
      const texto = await pedirAlDm({
        mesaId: m.id,
        historial: historialDe(eventosDesde(evs, cfg.resumenHasta)),
        resumen: memoriaParaDm(cfg),
        contexto: [
          contextoMesa({ pjs: ps.filter((p) => p.tipo === 'pj'), ambientes: temasAmbiente().map((t) => t.id), minutos: Math.round((Date.now() - (Number(cfg.sesionInicio) || inicio.current)) / 60000), config: cfg }),
          contextoGrupo(ps, cfg),
          protagonismo(evs, ps),
          (() => { // quien se desconectó: su personaje sigue con el grupo, pero no se le pide nada
            const con = new Set((ref.current.presentes || []).map((x) => x?.uid).filter(Boolean));
            const fuera = con.size ? ps.filter((p) => p.tipo === 'pj' && p.user_id && !con.has(p.user_id) && !p.datos?.prueba) : [];
            return fuera.length ? `Sin conectar ahora: ${fuera.map((p) => p.datos?.nombre).join(', ')} (su personaje acompaña al grupo sin actuar; no le pidas tiradas ni le hables).` : '';
          })(),
          contextoMapa(m.estado?.tactico, ps, ref.current.secretos, [...evs].reverse().find((e) => e.tipo === 'ia-jug' && e.datos?.deId)?.datos?.deId),
          // Los lugares donde ya estuvieron: si vuelven, el DM usa el mismo nombre y el mapa vuelve como era
          (() => { const vs = [...new Map((cfg.escenas || []).filter((e) => e?.nombre).map((e) => [`${e.tipo}|${e.nombre}`, e])).values()].slice(-8);
            return vs.length > 1 ? `Lugares ya visitados (si vuelven a uno, usa @escena con ese mismo nombre): ${vs.map((e) => `${e.nombre} (${e.tipo})`).join(' · ')}` : ''; })(),
          m.estado?.modo === 'combate' ? `En combate (ronda ${m.estado?.ronda || 1}): el programa mueve a los enemigos y resuelve los ataques.` : '',
        ].filter(Boolean).join('\n'),
      }, (t) => {
        const limpio = sinOrdenes(t);
        setVivo({ t: limpio });
        if (Date.now() - ultimoEnvio > CADA_VIVO) { ultimoEnvio = Date.now(); canal.current?.avisar({ ia: { t: limpio.slice(-1500) } }); }
      });
      canal.current?.avisar({ ia: { t: '' } });
      setVivo(null);
      // Lo que el modelo suele hacer mal (piloto) se corrige antes de tocar la mesa
      const ultJug = [...evs].reverse().find((e) => e.tipo === 'ia-jug');
      const anterior = [...evs].reverse().find((e) => e.tipo === 'ia-dm')?.texto || '';
      const ronda = [...evs].reverse().find((e) => ['ia-jug', 'ia-res', 'ia-ronda'].includes(e.tipo))?.tipo === 'ia-ronda';
      const nvAct = m.estado?.tactico ? nivelFoco(m.estado.tactico, ps, ultJug?.datos?.deId) : null;
      const dir = completarDirectivas(leerDirectivas(texto), { participantes: ps, modo: m.estado?.modo, jugador: ultJug?.texto || '', quien: ultJug?.datos?.de || '', anterior, ronda,
        memoria: m.estado?.dmIa?.pnj || [], lugar: nvAct?.gen ? { tipo: nvAct.gen.tipo, nombre: nvAct.nombre } : null });
      const lista = ps.filter((p) => p.tipo === 'pj');
      const ultimoQueHablo = [...evs].reverse().find((e) => e.tipo === 'ia-jug' && e.datos?.deId)?.datos?.deId;
      // Lo que solo puede el DM en la base (escena, criaturas, combate, hitos): el dueño, o el relevo cuando el
      // dueño no está (fase 5). Sin ese permiso, el resto sigue: narración, tiradas, daño, botín.
      const soyDueno = m.dm_id === ref.current.uid || !!ref.current.suplente;
      await hacer(async () => {
        const quienHabla = dir.pnj ? participanteDe(dir.pnj, ps) : null;
        // Siempre queda una respuesta del DM en la crónica (aunque solo traiga órdenes): si no, el mensaje del jugador
        // seguiría «sin responder» y se volvería a llamar al DM una y otra vez
        await api.evento(m.id, { tipo: 'ia-dm', texto: dir.narracion || 'El DM prepara lo que sigue…', datos: { crudo: crudoSeguro(crudoCorregido(texto, dir)), pnj: dir.pnj, pnjId: quienHabla?.id || null, ...(dir.narracion ? {} : { soloOrdenes: true }) } });
        const tema0 = temaDeAmbiente(dir.ambiente);
        // ---- El mapa (solo el dueño puede escribirlo)
        let tactico = m.estado?.tactico || null;
        let estadoNuevo = null;
        let psAhora = ps;
        // Si el DM narra que el grupo llega a otro sitio y se olvida de @escena, se saca de su narración
        const pjsTodos = ps.filter((p) => p.tipo === 'pj');
        if (soyDueno && tactico && !dir.escena) {
          const nvAhora = nivelFoco(tactico, ps, ultimoQueHablo);
          const dedu = escenaDeNarracion(dir.narracion, nvAhora?.gen ? { tipo: nvAhora.gen.tipo, nombre: nvAhora.nombre } : cfg.escena, pjsTodos);
          if (dedu) dir.escena = dedu;
        }
        // El mapa del que habla esta respuesta: el del personaje que actuó (o el del grupo); si cambian de lugar, el nuevo
        let foco = tactico ? nivelFoco(tactico, ps, ultimoQueHablo) : null;
        if (soyDueno && dir.escena) {
          // Quiénes van: los nombrados (quien=…) o todos. Con el grupo separado, «todos» es la parte del que actuó
          const nombrados = dir.escena.quien ? destinatarios(dir.escena.quien, pjsTodos).map((p) => p.id) : [];
          const separado = new Set(pjsTodos.map((p) => p.pos?.tn).filter(Boolean)).size > 1;
          const quienes = nombrados.length ? nombrados : separado && foco ? pjsTodos.filter((p) => p.pos?.tn === foco.id).map((p) => p.id) : null;
          const e0 = ref.current.mesa?.estado || m.estado; // el más reciente: mientras el DM escribía pudo cambiar
          const c0 = e0.dmIa || cfg;
          const mov = moverAEscena({ tactico, escenas: c0.escenas || [], pedida: dir.escena, participantes: ps, quienes, modo: e0.modo });
          if (mov) {
            await Promise.all(mov.borrar.map((id) => api.borrarParticipante(id)));
            await Promise.all(mov.posiciones.map((x) => api.cambiarParticipante(x.id, { pos: x.pos })));
            tactico = mov.tactico; foco = mov.destino;
            estadoNuevo = { ...e0, tactico, autoDm: true, motor: e0.motor || { hechos: [] },
              ...(mov.sigueCombate ? {} : { modo: 'exploracion', ronda: 0, turno: null }),
              dmIa: { ...c0, escena: mov.esc, escenas: mov.escenas } };
            const borrados = new Set(mov.borrar);
            psAhora = ps.filter((p) => !borrados.has(p.id)).map((p) => { const x = mov.posiciones.find((q) => q.id === p.id); return x ? { ...p, pos: x.pos } : p; });
          }
        }
        // Lugares destacados («El gran sauce»): los que pide el DM con @marca y, si el lugar nuevo se llama como uno
        // (@escena nombre="El Sauce Lúgubre"), ese también: así el mapa muestra lo importante y no solo árboles chicos
        const marcas = [...(dir.marcas || [])];
        if (dir.escena?.nombre && objetoDeMarca('', dir.escena.nombre) && !marcas.length) marcas.push({ nombre: dir.escena.nombre, tipo: '', donde: '' });
        // Y si la narración describe uno («el viejo sauce», «el Sauce Lúgubre») que el DM no marcó, también
        if (!marcas.length && foco) marcas.push(...marcaDeNarracion(dir.narracion, tactico?.niveles?.find((l) => l.id === foco.id)));
        if (soyDueno && tactico && marcas.length) {
          const nv = foco && tactico.niveles.find((l) => l.id === foco.id);
          if (nv) {
            const nv2 = ponerMarcas(nv, marcas, psAhora);
            if (nv2 !== nv) {
              tactico = { ...tactico, niveles: tactico.niveles.map((l) => (l.id === nv.id ? nv2 : l)) };
              const base = estadoNuevo || ref.current.mesa?.estado || m.estado;
              // Se recuerdan con la escena: si el grupo vuelve a este lugar, el mapa los trae otra vez
              const d0 = base.dmIa || cfg;
              estadoNuevo = { ...base, tactico, dmIa: { ...d0, escenas: guardarMarcas(d0.escenas || [], nv, marcas) } };
              foco = nv2;
            }
          }
        }
        if (soyDueno && tactico && dir.trampas.length) {
          const nv = foco && tactico.niveles.find((l) => l.id === foco.id);
          if (nv) {
            const nv2 = ponerTrampas(nv, dir.trampas, psAhora);
            tactico = { ...tactico, niveles: tactico.niveles.map((l) => (l.id === nv.id ? nv2 : l)) };
            estadoNuevo = { ...(estadoNuevo || ref.current.mesa?.estado || m.estado), tactico };
          }
        }
        if (estadoNuevo) {
          // La música va en la misma escritura: dos escrituras seguidas del estado se pisarían
          const tema = tema0 || (dir.escena && foco ? temaDeAmbiente(foco.gen?.tipo) : '');
          if (tema) estadoNuevo.musica = tema;
          await api.cambiarMesa(m.id, estadoNuevo);
        }
        let nuevasNpd = 0;
        // Quiénes hay en la escena: el DM los lista con @presentes y el programa agrega a los que faltan en el mapa.
        // Si el modelo se olvida de la lista, se sacan de su narración (la gente del lugar y, si pide pelea, los enemigos)
        const pideCombate = dir.combate || dir.tiradas.some((t) => t.tipo === 'iniciativa');
        if (soyDueno && tactico) {
          const nvG = foco && tactico.niveles.find((l) => l.id === foco.id);
          const hayEnemigos = psAhora.some((p) => p.tipo !== 'pj' && p.lado === 'enemigo' && !p.datos?.caido && p.pos?.tn === nvG?.id);
          const lista = [...(dir.conocidos || []), ...(dir.presentes || [
            ...(pideCombate && !hayEnemigos && !dir.pon.some((q) => q.enemigo) ? enemigosDeNarracion(dir.narracion) : []),
            ...(!pideCombate && !dir.pon.some((q) => !q.enemigo) ? pnjDeNarracion(dir.narracion) : []),
          ]),
          // El PNJ que habla está en la escena aunque el DM no lo haya listado (si ya está en el mapa, no se repite)
          ...(dir.pnj && !(dir.presentes || []).some((q) => q.nombre && q.nombre.toLowerCase() === dir.pnj.toLowerCase())
            ? [{ nombre: dir.pnj, criatura: pnjDeNarracion(`el ${dir.pnj}`)[0]?.criatura || 'Aldeano', enemigo: false, donde: '', cantidad: 1, oculto: false }] : [])];
          const quienActuo = psAhora.find((p) => p.id === ultimoQueHablo)?.datos?.nombre;
          const extra = nvG ? faltantes(lista, psAhora, nvG, dir.pon) : [];
          // El que tiene nombre propio (el que habla con el grupo) aparece junto al personaje que actuó
          extra.forEach((q) => { if (q.nombre && !q.enemigo && quienActuo) q.donde = `cerca de ${quienActuo}`; });
          dir.pon.push(...extra);
          // Los conocidos que estaban en un mapa ya vacío (vienen con el grupo) se traen, no se duplican
          const traer = traerConocidos([...(dir.presentes || []), ...(dir.conocidos || [])], psAhora, nvG, ultimoQueHablo);
          if (traer.length) {
            await Promise.all(traer.map((x) => api.cambiarParticipante(x.id, { pos: x.pos })));
            psAhora = psAhora.map((p) => { const x = traer.find((q) => q.id === p.id); return x ? { ...p, pos: x.pos } : p; });
          }
        }
        if (soyDueno && tactico && dir.pon.length) {
          const nv = (foco && tactico.niveles.find((l) => l.id === foco.id)) || nivelDelGrupoIa(tactico, psAhora.filter((p) => p.tipo === 'pj'));
          const srd = (await cargarSrd().catch(() => null))?.SRD_MONSTRUOS || [];
          // La dificultad la pone el grupo: cantidad de jugadores y sus niveles (presupuesto 2024, máximo «Alta»)
          const lim = limitarPorDificultad(dir.pon, jugadoresDe(ps), { srd, enemigos: psAhora });
          if (lim.recortado) await api.evento(m.id, { tipo: 'nota', texto: `DM IA: menos enemigos de los pedidos para no pasar de una pelea «Alta» para este grupo (${lim.px + lim.yaHay} PX con los que ya estaban; tope ${lim.tope + lim.yaHay}).`, visibilidad: 'dm' });
          const filas = nv ? colocarCriaturas(nv, lim.pedidos, psAhora, { srd, filasDe: filasNpd }) : [];
          if (filas.length) { await api.agregarNpd(m.id, filas); nuevasNpd = filas.length; }
        }
        // PNJ que se vuelven enemigos (alguien los ataca o ellos atacan): la pelea empieza con ellos
        let hostiles = 0;
        if (soyDueno && dir.hostiles.length) {
          const quienes = [...new Map(dir.hostiles.map((n) => participanteDe(n, ps)).filter(Boolean).map((p) => [p.id, p])).values()];
          await Promise.all(quienes.map((p) => api.cambiarParticipante(p.id, { lado: 'enemigo', oculto: false })));
          hostiles = quienes.length;
          if (hostiles) await api.evento(m.id, { tipo: 'nota', texto: `${quienes.map((p) => p.datos?.nombre).join(', ')} ${hostiles > 1 ? 'se vuelven' : 'se vuelve'} hostil${hostiles > 1 ? 'es' : ''}.` });
        }
        // Hitos de la trama: experiencia para cada personaje (como al terminar un combate, llega a su mazo)
        const cfgAhora = estadoNuevo?.dmIa || ref.current.mesa?.estado?.dmIa || cfg;
        const nuevos = soyDueno ? hitosNuevos(dir.hitos, cfgAhora) : [];
        let dmIaHitos = null;
        if (nuevos.length || (soyDueno && dir.fin)) {
          const pjsH = jugadoresDe(ps);
          for (const h of nuevos) {
            await Promise.all(pjsH.map((p) => { const px = pxHito(h.px, nivelPj(p)); return px > 0 ? api.evento(m.id, { tipo: 'orden', texto: `${p.datos?.nombre} recibe ${px} PX (hito).`, datos: { objetivo: p.id, xp: px } }) : null; }));
            await api.evento(m.id, { tipo: 'nota', texto: `Hito cumplido${h.texto ? `: ${h.texto}` : ''}.` });
          }
          dmIaHitos = { ...cfgAhora, hitos: [...(cfgAhora.hitos || []), ...nuevos.map((h) => ({ id: h.id, texto: h.texto, px: h.px, en: Date.now() }))].slice(-30), ...(dir.fin ? { terminada: { texto: dir.fin.texto, en: Date.now() } } : {}) };
          const e1 = { ...(estadoNuevo || ref.current.mesa?.estado || m.estado), dmIa: dmIaHitos };
          await api.cambiarMesa(m.id, e1);
          ref.current.mesa = { ...ref.current.mesa, estado: e1 };
          if (dir.fin) await api.evento(m.id, { tipo: 'nota', texto: `Fin de la aventura${dir.fin.texto ? `: ${dir.fin.texto}` : ''}.` });
        }
        // Daño, curación, estados, descanso y botín: llegan como órdenes al mazo de cada jugador, que los aplica
        // (temporales, resistencias, caer a 0, salvaciones contra muerte…). Los tira este navegador.
        // Si nombra a un PNJ («@dano quien=Bandido», «@cura quien=Thorin»), no es para un jugador: antes caía en el que
        // habló. Solo sin nombre (o con uno que no es de nadie) va al que actuó.
        const esDeUnPnj = (quien) => { const k = String(quien || '').trim().toLowerCase().split(/\s+/)[0]; return !!k && ps.some((p) => p.tipo !== 'pj' && String(p.datos?.nombre || '').toLowerCase().split(/\s+/)[0] === k); };
        const objetivos = (quien) => { const q = destinatarios(quien, lista); if (q.length) return q; return esDeUnPnj(quien) ? [] : lista.filter((p) => p.id === ultimoQueHablo); };
        for (const d of dir.danos) for (const p of objetivos(d.quien)) {
          const n = tirarDados(d.dados);
          if (n > 0) await api.evento(m.id, { tipo: 'orden', texto: `${p.datos?.nombre} recibe ${n} de daño${d.tipo ? ` ${d.tipo}` : ''}${d.dados.n ? ` (${textoDados(d.dados)})` : ''}${d.motivo ? `: ${d.motivo}` : ''}.`, datos: { objetivo: p.id, dano: n } });
        }
        for (const c of dir.curas) for (const p of objetivos(c.quien)) {
          const n = tirarDados(c.dados);
          if (n > 0) await api.evento(m.id, { tipo: 'orden', texto: `${p.datos?.nombre} recupera ${n} PG${c.dados.n ? ` (${textoDados(c.dados)})` : ''}${c.motivo ? `: ${c.motivo}` : ''}.`, datos: { objetivo: p.id, cura: n } });
        }
        for (const e of dir.estados) for (const p of objetivos(e.quien)) {
          await api.evento(m.id, { tipo: 'orden', texto: `${p.datos?.nombre} ${e.on ? 'queda' : 'deja de estar'} ${e.id}.`, datos: { objetivo: p.id, cond: { id: e.id, on: e.on } } });
        }
        if (dir.descanso) {
          // Puede ser para algunos: si el descanso se interrumpe, el elfo (4 h) o el forjado (6 h) pudo terminarlo y
          // los demás no (con al menos 1 h descansada, ellos reciben un descanso corto)
          const quienes = destinatarios(dir.descansoQuien, lista);
          for (const p of quienes) await api.evento(m.id, { tipo: 'orden', texto: `Descanso ${dir.descanso} para ${p.datos?.nombre}.`, datos: { objetivo: p.id, descanso: dir.descanso } });
          const todos = quienes.length === lista.length;
          await api.evento(m.id, { tipo: 'nota', texto: dir.descanso === 'largo'
            ? `${todos ? 'El grupo hace' : `${quienes.map((p) => p.datos?.nombre).join(', ')} ${quienes.length > 1 ? 'terminan' : 'termina'}`} un descanso largo: PG, espacios de conjuro y rasgos se recuperan.`
            : `${todos ? 'El grupo hace' : `${quienes.map((p) => p.datos?.nombre).join(', ')} ${quienes.length > 1 ? 'hacen' : 'hace'}`} un descanso corto: puede${todos || quienes.length > 1 ? 'n' : ''} gastar sus Dados de Golpe.` });
        }
        if (dir.botines.length) {
          const niveles = jugadoresDe(ps).map(nivelPj);
          const tope = topeOro(Math.round(niveles.reduce((a, b) => a + b, 0) / (niveles.length || 1)));
          for (const b of dir.botines) {
            const quienes = objetivos(b.quien);
            const oro = Math.min(tope, b.oro);
            for (const [i, p] of quienes.entries()) {
              // Con «todos», el oro se reparte y los objetos van al primero (como un cofre que se abre)
              const parte = quienes.length > 1 ? Math.floor(oro / quienes.length) + (i < oro % quienes.length ? 1 : 0) : oro;
              const r = { monedas: { ...(parte ? { po: parte } : {}), ...(b.plata && i === 0 ? { pp: Math.min(tope * 10, b.plata) } : {}) }, objetos: i === 0 ? b.objetos.map((nombre) => ({ nombre, cant: 1 })) : [] };
              if (Object.keys(r.monedas).length || r.objetos.length) await api.evento(m.id, { tipo: 'orden', texto: `${p.datos?.nombre} recibe ${textoBotinSimple(r)}.`, datos: { objetivo: p.id, botin: r } });
            }
          }
        }
        // Ataque declarado («ataco al goblin con mi hacha»): se abre esa carta en el mazo del jugador contra ese
        // objetivo y sigue el mismo camino que al tocarla (acción del turno, tirada, veredicto, daño)
        for (const a of dir.ataques) {
          const p = destinatarios(a.quien, lista.filter((x) => !x.datos?.caido))[0];
          if (!p) continue;
          const ob = a.objetivo ? participanteDe(a.objetivo, psAhora) : null;
          await api.evento(m.id, { tipo: 'orden', texto: `${p.datos?.nombre} ataca con ${a.con}${ob ? ` a ${ob.datos?.nombre || a.objetivo}` : a.objetivo ? ` a ${a.objetivo}` : ''}.`, datos: { objetivo: p.id, atacarCon: { nombre: a.con, objetivoId: ob?.id || null, objetivoNombre: ob?.datos?.nombre || a.objetivo } } });
        }
        for (const i of dir.inspiraciones) for (const p of destinatarios(i.quien, lista).slice(0, 4)) {
          await api.evento(m.id, { tipo: 'orden', texto: `${p.datos?.nombre} gana Inspiración Heroica${i.motivo ? `: ${i.motivo}` : ''}.`, datos: { objetivo: p.id, inspiracion: true, motivo: i.motivo } });
        }
        for (const c of dir.cansancios) for (const p of objetivos(c.quien)) {
          await api.evento(m.id, { tipo: 'orden', texto: `${p.datos?.nombre} ${c.niveles > 0 ? `gana ${c.niveles}` : `pierde ${-c.niveles}`} nivel${Math.abs(c.niveles) > 1 ? 'es' : ''} de Cansancio.`, datos: { objetivo: p.id, cansancio: c.niveles } });
        }
        // Compras y ventas: el precio lo pone el DM; el mazo del jugador revisa si le alcanza o si tiene el objeto
        for (const t of dir.tratos) {
          const p = destinatarios(t.quien, lista)[0] || lista.find((x) => x.id === ultimoQueHablo);
          if (!p) continue;
          const datos = t.tipo === 'compra' ? { compra: { objeto: t.objeto, precio: t.precio, cant: t.cant } } : { venta: { objeto: t.objeto, precio: t.precio } };
          await api.evento(m.id, { tipo: 'orden', texto: `${p.datos?.nombre} ${t.tipo === 'compra' ? 'compra' : 'vende'} ${t.objeto} por ${t.precio} po.`, datos: { objetivo: p.id, ...datos } });
        }
        const pideIni = dir.tiradas.some((t) => t.tipo === 'iniciativa');
        if (soyDueno && (dir.combate || pideIni || hostiles) && tactico && m.estado?.modo !== 'combate') {
          const nv = (foco && tactico.niveles.find((l) => l.id === foco.id)) || nivelDelGrupoIa(tactico, psAhora.filter((p) => p.tipo === 'pj'));
          palabrasDm.current = String(dir.narracion || '').split(/\s+/).filter(Boolean).length;
          combatePend.current = { nivel: nv?.id || '', npd: psAhora.filter((p) => p.tipo !== 'pj').length + nuevasNpd, desde: Date.now() };
        }
        // Los caídos no tiran pruebas. Si el DM nombró a alguien que no existe (apodo, error), tira quien habló último
        // Los que no están conectados tampoco: no se espera una tirada que nadie va a hacer
        const conectados = new Set((ref.current.presentes || []).map((x) => x?.uid).filter(Boolean));
        const enPie = lista.filter((p) => !p.datos?.caido && (!conectados.size || !p.user_id || conectados.has(p.user_id) || p.datos?.prueba));
        for (const t of dir.tiradas) {
          let quienes = t.tipo === 'iniciativa' ? lista : destinatarios(t.quien, enPie);
          if (!quienes.length && t.tipo !== 'iniciativa') quienes = enPie.filter((p) => p.id === ultimoQueHablo);
          if (!quienes.length && t.tipo !== 'iniciativa') quienes = enPie;
          if (!quienes.length) continue;
          if (t.tipo === 'iniciativa') {
            // La iniciativa la pide el combate de la mesa (cada jugador tira con su mazo)
            if (!soyDueno) await api.evento(m.id, { tipo: 'nota', texto: 'El DM pide iniciativa a todos.' });
            continue;
          }
          const [tipo, cual] = t.que.split(':');
          const NOM = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };
          const texto2 = tipo === 'h' ? cual : tipo === 's' ? `Salvación de ${NOM[cual]}` : `Prueba de ${NOM[cual]}`;
          for (const p of quienes) {
            await api.evento(m.id, { tipo: 'orden', texto: `El DM pide a ${p.datos?.nombre}: ${texto2}${t.oculta ? '' : ` (CD ${t.cd})`}.`, datos: { objetivo: p.id, prueba: { tipo, cual, texto: texto2, cd: t.oculta ? null : t.cd, oculta: t.oculta } } });
          }
          const idp = await api.eventoConId(m.id, { tipo: 'ia-pedido', texto: `${texto2}${t.oculta ? ' (CD oculta)' : ` · CD ${t.cd}`}`, datos: { texto: texto2, cd: t.oculta ? null : t.cd, oculta: t.oculta, ids: quienes.map((p) => p.id) } });
          if (t.oculta) { cdsOcultas.current[idp] = t.cd; await api.evento(m.id, { tipo: 'nota', texto: `CD oculta de ${texto2}: ${t.cd}.`, visibilidad: 'dm', datos: { pedido: idp, cd: t.cd } }); }
          break; // un pedido a la vez: el DM espera esos resultados antes de seguir
        }
        if (!dir.tiradas.length && dir.grupos.length) {
          const g = dir.grupos[0];
          const [tipo, cual] = g.que.split(':');
          const NOM = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };
          const texto2 = tipo === 'h' ? cual : `Prueba de ${NOM[cual]}`;
          for (const p of enPie) await api.evento(m.id, { tipo: 'orden', texto: `El DM pide al grupo: ${texto2} (CD ${g.cd}).`, datos: { objetivo: p.id, prueba: { tipo, cual, texto: texto2, cd: g.cd, oculta: false } } });
          await api.evento(m.id, { tipo: 'ia-pedido', texto: `Prueba de grupo: ${texto2} · CD ${g.cd}`, datos: { texto: texto2, cd: g.cd, grupo: true, ids: enPie.map((p) => p.id) } });
        }
        if (!estadoNuevo && tema0 && soyDueno && tema0 !== m.estado?.musica) await acc.cambiarMusica?.(tema0);
      });
      reintentos.current = 0;
    } catch (e) {
      setVivo(null); canal.current?.avisar({ ia: { t: '' } });
      // El servidor no vio nada nuevo (otra pestaña ya respondió): no es un error para mostrar
      if (e.status === 409) { reintentos.current = 0; return; }
      // Tope de gasto: queda anotado para todos (y el DM espera) hasta que el anfitrión lo amplíe o pase el día
      if (e.status === 402 && e.tope) {
        reintentos.current = 0;
        if (!bloqueoDe(ref.current.eventos)) await hacer(() => api.evento(m.id, { tipo: 'ia-tope', texto: e.message, datos: { cual: e.tope.cual, quedaMes: e.tope.quedaMes, topeHoy: e.tope.topeHoy } }));
        return;
      }
      // IA saturada o en su límite (429/503/502): se reintenta sola dos veces, cada vez esperando más
      if ([429, 502, 503].includes(e.status) && reintentos.current < 2) {
        reintentos.current += 1;
        const seg = reintentos.current * 20;
        setAviso?.(`${e.message}. Vuelvo a intentarlo en ${seg} s.`);
        clearTimeout(timer.current);
        timer.current = setTimeout(llamar, seg * 1000);
      } else {
        reintentos.current = 0;
        setAviso?.(e.message);
        avisarFallo(e.message || 'El DM no pudo responder');
      }
    } finally {
      ocupado.current = false; setEscribiendo(false);
    }
  };

  // «Reintentar»: lo pide cualquiera; lo hace el navegador que lleva la mesa
  const reintentarDm = () => {
    setFallo('');
    if (soyRelevo) { reintentos.current = 0; llamar(); } else canal.current?.avisar({ iaReintentar: true });
  };
  useEffect(() => (activo ? escuchar('iaReintentar', () => { if (ref.current.soyRelevo) { reintentos.current = 0; llamar(); } }) : undefined), [activo]); // eslint-disable-line react-hooks/exhaustive-deps
  // Una tirada pedida que nadie hace frena al DM: si después del pedido alguien ya escribió, a los 60 s el relevo
  // sigue sin esperar (los que no tiraron cuentan como que no lo intentaron) y el DM responde
  useEffect(() => {
    if (!activo || !soyRelevo || !mesa) return undefined;
    const ab = pedidoAbierto(eventos);
    if (!ab || !eventos.some((e) => e.tipo === 'ia-jug' && e.id > ab.id)) return undefined;
    const t = setTimeout(() => { if (pedidoAbierto(ref.current.eventos)?.id === ab.id) cerrarPedido(); }, 60000);
    return () => clearTimeout(t);
  }, [activo, soyRelevo, eventos.at(-1)?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // El relevo decide cuándo llamar: hay algo nuevo sin responder y no se esperan tiradas
  const ultimoId = eventos.at(-1)?.id || 0;
  useEffect(() => {
    if (!activo || !soyRelevo || !mesa) return undefined;
    clearTimeout(timer.current);
    if (hayPendiente(eventos) && !pedidoAbierto(eventos) && !bloqueoDe(eventos)) timer.current = setTimeout(llamar, ESPERA_AGRUPAR);
    return () => clearTimeout(timer.current);
  }, [activo, soyRelevo, ultimoId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pedido abierto: cuando todos tiraron (o pasó el tiempo), el relevo anota el resultado para el DM
  const abierto = activo ? pedidoAbierto(eventos) : null;
  const cdOculta = abierto ? cdsOcultas.current[abierto.id] ?? eventos.find((e) => e.visibilidad === 'dm' && e.datos?.pedido === abierto.id)?.datos?.cd ?? null : null;
  const resultado = abierto ? resolverPedido(abierto, eventos, participantes, cdOculta) : null;
  useEffect(() => {
    if (!abierto || !soyRelevo) return undefined;
    const cerrar = () => hacer(() => api.evento(mesa.id, { tipo: 'ia-res', texto: textoResultado(abierto, resolverPedido(abierto, ref.current.eventos, ref.current.participantes, cdOculta), cdOculta), datos: { pedido: abierto.id } }));
    if (resultado?.listo) { cerrar(); return undefined; }
    const t0 = Date.parse(abierto.created_at || '') || Date.now();
    const resta = Math.max(1000, ESPERA_TIRADAS - (Date.now() - t0));
    const t = setTimeout(cerrar, resta);
    return () => clearTimeout(t);
  }, [abierto?.id, resultado?.tiraron, soyRelevo]); // eslint-disable-line react-hooks/exhaustive-deps

  // La pelea que pidió el DM empieza cuando el mapa y las criaturas nuevas ya están en la mesa (si no, se
  // empezaría con el estado viejo). Pasados 8 s empieza igual.
  const esDueno = !!uid && mesa?.dm_id === uid;
  const llevaMesa = esDueno || suplente; // el dueño, o el relevo con permiso de DM
  const nNpd = participantes.filter((p) => p.tipo !== 'pj').length;
  const avisoSinEnemigos = useRef(0);
  const tieneNivel = (id) => !id || (mesa?.estado?.tactico?.niveles || []).some((l) => l.id === id);
  useEffect(() => {
    const c = combatePend.current;
    if (!activo || !llevaMesa || !c || esperaVoz.current) return undefined;
    const ir = () => {
      // Primero termina de hablar el DM (su voz en este equipo): la iniciativa no se pide en medio de la narración.
      // Como mucho 90 s; si la voz está apagada, una pausa para leer (≈ 4 palabras por segundo, hasta 12 s)
      const s = typeof window !== 'undefined' ? window.speechSynthesis : null;
      const hablando = !!s && (s.speaking || s.pending);
      const lectura = Math.min(12000, Math.round(palabrasDm.current / 4) * 1000);
      const espera = hablando ? 90000 : lectura;
      if (Date.now() - c.desde < espera) {
        esperaVoz.current = setTimeout(() => { esperaVoz.current = null; ir(); }, 700);
        return;
      }
      combatePend.current = null;
      if (ref.current.mesa?.estado?.modo === 'combate') return;
      // Sin enemigos en el mapa no hay combate (solo se tiraría iniciativa entre los jugadores): se le avisa al DM,
      // que en su próxima respuesta los pone (como mucho un aviso cada 2 minutos)
      const ps = ref.current.participantes || [];
      if (!ps.some((p) => p.tipo !== 'pj' && p.lado === 'enemigo' && !p.datos?.caido && (!c.nivel || p.pos?.tn === c.nivel))) {
        if (Date.now() - (avisoSinEnemigos.current || 0) > 120000 && ref.current.mesa) {
          avisoSinEnemigos.current = Date.now();
          hacer(() => api.evento(ref.current.mesa.id, { tipo: 'ia-res', texto: 'Aviso del programa: el combate no empezó porque no hay enemigos en el mapa. Ponlos con @pon (tipo=enemigo, donde="cerca de" un personaje) y luego usa @combate.' }));
        }
        return;
      }
      // Solo el mapa de la pelea: con el grupo separado, la otra parte no tira iniciativa
      const separado = new Set((ref.current.participantes || []).filter((p) => p.tipo === 'pj' && p.pos?.tn).map((p) => p.pos.tn)).size > 1;
      ref.current.acc?.iniciarCombate?.(new Set(), null, separado ? c.nivel : '');
    };
    if (tieneNivel(c.nivel) && nNpd >= c.npd) { const t = setTimeout(ir, 300); return () => clearTimeout(t); }
    const t = setTimeout(ir, Math.max(500, 8000 - (Date.now() - c.desde)));
    return () => clearTimeout(t);
  }); // se revisa en cada cambio de la mesa

  // En la mesa del DM IA, el motor de la mesa juega a las criaturas: el DM automático queda encendido
  useEffect(() => {
    if (activo && llevaMesa && mesa && !mesa.estado?.autoDm && mesa.estado?.tactico) acc.modoAutoDm?.(true);
  }, [activo, llevaMesa, !!mesa?.estado?.tactico]); // eslint-disable-line react-hooks/exhaustive-deps

  // Una narración por ronda: al cambiar de ronda (o al terminar la pelea) el relevo le pasa al DM lo que pasó
  const modo = mesa?.estado?.modo || 'exploracion';
  const ronda = Number(mesa?.estado?.ronda) || 0;
  const previo = useRef({ modo, ronda });
  useEffect(() => {
    const antes = previo.current;
    previo.current = { modo, ronda };
    if (!activo || !soyRelevo || !mesa) return;
    const fin = antes.modo === 'combate' && modo !== 'combate';
    const otraRonda = modo === 'combate' && antes.modo === 'combate' && ronda > antes.ronda && antes.ronda > 0;
    if (!fin && !otraRonda) return;
    hacer(() => api.evento(mesa.id, { tipo: 'ia-ronda', texto: resumenRonda(ref.current.eventos, antes.ronda, { fin }), datos: { ronda: antes.ronda, fin } }));
  }, [modo, ronda]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- Campaña: resumen por tramos (solo el dueño escribe el estado)
  const [resumiendo, setResumiendo] = useState(false);
  const resumir = async () => {
    const { mesa: m, eventos: evs } = ref.current;
    const cfg = m.estado?.dmIa || {};
    const tramo = eventosDesde(evs, cfg.resumenHasta, 0);
    if (!tramo.length) return null;
    const hasta = tramo.at(-1).id;
    const r = await pedirResumen({ mesaId: m.id, historial: historialDe(tramo, 40), resumen: cfg.resumen || '' });
    const e0 = ref.current.mesa.estado; // lo más reciente: mientras resumía pudo cambiar el mapa
    const dmIa = aplicarResumen(e0.dmIa || {}, r, hasta);
    const nuevo = { ...e0, dmIa };
    await api.cambiarMesa(m.id, nuevo);
    // Hasta que llegue el aviso de la base, lo que siga en este navegador parte del estado nuevo
    ref.current.mesa = { ...ref.current.mesa, estado: nuevo };
    return { r, dmIa };
  };
  useEffect(() => {
    if (!activo || !soyRelevo || !llevaMesa || !mesa || ocupado.current || resumiendo) return;
    if (!necesitaResumen(eventos, mesa.estado?.dmIa?.resumenHasta)) return;
    ocupado.current = true; setResumiendo(true);
    resumir().catch((e) => console.warn('[dm-ia] resumen:', e.message)).finally(() => {
      ocupado.current = false; setResumiendo(false);
      // Si alguien habló mientras se resumía, el DM le responde ahora
      if (hayPendiente(ref.current.eventos) && !pedidoAbierto(ref.current.eventos)) timer.current = setTimeout(llamar, 300);
    });
  }, [activo, soyRelevo, llevaMesa, ultimoId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Sesión retomada: al volver el dueño, empieza la siguiente sesión y el DM abre con un repaso
  const enSesion = mesa?.estado?.dmIa?.enSesion;
  useEffect(() => {
    if (!activo || !esDueno || !mesa || enSesion !== false) return;
    const dmIa = abrirSesion(mesa.estado.dmIa);
    hacer(async () => {
      await api.cambiarMesa(mesa.id, { ...ref.current.mesa.estado, dmIa });
      await api.evento(mesa.id, { tipo: 'ia-sesion', texto: textoInicioSesion(dmIa), datos: { n: dmIa.sesionN } });
    });
  }, [activo, esDueno, enSesion]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Terminar la sesión (dueño): resumen final, la sesión queda anotada y la mesa se cierra hasta retomarla */
  const terminarSesion = async () => {
    if (!esDueno || !mesa) return false;
    clearTimeout(timer.current);
    ocupado.current = true; setResumiendo(true);
    let fallo = '';
    try {
      let titulo = '';
      let conResumen = null;
      try { const x = await resumir(); titulo = x?.r?.titulo || ''; conResumen = x?.dmIa || null; } catch (e) { fallo = e.message; }
      const e0 = { ...ref.current.mesa.estado, ...(conResumen ? { dmIa: conResumen } : {}) };
      const dmIa = cerrarSesion(e0.dmIa || {}, Date.now(), titulo);
      const s = dmIa.sesiones.at(-1);
      await api.cambiarMesa(mesa.id, { ...e0, dmIa, modo: 'exploracion', turno: null });
      await api.evento(mesa.id, { tipo: 'nota', texto: `Fin de la sesión ${s.n}: ${s.titulo}. La campaña queda guardada para retomarla.` });
      await api.cerrarMesa(mesa.id);
      if (fallo) setAviso?.(`La sesión quedó guardada, pero el resumen nuevo no se pudo hacer (${fallo}). Se usará el anterior.`);
      return true;
    } catch (e) {
      setAviso?.(e.message);
      return false;
    } finally { ocupado.current = false; setResumiendo(false); }
  };

  // Trama secreta: el dueño la pide una vez (al crear la mesa o la primera vez que la abre); la guarda el servidor
  const tramaPedida = useRef(false);
  const tramaIntentos = useRef(0);
  const [tramaOtraVez, setTramaOtraVez] = useState(0); // si falla (IA saturada), se reintenta más tarde
  const tieneTrama = !!mesa?.estado?.dmIa?.trama;
  useEffect(() => {
    if (!activo || !esDueno || !mesa || tieneTrama || tramaPedida.current) return;
    tramaPedida.current = true;
    const grupo = jugadoresDe(participantes).map((p) => `${p.datos?.nombre} (nivel ${nivelPj(p)}${p.datos?.sub ? `, ${p.datos.sub}` : ''})`).join('; ');
    pedirTrama({ mesaId: mesa.id, contexto: grupo })
      .then((t) => {
        const e0 = ref.current.mesa.estado;
        const nuevo = { ...e0, dmIa: { ...(e0.dmIa || {}), trama: { titulo: t.titulo || '', gancho: t.gancho || '', hitos: Number(t.hitos) || 0 } } };
        ref.current.mesa = { ...ref.current.mesa, estado: nuevo };
        return api.cambiarMesa(mesa.id, nuevo);
      })
      .catch((e) => {
        console.warn('[dm-ia] trama:', e.message);
        tramaIntentos.current += 1;
        if (tramaIntentos.current < 3) {
          setAviso?.(`No se pudo preparar la trama (${e.message}). Lo vuelvo a intentar en un minuto; mientras, el DM improvisa.`);
          setTimeout(() => { tramaPedida.current = false; setTramaOtraVez((n) => n + 1); }, 60000);
        } else setAviso?.('El DM jugará esta sesión sin trama preparada: la IA no respondió.');
      });
  }, [activo, esDueno, tieneTrama, tramaOtraVez]); // eslint-disable-line react-hooks/exhaustive-deps

  // Mínimo de jugadores (2). El dueño administrador puede probar solo.
  const faltan = activo && mesa ? faltanJugadores(participantes, mesa.estado?.dmIa) : 0;
  const probarSolo = (on = true) => esDueno && mesa && hacer(() => {
    const e0 = ref.current.mesa.estado;
    return api.cambiarMesa(mesa.id, { ...e0, dmIa: { ...(e0.dmIa || {}), soloPrueba: !!on } });
  });
  // Cuando ya hay grupo (o se activó la prueba en solitario), el DM responde lo que esperaba
  useEffect(() => {
    if (!activo || !soyRelevo || faltan) return;
    if (hayPendiente(ref.current.eventos) && !pedidoAbierto(ref.current.eventos)) { clearTimeout(timer.current); timer.current = setTimeout(llamar, ESPERA_AGRUPAR); }
  }, [faltan]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- Lo que declara cada jugador sin abrir su mazo (hoja impresa, celular o de memoria)
  /** Curar a un compañero con una habilidad o conjuro: los PG llegan a su mazo y el DM lo narra */
  const curarA = (otroId, n, con = '') => {
    const yo = pjs.find((p) => p.user_id === uid);
    const otro = pjs.find((p) => p.id === otroId);
    const pg = Math.max(1, Math.min(200, Math.round(Number(n) || 0)));
    if (!mesa || !yo || !otro || !pg) return;
    const como = String(con || '').trim().slice(0, 60);
    hacer(async () => {
      await api.evento(mesa.id, { tipo: 'orden', texto: `${yo.datos?.nombre} cura ${pg} PG a ${otro.datos?.nombre}${como ? ` con ${como}` : ''}.`, datos: { objetivo: otro.id, cura: pg } });
      await api.evento(mesa.id, { tipo: 'ia-jug', texto: `Uso ${como || 'mi habilidad'} para curar a ${otro.datos?.nombre}: recupera ${pg} PG.`, datos: { de: yo.datos?.nombre || 'Jugador', deId: yo.id, a: '' } });
    });
  };

  /** Seguir sin esperar a todos: el pedido de tiradas se resuelve con lo que haya (relevo o dueño) */
  const cerrarPedido = () => {
    const ab = pedidoAbierto(ref.current.eventos);
    if (!ab || !mesa || !(soyRelevo || esDueno)) return;
    const cd = cdsOcultas.current[ab.id] ?? ref.current.eventos.find((e) => e.visibilidad === 'dm' && e.datos?.pedido === ab.id)?.datos?.cd ?? null;
    hacer(() => api.evento(mesa.id, { tipo: 'ia-res', texto: textoResultado(ab, resolverPedido(ab, ref.current.eventos, ref.current.participantes, cd), cd), datos: { pedido: ab.id, cerradoAMano: true } }));
  };

  // Empezar la aventura (dueño): el DM presenta el gancho y la primera escena sin esperar a que alguien escriba
  const empezada = eventos.some((e) => ['ia-dm', 'ia-sesion', 'ia-jug'].includes(e.tipo));
  const empezarAventura = () => {
    if (!(esDueno || soyRelevo) || !mesa || empezada) return;
    const nombres = jugadoresDe(participantes).map((p) => p.datos?.nombre).join(', ');
    hacer(() => api.evento(mesa.id, { tipo: 'ia-sesion', texto: `Comienza la aventura con ${nombres}. Presenta el gancho de la trama, crea la primera escena con @escena y dale a cada personaje un motivo para estar ahí, en una frase cada uno. Como mucho 140 palabras. Termina preguntando qué hacen.`, datos: { inicio: true } }));
  };

  // Un jugador nuevo entra con la partida empezada: el dueño avisa al DM para que lo presente en la escena
  const conocidos = useRef(null);
  const idsJug = jugadoresDe(participantes).map((p) => p.id).sort().join(',');
  useEffect(() => {
    if (!activo || !mesa) return;
    const ahora = jugadoresDe(participantes);
    if (conocidos.current === null || !empezada) { conocidos.current = new Set(ahora.map((p) => p.id)); return; }
    const nuevos = ahora.filter((p) => !conocidos.current.has(p.id));
    nuevos.forEach((p) => conocidos.current.add(p.id));
    if (!nuevos.length || !soyRelevo) return;
    hacer(() => api.evento(mesa.id, { tipo: 'ia-sesion', texto: `Se une ${nuevos.map((p) => `${p.datos?.nombre}${p.datos?.sub ? ` (${p.datos.sub})` : ''}`).join(' y ')} a la partida: preséntalo en la escena de forma natural.`, datos: { entra: nuevos.map((p) => p.id) } }));
  }, [activo, idsJug, empezada]); // eslint-disable-line react-hooks/exhaustive-deps

  /** El dueño cambia el motor de IA de la mesa (Ollama de pago o Gemini gratis para probar) */
  const cambiarMotor = (motor) => esDueno && mesa && hacer(() => {
    const e0 = ref.current.mesa.estado;
    return api.cambiarMesa(mesa.id, { ...e0, dmIa: { ...(e0.dmIa || {}), motor } });
  });

  // Tope de gasto alcanzado (hasta que el anfitrión lo amplíe o empiece otro día) y la ampliación
  const tope = bloqueoDe(eventos);
  const ampliarTope = async (usd) => {
    if (!esDueno || !mesa) return false;
    try {
      const extra = mesaLocal() ? usd : await ampliarTopeHoy(usd); // en el modo local de pruebas no hay base
      await hacer(() => api.evento(mesa.id, { tipo: 'ia-tope', texto: `El anfitrión amplió el tope de hoy en ${usd} US$.`, datos: { ampliado: true, usd, extra } }));
      return true;
    } catch (e) { setAviso?.(e.message); return false; }
  };
  // Tras recargar horas (o si el anfitrión cree que ya hay saldo): se vuelve a intentar; si no alcanza, vuelve el aviso
  const reintentarTope = () => mesa && hacer(() => api.evento(mesa.id, { tipo: 'ia-tope', texto: 'El anfitrión pidió seguir con el DM.', datos: { ampliado: true, reintento: true } }));
  const decir = (texto, { a = '' } = {}) => {
    const t = String(texto || '').trim().slice(0, 600);
    if (!t || !mesa) return;
    const yo = pjs.find((p) => p.user_id === uid);
    // Si no dice a quién, le habla al PNJ que tiene al lado (a 10 pies)
    const para = a || pnjCercano(mesa.estado?.tactico, yo, participantes);
    // Se ve al instante en la conversación (sin esperar la vuelta de la base); se quita cuando llega el de verdad
    const tmp = { id: `env-${Date.now()}`, tipo: 'ia-jug', texto: t, datos: { de: yo?.datos?.nombre || 'Jugador', deId: yo?.id || null, a: para }, enviando: true };
    setEnviados((l) => [...l, tmp].slice(-5));
    hacer(async () => {
      try { await api.evento(mesa.id, { tipo: 'ia-jug', texto: t, datos: tmp.datos }); } catch (e) { setEnviados((l) => l.filter((x) => x.id !== tmp.id)); throw e; }
    });
  };
  // Los enviados que ya llegaron de la base se quitan (mismo texto y mismo personaje)
  useEffect(() => {
    if (!enviados.length) return;
    const llegados = new Set(eventos.filter((e) => e.tipo === 'ia-jug').slice(-12).map((e) => `${e.datos?.deId}|${e.texto}`));
    setEnviados((l) => (l.some((x) => llegados.has(`${x.datos.deId}|${x.texto}`)) ? l.filter((x) => !llegados.has(`${x.datos.deId}|${x.texto}`)) : l));
  }, [eventos.length]); // eslint-disable-line react-hooks/exhaustive-deps

  return { fallo, reintentarDm, vivo, escribiendo, soyRelevo, relevo, suplente, tope, ampliarTope, reintentarTope, enviados, decir, pedido: abierto, resultado, pjs, resumiendo, terminarSesion, faltan, probarSolo, cambiarMotor, cerrarPedido, empezarAventura, empezada, curarA };
}
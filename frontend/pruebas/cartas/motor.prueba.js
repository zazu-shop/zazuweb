// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\motor.prueba.js
// DM automático: decisiones del motor (objetivo, movimiento, ataques, guarida, inicio y fin del combate,
// disparadores del guion) y batallas simuladas en los mapas de «La Corona del Eclipse».
import { planTurno, armasDe, elegirObjetivo, elegirAccionGuarida, enemigosALaVista, emboscadosCerca, finDeCombate, disparadoresActivos, charlasCerca, salidaAlcanzada, enTregua, elegirCura, frase, TIPOS_FRASE, azar, hastaDonde, rivalesDe } from '../../src/pages/cartas/mesa/motorDm';
import { CAMPANAS } from '../../src/pages/cartas/mesa/escenasCampana';
import { TODOS_NPD, filasNpd } from '../../src/pages/cartas/mesa/npdGenericos';
import { numerosDe } from '../../src/pages/cartas/mesa/FocoDM';
import { ataquesPorAccionNpd } from '../../src/pages/cartas/mesa/reglasCombate';
import { transitable, distanciaT, tienePosT, OBJETOS, ocupa, rutasT } from '../../src/pages/cartas/mesa/reglasTablero';
import { tirarDados, salud, fuera } from '../../src/pages/cartas/mesa/reglasMesa';
import { leerSalvacion } from '../../src/pages/cartas/mesa/grupal';
import { ataquesDeCartas, trucosDeAtaque, curasDe } from '../../src/pages/cartas/mesa/ModoPrueba';
import { publicoDePj } from '../../src/pages/cartas/mesa/reglasMesa';
import { resumenGrupo, papelesDeMiembro } from '../../src/pages/cartas/mesa/composicion';
import { proponerRecompensa, nivelFinalDe } from '../../src/pages/cartas/mesa/recompensa';
import { buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { PREGENERADOS, crearDesdePregenerado } from '../../src/pages/cartas/dnd/datos/pregenerados';

export default function probar() {
  let total = 0; const problemas = [];
  const igual = (nombre, real, esperado) => { total++; if (JSON.stringify(real) !== JSON.stringify(esperado)) problemas.push(`${nombre}: da ${JSON.stringify(real)}, se esperaba ${JSON.stringify(esperado)}`); };
  const ok = (nombre, c) => igual(nombre, !!c, true);

  const camp = CAMPANAS.find((c) => c.id === 'camp-eclipse');
  ok('La campaña épica está en la lista', camp);
  if (!camp) return { nombre: 'DM automático', total, problemas };

  // ---------- La campaña: todo lo del guion cae en casillas que se pueden pisar y las escenas se encadenan
  camp.escenas.forEach((esc, i) => {
    const nv = (id) => esc.niveles.find((l) => l.id === id);
    const pisa = (q) => !!nv(q.nivel) && transitable(nv(q.nivel), q.x, q.y);
    ok(`${esc.id}: tiene guion con presentación`, esc.guion?.intro);
    ok(`${esc.id}: llegada pisable`, pisa(esc.guion.llegada));
    ok(`${esc.id}: salida pisable`, pisa(esc.guion.salida));
    esc.guion.disparadores.forEach((d) => ok(`${esc.id}: disparador ${d.id} pisable`, pisa(d)));
    esc.npcs.forEach((n) => { ok(`${esc.id}: ${n.nombre} en una casilla libre`, pisa(n)); ok(`${esc.id}: ${n.nombre} con ficha base`, TODOS_NPD.some((b) => b.id === n.base)); });
    ok(`${esc.id}: la salida lleva a la siguiente (o es el final)`, i === camp.escenas.length - 1 ? !!esc.guion.salida.fin : esc.guion.salida.a === camp.escenas[i + 1].id);
    esc.niveles.forEach((l) => l.obj.forEach((o) => { ok(`${l.id}: objeto ${o.k} existe`, OBJETOS[o.k]); if (OBJETOS[o.k]?.escalera && !OBJETOS[o.k].opcional) ok(`${l.id}: la escalera lleva a un lugar`, esc.niveles.some((x) => x.id === o.a)); }));
    (esc.guarida?.acciones || []).forEach((a) => ok(`${esc.id}: la guarida «${a.n}» pide una salvación que se entiende`, leerSalvacion(a.t)));
    ok(`${esc.id}: paso de misión válido`, esc.guion.paso >= 0 && esc.guion.paso < camp.misiones[0].pasos.length);
  });

  // ---------- Armas
  const arco = ['Arco corto', 4, '1d6+2', '', 5, 80, 320, ''];
  const espada = ['Cimitarra', 4, '1d6+2', '', 5, 0, 0, ''];
  const daga = ['Daga', 4, '1d4+2', '', 5, 20, 60, ''];
  igual('Arco: solo a distancia', [armasDe([arco]).cuerpo, armasDe([arco]).distancia?.[0]], [null, 'Arco corto']);
  igual('Daga: cuerpo a cuerpo y arrojadiza', [armasDe([daga]).cuerpo?.[0], armasDe([daga]).distancia?.[0]], ['Daga', 'Daga']);
  igual('Espada y arco: uno para cada cosa', [armasDe([espada, arco]).cuerpo?.[0], armasDe([espada, arco]).distancia?.[0]], ['Cimitarra', 'Arco corto']);

  // ---------- Un tablero de prueba (la plaza de Vadoscuro) con fichas
  const escVado = camp.escenas[0];
  const nvVado = escVado.niveles[0];
  const pj = (id, x, y, extra = {}) => ({ id, tipo: 'pj', lado: 'grupo', pos: { tn: nvVado.id, tx: x, ty: y }, iniciativa: 10, datos: { nombre: id, salud: 'Ileso', condiciones: [], pg: 30, pgMax: 30, ca: 15, ...extra } });
  const npd = (id, base, x, y, extra = {}) => {
    const b = TODOS_NPD.find((q) => q.id === base);
    const [f] = filasNpd(b, { nombre: id, pos: { tn: nvVado.id, tx: x, ty: y } });
    return { id, tipo: 'npd', ...f, iniciativa: 12, ...extra, datos: { ...f.datos, ...(extra.datos || {}) }, _sec: f.secreto };
  };
  const nivelDe = () => nvVado;
  const rng = azar(7);

  // Un goblin lejos: carga y ataca a quien alcanza; uno pegado ataca sin moverse
  const gob = npd('Goblin', 'goblin', 10, 9);
  const a = pj('Aria', 6, 9);
  const plan = planTurno({ yo: gob, participantes: [gob, a], nv: nvVado, ataques: numerosDe(gob, gob._sec).ataques, nAtaques: 1, velocidad: 30, rng });
  ok('El goblin carga contra Aria', plan.accion === 'atacar' && plan.mover && plan.mover.pies <= 30 && plan.golpes.length === 1);
  ok('Queda pegado a ella', plan.mover && distanciaT({ ...gob, pos: { ...gob.pos, tx: plan.mover.x, ty: plan.mover.y } }, a).pies <= 5);
  const pegado = npd('Goblin', 'goblin', 7, 9);
  const p2 = planTurno({ yo: pegado, participantes: [pegado, a], nv: nvVado, ataques: numerosDe(pegado, pegado._sec).ataques, rng });
  igual('Pegado: ataca sin moverse', [p2.accion, p2.mover], ['atacar', null]);
  // Lejos de verdad: corre sin atacar
  const lejos = npd('Goblin', 'goblin', 27, 9);
  const p3 = planTurno({ yo: lejos, participantes: [lejos, pj('Aria', 1, 9)], nv: nvVado, ataques: numerosDe(lejos, lejos._sec).ataques, rng });
  ok('Lejos: corre hacia el grupo sin atacar', p3.accion === 'acercarse' && p3.golpes.length === 0 && p3.mover && p3.mover.pies <= 60);
  // Arquero: dispara desde donde está si ve al objetivo
  const arq = npd('Arquero', 'goblin', 16, 9); arq._sec = { ...arq._sec, atq: 'Arco corto +4 · 1d6+2', ataques: null };
  const p4 = planTurno({ yo: arq, participantes: [arq, a], nv: nvVado, ataques: numerosDe(arq, arq._sec).ataques, rng });
  igual('El arquero dispara sin moverse', [p4.accion, p4.mover, p4.golpes[0]?.arma?.[0]], ['atacar', null, 'Arco corto']);
  // Sin rivales, caído o agarrado
  igual('Sin rivales: espera', planTurno({ yo: gob, participantes: [gob], nv: nvVado, ataques: [espada] }).accion, 'esperar');
  igual('Caído: nada', planTurno({ yo: { ...gob, datos: { ...gob.datos, caido: true } }, participantes: [gob, a], nv: nvVado, ataques: [espada] }).accion, 'nada');
  const agarrado = { ...gob, datos: { ...gob.datos, condiciones: ['agarrado'] } };
  igual('Agarrado: no se mueve', planTurno({ yo: agarrado, participantes: [agarrado, a], nv: nvVado, ataques: [espada] }).mover ?? null, null);
  // Los ocultos y los neutrales no son objetivo; los aliados del grupo sí pelean contra los enemigos
  const neutral = { ...pj('Odila', 9, 9), tipo: 'npd', lado: 'neutral' };
  igual('Un neutral no es rival', rivalesDe(gob, [gob, neutral]).length, 0);
  const ilsa = npd('Ilsa', 'guardia', 9, 10, { lado: 'grupo' });
  ok('La aliada ataca al goblin', planTurno({ yo: { ...ilsa, lado: 'grupo' }, participantes: [{ ...ilsa, lado: 'grupo' }, gob], nv: nvVado, ataques: numerosDe(ilsa, ilsa._sec).ataques, rng }).golpes[0]?.objetivoId === gob.id);
  // Prefiere al débil y concentrado
  const fuerte = pj('Bruno', 11, 8); const debil = pj('Cira', 11, 10, { salud: 'A punto de caer', conc: 'Bendición' });
  igual('Elige al débil y concentrado', elegirObjetivo(gob, [fuerte, debil], () => 0.5).id, 'Cira');
  // Huir: malherido y con mala suerte (un jefe no huye)
  const herido = { ...gob, datos: { ...gob.datos, salud: 'A punto de caer' } };
  igual('Malherido huye', planTurno({ yo: herido, participantes: [herido, pj('Aria', 11, 9)], nv: nvVado, ataques: [espada], rng: () => 0.1 }).accion, 'huir');
  const jefe = { ...herido, datos: { ...herido.datos, nombre: 'Grub, jefe goblin' } };
  ok('El jefe no huye', planTurno({ yo: jefe, participantes: [jefe, pj('Aria', 11, 9)], nv: nvVado, ataques: [espada], rng: () => 0.1 }).accion !== 'huir');
  // Camino parcial: no se pasa del tope
  const r0 = rutasT({ nv: nvVado, p: lejos, hasta: { x: 2, y: 9 }, participantes: [lejos] })[0];
  const parcial = hastaDonde(nvVado, lejos, r0.camino, [lejos], 30);
  ok('Hasta donde llega con 30 pies', parcial && parcial.pies <= 30 && parcial.pies >= 25);

  // ---------- Guarida, inicio y fin
  const acciones = camp.escenas[5].guarida.acciones;
  const usadas = new Set(); let antes = '';
  for (let i = 0; i < 20; i++) { const x = elegirAccionGuarida(acciones, antes, rng); if (x.n === antes) usadas.add('repite'); usadas.add(x.n); antes = x.n; }
  ok('La guarida no repite la acción del turno anterior', !usadas.has('repite'));
  ok('Y usa varias', usadas.size >= 2);
  const visto = npd('Goblin', 'goblin', 10, 9, { iniciativa: null });
  igual('Enemigo a la vista a 20 pies', enemigosALaVista([visto, { ...a, iniciativa: null }], nivelDe).length, 1);
  igual('Un enemigo detrás de un muro no se ve', enemigosALaVista([npd('Goblin', 'goblin', 3, 15, { iniciativa: null }), { ...pj('Aria', 5, 8), iniciativa: null }], nivelDe).length, 0);
  const oculto = { ...npd('Lobo', 'lobo', 8, 9), oculto: true };
  igual('Emboscada: un oculto a 10 pies', emboscadosCerca([oculto, a]).length, 1);
  igual('Pelea en curso', finDeCombate([gob, a]), null);
  igual('Victoria', finDeCombate([{ ...gob, datos: { ...gob.datos, caido: true } }, a]), 'victoria');
  igual('Derrota', finDeCombate([gob, { ...a, datos: { ...a.datos, caido: true } }]), 'derrota');
  igual('Sin combate, sin final', finDeCombate([{ ...gob, iniciativa: null }, { ...a, iniciativa: null }]), null);
  const aliado = { ...gob, id: 'al1', tipo: 'npd', lado: 'grupo', datos: { ...gob.datos, nombre: 'Aliado de prueba', prueba: true }, pos: { ...a.pos, tx: a.pos.tx + 1 } };
  igual('Caes tú pero tu aliado de prueba sigue en pie: la pelea sigue', finDeCombate([gob, { ...a, datos: { ...a.datos, caido: true } }, aliado]), null);
  igual('Caen tú y tu aliado: derrota', finDeCombate([gob, { ...a, datos: { ...a.datos, caido: true } }, { ...aliado, datos: { ...aliado.datos, caido: true } }]), 'derrota');
  // Tras una derrota: tregua mientras el grupo siga en la entrada
  const tg = { tn: a.pos.tn, x: a.pos.tx, y: a.pos.ty };
  igual('Tregua: el grupo sigue en la entrada', enTregua(tg, [gob, a]), true);
  igual('Tregua: un paso corto no la rompe', enTregua(tg, [gob, { ...a, pos: { ...a.pos, tx: a.pos.tx + 2 } }]), true);
  igual('Tregua: avanzar la termina', enTregua(tg, [gob, { ...a, pos: { ...a.pos, tx: a.pos.tx + 5 } }]), false);
  igual('Sin tregua guardada no hay tregua', enTregua(null, [gob, a]), false);
  // Aliados que curan: levantan al caído que les llega, la de acción adicional primero, con tope por combate
  const curas = [{ nombre: 'Curar Heridas', dados: '2d8+3', alcance: 5, adicional: false }, { nombre: 'Palabra Sanadora', dados: '2d4+3', alcance: 60, adicional: true }];
  const clerigo = { ...gob, id: 'cl', tipo: 'npd', lado: 'grupo', datos: { nombre: 'Clériga', prueba: true }, pos: { ...a.pos, tx: a.pos.tx + 6 } };
  const aCaido = { ...a, datos: { ...a.datos, caido: true } };
  igual('Cura al caído a 30 pies con Palabra Sanadora', elegirCura(clerigo, [gob, aCaido, clerigo], curas)?.cura.nombre, 'Palabra Sanadora');
  igual('Nadie caído: no cura', elegirCura(clerigo, [gob, a, clerigo], curas), null);
  igual('Tope de curas por combate', elegirCura(clerigo, [gob, aCaido, clerigo], curas, 2), null);
  igual('Un enemigo caído no se cura', elegirCura(clerigo, [{ ...gob, datos: { ...gob.datos, caido: true } }, a, clerigo], curas), null);
  igual('Lejos y solo con toque: no llega', elegirCura({ ...clerigo, pos: { ...clerigo.pos, tx: a.pos.tx + 3 } }, [gob, aCaido], [curas[0]]), null);
  // Los pregenerados: armas con su alcance, trucos de ataque y curas bien formados
  const bienArma = (x) => Array.isArray(x) && x[0] && Number.isFinite(x[1]) && /^\d+d\d+/.test(x[2]) && x[4] >= 5;
  let conTruco = 0; let conCura = 0;
  PREGENERADOS.forEach((pg) => {
    const ch = crearDesdePregenerado(pg, { nivel: 3 });
    const { d, cards, rolls } = buildDeck(ch);
    const al = publicoDePj(ch, d, cards).alcances || [];
    const armas = ataquesDeCartas(cards, al); const trucos = trucosDeAtaque(cards, rolls, al); const cu = curasDe(cards, rolls, al);
    ok(`${pg.id}: armas y trucos bien formados`, [...armas, ...trucos].every(bienArma));
    ok(`${pg.id}: curas bien formadas`, cu.every((c) => c.nombre && /^\d+d\d+/.test(c.dados) && c.alcance >= 5));
    if (trucos.length) conTruco += 1; if (cu.length) conCura += 1;
    const ballesta = armas.find((x) => /ballesta/i.test(x[0]));
    if (ballesta) ok(`${pg.id}: ${ballesta[0]} es a distancia`, ballesta[5] > 10);
  });
  ok('Algún pregenerado lanza trucos de ataque', conTruco > 0);
  ok('Algún pregenerado sabe curar a otros', conCura > 0);
  // Composición del grupo
  const pubDe = (id) => { const pg = PREGENERADOS.find((x) => x.id === id); const ch = crearDesdePregenerado(pg, { nivel: 3 }); const { d, cards } = buildDeck(ch); return publicoDePj(ch, d, cards); };
  const comoMiembro = (id, k) => ({ id: k || id, tipo: 'pj', lado: 'grupo', datos: pubDe(id) });
  PREGENERADOS.forEach((pg) => { const pa = pubDe(pg.id).papeles; ok(`${pg.id}: papeles de 0 a 3`, pa && ['t', 'd', 's', 'c', 'e', 'so'].every((k) => Number.isInteger(pa[k]) && pa[k] >= 0 && pa[k] <= 3)); });
  igual('Mirela (clériga) cubre soporte', pubDe('pg-mirela').papeles.s >= 2, true);
  igual('Nyx (hechicera) cubre daño', pubDe('pg-nyx').papeles.d >= 2, true);
  igual('Tadeo cubre tanque', pubDe('pg-tadeo').papeles.t >= 2, true);
  const equilibrado = resumenGrupo(['pg-tadeo', 'pg-mirela', 'pg-nyx', 'pg-zazu'].map((id) => comoMiembro(id)));
  igual('Grupo equilibrado: nada falta', equilibrado.roles.filter((x) => x.estado === 'falta').map((x) => x.k), []);
  const magos = resumenGrupo([1, 2, 3, 4].map((i) => comoMiembro('pg-elowen', `m${i}`)));
  ok('Cuatro magos: se permite y solo avisa', magos.avisos.some((a) => /Todos son/.test(a)) && magos.roles.find((x) => x.k === 't').estado === 'falta' && magos.roles.find((x) => x.k === 't').sugerencia);
  igual('Ficha vieja sin papeles: se lee por la clase', papelesDeMiembro({ datos: { sub: 'Guerrero 3' } }).t, 2);
  ok('Jugar solo avisa', resumenGrupo([comoMiembro('pg-nyx')]).avisos.some((a) => /solo/.test(a)));
  // Recompensa final sugerida: de dónde sale, cuánto a cada uno, hasta qué nivel llegan y el consejo de hito
  igual('Nivel final de la campaña épica', nivelFinalDe(camp), 6);
  const pjsR = [{ id: 'a', tipo: 'pj', datos: { nombre: 'Nyx', nivel: 3 } }, { id: 'b', tipo: 'pj', datos: { nombre: 'Zazu', nivel: 3 } }];
  const rec = proponerRecompensa({ pozo: { px: 4000, po: 41, detalle: [{ de: 'Vadoscuro', px: 300, po: 40, que: '4 × Goblin' }] }, pjs: pjsR, camp });
  igual('Reparto por cabeza', [rec.cada, rec.cadaPo], [2000, 20]);
  igual('Nivel al que llegan', rec.niveles.map((x) => x.a), [4, 4]);
  ok('Explica de dónde sale', rec.motivos.some((m) => /Vadoscuro: 300 PX y 40 po/.test(m)));
  ok('Sugiere subir por hito si quedan cortos', /hito/.test(rec.consejo));
  igual('El DM cambia el total', proponerRecompensa({ pozo: { px: 3000 }, pjs: pjsR, camp, elegido: { px: 100, po: 0 } }).cada, 50);

  // ---------- Guion
  const g = escVado.guion;
  igual('Disparador de la casa en llamas', disparadoresActivos(g, [pj('Aria', 14, 7)]).map((d) => d.id), ['vado-casa']);
  igual('Una sola vez', disparadoresActivos(g, [pj('Aria', 14, 7)], ['vado-casa']).length, 0);
  const odila = { ...pj('Hermana Odila', 4, 3), tipo: 'npd', lado: 'neutral' };
  igual('Charla con Odila al estar a su lado', charlasCerca(g, [odila, pj('Aria', 5, 3)]).map((c) => c.id), ['charla:Hermana Odila:0']);
  igual('Su siguiente frase', charlasCerca(g, [odila, pj('Aria', 5, 3)], ['charla:Hermana Odila:0']).map((c) => c.id), ['charla:Hermana Odila:1']);
  igual('Salida con enemigos en pie: bloqueada', !!salidaAlcanzada(g, [pj('Aria', 29, 9), npd('Goblin', 'goblin', 20, 9)])?.bloqueada, true);
  igual('Salida libre', !!salidaAlcanzada(g, [pj('Aria', 29, 9)]) && !salidaAlcanzada(g, [pj('Aria', 29, 9)]).bloqueada, true);
  TIPOS_FRASE.forEach((t) => ok(`Frase «${t}» sin huecos`, !/\{\w+\}/.test(frase(t, { quien: 'X', nombre: 'Y', accion: 'z' }, rng))));

  // ---------- Batallas simuladas: los enemigos de cada escena contra cuatro aventureros
  camp.escenas.forEach((esc) => {
    esc.niveles.forEach((nv) => {
      const enem = esc.npcs.filter((n) => n.nivel === nv.id && n.lado === 'enemigo');
      if (!enem.length) return;
      const gen = azar(nv.w * 31 + nv.h);
      let ps = enem.map((n) => {
        const b = TODOS_NPD.find((q) => q.id === n.base);
        const [f] = filasNpd(b, { nombre: n.nombre, pos: { tn: nv.id, tx: n.x, ty: n.y }, ca: n.stats?.ca, pg: n.stats?.pg });
        const sec = { ...f.secreto, ...(n.stats?.atq ? { atq: n.stats.atq, ataques: null } : {}), ...(n.stats?.vel ? { vel: n.stats.vel } : {}) };
        return { id: n.nombre, tipo: 'npd', ...f, datos: { ...f.datos, ...(n.sub ? { sub: n.sub } : {}) }, iniciativa: 10, oculto: false, _sec: sec };
      });
      // El grupo entra por la llegada (o por la escalera de ese lugar)
      const esc0 = esc.guion.llegada.nivel === nv.id ? esc.guion.llegada : (() => { const e = nv.obj.find((o) => OBJETOS[o.k]?.escalera); return e ? { x: e.x, y: e.y } : { x: 2, y: 2 }; })();
      const libres = []; for (let r = 0; r < 4 && libres.length < 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = esc0.x + dx; const y = esc0.y + dy; if (libres.length < 4 && transitable(nv, x, y) && !libres.some((l) => l[0] === x && l[1] === y) && !ps.some((q) => q.pos.tx === x && q.pos.ty === y)) libres.push([x, y]); }
      const grupo = libres.map(([x, y], i) => ({ id: `PJ${i + 1}`, tipo: 'pj', lado: 'grupo', iniciativa: 11, pos: { tn: nv.id, tx: x, ty: y }, datos: { nombre: `PJ${i + 1}`, salud: 'Ileso', condiciones: [], ca: 16, pg: 45, pgMax: 45 }, _pg: 45 }));
      ps = [...ps, ...grupo];
      const pg = Object.fromEntries(ps.map((p) => [p.id, p.tipo === 'pj' ? 45 : p._sec.pg]));
      const max = { ...pg };
      const herir = (p, n) => { pg[p.id] = Math.max(0, pg[p.id] - n); const s = salud(pg[p.id], max[p.id]); ps = ps.map((q) => (q.id === p.id ? { ...q, datos: { ...q.datos, salud: s, caido: pg[p.id] <= 0 } } : q)); };
      let rondas = 0; let fin = null; let ilegal = '';
      while (!fin && rondas < 40) {
        rondas++;
        for (const id of ps.map((p) => p.id)) {
          const yo = ps.find((p) => p.id === id);
          if (!yo || fuera(yo)) continue;
          let accion;
          if (yo.tipo === 'pj') accion = planTurno({ yo, participantes: ps, nv, ataques: [['Espada', 6, '1d8+4', '', 5, 0, 0, '']], nAtaques: 2, velocidad: 30, rng: gen });
          else { const n = numerosDe(yo, yo._sec); accion = planTurno({ yo, participantes: ps, nv, ataques: n.ataques, nAtaques: ataquesPorAccionNpd(yo._sec), velocidad: n.vel || 30, secreto: yo._sec, rng: gen }); }
          if (accion.mover) {
            const { x, y } = accion.mover;
            const otro = ps.find((q) => q.id !== yo.id && ocupa(q).some(([qx, qy]) => ocupa(yo, x, y).some(([ax, ay]) => ax === qx && ay === qy)) && !q.datos?.postura);
            if (!transitable(nv, x, y)) ilegal = `${yo.id} termina en un muro (${x},${y})`;
            if (otro && !fuera(otro)) ilegal = `${yo.id} termina encima de ${otro.id}`;
            if (accion.mover.pies > (yo.tipo === 'pj' ? 30 : (numerosDe(yo, yo._sec).vel || 30)) * 2) ilegal = `${yo.id} se mueve ${accion.mover.pies} pies`;
            ps = ps.map((q) => (q.id === yo.id ? { ...q, pos: { ...q.pos, tx: x, ty: y } } : q));
          }
          const yo2 = ps.find((p) => p.id === id);
          for (const gl of accion.golpes) {
            const obj = ps.find((p) => p.id === gl.objetivoId);
            if (!obj || fuera(obj)) continue;
            const d = distanciaT(yo2, obj)?.pies ?? 999;
            const alc = Number(gl.arma[5]) > 30 ? Number(gl.arma[6]) : Math.max(5, Number(gl.arma[4]) || 5);
            if (d > alc) ilegal = `${yo.id} ataca con ${gl.arma[0]} a ${d} pies`;
            const ca = obj.tipo === 'pj' ? 16 : Number(obj._sec.ca) || 12;
            const t = Math.floor(gen() * 20) + 1 + Number(gl.arma[1]);
            if (t >= ca) herir(obj, tirarDados(gl.arma[2]).total);
          }
          fin = finDeCombate(ps);
          if (fin) break;
        }
      }
      igual(`Batalla en ${nv.id}: sin jugadas ilegales`, ilegal, '');
      ok(`Batalla en ${nv.id}: termina (${fin || 'no'} en ${rondas} rondas)`, !!fin);
      ok(`Batalla en ${nv.id}: todos tienen posición`, ps.every(tienePosT));
    });
  });
  return { nombre: 'DM automático', total, problemas };
}
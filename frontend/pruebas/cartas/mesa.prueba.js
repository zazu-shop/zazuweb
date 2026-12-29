// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\mesa.prueba.js
// Reglas del modo mesa: distancias en casillas de 15 pies, rutas que rodean o atraviesan enemigos (con ataques
// de oportunidad), alcance de armas y conjuros, salud que ven los jugadores e iniciativa por grupos.
import { distancia, rutas, rangoPies, queLlega, salud, ordenIniciativa, alcancesDe } from '../../src/pages/cartas/mesa/reglasMesa';
import { filasNpd, NPD_GENERICOS, ICONOS } from '../../src/pages/cartas/mesa/npdGenericos';
import { separar, juntar } from '../../src/lib/mesaPesado';
import { pxDe, presupuestoGrupo, dificultad, nivelPj, filtrar, tipoDe, tamanoDe } from '../../src/pages/cartas/mesa/encuentros';
import { SRD_MONSTRUOS } from '../../src/pages/cartas/mesa/srdMonstruos';
import { tirarDados, publicoDePj } from '../../src/pages/cartas/mesa/reglasMesa';
import { ataquesDeCartas } from '../../src/pages/cartas/mesa/ModoPrueba';
import { ataquesDeTexto, numerosDe } from '../../src/pages/cartas/mesa/FocoDM';
import { PREGENERADOS, crearDesdePregenerado } from '../../src/pages/cartas/dnd/datos/pregenerados';
import { pintar, nivelVacio, sala as dibujarSala, alternarPuerta, ponerObjeto, recortar, girarZona, estampar, distanciaT, transitable, celda, ZONAS_BASE, rutasT, alcanzaT, movimientoDelTurno, velocidadEfectiva, coberturaT, claveTurno, flanqueadosT, AMBIENTES, alternarPuertaDoble, alternarVentana, moverObjeto, girarObjeto, enlazarEscalera, llegadaEscalera, escaleraBajo, recortarAlDibujo, OBJETOS } from '../../src/pages/cartas/mesa/reglasTablero';
import { newCharacter, buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { compartirCasilla, muebleQueImpide, luzDe, radioLuz, romperCelda, llevaA, puntoDeLlegada, estirar, tamanoMinimo, ZONAS_BASE_ORIG, ponerPista, pistaEn, cambiarPista, quitarPista, descubrirObjeto, objetoOculto, esPuerta as esPuertaT } from '../../src/pages/cartas/mesa/reglasTablero';
import { SPRITES_OBJ } from '../../src/pages/cartas/mesa/spritesObjetos';
import { celdasArea, areaEnAlcance, dentroDelArea } from '../../src/pages/cartas/mesa/areasMesa';
import { bloqueaPaso, puertaA, datosTrampa, esTrampa, TEMA_UI, PISABLE, trampasAlPasar, trampasAlUsar } from '../../src/pages/cartas/mesa/reglasTablero';
import { ZONAS_EXTRA } from '../../src/pages/cartas/mesa/zonasExtra';
import { CAMPANAS } from '../../src/pages/cartas/mesa/escenasCampana';
import { areaDeTexto } from '../../src/pages/cartas/mesa/FocoDM';
import { TODOS_NPD, filasNpd as filasNpd2 } from '../../src/pages/cartas/mesa/npdGenericos';
import { fichaDeFormulario } from '../../src/pages/cartas/mesa/CrearCriatura';
import { conjuroPorNombre } from '../../src/pages/cartas/mesa/FichaMonstruo';
import { spriteDe, haySprite, spriteDeFicha, PLANTILLAS, SPRITES, SPRITE_DE_OBJETO, GRANDES } from '../../src/pages/cartas/mesa/sprites';
import { casillasVisiblesT as visiblesLuz, lucesDe, OBJETOS as OBJ_T } from '../../src/pages/cartas/mesa/reglasTablero';
import { pedidoVision, calcularVision, calcularPedido, firmaNivel, leerVision, olvidarVision } from '../../src/pages/cartas/mesa/visionMesa';
import { GLIFOS, REGLAS, NOMBRE_CONJURO, NOMBRE_CONJURO_DESPUES } from '../../src/pages/cartas/comun/arte/iconosExtra';
import { idDibujo } from '../../src/pages/cartas/comun/arte/arteVectorial';
import { cuantizar, PALETAS } from '../../src/pages/cartas/comun/retro/pixelArte';
import { nuevaDuracion, avanzarDuraciones, ponerDuracion, quitarDuracion } from '../../src/pages/cartas/mesa/duraciones';
import * as SEN from '../../src/pages/cartas/mesa/senalesMesa';
import { numerarRepetidos, entranAlCombate, fueraDelCombate } from '../../src/pages/cartas/mesa/reglasMesa';
import { LIGA as LIGA_T3, religionLiga, encajaReligion, cartasLiga, prohibidoLiga as prohibidoLigaT, LIBROS as LIBROS_T } from '../../src/pages/cartas/dnd/datos/liga';
import { SPECIES as ESPECIES, SPELLS as SPELLS_T } from '../../src/pages/cartas/dnd/datos/dndData';
import { alternarReja, esPuerta, esReja, estadoPuerta, tieneLineaVision, interactuableEn } from '../../src/pages/cartas/mesa/reglasTablero';
import { reponerAlEmpezar, legendariasPendientes } from '../../src/pages/cartas/mesa/legendarias';
import { espacioPara, espaciosLibres, leerEspacios, cdConcentracion, salvarConcentracion, reponerDelDia } from '../../src/pages/cartas/mesa/conjurosNpd';
import { leerAcciones, textoAcciones, fichaGuarida, ORDEN_GUARIDA } from '../../src/pages/cartas/mesa/guarida';
import { armarReparto, porCabeza, vdDe } from '../../src/pages/cartas/mesa/reparto';
import { repartirBotin, sumarAlBaul, textoBotin } from '../../src/pages/cartas/mesa/botin';
import { textoPrueba, resultadosGrupal, leerSalvacion } from '../../src/pages/cartas/mesa/grupal';
import { descubrimientos, cdBuscar } from '../../src/pages/cartas/mesa/pasiva';
import * as Mi from '../../src/pages/cartas/mesa/misiones';
import * as Se from '../../src/pages/cartas/mesa/sesiones';
import * as EA from '../../src/pages/cartas/mesa/encuentrosAleatorios';
import { aplicarPlan, planDeCampana, limpiarPlan, resumenPlan } from '../../src/pages/cartas/mesa/estructuraCampana';
import { decorarTematica, TEMATICAS, ambienteDe } from '../../src/pages/cartas/mesa/reglasTablero';
import { modoAtaque, costeDe, ataquesPorAccionPj, ataquesPorAccionNpd, alcanceCarta } from '../../src/pages/cartas/mesa/reglasCombate';

export default function probar() {
  let total = 0; const problemas = [];
  const igual = (nombre, real, esperado) => { total++; if (JSON.stringify(real) !== JSON.stringify(esperado)) problemas.push(`${nombre}: da ${JSON.stringify(real)}, se esperaba ${JSON.stringify(esperado)}`); };
  const P = (id, lado, c, r, datos = {}) => ({ id, lado, tipo: lado === 'grupo' ? 'pj' : 'npd', pos: { c, r }, datos: { nombre: id, ...datos } });

  // Distancias: la mayor de las dos direcciones; misma casilla = cuerpo a cuerpo; la altura cuenta
  igual('Misma casilla', distancia(P('a', 'grupo', 2, 1), P('b', 'enemigo', 2, 1)), 0);
  igual('2 adelante y 1 al lado = 30', distancia(P('a', 'grupo', 0, 0), P('b', 'enemigo', 2, 1)), 30);
  igual('Volando a 40 sobre la misma casilla', distancia(P('a', 'grupo', 1, 1), P('b', 'enemigo', 1, 1, { altura: 40 })), 40);

  // Mira (retaguardia, carril 0) va al Goblin 3 (retaguardia enemiga, carril 2). Ogro y Goblin 1 en la vanguardia enemiga, carril 0.
  const sala = { franjas: 3, carriles: 3, celdas: {} };
  const mira = P('Mira', 'grupo', 0, 0);
  const todos = [mira, P('Ogro', 'enemigo', 3, 0), P('Goblin 1', 'enemigo', 3, 0), P('Goblin 3', 'enemigo', 5, 2)];
  const r1 = rutas({ desde: mira.pos, hasta: { c: 5, r: 2 }, estado: sala, participantes: todos, yo: mira, velocidad: 30 });
  igual('Sala abierta: la más corta no pasa por el Ogro', r1[0].ataques, []);
  igual('Sala abierta: 75 pies (5 casillas)', r1[0].pies, 75);
  igual('Sala abierta: necesita correr y algo más', r1[0].alcanza, 'no');
  // Pasillo de un carril: hay que atravesar al Ogro y al Goblin 1
  const pasillo = { franjas: 3, carriles: 1, celdas: {} };
  const t2 = [mira, P('Ogro', 'enemigo', 3, 0), P('Goblin 1', 'enemigo', 3, 0), P('Goblin 3', 'enemigo', 5, 0)];
  const r2 = rutas({ desde: mira.pos, hasta: { c: 5, r: 0 }, estado: pasillo, participantes: t2, yo: mira, velocidad: 30 });
  igual('Pasillo: provoca a Ogro y Goblin 1', r2[0].ataques, ['Ogro', 'Goblin 1']);
  igual('Pasillo: el teletransporte no provoca', r2.at(-1).ataques, []);
  // Si una ruta libre existe pero es más larga, aparecen las dos
  const t3 = [mira, P('Ogro', 'enemigo', 2, 0), P('Goblin 3', 'enemigo', 4, 0)];
  const r3 = rutas({ desde: mira.pos, hasta: { c: 4, r: 0 }, estado: { franjas: 3, carriles: 3, celdas: { '1,1': 'bloqueada', '2,1': 'bloqueada' } }, participantes: t3, yo: mira, velocidad: 30 });
  igual('Dos rutas: corta con ataque y otra rodeando', r3.filter((x) => !x.magia).map((x) => [x.pies, x.ataques.length]), [[60, 1], [75, 0]]);
  // Un enemigo incapacitado o que ya usó la reacción no ataca
  const t4 = [mira, P('Ogro', 'enemigo', 1, 0, { condiciones: ['aturdido'] }), P('Goblin', 'enemigo', 2, 0, { reaccion: true })];
  igual('Incapacitado o sin reacción: sin ataques', rutas({ desde: mira.pos, hasta: { c: 3, r: 0 }, estado: pasillo, participantes: t4, yo: mira, velocidad: 30 })[0].ataques, []);
  // Destrabarse
  const t5 = [P('Mira', 'grupo', 2, 0), P('Ogro', 'enemigo', 2, 0)];
  igual('Destrabarse evita el ataque al salir', rutas({ desde: { c: 2, r: 0 }, hasta: { c: 0, r: 0 }, estado: pasillo, participantes: t5, yo: t5[0], velocidad: 30, destrabarse: true })[0].ataques, []);
  igual('Sin destrabarse, el Ogro ataca', rutas({ desde: { c: 2, r: 0 }, hasta: { c: 0, r: 0 }, estado: pasillo, participantes: t5, yo: t5[0], velocidad: 30 })[0].ataques, ['Ogro']);

  // Alcance
  igual('Ballesta 80/320', rangoPies('Munición 80/320, recarga', { arma: true }), { pies: 80, largo: 320 });
  igual('Espada larga', rangoPies('Versátil (1d10)', { arma: true }), { pies: 5, largo: 0 });
  igual('Alabarda (alcance)', rangoPies('Pesada, alcance, a dos manos', { arma: true }).pies, 10);
  igual('Toque', rangoPies('Toque').pies, 5);
  igual('120 pies', rangoPies('120 pies').pies, 120);
  igual('Llega / largo / no', queLlega([{ nombre: 'Ballesta', pies: 80, largo: 320 }, { nombre: 'Daga', pies: 5, largo: 0 }], 150).map((x) => x.llega), ['largo', 'no']);
  const bardo = buildDeck({ ...newCharacter(), classId: 'bardo', level: 5, weapons: ['ballesta-ligera', 'daga'], spells: ['burla-cruel', 'curar-heridas'] });
  const al = alcancesDe(bardo.cards);
  igual('Alcances del mazo: Burla Cruel 60', al.find((x) => x.nombre === 'Burla Cruel')?.pies, 60);
  igual('Alcances del mazo: Ballesta 80/320', [al.find((x) => x.nombre === 'Ballesta Ligera')?.pies, al.find((x) => x.nombre === 'Ballesta Ligera')?.largo], [80, 320]);

  // Salud que ven los jugadores
  igual('Salud', [salud(7, 7), salud(5, 7), salud(3, 8), salud(1, 7), salud(0, 7)], ['Ileso', 'Herido', 'Malherido', 'A punto de caer', 'Caído']);

  // Grupos: «Diablillo ×10» = 10 filas, un grupo, una sola entrada de iniciativa
  const filas = filasNpd(NPD_GENERICOS.find((x) => x.id === 'diablillo'), { cantidad: 10 });
  igual('Diez diablillos, un grupo', [filas.length, new Set(filas.map((f) => f.grupo)).size, filas[9].datos.nombre], [10, 1, 'Diablillo 10']);
  const orden = ordenIniciativa([
    ...filas.map((f, i) => ({ id: `d${i}`, grupo: f.grupo, iniciativa: 13, orden: i })),
    { id: 'zazu', iniciativa: 15 }, { id: 'mira', iniciativa: 9 },
  ]);
  igual('Orden con grupo', orden.map((p) => p.id), ['zazu', 'd0', 'mira']);

  // Monstruos del SRD 5.2.1: datos completos y algunos valores revisados contra el PDF
  igual('SRD: 330 monstruos con id único', [SRD_MONSTRUOS.length, new Set(SRD_MONSTRUOS.map((x) => x.id)).size], [330, 330]);
  SRD_MONSTRUOS.forEach((x) => {
    total++;
    if (!(x.ca >= 5 && x.pg >= 1 && x.cr && ICONOS[x.i] && x.t && (x.vel || x.vuelo || x.nado))) problemas.push(`SRD ${x.n}: datos incompletos`);
    x.a.forEach((a) => { if (!/^\d+(d\d+)?([+-]\d+)?$/.test(a[2]) || !Number.isFinite(a[1])) problemas.push(`SRD ${x.n}: ataque ${a[0]} raro (${a[2]})`); });
  });
  const srd = (n) => SRD_MONSTRUOS.find((x) => x.n === n);
  igual('SRD Ogre', [srd('Ogre').ca, srd('Ogre').pg, srd('Ogre').a[0].slice(0, 3)], [11, 68, ['Greatclub', 6, '2d8+4']]);
  igual('SRD Goblin Warrior', [srd('Goblin Warrior').ca, srd('Goblin Warrior').pg, srd('Goblin Warrior').cr], [15, 10, '1/4']);
  igual('SRD Adult Red Dragon', [srd('Adult Red Dragon').ca, srd('Adult Red Dragon').pg, srd('Adult Red Dragon').vuelo], [19, 256, 80]);
  igual('SRD Druid: Vine Staff con veneno extra', srd('Druid').a[0][7], '1d4 veneno');
  // Dados
  const tiros = Array.from({ length: 300 }, () => tirarDados('2d8+4').total);
  igual('2d8+4 entre 6 y 20', [Math.min(...tiros) >= 6, Math.max(...tiros) <= 20], [true, true]);
  const crit = Array.from({ length: 300 }, () => tirarDados('1d6+2', true).total);
  igual('Crítico 1d6+2 entre 4 y 14', [Math.min(...crit) >= 4, Math.max(...crit) <= 14, Math.max(...crit) > 8], [true, true, true]);
  igual('Daño fijo', tirarDados('1').total, 1);

  // Mapa táctico: salas con muro alrededor, puertas, objetos, zonas guardadas y distancias por casillas de 5 pies
  let nv = dibujarSala(nivelVacio('Planta', 20, 12), 0, 0, 12, 7); // interior 10×5
  igual('Sala: muro en el borde y suelo dentro', [celda(nv, 0, 0), celda(nv, 11, 6), celda(nv, 1, 1), celda(nv, 10, 5)], ['#', '#', '.', '.']);
  nv = dibujarSala(nv, 11, 0, 6, 7); // sala pegada: comparte el muro de la columna 11
  igual('Salas pegadas comparten muro', celda(nv, 11, 3), '#');
  nv = alternarPuerta(nv, 11, 3);
  igual('Puerta abierta se cruza', [celda(nv, 11, 3), transitable(nv, 11, 3)], ['d', true]);
  nv = alternarPuerta(nv, 11, 3);
  igual('Puerta cerrada no', transitable(nv, 11, 3), false);
  nv = ponerObjeto(nv, 'ropero', 2, 2);
  nv = ponerObjeto(nv, 'mesa', 4, 2);
  igual('Ropero bloquea, mesa no', [transitable(nv, 2, 2), transitable(nv, 4, 2), transitable(nv, 5, 2)], [false, true, true]);
  const z = recortar(nv, 0, 0, 12, 7);
  igual('Zona recortada con sus objetos', [z.w, z.h, z.obj.length], [12, 7, 2]);
  const g = girarZona(z);
  igual('Zona girada 90°', [g.w, g.h, g.filas[0][6], g.obj.find((o) => o.k === 'mesa').w], [7, 12, '#', 1]);
  const otro = estampar(nivelVacio('B', 20, 20), g, 3, 3);
  igual('Estampar copia casillas y objetos', [celda(otro, 3, 3), otro.obj.length], ['#', 2]);
  igual('Zonas base válidas', ZONAS_BASE.every((x) => x.datos.filas.every((f) => f.length === x.datos.w) && x.datos.filas.length === x.datos.h), true);
  const ficha = (id, tx, ty, sub = 'Mediano', tn = 'n1') => ({ id, datos: { sub }, pos: { tx, ty, tn } });
  igual('Distancia 3 casillas = 15 pies', distanciaT(ficha('a', 0, 0), ficha('b', 3, 1)).pies, 15);
  igual('Adyacente = 0 casillas de separación… 5 pies', distanciaT(ficha('a', 0, 0), ficha('b', 1, 1)).pies, 5);
  igual('Ogro grande (2×2) junto a ti: 5 pies', distanciaT(ficha('a', 0, 0), ficha('o', 1, 0, 'Grande · gigante')).pies, 5);
  igual('Otro nivel', distanciaT(ficha('a', 0, 0), ficha('b', 0, 0, 'Mediano', 'n2')).otroNivel, true);

  // Reglas en el mapa: rutas con muros y puertas, terreno difícil, ataques de oportunidad, movimiento, cobertura
  let m = dibujarSala(nivelVacio('M', 20, 9), 0, 0, 9, 9); // interior 1..7
  m = dibujarSala(m, 8, 0, 9, 9); // sala derecha, muro común en x=8
  m = alternarPuerta(m, 8, 7); // puerta abierta abajo del muro común
  const pj = (id, tx, ty, extra = {}) => ({ id, lado: 'grupo', tipo: 'pj', datos: { nombre: id, sub: 'Mediano', condiciones: [], ...extra }, pos: { tx, ty, tn: m.id } });
  const en = (id, tx, ty, extra = {}) => ({ ...pj(id, tx, ty, extra), lado: 'enemigo', tipo: 'npd' });
  const ruta1 = rutasT({ nv: m, p: pj('a', 4, 1), hasta: { x: 12, y: 1 }, participantes: [] });
  igual('Ruta rodea el muro por la puerta', [ruta1[0].pies, ruta1[0].camino.some(([x, y]) => x === 8 && y === 7)], [70, true]);
  igual('Puerta cerrada: no hay paso', rutasT({ nv: alternarPuerta(m, 8, 7), p: pj('a', 4, 1), hasta: { x: 12, y: 1 }, participantes: [] }).length, 0);
  const md = pintar(m, [[2, 1], [3, 1]], 'x');
  igual('Terreno difícil cuesta el doble', rutasT({ nv: md, p: pj('a', 1, 1), hasta: { x: 3, y: 1 }, participantes: [] })[0].pies, 15);
  igual('Volando ignora el terreno difícil', rutasT({ nv: md, p: pj('a', 1, 1, { vuelo: 30 }), hasta: { x: 3, y: 1 }, participantes: [], volando: true })[0].pies, 10);
  const gob = en('Goblin', 3, 3);
  const ruta2 = rutasT({ nv: m, p: pj('a', 2, 3), hasta: { x: 2, y: 6 }, participantes: [gob] });
  igual('Alejarse del goblin provoca AdO', ruta2[0].ataques, ['Goblin']);
  igual('Destrabarse evita el AdO', rutasT({ nv: m, p: pj('a', 2, 3), hasta: { x: 2, y: 6 }, participantes: [gob], destrabarse: true })[0].ataques, []);
  igual('Si ya usó su reacción no ataca', rutasT({ nv: m, p: pj('a', 2, 3), hasta: { x: 2, y: 6 }, participantes: [en('Goblin', 3, 3, { reaccion: true })] })[0].ataques, []);
  igual('Pasar junto al goblin sin salir de su alcance no provoca', rutasT({ nv: m, p: pj('a', 2, 3), hasta: { x: 2, y: 4 }, participantes: [gob] })[0].ataques, []);
  const ogro = en('Ogro', 4, 4, { sub: 'Grande · gigante', alcance: 10 });
  igual('Ogro con alcance 10: AdO al salir a 10 pies', rutasT({ nv: m, p: pj('a', 2, 3), hasta: { x: 1, y: 1 }, participantes: [ogro] })[0].ataques, ['Ogro']);
  igual('No se atraviesa a un enemigo', rutasT({ nv: m, p: pj('a', 3, 2), hasta: { x: 3, y: 3 }, participantes: [gob] }).length, 0);
  const est = { ronda: 2, turno: 'a' };
  const mov = { ...pj('a', 1, 1), pos: { ...pj('a', 1, 1).pos, mk: claveTurno(est), mu: 20 } };
  igual('Movimiento usado este turno', movimientoDelTurno(mov, est), { usado: 20, corrio: false });
  igual('Nuevo turno: se reinicia', movimientoDelTurno(mov, { ronda: 3, turno: 'a' }).usado, 0);
  igual('Alcanza: 10 más con 30 y 20 usados', alcanzaT(10, { velocidad: 30, usado: 20 }), 'si');
  igual('Alcanza: 20 más necesita correr', alcanzaT(20, { velocidad: 30, usado: 20 }), 'corriendo');
  igual('Alcanza: 50 más no llega', alcanzaT(50, { velocidad: 30, usado: 20 }), 'no');
  igual('Ya corrió: tope 60', alcanzaT(35, { velocidad: 30, usado: 20, corrio: true }), 'si');
  igual('Agarrado: velocidad 0', velocidadEfectiva(pj('a', 1, 1, { condiciones: ['agarrado'] }), 30).pies, 0);
  igual('Derribado se arrastra (doble)', rutasT({ nv: m, p: pj('a', 1, 1, { condiciones: ['derribado'] }), hasta: { x: 3, y: 1 }, participantes: [] })[0].pies, 20);
  let mc = ponerObjeto(m, 'barril', 3, 1);
  igual('Barril en medio: media cobertura', coberturaT(mc, pj('a', 1, 1), en('b', 5, 1), []).nivel, 'media');
  mc = ponerObjeto(mc, 'ropero', 4, 1);
  igual('Ropero: tres cuartos', coberturaT(mc, pj('a', 1, 1), en('b', 5, 1), []).ca, 5);
  igual('Muro en medio: cobertura total', coberturaT(m, pj('a', 4, 3), en('b', 12, 3), []).nivel, 'total');
  igual('Criatura en medio: media', coberturaT(m, pj('a', 1, 5), en('b', 5, 5), [pj('c', 3, 5)]).por, 'c');
  igual('Sin nada en medio: sin cobertura', coberturaT(m, pj('a', 1, 5), en('b', 5, 5), []), null);

  // Entrega 3: puertas dobles, ventanas, muebles, escaleras enlazadas, plantillas amuebladas
  let e3 = dibujarSala(nivelVacio('E', 12, 8), 0, 0, 10, 6);
  e3 = alternarPuertaDoble(e3, 4, 0);
  igual('Puerta doble: dos hojas en el muro de arriba', [celda(e3, 4, 0), celda(e3, 5, 0), celda(e3, 3, 0)], ['d', 'd', '#']);
  e3 = alternarPuertaDoble(alternarPuertaDoble(e3, 5, 0), 5, 0);
  igual('Puerta doble cambia junta (con llave)', [celda(e3, 4, 0), celda(e3, 5, 0)], ['L', 'L']);
  const e3v = alternarPuertaDoble(e3, 0, 2);
  igual('Puerta doble en muro vertical', [celda(e3v, 0, 2), celda(e3v, 0, 3)], ['d', 'd']);
  e3 = alternarVentana(e3, 9, 2);
  igual('Ventana: no se cruza', [celda(e3, 9, 2), transitable(e3, 9, 2)], ['w', false]);
  e3 = ponerObjeto(e3, 'alfombra', 2, 1);
  e3 = ponerObjeto(e3, 'mesa', 2, 2);
  igual('La mesa sobre la alfombra no la quita', e3.obj.map((o) => o.k).sort(), ['alfombra', 'mesa']);
  const mesaId = e3.obj.find((o) => o.k === 'mesa').id;
  igual('Mover mueble', moverObjeto(e3, mesaId, 5, 3).obj.find((o) => o.id === mesaId).x, 5);
  igual('No se sale del mapa', moverObjeto(e3, mesaId, 11, 3), e3);
  const e3c = ponerObjeto(e3, 'ropero', 6, 3);
  igual('No se monta sobre otro mueble', moverObjeto(e3c, mesaId, 5, 3), e3c);
  igual('Girar mueble', [girarObjeto(e3, mesaId).obj.find((o) => o.id === mesaId).w, girarObjeto(e3, mesaId).obj.find((o) => o.id === mesaId).h], [1, 2]);
  const fueraV = { id: 'a', datos: { sub: 'Mediano' }, pos: { tx: 11, ty: 2, tn: e3.id } };
  const dentroV = { id: 'b', datos: { sub: 'Mediano' }, pos: { tx: 7, ty: 2, tn: e3.id } };
  igual('Ventana da tres cuartos de cobertura', coberturaT(pintar(e3, [[10, 2], [11, 2]], '.'), fueraV, dentroV, [])?.nivel, 'tres');
  let arriba = ponerObjeto(e3, 'escalera', 7, 1);
  const esc = arriba.obj.find((o) => o.k === 'escalera');
  const sotano = nivelVacio('Sótano', 12, 8);
  let t = enlazarEscalera({ niveles: [arriba, sotano] }, arriba.id, esc.id, sotano.id);
  const vuelta = t.niveles[1].obj.find((o) => o.k === 'escalera');
  igual('Enlazar crea la escalera de vuelta con suelo', [vuelta?.a, vuelta?.x, vuelta?.y, celda(t.niveles[1], 7, 1)], [arriba.id, 7, 1, '.']);
  const quien = { id: 'q', datos: { sub: 'Mediano' }, pos: { tx: 7, ty: 2, tn: arriba.id } };
  igual('Ficha sobre la escalera', escaleraBajo(t.niveles[0], quien)?.k, 'escalera');
  igual('Llega a la escalera de vuelta', llegadaEscalera(t, arriba.id, t.niveles[0].obj.find((o) => o.k === 'escalera')), { tn: sotano.id, tx: 7, ty: 1 });
  t = enlazarEscalera(t, arriba.id, esc.id, sotano.id);
  igual('Enlazar de nuevo no duplica', t.niveles[1].obj.filter((o) => o.k === 'escalera').length, 1);
  const grande = estampar(nivelVacio('G', 40, 30), ZONAS_BASE.find((z) => z.tipo === 'taberna').datos, 10, 8);
  const rec = recortarAlDibujo(grande);
  igual('Ajustar al dibujo deja una casilla de margen', [rec.dx, rec.dy, rec.nv.w, rec.nv.h, celda(rec.nv, 1, 1)], [9, 7, 18, 14, '#']);
  igual('Plantillas amuebladas', ZONAS_BASE.filter((z) => z.datos.obj.length >= 5).length >= 7, true);
  igual('Plantillas: todos los objetos existen y caben', ZONAS_BASE.every((z) => z.datos.obj.every((o) => OBJETOS[o.k] && o.x + o.w <= z.datos.w && o.y + o.h <= z.datos.h)), true);
  igual('Taberna con escalera, puerta doble y ventanas', (() => { const d = ZONAS_BASE.find((z) => z.tipo === 'taberna').datos; return [d.obj.some((o) => o.k === 'escalera'), d.filas.join('').split('d').length - 1, d.filas.join('').includes('w')]; })(), [true, 2, true]);

  // Entrega 4: flanqueo en el mapa, ambientes, personajes de prueba
  const fl = (id, lado, tx, ty) => ({ id, lado, datos: { nombre: id, sub: 'Mediano', condiciones: [] }, pos: { tx, ty, tn: 'n' } });
  igual('Flanqueo: enemigos a ambos lados', [...flanqueadosT([fl('t', 'enemigo', 5, 5), fl('a', 'grupo', 4, 5), fl('b', 'grupo', 6, 5)])], ['t']);
  igual('Flanqueo en diagonal', [...flanqueadosT([fl('t', 'enemigo', 5, 5), fl('a', 'grupo', 4, 4), fl('b', 'grupo', 6, 6)])], ['t']);
  igual('Sin flanqueo si están del mismo lado', [...flanqueadosT([fl('t', 'enemigo', 5, 5), fl('a', 'grupo', 4, 4), fl('b', 'grupo', 4, 6)])], []);
  igual('Plantillas con ambiente válido', ZONAS_BASE.every((z) => AMBIENTES[z.datos.ambiente]), true);
  igual('Estampar en un nivel vacío toma el ambiente', estampar(nivelVacio('V', 20, 20), ZONAS_BASE.find((z) => z.tipo === 'taberna').datos, 1, 1).ambiente, 'taberna');
  igual('Ataque de texto: Cimitarra', ataquesDeTexto('Cimitarra +3 · 1d6+1'), [['Cimitarra', 3, '1d6+1', '', 5, 0, 0, '']]);
  igual('Ataque de texto: Maza ×2', ataquesDeTexto('Maza +4 · 1d6+2 (×2)')[0].slice(0, 4), ['Maza', 4, '1d6+2', '(×2)']);
  igual('Ataque de texto: Rayo arcano a distancia', ataquesDeTexto('Rayo arcano +4 · 1d10')[0][5], 80);
  igual('Todos los genéricos tienen ataque con un clic', NPD_GENERICOS.every((g) => ataquesDeTexto(g.atq).length === 1), true);
  igual('Números de un NPD salen de su secreto', numerosDe({ tipo: 'npd', datos: {} }, { pg: 6, pgMax: 11, ca: 12, vel: 30, atq: 'Cimitarra +3 · 1d6+1' }).pg, 6);
  for (const pg of PREGENERADOS) {
    const ch = crearDesdePregenerado(pg, { nivel: 3 });
    const { d, cards } = buildDeck(ch);
    const ats = ataquesDeCartas(cards, publicoDePj(ch, d, cards).alcances);
    igual(`Prueba ${pg.id}: ataques con bono y daño`, ats.length > 0 && ats.every((a) => Number.isFinite(a[1]) && /^\d+d\d+([+-]\d+)?$|^\d+$/.test(a[2])), true);
    igual(`Prueba ${pg.id}: PG y CA`, d.hp > 0 && d.ac >= 10, true);
  }

  // Diagonales según la regla del mundo: 3 diagonales = 15 (libre), 20 (alterna), 30 (doble)
  const abierto = { ...nivelVacio('D', 8, 8), id: 'D', filas: Array.from({ length: 8 }, () => '........'), obj: [] };
  const yoD = { id: 'yo', lado: 'grupo', pos: { tn: 'D', tx: 0, ty: 0 }, datos: {} };
  for (const [regla, pies] of [['normal', 15], ['alterno', 20], ['doble', 30]]) {
    igual(`Diagonales ${regla}`, rutasT({ nv: { ...abierto, diagonales: regla }, p: yoD, hasta: { x: 3, y: 3 }, participantes: [yoD] })[0]?.pies, pies);
  }
  // Compartir casilla de un mueble: si el otro está encima, llego al suelo; con alguien al lado, me subo
  const conMesa = ponerObjeto(abierto, 'mesa', 2, 2);
  const vecino = (postura) => ({ id: 'o', lado: 'grupo', pos: { tn: 'D', tx: 2, ty: 2 }, datos: { postura } });
  igual('Compartir: el otro encima → suelo', compartirCasilla(conMesa, yoD, 2, 2, [yoD, vecino('encima')]), '');
  igual('Compartir: el otro al lado → encima', compartirCasilla(conMesa, yoD, 2, 2, [yoD, vecino('')]), 'encima');
  igual('Sin mueble no se comparte', compartirCasilla(abierto, yoD, 2, 2, [yoD, vecino('')]), null);
  // Muebles sólidos: se saltan, pero un jugador no se queda en su casilla sin subirse
  igual('La barra impide quedarse', muebleQueImpide(ponerObjeto(abierto, 'bar', 4, 1), 4, 2)?.nombre, 'Barra');
  igual('Un barril impide quedarse y no se sube', muebleQueImpide(ponerObjeto(abierto, 'barril', 1, 5), 1, 5)?.encima, false);
  igual('Las cajas impiden quedarse', !!muebleQueImpide(ponerObjeto(abierto, 'cajas', 6, 6), 6, 6), true);
  igual('Un arbusto se pisa', muebleQueImpide(ponerObjeto(abierto, 'arbusto', 6, 6), 6, 6), null);
  igual('Escombros se pisan', muebleQueImpide(ponerObjeto(abierto, 'escombros', 5, 5), 5, 5), null);
  igual('El suelo libre no impide', muebleQueImpide(abierto, 3, 3), null);
  // Luz por hora: exteriores de noche a 4 casillas; interiores no cambian
  igual('Plaza de noche', luzDe({ ambiente: 'ciudad' }, 'Noche'), 'noche');
  igual('Taberna de noche: penumbra', luzDe({ ambiente: 'taberna' }, 'Noche'), 'penumbra');
  igual('Taberna de día', luzDe({ ambiente: 'taberna' }, 'Mañana'), 'dia');
  igual('Cripta siempre oscura', luzDe({ ambiente: 'cripta' }, 'Mediodía'), 'noche');
  igual('Luz fijada a mano manda', luzDe({ ambiente: 'ciudad', oscuro: false }, 'Noche'), 'dia');
  igual('Anochecer: 12 casillas', radioLuz(luzDe({ ambiente: 'bosque' }, 'Anochecer')), 12);
  // Ventaja y desventaja de un ataque
  const obj = (extra = {}) => ({ pies: 5, conds: [], pegado: false, flanqueado: false, espalda: false, cob: null, ...extra });
  const melee = { pies: 5, largo: 0, distancia: false };
  const arco = { pies: 80, largo: 320, distancia: true };
  igual('Flanqueo da ventaja cuerpo a cuerpo', modoAtaque(obj({ flanqueado: true }), melee).modo, 'ventaja');
  igual('Disparar con enemigo pegado: desventaja', modoAtaque(obj({ pegado: true }), arco).modo, 'desventaja');
  igual('Derribado a distancia: desventaja', modoAtaque(obj({ pies: 30, conds: ['derribado'] }), arco).modo, 'desventaja');
  igual('Derribado cuerpo a cuerpo: ventaja', modoAtaque(obj({ conds: ['derribado'] }), melee).modo, 'ventaja');
  igual('Ventaja y desventaja se anulan', modoAtaque(obj({ pegado: true, conds: ['cegado'] }), arco).modo, 'normal');
  igual('Alcance largo', modoAtaque(obj({ pies: 120 }), arco).llega, 'largo');
  igual('No llega', modoAtaque(obj({ pies: 400 }), arco).llega, 'no');
  igual('Cobertura no da desventaja', modoAtaque(obj({ cob: { ca: 2, texto: 'media cobertura' } }), melee).modo, 'normal');
  igual('Coste: acción adicional', costeDe({ cost: 'BA' }), 'b');
  igual('Coste: reacción', costeDe({ cost: '1R' }), 'r');
  igual('Coste: pasiva', costeDe({ cost: 'Pasiva' }), null);
  igual('Ataque Extra = 2 ataques', ataquesPorAccionPj([{ name: 'Ataque Extra' }]), 2);
  igual('Multiataque = 2 ataques', ataquesPorAccionNpd({ atq: 'Garra +5 · 1d6+3 (multiataque)' }), 2);
  igual('Maza ×3 = 3 ataques', ataquesPorAccionNpd({ atq: 'Maza +4 · 1d6+2 (×3)' }), 3);
  igual('Jabalina es a distancia', alcanceCarta({ kind: 'weapon', rango: '30/120 pies' }).distancia, true);
  // Áreas de conjuros (casillas de 5 pies en el tablero táctico)
  const campo = pintar(nivelVacio('Campo', 30, 30), (() => { const l = []; for (let y = 1; y < 29; y++) for (let x = 1; x < 29; x++) l.push([x, y]); return l; })(), '.');
  const o5 = { x: 10, y: 10, s: 1 };
  const bola = celdasArea(campo, { forma: 'esfera', pies: 20, casillas: 4 }, o5, { x: 15, y: 15 });
  igual('Bola de 20 pies: 8×8 casillas como máximo', bola.length <= 81 && bola.length >= 49, true);
  igual('Bola: el centro está dentro', bola.includes('15,15'), true);
  igual('Bola: 5 casillas fuera no', bola.includes('21,15'), false);
  const cono = celdasArea(campo, { forma: 'cono', pies: 15, casillas: 3 }, o5, { x: 15, y: 10 });
  igual('Cono de 15 pies llega a 3 casillas', cono.includes('13,10') && !cono.includes('14,10'), true);
  igual('Cono no incluye a quien lo lanza', cono.includes('10,10'), false);
  igual('Cono se abre (casilla lateral)', cono.includes('13,11'), true);
  const linea = celdasArea(campo, { forma: 'linea', pies: 50, casillas: 10 }, o5, { x: 25, y: 10 });
  igual('Línea de 50 pies = 10 casillas', linea.length, 10);
  igual('Cubo de 20 pies = 16 casillas', celdasArea(campo, { forma: 'cubo', pies: 20, casillas: 4 }, o5, { x: 15, y: 15 }).length, 16);
  igual('Área a 150 pies llega a 25 casillas', areaEnAlcance({ forma: 'esfera', pies: 20, casillas: 4, alcance: { tipo: 'distancia', pies: 150, casillas: 30 } }, o5, { x: 25, y: 10 }), true);
  igual('Área a 60 pies no llega a 20 casillas', areaEnAlcance({ forma: 'esfera', pies: 20, casillas: 4, alcance: { tipo: 'distancia', pies: 60, casillas: 12 } }, o5, { x: 28, y: 10 }), false);
  const enArea = dentroDelArea([{ id: 'a', pos: { tn: campo.id, tx: 15, ty: 15 } }, { id: 'b', pos: { tn: campo.id, tx: 2, ty: 2 } }], campo.id, bola);
  igual('Dentro del área solo quien está', enArea.map((p) => p.id), ['a']);
  // Puertas secretas y ventanas rotas
  igual('Puerta secreta cerrada bloquea', bloqueaPaso({ k: 'puertasecreta' }), true);
  igual('Puerta secreta abierta deja pasar', bloqueaPaso({ k: 'puertasecreta', abierta: true }), false);
  igual('Trampa no bloquea', bloqueaPaso({ k: 'trampa' }), false);
  const conVentana = pintar(campo, [[5, 5]], 'w');
  igual('Romper ventana deja suelo', celda(puertaA(conVentana, 5, 5, '.'), 5, 5), '.');
  // Agua y barcos
  const lago = pintar(m, [[2, 1], [3, 1]], '~');
  igual('Nadar sin velocidad de nado cuesta el doble (rodea por tierra lo que puede)', rutasT({ nv: lago, p: pj('a', 1, 1), hasta: { x: 3, y: 1 }, participantes: [] })[0].pies, 15);
  igual('Con velocidad de nado cuesta normal', rutasT({ nv: lago, p: pj('a', 1, 1, { nado: 30 }), hasta: { x: 3, y: 1 }, participantes: [] })[0].pies, 10);
  igual('Cubierta de tablones se camina', rutasT({ nv: pintar(m, [[2, 1], [3, 1]], '='), p: pj('a', 1, 1), hasta: { x: 3, y: 1 }, participantes: [] })[0].pies, 10);
  igual('La borda cuesta el doble', rutasT({ nv: pintar(m, [[2, 1]], 'b'), p: pj('a', 1, 1), hasta: { x: 2, y: 1 }, participantes: [] })[0].pies, 10);
  // Giro de objetos en 4 direcciones
  let conBote = ponerObjeto(pintar(nivelVacio('Mar', 12, 12), (() => { const l = []; for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) l.push([x, y]); return l; })(), '~'), 'bote', 5, 4);
  const idBote = conBote.obj[0].id;
  const giros = [];
  for (let i = 0; i < 4; i++) { conBote = girarObjeto(conBote, idBote); const b = conBote.obj[0]; giros.push(`${b.rot}:${b.w}x${b.h}`); }
  igual('El bote gira 90° cada vez y vuelve al inicio', giros, ['90:3x1', '180:1x3', '270:3x1', '0:1x3']);
  igual('Ponerlo girado 90° lo deja de lado', (() => { const o = ponerObjeto(nivelVacio('Mar', 8, 8), 'canon', 2, 2, 90).obj[0]; return [o.w, o.h, o.rot]; })(), [2, 1, 90]);
  // Trampas con datos de su tipo
  igual('Dardos: salvación de CON por defecto', datosTrampa({ k: 'dardos' }).salv, 'CON');
  igual('Lo que pone el DM manda sobre el tipo', datosTrampa({ k: 'foso', cd: 18 }).cd, 18);
  igual('La runa es una trampa', esTrampa({ k: 'runa' }), true);
  igual('Todos los ambientes tienen tema de interfaz', Object.keys(AMBIENTES).filter((k) => !TEMA_UI[k]), []);
  // Lugares listos: tamaño, filas y objetos dentro del mapa
  ZONAS_EXTRA.forEach((z) => {
    const d = z.datos;
    igual(`Lugar «${z.nombre}»: filas del ancho justo`, d.filas.length === d.h && d.filas.every((f) => f.length === d.w), true);
    igual(`Lugar «${z.nombre}»: objetos dentro`, d.obj.every((o) => o.x >= 0 && o.y >= 0 && o.x + o.w <= d.w && o.y + o.h <= d.h), true);
    igual(`Lugar «${z.nombre}»: tiene objetos`, d.obj.length > 3, true);
  });
  // Campañas: varias escenas, niveles completos y escaleras que llevan a un nivel de la misma escena
  CAMPANAS.forEach((c) => {
    igual(`Campaña «${c.titulo}»: tiene más de una escena (o es un oneshot)`, c.escenas.length >= 2 || !!c.oneshot, true);
    c.escenas.forEach((e) => {
      const ids = new Set(e.niveles.filter(Boolean).map((l) => l.id));
      igual(`Escena «${e.nombre}»: niveles completos`, e.niveles.every(Boolean) && e.niveles.length > 0, true);
      const rotas = e.niveles.filter(Boolean).flatMap((l) => l.obj.filter((o) => o.a && !ids.has(o.a)).map((o) => `${l.id}→${o.a}`));
      igual(`Escena «${e.nombre}»: escaleras enlazadas`, rotas, []);
      (e.npcs || []).forEach((n) => igual(`Escena «${e.nombre}»: ${n.nombre} está en un nivel de la escena`, !n.nivel || ids.has(n.nivel), true));
    });
  });
  igual('Hay una campaña marítima con 4 escenas', CAMPANAS.find((c) => c.id === 'camp-kraken')?.escenas.length, 4);
  // Ataque en área del DM leído del texto del monstruo
  igual('Aliento de fuego en cono', (() => { const a = areaDeTexto('Aliento de fuego: cono de 15 pies, salvación DES CD 13, 4d6 fuego'); return [a.forma, a.pies, a.car, a.cd, a.dano, a.nombre]; })(), ['cono', 15, 'DES', 13, '4d6', 'Aliento']);
  // Revisión de todos los lugares: puertas y ventanas en un muro, objetos sobre el suelo, zonas con entrada
  const lugares = [...ZONAS_BASE, ...ZONAS_EXTRA].map((z) => [`lugar «${z.nombre}»`, z.datos]);
  CAMPANAS.forEach((c) => c.escenas.forEach((e) => e.niveles.filter(Boolean).forEach((l) => lugares.push([`«${e.nombre} / ${l.nombre}»`, l]))));
  const MUROS = new Set(['#', 'w', 'd', 'D', 'L']);
  lugares.forEach(([nombre, nv]) => {
    const g = (x, y) => (y >= 0 && y < nv.h && x >= 0 && x < nv.w ? nv.filas[y][x] : ' ');
    const pis = (c) => PISABLE.has(c) && c !== 'd';
    const malas = []; const tapadas = [];
    for (let y = 0; y < nv.h; y++) for (let x = 0; x < nv.w; x++) {
      const c = g(x, y);
      if (c === ' ' || !'dDLw'.includes(c)) continue;
      const [I, R, U, D] = [g(x - 1, y), g(x + 1, y), g(x, y - 1), g(x, y + 1)];
      const abierto = (a, b) => (pis(a) || a === ' ' || a === 'd') && (pis(b) || b === ' ' || b === 'd') && (pis(a) || pis(b));
      if (!((MUROS.has(I) && MUROS.has(R) && abierto(U, D)) || (MUROS.has(U) && MUROS.has(D) && abierto(I, R)))) malas.push(`${c}(${x},${y})`);
    }
    (nv.obj || []).forEach((o) => {
      for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) { const c = g(o.x + i, o.y + j); if (c === '#' || (c !== ' ' && 'dDLw'.includes(c))) tapadas.push(`${o.k}(${o.x},${o.y})`); }
    });
    igual(`${nombre}: puertas y ventanas en un muro`, malas, []);
    igual(`${nombre}: ningún objeto encima de un muro o una puerta`, [...new Set(tapadas)], []);
  });
  // Bestiario SRD completo
  const mago = SRD_MONSTRUOS.find((m) => m.n === 'Mage');
  igual('Mage: seis características con salvaciones', Object.keys(mago.car).length, 6);
  igual('Mage: lanza Bola de Fuego de las cartas', conjuroPorNombre(mago.acc.find((a) => a.k === 'conjuros').l.find(([f]) => f === '2/Day')[1][0])?.id, 'bola-fuego');
  const rojo = SRD_MONSTRUOS.find((m) => m.n === 'Adult Red Dragon').acc.find((a) => a.n === 'Fire Breath');
  igual('Aliento del dragón rojo adulto: salvación de DES CD 21, cono de 60 pies, 17d6 fuego, mitad', [rojo.k, rojo.rec, rojo.s.car, rojo.s.cd, rojo.s.forma, rojo.s.pies, rojo.s.d[0][0], rojo.s.mitad], ['salv', '5-6', 'DES', 21, 'cono', 60, '17d6', true]);
  igual('Todos los monstruos tienen acciones, rasgos o reacciones', SRD_MONSTRUOS.filter((m) => !m.acc?.length && !m.rasgos?.length && !m.reac?.length).map((m) => m.n), []);
  igual('Ataques del SRD con bono y daño', SRD_MONSTRUOS.flatMap((m) => (m.acc || []).filter((a) => a.k === 'ataque' && ((!a.d?.length && !/condition/i.test(a.t)) || !(a.at[1] >= 0))).map((a) => `${m.n}: ${a.n}`)), []);
  // Pueblo, templo y animales: números y ficha
  igual('Hay aldeanos, niños, monjas y animales', ['aldeano', 'nino', 'monja', 'monje-guerrero', 'pila-huesos', 'gato', 'vaca', 'lobo', 'oso-pardo'].filter((id) => !TODOS_NPD.some((x) => x.id === id)), []);
  igual('Los animales del SRD guardan su ficha por id', filasNpd2(TODOS_NPD.find((x) => x.id === 'gato'))[0].secreto.srd, 'srd-cat');
  igual('Las variantes propias llevan la ficha entera', !!filasNpd2(TODOS_NPD.find((x) => x.id === 'vaca'))[0].secreto.bloque?.car, true);
  igual('Cada NPD con su srd existe en el bestiario', TODOS_NPD.filter((x) => x.srd && !SRD_MONSTRUOS.some((m) => m.id === x.srd)).map((x) => x.id), []);
  // Criatura creada por el DM
  const creada = fichaDeFormulario({ n: 'Jefa pirata', uso: 'combate', tam: 'Mediano', tipo: 'humanoide', cr: '5', ca: 16, pg: 90, vel: 30, vuelo: 0, nado: 30, trepar: 0, i: 'guerrero',
    car: { FUE: 16, DES: 18, CON: 14, INT: 12, SAB: 12, CAR: 16 }, salv: ['DES'], hab: '', sent: '', idi: 'Común', res: '', inm: '', vul: '', rasgos: [{ n: 'Lobo de mar', texto: 'No cae al agua' }],
    acc: [{ tipo: 'cuerpo', n: 'Sable', bono: 7, alcance: 5, rango: 0, largo: 0, dano: '1d8+4', td: 'cortante' }, { tipo: 'salv', n: 'Grito de abordaje', car: 'SAB', cd: 14, forma: 'aura', pies: 30, dano: '', td: 'psíquico', texto: 'queda Asustado' }],
    multi: 'Hace tres ataques con el sable.', conj: { cd: 13, atq: 5, car: 'CAR', lista: [{ f: '1/Day', id: 'paso-brumoso' }] }, adic: [], reac: [{ n: 'Parada', texto: '+3 a la CA' }], leg: [], legUsos: 3, rol: { personalidad: 'Fanfarrona', quiere: 'El mapa', secreto: '' } });
  igual('Criatura creada: salvación de DES con competencia (+4+3)', creada.car.DES, [18, 7]);
  igual('Criatura creada: acciones en orden', creada.acc.map((a) => a.k), ['multi', 'ataque', 'salv', 'conjuros']);
  igual('Criatura creada: notas de rol', creada.nota, 'Personalidad: Fanfarrona · Quiere: El mapa');
  // Trampas con activador
  const pas = { ...nivelVacio('T', 10, 5), obj: [{ id: 't1', k: 'cuerda', x: 3, y: 0, w: 1, h: 3, rot: 90 }, { id: 't2', k: 'runa', x: 7, y: 2, w: 1, h: 1 }, { id: 't3', k: 'trampa', x: 1, y: 4, w: 1, h: 1, activador: 'abrir' }] };
  igual('Cruzar la cuerda la activa', trampasAlPasar(pas, [[3, 1]]).map((o) => o.id), ['t1']);
  igual('La runa explota al pisarla, no al pasar al lado', trampasAlPasar(pas, [[6, 2]]).map((o) => o.id), []);
  igual('Abrir junto a la trampa la activa', trampasAlUsar(pas, 2, 4, 'abrir').map((o) => o.id), ['t3']);
  // Pixel art: cada criatura tiene un sprite que se puede dibujar
  igual('Todas las plantillas miden 16×16', Object.entries(PLANTILLAS).filter(([, f]) => f.length !== 16 || f.some((r) => r.length !== 16)).map(([k]) => k), []);
  igual('Cada monstruo del SRD y cada NPD tiene sprite', [...SRD_MONSTRUOS, ...TODOS_NPD].filter((m) => !haySprite(spriteDe(m))).map((m) => m.n), []);
  igual('Dragón rojo adulto: plantilla de dragón roja', spriteDe(SRD_MONSTRUOS.find((m) => m.n === 'Adult Red Dragon')).startsWith('dragon:') && spriteDe(SRD_MONSTRUOS.find((m) => m.n === 'Adult Red Dragon')).includes('#c0392b'), true);
  igual('Araña gigante no es un gigante', spriteDe(TODOS_NPD.find((x) => x.id === 'arana-gigante')).split(':')[0], 'arana');
  igual('Un PJ guerrero usa la plantilla con armadura', spriteDeFicha({ icono: 'guerrero' }).split(':')[0], 'armadura');
  // Entrega 4: encuentros (reglas de 2024) y filtros del bestiario
  const gob4 = TODOS_NPD.find((x) => x.id === 'goblin');
  igual('Goblin vale 50 PX (VD 1/4)', pxDe(gob4), 50);
  igual('Ogro vale 450 PX (VD 2)', pxDe(NPD_GENERICOS.find((x) => x.id === 'ogro')), 450);
  igual('Todos los NPD tienen VD', TODOS_NPD.filter((x) => x.cr == null).map((x) => x.n), []);
  igual('Presupuesto de 4 PJ de nivel 8: 4000 / 6800 / 8400', presupuestoGrupo([8, 8, 8, 8]), [4000, 6800, 8400]);
  igual('Presupuesto mixto (niveles 1 y 3)', presupuestoGrupo([1, 3]), [200, 300, 500]);
  const d1 = dificultad([{ base: gob4, cant: 4 }], [1, 1, 1, 1]);
  igual('4 goblins contra 4 PJ de nivel 1: 200 PX, Baja', [d1.px, d1.nivel], [200, 'Baja']);
  igual('Ogro y 2 gob4lins contra 4 PJ de nivel 1: Más que alta', dificultad([{ base: NPD_GENERICOS.find((x) => x.id === 'ogro'), cant: 1 }, { base: gob4, cant: 2 }], [1, 1, 1, 1]).nivel, 'Más que alta');
  igual('Nivel del PJ desde su subtítulo', nivelPj({ datos: { sub: 'Goliat · Bárbaro (Senda del Berserker) · Nivel 3' } }), 3);
  igual('Nivel del PJ: «Bárbaro 3» y multiclase «Guerrero 2 / Mago 1»', [nivelPj({ datos: { sub: 'Bárbaro 3' } }), nivelPj({ datos: { sub: 'Guerrero 2 / Mago 1' } }), nivelPj({ datos: { nivel: 7, sub: 'x' } })], [3, 3, 7]);
  igual('Tipo y tamaño desde la ficha', [tipoDe({ t: 'Grande · dragón (cromático)' }), tamanoDe({ t: 'Grande · dragón (cromático)' })], ['dragón', 'Grande']);
  const muertos = filtrar(SRD_MONSTRUOS, { tipo: 'no muerto', vdMax: '1' });
  igual('Filtro: no muertos de VD hasta 1, ordenados por VD', muertos.length > 3 && muertos.every((x) => /no muerto/.test(x.t)) && muertos.map((x) => x.cr).join() === muertos.map((x) => x.cr).sort((a, b) => eval(a) - eval(b)).join(), true);
  igual('Búsqueda sin tildes y en dos palabras', filtrar(TODOS_NPD, { q: 'arana gigante' }).map((x) => x.id), ['arana-gigante']);
  igual('Filtro: solo los que vuelan', filtrar(SRD_MONSTRUOS, { mov: 'vuela', q: 'dragon' }).every((x) => x.vuelo > 0), true);
  // Luz: una antorcha deja ver lo que ilumina, aunque esté lejos de tu personaje
  const oscuro = { ...dibujarSala(nivelVacio('C', 20, 5), 0, 0, 20, 5), obj: [{ id: 'a1', k: 'antorcha', x: 15, y: 2, w: 1, h: 1 }] };
  const obs = { id: 'o', pos: { tn: oscuro.id, tx: 1, ty: 2 } };
  const sinLuz = visiblesLuz(oscuro, obs, { radio: 4 });
  const conLuz = visiblesLuz(oscuro, obs, { radio: 4, luces: lucesDe(oscuro) });
  igual('De noche, sin antorchas no se ve a 14 casillas', sinLuz.has('15,2'), false);
  igual('Con una antorcha se ve lo que ilumina', [conLuz.has('15,2'), conLuz.has('12,2'), conLuz.has('6,2')], [true, true, false]);
  // Visión con memoria (la que corre en el Web Worker): mismo resultado y se reutiliza si nada cambió
  olvidarVision();
  const pv = pedidoVision(oscuro, obs, { radio: 4, luces: lucesDe(oscuro) });
  igual('El pedido mínimo da lo mismo que el cálculo completo', [...calcularPedido(pv)].sort(), [...conLuz].sort());
  igual('El pedido viaja sin datos de más', Object.keys(pv.obs.datos), ['sub']);
  const v1 = calcularVision(pv);
  igual('La segunda vez sale de la memoria (mismo resultado)', calcularVision(pedidoVision(oscuro, { ...obs, datos: { ...obs.datos, pg: 3 } }, { radio: 4, luces: lucesDe(oscuro) })) === v1, true);
  const movido = { ...obs, pos: { ...obs.pos, tx: obs.pos.tx + 1 } };
  igual('Si se mueve, cambia la firma', pedidoVision(oscuro, movido, { radio: 4 }).firma !== pv.firma, true);
  igual('Copia del piso con el mismo dibujo: misma firma', firmaNivel({ ...oscuro }) === firmaNivel(oscuro), true);
  igual('Ya queda guardada', leerVision(pv.firma) === v1, true);
  // Dibujos de las cartas: cada regla apunta a un dibujo que existe, y los conjuros por nombre eligen bien
  const faltan = [...REGLAS, ...NOMBRE_CONJURO, ...NOMBRE_CONJURO_DESPUES].map(([, id]) => id).filter((id) => !GLIFOS[id] && !['Abjuración', 'Adivinación', 'Conjuración'].includes(id));
  igual('Cada regla de dibujo apunta a uno que existe', [...new Set(faltan)], []);
  igual('Conjuros por nombre', ['Telaraña', 'Nube de Niebla', 'Alarma', 'Curar Heridas', 'Bola de Fuego', 'Invocar Feérico'].map((n) => idDibujo({ kind: 'spell', name: n, desc: n === 'Bola de Fuego' ? 'daño de fuego' : '', school: 'Conjuración' })), ['telarana', 'nube', 'campana', 'corazon', 'fuego', 'portal']);
  // Pixel art de las cartas: solo tonos de la paleta (y el fondo transparente)
  const px = new Uint8ClampedArray(8 * 4 * 4).map((_, i) => (i % 4 === 3 ? 255 : (i * 37) % 256));
  cuantizar(px, 8, 4, PALETAS.claro);
  const tonos = new Set(PALETAS.claro.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join()));
  const fuera = []; for (let i = 0; i < px.length; i += 4) if (px[i + 3] && !tonos.has(`${px[i]},${px[i + 1]},${px[i + 2]}`)) fuera.push(i);
  igual('El pixel art usa solo los tonos de la pantalla', fuera.length, 0);
  // Duración de los estados
  const d2 = nuevaDuracion({ obj: 'b1', cond: 'aturdido', opcion: 'r2', aplicaId: 'nyx', clave: '1:nyx' });
  let L = ponerDuracion([], d2);
  igual('Sin duración ni salvación no se guarda nada', nuevaDuracion({ obj: 'b1', cond: 'aturdido', opcion: '' }), null);
  L = avanzarDuraciones(L, { terminan: ['nyx'], empiezan: ['b1'], claveTermina: '1:nyx' }).lista;
  igual('«2 rondas» no baja en el turno de otro', L[0].r, 2);
  let paso = avanzarDuraciones(L, { terminan: ['b1'], empiezan: ['nyx'], claveTermina: '1:b1' });
  igual('Baja al empezar el turno de quien la puso', paso.lista[0].r, 1);
  paso = avanzarDuraciones(paso.lista, { terminan: ['b1'], empiezan: ['nyx'], claveTermina: '2:b1' });
  igual('Vence en la segunda vuelta', [paso.lista.length, paso.vencen.map((x) => x.cond)], [0, ['aturdido']]);
  const dFin = nuevaDuracion({ obj: 'b1', cond: 'derribado', opcion: 'fin', aplicaId: 'b1', clave: '1:b1' });
  igual('«Final de su próximo turno» no vence en el mismo turno', avanzarDuraciones([dFin], { terminan: ['b1'], empiezan: ['nyx'], claveTermina: '1:b1' }).vencen.length, 0);
  igual('…y vence al final del siguiente', avanzarDuraciones([dFin], { terminan: ['b1'], empiezan: ['nyx'], claveTermina: '2:b1' }).vencen.length, 1);
  const dS = nuevaDuracion({ obj: 'b1', cond: 'asustado', opcion: '', salv: { car: 'SAB', cd: 13 } });
  const pS = avanzarDuraciones([dS], { terminan: ['b1'], empiezan: ['nyx'], claveTermina: '1:b1' });
  igual('Salvación al final de cada turno del afectado', [pS.salvaciones.length, pS.lista.length], [1, 1]);
  igual('Quitar la condición quita su duración', quitarDuracion([d2, dS], 'b1', 'aturdido').map((x) => x.cond), ['asustado']);
  // Jefes: legendarias y recarga
  const usosJ = { dr: { leg: 2, 'rec:Aliento': 5 }, b1: { 'rec:Rugido': 6 } };
  const rj = reponerAlEmpezar(usosJ, ['dr'], () => 5);
  igual('Al empezar su turno recupera las legendarias y recarga con 5+', [rj.usosNpd.dr.leg, rj.usosNpd.dr['rec:Aliento'], rj.recargas.length, rj.usosNpd.b1['rec:Rugido']], [0, 0, 1, 6]);
  igual('Sin el número, no recarga', reponerAlEmpezar(usosJ, ['dr'], () => 4).usosNpd.dr['rec:Aliento'], 5);
  const fichaJ = { n: 'Dragón', leg: [{ n: 'Ataque de cola', t: '' }, { n: 'Aletazo (Costs 2 Actions)', t: '' }], legUsos: 3 };
  const pend = legendariasPendientes([{ id: 'dr', datos: { nombre: 'Dragón' } }, { id: 'b1', datos: { nombre: 'Bandido' } }], (p) => (p.id === 'dr' ? fichaJ : null), { dr: { leg: 1 } }, new Set());
  igual('Pendientes: solo el jefe, con lo que le queda y el costo', [pend.length, pend[0].quedan, pend[0].opciones.map((o) => o.coste)], [1, 2, [1, 2]]);
  igual('En su propio turno no se ofrece', legendariasPendientes([{ id: 'dr', datos: {} }], () => fichaJ, {}, new Set(['dr'])).length, 0);
  // Conjuros de los NPC: espacios y concentración
  igual('Espacios desde «4, 3, 2»', leerEspacios('4, 3, 2'), [4, 3, 2]);
  igual('Gasta el espacio más bajo que sirva', [espacioPara(1, [4, 3, 2], {}), espacioPara(2, [4, 3, 2], { 'esp:2': 3 }), espacioPara(3, [4, 3, 2], { 'esp:3': 2 })], [1, 3, null]);
  igual('Espacios libres', espaciosLibres([4, 3], { 'esp:1': 1 }), [3, 3]);
  igual('CD de concentración: 10 o la mitad del daño, hasta 30', [cdConcentracion(7), cdConcentracion(24), cdConcentracion(90)], [10, 12, 30]);
  igual('Concentración: supera, falla y cae', [salvarConcentracion({ dano: 24, mod: 2, d20: 10 }).ok, salvarConcentracion({ dano: 24, mod: 0, d20: 5 }).ok, salvarConcentracion({ dano: 5, mod: 9, d20: 20, pg: 0 }).cae], [true, false, true]);
  igual('Descanso largo repone conjuros y espacios, no la recarga', reponerDelDia({ 'conj:x': 1, 'esp:1': 2, 'rec:Aliento': 5, leg: 1 }), { 'rec:Aliento': 5, leg: 1 });
  // Guarida: acciones escritas una por línea y su lugar en la iniciativa (20, pierde los empates)
  const accG = leerAcciones('Temblor: salvación de DES CD 15 o derribado.\n\nNiebla. Oscurece 20 pies\nRugido');
  igual('Acciones de la guarida', accG, [{ n: 'Temblor', t: 'salvación de DES CD 15 o derribado.' }, { n: 'Niebla', t: 'Oscurece 20 pies' }, { n: 'Rugido', t: '' }]);
  igual('Ida y vuelta del texto', leerAcciones(textoAcciones(accG)), accG);
  const conG = [{ id: 'z', iniciativa: 20, orden: 0 }, { id: 'g', iniciativa: 20, orden: ORDEN_GUARIDA, datos: fichaGuarida({}).datos }, { id: 'a', iniciativa: 22, orden: 0 }, { id: 'b', iniciativa: 12, orden: 0 }];
  igual('La guarida va en el 20 y pierde los empates', ordenIniciativa(conG).map((p) => p.id), ['a', 'z', 'g', 'b']);
  // Experiencia al terminar el combate
  const partR = [
    { id: 'b1', tipo: 'npd', lado: 'enemigo', datos: { nombre: 'Bandido 1', sub: 'Mediano · humanoide · VD 1/8', caido: true } },
    { id: 'o1', tipo: 'npd', lado: 'enemigo', datos: { nombre: 'Ogro', caido: true } },
    { id: 'b2', tipo: 'npd', lado: 'enemigo', datos: { nombre: 'Bandido 2', sub: 'VD 1/8' } },
    { id: 'c1', tipo: 'npd', lado: 'neutral', datos: { nombre: 'Posadera', caido: true } },
    { id: 'n', tipo: 'pj', datos: { nombre: 'Nyx' } }, { id: 'k', tipo: 'pj', datos: { nombre: 'Brakka' } }, { id: 'x', tipo: 'pj', datos: { nombre: 'Prueba', prueba: true } },
  ];
  const rp = armarReparto(partR, { o1: { cr: '2' }, b2: { pg: 3 } });
  igual('Solo cuentan los enemigos vencidos, con su VD', rp.enemigos.map((e) => [e.nombre, e.px]), [['Bandido 1', 25], ['Ogro', 450]]);
  igual('Reciben los jugadores de verdad, en partes iguales', [rp.pjs.map((p) => p.nombre), rp.total, porCabeza(rp.total, rp.pjs.length)], [['Nyx', 'Brakka'], 475, 237]);
  igual('VD desde el subtítulo', vdDe({ datos: { sub: 'Grande · gigante · VD 2' } }), '2');
  // Botín
  const porB = repartirBotin({ monedas: { po: 31, pp: 2 }, objetos: [{ nombre: 'Espada +1', cant: 1, sintonia: true, para: 'k' }, { nombre: 'Poción de curación', cant: 2 }] }, ['n', 'k']);
  igual('Monedas en partes iguales (lo que sobra al primero)', [porB.n.monedas, porB.k.monedas], [{ pp: 1, po: 16 }, { pp: 1, po: 15 }]);
  igual('Cada objeto a quien se le asignó', [porB.k.objetos.map((o) => o.nombre), porB.n.objetos.map((o) => o.nombre)], [['Espada +1'], ['Poción de curación']]);
  const baulB = { xp: 900, monedas: { po: 5 }, objetos: [{ id: 'o1', nombre: 'Poción de curación', cant: 1 }] };
  const tras = sumarAlBaul(baulB, porB.n, () => 'nuevo');
  igual('Se suma al Baúl y las pociones iguales se juntan', [tras.monedas.po, tras.objetos.length, tras.objetos[0].cant, baulB.objetos[0].cant], [21, 1, 3, 1]);
  igual('Objeto con sintonía entra sin sintonizar', sumarAlBaul({}, porB.k, () => 'x').objetos[0], { id: 'x', nombre: 'Espada +1', cant: 1, nota: '', sintonia: true, sintonizado: false });
  igual('Texto del botín', textoBotin(porB.n), '1 pp, 16 po y 2 × Poción de curación');
  // Tiradas grupales
  igual('Texto de la prueba', [textoPrueba('h:Sigilo'), textoPrueba('s:DES'), textoPrueba('c:FUE'), textoPrueba('l:Trepar el muro')], ['Sigilo', 'Salvación de Destreza', 'Prueba de Fuerza', 'Trepar el muro']);
  const gG = { texto: 'Sigilo', cd: 12, ids: ['n', 'k', 'l'], desde: 5 };
  const evG = (id, deId, total, titulo = 'Sigilo') => ({ id, tipo: 'tirada', datos: { tiro: { deId, total, titulo } } });
  const pG = [{ id: 'n', datos: { nombre: 'Nyx' } }, { id: 'k', datos: { nombre: 'Brakka' } }, { id: 'l', datos: { nombre: 'Lirio' } }];
  const rG1 = resultadosGrupal(gG, [evG(4, 'n', 20), evG(6, 'n', 14), evG(7, 'k', 8), evG(8, 'l', 15, 'Percepción')], pG);
  igual('Solo cuentan las tiradas de esa prueba después de pedirla', [rG1.filas.map((f) => f.total), rG1.listo], [[14, 8, null], false]);
  const rG2 = resultadosGrupal(gG, [evG(6, 'n', 14), evG(7, 'k', 8), evG(9, 'l', 12)], pG);
  igual('El grupo pasa si la mitad o más pasa', [rG2.pasan, rG2.grupoPasa], [2, true]);
  igual('…y falla si pasan menos', resultadosGrupal({ ...gG, cd: 14 }, [evG(6, 'n', 14), evG(7, 'k', 8), evG(9, 'l', 12)], pG).grupoPasa, false);
  // Salvaciones pedidas con criaturas del DM (tiradas por la app) y texto de acciones de guarida
  const rG3 = resultadosGrupal({ ...gG, ids: ['n', 'm'], npd: { m: { total: 9, detalle: '7 +2' } } }, [evG(6, 'n', 14)], [...pG, { id: 'm', datos: { nombre: 'Bandido' } }]);
  igual('La criatura del DM ya trae su tirada', [rG3.filas.map((f) => [f.total, f.pasa, f.propia]), rG3.listo], [[[14, true, false], [9, false, true]], true]);
  igual('Guarida: DES CD 15 y derribado', leerSalvacion('todos en el suelo salvan DES CD 15 o caen derribados.'), { car: 'DES', cd: 15, dano: '', tipo: '', cond: 'derribado', mitad: false, area: false });
  igual('Guarida: daño y área', [leerSalvacion('caen piedras en un cuadrado de 10 pies; DES CD 13 o 2d10 contundente.')].map((x) => [x.dano, x.tipo, x.area]), [['2d10', 'contundente', true]]);
  igual('Sin salvación, nada', leerSalvacion('una nube de 20 pies tapa la vista.'), null);
  // Oneshots con guarida: cada acción se entiende (salvación) o es una zona con tamaño
  for (const c of CAMPANAS.filter((x) => x.oneshot)) for (const e of c.escenas) for (const a of e.guarida?.acciones || []) {
    igual(`${c.id}: «${a.n}» se resuelve sola`, !!leerSalvacion(a.t) || /\d+\s*pies/.test(a.t), true);
  }
  // Percepción pasiva
  const nvP = { ...dibujarSala(nivelVacio('P', 12, 6), 0, 0, 12, 6), obj: [{ id: 't1', k: 'trampa', x: 5, y: 2, w: 1, h: 1, cdBuscar: 13 }, { id: 't2', k: 'foso', x: 10, y: 3, w: 1, h: 1, cdBuscar: 18 }, { id: 't3', k: 'trampa', x: 4, y: 2, w: 1, h: 1, descubierta: true }] };
  const pjP = (pasiva, tx) => ({ id: `p${pasiva}`, tipo: 'pj', pos: { tn: nvP.id, tx, ty: 2 }, datos: { nombre: 'X', pasiva } });
  igual('Nota la trampa cercana si su pasiva alcanza la CD', descubrimientos(nvP, [pjP(14, 3)]).map((d) => d.obj.id), ['t1']);
  igual('No la nota con pasiva baja ni de lejos', [descubrimientos(nvP, [pjP(12, 3)]).length, descubrimientos(nvP, [pjP(20, 1)]).map((d) => d.obj.id)], [0, []]);
  igual('Lo ya descubierto no se vuelve a notar', descubrimientos(nvP, [pjP(20, 3)]).map((d) => d.obj.id), ['t1']);
  igual('CD para encontrarla: la propia, la de la trampa o 15', [cdBuscar({ cdBuscar: 12, cd: 14 }), cdBuscar({ cd: 14 }), cdBuscar({ k: 'puertasecreta' })], [12, 14, 15]);
  // Diario de misiones
  igual('Cada campaña del juego trae misiones con pasos', CAMPANAS.filter((c) => !(c.misiones || Mi.MISIONES_CAMPANA[c.id] || []).every((m) => m.titulo && m.pasos.length) || !(c.misiones || Mi.MISIONES_CAMPANA[c.id] || []).length).map((c) => c.id), []);
  const miA = Mi.desdeCampana(Mi.MISIONES_CAMPANA['camp-cuervo']); const miB = Mi.desdeCampana(Mi.MISIONES_CAMPANA['camp-cuervo']);
  igual('Al cargar la campaña se copian por empezar, con lo oculto marcado e ids nuevos', [miA.length, miA.every((m) => m.estado === 'abierta'), miA[0].pasos[2].oculto, miA[2].oculta, miA[0].id === miB[0].id], [3, true, true, true, false]);
  const miV = Mi.misionesVisibles(miA, false);
  igual('El jugador no ve lo oculto ni la nota del DM', [miV.length, miV[0].pasos.length, 'nota' in miV[0], Mi.misionesVisibles(miA, true).length], [2, 2, false, 3]);
  const mi1 = [Mi.nuevaMision('Rescate'), Mi.nuevaMision('Secreta', { oculta: true })];
  const mi2 = Mi.agregarPaso(mi1, mi1[0].id, 'Entrar al granero');
  const mi3 = Mi.cambiarPaso(mi2, mi1[0].id, mi2[0].pasos[0].id, { hecho: true });
  const mi4 = Mi.cambiarMision(mi3, mi1[1].id, { estado: 'hecha' });
  const mi5 = Mi.cambiarMision(mi4, mi1[1].id, { oculta: false });
  igual('La crónica cuenta solo lo que ven los jugadores', [Mi.textoCambio([], mi1), Mi.textoCambio(mi1, mi2), Mi.textoCambio(mi2, mi3), Mi.textoCambio(mi3, mi4), Mi.textoCambio(mi4, mi5), Mi.textoCambio(mi5, Mi.cambiarMision(mi5, mi1[0].id, { estado: 'fallida' }))],
    ['Nueva misión: Rescate.', 'Rescate: nuevo objetivo, Entrar al granero.', 'Rescate: Entrar al granero (hecho).', null, 'Nueva misión: Secreta.', 'Misión fallida: Rescate.']);
  const miP = Mi.comoPlantilla(mi3);
  igual('La plantilla de la campaña va sin progreso', [miP[0].pasos[0], 'estado' in miP[0]], [{ texto: 'Entrar al granero', oculto: false }, false]);
  igual('Subir, bajar y quitar misiones', [Mi.moverMision(mi1, mi1[1].id, -1).map((m) => m.titulo), Mi.moverMision(mi1, mi1[0].id, -1).map((m) => m.titulo), Mi.quitarMision(mi1, mi1[0].id).length, Mi.progreso(mi3[0])], [['Secreta', 'Rescate'], ['Rescate', 'Secreta'], 1, { hechos: 1, total: 1 }]);
  // Resumen de la sesión
  const evS = [
    { id: 1, tipo: 'nota', texto: 'Escena: La taberna' }, { id: 2, tipo: 'tirada', texto: 'Nyx tira 14' },
    { id: 3, tipo: 'nota', texto: '¡Combate! Iniciativa: Nyx 18 · Ogro 9.' }, { id: 4, tipo: 'nota', texto: 'Nyx ataca a Ogro: 17, impacta, 8 de daño' },
    { id: 5, tipo: 'nota', texto: 'Nyx ataca a Ogro: 19, impacta, 12 de daño y cae' }, { id: 6, tipo: 'turno', texto: 'Fin del combate.' },
    { id: 7, tipo: 'nota', texto: 'Secreto del DM', visibilidad: 'dm' }, { id: 8, tipo: 'orden', texto: 'Nyx recibe 450 PX.' },
    { id: 9, tipo: 'nota', texto: 'Nyx recibe 450 PX.' }, { id: 10, tipo: 'personal', texto: 'nota privada' }, { id: 11, tipo: 'nota', texto: '  El grupo   charla con Marta. ' },
  ];
  const linS = Se.lineasDeCronica(evS);
  igual('La crónica de la sesión deja fuera tiradas, golpes sueltos y lo privado', linS, ['Escena: La taberna', 'Empieza un combate.', 'Nyx ataca a Ogro: 19, impacta, 12 de daño y cae', 'Fin del combate.', 'Nyx recibe 450 PX.', 'El grupo charla con Marta.']);
  igual('Lo destacado para el resumen', Se.destacados(linS), ['Escena: La taberna', 'Empieza un combate.', 'Nyx ataca a Ogro: 19, impacta, 12 de daño y cae', 'Fin del combate.', 'Nyx recibe 450 PX.']);
  const largaS = Array.from({ length: 400 }, (_, i) => ({ id: i + 1, tipo: 'nota', texto: i === 5 ? 'Escena: El puerto' : `Charla ${i}` }));
  const linL = Se.lineasDeCronica(largaS);
  igual('Una noche muy larga se recorta y guarda lo importante', [linL.length, linL[0], linL.at(-1)], [Se.MAX_LINEAS, 'Escena: El puerto', 'Charla 399']);
  igual('Número de sesión y a quién le toca verla', [Se.siguienteN({}), Se.siguienteN({ sesion: { n: 2 } }), Se.toca({ sesion: { n: 2 } }, '1'), Se.toca({ sesion: { n: 2 } }, 2), Se.toca({}, 0)], [1, 3, true, false, false]);
  // Encuentros aleatorios por zona
  const idsSrd = new Set(SRD_MONSTRUOS.map((x) => x.id));
  igual('Cada tabla cubre del 1 al 20 sin huecos y sus criaturas existen en el bestiario', Object.entries(EA.ZONAS_ENCUENTRO).filter(([, z]) => {
    const cubre = Array.from({ length: 20 }, (_, i) => z.filas.filter((f) => i + 1 >= f.de && i + 1 <= f.a).length);
    return cubre.some((c) => c !== 1) || z.filas.some((f) => f.cria.some((c) => !idsSrd.has(c.id)));
  }).map(([k]) => k), []);
  igual('Zona por el nombre de la escena', [EA.zonaDeEscena({ nombre: 'Cripta de los guardianes' }), EA.zonaDeEscena({ nombre: 'Cubierta del galeón' }), EA.zonaDeEscena({ nombre: 'Posada del Cuervo' }), EA.zonaDeEscena({ nombre: 'Emboscada en el Camino del Bosque' }), EA.zonaDeEscena({ nombre: 'X', zonaEnc: 'nieve' }), EA.zonaDeEscena({})], ['cripta', 'mar', 'ciudad', 'bosque', 'nieve', 'camino']);
  igual('Cada escena de las campañas cae en alguna zona', CAMPANAS.flatMap((c) => c.escenas).every((e) => !!EA.ZONAS_ENCUENTRO[EA.zonaDeEscena(e)]), true);
  igual('La tirada busca su fila', [EA.filaDe('bosque', 3).cria.length, EA.textoCriaturas(EA.filaDe('bosque', 8)), EA.textoCriaturas(EA.filaDe('bosque', 18))], [0, '4 × Lobo', 'Búho oso']);
  const nvE = { id: 'e', w: 20, h: 10 };
  igual('Aparecen a unas casillas del grupo, dentro del mapa', [EA.puntoDeAparicion(nvE, [{ pos: { tn: 'e', tx: 3, ty: 4 } }, { pos: { tn: 'e', tx: 5, ty: 4 } }]), EA.puntoDeAparicion(nvE, [{ pos: { tn: 'e', tx: 17, ty: 4 } }]), EA.puntoDeAparicion(nvE, [])], [[10, 4], [11, 4], [10, 5]]);
  igual('El nivel donde está el grupo', EA.nivelDelGrupo({ niveles: [{ id: 'a' }, { id: 'b' }] }, [{ pos: { tn: 'b' } }, { pos: { tn: 'b' } }, { pos: { tn: 'a' } }]).id, 'b');
  igual('Fogatas, faroles, braseros y velas dan luz', ['fogata', 'farol', 'brasero', 'vela', 'candelabro', 'antorcha'].every((k) => OBJ_T[k]?.luz > 0), true);
  // Dos magos no se ven iguales en pixel art
  igual('Dos magos distintos tienen sprite distinto', spriteDeFicha({ icono: 'mago', nombre: 'Ziziphus' }) !== spriteDeFicha({ icono: 'mago', nombre: 'Elowen' }), true);
  igual('El mismo personaje siempre igual', spriteDeFicha({ icono: 'mago', nombre: 'Ziziphus' }), spriteDeFicha({ icono: 'mago', nombre: 'Ziziphus' }));
  // Objetos en pixel art: el dibujo mide 16 píxeles por casilla
  // (los lugares destacados usan a propósito el dibujo de su objeto chico, agrandado)
  const malos = Object.entries(SPRITE_DE_OBJETO).filter(([k]) => !GRANDES[k]).filter(([k, id]) => { const sp = SPRITES[id]; const o = OBJ_T[k]; return !sp || (o && !['cofre', 'bote', 'huesos'].includes(k) && (sp.f.length !== o.h * 16 || sp.f.some((r) => r.length !== o.w * 16))); }).map(([k]) => k);
  igual('Cada sprite de objeto mide lo que el objeto', malos, []);
  igual('La mayoría de los objetos tiene pixel art propio', Object.keys(OBJ_T).filter((k) => SPRITE_DE_OBJETO[k]).length >= 65, true);
  // Tráfico: lo pesado (mapa y campaña propia) va aparte y se vuelve a juntar igual
  const estT = { modo: 'combate', turno: 'x', tactico: { niveles: [{ id: 'n1', w: 3 }] }, campana: { id: 'c', actual: 'e1', def: { escenas: [1, 2] }, guardadas: { e0: { niveles: [] } } } };
  const [lig, pes] = separar(estT);
  igual('El estado ligero no lleva el mapa ni la campaña entera', [!!lig.tactico, !!lig.campana.def, !!lig.campana.guardadas, lig.campana.actual], [false, false, false, 'e1']);
  const canon = (o) => (o && typeof o === 'object' ? (Array.isArray(o) ? o.map(canon) : Object.fromEntries(Object.keys(o).sort().map((k) => [k, canon(o[k])]))) : o);
  igual('Al juntar queda igual que antes', JSON.stringify(canon(juntar(lig, pes))), JSON.stringify(canon(estT)));
  igual('Sin campaña también', JSON.stringify(canon(juntar(...separar({ modo: 'exploracion', tactico: { niveles: [] } })))), JSON.stringify(canon({ modo: 'exploracion', tactico: { niveles: [] } })));
  // Barrotes y rejas: no se cruzan cerradas, pero se ve a través; la reja se abre y se cierra como una puerta
  let nvR = nivelVacio('R', 7, 3); nvR = pintar(nvR, [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1]], '.'); nvR = pintar(nvR, [[3, 1]], 'r');
  igual('Los barrotes no se cruzan y dejan ver', [transitable(nvR, 3, 1), tieneLineaVision(nvR, 0.5, 1.5, 6.5, 1.5)], [false, true]);
  const nvR2 = alternarReja(nvR, 3, 1);
  igual('La reja pasa de barrotes a cerrada, abierta, con llave y otra vez barrotes', [celda(nvR2, 3, 1), celda(alternarReja(nvR2, 3, 1), 3, 1), celda(alternarReja(alternarReja(nvR2, 3, 1), 3, 1), 3, 1), celda(alternarReja(alternarReja(alternarReja(nvR2, 3, 1), 3, 1), 3, 1), 3, 1)], ['g', 'o', 'G', 'r']);
  igual('Abrir y cerrar una reja con las letras de una puerta', [celda(puertaA(nvR2, 3, 1, 'd'), 3, 1), celda(puertaA(puertaA(nvR2, 3, 1, 'd'), 3, 1, 'L'), 3, 1), transitable(puertaA(nvR2, 3, 1, 'd'), 3, 1), tieneLineaVision(nvR2, 0.5, 1.5, 6.5, 1.5)], ['o', 'G', true, true]);
  igual('Una puerta de madera sigue siendo de madera', [celda(puertaA(pintar(nvR, [[3, 1]], 'D'), 3, 1, 'd'), 3, 1), estadoPuerta('g'), estadoPuerta('L'), esPuerta('r'), esReja('G'), esReja('D')], ['d', 'D', 'L', false, true, false]);
  igual('Doblar los barrotes deja un hueco', celda(puertaA(nvR, 3, 1, '.'), 3, 1), '.');
  igual('La reja se reconoce como puerta en el mapa', [interactuableEn(nvR2, 3, 1)?.tipo, interactuableEn(nvR2, 3, 1)?.reja, interactuableEn(nvR, 3, 1)?.nombre], ['puerta', true, 'Barrotes']);
  const tirador = { id: 'a', pos: { tn: nvR.id, tx: 0, ty: 1 }, datos: {} }; const blanco = { id: 'b', pos: { tn: nvR.id, tx: 6, ty: 1 }, datos: {} };
  igual('Los barrotes dan media cobertura', coberturaT(nvR, tirador, blanco, [tirador, blanco])?.nivel, 'media');
  // Señales de la mesa
  const sn = SEN.nuevaSenal('trampa', 3, 4, 'n1', 'Nyx', 1000);
  igual('Una señal nueva tiene lo que hace falta y es válida', [sn.k, sn.x, sn.y, sn.de, SEN.senalValida(sn), SEN.senalValida({ ...sn, k: 'otra' }), SEN.senalValida({ ...sn, x: '3' }), SEN.nuevaSenal('nada', 1, 1, 'n1')], ['trampa', 3, 4, 'Nyx', true, false, false, null]);
  igual('Las señales se borran solas a los segundos', [SEN.senalesVigentes([sn], 1000 + SEN.DURACION_SENAL - 1).length, SEN.senalesVigentes([sn], 1000 + SEN.DURACION_SENAL).length], [1, 0]);
  igual('No más de 12 señales a la vez', SEN.senalesVigentes(Array.from({ length: 20 }, (_, i) => ({ ...sn, id: `s${i}` })), 1000).length, 12);
  // Ilusiones
  const il1 = SEN.nuevaIlusion({ carta: 'Ilusión menor', tipo: 'objeto', obj: 'cajas', x: 2, y: 2, tn: 'n1' });
  const il2 = SEN.nuevaIlusion({ carta: 'Ilusión menor', tipo: 'sonido', texto: '¡Pum!', x: 5, y: 5, tn: 'n1' });
  const il3 = SEN.nuevaIlusion({ carta: 'Imagen silenciosa', tipo: 'objeto', obj: 'muro', w: 3, h: 1, x: 1, y: 1, tn: 'n1' });
  igual('Una ilusión de objeto, de sonido y un muro falso', [il1.w, il1.h, il2.texto, il3.w, SEN.nuevaIlusion({ tipo: 'objeto', obj: 'noexiste', x: 1, y: 1, tn: 'n1' }), SEN.nuevaIlusion({ tipo: 'raro', x: 1, y: 1, tn: 'n1' })], [1, 1, '¡Pum!', 3, null, null]);
  igual('Lanzar la misma carta reemplaza la ilusión anterior', SEN.ponerIlusion(SEN.ponerIlusion([il1], il3), il2).map((x) => x.carta), ['Imagen silenciosa', 'Ilusión menor']);
  igual('Se encuentran por casilla y por nivel', [SEN.ilusionEn([il3], 3, 1)?.id === il3.id, SEN.ilusionEn([il3], 4, 1), SEN.ilusionesEn([{ id: 'p', datos: { nombre: 'Nyx', ilusiones: [il1, { ...il2, tn: 'otro' }] } }], 'n1').map((x) => [x.de, x.tipo])], [true, undefined, [['Nyx', 'objeto']]]);
  igual('Ilusión menor imita cosas de una casilla; Imagen silenciosa, más grandes', [SEN.objetosIlusion(1).every(([k, d]) => k === 'muro' || Math.max(d.w, d.h) <= 1), SEN.objetosIlusion(3).some(([k]) => k === 'carreta'), SEN.objetosIlusion(3).some(([k]) => OBJ_T[k]?.trampa)], [true, true, false]);
  // Lugares y campañas nuevas
  const zonasNuevas = ['puentefaro', 'faroplanta', 'farolinterna', 'bastion', 'adarve', 'mansion', 'mansionalta', 'calabozo', 'horda', 'santuario'];
  igual('Están los lugares nuevos y sus objetos existen', zonasNuevas.filter((id) => { const z = ZONAS_EXTRA.find((x) => x.tipo === id); return !z || z.datos.obj.some((o) => !OBJ_T[o.k]) || z.datos.filas.length !== z.datos.h; }), []);
  igual('El calabozo tiene barrotes y rejas, y el puente un faro', [ZONAS_EXTRA.find((x) => x.tipo === 'calabozo').datos.filas.join('').includes('r'), ZONAS_EXTRA.find((x) => x.tipo === 'calabozo').datos.filas.join('').includes('G'), ZONAS_EXTRA.find((x) => x.tipo === 'puentefaro').datos.obj.some((o) => o.k === 'faro')], [true, true, true]);
  const campNuevas = CAMPANAS.filter((c) => ['camp-faro', 'camp-bastion', 'camp-valcourt'].includes(c.id));
  igual('Tres campañas nuevas, con sus escenas y niveles', campNuevas.map((c) => [c.id, c.escenas.length, c.escenas.every((e) => e.niveles.every(Boolean))]), [['camp-faro', 2, true], ['camp-bastion', 3, true], ['camp-valcourt', 2, true]]);
  igual('Los NPC de las campañas nuevas están en casillas que se pisan', campNuevas.flatMap((c) => c.escenas.flatMap((e) => e.npcs.filter((n) => { const nv = e.niveles.find((l) => l.id === n.nivel); return !nv || !transitable(nv, n.x, n.y); }).map((n) => `${e.id}:${n.nombre}`))), []);
  igual('Las escaleras del faro y del bastión llevan a otro nivel de la escena', campNuevas.slice(0, 2).flatMap((c) => c.escenas.flatMap((e) => e.niveles.flatMap((nv) => nv.obj.filter((o) => OBJ_T[o.k]?.escalera && o.a && !e.niveles.some((l) => l.id === o.a)).map((o) => `${nv.id}:${o.k}`)))), []);
  igual('Los objetos nuevos tienen pixel art propio', ['faro', 'almena', 'balista', 'estandarte', 'armadura', 'reloj', 'clavicordio', 'banquete', 'grilletes', 'camastro', 'obelisco', 'totem', 'llamaverde'].filter((k) => !SPRITE_DE_OBJETO[k]), []);
  // Enemigos repetidos: se numeran, también el que ya estaba
  const esqN = (n, id) => ({ id, tipo: 'npd', datos: { nombre: n } });
  const nr1 = numerarRepetidos([esqN('Esqueleto', 'a'), { id: 'p', tipo: 'pj', datos: { nombre: 'Esqueleto' } }], [{ datos: { nombre: 'Esqueleto' } }]);
  igual('El segundo esqueleto hace que los dos lleven número', [nr1.renombrar, nr1.nuevas.map((f) => f.datos.nombre)], [[{ id: 'a', nombre: 'Esqueleto 1' }], ['Esqueleto 2']]);
  const nr2 = numerarRepetidos([esqN('Lobo 1', 'a'), esqN('Lobo 2', 'b')], [{ datos: { nombre: 'Lobo 1' } }, { datos: { nombre: 'Lobo 2' } }]);
  igual('Un grupo nuevo sigue la cuenta', [nr2.renombrar.length, nr2.nuevas.map((f) => f.datos.nombre)], [0, ['Lobo 3', 'Lobo 4']]);
  igual('Un nombre único no se toca', numerarRepetidos([esqN('Ogro', 'a')], [{ datos: { nombre: 'Capitán' } }]).nuevas[0].datos.nombre, 'Capitán');
  // Quién entra a la iniciativa
  const pjC = { id: 'pj', tipo: 'pj', pos: { tn: 'cripta' } };
  const entC = entranAlCombate([pjC, { id: 'e1', tipo: 'npd', lado: 'enemigo', pos: { tn: 'cripta' } }, { id: 'e2', tipo: 'npd', lado: 'enemigo', oculto: true, pos: { tn: 'cripta' } }, { id: 'e3', tipo: 'npd', lado: 'enemigo', pos: { tn: 'salon' } }, { id: 'e4', tipo: 'npd', lado: 'enemigo', pos: {} }]).map((p) => p.id);
  igual('Entran los jugadores y los NPD a la vista en su piso (no los ocultos ni los de otro piso)', entC, ['pj', 'e1', 'e4']);
  {
    const sep = [pjC, { id: 'mira', tipo: 'pj', pos: { tn: 'salon' } }, { id: 'e1', tipo: 'npd', lado: 'enemigo', pos: { tn: 'cripta' } }, { id: 'e3', tipo: 'npd', lado: 'enemigo', pos: { tn: 'salon' } }];
    igual('Grupo separado: la pelea de la cripta no mete a Mira ni a los del salón', entranAlCombate(sep, null, 'cripta').map((p) => p.id), ['pj', 'e1']);
  }
  igual('Sin nadie ubicado, entran todos los que se ven', entranAlCombate([{ id: 'pj', tipo: 'pj', pos: {} }, { id: 'e3', tipo: 'npd', lado: 'enemigo', pos: { tn: 'salon' } }]).map((p) => p.id), ['pj', 'e3']);
  const conNeutrales = [pjC, { id: 'b1', tipo: 'npd', lado: 'enemigo', pos: { tn: 'cripta' } }, { id: 'pos', tipo: 'npd', lado: 'neutral', pos: { tn: 'cripta' } }, { id: 'ali', tipo: 'npd', lado: 'grupo', pos: { tn: 'cripta' } }, { id: 'g', tipo: 'npd', lado: 'neutral', pos: {}, datos: { guarida: true } }];
  igual('Neutrales y aliados no tiran iniciativa por defecto', entranAlCombate(conNeutrales).map((p) => p.id), ['pj', 'b1']);
  igual('El DM puede sumar a un aliado', entranAlCombate(conNeutrales, new Set(['ali'])).map((p) => p.id), ['pj', 'b1', 'ali']);
  igual('Quedan fuera la posadera y el aliado (no la guarida)', fueraDelCombate(conNeutrales).map((p) => p.id), ['pos', 'ali']);
  // Liga T3: religiones y baneos
  igual('Las siete religiones de Meánbhith', LIGA_T3.religiones.map((r) => r.id), ['luz', 'mareas', 'ingenios', 'cazadora', 'viajero', 'mecanismo', 'timno']);
  igual('La Luz encaja con el clérigo y no con el pícaro', [!!encajaReligion(religionLiga('luz'), 'clerigo'), !!encajaReligion(religionLiga('luz'), 'picaro')], [true, false]);
  igual('La fe elegida es una carta de la Liga', cartasLiga({ liga: { activa: true, religion: 'timno' } }).some((c) => c.key === 'liga_fe' && c.name === 'Timnó'), true);
  igual('Lo baneado tiene sus grupos', LIGA_T3.baneados.map((g) => g.que), ['Conjuros', 'Clases y subclases', 'Dotes', 'Trasfondos', 'Libros', 'Personaje', 'Objetos', 'Objetos de inicio (personajes del reset)', 'Libro de WoW']);
  igual('Objetos baneados por nombre', ['Enspelled Armor', 'Goblin Jumper Ropes', 'Repeating Shot', 'Spiked Shield', 'Cloak of Protection'].map((n) => !!prohibidoLigaT({ name: n }, 'carta')), [true, true, true, true, false]);
  igual('Rango II: la opción elegida es una carta con 2 usos por temporada; Rango IV trae la Píldora de Babel', [cartasLiga({ liga: { activa: true, rango: 2, pildoraII: 'heroico' } }).find((c) => c.key === 'liga_pildora2')?.name, cartasLiga({ liga: { activa: true, rango: 2, pildoraII: 'heroico' } }).find((c) => c.key === 'liga_pildora2')?.uses, cartasLiga({ liga: { activa: true, rango: 4 } }).some((c) => c.key === 'liga_babel')], ['Píldora del Soldado Heroico', { n: 2, rest: 'T' }, true]);
  igual('Netheril’s Fall es solo para el DM (no se marca)', LIBROS_T.some((l) => l.id === 'nf'), false);
  // Linajes élficos de otros libros: con su libro marcado
  igual('Linajes élficos de Lorwyn, con su libro (los de WoW están en el club)', Object.entries(ESPECIES.elfo.lineages).filter(([, l]) => l.libro).map(([k, l]) => `${k}:${l.libro}`), ['lorwyn:lfl', 'shadowmoor:lfl']);
  igual('Sus conjuros existen en la lista', Object.values(ESPECIES.elfo.lineages).flatMap((l) => (l.spells || []).map(([id]) => id)).filter((id) => !SPELLS_T.some((x) => x.id === id)), []);
  // Modo creativo: escenarios (escenas) con sus lugares (niveles)
  const baron = CAMPANAS.find((c) => c.id === 'camp-baron');
  igual('El Barón de las Vacas: escenarios y lugares como en el ejemplo', planDeCampana(baron).map((s) => [s.nombre, s.lugares.map((l) => l.nombre)]), [
    ['Pueblo de la vaca', ['Casa de Pepita', 'Patio', 'Granero']],
    ['Camino hacia la perdición', ['Senda en el bosque']],
    ['La mansión del barón', ['Entrada', 'Salón', 'Sótano', 'Piso 2', 'Escalera', 'Cámara secreta', 'Piso 3', 'Dormitorio de la mamá', 'Piso 4', 'Batalla final']],
  ]);
  igual('Cada lugar de la mansión tiene salida a otro lugar', baron.escenas[2].niveles.filter((nv) => !nv.obj.some((o) => o.a)).map((nv) => nv.nombre), []);
  igual('Los personajes del barón están en casillas que se pisan', baron.escenas.flatMap((e) => e.npcs.filter((n) => { const nv = e.niveles.find((l) => l.id === n.nivel); return !nv || !transitable(nv, n.x, n.y); }).map((n) => `${e.id}:${n.nombre}`)), []);
  let nid = 0;
  const nuevoId = (p) => `${p}x${(nid += 1)}`;
  const crearNivel = (nombre, id) => ({ id, nombre, w: 4, h: 4, filas: ['....', '....', '....', '....'], obj: [] });
  const campP = { id: 'c', titulo: 'T', escenas: [{ id: 'e1', nombre: 'Escenario 1', npcs: [], niveles: [{ id: 'n1', nombre: 'Primer lugar', w: 4, h: 4, filas: ['....', '....', '....', '....'], obj: [{ id: 'o', k: 'pasaje', x: 0, y: 0, a: 'n2' }] }, { id: 'n2', nombre: 'Viejo', w: 4, h: 4, filas: ['....', '....', '....', '....'], obj: [] }] }] };
  const tacP = { niveles: campP.escenas[0].niveles };
  const rP = aplicarPlan(campP, [
    { id: 'e1', nombre: 'Pueblo de la vaca', lugares: [{ id: 'n1', nombre: 'Casa de Pepita' }, { nombre: 'Patio' }, { nombre: 'Granero' }] },
    { nombre: 'Camino hacia la perdición', lugares: [{ nombre: 'Senda en el bosque' }] },
    { nombre: '', lugares: [] },
  ], { actual: 'e1', tactico: tacP, guardadas: {} }, crearNivel, nuevoId);
  igual('El plan arma escenarios y lugares nuevos', planDeCampana(rP.def, { actual: 'e1', tactico: rP.tactico }).map((s) => [s.nombre, s.lugares.map((l) => l.nombre)]), [['Pueblo de la vaca', ['Casa de Pepita', 'Patio', 'Granero']], ['Camino hacia la perdición', ['Senda en el bosque']], ['Escenario 3', ['Primer lugar']]]);
  igual('El lugar que se juega conserva su mapa y la mesa recibe los lugares nuevos', [rP.tactico.niveles[0].id, rP.tactico.niveles.length], ['n1', 3]);
  igual('El lugar quitado se informa y sus enlaces se limpian', [[...rP.quitados], rP.tactico.niveles[0].obj[0].a], [['n2'], '']);
  const rP2 = aplicarPlan(rP.def, [{ nombre: 'Otro', lugares: [{ nombre: 'Solo' }] }], { actual: 'e1', tactico: rP.tactico, guardadas: {} }, crearNivel, nuevoId);
  igual('El escenario donde está el grupo no se pierde aunque el plan lo deje fuera', rP2.def.escenas.map((e) => e.nombre), ['Otro', 'Pueblo de la vaca']);
  igual('Un escenario sin lugares recibe uno; los nombres se recortan', limpiarPlan([{ nombre: '  Granja  ', lugares: [{ nombre: ' ' }] }]).map((s) => [s.nombre, s.lugares.map((l) => l.nombre)]), [['Granja', ['Primer lugar']]]);
  igual('Resumen del plan', resumenPlan(planDeCampana(baron)), '3 escenarios · 14 lugares');
  // Romper: lo roto queda como objeto que deja pasar; con destino funciona como trampilla
  const salaR = { ...nivelVacio('Sala', 6, 5), id: 'r1', filas: ['######', '#....#', '#....D', '#..w.#', '######'], obj: [] };
  const muroR = romperCelda(salaR, 0, 2);
  igual('Romper un muro deja un muro roto que se cruza (terreno difícil)', [muroR.k, celda(muroR.nv, 0, 2), transitable(muroR.nv, 0, 2)], ['brecha', '.', true]);
  const puertaR = romperCelda(salaR, 5, 2);
  igual('Romper una puerta deja una puerta rota', [puertaR.k, celda(puertaR.nv, 5, 2), transitable(puertaR.nv, 5, 2)], ['puertarota', '.', true]);
  igual('Romper una ventana deja una ventana rota', romperCelda(salaR, 3, 3).k, 'ventanarota');
  const pisoR = romperCelda(salaR, 2, 2);
  igual('Romper el piso deja un agujero', [pisoR.k, celda(pisoR.nv, 2, 2)], ['hueco', '.']);
  igual('Fuera del mapa no se rompe nada', romperCelda(salaR, 10, 10).k, null);
  const huecoO = pisoR.nv.obj.find((o) => o.k === 'hueco');
  igual('Sin destino, lo roto no lleva a ningún lado ni es punto de llegada', [llevaA(huecoO), llevaA(muroR.nv.obj[0]), puntoDeLlegada(pisoR.nv)], [false, false, [3, 2]]);
  const abajoR = { ...nivelVacio('Sótano', 6, 5), id: 'r2' };
  const tR = enlazarEscalera({ niveles: [pisoR.nv, abajoR] }, 'r1', huecoO.id, 'r2');
  const vueltaR = tR.niveles[1].obj.find((o) => o.a === 'r1');
  igual('El agujero enlazado lleva abajo y allá aparece el agujero en el techo', [llevaA(tR.niveles[0].obj.find((o) => o.k === 'hueco')), vueltaR?.k, llegadaEscalera(tR, 'r1', tR.niveles[0].obj.find((o) => o.k === 'hueco'))], [true, 'techoroto', { tn: 'r2', tx: 2, ty: 2 }]);
  const abajoT = { ...nivelVacio('Cripta', 6, 5), id: 'r3', obj: [{ id: 'tr', k: 'trampilla', x: 4, y: 3, w: 1, h: 1, a: 'r1' }] };
  const tR2 = enlazarEscalera({ niveles: [pisoR.nv, abajoT] }, 'r1', huecoO.id, 'r3');
  igual('Aunque abajo ya haya una trampilla de vuelta, el agujero cae en su sitio', [tR2.niveles[1].obj.filter((o) => o.k === 'techoroto').length, llegadaEscalera(tR2, 'r1', tR2.niveles[0].obj.find((o) => o.k === 'hueco'))], [1, { tn: 'r3', tx: 2, ty: 2 }]);
  igual('Poner un muro roto sobre un muro deja suelo debajo', celda(ponerObjeto(salaR, 'brecha', 0, 1), 0, 1), '.');
  igual('Lo roto tiene pixel art propio', ['hueco', 'techoroto', 'brecha', 'puertarota', 'rejarota', 'ventanarota', 'escombros', 'pisoroto'].filter((k) => !SPRITES_OBJ[k] || OBJETOS[k]?.grupo !== 'Roto y destruido'), []);
  // Repaso de las campañas: pasos coherentes, personajes bien puestos, lugares de buen tamaño
  const todosNv = CAMPANAS.flatMap((c) => c.escenas.flatMap((e) => e.niveles.map((nv) => [c, e, nv])));
  igual('Ningún nivel repite ids de objetos', todosNv.filter(([, , nv]) => new Set(nv.obj.map((o) => o.id)).size !== nv.obj.length).map(([, , nv]) => nv.nombre), []);
  igual('Toda escalera o trampilla lleva a un lugar del escenario', todosNv.flatMap(([, e, nv]) => nv.obj.filter((o) => OBJETOS[o.k]?.escalera && !OBJETOS[o.k]?.opcional && !e.niveles.some((l) => l.id === o.a)).map((o) => `${nv.nombre}:${o.k}`)), []);
  igual('Todos los personajes de las campañas están en casillas que se pisan', CAMPANAS.flatMap((c) => c.escenas.flatMap((e) => (e.npcs || []).filter((n) => { const nv = e.niveles.find((l) => l.id === n.nivel); return n.nivel && (!nv || !transitable(nv, n.x, n.y)); }).map((n) => `${e.id}:${n.nombre}`))), []);
  igual('Ningún lugar cerrado queda chico (menos de 8 casillas de lado, salvo pasillos)', todosNv.filter(([, , nv]) => Math.min(nv.w, nv.h) < 8 && Math.max(nv.w, nv.h) < 16).map(([, , nv]) => `${nv.nombre} ${nv.w}x${nv.h}`), []);
  const pasosBaron = baron.escenas.flatMap((e) => e.niveles.flatMap((nv) => nv.obj.filter((o) => o.k === 'pasaje').map((o) => [nv, o])));
  const junto = (nv, o) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => esPuertaT(celda(nv, o.x + dx, o.y + dy)) || nv.obj.some((p) => p.k === 'puertasecreta' && p.x === o.x + dx && p.y === o.y + dy));
  igual('En el Barón, cada paso está junto a una puerta (o en el borde de un exterior)', pasosBaron.filter(([nv, o]) => !junto(nv, o) && !(o.x === 0 || o.y === 0 || o.x === nv.w - 1 || o.y === nv.h - 1)).map(([nv, o]) => `${nv.nombre}@${o.x},${o.y}`), []);
  const p2 = baron.escenas[2].niveles.find((l) => l.nombre === 'Piso 2');
  const secreto = p2.obj.find((o) => o.k === 'pasaje' && o.oculto);
  igual('La cámara secreta se entra por una puerta secreta, con su paso oculto', [!!secreto, objetoOculto(secreto), p2.obj.some((o) => o.k === 'puertasecreta')], [true, true, true]);
  const ps = p2.obj.find((o) => o.k === 'puertasecreta' && Math.abs(o.x - secreto.x) + Math.abs(o.y - secreto.y) === 1);
  igual('Al descubrir la puerta secreta aparece el paso', objetoOculto(descubrirObjeto(p2, ps.id).obj.find((o) => o.id === secreto.id)), false);
  igual('Bajo la trampilla del salón se sube por una escalera de mano', baron.escenas[2].niveles.find((l) => l.nombre === 'Sótano').obj.filter((o) => o.a === 'nv-bv-salon').map((o) => o.k), ['escalamano']);
  // Agrandar un mapa
  const gr0 = ZONAS_BASE_ORIG.find((z) => z.id === 'base-cobertizo').datos;
  const gr = estirar({ ...gr0, id: 'g' }, ...tamanoMinimo(gr0.w, gr0.h));
  igual('El granero de 8×6 queda de 16×12', [gr.nv.w, gr.nv.h, gr.nv.filas.every((f) => f.length === 16)], [16, 12, true]);
  igual('Agrandado: las mismas puertas, los mismos objetos y algo más de relleno', [gr.nv.filas.join('').split('').filter(esPuertaT).length >= gr0.filas.join('').split('').filter(esPuertaT).length, gr0.obj.every((o) => gr.nv.obj.some((q) => q.id === o.id)), gr.nv.obj.length > gr0.obj.length], [true, true, true]);
  igual('Agrandado: una casilla vieja se mueve con el mapa', (() => { const [x, y] = gr.mover(6, 4); return transitable(gr.nv, x, y) === transitable(gr0, 6, 4); })(), true);
  // Pistas del DM
  let sp = ponerPista(salaR, 2, 2, { texto: 'Una llave bajo la tabla', objeto: 'Llave oxidada', cd: 13 });
  const q1 = pistaEn(sp, 2, 2);
  igual('Poner una pista: queda en la casilla, sin descubrir', [q1.texto, q1.cd, q1.descubierta, q1.tipo], ['Una llave bajo la tabla', 13, false, 'hay']);
  igual('Se encuentra investigando la casilla de al lado', pistaEn(sp, 3, 3, 1)?.id, q1.id);
  sp = cambiarPista(sp, q1.id, { descubierta: true, entregado: 'Nyx' });
  igual('Revelar y entregar', [pistaEn(sp, 2, 2).descubierta, pistaEn(sp, 2, 2).entregado], [true, 'Nyx']);
  igual('Quitar la pista', quitarPista(sp, q1.id).pistas.length, 0);
  igual('Las campañas traen pistas sacadas de sus secretos', todosNv.filter(([, , nv]) => (nv.pistas || []).length).length >= 15, true);
  igual('El altar del templo del volcán tiene su pista', CAMPANAS.flatMap((c) => c.escenas.flatMap((e) => e.niveles.flatMap((nv) => (nv.pistas || []).map((q) => q.texto)))).some((t) => /altar/i.test(t)), true);
  // Fiestas: temáticas, objetos nuevos y oneshots
  {
    const nuevos = Object.entries(OBJETOS).filter(([, o]) => ['Navidad', 'Halloween', 'Feria y circo'].includes(o.grupo)).map(([k]) => k);
    igual('Los objetos de fiesta tienen pixel art', nuevos.filter((k) => !SPRITES_OBJ[k]), []);
    igual('Los sprites de fiesta miden lo que el objeto', nuevos.filter((k) => SPRITES_OBJ[k].f.length !== OBJETOS[k].h * 16 || SPRITES_OBJ[k].f[0].length !== OBJETOS[k].w * 16), []);
    const nv = { ...ZONAS_BASE.find((z) => z.id === 'base-taberna').datos, id: 'prueba' };
    const deco = decorarTematica(nv, 'navidad');
    igual('La temática pone adornos marcados', deco.obj.filter((o) => o.tema === 'navidad').length >= 3, true);
    igual('La temática no tapa puertas', deco.obj.filter((o) => o.tema).some((o) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => esPuerta(celda(nv, o.x + dx, o.y + dy)))), false);
    igual('La temática tiñe la luz', ambienteDe(deco).luz, TEMATICAS.navidad.luz);
    const sin = decorarTematica(deco, '');
    igual('Quitar la temática deja el lugar como estaba', [sin.obj.length, sin.tematica], [nv.obj.length, undefined]);
    const sinId = (n) => JSON.stringify(n.obj.map(({ id, ...o }) => o)); // eslint-disable-line no-unused-vars
    igual('Mismo reparto con la misma semilla', sinId(decorarTematica(nv, 'halloween', 3)), sinId(decorarTematica(nv, 'halloween', 3)));
    const os = CAMPANAS.filter((c) => c.oneshot);
    igual('Hay oneshots de 1 o 2 escenas, con personajes', os.length >= 5 && os.every((c) => c.escenas.length <= 2 && c.escenas.every((e) => e.npcs.length && e.niveles.length)), true);
    igual('Los personajes de los oneshots están en un lugar que existe', os.flatMap((c) => c.escenas.flatMap((e) => e.npcs.filter((n) => !e.niveles.some((l) => l.id === n.nivel)).map((n) => `${c.id}: ${n.nombre}`))), []);
    igual('Los personajes de los oneshots tienen una ficha base', os.flatMap((c) => c.escenas.flatMap((e) => e.npcs.filter((n) => !TODOS_NPD.some((b) => b.id === n.base)).map((n) => n.base))), []);
    igual('Los monstruos SRD de los oneshots existen', os.flatMap((c) => c.escenas.flatMap((e) => e.npcs.filter((n) => n.srd && !SRD_MONSTRUOS.some((m) => m.id === n.srd)).map((n) => n.srd))), []);
    igual('Lugares de fiesta listos', ['feria', 'carpacirco', 'cocinaferia', 'plazanavidad', 'huerto'].filter((id) => !ZONAS_EXTRA.some((z) => z.id === `base-${id}` && z.zona === 'fiestas')), []);
  }
  return { nombre: 'Modo mesa', total, problemas };
}


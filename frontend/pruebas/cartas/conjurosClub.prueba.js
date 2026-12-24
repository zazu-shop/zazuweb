// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\conjurosClub.prueba.js
// Conjuros del club con efectos automáticos (alLanzar): Bolster from Death (PG temporales, velocidad, ventajas y
// daño extra), Chilling Fog (zona con desventaja a distancia y resistencia al fuego) y Conjure Vermin (enjambre
// que sigue, cubre y muerde). Escalado por nivel de espacio, limpieza al importar y reglas de la mesa.
import { limpiarAlLanzar, alNivel, sumarDados, textoAlLanzar, buffDeConjuro, tiradaExtraDe } from '../../src/pages/cartas/dnd/reglas/alLanzar';
import { TIPO_CONJURO } from '../../src/pages/cartas/dnd/reglas/bibliotecaTipos';
import { alcanceDe } from '../../src/pages/cartas/dnd/datos/dndAlcance';
import { zonasSobre, nieblaContra, resisteA, seguirA, junto, dentroDeInvoca, coberturaInvoca, mordiscos, mejorCobertura } from '../../src/pages/cartas/mesa/invocaciones';
import { modoAtaque, apoyoDe } from '../../src/pages/cartas/mesa/reglasCombate';
import { ALLANZAR_PHB } from '../../src/pages/cartas/dnd/reglas/alLanzar';
import { efectosActivos } from '../../src/pages/cartas/dnd/reglas/estadosMazo';
import { reservasDe, costeDe } from '../../src/pages/cartas/dnd/reglas/recursos';
import { derive, newCharacter, buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';

const BOLSTER = { temp: 15, tempNivel: 5, terminaSinTemp: true, vel: 15, ventSalv: ['FUE', 'DES', 'CON'], extra: { dmg: '2d6', nivel: '1d6', tipo: 'necrótico', cuando: '1 vez por ronda' } };
const NIEBLA = { zona: { desvDistancia: true, resist: ['fuego'], nivelPies: 10 } };
const VERMIN = { invoca: { nombre: 'Enjambre de alimañas', casillas: 2, sigue: 15, cobertura: 2, dano: '3d10', nivel: '1d10', tipo: 'perforante', salva: 'DES', cond: 'envenenado', mitad: true } };

export default function probar() {
  let total = 0; const problemas = [];
  const igual = (nombre, real, esperado) => { total++; if (JSON.stringify(real) !== JSON.stringify(esperado)) problemas.push(`${nombre}: da ${JSON.stringify(real)}, se esperaba ${JSON.stringify(esperado)}`); };
  const ok = (nombre, v) => { total++; if (!v) problemas.push(nombre); };

  // ---------- Datos: se conservan al importar y escalan con el espacio
  igual('Bolster se conserva', limpiarAlLanzar(BOLSTER), BOLSTER);
  igual('Niebla se conserva', limpiarAlLanzar(NIEBLA), NIEBLA);
  igual('Vermin se conserva', limpiarAlLanzar(VERMIN), VERMIN);
  igual('Basura fuera', limpiarAlLanzar({ temp: 'x', extra: { dmg: 'mucho' }, ventSalv: ['XYZ'] }), null);
  const imp = TIPO_CONJURO.importar({ id: 'b1', version: 1, datos: { name: 'Bolster from Death', lvl: 3, tipo: 'utilidad', alLanzar: BOLSTER } });
  igual('La biblioteca trae alLanzar', imp.alLanzar, BOLSTER);
  igual('Dados del mismo tipo', sumarDados('2d6', '1d6', 2), '4d6');
  igual('Dados distintos', sumarDados('2d6', '1d8', 1), '2d6+1d8');
  const b5 = alNivel(BOLSTER, 2);
  igual('Bolster a nivel 5: PG temporales', b5.temp, 25);
  igual('Bolster a nivel 5: daño extra', b5.extra.dmg, '4d6');
  igual('Vermin a nivel 6: mordisco', alNivel(VERMIN, 2).invoca.dano, '5d10');
  igual('Niebla a nivel 5: crece 20 pies', alNivel(NIEBLA, 2).zona.masPies, 20);
  ok('Texto de Bolster', textoAlLanzar(BOLSTER).some((t) => /Ventaja/.test(t)) && textoAlLanzar(BOLSTER).some((t) => /2d6 necrótico/.test(t)));
  const buff = buffDeConjuro({ key: 'spell_b', name: 'Bolster from Death', conc: null, left: 'Toque · 10 min' }, BOLSTER, 1);
  igual('Buff: velocidad, ventajas y fin sin PG', [buff.vel, buff.ventSalv, buff.terminaSinTemp], [15, ['FUE', 'DES', 'CON'], true]);
  igual('Buff: extra a nivel 4', tiradaExtraDe(buff).dmg, '+3d6');
  igual('Buff: el extra va en Extras al impactar', tiradaExtraDe(buff).grupo, 'Extras al impactar');
  igual('Emanación en el alcance = aura', alcanceDe({ kind: 'spell', name: 'Chilling Fog', rango: 'Emanación 10 pies', desc: '' })?.area?.forma, 'aura');

  // ---------- Mesa: un mapa abierto de 20×20
  const nv = { id: 'n1', w: 20, h: 20, filas: Array.from({ length: 20 }, () => '.'.repeat(20)), obj: [] };
  const nivelDe = () => nv;
  const pj = (id, x, y, datos = {}) => ({ id, tipo: 'pj', lado: 'grupo', datos: { nombre: id, ...datos }, pos: { tn: 'n1', tx: x, ty: y } });
  const npd = (id, x, y) => ({ id, tipo: 'npd', lado: 'enemigo', datos: { nombre: id }, pos: { tn: 'n1', tx: x, ty: y } });
  const druida = pj('Druida', 5, 5, { apunta: { carta: 'Chilling Fog', area: { forma: 'aura', pies: 10, casillas: 2 }, zona: { desvDistancia: true, resist: ['fuego'] }, lanzada: true, fija: true, persistente: true, px: 5, py: 5, tn: 'n1' } });
  const aliado = pj('Aliado', 6, 6);
  const goblin = npd('Goblin', 15, 5);
  const lejos = pj('Lejos', 12, 12);
  const todos = [druida, aliado, goblin, lejos];
  igual('La niebla cubre al druida', zonasSobre(druida, todos, nivelDe).length, 1);
  igual('La niebla cubre al aliado a 5 pies', zonasSobre(aliado, todos, nivelDe).length, 1);
  igual('Lejos no está en la niebla', zonasSobre(lejos, todos, nivelDe).length, 0);
  igual('El goblin dispara al aliado con desventaja', nieblaContra(goblin, aliado, todos, nivelDe), 'Chilling Fog');
  igual('Un aliado no tiene desventaja', nieblaContra(lejos, aliado, todos, nivelDe), '');
  igual('Resistencia al fuego dentro', resisteA(aliado, 'fuego', todos, nivelDe), 'Chilling Fog');
  igual('Sin resistencia fuera', resisteA(lejos, 'fuego', todos, nivelDe), '');
  igual('Resistencia propia publicada', resisteA(pj('X', 0, 0, { resist: ['necrótico'] }), 'Necrótico', todos, nivelDe), 'su resistencia');
  const m = modoAtaque({ pies: 50, conds: [], niebla: 'Chilling Fog' }, { pies: 80, largo: 320, distancia: true });
  igual('Disparo a alguien en la niebla: desventaja', m.modo, 'desventaja');
  igual('Cuerpo a cuerpo no cambia', modoAtaque({ pies: 5, conds: [], niebla: 'Chilling Fog' }, { pies: 5, distancia: false }).modo, 'normal');

  // ---------- Enjambre: sigue, cubre y muerde
  const inv = { carta: 'Conjure Vermin', nombre: 'Enjambre de alimañas', tn: 'n1', x: 6, y: 5, s: 2, sigue: 15, cobertura: 2, dano: '3d10', tipo: 'perforante', salva: 'DES', cd: 15, cond: 'envenenado', mitad: true };
  const duena = pj('Duena', 5, 5, { invoca: inv });
  ok('Junto a su dueña', junto(inv, duena));
  igual('Le da media cobertura', coberturaInvoca(duena)?.ca, 2);
  igual('Gana la mayor cobertura', mejorCobertura({ ca: 5, nivel: 'tres cuartos' }, coberturaInvoca(duena)).ca, 5);
  const movida = { ...duena, pos: { tn: 'n1', tx: 9, ty: 5 } };
  const n = seguirA(nv, inv, movida);
  ok('La sigue y queda a su lado', n && junto({ ...inv, ...n }, movida) && !dentroDeInvoca({ ...inv, ...n }, movida));
  const muyLejos = { ...duena, pos: { tn: 'n1', tx: 18, ty: 18 } };
  const n2 = seguirA(nv, inv, muyLejos);
  ok('Lejos: avanza solo 15 pies', n2 && Math.max(Math.abs(n2.x - inv.x), Math.abs(n2.y - inv.y)) <= 3);
  const dentro = npd('Rata', 7, 6); const alLado = npd('Orco', 8, 5); const fuera = npd('Lobo', 12, 12);
  const ps = [duena, dentro, alLado, fuera];
  igual('Muerde al que empieza su turno al lado', mordiscos({ participantes: ps, empiezan: ['Orco', 'Lobo'] }).map((x) => x.victima.id), ['Orco']);
  igual('Muerde al que entra', mordiscos({ participantes: ps, entran: ['Rata', 'Orco'] }).map((x) => x.victima.id), ['Rata']);
  igual('No muerde a los aliados', mordiscos({ participantes: [...ps, pj('Amigo', 7, 5)], empiezan: ['Amigo'] }).length, 0);

  // ---------- Conjuros del Manual sobre ti, estados y apoyos
  const mag4 = buffDeConjuro({ key: 'k', name: 'Arma Mágica', spellLevel: 2, left: 'Toque · 1 hora' }, ALLANZAR_PHB['arma-magica'], 2);
  igual('Arma Mágica con espacio de nivel 4: +2', [mag4.atqArma, mag4.danoArma], [2, 2]);
  const ayuda = buffDeConjuro({ key: 'k', name: 'Ayuda', spellLevel: 2, left: '8 horas' }, ALLANZAR_PHB.ayuda, 1);
  igual('Ayuda con espacio de nivel 3: +10 PG máx.', ayuda.hpMax, 10);
  igual('Favor Divino: +1d4 radiante al impactar', tiradaExtraDe(buffDeConjuro({ key: 'k', name: 'Favor Divino', spellLevel: 1 }, ALLANZAR_PHB['favor-divino'], 0)).dmg, '+1d4');
  igual('Piel de Piedra: resistencias', buffDeConjuro({ key: 'k', name: 'Piel de Piedra', spellLevel: 4 }, ALLANZAR_PHB['piel-piedra'], 0).resist, ['contundente', 'cortante', 'perforante']);
  ok('Escudo termina al empezar tu turno', buffDeConjuro({ key: 'k', name: 'Escudo', spellLevel: 1 }, ALLANZAR_PHB.escudo, 0)?.hastaTurno);
  const ef = efectosActivos([{ id: 'furia' }, { id: 'hechiceria-innata' }, { id: 'cancion-espada' }], { mods: { INT: 3 }, rageDmg: 2 });
  igual('Furia publica sus resistencias', ef.resist, ['contundente', 'cortante', 'perforante']);
  igual('Hechicería Innata: +1 CD y Ventaja en conjuros', [ef.cdConj, ef.ventConj.length], [1, 1]);
  igual('Canción de la espada: +10 pies', ef.vel, 10);
  igual('Orientación da 1d4 a una prueba', apoyoDe({ name: 'Orientación' })?.caras, 4);
  igual('Resistencia ya no es un dado de salvación', apoyoDe({ name: 'Resistencia' }), null);
  const pal = derive({ ...newCharacter(), classId: 'paladin', subclassId: 'venganza', level: 6, scoreMethod: 'compra', scoresAre: 'base', scores: { FUE: 15, DES: 8, CON: 15, INT: 8, SAB: 8, CAR: 15 } });
  ok('Aura de Protección suma CAR a las salvaciones del paladín', pal.bonoSalv.fuentes.some(([n, v]) => n === 'Aura de Protección' && v === pal.m.CAR));

  // ---------- Shillelagh: garrote o bastón con la aptitud mágica (ataque y daño) y dado por nivel
  const shlPj = (level, extra = {}) => buildDeck({ ...newCharacter(), classId: 'druida', level, spells: ['shillelagh'], weapons: ['baston', 'daga'], scoreMethod: 'compra', scoresAre: 'base', scores: { FUE: 8, DES: 14, CON: 14, INT: 8, SAB: 15, CAR: 10 }, ...extra });
  const shl5 = shlPj(5);
  const baston = shl5.rolls.find((r) => r.key === 'wpn_baston');
  ok('Bastón: sin Shillelagh tira con FUE', /FUE|Fuerza/.test(JSON.stringify(baston.desglose)));
  igual('Shillelagh nv 5: ataque con SAB', baston.shl?.hit, `+${shl5.d.m.SAB + shl5.d.prof}`);
  igual('Shillelagh nv 5: 1d10 + SAB al daño', baston.shl?.dmg, `1d10+${shl5.d.m.SAB}`);
  ok('La daga no cambia', !shl5.rolls.find((r) => r.key === 'wpn_daga').shl);
  igual('Shillelagh nv 1: 1d8', shlPj(1).rolls.find((r) => r.key === 'wpn_baston').shl?.dmg, `1d8+${shl5.d.m.SAB}`);
  igual('Shillelagh nv 17: 2d6', shlPj(17).rolls.find((r) => r.key === 'wpn_baston').shl?.dmg.split('+')[0], '2d6');
  ok('Sin el truco no hay versión Shillelagh', !shlPj(5, { spells: [] }).rolls.find((r) => r.key === 'wpn_baston').shl);
  const bShl = buffDeConjuro({ key: 'spell_shillelagh', name: 'Shillelagh', spellLevel: 0, left: 'Personal · 1 min' }, ALLANZAR_PHB.shillelagh, 0);
  ok('Lanzar Shillelagh deja el efecto activo', bShl?.shillelagh === true);

  // ---------- Rasgos que no tenían cómo usarse: usos leídos del pie o del texto, dados psiónicos, Inspiración
  const mazo = (classId, subclassId, level) => buildDeck({ ...newCharacter(), classId, subclassId, level, scoreMethod: 'compra', scoresAre: 'base', scores: { FUE: 10, DES: 14, CON: 12, INT: 15, SAB: 15, CAR: 15 } });
  const carta = (m, n) => m.cards.find((c) => c.name === n);
  const exp = mazo('explorador', 'cazador', 14);
  igual('Velo de la Naturaleza: usos = SAB por DL', carta(exp, 'Velo de la Naturaleza')?.uses, { n: Math.max(1, exp.d.m.SAB), rest: 'DL' });
  const psi = mazo('guerrero', 'guerrero-psionico', 15); const rp = reservasDe(psi.cards);
  igual('Poder Psiónico es una reserva (2 × competencia, 1 vuelve en DC)', carta(psi, 'Poder Psiónico')?.uses, { n: 2 * psi.d.prof, rest: 'DL', short: 1 });
  igual('Campo Protector gasta un dado psiónico', costeDe(carta(psi, 'Campo Protector'), rp), { reserva: 'psionico', n: 1 });
  igual('Movimiento Telequinético: 1/DC o un dado', [carta(psi, 'Movimiento Telequinético')?.uses?.rest, costeDe(carta(psi, 'Movimiento Telequinético'), rp)?.alternativa], ['DC', true]);
  const luz = mazo('clerigo', 'luz', 17);
  igual('Corona de Luz: usos = SAB (leídos del texto)', carta(luz, 'Corona de Luz')?.uses?.n, Math.max(1, luz.d.m.SAB));
  const gla = mazo('bardo', 'glamur', 6);
  igual('Manto de Inspiración gasta Inspiración Bárdica', costeDe(carta(gla, 'Manto de Inspiración'), reservasDe(gla.cards))?.reserva, 'inspiracion');
  const dev = mazo('paladin', 'devocion', 20);
  igual('Nimbo Sagrado 1/DL', carta(dev, 'Nimbo Sagrado')?.uses, { n: 1, rest: 'DL' });
  const cel = mazo('brujo', 'celestial', 6);
  igual('Luz Sanadora: reserva de 1 + nivel d6', carta(cel, 'Luz Sanadora')?.uses?.n, 7);
  const cps = mazo('picaro', 'cuchilla-psiquica', 5);
  const rc = cps.rolls.find((r) => r.name === 'Cuchillas Psíquicas');
  igual('Cuchillas Psíquicas se tiran desde la carta', [rc?.key, rc?.dmg, rc?.opciones?.[1]?.dmg], [carta(cps, 'Cuchillas Psíquicas')?.key, `1d6+${cps.d.m.DES}`, `1d4+${cps.d.m.DES}`]);

  return { nombre: 'Conjuros del club automáticos', total, problemas };
}
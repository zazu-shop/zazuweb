// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\mazoReglas.prueba.js
// Reglas del modo mazo (PHB 2024): conjuros a nivel superior, armadura sin entrenamiento y Desventaja por
// característica, y que cada conjuro con dados que sube por nivel tenga cómo subir.
import { newCharacter, buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { SPELLS } from '../../src/pages/cartas/dnd/datos/dndData';
import { escalarTirada, escalaDe, sumarDados } from '../../src/pages/cartas/dnd/reglas/escalaConjuros';
import { ajustarTirada, carDeTirada } from '../../src/pages/cartas/dnd/reglas/condiciones';
import { ESTADOS, estadosDisponibles } from '../../src/pages/cartas/dnd/reglas/estadosMazo';
import { contadorDe } from '../../src/pages/cartas/dnd/reglas/contadores';

export default function probar() {
  let total = 0; const problemas = [];
  const igual = (que, a, b) => { total++; if (JSON.stringify(a) !== JSON.stringify(b)) problemas.push(`${que}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`); };

  // Sumar dados
  igual('8d6 +2×1d6', sumarDados('8d6', '1d6', 2), '10d6');
  igual('1d10+2d6 +1d6', sumarDados('1d10+2d6', '1d6', 1), '1d10+3d6');
  igual('+2d8 +1d8', sumarDados('+2d8', '1d8', 1), '+3d8');
  igual('2d8+3 +2d8', sumarDados('2d8+3', '2d8', 1), '4d8+3');
  igual('1d4+1 sin d6', sumarDados('1d4+1', '1d6', 1), '1d4+1+1d6');

  // Escalar tiradas reales del mazo
  const mago = buildDeck({ ...newCharacter(), classId: 'mago', level: 9, spells: ['bola-fuego', 'proyectil-magico', 'rayo-abrasador', 'falsa-vida', 'cuchillo-hielo', 'mortaja-espiritual'], scores: { FUE: 8, DES: 14, CON: 14, INT: 16, SAB: 10, CAR: 8 } });
  const carta = (id) => mago.cards.find((c) => c.spellId === id);
  const tir = (id) => mago.rolls.find((r) => r.key === carta(id)?.key);
  igual('Bola de Fuego Nv 5', escalarTirada(tir('bola-fuego'), carta('bola-fuego'), 5).dmg, '10d6');
  igual('Bola de Fuego Nv 3 igual', escalarTirada(tir('bola-fuego'), carta('bola-fuego'), 3).dmg, '8d6');
  igual('Proyectil Mágico Nv 3: 5 dardos', escalarTirada(tir('proyectil-magico'), carta('proyectil-magico'), 3).veces, 5);
  igual('Rayo Abrasador Nv 4: 5 rayos', escalarTirada(tir('rayo-abrasador'), carta('rayo-abrasador'), 4).veces, 5);
  igual('Falsa Vida Nv 3: +10', escalarTirada(tir('falsa-vida'), carta('falsa-vida'), 3).dmg, '2d4+14');
  const ch = escalarTirada(tir('cuchillo-hielo'), carta('cuchillo-hielo'), 2);
  igual('Cuchillo de Hielo Nv 2: sube el frío', ch.partes.map((p) => p.dmg), ['1d10', '3d6']);
  // Revisados con el SRD 5.2 / Manual 2024
  const clerigo = buildDeck({ ...newCharacter(), classId: 'clerigo', level: 11, spells: ['golpe-flamigero', 'arma-elemental'], prepared: ['golpe-flamigero'], scores: { FUE: 10, DES: 10, CON: 14, INT: 10, SAB: 16, CAR: 10 } });
  const cf = clerigo.cards.find((c) => c.spellId === 'golpe-flamigero'); const rf = clerigo.rolls.find((r) => r.key === cf?.key);
  igual('Golpe Flamígero base 5d6+5d6', rf?.dmg, '5d6+5d6');
  igual('Golpe Flamígero Nv 6: sube fuego y radiante', escalarTirada(rf, cf, 6).partes.map((p) => p.dmg), ['6d6', '6d6']);
  igual('Arma Elemental Nv 5', escalarTirada({ name: 'Arma Elemental', dmg: '+1d4' }, { kind: 'spell', spellLevel: 3, spellId: 'arma-elemental' }, 5).dmg, '+2d4');
  igual('Arma Elemental Nv 7', escalarTirada({ name: 'Arma Elemental', dmg: '+1d4' }, { kind: 'spell', spellLevel: 3, spellId: 'arma-elemental' }, 8).dmg, '+3d4');
  igual('Curar +10 por nivel', escalaDe('curar', ''), { fijo: 10 });
  // Conjuros de los libros del club: «Nivel superior: +1d8 a ambos daños por nivel por encima de 2.»
  igual('club +1d10', escalaDe('', 'Daño 3d10. <b>Nivel superior:</b> +1d10 por nivel por encima de 3.'), { d: '1d10' });
  igual('club ambos', escalaDe('', '<b>Nivel superior:</b> +1d8 a ambos daños por nivel por encima de 1.'), { d: '1d8', todas: true });
  igual('club esferas', escalaDe('', '<b>Nivel superior:</b> +1 esfera por nivel por encima de 6.'), { veces: 1, que: 'esfera' });
  // Subclase de otro libro que empieza en nivel 1 (World of Warcraft) y rasgo que reemplaza uno de la clase
  const temprana = { name: 'Juramento de prueba', libro: 'wow', rasgos: [{ level: 1, name: 'Espiral', cost: 'BA', desc: 'Curas o dañas.' }, { level: 2, name: 'Golpe Rúnico', cost: 'Pasiva', desc: 'Lanzas tu runa. Reemplaza a Golpe del Paladín.' }, { level: 3, name: 'Runas', cost: 'Pasiva', desc: 'Grabas runas.' }] };
  const pal = (level) => buildDeck({ ...newCharacter(), classId: 'paladin', level, useCustomSubclass: true, customSubclass: temprana });
  igual('subclase temprana en nivel 1', pal(1).d.sub?.name, 'Juramento de prueba');
  igual('reemplaza a Golpe del Paladín', pal(2).cards.some((c) => c.name === 'Golpe del Paladín'), false);
  igual('subclase normal sigue en 3', buildDeck({ ...newCharacter(), classId: 'paladin', level: 2 }).d.sub, null);
  // Contadores de conjuros lanzados
  igual('Prayer of Mending Nv 3: 5', contadorDe({ key: 'k', name: 'Prayer of Mending', spellLevel: 3 }, 3)?.total, 5);
  igual('Prayer of Mending Nv 5: 7', contadorDe({ key: 'k', name: 'Prayer of Mending', spellLevel: 3 }, 5)?.total, 7);
  igual('Imagen Múltiple: 3 aunque suba', contadorDe({ key: 'k', name: 'Imagen Múltiple', spellLevel: 2 }, 4)?.total, 3);
  igual('Esferas de Elminster Nv 8: 8', contadorDe({ key: 'k', name: "Elminster's Effulgent Spheres", spellLevel: 6 }, 8)?.total, 8);
  igual('Bola de Fuego sin contador', contadorDe({ key: 'k', name: 'Bola de Fuego', spellLevel: 3 }, 3), null);
  // Reserva de dados en el texto (Death Coil: 1 + CAR d8 por descanso largo)
  const dk = buildDeck({ ...newCharacter(), classId: 'paladin', level: 3, scores: { FUE: 15, DES: 10, CON: 14, INT: 8, SAB: 10, CAR: 16 }, useCustomSubclass: true, customSubclass: { name: 'Hoja', rasgos: [{ level: 1, name: 'Espiral de Muerte', cost: 'BA', desc: 'Tienes una reserva de 1 + CAR d8 por descanso largo.' }] } });
  igual('reserva 1 + CAR', dk.cards.find((c) => c.name === 'Espiral de Muerte')?.uses?.n, 4);
  // Objetos mágicos del baúl que cambian una característica
  const conObj = (car, sint = true) => buildDeck({ ...newCharacter(), classId: 'guerrero', scores: { FUE: 14, DES: 12, CON: 14, INT: 10, SAB: 10, CAR: 10 }, baul: { xp: 0, monedas: {}, objetos: [{ id: 'o1', nombre: 'Objeto', magico: true, sintonia: true, sintonizado: sint, car }] } }).d.scores;
  igual('Guanteletes: FUE queda en 19', conObj({ ab: 'FUE', modo: 'fija', n: 19 }).FUE, 19);
  igual('sin sintonizar no cuenta', conObj({ ab: 'FUE', modo: 'fija', n: 19 }, false).FUE, 14);
  igual('queda en 19 no baja una más alta', conObj({ ab: 'CON', modo: 'fija', n: 13 }).CON, 14);
  igual('suma 2 hasta 15', conObj({ ab: 'FUE', modo: 'suma', n: 2, tope: 15 }).FUE, 15);
  igual('Nombre con nivel', escalarTirada(tir('bola-fuego'), carta('bola-fuego'), 4).name, 'Bola de Fuego (Nv 4)');

  // Cada conjuro del Manual cuyo texto dice que sube por nivel tiene cómo subir
  SPELLS.filter((s) => s.lvl > 0 && /por (?:cada )?nivel(?: de espacio)? superior/i.test(s.desc)).forEach((s) => {
    total++;
    if (!escalaDe(s.id, s.desc) && !/bestia|dardo|criatura|objetivo/i.test(s.desc)) problemas.push(`${s.id}: dice que sube por nivel y no se puede escalar`);
  });

  // Armadura sin entrenamiento
  const sinComp = buildDeck({ ...newCharacter(), classId: 'mago', level: 3, armorId: 'placas', scores: { FUE: 15, DES: 12, CON: 14, INT: 16, SAB: 10, CAR: 8 } }).d;
  igual('mago con placas: sin entrenamiento', sinComp.armaduraSinComp, ['Placas']);
  const conComp = buildDeck({ ...newCharacter(), classId: 'guerrero', level: 3, armorId: 'placas', shield: true, scores: { FUE: 15, DES: 12, CON: 14, INT: 8, SAB: 10, CAR: 8 } }).d;
  igual('guerrero con placas y escudo: sí sabe', conComp.armaduraSinComp, []);
  const escudoMago = buildDeck({ ...newCharacter(), classId: 'mago', level: 1, shield: true }).d;
  igual('mago con escudo', escudoMago.armaduraSinComp, ['Escudo']);

  // Característica de cada tirada y Desventaja por ella
  igual('salvación DES', carDeTirada({ tipo: 'golpe', titulo: 'Salvación de Destreza', prueba: 'Tirada de salvación' }), 'DES');
  igual('habilidad Atletismo', carDeTirada({ tipo: 'golpe', titulo: 'Atletismo', prueba: 'Prueba de habilidad · Fuerza' }), 'FUE');
  igual('ataque con FUE', carDeTirada({ tipo: 'golpe', titulo: 'Espada', desglose: [['Fuerza', 3], ['Competencia', 2]] }), 'FUE');
  igual('iniciativa', carDeTirada({ tipo: 'golpe', titulo: 'Iniciativa', prueba: 'Iniciativa' }), 'DES');
  const desv = { FUE: ['Placas sin entrenamiento'], DES: ['Placas sin entrenamiento'] };
  igual('Desventaja en ataque FUE', ajustarTirada({ tipo: 'golpe', golpe: 5, titulo: 'Espada', desglose: [['Fuerza', 3]] }, [], 0, desv).ventaja, 'desventaja');
  igual('sin Desventaja en INT', ajustarTirada({ tipo: 'golpe', golpe: 5, titulo: 'Salvación de Inteligencia', prueba: 'Tirada de salvación' }, [], 0, desv).ventaja || 'normal', 'normal');
  igual('no repite la nota', ajustarTirada({ tipo: 'golpe', golpe: 1, titulo: 'Sigilo', prueba: 'Prueba de habilidad · Destreza', ventaja: 'desventaja', notasVentaja: ['Desventaja por Placas sin entrenamiento'] }, [], 0, desv).notasVentaja.length, 1);

  // Estados que terminan al quedar Incapacitado, y Esquivar para cualquiera
  ['furia', 'esquivar', 'cancion-espada', 'forma-salvaje'].forEach((id) => igual(`${id} termina incapacitado`, !!ESTADOS.find((x) => x.id === id)?.finIncap, true));
  const esq = estadosDisponibles([]).find((x) => x.id === 'esquivar');
  igual('Esquivar sin carta', esq?.nombre, 'Esquivar');
  return { nombre: 'Reglas del modo mazo', total, problemas };
}
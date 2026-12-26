// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\mochila.prueba.js
// Mochila: pesos del PHB 2024, paquetes, equipo inicial de clase y trasfondo, y capacidad de carga.
import { capacidadDe, cargaDe, noCabe, abrir, juntar, equipoInicial, opcionesClase, opcionesTrasfondo, pesoItems, elegirEn, pesoDeRef, precioEnPc, precioDe, sumarMonedas, textoMonedas } from '../../src/pages/cartas/dnd/reglas/mochila';
import { PRECIO_ARMA } from '../../src/pages/cartas/dnd/datos/equipo';
import { OBJETOS, PAQUETES, EQUIPO_CLASE, EQUIPO_TRASFONDO, PESO_ARMA, objetoDe } from '../../src/pages/cartas/dnd/datos/equipo';
import { WEAPONS, BACKGROUNDS, CLASSES } from '../../src/pages/cartas/dnd/datos/dndData';
import { derive, newCharacter } from '../../src/pages/cartas/dnd/reglas/dndCalc';

export default function probar() {
  let total = 0; const problemas = [];
  const igual = (nombre, real, esperado) => { total++; if (JSON.stringify(real) !== JSON.stringify(esperado)) problemas.push(`${nombre}: da ${JSON.stringify(real)}, se esperaba ${JSON.stringify(esperado)}`); };
  const ok = (nombre, v) => { total++; if (!v) problemas.push(nombre); };

  // ---------- Datos completos
  WEAPONS.forEach((w) => ok(`Peso del arma ${w.name}`, PESO_ARMA[w.id] != null));
  Object.entries(PAQUETES).forEach(([id, l]) => {
    l.forEach(([r]) => ok(`${id}: ${r} existe`, !!objetoDe(r)));
    // El peso del paquete abierto es el del libro
    igual(`Peso de ${objetoDe(id).name}`, pesoItems(abrir(id)), objetoDe(id).peso);
  });
  const refOk = (r) => r === '$' || r === 'herr' || r === 'escudo' || r.startsWith('elegir:') || (r.startsWith('a:') && WEAPONS.some((w) => w.id === r.slice(2))) || r.startsWith('r:') || !!objetoDe(r);
  Object.entries(EQUIPO_CLASE).forEach(([c, ops]) => { ok(`Clase ${c} existe`, !!CLASSES[c]); Object.values(ops).flat().forEach(([r]) => ok(`${c}: ${r}`, refOk(r))); });
  Object.entries(EQUIPO_TRASFONDO).forEach(([b, l]) => { ok(`Trasfondo ${b} existe`, !!BACKGROUNDS[b]); l.forEach(([r]) => ok(`${b}: ${r}`, refOk(r))); });
  ok('Los 16 trasfondos tienen equipo', Object.keys(BACKGROUNDS).every((b) => EQUIPO_TRASFONDO[b]));
  ok('Ids de objetos únicos', new Set(OBJETOS.map((x) => x.id)).size === OBJETOS.length);

  // ---------- Capacidad de carga
  const pj = (extra) => ({ ...newCharacter(), scoresAre: 'total', ...extra });
  igual('FUE 15 mediano: 225 lb', capacidadDe(derive(pj({ scores: { FUE: 15, DES: 10, CON: 10, INT: 10, SAB: 10, CAR: 10 } }))).lb, 225);
  igual('Goliat (Complexión Poderosa): × 2', capacidadDe(derive(pj({ speciesId: 'goliat', scores: { FUE: 15, DES: 10, CON: 10, INT: 10, SAB: 10, CAR: 10 } }))).lb, 450);
  igual('Mediano (Pequeño): igual que Mediano', capacidadDe(derive(pj({ speciesId: 'mediano', scores: { FUE: 10, DES: 10, CON: 10, INT: 10, SAB: 10, CAR: 10 } }))).lb, 150);

  // ---------- Equipo inicial
  igual('Guerrero tiene A, B y C', opcionesClase('guerrero').map((x) => x.k), ['A', 'B', 'C']);
  const g = pj({ classId: 'guerrero', backgroundId: 'soldado', weapons: [], armorId: 'ninguna', shield: false });
  const r = equipoInicial(g, 'A', 'A');
  igual('Guerrero A: armadura puesta', r.armorId, 'mallas');
  igual('Guerrero A + Soldado: armas', r.weapons, ['gran-espada', 'mangual', 'jabalina', 'lanza', 'arco-corto']);
  igual('7 jabalinas de repuesto', r.items.find((x) => x.ref === 'a:jabalina')?.cant, 7);
  igual('Oro: 4 + 14', r.oro, 18);
  ok('El paquete se abre (10 antorchas)', juntar(r.items).find((x) => x.ref === 'antorcha')?.cant === 10);
  ok('Soldado: juego a elegir', r.items.some((x) => x.elegir === 'juego'));
  const conR = { ...g, weapons: r.weapons, armorId: r.armorId, shield: r.shield, mochila: { items: juntar(r.items) } };
  const c = cargaDe(conR, derive({ ...conR, scores: { FUE: 15, DES: 10, CON: 14, INT: 10, SAB: 10, CAR: 10 } }));
  // 55 mallas + 6 + 2 + 2 + 3 + 2 puestas; 7 jabalinas (14), mazmorras 55, 20 flechas (1), kit 3, carcaj 1, ropa 4, dados 0
  igual('Peso puesto', c.fijo, 70);
  igual('Peso en la mochila', c.enMochila, 78);
  ok('Cabe con FUE 15', !c.excedido);
  ok('Cabe un barril (70 lb) con 77 libres', !noCabe(c, pesoDeRef('barril')));
  ok('No caben dos barriles', !!noCabe(c, pesoDeRef('barril', 2)));
  igual('Opción B de clase: solo oro', equipoInicial(g, 'C', 'B').oro, 205);
  const lleva = equipoInicial({ ...g, weapons: ['gran-espada'], armorId: 'tachonado' }, 'A', 'B');
  igual('Si ya tenía la gran espada, no se repite', lleva.weapons.filter((x) => x === 'gran-espada').length, 1);
  ok('Con otra armadura puesta, la del kit va a la mochila', lleva.armorId === 'tachonado' && lleva.items.some((x) => x.ref === 'r:mallas'));
  igual('Trasfondo propio: solo 50 po', opcionesTrasfondo({ backgroundId: '' }).map((x) => x.k), ['B']);
  const art = equipoInicial(pj({ classId: 'bardo', backgroundId: 'artista', weapons: [] }), 'A', 'A');
  igual('Bardo artista: dos instrumentos a elegir', art.items.filter((x) => x.elegir === 'instrumento').length, 2);
  const laud = elegirEn(art.items.find((x) => x.elegir), 'laud');
  igual('Elegir laúd', [laud.nombre, laud.peso, laud.elegir], ['Laúd', 2, 'instrumento']);
  const cri = equipoInicial(pj({ classId: 'picaro', backgroundId: 'criminal', weapons: [] }), 'A', 'A');
  igual('Pícaro criminal: 2 dagas de clase + 2 del trasfondo (1 en armas, 3 de repuesto)', cri.items.filter((x) => x.ref === 'a:daga').reduce((t, x) => t + x.cant, 0), 3);

  // ---------- Vender
  WEAPONS.forEach((w) => ok(`Precio del arma ${w.name}`, precioEnPc(PRECIO_ARMA[w.id]) > 0));
  igual('25 po en cobre', precioEnPc('25 po'), 2500);
  igual('Flecha: 1 po / 20', precioEnPc('1 po / 20'), 5);
  igual('Precio del catálogo de placas (1.500 po)', precioDe({ ref: 'r:placas' }), 150000);
  igual('Precio por nombre (objeto del baúl)', precioDe({ nombre: 'Cuerda (50 pies)' }), 100);
  igual('Sumar 1234 pc al baúl', sumarMonedas({ po: 5, pa: 1, pc: 0 }, 1234), { po: 17, pa: 4, pc: 4 });
  igual('Texto de monedas', textoMonedas(1255), '12 po 5 pa 5 pc');

  return { nombre: 'Mochila y equipo', total, problemas };
}
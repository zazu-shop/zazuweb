// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\caSinArmadura.prueba.js
// Defensas sin armadura de los rasgos del club: Esplendor del genio (Oath of the Noble Genies, HoF) da CA base
// 10 + DES + CAR sin armadura, también con escudo; con armadura no cuenta y no se suma a otras CA base.
import { derive, newCharacter } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { textoEfecto } from '../../src/pages/cartas/dnd/reglas/dndEfectos';

export default function probar() {
  let total = 0; const problemas = [];
  const igual = (n, a, b) => { total++; if (JSON.stringify(a) !== JSON.stringify(b)) problemas.push(`${n}: da ${JSON.stringify(a)}, se esperaba ${JSON.stringify(b)}`); };
  const genio = (extra = {}) => derive({ ...newCharacter(), classId: 'paladin', level: 3, armorId: 'ninguna', shield: false,
    scores: { FUE: 10, DES: 16, CON: 14, INT: 8, SAB: 10, CAR: 16 }, useCustomSubclass: true,
    customSubclass: { name: 'Oath of the Noble Genies', rasgos: [{ id: 'r1', level: 3, name: "Genie's Splendor", desc: '' }] }, ...extra });
  igual('Paladín 3 noble genio, DES +3 y CAR +3, sin armadura: CA 16', genio().ac, 16);
  igual('Con escudo: 18 (lo permite)', genio({ shield: true }).ac, 18);
  igual('Con armadura de cuero: no cuenta (11 + 3)', genio({ armorId: 'cuero' }).ac, 14);
  igual('Nivel 2 (sin subclase aún): 10 + DES', genio({ level: 2 }).ac, 13);
  igual('Texto del efecto', textoEfecto({ t: 'caSinArmadura', ab: 'CAR', escudo: true }), 'Sin armadura: CA 10 + DES + CAR');
  return { nombre: 'CA sin armadura de rasgos del club', total, problemas };
}

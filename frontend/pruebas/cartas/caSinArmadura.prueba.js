// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\caSinArmadura.prueba.js
// CA y PG que dan los rasgos: Esplendor del genio (HoF) y Juego de Pies (Danza) como CA base sin armadura; rasgos que
// curan o dan PG temporales con su tirada en «Curación»; Furia del Árbol del Mundo y Forma Salvaje del Círculo de la Luna.
import { derive, newCharacter, buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { ESTADOS } from '../../src/pages/cartas/dnd/reglas/estadosMazo';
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
  const pj = { ...newCharacter(), scores: { FUE: 14, DES: 14, CON: 14, INT: 14, SAB: 14, CAR: 16 }, armorId: 'ninguna' };
  igual('Bardo de la Danza 3: 10 + DES + CAR; con escudo no', [derive({ ...pj, classId: 'bardo', subclassId: 'danza', level: 3 }).ac, derive({ ...pj, classId: 'bardo', subclassId: 'danza', level: 3, shield: true }).ac], [15, 14]);
  const cura = (ch) => buildDeck({ ...pj, ...ch }).rolls.filter((r) => r.grupo === 'Curación').map((r) => `${r.name} ${r.dmg} ${r.tipo === 'PG temporales' ? 'temp' : 'PG'}`);
  igual('Guerrero 5: Segundo Aliento', cura({ classId: 'guerrero', level: 5 }), ['Segundo Aliento 1d10+5 PG']);
  igual('Brujo infernal 3: Bendición del Oscuro (CAR + nivel)', cura({ classId: 'brujo', subclassId: 'infernal', level: 3 }), ['Bendición del Oscuro 6 temp']);
  igual('Explorador 10: Incansable', cura({ classId: 'explorador', subclassId: 'cazador', level: 10 }), ['Incansable 1d8+2 temp']);
  igual('Líder Inspirador (nivel + CAR)', cura({ classId: 'guerrero', level: 4, feats: { 4: { id: 'lider-inspirador', abilities: ['CAR'] } } }), ['Segundo Aliento 1d10+4 PG', 'Líder Inspirador 7 temp']);
  const est = (id) => ESTADOS.find((x) => x.id === id);
  igual('Forma Salvaje: Luna 3 × nivel, otro círculo 1 ×', [est('forma-salvaje').efectos({ nivelDruida: 4, subs: { druida: 'luna' } }).temp, est('forma-salvaje').efectos({ nivelDruida: 4, subs: { druida: 'tierra' } }).temp], [12, 4]);
  igual('Furia del Árbol del Mundo: PG temporales = nivel de Bárbaro', [est('furia').efectos({ niveles: { barbaro: 5 }, subs: { barbaro: 'arbol-del-mundo' } }).temp, est('furia').efectos({ niveles: { barbaro: 5 }, subs: { barbaro: 'berserker' } }).temp], [5, undefined]);
  return { nombre: 'CA y PG de rasgos', total, problemas };
}

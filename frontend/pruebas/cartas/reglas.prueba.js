// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\reglas.prueba.js
// Reglas sueltas con resultado conocido: vetos de la Liga, condiciones, reservas de clase, baúl y espacios.
import { newCharacter, buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { prohibidoLiga, librosActivos } from '../../src/pages/cartas/dnd/datos/ligaT3';
import { ajustarTirada } from '../../src/pages/cartas/dnd/reglas/condiciones';
import { reservasDe, costeDe } from '../../src/pages/cartas/dnd/reglas/recursos';
import { nivelPorXp, objetosActivos } from '../../src/pages/cartas/dnd/reglas/baul';
import { recuperables } from '../../src/pages/cartas/dnd/reglas/recuperarEspacios';

export default function probar() {
  let total = 0; const problemas = [];
  const igual = (nombre, real, esperado) => { total++; if (JSON.stringify(real) !== JSON.stringify(esperado)) problemas.push(`${nombre}: da ${JSON.stringify(real)}, se esperaba ${JSON.stringify(esperado)}`); };

  // Liga: vetos
  igual('Buenas Bayas vetada', !!prohibidoLiga({ name: 'Goodberry' }, 'conjuro'), true);
  igual('House Cannith Heir vetado', !!prohibidoLiga({ name: 'House Cannith Heir' }, 'trasfondo'), true);
  igual('House Agent permitido', prohibidoLiga({ name: 'House Agent' }, 'trasfondo'), '');
  igual('Don Oscuro vetado', !!prohibidoLiga({ name: 'Echoing Soul', tag: 'Dote de Don Oscuro (Dark Gift)' }, 'carta'), true);
  igual('Haunted One permitido', prohibidoLiga({ name: 'Haunted One' }, 'trasfondo'), '');
  igual('2024 libre: todos los libros', librosActivos({}).has('2014'), true);
  igual('Liga: sin 2014', librosActivos({ liga: { activa: true }, libros: ['2014'] }).has('2014'), false);

  // Condiciones
  igual('Envenenado + Invisible se anulan', ajustarTirada({ tipo: 'golpe', titulo: 'Espada', golpe: 5 }, ['envenenado', 'invisible']).ventaja, 'normal');
  igual('Cansancio 2 resta 4', ajustarTirada({ tipo: 'golpe', titulo: 'Espada', golpe: 5 }, [], 2).golpe, 1);
  igual('Apresado: desventaja en salvación de DES', ajustarTirada({ tipo: 'golpe', titulo: 'Salvación de Destreza', prueba: 'Tirada de salvación', golpe: 2 }, ['apresado']).ventaja, 'desventaja');

  // Reservas de clase
  const monje = buildDeck({ ...newCharacter(), classId: 'monje', level: 5 });
  const res = reservasDe(monje.cards);
  igual('Monje 5 tiene 5 puntos', res.monje?.card.uses.n, 5);
  igual('Golpe Aturdidor cuesta 1 punto', costeDe(monje.cards.find((c) => c.name === 'Golpe Aturdidor'), res), { reserva: 'monje', n: 1 });

  // Baúl y espacios
  igual('900 XP es nivel 3', nivelPorXp(900), 3);
  igual('Objeto sin sintonizar no suma', objetosActivos({ objetos: [{ magico: true, sintonia: true, sintonizado: false, bonos: { ca: 1 } }] }).length, 0);
  igual('Recuperables hasta nivel 2', recuperables([4, 3, 2], { 1: 2, 3: 1 }, 2), [{ nivel: 1, gastados: 2 }]);
  const conAnillo = buildDeck({ ...newCharacter(), classId: 'mago', level: 5, baul: { objetos: [{ nombre: 'Anillo', magico: true, sintonia: true, sintonizado: true, bonos: { ca: 1 } }] } }).d.ac;
  igual('Anillo de Protección +1 CA', conAnillo - buildDeck({ ...newCharacter(), classId: 'mago', level: 5 }).d.ac, 1);
  return { nombre: 'Reglas sueltas', total, problemas };
}
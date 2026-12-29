// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\liga.prueba.js
// La Liga por temporadas: todo sale de datos/liga.js (la temporada activa), lo general queda en libros.js y los
// personajes de una temporada anterior se reconocen.
import * as L from '../../src/pages/cartas/dnd/datos/liga';
import { LIBROS } from '../../src/pages/cartas/dnd/datos/libros';

export default function probar() {
  let total = 0;
  const problemas = [];
  const ok = (n, c) => { total += 1; if (!c) problemas.push(n); };

  const faltan = ['LIGA', 'LIBROS', 'LIBROS_DM', 'libroDe', 'libroEn', 'librosActivos', 'librosDelModo', 'opcionesLibro', 'prohibidoLiga', 'faccionLiga',
    'religionLiga', 'nivelInicioLiga', 'beneficiosLiga', 'cartasLiga', 'avisosLiga', 'emblemaFaccion', 'NOMBRES_BENEFICIO', 'RETRATOS', 'FONDO_MAPA',
    'TEMPORADAS', 'temporadaDe', 'nombreTemporada'].filter((k) => L[k] === undefined);
  ok(`liga.js exporta todo lo de antes (faltan: ${faltan.join(', ')})`, !faltan.length);
  ok('Los libros son los de libros.js', L.LIBROS === LIBROS);
  ok('Temporada activa: T3', L.LIGA.id === 'liga-t3' && L.LIGA.corto === 'T3');
  ok('Cada autoridad tiene su retrato', L.LIGA.facciones.every((f) => (f.lore?.autoridades || []).every((a) => a.retrato in L.RETRATOS)));
  ok('Las cartas de la Liga llevan la etiqueta de la temporada', L.cartasLiga({ liga: { activa: true, faccion: 'pravia' } }).every((c) => c.costSub === 'Liga T3'));
  ok('El aviso de facción nombra la temporada', L.avisosLiga({ liga: { activa: true } }, null).some((a) => /T3/.test(a)));
  ok('Personaje sin temporada guardada = T3', L.temporadaDe({ activa: true }) === 'liga-t3');
  ok('Personaje de otra temporada se reconoce', L.temporadaDe({ temporada: 'liga-t2' }) === 'liga-t2' && L.nombreTemporada('liga-t3').startsWith('Temporada 3'));
  ok('Una facción que ya no existe no rompe las cartas', Array.isArray(L.cartasLiga({ liga: { activa: true, faccion: 'faccion-vieja' } })) && L.faccionLiga('faccion-vieja') === null);
  ok('Lo prohibido sigue funcionando', /2014/.test(L.prohibidoLiga({ name: 'Algo', libro: '2014' }, 'carta')));
  return { nombre: 'Liga por temporadas', total, problemas };
}

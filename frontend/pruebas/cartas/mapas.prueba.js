// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\mapas.prueba.js
// Mapas para imprimir: medidas reales, hojas por papel, quién imprime en alta calidad y qué ve cada versión.
import { renderToStaticMarkup } from 'react-dom/server.browser'; // la versión de navegador: el runner de pruebas no empaqueta los módulos de Node
import { createElement } from 'react';
import { planHojas, mmDe, cm, fichasDelNivel, MapaSvg, TAMANOS_CASILLA } from '../../src/pages/cartas/mesa/mapaImpreso';
import { spriteDe } from '../../src/pages/cartas/mesa/sprites';
import { impresionMapa } from '../../src/lib/tallerReglas';
import { CAMPANAS } from '../../src/pages/cartas/mesa/escenasCampana';
import { OBJETOS, nivelVacio, sala, ponerObjeto, ponerPropio, escalarObjeto, girarObjeto } from '../../src/pages/cartas/mesa/reglasTablero';
import { mejorarPixeles, aFilas, deFilas, desdeSprite, reescalar, CONTORNO_PX } from '../../src/pages/cartas/mesa/objetosPropios';
import { siluetaDe, CONTORNO } from '../../src/pages/cartas/mesa/mapaImpreso';
import { idCuenta } from '../../src/lib/idCuenta';
import { escala2x, escalar, pasadasPara, cuadriculaDeSprite } from '../../src/pages/cartas/mesa/escalaPixel';

export default function probar() {
  const problemas = []; let total = 0;
  const igual = (nombre, a, b) => { total++; if (JSON.stringify(a) !== JSON.stringify(b)) problemas.push(`${nombre}: ${JSON.stringify(a)} (se esperaba ${JSON.stringify(b)})`); };

  igual('Tres tamaños, el estándar es una pulgada', TAMANOS_CASILLA.map((t) => t.mm), [20, 25.4, 30]);
  igual('mm por defecto', mmDe('nada'), 25.4);
  igual('cm con coma', [cm(254), cm(406.4), cm(210)], ['25,4 cm', '40,6 cm', '21 cm']);
  // A4 con márgenes de 10 mm: 190 × 277 útiles → 7 × 10 casillas en estándar (vertical) o 10 × 7 (horizontal)
  const a4 = planHojas(7, 10, 25.4, 'a4');
  igual('7×10 entra en una A4 vertical', [a4.hojas, a4.orient, a4.col, a4.fil], [1, 'vertical', 7, 10]);
  igual('10×7 entra en una A4 horizontal', [planHojas(10, 7, 25.4, 'a4').hojas, planHojas(10, 7, 25.4, 'a4').orient], [1, 'horizontal']);
  igual('16×12 estándar: 4 A4, 2 A3, 1 A2', ['a4', 'a3', 'a2'].map((p) => planHojas(16, 12, 25.4, p).hojas), [4, 2, 1]);
  igual('32×20 estándar: 10 A4, 6 A3, 3 A2', ['a4', 'a3', 'a2'].map((p) => planHojas(32, 20, 25.4, p).hojas), [10, 6, 3]);
  igual('Compacto usa menos hojas que grande', planHojas(32, 20, 20, 'a4').hojas < planHojas(32, 20, 30, 'a4').hojas, true);
  igual('Tamaño armado', [planHojas(16, 12, 25.4).anchoMm, planHojas(16, 12, 25.4).altoMm], [406.4, 304.8]);
  // Cada hoja entra en el papel con su margen
  for (const p of ['a4', 'a3', 'a2']) for (const t of TAMANOS_CASILLA) {
    const pl = planHojas(40, 28, t.mm, p);
    total++; if (pl.col * t.mm > pl.pw - 20 + 1e-6 || pl.fil * t.mm > pl.ph - 20 + 1e-6) problemas.push(`${p} ${t.id}: las casillas no entran en la hoja`);
    total++; if (pl.nx * pl.col < 40 || pl.ny * pl.fil < 28) problemas.push(`${p} ${t.id}: faltan casillas por cubrir`);
  }

  // Quién imprime en alta calidad
  igual('Sin cuenta: gratis', impresionMapa(null, false, 'nv1').alta, false);
  igual('Pase: alta', impresionMapa({ pase_activo: true }, false, 'nv1').alta, true);
  igual('Admin: alta', impresionMapa(null, true, 'nv1').alta, true);
  igual('Mapa desbloqueado: alta solo ese', [impresionMapa({ mapas: ['nv1'] }, false, 'nv1').alta, impresionMapa({ mapas: ['nv1'] }, false, 'nv2').alta], [true, false]);
  igual('Con tokens puede desbloquear', impresionMapa({ tokens_mapa: 2 }, false, 'nv3').puedeDesbloquear, true);
  igual('Tokens negativos (reembolso) no desbloquean', impresionMapa({ tokens_mapa: -3 }, false, 'nv3').puedeDesbloquear, false);

  // Versión de los jugadores: sin trampas ni criaturas escondidas; la del DM, con todo
  let nvTrampa = null; let npcs = [];
  for (const c of CAMPANAS) for (const e of c.escenas) for (const nv of (e.niveles || []).filter(Boolean)) {
    if (!nvTrampa && (nv.obj || []).some((o) => OBJETOS[o?.k]?.trampa) && (e.npcs || []).some((n) => n.oculto && (!n.nivel || n.nivel === nv.id))) { nvTrampa = nv; npcs = e.npcs; }
  }
  igual('Hay un escenario con trampa y criatura escondida', !!nvTrampa, true);
  if (nvTrampa) {
    const fichas = fichasDelNivel(nvTrampa, [], npcs);
    const jug = renderToStaticMarkup(createElement(MapaSvg, { nv: nvTrampa, C: 20, version: 'jugadores', fichas }));
    const dm = renderToStaticMarkup(createElement(MapaSvg, { nv: nvTrampa, C: 20, version: 'dm', fichas }));
    const circulos = (t) => (t.match(/<circle[^>]*fill="#f4efe0"/g) || []).length;
    igual('El DM ve más fichas que los jugadores', circulos(dm) > circulos(jug), true);
    igual('Los jugadores ven las fichas no escondidas', circulos(jug), fichas.filter((f) => !f.oculto).length);
    igual('El DM ve más dibujo (trampas)', dm.length > jug.length, true);
    igual('El SVG se puede usar suelto (xmlns)', jug.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'), true);
  }
  // Fichas desde la mesa: solo las del nivel, con su tamaño
  const ps = [{ id: 'a', nombre: 'Ana', lado: 'grupo', pos: { tx: 2, ty: 3, tn: 'nv1' }, datos: { icono: 'guerrero', nombre: 'Ana' } }, { id: 'o', nombre: 'Ogro', lado: 'enemigo', pos: { tx: 5, ty: 5, tn: 'nv1' }, datos: { sub: 'Grande' } }, { id: 'z', nombre: 'Otro', pos: { tx: 1, ty: 1, tn: 'nv2' } }];
  const f1 = fichasDelNivel({ id: 'nv1' }, ps);
  igual('Fichas del nivel desde la mesa', f1.map((f) => [f.id, f.tam]), [['a', 1], ['o', 2]]);

  // Editor: agrandar objetos, etiquetas y lugares con nombre
  let nv = sala(nivelVacio('Prueba', 16, 12), 0, 0, 16, 12);
  nv = ponerObjeto(nv, 'arbol', 4, 4);
  const arbol = nv.obj.find((o) => o.k === 'arbol');
  let n2 = escalarObjeto(nv, arbol.id, 1);
  const a2 = n2.obj.find((o) => o.id === arbol.id);
  igual('Árbol 2×2 agrandado a 4×4 desde su centro', [a2.w, a2.h, a2.esc, a2.x, a2.y], [4, 4, 2, 3, 3]);
  n2 = escalarObjeto(escalarObjeto(escalarObjeto(n2, arbol.id, 1), arbol.id, 1), arbol.id, 1);
  igual('No pasa de 4 veces (8×8)', [n2.obj.find((o) => o.id === arbol.id).w, n2.obj.find((o) => o.id === arbol.id).esc], [8, 4]);
  const n3 = escalarObjeto(escalarObjeto(n2, arbol.id, -1), arbol.id, -9);
  igual('Achicar vuelve al tamaño base', [n3.obj.find((o) => o.id === arbol.id).w, n3.obj.find((o) => o.id === arbol.id).esc], [2, undefined]);
  const pegado = ponerObjeto(sala(nivelVacio('B', 6, 6), 0, 0, 6, 6), 'arbol', 4, 4);
  const pa = pegado.obj.find((o) => o.k === 'arbol');
  igual('Si no cabe más grande, no cambia', escalarObjeto(escalarObjeto(pegado, pa.id, 1), pa.id, 1) !== pegado && escalarObjeto(escalarObjeto(escalarObjeto(pegado, pa.id, 1), pa.id, 1), pa.id, 1).obj.find((o) => o.id === pa.id).w <= 6, true);
  let conAlfombra = ponerObjeto(sala(nivelVacio('C', 8, 8), 0, 0, 8, 8), 'alfombra', 1, 1);
  conAlfombra = ponerObjeto(conAlfombra, 'etiqueta', 2, 2);
  igual('La etiqueta no borra la alfombra de abajo', conAlfombra.obj.map((o) => o.k).sort(), ['alfombra', 'etiqueta']);
  igual('La etiqueta no tapa ni bloquea', [OBJETOS.etiqueta.paso, OBJETOS.etiqueta.cobertura], ['libre', '']);
  const conNombre = { ...conAlfombra, obj: conAlfombra.obj.map((o) => (o.k === 'etiqueta' ? { ...o, nombre: 'Camino al pueblo' } : o)) };
  const svgE = renderToStaticMarkup(createElement(MapaSvg, { nv: conNombre, C: 20 }));
  igual('La etiqueta sale impresa', svgE.includes('Camino al pueblo'), true);

  // Objetos propios: poner, agrandar y girar con su dibujo
  const dib = aFilas(Array.from({ length: 16 * 16 }, (_, i) => ((i % 16) > 3 && (i % 16) < 12 && i > 64 && i < 192 ? '#8b5a2b' : null)), 16);
  const item = { id: 'pxA', nombre: 'Tótem', w: 1, h: 2, paso: 'bloquea', ...dib };
  let np = ponerPropio(sala(nivelVacio('D', 10, 10), 0, 0, 10, 10), item, 3, 3);
  const op = np.obj.find((o) => o.pid === 'pxA');
  igual('Propio puesto con su tamaño, su dibujo y cómo se cruza', [op.k, op.w, op.h, op.px.f.length, OBJETOS[op.k].paso], ['propiobloquea', 1, 2, 16, 'bloquea']);
  np = escalarObjeto(np, op.id, 1);
  igual('Propio agrandado ×2 (2×4)', [np.obj[np.obj.length - 1].w, np.obj[np.obj.length - 1].h], [2, 4]);
  np = girarObjeto(np, op.id);
  igual('Propio girado (4×2)', [np.obj.find((o) => o.id === op.id).w, np.obj.find((o) => o.id === op.id).h, np.obj.find((o) => o.id === op.id).rot], [4, 2, 90]);
  igual('Propio que no cabe no se pone', ponerPropio(np, { ...item, h: 2 }, 9, 9) === np, true);
  igual('Propio se imprime', renderToStaticMarkup(createElement(MapaSvg, { nv: np, C: 20 })).includes('fill="#8b5a2b"'), true);

  // Mejoras del Taller: contorno alrededor, sombra abajo y luz arriba
  const cuadro = Array.from({ length: 36 }, (_, i) => { const x = i % 6; const y = Math.floor(i / 6); return x >= 1 && x <= 4 && y >= 1 && y <= 4 ? '#808080' : null; });
  const mej = mejorarPixeles(cuadro, 6, 6);
  igual('Contorno en los vacíos que tocan el dibujo', [mej[0 * 6 + 2], mej[5 * 6 + 2], mej[0]], [CONTORNO_PX, CONTORNO_PX, null]);
  igual('Sombra abajo más oscura, luz arriba más clara', parseInt(mej[4 * 6 + 2].slice(1, 3), 16) < 0x80 && parseInt(mej[1 * 6 + 2].slice(1, 3), 16) > 0x80, true);
  igual('Sin mejoras queda igual', mejorarPixeles(cuadro, 6, 6, { sombra: false, contorno: false }), cuadro);
  igual('Filas y paleta van y vuelven', deFilas(aFilas(cuadro, 6).f, aFilas(cuadro, 6).p), cuadro);
  igual('Partir de un dibujo del Taller', desdeSprite('obj-barril', 16, 16).filter(Boolean).length > 40, true);
  igual('Reescalar 16×16 a 32×16', reescalar(cuadro, 6, 6, 12, 6).length, 72);

  // Fichas sin fondo: silueta con contorno de corte y fondo transparente
  const sil = siluetaDe(fichasDelNivel({ id: 'x' }, [], [{ nombre: 'Esqueleto', x: 0, y: 0 }])[0].sprite);
  igual('Silueta con contorno y fondo vacío', !!sil && sil.filas[0].every((c) => c === null || c === CONTORNO) && sil.filas.flat().some((c) => c === null), true);

  // Más píxeles al agrandar (Scale2x)
  const X = '#000'; const O = null;
  const diag = [[X, O], [O, X]];
  igual('Scale2x duplica el tamaño', [escala2x(diag).length, escala2x(diag)[0].length], [4, 4]);
  igual('Scale2x deja igual un bloque de un color', escala2x([[X, X], [X, X]]).flat().every((c) => c === X), true);
  const dragon = cuadriculaDeSprite(spriteDe({ n: 'red dragon', t: 'dragon' }));
  igual('Un sprite de 16 pasa a 64 con dos pasadas', escalar(dragon, 2, 'prueba-dragon').length, 64);
  igual('Pasadas según lo impreso: 2 cm en 16 px → 1; 7,6 cm → 2; 1 cm → 0', [pasadasPara(20), pasadasPara(76), pasadasPara(10)], [1, 2, 0]);
  igual('Como mucho 3 pasadas', pasadasPara(2000), 3);
  const conDetalle = renderToStaticMarkup(createElement(MapaSvg, { nv: np, C: 20, mmCasilla: 25.4 }));
  igual('Con detalle el dibujo propio tiene más rectángulos', (conDetalle.match(/<rect/g) || []).length > (renderToStaticMarkup(createElement(MapaSvg, { nv: np, C: 20 })).match(/<rect/g) || []).length, true);

  // ID de cuenta para préstamos
  igual('ID corto de la cuenta', idCuenta('3f9a12c4-1111-2222-3333-444455556666'), 'ID 3F9A-12C4');
  igual('Sin id, nada', idCuenta(''), '');
  return { nombre: 'Mapas para imprimir', total, problemas };
}

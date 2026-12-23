// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\escenasCampana.js
// 15 campañas y escenas completas con múltiples niveles enlazados (escaleras/trampillas),
// descripciones listas para mostrar en el modo mapa, NPCs y secretos del DM.
import { sala, pintar, ponerObjeto, recortar, ZONAS_BASE_ORIG as ZONAS_BASE, OBJETOS, celda, esPuerta, estirar, tamanoMinimo, ponerPista, transitable, decorarTematica } from './reglasTablero';
import { ZONAS_EXTRA } from './zonasExtra';
import { CAMPANA_EPICA } from './campanaEpica';

function construirNivel(id, nombre, ambiente, w, h, pasos, extra = {}) {
  let nv = {
    id,
    nombre,
    ambiente,
    w,
    h,
    filas: Array.from({ length: h }, () => ' '.repeat(w)),
    obj: [],
    ...extra,
  };
  const o = (k, x, y, girado = false, destino = '') => {
    nv = ponerObjeto(nv, k, x, y, girado, destino);
  };
  const muro = (x0, y0, ww, hh) => {
    nv = sala(nv, x0, y0, ww, hh);
  };
  const p = (ch, ...celdas) => {
    nv = pintar(nv, celdas, ch);
  };
  const suelo = (x0, y0, ww, hh, ch = '.') => {
    const c = [];
    for (let y = y0; y < y0 + hh; y++) {
      for (let x = x0; x < x0 + ww; x++) c.push([x, y]);
    }
    nv = pintar(nv, c, ch);
  };
  pasos({ o, muro, p, suelo });
  const { w: W, h: H, filas, obj } = recortar(nv, 0, 0, w, h);
    return {
    ...nv,
    w: W,
    h: H,
    filas,
    obj: obj.map((o, i) => ({ ...o, id: o.id || `${id}-o${i}` })),
    };
}

function desdeZonaBase(baseId, nivelId, nombre, extra = {}) {
  const z = ZONAS_BASE.find((x) => x.id === `base-${baseId}`);
  if (!z) return null;
  return {
    id: nivelId,
    nombre,
    ambiente: z.datos.ambiente || 'neutro',
    w: z.datos.w,
    h: z.datos.h,
    filas: [...z.datos.filas],
    obj: z.datos.obj.map((o, i) => ({ ...o, id: `${nivelId}-o${i}` })),
    ...extra,
  };
}

// Pone «pasos a otra zona» (puertas que llevan a otro nivel) sobre el suelo junto a una puerta
function conPasos(nv, pasos) {
  if (!nv) return nv;
  const ya = nv.obj.filter((o) => o.k === 'pasaje').length;
  return { ...nv, obj: [...nv.obj.filter((o) => !pasos.some(([x, y]) => o.x === x && o.y === y)), ...pasos.map(([x, y, a], i) => ({ id: `${nv.id}-paso${ya + i}`, k: 'pasaje', x, y, w: 1, h: 1, a }))] };
}

// ------------------------------------------------------------------ 10 CAMPAÑAS
export const CAMPANAS = [
  // 1. La Posada del Cuervo
  {
    id: 'camp-cuervo',
    titulo: '1. La Posada del Cuervo',
    subtitulo: 'Intriga urbana y contrabandistas · Niveles 1–3',
    resumen:
      'Una noche tranquila en la taberna más concurrida del camino destapa una red de túneles, una habitación cerrada con llave y un cargamento prohibido.',
    escenas: [
      {
        id: 'esc-taberna-cuervo',
        nombre: 'Posada del Cuervo (2 pisos + sótano)',
        resumen:
          'Taberna cálida iluminada por velas y una gran chimenea. Arriba están los cuartos de huéspedes; debajo de la barra hay una trampilla hacia la bodega.',
        secretos: [
          'Detrás de los barriles del piso principal hay marcas de arrastre que llevan a la trampilla escondida.',
          'El cofre de la habitación norte tiene una carta sellada con el emblema del barón local.',
        ],
        npcs: [
          { nombre: 'Marta la Posadera', lado: 'neutral', rol: 'Dueña', nota: 'Sabe quién entró anoche, pero teme hablar.', x: 11, y: 3, nivel: 'nv-tab-pb' },
          { nombre: 'Bandido infiltrado', lado: 'enemigo', rol: 'Vigía', nota: 'Sentado cerca de la escalera, vigila quién sube.', x: 3, y: 4, nivel: 'nv-tab-pb' },
          { nombre: 'Rata gigante', lado: 'enemigo', rol: 'Plaga', nota: 'Escondida entre las cajas de la bodega.', x: 4, y: 3, nivel: 'nv-tab-sot', oculto: true },
        ],
        niveles: [
          construirNivel('nv-tab-pb', 'Planta baja — Taberna', 'taberna', 14, 12, ({ muro, p, o }) => {
            muro(0, 0, 14, 12);
            p('d', [6, 11], [7, 11]);
            p('w', [0, 3], [0, 7], [13, 8], [3, 11], [10, 11]);
            o('bar', 11, 1); o('barril', 12, 1); o('barril', 12, 2); o('barril', 12, 3); o('cajas', 12, 5);
            o('chimenea', 4, 1);
            o('mesa', 2, 4); o('banco', 2, 3); o('banco', 2, 5);
            o('mesa', 6, 4); o('banco', 6, 3); o('banco', 6, 5);
            o('mesa', 2, 8); o('banco', 2, 7); o('banco', 2, 9);
            o('mesa', 7, 8); o('banco', 7, 7); o('banco', 7, 9);
            o('escalera', 1, 1, false, 'nv-tab-p1');
            o('trampilla', 10, 5, false, 'nv-tab-sot');
          }),
          construirNivel('nv-tab-p1', 'Piso 1 — Habitaciones', 'madera', 14, 10, ({ muro, p, o }) => {
            muro(0, 0, 14, 10);
            // Muro horizontal que separa las dos habitaciones del pasillo (fila y = 5)
            for (let x = 1; x <= 12; x++) p('#', [x, 5]);
            // Muro vertical que separa la habitación izquierda de la derecha (columna x = 6)
            for (let y = 1; y <= 4; y++) p('#', [6, y]);
            p('D', [3, 5]); p('L', [10, 5]); p('w', [3, 0], [10, 0]);
            o('cama', 1, 1); o('cofre', 5, 1); o('escritorio', 4, 4);
            o('cama', 12, 1); o('ropero', 8, 1); o('mesa', 9, 3);
            o('alfombra', 4, 7, true);
            o('escalera', 1, 7, false, 'nv-tab-pb');
          }),
          construirNivel('nv-tab-sot', 'Sótano — Bodega', 'cripta', 10, 8, ({ muro, o, suelo }) => {
            muro(0, 0, 10, 8);
            suelo(1, 5, 3, 2, 'x');
            o('barril', 1, 1); o('barril', 2, 1); o('cajas', 8, 1); o('cajas', 8, 2);
            o('cofre', 8, 6);
            o('trampilla', 5, 6, false, 'nv-tab-pb');
          }, { esOscuro: true }),
        ],
      },
      {
        id: 'esc-camino-bosque',
        nombre: 'Emboscada en el Camino del Bosque',
        resumen: 'Tramo del camino real bordeado de árboles y rocas. Una carreta detenida junto a una fogata marca el lugar del ataque.',
        secretos: ['En la carreta hay un compartimento falso con un mapa hacia una cripta.'],
        npcs: [{ nombre: 'Explorador enemigo', lado: 'enemigo', rol: 'Arquero', nota: 'Aprovecha la cobertura de las rocas.', x: 14, y: 9, nivel: 'nv-campo-1', oculto: true }],
        niveles: [desdeZonaBase('campo', 'nv-campo-1', 'Claro del camino')],
      },
    ],
  },

  // 2. La Corona y la Cripta
  {
    id: 'camp-corona',
    titulo: '2. La Corona y la Cripta',
    subtitulo: 'Fortaleza real y mausoleo antiguo · Niveles 3–5',
    resumen:
      'El salón del trono guarda un secreto bajo sus losas: una trampilla olvidada desciende directamente hacia la cripta donde descansan los antiguos guardianes.',
    escenas: [
      {
        id: 'esc-trono-cripta',
        nombre: 'Salón del Trono y Cripta Real',
        resumen: 'Un salón monumental flanqueado por columnas de piedra y dos tronos al fondo. Una trampilla lateral lleva a las profundidades del mausoleo.',
        secretos: [
          'El altar de la cripta abre un pasaje cuando se coloca un objeto de oro sobre él.',
          'Uno de los sarcófagos centrales guarda una trampa y el arma del rey.',
        ],
        npcs: [
          { nombre: 'Capitán de la Guardia', lado: 'neutral', rol: 'Comandante', nota: 'Solo deja bajar si el grupo muestra el sello real.', x: 8, y: 4, nivel: 'nv-trono' },
          { nombre: 'Esqueleto guardián', lado: 'enemigo', rol: 'No muerto', nota: 'Despierta si alguien toca el altar.', x: 5, y: 3, nivel: 'nv-cripta-real', oculto: true },
        ],
        niveles: [
          construirNivel('nv-trono', 'Salón del Trono', 'castillo', 18, 14, ({ muro, p, o }) => {
            muro(0, 0, 18, 14);
            p('d', [8, 13], [9, 13]);
            p('w', [0, 4], [0, 9], [17, 4], [17, 9]);
            o('alfombra', 8, 4); o('alfombra', 8, 7); o('alfombra', 8, 10);
            o('trono', 8, 2); o('trono', 9, 2);
            o('brasero', 6, 1); o('brasero', 11, 1);
            [3, 6, 9].forEach((y) => { o('columna', 4, y + 1); o('columna', 13, y + 1); });
            o('mesa', 1, 6, true); o('mesa', 15, 6, true);
            o('estatua', 1, 1); o('estatua', 16, 1);
            o('trampilla', 2, 1, false, 'nv-cripta-real');
          }),
          construirNivel('nv-cripta-real', 'Cripta Real (Subsuelo)', 'cripta', 12, 10, ({ muro, p, o, suelo }) => {
            muro(0, 0, 12, 10); // sellada: solo se entra por la trampilla del salón
            o('altar', 5, 1); o('estatua', 3, 1); o('estatua', 8, 1);
            o('brasero', 4, 2); o('brasero', 7, 2);
            o('sarcofago', 2, 4); o('sarcofago', 4, 4); o('sarcofago', 7, 4); o('sarcofago', 9, 4);
            o('columna', 1, 7); o('columna', 10, 7);
            suelo(8, 7, 2, 2, 'x');
            o('trampilla', 1, 1, false, 'nv-trono');
          }, { esOscuro: true }),
        ],
      },
    ],
  },

  // 3. Sombras sobre la Capilla
  {
    id: 'camp-capilla',
    titulo: '3. Sombras sobre la Capilla',
    subtitulo: 'Misterio rural y culto · Niveles 1–4',
    resumen:
      'Los aldeanos juran que las campanas suenan solas a medianoche. La vieja capilla del pueblo esconde un osario bajo el altar y un cobertizo abandonado.',
    escenas: [
      {
        id: 'esc-capilla-pueblo',
        nombre: 'Capilla, Osario y Cobertizo',
        resumen: 'Una pequeña capilla de piedra con bancos desgastados y un altar polvoriento. A un costado, un cobertizo sirve de escondite.',
        secretos: ['El altar oculta una trampilla hacia el osario; la estatua izquierda es la palanca.'],
        npcs: [{ nombre: 'Hermano Tomás', lado: 'aliado', rol: 'Clérigo', nota: 'Conoce el ritual para sellar la cripta.', x: 5, y: 2, nivel: 'nv-capilla' }],
        niveles: [
          construirNivel('nv-capilla', 'Capilla del pueblo', 'castillo', 10, 12, ({ muro, p, o }) => {
            muro(0, 0, 10, 12);
            p('d', [4, 11], [5, 11]); p('w', [0, 3], [0, 7], [9, 3], [9, 7]);
            o('altar', 4, 1); o('estatua', 1, 1); o('estatua', 8, 1);
            o('brasero', 3, 2); o('brasero', 6, 2);
            [4, 6, 8].forEach((y) => { o('banco', 1, y); o('banco', 6, y); });
            o('trampilla', 4, 2, false, 'nv-osario');
          }),
          construirNivel('nv-osario', 'Osario subterráneo', 'cripta', 10, 8, ({ muro, o }) => {
            muro(0, 0, 10, 8);
            o('sarcofago', 2, 2); o('sarcofago', 7, 2);
            o('altar', 4, 5); o('cofre', 8, 6);
            o('trampilla', 4, 1, false, 'nv-capilla');
          }, { esOscuro: true }),
          desdeZonaBase('cobertizo', 'nv-cobertizo', 'Cobertizo trasero'),
        ],
      },
    ],
  },

  // 4. La Mina Perdida de Roca Roja
  {
    id: 'camp-mina',
    titulo: '4. La Mina de Roca Roja',
    subtitulo: 'Exploración de cuevas · Niveles 1–3',
    resumen:
      'Los mineros desaparecieron tras perforar una veta de cristal brillante. Solo queda el campamento exterior y la galería principal infestada de criaturas.',
    escenas: [
      {
        id: 'esc-mina-entrada',
        nombre: 'Campamento y Galería de la Mina',
        resumen: 'Una explanada con una fogata y una carreta volcada frente a la boca de una cueva húmeda.',
        secretos: ['En el fondo de la galería hay un cofre atrapado bajo los escombros.'],
        npcs: [
          { nombre: 'Capataz herido', lado: 'neutral', rol: 'Sobreviviente', nota: 'Advierte que "algo brilla en la oscuridad".', x: 11, y: 7, nivel: 'nv-mina-ext' },
          { nombre: 'Acechador de cueva', lado: 'enemigo', rol: 'Emboscador', nota: 'Ataca desde las rocas del fondo.', x: 9, y: 3, nivel: 'nv-mina-int', oculto: true },
        ],
        niveles: [
          construirNivel('nv-mina-ext', 'Exterior de la mina', 'bosque', 16, 10, ({ o, suelo }) => {
            suelo(0, 0, 16, 10);
            suelo(10, 2, 3, 2, 'x');
            o('carreta', 2, 4); o('fogata', 6, 5); o('cajas', 8, 2); o('roca', 13, 6); o('arbol', 1, 1);
            o('trampilla', 14, 4, false, 'nv-mina-int');
          }),
          construirNivel('nv-mina-int', 'Galería subterránea', 'cueva', 14, 10, ({ muro, o, suelo }) => {
            muro(0, 0, 14, 10);
            suelo(3, 3, 4, 3, 'x');
            o('roca', 2, 2); o('roca', 10, 6); o('cajas', 5, 7); o('cofre', 11, 1);
            o('trampilla', 1, 4, false, 'nv-mina-ext');
          }, { esOscuro: true }),
        ],
      },
    ],
  },

  // 5. La Torre del Mago Exiliado
  {
    id: 'camp-torre',
    titulo: '5. La Torre del Mago Exiliado',
    subtitulo: 'Arcano y trampas · Niveles 3–6',
    resumen:
      'Una torre circular de piedra abandonada hace décadas. Sus experimentos siguen activos y el laboratorio del segundo piso custodia un grimorio prohibido.',
    escenas: [
      {
        id: 'esc-torre-mago',
        nombre: 'Biblioteca y Laboratorio Arcano',
        resumen: 'Estanterías hasta el techo, un escritorio cubierto de pergaminos y un círculo rúnico bajo una escalera de caracol.',
        secretos: ['Si se gira el estante norte, aparece un cofre con pociones.'],
        npcs: [
          { nombre: 'Gólem de libro', lado: 'enemigo', rol: 'Guardián', nota: 'Solo ataca a quien intenta sacar el grimorio.', x: 6, y: 3, nivel: 'nv-torre-lab' },
        ],
        niveles: [
          construirNivel('nv-torre-pb', 'Planta baja — Biblioteca', 'castillo', 12, 10, ({ muro, p, o }) => {
            muro(0, 0, 12, 10);
            p('L', [5, 9]); p('w', [0, 4], [11, 4]);
            o('estante', 1, 1); o('estante', 4, 1); o('estante', 8, 1);
            o('escritorio', 5, 4); o('alfombra', 5, 6, true);
            o('escalera', 9, 7, false, 'nv-torre-lab');
          }),
          construirNivel('nv-torre-lab', 'Piso 1 — Laboratorio', 'cripta', 12, 10, ({ muro, o }) => {
            muro(0, 0, 12, 10);
            o('altar', 5, 2); o('brasero', 3, 2); o('brasero', 8, 2);
            o('mesa', 1, 5); o('cofre', 1, 1); o('ropero', 9, 1);
            o('escalera', 9, 7, false, 'nv-torre-pb');
          }),
        ],
      },
    ],
  },

  // 6. Náufragos de la Costa Bruma
  {
    id: 'camp-costa',
    titulo: '6. Náufragos de la Costa Bruma',
    subtitulo: 'Supervivencia y piratas · Niveles 2–4',
    resumen:
      'Una tormenta arroja al grupo a una playa desierta. Entre restos de naufragios y rocas costeras se oculta la cueva de los contrabandistas.',
    escenas: [
      {
        id: 'esc-playa-cueva',
        nombre: 'Playa y Cueva de Contrabandistas',
        resumen: 'Arena fría bañada por la marea baja, cajas flotantes y una boca de roca que se adentra en el acantilado.',
        secretos: ['Una de las cajas del barco contiene la brújula mágica del capitán.'],
        npcs: [
          { nombre: 'Pirata vigía', lado: 'enemigo', rol: 'Centinela', nota: 'Da la alarma si lo dejan vivo.', x: 10, y: 4, nivel: 'nv-playa' },
        ],
        niveles: [
          construirNivel('nv-playa', 'Playa de los restos', 'playa', 16, 10, ({ o, suelo }) => {
            suelo(0, 0, 16, 10);
            suelo(0, 7, 16, 3, 'x');
            o('barril', 4, 6); o('cajas', 5, 6); o('roca', 2, 2); o('roca', 12, 3); o('fogata', 8, 5);
            o('trampilla', 14, 2, false, 'nv-cueva-pirata');
          }),
          construirNivel('nv-cueva-pirata', 'Cueva del botín', 'cueva', 10, 8, ({ muro, o }) => {
            muro(0, 0, 10, 8);
            o('cofre', 7, 1); o('cofre', 8, 1); o('barril', 1, 6); o('mesa', 4, 4);
            o('trampilla', 1, 2, false, 'nv-playa');
          }, { esOscuro: true }),
        ],
      },
    ],
  },

  // 7. El Paso de la Nieve Eterna
  {
    id: 'camp-nieve',
    titulo: '7. El Paso de la Nieve Eterna',
    subtitulo: 'Aventura invernal · Niveles 3–5',
    resumen:
      'Una ventisca bloquea el único puente hacia la capital. El grupo debe refugiarse en una cabaña helada que esconde algo bajo el suelo.',
    escenas: [
      {
        id: 'esc-refugio-nieve',
        nombre: 'Cabaña del Paso Helado',
        resumen: 'Nieve espesa rodea un pequeño refugio de madera con la puerta entreabierta y humo saliendo de la chimenea.',
        secretos: ['Las huellas en la nieve no son humanas y rodean la cabaña por el norte.'],
        npcs: [
          { nombre: 'Cazador de hielo', lado: 'neutral', rol: 'Guía', nota: 'Conoce un atajo, pero exige ayuda para recuperar su equipo.', x: 4, y: 3, nivel: 'nv-nieve-cab' },
        ],
        niveles: [
          construirNivel('nv-nieve-ext', 'Exterior nevado', 'nieve', 16, 10, ({ o, suelo }) => {
            suelo(0, 0, 16, 10, 'x');
            suelo(6, 0, 3, 10, '.');
            o('arbol', 2, 2); o('arbol', 12, 6); o('roca', 11, 2); o('fogata', 7, 5);
            o('pasaje', 7, 1, false, 'nv-nieve-cab');
          }),
          construirNivel('nv-nieve-cab', 'Interior de la cabaña', 'madera', 10, 8, ({ muro, p, o }) => {
            muro(0, 0, 10, 8);
            p('D', [4, 7]); p('w', [0, 3], [9, 3]);
            o('chimenea', 4, 1); o('cama', 1, 1); o('mesa', 5, 4); o('cofre', 8, 1);
            o('pasaje', 4, 6, false, 'nv-nieve-ext');
          }),
        ],
      },
    ],
  },

  // 8. La Mansión de los Susurros
  {
    id: 'camp-mansion',
    titulo: '8. La Mansión de los Susurros',
    subtitulo: 'Terror gótico · Niveles 2–5',
    resumen:
      'Dos pisos de madera crujiente, puertas que se cierran solas y un pasillo que no coincide con el exterior.',
    escenas: [
      {
        id: 'esc-mansion-pisos',
        nombre: 'Salón Principal y Dormitorio',
        resumen: 'Una residencia noble abandonada, cubierta de telarañas y retratos que parecen seguir al grupo con la mirada.',
        secretos: ['En el ropero del piso superior hay un pasaje que da a la sala de abajo.'],
        npcs: [
          { nombre: 'Aparición pálida', lado: 'enemigo', rol: 'Espectro', nota: 'Solo se manifiesta si apagan los braseros.', x: 6, y: 2, nivel: 'nv-mans-p1', oculto: true },
        ],
        niveles: [
          construirNivel('nv-mans-pb', 'Vestíbulo', 'madera', 14, 10, ({ muro, p, o }) => {
            muro(0, 0, 14, 10);
            p('D', [6, 9], [7, 9]); p('w', [0, 4], [13, 4]);
            o('alfombra', 6, 4); o('mesa', 2, 2); o('estante', 10, 1); o('chimenea', 5, 1);
            o('escalera', 11, 7, false, 'nv-mans-p1');
          }),
          construirNivel('nv-mans-p1', 'Dormitorio principal', 'cripta', 12, 8, ({ muro, p, o }) => {
            muro(0, 0, 12, 8); // piso de arriba: se llega por la escalera
            o('cama', 1, 1); o('ropero', 9, 1); o('escritorio', 4, 2); o('cofre', 10, 5);
            o('escalera', 9, 5, false, 'nv-mans-pb');
          }, { esOscuro: true }),
        ],
      },
    ],
  },

  // 9. El Gran Granero del Barón
  {
    id: 'camp-granero',
    titulo: '9. El Granero del Barón',
    subtitulo: 'Asedio y rescate · Niveles 1–3',
    resumen:
      'Los bandidos tomaron el granero de las afueras y retienen a los aldeanos. El grupo debe infiltrarse por la ventana o derribar la puerta doble.',
    escenas: [
      {
        id: 'esc-granero-asalto',
        nombre: 'Granero y Patio',
        resumen: 'Pacas de heno, cajas y un yunque sirven de cobertura ideal para un combate rápido.',
        secretos: ['Los prisioneros están ocultos tras el heno del fondo.'],
        npcs: [
          { nombre: 'Líder bandido', lado: 'enemigo', rol: 'Jefe', nota: 'Lucha cerca del yunque y usa el heno para cubrirse.', x: 5, y: 3, nivel: 'nv-granero' },
        ],
        niveles: [desdeZonaBase('cobertizo', 'nv-granero', 'Interior del granero')],
      },
    ],
  },

  // 10. El Pasillo de las Pruebas
  {
    id: 'camp-pruebas',
    titulo: '10. El Pasillo de las Pruebas',
    subtitulo: 'Mazmorra táctica · Niveles 2–6',
    resumen:
      'Un corredor estrecho con trampas diseñado para medir el coraje de los aventureros antes de entrar a la cámara del tesoro.',
    escenas: [
      {
        id: 'esc-pasillo-camara',
        nombre: 'Pasillo Trampa y Cámara Final',
        resumen: 'Un pasillo largo con un brasero en el centro que conduce a una puerta cerrada con llave.',
        secretos: ['La puerta final se abre con una tirada de Destreza (Herramientas de ladrón) o la llave de la cripta.'],
        npcs: [
          { nombre: 'Armadura animada', lado: 'enemigo', rol: 'Guardián', nota: 'Bloquea el acceso a la cámara final.', x: 10, y: 1, nivel: 'nv-pasillo-1' },
        ],
        niveles: [
          conPasos(desdeZonaBase('pasillo', 'nv-pasillo-1', 'Pasillo de entrada'), [[10, 1, 'nv-camara-final']]),
          conPasos(desdeZonaBase('cripta', 'nv-camara-final', 'Cámara del tesoro', { esOscuro: true }), [[5, 8, 'nv-pasillo-1']]),
        ],
      },
    ],
  },
];

// ------------------------------------------------------------------ Escenas desde los lugares listos
// Toma un lugar (base o extra) como nivel; sus escaleras y escotillas llevan a «a» (otro nivel de la escena).
function desdeZona(zonaId, nivelId, nombre, { a = '', ambiente, ...extra } = {}) {
  const z = [...ZONAS_BASE, ...ZONAS_EXTRA].find((x) => x.id === `base-${zonaId}`);
  if (!z) return null;
  return {
    id: nivelId, nombre, ambiente: ambiente || z.datos.ambiente || 'neutro', zona: z.zona === 'mar' ? 'exterior' : z.zona,
    w: z.datos.w, h: z.datos.h, filas: [...z.datos.filas],
    obj: z.datos.obj.map((o, i) => ({ ...o, id: `${nivelId}-o${i}`, ...(OBJETOS[o.k]?.escalera ? { a } : {}) })),
    ...extra,
  };
}

// Escenas nuevas para las campañas que tenían una sola: así cada campaña se juega de principio a fin
const MAS_ESCENAS = {
  'camp-cuervo': [{
    id: 'esc-cuervo-muelle', nombre: 'El muelle de los contrabandistas',
    resumen: 'El túnel de la bodega sale a un muelle escondido: el cargamento prohibido está a punto de zarpar.',
    secretos: ['El capitán del barco amarrado no sabe qué lleva: le pagaron por no preguntar.', 'La caja marcada con un cuervo tiene el contrabando: polvo de sueño de las hadas.'],
    npcs: [
      { nombre: 'Contrabandista', base: 'bandido', lado: 'enemigo', rol: 'Estibador', nota: 'Carga cajas en el barco.', x: 20, y: 6, nivel: 'nv-cm-muelle' },
      { nombre: 'Contrabandista', base: 'bandido', lado: 'enemigo', rol: 'Estibador', nota: 'Vigila el muelle central.', x: 15, y: 10, nivel: 'nv-cm-muelle' },
      { nombre: 'Jefe del contrabando', base: 'maton', lado: 'enemigo', rol: 'Jefe', nota: 'Espera en la cubierta con la paga.', x: 12, y: 17, nivel: 'nv-cm-muelle' },
    ],
    niveles: [desdeZona('puerto', 'nv-cm-muelle', 'Muelle escondido', { ambiente: 'puerto' })],
  }],
  'camp-corona': [{
    id: 'esc-corona-patio', nombre: 'Patio de armas de la fortaleza',
    resumen: 'Antes de bajar a la cripta, los soldados entrenan en el patio. Alguien saboteó la catapulta.',
    secretos: ['El sargento esconde la llave de la cripta en el armero.'],
    npcs: [{ nombre: 'Sargento', base: 'guardia', lado: 'neutral', rol: 'Instructor', nota: 'Desconfía de los extranjeros.', x: 13, y: 13, nivel: 'nv-patio' }],
    niveles: [desdeZona('campamento', 'nv-patio', 'Patio de armas', { ambiente: 'castillo' })],
  }],
  'camp-capilla': [{
    id: 'esc-capilla-cementerio', nombre: 'El cementerio del pueblo',
    resumen: 'Detrás de la capilla, el cementerio. El mausoleo de la familia fundadora está cerrado con llave… desde dentro.',
    secretos: ['La fosa abierta lleva a un túnel que une el cementerio con el osario.'],
    npcs: [
      { nombre: 'Zombi', base: 'zombi', lado: 'enemigo', rol: 'No muerto', nota: 'Sale de las tumbas si alguien hace ruido.', x: 6, y: 7, nivel: 'nv-cementerio', oculto: true },
      { nombre: 'Zombi', base: 'zombi', lado: 'enemigo', rol: 'No muerto', nota: 'Sale de las tumbas si alguien hace ruido.', x: 10, y: 10, nivel: 'nv-cementerio', oculto: true },
      { nombre: 'Cultista', base: 'cultista', lado: 'enemigo', rol: 'Sacerdote oscuro', nota: 'Reza dentro del mausoleo.', x: 20, y: 5, nivel: 'nv-cementerio' },
    ],
    niveles: [desdeZona('cementerio', 'nv-cementerio', 'Cementerio')],
  }],
  'camp-mina': [{
    id: 'esc-mina-arana', nombre: 'La guarida bajo la mina',
    resumen: 'Lo que brillaba en la galería eran ojos. Una araña enorme anida en una caverna natural bajo la mina.',
    secretos: ['Entre la seda hay un minero vivo, envuelto y dormido.'],
    npcs: [{ nombre: 'Araña gigante', base: 'lobo', lado: 'enemigo', rol: 'Depredador', nota: 'Baja del techo sobre quien quede atrás.', x: 15, y: 6, nivel: 'nv-guarida', stats: { ca: 14, pg: 26, atq: 'Mordisco +5 · 1d8+3 perforante + 2d8 veneno (salv. CON 11 mitad)' } }],
    niveles: [desdeZona('arana', 'nv-guarida', 'Caverna de la araña')],
  }],
  'camp-torre': [
    {
      id: 'esc-torre-trampas', nombre: 'El pasillo de entrada de la torre',
      resumen: 'El mago exiliado protegió la entrada con trampas. La llave del fondo está en un nicho secreto.',
      secretos: ['La palanca del nicho desactiva la runa explosiva del final.'],
      npcs: [],
      niveles: [desdeZona('trampas', 'nv-torre-pasillo', 'Pasillo de las trampas')],
    },
    {
      id: 'esc-torre-lab', nombre: 'Laboratorio del último piso',
      resumen: 'Calderos que todavía hierven, un círculo rúnico y la jaula de un homúnculo.',
      secretos: ['El círculo es un portal de ida: lleva al claro feérico donde se escondió el mago.'],
      npcs: [{ nombre: 'Homúnculo', base: 'diablillo', lado: 'enemigo', rol: 'Sirviente', nota: 'Intenta abrir la jaula para escapar.', x: 2, y: 4, nivel: 'nv-lab' }],
      niveles: [desdeZona('laboratorio', 'nv-lab', 'Laboratorio')],
    },
  ],
  'camp-costa': [{
    id: 'esc-costa-barco', nombre: 'El barco de los contrabandistas',
    resumen: 'Anclado frente a la cueva, el barco pirata espera la marea. En la bodega, prisioneros del naufragio.',
    secretos: ['La brújula del capitán apunta al barco hundido, no al norte.', 'El contramaestre odia al capitán y se rinde si lo convencen.'],
    npcs: [
      { nombre: 'Pirata', base: 'bandido', lado: 'enemigo', rol: 'Marinero', nota: 'Junto al cañón de babor.', x: 12, y: 3, nivel: 'nv-costa-cubierta' },
      { nombre: 'Pirata', base: 'bandido', lado: 'enemigo', rol: 'Marinero', nota: 'Junto al cañón de estribor.', x: 17, y: 9, nivel: 'nv-costa-cubierta' },
      { nombre: 'Capitán pirata', base: 'veterano', lado: 'enemigo', rol: 'Capitán', nota: 'Al timón; salta a la bodega si va perdiendo.', x: 5, y: 7, nivel: 'nv-costa-cubierta' },
      { nombre: 'Prisionero', base: 'civil', lado: 'neutral', rol: 'Náufrago', nota: 'Encadenado en la jaula.', x: 15, y: 3, nivel: 'nv-costa-bodega' },
    ],
    niveles: [
      desdeZona('galeon', 'nv-costa-cubierta', 'Cubierta', { a: 'nv-costa-bodega' }),
      desdeZona('bodega', 'nv-costa-bodega', 'Bodega', { a: 'nv-costa-cubierta' }),
    ],
  }],
  'camp-nieve': [{
    id: 'esc-nieve-campamento', nombre: 'Campamento de los cazadores',
    resumen: 'Al otro lado del paso, el campamento de los cazadores está vacío y revuelto. Las huellas siguen hacia el río helado.',
    secretos: ['Las tiendas fueron rasgadas desde dentro.'],
    npcs: [{ nombre: 'Lobo de las nieves', base: 'lobo', lado: 'enemigo', rol: 'Manada', nota: 'Rodean el campamento al anochecer.', x: 24, y: 10, nivel: 'nv-nieve-camp' }, { nombre: 'Lobo de las nieves', base: 'lobo', lado: 'enemigo', rol: 'Manada', nota: '', x: 2, y: 16, nivel: 'nv-nieve-camp' }],
    niveles: [desdeZona('campamento', 'nv-nieve-camp', 'Campamento abandonado', { ambiente: 'nieve' }), desdeZona('rio', 'nv-nieve-rio', 'Río helado', { ambiente: 'nieve' })],
  }],
  'camp-mansion': [{
    id: 'esc-mansion-cementerio', nombre: 'El cementerio familiar',
    resumen: 'Tras la mansión, entre setos muertos, descansan los antepasados. Uno de ellos no descansa.',
    secretos: ['La aparición quiere que alguien lea en voz alta el nombre borrado de una lápida.'],
    npcs: [{ nombre: 'Esqueleto', base: 'esqueleto', lado: 'enemigo', rol: 'Guardián', nota: 'Custodia el mausoleo.', x: 19, y: 9, nivel: 'nv-mansion-cem' }],
    niveles: [desdeZona('cementerio', 'nv-mansion-cem', 'Cementerio familiar')],
  }],
  'camp-granero': [{
    id: 'esc-granero-campamento', nombre: 'El campamento del barón',
    resumen: 'Los bandidos trabajaban para el barón. Su campamento junto al río guarda las pruebas.',
    secretos: ['El cartel de la entrada tiene escrito en clave el día del próximo ataque.'],
    npcs: [
      { nombre: 'Bandido', base: 'bandido', lado: 'enemigo', rol: 'Guardia', nota: '', x: 13, y: 11, nivel: 'nv-granero-camp' },
      { nombre: 'Bandido', base: 'bandido', lado: 'enemigo', rol: 'Guardia', nota: '', x: 8, y: 9, nivel: 'nv-granero-camp' },
      { nombre: 'Mercenario del barón', base: 'veterano', lado: 'enemigo', rol: 'Capitán', nota: 'Tiene la carta con el sello del barón.', x: 23, y: 6, nivel: 'nv-granero-camp' },
    ],
    niveles: [desdeZona('campamento', 'nv-granero-camp', 'Campamento')],
  }],
  'camp-pruebas': [{
    id: 'esc-pruebas-volcan', nombre: 'El corazón de fuego',
    resumen: 'Detrás de la cámara del tesoro, una escalera baja hasta un templo excavado en un volcán dormido.',
    secretos: ['El glifo frente al altar se activa si alguien toca el altar sin decir la palabra grabada en la cámara.'],
    npcs: [{ nombre: 'Elemental menor de fuego', base: 'ogro', lado: 'enemigo', rol: 'Guardián', nota: 'Nace de la lava cuando alguien cruza el puente.', x: 13, y: 9, nivel: 'nv-volcan', stats: { ca: 13, pg: 45, atq: 'Toque ígneo +5 · 2d6+3 fuego (×2)' } }],
    niveles: [desdeZona('volcan', 'nv-volcan', 'Templo del volcán')],
  }],
};
Object.entries(MAS_ESCENAS).forEach(([id, lista]) => { const c = CAMPANAS.find((x) => x.id === id); if (c) c.escenas.push(...lista); });

// 11. Campaña marítima completa
CAMPANAS.push({
  id: 'camp-kraken',
  titulo: '11. La Travesía del Kraken',
  subtitulo: 'Mar abierto, piratas e islas · Niveles 3–6',
  resumen: 'Un mercader contrata al grupo para escoltar su galeón hasta la Isla de las Calaveras. En el camino: piratas, una isla con un tesoro maldito y algo enorme que vive bajo el agua.',
  escenas: [
    {
      id: 'esc-kraken-puerto', nombre: 'Puerto de Salmuera',
      resumen: 'Muelles atestados, gaviotas y olor a pescado. El Viento Negro zarpa al amanecer; esta noche alguien intenta sabotearlo.',
      secretos: ['El saboteador es el contramaestre: trabaja para los piratas del Tiburón Rojo.', 'En el almacén del medio hay pólvora suficiente para hundir el barco.'],
      npcs: [
        { nombre: 'Mercader Ilvara', base: 'civil', lado: 'neutral', rol: 'Quien contrata', nota: 'Paga 50 po a cada uno al llegar a la isla.', x: 14, y: 6, nivel: 'nv-k-puerto' },
        { nombre: 'Contramaestre Bram', base: 'bandido', lado: 'neutral', rol: 'Traidor', nota: 'Se escabulle hacia el almacén de pólvora.', x: 11, y: 16, nivel: 'nv-k-puerto' },
        { nombre: 'Matón del puerto', base: 'maton', lado: 'enemigo', rol: 'Matón', nota: 'Cobra «peaje» en el muelle.', x: 25, y: 12, nivel: 'nv-k-puerto' },
      ],
      niveles: [desdeZona('puerto', 'nv-k-puerto', 'Puerto de Salmuera'), desdeZona('taberna', 'nv-k-taberna', 'Taberna La Sirena Ahogada')],
    },
    {
      id: 'esc-kraken-travesia', nombre: 'El Viento Negro en alta mar',
      resumen: 'Tres días de viaje. La segunda noche, una tormenta y un polizón en la bodega.',
      secretos: ['El polizón es un niño que huye de los piratas: sabe dónde está su guarida.'],
      npcs: [
        { nombre: 'Capitana Mareen', base: 'veterano', lado: 'grupo', rol: 'Capitana', nota: 'Al timón; aliada del grupo.', x: 5, y: 6, nivel: 'nv-k-cubierta' },
        { nombre: 'Polizón', base: 'nino', lado: 'neutral', rol: 'Niño', nota: 'Escondido entre los barriles.', x: 4, y: 6, nivel: 'nv-k-bodega', oculto: true },
      ],
      niveles: [desdeZona('galeon', 'nv-k-cubierta', 'Cubierta', { a: 'nv-k-bodega' }), desdeZona('bodega', 'nv-k-bodega', 'Bodega', { a: 'nv-k-cubierta' })],
    },
    {
      id: 'esc-kraken-abordaje', nombre: '¡Abordaje!',
      resumen: 'El Tiburón Rojo se pega al costado y lanza tablones. Hay que repeler el abordaje… o pasar al otro barco.',
      secretos: ['Si cae el capitán pirata, el resto se rinde o salta al agua.', 'Caer al agua: nadar con armadura pesada exige Atletismo CD 10 cada turno.'],
      npcs: [
        { nombre: 'Pirata', base: 'bandido', lado: 'enemigo', rol: 'Abordaje', nota: 'Cruza por el tablón ancho.', x: 12, y: 15, nivel: 'nv-k-abordaje' },
        { nombre: 'Pirata', base: 'bandido', lado: 'enemigo', rol: 'Abordaje', nota: 'Cruza por el tablón angosto.', x: 19, y: 15, nivel: 'nv-k-abordaje' },
        { nombre: 'Pirata', base: 'bandido', lado: 'enemigo', rol: 'Artillero', nota: 'Dispara el cañón de proa.', x: 16, y: 17, nivel: 'nv-k-abordaje' },
        { nombre: 'Capitán Tiburón Rojo', base: 'veterano', lado: 'enemigo', rol: 'Capitán pirata', nota: 'Desde su timón, grita órdenes.', x: 4, y: 19, nivel: 'nv-k-abordaje' },
      ],
      niveles: [desdeZona('abordaje', 'nv-k-abordaje', 'Los dos barcos')],
    },
    {
      id: 'esc-kraken-isla', nombre: 'La Isla de las Calaveras',
      resumen: 'Playa blanca, selva espesa y una roca con forma de calavera. Dentro, una cueva marina con el tesoro… y su guardián.',
      secretos: ['El tesoro está maldito: quien lo toca oye cantos bajo el agua.', 'Las tumbas de la playa son de los últimos que lo intentaron.'],
      npcs: [
        { nombre: 'Esqueleto náufrago', base: 'esqueleto', lado: 'enemigo', rol: 'Guardián', nota: 'Se levanta de la arena junto a las tumbas.', x: 19, y: 18, nivel: 'nv-k-isla', oculto: true },
        { nombre: 'Esqueleto náufrago', base: 'esqueleto', lado: 'enemigo', rol: 'Guardián', nota: '', x: 21, y: 19, nivel: 'nv-k-isla', oculto: true },
        { nombre: 'Tentáculo del kraken', base: 'ogro', lado: 'enemigo', rol: 'Guardián de la poza', nota: 'Sale de la poza cuando alguien abre el cofre.', x: 14, y: 10, nivel: 'nv-k-cueva', oculto: true, stats: { ca: 14, pg: 60, atq: 'Tentáculo +7 · 2d8+4 contundente y agarra (CD 15)' } },
      ],
      niveles: [desdeZona('isla', 'nv-k-isla', 'La isla', { a: 'nv-k-cueva' }), desdeZona('cuevamarina', 'nv-k-cueva', 'Cueva marina', { a: 'nv-k-isla' }), desdeZona('cala', 'nv-k-cala', 'Cala del naufragio')],
    },
  ],
});

// Cambia a dónde lleva un tipo de paso de un nivel (por ejemplo, la trampilla de la cocina baja a otro lado)
function enlace(nv, k, a) { return nv ? { ...nv, obj: nv.obj.map((o) => (o.k === k ? { ...o, a } : o)) } : nv; }
// Un «paso a otra zona» extra en (x, y): una puerta que lleva a otro nivel de la misma escena
const conPaso = (nv, x, y, a) => conPasos(nv, [[x, y, a]]);

// 12. El faro al final del puente
CAMPANAS.push({
  id: 'camp-faro',
  titulo: '12. El Faro del Fin del Mundo',
  subtitulo: 'Costa, raqueros y un puente muy largo · Niveles 2–4',
  resumen: 'Tres barcos se hundieron este mes contra los Dientes, las rocas frente al cabo. El faro que debería avisarles está al final de un puente de medio kilómetro, y desde el pueblo se ve encendido… pero no desde el mar.',
  escenas: [
    {
      id: 'esc-faro-puente', nombre: 'El puente de los naufragios',
      resumen: 'Un puente de tablones cruje sobre el mar hasta el islote del faro. A mitad de camino falta un tramo de baranda y los tablones están flojos. Al fondo, la casa del farero y la torre.',
      secretos: ['El farero Odran trabaja con los raqueros: de noche gira la lente para que la luz no se vea desde el mar y los barcos se estrellen.', 'El tramo roto se cruza con una prueba de Acrobacias CD 12; quien falla cae al agua (Atletismo CD 10 para volver).', 'En el cofre de la planta del faro está el diario de Odran: lista los barcos que «guió».'],
      npcs: [
        { nombre: 'Raquero', base: 'bandido', lado: 'enemigo', rol: 'Vigía del puente', nota: 'Finge pescar junto al tramo roto.', x: 23, y: 8, nivel: 'nv-faro-puente' },
        { nombre: 'Raquero', base: 'bandido', lado: 'enemigo', rol: 'Vigía del puente', nota: 'Se esconde tras el farol.', x: 29, y: 9, nivel: 'nv-faro-puente', oculto: true },
        { nombre: 'Perro del farero', base: 'mastin', lado: 'enemigo', rol: 'Guardián', nota: 'Ladra si alguien cruza el islote.', x: 36, y: 8, nivel: 'nv-faro-puente' },
        { nombre: 'Odran el farero', base: 'civil', lado: 'neutral', rol: 'Farero', nota: 'Amable, cansado y mentiroso: dice que la lente funciona.', x: 39, y: 12, nivel: 'nv-faro-puente' },
        { nombre: 'Raquero tirador', base: 'bandido', lado: 'enemigo', rol: 'Arriba, en la linterna', nota: 'Dispara la balista vieja si el grupo llega a la cima.', x: 9, y: 7, nivel: 'nv-faro-linterna', oculto: true, stats: { ca: 12, pg: 16, atq: 'Balista +5 · 3d10 perforante (recarga)' } },
      ],
      niveles: [
        desdeZona('puentefaro', 'nv-faro-puente', 'El puente y el islote', { a: 'nv-faro-planta' }),
        conPaso(desdeZona('faroplanta', 'nv-faro-planta', 'El faro por dentro', { a: 'nv-faro-linterna' }), 8, 12, 'nv-faro-puente'),
        desdeZona('farolinterna', 'nv-faro-linterna', 'La linterna', { a: 'nv-faro-planta' }),
      ],
    },
    {
      id: 'esc-faro-celdas', nombre: 'Las celdas bajo el islote',
      resumen: 'Bajo la casa del farero, una cueva convertida en calabozo: los raqueros guardan aquí a los náufragos que sobrevivieron, para pedir rescate.',
      secretos: ['La Madre Coral, jefa de los raqueros, tiene las llaves de todas las rejas en el cinturón.', 'Un preso es el hijo del alcalde: si sale vivo, el pueblo paga 200 po.', 'Los barrotes de la celda del fondo están oxidados: se doblan con Fuerza CD 15 (en vez de 20).'],
      npcs: [
        { nombre: 'Madre Coral', base: 'veterano', lado: 'enemigo', rol: 'Jefa de los raqueros', nota: 'Pelea con un arpón y grita para que suelten a los perros.', x: 26, y: 3, nivel: 'nv-faro-calabozo', stats: { ca: 15, pg: 52, atq: 'Arpón +5 · 1d8+3 y arrastra 10 pies (×2)' } },
        { nombre: 'Carcelero', base: 'guardia', lado: 'enemigo', rol: 'Carcelero', nota: 'Duerme en la silla de la sala de guardia.', x: 25, y: 1, nivel: 'nv-faro-calabozo' },
        { nombre: 'Raquero', base: 'bandido', lado: 'enemigo', rol: 'Guardia', nota: 'Hace la ronda del pasillo.', x: 12, y: 8, nivel: 'nv-faro-calabozo' },
        { nombre: 'Náufraga', base: 'civil', lado: 'neutral', rol: 'Presa', nota: 'Marinera del último barco: sabe nadar y conoce la costa.', x: 2, y: 2, nivel: 'nv-faro-calabozo' },
        { nombre: 'Hijo del alcalde', base: 'nino', lado: 'neutral', rol: 'Preso', nota: 'Asustado; se esconde detrás del camastro.', x: 14, y: 13, nivel: 'nv-faro-calabozo' },
      ],
      niveles: [desdeZona('calabozo', 'nv-faro-calabozo', 'El calabozo de los raqueros', { oscuro: true })],
    },
  ],
});

// 13. Un asedio a lo grande, con hordas, tótems y un santuario en el bosque
CAMPANAS.push({
  id: 'camp-bastion',
  titulo: '13. El Asedio de Piedragrís',
  subtitulo: 'Guerra, hordas y un ritual en el bosque · Niveles 4–7',
  resumen: 'La horda del Colmillo Rojo bajó de las montañas con ogros y huargos. El bastión de Piedragrís es lo único que la separa de los pueblos del valle, y su comandante pide ayuda a quien sepa sostener una espada.',
  escenas: [
    {
      id: 'esc-bastion-puesto', nombre: 'El puesto de avanzada del Colmillo Rojo',
      resumen: 'Una empalizada con tótems pintados, tiendas de cuero y una hoguera enorme. En las jaulas, prisioneros del valle. Hay que entrar de noche y liberarlos antes del asedio.',
      secretos: ['El chamán dibuja con sangre un círculo en el santuario lunar: si termina el ritual, la horda tendrá un aliado mucho peor.', 'Los huargos huelen al grupo a 30 pies si el viento sopla hacia ellos.', 'La catapulta tiene una piedra cargada: un golpe en la palanca la dispara contra la empalizada (abre un hueco de 10 pies).'],
      npcs: [
        { nombre: 'Guerrero colmillo', base: 'maton', lado: 'enemigo', rol: 'Guardia de la puerta', nota: 'Junto a los tótems de la entrada.', x: 15, y: 2, nivel: 'nv-bastion-puesto' },
        { nombre: 'Guerrero colmillo', base: 'maton', lado: 'enemigo', rol: 'Guardia de la hoguera', nota: '', x: 13, y: 11, nivel: 'nv-bastion-puesto' },
        { nombre: 'Huargo', base: 'huargo', lado: 'enemigo', rol: 'Montura', nota: 'Dormita junto a las tiendas.', x: 9, y: 6, nivel: 'nv-bastion-puesto' },
        { nombre: 'Ogro del Colmillo', base: 'ogro', lado: 'enemigo', rol: 'Bruto', nota: 'Cuida la catapulta.', x: 25, y: 13, nivel: 'nv-bastion-puesto' },
        { nombre: 'Prisionera del valle', base: 'aldeano', lado: 'neutral', rol: 'Prisionera', nota: 'En la jaula; sabe cuándo empieza el asedio.', x: 10, y: 17, nivel: 'nv-bastion-puesto' },
      ],
      niveles: [desdeZona('horda', 'nv-bastion-puesto', 'Puesto de avanzada', { oscuro: true })],
    },
    {
      id: 'esc-bastion-murallas', nombre: '¡A las murallas!',
      resumen: 'Amanece y la horda ataca el bastión. Arriba, en el adarve, las almenas cubren a los defensores; abajo, el patio con los rastrillos de reja que no deben caer.',
      secretos: ['El rastrillo exterior tiene llave; el interior solo se baja con la palanca de la casa de guardia.', 'Las almenas dan cobertura de tres cuartos a quien dispara desde el adarve.', 'Si el comandante cae, los soldados necesitan una prueba de Persuasión o Intimidación CD 13 para no huir.'],
      npcs: [
        { nombre: 'Comandante Ysolde', base: 'veterano', lado: 'aliado', rol: 'Comandante del bastión', nota: 'Da órdenes desde el patio.', x: 17, y: 14, nivel: 'nv-bastion-patio' },
        { nombre: 'Soldado del bastión', base: 'guardia', lado: 'aliado', rol: 'Ballestero', nota: 'Tras las almenas.', x: 12, y: 3, nivel: 'nv-bastion-adarve' },
        { nombre: 'Soldado del bastión', base: 'guardia', lado: 'aliado', rol: 'Ballestero', nota: 'Tras las almenas.', x: 22, y: 3, nivel: 'nv-bastion-adarve' },
        { nombre: 'Guerrero colmillo', base: 'maton', lado: 'enemigo', rol: 'Escalador', nota: 'Sube por una escala al adarve.', x: 18, y: 2, nivel: 'nv-bastion-adarve' },
        { nombre: 'Guerrero colmillo', base: 'maton', lado: 'enemigo', rol: 'Ariete', nota: 'Golpea el rastrillo exterior.', x: 17, y: 26, nivel: 'nv-bastion-patio' },
        { nombre: 'Jefe de guerra Grothak', base: 'ogro', lado: 'enemigo', rol: 'Jefe de la horda', nota: 'Entra cuando cae el primer rastrillo.', x: 18, y: 25, nivel: 'nv-bastion-patio', oculto: true, stats: { ca: 16, pg: 95, atq: 'Gran hacha +7 · 2d12+4 cortante (×2)' } },
      ],
      niveles: [
        desdeZona('adarve', 'nv-bastion-adarve', 'El adarve', { a: 'nv-bastion-patio' }),
        desdeZona('bastion', 'nv-bastion-patio', 'Patio del bastión', { a: 'nv-bastion-adarve' }),
      ],
    },
    {
      id: 'esc-bastion-santuario', nombre: 'El santuario lunar',
      resumen: 'En lo profundo del bosque, entre obeliscos que brillan con runas, el chamán de la horda canta frente al estanque. La luna está a punto de tocar el círculo de piedra.',
      secretos: ['Cada obelisco que se rompe o se tapa debilita el ritual; con tres, se corta.', 'Lo que el chamán invoca sale del portal entre los árboles cuando termina el tercer turno de combate.', 'Las dríades del bosque ayudan a quien proteja los árboles.'],
      npcs: [
        { nombre: 'Chamán del Colmillo', base: 'cultista', lado: 'enemigo', rol: 'Chamán', nota: 'Canta frente al estanque; si lo interrumpen, maldice.', x: 14, y: 13, nivel: 'nv-bastion-santuario', stats: { ca: 13, pg: 45, atq: 'Rayo de la luna roja +6 · 3d8 radiante (CD 14 CON, mitad)' } },
        { nombre: 'Huargo', base: 'huargo', lado: 'enemigo', rol: 'Guardián', nota: '', x: 8, y: 10, nivel: 'nv-bastion-santuario' },
        { nombre: 'Huargo', base: 'huargo', lado: 'enemigo', rol: 'Guardián', nota: '', x: 20, y: 10, nivel: 'nv-bastion-santuario' },
        { nombre: 'Lo que viene del portal', base: 'ogro', lado: 'enemigo', rol: 'Invocado', nota: 'Una bestia de sombra y cuernos; aparece al tercer turno.', x: 13, y: 4, nivel: 'nv-bastion-santuario', oculto: true, stats: { ca: 14, pg: 110, atq: 'Garras de sombra +8 · 2d10+5 necrótico (×2)' } },
      ],
      niveles: [desdeZona('santuario', 'nv-bastion-santuario', 'Santuario lunar', { oscuro: true })],
    },
  ],
});

// 14. Una mansión, una fiesta y un sótano que nadie menciona
CAMPANAS.push({
  id: 'camp-valcourt',
  titulo: '14. La Gala de la Casa Valcourt',
  subtitulo: 'Intriga, máscaras y un culto en la mansión · Niveles 2–5',
  resumen: 'El conde Aurel Valcourt celebra una gala de máscaras. Entre los invitados hay espías, deudores y alguien que no salió de la última fiesta. El grupo entra como invitado… o como servicio.',
  escenas: [
    {
      id: 'esc-valcourt-gala', nombre: 'La gala de máscaras',
      resumen: 'Música de clavicordio, mesas de banquete y armaduras que miran desde las paredes. Arriba, los dormitorios y un estudio que el conde no deja abrir. En la cocina, una trampilla que el servicio no usa.',
      secretos: ['Detrás de la pared del estudio hay una puerta secreta (Investigación CD 15) con un círculo de invocación.', 'Las dos armaduras del vestíbulo son armaduras animadas: se mueven si alguien sube sin permiso.', 'El mayordomo Fennick sabe de la trampilla y la vende por 20 po.'],
      npcs: [
        { nombre: 'Conde Aurel Valcourt', base: 'noble', lado: 'neutral', rol: 'Anfitrión', nota: 'Encantador; evita el piso alto.', x: 15, y: 6, nivel: 'nv-valcourt-baja' },
        { nombre: 'Mayordomo Fennick', base: 'civil', lado: 'neutral', rol: 'Mayordomo', nota: 'Lo ve todo y no dice nada… gratis.', x: 13, y: 21, nivel: 'nv-valcourt-baja' },
        { nombre: 'Invitada enmascarada', base: 'espia', lado: 'neutral', rol: 'Espía', nota: 'Busca las cartas del conde en el escritorio de la biblioteca.', x: 24, y: 7, nivel: 'nv-valcourt-baja' },
        { nombre: 'Invitado', base: 'mercader', lado: 'neutral', rol: 'Deudor', nota: 'Le debe 500 po al conde; está nervioso.', x: 5, y: 9, nivel: 'nv-valcourt-baja' },
        { nombre: 'Armadura animada', base: 'veterano', lado: 'enemigo', rol: 'Guardiana', nota: 'Parece de adorno.', x: 13, y: 4, nivel: 'nv-valcourt-baja', oculto: true, stats: { ca: 18, pg: 33, atq: 'Golpe +4 · 1d6+2 (×2)' } },
        { nombre: 'Guardia de la casa', base: 'guardia', lado: 'neutral', rol: 'Guardia', nota: 'Vigila la escalera.', x: 3, y: 10, nivel: 'nv-valcourt-alta' },
      ],
      niveles: [
        enlace(desdeZona('mansion', 'nv-valcourt-baja', 'Planta baja', { a: 'nv-valcourt-alta' }), 'trampilla', 'nv-valcourt-sotano'),
        desdeZona('mansionalta', 'nv-valcourt-alta', 'Piso alto', { a: 'nv-valcourt-baja' }),
        desdeZona('calabozo', 'nv-valcourt-sotano', 'El sótano que nadie menciona', { a: 'nv-valcourt-baja', oscuro: true }),
      ],
    },
    {
      id: 'esc-valcourt-culto', nombre: 'El círculo del estudio',
      resumen: 'Pasada la medianoche, los invitados elegidos suben al estudio oculto. El conde abre el círculo para pagar su deuda con algo que vive del otro lado.',
      secretos: ['Lo que pide el pacto es un invitado: el conde eligió al deudor.', 'Si el círculo se rompe (tres casillas pisadas con sal o agua bendita), la criatura se va y el conde queda indefenso.'],
      npcs: [
        { nombre: 'Conde Aurel Valcourt', base: 'cultista', lado: 'enemigo', rol: 'Líder del culto', nota: 'Ya no sonríe.', x: 13, y: 14, nivel: 'nv-valcourt-alta2', stats: { ca: 13, pg: 40, atq: 'Daga del pacto +5 · 1d4+3 y 2d6 necrótico' } },
        { nombre: 'Cultista enmascarado', base: 'cultista', lado: 'enemigo', rol: 'Invitado del culto', nota: '', x: 11, y: 15, nivel: 'nv-valcourt-alta2' },
        { nombre: 'Cultista enmascarado', base: 'cultista', lado: 'enemigo', rol: 'Invitado del culto', nota: '', x: 17, y: 15, nivel: 'nv-valcourt-alta2' },
        { nombre: 'Diablillo del pacto', base: 'diablillo', lado: 'enemigo', rol: 'Mensajero', nota: 'Invisible hasta que ataca.', x: 15, y: 13, nivel: 'nv-valcourt-alta2', oculto: true },
      ],
      niveles: [desdeZona('mansionalta', 'nv-valcourt-alta2', 'Piso alto (medianoche)', { oscuro: true })],
    },
  ],
});

// Una salida a otro lugar, como en un mapa de verdad: junto a una puerta del borde (por dentro), en el lado
// pedido. Si ese lado no tiene puerta, se abre una en el muro (o una puerta secreta, si «secreta»); si no hay
// muros (un exterior), la salida va en el borde, al medio. «puerta: [x, y]» usa esa puerta (aunque no esté en el borde).
function salida(nv, a, lado = 'aba', { secreta = false, puerta = null } = {}) {
  if (!nv) return nv;
  const ocupada = (x, y) => (nv.obj || []).some((o) => x >= o.x && x < o.x + o.w && y >= o.y && y < o.y + o.h);
  // Libre y sin otra escalera o paso al lado (si no, sus nombres se encima en el mapa)
  const pasoCerca = (x, y) => (nv.obj || []).some((o) => OBJETOS[o.k]?.escalera && x >= o.x - 1 && x <= o.x + o.w && y >= o.y - 1 && y <= o.y + o.h);
  const libre = (x, y) => celda(nv, x, y) === '.' && !ocupada(x, y) && !pasoCerca(x, y);
  const dentro = { izq: [1, 0], der: [-1, 0], arr: [0, 1], aba: [0, -1] }[lado];
  const enLado = (x, y) => (lado === 'izq' ? x === 0 : lado === 'der' ? x === nv.w - 1 : lado === 'arr' ? y === 0 : y === nv.h - 1);
  const medio = (l) => l.sort((p, q) => (lado === 'izq' || lado === 'der' ? Math.abs(p[1] - nv.h / 2) - Math.abs(q[1] - nv.h / 2) : Math.abs(p[0] - nv.w / 2) - Math.abs(q[0] - nv.w / 2)))[0];
  const conPasoOculto = (n, x, y) => { const r = conPaso(n, x, y, a); return secreta ? { ...r, obj: r.obj.map((o) => (o.x === x && o.y === y && o.k === 'pasaje' ? { ...o, oculto: true } : o)) } : r; };
  if (puerta) {
    const [px, py] = puerta;
    const v = [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([dx, dy]) => [px + dx, py + dy]).find(([x, y]) => libre(x, y));
    return v ? conPasoOculto(nv, v[0], v[1]) : nv;
  }
  const celdas = []; for (let y = 0; y < nv.h; y++) for (let x = 0; x < nv.w; x++) if (enLado(x, y)) celdas.push([x, y]);
  // 1) una puerta en ese borde
  const puertas = celdas.filter(([x, y]) => esPuerta(celda(nv, x, y)) && libre(x + dentro[0], y + dentro[1]));
  if (puertas.length && !secreta) { const [x, y] = medio(puertas); return conPaso(nv, x + dentro[0], y + dentro[1], a); }
  // 2) un muro con suelo detrás: se abre una puerta (o queda secreta)
  const muros = celdas.filter(([x, y]) => celda(nv, x, y) === '#' && libre(x + dentro[0], y + dentro[1]));
  if (muros.length) {
    const [x, y] = medio(muros);
    const n = secreta ? ponerObjeto(pintar(nv, [[x, y]], '.'), 'puertasecreta', x, y) : pintar(nv, [[x, y]], 'D');
    return conPasoOculto(n, x + dentro[0], y + dentro[1]);
  }
  // 3) sin muros (un exterior): en el borde, al medio
  const suelo = celdas.filter(([x, y]) => libre(x, y));
  if (suelo.length) { const [x, y] = medio(suelo); return conPaso(nv, x, y, a); }
  return nv;
}

// 15. Ejemplo de campaña por escenarios y lugares (así se arma en el modo creativo):
// cada escena es un escenario (un capítulo) y cada nivel, uno de sus lugares, enlazados con puertas y escaleras
CAMPANAS.push({
  id: 'camp-baron',
  titulo: '15. El Barón de las Vacas',
  subtitulo: 'Comedia rural, un bosque mal señalizado y una mansión con secretos · Niveles 1–3',
  resumen: 'En el pueblo de Ubrera desaparecen las vacas de noche y aparecen, peinadas y con lazos, en los jardines del barón Tibor Mugrave. Pepita, la granjera, quiere a su Lucera de vuelta. Nadie se atreve a preguntarle al barón… ni a su madre.',
  escenas: [
    {
      id: 'esc-baron-pueblo', nombre: 'Pueblo de la vaca',
      resumen: 'Ubrera huele a heno y a pan. Pepita espera en la puerta de su casa con un cubo vacío y muy mala cara: anoche se llevaron a Lucera, su mejor vaca.',
      secretos: ['En el granero hay huellas de botas finas junto a las de pezuña: alguien guio a la vaca, no se escapó.', 'Un lazo de seda morado quedó enganchado en la valla del patio: es del color de la casa Mugrave.', 'El mozo Tobías vio un carro sin farol tomar la senda del bosque hacia la mansión.'],
      npcs: [
        { nombre: 'Pepita', base: 'aldeano', lado: 'neutral', rol: 'Granjera', nota: 'Paga 20 po y un queso entero por Lucera.', x: 4, y: 4, nivel: 'nv-bv-casa' },
        { nombre: 'Tobías', base: 'nino', lado: 'neutral', rol: 'Mozo de cuadra', nota: 'Habla si le prometen dejarle ir.', x: 3, y: 3, nivel: 'nv-bv-granero' },
        { nombre: 'Perro pastor', base: 'mastin', lado: 'aliado', rol: 'Rufo', nota: 'Sigue el rastro si le dan algo de Lucera.', x: 6, y: 4, nivel: 'nv-bv-patio' },
      ],
      niveles: [
        salida(desdeZona('taberna', 'nv-bv-casa', 'Casa de Pepita', { ambiente: 'madera' }), 'nv-bv-patio', 'aba'),
        pistaJunto(salida(salida(desdeZona('jardin', 'nv-bv-patio', 'Patio'), 'nv-bv-casa', 'arr'), 'nv-bv-granero', 'der'), ['seto', 'banco'], { texto: 'Un lazo de seda morado enganchado: es del color de la casa Mugrave.', hab: 'Percepción', cd: 10, objeto: 'Lazo de seda morado' }),
        pistaJunto(salida(desdeZona('cobertizo', 'nv-bv-granero', 'Granero'), 'nv-bv-patio', 'der'), ['heno', 'cajas'], { texto: 'Huellas de botas finas junto a las de pezuña: alguien guio a la vaca.', hab: 'Percepción', cd: 12 }),
      ],
    },
    {
      id: 'esc-baron-camino', nombre: 'Camino hacia la perdición',
      resumen: 'La senda del bosque tiene tres carteles y los tres dicen «Mansión Mugrave» señalando a lados distintos. El río corta el paso y el puente cruje.',
      secretos: ['Los carteles los cambió el barón para que nadie llegue: el bueno es el que tiene musgo en la base (Supervivencia CD 12).', 'Dos guardabosques del barón cobran un «peaje» en el puente; si ven el lazo morado, creen que el grupo es invitado.', 'Bajo el puente vive un lobo viejo que solo quiere comida.'],
      npcs: [
        { nombre: 'Guardabosques del barón', base: 'bandido', lado: 'enemigo', rol: 'Cobrador del peaje', nota: 'Pide 5 po por cabeza.', x: 13, y: 8, nivel: 'nv-bv-senda' },
        { nombre: 'Guardabosques del barón', base: 'bandido', lado: 'enemigo', rol: 'Vigía', nota: 'Escondido entre los árboles.', x: 17, y: 4, nivel: 'nv-bv-senda', oculto: true },
        { nombre: 'Lobo viejo', base: 'lobo', lado: 'neutral', rol: 'Bajo el puente', nota: 'Se va si le dan carne.', x: 14, y: 11, nivel: 'nv-bv-senda', oculto: true },
      ],
      niveles: [desdeZona('rio', 'nv-bv-senda', 'Senda en el bosque', { ambiente: 'bosque' })],
    },
    {
      id: 'esc-baron-mansion', nombre: 'La mansión del barón',
      resumen: 'La mansión Mugrave tiene las ventanas iluminadas y un establo lleno de vacas con sombrero. Desde el último piso llega la voz de una anciana: «¡Tibor! ¿Ya trajiste la leche?».',
      secretos: ['El barón roba vacas porque su madre, Doña Remedios, está convencida de que el pueblo la quiere envenenar: solo bebe leche «de confianza».', 'La cámara secreta del piso 2 guarda el libro de cuentas: el barón paga a los guardabosques con los impuestos del pueblo.', 'Doña Remedios no está enferma: es una bruja menor que embrujó a su hijo. Si la ven en su dormitorio sin el chal, se nota el amuleto.', 'Lucera está en el sótano, con lazo y todo, muy tranquila.'],
      npcs: [
        { nombre: 'Mayordomo Ansaldo', base: 'civil', lado: 'neutral', rol: 'Mayordomo', nota: 'Recibe a todos como invitados del baile de la leche.', x: 8, y: 6, nivel: 'nv-bv-entrada' },
        { nombre: 'Guardia de la mansión', base: 'guardia', lado: 'enemigo', rol: 'Guardia', nota: 'Vigila la escalera del salón.', x: 14, y: 10, nivel: 'nv-bv-salon' },
        { nombre: 'Lucera', base: 'aldeano', lado: 'neutral', rol: 'La vaca de Pepita', nota: 'Muge si oye su nombre.', x: 5, y: 4, nivel: 'nv-bv-sotano', stats: { ca: 10, pg: 15, atq: 'Coz +4 · 1d6+2 contundente' } },
        { nombre: 'Guardia de la mansión', base: 'guardia', lado: 'enemigo', rol: 'Guardia', nota: 'Hace la ronda del piso 2.', x: 10, y: 8, nivel: 'nv-bv-p2' },
        { nombre: 'Armadura del pasillo', base: 'veterano', lado: 'enemigo', rol: 'Guardiana', nota: 'Parece adorno; despierta si tocan las trampas.', x: 20, y: 4, nivel: 'nv-bv-p4', oculto: true, stats: { ca: 18, pg: 33, atq: 'Golpe +4 · 1d6+2 (×2)' } },
        { nombre: 'Barón Tibor Mugrave', base: 'noble', lado: 'enemigo', rol: 'El barón', nota: 'Pelea con un estoque y grita «¡Mamá!» cada vez que le aciertan.', x: 8, y: 6, nivel: 'nv-bv-final', stats: { ca: 15, pg: 45, atq: 'Estoque +5 · 1d8+3 perforante (×2)' } },
        { nombre: 'Doña Remedios', base: 'cultista', lado: 'enemigo', rol: 'La madre (bruja)', nota: 'Si cae el amuleto, el barón deja de pelear.', x: 9, y: 4, nivel: 'nv-bv-final', oculto: true, stats: { ca: 12, pg: 38, atq: 'Rayo de mal de ojo +5 · 2d8 psíquico (CD 13 SAB, mitad)' } },
      ],
      niveles: [
        salida(desdeZona('fachada', 'nv-bv-entrada', 'Entrada'), 'nv-bv-salon', 'arr', { puerta: [7, 5] }),
        salida(enlace(desdeZona('mansion', 'nv-bv-salon', 'Salón', { a: 'nv-bv-p2' }), 'trampilla', 'nv-bv-sotano'), 'nv-bv-entrada', 'aba'),
        desdeZona('calabozo', 'nv-bv-sotano', 'Sótano', { a: 'nv-bv-salon', oscuro: true }),
        salida(salida(desdeZona('mansionalta', 'nv-bv-p2', 'Piso 2', { a: 'nv-bv-salon' }), 'nv-bv-escalera', 'der'), 'nv-bv-secreta', 'izq', { secreta: true }),
        salida(desdeZona('escalera', 'nv-bv-escalera', 'Escalera', { a: 'nv-bv-p3' }), 'nv-bv-p2', 'der'),
        pistaJunto(salida(desdeZona('laboratorio', 'nv-bv-secreta', 'Cámara secreta', { oscuro: true }), 'nv-bv-p2', 'aba'), ['atril', 'estante', 'escritorio', 'alquimia'], { texto: 'El libro de cuentas del barón: paga a los guardabosques con los impuestos del pueblo.', hab: 'Investigación', cd: 12, objeto: 'Libro de cuentas del barón' }),
        salida(salida(desdeZona('mansionalta', 'nv-bv-p3', 'Piso 3', { a: 'nv-bv-escalera' }), 'nv-bv-dormitorio', 'izq'), 'nv-bv-p4', 'der'),
        pistaJunto(pistaJunto(salida(desdeZona('habitacion', 'nv-bv-dormitorio', 'Dormitorio de la mamá', { ambiente: 'madera' }), 'nv-bv-p3', 'aba'), ['ropero'], { texto: 'El chal de Doña Remedios: debajo guardaba un amuleto de bruja.', hab: 'Investigación', cd: 13, objeto: 'Amuleto de Doña Remedios' }), ['cofre'], { tipo: 'falta', texto: 'El cofre tiene llave: la lleva el barón colgada del cuello.', hab: 'Investigación', cd: 15 }),
        salida(salida(desdeZona('trampas', 'nv-bv-p4', 'Piso 4'), 'nv-bv-p3', 'izq'), 'nv-bv-final', 'der'),
        salida(desdeZona('salon', 'nv-bv-final', 'Batalla final'), 'nv-bv-p4', 'aba'),
      ],
    },
  ],
});

// ------------------------------------------------------------------ Oneshots: una sesión, 1 o 2 escenarios, con los
// personajes y monstruos ya puestos («Poner los personajes de la escena»). Se cargan igual que una campaña.
CAMPANAS.push({
  id: 'os-circo', oneshot: true,
  titulo: 'El Circo de los Hermanos Grimaldi',
  subtitulo: 'Feria, carpas y un director que no es quien dice · Niveles 2–4',
  resumen: 'El circo Grimaldi llegó al pueblo hace tres noches. Desde entonces, cada noche, un niño del público no vuelve a casa. La feria está llena de luces, música y olor a garrapiñadas… y el grupo tiene una entrada para la función de esta noche.',
  escenas: [
    {
      id: 'esc-os-circo-feria', nombre: 'La feria',
      resumen: 'Faroles de colores, el carrusel que chirría, máquinas de la fortuna que tintinean y una barraca que huele a guiso. Una madre llora junto a la entrada: su hijo Pim desapareció anoche después de la función.',
      secretos: ['La máquina de la fortuna de la esquina es un mímico: «paga» con monedas falsas a quien lo alimenta y muerde a quien lo revisa de cerca.', 'Madame Zelda, la adivina, vio al director salir de la jaula del león con un saco que se movía. Lo cuenta si le leen la mano a ella (Perspicacia CD 12 para notar que tiene miedo).', 'Bruno el forzudo sospecha del director: desde que volvió de un viaje «ya no es el mismo». Ayuda al grupo si alguien le gana un pulso (Atletismo CD 14).', 'En la cocina, Mamá Rosa prepara una olla de más cada noche y alguien se la lleva a la carpa.'],
      npcs: [
        { nombre: 'Madame Zelda', base: 'civil', lado: 'neutral', rol: 'Adivina', nota: 'Lee la suerte por 1 pp. Sabe más de lo que dice.', x: 9, y: 4, nivel: 'nv-cir-feria' },
        { nombre: 'Bruno el forzudo', base: 'veterano', lado: 'neutral', rol: 'Artista', nota: 'Aliado si lo convencen.', x: 16, y: 13, nivel: 'nv-cir-feria' },
        { nombre: 'Mamá Rosa', base: 'posadero', lado: 'neutral', rol: 'Cocinera', nota: 'Regala guiso a quien la escuche.', x: 29, y: 18, nivel: 'nv-cir-feria' },
        { nombre: 'Feriante', base: 'civil', lado: 'neutral', rol: 'Puesto de garrapiñadas', x: 13, y: 3, nivel: 'nv-cir-feria' },
        { nombre: 'Madre de Pim', base: 'aldeano', lado: 'neutral', rol: 'Busca a su hijo', nota: 'Ofrece lo poco que tiene: 15 po.', x: 18, y: 23, nivel: 'nv-cir-feria' },
        { nombre: 'Máquina de la fortuna', base: 'maton', lado: 'enemigo', rol: 'Mímico disfrazado', nota: 'Se pega a quien la toca. Parece una máquina hasta que muerde.', x: 2, y: 14, nivel: 'nv-cir-feria', srd: 'srd-mimic', oculto: true },
        { nombre: 'Payaso triste', base: 'cultista', lado: 'enemigo', rol: 'Vigila la entrada de la carpa', nota: 'Avisa al director si alguien pregunta por los niños.', x: 7, y: 19, nivel: 'nv-cir-feria' },
      ],
      niveles: [desdeZona('feria', 'nv-cir-feria', 'La feria')],
    },
    {
      id: 'esc-os-circo-carpa', nombre: 'La gran función',
      resumen: 'La carpa está llena. Redobles, el director Grimaldi de chistera roja presenta «¡el león que obedece a la luna!». Tras el telón, en las jaulas de los artistas, hay algo que no es un animal.',
      secretos: ['El director es un doppelganger que reemplazó al verdadero Grimaldi (encerrado en un baúl tras el telón). Se lleva a los niños para venderlos a un traficante del camino.', 'Los niños están dormidos en la jaula de la izquierda, tras el telón. La llave la lleva el director en la chistera.', 'El león no es malo: está hechizado por el silbato del director. Si alguien rompe el silbato (o lo calma con Trato con Animales CD 15), deja de atacar.', 'El verdadero Grimaldi, liberado, recompensa con 100 po y entradas para siempre.'],
      npcs: [
        { nombre: '«Director Grimaldi»', base: 'espia', lado: 'enemigo', rol: 'El impostor', nota: 'Huye por detrás del telón si pierde la mitad de sus PG.', x: 14, y: 8, nivel: 'nv-cir-carpa', srd: 'srd-doppelganger' },
        { nombre: 'Leo, el león', base: 'leon', lado: 'enemigo', rol: 'Hechizado', nota: 'Deja de pelear si rompen el silbato.', x: 15, y: 13, nivel: 'nv-cir-carpa', srd: 'srd-lion' },
        { nombre: 'Payaso', base: 'cultista', lado: 'enemigo', rol: 'Cómplice', x: 11, y: 10, nivel: 'nv-cir-carpa' },
        { nombre: 'Payaso', base: 'cultista', lado: 'enemigo', rol: 'Cómplice', x: 19, y: 10, nivel: 'nv-cir-carpa' },
        { nombre: 'Tragasables', base: 'maton', lado: 'enemigo', rol: 'Guardaespaldas', x: 15, y: 5, nivel: 'nv-cir-carpa' },
        { nombre: 'Grimaldi (el de verdad)', base: 'noble', lado: 'neutral', rol: 'Encerrado en un baúl', nota: 'Atado y amordazado tras el telón.', x: 14, y: 3, nivel: 'nv-cir-carpa', oculto: true },
        { nombre: 'Pim', base: 'nino', lado: 'neutral', rol: 'Niño dormido', x: 10, y: 5, nivel: 'nv-cir-carpa', oculto: true },
      ],
      niveles: [desdeZona('carpacirco', 'nv-cir-carpa', 'La carpa por dentro')],
    },
  ],
});

CAMPANAS.push({
  id: 'os-navidad', oneshot: true,
  titulo: 'Nochebuena en Villaescarcha',
  subtitulo: 'Nieve, regalos robados y duendes con muy mala intención · Niveles 1–3',
  resumen: 'La noche antes de la Fiesta del Invierno, alguien robó todos los regalos del gran árbol de la plaza. Solo quedan huellas pequeñas en la nieve, cintas rotas y un olor a azufre.',
  escenas: [
    {
      id: 'esc-os-nav-plaza', nombre: 'La plaza nevada',
      resumen: 'Villaescarcha brilla de faroles y guirnaldas, pero bajo el gran árbol no queda ni un regalo. La alcaldesa Brígida reúne a todos: si no aparecen antes del amanecer, la fiesta se cancela.',
      secretos: ['Las huellas son de goblins y van hacia el bosque, a la cueva del Diente Helado (Supervivencia CD 10).', 'Un regalo quedó bajo el trineo: dentro hay un mapa garabateado con una cueva y una calavera (Investigación CD 11).', 'El viejo Anselmo, el del puesto de castañas, vio «chispas de hielo que reían»: son mefitos de hielo que ayudan a los goblins.'],
      npcs: [
        { nombre: 'Alcaldesa Brígida', base: 'noble', lado: 'neutral', rol: 'Alcaldesa', nota: 'Paga 50 po y un banquete si salvan la fiesta.', x: 14, y: 14, nivel: 'nv-nav-plaza' },
        { nombre: 'Anselmo', base: 'anciano', lado: 'neutral', rol: 'Castañero', nota: 'Vio las chispas de hielo.', x: 23, y: 10, nivel: 'nv-nav-plaza' },
        { nombre: 'Lila', base: 'nina', lado: 'neutral', rol: 'Niña del pueblo', nota: 'Quiere ir con el grupo «a salvar la Navidad».', x: 11, y: 13, nivel: 'nv-nav-plaza' },
        { nombre: 'Goblin rezagado', base: 'goblin', lado: 'enemigo', rol: 'Escondido tras una casa', nota: 'Si lo atrapan, confiesa dónde está la cueva.', x: 28, y: 12, nivel: 'nv-nav-plaza', oculto: true, srd: 'srd-goblin-warrior' },
      ],
      niveles: [desdeZona('plazanavidad', 'nv-nav-plaza', 'La plaza de Villaescarcha')],
    },
    {
      id: 'esc-os-nav-cueva', nombre: 'La cueva del Diente Helado',
      resumen: 'Una cueva helada con telarañas escarchadas. Al fondo, sobre una pila de regalos, un goblin con una corona de papel grita: «¡Ahora la fiesta es MÍA!».',
      secretos: ['El jefe Gruñobaya robó los regalos porque nunca lo invitaron a la fiesta. Si le prometen un sitio en el banquete (Persuasión CD 14), devuelve todo.', 'Los mefitos de hielo explotan al morir: el grupo debe alejarse.', 'Entre los regalos hay uno con su nombre… para Gruñobaya, de su madre. Si se lo dan, se echa a llorar.'],
      npcs: [
        { nombre: 'Jefe Gruñobaya', base: 'goblin', lado: 'enemigo', rol: 'Rey de los regalos', nota: 'Se rinde si le dan su regalo.', x: 18, y: 8, nivel: 'nv-nav-cueva', srd: 'srd-goblin-boss' },
        { nombre: 'Goblin', base: 'goblin', lado: 'enemigo', rol: 'Ladrón', x: 10, y: 6, nivel: 'nv-nav-cueva', srd: 'srd-goblin-warrior' },
        { nombre: 'Goblin', base: 'goblin', lado: 'enemigo', rol: 'Ladrón', x: 12, y: 12, nivel: 'nv-nav-cueva', srd: 'srd-goblin-warrior' },
        { nombre: 'Goblin', base: 'goblin', lado: 'enemigo', rol: 'Arquero en lo alto', x: 6, y: 10, nivel: 'nv-nav-cueva', srd: 'srd-goblin-warrior' },
        { nombre: 'Mefito de hielo', base: 'diablillo', lado: 'enemigo', rol: 'Chispa que ríe', x: 15, y: 5, nivel: 'nv-nav-cueva', srd: 'srd-ice-mephit' },
        { nombre: 'Mefito de hielo', base: 'diablillo', lado: 'enemigo', rol: 'Chispa que ríe', x: 16, y: 13, nivel: 'nv-nav-cueva', srd: 'srd-ice-mephit' },
      ],
      niveles: [desdeZona('arana', 'nv-nav-cueva', 'Cueva del Diente Helado', { ambiente: 'nieve' })],
    },
  ],
});

CAMPANAS.push({
  id: 'os-halloween', oneshot: true,
  titulo: 'La Noche de las Calabazas',
  subtitulo: 'Un huerto encantado, espantapájaros que caminan y una bruja en la cripta · Niveles 2–4',
  resumen: 'En la granja de los Tosca, las calabazas brillan solas y los espantapájaros cambian de sitio cada noche. Esta es la Noche de Ánimas, y la abuela Tosca jura que los muertos del viejo cementerio van a salir a bailar.',
  escenas: [
    {
      id: 'esc-os-hal-huerto', nombre: 'El huerto',
      resumen: 'Luna llena. Las calabazas del campo tienen caras talladas que nadie talló. Un murciélago pasa rozando las cabezas y, en el cementerio, una lápida se mueve.',
      secretos: ['Los espantapájaros están animados por la bruja: atacan si alguien pisa el campo (usan los números de un zombi, pero arden con fuego: daño doble).', 'El pozo está seco y tiene un túnel hasta la cripta (Investigación CD 13 para notarlo).', 'La abuela Tosca guarda un frasco de agua bendita en la cocina: 2d6 radiante contra muertos vivientes al lanzarlo.'],
      npcs: [
        { nombre: 'Abuela Tosca', base: 'anciano', lado: 'neutral', rol: 'Granjera', nota: 'Da el agua bendita si le cuentan la verdad.', x: 4, y: 4, nivel: 'nv-hal-huerto' },
        { nombre: 'Espantapájaros', base: 'zombi', lado: 'enemigo', rol: 'Animado', nota: 'Vulnerable al fuego.', x: 19, y: 12, nivel: 'nv-hal-huerto', stats: { ca: 11, pg: 22, atq: 'Garra de paja +3 · 2d4+1 cortante' } },
        { nombre: 'Espantapájaros', base: 'zombi', lado: 'enemigo', rol: 'Animado', nota: 'Vulnerable al fuego.', x: 24, y: 16, nivel: 'nv-hal-huerto', stats: { ca: 11, pg: 22, atq: 'Garra de paja +3 · 2d4+1 cortante' } },
        { nombre: 'Enjambre de murciélagos', base: 'enjambre-murcielagos', lado: 'enemigo', rol: 'Del árbol seco', x: 27, y: 4, nivel: 'nv-hal-huerto', srd: 'srd-swarm-of-bats' },
        { nombre: 'Zombi', base: 'zombi', lado: 'enemigo', rol: 'Sale de la tumba', x: 3, y: 15, nivel: 'nv-hal-huerto', oculto: true },
        { nombre: 'Zombi', base: 'zombi', lado: 'enemigo', rol: 'Sale de la tumba', x: 6, y: 18, nivel: 'nv-hal-huerto', oculto: true },
      ],
      niveles: [desdeZona('huerto', 'nv-hal-huerto', 'El huerto de los Tosca')],
    },
    {
      id: 'esc-os-hal-cripta', nombre: 'La cripta bajo el cementerio',
      resumen: 'Velas negras, calaveras con cera derretida y un caldero que burbujea. La bruja Mirta Hiedramala canta mientras los huesos se arman solos.',
      secretos: ['Mirta quiere el alma de la granja: si el caldero se vuelca antes de medianoche, el hechizo se rompe y todos los muertos caen.', 'La bruja huye por la niebla si pierde la mitad de sus PG; vuelve el año siguiente… si no la siguen.', 'En un sarcófago está el anillo de bodas del abuelo Tosca: la abuela lo pagaría con la mejor calabaza de su vida (y 60 po).'],
      npcs: [
        { nombre: 'Mirta Hiedramala', base: 'cultista', lado: 'enemigo', rol: 'Bruja verde', nota: 'Usa ilusiones: puede parecer una niña perdida.', x: 7, y: 4, nivel: 'nv-hal-cripta', srd: 'srd-green-hag' },
        { nombre: 'Esqueleto', base: 'esqueleto', lado: 'enemigo', rol: 'Guardián', x: 4, y: 3, nivel: 'nv-hal-cripta' },
        { nombre: 'Esqueleto', base: 'esqueleto', lado: 'enemigo', rol: 'Guardián', x: 10, y: 3, nivel: 'nv-hal-cripta' },
        { nombre: 'Esqueleto', base: 'esqueleto', lado: 'enemigo', rol: 'Se levanta del sarcófago', x: 7, y: 7, nivel: 'nv-hal-cripta', oculto: true },
      ],
      niveles: [(() => { const n = desdeZona('cripta', 'nv-hal-cripta', 'La cripta', { oscuro: true }); return n ? decorarTematica(n, 'halloween') : n; })()],
    },
  ],
});

CAMPANAS.push({
  id: 'os-posada', oneshot: true,
  titulo: 'La Posada Asediada',
  subtitulo: 'Una noche de tormenta, bandidos en la puerta y un huésped con un secreto · Niveles 1–3',
  resumen: 'Llueve a cántaros. El grupo se refugia en la posada del Jabalí Tuerto, donde también se esconde un mensajero herido. A medianoche llaman a la puerta: los bandidos de la capitana Sable lo quieren a él… y a lo que lleva.',
  escenas: [
    {
      id: 'esc-os-posada', nombre: 'La noche del asedio',
      // El lugar también pelea: la posada vieja cruje, humea y se inunda de cerveza (iniciativa 20)
      guarida: { nombre: 'El Jabalí Tuerto', activa: true, acciones: [
        { n: 'Humo de la chimenea', t: 'una nube de 15 pies tapa la vista hasta su próximo turno.' },
        { n: 'Viga que cae', t: 'caen tablas en un cuadrado de 10 pies; DES CD 12 o 2d6 contundente.' },
        { n: 'Barril reventado', t: 'la cerveza encharca el suelo: todos en el suelo salvan DES CD 10 o caen derribados.' },
      ] },
      resumen: 'Fuego en la chimenea, cerveza tibia y cinco desconocidos mirándose de reojo. Un golpe en la puerta: «Entreguen al mensajero y nadie sale herido».',
      secretos: ['El mensajero Elric lleva una carta sellada que prueba que el barón local paga a los bandidos.', 'Uno de los huéspedes, «el buhonero», es un espía de los bandidos: abrirá la ventana trasera cuando empiece el ataque.', 'La capitana Sable negocia: se va con 100 po o con la carta. Si cae ella, los demás huyen.', 'La bodega (trampilla tras la barra) tiene una salida al establo.'],
      npcs: [
        { nombre: 'Posadera Marga', base: 'posadero', lado: 'aliado', rol: 'Dueña', nota: 'Tiene una ballesta bajo la barra.', x: 10, y: 3, nivel: 'nv-pos-taberna' },
        { nombre: 'Elric', base: 'civil', lado: 'neutral', rol: 'Mensajero herido', nota: 'Tiene 2 PG. Si muere, la carta se pierde.', x: 3, y: 2, nivel: 'nv-pos-hab' },
        { nombre: '«El buhonero»', base: 'espia', lado: 'enemigo', rol: 'Espía infiltrado', nota: 'Parece un huésped más.', x: 3, y: 8, nivel: 'nv-pos-taberna' },
        { nombre: 'Capitana Sable', base: 'bandido', lado: 'enemigo', rol: 'Jefa de los bandidos', x: 7, y: 12, nivel: 'nv-pos-taberna', srd: 'srd-bandit-captain', oculto: true },
        { nombre: 'Bandido', base: 'bandido', lado: 'enemigo', rol: 'En la puerta', x: 6, y: 12, nivel: 'nv-pos-taberna', oculto: true },
        { nombre: 'Bandido', base: 'bandido', lado: 'enemigo', rol: 'En la puerta', x: 8, y: 12, nivel: 'nv-pos-taberna', oculto: true },
        { nombre: 'Bandido', base: 'bandido', lado: 'enemigo', rol: 'Ventana trasera', x: 0, y: 3, nivel: 'nv-pos-taberna', oculto: true },
        { nombre: 'Matón', base: 'maton', lado: 'enemigo', rol: 'Derriba la puerta', x: 7, y: 13, nivel: 'nv-pos-taberna', oculto: true },
      ],
      niveles: [
        desdeZona('taberna', 'nv-pos-taberna', 'El Jabalí Tuerto', { a: 'nv-pos-hab' }),
        salida(desdeZona('habitacion', 'nv-pos-hab', 'Habitaciones'), 'nv-pos-taberna', 'aba'),
      ],
    },
  ],
});

CAMPANAS.push({
  id: 'os-arana', oneshot: true,
  titulo: 'El Nido de la Viuda',
  subtitulo: 'Una cueva, telarañas y una caravana desaparecida · Niveles 2–4',
  resumen: 'Una caravana de especias no llegó al pueblo. Su rastro termina en la boca de una cueva cubierta de seda blanca. Dentro se oye a alguien pedir ayuda… o algo que imita su voz.',
  escenas: [
    {
      id: 'esc-os-arana', nombre: 'El nido',
      // La cueva es parte de la viuda: seda, veneno y crías (iniciativa 20)
      guarida: { nombre: 'El nido de la viuda', activa: true, acciones: [
        { n: 'Lluvia de seda', t: 'cae seda pegajosa: todos en el suelo salvan DES CD 12 o quedan apresados.' },
        { n: 'Gotas de veneno', t: 'gotean del techo en un cuadrado de 10 pies; CON CD 11 o 2d6 veneno (mitad si la supera) y envenenado.' },
        { n: 'Velo de telarañas', t: 'una cortina de seda de 20 pies tapa la vista hasta su próximo turno.' },
      ] },
      resumen: 'La seda cruje bajo las botas. Bultos envueltos cuelgan del techo y, al fondo, unos ojos brillan en racimos de ocho.',
      secretos: ['Dos de los bultos son mercaderes vivos (envenenados, 1 PG). El tercero es la carga de especias: 200 po en total.', 'La araña madre ataca desde el techo: la primera vez, con Ventaja si nadie la buscó (Percepción CD 14).', 'Quemar las telarañas abre camino pero puede alcanzar a los mercaderes.'],
      npcs: [
        { nombre: 'Viuda madre', base: 'arana-gigante', lado: 'enemigo', rol: 'Araña gigante', nota: 'Ataca desde el techo.', x: 18, y: 8, nivel: 'nv-ara-nido', srd: 'srd-giant-spider' },
        { nombre: 'Araña gigante', base: 'arana-gigante', lado: 'enemigo', rol: 'Cría', x: 12, y: 12, nivel: 'nv-ara-nido', srd: 'srd-giant-spider' },
        { nombre: 'Enjambre de arañas', base: 'enjambre-insectos', lado: 'enemigo', rol: 'Entre los huesos', x: 8, y: 6, nivel: 'nv-ara-nido' },
        { nombre: 'Mercader Tomás', base: 'mercader', lado: 'neutral', rol: 'Envuelto en seda', nota: 'Envenenado, 1 PG.', x: 20, y: 4, nivel: 'nv-ara-nido' },
        { nombre: 'Mercadera Ilse', base: 'mercader', lado: 'neutral', rol: 'Envuelta en seda', nota: 'Envenenada, 1 PG.', x: 21, y: 13, nivel: 'nv-ara-nido' },
      ],
      niveles: [desdeZona('arana', 'nv-ara-nido', 'El nido de la viuda')],
    },
  ],
});

// ------------------------------------------------------------------ Repaso de todas las campañas
// Pistas para el DM sacadas de los secretos que hablan de un objeto del mapa («el altar se activa si…»):
// quedan marcadas sobre ese objeto, con la prueba que piden y lo que se encuentra.
const OBJ_DE_SECRETO = [
  [/\baltar/i, ['altar']], [/\bcofre|\bba[uú]l/i, ['cofre']], [/\bestatua/i, ['estatua']], [/sarc[oó]fago/i, ['sarcofago']], [/\bata[uú]d/i, ['ataud']],
  [/\blibro\b|\batril/i, ['atril', 'estante', 'escritorio']], [/estanter[ií]a|\bestante/i, ['estante']], [/escritorio|cartas del/i, ['escritorio']], [/chimenea/i, ['chimenea']],
  [/\bbarril/i, ['barril']], [/\bcaja/i, ['cajas']], [/\bjaula/i, ['jaula']], [/\bpozo/i, ['pozo']], [/\btrono/i, ['trono']], [/\bfuente/i, ['fuente']],
  [/tim[oó]n/i, ['timon']], [/ca[ñn][oó]n/i, ['canon']], [/caldero/i, ['caldero']], [/c[ií]rculo/i, ['circulo']], [/\bportal/i, ['portal']],
  [/obelisco/i, ['obelisco']], [/t[oó]tem/i, ['totem']], [/\bropero|armario/i, ['ropero']], [/carreta/i, ['carreta']], [/balista/i, ['balista']], [/catapulta/i, ['catapulta']],
  [/lente|linterna del faro/i, ['faro']], [/palanca/i, ['palanca']], [/\bcama\b/i, ['cama', 'camadoble']], [/sarcófagos|tumba/i, ['sarcofago', 'lapida']],
];
const COSA = /\b(llaves?|diario|libro de cuentas|libro|cartas?|mapa|amuleto|anillo|br[uú]jula|sello|colgante|pergamino|poci[oó]n|gema|corona|daga|cetro|medall[oó]n|reliquia|ídolo|idolo)\b((?: de| del)(?: la| el| los| las)? [A-ZÁÉÍÓÚa-záéíóúñ]+)?/i;
const PIDE = /\b(?:si|cuando) (?:se )?(?:ponen|pone|colocan|coloca|tocan|toca|gira|giran|usan|usa|alguien)|se activa|se abre con|necesita|requiere|solo (?:con|si)|hace falta|con la llave/i;
const HAB = /(Investigaci[oó]n|Percepci[oó]n|Arcanos|Historia|Religi[oó]n|Naturaleza|Supervivencia|Perspicacia)/i;
const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const normalHab = (h) => ({ investigacion: 'Investigación', percepcion: 'Percepción', religion: 'Religión' }[h.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')] || mayus(h.toLowerCase()));
function pistaJunto(nv, ks, datos) {
  if (!nv) return nv;
  const o = (nv.obj || []).find((x) => ks.includes(x.k));
  return o ? ponerPista(nv, o.x, o.y, datos) : nv;
}
function pistasDeSecretos(esc) {
  const usadas = new Set();
  (esc.secretos || []).forEach((t) => {
    const par = OBJ_DE_SECRETO.find(([re]) => re.test(t));
    if (!par) return;
    for (const nv of esc.niveles) {
      const o = (nv.obj || []).find((x) => par[1].includes(x.k) && !usadas.has(x.id));
      if (!o || (nv.pistas || []).some((q) => q.x === o.x && q.y === o.y)) continue;
      usadas.add(o.id);
      const hab = (t.match(HAB) || [])[1];
      const cd = Number((t.match(/CD (\d+)/) || [])[1]) || 12;
      const cosa = (t.match(COSA) || [])[0];
      const idx = esc.niveles.indexOf(nv);
      esc.niveles[idx] = ponerPista(nv, o.x, o.y, { tipo: PIDE.test(t) ? 'falta' : 'hay', texto: t, hab: hab ? normalHab(hab) : (PIDE.test(t) ? 'Arcanos' : 'Investigación'), cd, objeto: cosa && !PIDE.test(t) ? mayus(cosa.trim()) : '' });
      return;
    }
  });
}
function pulirCampana(c) {
  c.escenas.forEach((esc) => {
    esc.niveles = esc.niveles.filter(Boolean);
    const ids = new Set(esc.niveles.map((l) => l.id));
    // Ids únicos de los objetos de cada nivel (si se repiten, el mapa dibuja objetos de otro lugar)
    esc.niveles = esc.niveles.map((nv) => {
      const vistos = new Set();
      return { ...nv, obj: nv.obj.map((o, i) => { const id = vistos.has(o.id) ? `${nv.id}-o${i}x` : o.id; vistos.add(id); return id === o.id ? o : { ...o, id }; }) };
    });
    // Escaleras que no llevan a ningún lugar de la escenario: fuera (confunden al jugador)
    esc.niveles = esc.niveles.map((nv) => ({ ...nv, obj: nv.obj.filter((o) => !OBJETOS[o.k]?.escalera || OBJETOS[o.k]?.opcional || (o.a && ids.has(o.a))) }));
    // Bajo una trampilla se sube por una escalera de mano (y se ve como tal)
    esc.niveles.forEach((nv) => nv.obj.filter((o) => o.k === 'trampilla' && o.a).forEach((t) => {
      const dest = esc.niveles.find((l) => l.id === t.a);
      if (!dest) return;
      const v = dest.obj.find((o) => o.k === 'escalera' && o.a === nv.id);
      if (v) dest.obj = dest.obj.map((o) => (o === v ? { ...o, k: 'escalamano', w: 1, h: 1 } : o));
    }));
    // Lugares pequeños, más grandes (los personajes puestos se mueven con el mapa)
    esc.niveles = esc.niveles.map((nv) => {
      const [W, H] = tamanoMinimo(nv.w, nv.h);
      if (W === nv.w && H === nv.h) return nv;
      const { nv: n, mover } = estirar(nv, W, H);
      esc.npcs = (esc.npcs || []).map((p) => (p.nivel === nv.id && p.x != null ? (() => { const [x, y] = mover(p.x, p.y); return { ...p, x, y }; })() : p));
      return n;
    });
    // Personajes puestos sobre un muro o un mueble: a la casilla libre más cercana
    esc.npcs = (esc.npcs || []).map((p) => {
      const nv = esc.niveles.find((l) => l.id === p.nivel);
      if (!nv || p.x == null || transitable(nv, p.x, p.y)) return p;
      for (let r = 1; r < 6; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) === r && transitable(nv, p.x + dx, p.y + dy) && !esc.npcs.some((q) => q !== p && q.nivel === p.nivel && q.x === p.x + dx && q.y === p.y + dy)) return { ...p, x: p.x + dx, y: p.y + dy };
      }
      return p;
    });
    pistasDeSecretos(esc);
  });
  return c;
}
CAMPANAS.forEach(pulirCampana);
// La campaña épica para el DM automático: sus mapas y su guion van tal cual (las coordenadas del guion no se mueven)
CAMPANAS.push(CAMPANA_EPICA);

export const TODAS_LAS_ESCENAS = CAMPANAS.flatMap((c) =>
  c.escenas.map((e) => ({
    ...e,
    campanaId: c.id,
    campanaTitulo: c.titulo,
  }))
);

export function tacticoDesdeEscena(escena) {
  return {
    niveles: (escena.niveles || [])
      .filter(Boolean)
      .map((nv) => ({
        ...nv,
        filas: [...nv.filas],
        obj: (nv.obj || [])
          .filter(Boolean)
          .map((o, i) => ({ ...o, id: o.id || `${nv.id}-o${i}` })),
      })),
  };
}
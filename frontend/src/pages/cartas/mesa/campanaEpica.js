// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\campanaEpica.js
// «La Corona del Eclipse»: campaña épica en seis escenarios pensada para el DM automático. Cada escena trae su
// guion: presentación, disparadores por zona (con pruebas y emboscadas), charlas, desenlace, botín, el paso de
// la misión que cumple y la salida hacia la escena siguiente. También se puede jugar con un DM de carne y hueso.
import { sala, pintar, ponerObjeto, ponerPista } from './reglasTablero';

// Un lugar: «suelo» lo llena de suelo (exteriores); luego salas, celdas y objetos. Ids fijos para objetos.
function lugar(id, nombre, ambiente, w, h, pasos, extra = {}) {
  let nv = { id, nombre, ambiente, w, h, filas: Array.from({ length: h }, () => ' '.repeat(w)), obj: [], ...extra };
  const rect = (x0, y0, ww, hh) => { const c = []; for (let y = y0; y < y0 + hh; y++) for (let x = x0; x < x0 + ww; x++) c.push([x, y]); return c; };
  const api = {
    suelo: (x0 = 0, y0 = 0, ww = w, hh = h, ch = '.') => { nv = pintar(nv, rect(x0, y0, ww, hh), ch); },
    // Una sala con su muro (también sobre suelo ya pintado, como una casa en una plaza)
    muro: (x0, y0, ww, hh) => { nv = pintar(nv, rect(x0, y0, ww, hh).filter(([x, y]) => x === x0 || y === y0 || x === x0 + ww - 1 || y === y0 + hh - 1), '#'); nv = sala(nv, x0, y0, ww, hh); },
    p: (ch, ...celdas) => { nv = pintar(nv, celdas, ch); },
    o: (k, x, y, girado = false, destino = '') => { nv = ponerObjeto(nv, k, x, y, girado, destino); },
    pista: (x, y, datos) => { nv = ponerPista(nv, x, y, datos); },
  };
  pasos(api);
  return { ...nv, obj: nv.obj.map((o, i) => ({ ...o, id: `${id}-o${i}` })), pistas: (nv.pistas || []).map((q, i) => ({ ...q, id: `${id}-p${i}` })) };
}

// Atajos para los personajes de las escenas (base = NPD genérico; stats = sus números en esta campaña)
const E = (nombre, base, x, y, nivel, extra = {}) => ({ nombre, base, lado: 'enemigo', x, y, nivel, ...extra });
const N = (nombre, base, x, y, nivel, extra = {}) => ({ nombre, base, lado: 'neutral', x, y, nivel, ...extra });
const A = (nombre, base, x, y, nivel, extra = {}) => ({ nombre, base, lado: 'aliado', x, y, nivel, ...extra });

// ------------------------------------------------------------ 1. Vadoscuro en llamas
const vado = lugar('ep-vado', 'Plaza de Vadoscuro', 'ciudad', 30, 18, ({ suelo, muro, p, o, pista }) => {
  suelo();
  muro(2, 1, 7, 5); p('d', [5, 5]); p('w', [2, 3]);
  muro(12, 1, 6, 5); p('D', [14, 5]);
  muro(21, 1, 7, 6); p('d', [24, 6]); p('w', [27, 3]);
  muro(2, 12, 7, 5); p('d', [5, 12]);
  muro(20, 12, 8, 5); p('d', [23, 12]);
  o('cama', 3, 2); o('altar', 6, 2); o('estante', 3, 4);
  o('escombros', 13, 3); o('fogata', 15, 2);
  o('bar', 26, 2); o('mesa', 22, 2); o('barril', 22, 4);
  o('fuente', 14, 8); o('carreta', 9, 9); o('barril', 10, 7); o('cajas', 18, 11);
  o('fogata', 17, 7); o('escombros', 20, 9); o('puesto', 7, 7);
  o('mesa', 3, 14); o('camastro', 21, 13); o('cajas', 25, 15);
  pista(6, 2, { texto: 'Bajo el altar hay un hueco vacío del tamaño de un puño, con restos de un cofrecillo roto: se llevaron algo.', hab: 'Investigación', cd: 11, tipo: 'falta' });
});

// ------------------------------------------------------------ 2. El Bosque de las Agujas
const bosque = lugar('ep-bosque', 'Bosque de las Agujas', 'bosque', 32, 20, ({ suelo, p, o, pista }) => {
  suelo();
  // El río y su puente
  for (let y = 0; y < 20; y++) p('~', [19, y], [20, y]);
  p('=', [19, 9], [20, 9], [19, 10], [20, 10]);
  [[2, 2], [5, 6], [3, 14], [8, 3], [10, 16], [13, 5], [15, 13], [24, 3], [27, 6], [23, 15], [28, 16], [30, 2], [12, 1], [6, 18], [26, 12]].forEach(([x, y]) => o('arbol', x, y));
  [[9, 7], [16, 8], [22, 6], [25, 9], [22, 13]].forEach(([x, y]) => o('arbusto', x, y));
  o('roca', 14, 11); o('roca', 24, 11); o('tronco', 17, 15); o('telarana', 29, 9);
  o('foso', 12, 10);
  o('fogata', 5, 4); o('tienda', 2, 4);
  p('x', [21, 9], [21, 10], [22, 10]);
  pista(16, 9, { texto: 'Pelos grises enganchados en la corteza y huellas que se pierden hacia el puente: lobos, muchos, y grandes.', hab: 'Supervivencia', cd: 12 });
});

// ------------------------------------------------------------ 3. La Cripta del Rey Ceniza (dos lugares)
const criptaA = lugar('ep-cripta-a', 'Cripta — Salón de los caídos', 'cripta', 26, 16, ({ muro, p, o }) => {
  muro(0, 0, 26, 16);
  for (let y = 1; y < 15; y++) p('#', [16, y]);
  p('L', [16, 8]);
  [[4, 3], [4, 12], [9, 3], [9, 12]].forEach(([x, y]) => o('columna', x, y));
  o('sarcofago', 6, 6); o('sarcofago', 11, 9); o('huesos', 13, 3); o('brasero', 14, 12);
  o('glifo', 8, 8);
  o('altar', 20, 3); o('estatua', 23, 12); o('columna', 19, 11);
  o('escalera', 23, 7, false, 'ep-cripta-b');
}, { esOscuro: true });
const criptaB = lugar('ep-cripta-b', 'Cripta — Tumba del Rey Ceniza', 'cripta', 22, 14, ({ muro, o, p }) => {
  muro(0, 0, 22, 14);
  o('escalera', 1, 6, false, 'ep-cripta-a');
  o('sarcofago', 10, 6); o('brasero', 7, 3); o('brasero', 13, 3); o('brasero', 7, 10); o('brasero', 13, 10);
  o('columna', 4, 2); o('columna', 4, 11); o('columna', 17, 2); o('columna', 17, 11);
  o('portal', 19, 6);
  p('x', [10, 3], [11, 3], [10, 10], [11, 10]);
}, { esOscuro: true });

// ------------------------------------------------------------ 4. El Puerto Ahogado
const puerto = lugar('ep-puerto', 'Muelles del Puerto Ahogado', 'puerto', 30, 18, ({ suelo, muro, p, o, pista }) => {
  suelo(0, 0, 30, 13);
  suelo(0, 13, 30, 5, '~');
  suelo(4, 13, 2, 4, '='); suelo(14, 13, 2, 4, '='); suelo(24, 13, 5, 2, '=');
  muro(8, 1, 9, 7); p('d', [12, 7]); p('w', [8, 4]);
  muro(20, 1, 8, 6); p('d', [23, 6]);
  o('cajas', 9, 2); o('cajas', 10, 2); o('barril', 15, 2); o('sacos', 14, 5); o('mesa', 10, 4);
  o('cajas', 21, 2); o('barril', 26, 2); o('altar', 24, 3);
  o('bolardo', 4, 12); o('bolardo', 14, 12); o('red', 2, 10); o('ancla', 18, 10); o('cajas', 7, 10); o('barril', 19, 8);
  o('bote', 26, 15);
  pista(24, 3, { texto: 'Sobre el altar improvisado, un libro de cuentas: «Tres fragmentos entregados. El cuarto, en la Torre. Paga la Hechicera Vael».', hab: 'Investigación', cd: 12, objeto: 'Libro de cuentas del culto' });
});

// ------------------------------------------------------------ 5. La Torre del Eclipse (dos lugares)
const torreA = lugar('ep-torre-a', 'Torre — Sala de armas', 'castillo', 24, 16, ({ muro, p, o }) => {
  muro(0, 0, 24, 16);
  p('d', [0, 8]);
  [[5, 4], [5, 11], [12, 4], [12, 11]].forEach(([x, y]) => o('columna', x, y));
  o('armero', 16, 1); o('estandarte', 9, 1); o('mesa', 8, 7); o('banco', 8, 9); o('brasero', 18, 7);
  o('escalera', 21, 13, false, 'ep-torre-b');
});
const torreB = lugar('ep-torre-b', 'Torre — Observatorio del eclipse', 'castillo', 20, 14, ({ muro, o, p }) => {
  muro(0, 0, 20, 14);
  o('escalera', 1, 11, false, 'ep-torre-a');
  o('circulo', 9, 5); o('atril', 6, 3); o('alquimia', 13, 2); o('estante', 15, 10); o('cristal', 4, 8);
  o('portal', 17, 6);
  p('w', [10, 0], [19, 4], [0, 4]);
});

// ------------------------------------------------------------ 6. El Trono del Eclipse
const trono = lugar('ep-trono', 'El Trono del Eclipse', 'volcan', 28, 18, ({ suelo, p, o }) => {
  suelo();
  for (let x = 0; x < 28; x++) { p('^', [x, 0]); p('^', [x, 17]); }
  for (let y = 0; y < 18; y++) { p('^', [0, y]); p('^', [27, y]); }
  // Ríos de lava que parten la sala
  for (let y = 4; y < 14; y++) if (y !== 8 && y !== 9) p('^', [9, y]);
  for (let y = 4; y < 14; y++) if (y !== 6 && y !== 11) p('^', [18, y]);
  p('x', [5, 5], [6, 12], [13, 14], [22, 4], [23, 13]);
  o('trono', 22, 8); o('altar', 24, 8);
  [[5, 3], [5, 14], [13, 3], [13, 14], [21, 3], [21, 14]].forEach(([x, y]) => o('columna', x, y));
  o('brasero', 15, 8); o('obelisco', 11, 9);
});

// ------------------------------------------------------------ La campaña
export const CAMPANA_EPICA = {
  id: 'camp-eclipse',
  titulo: '16. La Corona del Eclipse',
  subtitulo: 'Épica · seis escenarios · Niveles 3–6 · lista para el DM automático',
  resumen: 'Hace siglos, el Rey Ceniza quiso apagar el sol con la Corona del Eclipse. Alguien está reuniendo sus fragmentos, y el primero acaba de ser robado de Vadoscuro entre llamas.',
  misiones: [
    { titulo: 'La Corona del Eclipse', pasos: [{ texto: 'Defender Vadoscuro' }, { texto: 'Seguir el rastro por el Bosque de las Agujas' }, { texto: 'Recuperar el fragmento de la Cripta del Rey Ceniza' }, { texto: 'Descubrir quién compra los fragmentos', oculto: true }, { texto: 'Subir a la Torre del Eclipse', oculto: true }, { texto: 'Detener al Señor del Eclipse', oculto: true }] },
  ],
  escenas: [
    {
      id: 'ep-esc-vado',
      nombre: 'Vadoscuro en llamas',
      resumen: 'La plaza arde. Goblins saquean las casas mientras la guardia del pueblo resiste junto a la fuente.',
      secretos: ['Los goblins buscaban el fragmento de la corona guardado bajo el altar de la casa de la hermana Odila.', 'Grub obedece a alguien que paga en monedas negras con un sol eclipsado.'],
      npcs: [
        E('Goblin 1', 'goblin', 18, 8, 'ep-vado'), E('Goblin 2', 'goblin', 20, 10, 'ep-vado'), E('Goblin 3', 'goblin', 19, 6, 'ep-vado'),
        E('Goblin arquero', 'goblin', 22, 8, 'ep-vado', { stats: { atq: 'Arco corto +4 · 1d6+2' } }),
        E('Grub, jefe goblin', 'maton', 24, 9, 'ep-vado', { rol: 'Jefe', stats: { ca: 14, pg: 32, atq: 'Hacha de guerra +4 · 1d8+2 (×2)' } }),
        A('Capitana Ilsa', 'guardia', 4, 8, 'ep-vado', { rol: 'Guardia del pueblo' }),
        N('Hermana Odila', 'civil', 4, 3, 'ep-vado', { rol: 'Sacerdotisa' }),
      ],
      niveles: [vado],
      guion: {
        titulo: 'Capítulo 1 · Vadoscuro en llamas',
        llegada: { nivel: 'ep-vado', x: 1, y: 9 },
        intro: 'El humo se ve desde el camino. Al entrar en Vadoscuro, la plaza arde: goblins saquean las casas y la capitana Ilsa, sola junto a la fuente, les grita que resistan. Al otro lado, un goblin enorme con un hacha da órdenes.',
        disparadores: [
          { id: 'vado-casa', nivel: 'ep-vado', x: 14, y: 6, r: 2, titulo: 'La casa en llamas', texto: 'Gritos dentro de la casa en llamas: una familia está atrapada tras una viga caída.', prueba: { que: 'h:Atletismo', cd: 13, exito: 'Levantan la viga entre chispas: la familia sale tosiendo, viva.', fallo: 'La viga no cede y las llamas muerden. Al final la familia escapa por la ventana, pero alguien se ha quemado.', efecto: { dano: '1d6' } } },
        ],
        dialogos: {
          'Hermana Odila': [
            'Gracias a los dioses que llegaron. Los goblins no buscaban oro: se llevaron lo que guardaba bajo el altar.',
            'Era un fragmento de la Corona del Eclipse. Hace siglos, el Rey Ceniza quiso apagar el sol con ella.',
            'Si alguien está reuniendo los fragmentos… sigan a los goblins hacia el este, por el Bosque de las Agujas. El segundo duerme en la cripta del rey.',
          ],
          'Capitana Ilsa': ['¡Llegan a tiempo! Ayúdenme a echar a estos goblins. El grandote del hacha es Grub: si cae, los demás corren.'],
        },
        victoria: 'Grub cae y los goblins que quedan huyen entre el humo. En su bolsa hay monedas negras con un sol eclipsado grabado: alguien les pagó por este saqueo.',
        botin: { monedas: { po: 40 }, objetos: [{ nombre: 'Poción de curación', cant: 2 }, { nombre: 'Moneda negra del eclipse', cant: 1 }] },
        paso: 0,
        salida: { nivel: 'ep-vado', x: 29, y: 9, texto: 'El camino del este se adentra en un bosque de pinos negros: el Bosque de las Agujas.', a: 'ep-esc-bosque' },
      },
    },
    {
      id: 'ep-esc-bosque',
      nombre: 'El Bosque de las Agujas',
      resumen: 'Pinos negros, un río helado y un puente de troncos. El rastro de los goblins va hacia el puente.',
      secretos: ['Una manada de lobos, criada por los goblins, espera escondida al otro lado del puente.', 'El ermitaño Brann vio pasar a los goblins con una caja negra hacia la cripta.'],
      npcs: [
        N('Ermitaño Brann', 'civil', 4, 6, 'ep-bosque', { rol: 'Ermitaño' }),
        E('Lobo 1', 'lobo', 23, 8, 'ep-bosque', { oculto: true }), E('Lobo 2', 'lobo', 24, 12, 'ep-bosque', { oculto: true }), E('Lobo 3', 'lobo', 26, 10, 'ep-bosque', { oculto: true }),
        E('Huargo alfa', 'lobo', 27, 9, 'ep-bosque', { oculto: true, rol: 'Jefe de la manada', sub: 'Grande · bestia · VD 2', stats: { ca: 14, pg: 37, atq: 'Mordisco +5 · 2d6+3' } }),
      ],
      niveles: [bosque],
      guion: {
        titulo: 'Capítulo 2 · El Bosque de las Agujas',
        llegada: { nivel: 'ep-bosque', x: 1, y: 10 },
        intro: 'Los pinos crecen tan juntos que apenas pasa la luz. El rastro de los goblins sigue el sendero hacia un río helado. Junto a una fogata, un viejo ermitaño los mira sin miedo.',
        disparadores: [
          { id: 'bosque-huellas', nivel: 'ep-bosque', x: 10, y: 10, r: 2, titulo: 'Huellas en el barro', texto: 'El barro del sendero está lleno de huellas.', prueba: { que: 'h:Supervivencia', cd: 12, exito: 'Las huellas de lobo rodean el puente y se esconden al otro lado: los están esperando.', fallo: 'Demasiadas huellas mezcladas para sacar nada en claro.' } },
          { id: 'bosque-puente', nivel: 'ep-bosque', x: 20, y: 9, r: 1, texto: 'Un aullido corta el aire. Del otro lado del puente salen lobos, y detrás de ellos un huargo enorme.', revela: true, combate: true },
        ],
        dialogos: {
          'Ermitaño Brann': [
            'Goblins, sí. Pasaron con una caja negra que zumbaba como un panal. Iban hacia la vieja cripta, al otro lado del río.',
            'Cuidado con el puente. Esas bestias no son lobos de aquí: alguien las trajo y las alimenta.',
          ],
        },
        victoria: 'El huargo alfa cae en el agua helada. Más allá del río, entre la niebla, asoma la entrada de piedra de una cripta.',
        botin: { monedas: { po: 15 }, objetos: [{ nombre: 'Colmillo de huargo', cant: 1 }] },
        paso: 1,
        salida: { nivel: 'ep-bosque', x: 31, y: 10, texto: 'Una escalera de piedra baja hacia la Cripta del Rey Ceniza.', a: 'ep-esc-cripta' },
      },
    },
    {
      id: 'ep-esc-cripta',
      nombre: 'La Cripta del Rey Ceniza',
      resumen: 'Columnas rotas, sarcófagos abiertos y un frío que no es del invierno. Una puerta de piedra con un sol negro cierra el paso.',
      secretos: ['La puerta del sol negro se abre con una oración al rey (Religión CD 13) o a la fuerza (Fuerza CD 15).', 'El Rey Ceniza despertó al tocar los goblins su fragmento: los goblins no salieron.'],
      guarida: { nombre: 'La cripta del rey', activa: true, acciones: [
        { n: 'Ceniza que ciega', t: 'una ráfaga de ceniza llena la sala: todos en el suelo salvan CON CD 12 o quedan cegados.' },
        { n: 'Manos de los muertos', t: 'brazos esqueléticos salen del suelo: todos en el suelo salvan FUE CD 13 o caen derribados.' },
        { n: 'Susurro del rey', t: 'la voz del rey retumba en las paredes: todos salvan SAB CD 12 o quedan asustados.' },
      ] },
      npcs: [
        E('Esqueleto 1', 'esqueleto', 10, 5, 'ep-cripta-a'), E('Esqueleto 2', 'esqueleto', 12, 11, 'ep-cripta-a'), E('Esqueleto 3', 'esqueleto', 13, 7, 'ep-cripta-a'),
        E('Rey Ceniza', 'veterano', 12, 7, 'ep-cripta-b', { rol: 'Jefe', sub: 'Mediano · no muerto · VD 5', stats: { ca: 16, pg: 75, atq: 'Espada de ceniza +6 · 1d10+4 (×2)' } }),
        E('Zombi 1', 'zombi', 8, 5, 'ep-cripta-b'), E('Zombi 2', 'zombi', 8, 9, 'ep-cripta-b'),
      ],
      niveles: [criptaA, criptaB],
      guion: {
        titulo: 'Capítulo 3 · La Cripta del Rey Ceniza',
        llegada: { nivel: 'ep-cripta-a', x: 2, y: 8 },
        intro: 'El aire huele a ceniza fría. Entre las columnas, figuras de hueso se levantan con un crujido. Al fondo, una puerta de piedra muestra un sol negro grabado.',
        disparadores: [
          { id: 'cripta-puerta', nivel: 'ep-cripta-a', x: 15, y: 8, r: 1, titulo: 'La puerta del sol negro', texto: 'Una inscripción rodea el sol negro: «Solo quien recuerda al rey pasa».', prueba: { que: 'h:Religión', cd: 13, exito: { nota: 'Recitan la vieja oración al Rey Ceniza y la piedra se aparta con un gemido.', puerta: { tn: 'ep-cripta-a', x: 16, y: 8, est: 'd' } }, fallo: 'La puerta no se mueve. Quizá ceda a la fuerza (pídanle al DM forzarla).' } },
          { id: 'cripta-rey', nivel: 'ep-cripta-b', x: 4, y: 6, r: 3, texto: 'Sobre el sarcófago, una figura con corona de hueso abre los ojos: dos brasas rojas. «¿Quién viene a robarle al rey lo que es suyo?»' },
        ],
        victoria: 'El Rey Ceniza se deshace en polvo gris. Entre la ceniza queda el segundo fragmento de la corona, frío como el hielo. Al fondo de la tumba, un portal se enciende con luz violeta.',
        botin: { monedas: { po: 120 }, objetos: [{ nombre: 'Fragmento de la Corona del Eclipse', cant: 1 }, { nombre: 'Poción de curación mayor', cant: 1 }] },
        paso: 2,
        salida: { nivel: 'ep-cripta-b', x: 19, y: 7, texto: 'El portal los arrastra en un remolino de ceniza… y los escupe sobre las tablas mojadas de un muelle.', a: 'ep-esc-puerto' },
      },
    },
    {
      id: 'ep-esc-puerto',
      nombre: 'El Puerto Ahogado',
      resumen: 'Muelles podridos, almacenes cerrados y niebla salada. Hombres con túnicas negras cargan cajas en un bote.',
      secretos: ['El almacén del este es el templo del culto del Eclipse: allí está el libro de cuentas.', 'Dos matones esperan escondidos en el almacén del oeste.'],
      npcs: [
        N('Mirela la contrabandista', 'bandido', 2, 3, 'ep-puerto', { rol: 'Contrabandista' }),
        E('Cultista 1', 'cultista', 21, 9, 'ep-puerto'), E('Cultista 2', 'cultista', 24, 10, 'ep-puerto'), E('Cultista 3', 'cultista', 26, 8, 'ep-puerto'),
        E('Sacerdote del Eclipse', 'aprendiz', 24, 4, 'ep-puerto', { rol: 'Líder del culto', stats: { ca: 13, pg: 33, atq: 'Rayo de sombra +5 · 2d8' } }),
        E('Matón del muelle 1', 'maton', 10, 3, 'ep-puerto', { oculto: true }), E('Matón del muelle 2', 'maton', 14, 4, 'ep-puerto', { oculto: true }),
      ],
      niveles: [puerto],
      guion: {
        titulo: 'Capítulo 4 · El Puerto Ahogado',
        llegada: { nivel: 'ep-puerto', x: 1, y: 6 },
        intro: 'Niebla salada y olor a pescado podrido. Al este, hombres con túnicas negras y un sol eclipsado bordado cargan cajas en un bote. Una mujer con un pañuelo rojo les hace señas desde las sombras.',
        disparadores: [
          { id: 'puerto-almacen', nivel: 'ep-puerto', x: 12, y: 8, r: 1, texto: 'La puerta del almacén se abre de una patada: dos matones salen con garrotes.', revela: ['Matón'], combate: true },
        ],
        dialogos: {
          'Mirela la contrabandista': [
            'Sss. Esos de negro pagan bien, pero no me gusta lo que cargan. Cajas que susurran.',
            'Su jefe es un sacerdote que reza en el almacén del este. Y en el del oeste esconden músculo, por si acaso.',
          ],
        },
        victoria: 'El sacerdote cae sobre el muelle. Las cajas del bote están vacías: el fragmento ya salió hacia la Torre del Eclipse.',
        botin: { monedas: { po: 80, pp: 5 }, objetos: [{ nombre: 'Llave de la Torre del Eclipse', cant: 1 }] },
        paso: 3,
        salida: { nivel: 'ep-puerto', x: 27, y: 13, texto: 'Toman el bote del culto. Al amanecer, una torre negra se recorta contra un sol que empieza a oscurecerse.', a: 'ep-esc-torre' },
      },
    },
    {
      id: 'ep-esc-torre',
      nombre: 'La Torre del Eclipse',
      resumen: 'Una torre negra junto al mar. Abajo, la sala de armas; arriba, el observatorio donde se reúnen los fragmentos.',
      secretos: ['La hechicera Vael tiene tres fragmentos; el cuarto está en el Trono, con su señor.', 'Si Vael cae, el portal del observatorio lleva al Trono del Eclipse.'],
      npcs: [
        E('Guardia del Eclipse', 'veterano', 14, 8, 'ep-torre-a', { stats: { ca: 16, pg: 45, atq: 'Alabarda +5 · 1d10+3 (×2)' } }),
        E('Cultista 1', 'cultista', 10, 5, 'ep-torre-a'), E('Cultista 2', 'cultista', 10, 11, 'ep-torre-a'), E('Cultista 3', 'cultista', 17, 10, 'ep-torre-a'),
        E('Hechicera Vael', 'aprendiz', 12, 6, 'ep-torre-b', { rol: 'Jefa', stats: { ca: 14, pg: 60, atq: 'Rayo de eclipse +6 · 3d8' } }),
        E('Diablillo 1', 'diablillo', 8, 4, 'ep-torre-b'), E('Diablillo 2', 'diablillo', 8, 9, 'ep-torre-b'),
      ],
      niveles: [torreA, torreB],
      guion: {
        titulo: 'Capítulo 5 · La Torre del Eclipse',
        llegada: { nivel: 'ep-torre-a', x: 1, y: 8 },
        intro: 'La puerta de la torre cede con la llave del puerto. Dentro, la sala de armas: estandartes con el sol negro y guardias que ya los están esperando.',
        disparadores: [
          { id: 'torre-vael', nivel: 'ep-torre-b', x: 2, y: 11, r: 3, texto: 'En el centro del observatorio, tres fragmentos flotan sobre un círculo de runas. La hechicera Vael sonríe: «Llegan tarde. Cuando el sol se apague, mi señor despertará».' },
        ],
        victoria: 'Vael cae y los tres fragmentos se apagan. Pero el sol, allá afuera, ya es un anillo de fuego negro: el eclipse empezó. El portal del observatorio late, abierto.',
        botin: { monedas: { po: 150 }, objetos: [{ nombre: 'Tres fragmentos de la Corona del Eclipse', cant: 1 }, { nombre: 'Varita de proyectiles mágicos', cant: 1, sintonia: false }] },
        paso: 4,
        salida: { nivel: 'ep-torre-b', x: 17, y: 7, texto: 'Cruzan el portal. Calor, ceniza y un rugido que hace temblar la piedra.', a: 'ep-esc-trono' },
      },
    },
    {
      id: 'ep-esc-trono',
      nombre: 'El Trono del Eclipse',
      resumen: 'Una sala de basalto rodeada de lava. Sobre un trono de obsidiana espera el Señor del Eclipse, un dragón de ceniza.',
      secretos: ['El Señor del Eclipse es el alma del Rey Ceniza dentro de un dragón joven.', 'Al caer él, el eclipse se rompe y el sol vuelve.'],
      guarida: { nombre: 'El trono del eclipse', activa: true, acciones: [
        { n: 'Lluvia de ceniza ardiente', t: 'todos en el suelo salvan CON CD 13 o reciben 2d6 de fuego (mitad si la superan).' },
        { n: 'Grieta de lava', t: 'el suelo se abre: todos en el suelo salvan DES CD 14 o reciben 3d6 de fuego (mitad si la superan).' },
        { n: 'El eclipse se cierra', t: 'la oscuridad aprieta el alma: todos salvan SAB CD 13 o quedan asustados.' },
      ] },
      npcs: [
        E('Señor del Eclipse, dragón de ceniza', 'ogro', 21, 8, 'ep-trono', { rol: 'Jefe final', sub: 'Grande · dragón · VD 8', stats: { ca: 17, pg: 150, atq: 'Garras de ceniza +7 · 2d6+4 (×3)', vel: 40 } }),
        E('Campeón de ceniza', 'veterano', 15, 6, 'ep-trono', { stats: { ca: 17, pg: 58, atq: 'Espadón +6 · 2d6+3 (×2)' } }),
        E('Cultista 1', 'cultista', 14, 11, 'ep-trono'), E('Cultista 2', 'cultista', 12, 4, 'ep-trono'),
      ],
      niveles: [trono],
      guion: {
        titulo: 'Capítulo 6 · El Trono del Eclipse',
        llegada: { nivel: 'ep-trono', x: 3, y: 8 },
        intro: 'Ríos de lava rodean una sala de basalto. Sobre un trono de obsidiana, un dragón de escamas grises abre las alas: «El rey vuelve. El sol se apaga. Y ustedes arderán primero».',
        disparadores: [
          { id: 'trono-paso', nivel: 'ep-trono', x: 9, y: 8, r: 1, texto: 'El puente de roca sobre la lava tiembla bajo sus pies.' },
        ],
        victoria: 'El Señor del Eclipse se desploma con un rugido que se convierte en suspiro. La ceniza que lo formaba sube en espiral y, afuera, el anillo negro se rompe: el sol vuelve a brillar. Sobre el altar queda la última pieza de la corona, apagada para siempre.',
        botin: { monedas: { po: 500, pp: 20 }, objetos: [{ nombre: 'Corona del Eclipse (apagada)', cant: 1 }, { nombre: 'Escama de dragón de ceniza', cant: 1 }] },
        paso: 5,
        salida: { nivel: 'ep-trono', x: 24, y: 10, texto: 'Toman la corona del altar. Pesa más de lo que parece.', fin: 'FIN · Los cuatro fragmentos reunidos se vuelven polvo en sus manos. En Vadoscuro, la hermana Odila enciende una vela por cada héroe. Se cantarán canciones sobre el día en que el sol estuvo a punto de apagarse… y sobre quienes lo impidieron.' },
      },
    },
  ],
};
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\retro\temasExtra.js
// Más temas de 8 bits (lugares, planos y momentos) con sus etiquetas para buscar (ambiente, estilo y clase), y las
// variaciones que se arman solas sobre cada tema: tranquila, oscura (en menor), viva, con lluvia y con tormenta.
// Todo son datos: las notas van por pasos ('.' silencio, '-' sigue sonando la anterior, '|' solo separa compases).

// Etiquetas de los temas que ya existían (en musica8bit.js)
export const ETIQUETAS_BASE = {
  pueblo: { amb: ['ciudad'], estilo: ['alegre'], clase: ['bardo', 'picaro'], tonica: 'C' },
  bosque: { amb: ['bosque'], estilo: ['tranquilo'], clase: ['druida', 'explorador'], tonica: 'G', aire: true },
  cripta: { amb: ['mazmorra', 'subterráneo'], estilo: ['oscuro', 'misterioso'], clase: ['brujo', 'clerigo'], tonica: 'A', menor: true },
  puerto: { amb: ['mar', 'ciudad'], estilo: ['alegre'], clase: ['picaro', 'bardo'], tonica: 'D', aire: true },
  torre: { amb: ['interior'], estilo: ['mágico', 'misterioso'], clase: ['mago', 'hechicero'], tonica: 'C' },
  volcan: { amb: ['montaña', 'planos'], estilo: ['tenso'], clase: ['barbaro', 'hechicero'], tonica: 'E', menor: true },
  noche: { amb: ['noche', 'camino'], estilo: ['tranquilo', 'misterioso'], clase: ['explorador', 'picaro'], tonica: 'A', menor: true, aire: true },
  taberna: { amb: ['ciudad', 'interior'], estilo: ['festivo', 'tranquilo'], clase: ['bardo', 'guerrero'], tonica: 'F' },
  castillo: { amb: ['castillo', 'interior'], estilo: ['solemne', 'épico'], clase: ['paladin', 'guerrero'], tonica: 'D', menor: true },
  combate: { amb: [], estilo: ['tenso', 'épico'], clase: ['guerrero', 'barbaro'], tonica: 'A', menor: true },
  jefe: { amb: [], estilo: ['tenso', 'épico', 'oscuro'], clase: ['guerrero', 'paladin'], tonica: 'D', menor: true },
};

const t = (w, v, n, extra = {}) => ({ w, v, n, ...extra });

export const TEMAS_EXTRA = {
  mercado: { nombre: 'Mercado bullicioso', que: 'Pregones, monedas y una tonada que no para.', grupo: 'escenas', bpm: 128,
    amb: ['ciudad'], estilo: ['alegre', 'festivo'], clase: ['bardo', 'picaro'], tonica: 'C', aire: true,
    voces: [
      t('p25', 0.065, 'C5 . E5 G5 . E5 C5 . | D5 . F5 A5 . F5 D5 . | E5 . G5 C6 . G5 E5 . | D5 . B4 G4 . B4 C5 .'),
      t('triangle', 0.15, 'C3 . G2 . C3 . G2 . | D3 . A2 . D3 . A2 . | C3 . G2 . C3 . G2 . | G2 . D3 . G2 . C3 .'),
    ], perc: { h: 'x.x.x.x.', s: '....x...' }, eventos: [['murmullo', 3, 7]] },
  desierto: { nombre: 'Desierto', que: 'Escala de oriente, tambor lento y viento con arena.', grupo: 'escenas', bpm: 92,
    amb: ['desierto', 'camino'], estilo: ['exótico', 'misterioso'], clase: ['monje', 'explorador'], tonica: 'E', aire: true, arena: true,
    voces: [
      t('p25', 0.06, 'E5 . F5 G#5 A5 . G#5 F5 | E5 - - - . . F5 . | G#5 . A5 B5 C6 . B5 A5 | G#5 . F5 . E5 - - .'),
      t('triangle', 0.15, 'E2 . . . E2 . B2 . | E2 . . . F2 . E2 . | E2 . . . E2 . B2 . | D2 . . . F2 . E2 .'),
    ], perc: { k: 'x...x.x.', c: '..x...x.' }, capas: [['viento', 0.05]] },
  nieve: { nombre: 'Montañas nevadas', que: 'Notas sueltas y frías, viento alto y carámbanos.', grupo: 'escenas', bpm: 66,
    amb: ['nieve', 'montaña'], estilo: ['tranquilo', 'triste'], clase: ['barbaro', 'explorador'], tonica: 'A', menor: true, aire: true, nieve: true,
    voces: [
      t('triangle', 0.08, 'E5 . . . D5 . . . C5 . . . B4 . . . | A4 - - - . . . . E4 . . . A4 - - .'),
      t('p50', 0.022, 'A3 - - - - - - - F3 - - - - - - - C4 - - - - - - - E3 - - - - - - -', { rel: 0.5 }),
    ], capas: [['viento', 0.07]], eventos: [['gota', 3, 8]] },
  pantano: { nombre: 'Pantano', que: 'Croar de ranas, burbujas y una melodía turbia.', grupo: 'escenas', bpm: 72,
    amb: ['pantano'], estilo: ['misterioso', 'oscuro'], clase: ['druida', 'brujo'], tonica: 'D', menor: true, aire: true,
    voces: [
      t('p12', 0.05, 'D4 . . F4 . . E4 . | D4 . . A3 . . . . | C4 . . E4 . . D4 . | A3 - - - . . . .'),
      t('triangle', 0.13, 'D2 . . . . . . . A1 . . . . . . . Bb1 . . . . . . . A1 . . . . . . .'),
    ], capas: [['drone', 0.04]], eventos: [['rana', 1.5, 4], ['burbuja', 4, 9]] },
  selva: { nombre: 'Selva', que: 'Tambores de madera, pájaros y una melodía que salta.', grupo: 'escenas', bpm: 104,
    amb: ['selva', 'bosque'], estilo: ['exótico', 'alegre'], clase: ['druida', 'explorador', 'barbaro'], tonica: 'G', aire: true,
    voces: [
      t('p25', 0.055, 'G5 . F5 D5 . C5 D5 . | F5 . D5 C5 . A4 C5 . | G5 . F5 D5 . F5 G5 . | A5 . G5 F5 . D5 . .'),
      t('triangle', 0.14, 'G2 . G2 . F2 . G2 . | G2 . G2 . C3 . D3 .'),
    ], perc: { t: 'x..x..x.x..x..x.', c: '..x...x...x.x...', k: 'x.......x.......' }, eventos: [['pajaro', 1.5, 4]] },
  subterraneo: { nombre: 'Infraoscuridad', que: 'Cavernas sin fin: zumbido hondo, gotas y notas que no resuelven.', grupo: 'escenas', bpm: 58,
    amb: ['subterráneo', 'mazmorra'], estilo: ['oscuro', 'misterioso'], clase: ['picaro', 'brujo'], tonica: 'B', menor: true,
    voces: [t('p50', 0.04, 'B4 . . . C5 . . . F4 . . . . . . . | B4 . . . D5 . . . C5 . . . F5 - - .', { rel: 0.4 })],
    capas: [['drone', 0.08]], eventos: [['gota', 1, 3]] },
  feywild: { nombre: 'Bosque feérico', que: 'Arpegios brillantes que flotan, chispas y risas de hadas.', grupo: 'escenas', bpm: 100, eco: true,
    amb: ['bosque', 'planos'], estilo: ['mágico', 'alegre'], clase: ['druida', 'brujo', 'hechicero', 'bardo'], tonica: 'E', aire: true,
    voces: [
      t('p12', 0.045, 'E5 G#5 B5 A#5 B5 G#5 E5 F#5 | G#5 B5 D#6 C#6 B5 A#5 G#5 F#5'),
      t('triangle', 0.07, 'B5 - - - G#5 - - - A#5 - - - F#5 - - -'),
      t('triangle', 0.12, 'E3 - - - - - - - C#3 - - - - - - -'),
    ], eventos: [['chispa', 0.5, 1.5], ['pajaro', 3, 7]] },
  infierno: { nombre: 'Nueve Infiernos', que: 'Bajo pesado, tritono y retumbo de fuego.', grupo: 'escenas', bpm: 138,
    amb: ['planos'], estilo: ['oscuro', 'tenso'], clase: ['brujo', 'paladin'], tonica: 'C', menor: true,
    voces: [
      t('p50', 0.065, 'C2 C2 C3 C2 Db2 Db2 Db3 Db2 C2 C2 C3 C2 G1 G1 G2 Ab1'),
      t('p25', 0.06, 'C5 . . Db5 . . C5 . G4 . . Ab4 . . G4 . | C5 . Eb5 . F#5 . G5 - F#5 . Eb5 . Db5 . C5 -'),
    ], perc: { k: 'x.x.x.x.', s: '....x.......x...' }, capas: [['retumbo', 0.12]], eventos: [['burbuja', 3, 6]] },
  celestial: { nombre: 'Monte Celestia', que: 'Acordes largos que suben, campanas lejanas y mucha luz.', grupo: 'escenas', bpm: 64, eco: true,
    amb: ['planos', 'templo'], estilo: ['solemne', 'mágico'], clase: ['clerigo', 'paladin'], tonica: 'D',
    voces: [
      t('p12', 0.05, 'A5 - - - F#5 - - - D6 - - - C#6 - - - | B5 - - - A5 - - - G5 - - - A5 - - -'),
      t('p50', 0.02, 'D4 - - - - - - - G4 - - - - - - - B3 - - - - - - - A3 - - - - - - -', { rel: 0.4 }),
      t('p50', 0.018, 'F#4 - - - - - - - D4 - - - - - - - G4 - - - - - - - E4 - - - - - - -', { rel: 0.4 }),
      t('triangle', 0.13, 'D2 - - - - - - - G2 - - - - - - - E2 - - - - - - - A2 - - - - - - -'),
    ], eventos: [['campana', 5, 10]] },
  templo: { nombre: 'Templo', que: 'Órgano, coro de pulsos y una campana de vez en cuando.', grupo: 'escenas', bpm: 70, eco: true,
    amb: ['templo', 'interior'], estilo: ['solemne', 'tranquilo'], clase: ['clerigo', 'paladin', 'monje'], tonica: 'F',
    voces: [
      t('p25', 0.055, 'F5 - - - G5 - A5 - | Bb5 - - - A5 - G5 - | F5 - A5 - C6 - Bb5 A5 | G5 - - - F5 - - -'),
      t('p50', 0.022, 'F4 - - - - - - - D4 - - - - - - - C4 - - - - - - - C4 - - - A3 - - -', { rel: 0.3 }),
      t('triangle', 0.14, 'F2 . . . . . . . Bb1 . . . . . . . C2 . . . . . . . F2 . . . . . . .'),
    ], eventos: [['campana', 8, 15]] },
  monasterio: { nombre: 'Monasterio en la montaña', que: 'Escala de cinco notas, bloque de madera y calma.', grupo: 'escenas', bpm: 76,
    amb: ['montaña', 'templo'], estilo: ['tranquilo', 'exótico'], clase: ['monje'], tonica: 'A', menor: true, aire: true,
    voces: [
      t('triangle', 0.08, 'A4 . C5 . D5 . . . E5 . G5 . E5 . D5 . | C5 . A4 . G4 . . . A4 - - - . . . .'),
      t('triangle', 0.12, 'A2 - - - - - - - - - - - - - - - E2 - - - - - - - - - - - - - - -'),
    ], perc: { c: 'x...............' }, eventos: [['campana', 10, 20]] },
  biblioteca: { nombre: 'Biblioteca o estudio', que: 'Melodía pensativa, arpegio suave y alguna chispa de magia.', grupo: 'escenas', bpm: 88,
    amb: ['interior', 'ciudad'], estilo: ['tranquilo', 'mágico'], clase: ['mago', 'clerigo'], tonica: 'C',
    voces: [
      t('triangle', 0.08, 'E5 . D5 C5 . D5 E5 . | G5 . F5 E5 . D5 . . | C5 . D5 E5 . G5 A5 . | G5 . E5 D5 C5 - - .'),
      t('p12', 0.028, 'C4 E4 G4 E4 A3 C4 E4 C4 F3 A3 C4 A3 G3 B3 D4 B3'),
      t('triangle', 0.12, 'C3 . . . . . . . A2 . . . . . . . F2 . . . . . . . G2 . . . . . . .'),
    ], eventos: [['chispa', 6, 12]] },
  barco: { nombre: 'Alta mar', que: 'Canción de marineros en seis por ocho y olas contra el casco.', grupo: 'escenas', bpm: 100, div: 3,
    amb: ['mar'], estilo: ['alegre', 'épico'], clase: ['picaro', 'bardo', 'guerrero'], tonica: 'D', menor: true, aire: true,
    voces: [
      t('p25', 0.06, 'D5 . D5 F5 . A5 | G5 . E5 C5 . E5 | D5 . D5 F5 . A5 | C6 . A5 D5 - -'),
      t('triangle', 0.15, 'D3 . . A2 . . | C3 . . G2 . . | D3 . . A2 . . | A2 . . D3 . .'),
    ], perc: { k: 'x.....', h: '...x..' }, capas: [['olas', 0.1]], eventos: [['gaviota', 5, 10]] },
  tormenta_mar: { nombre: 'Tormenta en el mar', que: 'Bajo que no para, lluvia, olas enormes y truenos.', grupo: 'escenas', bpm: 150,
    amb: ['mar'], estilo: ['tenso', 'épico'], clase: ['guerrero', 'barbaro'], tonica: 'D', menor: true,
    voces: [
      t('p50', 0.06, 'D2 D3 D2 D3 C2 C3 C2 C3 Bb1 Bb2 Bb1 Bb2 A1 A2 A1 A2'),
      t('p25', 0.06, 'D5 . F5 . A5 . F5 . | E5 . G5 . Bb5 . A5 . | F5 . D5 . G5 . E5 . | C#5 . E5 . A5 - - .'),
    ], perc: { k: 'x...x...', s: '....x...' }, capas: [['olas', 0.13], ['viento', 0.05], ['lluvia', 0.06]], eventos: [['trueno', 6, 14]] },
  viaje: { nombre: 'De viaje', que: 'Melodía de aventura con paso firme: el camino por delante.', grupo: 'escenas', bpm: 116,
    amb: ['camino'], estilo: ['épico', 'alegre'], clase: ['explorador', 'guerrero', 'paladin'], tonica: 'G', aire: true,
    voces: [
      t('p25', 0.06, 'D5 . G5 . A5 . B5 . | C6 . B5 . A5 . G5 . | E5 . G5 . A5 . B5 . | A5 - - - . . . .'),
      t('p12', 0.028, 'B4 . D5 . . . D5 . C5 . E5 . . . E5 . A4 . C5 . . . C5 . D5 - - - . . . .'),
      t('triangle', 0.14, 'G2 . D3 . G2 . D3 . C3 . G2 . C3 . G2 . E2 . B2 . E2 . B2 . D3 . A2 . D3 . A2 .'),
    ], perc: { k: 'x.......x.......', h: '..x...x.' }, capas: [['viento', 0.02]] },
  campamento: { nombre: 'Campamento', que: 'Fogata que crepita, grillos y una melodía para contar historias.', grupo: 'escenas', bpm: 78,
    amb: ['camino', 'noche', 'bosque'], estilo: ['tranquilo'], clase: ['explorador', 'bardo', 'druida'], tonica: 'F', aire: true,
    voces: [
      t('triangle', 0.08, 'C5 . A4 . F4 . A4 . | Bb4 . G4 . E4 . G4 . | A4 . C5 . F5 . E5 . | F5 - - - . . . .'),
      t('triangle', 0.12, 'F2 . . . C3 . . . | C2 . . . G2 . . . | F2 . . . A2 . . . | F2 . . . . . . .'),
    ], eventos: [['crepita', 0.6, 1.8], ['grillo', 2, 5]] },
  ruinas: { nombre: 'Ruinas antiguas', que: 'Notas con eco entre piedras viejas y viento que silba.', grupo: 'escenas', bpm: 80, eco: true,
    amb: ['ruinas', 'desierto'], estilo: ['misterioso'], clase: ['mago', 'explorador', 'picaro'], tonica: 'A', menor: true, aire: true,
    voces: [
      t('p12', 0.05, 'A4 . . . E5 . . . D5 . C5 . B4 . . . | F#4 . . . A4 . . . G4 . E4 . A4 - - .'),
      t('triangle', 0.12, 'A2 - - - - - - - G2 - - - - - - - F#2 - - - - - - - E2 - - - - - - -'),
    ], capas: [['viento', 0.04]], eventos: [['gota', 4, 9]] },
  mansion: { nombre: 'Mansión embrujada', que: 'Vals en menor de una caja de música vieja; algo cruje.', grupo: 'escenas', bpm: 120, div: 1,
    amb: ['castillo', 'interior', 'noche'], estilo: ['oscuro', 'misterioso'], clase: ['brujo', 'paladin', 'clerigo'], tonica: 'D', menor: true,
    voces: [
      t('p12', 0.055, 'A4 - D5 | F5 - E5 | D5 - C#5 | D5 - - | Bb4 - D5 | G5 - F5 | E5 - D5 | C#5 - -'),
      t('triangle', 0.14, 'D2 . . | D2 . . | A1 . . | D2 . . | G1 . . | G1 . . | A1 . . | A1 . .'),
      t('p25', 0.024, '. F3 A3 | . F3 A3 | . E3 G3 | . F3 A3 | . G3 Bb3 | . G3 Bb3 | . E3 G3 | . E3 C#4'),
    ], capas: [['viento', 0.02]], eventos: [['cuervo', 9, 18]] },
  cementerio: { nombre: 'Cementerio', que: 'Melodía lenta, cuervos, una campana y niebla.', grupo: 'escenas', bpm: 60,
    amb: ['cementerio', 'noche'], estilo: ['oscuro', 'triste'], clase: ['clerigo', 'brujo', 'paladin'], tonica: 'E', menor: true, aire: true,
    voces: [
      t('triangle', 0.08, 'E5 . . . D5 . . . B4 . . . . . . . | C5 . . . B4 . . . A4 . G4 . E4 - - .'),
      t('triangle', 0.12, 'E2 - - - - - - - - - - - - - - - A1 - - - - - - - B1 - - - - - - -'),
    ], capas: [['viento', 0.05], ['drone', 0.03]], eventos: [['cuervo', 4, 10], ['campana', 12, 20]] },
  forja: { nombre: 'Forja enana', que: 'Martillo en el yunque a compás, fuelle y chispas.', grupo: 'escenas', bpm: 100,
    amb: ['montaña', 'subterráneo', 'ciudad'], estilo: ['épico', 'festivo'], clase: ['guerrero', 'clerigo', 'barbaro'], tonica: 'A', menor: true,
    voces: [
      t('p50', 0.06, 'A2 . A2 . E2 . A2 . G2 . G2 . D2 . G2 .'),
      t('p25', 0.055, 'A4 . C5 . E5 . C5 . | G4 . B4 . D5 . B4 . | A4 . C5 . E5 . A5 . | G5 . E5 . D5 . B4 .'),
    ], perc: { k: 'x.......x.......', y: '....x.......x...' }, capas: [['retumbo', 0.04]], eventos: [['crepita', 1, 3]] },
  ciudad_elfica: { nombre: 'Ciudad élfica', que: 'Arpa que no se apura, melodía elegante y pájaros.', grupo: 'escenas', bpm: 92, eco: true,
    amb: ['ciudad', 'bosque'], estilo: ['mágico', 'tranquilo'], clase: ['mago', 'explorador', 'bardo'], tonica: 'E', aire: true,
    voces: [
      t('triangle', 0.07, 'B5 . G#5 . E5 . F#5 . | G#5 . A#5 . B5 - - . | C#6 . B5 . A#5 . G#5 . | F#5 - - - . . . .'),
      t('p12', 0.028, 'E4 G#4 B4 E5 B4 G#4 E4 G#4 C#4 E4 A#4 C#5 A#4 E4 C#4 E4 B3 D#4 F#4 B4 F#4 D#4 B3 D#4 E4 G#4 B4 E5 B4 G#4 E4 .'),
      t('triangle', 0.12, 'E2 - - - - - - - C#2 - - - - - - - B1 - - - - - - - E2 - - - - - - -'),
    ], eventos: [['pajaro', 5, 10], ['chispa', 6, 12]] },
  callejon: { nombre: 'Callejones y gremio', que: 'Bajo a saltos, pasos sigilosos: el barrio de los ladrones.', grupo: 'escenas', bpm: 104,
    amb: ['ciudad', 'noche'], estilo: ['misterioso', 'tenso'], clase: ['picaro', 'brujo'], tonica: 'C', menor: true,
    voces: [
      t('p50', 0.06, 'C3 . . C3 . . Eb3 . F3 . . F3 . . G3 F3'),
      t('p25', 0.05, '. . G4 . . Ab4 . G4 | . . Eb4 . . F4 . . | . . G4 . . Bb4 . Ab4 | G4 . F4 . Eb4 . D4 .'),
    ], perc: { h: '..x...x.', c: 'x.......' }, eventos: [['gota', 6, 12]] },
  // ---- Meánbhith · Temporada 3 de la Liga (Los Ecos del Vacío). temporada: 't3' los junta en «Mundo»
  ecos_vacio: { nombre: 'Los Ecos del Vacío', que: 'Tema de la temporada: una melodía que vuelve como un eco, la del monje que nadie encuentra.', grupo: 'escenas', bpm: 76, eco: true, temporada: 't3',
    amb: ['montaña', 'templo'], estilo: ['misterioso', 'épico'], clase: ['monje', 'clerigo'], tonica: 'D', menor: true,
    voces: [
      t('p25', 0.055, 'D5 - - - A4 . C5 . | D5 - E5 - F5 - - - | E5 - D5 - C5 . A4 . | D5 - - - - - . .'),
      t('p12', 0.024, '. . D5 - - - A4 . | C5 . D5 - E5 - F5 - | - - E5 - D5 - C5 . | A4 . D5 - - - - .'),
      t('triangle', 0.13, 'D2 - - - - - - - Bb1 - - - - - - - C2 - - - - - - - D2 - - - - - - -'),
    ], capas: [['drone', 0.04], ['viento', 0.02]], eventos: [['campana', 10, 18]] },
  gran_guerra: { nombre: 'Memoria de la Gran Guerra', que: 'Marcha lenta y tambor de guerra: lo que Pravia y Edín perdieron.', grupo: 'momentos', bpm: 70, temporada: 't3',
    amb: ['camino', 'ruinas'], estilo: ['triste', 'épico'], clase: ['guerrero', 'paladin'], tonica: 'D', menor: true,
    voces: [
      t('p25', 0.06, 'D5 - - - C5 - Bb4 - | A4 - - - - - . . | Bb4 - - - C5 - D5 - | A4 - - - - - - - | F5 - - - E5 - D5 - | C#5 - - - A4 - - - | D5 - E5 - F5 - E5 - | D5 - - - - - - -'),
      t('triangle', 0.14, 'D2 - - - - - - - F2 - - - - - - - G1 - - - - - - - A1 - - - - - - - Bb1 - - - - - - - A1 - - - - - - - G1 - - - A1 - - - D2 - - - - - - -'),
    ], perc: { t: 'x.......x...x...' } },
  pravia_corte: { nombre: 'Corte de Svetgrad (Pravia)', que: 'Coro grave de la Luz, campanas de la Gran Basílica y una melodía solemne del norte.', grupo: 'escenas', bpm: 84, eco: true, temporada: 't3',
    amb: ['ciudad', 'castillo', 'templo'], estilo: ['solemne', 'épico'], clase: ['clerigo', 'paladin'], tonica: 'A', menor: true,
    voces: [
      t('p25', 0.055, 'A4 - - - C5 - B4 A4 | G#4 - - - E4 - - - | A4 - C5 - E5 - D5 C5 | B4 - - - A4 - - -'),
      t('p50', 0.02, 'A3 - - - - - - - E3 - - - - - - - A3 - - - - - - - E3 - - - - - - -', { rel: 0.4 }),
      t('p50', 0.018, 'C4 - - - - - - - B3 - - - - - - - C4 - - - - - - - G#3 - - - - - - -', { rel: 0.4 }),
      t('triangle', 0.13, 'A1 - - - - - - - E2 - - - - - - - A1 - - - - - - - E1 - - - - - - -'),
    ], eventos: [['campana', 4, 9]] },
  pravia_marcha: { nombre: 'Marcha de la Zarina', que: 'Tambores, cuerdas en trémolo y paso firme: los ejércitos de Pravia.', grupo: 'momentos', bpm: 112, temporada: 't3',
    amb: ['castillo', 'camino', 'nieve'], estilo: ['épico', 'tenso'], clase: ['guerrero', 'paladin', 'barbaro'], tonica: 'D', menor: true,
    voces: [
      t('p25', 0.06, 'D5 . D5 . A4 . D5 . | F5 - E5 - D5 - . . | C5 . C5 . G4 . C5 . | E5 - D5 - C#5 - . .'),
      t('p12', 0.024, 'D4 D4 D4 D4 F4 F4 F4 F4 C4 C4 C4 C4 A3 A3 A3 A3'),
      t('triangle', 0.14, 'D2 . A1 . D2 . A1 . | Bb1 . F2 . Bb1 . F2 . | C2 . G1 . C2 . G1 . | A1 . E2 . A1 . C#2 .'),
    ], perc: { k: 'x...x...', s: '....x.x.' } },
  desolacion: { nombre: 'La Desolación', que: 'El norte helado donde aún se recuerda a Timnó: viento, cuervos y notas frías.', grupo: 'escenas', bpm: 58, temporada: 't3',
    amb: ['nieve', 'cementerio', 'noche'], estilo: ['oscuro', 'triste'], clase: ['brujo', 'clerigo', 'explorador'], tonica: 'E', menor: true, aire: true, nieve: true,
    voces: [
      t('triangle', 0.08, 'E5 - - - F5 - - - E5 - - - . . . . | D5 - - - C5 - B4 - E4 - - - - - . .'),
      t('p50', 0.018, 'E3 - - - - - - - - - - - - - - - F3 - - - - - - - E3 - - - - - - -', { rel: 0.5 }),
    ], capas: [['drone', 0.06], ['viento', 0.08]], eventos: [['cuervo', 6, 12]] },
  edin_asamblea: { nombre: 'Plazas de Edín', que: 'Guitarra rasgueada en cadencia andaluza, palmas y gente en la calle.', grupo: 'escenas', bpm: 120, temporada: 't3',
    amb: ['ciudad', 'desierto'], estilo: ['festivo', 'exótico'], clase: ['bardo', 'picaro'], tonica: 'A', menor: true, aire: true,
    voces: [
      t('p25', 0.034, 'A3 C4 E4 C4 A3 C4 E4 C4 | G3 B3 D4 B3 G3 B3 D4 B3 | F3 A3 C4 A3 F3 A3 C4 A3 | E3 G#3 B3 G#3 E3 G#3 B3 G#3'),
      t('p12', 0.045, 'E5 . . D5 C5 . B4 . | D5 . . C5 B4 . A4 . | C5 . . B4 A4 . G#4 . | B4 - - - . . . .'),
      t('triangle', 0.13, 'A2 . . . A2 . . . | G2 . . . G2 . . . | F2 . . . F2 . . . | E2 . . . E2 . . .'),
    ], perc: { c: '..x...x...x.x.x.', k: 'x.......x.......' }, eventos: [['murmullo', 4, 9]] },
  edin_caminos: { nombre: 'Llanuras del sur (Edín)', que: 'Camino abierto entre valles y planicies, con viento seco que llega del desierto.', grupo: 'escenas', bpm: 100, temporada: 't3',
    amb: ['camino', 'desierto'], estilo: ['alegre', 'épico'], clase: ['explorador', 'druida', 'guerrero'], tonica: 'D', aire: true,
    voces: [
      t('triangle', 0.08, 'D5 . F#5 . A5 - G5 . | F#5 . E5 . D5 - - . | C5 . E5 . G5 - F#5 . | E5 . D5 . A4 - - .'),
      t('triangle', 0.13, 'D2 . A2 . D2 . A2 . | D2 . A2 . D2 . A2 . | C2 . G2 . C2 . G2 . | A1 . E2 . A1 . C#2 .'),
    ], perc: { k: 'x.......', h: '....x...' }, capas: [['viento', 0.03]] },
  inundadas_barcarola: { nombre: 'Barcarola de los canales', que: 'Góndolas entre palacios bajo el nivel del mar: seis por ocho que se mece.', grupo: 'escenas', bpm: 80, div: 3, temporada: 't3',
    amb: ['mar', 'ciudad'], estilo: ['tranquilo', 'alegre'], clase: ['bardo', 'picaro'], tonica: 'G', aire: true,
    voces: [
      t('p25', 0.05, 'B4 - - A4 B4 C5 | D5 - - B4 - - | C5 - - A4 B4 C5 | B4 - - G4 - - | A4 - - F#4 G4 A4 | B4 - - G4 - - | A4 - - D4 E4 F#4 | G4 - - - - -'),
      t('triangle', 0.13, 'G2 . . D3 . . | G2 . . D3 . . | A2 . . E3 . . | G2 . . D3 . . | D2 . . A2 . . | G2 . . D3 . . | D2 . . A2 . . | G2 . . . . .'),
    ], capas: [['olas', 0.06]], eventos: [['gaviota', 8, 15]] },
  inundadas_tarantela: { nombre: 'Tarantela de Kelámare', que: 'Fiesta de casas mercantiles: tarantela rápida con pandereta.', grupo: 'momentos', bpm: 150, div: 3, temporada: 't3',
    amb: ['ciudad', 'mar'], estilo: ['festivo', 'tenso'], clase: ['bardo', 'picaro'], tonica: 'A', menor: true,
    voces: [
      t('p25', 0.055, 'A5 . E5 A5 . C6 | B5 . G#5 E5 . . | A5 . E5 C5 . E5 | D5 . B4 G#4 . . | C5 . A4 E5 . A4 | B4 . G#4 E4 . . | A4 . C5 B4 . G#4 | A4 - - . . .'),
      t('triangle', 0.14, 'A2 . . E3 . . | E2 . . B2 . . | A2 . . E3 . . | E2 . . B2 . . | A2 . . E3 . . | E2 . . B2 . . | E2 . . E2 . . | A2 . . . . .'),
    ], perc: { k: 'x.....', c: '...x.x' } },
  armada_unida: { nombre: 'La Armada Unida', que: 'Marcha naval de Kelámare: velas, olas y tambor de cubierta.', grupo: 'momentos', bpm: 120, temporada: 't3',
    amb: ['mar'], estilo: ['épico', 'alegre'], clase: ['guerrero', 'paladin'], tonica: 'F', aire: true,
    voces: [
      t('p25', 0.06, 'C5 . F5 . A5 - G5 F5 | E5 . G5 . C6 - - . | D5 . F5 . Bb5 - A5 G5 | A5 - G5 - F5 - - .'),
      t('triangle', 0.14, 'F2 . C3 . F2 . C3 . | C2 . G2 . C2 . G2 . | Bb1 . F2 . Bb1 . F2 . | C2 . G2 . F2 . . .'),
    ], perc: { k: 'x...x...', s: '....x...' }, capas: [['olas', 0.05]], eventos: [['gaviota', 6, 12]] },
  torre_resonante: { nombre: 'La Torre Resonante', que: 'El Mecanismo: engranajes que giran, un tic-tac constante y una escala que no termina de resolver.', grupo: 'escenas', bpm: 108, temporada: 't3',
    amb: ['interior', 'ciudad'], estilo: ['mágico', 'misterioso'], clase: ['mago', 'clerigo', 'brujo'], tonica: 'C',
    voces: [
      t('p12', 0.034, 'C5 E5 G5 C6 B5 G5 E5 D5 | C5 E5 G#5 C6 A#5 G#5 E5 D5'),
      t('triangle', 0.07, 'C4 - - - - - - - D4 - - - - - - - E4 - - - - - - - F#4 - - - - - - -'),
    ], perc: { c: 'x.x.x.x.', y: 'x...............' } },
  guerra_fria: { nombre: 'Guerra Fría', que: 'Espías, mensajes cifrados y una paz que cuelga de un hilo.', grupo: 'momentos', bpm: 92, temporada: 't3',
    amb: ['ciudad', 'castillo'], estilo: ['tenso', 'misterioso'], clase: ['picaro', 'bardo', 'brujo'], tonica: 'E', menor: true,
    voces: [
      t('p50', 0.05, 'E2 . . E2 . . G2 . E2 . . E2 . . F2 F#2'),
      t('p12', 0.04, '. . B4 . . . C5 . | B4 . . . . . . . | . . B4 . . . D5 . | C#5 . C5 . B4 . . .'),
    ], perc: { h: '..x...x.', k: 'x.......' } },
  // ---- Momentos
  sigilo: { nombre: 'Sigilo', que: 'Casi nada: un pulso bajo y notas que se asoman.', grupo: 'momentos', bpm: 96,
    amb: ['mazmorra', 'castillo', 'ciudad'], estilo: ['tenso', 'misterioso'], clase: ['picaro', 'explorador', 'monje'], tonica: 'A', menor: true,
    voces: [
      t('triangle', 0.12, 'A2 . . . A2 . . . A2 . . . G#2 . . .'),
      t('p12', 0.04, '. . E4 . . . F4 . | . . E4 . . . D#4 . | . . E4 . . . G4 . | F4 . E4 . . . . .'),
    ], perc: { h: '....x.......x...' } },
  persecucion: { nombre: 'Persecución', que: 'A toda velocidad: bajo corrido y melodía que empuja.', grupo: 'momentos', bpm: 168,
    amb: ['ciudad', 'camino'], estilo: ['tenso', 'épico'], clase: ['picaro', 'monje', 'explorador'], tonica: 'E', menor: true,
    voces: [
      t('p50', 0.06, 'E2 E3 E2 E3 G2 G3 G2 G3 A2 A3 A2 A3 B2 B3 B2 B3'),
      t('p25', 0.06, 'E5 F#5 G5 . E5 F#5 G5 . | A5 G5 F#5 E5 D5 . B4 . | E5 F#5 G5 . B5 A5 G5 . | F#5 . D#5 . B4 - - .'),
    ], perc: { k: 'x.x.x.x.', s: '..x...x.', h: 'xxxxxxxx' } },
  investigacion: { nombre: 'Investigación', que: 'Pistas y sospechas: bajo pellizcado y melodía curiosa.', grupo: 'momentos', bpm: 84,
    amb: ['ciudad', 'interior'], estilo: ['misterioso'], clase: ['mago', 'picaro', 'clerigo'], tonica: 'D', menor: true,
    voces: [
      t('p25', 0.05, 'D5 . . F5 . . E5 . | C#5 . . . A4 . . . | D5 . . A5 . . G5 . | F5 . E5 . D5 . . .'),
      t('triangle', 0.13, 'D3 . A2 . D3 . A2 . | A2 . E2 . A2 . E2 . | Bb2 . F2 . Bb2 . F2 . | A2 . E2 . A2 . C#3 .'),
    ], perc: { c: 'x...x...' } },
  heroico: { nombre: 'Tema heroico', que: 'Fanfarria de héroes con tambor de marcha: ¡a por ellos!', grupo: 'momentos', bpm: 126,
    amb: [], estilo: ['épico', 'alegre'], clase: ['paladin', 'guerrero', 'bardo'], tonica: 'C',
    voces: [
      t('p25', 0.065, 'G4 . C5 . E5 - - . | D5 . C5 . G5 - - . | A5 . G5 . F5 . E5 . | D5 . E5 . C5 - - .'),
      t('p50', 0.028, 'C4 - - - - - - - G3 - - - - - - - F3 - - - - - - - G3 - - - E3 - - -', { rel: 0.3 }),
      t('triangle', 0.15, 'C2 . C3 . C2 . C3 . G1 . G2 . G1 . G2 . F1 . F2 . F1 . F2 . G1 . G2 . C2 . C3 .'),
    ], perc: { k: 'x...x...', s: '....x...', h: 'x.x.x.x.' } },
  lamento: { nombre: 'Lamento', que: 'Despedida lenta para un caído o una mala noticia.', grupo: 'momentos', bpm: 62,
    amb: [], estilo: ['triste'], clase: ['bardo', 'clerigo', 'paladin'], tonica: 'A', menor: true,
    voces: [
      t('triangle', 0.085, 'E5 - - - C5 . D5 . | E5 - - - A4 - - - | F5 - - - E5 . D5 . | C5 - B4 - A4 - - -'),
      t('p50', 0.02, 'A3 - - - - - - - A3 - - - - - - - D4 - - - - - - - E3 - - - - - - -', { rel: 0.4 }),
      t('triangle', 0.12, 'A1 - - - - - - - F1 - - - - - - - D2 - - - - - - - E2 - - - - - - -'),
    ] },
  ritual: { nombre: 'Ritual oscuro', que: 'Cultistas en círculo: tambor ritual, zumbido y cadenas.', grupo: 'momentos', bpm: 80,
    amb: ['mazmorra', 'subterráneo', 'templo'], estilo: ['oscuro', 'tenso'], clase: ['brujo', 'clerigo'], tonica: 'C', menor: true,
    voces: [t('p50', 0.05, 'C4 . . . Eb4 . . . D4 . . . B3 . . . | C4 . . . G3 . . . Ab3 . . . G3 - - .', { rel: 0.3 })],
    perc: { t: 'x..x....x..x....', k: 'x.......x.......' }, capas: [['drone', 0.08]], eventos: [['cadena', 8, 15]] },
  dragon: { nombre: 'Combate contra un dragón', que: 'Lo más grande: bajo enorme, melodía en menor y retumbo.', grupo: 'momentos', bpm: 160,
    amb: ['montaña', 'mazmorra'], estilo: ['épico', 'tenso', 'oscuro'], clase: ['guerrero', 'paladin', 'hechicero'], tonica: 'F', menor: true,
    voces: [
      t('p50', 0.065, 'F1 F2 F1 F2 F1 F2 Db2 Db3 Eb2 Eb3 Eb2 Eb3 C2 C3 C2 C3'),
      t('p25', 0.06, 'F5 . Ab5 . C6 . Ab5 . | Db6 . C6 . Bb5 . Ab5 . | G5 . Bb5 . Db6 . C6 . | B5 . G5 . E5 . C5 .'),
      t('p12', 0.026, 'F4 Ab4 C5 F5'),
    ], perc: { k: 'x..x..x.', s: '....x..x', h: 'xxxxxxxx' }, capas: [['retumbo', 0.08]] },
  horda: { nombre: 'Batalla campal', que: 'Ejércitos frente a frente: marcha, tambores y estandartes.', grupo: 'momentos', bpm: 116,
    amb: ['camino', 'castillo'], estilo: ['épico', 'tenso'], clase: ['guerrero', 'barbaro', 'paladin'], tonica: 'D', menor: true,
    voces: [
      t('p50', 0.06, 'D2 . D2 D2 D2 . D2 . | C2 . C2 C2 C2 . C2 . | Bb1 . Bb1 Bb1 Bb1 . Bb1 . | A1 . A1 A1 A1 . A1 .'),
      t('p25', 0.06, 'D5 - - . A4 . D5 . | E5 - - . C5 . E5 . | F5 - - . E5 . D5 . | C#5 - - - A4 - - .'),
    ], perc: { k: 'x.x.x...', s: '....x.xx', t: 'x...x...' } },
  no_muertos: { nombre: 'Contra no muertos', que: 'Huesos que chocan, cadenas y un bajo frío.', grupo: 'momentos', bpm: 140,
    amb: ['cementerio', 'mazmorra'], estilo: ['oscuro', 'tenso'], clase: ['clerigo', 'paladin'], tonica: 'B', menor: true,
    voces: [
      t('p50', 0.06, 'B1 B2 B1 B2 B1 B2 C2 C3 | B1 B2 B1 B2 A1 A2 A#1 A#2'),
      t('p12', 0.05, 'F#5 . . F#5 . . G5 . F#5 . . . D5 . C#5 . | B4 . . B4 . . C5 . B4 . . . F5 - - .'),
    ], perc: { k: 'x...x...', s: '..x...x.', c: 'x.x.....' }, capas: [['drone', 0.03]], eventos: [['cadena', 6, 12]] },
  fiesta: { nombre: 'Fiesta y festival', que: 'Giga de bardo a seis por ocho, palmas y gente que baila.', grupo: 'momentos', bpm: 120, div: 3,
    amb: ['ciudad'], estilo: ['festivo', 'alegre'], clase: ['bardo'], tonica: 'G',
    voces: [
      t('p25', 0.06, 'G5 . D5 B4 D5 G5 | A5 . F#5 D5 F#5 A5 | B5 . G5 D5 G5 B5 | A5 G5 F#5 G5 - .'),
      t('triangle', 0.15, 'G2 . . D3 . . | D2 . . A2 . . | G2 . . D3 . . | D2 . . G2 . .'),
    ], perc: { k: 'x.....', h: '...x.x' }, eventos: [['murmullo', 4, 8]] },
  nana: { nombre: 'Descanso largo', que: 'Caja de música para dormir: suave y sin prisa.', grupo: 'momentos', bpm: 66,
    amb: ['interior', 'camino'], estilo: ['tranquilo'], clase: ['bardo', 'druida', 'clerigo'], tonica: 'F',
    voces: [
      t('triangle', 0.08, 'A4 - - - C5 - - - | F4 - - - G4 . A4 . | Bb4 - - - A4 - G4 - | F4 - - - - - - -'),
      t('p12', 0.024, 'F5 . C5 . A4 . C5 . | E5 . C5 . G4 . C5 . | D5 . Bb4 . F4 . Bb4 . | C5 . A4 . F4 . . .'),
      t('triangle', 0.1, 'F2 - - - - - - - C2 - - - - - - - Bb1 - - - - - - - F2 - - - - - - -'),
    ], eventos: [['crepita', 1, 3]] },
  cristal: { nombre: 'Caverna de cristales', que: 'Arpegios que brillan y rebotan en las paredes.', grupo: 'escenas', bpm: 96, eco: true,
    amb: ['subterráneo'], estilo: ['mágico', 'misterioso'], clase: ['hechicero', 'mago'], tonica: 'B',
    voces: [
      t('p12', 0.045, 'B4 D#5 F5 A#5 D#6 A#5 F5 D#5 | C#5 F5 G#5 B5 E6 B5 G#5 F5'),
      t('triangle', 0.1, 'B3 - - - - - - - - - - - - - - - E4 - - - - - - - - - - - - - - -'),
    ], eventos: [['chispa', 0.4, 1.2], ['gota', 2, 5]] },
  abismo: { nombre: 'El Abismo', que: 'Caos: tritonos, ritmo cojo y retumbo que no se calma.', grupo: 'escenas', bpm: 132,
    amb: ['planos'], estilo: ['oscuro', 'tenso'], clase: ['brujo', 'hechicero'], tonica: 'C', menor: true,
    voces: [
      t('p50', 0.06, 'C2 F#2 C2 F#2 C#2 G2 C#2 G2'),
      t('p25', 0.055, 'C6 . B5 . F#5 . . . | G5 . C#6 . F5 . . . | D#6 . A5 . E5 . Bb5 . | F#5 - - - . . . .'),
    ], perc: { k: 'x..x.x..', s: '...x...x' }, capas: [['retumbo', 0.06], ['drone', 0.04]], eventos: [['chispa', 1, 3]] },
};

// ---------- Variaciones (se arman solas sobre cada tema)
const SEMI = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const NOMBRES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const midi = (n) => { const m = /^([A-G][#b]?)(\d)$/.exec(n); return m ? SEMI[m[1]] + (Number(m[2]) + 1) * 12 : null; };
const nota = (x) => `${NOMBRES[((x % 12) + 12) % 12]}${Math.floor(x / 12) - 1}`;
const mapearNotas = (s, f) => s.split(/(\s+)/).map((tok) => { const x = midi(tok); return x == null ? tok : nota(f(x)); }).join('');
// En menor: la 3.ª, la 6.ª y la 7.ª mayores bajan medio tono (respecto de la tónica del tema)
export const enMenor = (s, tonica = 'C') => mapearNotas(s, (x) => ([4, 9, 11].includes(((x - SEMI[tonica]) % 12 + 12) % 12) ? x - 1 : x));
export const transponer = (s, semis) => mapearNotas(s, (x) => x + semis);

const conCapa = (tm, capa) => [...(tm.capas || []).filter(([k]) => k !== capa[0]), capa];
export const VARIANTES = [
  { k: 'tranquila', nombre: 'Tranquila', estilo: 'tranquilo', vale: (tm) => tm.bpm >= 70,
    armar: (tm) => ({ bpm: Math.round(tm.bpm * 0.78), perc: {}, voces: tm.voces.map((v) => ({ ...v, w: v.w === 'p50' ? 'p25' : v.w, v: v.v * 0.85 })), que: 'Más lenta y sin tambor.' }) },
  { k: 'oscura', nombre: 'Oscura', estilo: 'oscuro', vale: (tm) => !tm.menor,
    armar: (tm) => ({ bpm: Math.round(tm.bpm * 0.9), voces: tm.voces.map((v) => ({ ...v, n: enMenor(v.n, tm.tonica) })), capas: conCapa(tm, ['drone', 0.04]), que: 'En menor, más lenta y con un zumbido debajo.' }) },
  { k: 'viva', nombre: 'Viva', estilo: 'tenso', vale: (tm) => tm.bpm < 140,
    armar: (tm) => ({ bpm: Math.round(tm.bpm * 1.22), perc: { k: 'x...x...', h: 'x.x.x.x.', ...(tm.perc || {}) }, que: 'Más rápida y con ritmo marcado.' }) },
  { k: 'grave', nombre: 'Una octava abajo', estilo: 'misterioso', vale: (tm) => tm.grupo === 'escenas',
    armar: (tm) => ({ voces: tm.voces.map((v, i) => (i === 0 ? { ...v, n: transponer(v.n, -12), v: v.v * 1.1 } : v)), que: 'La melodía una octava más grave: más íntima.' }) },
  { k: 'lluvia', nombre: 'Con lluvia', amb: 'lluvia', vale: (tm) => tm.aire && !tm.arena && !tm.nieve,
    armar: (tm) => ({ capas: conCapa(tm, ['lluvia', 0.07]), que: 'Con lluvia de fondo.' }) },
  { k: 'tormenta', nombre: 'Tormenta', amb: 'tormenta', estilo: 'tenso', vale: (tm) => tm.aire && !tm.arena && !tm.nieve,
    armar: (tm) => ({ capas: [...conCapa(tm, ['lluvia', 0.1]).filter(([k]) => k !== 'viento'), ['viento', 0.05]], eventos: [...(tm.eventos || []), ['trueno', 8, 16]], que: 'Lluvia fuerte, viento y truenos.' }) },
  { k: 'arena', nombre: 'Tormenta de arena', amb: 'tormenta', estilo: 'tenso', vale: (tm) => !!tm.arena,
    armar: (tm) => ({ capas: [...(tm.capas || []).filter(([k]) => k !== 'viento'), ['viento', 0.12], ['retumbo', 0.05]], que: 'Viento fuerte y arena que golpea.' }) },
  { k: 'ventisca', nombre: 'Ventisca', amb: 'tormenta', estilo: 'tenso', vale: (tm) => !!tm.nieve,
    armar: (tm) => ({ bpm: Math.round(tm.bpm * 1.1), capas: [...(tm.capas || []).filter(([k]) => k !== 'viento'), ['viento', 0.13]], que: 'Viento helado que no deja ver.' }) },
];

export const ritmoDe = (bpm) => (bpm <= 80 ? 'lento' : bpm <= 125 ? 'medio' : 'rápido');

// Todos los temas (los de siempre + los nuevos) con sus variaciones, listos para el reproductor
export function armarTemas(base) {
  const todos = {};
  const conEtiquetas = { ...Object.fromEntries(Object.entries(base).map(([id, tm]) => [id, { ...ETIQUETAS_BASE[id], ...tm }])), ...TEMAS_EXTRA };
  for (const [id, tm] of Object.entries(conEtiquetas)) {
    todos[id] = { amb: [], estilo: [], clase: [], ...tm };
    for (const va of VARIANTES) {
      if (!va.vale(tm)) continue;
      const cambio = va.armar(tm);
      todos[`${id}~${va.k}`] = {
        ...tm, ...cambio, nombre: `${tm.nombre} · ${va.nombre}`, que: cambio.que, base: id, variante: va.nombre,
        amb: [...(tm.amb || []), ...(va.amb ? [va.amb] : [])],
        estilo: [...new Set([...(tm.estilo || []), ...(va.estilo ? [va.estilo] : [])])],
        clase: tm.clase || [], temporada: tm.temporada || '',
      };
    }
  }
  return todos;
}
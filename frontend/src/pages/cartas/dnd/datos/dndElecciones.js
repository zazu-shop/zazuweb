// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\dndElecciones.js
// Elecciones de clase del Manual del Jugador 2024: cada opción elegida se vuelve una carta.
// cuantas(nivel) = cuántas se eligen · unica = se elige una sola (Orden Divina, Orden Primigenia)
// sub = solo para esa subclase · min = nivel mínimo de la opción · pacto = requiere esa invocación de pacto

const o = (id, name, cost, desc, right, extra = {}) => ({ id, name, cost, desc, right, ...extra });

export const ELECCIONES = {
  clerigo: [{
    key: 'ordenDivina', titulo: 'Orden Divina', unica: true, cuantas: () => 1,
    opciones: [
      o('protector', 'Protector', 'Pasiva', 'Entrenado para el combate: competencia con <b>armas marciales</b> y <b>armadura pesada</b>.', 'Marciales + pesada', { armasMarciales: true }),
      o('taumaturgo', 'Taumaturgo', 'Pasiva', 'Conoces <b>un truco extra</b> de Clérigo y sumas tu <b>mod. de SAB ({SABn})</b> a las pruebas de Arcanos y Religión (ya incluido).', '+{SABn} Arcanos/Religión', { skillBonus: ['Arcanos', 'Religión'] }),
    ],
  }],
  druida: [{
    key: 'terrenoTierra', titulo: 'Terreno del Círculo', unica: true, sub: 'tierra', cuantas: (l) => (l >= 3 ? 1 : 0),
    opciones: [
      o('arido', 'Terreno árido', 'Pasiva', 'Siempre preparados: <i>Borrosidad, Manos Ardientes, Descarga de Fuego</i>; nivel 5 <i>Bola de Fuego</i>; nivel 7 <i>Marchitar</i>; nivel 9 <i>Muro de Piedra</i>.', 'Conjuros del Círculo'),
      o('polar', 'Terreno polar', 'Pasiva', 'Siempre preparados: <i>Nube de Niebla, Inmovilizar Persona, Rayo de Escarcha</i>; nivel 5 <i>Tormenta de Aguanieve</i>; nivel 7 <i>Tormenta de Hielo</i>; nivel 9 <i>Cono de Frío</i>.', 'Conjuros del Círculo'),
      o('templado', 'Terreno templado', 'Pasiva', 'Siempre preparados: <i>Paso Brumoso, Agarre Electrizante, Dormir</i>; nivel 5 <i>Relámpago</i>; nivel 7 <i>Libertad de Movimiento</i>; nivel 9 <i>Zancada Arbórea</i>.', 'Conjuros del Círculo'),
      o('tropical', 'Terreno tropical', 'Pasiva', 'Siempre preparados: <i>Salpicadura de Ácido, Rayo Nauseabundo, Telaraña</i>; nivel 5 <i>Nube Apestosa</i>; nivel 7 <i>Polimorfar</i>; nivel 9 <i>Plaga de Insectos</i>.', 'Conjuros del Círculo'),
    ],
  }, {
    key: 'ordenPrimigenia', titulo: 'Orden Primigenia', unica: true, cuantas: () => 1,
    opciones: [
      o('mago', 'Mago', 'Pasiva', 'Conoces <b>un truco extra</b> de Druida y sumas tu <b>mod. de SAB ({SABn})</b> a las pruebas de Arcanos y Naturaleza (ya incluido).', '+{SABn} Arcanos/Naturaleza', { skillBonus: ['Arcanos', 'Naturaleza'] }),
      o('guardian', 'Guardián', 'Pasiva', 'Entrenado para la batalla: competencia con <b>armas marciales</b> y <b>armadura media</b>.', 'Marciales + media', { armasMarciales: true }),
    ],
  }],
  hechicero: [{
    key: 'metamagia', titulo: 'Metamagia', cuantas: (l) => (l >= 17 ? 6 : l >= 10 ? 4 : l >= 2 ? 2 : 0),
    opciones: [
      o('cuidadoso', 'Conjuro Cuidadoso', '1 pt', 'Cuando un conjuro obliga a salvar, hasta <b>{CARn}</b> criaturas que elijas superan la salvación y no reciben daño si salvaban por la mitad.', '1 punto'),
      o('distante', 'Conjuro Distante', '1 pt', 'Duplicas el alcance de un conjuro; si es de toque, pasa a <b>30 pies</b>.', '1 punto'),
      o('potenciado', 'Conjuro Potenciado', '1 pt', 'Vuelves a tirar hasta <b>{CARn}</b> dados de daño del conjuro y usas los nuevos resultados.', '1 punto'),
      o('prolongado', 'Conjuro Prolongado', '1 pt', 'Duplicas la duración de un conjuro (máx. 24 h) y tienes Ventaja para mantener su Concentración.', '1 punto'),
      o('intensificado', 'Conjuro Intensificado', '2 pts', 'Un objetivo tiene <b>Desventaja</b> en su salvación contra el conjuro.', '2 puntos'),
      o('rapido', 'Conjuro Rápido', '2 pts', 'Lanzas como <b>Acción Adicional</b> un conjuro de 1 acción (no si ya lanzaste uno de nivel 1+ este turno).', '2 puntos'),
      o('buscador', 'Conjuro Buscador', '1 pt', 'Si fallas la tirada de ataque de un conjuro, la vuelves a tirar.', '1 punto'),
      o('sutil', 'Conjuro Sutil', '1 pt', 'Lanzas sin componentes <b>verbales, somáticos</b> ni materiales sin coste.', '1 punto'),
      o('transmutado', 'Conjuro Transmutado', '1 pt', 'Cambias el tipo de daño del conjuro por ácido, frío, fuego, rayo, veneno o trueno.', '1 punto'),
      o('gemelo', 'Conjuro Gemelo', '1 pt', 'Un conjuro que mejora con espacio mayor afecta a una criatura más, como si fuera de un nivel superior.', '1 punto'),
    ],
  }],
  brujo: [{
    key: 'invocaciones', titulo: 'Invocaciones Sobrenaturales',
    cuantas: (l) => (l >= 18 ? 10 : l >= 15 ? 9 : l >= 12 ? 8 : l >= 9 ? 7 : l >= 7 ? 6 : l >= 5 ? 5 : l >= 2 ? 3 : 1),
    opciones: [
      o('pacto-cadena', 'Pacto de la Cadena', 'Pasiva', 'Aprendes <i>Encontrar Familiar</i> y lo lanzas como Magia sin espacio; tu familiar puede ser un diablillo, cuasit, esfinge pequeña, pseudodragón, sprite o serpiente voladora.', 'Familiar especial', { conjuro: 'encontrar-familiar', modoConjuro: 'sinEspacio' }),
      o('pacto-hoja', 'Pacto de la Hoja', 'BA', 'Invocas o vinculas un arma de pacto: eres competente, usas <b>CAR</b> para atacar y dañar con ella y puedes hacer daño necrótico, psíquico o radiante.', 'Arma con CAR'),
      o('pacto-tomo', 'Pacto del Tomo', 'Pasiva', 'Un Libro de las Sombras con <b>3 trucos</b> y <b>2 rituales</b> de nivel 1 de cualquier lista, siempre preparados.', '3 trucos + 2 rituales'),
      o('explosion-agonica', 'Explosión Agónica', 'Pasiva', 'Sumas tu <b>mod. de CAR ({CAR})</b> al daño de <b>un</b> truco de Brujo que haga daño (no a todos): por defecto <i>Estallido Sobrenatural</i>; puedes elegir otro en el paso de conjuros. Ya sumado en su tirada.', '+{CAR} daño', { min: 2 }),
      o('armadura-sombras', 'Armadura de Sombras', 'Pasiva', 'Lanzas <i>Armadura de Mago</i> sobre ti a voluntad, sin espacio.', 'CA 13+DES', { conjuro: 'armadura-mago', modoConjuro: 'voluntad' }),
      o('mente-sobrenatural', 'Mente Sobrenatural', 'Pasiva', 'Tienes <b>Ventaja</b> en las salvaciones de CON para mantener la Concentración.', 'Ventaja Conc.'),
      o('lanza-sobrenatural', 'Lanza Sobrenatural', 'Pasiva', 'Elige un truco de Brujo que haga daño y tenga alcance de 10 pies o más: su alcance aumenta <b>{level30} pies</b> (30 × tu nivel de Brujo).', 'Alcance', { min: 2 }),
      o('estallido-repulsor', 'Estallido Repulsor', 'Pasiva', 'Al impactar con un truco de Brujo de ataque, empujas al objetivo <b>10 pies</b>.', 'Empuje 10', { min: 2 }),
      o('vision-diablo', 'Visión del Diablo', 'Pasiva', 'Ves con normalidad en la oscuridad, incluso <b>mágica</b>, a 120 pies.', 'Ver en oscuridad', { min: 2 }),
      o('vigor-infernal', 'Vigor Infernal', 'Pasiva', 'Lanzas <i>Falsa Vida</i> sobre ti sin espacio y obtienes el máximo de PG temporales.', 'PG temp', { min: 2, conjuro: 'falsa-vida', modoConjuro: 'voluntad' }),
      o('mascara-rostros', 'Máscara de Muchos Rostros', 'Pasiva', 'Lanzas <i>Disfrazarse</i> a voluntad, sin espacio.', 'Disfraz', { min: 2, conjuro: 'disfrazarse', modoConjuro: 'voluntad' }),
      o('visiones-brumosas', 'Visiones Brumosas', 'Pasiva', 'Lanzas <i>Imagen Silenciosa</i> a voluntad, sin espacio.', 'Ilusión', { min: 2, conjuro: 'imagen-silenciosa', modoConjuro: 'voluntad' }),
      o('salto-sobrenatural', 'Salto Sobrenatural', 'Pasiva', 'Lanzas <i>Saltar</i> sobre ti a voluntad, sin espacio.', 'Salto', { min: 2, conjuro: 'saltar', modoConjuro: 'voluntad' }),
      o('ojos-runas', 'Ojos del Guardián de Runas', 'Pasiva', 'Puedes leer cualquier escritura.', 'Leer todo', { min: 2 }),
      o('lecciones-primeros', 'Lecciones de los Primeros', 'Pasiva', 'Ganas una <b>dote de origen</b> a tu elección (anótala como carta propia si no está en el mazo).', 'Dote de origen', { min: 2 }),
      o('golpe-sobrenatural', 'Golpe Sobrenatural', 'Gratis', 'Al impactar con tu arma de pacto, gastas un espacio de pacto: <b>+1d8 de fuerza</b> por nivel del espacio +1, y puedes dejarlo Derribado.', '+Xd8 fuerza', { min: 5, pacto: 'pacto-hoja' }),
      o('hoja-sedienta', 'Hoja Sedienta', '1A', 'Atacas <b>dos veces</b> con tu arma de pacto cuando haces la acción de Atacar.', '2 ataques', { min: 5, pacto: 'pacto-hoja' }),
      o('cadenas-maestro', 'Investidura del Maestro de Cadenas', 'Pasiva', 'Tu familiar vuela o nada 40 pies, ataca como BA y usa tu CD <b>{spellDC}</b>; puedes darle Resistencia.', 'Familiar fuerte', { min: 5, pacto: 'pacto-cadena' }),
      o('paso-ascendente', 'Paso Ascendente', 'Pasiva', 'Lanzas <i>Levitar</i> sobre ti a voluntad, sin espacio.', 'Levitar', { min: 5, conjuro: 'levitar', modoConjuro: 'voluntad' }),
      o('don-profundidades', 'Don de las Profundidades', 'Pasiva', 'Respiras bajo el agua, nadas a tu velocidad y lanzas <i>Respirar Bajo el Agua</i> 1 vez gratis por DL.', 'Bajo el agua', { min: 5, conjuro: 'respirar-agua', modoConjuro: '1DL' }),
      o('mil-formas', 'Maestro de Mil Formas', 'Pasiva', 'Lanzas <i>Alterar el Propio Aspecto</i> a voluntad, sin espacio.', 'Forma', { min: 5, conjuro: 'alterar-propio', modoConjuro: 'voluntad' }),
      o('uno-sombras', 'Uno con las Sombras', '1A', 'En luz tenue u oscuridad, puedes volverte <b>Invisible</b> hasta que te muevas o actúes.', 'Invisible', { min: 5 }),
      o('mirada-dos-mentes', 'Mirada de Dos Mentes', 'BA', 'Tocas a un humanoide voluntario y percibes por sus sentidos; puedes lanzar conjuros desde su posición.', 'Sentidos', { min: 5 }),
      o('tumba-levistus', 'Tumba de Levistus', '1R', 'Al recibir daño, te encierras en hielo: ganas <b>{level}0 PG temporales</b> pero quedas Incapacitado. 1 vez por DC.', 'PG temp', { min: 5 }),
      o('susurros-tumba', 'Susurros de la Tumba', 'Pasiva', 'Lanzas <i>Hablar con los Muertos</i> sin espacio.', 'Muertos', { min: 7, conjuro: 'hablar-muertos', modoConjuro: 'voluntad' }),
      o('bebedor-vida', 'Bebedor de Vida', 'Pasiva', 'Al impactar con tu arma de pacto: <b>+1d6</b> necrótico, psíquico o radiante, y puedes gastar un dado de golpe para curarte.', '+1d6', { min: 9, pacto: 'pacto-hoja' }),
      o('don-protectores', 'Don de los Protectores', 'Pasiva', 'Si una criatura que firmó tu Libro de las Sombras baja a 0 PG, queda con 1 PG (1 vez por DL).', 'Salvar', { min: 9, pacto: 'pacto-tomo' }),
      o('visiones-reinos', 'Visiones de Reinos Lejanos', 'Pasiva', 'Lanzas <i>Ojo Arcano</i> sin espacio.', 'Ojo arcano', { min: 9, conjuro: 'ojo-arcano', modoConjuro: 'voluntad' }),
      o('hoja-devoradora', 'Hoja Devoradora', '1A', 'Con Hoja Sedienta atacas <b>tres veces</b> con tu arma de pacto.', '3 ataques', { min: 12, pacto: 'pacto-hoja' }),
      o('vista-bruja', 'Vista de Bruja', 'Pasiva', 'Tienes <b>Visión verdadera a 30 pies</b>.', 'Visión verdadera', { min: 15 }),
    ],
  }],
  guerrero: [{
    key: 'maniobras', titulo: 'Maniobras', sub: 'maestro-batalla',
    cuantas: (l) => (l >= 15 ? 9 : l >= 10 ? 7 : l >= 7 ? 5 : l >= 3 ? 3 : 0),
    opciones: [
      o('ataque-amenazador', 'Ataque Amenazador', '1 dado', 'Al impactar: <b>+{supDie}</b> al daño y salvación de SAB <b>CD {dcMarcial}</b> o queda <b>Asustado</b> hasta tu próximo turno.', '+{supDie}'),
      o('ataque-barrido', 'Ataque de Barrido', '1 dado', 'Al impactar, eliges otra criatura a 5 pies de ti y del objetivo: si tu tirada de ataque también la impactaría, recibe el dado de superioridad como daño (del mismo tipo).', '{supDie} extra'),
      o('ataque-distraccion', 'Ataque de Distracción', '1 dado', 'Al impactar: <b>+{supDie}</b> y el próximo ataque de un aliado contra él tiene <b>Ventaja</b>.', '+{supDie}'),
      o('ataque-precision', 'Ataque de Precisión', '1 dado', 'Sumas <b>{supDie}</b> a una tirada de ataque, antes o después de tirar.', '+{supDie} ataque'),
      o('ataque-derribador', 'Ataque Derribador', '1 dado', 'Al impactar: <b>+{supDie}</b> y salvación de FUE <b>CD {dcMarcial}</b> o cae <b>Derribado</b> (Grande o menor).', '+{supDie}'),
      o('ataque-desarmante', 'Ataque Desarmante', '1 dado', 'Al impactar: <b>+{supDie}</b> y salvación de FUE <b>CD {dcMarcial}</b> o suelta lo que sostiene.', '+{supDie}'),
      o('ataque-incitador', 'Ataque Incitador', '1 dado', 'Al impactar: <b>+{supDie}</b> y salvación de SAB <b>CD {dcMarcial}</b> o hasta el final de tu próximo turno tiene Desventaja en ataques contra cualquiera que no seas tú.', '+{supDie}'),
      o('ataque-empujon', 'Ataque de Empujón', '1 dado', 'Al impactar: <b>+{supDie}</b> y salvación de FUE <b>CD {dcMarcial}</b> o lo empujas <b>15 pies</b>.', '+{supDie}'),
      o('ataque-comandante', 'Golpe del Comandante', '1 dado', 'Renuncias a un ataque y usas una BA: un aliado ataca con su reacción y suma <b>{supDie}</b> al daño.', 'Aliado ataca'),
      o('ataque-finta', 'Ataque con Finta', '1 dado', 'Como BA, Ventaja en tu próximo ataque contra una criatura a 5 pies; si impactas, <b>+{supDie}</b>.', 'Ventaja'),
      o('emboscada', 'Emboscada', '1 dado', 'Sumas <b>{supDie}</b> a una prueba de Sigilo o a tu Iniciativa.', '+{supDie}'),
      o('cebo-cambio', 'Cebo y Cambio', '1 dado', 'Cambias de lugar con un aliado a 5 pies; uno de los dos suma <b>{supDie}</b> a la CA hasta tu próximo turno.', '+{supDie} CA'),
      o('arenga', 'Arenga', '1 dado', 'Como BA, un aliado gana PG temporales: <b>{supDie} + mitad de tu nivel</b>.', 'PG temp'),
      o('juego-pies', 'Juego de Pies Evasivo', '1 dado', 'Al moverte, sumas <b>{supDie}</b> a tu CA hasta que te detengas.', '+{supDie} CA'),
      o('parada', 'Parada', '1 dado', 'Reacción al recibir daño cuerpo a cuerpo: lo reduces en <b>{supDie} + mod. de FUE o DES</b>.', '−{supDie} daño'),
      o('contraataque', 'Contraataque', '1 dado', 'Reacción cuando te fallan cuerpo a cuerpo: atacas y sumas <b>{supDie}</b> al daño.', 'Reacción'),
      o('evaluacion-tactica', 'Evaluación Táctica', '1 dado', 'Sumas <b>{supDie}</b> a una prueba de Historia, Investigación o Perspicacia.', '+{supDie}'),
      o('presencia-comandante', 'Presencia Comandante', '1 dado', 'Sumas <b>{supDie}</b> a una prueba de Intimidación, Interpretación o Persuasión.', '+{supDie}'),
      o('ataque-estocada', 'Ataque de Estocada', '1 dado', 'Como BA, Corres; si luego impactas cuerpo a cuerpo tras moverte 5 pies en línea recta, <b>+{supDie}</b>.', '+{supDie}'),
      o('ataque-maniobra', 'Ataque de Maniobra', '1 dado', 'Al impactar: <b>+{supDie}</b> y un aliado se mueve la mitad de su velocidad sin provocar ataques de oportunidad.', '+{supDie}'),
    ],
  }],
};

// Elecciones que aplican a este personaje (según clase, subclase y nivel)
export function eleccionesDe(classId, subId, lvl) {
  return (ELECCIONES[classId] || []).filter((e) => (!e.sub || e.sub === subId) && e.cuantas(lvl) > 0);
}
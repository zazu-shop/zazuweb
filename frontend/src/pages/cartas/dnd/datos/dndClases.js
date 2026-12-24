// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\dndClases.js
// Clases de D&D 2024 con sus rasgos del nivel 1 al 20 (resumidos para caber en una carta).
// Base: SRD 5.2 (CC-BY-4.0). El Embaucador Arcano no está en el SRD: su texto es un resumen propio.
// Los valores entre {llaves} se calculan en dndCalc.js según el personaje.

import { EXTRA_SUBCLASSES } from './dndSubclases';

const f = (level, name, cost, desc, left, right) => ({ level, name, cost, desc, left, right });

// Niveles de "Mejora de característica" (se puede tomar una dote en su lugar)
export const ASI_LEVELS = {
  default: [4, 8, 12, 16, 19],
  guerrero: [4, 6, 8, 12, 14, 16, 19],
  picaro: [4, 8, 10, 12, 16, 19],
};

// Espacios de conjuro por nivel de personaje (índice 0 = nivel 1)
export const SLOTS = {
  full: [[2], [3], [4, 2], [4, 3], [4, 3, 2], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2],
    [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 2, 1, 1, 1],
    [4, 3, 3, 3, 2, 1, 1, 1, 1], [4, 3, 3, 3, 3, 1, 1, 1, 1], [4, 3, 3, 3, 3, 2, 1, 1, 1], [4, 3, 3, 3, 3, 2, 2, 1, 1]],
  half: [[2], [2], [3], [3], [4, 2], [4, 2], [4, 3], [4, 3], [4, 3, 2], [4, 3, 2],
    [4, 3, 3], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 1], [4, 3, 3, 2], [4, 3, 3, 2], [4, 3, 3, 3, 1], [4, 3, 3, 3, 1], [4, 3, 3, 3, 2], [4, 3, 3, 3, 2]],
  third: [[], [], [2], [3], [3], [3], [4, 2], [4, 2], [4, 2], [4, 3],
    [4, 3], [4, 3], [4, 3, 2], [4, 3, 2], [4, 3, 2], [4, 3, 3], [4, 3, 3], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 1]],
};
// Brujo: [espacios, nivel del espacio]
export const PACT = [[1, 1], [2, 1], [2, 2], [2, 2], [2, 3], [2, 3], [2, 4], [2, 4], [2, 5], [2, 5],
  [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [3, 5], [4, 5], [4, 5], [4, 5], [4, 5]];

const DON_EPICO = f(19, 'Don Épico', 'Dote', 'Ganas una dote de <b>Don Épico</b> u otra dote para la que cumplas requisitos. Elígela en el paso 3, en "Mejoras por nivel".', 'Nivel 19', 'Dote épica');

export const CLASSES = {
  // ---------------------------------------------------------------- BÁRBARO
  barbaro: {
    name: 'Bárbaro', hitDie: 12, saves: ['FUE', 'CON'], caster: null, list: null,
    armor: 'Ligera, media + escudo', art: 'bárbaro tatuado con hacha a dos manos, furia salvaje',
    features: [
      f(1, 'Furia', 'BA', '<b>Resistencia</b> a daño contundente, cortante y perforante; <b>+{rageDmg}</b> al daño de ataques con Fuerza; Ventaja en pruebas y salvaciones de FUE. Sin conjuros ni Concentración. Dura hasta el final de tu próximo turno y se alarga si atacas, fuerzas una salvación o usas una BA (máx. 10 min).', '{rages} usos', '+{rageDmg} daño'),
      f(1, 'Defensa sin Armadura', 'Pasiva', 'Sin armadura, tu CA es <b>10 + DES + CON = {unarmoredBarb}</b>. Puedes usar escudo.', 'Sin armadura', 'CA {unarmoredBarb}'),
      f(2, 'Ataque Temerario', 'Gratis', 'En tu primer ataque del turno ganas <b>Ventaja</b> en ataques con Fuerza; a cambio, los ataques contra ti tienen Ventaja hasta tu próximo turno.', 'Primer ataque', 'Ventaja'),
      f(2, 'Sentido del Peligro', 'Pasiva', 'Tienes <b>Ventaja</b> en las salvaciones de <b>Destreza</b> si no estás incapacitado.', 'Siempre activo', 'Ventaja DES'),
      f(3, 'Conocimiento Primigenio', 'Pasiva', 'Ganas una habilidad de bárbaro. En Furia puedes usar <b>Fuerza</b> en pruebas de Acrobacias, Intimidación, Percepción, Sigilo o Supervivencia.', 'En Furia', 'Pruebas con FUE'),
      f(5, 'Ataque Extra', '1A', 'Atacas <b>dos veces</b> cuando realizas la acción de Atacar.', 'Acción de Atacar', '2 ataques'),
      f(5, 'Movimiento Rápido', 'Pasiva', 'Tu velocidad aumenta <b>10 pies</b> si no llevas armadura pesada.', 'Movimiento', '+10 pies'),
      f(7, 'Instinto Salvaje', 'Pasiva', 'Tienes <b>Ventaja</b> en las tiradas de Iniciativa.', 'Iniciativa', 'Ventaja'),
      f(7, 'Abalanzarse Instintivo', 'Gratis', 'Al entrar en Furia puedes moverte hasta <b>la mitad de tu velocidad</b>.', 'Al entrar en Furia', '+½ movimiento'),
      f(9, 'Golpe Brutal', 'Gratis', 'Al usar Ataque Temerario puedes renunciar a la Ventaja en un ataque: si impacta, <b>+{brutalDice}</b> y un efecto: <b>Empujón</b> (15 pies) o <b>Tajo</b> (−15 pies de velocidad).', '1/turno', '+{brutalDice}'),
      f(11, 'Furia Implacable', 'Pasiva', 'Si bajas a 0 PG en Furia, salvación de CON (CD 10, +5 cada vez): si la superas, tus PG pasan a ser <b>el doble de tu nivel</b>.', 'En Furia', 'Seguir en pie'),
      f(13, 'Golpe Brutal Mejorado', 'Pasiva', 'Nuevos efectos de Golpe Brutal: <b>Desgarro</b> (Desventaja en su próxima salvación) o <b>Golpe Aturdidor</b> (sin reacciones, Desventaja en su próximo ataque).', 'Golpe Brutal', 'Más efectos'),
      f(15, 'Furia Persistente', 'Pasiva', 'Al tirar Iniciativa recuperas todos los usos de Furia (1/DL). Tu Furia dura <b>10 min</b> sin necesidad de mantenerla.', 'Iniciativa', 'Recupera Furias'),
      f(17, 'Golpe Brutal Superior', 'Pasiva', 'Golpe Brutal hace <b>+2d10</b> y puedes aplicar <b>dos</b> efectos distintos.', 'Golpe Brutal', '2 efectos'),
      f(18, 'Poder Indómito', 'Pasiva', 'Si el total de una prueba o salvación de FUE es menor que tu <b>puntuación de Fuerza</b>, usas la puntuación.', 'Pruebas de FUE', 'Mínimo = FUE'),
      DON_EPICO,
      f(20, 'Campeón Primigenio', 'Pasiva', 'Tu <b>Fuerza y Constitución aumentan en 4</b>, hasta un máximo de 25.', 'Nivel 20', '+4 FUE/CON'),
    ],
    subclasses: [
      { id: 'berserker', name: 'Senda del Berserker', features: [
        f(3, 'Frenesí', '1/Turno', 'Si usas <b>Ataque Temerario</b> en Furia, el primer objetivo que impactes recibe <b>+{rageDmg}d6</b> de daño extra.', 'En Furia', '+{rageDmg}d6'),
        f(6, 'Furia Irracional', 'Pasiva', 'En Furia eres inmune a <b>Hechizado</b> y <b>Asustado</b>; si ya lo estabas, termina al entrar en Furia.', 'En Furia', 'Inmune'),
        f(10, 'Represalia', '1R', 'Cuando una criatura a 5 pies te daña, puedes hacerle un <b>ataque cuerpo a cuerpo</b> como reacción.', 'Reacción', 'Contraataque'),
        f(14, 'Presencia Intimidante', 'BA', 'Criaturas de tu elección a 30 pies: salvación de SAB <b>CD {dcFUE}</b> o quedan <b>Asustadas</b> 1 min. 1/DL (o gasta una Furia).', '30 pies', 'CD {dcFUE}'),
      ] },
    ],
  },

  // ---------------------------------------------------------------- BARDO
  bardo: {
    tools: 'Tres instrumentos musicales (bardo)', toolsMc: 'Un instrumento musical (multiclase de bardo)',
    name: 'Bardo', hitDie: 8, saves: ['DES', 'CAR'], caster: 'full', castAbility: 'CAR', list: 'bardo',
    armor: 'Ligera', art: 'bardo con laúd y sombrero emplumado, taberna animada',
    features: [
      f(1, 'Inspiración Bárdica', 'BA', 'En <b>tu turno</b>, como Acción Adicional, das un <b>{bardicDie}</b> a un aliado a 60 pies que te vea u oiga. Durante la próxima hora, cuando <b>falle</b> una tirada de d20 (ataque, prueba o salvación), él decide tirar el dado y sumarlo, en su turno o fuera de él. Usos: <b>{chaUses}</b>.', '{chaUses} usos', '{bardicDie}'),
      f(2, 'Pericia', 'Pasiva', 'Elige 2 habilidades competentes: duplicas tu competencia en ellas (<b>+{prof2}</b>).', 'Habilidades', 'x2'),
      f(2, 'Aprendiz de Todo', 'Pasiva', 'Sumas <b>la mitad de tu competencia</b> a las pruebas en las que no eres competente.', 'Pruebas', '+½ comp.'),
      f(5, 'Fuente de Inspiración', 'Pasiva', 'Recuperas Inspiración Bárdica en <b>Descanso Corto</b>; también puedes gastar un espacio de conjuro para recuperar un uso.', 'Descanso corto', 'Recarga'),
      f(7, 'Contraencanto', '1R', 'Si tú o un aliado a 30 pies falla una salvación contra <b>Hechizado</b> o <b>Asustado</b>, puede repetirla con Ventaja.', 'Reacción', 'Repetir'),
      f(9, 'Pericia Adicional', 'Pasiva', 'Elige 2 habilidades competentes más para duplicar tu competencia.', 'Habilidades', 'x2'),
      f(10, 'Secretos Mágicos', 'Pasiva', 'Puedes preparar conjuros de las listas de <b>Bardo, Clérigo, Druida y Mago</b>.', 'Conjuros', '4 listas'),
      f(18, 'Inspiración Superior', 'Pasiva', 'Al tirar Iniciativa, recuperas usos de Inspiración Bárdica hasta tener al menos <b>2</b>.', 'Iniciativa', 'Mín. 2'),
      DON_EPICO,
      f(20, 'Palabras de Creación', 'Pasiva', 'Siempre tienes preparados <i>Palabra de Poder: Curar</i> y <i>Palabra de Poder: Matar</i>, y pueden afectar a una segunda criatura.', 'Nivel 20', 'Palabras de poder'),
    ],
    subclasses: [
      { id: 'conocimiento', name: 'Colegio del Conocimiento', features: [
        f(3, 'Competencias Adicionales', 'Pasiva', 'Ganas competencia en <b>3 habilidades</b> de tu elección.', 'Habilidades', '+3'),
        f(3, 'Palabras Cortantes', '1R', 'Cuando alguien a 60 pies hace un ataque, prueba o tirada de daño, gasta Inspiración Bárdica para <b>restar</b> el dado al resultado.', 'Reacción', '−{bardicDie}'),
        f(6, 'Descubrimientos Mágicos', 'Pasiva', 'Aprendes <b>2 conjuros</b> de las listas de Clérigo, Druida o Mago; siempre están preparados.', 'Conjuros', '+2'),
        f(14, 'Habilidad sin Par', 'Gratis', 'Si fallas una prueba o ataque, gasta Inspiración Bárdica, tira el dado y súmalo; si aún fallas, no se gasta.', 'Al fallar', '+{bardicDie}'),
      ] },
    ],
  },

  // ---------------------------------------------------------------- CLÉRIGO
  clerigo: {
    name: 'Clérigo', hitDie: 8, saves: ['SAB', 'CAR'], caster: 'full', castAbility: 'SAB', list: 'clerigo',
    armor: 'Ligera, media + escudo', art: 'clérigo con símbolo sagrado radiante, catedral iluminada',
    features: [
      f(1, 'Orden Divina', 'Pasiva', '<b>Protector</b> (armadura pesada y maestría con armas) o <b>Taumaturgo</b> (un truco extra y bono a Arcanos/Religión).', 'Elección', 'Rol'),
      f(2, 'Canalizar Divinidad', '1A', '<b>Chispa Divina</b>: curas o dañas <b>{divineSpark}</b> (salvación CON CD {spellDC}). <b>Expulsar No Muertos</b>: cada muerto viviente a 30 pies hace salvación de SAB (CD {spellDC}) o queda Asustado e Incapacitado 1 min (termina si recibe daño). Usos: <b>{channel}</b>.', '{channel} usos · 1 vuelve en DC', 'CD {spellDC}'),
      f(5, 'Abrasar No Muertos', 'Pasiva', 'Al Expulsar No Muertos, cada muerto viviente que falla recibe <b>{SABn}d8</b> de daño radiante.', 'Expulsar', 'Radiante'),
      f(7, 'Golpes Bendecidos', '1/Turno', '<b>Golpe Divino</b> (+1d8 radiante o necrótico con armas) o <b>Conjuro Potente</b> (suma SAB al daño de tus trucos).', 'Elección', '+1d8'),
      f(10, 'Intervención Divina', '1A', 'Lanzas cualquier conjuro de Clérigo de nivel <b>5 o menor</b> sin gastar espacio ni componentes. 1 vez por DL.', '1/DL', 'Conjuro gratis'),
      f(14, 'Golpes Bendecidos Mejorados', 'Pasiva', 'Golpe Divino sube a <b>2d8</b>; o tu Conjuro Potente también da PG temporales a un aliado.', 'Golpes Bendecidos', 'Mejora'),
      DON_EPICO,
      f(20, 'Intervención Divina Mayor', '1A', 'Tu Intervención Divina puede lanzar <i>Deseo</i>. Después necesitas 2d4 Descansos Largos para volver a usarla.', 'Nivel 20', 'Deseo'),
    ],
    subclasses: [
      { id: 'vida', name: 'Dominio de la Vida', features: [
        f(3, 'Discípulo de la Vida', 'Pasiva', 'Tus conjuros de curación restauran <b>2 + nivel del espacio</b> PG adicionales.', 'Curación', '+2+nivel'),
        f(3, 'Preservar la Vida', 'Canalizar', 'Repartes <b>{level5} PG</b> entre criaturas a 30 pies que estén por debajo de la mitad de sus PG.', 'Canalizar Div.', '{level5} PG'),
        f(6, 'Sanador Bendito', 'Pasiva', 'Cuando curas a otro con un conjuro, tú también recuperas <b>2 + nivel del espacio</b> PG.', 'Curar a otros', 'Te curas'),
        f(17, 'Curación Suprema', 'Pasiva', 'Cuando tiras dados para curar, usas el <b>máximo</b> de cada dado.', 'Curación', 'Dados al máximo'),
      ] },
    ],
  },

  // ---------------------------------------------------------------- DRUIDA
  druida: {
    tools: 'Útiles de herborista (druida)',
    name: 'Druida', hitDie: 8, saves: ['INT', 'SAB'], caster: 'full', castAbility: 'SAB', list: 'druida',
    armor: 'Ligera + escudo', art: 'druida con capa de hojas y báculo de raíces, bosque antiguo',
    features: [
      f(1, 'Orden Primigenia', 'Pasiva', '<b>Mago</b> (un truco extra y bono a Arcanos/Naturaleza) o <b>Guardián</b> (armas marciales y armadura media).', 'Elección', 'Rol'),
      f(1, 'Druídico', 'Pasiva', 'Conoces el idioma secreto de los druidas y siempre tienes preparado <i>Hablar con los Animales</i>.', 'Idioma', 'Secreto'),
      f(2, 'Forma Salvaje', 'BA', 'Te transformas en una bestia conocida durante <b>{halfLevel} h</b>. Usos: <b>{wildShape}</b> (recuperas uno en Descanso Corto).', '{wildShape} usos/DL', 'Bestia'),
      f(2, 'Compañero Salvaje', '1A', 'Gasta un espacio o un uso de Forma Salvaje para lanzar <i>Encontrar Familiar</i> sin componentes.', 'Forma Salvaje', 'Familiar'),
      f(5, 'Resurgimiento Salvaje', 'Gratis', 'Sin usos de Forma Salvaje, gasta un espacio de conjuro para recuperar uno; o gasta un uso para un espacio de nivel 1 (1/DL).', '1/turno', 'Recarga'),
      f(7, 'Furia Elemental', 'Pasiva', '<b>Golpe Primigenio</b> (+1d8 frío, fuego, rayo o trueno con armas o Forma Salvaje) o <b>Conjuro Potente</b> (suma SAB a tus trucos).', 'Elección', '+1d8'),
      f(15, 'Furia Elemental Mejorada', 'Pasiva', 'Golpe Primigenio sube a <b>2d8</b>; o tus trucos de 10+ pies ganan <b>+300 pies</b> de alcance.', 'Furia Elemental', 'Mejora'),
      f(18, 'Conjuros Bestiales', 'Pasiva', 'Puedes lanzar conjuros en Forma Salvaje (sin componentes materiales con coste).', 'Forma Salvaje', 'Conjuros'),
      DON_EPICO,
      f(20, 'Archidruida', 'Pasiva', 'Al tirar Iniciativa recuperas un uso de Forma Salvaje; puedes convertir usos en espacios de conjuro; envejeces muy lento.', 'Nivel 20', 'Archidruida'),
    ],
    subclasses: [
      { id: 'tierra', name: 'Círculo de la Tierra', features: [
        f(3, 'Conjuros del Círculo', 'Pasiva', 'Según tu terreno (árido, polar, templado o tropical) siempre tienes preparados conjuros adicionales.', 'Terreno', 'Conjuros extra'),
        f(3, 'Ayuda de la Tierra', '1A', 'Gasta un uso de Forma Salvaje: círculo de 10 pies, <b>{landAid}</b> necrótico (CON CD {spellDC}) y curas <b>{landAid}</b> a un aliado.', 'Forma Salvaje', '{landAid}'),
        f(6, 'Recuperación Natural', 'DC', 'Recuperas espacios de conjuro que sumen <b>{halfLevelUp} niveles</b> (máx. nivel 5) en un Descanso Corto; y lanzas un conjuro del Círculo gratis 1/DL.', '1/DL', '{halfLevelUp} niveles'),
        f(10, 'Protección de la Naturaleza', 'Pasiva', 'Inmune a <b>Envenenado</b> y resistencia al daño de tu terreno elegido.', 'Siempre activo', 'Resistencia'),
        f(14, 'Santuario Natural', '1A', 'Gasta Forma Salvaje: árboles espectrales en un cubo de 15 pies dan <b>cobertura media</b> y tu resistencia a los aliados durante 1 min.', 'Forma Salvaje', 'Cobertura'),
      ] },
    ],
  },

  // ---------------------------------------------------------------- GUERRERO
  guerrero: {
    name: 'Guerrero', hitDie: 10, saves: ['FUE', 'CON'], caster: null, list: null,
    armor: 'Todas + escudo', art: 'guerrero con armadura de placas y espada larga',
    features: [
      f(1, 'Estilo de Combate', 'Pasiva', 'Ganas una dote de Estilo de Combate, por ejemplo <b>Defensa</b> (+1 CA con armadura) o <b>Arquería</b> (+2 a ataques a distancia).', 'Dote', 'Estilo'),
      f(1, 'Segundo Aliento', 'BA', 'Recuperas <b>1d10 + {level} PG</b>. Usos: <b>{secondWind}</b>; recuperas uno en Descanso Corto y todos en Largo.', '{secondWind} usos', '1d10+{level} PG'),
      f(2, 'Oleada de Acción', 'Gratis', 'En tu turno ganas <b>una acción adicional</b> (excepto la acción de Magia). Usos: <b>{actionSurge}</b> por Descanso Corto.', '{actionSurge}/DC', '+1 Acción'),
      f(2, 'Mente Táctica', 'Pasiva', 'Si fallas una prueba de característica, gasta un uso de Segundo Aliento para sumar <b>1d10</b>; si aún fallas, no se gasta.', 'Pruebas', '+1d10'),
      f(5, 'Ataque Extra', '1A', 'Atacas <b>{attacks} veces</b> cuando realizas la acción de Atacar.', 'Acción de Atacar', '{attacks} ataques'),
      f(5, 'Cambio Táctico', 'Pasiva', 'Al usar Segundo Aliento puedes moverte hasta la mitad de tu velocidad sin provocar ataques de oportunidad.', 'Movimiento', 'Sin AdO'),
      f(9, 'Indomable', 'Gratis', 'Si fallas una salvación, la repites sumando <b>+{level}</b>. Usos: <b>{indomitable}</b> por Descanso Largo.', '{indomitable}/DL', '+{level}'),
      f(9, 'Maestro Táctico', 'Pasiva', 'Al atacar con un arma cuya maestría usas, puedes cambiarla por <b>Empujar, Socavar o Ralentizar</b>.', 'Maestría', 'Cambiar'),
      f(13, 'Ataques Estudiados', 'Pasiva', 'Si fallas un ataque contra una criatura, tienes <b>Ventaja</b> en tu siguiente ataque contra ella antes de tu próximo turno.', 'Al fallar', 'Ventaja'),
      DON_EPICO,
    ],
    subclasses: [
      { id: 'campeon', name: 'Campeón', features: [
        f(3, 'Crítico Mejorado', 'Pasiva', 'Tus ataques con armas y sin armas logran un <b>crítico con 19 o 20</b>.', 'Ataques', 'Crítico 19-20'),
        f(3, 'Atleta Notable', 'Pasiva', '<b>Ventaja</b> en Iniciativa y en pruebas de Atletismo; tras un crítico puedes moverte media velocidad sin provocar.', 'Iniciativa', 'Ventaja'),
        f(7, 'Estilo de Combate Adicional', 'Pasiva', 'Ganas otra dote de Estilo de Combate.', 'Dote', 'Estilo'),
        f(10, 'Guerrero Heroico', 'Pasiva', 'En combate, al inicio de tu turno ganas <b>Inspiración Heroica</b> si no la tienes.', 'Cada turno', 'Inspiración'),
        f(15, 'Crítico Superior', 'Pasiva', 'Tus ataques logran un <b>crítico con 18, 19 o 20</b>.', 'Ataques', 'Crítico 18-20'),
        f(18, 'Superviviente', 'Pasiva', 'Ventaja en salvaciones de muerte. Al inicio de tu turno, si tienes la mitad de PG o menos, recuperas <b>5 + CON</b> PG.', 'Cada turno', 'Regeneras'),
      ] },
    ],
  },

  // ---------------------------------------------------------------- MONJE
  monje: {
    tools: 'Unas herramientas de artesano o un instrumento musical (monje)',
    name: 'Monje', hitDie: 8, saves: ['FUE', 'DES'], caster: null, list: null,
    armor: 'Ninguna', art: 'monje con túnica sencilla en postura de combate, templo en la montaña',
    features: [
      f(1, 'Artes Marciales', 'BA', 'Golpe sin armas como <b>Acción Adicional</b>. Tus golpes y armas de monje usan <b>{martialDie}</b> y pueden usar Destreza.', 'Sin armas', '{martialDie}'),
      f(1, 'Defensa sin Armadura', 'Pasiva', 'Sin armadura ni escudo, tu CA es <b>10 + DES + SAB = {unarmoredMonk}</b>.', 'Sin armadura', 'CA {unarmoredMonk}'),
      f(2, 'Concentración del Monje', 'BA', 'Tienes <b>{level} puntos</b>; vuelven tras un descanso. Por 1 punto, como Acción Adicional: <b>Ráfaga de Golpes</b> (2 golpes sin armas), <b>Defensa Paciente</b> (Destrabarte y Esquivar) o <b>Paso del Viento</b> (Correr y Destrabarte, salto doble). Defensa Paciente sin punto solo da Destrabarte; Paso del Viento sin punto solo da Correr.', '{level} puntos/DC', '1 punto'),
      f(2, 'Movimiento sin Armadura', 'Pasiva', 'Tu velocidad aumenta <b>{monkMove} pies</b> si no llevas armadura ni escudo.', 'Movimiento', '+{monkMove} pies'),
      f(2, 'Metabolismo Asombroso', 'Gratis', 'Al tirar Iniciativa recuperas todos tus puntos y <b>{martialDie} + {level} PG</b>. 1 vez por DL.', '1/DL', 'Recarga'),
      f(3, 'Desviar Ataques', '1R', 'Reduces el daño de un ataque que te impacta en <b>1d10 + DES + {level}</b>. Si llega a 0, gasta 1 punto para redirigirlo.', 'Reacción', 'Reduce daño'),
      f(4, 'Caída Lenta', '1R', 'Cuando caes, usas tu reacción para reducir el daño de la caída en <b>{level5}</b> (5 × tu nivel de Monje).', 'Reacción', '−{level5}'),
      f(5, 'Ataque Extra', '1A', 'Atacas <b>dos veces</b> cuando realizas la acción de Atacar.', 'Acción de Atacar', '2 ataques'),
      f(5, 'Golpe Aturdidor', '1 punto', 'Al impactar, gasta 1 punto: salvación de CON <b>CD {dcSAB}</b> o queda <b>Aturdido</b> hasta el inicio de tu próximo turno. Si la supera, su velocidad baja a la mitad y el próximo ataque contra él tiene Ventaja.', '1/turno', 'CD {dcSAB}'),
      f(6, 'Golpes Potenciados', 'Pasiva', 'Tus golpes sin armas pueden hacer daño de <b>Fuerza</b>.', 'Sin armas', 'Fuerza'),
      f(7, 'Evasión', 'Pasiva', 'En salvaciones de DES para mitad de daño: <b>0</b> si la superas, <b>la mitad</b> si fallas.', 'Salv. DES', 'Sin daño'),
      f(9, 'Movimiento Acrobático', 'Pasiva', 'Sin armadura puedes moverte por <b>superficies verticales y líquidos</b> durante tu turno.', 'Movimiento', 'Paredes y agua'),
      f(10, 'Concentración Elevada', 'Pasiva', 'Ráfaga hace <b>3 golpes</b>; Defensa Paciente da PG temporales; Paso del Viento lleva a un aliado.', 'Concentración', 'Mejora'),
      f(10, 'Autorrestauración', 'Pasiva', 'Al final de tu turno terminas <b>Hechizado, Asustado o Envenenado</b>; no sufres agotamiento por no comer o beber.', 'Fin de turno', 'Limpia estados'),
      f(13, 'Desviar Energía', 'Pasiva', 'Desviar Ataques funciona contra <b>cualquier tipo de daño</b>.', 'Reacción', 'Todo daño'),
      f(14, 'Superviviente Disciplinado', 'Pasiva', 'Competencia en <b>todas las salvaciones</b>; si fallas una, gasta 1 punto para repetirla.', 'Salvaciones', 'Todas'),
      f(15, 'Concentración Perfecta', 'Pasiva', 'Al tirar Iniciativa, si tienes 3 puntos o menos, recuperas hasta <b>4</b>.', 'Iniciativa', 'Mín. 4'),
      f(18, 'Defensa Superior', '3 puntos', 'Durante 1 min tienes <b>Resistencia a todo el daño</b> excepto Fuerza.', '1 min', 'Resistencia'),
      DON_EPICO,
      f(20, 'Cuerpo y Mente', 'Pasiva', 'Tu <b>Destreza y Sabiduría aumentan en 4</b>, hasta un máximo de 25.', 'Nivel 20', '+4 DES/SAB'),
    ],
    subclasses: [
      { id: 'mano-abierta', name: 'Guerrero de la Mano Abierta', features: [
        f(3, 'Técnica de la Mano Abierta', 'Pasiva', 'Al impactar con <b>Ráfaga de Golpes</b>: impedir reacciones, <b>empujar 15 pies</b> (FUE CD {dcSAB}) o <b>derribar</b> (DES CD {dcSAB}).', 'Ráfaga', 'CD {dcSAB}'),
        f(6, 'Integridad del Cuerpo', 'BA', 'Recuperas <b>{martialDie} + SAB</b> PG. Usos igual a tu mod. de SAB por DL.', 'SAB usos/DL', 'Curación'),
        f(11, 'Paso Veloz', 'BA', 'Después de usar una Acción Adicional que no sea esta, puedes usar <b>Paso del Viento</b> gratis.', 'Tras una BA', 'Paso del Viento'),
        f(17, 'Palma Temblorosa', '4 puntos', 'Al impactar, siembras vibraciones; luego, con una acción: salvación de CON o recibe <b>10d12</b> de fuerza (mitad si supera).', 'Acción', '10d12'),
      ] },
    ],
  },

  // ---------------------------------------------------------------- PALADÍN
  paladin: {
    name: 'Paladín', hitDie: 10, saves: ['SAB', 'CAR'], caster: 'half', castAbility: 'CAR', list: 'paladin',
    armor: 'Todas + escudo', art: 'paladín con armadura dorada y espada bendita, estandarte sagrado',
    features: [
      f(1, 'Imposición de Manos', 'BA', 'Tienes una reserva de <b>{layOnHands} PG</b> por Descanso Largo. Como Acción Adicional tocas a una criatura y le das los PG que quieras de la reserva, o gastas 5 de ella para quitarle <b>Envenenado</b>.', 'Reserva/DL', '{layOnHands} PG'),
      f(2, 'Estilo de Combate', 'Pasiva', 'Ganas una dote de Estilo de Combate (o la opción <b>Guerrero Bendito</b>: 2 trucos de Clérigo).', 'Dote', 'Estilo'),
      f(2, 'Golpe del Paladín', 'BA', 'Siempre preparas <i>Golpe Divino</i>: tras impactar, gasta un espacio para <b>+2d8 radiante</b> (+1d8 por nivel extra). 1 gratis por DL.', 'Tras impactar', '+2d8'),
      f(3, 'Canalizar Divinidad', 'BA', '<b>Sentido Divino</b>: detectas celestiales, infernales y muertos vivientes a 60 pies durante 10 min. Usos: <b>{channel}</b>.', '{channel} usos · 1 vuelve en DC', 'Detectar'),
      f(5, 'Ataque Extra', '1A', 'Atacas <b>dos veces</b> cuando realizas la acción de Atacar.', 'Acción de Atacar', '2 ataques'),
      f(5, 'Corcel Fiel', 'Pasiva', 'Siempre tienes preparado <i>Encontrar Corcel</i> y puedes lanzarlo gratis 1 vez por DL.', '1/DL', 'Montura'),
      f(6, 'Aura de Protección', 'Pasiva', 'Tú y tus aliados a <b>{auraRange} pies</b> suman <b>+{auraBonus}</b> a todas las salvaciones.', 'Aura {auraRange} pies', '+{auraBonus} salv.'),
      f(9, 'Repudiar Enemigos', 'Canalizar', 'Con un uso de Canalizar Divinidad, hasta {CARn} criaturas a 60 pies hacen salvación de SAB <b>CD {spellDC}</b> o quedan <b>Asustadas</b> 1 min (o hasta que reciban daño). Asustadas, en su turno solo pueden moverse, actuar o usar una Acción Adicional (una de las tres).', 'Canalizar Div.', 'CD {spellDC}'),
      f(10, 'Aura de Valor', 'Pasiva', 'Tú y tus aliados en tu aura son inmunes a <b>Asustado</b>.', 'Aura', 'Sin miedo'),
      f(11, 'Golpes Radiantes', 'Pasiva', 'Tus ataques con armas cuerpo a cuerpo hacen <b>+1d8 radiante</b>.', 'Cuerpo a cuerpo', '+1d8 rad.'),
      f(14, 'Toque Restaurador', 'Pasiva', 'Con Imposición de Manos también terminas <b>Cegado, Hechizado, Ensordecido, Asustado, Paralizado o Aturdido</b> (5 puntos cada uno).', 'Imposición', 'Limpia estados'),
      f(18, 'Expansión del Aura', 'Pasiva', 'Tus auras llegan a <b>30 pies</b>.', 'Auras', '30 pies'),
      DON_EPICO,
    ],
    subclasses: [
      { id: 'devocion', name: 'Juramento de Devoción', features: [
        f(3, 'Arma Sagrada', 'Canalizar', 'Durante 10 min, tu arma suma <b>+CAR</b> a los ataques, emite luz y puede hacer daño radiante.', '10 min', '+CAR atq.'),
        f(7, 'Aura de Devoción', 'Pasiva', 'Tú y tus aliados en tu aura son inmunes a <b>Hechizado</b>.', 'Aura', 'Sin encanto'),
        f(15, 'Golpe de Protección', 'Pasiva', 'Al lanzar Golpe Divino, tú y tus aliados en el aura tienen <b>cobertura media</b> hasta tu próximo turno.', 'Golpe Divino', 'Cobertura'),
        f(20, 'Nimbo Sagrado', 'BA', 'Durante 10 min: aura de luz que hace <b>{CARn} + {prof}</b> radiante a enemigos, Ventaja en salvaciones contra infernales y muertos vivientes. 1/DL.', '10 min', 'Aura radiante'),
      ] },
    ],
  },

  // ---------------------------------------------------------------- EXPLORADOR
  explorador: {
    name: 'Explorador', hitDie: 10, saves: ['FUE', 'DES'], caster: 'half', castAbility: 'SAB', list: 'explorador',
    armor: 'Ligera, media + escudo', art: 'explorador con arco largo y capa de camuflaje, bosque brumoso',
    features: [
      f(1, 'Enemigo Predilecto', 'BA', 'Siempre preparas <i>Marca del Cazador</i> y puedes lanzarla <b>{favoredFoe} veces</b> gratis por Descanso Largo.', '{favoredFoe}/DL', '+1d6'),
      f(2, 'Explorador Hábil', 'Pasiva', 'Ganas <b>Pericia</b> en una habilidad competente y aprendes dos idiomas.', 'Habilidades', 'Pericia'),
      f(2, 'Estilo de Combate', 'Pasiva', 'Ganas una dote de Estilo de Combate (o <b>Guerrero Druídico</b>: 2 trucos de Druida).', 'Dote', 'Estilo'),
      f(5, 'Ataque Extra', '1A', 'Atacas <b>dos veces</b> cuando realizas la acción de Atacar.', 'Acción de Atacar', '2 ataques'),
      f(6, 'Vagabundo', 'Pasiva', 'Tu velocidad aumenta <b>10 pies</b> sin armadura pesada, y ganas velocidad de <b>trepar y nadar</b>.', 'Movimiento', '+10 pies'),
      f(9, 'Pericia', 'Pasiva', 'Elige 2 habilidades competentes más: duplicas tu competencia en ellas.', 'Habilidades', 'x2'),
      f(10, 'Incansable', '1A', 'Ganas <b>1d8 + SAB</b> PG temporales (usos = mod. SAB por DL); un Descanso Corto reduce tu agotamiento en 1.', 'SAB usos/DL', 'PG temp'),
      f(13, 'Cazador Implacable', 'Pasiva', 'Recibir daño <b>no rompe</b> tu Concentración en <i>Marca del Cazador</i>.', 'Concentración', 'Firme'),
      f(14, 'Velo de la Naturaleza', 'BA', 'Te vuelves <b>Invisible</b> hasta el final de tu próximo turno. Usos = mod. SAB por DL.', 'SAB usos/DL', 'Invisible'),
      f(17, 'Cazador Preciso', 'Pasiva', 'Tienes <b>Ventaja</b> en los ataques contra la criatura marcada con tu <i>Marca del Cazador</i>.', 'Marca', 'Ventaja'),
      f(18, 'Sentidos Salvajes', 'Pasiva', 'Ganas <b>Visión ciega a 30 pies</b>.', 'Sentidos', 'Visión ciega'),
      DON_EPICO,
      f(20, 'Asesino de Enemigos', 'Pasiva', 'El dado de daño de tu <i>Marca del Cazador</i> pasa a ser <b>d10</b>.', 'Marca', 'd6 → d10'),
    ],
    subclasses: [
      { id: 'cazador', name: 'Cazador', features: [
        f(3, 'Saber del Cazador', 'Pasiva', 'Mientras una criatura tenga tu Marca, conoces sus <b>inmunidades, resistencias y vulnerabilidades</b>.', 'Marca', 'Información'),
        f(3, 'Presa del Cazador', 'Pasiva', '<b>Asesino de Colosos</b>: +1d8 una vez por turno a un objetivo herido; o <b>Rompehordas</b>: un ataque extra contra otra criatura cercana.', 'Elección', '+1d8'),
        f(7, 'Tácticas Defensivas', 'Pasiva', 'Eliges una: <b>Escapar de la Horda</b> (los ataques de oportunidad contra ti tienen Desventaja) o <b>Defensa contra Ataques Múltiples</b> (cuando una criatura te impacta, sus demás ataques contra ti ese turno tienen Desventaja).', 'Elección', 'Defensa'),
        f(11, 'Presa del Cazador Superior', 'Pasiva', 'Una vez por turno, al dañar a tu objetivo marcado, otra criatura a 30 pies recibe también el daño de la Marca.', '1/turno', 'Daño extra'),
        f(15, 'Defensa del Cazador Superior', '1R', 'Al recibir daño, ganas <b>Resistencia</b> a ese tipo de daño hasta el final del turno.', 'Reacción', 'Resistencia'),
      ] },
    ],
  },

  // ---------------------------------------------------------------- PÍCARO
  picaro: {
    tools: 'Herramientas de ladrón (pícaro)', toolsMc: 'Herramientas de ladrón (multiclase de pícaro)',
    name: 'Pícaro', hitDie: 8, saves: ['DES', 'INT'], caster: null, list: null,
    armor: 'Ligera', art: 'pícaro con capucha y dagas, callejón en penumbra',
    features: [
      f(1, 'Ataque Furtivo', '1/Turno', 'Inflige <b>+{sneak} de daño</b> con un arma Sutil o a distancia si tienes <b>Ventaja</b>, o si un aliado no incapacitado está a <b>5 pies</b> del objetivo y no tienes Desventaja.', '1 vez por turno', '+{sneak}'),
      f(1, 'Pericia', 'Pasiva', 'Elige <b>2 habilidades</b> en las que seas competente: tu bonificador se <b>duplica</b> en ellas (<b>+{prof2}</b>).', 'Habilidades', 'x2 competencia'),
      f(1, 'Jerga de Ladrones', 'Pasiva', 'Conoces la jerga secreta de los ladrones y un idioma adicional. Puedes ocultar mensajes en conversaciones normales.', 'Idiomas', 'Código secreto'),
      f(2, 'Acción Astuta', 'BA', 'En cada turno puedes usar tu <b>Acción Adicional</b> para <b>Correr</b>, <b>Destrabarte</b> o <b>Esconderte</b>.', 'Cada turno · BA', 'Correr/Huir/Ocultar'),
      f(3, 'Apuntar Firme', 'BA', 'Si no te has movido este turno, te das <b>Ventaja</b> en tu siguiente ataque. Tu velocidad queda en <b>0</b> hasta fin de turno.', 'Velocidad 0', 'Ventaja'),
      f(5, 'Golpe Astuto', '1/Turno', 'Al hacer Ataque Furtivo, quitas dados de su daño para añadir un efecto (CD <b>{dcDES}</b>): <b>Veneno</b> (cuesta 1d6): salvación de CON o queda Envenenado 1 min, repite al final de cada turno. <b>Tropiezo</b> (1d6): si es Grande o menor, salvación de DES o cae Derribado. <b>Retirada</b> (1d6): justo después te mueves la mitad de tu velocidad sin provocar ataques de oportunidad.', 'Cuesta dados', 'CD {dcDES}'),
      f(5, 'Esquiva Asombrosa', '1R', 'Cuando un atacante que puedes ver te impacta, reduces el daño a la <b>mitad</b>.', 'Reacción', 'Mitad de daño'),
      f(6, 'Pericia Adicional', 'Pasiva', 'Elige 2 habilidades competentes más para duplicar tu competencia.', 'Habilidades', 'x2'),
      f(7, 'Evasión', 'Pasiva', 'En salvaciones de DES para mitad de daño: <b>0</b> si la superas, <b>la mitad</b> si fallas.', 'Salv. DES', 'Sin daño'),
      f(7, 'Talento Fiable', 'Pasiva', 'En pruebas de habilidades o herramientas en las que eres competente, un <b>9 o menos</b> en el d20 cuenta como <b>10</b>.', 'Pruebas', 'Mínimo 10'),
      f(11, 'Golpe Astuto Mejorado', 'Pasiva', 'Puedes aplicar <b>dos</b> efectos de Golpe Astuto en el mismo Ataque Furtivo.', 'Golpe Astuto', '2 efectos'),
      f(14, 'Golpes Arteros', 'Pasiva', 'Nuevos efectos de Golpe Astuto (CD {dcDES}): <b>Aturdir</b> (cuesta 2d6): salvación de CON o en su próximo turno solo puede moverse, actuar o usar una Acción Adicional. <b>Noquear</b> (6d6): salvación de CON o queda Inconsciente 1 min (despierta al recibir daño; repite al final de cada turno). <b>Oscurecer</b> (3d6): salvación de DES o queda Cegado hasta el final de su próximo turno.', 'Golpe Astuto', 'CD {dcDES}'),
      f(15, 'Mente Escurridiza', 'Pasiva', 'Ganas competencia en salvaciones de <b>Sabiduría y Carisma</b>.', 'Salvaciones', 'SAB y CAR'),
      f(18, 'Escurridizo', 'Pasiva', 'Ningún ataque contra ti tiene Ventaja mientras no estés incapacitado.', 'Siempre activo', 'Sin Ventaja'),
      DON_EPICO,
      f(20, 'Golpe de Suerte', 'Gratis', 'Si fallas una prueba con d20, puedes convertir la tirada en un <b>20</b>. 1 vez por Descanso Corto.', '1/DC', '20 natural'),
    ],
    subclasses: [
      { id: 'ladron', name: 'Ladrón', features: [
        f(3, 'Manos Rápidas', 'BA', 'Con <b>Acción Astuta</b> también puedes hacer Juego de Manos, usar Herramientas de Ladrón o la acción <b>Utilizar</b> un objeto.', 'Cada turno', 'BA extra'),
        f(3, 'Trabajo de Segundo Piso', 'Pasiva', 'Ganas <b>velocidad de trepar</b> igual a tu velocidad, y usas <b>Destreza</b> para tus saltos.', 'Movimiento', 'Trepar'),
        f(9, 'Sigilo Supremo', 'Pasiva', 'Nuevo Golpe Astuto: <b>Ataque Sigiloso</b> (1d6): si estabas Invisible por Esconderte, no lo pierdes al atacar.', 'Golpe Astuto', 'Seguir oculto'),
        f(13, 'Usar Objeto Mágico', 'Pasiva', 'Puedes sintonizar <b>4 objetos</b>, usar pergaminos de cualquier lista y gastar menos cargas.', 'Objetos', '4 sintonías'),
        f(17, 'Reflejos de Ladrón', 'Pasiva', 'En el primer asalto de combate tomas <b>dos turnos</b>: uno con tu Iniciativa y otro con Iniciativa −10.', '1er asalto', '2 turnos'),
      ] },
      { id: 'embaucador', name: 'Embaucador Arcano', caster: 'third', castAbility: 'INT', spellList: 'mago', features: [
        { ...f(3, 'Mano de Mago Prestidigitadora', 'BA', 'Tu <i>Mano de Mago</i> es <b>Invisible</b>, la controlas con <b>Acción Adicional</b> y puede usar Herramientas de Ladrón o Juego de Manos a distancia.', '30 pies', 'Invisible · BA'), mergeInto: 'mano-mago' },
        f(9, 'Emboscada Mágica', 'Pasiva', 'Si estás <b>Invisible</b> por Esconderte al lanzar un conjuro, el objetivo tiene <b>Desventaja</b> en la salvación.', 'Oculto', 'Desventaja'),
        f(13, 'Embaucador Versátil', 'Pasiva', 'Al usar Tropiezo de Golpe Astuto, también puedes usarlo con tu Mano de Mago sobre otra criatura a 5 pies de ella.', 'Golpe Astuto', 'Doble'),
        f(17, 'Ladrón de Conjuros', '1R', 'Cuando una criatura te lanza un conjuro, salvación de su aptitud mágica (CD {spellDC}) o lo anulas y lo <b>aprendes</b> 8 horas.', '1/DL', 'Roba conjuro'),
      ] },
    ],
  },

  // ---------------------------------------------------------------- HECHICERO
  hechicero: {
    name: 'Hechicero', hitDie: 6, saves: ['CON', 'CAR'], caster: 'full', castAbility: 'CAR', list: 'hechicero',
    armor: 'Ninguna', art: 'hechicero con magia salvaje brotando de las manos',
    features: [
      f(1, 'Hechicería Innata', 'BA', 'Durante 1 min: tu CD de conjuro sube <b>+1</b> y tienes <b>Ventaja</b> en ataques de conjuro. 2 usos por Descanso Largo.', '2/DL', 'CD +1'),
      f(2, 'Fuente de Magia', 'BA', 'Tienes <b>{level} puntos de hechicería</b>. Puedes convertirlos en espacios de conjuro o al revés.', '{level} puntos/DL', 'Convertir'),
      f(2, 'Metamagia', 'Puntos', 'Conoces <b>{metamagic} opciones</b>, por ejemplo <b>Conjuro Rápido</b> (2 pts: lanzar como BA) o <b>Conjuro Sutil</b> (1 pt: sin componentes V/S).', '{metamagic} opciones', 'Puntos'),
      f(5, 'Restauración Hechicera', 'DC', 'Al terminar un Descanso Corto recuperas <b>{halfLevel} puntos</b> de hechicería. 1 vez por DL.', '1/DL', '+{halfLevel} pts'),
      f(7, 'Hechicería Encarnada', 'Pasiva', 'Puedes activar Hechicería Innata gastando 2 puntos; mientras esté activa, puedes usar <b>2 Metamagias</b> por conjuro.', 'Hechicería Innata', '2 Metamagias'),
      DON_EPICO,
      f(20, 'Apoteosis Arcana', 'Pasiva', 'Con Hechicería Innata activa, puedes usar una Metamagia por turno <b>sin gastar puntos</b>.', 'Nivel 20', 'Metamagia gratis'),
    ],
    subclasses: [
      { id: 'draconica', name: 'Hechicería Dracónica', features: [
        f(3, 'Resiliencia Dracónica', 'Pasiva', 'Tus PG máximos aumentan en <b>{level}</b> (ya incluido), y sin armadura tu CA es <b>10 + DES + CAR</b>.', 'Escamas', '+{level} PG'),
        f(3, 'Conjuros Dracónicos', 'Pasiva', 'Siempre tienes preparados conjuros de tu linaje (por ejemplo <i>Hechizar Persona</i>, <i>Miedo</i>, <i>Volar</i>).', 'Conjuros', 'Extra'),
        f(6, 'Afinidad Elemental', 'Pasiva', 'Elige un tipo de daño: ganas <b>Resistencia</b> a él y sumas <b>CAR</b> al daño de tus conjuros de ese tipo.', 'Tipo elegido', '+CAR daño'),
        f(14, 'Alas de Dragón', 'BA', 'Ganas <b>velocidad de vuelo de 60 pies</b> durante 1 hora. 1/DL (o 3 puntos de hechicería).', '1 hora', 'Vuelo 60'),
        f(18, 'Compañero Dragón', 'Pasiva', 'Puedes lanzar <i>Invocar Dragón</i> sin componente material, 1 vez gratis por DL, y no requiere Concentración.', '1/DL', 'Dragón'),
      ] },
    ],
  },

  // ---------------------------------------------------------------- BRUJO
  brujo: {
    name: 'Brujo', hitDie: 8, saves: ['SAB', 'CAR'], caster: 'pact', castAbility: 'CAR', list: 'brujo',
    armor: 'Ligera', art: 'brujo con capa sombría y ojos que brillan con poder de otro plano',
    features: [
      f(1, 'Magia de Pacto', 'Pasiva', 'Tus espacios (<b>{pactSlots}</b>) siempre son del mismo nivel y se recuperan con un <b>Descanso Corto</b>.', 'Descanso corto', '{pactSlots}'),
      f(1, 'Invocaciones Sobrenaturales', 'Pasiva', 'Conoces <b>{invocations} invocaciones</b>, como <b>Explosión Agónica</b> (suma CAR al Estallido) o <b>Pacto del Tomo</b>.', '{invocations} invocaciones', 'Personaliza'),
      f(2, 'Astucia Mágica', '1 min', 'Recuperas espacios de Magia de Pacto hasta la <b>mitad de tu máximo</b> (redondeo arriba). 1 vez por DL.', '1/DL', 'Recuperar'),
      f(9, 'Contactar al Patrón', 'Pasiva', 'Siempre tienes preparado <i>Contactar Otro Plano</i> y puedes lanzarlo gratis 1/DL contactando a tu patrón (éxito automático).', '1/DL', 'Patrón'),
      f(11, 'Arcano Místico', 'Pasiva', 'Eliges conjuros de Brujo de nivel <b>{arcanum}</b> y lanzas cada uno <b>1 vez por DL</b> sin espacio.', '1 c/u por DL', 'Nivel {arcanum}'),
      DON_EPICO,
      f(20, 'Maestro Sobrenatural', 'Pasiva', 'Al usar Astucia Mágica recuperas <b>todos</b> tus espacios de Magia de Pacto.', 'Nivel 20', 'Todos'),
    ],
    subclasses: [
      { id: 'infernal', name: 'Patrón Infernal', features: [
        f(3, 'Bendición del Oscuro', 'Pasiva', 'Cuando reduces a un enemigo a 0 PG ganas <b>{CARn} + {level}</b> PG temporales.', 'Al derribar', 'PG temp'),
        f(3, 'Conjuros Infernales', 'Pasiva', 'Siempre tienes preparados conjuros como <i>Manos Ardientes</i>, <i>Orden Imperiosa</i>, <i>Sugestión</i> y <i>Bola de Fuego</i>.', 'Conjuros', 'Extra'),
        f(6, 'Suerte del Oscuro', 'Gratis', 'Al hacer una prueba o salvación, suma <b>1d10</b>. Usos = mod. CAR por DL.', 'CAR usos/DL', '+1d10'),
        f(10, 'Resiliencia Infernal', 'Pasiva', 'Tras un descanso, eliges un tipo de daño (no Fuerza): tienes <b>Resistencia</b> a él.', 'Tras descanso', 'Resistencia'),
        f(14, 'Lanzar al Infierno', '1/Turno', 'Al impactar, el objetivo hace salvación de CAR <b>CD {spellDC}</b> o viaja al infierno: <b>8d10 psíquico</b>. 1/DL.', '1/DL', '8d10'),
      ] },
    ],
  },

  // ---------------------------------------------------------------- MAGO
  mago: {
    name: 'Mago', hitDie: 6, saves: ['INT', 'SAB'], caster: 'full', castAbility: 'INT', list: 'mago',
    armor: 'Ninguna', art: 'mago con túnica estrellada y grimorio abierto, torre arcana',
    features: [
      f(1, 'Adepto de Rituales', 'Ritual', 'Puedes lanzar como <b>Ritual</b> cualquier conjuro con esa etiqueta de tu libro, sin tenerlo preparado.', 'Libro de conjuros', 'Ritual'),
      f(1, 'Recuperación Arcana', 'DC', 'Al terminar un Descanso Corto recuperas espacios cuya suma de niveles sea <b>{halfLevelUp}</b> o menos (ninguno de nivel 6+).', '1/DL', '{halfLevelUp} niveles'),
      f(2, 'Erudito', 'Pasiva', 'Elige Arcanos, Historia, Investigación, Medicina, Naturaleza o Religión: ganas <b>Pericia</b> en ella.', 'Habilidades', 'Pericia'),
      f(5, 'Memorizar Conjuro', 'DC', 'Al terminar un Descanso Corto puedes cambiar un conjuro preparado por otro de tu libro.', 'Descanso corto', 'Cambiar'),
      f(18, 'Maestría en Conjuros', 'Pasiva', 'Eliges un conjuro de nivel 1 y otro de nivel 2: los lanzas a su nivel más bajo <b>sin gastar espacio</b>.', 'Nv 1 y 2', 'A voluntad'),
      DON_EPICO,
      f(20, 'Conjuros Distintivos', 'Pasiva', 'Eliges dos conjuros de nivel 3: siempre preparados, y lanzas cada uno <b>1 vez gratis</b> por Descanso Corto.', '1/DC c/u', 'Nivel 3'),
    ],
    subclasses: [
      { id: 'evocador', name: 'Evocador', features: [
        f(3, 'Sabio de la Evocación', 'Pasiva', 'Añades a tu libro <b>2 conjuros de Evocación</b> gratis, y uno más gratis cada vez que ganas un nuevo nivel de espacio.', 'Libro', 'Gratis'),
        f(3, 'Truco Potente', 'Pasiva', 'Cuando una criatura supera la salvación de tu truco de daño o tu ataque con un truco falla, igualmente recibe <b>la mitad del daño</b> (sin efectos extra).', 'Trucos', 'Mitad siempre'),
        f(6, 'Esculpir Conjuros', 'Pasiva', 'Al lanzar un conjuro de Evocación, eliges criaturas que <b>superan automáticamente</b> la salvación y no reciben daño.', 'Evocación', 'Protege aliados'),
        f(10, 'Evocación Potenciada', 'Pasiva', 'Sumas tu <b>INT</b> a una tirada de daño de tus conjuros de Evocación de Mago.', 'Evocación', '+INT daño'),
        f(14, 'Sobrecarga', 'Pasiva', 'Al lanzar un conjuro de nivel 1–5 que haga daño, haces el <b>daño máximo</b>. Repetirlo antes de un DL te causa daño necrótico.', '1/DL', 'Daño máximo'),
      ] },
    ],
  },
};

// Subclases del Manual del Jugador 2024 (además de la del SRD)
Object.entries(EXTRA_SUBCLASSES).forEach(([id, list]) => { CLASSES[id].subclasses.push(...list); });

// Habilidades que cada clase puede elegir en nivel 1 (PHB 2024): n = cuántas
const TODAS = ['Acrobacias', 'Atletismo', 'Arcanos', 'Engaño', 'Historia', 'Perspicacia', 'Intimidación', 'Investigación', 'Medicina', 'Naturaleza', 'Percepción', 'Interpretación', 'Persuasión', 'Religión', 'Juego de Manos', 'Sigilo', 'Supervivencia', 'Trato con Animales'];
export const CLASS_SKILLS = {
  barbaro: { n: 2, list: ['Trato con Animales', 'Atletismo', 'Intimidación', 'Naturaleza', 'Percepción', 'Supervivencia'] },
  bardo: { n: 3, list: TODAS },
  clerigo: { n: 2, list: ['Historia', 'Perspicacia', 'Medicina', 'Persuasión', 'Religión'] },
  druida: { n: 2, list: ['Arcanos', 'Trato con Animales', 'Perspicacia', 'Medicina', 'Naturaleza', 'Percepción', 'Religión', 'Supervivencia'] },
  guerrero: { n: 2, list: ['Acrobacias', 'Trato con Animales', 'Atletismo', 'Historia', 'Perspicacia', 'Intimidación', 'Persuasión', 'Percepción', 'Supervivencia'] },
  monje: { n: 2, list: ['Acrobacias', 'Atletismo', 'Historia', 'Perspicacia', 'Religión', 'Sigilo'] },
  paladin: { n: 2, list: ['Atletismo', 'Perspicacia', 'Intimidación', 'Medicina', 'Persuasión', 'Religión'] },
  explorador: { n: 3, list: ['Trato con Animales', 'Atletismo', 'Perspicacia', 'Investigación', 'Naturaleza', 'Percepción', 'Sigilo', 'Supervivencia'] },
  picaro: { n: 4, list: ['Acrobacias', 'Atletismo', 'Engaño', 'Perspicacia', 'Intimidación', 'Investigación', 'Percepción', 'Interpretación', 'Persuasión', 'Juego de Manos', 'Sigilo'] },
  hechicero: { n: 2, list: ['Arcanos', 'Engaño', 'Perspicacia', 'Intimidación', 'Persuasión', 'Religión'] },
  brujo: { n: 2, list: ['Arcanos', 'Engaño', 'Historia', 'Intimidación', 'Investigación', 'Naturaleza', 'Religión'] },
  mago: { n: 2, list: ['Arcanos', 'Historia', 'Perspicacia', 'Investigación', 'Medicina', 'Naturaleza', 'Religión'] },
};

// Cuántos trucos conoce y cuántos conjuros prepara cada clase por nivel (PHB 2024, índice = nivel − 1)
const PREP_FULL = [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22];
const PREP_HALF = [2, 3, 4, 5, 6, 6, 7, 7, 9, 9, 10, 10, 11, 11, 12, 12, 14, 14, 15, 15];
const PREP_THIRD = [0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13];
const tramos = (l, a, b, c) => (l >= 10 ? c : l >= 4 ? b : a);
export const SPELLS_KNOWN = {
  bardo: (l) => ({ trucos: tramos(l, 2, 3, 4), preparados: PREP_FULL[l - 1] }),
  clerigo: (l) => ({ trucos: tramos(l, 3, 4, 5), preparados: PREP_FULL[l - 1] }),
  druida: (l) => ({ trucos: tramos(l, 2, 3, 4), preparados: PREP_FULL[l - 1] }),
  hechicero: (l) => ({ trucos: tramos(l, 4, 5, 6), preparados: [2, 4, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 17, 18, 18, 19, 20, 21, 22][l - 1] }),
  brujo: (l) => ({ trucos: tramos(l, 2, 3, 4), preparados: [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15][l - 1] }),
  mago: (l) => ({ trucos: tramos(l, 3, 4, 5), preparados: [4, 5, 6, 7, 9, 10, 11, 12, 14, 15, 16, 16, 17, 18, 19, 21, 22, 23, 24, 25][l - 1] }),
  paladin: (l) => ({ trucos: 0, preparados: PREP_HALF[l - 1] }),
  explorador: (l) => ({ trucos: 0, preparados: PREP_HALF[l - 1] }),
  // Subclases lanzadoras (Caballero Arcano, Embaucador Arcano)
  tercio: (l) => ({ trucos: l >= 10 ? 3 : l >= 3 ? 2 : 0, preparados: PREP_THIRD[l - 1] }),
};
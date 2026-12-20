// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\dndSubclases.js
// Subclases del Manual del Jugador 2024 que no están en el SRD 5.2.
// Textos resumidos con palabras propias para caber en una carta; revisa el manual para el detalle.
// Se agregan a cada clase en dndClases.js (junto a la subclase del SRD).

const f = (level, name, cost, desc, left, right) => ({ level, name, cost, desc, left, right });

export const EXTRA_SUBCLASSES = {
  // ------------------------------------------------------------ BÁRBARO
  barbaro: [
    { id: 'corazon-salvaje', name: 'Senda del Corazón Salvaje', features: [
      f(3, 'Hablante Animal', 'Ritual', 'Puedes lanzar <i>Sentido de Bestia</i> y <i>Hablar con los Animales</i> solo como rituales.', 'Rituales', 'Animales'),
      f(3, 'Furia de lo Salvaje', 'Pasiva', 'Al entrar en Furia eliges: <b>Oso</b> (Resistencia a casi todo el daño), <b>Águila</b> (Correr y Destrabarse como BA) o <b>Lobo</b> (aliados con Ventaja contra enemigos a 5 pies de ti).', 'Al entrar en Furia', 'Oso/Águila/Lobo'),
      f(6, 'Aspecto de lo Salvaje', 'Pasiva', 'Eliges tras un DL: <b>Búho</b> (Visión en la oscuridad 60), <b>Pantera</b> (velocidad de trepar) o <b>Salmón</b> (velocidad de nadar).', 'Tras un DL', 'Aspecto'),
      f(10, 'Hablante de la Naturaleza', 'Ritual', 'Puedes lanzar <i>Comunión con la Naturaleza</i> como ritual.', 'Ritual', 'Comunión'),
      f(14, 'Poder de lo Salvaje', 'Pasiva', 'Al entrar en Furia: <b>Halcón</b> (vuelo sin armadura), <b>León</b> (enemigos a 5 pies tienen Desventaja contra otros) o <b>Carnero</b> (derribas a Grandes o menores al impactar).', 'Al entrar en Furia', 'Poder'),
    ] },
    { id: 'arbol-del-mundo', name: 'Senda del Árbol del Mundo', features: [
      f(3, 'Vitalidad del Árbol', 'Pasiva', 'Al entrar en Furia ganas <b>{level} PG temporales</b>. Al inicio de cada turno en Furia, un aliado a 10 pies gana <b>{rageDmg}d6</b> PG temporales.', 'En Furia', 'PG temp'),
      f(6, 'Ramas del Árbol', '1R', 'En Furia, una criatura a 30 pies hace salvación de FUE <b>CD {dcFUE}</b> o la teletransportas a 5 pies de ti y su velocidad queda en 0.', 'Reacción', 'CD {dcFUE}'),
      f(10, 'Raíces Golpeadoras', 'Pasiva', 'Tu alcance aumenta <b>10 pies</b> con armas Pesadas o Versátiles, y al impactar puedes aplicar Empujar o Derribar además de su maestría.', 'Armas pesadas', '+10 pies'),
      f(14, 'Viajar por el Árbol', 'BA', 'Al entrar en Furia y como BA en Furia, te teletransportas <b>60 pies</b>. Una vez por Furia, hasta <b>150 pies</b> llevando a 6 aliados.', 'En Furia', 'Teletransporte'),
    ] },
    { id: 'fanatico', name: 'Senda del Fanático', features: [
      f(3, 'Furia Divina', '1/Turno', 'En Furia, la primera criatura que impactes cada turno recibe <b>1d6 + {halfLevel}</b> de daño necrótico o radiante.', 'En Furia', '+1d6+{halfLevel}'),
      f(3, 'Guerrero de los Dioses', 'BA', 'Tienes una reserva de <b>{zealotDice} d12</b> para curarte: gasta los que quieras y recupera esa suma.', '{zealotDice}d12/DL', 'Curación'),
      f(6, 'Concentración Fanática', 'Gratis', 'Una vez por Furia, si fallas una salvación, la repites con <b>+{rageDmg}</b>.', '1/Furia', 'Repetir'),
      f(10, 'Presencia Fervorosa', 'BA', 'Hasta 10 criaturas a 60 pies tienen <b>Ventaja</b> en ataques y salvaciones hasta tu próximo turno. 1/DL o gasta una Furia.', '1/DL', 'Ventaja'),
      f(14, 'Furia de los Dioses', 'Gratis', 'Al entrar en Furia, durante 1 min: vuelo, Resistencia a necrótico, psíquico y radiante, y puedes evitar que un aliado caiga a 0 PG gastando Furia. 1/DL.', '1/DL', 'Forma divina'),
    ] },
  ],

  // ------------------------------------------------------------ BARDO
  bardo: [
    { id: 'danza', name: 'Colegio de la Danza', features: [
      f(3, 'Juego de Pies Deslumbrante', 'Pasiva', 'Sin armadura ni escudo: CA <b>10 + DES + CAR</b>, Ventaja en Interpretación al bailar, y tus golpes sin armas usan DES y hacen <b>{bardicDie} + DES</b> (con BA al gastar Inspiración).', 'Sin armadura', 'Danza'),
      f(6, 'Movimiento Inspirador', '1R', 'Cuando un enemigo termina su turno a 5 pies, gasta Inspiración: te mueves la mitad de tu velocidad y un aliado a 30 pies también.', 'Reacción', 'Moverse'),
      f(6, 'Pasos en Tándem', 'Gratis', 'Al tirar Iniciativa, gasta Inspiración: tira el dado y súmalo a tu Iniciativa y a la de aliados a 30 pies.', 'Iniciativa', '+{bardicDie}'),
      f(14, 'Evasión Contagiosa', 'Pasiva', 'Tienes <b>Evasión</b> y la compartes con criaturas a 5 pies que hagan la misma salvación.', 'Salv. DES', 'Evasión'),
    ] },
    { id: 'glamur', name: 'Colegio del Glamur', features: [
      f(3, 'Magia Seductora', 'Pasiva', 'Siempre preparas <i>Hechizar Persona</i> e <i>Imagen Múltiple</i>. Tras lanzar un conjuro de encantamiento o ilusión, una criatura a 60 pies: SAB <b>CD {spellDC}</b> o queda Hechizada o Asustada 1 min.', '1/DL o Inspiración', 'CD {spellDC}'),
      f(3, 'Manto de Inspiración', 'BA', 'Gasta Inspiración: hasta <b>{CARn}</b> criaturas a 60 pies ganan <b>2 × {bardicDie}</b> PG temporales y pueden moverse sin provocar.', 'Inspiración', 'PG temp'),
      f(6, 'Manto de Majestad', 'BA', 'Durante 1 min puedes lanzar <i>Orden Imperiosa</i> como BA cada turno sin espacio. 1/DL o espacio de nivel 3.', '1/DL', 'Orden'),
      f(14, 'Majestad Inquebrantable', 'BA', 'Durante 1 min, quien te ataque hace salvación de CAR <b>CD {spellDC}</b> o elige otro objetivo. 1/DC.', '1/DC', 'Protección'),
    ] },
    { id: 'valor', name: 'Colegio del Valor', features: [
      f(3, 'Inspiración de Combate', 'Pasiva', 'Quien tenga tu Inspiración puede sumarla a una <b>tirada de daño</b> o a su <b>CA</b> contra un ataque.', 'Inspiración', 'Daño o CA'),
      f(3, 'Entrenamiento Marcial', 'Pasiva', 'Competencia con armas marciales, armadura media y escudos; puedes usar un arma como foco.', 'Competencias', 'Marcial'),
      f(6, 'Ataque Extra', '1A', 'Atacas <b>dos veces</b> con la acción de Atacar; puedes cambiar uno de los ataques por un truco.', 'Acción de Atacar', '2 ataques'),
      f(14, 'Magia de Batalla', 'BA', 'Tras lanzar un conjuro con una acción, haces un ataque con arma como BA.', 'Tras un conjuro', 'Ataque'),
    ] },
  ],

  // ------------------------------------------------------------ CLÉRIGO
  clerigo: [
    { id: 'luz', name: 'Dominio de la Luz', features: [
      f(3, 'Resplandor del Alba', 'Canalizar', 'Disipas la oscuridad mágica a 30 pies y los enemigos hacen salvación de CON <b>CD {spellDC}</b>: <b>2d10 + {level}</b> radiante (mitad si superan).', 'Canalizar Div.', '2d10+{level}'),
      f(3, 'Destello Protector', '1R', 'Cuando una criatura a 30 pies ataca, le impones <b>Desventaja</b>. Usos = mod. SAB por DL.', 'SAB usos/DL', 'Desventaja'),
      f(6, 'Destello Mejorado', 'Pasiva', 'Recuperas Destello Protector en Descanso Corto, y el objetivo protegido gana <b>2d6 + SAB</b> PG temporales.', 'Destello', 'PG temp'),
      f(17, 'Corona de Luz', 'BA', 'Durante 1 min emites luz solar; los enemigos tienen Desventaja en salvaciones contra tus conjuros de fuego o radiante. Usos = SAB por DL.', '1 min', 'Desventaja'),
    ] },
    { id: 'engano', name: 'Dominio del Engaño', features: [
      f(3, 'Bendición del Embaucador', '1A', 'Una criatura tiene Ventaja en Sigilo hasta tu próximo Descanso Largo.', 'Hasta DL', 'Sigilo'),
      f(3, 'Invocar Duplicidad', 'Canalizar', 'Creas un duplicado ilusorio por 1 min; puedes lanzar conjuros desde su espacio y tienes Ventaja contra criaturas a 5 pies de él.', 'Canalizar Div.', 'Duplicado'),
      f(6, 'Transposición del Embaucador', 'BA', 'Al mover el duplicado, puedes intercambiar posición con él.', 'Duplicado', 'Intercambio'),
      f(17, 'Duplicidad Mejorada', 'Pasiva', 'Tus aliados también tienen Ventaja contra criaturas junto al duplicado, y al terminar curas a un aliado.', 'Duplicado', 'Aliados'),
    ] },
    { id: 'guerra', name: 'Dominio de la Guerra', features: [
      f(3, 'Golpe Guiado', 'Canalizar', 'Cuando tú o un aliado a 30 pies falla un ataque, sumas <b>+10</b> a la tirada.', 'Canalizar Div.', '+10'),
      f(3, 'Sacerdote de Guerra', 'BA', 'Haces un ataque con arma o golpe sin armas como BA. Usos = mod. SAB por Descanso Corto.', 'SAB usos/DC', 'Ataque'),
      f(6, 'Bendición del Dios de la Guerra', 'Canalizar', 'Lanzas <i>Escudo de Fe</i> o <i>Arma Espiritual</i> sin espacio y sin Concentración (1 min).', 'Canalizar Div.', 'Conjuro gratis'),
      f(17, 'Avatar de Batalla', 'Pasiva', 'Tienes <b>Resistencia</b> al daño contundente, cortante y perforante.', 'Siempre activo', 'Resistencia'),
    ] },
  ],

  // ------------------------------------------------------------ DRUIDA
  druida: [
    { id: 'luna', name: 'Círculo de la Luna', features: [
      f(3, 'Formas del Círculo', 'Pasiva', 'Tu Forma Salvaje puede ser de VD <b>{moonCR}</b>; en ella tu CA es como mínimo <b>13 + SAB</b> y ganas <b>{moonTemp}</b> PG temporales.', 'Forma Salvaje', 'VD {moonCR}'),
      f(6, 'Formas del Círculo Mejoradas', 'Pasiva', 'En Forma Salvaje tus ataques pueden hacer daño radiante y sumas SAB a tus salvaciones de CON.', 'Forma Salvaje', '+SAB CON'),
      f(10, 'Paso Lunar', 'BA', 'Te teletransportas <b>30 pies</b> y tienes Ventaja en tu siguiente ataque. Usos = SAB por DL.', 'SAB usos/DL', '30 pies'),
      f(14, 'Forma Lunar', 'Pasiva', 'Una vez por turno en Forma Salvaje haces <b>+2d10</b> radiante; Paso Lunar puede llevar a un aliado.', 'Forma Salvaje', '+2d10'),
    ] },
    { id: 'mar', name: 'Círculo del Mar', features: [
      f(3, 'Ira del Mar', 'BA', 'Gasta Forma Salvaje: aura de 5 pies durante 10 min. Como BA, una criatura en ella hace CON <b>CD {spellDC}</b> o recibe <b>{SABn}d6</b> de frío y es empujada 15 pies.', 'Forma Salvaje', '{SABn}d6'),
      f(6, 'Afinidad Acuática', 'Pasiva', 'El aura de Ira del Mar llega a <b>10 pies</b> y ganas velocidad de nadar.', 'Aura', '10 pies'),
      f(10, 'Nacido de la Tormenta', 'Pasiva', 'Con Ira del Mar activa: velocidad de vuelo y Resistencia a frío, rayo y trueno.', 'Ira del Mar', 'Vuelo'),
      f(14, 'Don Oceánico', 'Pasiva', 'Puedes poner el aura de Ira del Mar en un aliado, o en ambos gastando dos usos.', 'Ira del Mar', 'Aliado'),
    ] },
    { id: 'estrellas', name: 'Círculo de las Estrellas', features: [
      f(3, 'Mapa Estelar', 'Pasiva', 'Siempre preparas <i>Orientación</i> y <i>Rayo Guía</i>; lanzas Rayo Guía gratis <b>SAB veces</b> por DL.', 'SAB usos/DL', 'Rayo Guía'),
      f(3, 'Forma Estelar', 'BA', 'Gasta Forma Salvaje (10 min): <b>Arquero</b> (BA: 1d8 + SAB radiante), <b>Cáliz</b> (curas 1d8 + SAB extra) o <b>Dragón</b> (mínimo 10 en INT/SAB y Concentración).', 'Forma Salvaje', 'Constelación'),
      f(6, 'Augurio Cósmico', '1R', 'Tras un DL tiras un d6: par = sumas 1d6 a una tirada de un aliado; impar = restas 1d6 a un enemigo. Usos = SAB por DL.', 'SAB usos/DL', '±1d6'),
      f(10, 'Constelaciones Titilantes', 'Pasiva', 'Los dados de Forma Estelar pasan a <b>2d8</b>, el Dragón da vuelo y puedes cambiar de constelación cada turno.', 'Forma Estelar', '2d8'),
      f(14, 'Lleno de Estrellas', 'Pasiva', 'En Forma Estelar tienes <b>Resistencia</b> a daño contundente, cortante y perforante.', 'Forma Estelar', 'Resistencia'),
    ] },
  ],

  // ------------------------------------------------------------ GUERRERO
  guerrero: [
    { id: 'maestro-batalla', name: 'Maestro de Batalla', features: [
      f(3, 'Superioridad en Combate', 'Gratis', 'Tienes <b>{supDice} dados de superioridad ({supDie})</b> y conoces maniobras (cada una es una carta aparte; elígelas en «Elige lo que dan tus rasgos»). Recuperas los dados en Descanso Corto o Largo. CD de maniobra <b>{dcMarcial}</b>.', '{supDice}/DC', '{supDie}'),
      f(3, 'Estudiante de la Guerra', 'Pasiva', 'Competencia con una herramienta de artesano y una habilidad de guerrero.', 'Competencias', '+1'),
      f(7, 'Conoce a tu Enemigo', 'BA', 'Estudias a una criatura a 30 pies: conoces sus inmunidades, resistencias y vulnerabilidades. 1/DL o un dado de superioridad.', '1/DL', 'Información'),
      f(15, 'Implacable', 'Pasiva', 'Una vez por turno, al usar una maniobra puedes tirar <b>1d8</b> en vez de gastar un dado de superioridad.', '1/turno', 'Maniobra gratis'),
    ] },
    { id: 'caballero-arcano', name: 'Caballero Arcano', caster: 'third', castAbility: 'INT', spellList: 'mago', features: [
      f(3, 'Vínculo con el Arma', 'BA', 'Vinculas hasta dos armas: no pueden quitártelas y puedes invocarlas a tu mano como BA.', 'Ritual 1 h', 'Invocar arma'),
      f(7, 'Magia de Guerra', '1A', 'Puedes cambiar uno de tus ataques de la acción de Atacar por un <b>truco</b>.', 'Acción de Atacar', 'Truco + ataque'),
      f(10, 'Golpe Sobrenatural', 'Pasiva', 'Al impactar con un arma, el objetivo tiene <b>Desventaja</b> en su siguiente salvación contra tu conjuro (CD {spellDC}).', 'Al impactar', 'Desventaja'),
      f(15, 'Carga Arcana', 'Gratis', 'Al usar Oleada de Acción puedes <b>teletransportarte 30 pies</b>.', 'Oleada', '30 pies'),
      f(18, 'Magia de Guerra Mejorada', '1A', 'Puedes cambiar dos ataques por un conjuro de <b>nivel 1 o 2</b>.', 'Acción de Atacar', 'Conjuro'),
    ] },
    { id: 'guerrero-psionico', name: 'Guerrero Psiónico', features: [
      f(3, 'Poder Psiónico', 'Gratis', 'Tienes <b>{psiDice} dados de energía psiónica ({psiDie})</b>; recuperas uno en Descanso Corto.', '{psiDice}/DL', '{psiDie}'),
      f(3, 'Campo Protector', '1R', 'Gasta un dado: reduces el daño que recibe una criatura a 30 pies en <b>{psiDie} + INT</b>.', 'Reacción', 'Reduce daño'),
      f(3, 'Golpe Psiónico', '1/Turno', 'Tras impactar, gasta un dado: <b>+{psiDie} + INT</b> de daño de fuerza.', '1/turno', '+{psiDie}'),
      f(3, 'Movimiento Telequinético', '1A', 'Mueves un objeto o criatura voluntaria hasta 30 pies. 1/DC o un dado.', '1/DC', '30 pies'),
      f(7, 'Adepto Telequinético', 'BA', '<b>Salto Psiónico</b> (Acción Adicional, 1/DC o gasta un dado): hasta el final del turno tienes vuelo igual al doble de tu velocidad. <b>Empuje Telequinético</b>: cuando dañas con Golpe Psiónico, el objetivo hace salvación de FUE o cae Derribado o lo empujas 10 pies.', 'Dado', 'Salto/Empuje'),
      f(10, 'Mente Protegida', 'Pasiva', 'Resistencia al daño psíquico; gasta un dado para terminar Hechizado o Asustado.', 'Siempre activo', 'Resistencia'),
      f(15, 'Baluarte de Fuerza', 'BA', 'Hasta {INTn} criaturas a 30 pies tienen cobertura media 1 min. 1/DL o un dado.', '1/DL', 'Cobertura'),
      f(18, 'Maestro Telequinético', 'Pasiva', 'Siempre preparas <i>Telequinesis</i> (1/DL gratis) y, mientras te concentras en ella, atacas como BA.', '1/DL', 'Telequinesis'),
    ] },
  ],

  // ------------------------------------------------------------ MONJE
  monje: [
    { id: 'misericordia', name: 'Guerrero de la Misericordia', features: [
      f(3, 'Mano de Daño', '1 punto', 'Una vez por turno, al impactar con un golpe sin armas: <b>+{martialDie} + SAB</b> necrótico.', '1/turno', 'Necrótico'),
      f(3, 'Mano de Curación', '1 punto', 'Como acción (o en vez de un golpe de Ráfaga) curas <b>{martialDie} + SAB</b> PG a una criatura que toques.', 'Acción', 'Curación'),
      f(3, 'Utensilios de Misericordia', 'Pasiva', 'Competencia en Perspicacia, Medicina y útiles de herborista.', 'Competencias', '+3'),
      f(6, 'Toque del Médico', 'Pasiva', 'Mano de Curación también termina una condición; Mano de Daño deja <b>Envenenado</b>.', 'Manos', 'Mejora'),
      f(11, 'Ráfaga de Curación y Daño', 'Pasiva', 'En Ráfaga de Golpes puedes cambiar golpes por Mano de Curación sin gastar puntos, y usar Mano de Daño en cada uno.', 'Ráfaga', 'Sin coste'),
      f(17, 'Mano de la Misericordia Suprema', '5 puntos', 'Devuelves la vida a una criatura muerta hace menos de 24 h con <b>4d10 + SAB</b> PG. 1/DL.', '1/DL', 'Resucitar'),
    ] },
    { id: 'sombra', name: 'Guerrero de la Sombra', features: [
      f(3, 'Artes Sombrías', '1 punto', 'Lanzas <i>Oscuridad</i> y ves a través de ella; ganas Visión en la oscuridad 60 y conoces <i>Ilusión Menor</i>.', '1 punto', 'Oscuridad'),
      f(6, 'Paso Sombrío', 'BA', 'Estando en luz tenue u oscuridad, te teletransportas <b>60 pies</b> a otra zona oscura y tienes Ventaja en tu siguiente ataque cuerpo a cuerpo.', 'En sombras', '60 pies'),
      f(11, 'Paso Sombrío Mejorado', '1 punto', 'Puedes usar Paso Sombrío sin la restricción de luz y hacer un golpe sin armas al llegar.', '1 punto', 'Ataque'),
      f(17, 'Manto de Sombras', '3 puntos', 'Durante 1 min eres <b>Invisible</b> en luz tenue u oscuridad.', '1 min', 'Invisible'),
    ] },
    { id: 'elementos', name: 'Guerrero de los Elementos', features: [
      f(3, 'Sintonía Elemental', '1 punto', 'Durante 10 min: alcance +10 pies con golpes sin armas, daño de ácido, frío, fuego, rayo o trueno, y puedes empujar o atraer 10 pies (FUE CD {dcSAB}).', '10 min', '+10 alcance'),
      f(3, 'Manipular Elementos', 'Pasiva', 'Conoces el truco <i>Elementalismo</i>.', 'Truco', 'Elementos'),
      f(6, 'Estallido Elemental', '2 puntos', 'Esfera de 20 pies a 120 pies: salvación de DES <b>CD {dcSAB}</b>, <b>3 × {martialDie}</b> del tipo que elijas.', 'Acción', '3{martialDie}'),
      f(11, 'Zancada Elemental', 'Pasiva', 'Con Sintonía activa tienes velocidad de vuelo y de nadar.', 'Sintonía', 'Vuelo'),
      f(17, 'Epítome Elemental', 'Pasiva', 'Con Sintonía: Resistencia a un tipo elemental, dañas al pasar junto a enemigos y tus golpes suman <b>+{martialDie}</b>.', 'Sintonía', 'Epítome'),
    ] },
  ],

  // ------------------------------------------------------------ PALADÍN
  paladin: [
    { id: 'gloria', name: 'Juramento de Gloria', features: [
      f(3, 'Golpe Inspirador', 'Canalizar', 'Tras Golpe Divino, repartes <b>2d8 + {level}</b> PG temporales entre criaturas a 30 pies.', 'Canalizar Div.', 'PG temp'),
      f(3, 'Atleta Sin Par', 'Canalizar', 'Durante 1 h: Ventaja en Atletismo y Acrobacias y saltas 10 pies más.', 'Canalizar Div.', '1 hora'),
      f(7, 'Aura de Presteza', 'Pasiva', 'Tu velocidad aumenta 10 pies; los aliados que empiezan o entran en tu aura ganan +10 pies ese turno.', 'Aura', '+10 pies'),
      f(15, 'Defensa Gloriosa', '1R', 'Cuando te atacan a ti o a un aliado a 10 pies, sumas <b>+{CARn}</b> a su CA; si falla, atacas al atacante. Usos = CAR por DL.', 'CAR usos/DL', '+{CARn} CA'),
      f(20, 'Leyenda Viviente', 'BA', 'Durante 10 min: Ventaja en pruebas de Carisma; una vez por turno, si fallas un ataque con arma puedes hacer que impacte; y si fallas una salvación, puedes usar tu reacción para repetirla. 1/DL (o gasta un espacio de nivel 5).', '1/DL', 'Leyenda'),
    ] },
    { id: 'antiguos', name: 'Juramento de los Antiguos', features: [
      f(3, 'Ira de la Naturaleza', 'Canalizar', 'Enredaderas: criaturas a 15 pies hacen FUE <b>CD {spellDC}</b> o quedan <b>Apresadas</b> 1 min.', 'Canalizar Div.', 'Apresado'),
      f(7, 'Aura de Protección Antigua', 'Pasiva', 'Tú y tus aliados en el aura tienen <b>Resistencia</b> a daño necrótico, psíquico y radiante.', 'Aura', 'Resistencia'),
      f(15, 'Centinela Imperecedero', 'Pasiva', 'Si bajas a 0 PG sin morir, quedas a <b>1 PG</b> (1/DL). No envejeces.', '1/DL', 'Quedar a 1'),
      f(20, 'Campeón Ancestral', 'BA', 'Durante 1 min: recuperas 10 PG por turno, lanzas conjuros como BA y los enemigos a 10 pies tienen Desventaja contra tus conjuros. 1/DL.', '1/DL', 'Campeón'),
    ] },
    { id: 'venganza', name: 'Juramento de Venganza', features: [
      f(3, 'Voto de Enemistad', 'Canalizar', 'Al hacer la acción de Atacar, eliges una criatura a 30 pies: tienes <b>Ventaja</b> en ataques contra ella durante 1 min.', 'Canalizar Div.', 'Ventaja'),
      f(7, 'Vengador Implacable', 'Pasiva', 'Si impactas con un ataque de oportunidad, la velocidad del objetivo queda en 0 y te mueves la mitad de la tuya.', 'Ataque de oport.', 'Velocidad 0'),
      f(15, 'Alma de Venganza', '1R', 'Cuando la criatura de tu Voto ataca, haces un ataque cuerpo a cuerpo contra ella.', 'Reacción', 'Contraataque'),
      f(20, 'Ángel Vengador', 'BA', 'Durante 10 min: vuelo 60 y un aura que asusta a los enemigos (SAB CD {spellDC}). 1/DL.', '1/DL', 'Alas'),
    ] },
  ],

  // ------------------------------------------------------------ EXPLORADOR
  explorador: [
    { id: 'senor-bestias', name: 'Señor de las Bestias', features: [
      f(3, 'Compañero Primigenio', 'BA', 'Tienes una bestia de tierra, mar o cielo con CA <b>13 + SAB</b> y <b>{beastHp}</b> PG. Actúa en tu turno; con tu BA le ordenas atacar.', 'BA', '{beastHp} PG'),
      f(7, 'Entrenamiento Excepcional', 'BA', 'Al ordenarle, también puede Correr, Destrabarse, Esquivar o Ayudar, y sus ataques hacen daño de fuerza.', 'Orden', 'Más acciones'),
      f(11, 'Furia Bestial', 'Pasiva', 'Tu bestia ataca <b>dos veces</b>, y puede aplicar el daño de tu Marca del Cazador.', 'Bestia', '2 ataques'),
      f(15, 'Compartir Conjuros', 'Pasiva', 'Cuando te lanzas un conjuro, también puede afectar a tu bestia si está a 30 pies.', 'Conjuros', 'Compartir'),
    ] },
    { id: 'trotamundos-feerico', name: 'Trotamundos Feérico', features: [
      f(3, 'Golpes Temibles', '1/Turno', 'Al impactar con un arma, <b>+{feyDie}</b> psíquico (una vez por turno por criatura).', '1/turno', '+{feyDie}'),
      f(3, 'Glamur de Otro Mundo', 'Pasiva', 'Sumas SAB a tus pruebas de Carisma y ganas una habilidad social.', 'Carisma', '+SAB'),
      f(7, 'Giro Seductor', '1R', 'Ventaja contra Hechizado y Asustado; cuando alguien supera esa salvación, puedes hechizar o asustar a otra criatura (SAB CD {spellDC}).', 'Reacción', 'Redirigir'),
      f(11, 'Refuerzos Feéricos', 'Pasiva', 'Siempre preparas <i>Invocar Feérico</i>; 1 gratis por DL y sin Concentración si dura 1 min.', '1/DL', 'Invocar'),
      f(15, 'Errante Brumoso', 'Pasiva', 'Lanzas <i>Paso Brumoso</i> gratis <b>SAB veces</b> por DL y puedes llevar a un aliado.', 'SAB usos/DL', 'Paso Brumoso'),
    ] },
    { id: 'acechador-sombrio', name: 'Acechador Sombrío', features: [
      f(3, 'Emboscador Temible', 'Pasiva', '+SAB a la Iniciativa; en tu primer turno +10 pies de velocidad. <b>Golpe Temible</b>: +2d6 psíquico, SAB veces por DL.', 'SAB usos/DL', '+2d6'),
      f(3, 'Visión Umbría', 'Pasiva', 'Visión en la oscuridad 60; eres invisible para quien ve en la oscuridad mientras estés en ella.', 'Oscuridad', 'Invisible'),
      f(7, 'Mente de Hierro', 'Pasiva', 'Competencia en salvaciones de Sabiduría (si ya la tenías, eliges INT o CAR).', 'Salvaciones', 'Salv. SAB'),
      f(11, 'Ráfaga del Acechador', 'Pasiva', 'Golpe Temible sube a <b>2d8</b> y puede dar un ataque extra o asustar a enemigos cercanos.', 'Golpe Temible', '2d8'),
      f(15, 'Esquiva Sombría', '1R', 'Impones Desventaja a un ataque contra ti y te teletransportas 30 pies.', 'Reacción', 'Desventaja'),
    ] },
  ],

  // ------------------------------------------------------------ PÍCARO
  picaro: [
    { id: 'asesino', name: 'Asesino', features: [
      f(3, 'Asesinar', 'Pasiva', 'Ventaja en Iniciativa. En el primer asalto tienes Ventaja contra quien no haya actuado, y tu Ataque Furtivo suma <b>+{level}</b>.', '1er asalto', '+{level}'),
      f(3, 'Herramientas del Asesino', 'Pasiva', 'Competencia con útiles de disfraz y de envenenador.', 'Competencias', 'Disfraz/Veneno'),
      f(9, 'Experto en Infiltración', 'Pasiva', 'Imitas voces y escritura, y <b>Apuntar Firme</b> ya no te deja sin movimiento.', 'Infiltración', 'Mímica'),
      f(13, 'Envenenar Armas', 'Pasiva', 'Golpe Astuto de Veneno hace además <b>2d6</b> de veneno que ignora la Resistencia.', 'Golpe Astuto', '+2d6'),
      f(17, 'Golpe Mortal', 'Pasiva', 'En el primer asalto, al impactar con Ataque Furtivo: salvación de CON <b>CD {dcDES}</b> o el daño se <b>duplica</b>.', '1er asalto', 'x2 daño'),
    ] },
    { id: 'cuchilla-psiquica', name: 'Cuchilla Psíquica', features: [
      f(3, 'Poder Psiónico', 'Gratis', 'Tienes <b>{psiDice} dados psiónicos ({psiDie})</b>: súmalos a una prueba fallada o habla telepáticamente.', '{psiDice}/DL', '{psiDie}'),
      f(3, 'Cuchillas Psíquicas', '1A', 'Creas una cuchilla: <b>1d6</b> psíquico, Sutil, arrojadiza 60 pies; como BA una segunda de <b>1d4</b>.', 'Ataque', '1d6 + 1d4'),
      f(9, 'Cuchillas del Alma', 'Pasiva', '<b>Golpe Certero</b>: si fallas un ataque con tu Cuchilla Psíquica, tiras un dado de energía y lo sumas (si aun así falla, no lo gastas). <b>Teletransporte</b> (Acción Adicional, gasta un dado): lanzas una cuchilla a un espacio a 10 × el dado pies y te teletransportas allí.', 'Dado', 'Certero'),
      f(13, 'Velo Psíquico', '1A', 'Te vuelves <b>Invisible</b> 1 h o hasta que dañes. 1/DL o un dado.', '1/DL', 'Invisible'),
      f(17, 'Desgarrar Mente', 'Pasiva', 'Con Ataque Furtivo de cuchilla: salvación de SAB <b>CD {dcDES}</b> o queda <b>Aturdido</b> 1 min. 1/DL.', '1/DL', 'Aturdido'),
    ] },
  ],

  // ------------------------------------------------------------ HECHICERO
  hechicero: [
    { id: 'aberrante', name: 'Hechicería Aberrante', features: [
      f(3, 'Habla Telepática', 'BA', 'Conectas telepáticamente con una criatura que veas a 30 pies: hablan mente a mente mientras estén a {CARn} millas o menos, durante <b>{level} min</b>.', 'BA', 'Telepatía'),
      f(3, 'Conjuros Psiónicos', 'Pasiva', 'Siempre preparas conjuros como <i>Brazos de Hadar</i>, <i>Susurros Disonantes</i>, <i>Detectar Pensamientos</i> y <i>Astilla Mental</i>.', 'Conjuros', 'Extra'),
      f(6, 'Hechicería Psiónica', 'Puntos', 'Lanzas tus conjuros psiónicos gastando puntos de hechicería, sin componentes V/S/M.', 'Puntos', 'Sutil'),
      f(6, 'Defensas Psíquicas', 'Pasiva', 'Resistencia psíquica y Ventaja contra Hechizado y Asustado.', 'Siempre activo', 'Resistencia'),
      f(14, 'Revelación en la Carne', 'BA', 'Gastas 1 o más puntos de hechicería; por cada punto eliges un cambio que dura 10 min: <b>ver lo invisible</b> a 60 pies, <b>vuelo</b> igual a tu velocidad, <b>nadar</b> al doble y respirar bajo el agua, o <b>escurrirte</b> por huecos de 1 pulgada.', 'Puntos', 'Mutación'),
      f(18, 'Implosión Deformante', '1A', 'Te teletransportas 120 pies; criaturas a 30 pies del origen: FUE CD {spellDC}, <b>3d10</b> de fuerza y atraídas. 1/DL o 5 puntos.', '1/DL', '3d10'),
    ] },
    { id: 'mecanica', name: 'Hechicería Mecánica', features: [
      f(3, 'Restablecer el Equilibrio', '1R', 'Cancelas la Ventaja o Desventaja de una tirada d20 a 60 pies. Usos = CAR por DL.', 'CAR usos/DL', 'Anular'),
      f(3, 'Conjuros Mecánicos', 'Pasiva', 'Siempre preparas conjuros como <i>Ayuda</i>, <i>Alarma</i> y <i>Protección contra el Mal</i>.', 'Conjuros', 'Extra'),
      f(6, 'Bastión de la Ley', '1A', 'Gasta 1–5 puntos: una criatura recibe esa cantidad de <b>d8</b> para reducir el daño que reciba.', 'Puntos', 'Escudo d8'),
      f(14, 'Trance del Orden', 'BA', 'Durante 1 min, los ataques contra ti no tienen Ventaja y tus tiradas d20 de 9 o menos cuentan como 10. 1/DL o 5 puntos.', '1/DL', 'Mínimo 10'),
      f(18, 'Cabalgata Mecánica', '1A', 'Cubo de 30 pies: curas hasta 100 PG repartidos, reparas objetos y terminas conjuros de nivel 6 o menos. 1/DL o 7 puntos.', '1/DL', 'Orden'),
    ] },
    { id: 'magia-salvaje', name: 'Magia Salvaje', features: [
      f(3, 'Oleada de Magia Salvaje', 'Pasiva', 'Tras lanzar un conjuro de hechicero con espacio, tira 1d20: con un <b>20</b> tiras en la tabla de magia salvaje.', '1/turno', 'Caos'),
      f(3, 'Mareas del Caos', 'Gratis', 'Tienes <b>Ventaja</b> en una tirada d20. Se recupera con un DL o al provocar una oleada.', '1/DL', 'Ventaja'),
      f(6, 'Torcer la Suerte', '1R', 'Gasta 1 punto: sumas o restas <b>1d4</b> a la tirada d20 de otra criatura.', '1 punto', '±1d4'),
      f(14, 'Caos Controlado', 'Pasiva', 'Al tirar en la tabla de magia salvaje, tiras dos veces y eliges.', 'Oleada', 'Elegir'),
      f(18, 'Oleada Domada', 'Pasiva', 'Tras lanzar un conjuro con espacio, eliges un efecto de la tabla en lugar de tirar. 1/DL.', '1/DL', 'Elegir efecto'),
    ] },
  ],

  // ------------------------------------------------------------ BRUJO
  brujo: [
    { id: 'archifata', name: 'Patrón Archifata', features: [
      f(3, 'Pasos Feéricos', 'BA', 'Lanzas <i>Paso Brumoso</i> sin espacio <b>CAR veces</b> por DL, con un efecto extra: PG temporales (1d10) o burla (Desventaja a un enemigo).', 'CAR usos/DL', 'Paso Brumoso'),
      f(6, 'Escape Brumoso', '1R', 'Al recibir daño, lanzas Paso Brumoso; además puedes quedar Invisible o hacer 2d10 psíquico al llegar.', 'Reacción', 'Escape'),
      f(10, 'Defensas Seductoras', '1R', 'Inmune a Hechizado. Cuando te impactan, reduces el daño a la mitad y el atacante recibe daño psíquico igual (SAB CD {spellDC}).', '1/DL', 'Reflejar'),
      f(14, 'Magia Hechizante', 'Pasiva', 'Tras lanzar un conjuro de encantamiento o ilusión con espacio, lanzas <i>Paso Brumoso</i> gratis.', 'Tras conjuro', 'Paso Brumoso'),
    ] },
    { id: 'celestial', name: 'Patrón Celestial', features: [
      f(3, 'Luz Sanadora', 'BA', 'Tienes <b>{healPool} d6</b> por Descanso Largo. Como Acción Adicional curas a una criatura a 60 pies: gastas hasta <b>{CARn}</b> de esos dados y recupera la suma.', '{healPool}d6/DL', 'Curación'),
      f(6, 'Alma Radiante', 'Pasiva', 'Resistencia radiante; una vez por turno sumas <b>+{CARn}</b> a un daño radiante o de fuego.', '1/turno', '+{CARn}'),
      f(10, 'Resiliencia Celestial', 'Pasiva', 'Tras un descanso ganas <b>{level} + CAR</b> PG temporales, y hasta 5 aliados la mitad.', 'Tras descanso', 'PG temp'),
      f(14, 'Venganza Abrasadora', 'Gratis', 'Cuando tú o un aliado tira salvación de muerte, recupera la mitad de sus PG y los enemigos a 30 pies reciben <b>2d8 + CAR</b> radiante y quedan Cegados. 1/DL.', '1/DL', 'Revivir'),
    ] },
    { id: 'gran-antiguo', name: 'Patrón Gran Antiguo', features: [
      f(3, 'Mente Despierta', 'BA', 'Conectas telepáticamente con una criatura que veas a 30 pies: hablan mente a mente mientras estén a {CARn} millas o menos, durante <b>{level} min</b>.', 'BA', 'Telepatía'),
      f(3, 'Conjuros Psíquicos', 'Pasiva', 'Puedes cambiar el daño de tus conjuros de Brujo a <b>psíquico</b> y lanzar encantamientos e ilusiones sin V/S.', 'Conjuros', 'Psíquico'),
      f(6, 'Combatiente Clarividente', 'Gratis', 'Al conectar con Mente Despierta: SAB CD {spellDC} o tiene Desventaja contra ti y tú Ventaja contra él, 1 min. 1/DC.', '1/DC', 'Ventaja'),
      f(10, 'Maleficio Sobrenatural', 'Pasiva', 'Siempre preparas <i>Maleficio</i>; su objetivo tiene Desventaja en salvaciones de la característica elegida.', 'Maleficio', 'Desventaja'),
      f(10, 'Escudo Mental', 'Pasiva', 'Nadie puede leer tus pensamientos sin tu permiso. Tienes Resistencia al daño psíquico, y quien te haga daño psíquico recibe el mismo daño.', 'Siempre activo', 'Reflejar'),
      f(14, 'Crear Siervo', 'Pasiva', 'Siempre preparas <i>Invocar Aberración</i>; sin Concentración y con PG temporales para ti.', 'Invocación', 'Siervo'),
    ] },
  ],

  // ------------------------------------------------------------ MAGO
  mago: [
    { id: 'abjurador', name: 'Abjurador', features: [
      f(3, 'Sabio de la Abjuración', 'Pasiva', 'Añades 2 conjuros de Abjuración gratis a tu libro, y uno más por cada nuevo nivel de espacio.', 'Libro', 'Gratis'),
      f(3, 'Salvaguarda Arcana', 'Pasiva', 'Al lanzar una Abjuración con espacio creas una guarda de <b>{wardHp} PG</b> que absorbe el daño que recibes.', 'Abjuración', '{wardHp} PG'),
      f(6, 'Salvaguarda Proyectada', '1R', 'Tu guarda absorbe el daño de una criatura a 30 pies.', 'Reacción', 'Proteger'),
      f(10, 'Rompehechizos', 'Pasiva', 'Siempre preparas <i>Contrahechizo</i> y <i>Disipar Magia</i>; lanzas Disipar como BA y sumas tu competencia a la prueba.', 'Conjuros', '+{prof}'),
      f(14, 'Resistencia a Conjuros', 'Pasiva', 'Ventaja en salvaciones contra conjuros y Resistencia a su daño.', 'Siempre activo', 'Resistencia'),
    ] },
    { id: 'adivino', name: 'Adivino', features: [
      f(3, 'Sabio de la Adivinación', 'Pasiva', 'Añades 2 conjuros de Adivinación gratis a tu libro, y uno más por cada nuevo nivel de espacio.', 'Libro', 'Gratis'),
      f(3, 'Augurio', 'Gratis', 'Tras un DL tiras <b>{portent} d20</b> y los anotas; puedes cambiar cualquier tirada d20 por uno de ellos.', '{portent}/DL', 'Cambiar tirada'),
      f(6, 'Adivinación Experta', 'Pasiva', 'Al lanzar una Adivinación de nivel 2+, recuperas un espacio de nivel menor.', 'Adivinación', 'Recuperar'),
      f(10, 'El Tercer Ojo', 'BA', 'Hasta tu próximo descanso: Visión en la oscuridad 120, ver lo invisible a 10 pies o leer cualquier idioma.', 'Hasta descanso', 'Visión'),
      f(14, 'Augurio Mayor', 'Pasiva', 'Tiras <b>3 d20</b> para Augurio.', 'Augurio', '3 dados'),
    ] },
    { id: 'ilusionista', name: 'Ilusionista', features: [
      f(3, 'Sabio de la Ilusión', 'Pasiva', 'Añades 2 conjuros de Ilusión gratis a tu libro, y uno más por cada nuevo nivel de espacio.', 'Libro', 'Gratis'),
      f(3, 'Ilusiones Mejoradas', 'Pasiva', 'Tus ilusiones no necesitan V, su alcance sube 60 pies e <i>Ilusión Menor</i> crea sonido e imagen y se lanza como BA.', 'Ilusiones', 'Mejora'),
      f(6, 'Criaturas Fantasmales', 'Pasiva', 'Siempre preparas <i>Invocar Bestia</i> e <i>Invocar Feérico</i> como ilusiones; 1 gratis de cada por DL.', '1/DL c/u', 'Invocar'),
      f(10, 'Yo Ilusorio', '1R', 'Cuando te atacan, una ilusión hace que el ataque <b>falle</b>. 1/DC o espacio de nivel 2.', '1/DC', 'Falla'),
      f(14, 'Realidad Ilusoria', 'BA', 'Al lanzar una ilusión con espacio, haces real un objeto no mágico de ella durante 1 min.', 'Ilusión', 'Real'),
    ] },
  ],
};

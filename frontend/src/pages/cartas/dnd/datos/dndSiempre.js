// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\dndSiempre.js
// Conjuros que la clase o la subclase da SIEMPRE PREPARADOS (PHB 2024): no cuentan en tu límite de preparados ni de trucos.
// Se lanzan con tus espacios normales (los usos gratis, si los hay, los indica la carta del rasgo).
// Clave: id de subclase · 'base:clase' para la clase · 'tierra:terreno' para el Círculo de la Tierra. Valor: [[nivel de clase, [ids]]]
// Faltan Invocar Dragón (Dracónica 9) y Fuente de Luz Lunar (Luna 7): no están en la lista de conjuros del SRD.
export const SIEMPRE_PREPARADOS = {
  'vida': [[3, ["ayuda", "bendicion", "curar-heridas", "restauracion-menor"]], [5, ["palabra-curativa-masa", "revivir"]], [7, ["aura-vida", "custodia-muerte"]], [9, ["restauracion-mayor", "curar-heridas-masa"]]],
  'luz': [[3, ["manos-ardientes", "fuego-feerico", "rayo-abrasador", "ver-invisibilidad"]], [5, ["luz-dia", "bola-fuego"]], [7, ["ojo-arcano", "muro-fuego"]], [9, ["golpe-flamigero", "escudrinar"]]],
  'engano': [[3, ["hechizar-persona", "disfrazarse", "invisibilidad", "pasar-sin-rastro"]], [5, ["patron-hipnotico", "indetectable"]], [7, ["confusion", "puerta-dimensional"]], [9, ["dominar-persona", "modificar-memoria"]]],
  'guerra': [[3, ["rayo-guia", "arma-magica", "escudo-fe", "arma-espiritual"]], [5, ["manto-cruzado", "espiritus-guardianes"]], [7, ["escudo-fuego", "libertad-movimiento"]], [9, ["inmovilizar-monstruo", "golpe-viento-acero"]]],
  'devocion': [[3, ["proteccion-bien-mal", "escudo-fe"]], [5, ["ayuda", "zona-verdad"]], [9, ["faro-esperanza", "disipar-magia"]], [13, ["libertad-movimiento", "guardian-fe"]], [17, ["comunion", "golpe-flamigero"]]],
  'gloria': [[3, ["rayo-guia", "heroismo"]], [5, ["potenciar-caracteristica", "arma-magica"]], [9, ["acelerar", "proteccion-energia"]], [13, ["compulsion", "libertad-movimiento"]], [17, ["saber-leyendas", "presencia-regia"]]],
  'antiguos': [[3, ["golpe-atrapador", "hablar-animales"]], [5, ["paso-brumoso", "rayo-luna"]], [9, ["crecimiento-plantas", "proteccion-energia"]], [13, ["tormenta-hielo", "piel-piedra"]], [17, ["comunion-naturaleza", "zancada-arborea"]]],
  'venganza': [[3, ["perdicion", "marca-cazador"]], [5, ["inmovilizar-persona", "paso-brumoso"]], [9, ["acelerar", "proteccion-energia"]], [13, ["destierro", "puerta-dimensional"]], [17, ["inmovilizar-monstruo", "escudrinar"]]],
  'infernal': [[3, ["manos-ardientes", "orden-imperiosa", "rayo-abrasador", "sugestion"]], [5, ["bola-fuego", "nube-apestosa"]], [7, ["escudo-fuego", "muro-fuego"]], [9, ["geas", "plaga-insectos"]]],
  'archifata': [[3, ["calmar-emociones", "fuego-feerico", "paso-brumoso", "fuerza-fantasmal", "dormir"]], [5, ["parpadeo", "crecimiento-plantas"]], [7, ["dominar-bestia", "invisibilidad-mayor"]], [9, ["dominar-persona", "apariencia"]]],
  'celestial': [[3, ["ayuda", "curar-heridas", "rayo-guia", "restauracion-menor", "luz", "llama-sagrada"]], [5, ["luz-dia", "revivir"]], [7, ["guardian-fe", "muro-fuego"]], [9, ["restauracion-mayor", "invocar-celestial"]]],
  'gran-antiguo': [[3, ["detectar-pensamientos", "susurros-disonantes", "fuerza-fantasmal", "risa-horrible"]], [5, ["clarividencia", "hambre-hadar"]], [7, ["confusion", "invocar-aberracion"]], [9, ["modificar-memoria", "telequinesis"]]],
  'draconica': [[3, ["alterar-propio", "orbe-cromatico", "orden-imperiosa", "aliento-dragon"]], [5, ["miedo", "volar"]], [7, ["ojo-arcano", "hechizar-monstruo"]], [9, ["saber-leyendas"]]],
  'aberrante': [[3, ["brazos-hadar", "calmar-emociones", "detectar-pensamientos", "susurros-disonantes", "astilla-mental"]], [5, ["hambre-hadar", "recado"]], [7, ["tentaculos-negros", "invocar-aberracion"]], [9, ["vinculo-telepatico", "telequinesis"]]],
  'mecanica': [[3, ["ayuda", "alarma", "restauracion-menor", "proteccion-bien-mal"]], [5, ["disipar-magia", "proteccion-energia"]], [7, ["libertad-movimiento", "invocar-constructo"]], [9, ["restauracion-mayor", "muro-fuerza"]]],
  'trotamundos-feerico': [[3, ["hechizar-persona"]], [5, ["paso-brumoso"]], [9, ["invocar-feerico"]], [13, ["puerta-dimensional"]], [17, ["engano"]]],
  'acechador-sombrio': [[3, ["disfrazarse"]], [5, ["truco-cuerda"]], [9, ["miedo"]], [13, ["invisibilidad-mayor"]], [17, ["apariencia"]]],
  'luna': [[3, ["curar-heridas", "rayo-luna", "chispa-estelar"]], [5, ["conjurar-animales"]], [7, []], [9, ["curar-heridas-masa"]]],
  'mar': [[3, ["nube-niebla", "rafaga-viento", "rayo-escarcha", "quebrar", "ola-atronadora"]], [5, ["relampago", "respirar-agua"]], [7, ["controlar-agua", "tormenta-hielo"]], [9, ["conjurar-elemental", "inmovilizar-monstruo"]]],
  'estrellas': [[3, ["orientacion", "rayo-guia"]]],
  'glamur': [[3, ["hechizar-persona", "imagen-multiple"]]],
  'embaucador': [[3, ["mano-mago"]]],
  'tierra:arido': [[3, ["desplazamiento", "manos-ardientes", "descarga-fuego"]], [5, ["bola-fuego"]], [7, ["marchitar"]], [9, ["muro-piedra"]]],
  'tierra:polar': [[3, ["nube-niebla", "inmovilizar-persona", "rayo-escarcha"]], [5, ["tormenta-aguanieve"]], [7, ["tormenta-hielo"]], [9, ["cono-frio"]]],
  'tierra:templado': [[3, ["paso-brumoso", "toque-electrico", "dormir"]], [5, ["relampago"]], [7, ["libertad-movimiento"]], [9, ["zancada-arborea"]]],
  'tierra:tropical': [[3, ["salpicadura-acido", "rayo-enfermizo", "telarana"]], [5, ["nube-apestosa"]], [7, ["polimorfar"]], [9, ["plaga-insectos"]]],
  'base:explorador': [[1, ["marca-cazador"]]],
  'base:paladin': [[2, ["golpe-divino"]], [5, ["encontrar-corcel"]]],
  'base:druida': [[1, ["hablar-animales"]]],
};

// Conjuros que da un rasgo de clase o subclase sin ser «siempre preparados» normales. No cuentan en tus límites.
// [nivel, conjuro, modo, rasgo]. Modos: «truco» (lo conoces), «gratis» (1 vez gratis por Descanso Largo o con espacios),
// «siempre» (siempre preparado), «voluntad» (sin espacio, cuando quieras), «rasgo» (sin espacio, pagando el recurso
// del rasgo) y «ritual» (solo como ritual).
export const CONJUROS_DE_RASGO = {
  'base:druida': [[2, 'encontrar-familiar', 'rasgo', 'Compañero Salvaje: con un espacio o un uso de Forma Salvaje, sin componentes materiales']],
  'sombra': [[3, 'ilusion-menor', 'truco', 'Artes Sombrías'], [3, 'oscuridad', 'rasgo', 'Artes Sombrías: 1 punto de Concentración, sin espacio ni componentes']],
  'elementos': [[3, 'elementalismo', 'truco', 'Manipular Elementos']],
  'guerrero-psionico': [[18, 'telequinesis', 'gratis', 'Maestro Telequinético']],
  'corazon-salvaje': [[3, 'sentido-bestia', 'ritual', 'Hablante Animal'], [3, 'hablar-animales', 'ritual', 'Hablante Animal'], [10, 'comunion-naturaleza', 'ritual', 'Hablante de la Naturaleza']],
  'glamur': [[6, 'orden-imperiosa', 'rasgo', 'Manto de Majestad: como BA cada turno mientras dure, sin espacio']],
};

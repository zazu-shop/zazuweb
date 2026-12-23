// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\npdGenericos.js
// NPD genéricos para que el DM ponga en la mesa en dos toques. Solo números de juego (CA, PG, velocidad,
// iniciativa y un ataque de referencia); los valores siguen al SRD 5.2.1 cuando la criatura existe allí
// (Creative Commons CC-BY-4.0). El DM puede cambiar cualquier número al ponerlo o después.

// Íconos de trazo (24×24) para la carta cuando no hay arte
export const ICONOS = {
  humanoide: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  guerrero: 'M14.5 3H21v6.5L9 21.5 2.5 15zM5 13l6 6M3 21l3-3',
  mago: 'M12 2l3 7H9zM7 9h10l-2 12H9zM12 13v4',
  bestia: 'M4 14c0-4 3-7 8-7s8 3 8 7-3 6-8 6-8-2-8-6zM7 7L5 3M17 7l2-4M9 13h.01M15 13h.01M10 17h4',
  goblin: 'M3 8l5 3M21 8l-5 3M7 11c0 5 2 9 5 9s5-4 5-9c0-3-2-5-5-5s-5 2-5 5zM10 13h.01M14 13h.01M10 17h4',
  nomuerto: 'M12 3a7 7 0 0 0-7 7v4l2 2v4h10v-4l2-2v-4a7 7 0 0 0-7-7zM9 11h.01M15 11h.01M10 20v-3M14 20v-3',
  gigante: 'M6 21l2-7-3-4 3-5h8l3 5-3 4 2 7M9 10h.01M15 10h.01M10 14h4',
  diablo: 'M6 3l2 5M18 3l-2 5M6 10a6 6 0 0 0 12 0v-1H6zM9 12h.01M15 12h.01M12 16v5M9 21h6',
  civil: 'M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM7 21v-3a5 5 0 0 1 10 0v3',
  daga: 'M14 4l6-1-1 6-9 9-5-5zM7 14l3 3M4 20l3-3',
  lira: 'M7 3c-2 4-2 8 1 11h8c3-3 3-7 1-11M9 6v8M12 5v9M15 6v8M8 14v4h8v-4M6 21h12',
  sol: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2',
  hoja: 'M5 19c0-8 6-14 15-15-1 9-7 15-15 15zM5 19l8-8',
  dragon: 'M3 14c3-1 5-4 6-8 2 2 3 4 3 6 2-3 5-4 9-4-2 2-3 5-3 8-3-1-6-1-9 1l-3 3-1-4zM9 14l-2 6M14 14l1 6',
  monstruo: 'M5 20l2-6-3-4 4-1 1-5 3 3 3-3 1 5 4 1-3 4 2 6M10 11h.01M14 11h.01M10 15h4',
  puno: 'M7 11V7a2 2 0 0 1 4 0v4M11 10V6a2 2 0 0 1 4 0v5M15 10a2 2 0 0 1 4 0v3a7 7 0 0 1-7 7H11a5 5 0 0 1-5-5v-2a2 2 0 0 1 4 0',
};
import { spriteDe } from './sprites';

// Ícono de la carta de un PJ según su clase (si no tiene arte guardado en la cuenta)
export const ICONO_CLASE = { barbaro: 'guerrero', guerrero: 'guerrero', paladin: 'guerrero', explorador: 'daga', picaro: 'daga', bardo: 'lira', clerigo: 'sol', druida: 'hoja', monje: 'puno', mago: 'mago', hechicero: 'mago', brujo: 'mago' };

// n: nombre · t: tamaño y tipo · ca · pg · vel · ini · atq: ataque de referencia · i: ícono
export const NPD_GENERICOS = [
  { id: 'civil', cr: '0', n: 'Plebeyo', t: 'Mediano · humanoide', ca: 10, pg: 4, vel: 30, ini: 0, atq: 'Garrote +2 · 1d4', i: 'civil', noCombatiente: true },
  { id: 'bandido', cr: '1/8', n: 'Bandido', t: 'Mediano · humanoide', ca: 12, pg: 11, vel: 30, ini: 1, atq: 'Cimitarra +3 · 1d6+1', i: 'humanoide' },
  { id: 'guardia', cr: '1/8', n: 'Guardia', t: 'Mediano · humanoide', ca: 16, pg: 11, vel: 30, ini: 1, atq: 'Lanza +3 · 1d6+1', i: 'guerrero' },
  { id: 'cultista', cr: '1/8', n: 'Cultista', t: 'Mediano · humanoide', ca: 12, pg: 9, vel: 30, ini: 1, atq: 'Daga ritual +3 · 1d4+1', i: 'humanoide' },
  { id: 'maton', cr: '1/2', n: 'Matón', t: 'Mediano · humanoide', ca: 11, pg: 32, vel: 30, ini: 0, atq: 'Maza +4 · 1d6+2 (×2)', i: 'guerrero' },
  { id: 'aprendiz', cr: '1/4', n: 'Aprendiz de mago', t: 'Mediano · humanoide', ca: 12, pg: 13, vel: 30, ini: 2, atq: 'Rayo arcano +4 · 1d10', i: 'mago' },
  { id: 'veterano', cr: '3', n: 'Veterano', t: 'Mediano · humanoide', ca: 17, pg: 58, vel: 30, ini: 1, atq: 'Espada larga +5 · 1d8+3 (×2)', i: 'guerrero' },
  { id: 'perro', cr: '1/8', n: 'Perro guardián', t: 'Mediano · bestia', ca: 12, pg: 5, vel: 40, ini: 2, atq: 'Mordisco +3 · 1d6+1', i: 'bestia' },
  { id: 'lobo', cr: '1/4', n: 'Lobo', t: 'Mediano · bestia', ca: 12, pg: 11, vel: 40, ini: 2, atq: 'Mordisco +4 · 2d4+2, derriba', i: 'bestia' },
  { id: 'rata', cr: '1/8', n: 'Rata gigante', t: 'Pequeño · bestia', ca: 13, pg: 7, vel: 30, ini: 3, atq: 'Mordisco +5 · 1d4+3', i: 'bestia' },
  { id: 'goblin', cr: '1/4', n: 'Goblin', t: 'Pequeño · feérico', ca: 15, pg: 7, vel: 30, ini: 2, atq: 'Cimitarra +4 · 1d6+2', i: 'goblin' },
  { id: 'esqueleto', cr: '1/4', n: 'Esqueleto', t: 'Mediano · no muerto', ca: 13, pg: 13, vel: 30, ini: 2, atq: 'Espada corta +5 · 1d6+3', i: 'nomuerto' },
  { id: 'zombi', cr: '1/4', n: 'Zombi', t: 'Mediano · no muerto', ca: 8, pg: 15, vel: 20, ini: -2, atq: 'Golpe +3 · 1d6+1', i: 'nomuerto' },
  { id: 'diablillo', cr: '1', n: 'Diablillo', t: 'Diminuto · infernal', ca: 13, pg: 21, vel: 20, vuelo: 40, ini: 3, atq: 'Aguijón +5 · 1d6+3 y veneno', i: 'diablo' },
  { id: 'ogro', cr: '2', n: 'Ogro', t: 'Grande · gigante', ca: 11, pg: 68, vel: 40, ini: -1, atq: 'Gran clava +6 · 2d8+4', i: 'gigante' },
];

// Pueblo, templo, huesos y animales: números del SRD 5.2.1 (la ficha completa se carga del bestiario SRD por «srd»)
export const NPD_FAMILIAS = [
  {"id": "aldeano", "g": "Pueblo", "n": "Aldeano", "t": "Mediano · humanoide", "cr": "0", "ca": 10, "pg": 4, "vel": 30, "ini": 0, "atq": "Garrote +2 · 1d4", "i": "civil", "srd": "srd-commoner", "a": [["Garrote", 2, "1d4", "contundente", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "granjero", "g": "Pueblo", "n": "Granjero", "t": "Mediano · humanoide", "cr": "0", "ca": 10, "pg": 4, "vel": 30, "ini": 0, "atq": "Horca +2 · 1d6", "i": "civil", "srd": "srd-commoner", "a": [["Horca", 2, "1d6", "perforante", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "posadero", "g": "Pueblo", "n": "Posadero", "t": "Mediano · humanoide", "cr": "0", "ca": 10, "pg": 4, "vel": 30, "ini": 0, "atq": "Garrote +2 · 1d4", "i": "civil", "srd": "srd-commoner", "a": [["Garrote", 2, "1d4", "contundente", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "mercader", "g": "Pueblo", "n": "Mercader", "t": "Mediano · humanoide", "cr": "0", "ca": 10, "pg": 4, "vel": 30, "ini": 0, "atq": "Daga +2 · 1d4", "i": "civil", "srd": "srd-commoner", "a": [["Daga", 2, "1d4", "perforante", 5, 20, 60, ""]], "noCombatiente": true},
  {"id": "pescador", "g": "Pueblo", "n": "Pescador", "t": "Mediano · humanoide", "cr": "0", "ca": 10, "pg": 4, "vel": 30, "ini": 0, "atq": "Arpón +2 · 1d6", "i": "civil", "srd": "srd-commoner", "a": [["Arpón", 2, "1d6", "perforante", 5, 20, 60, ""]], "noCombatiente": true},
  {"id": "herrero", "g": "Pueblo", "n": "Herrero", "t": "Mediano · humanoide", "cr": "1/2", "ca": 12, "pg": 32, "vel": 30, "ini": 1, "atq": "Martillo de forja +4 · 1d8+2", "i": "guerrero", "srd": "srd-tough", "a": [["Martillo de forja", 4, "1d8+2", "contundente", 5, 0, 0, ""]]},
  {"id": "lenador", "g": "Pueblo", "n": "Leñador", "t": "Mediano · humanoide", "cr": "1/2", "ca": 12, "pg": 32, "vel": 30, "ini": 1, "atq": "Hacha +4 · 1d8+2", "i": "guerrero", "srd": "srd-tough", "a": [["Hacha", 4, "1d8+2", "cortante", 5, 0, 0, ""]]},
  {"id": "cazador", "g": "Pueblo", "n": "Cazador", "t": "Mediano · humanoide", "cr": "1/2", "ca": 13, "pg": 16, "vel": 30, "ini": 2, "atq": "Espada corta +4 · 1d6+2; Arco largo +4 · 1d8+2 (multiataque)", "i": "daga", "srd": "srd-scout", "a": [["Espada corta", 4, "1d6+2", "perforante", 5, 0, 0, ""], ["Arco largo", 4, "1d8+2", "perforante", 0, 150, 600, ""]]},
  {"id": "anciano", "g": "Pueblo", "n": "Anciano", "t": "Mediano · humanoide", "cr": "0", "ca": 10, "pg": 2, "vel": 20, "ini": 0, "atq": "Bastón +1 · 1d4-1", "i": "civil", "srd": "srd-commoner", "a": [["Bastón", 1, "1d4-1", "contundente", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "nino", "g": "Pueblo", "n": "Niño", "t": "Pequeño · humanoide", "cr": "0", "ca": 11, "pg": 2, "vel": 30, "ini": 0, "atq": "Pedrada +2 · 1", "i": "civil", "srd": "srd-commoner", "a": [["Pedrada", 2, "1", "contundente", 5, 20, 40, ""]], "noCombatiente": true},
  {"id": "nina", "g": "Pueblo", "n": "Niña", "t": "Pequeño · humanoide", "cr": "0", "ca": 11, "pg": 2, "vel": 30, "ini": 0, "atq": "Pedrada +2 · 1", "i": "civil", "srd": "srd-commoner", "a": [["Pedrada", 2, "1", "contundente", 5, 20, 40, ""]], "noCombatiente": true},
  {"id": "mendigo", "g": "Pueblo", "n": "Mendigo", "t": "Mediano · humanoide", "cr": "0", "ca": 10, "pg": 3, "vel": 30, "ini": 0, "atq": "Garrote +2 · 1d4", "i": "civil", "srd": "srd-commoner", "a": [["Garrote", 2, "1d4", "contundente", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "noble", "g": "Pueblo", "n": "Noble", "t": "Mediano · humanoide", "cr": "1/8", "ca": 15, "pg": 9, "vel": 30, "ini": 1, "atq": "Estoque +3 · 1d8+1", "i": "civil", "srd": "srd-noble", "a": [["Estoque", 3, "1d8+1", "perforante", 5, 0, 0, ""]]},
  {"id": "guardia-ciudad", "g": "Pueblo", "n": "Guardia de la ciudad", "t": "Mediano · humanoide", "cr": "1/8", "ca": 16, "pg": 11, "vel": 30, "ini": 1, "atq": "Lanza +3 · 1d6+1", "i": "guerrero", "srd": "srd-guard", "a": [["Lanza", 3, "1d6+1", "perforante", 5, 20, 60, ""]]},
  {"id": "capitan-guardia", "g": "Pueblo", "n": "Capitán de la guardia", "t": "Mediano · humanoide", "cr": "4", "ca": 18, "pg": 75, "vel": 30, "ini": 4, "atq": "Javelin +6 · 3d6+4; Longsword +6 · 2d10+4 (multiataque)", "i": "guerrero", "srd": "srd-guard-captain", "a": [["Javelin", 6, "3d6+4", "perforante", 5, 30, 120, ""], ["Longsword", 6, "2d10+4", "cortante", 5, 0, 0, ""]]},
  {"id": "espia", "g": "Pueblo", "n": "Espía", "t": "Mediano · humanoide", "cr": "1", "ca": 12, "pg": 27, "vel": 30, "ini": 4, "atq": "Espada corta +4 · 1d6+2; Hand Crossbow +4 · 1d6+2", "i": "daga", "srd": "srd-spy", "a": [["Espada corta", 4, "1d6+2", "perforante", 5, 0, 0, "2d6 veneno"], ["Hand Crossbow", 4, "1d6+2", "perforante", 0, 30, 120, "2d6 veneno"]]},
  {"id": "monje-convento", "g": "Templo", "n": "Monje de convento", "t": "Mediano · humanoide", "cr": "1/4", "ca": 13, "pg": 11, "vel": 30, "ini": 0, "atq": "Maza +4 · 1d6+2; Llama radiante +4 · 2d6", "i": "sol", "srd": "srd-priest-acolyte", "a": [["Maza", 4, "1d6+2", "contundente", 5, 0, 0, "1d4 radiante"], ["Llama radiante", 4, "2d6", "radiante", 0, 60, 0, ""]]},
  {"id": "monja", "g": "Templo", "n": "Monja", "t": "Mediano · humanoide", "cr": "1/4", "ca": 13, "pg": 11, "vel": 30, "ini": 0, "atq": "Maza +4 · 1d6+2; Llama radiante +4 · 2d6", "i": "sol", "srd": "srd-priest-acolyte", "a": [["Maza", 4, "1d6+2", "contundente", 5, 0, 0, "1d4 radiante"], ["Llama radiante", 4, "2d6", "radiante", 0, 60, 0, ""]]},
  {"id": "abad", "g": "Templo", "n": "Abad", "t": "Mediano · humanoide", "cr": "2", "ca": 13, "pg": 38, "vel": 30, "ini": 0, "atq": "Maza +5 · 1d6+3; Llama radiante +5 · 2d10 (multiataque)", "i": "sol", "srd": "srd-priest", "a": [["Maza", 5, "1d6+3", "contundente", 5, 0, 0, "2d4 radiante"], ["Llama radiante", 5, "2d10", "radiante", 0, 60, 0, ""]]},
  {"id": "abadesa", "g": "Templo", "n": "Abadesa", "t": "Mediano · humanoide", "cr": "2", "ca": 13, "pg": 38, "vel": 30, "ini": 0, "atq": "Maza +5 · 1d6+3; Llama radiante +5 · 2d10 (multiataque)", "i": "sol", "srd": "srd-priest", "a": [["Maza", 5, "1d6+3", "contundente", 5, 0, 0, "2d4 radiante"], ["Llama radiante", 5, "2d10", "radiante", 0, 60, 0, ""]]},
  {"id": "druida", "g": "Templo", "n": "Druida del bosque", "t": "Mediano · humanoide", "cr": "2", "ca": 13, "pg": 44, "vel": 30, "ini": 1, "atq": "Vine Staff +5 · 1d8+3; Verdant Wisp +5 · 3d6 (multiataque)", "i": "hoja", "srd": "srd-druid", "a": [["Vine Staff", 5, "1d8+3", "contundente", 5, 0, 0, "1d4 veneno"], ["Verdant Wisp", 5, "3d6", "radiante", 0, 90, 0, ""]]},
  {"id": "pila-huesos", "g": "Huesos y no muertos", "n": "Pila de huesos", "t": "Mediano · no muerto", "cr": "1/4", "ca": 14, "pg": 13, "vel": 30, "ini": 3, "atq": "Espada corta +5 · 1d6+3; Arco corto +5 · 1d6+3", "i": "nomuerto", "srd": "srd-skeleton", "a": [["Espada corta", 5, "1d6+3", "perforante", 5, 0, 0, ""], ["Arco corto", 5, "1d6+3", "perforante", 0, 80, 320, ""]], "nota": "Parece un montón de huesos (Falsa apariencia) hasta que alguien se acerca: entonces se levanta. Ponla oculta y muéstrala al levantarse."},
  {"id": "caballo-esqueleto", "g": "Huesos y no muertos", "n": "Caballo esqueleto", "t": "Grande · no muerto", "cr": "1/2", "ca": 13, "pg": 22, "vel": 60, "ini": 1, "atq": "Cascos +6 · 1d6+4", "i": "nomuerto", "srd": "srd-warhorse-skeleton", "a": [["Cascos", 6, "1d6+4", "contundente", 5, 0, 0, ""]]},
  {"id": "necrofago", "g": "Huesos y no muertos", "n": "Necrófago", "t": "Mediano · no muerto", "cr": "1", "ca": 12, "pg": 22, "vel": 30, "ini": 2, "atq": "Mordisco +4 · 1d6+2; Garra +4 · 1d4+2 (multiataque)", "i": "nomuerto", "srd": "srd-ghoul", "a": [["Mordisco", 4, "1d6+2", "perforante", 5, 0, 0, "1d6 necrótico"], ["Garra", 4, "1d4+2", "cortante", 5, 0, 0, ""]]},
  {"id": "tumulario", "g": "Huesos y no muertos", "n": "Tumulario", "t": "Mediano · no muerto", "cr": "3", "ca": 14, "pg": 82, "vel": 30, "ini": 4, "atq": "Necrotic Sword +4 · 1d8+2; Necrotic Bow +4 · 1d8+2 (multiataque)", "i": "nomuerto", "srd": "srd-wight", "a": [["Necrotic Sword", 4, "1d8+2", "cortante", 5, 0, 0, "1d8 necrótico"], ["Necrotic Bow", 4, "1d8+2", "perforante", 0, 150, 600, "1d8 necrótico"]]},
  {"id": "sombra", "g": "Huesos y no muertos", "n": "Sombra", "t": "Mediano · no muerto", "cr": "1/2", "ca": 12, "pg": 27, "vel": 40, "ini": 2, "atq": "Draining Zarpazo +4 · 1d6+2", "i": "nomuerto", "srd": "srd-shadow", "a": [["Draining Zarpazo", 4, "1d6+2", "necrótico", 5, 0, 0, ""]]},
  {"id": "fantasma", "g": "Huesos y no muertos", "n": "Fantasma", "t": "Mediano · no muerto", "cr": "4", "ca": 11, "pg": 45, "vel": 5, "ini": 1, "atq": "Withering Touch +5 · 3d10+3 (multiataque)", "i": "nomuerto", "srd": "srd-ghost", "vuelo": 40, "a": [["Withering Touch", 5, "3d10+3", "necrótico", 5, 0, 0, ""]]},
  {"id": "gato", "g": "Animales domésticos", "n": "Gato", "t": "Diminuto · bestia", "cr": "0", "ca": 12, "pg": 2, "vel": 40, "ini": 2, "atq": "Arañazo +4 · 1", "i": "bestia", "srd": "srd-cat", "a": [["Arañazo", 4, "1", "cortante", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "mastin", "g": "Animales domésticos", "n": "Mastín", "t": "Mediano · bestia", "cr": "1/8", "ca": 12, "pg": 5, "vel": 40, "ini": 2, "atq": "Mordisco +3 · 1d6+1", "i": "bestia", "srd": "srd-mastiff", "a": [["Mordisco", 3, "1d6+1", "perforante", 5, 0, 0, ""]]},
  {"id": "caballo", "g": "Animales domésticos", "n": "Caballo de monta", "t": "Grande · bestia", "cr": "1/4", "ca": 11, "pg": 13, "vel": 60, "ini": 1, "atq": "Cascos +5 · 1d8+3", "i": "bestia", "srd": "srd-riding-horse", "a": [["Cascos", 5, "1d8+3", "contundente", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "caballo-tiro", "g": "Animales domésticos", "n": "Caballo de tiro", "t": "Grande · bestia", "cr": "1/4", "ca": 10, "pg": 15, "vel": 40, "ini": 0, "atq": "Cascos +6 · 1d4+4", "i": "bestia", "srd": "srd-draft-horse", "a": [["Cascos", 6, "1d4+4", "contundente", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "caballo-guerra", "g": "Animales domésticos", "n": "Caballo de guerra", "t": "Grande · bestia", "cr": "1/2", "ca": 11, "pg": 19, "vel": 60, "ini": 1, "atq": "Cascos +6 · 2d4+4", "i": "bestia", "srd": "srd-warhorse", "a": [["Cascos", 6, "2d4+4", "contundente", 5, 0, 0, ""]]},
  {"id": "poni", "g": "Animales domésticos", "n": "Poni", "t": "Mediano · bestia", "cr": "1/8", "ca": 10, "pg": 11, "vel": 40, "ini": 0, "atq": "Cascos +4 · 1d4+2", "i": "bestia", "srd": "srd-pony", "a": [["Cascos", 4, "1d4+2", "contundente", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "mula", "g": "Animales domésticos", "n": "Mula", "t": "Mediano · bestia", "cr": "1/8", "ca": 10, "pg": 11, "vel": 40, "ini": 0, "atq": "Cascos +4 · 1d4+2", "i": "bestia", "srd": "srd-mule", "a": [["Cascos", 4, "1d4+2", "contundente", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "cabra", "g": "Animales domésticos", "n": "Cabra", "t": "Mediano · bestia", "cr": "0", "ca": 10, "pg": 4, "vel": 40, "ini": 0, "atq": "Embestida +2 · 1", "i": "bestia", "srd": "srd-goat", "a": [["Embestida", 2, "1", "contundente", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "camello", "g": "Animales domésticos", "n": "Camello", "t": "Grande · bestia", "cr": "1/8", "ca": 10, "pg": 17, "vel": 50, "ini": -1, "atq": "Mordisco +4 · 1d4+2", "i": "bestia", "srd": "srd-camel", "a": [["Mordisco", 4, "1d4+2", "contundente", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "halcon", "g": "Animales domésticos", "n": "Halcón", "t": "Diminuto · bestia", "cr": "0", "ca": 13, "pg": 1, "vel": 10, "ini": 3, "atq": "Garras +5 · 1", "i": "bestia", "srd": "srd-hawk", "vuelo": 60, "a": [["Garras", 5, "1", "cortante", 5, 0, 0, ""]]},
  {"id": "cuervo", "g": "Animales domésticos", "n": "Cuervo", "t": "Diminuto · bestia", "cr": "0", "ca": 12, "pg": 2, "vel": 10, "ini": 2, "atq": "Pico +4 · 1", "i": "bestia", "srd": "srd-raven", "vuelo": 50, "a": [["Pico", 4, "1", "perforante", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "oso-negro", "g": "Animales salvajes", "n": "Oso negro", "t": "Mediano · bestia", "cr": "1/2", "ca": 11, "pg": 19, "vel": 30, "ini": 1, "atq": "Desgarrar +4 · 1d6+2 (multiataque)", "i": "bestia", "srd": "srd-black-bear", "nado": 30, "a": [["Desgarrar", 4, "1d6+2", "cortante", 5, 0, 0, ""]]},
  {"id": "oso-pardo", "g": "Animales salvajes", "n": "Oso pardo", "t": "Grande · bestia", "cr": "1", "ca": 11, "pg": 22, "vel": 40, "ini": 1, "atq": "Mordisco +5 · 1d8+3; Garra +5 · 1d4+3 (multiataque)", "i": "bestia", "srd": "srd-brown-bear", "a": [["Mordisco", 5, "1d8+3", "perforante", 5, 0, 0, ""], ["Garra", 5, "1d4+3", "cortante", 5, 0, 0, ""]]},
  {"id": "oso-polar", "g": "Animales salvajes", "n": "Oso polar", "t": "Grande · bestia", "cr": "2", "ca": 12, "pg": 42, "vel": 40, "ini": 2, "atq": "Desgarrar +7 · 1d8+5 (multiataque)", "i": "bestia", "srd": "srd-polar-bear", "nado": 40, "a": [["Desgarrar", 7, "1d8+5", "cortante", 5, 0, 0, ""]]},
  {"id": "huargo", "g": "Animales salvajes", "n": "Lobo terrible", "t": "Grande · bestia", "cr": "1", "ca": 14, "pg": 22, "vel": 50, "ini": 2, "atq": "Mordisco +5 · 1d10+3", "i": "bestia", "srd": "srd-dire-wolf", "a": [["Mordisco", 5, "1d10+3", "perforante", 5, 0, 0, ""]]},
  {"id": "jabali", "g": "Animales salvajes", "n": "Jabalí", "t": "Mediano · bestia", "cr": "1/4", "ca": 11, "pg": 13, "vel": 40, "ini": 0, "atq": "Cornada +3 · 1d6+1", "i": "bestia", "srd": "srd-boar", "a": [["Cornada", 3, "1d6+1", "perforante", 5, 0, 0, ""]]},
  {"id": "ciervo", "g": "Animales salvajes", "n": "Ciervo", "t": "Mediano · bestia", "cr": "0", "ca": 13, "pg": 4, "vel": 50, "ini": 3, "atq": "Embestida +2 · 1d4", "i": "bestia", "srd": "srd-deer", "a": [["Embestida", 2, "1d4", "contundente", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "alce", "g": "Animales salvajes", "n": "Alce", "t": "Grande · bestia", "cr": "1/4", "ca": 10, "pg": 11, "vel": 50, "ini": 0, "atq": "Embestida +5 · 1d6+3", "i": "bestia", "srd": "srd-elk", "a": [["Embestida", 5, "1d6+3", "contundente", 5, 0, 0, ""]]},
  {"id": "aguila", "g": "Animales salvajes", "n": "Águila", "t": "Pequeño · bestia", "cr": "0", "ca": 12, "pg": 4, "vel": 10, "ini": 2, "atq": "Garras +4 · 1d4+2", "i": "bestia", "srd": "srd-eagle", "vuelo": 60, "a": [["Garras", 4, "1d4+2", "cortante", 0, 0, 0, ""]]},
  {"id": "buho", "g": "Animales salvajes", "n": "Búho", "t": "Diminuto · bestia", "cr": "0", "ca": 11, "pg": 1, "vel": 5, "ini": 1, "atq": "Garras +3 · 1", "i": "bestia", "srd": "srd-owl", "vuelo": 60, "a": [["Garras", 3, "1", "cortante", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "buitre", "g": "Animales salvajes", "n": "Buitre", "t": "Mediano · bestia", "cr": "0", "ca": 10, "pg": 5, "vel": 10, "ini": 0, "atq": "Pico +2 · 1d4", "i": "bestia", "srd": "srd-vulture", "vuelo": 50, "a": [["Pico", 2, "1d4", "perforante", 5, 0, 0, ""]]},
  {"id": "murcielago", "g": "Animales salvajes", "n": "Murciélago", "t": "Diminuto · bestia", "cr": "0", "ca": 12, "pg": 1, "vel": 5, "ini": 2, "atq": "Mordisco +4 · 1", "i": "bestia", "srd": "srd-bat", "vuelo": 30, "a": [["Mordisco", 4, "1", "perforante", 5, 0, 0, ""]], "noCombatiente": true},
  {"id": "enjambre-murcielagos", "g": "Animales salvajes", "n": "Enjambre de murciélagos", "t": "Grande · enjambre de bestia", "cr": "1/4", "ca": 12, "pg": 11, "vel": 5, "ini": 2, "atq": "Mordiscos +4 · 2d4", "i": "bestia", "srd": "srd-swarm-of-bats", "vuelo": 30, "a": [["Mordiscos", 4, "2d4", "perforante", 5, 0, 0, ""]]},
  {"id": "enjambre-ratas", "g": "Animales salvajes", "n": "Enjambre de ratas", "t": "Mediano · enjambre de bestia", "cr": "1/4", "ca": 10, "pg": 14, "vel": 30, "ini": 0, "atq": "Mordiscos +2 · 2d4", "i": "bestia", "srd": "srd-swarm-of-rats", "a": [["Mordiscos", 2, "2d4", "perforante", 5, 0, 0, ""]]},
  {"id": "serpiente", "g": "Animales salvajes", "n": "Serpiente venenosa", "t": "Diminuto · bestia", "cr": "1/8", "ca": 12, "pg": 5, "vel": 30, "ini": 2, "atq": "Mordisco +4 · 1d4+2", "i": "bestia", "srd": "srd-venomous-snake", "nado": 30, "a": [["Mordisco", 4, "1d4+2", "perforante", 5, 0, 0, "1d6 veneno"]]},
  {"id": "constrictora", "g": "Animales salvajes", "n": "Serpiente constrictora", "t": "Grande · bestia", "cr": "1/4", "ca": 13, "pg": 13, "vel": 30, "ini": 2, "atq": "Mordisco +4 · 1d8+2", "i": "bestia", "srd": "srd-constrictor-snake", "nado": 30, "a": [["Mordisco", 4, "1d8+2", "perforante", 5, 0, 0, ""]]},
  {"id": "cocodrilo", "g": "Animales salvajes", "n": "Cocodrilo", "t": "Grande · bestia", "cr": "1/2", "ca": 12, "pg": 13, "vel": 20, "ini": 0, "atq": "Mordisco +4 · 1d8+2", "i": "bestia", "srd": "srd-crocodile", "nado": 30, "a": [["Mordisco", 4, "1d8+2", "perforante", 5, 0, 0, ""]]},
  {"id": "arana-gigante", "g": "Animales salvajes", "n": "Araña gigante", "t": "Grande · bestia", "cr": "1", "ca": 14, "pg": 26, "vel": 30, "ini": 3, "atq": "Mordisco +5 · 1d8+3", "i": "bestia", "srd": "srd-giant-spider", "a": [["Mordisco", 5, "1d8+3", "perforante", 5, 0, 0, "2d6 veneno"]]},
  {"id": "escorpion-gigante", "g": "Animales salvajes", "n": "Escorpión gigante", "t": "Grande · bestia", "cr": "3", "ca": 15, "pg": 52, "vel": 40, "ini": 1, "atq": "Garra +5 · 1d6+3; Aguijón +5 · 1d8+3 (multiataque)", "i": "bestia", "srd": "srd-giant-scorpion", "a": [["Garra", 5, "1d6+3", "contundente", 5, 0, 0, ""], ["Aguijón", 5, "1d8+3", "perforante", 5, 0, 0, "2d10 veneno"]]},
  {"id": "rana-gigante", "g": "Animales salvajes", "n": "Rana gigante", "t": "Mediano · bestia", "cr": "1/4", "ca": 11, "pg": 18, "vel": 30, "ini": 1, "atq": "Mordisco +3 · 1d6+2", "i": "bestia", "srd": "srd-giant-frog", "nado": 30, "a": [["Mordisco", 3, "1d6+2", "perforante", 5, 0, 0, ""]]},
  {"id": "leon", "g": "Animales salvajes", "n": "León", "t": "Grande · bestia", "cr": "1", "ca": 12, "pg": 22, "vel": 50, "ini": 2, "atq": "Desgarrar +5 · 1d8+3 (multiataque)", "i": "bestia", "srd": "srd-lion", "a": [["Desgarrar", 5, "1d8+3", "cortante", 5, 0, 0, ""]]},
  {"id": "tigre", "g": "Animales salvajes", "n": "Tigre", "t": "Grande · bestia", "cr": "1", "ca": 13, "pg": 30, "vel": 40, "ini": 3, "atq": "Desgarrar +5 · 2d6+3", "i": "bestia", "srd": "srd-tiger", "a": [["Desgarrar", 5, "2d6+3", "cortante", 5, 0, 0, ""]]},
  {"id": "pantera", "g": "Animales salvajes", "n": "Pantera", "t": "Mediano · bestia", "cr": "1/4", "ca": 13, "pg": 13, "vel": 50, "ini": 3, "atq": "Desgarrar +5 · 1d6+3", "i": "bestia", "srd": "srd-panther", "a": [["Desgarrar", 5, "1d6+3", "cortante", 5, 0, 0, ""]]},
  {"id": "hiena", "g": "Animales salvajes", "n": "Hiena", "t": "Mediano · bestia", "cr": "0", "ca": 11, "pg": 5, "vel": 50, "ini": 1, "atq": "Mordisco +2 · 1d6", "i": "bestia", "srd": "srd-hyena", "a": [["Mordisco", 2, "1d6", "perforante", 5, 0, 0, ""]]},
  {"id": "chacal", "g": "Animales salvajes", "n": "Chacal", "t": "Pequeño · bestia", "cr": "0", "ca": 12, "pg": 3, "vel": 40, "ini": 2, "atq": "Mordisco +1 · 1d4-1", "i": "bestia", "srd": "srd-jackal", "a": [["Mordisco", 1, "1d4-1", "perforante", 5, 0, 0, ""]]},
  {"id": "simio", "g": "Animales salvajes", "n": "Simio", "t": "Mediano · bestia", "cr": "1/2", "ca": 12, "pg": 19, "vel": 30, "ini": 2, "atq": "Fist +5 · 1d4+3 (multiataque)", "i": "bestia", "srd": "srd-ape", "a": [["Fist", 5, "1d4+3", "contundente", 5, 0, 0, ""]]},
  {"id": "elefante", "g": "Animales salvajes", "n": "Elefante", "t": "Enorme · bestia", "cr": "4", "ca": 12, "pg": 76, "vel": 40, "ini": -1, "atq": "Cornada +8 · 2d8+6 (multiataque)", "i": "bestia", "srd": "srd-elephant", "a": [["Cornada", 8, "2d8+6", "perforante", 5, 0, 0, ""]]},
  {"id": "tiburon-arrecife", "g": "Animales salvajes", "n": "Tiburón de arrecife", "t": "Mediano · bestia", "cr": "1/2", "ca": 12, "pg": 22, "vel": 5, "ini": 2, "atq": "Mordisco +4 · 2d4+2", "i": "bestia", "srd": "srd-reef-shark", "nado": 30, "a": [["Mordisco", 4, "2d4+2", "perforante", 5, 0, 0, ""]]},
  {"id": "tiburon", "g": "Animales salvajes", "n": "Tiburón cazador", "t": "Grande · bestia", "cr": "2", "ca": 12, "pg": 45, "vel": 5, "ini": 2, "atq": "Mordisco +6 · 3d6+4", "i": "bestia", "srd": "srd-hunter-shark", "nado": 40, "a": [["Mordisco", 6, "3d6+4", "perforante", 0, 0, 0, ""]]},
  {"id": "pulpo-gigante", "g": "Animales salvajes", "n": "Pulpo gigante", "t": "Grande · bestia", "cr": "1", "ca": 11, "pg": 45, "vel": 10, "ini": 1, "atq": "Tentáculos +5 · 2d6+3", "i": "bestia", "srd": "srd-giant-octopus", "nado": 60, "a": [["Tentáculos", 5, "2d6+3", "contundente", 10, 0, 0, ""]]},
  {"id": "cangrejo-gigante", "g": "Animales salvajes", "n": "Cangrejo gigante", "t": "Mediano · bestia", "cr": "1/8", "ca": 15, "pg": 13, "vel": 30, "ini": 1, "atq": "Garra +3 · 1d6+1", "i": "bestia", "srd": "srd-giant-crab", "nado": 30, "a": [["Garra", 3, "1d6+1", "contundente", 5, 0, 0, ""]]},
  {"id": "enjambre-insectos", "g": "Animales salvajes", "n": "Enjambre de insectos", "t": "Mediano · enjambre de bestia", "cr": "1/2", "ca": 11, "pg": 19, "vel": 20, "ini": 1, "atq": "Mordiscos +3 · 2d4+1", "i": "bestia", "srd": "srd-swarm-of-insects", "vuelo": 20, "a": [["Mordiscos", 3, "2d4+1", "veneno", 5, 0, 0, ""]]},
];

// Variantes propias (no están en el SRD): fichas completas, con números en la línea de las criaturas del SRD
const C = (FUE, DES, CON, INT, SAB, CAR, salv = {}) => Object.fromEntries(Object.entries({ FUE, DES, CON, INT, SAB, CAR }).map(([k, v]) => [k, [v, salv[k] ?? Math.floor((v - 10) / 2)]]));
const atk = (n, bono, dano, tipo, alcance = 5, rango = 0, largo = 0, extra = '') => ({ n, k: 'ataque', t: `${rango ? (alcance ? 'Cuerpo a cuerpo o a distancia' : 'A distancia') : 'Cuerpo a cuerpo'}: +${bono}${alcance ? `, alcance ${alcance} pies` : ''}${rango ? `, rango ${rango}${largo ? `/${largo}` : ''} pies` : ''}. Impacto: ${dano} ${tipo}${extra ? `. ${extra}` : ''}.`, at: [rango ? (alcance ? 'Melee or Ranged' : 'Ranged') : 'Melee', bono, alcance, rango, largo], d: [[dano, tipo]] });
export const NPD_VARIANTES = [
  { id: 'monje-guerrero', g: 'Templo', n: 'Monje guerrero', t: 'Mediano · humanoide', cr: '2', ca: 15, pg: 33, vel: 40, ini: 3, i: 'puno', atq: 'Golpe sin armas +5 · 1d8+3 (×3)', a: [['Golpe sin armas', 5, '1d8+3', 'contundente', 5, 0, 0, '']],
    car: C(11, 17, 12, 11, 15, 10, { DES: 5, SAB: 4 }), hab: 'Acrobacias +5, Perspicacia +4, Sigilo +5', sent: 'Percepción pasiva 12', idi: 'Común', pb: 2,
    rasgos: [['Defensa sin armadura', 'Mientras no lleva armadura ni escudo, suma su Sabiduría a la CA.']],
    acc: [{ n: 'Ataque múltiple', k: 'multi', t: 'Hace tres ataques sin armas; puede cambiar uno por Golpe aturdidor.' }, atk('Golpe sin armas', 5, '1d8+3', 'contundente'),
      { n: 'Golpe aturdidor', k: 'salv', t: 'Salvación de Constitución CD 12 contra una criatura que golpeó este turno. Si falla, queda Aturdida hasta el inicio del próximo turno del monje.', s: { car: 'CON', cd: 12, forma: 'uno', d: [], mitad: false, efecto: 'Aturdido hasta el inicio de su próximo turno' } }],
    adic: [{ n: 'Paso del viento', k: 'otro', t: 'Se Destraba o hace la acción de Correr.' }],
    reac: [{ n: 'Desviar proyectiles', k: 'otro', t: 'Cuando lo impacta un ataque a distancia, reduce el daño en 1d10+3.' }] },
  { id: 'enjambre-huesos', g: 'Huesos y no muertos', n: 'Enjambre de huesos', t: 'Mediano · enjambre de no muertos', cr: '1', ca: 12, pg: 27, vel: 20, ini: 1, i: 'nomuerto', atq: 'Huesos afilados +4 · 2d6+2', a: [['Huesos afilados', 4, '2d6+2', 'cortante', 5, 0, 0, '']],
    car: C(14, 12, 14, 3, 8, 3), sent: 'Visión en la oscuridad 60 pies; Percepción pasiva 9', idi: 'Ninguno', res: 'Perforante', inm: 'Veneno; Cansancio, Envenenado', vul: 'Contundente', pb: 2,
    rasgos: [['Falsa apariencia', 'Quieto, no se distingue de una pila de huesos.'], ['Enjambre', 'Puede ocupar el espacio de otra criatura y pasar por huecos de una pulgada. No recupera PG ni gana PG temporales.']],
    acc: [atk('Huesos afilados', 4, '2d6+2', 'cortante', 5, 0, 0, 'O 1d6+2 si al enjambre le queda la mitad de PG o menos'),
      { n: 'Remolino de huesos', k: 'salv', t: 'Salvación de Destreza CD 12, cada criatura en su espacio. Falla: 2d6 cortante y queda Derribada. Éxito: mitad del daño.', s: { car: 'DES', cd: 12, forma: 'aura', pies: 0, d: [['2d6', 'cortante']], mitad: true } }] },
  { id: 'vaca', g: 'Animales domésticos', n: 'Vaca', t: 'Grande · bestia', cr: '1/4', ca: 10, pg: 15, vel: 30, ini: 0, i: 'bestia', noCombatiente: true, atq: 'Cornada +4 · 1d6+2', a: [['Cornada', 4, '1d6+2', 'perforante', 5, 0, 0, '']],
    car: C(15, 9, 14, 2, 10, 4), sent: 'Percepción pasiva 10', idi: 'Ninguno', pb: 2, rasgos: [['Estampida', 'Si se asusta junto a otras, todas corren en la misma dirección.']], acc: [atk('Cornada', 4, '1d6+2', 'perforante')] },
  { id: 'buey', g: 'Animales domésticos', n: 'Buey', t: 'Grande · bestia', cr: '1/2', ca: 10, pg: 22, vel: 30, ini: -1, i: 'bestia', noCombatiente: true, atq: 'Cornada +5 · 1d8+3', a: [['Cornada', 5, '1d8+3', 'perforante', 5, 0, 0, '']],
    car: C(18, 8, 16, 2, 10, 5), sent: 'Percepción pasiva 10', idi: 'Ninguno', pb: 2, rasgos: [['Bestia de carga', 'Cuenta como Enorme para lo que puede cargar o arrastrar.']], acc: [atk('Cornada', 5, '1d8+3', 'perforante')] },
  { id: 'cerdo', g: 'Animales domésticos', n: 'Cerdo', t: 'Mediano · bestia', cr: '0', ca: 10, pg: 9, vel: 30, ini: 0, i: 'bestia', noCombatiente: true, atq: 'Mordisco +3 · 1d4+1', a: [['Mordisco', 3, '1d4+1', 'perforante', 5, 0, 0, '']],
    car: C(13, 10, 12, 2, 9, 4), sent: 'Percepción pasiva 9', idi: 'Ninguno', pb: 2, rasgos: [['Olfato agudo', 'Ventaja en Percepción con el olfato (encuentra trufas… y cadáveres).']], acc: [atk('Mordisco', 3, '1d4+1', 'perforante')] },
  { id: 'oveja', g: 'Animales domésticos', n: 'Oveja', t: 'Mediano · bestia', cr: '0', ca: 10, pg: 5, vel: 30, ini: 0, i: 'bestia', noCombatiente: true, atq: 'Topetazo +2 · 1d4', a: [['Topetazo', 2, '1d4', 'contundente', 5, 0, 0, '']],
    car: C(10, 10, 11, 2, 9, 5), sent: 'Percepción pasiva 9', idi: 'Ninguno', pb: 2, rasgos: [['Rebaño', 'Sigue a la oveja que tiene delante.']], acc: [atk('Topetazo', 2, '1d4', 'contundente')] },
  { id: 'gallina', g: 'Animales domésticos', n: 'Gallina', t: 'Diminuto · bestia', cr: '0', ca: 11, pg: 1, vel: 20, vuelo: 10, ini: 1, i: 'bestia', noCombatiente: true, atq: 'Picotazo +1 · 1', a: [['Picotazo', 1, '1', 'perforante', 5, 0, 0, '']],
    car: C(2, 12, 8, 2, 10, 4), sent: 'Percepción pasiva 10', idi: 'Ninguno', pb: 2, rasgos: [['Alboroto', 'Si ve un desconocido, cacarea: quien esté cerca debe superar Sigilo CD 12 para no ser oído.']], acc: [atk('Picotazo', 1, '1', 'perforante')] },
  { id: 'perro-pastor', g: 'Animales domésticos', n: 'Perro pastor', t: 'Mediano · bestia', cr: '1/8', ca: 12, pg: 6, vel: 40, ini: 2, i: 'bestia', atq: 'Mordisco +3 · 1d4+1', a: [['Mordisco', 3, '1d4+1', 'perforante', 5, 0, 0, '']],
    car: C(12, 14, 12, 3, 13, 7), hab: 'Percepción +5', sent: 'Percepción pasiva 15', idi: 'Ninguno', pb: 2, rasgos: [['Oído y olfato agudos', 'Ventaja en Percepción con el oído o el olfato.']], acc: [atk('Mordisco', 3, '1d4+1', 'perforante')] },
];
// Todos los NPD listos, con el grupo en que aparecen en la lista del DM
export const GRUPOS_NPD = ['Combate', 'Pueblo', 'Templo', 'Huesos y no muertos', 'Animales domésticos', 'Animales salvajes'];
export const TODOS_NPD = [...NPD_GENERICOS.map((x) => ({ g: 'Combate', ...x })), ...NPD_FAMILIAS, ...NPD_VARIANTES];

// Alcance cuerpo a cuerpo (para los ataques de oportunidad en el mapa): el mayor de sus ataques, o 5 pies
export const alcanceCuerpo = (base) => Math.max(5, ...((base.a || []).map((x) => Number(x[4]) || 0)));

// Solo lo que hace falta de la ficha (sin el id de la lista)
export const fichaDe = (b) => Object.fromEntries(Object.entries(b).filter(([k]) => ['n', 't', 'cr', 'ca', 'pg', 'vel', 'vuelo', 'nado', 'trepar', 'ini', 'car', 'hab', 'sent', 'idi', 'res', 'inm', 'vul', 'pb', 'rasgos', 'acc', 'adic', 'reac', 'leg', 'legUsos', 'equipo'].includes(k)));

// Filas para agregar a la mesa: «Goblin ×4» → Goblin 1…4 en el mismo grupo (comparten turno)
export function filasNpd(base, { cantidad = 1, nombre, lado = 'enemigo', oculto = false, pos = {}, ca, pg } = {}) {
  const n = Math.max(1, Math.min(20, Number(cantidad) || 1));
  const nom = (nombre || base.n).trim();
  const grupo = n > 1 ? `${nom}-${Date.now().toString(36)}` : null;
  const caF = Number(ca) || base.ca;
  const pgF = Number(pg) || base.pg;
  return Array.from({ length: n }, (_, i) => ({
    lado, grupo, oculto, pos,
    orden: i,
    datos: { sprite: spriteDe(base), nombre: n > 1 ? `${nom} ${i + 1}` : nom, sub: base.cr != null ? `${base.t} · VD ${base.cr}` : base.t, icono: base.i, salud: 'Ileso', condiciones: [], noCombatiente: !!base.noCombatiente, vuelo: base.vuelo || 0, alcance: alcanceCuerpo(base), grupoNombre: n > 1 ? nom : '' },
    // La ficha completa: la del SRD se busca por su id (no se copia); la de una criatura propia o variante va entera
    secreto: { pg: pgF, pgMax: pgF, ca: caF, vel: base.vel, iniMod: base.ini, atq: base.atq, ataques: base.a || null, notas: base.nota || '',
      ...(base.srd || String(base.id || '').startsWith('srd-') ? { srd: base.srd || base.id } : base.car || base.acc ? { bloque: fichaDe(base) } : {}) },
  }));
}
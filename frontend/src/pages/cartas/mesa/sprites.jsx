// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\sprites.jsx
// Prueba de pixel art: sprites de 16×16 dibujados a mano (propios), cada uno con su paleta. Se dibujan como SVG
// (rectángulos unidos por filas, sin suavizado), así pesan casi nada y escalan nítidos a cualquier tamaño.
// Además, plantillas por tipo de criatura que se colorean según cada monstruo (spriteDe), para que todo el
// bestiario, los NPD y los personajes tengan su sprite. Son el estilo del juego: el mapa y las listas siempre los usan.
import { SPRITES_OBJ } from './spritesObjetos';

export const SPRITES = {
  // La guarida (el lugar mismo, que juega en la iniciativa): una casa
  casa: { p: {"k": "#1b1420", "r": "#b5523a", "R": "#7a2f24", "w": "#d9c39a", "W": "#a8906a", "d": "#6b4626", "D": "#4a2e18", "y": "#f5c84a", "c": "#7a7068"}, f: [
    "................", ".......kk.......", "......kRRk..kk..", ".....kRrrRk.kck.", "....kRrrrrRkkck.", "...kRrrrrrrRkck.", "..kRrrrrrrrrRkk.", ".kRRRRRRRRRRRRk.", "..kwwwwwwwwwwk..", "..kwkkkwwkkkwk..", "..kwkyykwkyykk..", "..kwkkkwwkkkwk..", "..kwwwkddkwwwk..", "..kWwwkdDkwwWk..", "..kWWWkdDkWWWk..", "..kkkkkkkkkkkk.."
  ] },
  aldeano: { p: {"k": "#1b1420", "s": "#eab48c", "S": "#c4865e", "y": "#e0bb5e", "Y": "#a8842f", "b": "#8a6440", "B": "#4a3420", "p": "#5a4632"}, f: [
    "................", ".....kkkkkk.....", "....kyyyyyyk....", "..kkYYYYYYYYkk..", ".kYYYYYYYYYYYYk.", "...kssssssssk...", "...kssksskssk...", "...kSssssssSk...", "....kSssssSk....", "...kbbbbbbbbk...", "..kbbbbbbbbbbk..", "..ksBBBBBBBBsk..", "..kkbbbbbbbbkk..", "...kbbbkkbbbk...", "....kpp..ppk....", "....kkk..kkk....",
  ] },
  nina: { p: {"k": "#1b1420", "s": "#eab48c", "S": "#c4865e", "h": "#c2793a", "d": "#d0607a", "D": "#f2c6cf"}, f: [
    "................", "................", "....kkkkkkkk....", "...khhhhhhhhk...", "..khhhhhhhhhhk..", "..khsssssssshk..", "..khsskssksshk..", "..khSssssssShk..", "...khSssssShk...", "....kddddddk....", "...kddddddddk...", "..ksddddddddsk..", "..kkdDdDDdDdkk..", "...kddddddddk...", "....kss..ssk....", "....kk....kk....",
  ] },
  monja: { p: {"k": "#1b1420", "s": "#eab48c", "S": "#c4865e", "w": "#f4efe6", "K": "#2b2733", "g": "#d9b45a"}, f: [
    "................", ".....kkkkkk.....", "....kKKKKKKk....", "...kKwwwwwwKk...", "..kKwsssssswKk..", "..kKwsksskswKk..", "..kKwSssssSwKk..", "..kKKwSssSwKKk..", "..kKKKwwwwKKKk..", "..kKKKKKKKKKKk..", ".kKKKKKKKKKKKKk.", ".kKKKKgKKgKKKKk.", ".kKKKKKKKKKKKKk.", ".kKKKKKKKKKKKKk.", "..kKKKKKKKKKKk..", "...kkkkkkkkkk...",
  ] },
  monje: { p: {"k": "#1b1420", "s": "#eab48c", "S": "#c4865e", "o": "#d9822b", "O": "#a85a14"}, f: [
    "................", "................", ".....kkkkkk.....", "....kSSSSSSk....", "....kssssssk....", "...kssksskssk...", "...kssssssssk...", "....kSssssSk....", "..kkookookookk..", ".koooookkoooook.", "kssoooOOOOooossk", "ks.kooooooook.sk", "k..kOOOooOOOk..k", "...koookkoook...", "...kss.kk.ssk...", "...kkk....kkk...",
  ] },
  esqueleto: { p: {"k": "#1b1420", "w": "#f4efe6", "r": "#e0403a"}, f: [
    "................", ".....kkkkkk.....", "....kwwwwwwk....", "...kwwwwwwwwk...", "...kwkkwwkkwk...", "...kwkrkkrkwk...", "...kwwwwwwwwk...", "....kwkwwkwk....", ".....kkkkkk.....", "...kkwkwwkwkk...", "..kw.wkwwkw.wk..", "..kw.kwkkwk.wk..", "..k..wkwwkw..k..", ".....kwkkwk.....", "....kw.kk.wk....", "....kk....kk....",
  ] },
  huesos: { p: {"k": "#1b1420", "w": "#f4efe6", "W": "#c9c2b6"}, f: [
    "................", "................", "................", "................", "................", "................", "......kkkk......", ".....kwwwwk.....", "....kwkkwkwk....", "..k.kwwkwwwk.k..", ".kwk.kwwwwk.kwk.", "kwwwwkkkkkkwwwwk", "kWkwkwwkkwwkwkWk", ".kwwwkWWwkwwwWk.", "kWWkwWkkWwkWWwWk", ".kkkkkkkkkkkkkk.",
  ] },
  lobo: { p: {"k": "#1b1420", "g": "#8d8f99", "G": "#5c5e69", "e": "#f2c94c"}, f: [
    "................", "................", "...........kk...", "..........kgk...", ".kk......kggGkk.", "kgGk....kggggekk", ".kgGkkkkgggggGGk", "..kgggggggggkkk.", "..kgggggggggk...", "..kgggGGgggGk...", "..kGGgGGGGgGk...", "..kgkGk..kgkGk..", "..kgk.k..kgk.k..", "..kgk....kgk....", "..kkk....kkk....", "................",
  ] },
  gato: { p: {"k": "#1b1420", "o": "#e58b3a", "O": "#b45f1c", "e": "#6fcf5f", "T": "#f2a0a8"}, f: [
    "................", "................", "................", "...........k.k..", "..........kokok.", "..k.......kooook", ".kok......koekoe", "..kok....kooooTk", "...kokkkkoooook.", "...koooooooook..", "...kooOoOoOook..", "...koooooooook..", "...kokok..kokok.", "...kk.kk..kk.kk.", "................", "................",
  ] },
  vaca: { p: {"k": "#1b1420", "w": "#f4efe6", "n": "#3a3036", "p": "#f2a0a8", "e": "#1b1420"}, f: [
    "................", "................", ".........kk.kk..", ".........kwkkwk.", ".kkkkkkkkkwwwwwk", "kwwnnwwwnnwwekek", "kwnnnwwwnnnwwwwk", "kwwnwwwwwnwwpppk", "kwwwwwwnnwwwppk.", "kwnnwwwnnnwwwk..", ".kwwwwwwwwwwk...", ".kwkkwk.kwkkwk..", ".kwk.kk.kwk.kk..", ".knk....knk.....", ".kkk....kkk.....", "................",
  ] },
  gallina: { p: {"k": "#1b1420", "w": "#f4efe6", "W": "#c9c2b6", "r": "#e0403a", "y": "#e8a62a", "e": "#1b1420"}, f: [
    "................", "................", "........rr......", ".......krrk.....", "......kwwwk.....", "......kwekyy....", "..k...kwwwkyk...", ".kwk..kwwwk.....", ".kwwkkwwwwwk....", ".kwwwwwwWwwk....", "..kwwwwWWwwk....", "...kwwwwwwk.....", "....kkkkkk......", ".....y..y.......", "....yy.yy.......", "................",
  ] },
  cofre: { p: {"k": "#1b1420", "b": "#8a5a2e", "B": "#6b4220", "g": "#c9a14a", "y": "#f2d266"}, f: [
    "................", "................", "..kkkkkkkkkkkk..", ".kbbbbbbbbbbbbk.", ".kbBbbbbbbbbBbk.", ".kggggggggggggk.", ".kbbbbbkkbbbbbk.", ".kkkkkkyykkkkkk.", ".kbbbbbyybbbbbk.", ".kbBbbbkkbbbBbk.", ".kbbbbbbbbbbbbk.", ".kggggggggggggk.", ".kbbbbbbbbbbbbk.", ".kkkkkkkkkkkkkk.", "................", "................",
  ] },
  bote: { p: {"k": "#1b1420", "b": "#7a5230", "B": "#a57a4a"}, f: [
    "................", "......kkkk......", ".....kbbbbk.....", "....kbBBBBbk....", "....kbBBBBbk....", "...kbbkkkkbbk...", "...kbBBBBBBbk...", "...kbBBBBBBbk...", "...kbkkkkkkbk...", "...kbBBBBBBbk...", "...kbBBBBBBbk...", "...kbkkkkkkbk...", "...kbBBBBBBbk...", "....kbbbbbbk....", ".....kkkkkk.....", "................",
  ] },
};

// Qué sprite usa cada NPD de la lista (los que no están, siguen con su ícono)
export const SPRITE_DE_NPD = {
  aldeano: 'aldeano', granjero: 'aldeano', posadero: 'aldeano', mercader: 'aldeano', pescador: 'aldeano', lenador: 'aldeano', cazador: 'aldeano', mendigo: 'aldeano', civil: 'aldeano',
  nino: 'nina', nina: 'nina', monja: 'monja', abadesa: 'monja', 'monje-guerrero': 'monje', 'monje-convento': 'monje',
  esqueleto: 'esqueleto', 'srd-skeleton': 'esqueleto', 'pila-huesos': 'huesos', lobo: 'lobo', huargo: 'lobo', 'srd-wolf': 'lobo', 'srd-dire-wolf': 'lobo',
  gato: 'gato', 'srd-cat': 'gato', vaca: 'vaca', buey: 'vaca', gallina: 'gallina',
};
// Objetos del mapa que tienen sprite
// Objetos con sprite propio: los hechos a mano (cofre, bote, huesos) y todos los de spritesObjetos.js
Object.entries(SPRITES_OBJ).forEach(([k, v]) => { if (!SPRITES[k]) SPRITES[`obj-${k}`] = v; });
// Sauce: el mismo árbol con hojas de verde amarillento y ramas que caen (otra paleta)
if (SPRITES_OBJ.arbol) SPRITES['obj-sauce'] = { ...SPRITES_OBJ.arbol, p: { ...SPRITES_OBJ.arbol.p, v: '#7a9a3a', V: '#a8c45e', u: '#4a6a22' } };
// Los lugares destacados usan el dibujo de su objeto chico, más grande (16 px por casilla siguen siendo pixel art)
export const GRANDES = { arbolgrande: 'obj-arbol', sauce: 'obj-sauce', arbolmuerto: 'obj-arbolseco', penasco: 'obj-roca', estatuagrande: 'obj-estatua', monolito: 'obj-obelisco', altarmayor: 'obj-altar', fuentegrande: 'obj-fuente', portalgrande: 'obj-portal', pozoantiguo: 'obj-pozo', ruinas: 'obj-escombros', cristalgrande: 'obj-cristal', fogatagrande: 'obj-fogata' };
export const SPRITE_DE_OBJETO = { ...Object.fromEntries(Object.keys(SPRITES_OBJ).map((k) => [k, `obj-${k}`])), cofre: 'cofre', bote: 'bote', huesos: 'huesos', ...Object.fromEntries(Object.entries(GRANDES).filter(([, v]) => SPRITES[v])) };


// Plantillas por tipo de criatura (16×16). Letras: k contorno, a color principal, b secundario, c detalle,
// e ojos, s piel, w claro (hueso, plumas, barba), m metal; en mayúscula, su sombra.
export const PLANTILLAS = {
  humano: ["................", "................", ".....kkkkkk.....", "....kbbbbbbk....", "...kbbbbbbbbk...", "...kbssssssbk...", "...kbskssksbk...", "...kbSssssSbk...", "....kSssssSk....", "...kaaaaaaaak...", "..kaaaAaaAaaak..", "..ksccccccccsk..", "..kkaaaaaaaakk..", "...kBBBkkBBBk...", "....kBB..BBk....", "....kkk..kkk...."],
  capucha: ["................", ".....kkkkkk.....", "....kaaaaaak....", "...kaaaaaaaak...", "..kaAAAAAAAAak..", "..kaASSSSSSAak..", "..kaASeSSeSAak..", "..kaASSSSSSAak..", "..kaAASSSSAAak..", "..kaaaaaaaaaak..", ".kaaaaAaaAaaaak.", ".kaaaaccccaaaak.", ".ksaaaaaaaaaask.", ".kaaaaAaaAaaaak.", ".kaaaaAaaAaaaak.", "..kkkkkkkkkkkk.."],
  armadura: ["......kkkk......", ".....kcccck.....", "....kmmmmmmk....", "...kmmmmmmmmk...", "...kmMMMMMMmk...", "...kmkkkkkkmk...", "...kmmmmmmmmk...", "....kMMmmMMk....", "..kkmmmmmmmmkk..", ".kmmaaaaaaaammk.", ".kmMaaaaaaaaMmk.", ".kskaacaacaaksk.", ".kk.aaaaaaaa.kk.", "...kMMMkkMMMk...", "....kmm..mmk....", "....kkk..kkk...."],
  mago: ["................", ".......kk.......", "......kaak......", ".....kaaaak.....", ".....kaccak.....", "....kaaaaaak....", "..kkkaaaaaakkk..", ".kaaaaaaaaaaaak.", "...kssssssssk...", "...kssksskssk...", "...kwwwwwwwwk...", "..kawwwwwwwwak..", ".kaaawwwwwwaaak.", ".ksaaawwwwaaask.", ".kaaaaAaaAaaaak.", "..kkkkkkkkkkkk.."],
  goblin: ["................", "................", "................", "................", "....kkkkkkkk....", "k..kssssssssk..k", "ksksssessesssksk", ".ksSssssssssSsk.", "..kSSssssssSSk..", "...kkSSSSSSkk...", "...kaaaaaaaak...", "..ksaaAaaAaask..", "..kkaaaaaaaakk..", "....kBB..BBk....", "....kBB..BBk....", "....kkk..kkk...."],
  gigante: ["....kkkkkkkk....", "...kbbbbbbbbk...", "...kssssssssk...", "...kskssssksk...", "...kSssssssSk...", "....kSkkkkSk....", "..kksssssssskk..", ".ksssssSSsssssk.", "ksssSssssssSsssk", "ksskaaaaaaaakssk", "ksskaaaaaaaakssk", "kSSkaAaaaaAakSSk", ".kk.kssSSssk.kk.", "....kss..ssk....", "....kss..ssk....", "...kkkk..kkkk..."],
  fantasma: ["................", ".....kkkkkk.....", "....kwwwwwwk....", "...kwwwwwwwwk...", "...kwwwwwwwwk...", "...kwekwwkewk...", "..kwwwwwwwwwwk..", "..kwwwkkkkwwwk..", ".kwwwwwwwwwwwwk.", ".kwWwwwwwwwwWwk.", "kwwWwwwWWwwwWwwk", "kwWwwwWwwWwwwWwk", "kwwWwWwwwwWwWwwk", ".kwk.kwkkwk.kwk.", "..k...kkkk...k..", "................"],
  cieno: ["................", "................", "................", "................", "................", "................", "......kkkk......", "....kkaaaakk....", "...kaaaaaaaak...", "..kaawaaaawaak..", "..kaaaaaaaaaak..", ".kaaeaaaaaaeaak.", ".kaaaaAaaAaaaak.", "kaaaAAAaaAAAaaak", "kAAAAAAAAAAAAAAk", ".kkkkkkkkkkkkkk."],
  elemental: ["......kkkk......", ".k...kcaack...k.", "kck.kcaaaack.kck", "kak.kaaaaaak.kak", ".kakaaaaaaaakak.", "..kaaaeaaeaaak..", "..kaaaaaaaaaak..", ".kaaAaaaaaaAaak.", "kaakAaaaaaaAkaak", "kak.kAaaaaAk.kak", ".k..kaaAAaak..k.", "....kaAaaAak....", "...kaaAAAAaak...", "...kAAAAAAAAk...", "..kAAAAAAAAAAk..", "..kkkkkkkkkkkk.."],
  hongo: ["....kkkkkkkk....", "..kkaaaaaaaakk..", ".kaacaaaaaacaak.", "kaaaaaaaaaaaaaak", "kacaaaaaaaaaacak", "kaaaaaaaaaaaaaak", ".kkkkkkkkkkkkkk.", "....kwwwwwwk....", "....kwewwewk....", "....kwwwwwwk....", "..kbkwwwwwwkbk..", "...kkwwwwwwkk...", "....kwwwwwwk....", "....kWWWWWWk....", "...kBBBBBBBBk...", "..kkkkkkkkkkkk.."],
  golem: ["................", "....kkkkkkkk....", "....kaaaaaak....", "....kaeaaeak....", "....kAAAAAAk....", "..kkkkkkkkkkkk..", ".kaaaaaaaaaaaak.", "kaaAaaaaaaaaAaak", "kaAkaacaacaakAak", "kaakaaaaaaaakaak", "kAAkAAAAAAAAkAAk", ".kk.kaaaaaak.kk.", "....kaaaaaak....", "...kaak..kaak...", "...kAAk..kAAk...", "...kkkk..kkkk..."],
  demonio: ["...k........k...", "...kc......ck...", "....kckkkkck....", "kk..kaaaaaak..kk", "kbk.kaeaaeak.kbk", "kbbkkaaaaaakkbbk", "kbbbkaAkkAakbbbk", "kbbkaaaaaaaakbbk", "kbkaaaaaaaaaakbk", "kbkaaAaaaaAaakbk", ".kkaaaaaaaaaakk.", "..kaacaaaacaak..", "...kaaaaaaaak...", "...kaak..kaak...", "...kAAk..kAAk...", "..kkkk....kkkk.."],
  murcielago: ["................", "................", "................", "................", "k....k.kk.k....k", "kak..kaaaak..kak", "kaak.keaaek.kaak", "kaaakaaaaaakaaak", "kaaaaaaaaaaaaaak", ".kaAkaaaaaakAak.", "..kk.kaAAak.kk..", ".....kk..kk.....", "................", "................", "................", "................"],
  arana: ["................", "................", "...k........k...", "k..k........k..k", ".k..k..kk..k..k.", "..k.kkkkkkkk.k..", "kk.kaaaaaaaak.kk", "..kaaaeeeeaaak..", "..kaaaaaaaaaak..", "kkkaAaaaaaaAakkk", "...kaaAaaAaak...", ".kk.kAAAAAAk.kk.", "k...kaaaaaak...k", "...k.kaaaak.k...", "..k...kkkk...k..", "................"],
  pulpo: ["................", ".....kkkkkk.....", "....kaaaaaak....", "...kaaaaaaaak...", "..kaaaaaaaaaak..", "..kaaawwwwaaak..", "..kaaaweewaaak..", "..kaaawwwwaaak..", "..kaaaaaaaaaak..", "...kaAaaaaAak...", "..kakakaakakak..", ".kak.kakkak.kak.", ".ka..ka..ak..ak.", "kak.kak..kak.kak", "kk..kk....kk..kk", "................"],
  ave_vuelo: ["................", "................", "......kkkk......", ".....kwwwwk.....", "k....kweewk....k", "ak...kwbbwk...ka", "aak..kkbbkk..kaa", "aaakkaaaaaakkaaa", "aaaaaaaaaaaaaaaa", ".aAAaaaaaaaaAAa.", "..kAAaaaaaaAAk..", "...kkaaAAaakk...", ".....kAAAAk.....", "......kbbk......", ".....kb..bk.....", "................"],
  cuadrupedo: ["................", "................", "...........kk...", "..........kak...", ".kk......kaaAkk.", "kaAk....kaaaaekk", ".kaAkkkkaaaaaAAk", "..kaaaaaaaaakkk.", "..kaaaaaaaaak...", "..kaaaAAaaaAk...", "..kAAaAAAAaAk...", "..kakAk..kakAk..", "..kak.k..kak.k..", "..kak....kak....", "..kkk....kkk....", "................"],
  felino: ["................", "................", "................", "...........k.k..", "..........kakak.", "..k.......kaaaak", ".kak......kaekae", "..kak....kaaaack", "...kakkkkaaaaak.", "...kaaaaaaaaak..", "...kaaAaAaAaak..", "...kaaaaaaaaak..", "...kakak..kakak.", "...kk.kk..kk.kk.", "................", "................"],
  bovino: ["................", "................", ".........kk.kk..", ".........kakkak.", ".kkkkkkkkkaaaaak", "kaabbaaabbaaekek", "kabbbaaabbbaaaak", "kaabaaaaabaaccck", "kaaaaaabbaaacck.", "kabbaaabbbaaak..", ".kaaaaaaaaaak...", ".kakkak.kakkak..", ".kak.kk.kak.kk..", ".kBk....kBk.....", ".kkk....kkk.....", "................"],
  caballo: ["................", "...........kk...", "..........kaak..", ".........kbaaak.", "........kbbaeak.", "........kbaaaaak", ".kk.....kbaakkk.", "kbbkkkkkkaaak...", "kbkaaaaaaaaak...", ".kaaaaaaaaaak...", ".kaaaaaaaAAk....", ".kaAk...kaAk....", ".kak.....kak....", ".kak.....kak....", ".kck.....kck....", ".kkk.....kkk...."],
  oso: ["................", "................", "................", "...........kk.k.", "..kkkkkkk.kaakak", ".kaaaaaaakaaaaak", "kaaaaaaaaaaaeaak", "kaaaaaaaaaaaacck", "kaaaaAAaaaaaacck", "kaaaAAAAaaaaakk.", "kAaaAAAAAaaak...", ".kaak..kaak.....", ".kaak..kaak.....", ".kAAk..kAAk.....", ".kkkk..kkkk.....", "................"],
  ave: ["................", "................", "........cc......", ".......kcck.....", "......kaaak.....", "......kaebb.....", "..k...kaaakbk...", ".kak..kaaak.....", ".kaakkaaaaak....", ".kaaaaaaAaak....", "..kaaaaAAaak....", "...kaaaaaak.....", "....kkkkkk......", ".....b..b.......", "....bb.bb.......", "................"],
  serpiente: ["................", "................", "..........kkk...", ".........kaaak..", "........kaaeak..", "........kaaaakcc", "........kaaak...", "....kkkkkaak....", "...kaaaaaaak....", "..kaAAAAaaak....", "..kaak..kaak....", "..kaaakkaaak....", "...kaaaaaaak.kk.", "....kkaaaaakkak.", ".......kkkkaaak.", "...........kkk.."],
  pez: ["................", "................", "................", "......kkkk......", "....kkaaaakk....", "k..kaaaaaaaak...", "kk.kaaaAaaaaak..", "kak.kaaaAaaaeak.", "kaakaaaaaAaaaak.", "kaak.kaaaaaaccak", "kak.kaaAAAAaaak.", "kk..kkaaaaaakk..", "k.....kkkkkk....", "................", "................", "................"],
  dragon: ["................", "....kk..........", "...kbbk....kk...", "..kbbbbk..kaak..", ".kbbbbbbkkaaeak.", ".kbbbbbbkaaaaaak", "kbbbbbkkaaacckk.", "kbbkkkaaaaak....", "...kaaaaaaak....", "..kaaaaAaaak....", ".kaaaaAAaaak.k..", "kaakkaaAak.kak..", "aak.kaak..kaak..", "ak..kak..kaak...", "k...kkk..kkk....", "................"],
  esqueleto: ["................", ".....kkkkkk.....", "....kwwwwwwk....", "...kwwwwwwwwk...", "...kwkkwwkkwk...", "...kwkekkekwk...", "...kwwwwwwwwk...", "....kwkwwkwk....", ".....kkkkkk.....", "...kkwkwwkwkk...", "..kw.wkwwkw.wk..", "..kw.kwkkwk.wk..", "..k..wkwwkw..k..", ".....kwkkwk.....", "....kw.kk.wk....", "....kk....kk...."],
  zombi: ["................", "................", ".....kkkkkk.....", "....kbbbbbbk....", "...kbbssssbbk...", "...ksSssssSsk...", "...kssekkessk...", "...kSssssssSk...", "....kSkkkkSk....", "...kaaaaaaaak...", "..kaaAaaaaAaak..", "..ksaAaaaaAask..", "..kkaaAaaAaakk..", "...kBBBkkBBBk...", "....kBB..BBk....", "....kkk..kkk...."],
};

// ---------- Colores
const oscuro = (h, f = 0.68) => `#${[1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('')}`;
const BASE = { k: '#1b1420', e: '#1b1420', a: '#8a6440', b: '#6b3f22', c: '#d9b45a', s: '#eab48c', w: '#f4efe6', m: '#9aa3ad' };
export function paletaCompleta(p) {
  const r = { ...BASE, ...p };
  'abswm'.split('').forEach((k) => { if (!p[k.toUpperCase()]) r[k.toUpperCase()] = oscuro(r[k]); });
  return r;
}
// «plantilla:a=#c0392b,b=#8a1e1e» ↔ { t, p }
const clave = (t, p = {}) => `${t}:${Object.entries(p).map(([k, v]) => `${k}=${v}`).join(',')}`;
function leerClave(k) {
  const [t, resto = ''] = String(k).split(':');
  return { t, p: Object.fromEntries(resto.split(',').filter(Boolean).map((x) => x.split('='))) };
}

// ---------- Qué plantilla y colores le tocan a cada criatura (por nombre, tipo e id, en inglés o castellano)
const COLOR_DRAGON = { red: ['#c0392b', '#8a1e1e'], blue: ['#2f6fc9', '#1e3f7a'], green: ['#3f8f3a', '#245a22'], black: ['#3a3a44', '#1e1e26'], white: ['#e8eef2', '#9fb4c2'], gold: ['#e0b23a', '#a8742a'], silver: ['#b8c2cc', '#7a8a9a'], bronze: ['#a8743a', '#6a4a22'], brass: ['#c9a14a', '#8a6a2a'], copper: ['#b8693a', '#7a3f22'] };
const REGLAS = [
  // [expresión, plantilla, colores]
  [/mimic|mímico/, 'mano:cofre'],
  [/enjambre de huesos|pila de huesos|pila huesos|enjambre huesos/, 'mano:huesos'],
  [/bugbear/, 'gigante', { s: '#a8743a', b: '#6b4a2a', a: '#5a3a22' }],
  [/tarrasque/, 'dragon', { a: '#6b5a3a', b: '#4a3a22', c: '#e8e0d0' }],
  [/nightmare|pesadilla/, 'caballo', { a: '#1e1e26', b: '#f08a24', c: '#f08a24', e: '#f08a24' }],
  [/gargoyle|g[aá]rgola/, 'demonio', { a: '#7a7a80', b: '#4a4a52', c: '#5a5a60', e: '#f2d266' }],
  [/drider/, 'arana', { a: '#2a2a33', e: '#e8e0f2' }],
  [/bulette/, 'pez', { a: '#6a7a8a', c: '#e8e0d0' }],
  [/winter wolf/, 'cuadrupedo', { a: '#e8eef2', e: '#3a8ad0' }],
  [/ice mephit/, 'elemental', { a: '#9fd8f0', c: '#ffffff', e: '#1b3a50' }],
  [/\b(hill|stone|frost|fire|cloud|storm) giant\b/, 'gigante'],
  [/dragon turtle/, 'pez', { a: '#3f7a5a', c: '#d9b45a' }],
  [/pseudodragon/, 'dragon', { a: '#b86a3a', b: '#7a3f22', c: '#f2d266' }],
  [/wyvern/, 'dragon', { a: '#6b5a3a', b: '#4a3a22', c: '#d9d0b0' }],
  [/half-dragon/, 'armadura', { a: '#8a1e1e', m: '#6a6a72', c: '#f2d266' }],
  [/dragon|wyrmling/, 'dragon'],
  [/skeleton|esqueleto/, 'esqueleto', { e: '#e0403a' }],
  [/mummy|momia/, 'zombi', { s: '#d8cfa8', a: '#c9bf96', b: '#a89e78', e: '#5fd0e0' }],
  [/lich/, 'capucha', { a: '#4a2a6a', S: '#1b1420', e: '#5fd0e0', c: '#f2d266' }],
  [/vampire|vampiro/, 'capucha', { a: '#2a1a24', S: '#d8cfd8', e: '#e0403a', c: '#8a1e1e' }],
  [/shadow|sombra/, 'fantasma', { w: '#3a3346', W: '#241f2e', e: '#e8e0f2' }],
  [/wraith|specter|espectro|aparici/, 'fantasma', { w: '#5a5068', W: '#3a3346', e: '#e0403a' }],
  [/ghost|fantasma|will.o|wisp|banshee/, 'fantasma', { w: '#cfe6f2', e: '#1b3a50' }],
  [/zombie|zombi|ghoul|ghast|necr[oó]fago|wight|tumulario/, 'zombi', { s: '#8aa86a', a: '#5a6a4a', b: '#3a3a2a', e: '#e0403a' }],
  [/black pudding/, 'cieno', { a: '#2a2a33', w: '#5a5a66', e: '#e0403a' }],
  [/gray ooze/, 'cieno', { a: '#8a8a90', w: '#c8c8d0' }],
  [/ochre|jelly/, 'cieno', { a: '#c99a3a', w: '#f2d266' }],
  [/gelatinous/, 'cieno', { a: '#6fd0c0', w: '#d8fff8' }],
  [/fire|magma|salamander|azer|efreeti|magmin|hell hound|fuego/, 'elemental', { a: '#f08a24', c: '#ffe36a', e: '#fff6c0' }],
  [/water elemental|steam|merrow|agua/, 'elemental', { a: '#3a8ad0', c: '#bfe8ff', e: '#ffffff' }],
  [/air elemental|djinni|invisible stalker|aire/, 'elemental', { a: '#a8c8d8', c: '#ffffff', e: '#2a4a6a' }],
  [/earth elemental|xorn|dust mephit|galeb/, 'elemental', { a: '#8a6a4a', c: '#c9a14a', e: '#ffe36a' }],
  [/ice devil/, 'demonio', { a: '#9fd8f0', b: '#5a8aa8', c: '#ffffff', e: '#1b3a50' }],
  [/golem|gólem|shield guardian/, 'golem'],
  [/animated armor|armadura animada|helmed/, 'armadura', { a: '#3a3a44', m: '#8a8a95', c: '#5fd0e0' }],
  [/flying sword|rug of smothering|crawling claw/, 'golem', { a: '#8a6a4a', c: '#e0403a' }],
  [/deva|planetar|solar|angel|ángel/, 'demonio', { a: '#f2e6c8', b: '#ffffff', B: '#d8dce8', c: '#f2d266', e: '#3a8ad0' }],
  [/unicorn|pegasus|unicornio/, 'caballo', { a: '#f4efe6', b: '#d8c8f0', c: '#f2d266' }],
  [/couatl/, 'serpiente', { a: '#3fa88a', c: '#f2d266' }],
  [/imp\b|diablillo|quasit/, 'demonio', { a: '#c0392b', b: '#5a1a20' }],
  [/hezrou|vrock|nalfeshnee/, 'demonio', { a: '#5f7a3a', b: '#3a4a22', e: '#e0403a' }],
  [/lemure|dretch/, 'cieno', { a: '#c08a8a', e: '#1b1420' }],
  [/succubus|incubus|erinyes|rakshasa/, 'humano', { b: '#2a1a24', a: '#5a1a4a', c: '#e0403a', s: '#d89a8a' }],
  [/devil|demon|balor|marilith|glabrezu|pit fiend|nightmare|diablo|demonio/, 'demonio'],
  [/hag|bruja/, 'capucha', { a: '#3f6a3a', S: '#7fa86a', e: '#f2d266' }],
  [/goblin|kobold|hobgoblin|gnoll|grimlock/, 'goblin'],
  [/treant|shrub|tree|árbol|blight|shambling/, 'hongo', { a: '#3f7a2c', c: '#5f9a3a', w: '#8a5a2e', W: '#5a3a1e', b: '#3f7a2c', e: '#f2d266' }],
  [/fungus|shrieker|violet|myconid|hongo/, 'hongo', { a: '#8a4aa8', c: '#e8d8f0' }],
  [/kraken|octopus|pulpo|aboleth|beholder|gibbering|otyugh|roper/, 'pulpo'],
  [/cloaker|darkmantle|bat\b|bats|murci/, 'murcielago'],
  [/spider|araña|ettercap|scorpion|escorpi|centipede|wasp|beetle|crab|cangrejo|insect|stirge|chuul|ankheg|rust monster/, 'arana'],
  [/owlbear|bear|oso/, 'oso'],
  [/griffon|hippogriff|roc\b|harpy|eagle|águila|hawk|halc|owl\b|búho|raven|cuervo|vulture|buitre|pteranodon|cockatrice|peryton/, 'ave_vuelo'],
  [/chicken|gallina|axe beak/, 'ave'],
  [/snake|serpiente|serpent|naga|hydra|purple worm|remorhaz|behir|basilisk|crocodile|cocodrilo|lizard/, 'serpiente'],
  [/shark|tiburón|fish|pez|whale|piranha|seahorse|plesiosaur|archelon|sahuagin/, 'pez'],
  [/lion|león|tiger|tigre|panther|pantera|cat\b|gato|saber|manticore|chimera|sphinx|lamia|displacer/, 'felino'],
  [/horse|caballo|pony|poni|mule|mula|elk|alce|deer|ciervo|camel|camello|centaur|warhorse|nightmare|giraffe/, 'caballo'],
  [/elephant|elefante|mammoth|rhinoceros|triceratops|ankylosaurus|hippopotamus|gorgon|cow|vaca|buey|ox\b|bull/, 'bovino'],
  [/wolf|lobo|dog|perro|mast[ií]n|jackal|chacal|hyena|hiena|boar|jabal[ií]|goat|cabra|badger|weasel|rat\b|rata|frog|\brana\b|toad|death dog|worg|blink|allosaurus|tyrannosaurus|cerdo|oveja/, 'cuadrupedo'],
  [/bugbear|ogre|ogro|troll|ettin|cyclops|\boni\b|minotaur|yeti/, 'gigante'],
  [/ape|simio|baboon/, 'gigante', { s: '#6b4a2a', b: '#3a2a1a', a: '#6b4a2a' }],
  [/cultist|cultista|fanatic/, 'capucha', { a: '#8b1e2b', e: '#f5c542', S: '#2a1a20' }],
  [/priest|sacerdote|acolyte|monja|nun|abad|cl[eé]rigo/, 'capucha', { a: '#ece6d6', A: '#bdb29a', S: '#eab48c', e: '#1b1420', c: '#d9b45a' }],
  [/druid|druida/, 'capucha', { a: '#3f6a3a', S: '#eab48c', e: '#1b1420', c: '#8a5a2e' }],
  [/mage|mago|archmage|apprentice|aprendiz|wizard|warlock/, 'mago'],
  [/knight|caballero|guard|guardia|veteran|soldier|warrior|gladiator|captain|capit[aá]n|sentinel/, 'armadura'],
  [/assassin|asesino|spy|esp[ií]a|scout|cazador|explorador/, 'capucha', { a: '#2a2a33', S: '#eab48c', e: '#1b1420', c: '#6b4a2a' }],
  [/pirate|pirata/, 'humano', { b: '#c0392b', a: '#e8e0d0', B: '#3a2a22', c: '#3a2a22' }],
  [/bandit|bandido|thug|matón|maton|tough|berserker|merc/, 'humano', { b: '#3a2a1a', a: '#6b4a2a', c: '#8a1e1e' }],
  [/noble|duque|barón|baron|rey|reina/, 'humano', { b: '#e0b23a', a: '#5a2a7a', c: '#e0b23a' }],
  [/merfolk|sirena/, 'humano', { b: '#3a8ad0', s: '#9fd8c8', a: '#3fa88a' }],
  [/dryad|dr[ií]ade|sprite|pixie|satyr|s[aá]tiro|nymph/, 'humano', { b: '#5f9a3a', s: '#c8e0a8', a: '#3f7a2c', c: '#e8a0c0' }],
  [/medusa/, 'humano', { b: '#3f8f3a', s: '#a8c88a', a: '#5a6a3a' }],
  [/doppelganger/, 'humano', { b: '#8a8a95', s: '#c8c8d0', a: '#5a5a66' }],
  [/werewolf|wererat|wereboar|weretiger|werebear/, 'gigante', { s: '#6b5a4a', b: '#3a2a1a', a: '#5a4a3a' }],
];
const PALETA_TIPO = { dragon: { c: '#f2d266', e: '#f2d266' }, demonio: { a: '#b8302a', b: '#4a1a20', c: '#f2d266', e: '#ffe36a' }, golem: { a: '#8a8580', c: '#5fd0e0', e: '#5fd0e0' }, goblin: { s: '#7fa83a', e: '#e8d24a', a: '#6b4a2a' }, gigante: { s: '#b08a6a', a: '#6b4a2a' },
  pulpo: { a: '#8a4aa8' }, murcielago: { a: '#4a3a4a', e: '#e03a3a' }, arana: { a: '#3a3036', e: '#e03a3a' }, oso: { a: '#6b4226', c: '#2a1a10' }, ave_vuelo: { a: '#6b4a2a', w: '#f4efe6', b: '#e8a62a' }, ave: { a: '#f4efe6', c: '#e0403a', b: '#e8a62a' },
  serpiente: { a: '#4f8a3a', c: '#e0403a', e: '#f2d266' }, pez: { a: '#6f8fa8', c: '#f4efe6' }, felino: { a: '#d9a43a', c: '#f2a0a8', e: '#6fcf5f' }, caballo: { a: '#8a5a2e', b: '#3a2a1a', c: '#2a1a10' },
  bovino: { a: '#8a8a90', b: '#8a8a90', c: '#5a5a60' }, cuadrupedo: { a: '#8d8f99', e: '#f2c94c' }, mago: { a: '#3b4fa8', c: '#f2d266' }, armadura: { a: '#2f5d9b', c: '#d0403a' }, elemental: { a: '#f08a24', c: '#ffe36a', e: '#fff6c0' }, cieno: { a: '#5fb85a', w: '#d8f5c8' }, hongo: { a: '#b8403a', c: '#f4efe6', b: '#4f8a3a' } };
// Colores de algunos animales y criaturas por nombre
const COLORES = [
  [/black bear|oso negro/, { a: '#2a2a30' }], [/polar|blanco|white|winter/, { a: '#e8eef2', c: '#3a3a44' }], [/brown|pardo/, { a: '#6b4226' }], [/owlbear/, { a: '#8a6a4a', c: '#e8a62a' }],
  [/wolf|lobo|worg/, { a: '#8d8f99' }], [/dire|terrible/, { a: '#4a4a52' }], [/jackal|chacal|hyena|hiena|gnoll/, { a: '#b08a5a' }], [/boar|jabal/, { a: '#5a3a2a' }], [/goat|cabra/, { a: '#e8e0d0' }], [/rat|rata/, { a: '#6a6a70' }], [/frog|\brana\b|toad/, { a: '#4f8a3a' }],
  [/mastiff|mast[ií]n|dog|perro/, { a: '#a8743a' }], [/death dog|hell/, { a: '#3a2a2a', e: '#e0403a' }], [/blink/, { a: '#e0c060', e: '#3a8ad0' }],
  [/lion|león/, { a: '#d9a43a' }], [/tiger|tigre|saber/, { a: '#e08a2a' }], [/panther|pantera|displacer/, { a: '#2a2a33', e: '#f2d266' }], [/cat\b|gato/, { a: '#e58b3a' }], [/manticore|chimera/, { a: '#b0703a' }], [/sphinx/, { a: '#d9b45a', c: '#3b4fa8' }],
  [/pony|poni/, { a: '#c09060' }], [/mule|mula/, { a: '#6b5a4a' }], [/deer|ciervo|elk|alce/, { a: '#a8743a', b: '#6b4a2a' }], [/camel|camello/, { a: '#c9a46a' }], [/warhorse|guerra/, { a: '#3a2a22', b: '#1b1420' }], [/draft|tiro/, { a: '#6b4a2a', b: '#e8e0d0' }],
  [/elephant|elefante|mammoth|rhino/, { a: '#8a8a90', b: '#8a8a90' }], [/mammoth/, { a: '#6b4a2a', b: '#6b4a2a' }], [/triceratops|ankylosaurus/, { a: '#5f7a4a', b: '#5f7a4a' }], [/gorgon/, { a: '#7a8a95', b: '#7a8a95', c: '#3fa88a' }], [/buey|ox\b/, { a: '#8a5a2e', b: '#8a5a2e' }], [/vaca|cow/, { a: '#f4efe6', b: '#3a3036', c: '#f2a0a8' }],
  [/eagle|águila/, { a: '#6b4a2a', w: '#f4efe6' }], [/hawk|halc|blood hawk/, { a: '#8a5a2e', w: '#c9a46a' }], [/owl\b|búho/, { a: '#8a7050', w: '#d8c8a8' }], [/raven|cuervo/, { a: '#2a2a33', w: '#3a3a44' }], [/vulture|buitre/, { a: '#3a3030', w: '#d8b8a8' }], [/griffon|hippogriff/, { a: '#c09050', w: '#f4efe6' }], [/harpy/, { a: '#6b5a4a', w: '#d89a8a' }], [/roc\b/, { a: '#8a5a2e', w: '#e8e0d0' }],
  [/venomous|venenosa/, { a: '#5f7a2a', c: '#e0403a' }], [/constrictor/, { a: '#8a6a3a' }], [/crocodile|cocodrilo/, { a: '#4f6a3a' }], [/basilisk/, { a: '#5f6a4a', e: '#e0403a' }], [/purple worm/, { a: '#6a3a8a' }], [/remorhaz/, { a: '#8ab8c8', c: '#f08a24' }], [/hydra/, { a: '#3f7a5a' }], [/naga/, { a: '#3a5a8a', c: '#f2d266' }],
  [/shark|tibur/, { a: '#6f8fa8' }], [/piranha/, { a: '#8a5a5a', c: '#e0403a' }], [/killer whale/, { a: '#1e1e26', c: '#f4efe6' }], [/sahuagin/, { a: '#3f7a6a' }],
  [/scorpion|escorpi/, { a: '#a8743a' }], [/crab|cangrejo/, { a: '#c0503a' }], [/wasp|avispa|beetle/, { a: '#d9a43a' }], [/phase spider/, { a: '#5a3a8a', e: '#5fd0e0' }], [/ankheg|chuul|rust/, { a: '#8a6a3a' }],
  [/hill giant|ogre|ogro/, { s: '#b08a6a' }], [/stone giant/, { s: '#8a8580' }], [/frost giant/, { s: '#bcd6e8', b: '#e8eef2' }], [/fire giant/, { s: '#3a2a2a', b: '#f08a24' }], [/cloud giant/, { s: '#d8dce8' }], [/storm giant/, { s: '#8aa8c8', b: '#f4efe6' }], [/troll/, { s: '#5f8a4a', b: '#3a4a2a' }], [/\boni\b/, { s: '#5a7ac8', b: '#2a2a33' }], [/minotaur/, { s: '#6b4a2a', b: '#3a2a1a' }], [/bugbear/, { s: '#a8743a', b: '#6b4a2a' }], [/ettin/, { s: '#9a8a6a' }],
  [/kobold/, { s: '#b8503a' }], [/hobgoblin/, { s: '#c87a3a', a: '#8a1e1e' }], [/gnoll/, { s: '#b08a5a' }], [/grimlock/, { s: '#9a9a9a', e: '#f4efe6' }],
  [/kraken/, { a: '#6a2a4a' }], [/cerdo|pig/, { a: '#e8a0a0' }], [/oveja|sheep/, { a: '#e8e0d0' }], [/fire beetle/, { a: '#c0503a' }], [/giant (badger|weasel)/, { a: '#5a4a3a' }], [/aboleth/, { a: '#3a6a7a' }], [/otyugh/, { a: '#7a6a4a' }], [/gibbering/, { a: '#c08a8a' }],
];
export function spriteDe(base = {}) {
  const txt = `${base.id || ''} ${base.srd || ''} ${base.n || ''} ${base.t || ''}`.toLowerCase().replace(/srd-/g, '').replace(/-/g, ' ');
  if (SPRITE_DE_NPD[base.id]) return SPRITE_DE_NPD[base.id];
  let r = REGLAS.find(([re]) => re.test(txt));
  let t; let p = {};
  if (r && r[1].startsWith('mano:')) return r[1].slice(5);
  if (r) { t = r[1]; p = { ...(PALETA_TIPO[t] || {}), ...(r[2] || {}) }; }
  if (!t) {
    const tipo = (base.t || '').toLowerCase();
    t = /bestia|beast/.test(tipo) ? 'cuadrupedo' : /no muerto|undead/.test(tipo) ? 'zombi' : /infernal|fiend/.test(tipo) ? 'demonio' : /elemental/.test(tipo) ? 'elemental' : /constructo|construct/.test(tipo) ? 'golem'
      : /cieno|ooze/.test(tipo) ? 'cieno' : /planta|plant/.test(tipo) ? 'hongo' : /aberraci|aberration/.test(tipo) ? 'pulpo' : /gigante|giant/.test(tipo) ? 'gigante' : /drag/.test(tipo) ? 'dragon' : 'humano';
    p = { ...(PALETA_TIPO[t] || {}) };
    if (r && !r[1]) p = { ...p, ...r[2] };
  }
  if (t === 'dragon') { const k = Object.keys(COLOR_DRAGON).find((c) => new RegExp(`\\b${c}\\b`).test(txt)); if (k) p = { ...p, a: COLOR_DRAGON[k][0], b: COLOR_DRAGON[k][1] }; }
  COLORES.forEach(([re, c]) => { if (re.test(txt) && !r?.[2]) p = { ...p, ...c }; });
  return clave(t, p);
}
// Sprite de un personaje jugador según el ícono de su clase
const DE_ICONO = { guerrero: clave('armadura', { a: '#2f5d9b', c: '#d0403a' }), daga: clave('capucha', { a: '#2a2a33', S: '#eab48c', e: '#1b1420', c: '#6b4a2a' }), lira: clave('humano', { b: '#c2793a', a: '#3fa88a', c: '#e0b23a' }),
  sol: clave('capucha', { a: '#ece6d6', A: '#bdb29a', S: '#eab48c', e: '#1b1420', c: '#d9b45a' }), hoja: clave('capucha', { a: '#3f6a3a', S: '#eab48c', e: '#1b1420', c: '#8a5a2e' }), puno: 'monje', mago: clave('mago', { a: '#6a3aa8', c: '#f2d266' }) };
// Dos personajes de la misma clase no se ven iguales: el color de la ropa y la piel salen de su nombre
const TONOS_CLASE = {
  guerrero: ['#2f5d9b', '#8a2f2f', '#3f6a3a', '#5a4a7a', '#6b6b73', '#8a6a2a'], daga: ['#2a2a33', '#3a2a4a', '#2f3f2f', '#4a2a2a', '#22303a'],
  lira: ['#3fa88a', '#a83f6a', '#3f6aa8', '#c2793a', '#7a3aa8'], sol: ['#ece6d6', '#e8d8a8', '#d8e0ec', '#ecd8d8'], hoja: ['#3f6a3a', '#5a6a2a', '#2f5a4a', '#6a5a2a'],
  mago: ['#6a3aa8', '#2f5aa8', '#a8323a', '#2f7a5a', '#3a3a5a', '#8a2f7a'],
};
const PIELES = ['#eab48c', '#f2cfa8', '#c98a5a', '#a8724a', '#7a4f30', '#5a3a26'];
const hashNombre = (x) => [...String(x)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
export const spriteDeFicha = (datos = {}) => {
  if (datos.sprite) return datos.sprite;
  if (datos.guarida) return 'casa';
  const base = DE_ICONO[datos.icono];
  if (base && datos.nombre && TONOS_CLASE[datos.icono]) {
    const { t, p } = leerClave(base);
    const h = hashNombre(datos.nombre); const tonos = TONOS_CLASE[datos.icono];
    const { A, S, ...resto } = p; // eslint-disable-line no-unused-vars
    return clave(t, { ...resto, a: tonos[h % tonos.length], s: PIELES[(h >>> 4) % PIELES.length] });
  }
  return base || (datos.icono === 'bestia' ? clave('cuadrupedo') : datos.icono === 'nomuerto' ? 'esqueleto' : datos.icono === 'goblin' ? clave('goblin') : datos.icono === 'gigante' ? clave('gigante') : datos.icono === 'diablo' ? clave('demonio') : datos.icono === 'dragon' ? clave('dragon', { a: '#c0392b', b: '#8a1e1e' }) : datos.icono === 'monstruo' ? clave('pulpo', { a: '#5a6a3a' }) : clave('humano'));
};
// ¿Se puede dibujar? (un id de los hechos a mano o una clave de plantilla)
export const haySprite = (k) => !!k && (!!SPRITES[k] || !!PLANTILLAS[leerClave(k).t]);
function datosSprite(k) {
  if (SPRITES[k]) return SPRITES[k];
  const { t, p } = leerClave(k);
  if (!PLANTILLAS[t]) return null;
  return { f: PLANTILLAS[t], p: paletaCompleta({ ...(PALETA_TIPO[t] || {}), ...p }) };
}

/** Los píxeles de un sprite: { f: filas de letras ('.' = vacío), p: letra → color }, o null (para imprimir siluetas) */
export const pixelesSprite = (k) => (haySprite(k) ? datosSprite(k) : null);

// Rectángulos por fila (une los píxeles seguidos del mismo color): menos elementos en el mapa
const cache = new Map();
function rects(k) {
  if (cache.has(k)) return cache.get(k);
  const s = datosSprite(k);
  const r = [];
  if (!s) return r;
  s.f.forEach((fila, y) => {
    let x = 0;
    while (x < fila.length) {
      const c = fila[x];
      if (c === '.') { x += 1; continue; }
      let w = 1;
      while (fila[x + w] === c) w += 1;
      r.push([x, y, w, s.p[c] || '#ff00ff']);
      x += w;
    }
  });
  cache.set(k, r);
  return r;
}
// Tamaño del dibujo en píxeles (16×16 las criaturas; los objetos, 16 por casilla)
const ancho = (k) => datosSprite(k)?.f[0]?.length || 16;
const alto = (k) => datosSprite(k)?.f.length || 16;
// El sprite dentro de un cuadro de ancho w y alto h (estira a lo que mida el objeto)
export function Sprite({ k, x = 0, y = 0, w = 16, h = 16 }) {
  if (!haySprite(k)) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${w / ancho(k)} ${h / alto(k)})`} shapeRendering="crispEdges" pointerEvents="none">
      {rects(k).map(([px, py, pw, c], i) => <rect key={i} x={px} y={py} width={pw} height={1.02} fill={c} />)}
    </g>
  );
}

// Para usar fuera del mapa (listas, turnos, cartas): un <svg> propio
export function SpriteSvg({ k, className = '' }) {
  if (!haySprite(k)) return null;
  return <svg className={className} viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges"><Sprite k={k} /></svg>;
}

// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\grupal.js
// Tiradas grupales (sin React): el DM pide la misma prueba a varios jugadores (por ejemplo, todos Sigilo) y ve quién
// pasa y quién falla, y el resultado del grupo: pasa si la mitad o más la supera (regla de prueba grupal).
// Cada jugador tira con su mazo como siempre; los resultados se leen de las tiradas que llegan a la crónica.
const NOMBRE_CAR = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };

// «h:Sigilo» → «Sigilo», «s:DES» → «Salvación de Destreza», «c:FUE» → «Prueba de Fuerza», «l:…» → el texto libre
export function textoPrueba(que = '') {
  const [tipo, cual] = String(que).split(':');
  if (tipo === 'h') return cual;
  if (tipo === 's') return `Salvación de ${NOMBRE_CAR[cual] || cual}`;
  if (tipo === 'l') return String(que).slice(2);
  return `Prueba de ${NOMBRE_CAR[cual] || cual}`;
}

// g = { texto, cd, ids, desde } · eventos de la mesa · participantes (para los nombres)
export function resultadosGrupal(g, eventos = [], participantes = []) {
  if (!g) return null;
  const filas = (g.ids || []).map((id) => {
    // Las criaturas del DM ya traen su tirada (la hace la app al pedirla); los jugadores tiran con su mazo
    const propia = g.npd?.[id];
    const e = propia ? null : [...eventos].reverse().find((x) => x.id > (g.desde || 0) && x.tipo === 'tirada' && x.datos?.tiro?.deId === id && x.datos.tiro.titulo === g.texto && x.datos.tiro.total != null);
    const total = propia ? Number(propia.total) : e ? Number(e.datos.tiro.total) : null;
    return { id, nombre: participantes.find((p) => p.id === id)?.datos?.nombre || '?', total, detalle: propia?.detalle || '', propia: !!propia, pasa: total == null ? null : total >= g.cd };
  });
  const tiraron = filas.filter((f) => f.total != null).length;
  const pasan = filas.filter((f) => f.pasa).length;
  const listo = tiraron === filas.length && filas.length > 0;
  return { filas, tiraron, pasan, listo, grupoPasa: listo ? pasan * 2 >= filas.length : null };
}

// Texto de una acción de guarida, trampa o efecto: «todos en el suelo salvan DES CD 15 o caen derribados»,
// «DES CD 13 o 2d10 contundente». Devuelve { car, cd, dano, tipo, cond, mitad, area } o null si no pide salvación.
const CAR_TXT = { fue: 'FUE', fuerza: 'FUE', des: 'DES', destreza: 'DES', con: 'CON', constitucion: 'CON', constitución: 'CON', int: 'INT', inteligencia: 'INT', sab: 'SAB', sabiduria: 'SAB', sabiduría: 'SAB', car: 'CAR', carisma: 'CAR' };
const CONDS_TXT = [['derribad', 'derribado'], ['cegad', 'cegado'], ['ensordecid', 'ensordecido'], ['asustad', 'asustado'], ['envenenad', 'envenenado'], ['apresad', 'apresado'], ['aturdid', 'aturdido'], ['paralizad', 'paralizado'], ['incapacitad', 'incapacitado'], ['hechizad', 'hechizado'], ['agarrad', 'agarrado'], ['inconscient', 'inconsciente']];
export function leerSalvacion(texto = '') {
  const t = String(texto);
  const m = /\b(fue(?:rza)?|des(?:treza)?|con(?:stituci[oó]n)?|int(?:eligencia)?|sab(?:idur[ií]a)?|car(?:isma)?)\b[^0-9]{0,12}CD\s*(\d{1,2})/i.exec(t)
    || /CD\s*(\d{1,2})[^0-9]{0,20}\b(fue(?:rza)?|des(?:treza)?|con(?:stituci[oó]n)?|int(?:eligencia)?|sab(?:idur[ií]a)?|car(?:isma)?)\b/i.exec(t);
  if (!m) return null;
  const [carTxt, cd] = /^\d/.test(m[1]) ? [m[2], m[1]] : [m[1], m[2]];
  const car = CAR_TXT[carTxt.toLowerCase()] || 'DES';
  const RE_D = /(\d+d\d+(?:\s*[+-]\s*\d+)?)(?:(?:\s+de)?(?:\s+daño)?(?:\s+de)?\s+([a-záéíóúñ]+))?/i;
  const d = RE_D.exec(t.slice(m.index + m[0].length)) || RE_D.exec(t);
  const baja = t.toLowerCase();
  const cond = (CONDS_TXT.find(([k]) => baja.includes(k)) || [])[1] || '';
  return {
    car, cd: Number(cd),
    dano: d ? d[1].replace(/\s+/g, '') : '', tipo: d?.[2] && !/^(o|y|si|a|en|al|la|el)$/i.test(d[2]) ? d[2].toLowerCase() : '',
    cond, mitad: /mitad/i.test(t),
    area: /cuadrado|radio|cubo|l[ií]nea|cono|esfera|cilindro|\d+\s*pies/i.test(t) && !/\btodos\b/i.test(t),
  };
}
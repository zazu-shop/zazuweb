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
    const e = [...eventos].reverse().find((x) => x.id > (g.desde || 0) && x.tipo === 'tirada' && x.datos?.tiro?.deId === id && x.datos.tiro.titulo === g.texto && x.datos.tiro.total != null);
    const total = e ? Number(e.datos.tiro.total) : null;
    return { id, nombre: participantes.find((p) => p.id === id)?.datos?.nombre || '?', total, pasa: total == null ? null : total >= g.cd };
  });
  const tiraron = filas.filter((f) => f.total != null).length;
  const pasan = filas.filter((f) => f.pasa).length;
  const listo = tiraron === filas.length && filas.length > 0;
  return { filas, tiraron, pasan, listo, grupoPasa: listo ? pasan * 2 >= filas.length : null };
}
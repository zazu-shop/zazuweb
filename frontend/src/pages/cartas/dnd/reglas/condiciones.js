// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\condiciones.js
// Condiciones del PHB 2024 (resumidas con palabras propias) y cómo cambian tus tiradas en el modo mazo.
//   atk: 'des' | 'vent'  → tus tiradas de ataque
//   prueba: 'des'        → tus pruebas de característica (y de habilidad)
//   salv: { FUE: 'falla' | 'des', … } → tus salvaciones
//   ini: 'des' | 'vent'  → tu tirada de iniciativa
//   incap: true          → Incapacitado (pierdes la Concentración)
//   vel0: true           → tu velocidad es 0

const FALLA_FUE_DES = { FUE: 'falla', DES: 'falla' };

export const CONDICIONES = [
  { id: 'agarrado', nombre: 'Agarrado', vel0: true, efecto: 'Velocidad 0. Desventaja al atacar a cualquiera que no sea quien te agarra. Escapas con una prueba de Atletismo o Acrobacias.' },
  { id: 'apresado', nombre: 'Apresado', vel0: true, atk: 'des', salv: { DES: 'des' }, efecto: 'Velocidad 0. Tus ataques tienen Desventaja y los ataques contra ti, Ventaja. Desventaja en salvaciones de DES.' },
  { id: 'asustado', nombre: 'Asustado', atk: 'des', prueba: 'des', efecto: 'Desventaja en pruebas y ataques mientras veas lo que te asusta. No puedes acercarte a ello por voluntad propia.' },
  { id: 'aturdido', nombre: 'Aturdido', incap: true, salv: FALLA_FUE_DES, efecto: 'Incapacitado. Fallas las salvaciones de FUE y DES, y los ataques contra ti tienen Ventaja.' },
  { id: 'cegado', nombre: 'Cegado', atk: 'des', efecto: 'No ves: fallas las pruebas que dependan de la vista. Tus ataques tienen Desventaja; los ataques contra ti, Ventaja.' },
  { id: 'derribado', nombre: 'Derribado', atk: 'des', efecto: 'Solo te arrastras o te levantas (cuesta la mitad de tu velocidad). Tus ataques tienen Desventaja. Contra ti: Ventaja a 5 pies, Desventaja a distancia.' },
  { id: 'ensordecido', nombre: 'Ensordecido', efecto: 'No oyes: fallas las pruebas que dependan del oído.' },
  { id: 'envenenado', nombre: 'Envenenado', atk: 'des', prueba: 'des', efecto: 'Desventaja en tiradas de ataque y en pruebas de característica.' },
  { id: 'hechizado', nombre: 'Hechizado', efecto: 'No puedes atacar ni dañar a quien te hechizó, y tiene Ventaja en pruebas sociales contigo.' },
  { id: 'incapacitado', nombre: 'Incapacitado', incap: true, ini: 'des', efecto: 'Sin acciones, acciones adicionales ni reacciones. Pierdes la Concentración, no puedes hablar y tienes Desventaja en la iniciativa.' },
  { id: 'inconsciente', nombre: 'Inconsciente', incap: true, vel0: true, salv: FALLA_FUE_DES, efecto: 'Incapacitado y Derribado; sueltas lo que tengas. Fallas salvaciones de FUE y DES; los ataques contra ti tienen Ventaja y a 5 pies son críticos.' },
  { id: 'invisible', nombre: 'Invisible', atk: 'vent', ini: 'vent', efecto: 'Ventaja en la iniciativa y en tus ataques; los ataques contra ti tienen Desventaja (si no te ven).' },
  { id: 'paralizado', nombre: 'Paralizado', incap: true, vel0: true, salv: FALLA_FUE_DES, efecto: 'Incapacitado, velocidad 0. Fallas salvaciones de FUE y DES; los ataques contra ti tienen Ventaja y a 5 pies son críticos.' },
  { id: 'petrificado', nombre: 'Petrificado', incap: true, vel0: true, salv: FALLA_FUE_DES, efecto: 'Convertido en piedra: Incapacitado, velocidad 0. Resistencia a todo el daño. Fallas salvaciones de FUE y DES.' },
];

// Cansancio (1 a 6): −2 por nivel a todas las pruebas d20 y −5 pies de velocidad por nivel; a 6, mueres.
// Un Descanso Largo quita un nivel.
export const textoCansancio = (n) => (n >= 6 ? 'Nivel 6: mueres.' : `−${2 * n} a tus pruebas d20 (ataques, salvaciones, pruebas) · −${5 * n} pies de velocidad`);

const ABR = { Fuerza: 'FUE', Destreza: 'DES', Constitución: 'CON', Inteligencia: 'INT', Sabiduría: 'SAB', Carisma: 'CAR' };

// Tipo de tirada d20 según cómo la arma el modo mazo
function tipoDe(t) {
  const p = String(t.prueba || '');
  if (/salvaci/i.test(p)) return 'salv';
  if (/iniciativa/i.test(p)) return 'ini';
  if (/prueba/i.test(p)) return 'prueba';
  return 'atk';
}

// Característica de una tirada d20 (para lo que da Desventaja según la característica, como la armadura sin
// competencia en FUE y DES): salvación, prueba, habilidad, iniciativa (DES) o ataque (la del desglose)
export function carDeTirada(t) {
  const tipo = tipoDe(t);
  if (tipo === 'salv') return ABR[String(t.titulo || '').replace(/^Salvación de /, '')] || null;
  if (tipo === 'ini') return 'DES';
  const nombres = Object.keys(ABR);
  if (tipo === 'prueba') {
    const p = `${t.prueba || ''} ${t.titulo || ''}`;
    const n = nombres.find((x) => p.includes(x));
    return n ? ABR[n] : null;
  }
  const n = (t.desglose || []).map((x) => x[0]).find((x) => nombres.includes(x));
  return n ? ABR[n] : null;
}

// Ajusta una tirada a tus condiciones y al cansancio: Ventaja/Desventaja (se anulan entre sí), fallos
// automáticos (se avisan) y el −2 por nivel de cansancio. No toca las tiradas de daño.
export function ajustarTirada(t, activas = [], cansancio = 0, desvCar = null) {
  const car0 = desvCar && t ? carDeTirada(t) : null;
  const desvPorCar = car0 && desvCar[car0]?.length ? desvCar[car0] : [];
  if (!t || t.tipo !== 'golpe' || (!activas.length && !cansancio && !desvPorCar.length)) return t;
  const tipo = tipoDe(t);
  const conds = CONDICIONES.filter((c) => activas.includes(c.id));
  const car = tipo === 'salv' ? ABR[String(t.titulo || '').replace(/^Salvación de /, '')] : null;
  const des = []; const vent = []; const falla = [];
  conds.forEach((c) => {
    const v = tipo === 'atk' ? c.atk : tipo === 'prueba' ? c.prueba : tipo === 'ini' ? c.ini : car ? c.salv?.[car] : null;
    if (v === 'des') des.push(c.nombre);
    if (v === 'vent') vent.push(c.nombre);
    if (v === 'falla') falla.push(c.nombre);
  });
  // La iniciativa también es una prueba (de DES): la Desventaja de Asustado o Envenenado aplica
  if (tipo === 'ini') conds.filter((c) => c.prueba === 'des').forEach((c) => des.push(c.nombre));
  desvPorCar.filter((f) => !(t.notasVentaja || []).some((n) => n.includes(f))).forEach((f) => des.push(f));
  const notas = [...(t.notasVentaja || [])];
  let ventaja = t.ventaja || 'normal';
  const conVent = ventaja === 'ventaja' || vent.length > 0;
  const conDes = ventaja === 'desventaja' || des.length > 0;
  if (des.length) notas.push(`Desventaja por ${des.join(', ')}`);
  if (vent.length) notas.push(`Ventaja por ${vent.join(', ')}`);
  ventaja = conVent && conDes ? 'normal' : conVent ? 'ventaja' : conDes ? 'desventaja' : 'normal';
  if (conVent && conDes) notas.push('Ventaja y Desventaja se anulan: tiras normal');
  if (falla.length) notas.push(`Fallas esta salvación automáticamente (${falla.join(', ')})`);
  const out = { ...t, ventaja, notasVentaja: notas };
  if (cansancio > 0 && cansancio < 6) {
    out.golpe = (Number(t.golpe) || 0) - 2 * cansancio;
    out.desglose = [...(t.desglose || []), [`Cansancio ${cansancio}`, -2 * cansancio]];
    notas.push(`Cansancio ${cansancio}: −${2 * cansancio} (ya restado)`);
  }
  return out;
}
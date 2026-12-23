// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\sesiones.js
// Resumen de la sesión: al terminar la noche de juego, el DM guarda «Sesión N» con lo que pasó (escrito por él,
// con sugerencias sacadas de la crónica) y la crónica limpia de esa noche. Al volver a entrar, cada uno ve
// «En la sesión anterior…».
// Cada sesión se guarda como un evento de la crónica (tipo 'sesion'): no pesa en el estado de la mesa, y se
// descarga solo cuando alguien la abre. En el estado queda apenas { n, id, desde } de la última.

export const TIPO_SESION = 'sesion';
export const MAX_LINEAS = 150;

// Tipos que no cuentan la historia (dados sueltos, movimientos, pedidos, notas privadas)
const TIPOS_FUERA = new Set(['tirada', 'movimiento', 'peticion', 'personal', 'declara', TIPO_SESION]);
// Detalle de combate que ensucia el resumen (se queda si alguien cae)
const RUIDO = /ataca a|\btira\b|tirada|salvaci[oó]n|concentraci[oó]n|^Turno de|^Ronda|se mueve|mueve a|^El DM le muestra algo|^Termina la sesi[oó]n|^Empieza la sesi[oó]n|Percepci[oó]n pasiva/i;
const CAE = /\bcae\b|muere|inconsciente|derrotad/i;
// Lo que vale la pena recordar al empezar la próxima
const CLAVE = /^(Campaña|Escena):|misi[oó]n|PX\b|\bcae\b|muere|Fin del combate|Empieza un combate|recibe .*(po|pp|pe|pc|poci|objeto)|botín|descanso|grupo lo|nuevo objetivo|\(hecho\)/i;

const limpiar = (t) => String(t || '').replace(/\s+/g, ' ').trim();

// Líneas de la crónica que cuentan la sesión, en orden, sin repetidas seguidas
export function lineasDeCronica(eventos) {
  const out = [];
  for (const e of [...(eventos || [])].sort((a, b) => a.id - b.id)) {
    if ((e.visibilidad && e.visibilidad !== 'todos') || TIPOS_FUERA.has(e.tipo)) continue;
    let t = limpiar(e.texto);
    if (!t) continue;
    if (t.startsWith('¡Combate!')) t = 'Empieza un combate.';
    else if (RUIDO.test(t) && !CAE.test(t)) continue;
    if (out.at(-1) === t) continue;
    out.push(t);
  }
  // Si es muy larga, se queda con lo importante y con lo último
  if (out.length <= MAX_LINEAS) return out;
  const claves = out.map((t, i) => (CLAVE.test(t) ? i : -1)).filter((i) => i >= 0);
  const quedan = new Set(claves.slice(-MAX_LINEAS));
  for (let i = out.length - 1; i >= 0 && quedan.size < MAX_LINEAS; i--) quedan.add(i);
  return out.filter((_, i) => quedan.has(i));
}

// Lo más importante, para proponerle al DM el texto de «Lo que pasó»
export function destacados(lineas, max = 8) {
  const c = (lineas || []).filter((t) => CLAVE.test(t));
  return (c.length ? c : (lineas || [])).slice(-max);
}

export const textoSugerido = (lineas) => destacados(lineas).map((t) => `- ${t}`).join('\n');

// Número de la sesión que se va a guardar
export const siguienteN = (estado) => (Number(estado?.sesion?.n) || 0) + 1;

// Lo que se guarda en el evento de la sesión
export const armarSesion = ({ n, texto, lineas, desde, hasta, fecha = new Date().toISOString() }) => ({
  n, texto: String(texto || '').trim(), lineas: (lineas || []).slice(0, MAX_LINEAS), desde: desde || 0, hasta: hasta || 0, fecha,
});

// ¿Le toca ver «En la sesión anterior…»? (la última que guardó el DM y que esta persona aún no vio)
export const toca = (estado, vista) => !!estado?.sesion?.n && (Number(vista) || 0) < estado.sesion.n;

export const fechaCorta = (iso) => {
  try { return new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'long' }); } catch { return ''; }
};
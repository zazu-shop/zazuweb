// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\dmIa\opcionesDmIa.js
// Opciones de una mesa con DM IA. Los ids son los que entiende el servidor (api/_lib/dmIa.js).
// «Según el grupo»: el DM ajusta la aventura a los niveles reales de los personajes (el programa se los dice).
// Los rangos son los cuatro tramos de juego de D&D: aventura local, regional, de reinos y del mundo.
export const NIVELES_DM = [['grupo', 'Según el grupo'], ['1-4', '1 a 4'], ['5-10', '5 a 10'], ['11-16', '11 a 16'], ['17-20', '17 a 20']];
export const ESTILOS_DM = [['rol', 'Más rol'], ['mitad', 'Mitad y mitad'], ['combate', 'Más combate'], ['misterio', 'Misterio']];
export const DURACIONES_DM = [['1h', '1 h'], ['2-3h', '2–3 h'], ['3-6h', '3–6 h'], ['campana', 'Campaña de días']];

/** Configuración que se guarda en mesas.estado.dmIa */
// Motor de IA: Ollama (de pago) o Gemini (capa gratuita de Google, para probar). El servidor dice cuáles están configurados.
export const MOTORES_DM = [['ollama', 'Ollama'], ['gemini', 'Gemini (prueba gratis)']];

export function configDmIa({ nivel = 'grupo', estilo = 'mitad', duracion = '2-3h', motor = '' } = {}) {
  const ok = (l, v, d) => (l.some((x) => x[0] === v) ? v : d);
  // La sesión 1 empieza al crear la mesa (campana.js lleva las siguientes)
  return { activo: true, nivel: ok(NIVELES_DM, nivel, 'grupo'), estilo: ok(ESTILOS_DM, estilo, 'mitad'), duracion: ok(DURACIONES_DM, duracion, '2-3h'), ...(MOTORES_DM.some((x) => x[0] === motor) ? { motor } : {}), resumen: '', pistas: [], pnj: [], sesiones: [], sesionN: 1, sesionInicio: Date.now(), enSesion: true };
}

// Lo que cuesta aproximadamente una hora con el DM IA (gpt-oss:20b en Ollama Cloud: 0,07 / 0,30 US$ por millón
// de tokens). Una respuesta manda ~5.000 tokens y recibe ~300; en una hora de juego hay unas 40 a 80 respuestas.
export function costoPorHora({ porHora = 60, entrada = 5000, salida = 300, precioIn = 0.07, precioOut = 0.30 } = {}) {
  return (porHora * (entrada * precioIn + salida * precioOut)) / 1e6;
}
const HORAS = { '1h': [1, 1], '2-3h': [2, 3], '3-6h': [3, 6], campana: [3, 4] };
/** «≈ 0,03–0,08 US$ esta sesión» */
export function textoCosto(duracion = '2-3h', motor = 'ollama', precio = null) {
  if (motor === 'gemini') return 'gratis con la capa gratuita de Gemini (con límite de llamadas por minuto y por día)';
  const [a, b] = HORAS[duracion] || HORAS['2-3h'];
  const [pin, pout] = Array.isArray(precio) && precio.length === 2 ? precio : [0.07, 0.30]; // el del modelo que usa el servidor
  const f = (n) => n.toFixed(2).replace('.', ',');
  return `≈ ${f(costoPorHora({ porHora: 40, precioIn: pin, precioOut: pout }) * a)}–${f(costoPorHora({ porHora: 80, precioIn: pin, precioOut: pout }) * b)} US$ ${duracion === 'campana' ? 'por sesión' : 'esta partida'}`;
}
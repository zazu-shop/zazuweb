// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\misiones.js
// Diario de misiones de la mesa: objetivos abiertos, cumplidos o fallidos, con pasos. El DM puede ocultar
// una misión (o un paso) hasta que el grupo la descubra. Cada campaña trae las suyas; al cargarla se copian a
// la mesa, y una campaña propia guarda las que el DM escribió.
// Lo que se juega vive en estado.misiones (es poco y cambia poco); la plantilla viaja con la campaña.

export const ESTADOS_MISION = [['abierta', 'En curso'], ['hecha', 'Cumplida'], ['fallida', 'Fallida']];

const nuevoId = (p) => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const nuevaMision = (titulo = '', extra = {}) => ({ id: nuevoId('mi'), titulo: String(titulo).trim(), nota: '', estado: 'abierta', oculta: false, pasos: [], ...extra });
export const nuevoPaso = (texto = '', extra = {}) => ({ id: nuevoId('pa'), texto: String(texto).trim(), hecho: false, oculto: false, ...extra });

// Cambia una misión por id (devuelve la lista nueva, sin tocar la vieja)
export const cambiarMision = (lista, id, cambios) => (lista || []).map((m) => (m.id === id ? { ...m, ...(typeof cambios === 'function' ? cambios(m) : cambios) } : m));
export const quitarMision = (lista, id) => (lista || []).filter((m) => m.id !== id);
export const cambiarPaso = (lista, mid, pid, cambios) => cambiarMision(lista, mid, (m) => ({ pasos: m.pasos.map((p) => (p.id === pid ? { ...p, ...cambios } : p)) }));
export const quitarPaso = (lista, mid, pid) => cambiarMision(lista, mid, (m) => ({ pasos: m.pasos.filter((p) => p.id !== pid) }));
export const agregarPaso = (lista, mid, texto) => cambiarMision(lista, mid, (m) => ({ pasos: [...m.pasos, nuevoPaso(texto)] }));
// Sube o baja una misión en la lista
export const moverMision = (lista, id, d) => {
  const l = [...(lista || [])]; const i = l.findIndex((m) => m.id === id); const j = i + d;
  if (i < 0 || j < 0 || j >= l.length) return l;
  [l[i], l[j]] = [l[j], l[i]]; return l;
};

// Lo que ve un jugador: sin misiones ni pasos ocultos, y sin la nota del DM
export const misionesVisibles = (lista, esDm) => {
  if (esDm) return lista || [];
  return (lista || []).filter((m) => !m.oculta).map(({ nota: _n, ...m }) => ({ ...m, pasos: (m.pasos || []).filter((p) => !p.oculto) }));
};

// Pasos hechos / total de lo que se ve
export const progreso = (m) => { const v = (m.pasos || []); return { hechos: v.filter((p) => p.hecho).length, total: v.length }; };

// Al cargar una campaña: copia sus misiones con ids nuevos, todo por empezar
export const desdeCampana = (plantilla) => (plantilla || []).map((m) => nuevaMision(m.titulo, {
  nota: m.nota || '', oculta: !!m.oculta,
  pasos: (m.pasos || []).map((p) => nuevoPaso(typeof p === 'string' ? p : p.texto, { oculto: typeof p === 'string' ? false : !!p.oculto })),
}));

// Para guardar en una campaña propia: sin progreso (la próxima mesa empieza de cero)
export const comoPlantilla = (lista) => (lista || []).map((m) => ({ titulo: m.titulo, nota: m.nota || '', oculta: !!m.oculta, pasos: (m.pasos || []).map((p) => ({ texto: p.texto, oculto: !!p.oculto })) }));

// Qué contar en la crónica cuando cambia algo que los jugadores ven (null = nada que contar)
export function textoCambio(antes, despues) {
  const a = new Map((antes || []).map((m) => [m.id, m]));
  const out = [];
  for (const m of despues || []) {
    const v = a.get(m.id);
    if (m.oculta) continue;
    if (!v || v.oculta) { out.push(`Nueva misión: ${m.titulo}.`); continue; }
    if (v.estado !== m.estado) out.push(m.estado === 'hecha' ? `Misión cumplida: ${m.titulo}.` : m.estado === 'fallida' ? `Misión fallida: ${m.titulo}.` : `Misión reabierta: ${m.titulo}.`);
    const pv = new Map((v.pasos || []).map((p) => [p.id, p]));
    for (const p of m.pasos || []) {
      if (p.oculto) continue;
      const q = pv.get(p.id);
      if (p.hecho && (!q || !q.hecho || q.oculto)) out.push(`${m.titulo}: ${p.texto} (hecho).`);
      else if (!p.hecho && (!q || q.oculto)) out.push(`${m.titulo}: nuevo objetivo, ${p.texto}.`);
    }
  }
  return out.length ? out.join(' ') : null;
}

// ------------------------------------------------------------ misiones de las campañas del juego
// Paso con «!» delante = oculto para los jugadores hasta que el DM lo muestre
const M = (titulo, pasos, extra = {}) => ({ titulo, pasos: pasos.map((p) => (p.startsWith('!') ? { texto: p.slice(1), oculto: true } : { texto: p })), ...extra });

export const MISIONES_CAMPANA = {
  'camp-cuervo': [
    M('Qué pasó anoche en la posada', ['Hablar con Marta la Posadera', 'Abrir la habitación cerrada del piso de arriba', '!Encontrar la trampilla escondida tras los barriles']),
    M('El cargamento prohibido', ['Bajar a la bodega', 'Seguir el túnel hasta el muelle', 'Impedir que el barco zarpe']),
    M('La carta del barón', ['Leer la carta sellada del cofre', 'Decidir a quién entregarla'], { oculta: true, nota: 'Aparece cuando abran el cofre de la habitación norte.' }),
  ],
  'camp-corona': [
    M('El sabotaje de la fortaleza', ['Revisar la catapulta del patio', 'Descubrir quién la saboteó']),
    M('Lo que hay bajo el trono', ['!Hallar la trampilla bajo las losas del salón', 'Bajar a la cripta de los guardianes', 'Volver con vida']),
  ],
  'camp-capilla': [
    M('Las campanas de medianoche', ['Preguntar a los aldeanos', 'Vigilar la capilla a medianoche', '!Bajar al osario bajo el altar']),
    M('El mausoleo cerrado desde dentro', ['Entrar al cementerio', 'Abrir el mausoleo de la familia fundadora', 'Acabar con lo que hay dentro'], { oculta: true }),
  ],
  'camp-mina': [
    M('Los mineros desaparecidos', ['Revisar el campamento exterior', 'Explorar la galería principal', 'Rescatar a los supervivientes']),
    M('Los ojos en la oscuridad', ['Seguir el rastro de seda', 'Acabar con la araña de la caverna'], { oculta: true, nota: 'Se descubre al ver los ojos en la galería.' }),
  ],
  'camp-torre': [
    M('La torre del mago exiliado', ['Cruzar el pasillo de entrada', 'Subir hasta el laboratorio', 'Apagar los experimentos que siguen activos']),
    M('El grimorio prohibido', ['Encontrar el grimorio', 'Decidir qué hacer con él']),
  ],
  'camp-costa': [
    M('Sobrevivir al naufragio', ['Buscar provisiones entre los restos', 'Encontrar refugio']),
    M('La cueva de los contrabandistas', ['!Encontrar la entrada entre las rocas', 'Subir al barco anclado', 'Liberar a los prisioneros de la bodega']),
  ],
  'camp-nieve': [
    M('Pasar la ventisca', ['Refugiarse en la cabaña', '!Descubrir qué hay bajo el suelo', 'Cruzar el puente hacia la capital']),
    M('Los cazadores perdidos', ['Revisar el campamento vacío', 'Seguir las huellas hasta el río helado']),
  ],
  'camp-mansion': [
    M('La mansión de los susurros', ['Recorrer los dos pisos', '!Averiguar por qué el pasillo no coincide con el exterior']),
    M('El antepasado que no descansa', ['Encontrar su tumba en el cementerio familiar', 'Darle descanso'], { oculta: true }),
  ],
  'camp-granero': [
    M('Los aldeanos retenidos', ['Entrar al granero (ventana o puerta doble)', 'Liberar a los aldeanos']),
    M('El barón detrás de todo', ['Llegar al campamento junto al río', 'Conseguir las pruebas', 'Llevarlas a quien corresponda'], { oculta: true, nota: 'Se descubre al interrogar a un bandido.' }),
  ],
  'camp-pruebas': [
    M('El pasillo de las pruebas', ['Superar las trampas del corredor', 'Entrar a la cámara del tesoro']),
    M('El corazón de fuego', ['!Encontrar la escalera tras la cámara', 'Bajar al templo del volcán']),
  ],
  'camp-faro': [
    M('La luz que no se ve', ['Cruzar el puente hasta el islote', 'Subir a la linterna del faro', '!Descubrir quién gira la lente']),
    M('Los náufragos', ['Encontrar la entrada al calabozo', 'Liberar a los presos', 'Vencer a la Madre Coral'], { oculta: true, nota: 'Se descubre con el diario del farero.' }),
  ],
  'camp-bastion': [
    M('Los prisioneros del valle', ['Entrar al puesto del Colmillo Rojo', 'Abrir las jaulas', 'Volver al bastión antes del amanecer']),
    M('Sostener Piedragrís', ['Defender el adarve', 'Que el rastrillo interior no caiga', 'Vencer al jefe de guerra Grothak']),
    M('El ritual de la luna roja', ['Llegar al santuario lunar', 'Romper tres obeliscos o detener al chamán'], { oculta: true }),
  ],
  'camp-valcourt': [
    M('Una noche en la gala', ['Entrar a la mansión', 'Hablar con el mayordomo', 'Encontrar las cartas del conde']),
    M('Lo que hay debajo', ['Bajar por la trampilla de la cocina', 'Ver quién está encerrado'], { oculta: true }),
    M('La deuda del conde', ['Encontrar el estudio oculto', '!Romper el círculo antes de medianoche'], { oculta: true, nota: 'Se descubre con las cartas o en el sótano.' }),
  ],
  'camp-baron': [
    M('La vaca de Pepita', ['Hablar con Pepita', 'Revisar el granero y el patio', 'Seguir el rastro hasta la mansión', '!Traer a Lucera de vuelta']),
    M('El peaje del puente', ['Cruzar la senda del bosque sin perderse', 'Pasar el puente de los guardabosques']),
    M('Las cuentas del barón', ['Encontrar la cámara secreta', 'Llevar el libro de cuentas al pueblo'], { oculta: true, nota: 'Se descubre en el piso 2 de la mansión.' }),
    M('La madre del barón', ['Subir al dormitorio de la mamá', '!Romper el amuleto de Doña Remedios'], { oculta: true }),
  ],
  'camp-kraken': [
    M('Escoltar el galeón', ['Zarpar desde Puerto de Salmuera', 'Resistir el abordaje pirata', 'Llegar a la Isla de las Calaveras']),
    M('El tesoro maldito', ['Explorar la isla', 'Entrar a la cueva marina', '!Romper la maldición del cofre']),
    M('Lo que vive bajo el agua', ['Sobrevivir al kraken'], { oculta: true }),
  ],
  // Oneshots
  'os-circo': [
    M('Los niños del circo', ['Hablar con la madre de Pim', 'Averiguar qué vio Madame Zelda', 'Entrar a la gran función', '!Rescatar a los niños']),
    M('El director que no es', ['Desenmascarar al impostor', 'Liberar al verdadero Grimaldi'], { oculta: true }),
  ],
  'os-navidad': [
    M('Los regalos robados', ['Seguir las huellas en la nieve', 'Encontrar la cueva del Diente Helado', '!Devolver los regalos antes del amanecer']),
    M('Un sitio en el banquete', ['Convencer a Gruñobaya'], { oculta: true, nota: 'Se puede ganar sin pelear.' }),
  ],
  'os-halloween': [
    M('La Noche de Ánimas', ['Calmar el huerto de los Tosca', 'Bajar a la cripta', '!Volcar el caldero antes de medianoche']),
    M('El anillo del abuelo', ['Encontrar el anillo en un sarcófago'], { oculta: true }),
  ],
  'os-posada': [
    M('Sobrevivir a la noche', ['Proteger al mensajero Elric', '!Resistir el asedio hasta el amanecer']),
    M('La carta sellada', ['Descubrir qué lleva Elric', 'Desenmascarar al espía'], { oculta: true }),
  ],
  'os-arana': [
    M('La caravana perdida', ['Entrar al nido', 'Liberar a los mercaderes', 'Recuperar las especias']),
  ],
};
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\glosarioTrench.js
// Glosario de Trench Crusade: todas las palabras clave y habilidades que pueden aparecer en las cartas.
// Para agregar una palabra nueva basta con sumarla aquí: { grupo, cuando, desc } (y opcional `dados`).
//   grupo: 'unidad' → [G1] · 'monstruo' → [G2] · 'arma' → [G3] · 'faccion' → [G4]
//   cuando: momento en que se aplica (sale en negrita) · desc: qué hace (admite <b> e <i>)
//   dados: { herida: n } si suma o resta dados a la tirada de herida de quien la usa
// Textos resumidos por el club a partir de las reglas gratuitas de Trench Crusade.

// Cartas del glosario: cada grupo se vuelve una carta si la banda usa alguna de sus palabras
export const GRUPOS_GLOSARIO = [
  { id: 'G1', name: 'Keywords Base', tag: 'Keywords Universales', grupo: 'unidad', left: 'Keywords de Unidad' },
  { id: 'G2', name: 'Monstruos', tag: 'Habilidades de Monstruo', grupo: 'monstruo', left: 'Monstruos' },
  { id: 'G3', name: 'Armas y Área', tag: 'Armas y Efectos de Área', grupo: 'arma', left: 'Reglas de Armamento' },
  { id: 'G4', name: 'Habilidades Banda', tag: 'Habilidades de Facción', grupo: 'faccion', left: 'Habilidades Únicas' },
];

export const KEYWORDS = {
  // ---------------- [G1] Palabras de unidad (comunes a todas las facciones)
  ELITE: { grupo: 'unidad', cuando: 'Al armar la banda', desc: 'Modelo de élite: máximo <b>6</b> por banda. En campaña gana experiencia y cicatrices.' },
  LEADER: { grupo: 'unidad', cuando: 'Líder', desc: 'Lidera la banda; varias reglas de moral y de facción dependen de él.' },
  TOUGH: { grupo: 'unidad', cuando: 'Al quedar Out of Action', desc: 'La 1ª vez en la partida que debería morir, ignora la muerte, queda en estado <i>Down</i> (tumbado) y sigue jugando.' },
  FEAR: { grupo: 'unidad', cuando: 'En combate cuerpo a cuerpo', desc: 'Enemigos sin <i>Fear</i> sufren <b>-1D</b> en todas sus tiradas de acción mientras estén trabados con esta unidad.' },
  STRONG: { grupo: 'unidad', cuando: 'Al equipar/disparar', desc: 'Ignora la penalización de movimiento/disparo de armas con palabra clave <i>HEAVY</i>.' },
  FLYING: { grupo: 'unidad', cuando: 'Al moverse/cargar', desc: 'Ignora terreno difícil, muros, agua, caída y enemigos en el camino; puede aterrizar en alturas.' },
  INFILTRATOR: { grupo: 'unidad', cuando: 'Al desplegar', desc: 'Se despliega oculto, a <b>8" o más</b> de cualquier enemigo, después del despliegue normal.' },
  SKIRMISHER: { grupo: 'unidad', cuando: 'Al ser cargado', desc: 'Puede esquivar moviéndose <b>D3"</b> antes de que el enemigo llegue al combate.' },
  ARTIFICIAL: { grupo: 'unidad', cuando: 'Siempre', desc: 'Criatura o máquina construida: revisa sus habilidades (suele resistir <i>GAS</i> y no sentir miedo).' },
  DEMONIC: { grupo: 'unidad', cuando: 'Al recibir FIRE', desc: 'Anula la marca de sangre extra que añaden las armas <i>FIRE</i>.' },
  'NEGATE GAS': { grupo: 'unidad', cuando: 'Black Grail', desc: 'Inmune a daño/efectos de armas <i>GAS</i> y a marcadores de infección enemigos.' },
  FIRETEAM: { grupo: 'unidad', cuando: 'Al activarse', desc: 'Activa junto a su pareja de equipo; actúan en cualquier orden y terminan a la vez.' },

  // ---------------- [G2] Monstruos y criaturas grandes
  CORPULENT: { grupo: 'monstruo', cuando: 'Al recibir una herida', desc: 'El atacante tira <b>-2 Injury Dice</b> (tira 4d6 y elige los 2 más bajos) para herir.' },
  UNSTOPPABLE: { grupo: 'monstruo', cuando: 'Al mover o cargar', desc: 'Puede atravesar peanas enemigas de <b>32mm o menos</b> sin detenerse (no puede terminar encima de ellas).' },
  TRAMPLE: { grupo: 'monstruo', cuando: 'Al pasar sobre un enemigo Down', desc: 'Si mueve o carga pasando por encima de un modelo tumbado (<i>Down</i>), le hace un ataque automático con <b>IGNORE ARMOUR</b>.' },
  ABSORB: { grupo: 'monstruo', cuando: 'Cuando muere una miniatura a 1" o menos', desc: 'Si el caído tiene peana de <b>40mm o mayor</b> (amiga o enemiga), quita <b>1 Blood Marker</b> y recupera su <i>Tough</i> si ya lo había gastado.' },
  'ARTIFICIAL BODY': { grupo: 'monstruo', cuando: 'Al recibir una herida', desc: 'El atacante tira <b>-1 Injury Dice</b>.' },

  // ---------------- [G3] Armas y efectos de área
  INFECTION: { grupo: 'arma', cuando: 'Al herir', desc: 'Pone <i>Infection Markers</i> en vez de sangre normal; se acumulan y ganan <b>+1 marca</b> extra al fin de cada ronda (máx. 6).' },
  'BLAST 3"': { grupo: 'arma', cuando: 'Área 3"', desc: 'Afecta a todo a <b>3" o menos</b> del punto de impacto.' },
  SCATTER: { grupo: 'arma', cuando: 'Si falla', desc: 'Si el disparo falla (menos de 7), se desvía <b>1d6"</b> y explota ahí.' },
  'AUTOMATIC 3': { grupo: 'arma', cuando: 'Al disparar', desc: 'Hace <b>3 ataques seguidos</b> (repartibles dentro del alcance).' },
  SHRAPNEL: { grupo: 'arma', cuando: 'Al herir', desc: 'Suma <b>+1 marca</b> extra (anulado por <i>Combat Helmet</i>).' },
  FIRE: { grupo: 'arma', cuando: 'Al herir', desc: 'Anula <i>Undead Fortitude</i> y aplica <b>+1 Blood Marker</b> extra al impactar (salvo <i>DEMONIC</i>).' },
  GAS: { grupo: 'arma', cuando: 'Al herir', desc: 'Aplica <b>+1 Blood Marker</b> extra salvo que el objetivo lleve máscara antigás o tenga <i>NEGATE GAS</i>.' },
  HEAVY: { grupo: 'arma', cuando: 'Al equipar', desc: 'Sin escudo y penaliza mover (ignorado por <i>Strong</i>). A dos manos: <b>+1D</b> en <i>Injury Roll</i>.', dados: { herida: 1 } },
  ASSAULT: { grupo: 'arma', cuando: 'Al disparar', desc: 'Permite cargar tras disparar.' },
  'IGNORE ARMOUR': { grupo: 'arma', cuando: 'Al herir', desc: 'La armadura del objetivo cuenta como <b>0</b>.' },
  RISKY: { grupo: 'arma', cuando: 'Acción arriesgada', desc: 'Si fallas la tirada, tu activación termina en el acto.' },

  // ---------------- [G4] Habilidades de facción (las que se repiten en varias unidades)
  'UNDEAD FORTITUDE': { grupo: 'faccion', cuando: 'Al recibir una herida', desc: 'Resta <b>-1 Injury Dice</b> al atacante, excepto si el ataque tiene la keyword <b>FIRE</b>.' },
  'OVERWHELMING HORDE': { grupo: 'faccion', cuando: 'En melé', desc: 'Gana <b>+1D</b> por cada otro aliado a <b>3" del objetivo</b>. Desarmado: sin penalizador al impactar, pero <b>-1D</b> en <i>Injury Roll</i>.' },
  "BEELZEBUB'S TOUCH": { grupo: 'faccion', cuando: 'Al impactar', desc: 'Pone una <b>marca de infección</b> extra; en el ataque especial no hace <i>Injury Roll</i> e ignora armadura.' },
  'MADDENING BUZZ': { grupo: 'faccion', cuando: 'Aura de 6"', desc: 'Cualquier enemigo a <b>6" o menos</b> sufre <b>-1D</b> en sus tiradas (o sus acciones cuentan como <i>RISKY</i>).' },
  'HELLFLY HOST': { grupo: 'faccion', cuando: 'Pasiva de despliegue', desc: 'Cambia <i>Undead Fortitude</i> por movimiento <b>6"/Flying</b>.' },
  'COMBAT HELMET': { grupo: 'faccion', cuando: 'Al recibir impacto', desc: 'Anula la marca extra de <i>Shrapnel</i>.' },
  TOXIC: { grupo: 'faccion', cuando: 'En melé', desc: 'Sus ataques infectan: aplican marcas de infección al herir.' },
  BODYGUARD: { grupo: 'faccion', cuando: 'Cuando impactan a un aliado cercano', desc: 'Puede recibir el impacto en su lugar.' },
  'GOETIC POWERS': { grupo: 'faccion', cuando: 'Al activarse', desc: 'Lanza poderes pagando con <b>Blood Markers</b> de modelos no demoníacos del campo (sin línea de visión).' },
};

// Palabras que conviene ofrecer al crear un arma (el resto son de unidad)
export const PALABRAS_ARMA = Object.keys(KEYWORDS).filter((p) => KEYWORDS[p].grupo === 'arma');
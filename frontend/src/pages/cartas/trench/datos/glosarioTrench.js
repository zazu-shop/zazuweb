// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\datos\glosarioTrench.js
// Glosario de Trench Crusade (reglas 1.1, Keyword Glossary del Digital Rulebook y compendios de facción).
// Para agregar una palabra nueva basta con sumarla aquí: { grupo, cuando, desc }.
//   grupo: 'unidad' → [G1] · 'monstruo' → [G2] · 'arma' → [G3] · 'faccion' → [G4]
//   cuando: momento en que se aplica (sale en negrita) · desc: qué hace (admite <b> e <i>)
// Textos resumidos por el club a partir de las reglas gratuitas oficiales.

export const GRUPOS_GLOSARIO = [
  { id: 'G1', name: 'Keywords Base', tag: 'Keywords Universales', grupo: 'unidad', left: 'Keywords de Unidad' },
  { id: 'G2', name: 'Monstruos', tag: 'Habilidades de Monstruo', grupo: 'monstruo', left: 'Monstruos' },
  { id: 'G3', name: 'Armas y Área', tag: 'Armas y Efectos de Área', grupo: 'arma', left: 'Reglas de Armamento' },
  { id: 'G4', name: 'Habilidades Banda', tag: 'Habilidades de Facción', grupo: 'faccion', left: 'Habilidades Únicas' },
];

export const KEYWORDS = {
  // ---------------- [G1] Palabras de unidad
  ELITE: { grupo: 'unidad', cuando: 'Al armar la banda', desc: 'Los modelos más veteranos y heroicos de la banda.' },
  LEADER: { grupo: 'unidad', cuando: 'Moral', desc: '<b>+1D</b> a las pruebas de moral si tienes al menos un LEADER en el campo que no esté Down ni Out of Action.' },
  TOUGH: { grupo: 'unidad', cuando: 'Al quedar Out of Action', desc: 'La <b>primera vez</b> que saca Out of Action en la tabla de heridas, cuenta como <i>Down</i>.' },
  FEAR: { grupo: 'unidad', cuando: 'En melé', desc: '<b>-1D</b> a los ataques cuerpo a cuerpo contra este modelo (si el atacante también tiene FEAR, se anula). Además tiene <i>NEGATE FEAR</i>.' },
  STRONG: { grupo: 'unidad', cuando: 'Al equipar', desc: 'Tiene <i>NEGATE HEAVY</i> y puede usar un arma de melé a dos manos como si fuera de una.' },
  FLYING: { grupo: 'unidad', cuando: 'Al moverse', desc: 'Mide el movimiento por el aire; debe terminar en el campo o sobre terreno. No hace tirada de herida al caer.' },
  INFILTRATOR: { grupo: 'unidad', cuando: 'Al desplegar', desc: 'Se despliega en cualquier punto fuera de la vista de los enemigos y a <b>8" o más</b> de ellos, después de los demás. Si no puede, hasta 6" fuera de tu zona.' },
  SKIRMISHER: { grupo: 'unidad', cuando: 'Al ser cargado', desc: 'Si no está a 1" de un enemigo, puede evadir moviendo <b>D3"</b> antes de la carga.' },
  ARTIFICIAL: { grupo: 'unidad', cuando: 'Etiqueta', desc: 'Construido con elementos no orgánicos.' },
  DEMONIC: { grupo: 'unidad', cuando: 'Siempre', desc: 'Tiene <i>NEGATE FIRE</i>.' },
  MERCENARY: { grupo: 'unidad', cuando: 'Al contratar', desc: 'Se paga con Gloria y no usa las reglas de banda que dicen "modelos de la banda X".' },
  GOLEM: { grupo: 'unidad', cuando: 'Al quedar Out of Action', desc: 'Queda <i>Down</i> en su lugar, salvo que fuera una tirada Bloodbath. No se le pueden quitar marcas de sangre.' },
  'NEGATE FIRE': { grupo: 'unidad', cuando: 'Siempre', desc: 'No le afecta <i>FIRE</i>.' },
  'NEGATE FEAR': { grupo: 'unidad', cuando: 'Siempre', desc: 'No le afecta <i>FEAR</i>.' },
  'NEGATE GAS': { grupo: 'unidad', cuando: 'Siempre', desc: 'No le afecta <i>GAS</i>.' },
  'NEGATE MINED': { grupo: 'unidad', cuando: 'Al moverse', desc: 'No hace estallar minas.' },
  'NEGATE SHRAPNEL': { grupo: 'unidad', cuando: 'Siempre', desc: 'No le afecta <i>SHRAPNEL</i>.' },
  'NEGATE DIFFICULT TERRAIN': { grupo: 'unidad', cuando: 'Al moverse', desc: 'El terreno difícil no lo frena.' },
  'NEGATE CUMBERSOME': { grupo: 'unidad', cuando: 'Al equipar', desc: 'No le afecta <i>CUMBERSOME</i>.' },
  'REGENERATE 1': { grupo: 'unidad', cuando: 'Al activarse', desc: 'Antes de actuar puede quitarse hasta <b>1</b> marca de sangre.' },
  UNPROMOTABLE: { grupo: 'unidad', cuando: 'En campaña', desc: 'No puede ascender a ELITE.' },
  'LIMITED POTENTIAL': { grupo: 'unidad', cuando: 'En campaña', desc: 'No puede tener más de 7 puntos de experiencia.' },
  FIRETEAM: { grupo: 'unidad', cuando: 'Al activarse', desc: 'Se activa junto a su pareja: actúan en cualquier orden y, si una activación termina, termina la de ambos.' },
  PILGRIM: { grupo: 'unidad', cuando: 'Al hacer Dash', desc: 'Si no es ELITE, su Dash debe acercarlo lo más posible a un enemigo visible.' },

  // ---------------- [G2] Monstruos y criaturas grandes
  CORPULENT: { grupo: 'monstruo', cuando: 'Al recibir una herida', desc: '<b>-2 Injury Dice</b> a las tiradas de herida contra él.' },
  UNSTOPPABLE: { grupo: 'monstruo', cuando: 'Al moverse', desc: 'Enemigos de peana 32mm o menos no le hacen golpes gratuitos, y puede moverse o cargar si todos los enemigos a 1" son de 32mm o menos.' },
  TRAMPLE: { grupo: 'monstruo', cuando: 'Acción', desc: 'Ataque cuerpo a cuerpo sin arma contra un enemigo <i>Down</i>, con <b>IGNORE ARMOUR</b>.' },
  ABSORB: { grupo: 'monstruo', cuando: 'Cuando cae un modelo a 1"', desc: 'Puede quitarse 1 marca de sangre. Si el caído tenía peana de <b>40mm+</b> y el Amalgam ya gastó su TOUGH, lo <b>recupera</b> para el próximo Out of Action.' },
  'ARTIFICIAL LIFE': { grupo: 'monstruo', cuando: 'Al recibir una herida', desc: '<b>-1 Injury Dice</b> a las heridas contra él.' },

  // ---------------- [G3] Armas
  INFECTION: { grupo: 'arma', cuando: 'Al herir', desc: 'La herida pone <i>marcas de infección</i> <b>en lugar</b> de sangre, no las dos (máx. 6, aparte de las de sangre). Cada vez que el modelo marcado <b>se activa</b>, gana +1 antes de actuar.' },
  'SEMI-SENTIENT BULLETS': { grupo: 'arma', cuando: 'Con crítico', desc: 'Solo si el disparo es <b>crítico</b>, la herida pone marcas de infección.' },
  'BLAST 3"': { grupo: 'arma', cuando: 'Área', desc: 'Impacta a todo modelo con línea de vista a 3" del objetivo (y a tus aliados a 1" de un enemigo impactado). El +1 Injury Dice del crítico solo va al objetivo.' },
  SCATTER: { grupo: 'arma', cuando: 'Si falla', desc: 'En vez de fallar, se desvía <b>7 menos tu tirada</b> en pulgadas, hacia donde elija el rival.' },
  'AUTOMATIC 3': { grupo: 'arma', cuando: 'Al disparar', desc: 'Hace <b>3 ataques</b> seguidos; los objetivos deben estar a 6" entre sí.' },
  'CLEAVE 2': { grupo: 'arma', cuando: 'En melé', desc: 'Hace <b>2 ataques</b> seguidos; pueden ir a enemigos distintos.' },
  'CLEAVE 3': { grupo: 'arma', cuando: 'En melé', desc: 'Hace <b>3 ataques</b> seguidos; pueden ir a enemigos distintos.' },
  SHRAPNEL: { grupo: 'arma', cuando: 'Tras la herida', desc: '<b>+1 marca de sangre</b> extra al objetivo, aunque el resultado sea Sin efecto.' },
  FIRE: { grupo: 'arma', cuando: 'Tras la herida', desc: '<b>+1 marca de sangre</b> extra al objetivo, aunque el resultado sea Sin efecto.' },
  GAS: { grupo: 'arma', cuando: 'Tras la herida', desc: '<b>+1 marca de sangre</b> extra al objetivo, aunque el resultado sea Sin efecto.' },
  HEAVY: { grupo: 'arma', cuando: 'Al equipar', desc: 'Solo una pieza HEAVY por modelo y sin bono de carga. Si es de disparo, no puede mover, cargar, retirarse ni hacer Dash en la misma activación.' },
  ASSAULT: { grupo: 'arma', cuando: 'Al disparar', desc: 'Puede cargar o luchar en la misma activación después de disparar.' },
  'ARMOUR PIERCING': { grupo: 'arma', cuando: 'Al herir', desc: 'Reduce en <b>1</b> la armadura del objetivo (mínimo 0).' },
  'IGNORE ARMOUR': { grupo: 'arma', cuando: 'Al herir', desc: 'Ignora la armadura y los escudos del objetivo.' },
  CRITICAL: { grupo: 'arma', cuando: 'Con crítico', desc: '<b>+2 Injury Dice</b> en vez de +1.' },
  DEADLY: { grupo: 'arma', cuando: 'Al herir', desc: 'Tira <b>3d6</b> y suma los tres.' },
  FLAMETHROWER: { grupo: 'arma', cuando: 'Al disparar', desc: 'Impacta automáticamente (no tira, así que nunca es crítico).' },
  FUMBLE: { grupo: 'arma', cuando: 'Si sacas 2 o menos', desc: 'El ataque te impacta a ti en vez de al objetivo.' },
  SHOTGUN: { grupo: 'arma', cuando: 'A largo alcance', desc: 'La penalización es <b>-1 Injury Dice</b> en vez de -1D.' },
  RISKY: { grupo: 'arma', cuando: 'Al usarla', desc: 'La tirada pasa a ser arriesgada: si falla, termina la activación.' },
  CUMBERSOME: { grupo: 'arma', cuando: 'Al equipar', desc: 'Necesita dos manos incluso con STRONG.' },
  BLOCK: { grupo: 'arma', cuando: 'Al ser cargado', desc: '<b>-1D</b> a los ataques de melé contra él si el atacante cargó este turno.' },
  PISTOL: { grupo: 'arma', cuando: 'En melé', desc: 'Puede hacer un disparo contra un objetivo a 1" en vez de un ataque cuerpo a cuerpo.' },
  CONSUMABLE: { grupo: 'arma', cuando: 'En campaña', desc: 'Se pierde al final de la partida en que se usa.' },
  HELD: { grupo: 'arma', cuando: 'Al equipar', desc: 'Ocupa una mano siempre: solo puede llevar además un arma a una mano o un escudo.' },
  INNATE: { grupo: 'arma', cuando: 'En campaña', desc: 'No se puede quitar ni perder.' },

  // ---------------- [G4] Habilidades de facción
  'UNDEAD FORTITUDE': { grupo: 'faccion', cuando: 'Al recibir una herida', desc: '<b>-1 Injury Dice</b> a las heridas contra él, salvo ataques con <b>FIRE</b>.' },
  'OVERWHELMING HORDE': { grupo: 'faccion', cuando: 'En melé', desc: 'Ataca aunque no tenga arma, y suma <b>+1D</b> por cada otro aliado a 3" del atacante.' },
  "BEELZEBUB'S TOUCH": { grupo: 'faccion', cuando: 'Al herir en melé', desc: 'Si su ataque pone marcas de sangre o infección, pone <b>1 marca de infección</b> extra.' },
  'MADDENING BUZZ': { grupo: 'faccion', cuando: 'Aura de 8"', desc: 'Las tiradas de éxito de enemigos a 8" pasan a ser <i>arriesgadas</i> (solo 1 Herald, +10d).' },
  'HELLFLY HOST': { grupo: 'faccion', cuando: 'Cepa de Thrall', desc: 'Movimiento <b>6"/Flying</b> y FLYING, pero pierde <i>Undead Fortitude</i>.' },
  'COMBAT HELMET': { grupo: 'faccion', cuando: 'Al recibir impacto', desc: 'Casco: protege de la marca extra de <i>SHRAPNEL</i>.' },
  BODYGUARD: { grupo: 'faccion', cuando: 'Cuando impactan a un aliado a 1"', desc: 'Puede recibir el impacto en su lugar (no contra ataques a varios modelos, como BLAST).' },
  'GOETIC POWERS': { grupo: 'faccion', cuando: 'Hechizos', desc: 'Se lanzan pagando <b>marcas de pecado</b> de modelos DEMONIC aliados, estén donde estén.' },
};

// Palabras que conviene ofrecer al crear un arma
export const PALABRAS_ARMA = Object.keys(KEYWORDS).filter((p) => KEYWORDS[p].grupo === 'arma');

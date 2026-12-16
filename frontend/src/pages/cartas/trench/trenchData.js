// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\trenchData.js
// Datos de Trench Crusade: categorías de carta, palabras clave (glosario), facciones con sus unidades,
// reglas de facción y counters. Los textos vienen del generador inicial (v11) del Cult of the Black Grail.

// Categorías de unidad → tema de color de la carta (los mismos del HTML inicial)
export const CATEGORIAS = {
  elite: { name: 'Élite', theme: 'tc-elite' },
  tropa: { name: 'Tropa', theme: 'tc-tropa' },
  monstruo: { name: 'Monstruo', theme: 'tc-monstruo' },
  volador: { name: 'Volador', theme: 'tc-volador' },
};

// Grupos del glosario: cada uno se vuelve una carta [G1]…[G5] si la banda usa alguna de sus palabras
export const GRUPOS_GLOSARIO = [
  { id: 'G1', name: 'Keywords Base', tag: 'Keywords Universales', grupo: 'unidad', left: 'Keywords de Unidad' },
  { id: 'G2', name: 'Monstruos', tag: 'Habilidades de Monstruo', grupo: 'monstruo', left: 'Monstruos' },
  { id: 'G3', name: 'Armas y Área', tag: 'Armas y Efectos de Área', grupo: 'arma', left: 'Reglas de Armamento' },
  { id: 'G4', name: 'Habilidades Banda', tag: 'Habilidades de Facción', grupo: 'faccion', left: 'Habilidades Únicas' },
];

// Palabras clave y habilidades. `cuando` = momento en que se aplica (se muestra en negrita).
// `dados`: lo que la palabra suma a una tirada, para ofrecerla al preparar (ver trenchCalc).
export const KEYWORDS = {
  // ---- Unidad [G1]
  TOUGH: { grupo: 'unidad', cuando: 'Al quedar Out of Action', desc: 'La 1ª vez en la partida que debería morir, ignora la muerte, queda en estado <i>Down</i> (tumbado) y sigue jugando.' },
  FEAR: { grupo: 'unidad', cuando: 'En combate cuerpo a cuerpo', desc: 'Enemigos sin <i>Fear</i> sufren <b>-1D</b> en todas sus tiradas de acción mientras estén trabados con esta unidad.' },
  FLYING: { grupo: 'unidad', cuando: 'Al moverse/cargar', desc: 'Ignora terreno difícil, muros, agua, caída y enemigos en el camino; puede aterrizar en alturas.' },
  STRONG: { grupo: 'unidad', cuando: 'Al equipar/disparar', desc: 'Ignora la penalización de movimiento/disparo de armas con palabra clave <i>HEAVY</i>.' },
  'NEGATE GAS': { grupo: 'unidad', cuando: 'Black Grail', desc: 'Inmune a daño/efectos de armas <i>GAS</i> y a marcadores de infección enemigos.' },
  // ---- Monstruo [G2]
  CORPULENT: { grupo: 'monstruo', cuando: 'Al recibir una herida', desc: 'El atacante tira <b>-2 Injury Dice</b> (tira 4d6 y elige los 2 más bajos) para herir.' },
  UNSTOPPABLE: { grupo: 'monstruo', cuando: 'Al mover o cargar', desc: 'Puede atravesar peanas enemigas de <b>32mm o menos</b> sin detenerse (no puede terminar encima de ellas).' },
  TRAMPLE: { grupo: 'monstruo', cuando: 'Al pasar sobre un enemigo Down', desc: 'Si mueve o carga pasando por encima de un modelo tumbado (<i>Down</i>), le hace un ataque automático con <b>IGNORE ARMOUR</b>.' },
  ABSORB: { grupo: 'monstruo', cuando: 'Cuando muere una miniatura a 1" o menos', desc: 'Si el caído tiene peana de <b>40mm o mayor</b> (amiga o enemiga), quita <b>1 Blood Marker</b> y recupera su <i>Tough</i> si ya lo había gastado.' },
  // ---- Armas [G3]
  INFECTION: { grupo: 'arma', cuando: 'Al herir', desc: 'Pone <i>Infection Markers</i> en vez de sangre normal; se acumulan y ganan <b>+1 marca</b> extra al fin de cada ronda (máx. 6).' },
  'BLAST 3"': { grupo: 'arma', cuando: 'Área 3"', desc: 'Afecta a todo a <b>3" o menos</b> del punto de impacto.' },
  SCATTER: { grupo: 'arma', cuando: 'Si falla', desc: 'Si el disparo falla (menos de 7), se desvía <b>1d6"</b> y explota ahí.' },
  'AUTOMATIC 3': { grupo: 'arma', cuando: 'Al disparar', desc: 'Hace <b>3 ataques seguidos</b> (repartibles dentro del alcance).' },
  SHRAPNEL: { grupo: 'arma', cuando: 'Al herir', desc: 'Suma <b>+1 marca</b> extra (anulado por <i>Combat Helmet</i>).' },
  HEAVY: { grupo: 'arma', cuando: 'Al equipar', desc: 'Sin escudo y penaliza mover (ignorado por <i>Strong</i>). A dos manos: <b>+1D</b> en <i>Injury Roll</i>.', dados: { herida: 1 } },
  ASSAULT: { grupo: 'arma', cuando: 'Al disparar', desc: 'Permite cargar tras disparar.' },
  'IGNORE ARMOUR': { grupo: 'arma', cuando: 'Al herir', desc: 'La armadura del objetivo cuenta como <b>0</b>.' },
  FIRE: { grupo: 'arma', cuando: 'Al herir', desc: 'Anula <i>Undead Fortitude</i> y aplica <b>+1 Blood Marker</b> extra al impactar.' },
  // ---- Facción [G4]
  'MADDENING BUZZ': { grupo: 'faccion', cuando: 'Aura pasiva de 6"', desc: 'Cualquier enemigo a <b>6" o menos</b> sufre <b>-1D</b> en todas sus tiradas (disparo, melé, Dash). Se acumula con <i>Fear</i> e <i>Infection</i>.' },
  "BEELZEBUB'S TOUCH": { grupo: 'faccion', cuando: 'Ataque melé especial', desc: 'No hace <i>Injury Roll</i>; al impactar pone <b>2 marcas</b> de infección (<b>3</b> en crítico) ignorando armadura.' },
  'UNDEAD FORTITUDE': { grupo: 'faccion', cuando: 'Al recibir una herida', desc: 'Resta <b>-1 Injury Dice</b> al atacante, excepto si el ataque tiene la keyword <b>FIRE</b>.' },
  'OVERWHELMING HORDE': { grupo: 'faccion', cuando: 'En melé', desc: 'Gana <b>+1D</b> por cada otro aliado a <b>3" del objetivo</b> (máx. <b>+3D</b>). Desarmado: sin penalizador al impactar, pero <b>-1D</b> en <i>Injury Roll</i>.' },
  'HELLFLY HOST': { grupo: 'faccion', cuando: 'Pasiva de despliegue', desc: 'Cambia <i>Undead Fortitude</i> por movimiento <b>6"/Flying</b>.' },
  'COMBAT HELMET': { grupo: 'faccion', cuando: 'Al recibir impacto', desc: 'Anula la marca extra de <i>Shrapnel</i>.' },
};

// Arma: tipo 'dist' | 'mele'; mod = dados extra para impactar; herida = dados extra al herir;
// auto = impacta sin tirar; sinHerida = no hace Injury Roll (pone marcas); marcas = marcas que pone al impactar
const arma = (name, tipo, alcance, extra = {}) => ({ name, tipo, alcance, mod: 0, herida: 0, auto: false, sinHerida: false, marcas: 0, keywords: [], nota: '', ...extra });

export const FACCIONES = {
  'grial-negro': {
    name: 'Cult of the Black Grail',
    es: 'Culto del Grial Negro',
    arte: 'tcBlackGrail',
    // Carta de reglas de facción [G0]
    reglas: {
      name: 'Grial Negro: Dados e Infección',
      tag: 'Reglas Base · Grial Negro',
      desc: `<b>1. Impacto (Base 2d6):</b> <b>7+</b> impacta (<b>12</b> = Crítico: +1D en <i>Injury Roll</i>). (&gt;50% alcance o cobertura = <b>-1D</b>).<br>
• <b>Dados +D / -D:</b> <b>+1D</b> = tira 3d6 y suma <b>2 altos</b> | <b>-1D</b> = tira 3d6 y suma <b>2 bajos</b>.<br>
<b>2. Injury Roll (al impactar):</b> Se activa tras cada impacto/explosión. Tira <b>2d6 - Armadura</b> (ver detalle y defensas en <b>[G5]</b>).<br>
<b>3. Infection (máx. 6):</b> Solo si tiene ≥1 marca, gástalas (se retiran) para <b>+1D/marca</b> al herirle o <b>-1D/marca</b> en sus acciones. Fin ronda: <b>+1 marca</b>.<br>
<b>4. Moral (Break Test):</b> Al perder ≥50% de tu banda, chequea <b>2d6 (7+)</b> al inicio de ronda o pierdes la batalla.`,
      left: '7+ Impacto · Ver [G5]',
      right: '+1 Marca/Ronda',
    },
    // Marcas que pone esta facción en los enemigos (contador del modo mazo)
    marcaEnemiga: 'Infección',
    unidades: [
      {
        id: 'lord-of-tumors', name: 'Lord of Tumors', cat: 'elite', cost: 197, tag: 'Comandante', base: '40mm', arte: 'tcLordTumors',
        mov: '6" Inf', rango: 1, mele: 2, armadura: -2, keywords: ['TOUGH', 'FEAR', 'STRONG', 'NEGATE GAS'],
        armas: [
          arma('Putrid Shotgun', 'dist', '12"', { auto: true, keywords: ['BLAST 3"', 'SHRAPNEL', 'INFECTION'], nota: 'Impacto auto' }),
          arma('Plague Blade', 'mele', 'Melé', { keywords: ['INFECTION'], nota: 'Al herir aplica +1 Infection Marker' }),
          arma("Beelzebub's Touch", 'mele', 'Melé', { sinHerida: true, marcas: 2, keywords: ["BEELZEBUB'S TOUCH"], nota: 'Sin Injury Roll: 2 marcas (3 en crítico) ignorando armadura' }),
        ],
        habilidades: [],
      },
      {
        id: 'plague-knight', name: 'Plague Knight', cat: 'elite', cost: 142, tag: 'Companion of Fly', base: '32mm', arte: 'tcPlagueKnight',
        mov: '6" Inf', rango: 0, mele: 2, armadura: -2, keywords: ['FEAR', 'NEGATE GAS', 'COMBAT HELMET'],
        armas: [
          arma('Putrid Shotgun', 'dist', '12"', { auto: true, keywords: ['BLAST 3"', 'SHRAPNEL', 'INFECTION'], nota: 'Impacto auto (sin Assault)' }),
          arma('Greatsword / Axe', 'mele', 'Melé', { herida: 1, keywords: ['HEAVY'], nota: 'A 2 manos (sin escudo)' }),
        ],
        habilidades: [{ name: 'Melee Knight', desc: 'Pasiva (+1D base +1D rango).' }],
      },
      {
        id: 'amalgam', name: 'Amalgam', cat: 'monstruo', cost: 170, tag: 'Bombardment', base: '60mm', arte: 'tcAmalgam',
        mov: '5" Inf', rango: 1, mele: 0, armadura: -1, keywords: ['TOUGH', 'FEAR', 'NEGATE GAS', 'CORPULENT', 'UNSTOPPABLE', 'TRAMPLE', 'ABSORB'],
        armas: [
          arma('Gluttonous Arsenal · 3 tiros', 'dist', '24"', { keywords: ['AUTOMATIC 3'], nota: '3 ataques' }),
          arma('Gluttonous Arsenal · área', 'dist', '24"', { keywords: ['BLAST 3"', 'SCATTER'], nota: 'Área 3"; si falla se desvía 1d6"' }),
        ],
        habilidades: [],
      },
      {
        id: 'herald-buzz', name: 'Herald of Beelzebub #1', cat: 'volador', cost: 75, tag: 'Maddening Buzz', base: '32mm', arte: 'tcHerald',
        mov: '10" Fly', rango: 0, mele: 0, armadura: 0, keywords: ['FLYING', 'FEAR', 'NEGATE GAS', 'MADDENING BUZZ'],
        armas: [arma('Infested Rifle', 'dist', '24"', { keywords: ['INFECTION'], nota: '-1D a más de 12"' })],
        habilidades: [],
      },
      {
        id: 'herald-sniper', name: 'Herald of Beelzebub #2', cat: 'volador', cost: 65, tag: 'Francotirador', base: '32mm', arte: 'tcHerald',
        mov: '10" Fly', rango: 0, mele: 0, armadura: 0, keywords: ['FLYING', 'FEAR', 'NEGATE GAS'],
        armas: [arma('Infested Rifle', 'dist', '24"', { keywords: ['INFECTION'], nota: '-1D a más de 12"' })],
        habilidades: [{ name: 'Vuelo Táctico (10" Fly)', desc: 'Al moverse, salta trincheras y sube a alturas para anular la cobertura del rival.' }],
      },
      {
        id: 'thrall-terrestre', name: 'Grail Thrall (Terrestre)', cat: 'tropa', cost: 25, tag: 'Escudo Vivo', base: '25mm', arte: 'tcThrall',
        mov: '5" Inf', rango: -1, mele: -1, armadura: 0, keywords: ['FEAR', 'NEGATE GAS', 'UNDEAD FORTITUDE', 'OVERWHELMING HORDE'],
        armas: [arma('Desarmado', 'mele', 'Melé', { herida: -1, nota: 'Sin penalizador al impactar; -1D al herir' })],
        habilidades: [],
      },
      {
        id: 'thrall-volador', name: 'Grail Thrall (Volador)', cat: 'volador', cost: 25, tag: 'Hellfly Host', base: '25mm', arte: 'tcFlyThrall',
        mov: '6" Fly', rango: -1, mele: -1, armadura: 0, keywords: ['FLYING', 'FEAR', 'NEGATE GAS', 'HELLFLY HOST', 'OVERWHELMING HORDE'],
        armas: [arma('Desarmado', 'mele', 'Melé', { herida: -1, nota: 'Sin penalizador al impactar; -1D al herir' })],
        habilidades: [],
      },
    ],
    // Counters [C1]–[C3]: lo que el rival usa contra esta banda (texto editable en el editor)
    counters: [
      {
        id: 'C1', name: 'Anulan Defensas', tag: 'Anulan tus Defensas', left: 'Peligro Defensivo',
        desc: `<p><b>FIRE (Lanzallamas / Granadas Incendiarias)</b> · <b>Counter a Thralls:</b> Anula por completo <i>Undead Fortitude</i> (pierdes el -1 Injury Dice) y además aplica <b>+1 Blood Marker</b> extra al impactar.</p>
<p><b>ARMOUR-PIERCING / IGNORE ARMOUR</b> (<i>Sniper, Anti-Materiel, Ejecutores</i>) · <b>Counter a Élites y Amalgam:</b> Ignoran o reducen tu <b>Armour -2 / -1</b>, dejándolos expuestos a morir de un tiro.</p>
<p><b>COMBAT HELMET / GAS MASK</b> · <b>Counter a Putrid Shotgun:</b> El casco anula el marcador extra de <i>Shrapnel</i> (aunque la máscara NO te frena porque tus armas usan <i>Infection</i>, no <i>Gas</i>).</p>
<p><b>HOLY / BLESSED WEAPONS</b> (<i>New Antioch / Trench Pilgrims</i>) · <b>Counter a Demonios/Grial:</b> Suman <b>+1D al herir</b> contra unidades demoníacas o corruptas.</p>`,
      },
      {
        id: 'C2', name: 'Anulan Ventajas', tag: 'Anulan tus Ventajas', left: 'Peligro Táctico',
        desc: `<p><b>FEAR / ELITE BRAVE</b> (<i>Trench Clerics, Communicants, Heretic Priests</i>) · <b>Counter a tu Aura:</b> Si el enemigo tiene <i>Fear</i> o inmunidad psicológica, ignora el <b>-1D de Fear</b> de toda tu banda en melé.</p>
<p><b>PURIFY / REMOVE MARKERS</b> (<i>Trench Cleric, Médicos, Reliquias</i>) · <b>Counter a Infección:</b> Limpian tus <i>Infection Markers</i> antes de que los gastes o antes de fin de ronda.</p>
<p><b>MACHINE ARMOUR / HEAVY SHIELD</b> (<i>Mechanized Infantry, Anointed</i>) · <b>Counter a Thralls y Escopetas:</b> Con <b>Armour -2/-3</b>, tus Thralls desarmados (que tiran <b>-1D</b> en <i>Injury Roll</i>) casi no pueden matarlos.</p>
<p><b>SNIPERS / LARGO ALCANCE (36"+)</b> · <b>Counter a tu Banda Corta:</b> Tu alcance máx. es 24" (y escopetas 12"); te castigan si avanzas en campo abierto sin cobertura.</p>`,
      },
      {
        id: 'C3', name: 'Unidades Rivales', tag: 'Unidades Enemigas Peligrosas', left: 'Prioridad de Fuego',
        desc: `<p><b>TRENCH CLERIC / PROPHET</b> · <b>Counter Total:</b> Tiene <i>Fear</i>, limpia marcadores de infección y bufa aliados. <b>Solución:</b> Cázalo rápido con los <i>Heralds</i> o el <i>Amalgam</i>.</p>
<p><b>COMMUNICANT / SHRINE ANCHORITE</b> · <b>Tanque Melé:</b> <i>Tough</i>, <i>Fear</i> y pegada brutal que supera a tus Thralls. <b>Solución:</b> Satúralo de <i>Infection</i> (<i>Beelzebub's Touch</i>) y remátalo gastando 4-5 marcas.</p>
<p><b>HERETIC DEATH COMMANDO / ASSASSINS</b> · <b>Caza-Élites:</b> Se infiltran/ocultan y buscan matar a tu <i>Lord of Tumors</i>. <b>Solución:</b> Rodéalo de <i>Thralls</i> para bloquear cargas y cubre con <i>Maddening Buzz</i> (-1D).</p>
<p><b>FLAMETHROWER TROOPS</b> · <b>Quema-Hordas:</b> Impactan auto y borran tus <i>Thralls</i> (anulan <i>Undead Fortitude</i>). <b>Solución:</b> Separa tus Thralls a &gt;3" entre sí hasta el turno de carga.</p>`,
      },
    ],
  },
  // Facción libre: el jugador arma sus unidades desde cero (para otras bandas del club)
  personalizada: {
    name: 'Otra facción (personalizada)',
    es: 'Personalizada',
    arte: 'tcBlackGrail',
    reglas: null,
    marcaEnemiga: '',
    unidades: [],
    counters: [],
  },
};

// Tabla de heridas [G5] (común a todas las bandas)
export const INJURY = {
  name: 'Injury Roll y Defensas',
  tag: 'Heridas y Supervivencia',
  desc: `<p><b>CUÁNDO SE ACTIVA:</b> Tras recibir un impacto (disparo, melé, <i>Blast</i>, caída o <i>Trample</i>). El atacante tira <b>2d6 - tu Armadura</b> (puede gastar tus <i>Blood Markers</i> para sumar <b>+1D/marca</b>).<br>
• <b>2–6:</b> +1 <i>Blood Marker</i> | <b>7–8:</b> <i>Down</i> (+2 marcas; al activarte te levantas y actúas con -1D) | <b>9+:</b> <i>Out of Action</i> (muere).</p>`,
  left: '2d6 - Armadura',
};

// Resultado de una tirada de herida
export function resultadoHerida(total) {
  if (total >= 9) return { k: 'fuera', titulo: 'Out of Action', texto: 'Queda fuera de combate (muere). Si tiene TOUGH y no lo gastó, queda Down en su lugar.' };
  if (total >= 7) return { k: 'down', titulo: 'Down', texto: 'Queda tumbado y recibe +2 marcas de sangre; al activarse se levanta y actúa con -1D.' };
  return { k: 'sangre', titulo: 'Herida menor', texto: '+1 Blood Marker (o marca de infección si el arma tiene INFECTION).' };
}

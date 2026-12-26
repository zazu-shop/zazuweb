// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\datos\dndData.js
import { MAS_CONJUROS } from './dndConjuros';
import { SPELLS_EN, WEAPONS_EN } from './dndIngles';
// Datos de reglas D&D 2024 basados en el SRD 5.2 (CC-BY-4.0, Wizards of the Coast).
// Textos parafraseados y resumidos para caber en una carta.
// Valores con {expr} se calculan en dndCalc.js según el personaje.

export const ABILITIES = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];

// ---------------------------------------------------------------------------
// ESPECIES (razas)
// ---------------------------------------------------------------------------
export const SPECIES = {
  mediano: {
    name: 'Mediano', size: 'Pequeño', speed: 30, darkvision: 0,
    art: 'mediano de pelo rizado, capa con capucha, ojos astutos',
    traits: [
      { name: 'Valiente', cost: 'Pasiva', desc: 'Tienes <b>Ventaja</b> en las salvaciones para evitar o terminar la condición <b>Asustado</b>.', left: 'Siempre activo', right: 'Ventaja vs miedo' },
      { name: 'Agilidad de Mediano', cost: 'Pasiva', desc: 'Puedes moverte a través del espacio de cualquier criatura <b>al menos un tamaño mayor</b> que tú, pero no puedes terminar tu movimiento allí.', left: 'Movimiento', right: 'Cruza criaturas' },
      { name: 'Suerte', cost: 'Pasiva', desc: 'Cuando sacas un <b>1 natural</b> en el d20 de una prueba, ataque o salvación, puedes <b>volver a tirar</b> el dado y debes usar el nuevo resultado.', left: 'Siempre activo', right: 'Repite 1 en d20' },
      { name: 'Sigilo Natural', cost: 'Pasiva', desc: 'Puedes realizar la acción de <b>Esconderte</b> incluso cuando solo te oculta una criatura <b>al menos un tamaño mayor</b> que tú.', left: 'Sigilo', right: 'Esconder tras aliado' },
    ],
  },
  humano: {
    name: 'Humano', size: 'Mediano', speed: 30, darkvision: 0,
    art: 'aventurero humano curtido, mirada decidida',
    traits: [
      { name: 'Ingenioso', cost: 'Pasiva', desc: 'Ganas <b>Inspiración Heroica</b> cada vez que terminas un Descanso Largo. <b>Inspiración Heroica:</b> la gastas para <b>repetir una tirada de d20</b> (ataque, prueba o salvación) justo después de tirarla, y usas el nuevo resultado. Solo puedes tener una a la vez.', left: 'Descanso largo', right: 'Repetir un d20' },
      { name: 'Hábil', cost: 'Pasiva', desc: 'Ganas competencia en <b>una habilidad</b> de tu elección.', left: 'Origen', right: '+1 habilidad' },
      { name: 'Versátil', cost: 'Pasiva', desc: 'Ganas una <b>dote de Origen</b> de tu elección (por ejemplo, Hábil o Alerta).', left: 'Origen', right: '+1 dote' },
    ],
  },
  elfo: {
    name: 'Elfo', size: 'Mediano', speed: 30, darkvision: 60,
    art: 'elfo esbelto de orejas largas, ropajes élficos, bosque crepuscular',
    lineageLabel: 'Linaje élfico', lineageAbility: true,
    traits: [
      { name: 'Visión en la Oscuridad', cost: 'Pasiva', desc: 'Ves en luz tenue a <b>{darkvision} pies</b> como si fuera luz brillante, y en oscuridad como si fuera luz tenue.', left: '{darkvision} pies', right: 'Visión' },
      { name: 'Ascendencia Feérica', cost: 'Pasiva', desc: 'Tienes <b>Ventaja</b> en las salvaciones para evitar o terminar la condición <b>Hechizado</b>.', left: 'Siempre activo', right: 'Ventaja vs encanto' },
      { name: 'Linaje Élfico', cost: 'Pasiva', linaje: true, desc: 'Elige tu linaje (drow, alto elfo o elfo silvano) en el paso 1: te da un truco y conjuros en niveles 3 y 5.', left: 'Linaje', right: 'Magia innata' },
      { name: 'Sentidos Agudos', cost: 'Pasiva', desc: 'Tienes competencia en <b>Perspicacia, Percepción o Supervivencia</b> (elige una).', left: 'Origen', right: '+1 habilidad' },
      { name: 'Trance', cost: 'Pasiva', desc: 'No necesitas dormir. Puedes completar un <b>Descanso Largo en 4 horas</b> en meditación consciente.', left: 'Descanso', right: '4 horas' },
    ],
    lineages: {
      drow: { name: 'Drow', darkvision: 120, spells: [['luces-danzantes', 1], ['fuego-feerico', 3], ['oscuridad', 5]],
        desc: 'Tu visión en la oscuridad llega a <b>120 pies</b>. Conoces <i>Luces Danzantes</i>; en nivel 3, <i>Fuego Feérico</i>, y en nivel 5, <i>Oscuridad</i>: cada uno <b>1 vez gratis</b> por Descanso Largo o con espacios.', right: 'Drow' },
      alto: { name: 'Alto elfo', cantripSwap: 'mago', spells: [['prestidigitacion', 1], ['detectar-magia', 3], ['paso-brumoso', 5]],
        desc: 'Conoces un truco de Mago: <i>Prestidigitación</i> u otro que elijas (puedes cambiarlo tras un Descanso Largo); en nivel 3, <i>Detectar Magia</i>, y en nivel 5, <i>Paso Brumoso</i>: <b>1 vez gratis</b> por DL cada uno.', right: 'Alto elfo' },
      silvano: { name: 'Elfo silvano', speed: 35, spells: [['artesania-druidica', 1], ['zancada-prodigiosa', 3], ['pasar-sin-rastro', 5]],
        desc: 'Tu velocidad es <b>35 pies</b>. Conoces <i>Artesanía Druídica</i>; en nivel 3, <i>Zancada Prodigiosa</i>, y en nivel 5, <i>Pasar sin Rastro</i>: <b>1 vez gratis</b> por DL cada uno.', right: 'Elfo silvano' },
      // Linajes de otros libros: solo aparecen si la partida usa ese libro (libro: id de LIBROS). Los elfos de WoW
      // (de sangre, de la noche, nocheterna, del Vacío) ya están en la biblioteca del club como especies propias.
      lorwyn: { name: 'Elfo de Lorwyn', libro: 'lfl', cantripSwap: 'druida', spells: [['latigo-espinas', 1], ['orden-imperiosa', 3], ['silencio', 5]],
        desc: 'Conoces <i>Látigo de Espinas</i> u otro truco de Druida (puedes cambiarlo tras un Descanso Largo); en nivel 3, <i>Orden Imperiosa</i>, y en nivel 5, <i>Silencio</i>: <b>1 vez gratis</b> por DL cada uno.', right: 'Elfo de Lorwyn' },
      shadowmoor: { name: 'Elfo de Shadowmoor', libro: 'lfl', darkvision: 120, spells: [['chispa-estelar', 1], ['heroismo', 3], ['reposo-apacible', 5]],
        desc: 'Tu visión en la oscuridad llega a <b>120 pies</b>. Conoces <i>Chispa Estelar</i>; en nivel 3, <i>Heroísmo</i>, y en nivel 5, <i>Reposo Apacible</i>: <b>1 vez gratis</b> por DL cada uno.', right: 'Elfo de Shadowmoor' },
    },
  },
  enano: {
    resist: ['veneno'],
    name: 'Enano', size: 'Mediano', speed: 30, darkvision: 120, hpPerLevel: 1,
    art: 'enano robusto de barba trenzada, armadura forjada, salones de piedra',
    traits: [
      { name: 'Visión en la Oscuridad', cost: 'Pasiva', desc: 'Ves en luz tenue a <b>120 pies</b> como si fuera luz brillante, y en oscuridad como luz tenue.', left: '120 pies', right: 'Visión' },
      { name: 'Resiliencia Enana', cost: 'Pasiva', desc: 'Tienes <b>Resistencia al daño de Veneno</b> y <b>Ventaja</b> en las salvaciones para evitar o terminar la condición <b>Envenenado</b>.', left: 'Siempre activo', right: 'Resist. Veneno' },
      { name: 'Robustez Enana', cost: 'Pasiva', desc: 'Tus Puntos de Golpe máximos aumentan en <b>1 por cada nivel</b> (ya incluido: <b>+{level} PG</b>).', left: 'PG máximos', right: '+{level} PG' },
      { name: 'Afinidad con la Piedra', cost: 'BA', desc: 'Como Acción Adicional ganas <b>Sentido Sísmico a 60 pies</b> durante 10 minutos: percibes la posición de las criaturas que tocan el suelo, aunque no las veas. Debes estar sobre piedra o tocándola.', left: '60 pies · 10 min', right: 'Sentido sísmico' },
    ],
  },
  gnomo: {
    name: 'Gnomo', size: 'Pequeño', speed: 30, darkvision: 60,
    art: 'gnomo inventor con gafas de latón, taller lleno de artilugios',
    lineageLabel: 'Linaje gnómico', lineageAbility: true,
    traits: [
      { name: 'Visión en la Oscuridad', cost: 'Pasiva', desc: 'Ves en luz tenue a <b>60 pies</b> como si fuera luz brillante.', left: '60 pies', right: 'Visión' },
      { name: 'Astucia Gnómica', cost: 'Pasiva', desc: 'Tienes <b>Ventaja</b> en las salvaciones de <b>Inteligencia, Sabiduría y Carisma</b>.', left: 'Siempre activo', right: 'Ventaja INT/SAB/CAR' },
      { name: 'Linaje Gnómico', cost: 'Pasiva', linaje: true, desc: '<b>Gnomo de las rocas:</b> conoces <i>Remendar</i> y <i>Prestidigitación</i>. <b>Gnomo del bosque:</b> conoces <i>Ilusión Menor</i> y puedes hablar con animales.', left: 'Linaje', right: 'Trucos innatos' },
    ],
    lineages: {
      bosque: { name: 'Gnomo del bosque', spells: [['ilusion-menor', 1], ['hablar-animales', 1]],
        desc: 'Conoces <i>Ilusión Menor</i>. Tienes <i>Hablar con los Animales</i> preparado y lo lanzas <b>{prof} veces gratis</b> por Descanso Largo.', right: 'Bosque' },
      roca: { name: 'Gnomo de las rocas', spells: [['remendar', 1], ['prestidigitacion', 1]],
        desc: 'Conoces <i>Remendar</i> y <i>Prestidigitación</i>. En 10 minutos creas un <b>artilugio diminuto</b> (juguete, encendedor, caja de música…) que dura 8 horas; hasta 3 a la vez.', right: 'Rocas' },
    },
  },
  draconido: {
    name: 'Dracónido', size: 'Mediano', speed: 30, darkvision: 60,
    art: 'guerrero dracónido de escamas metálicas, aliento de energía',
    lineageLabel: 'Ancestro dracónico',
    traits: [
      { name: 'Arma de Aliento', cost: '1A', desc: 'Sustituye un ataque: exhalas en un <b>cono de 15 pies</b> o una <b>línea de 30 pies</b>. Salvación de DES <b>CD {breathDC}</b>; <b>{breathDice}</b> de <b>{breathType}</b> (mitad si superan).', left: '{prof} usos/DL', right: '{breathDice} {breathType}' },
      { name: 'Resistencia Dracónica', cost: 'Pasiva', desc: 'Tienes <b>Resistencia</b> al daño de <b>{breathType}</b>, el de tu ancestro dracónico.', left: 'Siempre activo', right: 'Resist. {breathType}' },
      { name: 'Visión en la Oscuridad', cost: 'Pasiva', desc: 'Ves en luz tenue a <b>60 pies</b> como si fuera luz brillante.', left: '60 pies', right: 'Visión' },
      { name: 'Vuelo Dracónico', cost: 'BA', minLevel: 5, desc: 'Desde nivel 5: alas espectrales te dan <b>Velocidad de vuelo</b> igual a tu velocidad durante <b>10 minutos</b>. 1 vez por Descanso Largo.', left: '10 min', right: '1/DL' },
    ],
    lineages: {
      negro: { name: 'Negro (ácido)', dmg: 'ácido' }, azul: { name: 'Azul (rayo)', dmg: 'rayo' }, laton: { name: 'Latón (fuego)', dmg: 'fuego' },
      bronce: { name: 'Bronce (rayo)', dmg: 'rayo' }, cobre: { name: 'Cobre (ácido)', dmg: 'ácido' }, oro: { name: 'Oro (fuego)', dmg: 'fuego' },
      verde: { name: 'Verde (veneno)', dmg: 'veneno' }, rojo: { name: 'Rojo (fuego)', dmg: 'fuego' }, plata: { name: 'Plata (frío)', dmg: 'frío' },
      blanco: { name: 'Blanco (frío)', dmg: 'frío' },
    },
  },
  goliat: {
    name: 'Goliat', size: 'Mediano', speed: 35, darkvision: 0,
    art: 'goliat gigantesco con marcas tribales, montaña nevada',
    lineageLabel: 'Ascendencia gigante',
    traits: [
      { name: 'Ascendencia Gigante', cost: 'Varía', linaje: true, desc: 'Elige un don gigante (Nube, Fuego, Escarcha, Colina, Piedra o Tormenta) en el paso 1. Usos: <b>{prof}</b> por Descanso Largo.', left: 'Don gigante', right: '{prof} usos/DL' },
      { name: 'Complexión Poderosa', cost: 'Pasiva', desc: 'Tienes <b>Ventaja</b> para terminar la condición <b>Agarrado</b> y cuentas como un tamaño mayor para tu capacidad de carga.', left: 'Siempre activo', right: 'Fuerza bruta' },
      { name: 'Forma Grande', cost: 'BA', minLevel: 5, desc: 'Desde nivel 5: te vuelves <b>Grande</b> durante 10 minutos; Ventaja en pruebas de Fuerza y +10 pies de velocidad. 1 vez por Descanso Largo.', left: '10 min', right: '1/DL' },
    ],
    lineages: {
      nube: { name: 'Nube: Salto de las Nubes', cost: 'BA', desc: '<b>Salto de las Nubes:</b> como Acción Adicional te teletransportas hasta <b>30 pies</b> a un espacio que veas. Usos: <b>{prof}</b> por Descanso Largo.', right: 'Teletransporte 30' },
      fuego: { name: 'Fuego: Quemadura', cost: 'Gratis', desc: '<b>Quemadura de Fuego:</b> al impactar con un ataque, sumas <b>1d10 de fuego</b>. Usos: <b>{prof}</b> por Descanso Largo.', right: '+1d10 fuego' },
      escarcha: { name: 'Escarcha: Frío Glacial', cost: 'Gratis', desc: '<b>Frío de Escarcha:</b> al impactar, sumas <b>1d6 de frío</b> y su velocidad baja <b>10 pies</b> hasta tu próximo turno. Usos: <b>{prof}</b> por DL.', right: '+1d6 frío' },
      colina: { name: 'Colina: Derribo', cost: 'Gratis', desc: '<b>Caída de la Colina:</b> al impactar a una criatura Grande o menor, queda <b>Derribada</b>. Usos: <b>{prof}</b> por Descanso Largo.', right: 'Derribado' },
      piedra: { name: 'Piedra: Aguante', cost: '1R', desc: '<b>Aguante de Piedra:</b> al recibir daño, usas tu reacción para reducirlo en <b>1d12 + {CON}</b>. Usos: <b>{prof}</b> por Descanso Largo.', right: '−1d12{CON}' },
      tormenta: { name: 'Tormenta: Trueno', cost: '1R', desc: '<b>Trueno de Tormenta:</b> cuando una criatura a 60 pies te daña, usas tu reacción para hacerle <b>1d8 de trueno</b>. Usos: <b>{prof}</b> por DL.', right: '1d8 trueno' },
    },
  },
  orco: {
    name: 'Orco', size: 'Mediano', speed: 30, darkvision: 120,
    art: 'orco musculoso de colmillos marcados, cicatrices de batalla',
    traits: [
      { name: 'Subidón de Adrenalina', cost: 'BA', desc: 'Realizas la acción de <b>Correr</b> y ganas <b>{prof} PG temporales</b>. Usos: <b>{prof}</b> por Descanso Corto o Largo.', left: '{prof} usos/DC', right: '+{prof} PG temp' },
      { name: 'Aguante Implacable', cost: 'Pasiva', desc: 'Cuando bajas a 0 PG sin morir, puedes quedarte con <b>1 PG</b>. 1 vez por Descanso Largo.', left: '1/DL', right: 'Quedar a 1 PG' },
      { name: 'Visión en la Oscuridad', cost: 'Pasiva', desc: 'Ves en luz tenue a <b>120 pies</b> como si fuera luz brillante.', left: '120 pies', right: 'Visión' },
    ],
  },
  tiflin: {
    name: 'Tiflin', size: 'Mediano', speed: 30, darkvision: 60,
    art: 'tiflin de cuernos curvos y cola, ojos brillantes, llamas infernales',
    lineageLabel: 'Legado demoníaco', lineageAbility: true,
    spells: [['taumaturgia', 1]],
    traits: [
      { name: 'Legado Demoníaco', cost: 'Pasiva', linaje: true, desc: 'Elige un legado (Abisal, Ctónico o Infernal) en el paso 1: ganas una <b>Resistencia</b> y un truco; en niveles 3 y 5 aprendes conjuros adicionales (1 vez por DL cada uno).', left: 'Legado', right: 'Magia innata' },
      { name: 'Presencia Sobrenatural', cost: 'Pasiva', desc: 'Conoces el truco <i>Taumaturgia</i>.', left: 'Truco', right: 'Taumaturgia' },
      { name: 'Visión en la Oscuridad', cost: 'Pasiva', desc: 'Ves en luz tenue a <b>60 pies</b> como si fuera luz brillante.', left: '60 pies', right: 'Visión' },
    ],
    lineages: {
      abisal: { name: 'Abisal', resist: ['veneno'], spells: [['rociada-venenosa', 1], ['rayo-enfermizo', 3], ['inmovilizar-persona', 5]],
        desc: '<b>Resistencia al veneno.</b> Conoces <i>Rociada Venenosa</i>; en nivel 3, <i>Rayo Enfermizo</i>, y en nivel 5, <i>Inmovilizar Persona</i>: <b>1 vez gratis</b> por DL cada uno.', right: 'Resist. veneno' },
      ctonico: { name: 'Ctónico', resist: ['necrótico'], spells: [['toque-helado', 1], ['falsa-vida', 3], ['rayo-debilitante', 5]],
        desc: '<b>Resistencia necrótica.</b> Conoces <i>Toque Helado</i>; en nivel 3, <i>Falsa Vida</i>, y en nivel 5, <i>Rayo Debilitante</i>: <b>1 vez gratis</b> por DL cada uno.', right: 'Resist. necrótico' },
      infernal: { name: 'Infernal', resist: ['fuego'], spells: [['descarga-fuego', 1], ['represalia-infernal', 3], ['oscuridad', 5]],
        desc: '<b>Resistencia al fuego.</b> Conoces <i>Descarga de Fuego</i>; en nivel 3, <i>Represalia Infernal</i>, y en nivel 5, <i>Oscuridad</i>: <b>1 vez gratis</b> por DL cada uno.', right: 'Resist. fuego' },
    },
  },
  aasimar: {
    name: 'Aasimar', size: 'Mediano', speed: 30, darkvision: 60, resist: ['necrótico', 'radiante'],
    art: 'aasimar de ojos luminosos y aura celestial, alas de luz tenue',
    spells: [['luz', 1]], spellAbility: 'CAR',
    traits: [
      { name: 'Resistencia Celestial', cost: 'Pasiva', desc: 'Tienes <b>Resistencia</b> al daño <b>necrótico</b> y <b>radiante</b>.', left: 'Siempre activo', right: 'Resist. necro/rad' },
      { name: 'Visión en la Oscuridad', cost: 'Pasiva', desc: 'Ves en luz tenue a <b>60 pies</b> como si fuera luz brillante.', left: '60 pies', right: 'Visión' },
      { name: 'Manos Sanadoras', cost: '1A', desc: 'Tocas a una criatura y recupera <b>{prof}d4</b> PG. 1 vez por Descanso Largo.', left: 'Toque', right: '{prof}d4 PG' },
      { name: 'Portador de Luz', cost: 'Pasiva', desc: 'Conoces el truco <i>Luz</i> (usa Carisma).', left: 'Truco', right: 'Luz' },
      { name: 'Revelación Celestial', cost: 'BA', minLevel: 3, desc: 'Durante 1 minuto eliges: <b>Alas celestiales</b> (vuelo igual a tu velocidad), <b>Resplandor interior</b> (al final de cada turno, <b>{prof}</b> radiante a criaturas a 10 pies) o <b>Mortaja necrótica</b> (criaturas a 10 pies: salvación de CAR <b>CD {dcCAR}</b> o Asustadas). Una vez por turno, <b>+{prof}</b> radiante o necrótico al daño.', left: '1 min · 1/DL', right: '+{prof} daño' },
    ],
  },
};

export { CLASSES, SLOTS, PACT, ASI_LEVELS, SPELLS_KNOWN } from './dndClases';
export { FEATS, featById, ORIGIN_FEATS, originFeatById, ORIGEN_EN_MEJORA, ORIGEN_REPETIBLE, REPETIBLES, REQUISITOS_DOTE, textoRequisito, TIPOS_ADEPTO } from './dndDotes';

// ---------------------------------------------------------------------------
// CONJUROS (selección del SRD 5.2)
// cls: listas que lo incluyen · t: tiempo · r: alcance · d: duración
// ---------------------------------------------------------------------------
const B = 'bardo', C = 'clerigo', D = 'druida', P = 'paladin', R = 'explorador', S = 'hechicero', K = 'brujo', W = 'mago';

const BASE_SPELLS = [
  // Trucos
  { id: 'mano-mago', name: 'Mano de Mago', lvl: 0, school: 'Conjuración', t: '1A', r: '30 pies', d: '1 min', cls: [B, S, K, W], desc: 'Una mano espectral manipula objetos de hasta <b>10 lb</b>, abre recipientes o recupera objetos. No puede atacar.', right: 'Utilidad' },
  { id: 'ilusion-menor', name: 'Ilusión Menor', lvl: 0, school: 'Ilusión', t: '1A', r: '30 pies', d: '1 min', cls: [B, S, K, W], desc: 'Creas un sonido o una imagen estática en un <b>cubo de 5 pies</b>. Descubrirla requiere <b>Investigación CD {spellDC}</b>.', right: 'CD {spellDC}' },
  { id: 'prestidigitacion', name: 'Prestidigitación', lvl: 0, school: 'Transmutación', t: '1A', r: '10 pies', d: '1 hora', cls: [B, S, K, W], desc: 'Pequeños trucos mágicos: limpiar, ensuciar, encender una vela, enfriar o dar sabor, crear una marca o un efecto sensorial.', right: 'Utilidad' },
  { id: 'luz', name: 'Luz', lvl: 0, school: 'Evocación', t: '1A', r: 'Toque', d: '1 hora', cls: [B, C, S, W], desc: 'Un objeto emite <b>luz brillante en 20 pies</b> y luz tenue 20 pies más.', right: 'Luz' },
  { id: 'impacto-certero', name: 'Impacto Certero', lvl: 0, school: 'Adivinación', t: '1A', r: 'Personal', d: 'Instant.', cls: [B, S, K, W], desc: 'Haces un ataque con arma usando tu <b>aptitud mágica (+{spellAtk})</b>; el daño puede ser <b>Radiante</b>. Daño extra en niveles 5+.', right: 'Ataque +{spellAtk}' },
  { id: 'descarga-fuego', name: 'Descarga de Fuego', lvl: 0, school: 'Evocación', t: '1A', r: '120 pies', d: 'Instant.', cls: [S, W], desc: 'Ataque de conjuro a distancia <b>+{spellAtk}</b>: <b>{cantrip:d10}</b> de daño de fuego. Enciende objetos inflamables.', right: '{cantrip:d10} fuego' },
  { id: 'rayo-escarcha', name: 'Rayo de Escarcha', lvl: 0, school: 'Evocación', t: '1A', r: '60 pies', d: 'Instant.', cls: [S, W], desc: 'Ataque de conjuro <b>+{spellAtk}</b>: <b>{cantrip:d8}</b> de frío y la velocidad del objetivo baja <b>10 pies</b> hasta tu próximo turno.', right: '{cantrip:d8} frío' },
  { id: 'toque-helado', name: 'Toque Helado', lvl: 0, school: 'Nigromancia', t: '1A', r: 'Toque', d: 'Instant.', cls: [S, K, W], desc: 'Ataque cuerpo a cuerpo de conjuro <b>+{spellAtk}</b>: <b>{cantrip:d10}</b> necrótico y el objetivo no puede recuperar PG hasta tu próximo turno.', right: '{cantrip:d10} necro' },
  { id: 'estallido', name: 'Estallido Sobrenatural', lvl: 0, school: 'Evocación', t: '1A', r: '120 pies', d: 'Instant.', cls: [K], desc: 'Un haz de energía: ataque de conjuro <b>+{spellAtk}</b>, <b>1d10 de fuerza</b>. Lanzas <b>{beams} rayo(s)</b> a tu nivel.', right: '{beams}× 1d10' },
  { id: 'llama-sagrada', name: 'Llama Sagrada', lvl: 0, school: 'Evocación', t: '1A', r: '60 pies', d: 'Instant.', cls: [C], desc: 'El objetivo hace salvación de DES <b>CD {spellDC}</b> o recibe <b>{cantrip:d8}</b> radiante. Ignora la cobertura media y tres cuartos.', right: '{cantrip:d8} rad.' },
  { id: 'burla-cruel', name: 'Burla Cruel', lvl: 0, school: 'Encantamiento', t: '1A', r: '60 pies', d: 'Instant.', cls: [B], desc: 'Salvación de SAB <b>CD {spellDC}</b> o recibe <b>{cantrip:d6}</b> psíquico y tiene Desventaja en su próximo ataque.', right: '{cantrip:d6} psíq.' },
  { id: 'orientacion', name: 'Orientación', lvl: 0, school: 'Adivinación', t: '1A', r: 'Toque', d: 'Conc. 1 min', cls: [C, D], desc: 'Un aliado suma <b>1d4</b> a las pruebas de una habilidad que elijas mientras dure.', right: '+1d4' },
  { id: 'producir-llama', name: 'Producir Llama', lvl: 0, school: 'Conjuración', t: 'BA', r: '60 pies', d: '10 min', cls: [D], desc: 'Una llama en tu mano da luz; puedes arrojarla: ataque <b>+{spellAtk}</b> con <b>{cantrip:d8}</b> de fuego.', right: '{cantrip:d8} fuego' },
  { id: 'shillelagh', name: 'Shillelagh', lvl: 0, school: 'Transmutación', t: 'BA', r: 'Personal', d: '1 min', cls: [D], desc: 'Durante 1 minuto, tu garrote o bastón usa tu <b>aptitud mágica</b> en lugar de la Fuerza para el <b>ataque y el daño</b>, y su dado de daño pasa a <b>1d8</b> (1d10 en nivel 5, 1d12 en 11, 2d6 en 17). El daño puede ser de fuerza o el del arma. Termina si lo sueltas o vuelves a lanzarlo.', right: 'Garrote o bastón' },
  { id: 'taumaturgia', name: 'Taumaturgia', lvl: 0, school: 'Transmutación', t: '1A', r: '30 pies', d: '1 min', cls: [C], desc: 'Manifiestas una señal de poder: voz atronadora, llamas que parpadean, temblores, sonidos o puertas que se abren.', right: 'Utilidad' },
  // Nivel 1
  { id: 'escudo', name: 'Escudo', lvl: 1, school: 'Abjuración', t: '1R', r: 'Personal', d: '1 ronda', cls: [S, W], desc: 'Cuando te impactan, ganas <b>+5 a la CA</b> hasta el inicio de tu próximo turno (puede anular el golpe) e inmunidad a <i>Proyectil Mágico</i>.', right: '+5 CA' },
  { id: 'proyectil-magico', name: 'Proyectil Mágico', lvl: 1, school: 'Evocación', t: '1A', r: '120 pies', d: 'Instant.', cls: [S, W], desc: 'Tres dardos que <b>impactan automáticamente</b>, cada uno <b>1d4+1</b> de fuerza. +1 dardo por nivel de espacio superior.', right: '3× 1d4+1' },
  { id: 'curar-heridas', name: 'Curar Heridas', lvl: 1, school: 'Abjuración', t: '1A', r: 'Toque', d: 'Instant.', cls: [B, C, D, P, R], desc: 'Una criatura recupera <b>2d8 + {castMod}</b> PG. +2d8 por nivel de espacio superior.', right: '2d8+{castMod}' },
  { id: 'palabra-curativa', name: 'Palabra Curativa', lvl: 1, school: 'Abjuración', t: 'BA', r: '60 pies', d: 'Instant.', cls: [B, C, D], desc: 'Una criatura que ves recupera <b>2d4 + {castMod}</b> PG. +2d4 por nivel de espacio superior.', right: '2d4+{castMod}' },
  { id: 'bendicion', name: 'Bendición', lvl: 1, school: 'Encantamiento', t: '1A', r: '30 pies', d: 'Conc. 1 min', cls: [C, P], desc: 'Hasta <b>3 criaturas</b> suman <b>1d4</b> a sus ataques y salvaciones.', right: '+1d4' },
  { id: 'maleficio', name: 'Maleficio', lvl: 1, school: 'Encantamiento', t: 'BA', r: '90 pies', d: 'Conc. 1 h', cls: [K], desc: 'Al impactar al objetivo sumas <b>1d6 necrótico</b>, y tiene Desventaja en pruebas de una característica. Si cae a 0 PG, mueve la marca con BA.', right: '+1d6 necro' },
  { id: 'marca-cazador', name: 'Marca del Cazador', lvl: 1, school: 'Adivinación', t: 'BA', r: '90 pies', d: 'Conc. 1 h', cls: [R], desc: 'Al impactar al objetivo sumas <b>1d6 de fuerza</b> y tienes Ventaja para rastrearlo. Si cae a 0 PG, mueve la marca con BA.', right: '+1d6' },
  { id: 'ola-atronadora', name: 'Ola Atronadora', lvl: 1, school: 'Evocación', t: '1A', r: 'Cubo 15 pies', d: 'Instant.', cls: [B, D, S, W], desc: 'Salvación de CON <b>CD {spellDC}</b>: <b>2d8 de trueno</b> y empuje de <b>10 pies</b>; mitad de daño y sin empuje si superan.', right: '2d8 trueno' },
  { id: 'manos-ardientes', name: 'Manos Ardientes', lvl: 1, school: 'Evocación', t: '1A', r: 'Cono 15 pies', d: 'Instant.', cls: [S, W], desc: 'Salvación de DES <b>CD {spellDC}</b>: <b>3d6 de fuego</b>, mitad si superan. +1d6 por nivel de espacio superior.', right: '3d6 fuego' },
  { id: 'rayo-guia', name: 'Rayo Guía', lvl: 1, school: 'Evocación', t: '1A', r: '120 pies', d: '1 ronda', cls: [C], desc: 'Ataque de conjuro <b>+{spellAtk}</b>: <b>4d6 radiante</b>, y el próximo ataque contra el objetivo tiene <b>Ventaja</b>.', right: '4d6 rad.' },
  { id: 'armadura-mago', name: 'Armadura de Mago', lvl: 1, school: 'Abjuración', t: '1A', r: 'Toque', d: '8 horas', cls: [S, W], desc: 'Tocas a una criatura voluntaria que no lleve armadura (puedes ser tú): su CA base pasa a ser <b>13 + su mod. de DES</b> mientras dure. Reemplaza su CA, no se suma; el escudo sí suma. Termina si se pone armadura. En ti: <b>CA 13{DES}</b>.', right: 'CA 13+DES' },
  { id: 'detectar-magia', name: 'Detectar Magia', lvl: 1, school: 'Adivinación', t: '1A', ritual: true, r: '30 pies', d: 'Conc. 10 min', cls: [B, C, D, P, R, S, K, W], desc: 'Sientes la magia a <b>30 pies</b>; con una acción ves su aura y su <b>escuela</b>. Lo bloquean 1 pie de piedra o una lámina de plomo.', right: 'Radar mágico' },
  { id: 'encontrar-familiar', name: 'Encontrar Familiar', lvl: 1, school: 'Conjuración', t: '1 h', ritual: true, r: '10 pies', d: 'Permanente', cls: [W], desc: 'Invocas un espíritu con forma animal (búho, gato, cuervo...). Puede usar <b>Ayudar</b> y transmitir tus conjuros de toque.', right: 'Familiar' },
  { id: 'identificar', name: 'Identificar', lvl: 1, school: 'Adivinación', t: '1 min', ritual: true, r: 'Toque', d: 'Instant.', cls: [B, W], desc: 'Descubres las <b>propiedades mágicas</b> de un objeto, cómo activarlo y sus cargas, o los conjuros que afectan a una criatura.', right: 'Ritual' },
  { id: 'imagen-silenciosa', name: 'Imagen Silenciosa', lvl: 1, school: 'Ilusión', t: '1A', r: '60 pies', d: 'Conc. 10 min', cls: [B, S, W], desc: 'Ilusión visual de hasta un <b>cubo de 15 pies</b> que puedes mover con tu acción. Descubrirla requiere <b>Investigación CD {spellDC}</b>.', right: 'CD {spellDC}' },
  { id: 'disfrazarse', name: 'Disfrazarse', lvl: 1, school: 'Ilusión', t: '1A', r: 'Personal', d: '1 hora', cls: [B, S, W], desc: 'Cambias tu apariencia, ropa y equipo. Descubrirlo requiere <b>Investigación CD {spellDC}</b>.', right: 'Disfraz' },
  { id: 'escudo-fe', name: 'Escudo de Fe', lvl: 1, school: 'Abjuración', t: 'BA', r: '60 pies', d: 'Conc. 10 min', cls: [C, P], desc: 'Una criatura gana <b>+2 a la CA</b> mientras dure.', right: '+2 CA' },
  { id: 'fuego-feerico', name: 'Fuego Feérico', lvl: 1, school: 'Evocación', t: '1A', r: '60 pies', d: 'Conc. 1 min', cls: [B, D], desc: 'Cubo de 20 pies: salvación de DES <b>CD {spellDC}</b> o brillan; los ataques contra ellos tienen <b>Ventaja</b> y no pueden ser Invisibles.', right: 'Ventaja' },
  { id: 'enmaranar', name: 'Enmarañar', lvl: 1, school: 'Conjuración', t: '1A', r: '90 pies', d: 'Conc. 1 min', cls: [D, R], desc: 'Plantas en un cuadrado de 20 pies: salvación de FUE <b>CD {spellDC}</b> o quedan <b>Apresados</b>. Terreno difícil.', right: 'Apresado' },
  { id: 'caida-pluma', name: 'Caída de Pluma', lvl: 1, school: 'Transmutación', t: '1R', r: '60 pies', d: '1 min', cls: [B, S, W], desc: 'Hasta 5 criaturas que caen descienden lentamente y <b>no reciben daño</b> por caída.', right: 'Sin daño' },
  { id: 'golpe-divino', name: 'Golpe Divino', lvl: 1, school: 'Evocación', t: 'BA', r: 'Personal', d: 'Instant.', cls: [P], desc: 'Tras impactar con un arma: <b>+2d8 radiante</b> (+1d8 contra infernales y muertos vivientes, +1d8 por nivel extra).', right: '+2d8 rad.' },
  // Nivel 2
  { id: 'paso-brumoso', name: 'Paso Brumoso', lvl: 2, school: 'Conjuración', t: 'BA', r: 'Personal', d: 'Instant.', cls: [S, K, W], desc: 'Te teletransportas hasta <b>30 pies</b> a un espacio desocupado que puedas ver.', right: 'Teletransporte' },
  { id: 'invisibilidad', name: 'Invisibilidad', lvl: 2, school: 'Ilusión', t: '1A', r: 'Toque', d: 'Conc. 1 h', cls: [B, S, K, W], desc: 'Una criatura queda <b>Invisible</b> hasta que ataca, causa daño o lanza un conjuro.', right: 'Invisible' },
  { id: 'inmovilizar-persona', name: 'Inmovilizar Persona', lvl: 2, school: 'Encantamiento', t: '1A', r: '60 pies', d: 'Conc. 1 min', cls: [B, C, D, S, K, W], desc: 'Un humanoide hace salvación de SAB <b>CD {spellDC}</b> o queda <b>Paralizado</b>. Repite la salvación al final de cada turno.', right: 'CD {spellDC}' },
  { id: 'arma-espiritual', name: 'Arma Espiritual', lvl: 2, school: 'Evocación', t: 'BA', r: '60 pies', d: 'Conc. 1 min', cls: [C], desc: 'Un arma espectral hace un ataque de conjuro cuerpo a cuerpo <b>+{spellAtk}</b>: <b>1d8 + {castMod}</b> de fuerza; puedes moverla y atacar con BA cada turno.', right: '1d8+{castMod}' },
  { id: 'rayo-abrasador', name: 'Rayo Abrasador', lvl: 2, school: 'Evocación', t: '1A', r: '120 pies', d: 'Instant.', cls: [S, W], desc: 'Tres rayos, cada uno con ataque <b>+{spellAtk}</b> y <b>2d6 de fuego</b>.', right: '3× 2d6' },
  { id: 'sugestion', name: 'Sugestión', lvl: 2, school: 'Encantamiento', t: '1A', r: '30 pies', d: 'Conc. 8 h', cls: [B, S, K, W], desc: 'Sugieres un curso de acción razonable; salvación de SAB <b>CD {spellDC}</b> o lo sigue.', right: 'CD {spellDC}' },
  { id: 'ayuda', name: 'Ayuda', lvl: 2, school: 'Abjuración', t: '1A', r: '30 pies', d: '8 horas', cls: [B, C, D, P, R], desc: 'Hasta 3 criaturas aumentan sus PG máximos y actuales en <b>5</b>.', right: '+5 PG máx' },
  { id: 'pasar-sin-rastro', name: 'Pasar sin Rastro', lvl: 2, school: 'Abjuración', t: '1A', r: 'Aura 30 pies', d: 'Conc. 1 h', cls: [D, R], desc: 'Tú y tus aliados en el aura suman <b>+10 a Sigilo</b> y no dejan rastro.', right: '+10 Sigilo' },
  { id: 'telarana', name: 'Telaraña', lvl: 2, school: 'Conjuración', t: '1A', r: '60 pies', d: 'Conc. 1 h', cls: [S, W], desc: 'Cubo de 20 pies de telarañas: salvación de DES <b>CD {spellDC}</b> o quedan <b>Apresados</b>.', right: 'Apresado' },
  { id: 'restauracion-menor', name: 'Restauración Menor', lvl: 2, school: 'Abjuración', t: 'BA', r: 'Toque', d: 'Instant.', cls: [B, C, D, P, R], desc: 'Terminas una condición: <b>Cegado, Ensordecido, Paralizado o Envenenado</b>.', right: 'Quita condición' },
  // Nivel 3
  { id: 'bola-fuego', name: 'Bola de Fuego', lvl: 3, school: 'Evocación', t: '1A', r: '150 pies', d: 'Instant.', cls: [S, W], desc: 'Esfera de 20 pies: salvación de DES <b>CD {spellDC}</b>, <b>8d6 de fuego</b> (mitad si superan).', right: '8d6 fuego' },
  { id: 'contrahechizo', name: 'Contrahechizo', lvl: 3, school: 'Abjuración', t: '1R', r: '60 pies', d: 'Instant.', cls: [S, K, W], desc: 'Interrumpes a quien lanza un conjuro: hace salvación de CON <b>CD {spellDC}</b> o el conjuro falla.', right: 'Reacción' },
  { id: 'disipar-magia', name: 'Disipar Magia', lvl: 3, school: 'Abjuración', t: '1A', r: '120 pies', d: 'Instant.', cls: [B, C, D, P, S, K, W], desc: 'Terminas conjuros de nivel 3 o menor en un objetivo; para niveles mayores, prueba de aptitud mágica CD 10 + nivel.', right: 'Termina magia' },
  { id: 'espiritus-guardianes', name: 'Espíritus Guardianes', lvl: 3, school: 'Conjuración', t: '1A', r: 'Aura 15 pies', d: 'Conc. 10 min', cls: [C], desc: 'Enemigos que entran o terminan turno en el aura: salvación de SAB <b>CD {spellDC}</b>, <b>3d8</b> radiante o necrótico.', right: '3d8' },
  { id: 'revivir', name: 'Revivir', lvl: 3, school: 'Nigromancia', t: '1A', r: 'Toque', d: 'Instant.', cls: [C, D, P, R], desc: 'Una criatura muerta hace menos de un minuto vuelve con <b>1 PG</b>. Requiere un diamante de 300 po.', right: 'Resucitar' },
  { id: 'acelerar', name: 'Acelerar', lvl: 3, school: 'Transmutación', t: '1A', r: '30 pies', d: 'Conc. 1 min', cls: [S, W], desc: 'Velocidad x2, <b>+2 CA</b>, Ventaja en DES y una acción extra limitada. Al terminar, el objetivo pierde un turno.', right: '+2 CA' },
  { id: 'volar', name: 'Volar', lvl: 3, school: 'Transmutación', t: '1A', r: 'Toque', d: 'Conc. 10 min', cls: [S, K, W], desc: 'Una criatura gana <b>velocidad de vuelo de 60 pies</b>.', right: 'Vuelo 60' },
];

// Lista completa: la base (con sus ids de siempre) + el resto del Manual del Jugador 2024
export const SPELLS = [
  ...BASE_SPELLS,
  ...MAS_CONJUROS.filter((x) => !BASE_SPELLS.some((b) => b.id === x.id)),
].map((x) => ({ ...x, en: SPELLS_EN[x.id] || '' }))
  .sort((a, b) => a.lvl - b.lvl || a.name.localeCompare(b.name, 'es'));

// ---------------------------------------------------------------------------
// ARMAS y ARMADURAS
// ---------------------------------------------------------------------------
// Armas del PHB 2024. cat: simple | marcial. vers = daño a dos manos (Versátil).
// light/heavy/two = Ligera/Pesada/A dos manos; thrown = Arrojadiza; ranged = a distancia (usa DES); finesse = Sutil.
const arma = (id, name, cat, dmg, type, props, mastery, extra = {}) => ({ id, name, cat, dmg, type, props, mastery, ...extra });
export const WEAPONS = [
  // Simples cuerpo a cuerpo
  arma('baston', 'Bastón largo', 'simple', '1d6', 'contundente', 'Versátil (1d8)', 'Topple', { vers: '1d8' }),
  arma('daga', 'Daga', 'simple', '1d4', 'perforante', 'Sutil, ligera, arrojadiza 20/60', 'Nick', { finesse: true, light: true, thrown: true }),
  arma('garrote', 'Garrote', 'simple', '1d4', 'contundente', 'Ligera', 'Slow', { light: true }),
  arma('gran-garrote', 'Gran Garrote', 'simple', '1d8', 'contundente', 'A dos manos', 'Push', { two: true }),
  arma('hacha-mano', 'Hacha de Mano', 'simple', '1d6', 'cortante', 'Ligera, arrojadiza 20/60', 'Vex', { light: true, thrown: true }),
  arma('jabalina', 'Jabalina', 'simple', '1d6', 'perforante', 'Arrojadiza 30/120', 'Slow', { thrown: true }),
  arma('martillo-ligero', 'Martillo Ligero', 'simple', '1d4', 'contundente', 'Ligera, arrojadiza 20/60', 'Nick', { light: true, thrown: true }),
  arma('maza', 'Maza', 'simple', '1d6', 'contundente', '—', 'Sap'),
  arma('hoz', 'Hoz', 'simple', '1d4', 'cortante', 'Ligera', 'Nick', { light: true }),
  arma('lanza', 'Lanza', 'simple', '1d6', 'perforante', 'Arrojadiza 20/60, versátil (1d8)', 'Sap', { thrown: true, vers: '1d8' }),
  // Simples a distancia
  arma('dardo', 'Dardo', 'simple', '1d4', 'perforante', 'Sutil, arrojadiza 20/60', 'Vex', { finesse: true, thrown: true, ranged: true }),
  arma('honda', 'Honda', 'simple', '1d4', 'contundente', 'Munición 30/120', 'Slow', { ranged: true }),
  arma('ballesta-ligera', 'Ballesta Ligera', 'simple', '1d8', 'perforante', 'Munición 80/320, recarga, a dos manos', 'Slow', { ranged: true, two: true }),
  arma('arco-corto', 'Arco Corto', 'simple', '1d6', 'perforante', 'Munición 80/320, a dos manos', 'Vex', { ranged: true, two: true }),
  // Marciales cuerpo a cuerpo
  arma('alabarda', 'Alabarda', 'marcial', '1d10', 'cortante', 'Pesada, alcance, a dos manos', 'Cleave', { heavy: true, two: true }),
  arma('cimitarra', 'Cimitarra', 'marcial', '1d6', 'cortante', 'Sutil, ligera', 'Nick', { finesse: true, light: true }),
  arma('espada-corta', 'Espada Corta', 'marcial', '1d6', 'perforante', 'Sutil, ligera', 'Vex', { finesse: true, light: true }),
  arma('espada-larga', 'Espada Larga', 'marcial', '1d8', 'cortante', 'Versátil (1d10)', 'Sap', { vers: '1d10' }),
  arma('estoque', 'Estoque', 'marcial', '1d8', 'perforante', 'Sutil', 'Vex', { finesse: true }),
  arma('gran-espada', 'Gran Espada', 'marcial', '2d6', 'cortante', 'Pesada, a dos manos', 'Graze', { heavy: true, two: true }),
  arma('gran-hacha', 'Gran Hacha', 'marcial', '1d12', 'cortante', 'Pesada, a dos manos', 'Cleave', { heavy: true, two: true }),
  arma('guja', 'Guja', 'marcial', '1d10', 'cortante', 'Pesada, alcance, a dos manos', 'Graze', { heavy: true, two: true }),
  arma('hacha-batalla', 'Hacha de Batalla', 'marcial', '1d8', 'cortante', 'Versátil (1d10)', 'Topple', { vers: '1d10' }),
  arma('lanza-caballeria', 'Lanza de Caballería', 'marcial', '1d10', 'perforante', 'Pesada, alcance, a dos manos (salvo montado)', 'Topple', { heavy: true }),
  arma('latigo', 'Látigo', 'marcial', '1d4', 'cortante', 'Sutil, alcance', 'Slow', { finesse: true }),
  arma('lucero-alba', 'Lucero del Alba', 'marcial', '1d8', 'perforante', '—', 'Sap'),
  arma('mangual', 'Mangual', 'marcial', '1d8', 'contundente', '—', 'Sap'),
  arma('martillo-guerra', 'Martillo de Guerra', 'marcial', '1d8', 'contundente', 'Versátil (1d10)', 'Push', { vers: '1d10' }),
  arma('mazo', 'Mazo', 'marcial', '2d6', 'contundente', 'Pesada, a dos manos', 'Topple', { heavy: true, two: true }),
  arma('pica', 'Pica', 'marcial', '1d10', 'perforante', 'Pesada, alcance, a dos manos', 'Push', { heavy: true, two: true }),
  arma('pico-guerra', 'Pico de Guerra', 'marcial', '1d8', 'perforante', 'Versátil (1d10)', 'Sap', { vers: '1d10' }),
  arma('tridente', 'Tridente', 'marcial', '1d8', 'perforante', 'Arrojadiza 20/60, versátil (1d10)', 'Topple', { thrown: true, vers: '1d10' }),
  // Marciales a distancia
  arma('arco-largo', 'Arco Largo', 'marcial', '1d8', 'perforante', 'Munición 150/600, pesada, a dos manos', 'Slow', { ranged: true, heavy: true, two: true }),
  arma('ballesta-mano', 'Ballesta de Mano', 'marcial', '1d6', 'perforante', 'Munición 30/120, ligera, recarga', 'Vex', { ranged: true, light: true }),
  arma('ballesta-pesada', 'Ballesta Pesada', 'marcial', '1d10', 'perforante', 'Munición 100/400, pesada, recarga, a dos manos', 'Push', { ranged: true, heavy: true, two: true }),
  arma('cerbatana', 'Cerbatana', 'marcial', '1', 'perforante', 'Munición 25/100, recarga', 'Vex', { ranged: true }),
  arma('mosquete', 'Mosquete', 'marcial', '1d12', 'perforante', 'Munición 40/120, recarga, a dos manos', 'Slow', { ranged: true, two: true }),
  arma('pistola', 'Pistola', 'marcial', '1d10', 'perforante', 'Munición 30/90, recarga', 'Vex', { ranged: true }),
];

WEAPONS.forEach((w) => { w.en = WEAPONS_EN[w.id] || ''; });

// Competencia con armas por clase (PHB 2024)
export const WEAPON_PROF = {
  barbaro: 'simples y marciales', guerrero: 'simples y marciales', paladin: 'simples y marciales', explorador: 'simples y marciales',
  picaro: 'simples y marciales Sutiles o Ligeras', monje: 'simples y marciales Ligeras',
  bardo: 'simples', clerigo: 'simples', druida: 'simples', hechicero: 'simples', brujo: 'simples', mago: 'simples',
};
export function weaponProficient(classId, w) {
  if (!w || w.custom || w.cat === 'simple') return true;
  const p = WEAPON_PROF[classId];
  if (p === 'simples y marciales') return true;
  if (classId === 'picaro') return !!(w.finesse || w.light);
  if (classId === 'monje') return !!w.light;
  return false;
}

// Competencia con armaduras por clase (PHB 2024): tipos de armadura y escudo
export const ARMOR_PROF = {
  barbaro: ['Ligera', 'Media', 'escudo'], bardo: ['Ligera'], clerigo: ['Ligera', 'Media', 'escudo'], druida: ['Ligera', 'Media', 'escudo'],
  guerrero: ['Ligera', 'Media', 'Pesada', 'escudo'], monje: [], paladin: ['Ligera', 'Media', 'Pesada', 'escudo'], explorador: ['Ligera', 'Media', 'escudo'],
  picaro: ['Ligera'], hechicero: [], brujo: ['Ligera'], mago: [],
};

// Estilos de Combate (Guerrero nv 1, Paladín y Explorador nv 2)
export const FIGHTING_STYLES = {
  arqueria: { name: 'Arquería', desc: '+2 a las tiradas de ataque con armas a distancia' },
  defensa: { name: 'Defensa', desc: '+1 a la CA mientras lleves armadura' },
  duelo: { name: 'Duelo', desc: '+2 al daño con un arma cuerpo a cuerpo en una mano y ninguna otra arma' },
  'gran-arma': { name: 'Combate con Armas Grandes', desc: 'con armas a dos manos o versátiles, los 1 y 2 de los dados de daño cuentan como 3' },
  'dos-armas': { name: 'Combate con Dos Armas', desc: 'sumas tu modificador al daño del ataque extra con arma ligera' },
  proteccion: { name: 'Protección', desc: 'con escudo, usas tu reacción para dar Desventaja a un ataque contra un aliado a 5 pies' },
  arrojadizas: { name: 'Armas Arrojadizas', desc: '+2 al daño con armas arrojadizas lanzadas' },
  'sin-armas': { name: 'Combate sin Armas', desc: 'tus golpes sin armas hacen 1d6 + FUE (1d8 con las manos libres)' },
  intercepcion: { name: 'Intercepción', desc: 'con tu reacción reduces 1d10 + competencia el daño a un aliado a 5 pies' },
  'lucha-ciega': { name: 'Lucha a Ciegas', desc: 'ganas Vista Ciega a 10 pies' },
};
export const fightingStyleLevel = (classId) => ({ guerrero: 1, paladin: 2, explorador: 2 }[classId] || 0);

export const MASTERY_TEXT = {
  Nick: 'el ataque extra del arma ligera forma parte de tu acción, sin gastar BA',
  Vex: 'al impactar, tienes Ventaja en tu siguiente ataque contra ese objetivo',
  Sap: 'al impactar, el objetivo tiene Desventaja en su siguiente ataque',
  Topple: 'al impactar, el objetivo hace una salvación de CON (CD = 8 + tu modificador de ataque + competencia) o queda Derribado',
  Push: 'al impactar, empujas al objetivo 10 pies',
  Graze: 'si fallas, igual haces daño igual a tu modificador de ataque',
  Cleave: 'al impactar, haces un segundo ataque a otra criatura a 5 pies',
  Slow: 'al impactar, su velocidad baja 10 pies',
};

// Idiomas (PHB 2024): todos saben Común y eligen 2 de los estándar; los raros solo si un rasgo lo dice
export const IDIOMAS_ESTANDAR = ['Lenguaje de Señas Común', 'Dracónico', 'Enano', 'Élfico', 'Gigante', 'Gnomo', 'Goblin', 'Mediano', 'Orco'];
// Raros (PHB 2024): solo si un rasgo los da o el DM lo permite. Primordial incluye acuano, aurano, ígneo y terrano.
// Druídico y Jerga de Ladrones son los de Druida y Pícaro (sus clases ya los dan).
export const IDIOMAS_RAROS = ['Abisal', 'Celestial', 'Dialecto de las Profundidades', 'Druídico', 'Infernal', 'Infracomún', 'Jerga de Ladrones', 'Primordial', 'Silvano'];
// Heroes of Faerûn: idiomas regionales de Faerûn que se suman a los estándar (tabla «Standard Languages of Faerûn»)
export const IDIOMAS_FAERUN = ['Aglarondano', 'Alzhedo', 'Bothii', 'Chessentano', 'Chondathano', 'Damarano', 'Illuskano', 'Lantanés', 'Midani', 'Mulhorandi', 'Netherés', 'Rashemí', 'Reghédico', 'Sespechiano', 'Thayano', 'Túrmico', 'Untheriano'];
// World of Warcraft (su libro reemplaza las tablas del Manual): sabes Común (Alianza) u Orco (Horda) y eliges de su tabla
export const IDIOMAS_WOW = {
  alianza: ['Lenguaje de Señas Común', 'Darnassiano', 'Dracónico', 'Draenei', 'Enano', 'Gnomo', "Hara'ni", 'Pandaren', 'Thalassiano'],
  horda: ['Lenguaje de Señas Orco', 'Dracónico', 'Goblin', 'Renegado', "Hara'ni", 'Pandaren', 'Shalassiano', 'Taur-ahe', 'Thalassiano', 'Vulpera', 'Zandali'],
  raros: ['Cifras de los Primeros', 'Druídico', 'Eredun', 'Fúrbolg', 'Jerga de Ladrones', 'Kalimag', 'Nathrezim', 'Nazja', 'Nerglish', 'Nerubiano', 'Ogro', 'Qiraji', "Shath'Yar", 'Titán', 'Vrykul'],
};

export const ARMORS = {
  ninguna: { name: 'Sin armadura', base: 10, dexMax: 99 },
  // fuerza: Fuerza mínima (si no la tienes, −10 pies de velocidad) · sigilo: Desventaja en Sigilo (PHB 2024)
  acolchada: { name: 'Acolchada', base: 11, dexMax: 99, type: 'Ligera', sigilo: true },
  cuero: { name: 'Cuero', base: 11, dexMax: 99, type: 'Ligera' },
  tachonado: { name: 'Cuero tachonado', base: 12, dexMax: 99, type: 'Ligera' },
  pieles: { name: 'Pieles', base: 12, dexMax: 2, type: 'Media' },
  camisote: { name: 'Camisote de mallas', base: 13, dexMax: 2, type: 'Media' },
  escamas: { name: 'Cota de escamas', base: 14, dexMax: 2, type: 'Media', sigilo: true },
  coraza: { name: 'Coraza', base: 14, dexMax: 2, type: 'Media' },
  media: { name: 'Media armadura', base: 15, dexMax: 2, type: 'Media', sigilo: true },
  anillas: { name: 'Cota de anillas', base: 14, dexMax: 0, type: 'Pesada', sigilo: true },
  mallas: { name: 'Cota de mallas', base: 16, dexMax: 0, type: 'Pesada', fuerza: 13, sigilo: true },
  bandas: { name: 'Bandas', base: 17, dexMax: 0, type: 'Pesada', fuerza: 15, sigilo: true },
  placas: { name: 'Placas', base: 18, dexMax: 0, type: 'Pesada', fuerza: 15, sigilo: true },
};

export const SKILLS = [
  ['Acrobacias', 'DES'], ['Atletismo', 'FUE'], ['Arcanos', 'INT'], ['Engaño', 'CAR'], ['Historia', 'INT'],
  ['Perspicacia', 'SAB'], ['Intimidación', 'CAR'], ['Investigación', 'INT'], ['Medicina', 'SAB'],
  ['Naturaleza', 'INT'], ['Percepción', 'SAB'], ['Interpretación', 'CAR'], ['Persuasión', 'CAR'],
  ['Religión', 'INT'], ['Juego de Manos', 'DES'], ['Sigilo', 'DES'], ['Supervivencia', 'SAB'], ['Trato con Animales', 'SAB'],
];

// Estilo base para los prompts de arte (mismo look en todas las cartas)
export const ART_STYLE = 'ilustración de fantasía oscura pintada digitalmente, iluminación dramática, paleta púrpura profundo y dorado envejecido, textura de pergamino, composición horizontal para carta de juego, sin texto';

// ---------------------------------------------------------------------------
// TRASFONDOS (Manual del Jugador 2024) — 3 características para repartir +2/+1 o +1/+1/+1,
// 2 habilidades, 1 herramienta y 1 dote de origen (ver ORIGIN_FEATS en dndDotes.js)
// ---------------------------------------------------------------------------
export const BACKGROUNDS = {
  acolito:     { name: 'Acólito',      abilities: ['INT', 'SAB', 'CAR'], skills: ['Perspicacia', 'Religión'],          tool: 'Útiles de caligrafía',        feat: 'iniciado-clerigo' },
  artesano:    { name: 'Artesano',     abilities: ['FUE', 'DES', 'INT'], skills: ['Investigación', 'Persuasión'],      tool: 'Herramientas de artesano',    feat: 'artesano' },
  charlatan:   { name: 'Charlatán',    abilities: ['DES', 'CON', 'CAR'], skills: ['Engaño', 'Juego de Manos'],         tool: 'Útiles de falsificación',     feat: 'habil' },
  criminal:    { name: 'Criminal',     abilities: ['DES', 'CON', 'INT'], skills: ['Juego de Manos', 'Sigilo'],         tool: 'Herramientas de ladrón',      feat: 'alerta' },
  artista:     { name: 'Artista',      abilities: ['FUE', 'DES', 'CAR'], skills: ['Acrobacias', 'Interpretación'],     tool: 'Instrumento musical',         feat: 'musico' },
  granjero:    { name: 'Granjero',     abilities: ['FUE', 'CON', 'SAB'], skills: ['Trato con Animales', 'Naturaleza'], tool: 'Herramientas de carpintero',  feat: 'duro-origen' },
  guardia:     { name: 'Guardia',      abilities: ['FUE', 'INT', 'SAB'], skills: ['Atletismo', 'Percepción'],          tool: 'Juego de apuestas',           feat: 'alerta' },
  guia:        { name: 'Guía',         abilities: ['DES', 'CON', 'SAB'], skills: ['Sigilo', 'Supervivencia'],          tool: 'Herramientas de cartógrafo',  feat: 'iniciado-druida' },
  ermitano:    { name: 'Ermitaño',     abilities: ['CON', 'SAB', 'CAR'], skills: ['Medicina', 'Religión'],             tool: 'Útiles de herborista',        feat: 'sanador' },
  mercader:    { name: 'Mercader',     abilities: ['CON', 'INT', 'CAR'], skills: ['Trato con Animales', 'Persuasión'], tool: 'Herramientas de navegante',   feat: 'afortunado-origen' },
  noble:       { name: 'Noble',        abilities: ['FUE', 'INT', 'CAR'], skills: ['Historia', 'Persuasión'],           tool: 'Juego de apuestas',           feat: 'habil' },
  sabio:       { name: 'Sabio',        abilities: ['CON', 'INT', 'SAB'], skills: ['Arcanos', 'Historia'],              tool: 'Útiles de caligrafía',        feat: 'iniciado-mago' },
  marinero:    { name: 'Marinero',     abilities: ['FUE', 'DES', 'SAB'], skills: ['Acrobacias', 'Percepción'],         tool: 'Herramientas de navegante',   feat: 'pendenciero' },
  escriba:     { name: 'Escriba',      abilities: ['DES', 'INT', 'SAB'], skills: ['Investigación', 'Percepción'],      tool: 'Útiles de caligrafía',        feat: 'habil' },
  soldado:     { name: 'Soldado',      abilities: ['FUE', 'DES', 'CON'], skills: ['Atletismo', 'Intimidación'],        tool: 'Juego de apuestas',           feat: 'atacante-salvaje' },
  vagabundo:   { name: 'Vagabundo',    abilities: ['DES', 'SAB', 'CAR'], skills: ['Perspicacia', 'Sigilo'],            tool: 'Herramientas de ladrón',      feat: 'afortunado-origen' },
};

// Marcadores que se pueden usar en textos editados o personalizados (se recalculan solos)
export const PLACEHOLDERS = [
  ['{prof}', 'bonificador de competencia'], ['{spellDC}', 'CD de conjuros'], ['{spellAtk}', 'ataque de conjuro'],
  ['{castMod}', 'modificador de lanzamiento'], ['{level}', 'nivel'], ['{sneak}', 'ataque furtivo'],
  ['{FUE}', 'mod. de Fuerza'], ['{DES}', 'mod. de Destreza'], ['{CON}', 'mod. de Constitución'],
  ['{INT}', 'mod. de Inteligencia'], ['{SAB}', 'mod. de Sabiduría'], ['{CAR}', 'mod. de Carisma'],
  ['{cantrip:d10}', 'dados de truco que escalan (d4–d12)'],
];

// ---------------------------------------------------------------------------
// COMPONENTES de cada conjuro: V (verbal), S (somático), M (material)
// m: material con coste o que se consume (si no, basta un foco o bolsa de componentes)
// ---------------------------------------------------------------------------
export const SPELL_COMPONENTS = {
  'mano-mago': { c: 'V, S' }, 'ilusion-menor': { c: 'S, M' }, prestidigitacion: { c: 'V, S' }, luz: { c: 'V, M' },
  'impacto-certero': { c: 'S, M' }, 'descarga-fuego': { c: 'V, S' }, 'rayo-escarcha': { c: 'V, S' }, 'toque-helado': { c: 'V, S' },
  estallido: { c: 'V, S' }, 'llama-sagrada': { c: 'V, S' }, 'burla-cruel': { c: 'V' }, orientacion: { c: 'V, S' },
  'producir-llama': { c: 'V, S' }, shillelagh: { c: 'V, S, M' }, taumaturgia: { c: 'V' },
  escudo: { c: 'V, S' }, 'proyectil-magico': { c: 'V, S' }, 'curar-heridas': { c: 'V, S' }, 'palabra-curativa': { c: 'V' },
  bendicion: { c: 'V, S, M' }, maleficio: { c: 'V, S, M' }, 'marca-cazador': { c: 'V' }, 'ola-atronadora': { c: 'V, S' },
  'manos-ardientes': { c: 'V, S' }, 'rayo-guia': { c: 'V, S' }, 'armadura-mago': { c: 'V, S, M' }, 'detectar-magia': { c: 'V, S' },
  'encontrar-familiar': { c: 'V, S, M', m: 'incienso de 10 po (se consume)' }, identificar: { c: 'V, S, M', m: 'perla de 100 po' },
  'imagen-silenciosa': { c: 'V, S, M' }, disfrazarse: { c: 'V, S' }, 'escudo-fe': { c: 'V, S, M' }, 'fuego-feerico': { c: 'V' },
  enmaranar: { c: 'V, S' }, 'caida-pluma': { c: 'V, M' }, 'golpe-divino': { c: 'V' },
  'paso-brumoso': { c: 'V' }, invisibilidad: { c: 'V, S, M' }, 'inmovilizar-persona': { c: 'V, S, M' }, 'arma-espiritual': { c: 'V, S' },
  'rayo-abrasador': { c: 'V, S' }, sugestion: { c: 'V, M' }, ayuda: { c: 'V, S, M' }, 'pasar-sin-rastro': { c: 'V, S, M' },
  telarana: { c: 'V, S, M' }, 'restauracion-menor': { c: 'V, S' },
  'bola-fuego': { c: 'V, S, M' }, contrahechizo: { c: 'S' }, 'disipar-magia': { c: 'V, S' }, 'espiritus-guardianes': { c: 'V, S, M' },
  revivir: { c: 'V, S, M', m: 'diamante de 300 po (se consume)' }, acelerar: { c: 'V, S, M' }, volar: { c: 'V, S, M' },
};

// Condiciones para usar rasgos y dotes (por clave de nombre)
export const FEATURE_REQS = {
  // Mediano
  valiente: 'Al hacer una salvación contra la condición Asustado.',
  'agilidad-de-mediano': 'La criatura debe ser al menos un tamaño mayor que tú. No puedes terminar tu movimiento en su espacio.',
  suerte: 'Sacar un 1 natural en un d20 (prueba, ataque o salvación). Debes usar el nuevo resultado.',
  'sigilo-natural': 'Que te oculte una criatura al menos un tamaño mayor que tú.',
  // Pícaro
  'ataque-furtivo': 'Arma Sutil o a distancia. Tener Ventaja, o un aliado no incapacitado a 5 pies del objetivo y no tener Desventaja. Una vez por turno.',
  'accion-astuta': 'Usa tu Acción Adicional del turno.',
  'apuntar-firme': 'No haberte movido este turno. Usa tu Acción Adicional; tu velocidad queda en 0.',
  'golpe-astuto': 'Al infligir Ataque Furtivo. Cada efecto quita dados de furtivo.',
  'esquiva-asombrosa': 'Ver al atacante. Usa tu Reacción.',
  evasion: 'No estar incapacitado. Solo efectos que piden salvación de DES para mitad de daño.',
  'talento-fiable': 'Solo en pruebas con competencia.',
  'mano-de-mago-prestidigitadora': 'Tener activa tu Mano de Mago. Controlarla usa tu Acción Adicional.',
  'emboscada-magica': 'Estar Invisible por la acción de Esconderte al lanzar el conjuro.',
  // Combate general
  furia: 'No llevar armadura pesada. Usa tu Acción Adicional. Termina si no atacas ni te dañan en tu turno.',
  'ataque-temerario': 'En tu primer ataque del turno, con Fuerza.',
  'golpe-brutal': 'Haber usado Ataque Temerario y renunciar a la Ventaja de ese ataque.',
  'artes-marciales': 'Sin armadura ni escudo, con golpes sin armas o armas de monje.',
  'golpe-aturdidor': 'Impactar con un arma de monje o sin armas. Gasta 1 punto de concentración. 1 vez por turno.',
  'segundo-aliento': 'Usa tu Acción Adicional. Te quedan {secondWind} usos por descanso.',
  'oleada-de-accion': 'En tu turno. No sirve para la acción de Magia.',
  'golpe-del-paladin': 'Impactar con un arma cuerpo a cuerpo o golpe sin armas. Gasta un espacio de conjuro.',
  'imposicion-de-manos': 'Tocar a la criatura. Usa tu Acción Adicional.',
  'inspiracion-bardica': 'El aliado debe verte u oírte a 60 pies. Usa tu Acción Adicional.',
  'forma-salvaje': 'Usa tu Acción Adicional. Solo bestias que hayas visto.',
  'canalizar-divinidad': 'Gasta un uso de Canalizar Divinidad.',
  'hechiceria-innata': 'Usa tu Acción Adicional. Dura 1 minuto.',
  'arma-de-aliento': 'Sustituye uno de tus ataques de la acción de Atacar.',
  // Dotes
  alerta: 'Siempre activo al tirar Iniciativa.',
  'tocado-por-las-hadas': 'Cada conjuro de la dote: 1 vez gratis por Descanso Largo; después, con tus espacios.',
  'tocado-por-las-sombras': 'Cada conjuro de la dote: 1 vez gratis por Descanso Largo; después, con tus espacios.',
  afortunado: 'Gasta un punto de suerte antes o después de tirar, pero antes del resultado.',
  'atacante-salvaje': 'Al impactar con un arma. Una vez por turno.',
  'maestro-de-armas-pesadas': 'Arma con la propiedad Pesada, en la acción de Atacar.',
  'tirador-experto': 'Ataques con armas a distancia.',
  centinela: 'Usa tu Reacción. El enemigo debe estar a 5 pies de ti.',
};

// ---------------------------------------------------------------------------
// USOS LIMITADOS por descanso (clave de nombre -> cantidad y descanso que los recupera)
// rest: 'DL' = Descanso Largo · 'DC' = Descanso Corto (también se recuperan en uno largo)
// short: n = un descanso corto devuelve n usos · restDesde: desde ese nivel de la clase se recupera con ese descanso
// ---------------------------------------------------------------------------
export const FEATURE_USES = {
  // Especies
  'arma-de-aliento': { n: '{prof}', rest: 'DL' }, 'vuelo-draconico': { n: 1, rest: 'DL' },
  'afinidad-con-la-piedra': { n: '{prof}', rest: 'DL' }, 'manos-sanadoras': { n: 1, rest: 'DL' }, 'revelacion-celestial': { n: 1, rest: 'DL' }, 'ascendencia-gigante': { n: '{prof}', rest: 'DL' },
  'forma-grande': { n: 1, rest: 'DL' }, 'subidon-de-adrenalina': { n: '{prof}', rest: 'DC' }, 'aguante-implacable': { n: 1, rest: 'DL' },
  // Clases
  furia: { n: '{rages}', rest: 'DL', short: 1 }, 'furia-persistente': { n: 1, rest: 'DL' }, 'presencia-intimidante': { n: 1, rest: 'DL' },
  // Fuente de Inspiración (bardo 5): desde ese nivel se recupera en descanso corto
  'inspiracion-bardica': { n: '{chaUses}', rest: 'DL', restDesde: { clase: 'bardo', nivel: 5, rest: 'DC' } },
  // 2024: un descanso corto devuelve UN uso; el largo, todos
  'canalizar-divinidad': { n: '{channel}', rest: 'DL', short: 1 }, 'intervencion-divina': { n: 1, rest: 'DL' },
  'forma-salvaje': { n: '{wildShape}', rest: 'DL', short: 1 }, 'recuperacion-natural': { n: 1, rest: 'DL' },
  'segundo-aliento': { n: '{secondWind}', rest: 'DL', short: 1 }, 'superioridad-en-combate': { n: '{supDice}', rest: 'DC' }, 'guerrero-de-los-dioses': { n: '{zealotDice}', rest: 'DL' }, 'oleada-de-accion': { n: '{actionSurge}', rest: 'DC' }, indomable: { n: '{indomitable}', rest: 'DL' },
  'concentracion-del-monje': { n: '{level}', rest: 'DC' }, 'metabolismo-asombroso': { n: 1, rest: 'DL' },
  'imposicion-de-manos': { n: '{layOnHands}', rest: 'DL' }, 'golpe-del-paladin': { n: 1, rest: 'DL' }, 'corcel-fiel': { n: 1, rest: 'DL' }, 'nimbo-sagrado': { n: 1, rest: 'DL' }, // golpe-del-paladin: el Golpe Divino gratis del día
  'enemigo-predilecto': { n: '{favoredFoe}', rest: 'DL' },
  'golpe-de-suerte': { n: 1, rest: 'DC' }, 'ladron-de-conjuros': { n: 1, rest: 'DL' },
  'hechiceria-innata': { n: 2, rest: 'DL' }, 'fuente-de-magia': { n: '{level}', rest: 'DL' }, 'restauracion-hechicera': { n: 1, rest: 'DL' },
  'alas-de-dragon': { n: 1, rest: 'DL' }, 'companero-dragon': { n: 1, rest: 'DL' },
  'astucia-magica': { n: 1, rest: 'DL' }, 'contactar-al-patron': { n: 1, rest: 'DL' }, 'lanzar-al-infierno': { n: 1, rest: 'DL' },
  'recuperacion-arcana': { n: 1, rest: 'DL' }, sobrecarga: { n: 1, rest: 'DL' },
  // Dotes
  afortunado: { n: '{prof}', rest: 'DL' },
};
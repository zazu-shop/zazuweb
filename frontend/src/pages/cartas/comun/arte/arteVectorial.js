// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\arte\arteVectorial.js
import { GLIFOS, GLIFO_CRUDO, GRUPOS_EXTRA, ARMA_DIBUJO, REGLAS, REGLAS_LIBROS, DANO_CONJURO, NOMBRE_CONJURO, NOMBRE_CONJURO_DESPUES, porNombreCarta } from './iconosExtra';

// Arte vectorial para las cartas: no ocupa espacio, se imprime nítido y no necesita subir nada.
// Los íconos de Zazu vienen del mazo v11 (generador_carta_v11.html); el resto son emblemas por tipo y escuela.

const V11 = {
  zazuHero: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="ghero" cx="50%" cy="45%" r="55%"><stop offset="0%" stop-color="#f59e0b" stop-opacity="0.55"/><stop offset="55%" stop-color="#581c87" stop-opacity="0.75"/><stop offset="100%" stop-color="#09070d"/></radialGradient></defs><rect width="120" height="90" fill="url(#ghero)"/><circle cx="60" cy="44" r="32" fill="none" stroke="#fde047" stroke-width="1.2" stroke-dasharray="3 3"/><path d="M34 84c2-22 12-34 26-34s24 12 26 34H34z" fill="#1e1b2e" stroke="#fbbf24" stroke-width="1.8"/><path d="M43 44c0-13 8-22 17-22s17 9 17 22c-5-4-11-6-17-6s-12 2-17 6z" fill="#2e1065" stroke="#c084fc" stroke-width="1.8"/><circle cx="54" cy="43" r="2.3" fill="#fde047"/><circle cx="66" cy="43" r="2.3" fill="#fde047"/><path d="M24 28l6 4-6 4-4-4 4-4zm72 0l6 4-6 4-4-4 4-4z" fill="#38bdf8"/></svg>`,
  mageHand: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g1" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.55"/><stop offset="100%" stop-color="#0f172a"/></radialGradient></defs><rect width="120" height="90" fill="url(#g1)"/><circle cx="60" cy="45" r="28" fill="none" stroke="#7dd3fc" stroke-width="1.5" stroke-dasharray="4 3"/><path d="M52 64V40a4 4 0 018 0v12m0-14a4 4 0 018 0v14m0-11a4 4 0 018 0v15c0 10-7 16-16 16h-6c-8 0-13-5-13-13v-8a4 4 0 018 0v4" fill="rgba(186,230,253,0.28)" stroke="#e0f2fe" stroke-width="2.2" stroke-linecap="round"/><circle cx="88" cy="24" r="3" fill="#fde047"/><circle cx="32" cy="28" r="2" fill="#7dd3fc"/></svg>`,
  minorIllusion: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g2" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#2563eb" stop-opacity="0.6"/><stop offset="100%" stop-color="#090d16"/></radialGradient></defs><rect width="120" height="90" fill="url(#g2)"/><ellipse cx="60" cy="48" rx="34" ry="22" fill="rgba(147,197,253,0.18)" stroke="#60a5fa" stroke-width="2" stroke-dasharray="5 3"/><path d="M44 34h32l4 28H40l4-28z" fill="rgba(217,119,6,0.35)" stroke="#fbbf24" stroke-width="2"/><path d="M42 43h36M41 53h38" stroke="#fbbf24" stroke-width="1.5"/><circle cx="60" cy="20" r="4" fill="#93c5fd"/></svg>`,
  trueStrike: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g3" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#f59e0b" stop-opacity="0.5"/><stop offset="100%" stop-color="#1e1b4b"/></radialGradient></defs><rect width="120" height="90" fill="url(#g3)"/><circle cx="60" cy="45" r="26" fill="none" stroke="#fde047" stroke-width="2"/><circle cx="60" cy="45" r="14" fill="none" stroke="#38bdf8" stroke-width="1.5"/><path d="M60 12v66M27 45h66" stroke="#fef08a" stroke-width="2"/><polygon points="60,28 65,45 60,62 55,45" fill="#fde047"/></svg>`,
  hex: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g4" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#9333ea" stop-opacity="0.75"/><stop offset="100%" stop-color="#090312"/></radialGradient></defs><rect width="120" height="90" fill="url(#g4)"/><polygon points="60,14 90,66 30,66" fill="none" stroke="#e879f9" stroke-width="2"/><polygon points="60,76 90,24 30,24" fill="none" stroke="#a855f7" stroke-width="1.6"/><circle cx="60" cy="45" r="12" fill="#3b0764" stroke="#f0abfc" stroke-width="2"/><circle cx="60" cy="45" r="4" fill="#f43f5e"/></svg>`,
  mistyStep: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g5" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#2dd4bf" stop-opacity="0.55"/><stop offset="100%" stop-color="#1e1b4b"/></radialGradient></defs><rect width="120" height="90" fill="url(#g5)"/><path d="M25 60c12-18 24-22 36-10s22 6 34-18" fill="none" stroke="#99f6e4" stroke-width="3" stroke-linecap="round"/><path d="M32 42c15-14 30-14 45 0" fill="none" stroke="#c084fc" stroke-width="2" stroke-dasharray="4 3"/><circle cx="88" cy="30" r="8" fill="rgba(255,255,255,0.25)" stroke="#5eead4" stroke-width="2"/></svg>`,
  shield: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g6" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#60a5fa" stop-opacity="0.7"/><stop offset="100%" stop-color="#172554"/></radialGradient></defs><rect width="120" height="90" fill="url(#g6)"/><path d="M60 14L88 26v22c0 18-12 28-28 33-16-5-28-15-28-33V26l28-12z" fill="rgba(147,197,253,0.28)" stroke="#93c5fd" stroke-width="2.5"/><path d="M60 22v50M40 42h40" stroke="#e0f2fe" stroke-width="2"/></svg>`,
  silentImage: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g7" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#a855f7" stop-opacity="0.6"/><stop offset="100%" stop-color="#180b29"/></radialGradient></defs><rect width="120" height="90" fill="url(#g7)"/><rect x="30" y="22" width="60" height="46" rx="6" fill="rgba(216,180,254,0.16)" stroke="#d8b4fe" stroke-width="2" stroke-dasharray="5 3"/><path d="M36 60l16-20 12 14 10-12 12 18H36z" fill="rgba(192,132,252,0.45)" stroke="#f3e8ff" stroke-width="1.5"/></svg>`,
  owl: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g8" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#f59e0b" stop-opacity="0.45"/><stop offset="100%" stop-color="#1e1b4b"/></radialGradient></defs><rect width="120" height="90" fill="url(#g8)"/><path d="M22 44c14-14 26-12 38 0 12-12 24-14 38 0-12 4-24 10-38 22-14-12-26-18-38-22z" fill="rgba(253,230,138,0.28)" stroke="#fcd34d" stroke-width="2"/><circle cx="53" cy="36" r="5" fill="#fef08a"/><circle cx="67" cy="36" r="5" fill="#fef08a"/><circle cx="53" cy="36" r="2" fill="#000"/><circle cx="67" cy="36" r="2" fill="#000"/></svg>`,
  detectMagic: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g9" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.65"/><stop offset="100%" stop-color="#1e1b4b"/></radialGradient></defs><rect width="120" height="90" fill="url(#g9)"/><path d="M22 45c10-16 24-24 38-24s28 8 38 24c-10 16-24 24-38 24S32 61 22 45z" fill="rgba(125,211,252,0.2)" stroke="#7dd3fc" stroke-width="2.2"/><circle cx="60" cy="45" r="12" fill="#0284c7" stroke="#fde047" stroke-width="2"/><circle cx="60" cy="45" r="5" fill="#fef9c3"/></svg>`,
  identify: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g17" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#c084fc" stop-opacity="0.65"/><stop offset="100%" stop-color="#170b29"/></radialGradient></defs><rect width="120" height="90" fill="url(#g17)"/><circle cx="60" cy="45" r="24" fill="none" stroke="#e9d5ff" stroke-width="1.5" stroke-dasharray="3 3"/><circle cx="60" cy="45" r="13" fill="radial-gradient(circle, #fff, #c084fc)" stroke="#fde047" stroke-width="2.2"/><circle cx="60" cy="45" r="7" fill="#faf5ff"/><path d="M60 15v8M60 67v8M30 45h8M82 45h8" stroke="#fde047" stroke-width="2" stroke-linecap="round"/></svg>`,
  lucky: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g10" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#10b981" stop-opacity="0.65"/><stop offset="100%" stop-color="#052e16"/></radialGradient></defs><rect width="120" height="90" fill="url(#g10)"/><polygon points="60,14 88,30 88,60 60,76 32,60 32,30" fill="rgba(52,211,153,0.25)" stroke="#6ee7b7" stroke-width="2.2"/><text x="60" y="53" text-anchor="middle" fill="#fef08a" font-family="Cinzel,serif" font-weight="900" font-size="24">20</text></svg>`,
  brave: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g11" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#f59e0b" stop-opacity="0.55"/><stop offset="100%" stop-color="#064e3b"/></radialGradient></defs><rect width="120" height="90" fill="url(#g11)"/><path d="M60 16l10 20 22 3-16 15 4 22-20-10-20 10 4-22-16-15 22-3 10-20z" fill="rgba(251,191,36,0.35)" stroke="#fde047" stroke-width="2"/></svg>`,
  nimble: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g12" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#34d399" stop-opacity="0.55"/><stop offset="100%" stop-color="#022c22"/></radialGradient></defs><rect width="120" height="90" fill="url(#g12)"/><path d="M26 58c16-24 34-28 56-16" fill="none" stroke="#6ee7b7" stroke-width="3" stroke-linecap="round"/><polygon points="88,44 74,34 78,50" fill="#fde047"/><circle cx="52" cy="48" r="14" fill="none" stroke="#a7f3d0" stroke-width="1.8" stroke-dasharray="4 3"/></svg>`,
  stealth: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g13" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#059669" stop-opacity="0.6"/><stop offset="100%" stop-color="#031711"/></radialGradient></defs><rect width="120" height="90" fill="url(#g13)"/><path d="M36 66c0-18 10-32 24-32s24 14 24 32" fill="rgba(16,185,129,0.25)" stroke="#6ee7b7" stroke-width="2"/><path d="M46 66c0-10 6-18 14-18s14 8 14 18" fill="#064e3b" stroke="#fde047" stroke-width="1.8"/></svg>`,
  sneakAttack: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g14" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#dc2626" stop-opacity="0.7"/><stop offset="100%" stop-color="#1c0805"/></radialGradient></defs><rect width="120" height="90" fill="url(#g14)"/><path d="M34 66L78 22l8 8-44 44-12 4 4-12z" fill="#e5e7eb" stroke="#fbbf24" stroke-width="2"/><path d="M26 24l68 44" stroke="#f87171" stroke-width="2.5" stroke-dasharray="5 3"/><circle cx="82" cy="26" r="10" fill="rgba(239,68,68,0.4)"/></svg>`,
  cunningAction: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g15" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#ea580c" stop-opacity="0.65"/><stop offset="100%" stop-color="#1a0b04"/></radialGradient></defs><rect width="120" height="90" fill="url(#g15)"/><path d="M24 34h48l-10-10M24 46h64l-10-10M24 58h42l-10-10" fill="none" stroke="#fdba74" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  vexNick: `<svg viewBox="0 0 120 90" preserveAspectRatio="none" class="w-full h-full"><defs><radialGradient id="g16" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="#d97706" stop-opacity="0.65"/><stop offset="100%" stop-color="#1f0e05"/></radialGradient></defs><rect width="120" height="90" fill="url(#g16)"/><path d="M32 66L76 22l6 6-44 44-6-6z" fill="#f3f4f6" stroke="#fbbf24" stroke-width="1.8"/><path d="M84 62L52 30l5-5 32 32-5 5z" fill="#cbd5e1" stroke="#38bdf8" stroke-width="1.8"/></svg>`,
};

// Emblema genérico: fondo con resplandor + glifo. c1 = color del resplandor, c2 = trazo
const emblema = (c1, c2, glifo) => `<svg viewBox="0 0 120 90" class="w-full h-full"><defs><radialGradient id="ge" cx="50%" cy="50%" r="58%"><stop offset="0%" stop-color="${c1}" stop-opacity="0.6"/><stop offset="100%" stop-color="#0B0710"/></radialGradient></defs><rect width="120" height="90" fill="url(#ge)"/><circle cx="60" cy="45" r="30" fill="none" stroke="${c2}" stroke-width="1" stroke-dasharray="3 3" opacity="0.7"/>${glifo}</svg>`;

const EMBLEMAS = {
  // Escuelas de magia
  'Abjuración': emblema('#60a5fa', '#93c5fd', '<path d="M60 18L84 28v18c0 15-10 23-24 28-14-5-24-13-24-28V28z" fill="rgba(147,197,253,.22)" stroke="#bfdbfe" stroke-width="2"/><path d="M60 26v40M46 44h28" stroke="#e0f2fe" stroke-width="1.6"/>'),
  'Adivinación': emblema('#38bdf8', '#7dd3fc', '<path d="M26 45c10-14 22-21 34-21s24 7 34 21c-10 14-22 21-34 21S36 59 26 45z" fill="rgba(125,211,252,.18)" stroke="#bae6fd" stroke-width="2"/><circle cx="60" cy="45" r="10" fill="#0369a1" stroke="#fde047" stroke-width="2"/><circle cx="60" cy="45" r="4" fill="#fef9c3"/>'),
  'Conjuración': emblema('#a855f7', '#d8b4fe', '<ellipse cx="60" cy="47" rx="26" ry="10" fill="none" stroke="#e9d5ff" stroke-width="2"/><ellipse cx="60" cy="47" rx="16" ry="6" fill="rgba(216,180,254,.3)"/><path d="M60 47V20M52 28l8-8 8 8" stroke="#fde047" stroke-width="2" fill="none" stroke-linecap="round"/>'),
  'Encantamiento': emblema('#ec4899', '#f9a8d4', '<path d="M60 66C40 52 34 40 42 32c6-6 14-3 18 4 4-7 12-10 18-4 8 8 2 20-18 34z" fill="rgba(249,168,212,.28)" stroke="#fbcfe8" stroke-width="2"/><path d="M50 40c4 4 16 4 20 0" stroke="#fde047" stroke-width="1.5" fill="none"/>'),
  'Evocación': emblema('#f97316', '#fdba74', '<path d="M60 16c6 14 18 18 18 32a18 18 0 0 1-36 0c0-8 6-12 8-20 4 6 6 8 10 8 0-8-2-12 0-20z" fill="rgba(251,146,60,.45)" stroke="#fde68a" stroke-width="2"/><path d="M60 46c3 5 6 7 6 11a6 6 0 0 1-12 0c0-4 3-6 6-11z" fill="#fef3c7"/>'),
  'Ilusión': emblema('#8b5cf6', '#c4b5fd', '<path d="M34 34c8-6 18-8 26-8s18 2 26 8c-2 14-12 26-26 26S36 48 34 34z" fill="rgba(196,181,253,.22)" stroke="#ddd6fe" stroke-width="2" stroke-dasharray="5 3"/><circle cx="50" cy="40" r="4" fill="#0B0710"/><circle cx="70" cy="40" r="4" fill="#0B0710"/><path d="M50 52c6 4 14 4 20 0" stroke="#ddd6fe" stroke-width="2" fill="none"/>'),
  'Nigromancia': emblema('#22c55e', '#86efac', '<path d="M42 40a18 18 0 1 1 36 0c0 8-4 12-8 14v8H50v-8c-4-2-8-6-8-14z" fill="rgba(20,83,45,.6)" stroke="#bbf7d0" stroke-width="2"/><circle cx="53" cy="40" r="4" fill="#4ade80"/><circle cx="67" cy="40" r="4" fill="#4ade80"/><path d="M56 62v-5M60 62v-5M64 62v-5" stroke="#bbf7d0" stroke-width="1.5"/>'),
  'Transmutación': emblema('#eab308', '#fde047', '<polygon points="60,18 84,62 36,62" fill="rgba(253,224,71,.18)" stroke="#fef08a" stroke-width="2"/><circle cx="60" cy="48" r="9" fill="none" stroke="#fef08a" stroke-width="1.8"/><path d="M60 18v44" stroke="#fef08a" stroke-width="1" opacity=".6"/>'),
  // Tipos de carta
  arma: emblema('#94a3b8', '#e2e8f0', '<path d="M34 66L74 26l6 6-40 40-6-6z" fill="#e5e7eb" stroke="#fbbf24" stroke-width="1.6"/><path d="M86 66L46 26l-6 6 40 40 6-6z" fill="#cbd5e1" stroke="#c4b5fd" stroke-width="1.6"/><circle cx="60" cy="46" r="5" fill="#C9A227"/>'),
  raza: emblema('#10b981', '#6ee7b7', '<path d="M60 18c14 10 20 22 20 32a20 20 0 0 1-40 0c0-10 6-22 20-32z" fill="rgba(52,211,153,.25)" stroke="#a7f3d0" stroke-width="2"/><path d="M60 26v42M60 40l-8-6M60 50l9-7M60 58l-7-5" stroke="#d1fae5" stroke-width="1.5" fill="none"/>'),
  clase: emblema('#f59e0b', '#fcd34d', '<polygon points="60,16 67,36 88,36 71,48 77,68 60,56 43,68 49,48 32,36 53,36" fill="rgba(252,211,77,.25)" stroke="#fde68a" stroke-width="2"/>'),
  subclase: emblema('#e11d48', '#fda4af', '<path d="M60 16l20 12v24L60 68 40 52V28z" fill="rgba(253,164,175,.2)" stroke="#fecdd3" stroke-width="2"/><path d="M60 28l9 6v12l-9 8-9-8V34z" fill="#9f1239" stroke="#fde047" stroke-width="1.5"/>'),
  dote: emblema('#7c4dbe', '#c4b5fd', '<path d="M40 64c-8-12-8-28 4-38M80 64c8-12 8-28-4-38" fill="none" stroke="#c4b5fd" stroke-width="2"/><path d="M42 30l6 3M38 40l7 1M38 50l7-1M78 30l-6 3M82 40l-7 1M82 50l-7-1" stroke="#e9d5ff" stroke-width="2" stroke-linecap="round"/><circle cx="60" cy="44" r="9" fill="#4B2170" stroke="#E8C468" stroke-width="2"/>'),
  extra: emblema('#14b8a6', '#5eead4', '<rect x="42" y="24" width="36" height="44" rx="3" fill="rgba(94,234,212,.18)" stroke="#99f6e4" stroke-width="2"/><path d="M50 36h20M50 44h20M50 52h14" stroke="#ccfbf1" stroke-width="1.6" stroke-linecap="round"/>'),
};

// Cartas concretas que tienen su propio dibujo del mazo v11
const POR_CARTA = {
  'spell_mano-mago': 'mageHand', 'spell_ilusion-menor': 'minorIllusion', 'spell_impacto-certero': 'trueStrike',
  spell_maleficio: 'hex', 'spell_paso-brumoso': 'mistyStep', spell_escudo: 'shield', 'spell_imagen-silenciosa': 'silentImage',
  'spell_encontrar-familiar': 'owl', 'spell_detectar-magia': 'detectMagic', spell_identificar: 'identify',
  sp_suerte: 'lucky', sp_valiente: 'brave', 'sp_agilidad-de-mediano': 'nimble', 'sp_sigilo-natural': 'stealth',
  'cl_ataque-furtivo': 'sneakAttack', 'cl_accion-astuta': 'cunningAction', 'cl_apuntar-firme': 'trueStrike',
  'custom_cc-vex-nick': 'vexNick',
};

// Catálogo para elegir a mano (sirve para cualquier mazo: D&D, Trench Crusade, cartas propias).
// Para sumar dibujos nuevos basta con agregarlos a V11 o EMBLEMAS y ponerles nombre aquí.
export const CATALOGO = [
  { grupo: 'Héroe', items: [['zazuHero', 'Zazu']] },
  { grupo: 'Conjuros', items: [['mageHand', 'Mano de mago'], ['minorIllusion', 'Ilusión'], ['trueStrike', 'Puntería'], ['hex', 'Maleficio'], ['mistyStep', 'Paso brumoso'], ['shield', 'Escudo'], ['silentImage', 'Imagen silenciosa'], ['owl', 'Búho'], ['detectMagic', 'Detectar magia'], ['identify', 'Identificar']] },
  { grupo: 'Rasgos', items: [['lucky', 'Suerte'], ['brave', 'Valiente'], ['nimble', 'Agilidad'], ['stealth', 'Sigilo'], ['sneakAttack', 'Ataque furtivo'], ['cunningAction', 'Acción astuta'], ['vexNick', 'Combo de armas']] },
  { grupo: 'Escuelas', items: ['Abjuración', 'Adivinación', 'Conjuración', 'Encantamiento', 'Evocación', 'Ilusión', 'Nigromancia', 'Transmutación'].map((e) => [e, e]) },
  { grupo: 'Tipos', items: [['arma', 'Arma'], ['raza', 'Raza'], ['clase', 'Clase'], ['subclase', 'Subclase'], ['dote', 'Dote'], ['extra', 'Nota']] },
  ...GRUPOS_EXTRA,
];

// Valor que se guarda en ch.art[carta] cuando eliges un dibujo: "vec:<id>" (no es un archivo, no ocupa espacio)
export const esVectorial = (valor) => typeof valor === 'string' && valor.startsWith('vec:');
export const valorVectorial = (id) => `vec:${id}`;

let contador = 0;
// Ids únicos: varias copias del mismo dibujo en la página no se pisan los degradados
function unico(svg) {
  const n = ++contador;
  return svg
    .replace(/id="([\w-]+)"/g, `id="$1-${n}"`)
    .replace(/url\(#([\w-]+)\)/g, `url(#$1-${n})`)
    .replace(/preserveAspectRatio="none"/, '')
    .replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ');
}

// Un dibujo concreto del catálogo
export function dibujo(id) {
  const svg = V11[id] || EMBLEMAS[id] || GLIFOS[id]?.svg;
  return svg ? unico(svg) : '';
}

// Dibujo automático para una carta según su tipo o escuela
const textoPlano = (t) => String(t || '').replace(/<[^>]+>/g, ' ');
const porReglas = (texto) => REGLAS.find(([re]) => re.test(texto))?.[1];
const porLibros = (texto) => REGLAS_LIBROS.find(([re]) => re.test(texto))?.[1];

// Elige el dibujo de una carta: primero los propios de Zazu, luego por arma, tipo de daño o palabras del nombre
export function idDibujo(card) {
  if (POR_CARTA[card.key]) return POR_CARTA[card.key];
  // Objetos mágicos del baúl: su dibujo viene con la carta (campana, poción, botas…)
  if (card.kind === 'item' && card.dibujo && GLIFOS[card.dibujo]) return card.dibujo;
  if (card.kind === 'hero') {
    // Retrato por clase (el pícaro encapuchado es el de Zazu)
    const porClase = { 'Pícaro': 'zazuHero', 'Bárbaro': 'furia', Guerrero: 'espada', Mago: 'libro', 'Clérigo': 'simbolo', Druida: 'hoja', Bardo: 'musica', 'Paladín': 'escudo-arma', Explorador: 'arco', Monje: 'puno', Hechicero: 'dragon', Brujo: 'espiral' };
    return porClase[card.costSub] || porLibros(card.costSub || '') || 'zazuHero';
  }
  // Nombres concretos con su dibujo (Imagen Múltiple: tres figuras, Contrahechizo: magia tachada…)
  if (card.kind !== 'weapon') { const pn = porNombreCarta(card.name); if (pn && GLIFOS[pn]) return pn; }
  if (card.kind === 'weapon') {
    const id = String(card.key).replace(/^wpn_/, '');
    if (ARMA_DIBUJO[id]) return ARMA_DIBUJO[id];
    const nombre = String(card.name || '').toLowerCase();
    const parecida = Object.keys(ARMA_DIBUJO).find((k) => nombre.includes(k.replace(/-/g, ' ')));
    return parecida ? ARMA_DIBUJO[parecida] : (porReglas(card.name) || 'espada');
  }
  if (card.kind === 'spell') {
    const nombre = String(card.name || '');
    const porNombre = NOMBRE_CONJURO.find(([re]) => re.test(nombre))?.[1];
    if (porNombre) return porNombre;
    const dano = DANO_CONJURO.find(([re]) => re.test(textoPlano(card.desc)))?.[1];
    return dano || NOMBRE_CONJURO_DESPUES.find(([re]) => re.test(nombre))?.[1] || card.school || 'Conjuración';
  }
  // Otros libros: nombres en inglés; si el nombre no dice nada, se mira su origen (clase, especie, subclase)
  if (card.libro && card.libro !== 'phb') {
    const r = porLibros(card.name || '') || porLibros(`${card.costSub || ''} ${card.tag || ''}`);
    if (r) return r;
  }
  const regla = porReglas(card.name);
  if (regla) return regla;
  return { species: 'raza', class: 'clase', subclass: 'subclase', feat: 'dote', background: 'dote' }[card.kind] || 'extra';
}

// ---------- Cartas con el mismo tema, dibujos distintos
// Muchas cartas de un mismo mazo caen en el mismo glifo (todo lo radiante es un sol). Para que no se repitan, cada
// carta compone su dibujo: el glifo del tema + un acento pequeño que dice algo de la carta (Destello Protector:
// luz + escudo; Palabra Radiante: luz + bocadillo), un tono y un motivo de fondo que salen de su nombre.

// Cartas concretas: [glifo principal, acento]
const COMPUESTO = {
  'resplandor del alba': ['sol', 'montana'], 'destello protector': ['radiante', 'escudo'], 'destello mejorado': ['radiante', 'corona'],
  'palabra radiante': ['radiante', 'bocadillo'], 'rayo guía': ['radiante', 'diana'], 'llama sagrada': ['radiante', 'fuego'],
  'orientación': ['sol', 'brujula'], 'bendición': ['sol', 'simbolo'], 'levantar maldición': ['sol', 'cadena'],
  'corona de luz': ['radiante', 'corona'], 'rayo de sol': ['sol', 'diana'], 'resplandor solar': ['sol', 'estrella'],
  'guardián de la fe': ['radiante', 'fortaleza'], 'favor divino': ['radiante', 'espada'], 'manto del cruzado': ['radiante', 'escudo-arma'],
  'rayo de luna': ['luna', 'radiante'], 'chispa estelar': ['estrella', 'radiante'], 'conjurar celestial': ['radiante', 'alas'],
  'disipar el bien y el mal': ['simbolo', 'antimagia'], 'santificar': ['simbolo', 'escudo'], 'prohibición': ['antimagia', 'escudo'],
  'aura sagrada': ['simbolo', 'radiante'], 'curación en masa': ['corazon', 'trio'], 'insecto gigante': ['insectos', 'garra'],
  'transporte vegetal': ['arbol', 'portal'], 'tsunami': ['ola', 'trueno'],
};
// Palabras del nombre → acento (el primero que no sea el mismo glifo)
const ACENTOS = [
  [/escud|protec|guard|defens|salvaguard|custodi|baluarte|resisten/i, 'escudo'],
  [/palabra|habla|voz|mensaje|idioma|lengu|susurr|orden|recado|sugesti|labia|burla/i, 'bocadillo'],
  [/gu[ií]a|orientaci|camino|rastro|localiz|encontrar/i, 'brujula'],
  [/alba|amanecer|solar|sol|d[ií]a/i, 'sol'],
  [/mayor|mejorad|superior|suprem|[ée]pic|maestr|perfect/i, 'corona'],
  [/masa|grupo|compart|t[aá]ndem|duplic/i, 'trio'],
  [/llama|fuego|ardient|abras|incendi/i, 'fuego'],
  [/cura|sana|vida|restaura|revivi|resurrec|salvar/i, 'corazon'],
  [/golpe|ataque|arma|cuchilla|combate|guerra|batalla/i, 'espada'],
  [/muert|no muerto|difunto|alma/i, 'calavera'],
  [/ojo|visi[oó]n|ver|detect|sentido|percep/i, 'ojo'],
  [/paso|movimiento|zancada|salt|veloz|r[aá]pid|correr/i, 'botas'],
  [/tormenta|rel[aá]mpago|electri/i, 'rayo'],
  [/trueno|atronad|palmada/i, 'trueno'],
  [/hielo|fr[ií]o|escarcha|congel/i, 'frio'],
  [/estrell|estelar|c[oó]smic|constelaci/i, 'estrella'],
  [/mente|ps[ií]q|telep|telequin|pensamiento/i, 'psiquico'],
  [/maldici|atadura|inmoviliz|aprisiona/i, 'cadena'],
  [/bendic|sagrad|divin|celestial|santific|devoci/i, 'simbolo'],
  [/invoca|conjurar|portal|teletrans|plano/i, 'portal'],
  [/venen|t[oó]xic|enferm/i, 'veneno'],
  [/agua|mar|marea|oce[aá]n|acu[aá]t/i, 'ola'],
  [/piedra|tierra|terremoto|monta/i, 'montana'],
  [/planta|espina|enred|vegetal|[aá]rbol|ramas|ra[ií]ces/i, 'enredadera'],
  [/sombr|oscur|noche|sue[nñ]o|dormir/i, 'luna'],
  [/tiempo|presciencia|instinto|acelerar|ralentiz/i, 'reloj'],
  [/m[uú]sica|canci[oó]n|danza|inspiraci/i, 'musica'],
  [/viento|nube|niebla|aire|gas/i, 'nube'],
  [/bestia|animal|salvaje|forma/i, 'garra'],
  [/drac|drag[oó]n/i, 'dragon'],
  [/suerte|azar|caos/i, 'dado'],
  [/cazador|presa|enemigo|cr[ií]tico|preciso/i, 'diana'],
  [/furia|ira|frenes/i, 'furia'],
  [/ilusi|fantas|espejism|imagen|enga/i, 'mascara'],
  [/hechiz|encant|seduc|majestad|presencia|domin/i, 'corona'],
  [/libro|conjuro|m[aá]gi|arcan|ritual|hechicer/i, 'libro'],
];
const semilla = (t) => { let h = 2166136261; for (const ch of String(t || '')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
// Gira el tono de un color #rrggbb
function girarTono(hex, grados) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m || !grados) return hex;
  const n = parseInt(m[1], 16); let r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b); let h = 0; const l = (max + min) / 2; const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + grados + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m0 = l - c / 2;
  [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return `#${[r, g, b].map((v) => Math.round((v + m0) * 255).toString(16).padStart(2, '0')).join('')}`;
}
// Motivos de fondo (detrás del glifo), en el color del aro
const MOTIVOS = [
  (c) => `<circle cx="60" cy="45" r="33" fill="none" stroke="${c}" stroke-width="0.8" stroke-dasharray="2 4" opacity="0.6"/>`,
  (c) => `<g stroke="${c}" stroke-width="0.7" opacity="0.35">${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<path d="M${60 + 22 * Math.cos(a)} ${45 + 22 * Math.sin(a)}L${60 + 44 * Math.cos(a)} ${45 + 44 * Math.sin(a)}"/>`; }).join('')}</g>`,
  (c) => `<circle cx="60" cy="45" r="36" fill="none" stroke="${c}" stroke-width="0.8" opacity="0.5"/><circle cx="60" cy="45" r="30" fill="none" stroke="${c}" stroke-width="0.5" opacity="0.4"/>`,
  (c, s) => `<g fill="${c}" opacity="0.55">${Array.from({ length: 9 }, (_, i) => { const x = 8 + ((s >>> (i % 16)) * 37 + i * 29) % 104; const y = 6 + ((s >>> ((i + 5) % 16)) * 23 + i * 17) % 78; return `<circle cx="${x}" cy="${y}" r="${i % 3 ? 0.9 : 1.5}"/>`; }).join('')}</g>`,
  (c) => `<g stroke="${c}" stroke-width="0.6" opacity="0.22">${Array.from({ length: 10 }, (_, i) => `<path d="M${-20 + i * 16} 90L${20 + i * 16} 0"/>`).join('')}</g>`,
  (c) => `<polygon points="60,10 90,27 90,63 60,80 30,63 30,27" fill="none" stroke="${c}" stroke-width="0.8" opacity="0.45"/>`,
  (c) => `<circle cx="60" cy="45" r="34" fill="none" stroke="${c}" stroke-width="0.6" opacity="0.45"/><g stroke="${c}" stroke-width="1.4" opacity="0.6">${Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4 + 0.39; return `<path d="M${60 + 31 * Math.cos(a)} ${45 + 31 * Math.sin(a)}L${60 + 37 * Math.cos(a)} ${45 + 37 * Math.sin(a)}"/>`; }).join('')}</g>`,
  (c) => `<path d="M22 20Q60 2 98 20M22 70Q60 88 98 70" fill="none" stroke="${c}" stroke-width="0.9" opacity="0.5"/>`,
];
/** Acento de una carta: el de su nombre que no repite el glifo principal. */
function acentoDe(nombre, principal) {
  const n = String(nombre || '').toLowerCase().trim();
  if (COMPUESTO[n]) return COMPUESTO[n][1];
  const a = ACENTOS.find(([re, id]) => id !== principal && GLIFO_CRUDO[id] && re.test(n));
  return a ? a[1] : null;
}
function componer(principal, acento, s) {
  const { c1, c2, g } = GLIFO_CRUDO[principal];
  const tono = girarTono(c1, ((s % 7) - 3) * 12);
  const cx = 42 + (s % 5) * 4, cy = 40 + ((s >>> 3) % 4) * 5;
  const motivo = MOTIVOS[(s >>> 5) % MOTIVOS.length](c2, s);
  // El glifo queda centrado; el acento va como insignia dentro de la zona que se ve en cualquier marco
  // (la ventana del arte recorta el dibujo según su forma: arriba y abajo en las anchas, a los lados en las altas)
  const k = acento ? 0.94 : 1; const dx = 0;
  const ac = acento && GLIFO_CRUDO[acento];
  const insignia = ac ? `<g transform="translate(87 59) scale(0.3) translate(-60 -45)"><circle cx="60" cy="45" r="40" fill="#0B0710" fill-opacity="0.88" stroke="${ac.c2}" stroke-width="3.5"/>${ac.g}</g>` : '';
  return `<svg viewBox="0 0 120 90"><defs><radialGradient id="gc" cx="${cx}%" cy="${cy}%" r="62%"><stop offset="0%" stop-color="${tono}" stop-opacity="0.68"/><stop offset="100%" stop-color="#0B0710"/></radialGradient></defs><rect width="120" height="90" fill="url(#gc)"/>${motivo}<g transform="translate(${60 + dx} 45) scale(${k}) translate(-60 -45)">${g}</g>${insignia}</svg>`;
}

// Dibujo automático para una carta según su tipo, arma, daño o nombre
export function vectorArt(card) {
  const id0 = idDibujo(card);
  const nombre = String(card?.name || '').toLowerCase().trim();
  const id = COMPUESTO[nombre]?.[0] || id0;
  // Los dibujos propios de Zazu, los retratos y los emblemas de escuela van tal cual
  if (V11[id] || card?.kind === 'hero' || POR_CARTA[card?.key] || !GLIFO_CRUDO[id]) {
    return unico(V11[id] || GLIFOS[id]?.svg || EMBLEMAS[id] || EMBLEMAS['Conjuración']);
  }
  return unico(componer(id, card.kind === 'weapon' ? null : acentoDe(nombre, id), semilla(card.name || card.key)));
}
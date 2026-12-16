// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\iconosExtra.js
// Biblioteca ampliada de dibujos vectoriales para las cartas (armas, elementos, rasgos, conceptos).
// Cada dibujo es un glifo sobre un fondo con resplandor; no ocupan espacio y se imprimen nítidos.

const fondo = (c1, c2, glifo) => `<svg viewBox="0 0 120 90"><defs><radialGradient id="gx" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="${c1}" stop-opacity="0.65"/><stop offset="100%" stop-color="#0B0710"/></radialGradient></defs><rect width="120" height="90" fill="url(#gx)"/><circle cx="60" cy="45" r="33" fill="none" stroke="${c2}" stroke-width="0.8" stroke-dasharray="2 4" opacity="0.6"/>${glifo}</svg>`;

// Colores de uso común
const METAL = '#e5e7eb', ORO = '#E8C468', MADERA = '#a16207', OSCURO = '#0B0710';

// [id, nombre, grupo, color de resplandor, color del aro, glifo]
const LISTA = [
  // ---------------- Armas
  ['hacha', 'Hacha', 'Armas', '#94a3b8', '#cbd5e1', `<path d="M44 74L74 18" stroke="${MADERA}" stroke-width="4" stroke-linecap="round"/><path d="M66 22c16-2 24 8 22 22-8-6-16-6-24-2z" fill="${METAL}" stroke="${ORO}" stroke-width="1.5"/>`],
  ['granhacha', 'Gran hacha', 'Armas', '#b91c1c', '#fca5a5', `<path d="M60 76V14" stroke="${MADERA}" stroke-width="4" stroke-linecap="round"/><path d="M60 20c-18-6-28 8-26 26 8-6 18-8 26-6zM60 20c18-6 28 8 26 26-8-6-18-8-26-6z" fill="${METAL}" stroke="${ORO}" stroke-width="1.5"/>`],
  ['espada', 'Espada', 'Armas', '#64748b', '#e2e8f0', `<path d="M57 58V20l3-7 3 7v38z" fill="${METAL}" stroke="${ORO}" stroke-width="1.2"/><rect x="47" y="57" width="26" height="4" rx="2" fill="${ORO}"/><path d="M60 61v11" stroke="${MADERA}" stroke-width="4"/><circle cx="60" cy="75" r="3" fill="${ORO}"/>`],
  ['daga', 'Daga', 'Armas', '#475569', '#cbd5e1', `<path d="M57 52V28l3-8 3 8v24z" fill="${METAL}" stroke="${ORO}" stroke-width="1.2"/><rect x="50" y="51" width="20" height="3.5" rx="1.7" fill="${ORO}"/><path d="M60 55v10" stroke="${MADERA}" stroke-width="4"/><circle cx="60" cy="67" r="2.5" fill="${ORO}"/>`],
  ['arco', 'Arco', 'Armas', '#15803d', '#86efac', `<path d="M46 14Q80 45 46 76" fill="none" stroke="${MADERA}" stroke-width="4" stroke-linecap="round"/><path d="M46 14V76" stroke="${METAL}" stroke-width="1"/><path d="M38 45H88" stroke="${METAL}" stroke-width="2"/><path d="M90 45l-8-5v10z" fill="${ORO}"/><path d="M38 45l-4-4M38 45l-4 4" stroke="#f87171" stroke-width="2"/>`],
  ['ballesta', 'Ballesta', 'Armas', '#334155', '#94a3b8', `<path d="M30 50H86" stroke="${MADERA}" stroke-width="6" stroke-linecap="round"/><path d="M72 26Q82 50 72 74" fill="none" stroke="${METAL}" stroke-width="3.5"/><path d="M72 26L58 50 72 74" fill="none" stroke="#cbd5e1" stroke-width="1"/><path d="M52 46H92" stroke="${ORO}" stroke-width="2"/><path d="M94 46l-6-4v8z" fill="${ORO}"/>`],
  ['lanza', 'Lanza', 'Armas', '#0f766e', '#5eead4', `<path d="M30 76L82 20" stroke="${MADERA}" stroke-width="3.5" stroke-linecap="round"/><path d="M80 22l12-10-4 15z" fill="${METAL}" stroke="${ORO}" stroke-width="1.2"/><path d="M76 26l4 4" stroke="#f87171" stroke-width="3"/>`],
  ['jabalina', 'Jabalina', 'Armas', '#0e7490', '#67e8f9', `<path d="M34 64L88 26" stroke="${MADERA}" stroke-width="3" stroke-linecap="round"/><path d="M86 27l9-6-3 10z" fill="${METAL}"/><path d="M22 52h14M18 60h16M26 70h12" stroke="#a5f3fc" stroke-width="2" stroke-linecap="round" opacity=".7"/>`],
  ['martillo', 'Martillo', 'Armas', '#78350f', '#fcd34d', `<path d="M60 78V32" stroke="${MADERA}" stroke-width="4.5" stroke-linecap="round"/><rect x="42" y="16" width="36" height="16" rx="3" fill="${METAL}" stroke="${ORO}" stroke-width="1.5"/><path d="M46 20v8M74 20v8" stroke="#94a3b8" stroke-width="1.5"/>`],
  ['maza', 'Maza', 'Armas', '#57534e', '#d6d3d1', `<path d="M60 78V36" stroke="${MADERA}" stroke-width="4.5" stroke-linecap="round"/><circle cx="60" cy="27" r="11" fill="${METAL}" stroke="${ORO}" stroke-width="1.5"/><path d="M60 12v5M60 37v5M45 27h5M70 27h5M50 17l3 3M70 17l-3 3M50 37l3-3M70 37l-3-3" stroke="${METAL}" stroke-width="2.5" stroke-linecap="round"/>`],
  ['baston', 'Bastón', 'Armas', '#6d28d9', '#c4b5fd', `<path d="M40 78L76 22" stroke="${MADERA}" stroke-width="4" stroke-linecap="round"/><circle cx="78" cy="19" r="7" fill="#a78bfa" stroke="${ORO}" stroke-width="1.5"/><circle cx="78" cy="19" r="2.5" fill="#f5f3ff"/>`],
  ['latigo', 'Látigo', 'Armas', '#7c2d12', '#fdba74', `<path d="M34 72l8-10" stroke="${MADERA}" stroke-width="5" stroke-linecap="round"/><path d="M42 62c14-16 34-4 42-20 6-12-6-22-18-14" fill="none" stroke="#d97706" stroke-width="2.5" stroke-linecap="round"/>`],
  ['puno', 'Puño', 'Armas', '#9a3412', '#fdba74', `<rect x="44" y="30" width="32" height="30" rx="8" fill="#e7b98f" stroke="${ORO}" stroke-width="1.5"/><path d="M52 30v12M60 30v12M68 30v12" stroke="#9a6b4a" stroke-width="1.5"/><path d="M44 46c-6 0-8 8-2 10l6 2" fill="#e7b98f" stroke="#9a6b4a" stroke-width="1.5"/><path d="M50 60v10h20V60" fill="#7c2d12"/>`],
  ['escudo-arma', 'Escudo', 'Armas', '#1e3a8a', '#93c5fd', `<path d="M60 14l26 10v20c0 16-12 26-26 32-14-6-26-16-26-32V24z" fill="#1e40af" stroke="${ORO}" stroke-width="2.5"/><circle cx="60" cy="44" r="7" fill="${ORO}"/><path d="M60 22v44M40 44h40" stroke="#93c5fd" stroke-width="1" opacity=".6"/>`],

  // ---------------- Elementos (tipos de daño)
  ['fuego', 'Fuego', 'Elementos', '#ea580c', '#fdba74', `<path d="M60 12c8 16 22 20 22 36a22 22 0 0 1-44 0c0-10 6-14 10-22 4 6 6 9 10 9 0-9-2-14 2-23z" fill="#f97316" stroke="#fde68a" stroke-width="2"/><path d="M60 42c4 6 8 9 8 14a8 8 0 0 1-16 0c0-5 4-8 8-14z" fill="#fef3c7"/>`],
  ['frio', 'Frío', 'Elementos', '#0284c7', '#bae6fd', `<g stroke="#e0f2fe" stroke-width="3" stroke-linecap="round"><path d="M60 15v60M34 30l52 30M34 60l52-30"/><path d="M60 15l-5 6M60 15l5 6M60 75l-5-6M60 75l5-6M34 30l2 7M34 30l7-1M86 60l-2-7M86 60l-7 1M34 60l7 1M34 60l2-7M86 30l-7-1M86 30l-2 7"/></g><circle cx="60" cy="45" r="5" fill="#7dd3fc"/>`],
  ['rayo', 'Rayo', 'Elementos', '#2563eb', '#bfdbfe', `<path d="M66 10L42 50h14l-8 30 30-42H62l10-28z" fill="#fde047" stroke="#fef9c3" stroke-width="1.5"/>`],
  ['trueno', 'Trueno', 'Elementos', '#4338ca', '#c7d2fe', `<circle cx="60" cy="45" r="7" fill="#e0e7ff"/><g fill="none" stroke="#c7d2fe" stroke-width="3" stroke-linecap="round"><path d="M46 31a20 20 0 0 0 0 28M74 31a20 20 0 0 1 0 28"/><path d="M36 22a32 32 0 0 0 0 46M84 22a32 32 0 0 1 0 46" opacity=".6"/></g>`],
  ['acido', 'Ácido', 'Elementos', '#65a30d', '#d9f99d', `<path d="M60 14C48 34 42 44 42 54a18 18 0 0 0 36 0c0-10-6-20-18-40z" fill="#84cc16" stroke="#ecfccb" stroke-width="2"/><circle cx="54" cy="54" r="4" fill="#ecfccb" opacity=".8"/><circle cx="64" cy="62" r="2.5" fill="#ecfccb" opacity=".8"/><circle cx="84" cy="70" r="3" fill="#a3e635"/><circle cx="36" cy="72" r="2" fill="#a3e635"/>`],
  ['veneno', 'Veneno', 'Elementos', '#16a34a', '#86efac', `<path d="M54 14h12v14l14 26c4 10-2 20-14 20H54c-12 0-18-10-14-20l14-26z" fill="#14532d" stroke="#bbf7d0" stroke-width="2"/><path d="M44 56h32c0 8-4 14-12 14h-8c-8 0-12-6-12-14z" fill="#4ade80"/><circle cx="56" cy="44" r="3" fill="#bbf7d0"/><circle cx="64" cy="44" r="3" fill="#bbf7d0"/><path d="M55 51h10" stroke="#bbf7d0" stroke-width="2"/>`],
  ['necrotico', 'Necrótico', 'Elementos', '#4d7c0f', '#bef264', `<path d="M40 42a20 20 0 1 1 40 0c0 8-4 12-8 14v10H48V56c-4-2-8-6-8-14z" fill="#1a2e05" stroke="#d9f99d" stroke-width="2"/><circle cx="52" cy="42" r="5" fill="#a3e635"/><circle cx="68" cy="42" r="5" fill="#a3e635"/><path d="M56 66v-6M60 66v-6M64 66v-6" stroke="#d9f99d" stroke-width="1.5"/><path d="M58 52l2-4 2 4z" fill="#d9f99d"/>`],
  ['radiante', 'Radiante', 'Elementos', '#ca8a04', '#fef08a', `<circle cx="60" cy="45" r="12" fill="#fef08a" stroke="#fff" stroke-width="1.5"/><g stroke="#fde047" stroke-width="3" stroke-linecap="round"><path d="M60 14v10M60 66v10M29 45h10M81 45h10M38 23l7 7M75 60l7 7M38 67l7-7M75 30l7-7"/></g>`],
  ['psiquico', 'Psíquico', 'Elementos', '#c026d3', '#f5d0fe', `<path d="M60 45m-3 0a3 3 0 1 1 6 0a8 8 0 0 1-14 4a13 13 0 0 1 22-12a18 18 0 0 1-26 22a23 23 0 0 1 34-26" fill="none" stroke="#f0abfc" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="45" r="3" fill="#fdf4ff"/>`],
  ['fuerza', 'Fuerza', 'Elementos', '#7c3aed', '#ddd6fe', `<polygon points="60,12 67,36 92,45 67,54 60,78 53,54 28,45 53,36" fill="rgba(221,214,254,.3)" stroke="#ede9fe" stroke-width="2"/><polygon points="60,30 64,41 75,45 64,49 60,60 56,49 45,45 56,41" fill="#f5f3ff"/>`],

  // ---------------- Rasgos y conceptos
  ['ojo', 'Visión', 'Rasgos', '#1e1b4b', '#a5b4fc', `<path d="M26 45c10-14 22-20 34-20s24 6 34 20c-10 14-22 20-34 20S36 59 26 45z" fill="#0f0a1e" stroke="#c7d2fe" stroke-width="2"/><circle cx="60" cy="45" r="11" fill="#4338ca" stroke="${ORO}" stroke-width="2"/><ellipse cx="60" cy="45" rx="3" ry="9" fill="${OSCURO}"/><path d="M84 18a8 8 0 1 0 6 12 6 6 0 1 1-6-12z" fill="#e0e7ff"/>`],
  ['corazon', 'Corazón', 'Rasgos', '#be123c', '#fda4af', `<path d="M60 72C36 56 30 42 36 32c6-10 18-10 24 0 6-10 18-10 24 0 6 10 0 24-24 40z" fill="#e11d48" stroke="#fecdd3" stroke-width="2"/><path d="M42 46h10l4-8 6 16 4-8h12" fill="none" stroke="#fff1f2" stroke-width="2"/>`],
  ['montana', 'Piedra y temblor', 'Rasgos', '#57534e', '#e7e5e4', `<path d="M24 62L48 26l12 16 10-12 26 32z" fill="#78716c" stroke="#e7e5e4" stroke-width="2"/><path d="M48 26l-6 10 6-2 4 6" fill="none" stroke="#f5f5f4" stroke-width="1.5"/><g fill="none" stroke="${ORO}" stroke-width="2" stroke-linecap="round"><path d="M26 70q6-4 12 0t12 0 12 0 12 0 12 0 12 0"/><path d="M34 78q6-3 12 0t12 0 12 0 12 0" opacity=".6"/></g>`],
  ['furia', 'Furia', 'Rasgos', '#dc2626', '#fca5a5', `<path d="M60 10c6 10 12 12 12 22 6-4 8-10 8-14 8 10 10 20 8 30-2 14-14 24-28 24S34 62 32 48c-2-10 2-18 8-26 0 6 2 10 6 12-2-10 6-18 14-24z" fill="#b91c1c" stroke="#fecaca" stroke-width="2"/><rect x="48" y="38" width="24" height="22" rx="6" fill="#e7b98f" stroke="#7f1d1d" stroke-width="1.5"/><path d="M54 38v8M60 38v8M66 38v8" stroke="#7f1d1d" stroke-width="1.5"/>`],
  ['escudo', 'Defensa', 'Rasgos', '#1d4ed8', '#bfdbfe', `<path d="M60 12l28 11v20c0 18-12 28-28 34-16-6-28-16-28-34V23z" fill="rgba(147,197,253,.2)" stroke="#dbeafe" stroke-width="2.5"/><path d="M60 22l18 7v13c0 12-8 19-18 23-10-4-18-11-18-23V29z" fill="#1e3a8a" stroke="${ORO}" stroke-width="1.5"/>`],
  ['reloj', 'Alerta', 'Rasgos', '#0e7490', '#a5f3fc', `<path d="M44 14h32M44 76h32" stroke="${ORO}" stroke-width="4" stroke-linecap="round"/><path d="M48 16c0 16 24 18 24 29s-24 13-24 29M72 16c0 16-24 18-24 29s24 13 24 29" fill="none" stroke="#cffafe" stroke-width="2"/><path d="M52 70c2-6 14-6 16 0z" fill="#fde047"/><path d="M58 30h4l-2 6z" fill="#fde047"/>`],
  ['alas', 'Alas', 'Rasgos', '#0369a1', '#e0f2fe', `<path d="M58 50C46 30 30 24 18 26c8 4 12 8 14 12-6-2-12 0-14 2 8 2 12 4 16 8-4 0-8 2-10 4 12 0 26 2 34-2zM62 50c12-20 28-26 40-24-8 4-12 8-14 12 6-2 12 0 14 2-8 2-12 4-16 8 4 0 8 2 10 4-12 0-26 2-34-2z" fill="#f0f9ff" stroke="#7dd3fc" stroke-width="1.5"/><circle cx="60" cy="52" r="4" fill="${ORO}"/>`],
  ['botas', 'Velocidad', 'Rasgos', '#0d9488', '#99f6e4', `<path d="M56 24h14v28l14 8c4 2 4 10-2 10H54z" fill="#78350f" stroke="${ORO}" stroke-width="2"/><path d="M20 40h24M16 50h26M24 60h20" stroke="#99f6e4" stroke-width="3" stroke-linecap="round"/>`],
  ['mascara', 'Engaño', 'Rasgos', '#86198f', '#f0abfc', `<path d="M28 34c10-6 22-6 32 0 10-6 22-6 32 0 0 18-10 28-20 28-6 0-10-6-12-10-2 4-6 10-12 10-10 0-20-10-20-28z" fill="#3b0764" stroke="${ORO}" stroke-width="2"/><path d="M38 40c4-3 10-3 14 1M68 41c4-4 10-4 14-1" stroke="#f5d0fe" stroke-width="3" stroke-linecap="round"/>`],
  ['llave', 'Ganzúas', 'Rasgos', '#a16207', '#fde68a', `<circle cx="42" cy="45" r="12" fill="none" stroke="${ORO}" stroke-width="4"/><path d="M54 45h36M80 45v10M88 45v8" stroke="${ORO}" stroke-width="4" stroke-linecap="round"/><circle cx="42" cy="45" r="4" fill="${OSCURO}" stroke="${ORO}"/>`],
  ['libro', 'Saber', 'Rasgos', '#7c4dbe', '#ddd6fe', `<path d="M60 26c-10-6-22-6-32-2v42c10-4 22-4 32 2 10-6 22-6 32-2V24c-10-4-22-4-32 2z" fill="#f5f0e1" stroke="${ORO}" stroke-width="2"/><path d="M60 26v42" stroke="#7c4dbe" stroke-width="2"/><path d="M34 34c6-2 14-2 20 0M34 42c6-2 14-2 20 0M66 34c6-2 14-2 20 0M66 42c6-2 14-2 20 0M66 50c6-2 14-2 20 0" stroke="#a78bfa" stroke-width="1.5"/>`],
  ['musica', 'Música', 'Rasgos', '#be185d', '#fbcfe8', `<path d="M52 66V26l30-8v40" fill="none" stroke="#fce7f3" stroke-width="3"/><path d="M52 34l30-8" stroke="#fce7f3" stroke-width="5"/><ellipse cx="46" cy="66" rx="8" ry="6" fill="${ORO}"/><ellipse cx="76" cy="58" rx="8" ry="6" fill="${ORO}"/>`],
  ['garra', 'Bestia', 'Rasgos', '#854d0e', '#fde68a', `<ellipse cx="60" cy="54" rx="14" ry="12" fill="#a16207" stroke="${ORO}" stroke-width="2"/><ellipse cx="42" cy="36" rx="6" ry="8" fill="#a16207" stroke="${ORO}" stroke-width="2"/><ellipse cx="54" cy="26" rx="6" ry="8" fill="#a16207" stroke="${ORO}" stroke-width="2"/><ellipse cx="66" cy="26" rx="6" ry="8" fill="#a16207" stroke="${ORO}" stroke-width="2"/><ellipse cx="78" cy="36" rx="6" ry="8" fill="#a16207" stroke="${ORO}" stroke-width="2"/>`],
  ['hoja', 'Naturaleza', 'Rasgos', '#15803d', '#bbf7d0', `<path d="M30 70C30 36 54 20 90 20c0 36-18 52-50 52" fill="#16a34a" stroke="#dcfce7" stroke-width="2"/><path d="M30 72L78 30M46 58h14M56 48l2-12M64 42h10" stroke="#dcfce7" stroke-width="1.8" stroke-linecap="round"/>`],
  ['sol', 'Divino', 'Rasgos', '#b45309', '#fde68a', `<circle cx="60" cy="45" r="14" fill="#fbbf24" stroke="#fffbeb" stroke-width="2"/><path d="M60 35v20M50 45h20" stroke="#78350f" stroke-width="3"/><g stroke="#fde68a" stroke-width="2.5" stroke-linecap="round"><path d="M60 12v10M60 68v10M27 45h10M83 45h10M37 22l7 7M76 61l7 7M37 68l7-7M76 29l7-7"/></g>`],
  ['luna', 'Luna y sombra', 'Rasgos', '#312e81', '#c7d2fe', `<path d="M68 16a30 30 0 1 0 14 48A24 24 0 1 1 68 16z" fill="#e0e7ff" stroke="#a5b4fc" stroke-width="2"/><circle cx="86" cy="24" r="2" fill="#fff"/><circle cx="92" cy="40" r="1.5" fill="#fff"/><circle cx="30" cy="20" r="1.5" fill="#fff"/>`],
  ['pocion', 'Curación', 'Rasgos', '#9f1239', '#fecdd3', `<path d="M54 14h12v12c12 6 18 14 18 26a24 24 0 0 1-48 0c0-12 6-20 18-26z" fill="#fff1f2" fill-opacity=".15" stroke="#fecdd3" stroke-width="2"/><path d="M38 52h44a22 22 0 0 1-44 0z" fill="#e11d48"/><path d="M60 44v18M51 53h18" stroke="#fff1f2" stroke-width="3"/><rect x="52" y="10" width="16" height="6" rx="2" fill="${MADERA}"/>`],
  ['calavera', 'Muerte', 'Rasgos', '#3f3f46', '#e4e4e7', `<path d="M40 42a20 20 0 1 1 40 0c0 8-4 12-8 14v10H48V56c-4-2-8-6-8-14z" fill="#f4f4f5" stroke="#71717a" stroke-width="2"/><circle cx="52" cy="42" r="5" fill="${OSCURO}"/><circle cx="68" cy="42" r="5" fill="${OSCURO}"/><path d="M56 66v-6M60 66v-6M64 66v-6" stroke="#71717a" stroke-width="1.5"/><path d="M58 52l2-4 2 4z" fill="${OSCURO}"/>`],
  ['espiral', 'Portal', 'Rasgos', '#6d28d9', '#c4b5fd', `<path d="M60 45m-2 0a2 2 0 1 1 4 0a7 7 0 0 1-12 3a12 12 0 0 1 20-11a17 17 0 0 1-24 21a23 23 0 0 1 32-28a29 29 0 0 1-38 34" fill="none" stroke="#ddd6fe" stroke-width="3" stroke-linecap="round"/>`],
  ['corona', 'Liderazgo', 'Rasgos', '#a16207', '#fde68a', `<path d="M30 62L34 28l14 16 12-22 12 22 14-16 4 34z" fill="${ORO}" stroke="#fffbeb" stroke-width="2"/><rect x="30" y="62" width="60" height="8" rx="2" fill="#b45309"/><circle cx="60" cy="52" r="4" fill="#dc2626"/><circle cx="44" cy="54" r="3" fill="#2563eb"/><circle cx="76" cy="54" r="3" fill="#16a34a"/>`],
  ['cadena', 'Atadura', 'Rasgos', '#52525b', '#d4d4d8', `<g fill="none" stroke="#d4d4d8" stroke-width="5"><rect x="22" y="38" width="26" height="14" rx="7"/><rect x="44" y="38" width="26" height="14" rx="7" stroke="${ORO}"/><rect x="66" y="38" width="26" height="14" rx="7"/></g>`],
  ['antorcha', 'Luz', 'Rasgos', '#c2410c', '#fed7aa', `<path d="M56 42h8l-2 36h-4z" fill="${MADERA}"/><path d="M60 12c6 10 12 12 12 20a12 12 0 0 1-24 0c0-6 4-8 6-14 2 4 4 5 6 5 0-5 0-7 0-11z" fill="#f97316" stroke="#fde68a" stroke-width="1.5"/><rect x="52" y="40" width="16" height="5" rx="2" fill="#57534e"/>`],
  ['monedas', 'Riqueza', 'Rasgos', '#a16207', '#fde68a', `<ellipse cx="50" cy="58" rx="16" ry="6" fill="#b45309"/><ellipse cx="50" cy="54" rx="16" ry="6" fill="${ORO}" stroke="#fffbeb"/><ellipse cx="70" cy="46" rx="16" ry="6" fill="#b45309"/><ellipse cx="70" cy="42" rx="16" ry="6" fill="${ORO}" stroke="#fffbeb"/><ellipse cx="60" cy="30" rx="16" ry="6" fill="#b45309"/><ellipse cx="60" cy="26" rx="16" ry="6" fill="${ORO}" stroke="#fffbeb"/>`],
  ['dado', 'Dado d20', 'Rasgos', '#7c4dbe', '#c4b5fd', `<polygon points="60,12 88,28 88,62 60,78 32,62 32,28" fill="#4B2170" stroke="${ORO}" stroke-width="2"/><polygon points="60,24 78,56 42,56" fill="none" stroke="#c4b5fd" stroke-width="1.5"/><path d="M60 12v12M32 28l10 28M88 28L78 56M60 78l-18-22M60 78l18-22" stroke="#c4b5fd" stroke-width="1"/><text x="60" y="51" font-size="14" text-anchor="middle" fill="${ORO}" font-family="serif" font-weight="bold">20</text>`],
  ['dragon', 'Dracónico', 'Rasgos', '#b91c1c', '#fca5a5', `<path d="M30 60c4-20 18-34 40-34 10 0 18 4 22 10l-10 2 6 6-12 2c-4 10-14 18-28 18z" fill="#7f1d1d" stroke="${ORO}" stroke-width="2"/><circle cx="70" cy="38" r="3.5" fill="#fde047"/><path d="M48 30l-6-12 12 8M60 27l0-13 8 12" fill="#7f1d1d" stroke="${ORO}" stroke-width="1.5"/><path d="M92 48c8 0 10 6 6 10" stroke="#f97316" stroke-width="3" fill="none"/>`],
  ['gigante', 'Gigante', 'Rasgos', '#475569', '#cbd5e1', `<path d="M44 78l2-20-8-14 6-14h32l6 14-8 14 2 20z" fill="#64748b" stroke="#e2e8f0" stroke-width="2"/><circle cx="60" cy="20" r="9" fill="#94a3b8" stroke="#e2e8f0" stroke-width="2"/><path d="M38 44l-12 12M82 44l12 12" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>`],
  ['simbolo', 'Fe', 'Rasgos', '#ca8a04', '#fef3c7', `<circle cx="60" cy="30" r="10" fill="none" stroke="${ORO}" stroke-width="4"/><path d="M60 40v36M46 52h28" stroke="${ORO}" stroke-width="5" stroke-linecap="round"/><g stroke="#fef3c7" stroke-width="1.5" opacity=".7"><path d="M60 12v-4M44 18l-3-3M76 18l3-3"/></g>`],
  ['diana', 'Puntería', 'Rasgos', '#b91c1c', '#fecaca', `<circle cx="60" cy="45" r="26" fill="#fef2f2" stroke="#b91c1c" stroke-width="5"/><circle cx="60" cy="45" r="16" fill="#fef2f2" stroke="#b91c1c" stroke-width="5"/><circle cx="60" cy="45" r="5" fill="#b91c1c"/><path d="M60 45L92 20" stroke="${MADERA}" stroke-width="2.5"/><path d="M92 20l-2 8M92 20l-8 2" stroke="${ORO}" stroke-width="2"/>`],
  ['fortaleza', 'Fortaleza', 'Rasgos', '#44403c', '#d6d3d1', `<path d="M30 76V34h10v8h10v-8h20v8h10v-8h10v42z" fill="#78716c" stroke="#e7e5e4" stroke-width="2"/><path d="M52 76V58a8 8 0 0 1 16 0v18z" fill="${OSCURO}"/><path d="M60 34V16l12 5-12 5" fill="#dc2626" stroke="#fecaca" stroke-width="1"/>`],
  ['estrella', 'Estrellas', 'Rasgos', '#1e3a8a', '#bfdbfe', `<polygon points="60,16 66,36 86,36 70,48 76,68 60,56 44,68 50,48 34,36 54,36" fill="#fef9c3" stroke="${ORO}" stroke-width="1.5"/><g fill="#e0f2fe"><circle cx="26" cy="22" r="2"/><circle cx="94" cy="20" r="2.5"/><circle cx="96" cy="66" r="1.8"/><circle cx="22" cy="64" r="2.2"/></g><path d="M26 22L44 30M94 20L80 30M96 66L76 60" stroke="#93c5fd" stroke-width="1" opacity=".7"/>`],
  ['ola', 'Mar', 'Rasgos', '#0369a1', '#7dd3fc', `<path d="M18 56c10-14 22-14 30-4 4-16 18-24 32-18-8 2-12 8-10 14 6-6 16-6 22 2-12-2-16 8-22 10-10 4-18 0-22-6-8 8-20 8-30 2z" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="2"/><path d="M18 70q8-5 16 0t16 0 16 0 16 0 16 0" fill="none" stroke="#7dd3fc" stroke-width="2.5"/>`],
  ['arbol', 'Árbol', 'Rasgos', '#166534', '#bbf7d0', `<path d="M56 78V54c-6 0-10-4-12-8M64 78V54c6 0 10-4 12-8M60 54V40" stroke="#92400e" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="30" r="16" fill="#16a34a" stroke="#dcfce7" stroke-width="2"/><circle cx="42" cy="40" r="10" fill="#15803d" stroke="#dcfce7" stroke-width="1.5"/><circle cx="78" cy="40" r="10" fill="#15803d" stroke="#dcfce7" stroke-width="1.5"/><path d="M48 78c-6 2-10 2-14 0M72 78c6 2 10 2 14 0" stroke="#92400e" stroke-width="3" fill="none"/>`],
];

export const GLIFOS = Object.fromEntries(LISTA.map(([id, nombre, grupo, c1, c2, g]) => [id, { nombre, grupo, svg: fondo(c1, c2, g) }]));

// Grupos para la galería
export const GRUPOS_EXTRA = ['Armas', 'Elementos', 'Rasgos'].map((grupo) => ({
  grupo, items: LISTA.filter((x) => x[2] === grupo).map(([id, nombre]) => [id, nombre]),
}));

// Arma de la lista → dibujo
export const ARMA_DIBUJO = {
  'hacha-mano': 'hacha', 'hacha-batalla': 'hacha', 'gran-hacha': 'granhacha', alabarda: 'granhacha', guja: 'granhacha',
  'espada-corta': 'espada', 'espada-larga': 'espada', 'gran-espada': 'espada', cimitarra: 'espada', estoque: 'espada',
  daga: 'daga', hoz: 'daga', 'arco-corto': 'arco', 'arco-largo': 'arco',
  'ballesta-mano': 'ballesta', 'ballesta-ligera': 'ballesta', 'ballesta-pesada': 'ballesta', mosquete: 'ballesta', pistola: 'ballesta',
  lanza: 'lanza', pica: 'lanza', tridente: 'lanza', 'lanza-caballeria': 'lanza', jabalina: 'jabalina', dardo: 'jabalina', cerbatana: 'jabalina', honda: 'jabalina',
  'martillo-ligero': 'martillo', 'martillo-guerra': 'martillo', mazo: 'martillo', garrote: 'maza', 'gran-garrote': 'maza',
  maza: 'maza', 'lucero-alba': 'maza', mangual: 'maza', baston: 'baston', latigo: 'latigo',
};

// Palabras en el nombre (o en el texto de un conjuro) → dibujo. Gana la primera que coincida.
export const REGLAS = [
  [/estelar|c[oó]smic|constelaci|estrellas/i, 'estrella'],
  [/mar\b|acu[aá]tic|oce[aá]nic|marea/i, 'ola'],
  [/[aá]rbol|ra[ií]ces/i, 'arbol'],
  [/cr[ií]tico|golpe guiado|conoce a tu enemigo|enemigo predilecto|cazador/i, 'diana'],
  [/vida|sanador|preserv/i, 'pocion'],
  [/alba|resplandor|destello/i, 'radiante'],
  [/majestad|manto|don [eé]pico/i, 'corona'],
  [/duplicidad|doble/i, 'mascara'],
  [/legado demon|infernal/i, 'fuego'],
  [/ps[ií]oni|telequin/i, 'psiquico'],
  [/desviar|baluarte|campo protector/i, 'escudo'],
  [/ca[ií]da lenta/i, 'alas'],
  [/metabolismo|superviviente|subid[oó]n/i, 'corazon'],
  [/abalanzar|atleta|juego de pies/i, 'botas'],
  [/represalia/i, 'furia'],
  [/ind[oó]mit/i, 'fortaleza'],
  [/trance/i, 'luna'],
  [/golpes? bende|guerrero de los dioses|sacerdote de guerra|avatar/i, 'simbolo'],
  [/estilo de combate|marcial|t[aá]ctic|guerra|batalla|combate|v[ií]nculo con el arma|superioridad|heroico/i, 'espada'],
  [/concentraci|golpes potenciados/i, 'puno'],
  [/ingenios|vers[aá]til|h[aá]bil|competencias|aprendiz|secretos|palabras|descubrimient|linaje|druídico|druidico|orden primigenia/i, 'libro'],
  [/sin armas|artes marciales|golpe aturdidor|rafaga|ráfaga/i, 'puno'],
  [/aliento|dracon|dracón|drag[oó]n/i, 'dragon'],
  [/gigante|forma grande|complexi[oó]n/i, 'gigante'],
  [/piedra|s[ií]smic|temblor/i, 'montana'],
  [/furia|frenes[ií]|berserk|rabia|temerario|brutal/i, 'furia'],
  [/visi[oó]n|vista|ojo|percepci|sentidos|ver en/i, 'ojo'],
  [/robustez|aguante|vitalidad|puntos de golpe|implacable|duro/i, 'corazon'],
  [/resilien|veneno|envenen/i, 'veneno'],
  [/defensa|armadura|escudo|protecci|guardi[aá]n|parada|esquiva|evasi/i, 'escudo'],
  [/alerta|iniciativa|instinto|peligro/i, 'reloj'],
  [/vuelo|alas|volar/i, 'alas'],
  [/movimiento|velocidad|agilidad|paso|correr|r[aá]pid|salto|acci[oó]n astuta|zancada/i, 'botas'],
  [/sigilo|astuc|enga[ñn]|m[aá]scara|disfraz|embauc|ilusi/i, 'mascara'],
  [/ladr[oó]n|ganz[uú]a|herramientas|manitas|juego de manos/i, 'llave'],
  [/suerte|afortunad|azar/i, 'dado'],
  [/inspiraci|b[aá]rdic|canci[oó]n|m[uú]sica|interpret/i, 'musica'],
  [/salvaje|bestia|animal|druida|forma|garra|lobo/i, 'garra'],
  [/naturaleza|bosque|planta|hojas|feéric|feeric|hadas/i, 'hoja'],
  [/canalizar|divin|sagrad|bendi|bende|imposici|aura|juramento|fe\b/i, 'simbolo'],
  [/luna|sombra|oscur|noche/i, 'luna'],
  [/cura|sanar|recuperaci|segundo aliento|restaur/i, 'pocion'],
  [/muerte|necr|no muerto|alma/i, 'calavera'],
  [/teletransp|portal|brumos|planar|desplaz/i, 'espiral'],
  [/l[ií]der|mando|presencia|comandante|noble/i, 'corona'],
  [/agarr|atadura|cadena|apresar/i, 'cadena'],
  [/apuntar|punter[ií]a|disparo|tirador|arquer/i, 'diana'],
  [/indomable|campe[oó]n|incansable|ataque extra|oleada/i, 'fortaleza'],
  [/[aá]ngel|vengador/i, 'alas'],
  [/asesin|mortal|emboscad|arter/i, 'daga'],
  [/ilusori|fantasmal|augurio|clarivid/i, 'ojo'],
  [/glamur|seduct/i, 'mascara'],
  [/caos/i, 'espiral'],
  [/elemental/i, 'rayo'],
  [/corcel|cabalgata|compa[ñn]ero|siervo/i, 'garra'],
  [/voto|enemistad|repudiar|ley\b|equilibrio|basti[oó]n|leyenda|centinela/i, 'fortaleza'],
  [/segundo piso|escurridizo|talento fiable|objeto m[aá]gico/i, 'llave'],
  [/m[eé]dico|misericordia|integridad|revelaci/i, 'pocion'],
  [/tierra|santuario natural/i, 'hoja'],
  [/contraencanto/i, 'musica'],
  [/sombr/i, 'luna'],
  [/estudiad|t[eé]cnica|entrenamiento|vagabundo/i, 'espada'],
  [/golpe|mano de/i, 'puno'],
  [/pericia|experto|erudit|conocimiento|jerga|saber|idioma|hechicer|arcan|conjuro|magia/i, 'libro'],
  [/sabio de|rompehechizos|salvaguarda|truco|evocaci|ritual|invocaci|patr[oó]n|sobrenatural|sobrecarga|maleficio/i, 'libro'],
  [/fuego|llama|infernal|ardient|quemad/i, 'fuego'],
  [/fr[ií]o|escarcha|hielo/i, 'frio'],
  [/rayo|rel[aá]mpago|tormenta/i, 'rayo'],
  [/trueno|atronador/i, 'trueno'],
  [/[aá]cido/i, 'acido'],
  [/ps[ií]quic|mente|telep/i, 'psiquico'],
  [/radiante|luz|sol\b/i, 'radiante'],
  [/riqueza|oro|monedas|mercader/i, 'monedas'],
];

// Tipo de daño de un conjuro, leído de su texto
export const DANO_CONJURO = [
  [/fuego/i, 'fuego'], [/fr[ií]o/i, 'frio'], [/rel[aá]mpago|el[eé]ctric|rayo/i, 'rayo'], [/trueno/i, 'trueno'],
  [/[aá]cido/i, 'acido'], [/veneno/i, 'veneno'], [/necr[oó]tic/i, 'necrotico'], [/radiante/i, 'radiante'],
  [/ps[ií]quic/i, 'psiquico'], [/de fuerza|da[ñn]o de fuerza/i, 'fuerza'], [/cura|recupera.*PG|puntos de golpe/i, 'pocion'],
];

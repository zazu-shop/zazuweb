// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\dndEfectos.js
// Efectos que suman a los cálculos: los traen los rasgos de la clase propia (al llegar a su nivel) y las cartas
// personalizadas (siempre). Cada efecto es un objeto pequeño { t: tipo, ...datos } elegido de un menú fijo.
import { SKILLS, SPELLS } from './dndData';

export const ABS = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
export const DANOS = ['ácido', 'contundente', 'cortante', 'perforante', 'frío', 'fuego', 'fuerza', 'necrótico', 'psíquico', 'radiante', 'relámpago', 'trueno', 'veneno'];
export const SENTIDOS = ['Visión en la oscuridad', 'Vista ciega', 'Sentido de temblores', 'Visión verdadera'];
export const ARMADURAS_EF = [['Ligera', 'armadura ligera'], ['Media', 'armadura media'], ['Pesada', 'armadura pesada'], ['escudo', 'escudos']];

// Menú de efectos (en el orden en que se muestra)
export const TIPOS_EFECTO = [
  { t: 'car', nombre: 'Sube una característica', base: { ab: 'INT', n: 1, max: 20 } },
  { t: 'ca', nombre: 'Suma a la CA', base: { n: 1, cuando: 'siempre' } },
  { t: 'vel', nombre: 'Suma a la velocidad', base: { n: 5 } },
  { t: 'init', nombre: 'Suma a la iniciativa', base: { n: 0, prof: true } },
  { t: 'pg', nombre: 'PG extra', base: { n: 1, porNivel: true } },
  { t: 'salv', nombre: 'Competencia en una salvación', base: { ab: 'SAB' } },
  { t: 'hab', nombre: 'Competencia en una habilidad', base: { skill: 'Arcanos' } },
  { t: 'pericia', nombre: 'Pericia en una habilidad', base: { skill: 'Arcanos' } },
  { t: 'armadura', nombre: 'Competencia con armadura', base: { a: 'Media' } },
  { t: 'armas', nombre: 'Competencia con armas marciales', base: {} },
  { t: 'herr', nombre: 'Competencia con herramientas', base: { texto: '' } },
  { t: 'idioma', nombre: 'Idioma', base: { texto: '' } },
  { t: 'resist', nombre: 'Resistencia a un daño', base: { texto: 'fuego' } },
  { t: 'sentido', nombre: 'Sentido', base: { texto: 'Visión en la oscuridad', n: 60 } },
  { t: 'conjuro', nombre: 'Conjuro', base: { spell: '', modo: 'siempre' } },
  { t: 'cupo', nombre: 'Más trucos o preparados', base: { trucos: 1, preparados: 0 } },
];
export const nuevoEfecto = (t) => ({ t, ...(TIPOS_EFECTO.find((x) => x.t === t)?.base || {}) });

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Math.trunc(Number(v)) : d);
const signo = (n) => (n >= 0 ? `+${n}` : `${n}`);
const nombreConjuro = (id) => SPELLS.find((s) => s.id === id)?.name || id || '(sin elegir)';

// El efecto en palabras: «+1 CA sin armadura», «Pericia en Arcanos», «Visión en la oscuridad 60 p»
export function textoEfecto(e) {
  switch (e?.t) {
    case 'car': return `${signo(num(e.n, 1))} ${e.ab}${num(e.max, 20) !== 20 ? ` (máx. ${num(e.max, 20)})` : ''}`;
    case 'ca': return `${signo(num(e.n, 1))} CA${e.cuando === 'armadura' ? ' con armadura' : e.cuando === 'sinArmadura' ? ' sin armadura' : ''}`;
    case 'vel': return `${signo(num(e.n))} pies de velocidad`;
    case 'init': return `Iniciativa${num(e.n) ? ` ${signo(num(e.n))}` : ''}${e.prof ? ' + competencia' : ''}`;
    case 'pg': return `${signo(num(e.n, 1))} PG${e.porNivel ? ' por nivel' : ''}`;
    case 'salv': return `Competencia en salvación de ${e.ab}`;
    case 'hab': return `Competencia en ${e.skill}`;
    case 'pericia': return `Pericia en ${e.skill}`;
    case 'armadura': return `Competencia con ${ARMADURAS_EF.find((x) => x[0] === e.a)?.[1] || e.a}`;
    case 'armas': return 'Competencia con armas marciales';
    case 'herr': return `Herramientas: ${e.texto || '—'}`;
    case 'idioma': return `Idioma: ${e.texto || '—'}`;
    case 'resist': return `Resistencia a ${e.texto}`;
    case 'sentido': return `${e.texto} ${num(e.n)} p`;
    case 'conjuro': return `${nombreConjuro(e.spell)} ${e.modo === 'gratis' ? '(1 vez gratis por descanso largo)' : '(siempre preparado)'}`;
    case 'cupo': return [num(e.trucos) ? `${signo(num(e.trucos))} trucos` : '', num(e.preparados) ? `${signo(num(e.preparados))} preparados` : ''].filter(Boolean).join(', ') || 'Sin cambio';
    default: return '';
  }
}

// Efectos que valen ahora: { e, label, nivel } · nivel = cuánto vale «por nivel» para ese efecto
// lvl = nivel en la clase inicial (para la subclase escrita a mano)
export function efectosActivos(ch, nvPropia, lvlTotal, lvl = lvlTotal) {
  const out = [];
  const rasgosDe = (lista, nivelActual, nombre) => (lista || []).forEach((r) => {
    if (nivelActual < (Number(r.level) || 1)) return;
    (r.efectos || []).forEach((e) => out.push({ e, label: `${r.name} (${nombre}${Number(r.level) > 1 ? ` ${r.level}` : ''})`, nivel: nivelActual }));
  });
  if (ch.speciesId === 'propia' && ch.especiePropia) rasgosDe(ch.especiePropia.rasgos, lvlTotal, ch.especiePropia.name || 'Especie propia');
  if (ch.useCustomSubclass && lvl >= 3 && ch.customSubclass) rasgosDe(ch.customSubclass.rasgos, lvl, ch.customSubclass.name || 'Subclase');
  const cp = ch.clasePropia;
  if (cp && nvPropia > 0) {
    (cp.rasgos || []).forEach((r) => {
      if (nvPropia < (Number(r.level) || 1)) return;
      (r.efectos || []).forEach((e) => out.push({ e, label: `${r.name} (${cp.name || 'Clase propia'} ${r.level})`, nivel: nvPropia }));
    });
  }
  (ch.customCards || []).forEach((c) => (c.efectos || []).forEach((e) => out.push({ e, label: c.name || 'Carta personalizada', nivel: lvlTotal })));
  return out.filter((x) => x.e && TIPOS_EFECTO.some((t) => t.t === x.e.t));
}

// Ayudas para el motor de cálculo
export const deTipo = (lista, t) => lista.filter((x) => x.e.t === t);
export const sumaDe = (lista, t, filtro = () => true) => deTipo(lista, t).filter(filtro).reduce((s, x) => s + num(x.e.n), 0);
export const esHabilidad = (s) => SKILLS.some((x) => x[0] === s);
export { num as numEfecto };
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\escalaConjuros.js
// Lanzar un conjuro con un espacio de nivel superior (PHB 2024): lo que sube por cada nivel por encima del suyo.
//   d: '1d6'     dados que se suman por cada nivel (al término con el mismo dado, o aparte)
//   fijo: 5      número fijo por nivel (Falsa Vida)
//   veces: 1     un dardo o rayo más por nivel (Proyectil Mágico, Rayo Abrasador)
//   cada: 2      solo sube cada 2 niveles (Mortaja Espiritual)
//   todas: true  sube cada tipo de daño (Golpe Flamígero: fuego y radiante)
//   tramos       el dado pasa a otro desde cierto nivel (Arma Elemental: 2d4 desde el 5, 3d4 desde el 7)
// Revisado con el SRD 5.2 y el Manual del Jugador 2024 (los que no están aquí no suben su tirada).
// Los conjuros que no están aquí se leen de su texto («+1d10 por nivel superior»); si tampoco lo dice, no sube.

export const ESCALA = {
  // Nivel 1
  'brazos-hadar': { d: '1d6' },
  'cuchillo-hielo': { d: '1d6' },
  'curar-heridas': { d: '2d8' },
  'descarga-caotica': { d: '1d6' },
  'falsa-vida': { fijo: 5 },
  'golpe-abrasador': { d: '1d6' },
  'golpe-atronador': { d: '1d6' },
  'golpe-colerico': { d: '1d6' },
  'golpe-tambaleante': { d: '1d6' },
  'golpe-divino': { d: '1d8' },
  'granizo-espinas': { d: '1d10' },
  'infligir-heridas': { d: '1d10' },
  'manos-ardientes': { d: '1d6' },
  'ola-atronadora': { d: '1d8' },
  'orbe-cromatico': { d: '1d8' },
  'palabra-curativa': { d: '2d4' },
  'proyectil-magico': { veces: 1, que: 'dardo' },
  'rayo-enfermizo': { d: '1d8' },
  'rayo-guia': { d: '1d6' },
  'represalia-infernal': { d: '1d10' },
  'saeta-bruja': { d: '1d12' },
  'susurros-disonantes': { d: '1d6' },
  // Nivel 2
  'aliento-dragon': { d: '1d6' },
  'arma-espiritual': { d: '1d8' },
  'calentar-metal': { d: '1d8' },
  'esfera-llameante': { d: '1d6' },
  'flecha-acida': { d: '1d4' },
  'golpe-brillante': { d: '1d6' },
  'hoja-llameante': { d: '1d6' },
  'nube-dagas': { d: '2d4' },
  'plegaria-curacion': { d: '1d8' },
  'punzada-mental': { d: '1d8' },
  'quebrar': { d: '1d8' },
  'rayo-abrasador': { veces: 1, que: 'rayo' },
  'rayo-luna': { d: '1d10' },
  // Nivel 3
  'bola-fuego': { d: '1d6' },
  'conjurar-andanada': { d: '1d8' },
  'conjurar-animales': { d: '1d10' },
  'espiritus-guardianes': { d: '1d8' },
  'flecha-relampago': { d: '1d8' },
  'golpe-cegador': { d: '1d8' },
  'llamar-relampago': { d: '1d10' },
  'mortaja-espiritual': { d: '1d8', cada: 2 },
  'palabra-curativa-masa': { d: '1d4' },
  'relampago': { d: '1d6' },
  'hambre-hadar': { d: '1d6' },
  'glifo-guarda': { d: '1d8' },
  'arma-elemental': { tramos: [[5, '2d4'], [7, '3d4']] },
  'toque-vampirico': { d: '1d6' },
  // Nivel 4
  'asesino-fantasmal': { d: '1d10' },
  'conjurar-elementales-menores': { d: '1d8' },
  'conjurar-seres-bosque': { d: '1d8' },
  'esfera-vitriolica': { d: '2d4' },
  'marchitar': { d: '1d8' },
  'muro-fuego': { d: '1d8' },
  'tormenta-hielo': { d: '1d10' },
  // Nivel 5
  'cono-frio': { d: '1d8' },
  'conjurar-elemental': { d: '1d8' },
  'golpe-flamigero': { d: '1d6', todas: true },
  'curar-heridas-masa': { d: '1d8' },
  'mano-bigby': { d: '2d8' },
  'nube-mortal': { d: '1d8' },
  'plaga-insectos': { d: '1d10' },
  // Nivel 6 y 7
  'circulo-muerte': { d: '2d8' },
  'conjurar-feerico': { d: '1d12' },
  'muro-hielo': { d: '2d6' },
  'curar': { fijo: 10 },
  'conjurar-celestial': { d: '1d12' },
  'desintegrar': { d: '3d6' },
  'esfera-congelante': { d: '1d6' },
  'muro-espinas': { d: '1d8' },
  'bola-fuego-retardada': { d: '1d6' },
};

const RE_TEXTO = /\+\s*(\d+d\d+|\d+)\s*(?:PG\s*)?(?:temporales\s*)?por (?:cada )?nivel(?: de espacio)? superior/i;
// Conjuros de los libros del club: «Nivel superior: +1d8 a ambos daños por nivel por encima de 2.»
const RE_CLUB = /nivel superior:?\s*([^.]*?por nivel por encima de \d+)/i;

/** Qué sube por nivel: de la tabla o del texto del conjuro. null si no sube. */
export function escalaDe(spellId, desc = '') {
  if (ESCALA[spellId]) return ESCALA[spellId];
  const texto = String(desc).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const m = RE_TEXTO.exec(texto);
  if (m) return /d/.test(m[1]) ? { d: m[1] } : { fijo: Number(m[1]) };
  const c = RE_CLUB.exec(texto);
  if (!c) return null;
  const dado = /\+\s*(\d+d\d+)/.exec(c[1]);
  if (dado) return { d: dado[1], ...(/ambos|al daño y a|y a la curaci/i.test(c[1]) ? { todas: true } : {}) };
  // «+1 esfera / escama / esquirla por nivel»: un proyectil más (si la tirada se repite)
  const una = /\+\s*(\d+)\s+(esfera|escama|esquirla|dardo|rayo|proyectil)/i.exec(c[1]);
  if (una) return { veces: Number(una[1]), que: una[2].toLowerCase() };
  return null;
}

// «8d6» + 2×1d6 → «10d6» · «1d10+2d6» + 1d6 → «1d10+3d6» · «+2d8» + 1d8 → «+3d8» · sin ese dado → se agrega aparte
export function sumarDados(dmg, add, n) {
  const m = /^(\d+)d(\d+)$/.exec(add || '');
  if (!m || !n) return dmg;
  const extra = Number(m[1]) * n; const caras = m[2];
  const re = new RegExp(`(\\d+)d${caras}(?!\\d)`);
  const s = String(dmg || '');
  if (re.test(s)) return s.replace(re, (_x, a) => `${Number(a) + extra}d${caras}`);
  return s ? `${s}+${extra}d${caras}` : `${extra}d${caras}`;
}
const sumarFijo = (dmg, n) => {
  const s = String(dmg || '');
  const m = /^(.*?)([+-]\d+)$/.exec(s);
  const total = (m ? Number(m[2]) : 0) + n;
  return `${m ? m[1] : s}${total >= 0 ? `+${total}` : total}`;
};

/**
 * La tirada de un conjuro lanzado con un espacio mayor. r: la tirada del mazo · card: su carta · nivel: el del espacio.
 * Devuelve la misma tirada si no sube o si se lanza a su nivel.
 */
export function escalarTirada(r, card, nivel) {
  const base = Number(card?.spellLevel) || 0;
  const n0 = Math.max(0, (Number(nivel) || 0) - base);
  if (!r || !card || card.kind !== 'spell' || !base || !n0) return r;
  const e = escalaDe(card.spellId, card.desc);
  if (!e) return r.name && !/\(Nv \d+\)$/.test(r.name) ? { ...r, name: `${r.name} (Nv ${nivel})` } : r;
  const n = e.cada ? Math.floor(n0 / e.cada) : n0;
  const out = { ...r, name: `${String(r.name || '').replace(/ \(Nv \d+\)$/, '')} (Nv ${nivel})` };
  if (!n) return out;
  if (e.tramos) {
    const t = [...e.tramos].reverse().find(([desde]) => Number(nivel) >= desde);
    if (t) out.dmg = String(r.dmg || '').replace(/\d+d4(?!\d)/, t[1]);
    return out;
  }
  if (e.veces) out.veces = (Number(r.veces) || 1) + e.veces * n;
  if (e.fijo) out.dmg = sumarFijo(r.dmg, e.fijo * n);
  if (e.d) {
    if (Array.isArray(r.partes) && r.partes.length) {
      const caras = e.d.split('d')[1];
      let hecho = false;
      out.partes = r.partes.map((p) => {
        if ((hecho && !e.todas) || !new RegExp(`d${caras}(?!\\d)`).test(p.dmg)) return p;
        hecho = true; return { ...p, dmg: sumarDados(p.dmg, e.d, n) };
      });
      if (!hecho) out.partes = [{ ...r.partes[0], dmg: sumarDados(r.partes[0].dmg, e.d, n) }, ...r.partes.slice(1)];
      out.dmg = out.partes.map((p) => p.dmg).join('+');
    } else out.dmg = sumarDados(r.dmg, e.d, n);
  }
  return out;
}
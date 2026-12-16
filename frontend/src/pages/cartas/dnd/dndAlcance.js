// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\dndAlcance.js
// Reverso de las cartas: lee el alcance y el área de una carta y los dibuja en cuadrícula.
// 1 casilla = 5 pies (regla estándar; en la mesa: 30 pies = 6 casillas).

export const PIES_CASILLA = 5;
const cas = (pies) => Math.round(pies / PIES_CASILLA);
const plano = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

// ---------------------------------------------------------------------------
// Lectura del alcance y el área
// ---------------------------------------------------------------------------
// Devuelve { alcance, largo, area } o null si la carta no usa distancias
//   alcance: { tipo: 'distancia'|'toque'|'personal'|'cuerpo'|'texto', pies, casillas, texto }
//   largo:   alcance largo de armas a distancia (con Desventaja)
//   area:    { forma: 'cono'|'linea'|'cubo'|'esfera'|'cilindro'|'cuadrado'|'aura', pies, casillas, ancho }
export function alcanceDe(card) {
  const texto = plano(card.desc);
  const r = String(card.rango || '').trim();
  let alcance = null;
  let largo = null;
  let area = null;

  // ---- Armas: cuerpo a cuerpo (5 o 10 pies con Alcance) y a distancia normal/largo
  if (card.kind === 'weapon') {
    const props = String(card.rango || '');
    const dist = props.match(/(\d+)\s*\/\s*(\d+)/);
    const reach = /alcance/i.test(props) ? 10 : 5;
    if (!card.aDistancia) alcance = { tipo: 'cuerpo', pies: reach, casillas: cas(reach), texto: `${reach} pies` };
    if (dist) {
      const corto = Number(dist[1]);
      const lejos = Number(dist[2]);
      if (card.aDistancia) {
        alcance = { tipo: 'distancia', pies: corto, casillas: cas(corto), texto: `${corto} pies` };
        largo = { pies: lejos, casillas: cas(lejos) };
      } else {
        // Arrojadiza (daga, jabalina, hacha de mano): también se lanza
        return { alcance, largo: null, area: null, lanzada: { corto: cas(corto), lejos: cas(lejos), pies: `${corto}/${lejos}` } };
      }
    }
    return alcance ? { alcance, largo, area: null } : null;
  }

  // ---- Alcance de conjuros (campo r) o de rasgos (texto)
  const formaEnR = r.match(/^(Cono|L[ií]nea|Cubo|Aura|Esfera|Emanaci[oó]n)\s+(\d+)\s*pies/i);
  if (formaEnR) {
    // Áreas que salen de ti: "Cono 15 pies", "Línea 60 pies", "Aura 30 pies"
    alcance = { tipo: 'personal', pies: 0, casillas: 0, texto: 'Desde ti' };
  } else if (/^toque/i.test(r)) {
    alcance = { tipo: 'toque', pies: 5, casillas: 1, texto: 'Toque' };
  } else if (/^personal/i.test(r)) {
    alcance = { tipo: 'personal', pies: 0, casillas: 0, texto: 'Personal' };
  } else if (/(\d+)\s*pies/i.test(r)) {
    const pies = Number(r.match(/(\d+)\s*pies/i)[1]);
    alcance = { tipo: 'distancia', pies, casillas: cas(pies), texto: `${pies} pies` };
  } else if (r) {
    alcance = { tipo: 'texto', pies: 0, casillas: 0, texto: r }; // 1 milla, Vista, Ilimitado…
  }

  // ---- Área: primero lo que dice el alcance, luego el texto de la carta
  const buscar = (re) => (r.match(re) || texto.match(re));
  let m;
  if ((m = r.match(/^Cono\s+(\d+)/i) || texto.match(/cono de (\d+) pies/i))) area = { forma: 'cono', pies: +m[1] };
  else if ((m = r.match(/^L[ií]nea\s+(\d+)/i) || texto.match(/l[ií]nea de (\d+) pies/i))) area = { forma: 'linea', pies: +m[1], ancho: /relámpago|relampago/i.test(card.name) ? 5 : 5 };
  else if ((m = r.match(/^Cubo\s+(\d+)/i) || texto.match(/cubo de (\d+) pies/i))) area = { forma: 'cubo', pies: +m[1] };
  else if ((m = r.match(/^Aura\s+(\d+)/i) || texto.match(/aura de (\d+) pies/i))) area = { forma: 'aura', pies: +m[1] };
  else if ((m = buscar(/esferas? de (\d+) pies/i))) area = { forma: 'esfera', pies: +m[1] };
  else if ((m = buscar(/cilindro de (\d+) pies/i))) area = { forma: 'cilindro', pies: +m[1] };
  else if ((m = buscar(/radio de (\d+) pies/i))) area = { forma: 'esfera', pies: +m[1] };
  else if ((m = buscar(/cuadrado de (\d+) pies/i))) area = { forma: 'cuadrado', pies: +m[1] };
  else if (alcance?.tipo === 'personal' && (m = texto.match(/(?:criaturas?|enemigos|aliados)[^.]{0,40}? a (\d+) pies/i))) area = { forma: 'aura', pies: +m[1] };
  if (area) area.casillas = cas(area.pies);

  // ---- Rasgos sin campo de alcance: "a 60 pies", "hasta 30 pies"
  if (!alcance && !area) {
    m = texto.match(/(?:a|hasta|de) (\d+) pies/i);
    if (!m) return null;
    const pies = Number(m[1]);
    alcance = { tipo: 'distancia', pies, casillas: cas(pies), texto: `${pies} pies`, rasgo: true };
  }
  if (!alcance) alcance = { tipo: 'personal', pies: 0, casillas: 0, texto: 'Desde ti' };
  // "Personal" sin área: si el texto da una distancia (Paso Brumoso: "hasta 30 pies"), esa es la que se mide
  if (alcance.tipo === 'personal' && !area) {
    m = texto.match(/(?:hasta|a) (\d+) pies/i);
    if (!m) return null;
    const pies = Number(m[1]);
    alcance = { tipo: 'distancia', pies, casillas: cas(pies), texto: `${pies} pies`, rasgo: true };
  }
  return { alcance, largo, area };
}

// ---------------------------------------------------------------------------
// Dibujo en cuadrícula (SVG)
// ---------------------------------------------------------------------------
const COLOR = { area: 'rgba(232, 196, 104, .55)', borde: '#E8C468', yo: '#7c4dbe', linea: 'rgba(236, 227, 206, .22)', fondo: '#120c1a', alc: 'rgba(124, 77, 190, .45)' };

// celdas: lista [col, fila] marcadas; ancho×alto de la cuadrícula; yo: [col, fila] del lanzador
function rejilla(ancho, alto, celdas, yo, extra = '') {
  const lado = Math.max(ancho, alto);
  const t = Math.max(3, Math.min(14, Math.floor(150 / lado))); // tamaño de casilla en px
  const W = ancho * t;
  const H = alto * t;
  const marcas = new Set(celdas.map(([x, y]) => `${x},${y}`));
  let s = `<svg viewBox="-1 -1 ${W + 2} ${H + 2}" width="100%" style="max-height:100%" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="${W}" height="${H}" fill="${COLOR.fondo}"/>`;
  for (let y = 0; y < alto; y++) for (let x = 0; x < ancho; x++) {
    if (marcas.has(`${x},${y}`)) s += `<rect x="${x * t}" y="${y * t}" width="${t}" height="${t}" fill="${COLOR.area}"/>`;
  }
  if (t >= 5) {
    for (let x = 0; x <= ancho; x++) s += `<line x1="${x * t}" y1="0" x2="${x * t}" y2="${H}" stroke="${COLOR.linea}" stroke-width="0.6"/>`;
    for (let y = 0; y <= alto; y++) s += `<line x1="0" y1="${y * t}" x2="${W}" y2="${y * t}" stroke="${COLOR.linea}" stroke-width="0.6"/>`;
  }
  if (yo) s += `<circle cx="${yo[0] * t + t / 2}" cy="${yo[1] * t + t / 2}" r="${t * 0.38}" fill="${COLOR.yo}" stroke="#fff" stroke-width="${Math.max(0.8, t / 10)}"/>`;
  return s + extra + '</svg>';
}

// Casillas a una distancia (contando diagonales como 5 pies, regla 2024)
function alrededor(r) {
  const n = 2 * r + 1;
  const celdas = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!(x === r && y === r)) celdas.push([x, y]);
  return { n, celdas, yo: [r, r] };
}

export function dibujoArea(area) {
  const n = area.casillas;
  if (!n) return '';
  if (area.forma === 'cubo' || area.forma === 'cuadrado') {
    const celdas = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) celdas.push([x + 1, y + 1]);
    return rejilla(n + 2, n + 2, celdas, null);
  }
  if (area.forma === 'linea') {
    const ancho = Math.max(1, Math.round((area.ancho || 5) / PIES_CASILLA));
    const celdas = [];
    for (let y = 0; y < ancho; y++) for (let x = 0; x < n; x++) celdas.push([x + 1, y + 1]);
    return rejilla(n + 1, ancho + 2, celdas, [0, 1]);
  }
  if (area.forma === 'cono') {
    // Cono 2024: tan ancho al final como largo. Sale del borde de tu casilla.
    const filas = n % 2 ? n : n + 1;
    const medio = (filas - 1) / 2;
    const celdas = [];
    for (let x = 0; x < n; x++) for (let y = 0; y < filas; y++) {
      const cx = x + 0.5;
      const cy = y + 0.5 - (medio + 0.5);
      if (Math.abs(cy) <= cx / 2 + 0.01) celdas.push([x + 1, y]);
    }
    return rejilla(n + 1, filas, celdas, [0, medio]);
  }
  if (area.forma === 'aura') {
    const { n: lado, celdas, yo } = alrededor(n);
    return rejilla(lado, lado, celdas, yo);
  }
  // Esfera / cilindro: centro en una esquina de casillas; cuenta la casilla si su centro cae dentro
  const lado = 2 * n;
  const celdas = [];
  for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) {
    const dx = x + 0.5 - n;
    const dy = y + 0.5 - n;
    if (Math.hypot(dx, dy) <= n) celdas.push([x, y]);
  }
  const t = Math.max(3, Math.min(14, Math.floor(150 / lado)));
  const punto = `<circle cx="${n * t}" cy="${n * t}" r="${Math.max(1.5, t * 0.25)}" fill="#fff"/>`;
  return rejilla(lado, lado, celdas, null, punto);
}

export function dibujoAlcance(alcance) {
  // Toque y cuerpo a cuerpo: las casillas que alcanzas a tu alrededor
  if ((alcance.tipo === 'toque' || alcance.tipo === 'cuerpo') && alcance.casillas <= 3) {
    const { n, celdas, yo } = alrededor(alcance.casillas);
    return rejilla(n, n, celdas, yo);
  }
  // A distancia: una fila desde ti hasta el objetivo (si cabe), con la marca de la distancia
  const c = alcance.casillas;
  if (!c) return '';
  const mostrar = Math.min(c, 24);
  const celdas = [];
  for (let x = 1; x <= mostrar; x++) celdas.push([x, 0]);
  const t = Math.max(3, Math.min(14, Math.floor(150 / (mostrar + 1))));
  const corte = c > mostrar ? `<text x="${(mostrar + 1) * t - 2}" y="${t * 0.8}" font-size="${t * 0.8}" text-anchor="end" fill="#fff">…</text>` : '';
  return rejilla(mostrar + 1, 1, celdas.map(([x]) => [x, 0]), [0, 0], corte);
}

const NOMBRE_FORMA = { cono: 'Cono', linea: 'Línea', cubo: 'Cubo', esfera: 'Esfera (radio)', cilindro: 'Cilindro (radio)', cuadrado: 'Cuadrado', aura: 'A tu alrededor' };

// Textos del reverso, listos para mostrar
export function textosReverso(info) {
  const { alcance, largo, area } = info;
  const lineas = [];
  if (alcance) {
    if (alcance.tipo === 'distancia') lineas.push({ k: alcance.rasgo ? 'Distancia' : 'Alcance', v: `${alcance.casillas} casillas`, s: `${alcance.pies} pies` });
    else if (alcance.tipo === 'cuerpo') lineas.push({ k: 'Cuerpo a cuerpo', v: alcance.casillas === 1 ? 'casillas vecinas' : `${alcance.casillas} casillas`, s: `${alcance.pies} pies` });
    else if (alcance.tipo === 'toque') lineas.push({ k: 'Alcance', v: 'Toque', s: 'casilla vecina' });
    else if (alcance.tipo === 'texto') lineas.push({ k: 'Alcance', v: alcance.texto, s: '' });
    else lineas.push({ k: 'Origen', v: 'Desde ti', s: '' });
  }
  if (info.lanzada) lineas.push({ k: 'Lanzada', v: `${info.lanzada.corto} / ${info.lanzada.lejos} casillas`, s: `${info.lanzada.pies} pies · lo lejano con Desventaja` });
  if (largo) lineas.push({ k: 'Largo alcance', v: `${largo.casillas} casillas`, s: `${largo.pies} pies · con Desventaja` });
  if (area) {
    const n = area.casillas;
    const tam = area.forma === 'cono' ? `${n} de largo y ${n} de ancho al final`
      : area.forma === 'linea' ? `${n} de largo × ${Math.max(1, Math.round((area.ancho || 5) / PIES_CASILLA))} de ancho`
        : area.forma === 'cubo' || area.forma === 'cuadrado' ? `${n} × ${n} casillas`
          : area.forma === 'aura' ? `${n} casilla${n === 1 ? '' : 's'} en todas direcciones`
            : `${n} casillas de radio (${2 * n} de lado a lado)`;
    lineas.push({ k: NOMBRE_FORMA[area.forma] || 'Área', v: tam, s: `${area.pies} pies` });
  }
  return lineas;
}
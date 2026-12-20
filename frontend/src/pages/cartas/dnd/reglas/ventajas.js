// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\ventajas.js
// Ventaja en salvaciones que dan las cartas del personaje (modo mazo, ficha y resumen).
import { NOMBRE_CAR } from '../datos/caracteristicas';

// Ventajas en tiradas de salvación que te dan tus propias cartas (especie, clase, subclase, dotes, libros…).
// Lee el texto de cada carta, así sirve también para las del club. Devuelve, por característica, las que
// aplican siempre (auto) y las que dependen de algo (cond: contra una condición, en Furia, para Concentración…),
// y aparte las que no nombran característica (general: contra Asustado, salvaciones de muerte…).
const AB_SALV = [['FUE', /\b(fuerza|fue)\b/], ['DES', /\b(destreza|des)\b/], ['CON', /\b(constituci[oó]n|con)\b/], ['INT', /\b(inteligencia|int)\b/], ['SAB', /\b(sabidur[ií]a|sab)\b/], ['CAR', /\b(carisma|car)\b/]];
export function ventajasEnSalvaciones(cards) {
  const porCar = Object.fromEntries(AB_SALV.map(([a]) => [a, { auto: [], cond: [] }]));
  const general = [];
  (cards || []).filter((c) => !c.hidden && !['spell', 'weapon', 'hero'].includes(c.kind)).forEach((c) => {
    const texto = String(c.desc || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
    texto.split(/(?<=[.;])\s+/).forEach((frase) => {
      const f = frase.toLowerCase();
      // «Ventaja» propia en salvaciones (no «Desventaja», ni la que das a otras criaturas)
      if (!/(^|[^a-zñ])ventaja/.test(f) || !/salvaci/.test(f)) return;
      const iV = f.search(/(^|[^a-zñ])ventaja/);
      if (/criaturas?|objetivo|enemigos|aliados|montura/.test(f.slice(0, iV + 1)) || /(^|[^a-zñ])ventaja (en (ataques|pruebas de carisma)|contra criaturas)/.test(f) && !/salvaci/.test(f.slice(iV, iV + 40))) return;
      const tramo = f.slice(iV, iV + 140);
      const abs = AB_SALV.filter(([, re]) => re.test(tramo.split(/[.;]/)[0])).map(([a]) => a);
      // Rasgos que se activan (Furia…) solo valen mientras están activos
      const activa = c.cost && !/^pasiva$/i.test(c.cost) ? `con ${c.name} activa` : '';
      const m = tramo.match(/(para (?:evitar|mantener)[^,;.]*|contra [^,;.]*?(?= y |[,;.]|$)|mientras [^,;.]*|durante [^,;.]*|de muerte)/);
      const cuando = m ? m[1].replace(/^de muerte$/, 'en las de muerte') : activa;
      const ya = (l) => l.some((x) => x.fuente === c.name && x.cuando === cuando);
      if (!abs.length) { if (cuando && !ya(general)) general.push({ fuente: c.name, cuando }); return; }
      abs.forEach((a) => { if (cuando) { if (!ya(porCar[a].cond)) porCar[a].cond.push({ fuente: c.name, cuando }); } else if (!porCar[a].auto.includes(c.name)) porCar[a].auto.push(c.name); });
    });
  });
  return { porCar, general };
}

// Las ventajas en salvaciones en frases cortas (para la ficha y el resumen)
const yLista = (l) => l.join(', ').replace(/, ([^,]+)$/, ' y $1');
export function lineasVentajaSalv(v) {
  const porFuente = {};
  Object.entries(v.porCar).forEach(([a, x]) => x.auto.forEach((f) => { (porFuente[f] = porFuente[f] || []).push(NOMBRE_CAR[a]); }));
  return [
    ...Object.entries(porFuente).map(([f, abs]) => `Ventaja en salvaciones de ${yLista(abs)}: ${f}`),
    ...Object.entries(v.porCar).flatMap(([a, x]) => x.cond.map((c) => `Ventaja en salvaciones de ${NOMBRE_CAR[a]} ${c.cuando}: ${c.fuente}`)),
    ...v.general.map((c) => `Ventaja en salvaciones ${c.cuando}: ${c.fuente}`),
  ];
}

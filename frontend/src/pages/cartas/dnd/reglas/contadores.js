// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\contadores.js
// Conjuros que, una vez lanzados, dejan algo que se va gastando: duplicados, preguntas, esferas, escamas, saltos…
// El modo mazo los muestra como un contador en «Efectos activos» y baja uno cada vez que lo usas.
//   base: cuántos da al nivel del conjuro · porNivel: cuántos más por cada nivel de espacio por encima del suyo

export const CONTADORES = [
  { re: /^(imagen m[uú]ltiple|mirror image)$/i, base: 3, que: 'duplicados',
    nota: 'Cuando te impacta un ataque, tira 1d6 por cada duplicado: con 3 o más, uno recibe el golpe y se destruye.' },
  { re: /^(hablar con los muertos|speak with dead)$/i, base: 5, que: 'preguntas', nota: 'El cadáver responde con frases cortas lo que supo en vida.' },
  { re: /^(comuni[oó]n|commune)$/i, base: 3, que: 'preguntas', nota: 'Preguntas de sí o no a tu deidad o a un emisario.' },
  { re: /^(contactar con otro plano|contact other plane)$/i, base: 5, que: 'preguntas', nota: 'Una palabra por respuesta (o «no sé»).' },
  { re: /^(buenas bayas|goodberry)$/i, base: 10, que: 'bayas', nota: 'Comer una (Acción adicional) cura 1 PG y alimenta un día. Duran 24 horas.' },
  // Libros del club
  { re: /^(elminster's effulgent spheres|esferas refulgentes de elminster)$/i, base: 6, porNivel: 1, que: 'esferas', nota: 'Absorber (reacción) o Disparo (Acción adicional). Termina al gastar la última.' },
  { re: /^(blistering scales|escamas abrasadoras)$/i, base: 5, porNivel: 1, que: 'escamas', nota: 'Cada impacto cuerpo a cuerpo explota una: 1d8 de fuego al atacante. Termina al no quedar.' },
  { re: /^(prayer of mending|plegaria de reparaci[oó]n)$/i, base: 5, porNivel: 1, que: 'curaciones', nota: 'Al recibir daño, el protegido recupera 1d8 + tu mod. y la guarda salta a otro aliado a 30 pies.' },
];

/** Contador que deja una carta al lanzarla con un espacio de nivel «nivel». null si no deja ninguno. */
export function contadorDe(card, nivel) {
  if (!card) return null;
  const def = CONTADORES.find((x) => x.re.test(String(card.name || '').trim()) || (card.en && x.re.test(String(card.en).trim())));
  if (!def) return null;
  const extra = def.porNivel ? Math.max(0, (Number(nivel) || 0) - (Number(card.spellLevel) || 0)) * def.porNivel : 0;
  const total = def.base + extra;
  return { key: card.key, name: card.name, que: def.que, nota: def.nota, total, quedan: total, conc: !!card.conc };
}
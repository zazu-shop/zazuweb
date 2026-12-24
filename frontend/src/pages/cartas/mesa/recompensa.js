// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\recompensa.js
// Recompensa final de una aventura con guion: el oro y la experiencia que se juntaron en el cofre del grupo.
// La app solo la sugiere y explica de dónde sale; el DM decide si la da así, la cambia o la guarda para después.
import { XP_NIVEL, nivelPorXp } from '../dnd/reglas/baul';

const porCabeza = (total, n) => (n > 0 ? Math.floor(total / n) : 0);

// Nivel al que está pensada la aventura al terminar: el campo nivelFinal o el «Niveles 3–6» del subtítulo
export function nivelFinalDe(camp) {
  if (Number(camp?.nivelFinal)) return Number(camp.nivelFinal);
  const m = /niveles?\s*\d+\s*[–-]\s*(\d+)/i.exec(String(camp?.subtitulo || ''));
  return m ? Number(m[1]) : null;
}

// pozo: { px, po, detalle: [{ de, px, po, que }] } · pjs: participantes jugadores · elegido: { px, po } si el DM lo cambió
export function proponerRecompensa({ pozo, pjs = [], camp = null, elegido = null }) {
  const px = elegido?.px ?? (Number(pozo?.px) || 0);
  const po = elegido?.po ?? (Number(pozo?.po) || 0);
  const n = pjs.length;
  const cada = porCabeza(px, n); const cadaPo = porCabeza(po, n);
  const nivelFinal = nivelFinalDe(camp);
  // Hasta qué nivel llegaría cada uno, contando desde el mínimo de PX de su nivel actual
  const niveles = pjs.map((p) => {
    const de = Math.max(1, Number(p.datos?.nivel) || 1);
    const a = Math.min(20, Math.max(de, nivelPorXp((XP_NIVEL[de - 1] || 0) + cada)));
    return { id: p.id, nombre: p.datos?.nombre || '?', de, a };
  });
  const motivos = [];
  (pozo?.detalle || []).forEach((d) => {
    const partes = [d.px ? `${d.px} PX` : '', d.po ? `${d.po} po` : ''].filter(Boolean).join(' y ');
    if (partes) motivos.push(`${d.de}: ${partes}${d.que ? ` (${d.que})` : ''}.`);
  });
  if (!motivos.length && (px || po)) motivos.push(`Lo juntado durante la aventura: ${px} PX y ${po} po.`);
  if (n) motivos.push(`Repartido en partes iguales entre ${n} jugador${n === 1 ? '' : 'es'}: ${cada} PX${po ? ` y ${cadaPo} po` : ''} para cada uno.`);
  const cortos = nivelFinal ? niveles.filter((x) => x.a < nivelFinal) : [];
  const consejo = !nivelFinal ? ''
    : cortos.length ? `La aventura está pensada para terminar en nivel ${nivelFinal}: ${cortos.map((x) => `${x.nombre} quedaría en ${x.a}`).join(', ')}. Si te parece, súbelos por hito (por haber terminado la aventura) en lugar de darles más PX.`
      : `Todos llegan al nivel ${nivelFinal} o más, el que espera la aventura al terminar.`;
  return { px, po, cada, cadaPo, niveles, motivos, consejo, nivelFinal };
}
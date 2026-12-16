// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\trenchData.js
// Datos generales de Trench Crusade: categorías de carta, heridas y el formato de texto simple.
// El glosario vive en glosarioTrench.js, las facciones en faccionesTrench.js y sus variantes en variantesTrench.js.
export { GRUPOS_GLOSARIO, KEYWORDS, PALABRAS_ARMA } from './glosarioTrench';
export { FACCIONES, COUNTERS, REGLAS_BASE, EJEMPLO_GRIAL, arma } from './faccionesTrench';
export { VARIANTES, MERCENARIOS, SIN_MERCENARIOS } from './variantesTrench';
import { FACCIONES as F } from './faccionesTrench';
import { VARIANTES as V } from './variantesTrench';

// Nombres de las variantes de cada facción (para el selector del editor)
Object.entries(V).forEach(([id, vs]) => { if (F[id]) F[id].variantes = vs.map((v) => v.name); });

// Categorías de unidad → tema de color de la carta (los mismos del HTML inicial)
export const CATEGORIAS = {
  elite: { name: 'Élite', theme: 'tc-elite' },
  tropa: { name: 'Tropa', theme: 'tc-tropa' },
  monstruo: { name: 'Monstruo', theme: 'tc-monstruo' },
  volador: { name: 'Volador', theme: 'tc-volador' },
};

// Tabla de heridas [G5] (común a todas las bandas)
export const INJURY = {
  name: 'Injury Roll y Defensas',
  tag: 'Heridas y Supervivencia',
  desc: `<p><b>CUÁNDO SE ACTIVA:</b> Tras recibir un impacto (disparo, melé, <i>Blast</i>, caída o <i>Trample</i>). El atacante tira <b>2d6 - tu Armadura</b> (puede gastar tus <i>Blood Markers</i> para sumar <b>+1 Injury Dice/marca</b>; 6 marcas, o 3 si estás Down, la convierten en <i>Bloodbath</i> de 3d6).<br>
• <b>1 o menos:</b> sin efecto | <b>2–6:</b> +1 <i>Blood Marker</i> | <b>7–8:</b> <i>Down</i> (+1 marca, o +2 si ya estaba Down) | <b>9+:</b> <i>Out of Action</i>.<br>
• <b>Down:</b> -1D a todas sus tiradas, +1 Injury Dice a la melé contra él; al activarse se levanta con el movimiento a la mitad.</p>`,
  left: '2d6 - Armadura',
};

export function resultadoHerida(total) {
  if (total >= 9) return { k: 'fuera', titulo: 'Out of Action', texto: 'Queda fuera de combate. Si tiene TOUGH y no lo gastó, queda Down en su lugar.' };
  if (total >= 7) return { k: 'down', titulo: 'Down', texto: 'Queda tumbado con +1 marca de sangre (+2 si ya estaba Down). Al activarse se levanta con el movimiento a la mitad.' };
  if (total <= 1) return { k: 'nada', titulo: 'Sin efecto', texto: 'La armadura aguanta: no pasa nada (salvo marcas extra de FIRE, GAS o SHRAPNEL).' };
  return { k: 'sangre', titulo: 'Herida menor', texto: '+1 Blood Marker (o marca de infección si el arma tiene INFECTION).' };
}

// Texto simple → HTML seguro: **negrita**, _cursiva_ y saltos de línea. Así nadie tiene que escribir HTML.
export function formato(t) {
  return String(t || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/(^|[\s(])_(.+?)_(?=[\s).,;:]|$)/g, '$1<i>$2</i>')
    .replace(/\n/g, '<br>');
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\pruebas\cartas\armarAuto.prueba.js
// «Armar automáticamente»: cada especie con cada clase sale de nivel 1 completo, sin nada pendiente, con la compra de
// 27 puntos, su característica principal arriba, armadura que puede llevar y conjuros sin repetir.
import { armarAutomatico } from '../../src/pages/cartas/dnd/reglas/armarAuto';
import { buildDeck } from '../../src/pages/cartas/dnd/reglas/dndCalc';
import { SPECIES } from '../../src/pages/cartas/dnd/datos/dndData';
import { CLASSES } from '../../src/pages/cartas/dnd/datos/dndClases';
import { avisosLiga } from '../../src/pages/cartas/dnd/datos/liga';
import { puedeArmarAuto, armadoAuto } from '../../src/lib/tallerReglas';

const COSTO = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };
const PRINCIPAL = { barbaro: 'FUE', bardo: 'CAR', clerigo: 'SAB', druida: 'SAB', explorador: 'DES', guerrero: 'FUE', monje: 'DES', paladin: 'FUE', picaro: 'DES', hechicero: 'CAR', brujo: 'CAR', mago: 'INT' };

export default function probar() {
  let total = 0; const problemas = [];
  const fallo = (id, t) => problemas.push(`${id}: ${t}`);
  for (const s of Object.keys(SPECIES).filter((x) => x !== 'propia')) for (const c of Object.keys(CLASSES).filter((x) => x !== 'propia')) {
    total++;
    const id = `${s} ${c}`;
    let r;
    try { r = armarAutomatico({ speciesId: s, classId: c, azar: () => 0.4 }); } catch (e) { fallo(id, `error ${e.message}`); continue; }
    const { ch, pendientes } = r;
    const { d } = buildDeck(ch);
    if (pendientes.length) fallo(id, `pendiente: ${pendientes.join('; ')}`);
    const costo = Object.values(ch.scores).reduce((t, v) => t + (COSTO[v] ?? 99), 0);
    if (costo !== 27) fallo(id, `compra de puntos ${costo} (debe ser 27)`);
    const p = PRINCIPAL[c];
    if (Math.max(...Object.values(d.scores)) !== d.scores[p]) fallo(id, `${p} no es la característica más alta`);
    if ((d.armaduraSinComp || []).length) fallo(id, `sin competencia: ${d.armaduraSinComp.join(', ')}`);
    if (ch.shield && !d.armorProf.has('escudo')) fallo(id, 'escudo sin competencia');
    const sp = ch.spells || [];
    if (new Set(sp).size !== sp.length) fallo(id, 'conjuros repetidos');
    const otros = [...Object.values(ch.bgSpells || {}), ...Object.values(ch.speciesSpells || {})].filter(Boolean);
    if (otros.some((x) => sp.includes(x))) fallo(id, 'un conjuro del trasfondo repite uno de la clase');
    if (!ch.name || ch.name.length < 3) fallo(id, 'sin nombre');
    if (ch.level !== 1) fallo(id, 'no es nivel 1');
    const liga = avisosLiga ? avisosLiga({ ...ch, liga: { activa: true } }, d) : [];
    if (Array.isArray(liga) && liga.some((a) => /prohib|vetad|no permitid/i.test(String(a.texto || a)))) fallo(id, `Liga: ${liga.map((a) => a.texto || a).join('; ')}`);
  }
  // Lo que se elige se respeta
  {
    total++;
    const { ch } = armarAutomatico({ speciesId: 'elfo', classId: 'mago', backgroundId: 'sabio', lineage: 'silvano', nombre: 'Lirael' });
    if (ch.backgroundId !== 'sabio' || ch.lineage !== 'silvano' || ch.name !== 'Lirael') fallo('elegidos', `${ch.backgroundId} ${ch.lineage} ${ch.name}`);
  }
  total++;
  const quien = [puedeArmarAuto(null, false), puedeArmarAuto({ armados: 0 }), puedeArmarAuto({ armados: 1, minutos: 300 }), puedeArmarAuto({ armados: 2, cupos_extra: 3 }), puedeArmarAuto({ armados: 9, pase_activo: true }), puedeArmarAuto({ armados: 2, admin: true }), puedeArmarAuto(null, true)];
  if (quien.join() !== 'false,true,true,false,true,true,true') fallo('quién puede', `${quien.join()} (2 gratis por cuenta; sin límite con pase o admin; sin sesión no)`);
  total++;
  const q = [armadoAuto({ armados: 0 }).quedan, armadoAuto({ armados: 1 }).quedan, armadoAuto(null, false, true).quedan, armadoAuto({ armados: 5 }).quedan];
  if (q.join() !== '2,1,2,0') fallo('cuántos quedan', q.join());
  return { nombre: 'Armar automáticamente', total, problemas };
}

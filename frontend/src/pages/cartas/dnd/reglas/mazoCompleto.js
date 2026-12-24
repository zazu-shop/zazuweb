// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\reglas\mazoCompleto.js
// «Deck definitivo» (solo administradores): todas las cartas que la página sabe armar, para revisarlas de una vez.
// Arma personajes de prueba en nivel 20 (cada clase con cada subclase, cada elección de clase, cada dote, cada
// especie con sus linajes, todos los conjuros y las armas) y, si se le pasan, lo del club. Junta las repetidas.
import { newCharacter, buildDeck } from './dndCalc';
import { CLASSES, SPECIES, SPELLS, WEAPONS } from '../datos/dndData';
import { FEATS, ORIGIN_FEATS } from '../datos/dndDotes';
import { ELECCIONES } from '../datos/dndElecciones';
import { tipoDe } from './bibliotecaTipos';

const plano = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const SCORES = { FUE: 16, DES: 16, CON: 16, INT: 16, SAB: 16, CAR: 16 };
const base = (extra) => ({ ...newCharacter(), level: 20, scoresAre: 'total', scores: SCORES, libros: null, ...extra });

// Cada «receta» es un personaje de prueba y de qué parte sale (para filtrar)
export function recetasBase() {
  const out = [];
  Object.entries(CLASSES).filter(([id]) => id !== 'propia').forEach(([classId, cl]) => {
    const subs = (cl.subclasses || []).map((s) => s.id);
    (subs.length ? subs : ['']).forEach((subclassId) => out.push({ origen: 'clase', ch: base({ classId, subclassId }) }));
    // Todas las opciones de sus elecciones (invocaciones, metamagias, maniobras, órdenes…), de a una
    (ELECCIONES[classId] || []).forEach((e) => (e.opciones || []).forEach((op) => out.push({
      origen: 'clase', ch: base({ classId, subclassId: e.sub || subs[0] || '', choices: { [e.key]: e.unica ? op.id : [op.id, ...(op.pacto ? [op.pacto] : [])] } }),
    })));
    // Sus conjuros (todos los niveles)
    const spells = SPELLS.filter((s) => (s.cls || []).includes(classId)).map((s) => s.id);
    if (spells.length) out.push({ origen: 'conjuro', ch: base({ classId, subclassId: subs[0] || '', spells, prepared: spells }) });
  });
  Object.entries(SPECIES).filter(([id]) => id !== 'propia').forEach(([speciesId, sp]) => {
    const lins = (Array.isArray(sp.lineages) ? sp.lineages.map((l) => l.id) : Object.keys(sp.lineages || {}));
    (lins.length ? lins : ['']).forEach((lineage) => out.push({ origen: 'especie', ch: base({ speciesId, lineage }) }));
  });
  FEATS.filter((f) => !f.asi).forEach((f) => out.push({ origen: 'dote', ch: base({ classId: 'guerrero', feats: { 4: { id: f.id } } }) }));
  ORIGIN_FEATS.forEach((f) => out.push({ origen: 'dote', ch: base({ backgroundId: '', customBackground: 'Prueba', customBg: { abilities: ['FUE', 'DES', 'CON'], skills: ['', ''], tool: '', feat: f.id } }) }));
  out.push({ origen: 'arma', ch: base({ classId: 'guerrero', weapons: WEAPONS.map((w) => w.id) }) });
  return out;
}

// Lo del club: { tipo: [items con datos] } de listarBibliotecaConDatos
export function recetasClub(porTipo = {}) {
  const out = [];
  const imp = (item) => { try { return tipoDe(item.tipo, item.para_clase)?.importar(item) || null; } catch { return null; } };
  (porTipo.especie || []).forEach((it) => { const def = imp(it); if (def) out.push({ origen: 'club', libro: it.libro, ch: base({ speciesId: 'propia', especiePropia: def }) }); });
  (porTipo.clase || []).forEach((it) => { const def = imp(it); if (def) out.push({ origen: 'club', libro: it.libro, ch: base({ classId: 'propia', clasePropia: def }) }); });
  (porTipo.subclase || []).forEach((it) => {
    if (!CLASSES[it.para_clase] || it.para_clase === 'propia') return;
    const def = imp(it); if (def) out.push({ origen: 'club', libro: it.libro, ch: base({ classId: it.para_clase, useCustomSubclass: true, customSubclass: def }) });
  });
  const dotes = (porTipo.dote || []).map(imp).filter(Boolean);
  if (dotes.length) out.push({ origen: 'club', ch: base({ customCards: dotes.map((x, i) => ({ ...x, id: x.id || `club${i}` })) }) });
  const conj = (porTipo.conjuro || []).map(imp).filter(Boolean);
  if (conj.length) out.push({ origen: 'club', ch: base({ classId: 'mago', customSpells: conj.map((x, i) => ({ ...x, id: x.id || `cs${i}` })) }) });
  return out;
}

// Arma las cartas de las recetas, sin repetidas (misma clase de carta, nombre y texto). Las de «héroe» no van.
export function cartasDe(recetas) {
  const vistas = new Map();
  recetas.forEach(({ origen, ch, libro }) => {
    let cards = [];
    try { cards = buildDeck(ch).cards; } catch { return; }
    cards.forEach((c) => {
      if (c.kind === 'hero') return;
      // De la receta de cada parte solo cuenta lo suyo (la especie de prueba no repite al guerrero, etc.)
      if (origen === 'especie' && c.kind !== 'species') return;
      if (origen === 'conjuro' && c.kind !== 'spell') return;
      if (origen === 'arma' && c.kind !== 'weapon') return;
      if (origen === 'dote' && !/feat|custom|origin/.test(c.kind) && !/^feat_|^bg_|^origin/.test(c.key)) return;
      if (origen === 'clase' && !['class', 'subclass'].includes(c.kind)) return;
      if (origen === 'club' && !(c.key?.startsWith('custom_') || c.kind === 'species' || c.kind === 'subclass' || c.kind === 'class' || (c.kind === 'spell' && !c.spellId))) return;
      const k = `${c.kind}|${c.name}|${plano(c.desc).slice(0, 200)}`;
      if (!vistas.has(k)) vistas.set(k, { ...c, hidden: false, origen, uid: `${origen}_${vistas.size}_${c.key}`, claseId: c.clase || ch.classId, libroOrigen: libro || c.libro || '' });
    });
  });
  return [...vistas.values()];
}

// Problemas que vale la pena mirar en una carta
export function problemasDe(c, tieneDetalle) {
  const p = [];
  if (!plano(c.desc) && !plano(c.sinTexto)) p.push('sin texto');
  if (!plano(c.left) && !plano(c.right) && c.kind !== 'weapon') p.push('pies vacíos');
  if (/\{[A-Za-z]+\}/.test(`${c.desc} ${c.left} ${c.right}`)) p.push('marcador sin llenar');
  if (!tieneDetalle && c.kind !== 'weapon') p.push('sin detalle'); // las armas no llevan detalle: su carta ya es la regla
  return p;
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\CartaMesa.jsx
// Carta de un participante en la mesa: arte (o el ícono de su clase o criatura), iniciativa, CA, estados,
// barra de vida y PG. Los jugadores ven la salud de los NPD en palabras; el DM ve los números.
import Retrato from './retrato';
import { ICONOS } from './npdGenericos';
import { pctSalud } from './reglasMesa';

const ABREV = {
  agarrado: 'Agar', apresado: 'Apres', asustado: 'Asus', aturdido: 'Atur', cegado: 'Ceg', derribado: 'Derr', ensordecido: 'Sord',
  envenenado: 'Ven', hechizado: 'Hech', incapacitado: 'Incap', inconsciente: 'Incon', invisible: 'Invis', paralizado: 'Paral', petrificado: 'Petr',
};
const NOMBRE = {
  agarrado: 'Agarrado', apresado: 'Apresado', asustado: 'Asustado', aturdido: 'Aturdido', cegado: 'Cegado', derribado: 'Derribado', ensordecido: 'Ensordecido',
  envenenado: 'Envenenado', hechizado: 'Hechizado', incapacitado: 'Incapacitado', inconsciente: 'Inconsciente', invisible: 'Invisible', paralizado: 'Paralizado', petrificado: 'Petrificado',
};
export const nombreCondicion = (id) => NOMBRE[id] || id;

// Todo lo que le puede pasar a una ficha, en una sola lista (mapa, cartas, grupo y ficha del DM):
// salvando muerte / estable / muerto, concentración, efectos activos (Furia, Esquivar, Bendición…),
// condiciones, cansancio, PG temporales, vuelo, postura y reacción gastada.
export const COLOR_ESTADO = { derribado: '#b45309', agarrado: '#a16207', apresado: '#92400e', envenenado: '#16a34a', asustado: '#7c3aed', aturdido: '#ca8a04', cegado: '#475569', ensordecido: '#64748b', hechizado: '#db2777', incapacitado: '#9f1239', invisible: '#0ea5e9', paralizado: '#0369a1', petrificado: '#57534e', inconsciente: '#1f2937' };
export function estadosDe(d = {}, { flanqueado = false } = {}) {
  const l = [];
  if (d.muerte) l.push({ k: 'muerte', t: d.muerte, a: d.muerte === 'Muerto' ? 'Muerto' : d.muerte === 'Estable' ? 'Estable' : 'Muerte', letra: d.muerte === 'Estable' ? 'E' : '✝', color: d.muerte === 'Estable' ? '#64748b' : '#111827', tono: 'mal' });
  if (d.conc) l.push({ k: 'conc', t: `Concentrado: ${d.conc}`, a: 'Conc', letra: 'C', color: '#2563eb', tono: 'aviso' });
  (d.efectos || []).forEach((e) => { if (e && typeof e === 'object') l.push({ k: `ef-${e.id}`, t: e.n, a: e.n.replace(/^En /, '').slice(0, 6), letra: e.n.replace(/^En /, '').slice(0, 1).toUpperCase(), color: e.c || '#a855f7', tono: 'bien', efecto: true }); });
  if (d.furia && !(d.efectos || []).some((e) => e?.id === 'furia')) l.push({ k: 'ef-furia', t: 'En Furia', a: 'Furia', letra: 'F', color: '#dc2626', tono: 'bien', efecto: true });
  if (flanqueado) l.push({ k: 'flanco', t: 'Flanqueado: los ataques cuerpo a cuerpo contra él tienen ventaja', a: 'Flanq', letra: '⇄', color: '#be123c', tono: 'mal' });
  (d.condiciones || []).forEach((c) => l.push({ k: c, t: nombreCondicion(c), a: ABREV[c] || c.slice(0, 4), letra: nombreCondicion(c).slice(0, 1).toUpperCase(), color: COLOR_ESTADO[c] || '#a855f7', tono: 'mal' }));
  if (d.cansancio) l.push({ k: 'cans', t: `Cansancio ${d.cansancio}`, a: `Cns${d.cansancio}`, letra: String(d.cansancio), color: '#78350f', tono: 'mal' });
  if (d.temp) l.push({ k: 'temp', t: `${d.temp} PG temporales`, a: `+${d.temp}`, letra: '+', color: '#0d9488', tono: 'bien' });
  if (d.altura) l.push({ k: 'vuelo', t: `Volando a ${d.altura} pies`, a: `↑${d.altura}`, letra: '↑', color: '#0284c7', tono: 'bien' });
  if (d.postura) l.push({ k: 'post', t: d.postura === 'encima' ? 'Subido a un mueble' : 'Debajo de un mueble', a: d.postura === 'encima' ? 'Arriba' : 'Debajo', letra: d.postura === 'encima' ? '▲' : '▼', color: '#57534e', tono: 'gris' });
  if (d.reaccion) l.push({ k: 'reac', t: 'Ya usó su reacción esta ronda', a: 'Reac', letra: 'R', color: '#4b5563', tono: 'gris' });
  return l;
}
const colorVida = (pct) => (pct > 50 ? '#65a30d' : pct > 25 ? '#d97706' : '#dc2626');

// Cuánto ven los jugadores de la salud de los enemigos (lo elige el DM en «Reglas del mundo»):
// 'detalle' Ileso / Herido / Malherido / A punto de caer · 'grave' Ileso / Herido / Herido grave · 'golpe' solo si ya
// recibió daño · 'oculta' nada. Caído se ve siempre. Los aliados (lado grupo) se ven siempre con detalle.
export const MODOS_SALUD = [
  ['detalle', 'Con detalle', 'Ileso, Herido, Malherido, A punto de caer y su barra.'],
  ['grave', 'Solo «herido grave»', 'Ileso, Herido o Herido grave: sin más detalle.'],
  ['golpe', 'Solo si recibió golpe', 'Ileso o Herido: no se sabe cuánto.'],
  ['oculta', 'Nada', 'No se ve su salud hasta que cae.'],
];
let modoSalud = 'detalle';
export const ponerModoSalud = (m) => { modoSalud = m || 'detalle'; };

// Vida que se muestra: PJ y DM ven números; los jugadores, la salud en palabras de los NPD
export function vidaDe(p, secreto, verNumeros) {
  if (p.tipo === 'pj') {
    const max = Number(p.datos?.pgMax) || 0;
    const pg = Math.max(0, Number(p.datos?.pg ?? max) || 0);
    return { pct: max ? Math.round((pg / max) * 100) : 100, texto: `${pg}/${max}${p.datos?.temp ? ` +${p.datos.temp}` : ''}` };
  }
  if (verNumeros && secreto) {
    const pct = secreto.pgMax ? Math.round((Math.max(0, secreto.pg) / secreto.pgMax) * 100) : 100;
    return { pct, texto: `${Math.max(0, secreto.pg)}/${secreto.pgMax}` };
  }
  const s = p.datos?.salud || 'Ileso';
  if (p.lado === 'grupo' || modoSalud === 'detalle') return { pct: pctSalud[s] ?? 100, texto: s };
  if (s === 'Caído' || p.datos?.caido) return { pct: 0, texto: 'Caído' };
  if (modoSalud === 'oculta') return { pct: 100, texto: '¿?', gris: true };
  if (s === 'Ileso') return { pct: 100, texto: 'Ileso' };
  if (modoSalud === 'golpe') return { pct: 60, texto: 'Herido', gris: true };
  return s === 'Herido' ? { pct: 65, texto: 'Herido' } : { pct: 25, texto: 'Herido grave' };
}

export default function CartaMesa({ p, secreto = null, verNumeros = false, activa = false, seleccionada = false, marcada = false, yo = false, flanqueado = false,
  pila = 0, onClick, arrastrable = false, onDragStart, chica = false }) {
  const d = p.datos || {};
  const vida = vidaDe(p, secreto, verNumeros);
  const caido = d.caido || vida.pct === 0;
  const ca = p.tipo === 'pj' ? d.ca : verNumeros && secreto ? secreto.ca : null;
  const estados = estadosDe(d, { flanqueado });
  const clases = ['zmc', `is-${p.tipo}`, `lado-${p.lado}`, activa && 'is-activa', seleccionada && 'is-sel', marcada && 'is-marcada', yo && 'is-yo', caido && 'is-caido', p.oculto && 'is-oculto', chica && 'is-chica'].filter(Boolean).join(' ');
  return (
    <button type="button" className={clases} onClick={onClick} draggable={arrastrable} onDragStart={onDragStart}
      aria-pressed={seleccionada} aria-label={`${d.nombre}: ${vida.texto}${ca ? `, CA ${ca}` : ''}${estados.length ? `, ${estados.map((e) => e.t).join(', ')}` : ''}`}>
      <span className="zmc-arte" aria-hidden="true">
        <Retrato datos={d} />
      </span>
      {p.iniciativa != null && <span className="zmc-ini" title="Iniciativa">{p.iniciativa}</span>}
      {ca != null && <span className="zmc-ca" title="Clase de Armadura">{ca}</span>}
      {pila > 1 && <span className="zmc-pila" title={`${pila} en esta casilla`}>×{pila}</span>}
      {p.oculto && <span className="zmc-oculto" title="Oculto para los jugadores">oculto</span>}
      <span className="zmc-pie">
        {estados.length > 0 && (
          <span className="zmc-estados">
            {estados.slice(0, chica ? 2 : 4).map((e) => <i key={e.k} className={`is-${e.tono}`} title={e.t}>{e.a}</i>)}
            {estados.length > (chica ? 2 : 4) && <i className="is-gris" title={estados.slice(chica ? 2 : 4).map((e) => e.t).join(', ')}>+{estados.length - (chica ? 2 : 4)}</i>}
          </span>
        )}
        <b className="zmc-nombre">{d.nombre}{yo ? ' · tú' : ''}</b>
        <span className="zmc-barra"><span style={{ width: `${vida.pct}%`, background: vida.gris ? '#6b7280' : colorVida(vida.pct) }} /></span>
        <span className="zmc-pg">{caido ? (p.tipo === 'pj' && d.muerte ? d.muerte : 'Caído') : vida.texto}</span>
      </span>
    </button>
  );
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\SaberArcano.jsx
import { useMemo, useState } from 'react';
import { SPELLS } from './dnd/dndData';

// Saber arcano: lo que tu personaje sabe al usar Detectar Magia, Identificar, Detectar el Bien y el Mal…
// El DM te dice «aura de Nigromancia, nivel 3» y aquí ves qué conjuros podrían ser, sin preguntarle cuál es.

// Conjuros (y rasgos) que dan este tipo de conocimiento: al lanzarlos se abre el panel
export const CONJUROS_SABER = new Set([
  'detectar-magia', 'identificar', 'saber-leyendas', 'detectar-bien-mal', 'detectar-venenos', 'ver-invisibilidad', 'vision-verdadera',
  'adivinacion', 'comunion', 'contactar-otro-plano', 'localizar-objeto', 'clarividencia', 'ojo-arcano', 'detectar-pensamientos',
]);
export const daSaber = (c) => (c?.kind === 'spell' && CONJUROS_SABER.has(c.spellId)) || /mark of detection|marca de detecci/i.test(c?.name || '');

const ESCUELAS = [
  ['Abjuración', 'Protege, bloquea o destierra: guardas, escudos, disipar y contrarrestar magia.'],
  ['Adivinación', 'Revela información: ver a distancia, detectar, conocer el futuro o lo oculto.'],
  ['Conjuración', 'Trae o mueve cosas y criaturas: invocaciones, teletransporte, crear objetos.'],
  ['Encantamiento', 'Afecta la mente: hechizar, dominar, calmar, sugerir u obligar.'],
  ['Evocación', 'Crea energía: fuego, rayos, frío, fuerza, luz… y también curación.'],
  ['Ilusión', 'Engaña los sentidos: imágenes, sonidos, invisibilidad, disfraces.'],
  ['Nigromancia', 'Manipula la vida y la muerte: drenar, maldecir, animar o hablar con muertos.'],
  ['Transmutación', 'Cambia las propiedades de algo: forma, tamaño, velocidad, materia.'],
];
const CRIATURAS = [
  ['Aberración', 'Seres ajenos al multiverso, mentes extrañas (azotamentes, contempladores).', true],
  ['Bestia', 'Animales y fauna no mágica.'],
  ['Celestial', 'Seres de los Planos Superiores (ángeles, pegasos).', true],
  ['Cieno', 'Masas gelatinosas sin forma fija.'],
  ['Constructo', 'Seres fabricados (gólems, forjados, homúnculos).'],
  ['Dragón', 'Dragones y parientes dracónicos.'],
  ['Elemental', 'Seres de los Planos Elementales (aire, tierra, fuego, agua).', true],
  ['Feérico', 'Seres del Feywild o ligados a la naturaleza mágica.', true],
  ['Gigante', 'Gigantes y sus parientes.'],
  ['Humanoide', 'Pueblos civilizados (humanos, elfos, enanos…).'],
  ['Infernal', 'Demonios, diablos y otros de los Planos Inferiores.', true],
  ['Monstruosidad', 'Criaturas antinaturales que no encajan en otro tipo.'],
  ['Muerto viviente', 'Muertos que se levantan (zombis, vampiros, fantasmas).', true],
  ['Planta', 'Plantas y hongos con vida o mente.'],
];
const DANOS = ['ácido', 'contundente', 'cortante', 'frío', 'fuego', 'fuerza', 'necrótico', 'perforante', 'psíquico', 'radiante', 'relámpago', 'trueno', 'veneno'];
const plano = (t) => String(t || '').replace(/\{spellDC\}/g, 'del lanzador').replace(/\{spellAtk\}/g, 'del lanzador').replace(/\{[a-zA-Z0-9]+\}/g, '…').replace(/<[^>]+>/g, '');
const sin = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function SaberArcano({ onCerrar, extras = [], origen = '' }) {
  const [pest, setPest] = useState('conjuros');
  const [escuela, setEscuela] = useState('');
  const [nivel, setNivel] = useState('');
  const [dano, setDano] = useState('');
  const [conc, setConc] = useState(false);
  const [q, setQ] = useState('');
  const [abierto, setAbierto] = useState('');
  // Todos los conjuros que conoce la página, más los de otros libros que tenga el personaje
  const todos = useMemo(() => {
    const ids = new Set(SPELLS.map((s) => s.id));
    return [...SPELLS, ...extras.filter((s) => !ids.has(s.id))].sort((a, b) => a.lvl - b.lvl || a.name.localeCompare(b.name, 'es'));
  }, [extras]);
  const lista = todos.filter((s) => (!escuela || s.school === escuela) && (nivel === '' || s.lvl === Number(nivel))
    && (!dano || sin(`${s.right} ${s.desc}`).includes(sin(dano))) && (!conc || /conc/i.test(s.d || ''))
    && (!q.trim() || sin(`${s.name} ${s.en} ${plano(s.desc)}`).includes(sin(q.trim()))));
  const chip = (on, label, fn) => <button key={label} type="button" className={`zlb-chip ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={fn}>{label}</button>;
  return (
    <div className="zd-back" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <section className="zd-panel zsa" role="dialog" aria-label="Saber arcano">
        <header className="zsa-head">
          <div>
            <p className="eyebrow">Saber arcano{origen ? ` · ${origen}` : ''}</p>
            <p className="zm-small">Cuando el DM te diga lo que percibes (escuela, nivel, tipo de criatura…), búscalo aquí: es lo que tu personaje sabe.</p>
          </div>
          <button className="zd-btn zd-btn-ghost" onClick={onCerrar}><b>Cerrar</b></button>
        </header>
        <nav className="zlb-chips" aria-label="Qué buscar">
          {chip(pest === 'conjuros', 'Conjuros', () => setPest('conjuros'))}
          {chip(pest === 'escuelas', 'Escuelas de magia', () => setPest('escuelas'))}
          {chip(pest === 'criaturas', 'Tipos de criatura', () => setPest('criaturas'))}
        </nav>

        {pest === 'conjuros' && (
          <>
            <div className="zsa-filtros">
              <p className="zsa-lbl">Escuela</p>
              <div className="zlb-chips">{chip(!escuela, 'Todas', () => setEscuela(''))}{ESCUELAS.map(([e]) => chip(escuela === e, e, () => setEscuela(escuela === e ? '' : e)))}</div>
              <p className="zsa-lbl">Nivel</p>
              <div className="zlb-chips">{chip(nivel === '', 'Todos', () => setNivel(''))}{[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => chip(nivel === String(n), n ? `Nv ${n}` : 'Truco', () => setNivel(nivel === String(n) ? '' : String(n))))}</div>
              <p className="zsa-lbl">Daño o efecto</p>
              <div className="zlb-chips">{chip(!dano, 'Cualquiera', () => setDano(''))}{DANOS.map((t) => chip(dano === t, t, () => setDano(dano === t ? '' : t)))}{chip(conc, 'Con concentración', () => setConc(!conc))}</div>
              <input className="zsa-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre o efecto (p. ej. «invisible», «hechizado»)" />
            </div>
            <p className="zm-small"><b>{lista.length}</b> conjuro{lista.length === 1 ? '' : 's'} posible{lista.length === 1 ? '' : 's'}{escuela ? ` de ${escuela}` : ''}{nivel !== '' ? ` de nivel ${nivel}` : ''}.</p>
            <ul className="zsa-lista">
              {lista.slice(0, 150).map((s) => (
                <li key={s.id}>
                  <button type="button" className="zsa-item" aria-expanded={abierto === s.id} onClick={() => setAbierto(abierto === s.id ? '' : s.id)}>
                    <b>{s.name}</b> <small>{s.en}</small>
                    <span>{s.lvl ? `Nv ${s.lvl}` : 'Truco'} · {s.school}{s.d ? ` · ${s.d}` : ''}{s.right ? ` · ${plano(s.right)}` : ''}</span>
                  </button>
                  {abierto === s.id && <p className="zsa-desc">{plano(s.desc)}{s.r ? ` Alcance: ${s.r}.` : ''}</p>}
                </li>
              ))}
            </ul>
            {lista.length > 150 && <p className="zm-small">Hay más: afina con la escuela, el nivel o la búsqueda.</p>}
          </>
        )}

        {pest === 'escuelas' && (
          <ul className="zsa-lista">
            {ESCUELAS.map(([e, t]) => (
              <li key={e}><button type="button" className="zsa-item" onClick={() => { setEscuela(e); setPest('conjuros'); }}><b>{e}</b><span>{t}</span><small>Ver sus conjuros ›</small></button></li>
            ))}
          </ul>
        )}

        {pest === 'criaturas' && (
          <>
            <p className="zm-small">Las marcadas con ✦ son las que percibe <i>Detectar el Bien y el Mal</i>.</p>
            <ul className="zsa-lista">
              {CRIATURAS.map(([n, t, detecta]) => <li key={n}><div className="zsa-item"><b>{detecta ? '✦ ' : ''}{n}</b><span>{t}</span></div></li>)}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}
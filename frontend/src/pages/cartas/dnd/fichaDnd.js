// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\fichaDnd.js
// Ficha de personaje en A4 con el estilo del Taller (pergamino, dorado y violeta).
// Se abre en una pestaña propia lista para imprimir; desde el diálogo de impresión se guarda como PDF.
import { SKILLS, WEAPONS } from './dndData';
import { SKILLS_EN } from './dndIngles';
import { buildDeck, fmt, masteryCount, masteredIds } from './dndCalc';
import { LIGA, faccionLiga, librosUsadosTexto } from './ligaT3';


const ORDEN = ['FUE', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
const NOMBRE = { FUE: 'Fuerza', DES: 'Destreza', CON: 'Constitución', INT: 'Inteligencia', SAB: 'Sabiduría', CAR: 'Carisma' };
const COSTE = { '1A': 'Acción', BA: 'Acción adicional', '1R': 'Reacción', Gratis: 'Gratis', Pasiva: 'Pasiva', '1/Turno': '1 por turno' };

const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Texto de las cartas: se escapa todo y solo se devuelven <b>, <i> y saltos de línea
const rico = (t) => esc(String(t ?? '').replace(/&rarr;/g, '→').replace(/&nbsp;/g, ' '))
  .replace(/&lt;(\/?)(b|i|strong|em)&gt;/gi, '<$1$2>')
  .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
  .replace(/&lt;[^&]*?&gt;/g, '');
const orbes = (n, clase = '') => Array.from({ length: n }, () => `<i class="orbe ${clase}"></i>`).join('');
const urlSegura = (u) => (typeof u === 'string' && (/^https:\/\//.test(u) || /^data:image\//.test(u)) ? u : '');

export function fichaHtml(ch) {
  const { d, cards, rolls } = buildDeck(ch);
  const sub = d.lvl >= 3 ? (ch.useCustomSubclass ? ch.customSubclass?.name : d.sub?.name) : '';
  const retrato = urlSegura(ch.art?.full_hero || ch.art?.hero);
  const pas = (n) => 10 + d.skillBonus(n);
  const conjuros = cards.filter((c) => c.kind === 'spell' && !c.hidden);
  const rasgos = cards.filter((c) => !['hero', 'spell', 'weapon'].includes(c.kind) && !c.hidden);
  const armas = rolls.filter((r) => r.grupo === 'Armas' || r.grupo === 'Extras al impactar');
  const magia = rolls.filter((r) => r.grupo === 'Trucos' || r.grupo === 'Conjuros' || r.grupo === 'Curación');
  const maestrias = masteryCount(ch.classId, d.lvl, ch)
    ? masteredIds(ch, d.lvl).map((id) => (WEAPONS.find((x) => x.id === id) || (ch.customWeapons || []).find((x) => x.id === id) || { name: id })).map((w) => `${w.name}${w.mastery ? ` (${w.mastery})` : ''}`)
    : [];
  const liga = ch.liga?.activa ? ch.liga : null;
  const faccion = liga ? faccionLiga(liga.faccion) : null;
  const fecha = new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });

  const cabecera = `
    <header class="cab">
      <div class="cab-txt">
        <p class="sello">${liga ? `${esc(LIGA.nombre)} · ${esc(LIGA.sede)}` : 'Zazu · Taller de Objetos Arcanos · D&amp;D 2024'}</p>
        <h1>${esc(ch.name || 'Sin nombre')}</h1>
        <p class="linea">${esc(d.sp.name)}${d.lineage ? ` (${esc(d.lineage.name)})` : ''} · ${d.multi
          ? `Nivel ${d.lvlTotal} · ${esc(d.clasesMc.map((x) => `${x.cl.name} ${x.level}${x.principal ? (sub ? ` (${sub})` : '') : x.sub ? ` (${x.sub.name})` : ''}`).join(' / '))}`
          : `${esc(d.cl.name)} nivel ${d.lvl}${sub ? ` · ${esc(sub)}` : ''}`}</p>
        <p class="linea tenue">Trasfondo: ${esc(d.bgInfo.name || '—')}${liga?.alineamiento ? ` · ${esc(liga.alineamiento)}` : ch.alignment ? ` · ${esc(ch.alignment)}` : ''}${ch.player ? ` · Jugador: ${esc(ch.player)}` : ''}</p>
        ${faccion ? `<p class="linea faccion">${esc(faccion.name)} · <i>«${esc(faccion.lema)}»</i></p>` : ''}
      </div>
      ${retrato ? `<div class="retrato"><img src="${esc(retrato)}" alt=""></div>` : '<div class="retrato vacio"><span>Retrato</span></div>'}
    </header>`;

  const combate = `
    <section class="combate">
      ${[
        ['CA', d.ac, `${d.armor.name}${ch.shield ? ' + escudo' : ''}`],
        ['Puntos de golpe', d.hp, `máximo · actuales ____`],
        ['Dados de golpe', d.multi ? d.clasesMc.map((x) => `${x.level}d${x.cl.hitDie}`).join('+') : `${d.lvl}d${d.cl.hitDie}`, 'gastados ____'],
        ['Iniciativa', fmt(d.initiative), ''],
        ['Velocidad', `${d.speed}`, 'pies'],
        ['Competencia', `+${d.prof}`, ''],
        ['Percepción pasiva', pas('Percepción'), ''],
      ].map(([t, v, s]) => `<div class="escudo"><span>${t}</span><b>${esc(v)}</b>${s ? `<small>${esc(s)}</small>` : ''}</div>`).join('')}
    </section>`;

  const caracteristicas = `
    <section class="cars">
      ${ORDEN.map((a) => `
        <div class="car">
          <span>${NOMBRE[a]}</span>
          <b>${fmt(d.m[a])}</b>
          <em>${d.scores[a]}</em>
          <small class="${d.saves.has(a) ? 'comp' : ''}">salv. ${fmt(d.m[a] + (d.saves.has(a) ? d.prof : 0))}</small>
        </div>`).join('')}
    </section>`;

  const habilidades = `
    <section class="caja">
      <h2>Habilidades</h2>
      <ul class="habs">
        ${SKILLS.map(([n, ab]) => {
          const tipo = d.expertSkills.has(n) ? 'per' : d.profSkills.has(n) ? 'comp' : '';
          return `<li class="${tipo}"><i></i><b>${fmt(d.skillBonus(n))}</b><span>${esc(n)} <small>${ab} · ${esc(SKILLS_EN[n] || '')}</small></span></li>`;
        }).join('')}
      </ul>
      <p class="pie">● competente · ◆ pericia · Pasivas: Percepción ${pas('Percepción')} · Perspicacia ${pas('Perspicacia')} · Investigación ${pas('Investigación')}</p>
    </section>
    <section class="caja">
      <h2>Rasgos fijos</h2>
      <p class="txt"><b>Tamaño</b> ${esc(d.sp.size)}${d.senses.length ? ` · <b>Sentidos</b> ${esc(d.senses.join(', '))}` : ''}${d.resist.length ? ` · <b>Resistencias</b> ${esc(d.resist.join(', '))}` : ''}</p>
      ${d.bgInfo.tool || d.herramientasExtra?.length ? `<p class="txt"><b>Herramientas</b> ${esc([d.bgInfo.tool ? `${d.bgInfo.tool} (trasfondo)` : '', ...(d.herramientasExtra || [])].filter(Boolean).join(', '))}</p>` : ''}
      ${d.idiomasExtra?.length ? `<p class="txt"><b>Idiomas extra</b> ${esc(d.idiomasExtra.join(', '))}</p>` : ''}
      ${Object.keys(d.velocidades || {}).length ? `<p class="txt"><b>Otras velocidades</b> ${esc(Object.entries(d.velocidades).map(([m, p]) => `${m} ${p} pies`).join(', '))}</p>` : ''}
      ${librosUsadosTexto(cards, d) ? `<p class="txt"><b>Libros usados</b> ${esc(librosUsadosTexto(cards, d))}</p>` : ''}
      ${maestrias.length ? `<p class="txt"><b>Maestrías</b> ${esc(maestrias.join(', '))}</p>` : ''}
      ${d.bgInfo.feat || d.feats.some((x) => x.feat) ? `<p class="txt"><b>Dotes</b> ${esc([d.bgInfo.feat ? `${d.bgInfo.feat.name} (origen)` : '', ...d.feats.filter((x) => x.feat).map((x) => `${x.feat.name} (nv ${x.level})`)].filter(Boolean).join(', '))}</p>` : ''}
    </section>`;

  const fila = (r) => `<tr><td><b>${esc(r.name)}</b>${r.nota ? `<small>${esc(r.nota)}</small>` : ''}</td><td class="num">${esc(r.hit)}</td><td class="num">${esc(r.dmg)}</td><td>${esc(r.tipo || '')}</td></tr>`;
  const ataques = armas.length ? `
    <section class="caja">
      <h2>Ataques</h2>
      <table><thead><tr><th>Arma / efecto</th><th>Golpe</th><th>Daño</th><th>Tipo</th></tr></thead><tbody>${armas.map(fila).join('')}</tbody></table>
    </section>` : '';

  const espacios = d.slots.map((n, i) => (n ? `<div class="espacios"><span>Nivel ${i + 1}</span>${orbes(n)}</div>` : '')).join('')
    + (d.pact ? `<div class="espacios"><span>Pacto · nv ${d.pact.lvl}</span>${orbes(d.pact.n)}</div>` : '');
  const porNivel = {};
  conjuros.forEach((c) => { (porNivel[c.spellLevel] = porNivel[c.spellLevel] || []).push(c); });
  const listaConjuros = Object.keys(porNivel).sort((a, b) => a - b).map((nv) => `
    <div class="nivel"><h3>${Number(nv) === 0 ? 'Trucos' : `Nivel ${nv}`}</h3>
      <ul>${porNivel[nv].map((c) => `<li><b>${esc(c.name)}</b>${c.conc ? '<i class="tag c" title="Concentración">C</i>' : ''}${c.ritual ? '<i class="tag r" title="Ritual">R</i>' : ''}<small>${esc(COSTE[c.cost] || c.cost)}${c.via ? ` · ${esc(c.via)}` : ''}</small></li>`).join('')}</ul>
    </div>`).join('');
  const magiaHtml = d.caster || conjuros.length ? `
    <section class="caja magia">
      <h2>Magia</h2>
      ${d.caster ? (d.multi && d.lanzadores.length > 1
        ? d.lanzadores.map((x) => `<div class="magia-cab"><div><span>${esc(d.clasesMc.find((c) => c.classId === x.classId).cl.name)}</span><b>${esc(x.ab)}</b></div><div><span>CD de salvación</span><b>${8 + d.prof + d.m[x.ab]}</b></div><div><span>Ataque de conjuro</span><b>${fmt(d.prof + d.m[x.ab])}</b></div></div>`).join('')
        : `<div class="magia-cab"><div><span>Característica</span><b>${esc(d.castAbility)}</b></div><div><span>CD de salvación</span><b>${d.spellDC}</b></div><div><span>Ataque de conjuro</span><b>${fmt(d.spellAtk)}</b></div></div>`) : ''}
      ${espacios ? `<div class="slots">${espacios}</div>` : ''}
      ${magia.length ? `<table><thead><tr><th>Conjuro</th><th>Golpe</th><th>Efecto</th><th>Tipo</th></tr></thead><tbody>${magia.map(fila).join('')}</tbody></table>` : ''}
      <div class="conjuros">${listaConjuros}</div>
      <p class="pie">C concentración · R ritual</p>
    </section>` : '';

  const rasgosHtml = `
    <section class="caja rasgos">
      <h2>Rasgos, dotes y capacidades</h2>
      <div class="rasgos-col">
        ${rasgos.map((c) => `
          <article>
            <h4>${esc(c.name)} <small>${esc(c.tag || '')}</small></h4>
            <p class="meta">${esc(COSTE[c.cost] || c.cost || '')}${c.uses ? ` · ${c.uses.n} por ${c.uses.rest === 'DC' ? 'descanso corto' : c.uses.rest === 'T' ? 'temporada' : 'descanso largo'} ${orbes(c.uses.n, 'peq')}` : ''}</p>
            <p>${rico(c.desc)}</p>
          </article>`).join('')}
      </div>
    </section>
    ${liga ? `<section class="caja casa"><h2>Reglas de la casa · ${esc(LIGA.sede)}</h2><ul>${LIGA.houseRules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></section>` : ''}
    <section class="caja notas">
      <h2>Equipo y notas</h2>
      <div class="renglones">${'<i></i>'.repeat(10)}</div>
    </section>`;

  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(ch.name || 'Ficha')} · Ficha D&amp;D</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
<style>${CSS}</style></head>
<body>
<div class="barra"><span>Ficha lista. En el diálogo de impresión elige <b>Guardar como PDF</b> y tamaño <b>A4</b>.</span><button onclick="window.print()">Guardar como PDF</button></div>
<main class="hoja">
  ${cabecera}
  ${combate}
  <div class="cols">
    <div class="col-izq">${caracteristicas}${habilidades}</div>
    <div class="col-der">${ataques}${magiaHtml}</div>
  </div>
  ${rasgosHtml}
  <footer>Hecha en el Taller de cartas de Zazu · ${esc(fecha)}</footer>
</main>
<script>
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
    var imgs = Array.prototype.slice.call(document.images);
    return Promise.all(imgs.map(function (i) { return i.complete ? 0 : new Promise(function (ok) { i.onload = i.onerror = ok; }); }));
  }).then(function () { setTimeout(function () { window.print(); }, 300); });
</script>
</body></html>`;
}

// Abre la ficha en una pestaña nueva. Devuelve false si el navegador bloqueó la ventana.
export function abrirFicha(ch) {
  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.open();
  w.document.write(fichaHtml(ch));
  w.document.close();
  return true;
}

const CSS = `
:root { --tinta: #241a2e; --tenue: #6b5d73; --oro: #9a7412; --oro2: #c9a227; --vio: #4c1d95; --vio2: #7c3aed; --perg: #fbf6ea; --linea: #d9c9a3; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; background: #2a2131; color: var(--tinta); font-family: 'EB Garamond', Georgia, serif; font-size: 10.5pt; line-height: 1.3; }
.barra { position: sticky; top: 0; z-index: 2; display: flex; gap: 12px; align-items: center; justify-content: center; flex-wrap: wrap; padding: 10px; background: #120b18; color: #ece3ce; font-size: 14px; }
.barra button { padding: 8px 16px; border: 1px solid #e8c468; border-radius: 4px; background: #c9a227; color: #120b18; font: 600 13px 'JetBrains Mono', monospace; cursor: pointer; }
.hoja { width: 210mm; min-height: 297mm; margin: 16px auto; padding: 10mm 11mm; background: var(--perg);
  background-image: radial-gradient(circle at 15% 10%, rgba(201,162,39,.07), transparent 40%), radial-gradient(circle at 90% 85%, rgba(124,58,237,.05), transparent 45%);
  box-shadow: 0 10px 40px rgba(0,0,0,.5); }
h1, h2, h3, h4 { font-family: 'Cinzel', serif; margin: 0; }
.cab { display: flex; gap: 6mm; align-items: stretch; padding-bottom: 4mm; border-bottom: 2px solid var(--oro2); position: relative; }
.cab::after { content: ''; position: absolute; left: 0; right: 0; bottom: -5px; border-bottom: 1px solid var(--oro2); }
.cab-txt { flex: 1; display: flex; flex-direction: column; justify-content: center; }
.sello { margin: 0 0 1mm; font: 600 7.5pt 'JetBrains Mono', monospace; letter-spacing: .18em; text-transform: uppercase; color: var(--oro); }
h1 { font-size: 26pt; line-height: 1.05; color: var(--vio); letter-spacing: .02em; }
.linea { margin: 1.5mm 0 0; font-size: 12pt; }
.tenue { color: var(--tenue); font-size: 10.5pt; margin-top: .5mm; }
.retrato { width: 30mm; height: 38mm; flex: none; border: 2px solid var(--oro2); border-radius: 3mm; overflow: hidden; outline: 1px solid var(--oro2); outline-offset: 2px; background: #e9dfc6; }
.retrato img { width: 100%; height: 100%; object-fit: cover; display: block; }
.retrato.vacio { display: grid; place-items: center; color: var(--tenue); font: 8pt 'JetBrains Mono', monospace; text-transform: uppercase; letter-spacing: .15em; }
.combate { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2mm; margin: 5mm 0 4mm; }
.escudo { display: grid; justify-items: center; align-content: start; gap: .5mm; padding: 2mm 1mm 2.5mm; text-align: center; border: 1px solid var(--linea); border-top: 3px solid var(--vio2); border-radius: 2mm 2mm 6mm 6mm; background: #fff; }
.escudo span { font: 600 6.5pt 'JetBrains Mono', monospace; letter-spacing: .08em; text-transform: uppercase; color: var(--tenue); }
.escudo b { font: 700 17pt 'Cinzel', serif; color: var(--tinta); }
.escudo small { font-size: 7.5pt; color: var(--tenue); line-height: 1.1; }
.cols { display: grid; grid-template-columns: 62mm 1fr; gap: 4mm; align-items: start; }
.col-izq, .col-der { display: grid; gap: 3mm; }
.cars { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; }
.car { display: grid; justify-items: center; padding: 1.5mm 1mm 2mm; border: 1px solid var(--linea); border-radius: 2mm; background: #fff; text-align: center; }
.car span { font: 600 6.5pt 'JetBrains Mono', monospace; text-transform: uppercase; letter-spacing: .06em; color: var(--tenue); }
.car b { font: 700 16pt 'Cinzel', serif; color: var(--vio); line-height: 1.15; }
.car em { font-style: normal; font: 600 8pt 'JetBrains Mono', monospace; padding: 0 2mm; border: 1px solid var(--oro2); border-radius: 2mm; }
.car small { margin-top: 1mm; font-size: 8pt; color: var(--tenue); }
.car small.comp { color: var(--vio); font-weight: 600; }
.car small.comp::before { content: '● '; }
.caja { border: 1px solid var(--linea); border-radius: 2mm; padding: 2.5mm 3mm 3mm; background: rgba(255,255,255,.7); break-inside: avoid; }
.caja h2 { font-size: 9.5pt; letter-spacing: .14em; text-transform: uppercase; color: var(--oro); padding-bottom: 1.2mm; margin-bottom: 1.8mm; border-bottom: 1px solid var(--linea); }
.habs { list-style: none; margin: 0; padding: 0; display: grid; gap: .4mm; }
.habs li { display: grid; grid-template-columns: 3mm 7mm 1fr; align-items: baseline; gap: 1mm; font-size: 9.5pt; }
.habs li i { width: 2.2mm; height: 2.2mm; border-radius: 50%; border: 1px solid var(--tenue); align-self: center; }
.habs li.comp i { background: var(--vio); border-color: var(--vio); }
.habs li.per i { background: var(--oro2); border-color: var(--oro); transform: rotate(45deg); border-radius: .3mm; }
.habs li b { font: 600 8.5pt 'JetBrains Mono', monospace; text-align: right; }
.habs li small { color: var(--tenue); font-size: 7.5pt; }
.pie { margin: 1.5mm 0 0; font: 7pt 'JetBrains Mono', monospace; color: var(--tenue); }
.txt { margin: 0 0 1.2mm; font-size: 9.5pt; }
table { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
th { font: 600 6.5pt 'JetBrains Mono', monospace; text-transform: uppercase; letter-spacing: .06em; color: var(--tenue); text-align: left; padding: 0 1mm 1mm; border-bottom: 1px solid var(--linea); }
td { padding: 1mm; border-bottom: 1px dotted var(--linea); vertical-align: top; }
td small { display: block; font-size: 7.5pt; color: var(--tenue); line-height: 1.15; }
td.num { font: 600 9pt 'JetBrains Mono', monospace; white-space: nowrap; color: var(--vio); }
.magia-cab { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2mm; margin-bottom: 2mm; }
.magia-cab div { display: grid; justify-items: center; padding: 1.2mm; border: 1px solid var(--linea); border-radius: 2mm; background: #fff; }
.magia-cab span { font: 600 6.5pt 'JetBrains Mono', monospace; text-transform: uppercase; color: var(--tenue); }
.magia-cab b { font: 700 14pt 'Cinzel', serif; color: var(--vio); }
.slots { display: flex; flex-wrap: wrap; gap: 1.5mm 4mm; margin-bottom: 2mm; }
.espacios { display: flex; align-items: center; gap: 1mm; font: 600 7.5pt 'JetBrains Mono', monospace; color: var(--tenue); }
.espacios span { margin-right: 1mm; }
.orbe { display: inline-block; width: 3.4mm; height: 3.4mm; border-radius: 50%; border: 1.2px solid var(--vio2); background: radial-gradient(circle at 35% 30%, #fff, #efe7fb); vertical-align: middle; }
.orbe.peq { width: 2.6mm; height: 2.6mm; border-color: var(--oro); background: #fff; margin-left: .6mm; }
.conjuros { columns: 2; column-gap: 4mm; margin-top: 2mm; }
.nivel { break-inside: avoid; margin-bottom: 2mm; }
.nivel h3 { font-size: 8.5pt; color: var(--vio); letter-spacing: .1em; text-transform: uppercase; margin-bottom: .8mm; }
.nivel ul { list-style: none; margin: 0; padding: 0; }
.nivel li { font-size: 9.5pt; line-height: 1.2; margin-bottom: .6mm; }
.nivel li small { display: block; font-size: 7.5pt; color: var(--tenue); }
.tag { display: inline-grid; place-items: center; width: 3.4mm; height: 3.4mm; margin-left: 1mm; border-radius: .6mm; font: 700 6pt 'JetBrains Mono', monospace; font-style: normal; color: #fff; vertical-align: 1px; }
.tag.c { background: var(--vio2); } .tag.r { background: var(--oro); }
.rasgos { margin-top: 4mm; break-inside: auto; }
.rasgos-col { columns: 2; column-gap: 5mm; column-rule: 1px solid var(--linea); }
.rasgos article { break-inside: avoid; margin-bottom: 2.5mm; }
.rasgos h4 { font-size: 9.5pt; color: var(--vio); }
.rasgos h4 small { font: 400 7pt 'JetBrains Mono', monospace; color: var(--tenue); letter-spacing: .04em; }
.rasgos .meta { margin: .3mm 0 .6mm; font: 600 7pt 'JetBrains Mono', monospace; color: var(--oro); text-transform: uppercase; letter-spacing: .05em; }
.rasgos p { margin: 0; font-size: 9.5pt; }
.notas { margin-top: 3mm; }
.faccion { color: var(--vio); font-size: 11pt; }
.casa { margin-top: 3mm; } .casa ul { margin: 0; padding-left: 4mm; columns: 2; column-gap: 6mm; font-size: 9pt; } .casa li { break-inside: avoid; margin-bottom: .6mm; }
.renglones { display: grid; gap: 6mm; padding-top: 3mm; }
.renglones i { border-bottom: 1px solid var(--linea); }
footer { margin-top: 4mm; text-align: center; font: 7pt 'JetBrains Mono', monospace; letter-spacing: .12em; text-transform: uppercase; color: var(--tenue); }
@media screen and (max-width: 230mm) { .hoja { margin: 0; transform-origin: top left; } body { overflow-x: auto; } }
@media print {
  /* Márgenes en @page para que la 2.ª hoja también los tenga; el fondo de pergamino cubre cada hoja */
  @page { size: A4 portrait; margin: 9mm 10mm; }
  html, body { background: var(--perg); }
  .barra { display: none; }
  .hoja { margin: 0; padding: 0; box-shadow: none; width: auto; min-height: 0; background: none; }
  .caja h2 { break-after: avoid; }
}
`;
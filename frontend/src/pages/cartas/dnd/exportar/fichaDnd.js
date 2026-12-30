// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\exportar\fichaDnd.js
// Ficha de personaje en A4 con el estilo del Taller (pergamino, dorado y violeta).
// Se abre en una pestaña propia lista para imprimir; desde el diálogo de impresión se guarda como PDF.
import { SKILLS, WEAPONS } from '../datos/dndData';
import { buildDeck, fmt, masteryCount, masteredIds } from '../reglas/dndCalc';
import { ventajasEnSalvaciones, lineasVentajaSalv } from '../reglas/ventajas';
import { dotesDelPersonaje, conjurosSinPreparar } from './resumen';
import { baulTexto } from '../reglas/baul';
import { mochilaTexto } from '../reglas/mochila';
import { LIGA, faccionLiga, libroDe, librosUsadosTexto } from '../datos/liga';
import { abrirPestana } from '../../../../lib/abrirPestana';
import { limpiarHistoria } from '../reglas/historia';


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

// Un color por nivel de conjuro: la lista y la descripción usan el mismo para encontrarlo rápido
const COLOR_NIVEL = ['#0f766e', '#7c3aed', '#2563eb', '#c2410c', '#be123c', '#a16207', '#15803d', '#9333ea', '#0e7490', '#4d7c0f'];

// opciones.detalle: agrega al final la descripción completa de cada conjuro y truco
export function fichaHtml(ch, opciones = {}) {
  const { d, cards, rolls } = buildDeck(ch);
  const sub = d.lvl >= 3 ? (ch.useCustomSubclass ? ch.customSubclass?.name : d.sub?.name) : '';
  const retrato = urlSegura(ch.art?.hero || ch.art?.full_hero);
  const historia = limpiarHistoria(ch.historia);
  const pas = (n) => 10 + d.skillBonus(n);
  // Lista principal: lo que puedes lanzar hoy (trucos, preparados, siempre preparados, los de dotes y especie)
  const conjuros = cards.filter((c) => c.kind === 'spell' && !c.hidden && !c.sinPreparar);
  // Aparte, sin repetir: lo que está en tu lista o tu libro pero hoy no llevas preparado
  const reserva = conjurosSinPreparar(ch, d, cards);
  // Rituales del libro sin preparar (el mago los lanza igual): su descripción va al detalle con código R1, R2…
  const cartasRitual = new Map(cards.filter((c) => c.kind === 'spell' && c.sinPreparar && !c.hidden).map((c) => [String(c.key).replace(/^spell_/, ''), c]));
  const rituales = reserva.filter((x) => x.comoRitual && cartasRitual.has(x.id)).map((x) => cartasRitual.get(x.id));
  const codRitual = new Map(rituales.map((c, i) => [String(c.key).replace(/^spell_/, ''), `R${i + 1}`]));
  const vSalv = ventajasEnSalvaciones(cards); // ventaja en salvaciones por rasgos (Dual Mind, Astucia Gnómica…)
  const rasgos = cards.filter((c) => !['hero', 'spell', 'weapon'].includes(c.kind) && !c.hidden);
  const pasivas = rasgos.filter((c) => !c.cost || c.cost === 'Pasiva');
  const armas = rolls.filter((r) => r.grupo === 'Armas' || r.grupo === 'Extras al impactar');
  const magia = rolls.filter((r) => r.grupo === 'Trucos' || r.grupo === 'Conjuros' || r.grupo === 'Curación');
  const maestrias = masteryCount(ch.classId, d.lvl, ch)
    ? masteredIds(ch, d.lvl).map((id) => (WEAPONS.find((x) => x.id === id) || (ch.customWeapons || []).find((x) => x.id === id) || { name: id })).map((w) => `${w.name}${w.mastery ? ` (${w.mastery})` : ''}`)
    : [];
  const dotes = dotesDelPersonaje(ch, d);
  const baul = baulTexto(ch.baul);
  const mochila = mochilaTexto(ch, d);
  const liga = ch.liga?.activa ? ch.liga : null;
  const faccion = liga ? faccionLiga(liga.faccion) : null;
  const fecha = new Date().toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
  const plano = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const resumenPies = (c) => [c.right, c.left].map(plano).filter((x) => x && !/^siempre activo$/i.test(x)).join(' · ');
  const clases = d.multi
    ? d.clasesMc.map((x) => `${x.cl.name} ${x.level}${x.principal ? (sub ? ` (${sub})` : '') : x.sub ? ` (${x.sub.name})` : ''}`).join(' / ')
    : `${d.cl.name} ${d.lvl}${sub ? ` · ${sub}` : ''}`;

  // Liga: logo, escudo de la facción y paleta propia (rutas absolutas: la ficha se abre en otra pestaña)
  const base = typeof window !== 'undefined' ? window.location.origin : '';
  const escudoFac = liga && faccion?.escudo ? `${base}${faccion.escudo}` : '';
  const cabecera = `
    <header class="cab">
      ${retrato ? `<div class="retrato"><img src="${esc(retrato)}" alt=""></div>` : `<div class="retrato vacio"><span>${esc((ch.name || '?').slice(0, 1))}</span></div>`}
      <div class="cab-txt">
        <p class="sello">${liga ? esc(LIGA.tema?.logo ? (LIGA.temporada || LIGA.nombre) : `${LIGA.nombre} · ${LIGA.sede}`) : 'Zazu · Taller de Objetos Arcanos · D&amp;D 2024'}</p>
        <h1>${esc(ch.name || 'Sin nombre')}</h1>
        <p class="linea"><b>${esc(clases)}</b> · ${esc(d.sp.name)}${d.lineage ? ` (${esc(d.lineage.name)})` : ''}</p>
        <p class="linea tenue">Trasfondo ${esc(d.bgInfo.name || '—')}${liga?.alineamiento ? ` · ${esc(liga.alineamiento)}` : ch.alignment ? ` · ${esc(ch.alignment)}` : ''}${ch.player ? ` · Jugador: ${esc(ch.player)}` : ''}</p>
      </div>
      <div class="cab-der">
        ${liga && LIGA.tema?.logo ? `<img class="logo-liga" src="${esc(base + LIGA.tema.logo)}" alt="">` : ''}
        ${escudoFac ? `<img class="escudo-fac" src="${esc(escudoFac)}" alt="" title="${esc(faccion.name)}">` : ''}
        <div class="nivel-sello"><span>Nivel</span><b>${d.lvlTotal}</b></div>
      </div>
    </header>
    ${faccion ? `<p class="lema">${esc(faccion.name)} · «${esc(faccion.lema)}»</p>` : ''}`;

  const combate = `
    <section class="combate">
      ${[
        ['ca', 'CA', d.ac, `${d.armor.name}${ch.shield ? ` + escudo${Number(ch.shieldBonus) ? ` +${ch.shieldBonus}` : ''}` : ''}`],
        ['pg', 'Puntos de golpe', d.hp, 'actuales ____'],
        ['dg', 'Dados de golpe', d.multi ? d.clasesMc.map((x) => `${x.level}d${x.cl.hitDie}`).join('+') : `${d.lvl}d${d.cl.hitDie}`, 'gastados ____'],
        ['ini', 'Iniciativa', fmt(d.initiative), ''],
        ['vel', 'Velocidad', `${d.speed}`, 'pies'],
        ['comp', 'Competencia', `+${d.prof}`, ''],
        ['per', 'Percepción pasiva', pas('Percepción'), ''],
      ].map(([k, t, v, s]) => `<div class="stat st-${k}"><span>${t}</span><b>${esc(v)}</b>${s ? `<small>${esc(s)}</small>` : ''}</div>`).join('')}
    </section>`;

  const caracteristicas = `
    <section class="cars">
      ${ORDEN.map((a) => `
        <div class="car">
          <span>${NOMBRE[a]}</span>
          <b>${fmt(d.m[a])}</b>
          <em>${d.scores[a]}</em>
          <small class="${d.saves.has(a) ? 'comp' : ''}">salv. ${fmt(d.m[a] + (d.saves.has(a) ? d.prof : 0) + (d.bonoSalv?.n || 0))}${vSalv.porCar[a].auto.length ? '<i class="vent" title="Ventaja">V</i>' : vSalv.porCar[a].cond.length ? '<i class="vent si" title="Ventaja en algunos casos">V*</i>' : ''}</small>
        </div>`).join('')}
      ${lineasVentajaSalv(vSalv).length ? `<ul class="vent-salv">${lineasVentajaSalv(vSalv).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    </section>`;

  const habilidades = `
    <section class="caja c-hab">
      <h2>Habilidades</h2>
      <ul class="habs">
        ${SKILLS.map(([n, ab]) => {
          const tipo = d.expertSkills.has(n) ? 'per' : d.profSkills.has(n) ? 'comp' : '';
          return `<li class="${tipo}"><i></i><b>${fmt(d.skillBonus(n))}</b><span>${esc(n)} <small>${ab}</small></span></li>`;
        }).join('')}
      </ul>
      <p class="pie">● competente · ◆ pericia · Pasivas: Percepción ${pas('Percepción')} · Perspicacia ${pas('Perspicacia')} · Investigación ${pas('Investigación')}</p>
    </section>`;

  const siempre = d.senses.length || d.resist.length || pasivas.length ? `
    <section class="caja c-siempre">
      <h2>Siempre activo</h2>
      ${d.senses.length ? `<p class="txt"><b>Sentidos</b> ${esc(d.senses.join(', '))}</p>` : ''}
      ${d.resist.length ? `<p class="txt"><b>Resistencias</b> ${esc(d.resist.join(', '))}</p>` : ''}
      ${Object.keys(d.velocidades || {}).length ? `<p class="txt"><b>Velocidades</b> ${esc(Object.entries(d.velocidades).map(([m, p]) => `${m} ${p} pies`).join(', '))}</p>` : ''}
      ${pasivas.length ? `<ul class="pasivas">${pasivas.map((c) => `<li><b>${esc(c.name)}</b>${resumenPies(c) ? ` <span>${esc(resumenPies(c))}</span>` : ''}</li>`).join('')}</ul>` : ''}
    </section>` : '';

  const competencias = `
    <section class="caja c-comp">
      <h2>Competencias y dotes</h2>
      <p class="txt"><b>Tamaño</b> ${esc(d.sp.size)}</p>
      ${d.bgInfo.tool || d.herramientasExtra?.length ? `<p class="txt"><b>Herramientas</b> ${esc([d.bgInfo.tool ? `${d.bgInfo.tool} (trasfondo)` : '', ...(d.herramientasExtra || [])].filter(Boolean).join(', '))}</p>` : ''}
      ${d.idiomasExtra?.length ? `<p class="txt"><b>Idiomas extra</b> ${esc(d.idiomasExtra.join(', '))}</p>` : ''}
      ${maestrias.length ? `<p class="txt"><b>Maestrías</b> ${esc(maestrias.join(', '))}</p>` : ''}
      ${dotes.length ? `<p class="txt"><b>Dotes</b> ${esc(dotes.join(', '))}</p>` : ''}
      ${librosUsadosTexto(cards, d) ? `<p class="txt libros"><b>Libros</b> ${esc(librosUsadosTexto(cards, d))}</p>` : ''}
    </section>`;

  const fila = (r) => `<tr><td><b>${esc(r.name)}</b>${r.nota ? `<small>${esc(r.nota)}</small>` : ''}</td><td class="num">${esc(r.hit)}</td><td class="num dmg">${esc(r.dmg)}</td><td>${esc(r.tipo || '')}</td></tr>`;
  const ataques = armas.length ? `
    <section class="caja c-atq">
      <h2>Ataques</h2>
      <table><thead><tr><th>Arma / efecto</th><th>Golpe</th><th>Daño</th><th>Tipo</th></tr></thead><tbody>${armas.map(fila).join('')}</tbody></table>
    </section>` : '';

  const espacios = d.slots.map((n, i) => (n ? `<div class="espacios"><span>Nv ${i + 1}</span>${orbes(n)}</div>` : '')).join('')
    + (d.pact ? `<div class="espacios"><span>Pacto nv ${d.pact.lvl}</span>${orbes(d.pact.n)}</div>` : '');
  const porNivel = {};
  conjuros.forEach((c) => { (porNivel[c.spellLevel] = porNivel[c.spellLevel] || []).push(c); });
  // Código corto de cada conjuro (T1, T2… para trucos; 1·1, 1·2… por nivel), el mismo en la lista y en la descripción
  const codigo = (nv, i) => (Number(nv) === 0 ? `T${i + 1}` : `${nv}·${i + 1}`);
  const marca = (nv, i) => `<i class="cod" style="--n:${COLOR_NIVEL[nv] || COLOR_NIVEL[1]}">${codigo(nv, i)}</i>`;
  const niveles = Object.keys(porNivel).sort((a, b) => a - b);
  const listaConjuros = niveles.map((nv) => `
    <div class="nivel" style="--n:${COLOR_NIVEL[nv] || COLOR_NIVEL[1]}"><h3>${Number(nv) === 0 ? 'Trucos' : `Nivel ${nv}`}</h3>
      <ul>${porNivel[nv].map((c, i) => `<li><b>${esc(c.name)}</b><span class="solo-detalle">${marca(nv, i)}</span>${c.conc ? '<i class="tag c" title="Concentración">C</i>' : ''}${c.ritual ? '<i class="tag r" title="Ritual">R</i>' : ''}<small>${esc(COSTE[c.cost] || c.cost)}${c.via ? ` · ${esc(c.via)}` : ''}</small></li>`).join('')}</ul>
    </div>`).join('');
  const magiaHtml = d.caster || conjuros.length || reserva.length ? `
    <section class="caja c-mag">
      <h2>Magia</h2>
      ${d.caster ? (d.multi && d.lanzadores.length > 1
        ? d.lanzadores.map((x) => `<div class="magia-cab"><div><span>${esc(d.clasesMc.find((c) => c.classId === x.classId).cl.name)}</span><b>${esc(x.ab)}</b></div><div><span>CD de salvación</span><b>${8 + d.prof + d.m[x.ab]}</b></div><div><span>Ataque de conjuro</span><b>${fmt(d.prof + d.m[x.ab])}</b></div></div>`).join('')
        : `<div class="magia-cab"><div><span>Característica</span><b>${esc(d.castAbility)}</b></div><div><span>CD de salvación</span><b>${d.spellDC}</b></div><div><span>Ataque de conjuro</span><b>${fmt(d.spellAtk)}</b></div></div>`) : ''}
      ${espacios ? `<div class="slots">${espacios}</div>` : ''}
      ${magia.length ? `<table><thead><tr><th>Conjuro</th><th>Golpe</th><th>Efecto</th><th>Tipo</th></tr></thead><tbody>${magia.map(fila).join('')}</tbody></table>` : ''}
      <div class="conjuros">${listaConjuros}</div>
      ${reserva.length ? `<div class="reserva"><h3>${esc(reserva.titulo)}</h3><p>${reserva.map((x) => `<span><i class="rnv">${x.lvl}</i>${esc(x.name)}${x.comoRitual ? '<i class="tag r" title="Ritual: lo puedes lanzar sin prepararlo">R</i>' : ''}${codRitual.has(x.id) ? `<i class="cod solo-detalle" style="--n:${COLOR_NIVEL[x.lvl] || COLOR_NIVEL[1]}">${codRitual.get(x.id)}</i>` : ''}</span>`).join('')}</p></div>` : ''}
      <p class="pie">C concentración · R ritual${reserva.some((x) => x.comoRitual) ? ' (los del libro se lanzan como ritual sin prepararlos)' : ''}<span class="solo-detalle"> · el código de color te lleva a su descripción, al final de la ficha</span></p>
    </section>` : '';
  const sinEtiquetas = (t) => String(t || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const fichaConjuro = (c, cod, nv) => `
          <article style="--n:${COLOR_NIVEL[nv] || COLOR_NIVEL[1]}">
            <h4>${cod} ${esc(c.name)}${c.en ? ` <small>${esc(c.en)}</small>` : ''}</h4>
            <p class="meta"><i class="coste co-${esc(String(c.cost || '').replace(/[^a-z0-9]/gi, ''))}">${esc(COSTE[c.cost] || c.cost || '')}</i>${c.conc ? '<i class="tag c" title="Concentración">C</i>' : ''}${c.ritual ? '<i class="tag r" title="Ritual">R</i>' : ''}<small>${esc(c.tag || '')}</small></p>
            ${sinEtiquetas(c.left) ? `<p class="dato">${esc(sinEtiquetas(c.left))}</p>` : ''}
            <p>${rico(c.desc || c.sinTexto)}</p>
            ${sinEtiquetas(c.req) ? `<p class="req">${esc(sinEtiquetas(c.req))}</p>` : ''}
            ${sinEtiquetas(c.right) ? `<p class="pies">${esc(sinEtiquetas(c.right))}</p>` : ''}
          </article>`;
  const grimorioHtml = conjuros.length || rituales.length ? `
    <section class="caja c-mag grimorio solo-detalle">
      <h2>Conjuros y trucos en detalle</h2>
      <div class="grim-col">
        ${niveles.map((nv) => porNivel[nv].map((c, i) => fichaConjuro(c, marca(nv, i), nv)).join('')).join('')}
        ${rituales.map((c) => fichaConjuro(c, `<i class="cod" style="--n:${COLOR_NIVEL[c.spellLevel] || COLOR_NIVEL[1]}">${codRitual.get(String(c.key).replace(/^spell_/, ''))}</i>`, c.spellLevel)).join('')}
      </div>
    </section>` : '';

  const usosTxt = (u) => `${u.n} por ${u.rest === 'DC' ? 'desc. corto' : u.rest === 'T' ? 'temporada' : 'desc. largo'}`;
  const rasgosHtml = `
    <section class="caja c-ras rasgos">
      <h2>Rasgos, dotes y capacidades</h2>
      <div class="rasgos-col">
        ${rasgos.map((c) => `
          <article class="k-${esc(c.kind)}">
            <h4>${esc(c.name)}</h4>
            <p class="meta"><i class="coste co-${esc(String(c.cost || 'Pasiva').replace(/[^a-z0-9]/gi, ''))}">${esc(COSTE[c.cost] || c.cost || 'Pasiva')}</i>${c.uses ? `<i class="usos">${esc(usosTxt(c.uses))} ${orbes(c.uses.n, 'peq')}</i>` : ''}<small>${esc(c.tag || '')}${c.libro && c.libro !== 'phb' && libroDe(c.libro) ? ` · ${esc(libroDe(c.libro).abrev || '')}` : ''}</small></p>
            <p>${rico(c.desc || c.sinTexto)}</p>
            ${resumenPies(c) ? `<p class="pies">${esc([plano(c.left), plano(c.right)].filter(Boolean).join(' · '))}</p>` : ''}
          </article>`).join('')}
      </div>
    </section>
    ${liga ? `<section class="caja casa"><h2>Reglas de la casa · ${esc(LIGA.sede)}</h2><ul>${LIGA.houseRules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></section>` : ''}
    <section class="caja notas">
      <h2>Equipo y notas</h2>
      ${baul ? `<div class="baul">
        ${baul.xp ? `<p><b>Experiencia</b> ${esc(baul.xp.toLocaleString('es'))} XP</p>` : ''}
        ${baul.monedas.length ? `<p><b>Monedas</b> ${esc(baul.monedas.join(' · '))}</p>` : ''}
        ${baul.objetos.length ? `<p><b>En el baúl</b> ${esc(baul.objetos.join(' · '))}</p>` : ''}
      </div>` : ''}
      ${mochila ? `<div class="baul">
        <p><b>Mochila</b> ${esc(mochila.carga)}${mochila.objetos.length ? ` · ${esc(mochila.objetos.join(' · '))}` : ''}</p>
      </div>` : ''}
      <div class="renglones">${'<i></i>'.repeat(baul || mochila ? (baul && mochila ? 3 : 5) : 8)}</div>
    </section>
    ${historia ? `<section class="caja notas historia">
      <h2>Su historia</h2>
      ${historia.apariencia ? `<p><b>Apariencia.</b> ${esc(historia.apariencia)}</p>` : ''}
      ${historia.personalidad ? `<p><b>Personalidad.</b> ${esc(historia.personalidad)}</p>` : ''}
      ${historia.texto ? historia.texto.split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('') : ''}
    </section>` : ''}`;

  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(ch.name || 'Ficha')} · Ficha D&amp;D</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700;900&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=EB+Garamond:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono:wght@400;600&family=Raleway:wght@500;600;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head>
<body class="${[liga ? 'liga' : '', opciones.detalle ? 'detalle' : ''].filter(Boolean).join(' ')}">
<div class="barra">${conjuros.length ? `<label class="opc"><input type="checkbox" ${opciones.detalle ? 'checked' : ''} onchange="document.body.classList.toggle('detalle', this.checked)"> Incluir la descripción de conjuros y trucos</label>` : ''}<span>Ficha lista. En el diálogo de impresión elige <b>Guardar como PDF</b>, tamaño <b>A4</b> y activa <b>Gráficos de fondo</b>.</span><button onclick="window.print()">Guardar como PDF</button></div>
<main class="hoja">
  ${cabecera}
  ${combate}
  <div class="cols">
    <div class="col-izq">${caracteristicas}${habilidades}${siempre}${competencias}</div>
    <div class="col-der">${ataques}${magiaHtml}</div>
  </div>
  ${rasgosHtml}
  ${grimorioHtml}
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
export function abrirFicha(ch, opciones = {}) {
  const w = abrirPestana('', '_blank');
  if (!w) return false;
  w.document.open();
  w.document.write(fichaHtml(ch, opciones));
  w.document.close();
  return true;
}

const CSS = `
:root {
  --tinta: #221a2b; --tenue: #6b5d73; --oro: #8a6510; --oro2: #c9a227; --vio: #4c1d95; --vio2: #7c3aed; --perg: #fbf6ea; --linea: #ddcfae;
  --rojo: #9f1239; --rojo2: #e11d48; --azul: #1e40af; --azul2: #3b82f6; --verde: #047857; --verde2: #10b981; --teal: #0f766e; --ambar: #b45309; --indigo: #4338ca; --cafe: #92400e;
}
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; background: #2a2131; color: var(--tinta); font-family: 'EB Garamond', Georgia, serif; font-size: 9.5pt; line-height: 1.28; }
.barra { position: sticky; top: 0; z-index: 2; display: flex; gap: 12px; align-items: center; justify-content: center; flex-wrap: wrap; padding: 10px; background: #120b18; color: #ece3ce; font-size: 14px; }
.barra button { padding: 8px 16px; border: 1px solid #e8c468; border-radius: 4px; background: #c9a227; color: #120b18; font: 600 13px 'JetBrains Mono', monospace; cursor: pointer; }
.hoja { width: 210mm; min-height: 297mm; margin: 16px auto; padding: 8mm 9mm; background: var(--perg);
  background-image: radial-gradient(circle at 12% 8%, rgba(201,162,39,.08), transparent 38%), radial-gradient(circle at 92% 88%, rgba(124,58,237,.06), transparent 45%);
  box-shadow: 0 10px 40px rgba(0,0,0,.5); }
h1, h2, h3, h4 { margin: 0; }

/* Cabecera: banda oscura compacta con retrato pequeño */
.cab { display: grid; grid-template-columns: 22mm 1fr auto; gap: 4mm; align-items: center; padding: 3mm 4mm; border-radius: 3mm;
  background: linear-gradient(120deg, #1d1029 0%, #3b1a63 55%, #5b2a86 100%); color: #f4ead2; border: 1px solid #c9a227; box-shadow: inset 0 0 0 1px rgba(201,162,39,.35); }
.retrato { width: 22mm; height: 22mm; border-radius: 50%; overflow: hidden; border: 2px solid #e8c468; box-shadow: 0 0 0 1.5px #1d1029, 0 0 0 2.5px #c9a227; background: #2a1a3a; }
.retrato img { width: 100%; height: 100%; object-fit: cover; display: block; }
.retrato.vacio { display: grid; place-items: center; font: 900 16pt 'Cinzel', serif; color: #e8c468; }
.sello { margin: 0; font: 600 6.5pt 'JetBrains Mono', monospace; letter-spacing: .2em; text-transform: uppercase; color: #e8c468; }
h1 { font: 900 22pt/1 'Cinzel', serif; letter-spacing: .03em; color: #fff7df; margin: .8mm 0 .6mm; text-shadow: 0 1px 0 rgba(0,0,0,.4); }
.linea { margin: 0; font: 600 11.5pt 'Cormorant Garamond', serif; color: #f4ead2; }
.linea b { color: #fde68a; }
.linea.tenue { font: italic 500 10pt 'Cormorant Garamond', serif; color: #d6c8e6; }
.cab-der { display: flex; align-items: center; gap: 3mm; }
.logo-liga { height: 14mm; width: auto; }
.escudo-fac { height: 18mm; width: auto; filter: drop-shadow(0 1px 2px rgba(0,0,0,.4)); }
.lema { margin: 1.5mm 0 0; text-align: center; font: italic 600 10.5pt 'Cormorant Garamond', serif; color: var(--oro); }
.nivel-sello { display: grid; justify-items: center; width: 17mm; height: 17mm; align-content: center; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #f7d774, #b8860b); color: #2a1606; box-shadow: 0 0 0 1.5px #1d1029, 0 0 0 2.5px #e8c468; }
.nivel-sello span { font: 600 5.5pt 'JetBrains Mono', monospace; letter-spacing: .15em; text-transform: uppercase; }
.nivel-sello b { font: 900 15pt/1 'Cinzel', serif; }

/* Fila de combate con un color por dato */
.combate { display: grid; grid-template-columns: repeat(7, 1fr); gap: 1.8mm; margin: 3mm 0; }
.stat { --c: var(--vio2); display: grid; justify-items: center; align-content: start; gap: .2mm; padding: 1.5mm 1mm 1.8mm; text-align: center; border-radius: 2mm; background: #fff; border: 1px solid var(--linea); border-top: 2.5mm solid var(--c); }
.stat span { font: 600 5.8pt 'JetBrains Mono', monospace; letter-spacing: .06em; text-transform: uppercase; color: var(--tenue); }
.stat b { font: 700 15pt/1.15 'Cinzel', serif; color: var(--c); }
.stat small { font-size: 6.8pt; color: var(--tenue); line-height: 1.05; }
.st-ca { --c: var(--azul); } .st-pg { --c: var(--rojo); } .st-dg { --c: #be123c; } .st-ini { --c: var(--ambar); } .st-vel { --c: var(--verde); } .st-comp { --c: var(--vio); } .st-per { --c: var(--teal); }

.cols { display: grid; grid-template-columns: 60mm 1fr; gap: 3mm; align-items: start; }
.col-izq, .col-der { display: grid; gap: 2.5mm; }
.cars { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5mm; }
.car { display: grid; justify-items: center; padding: 1.2mm .8mm 1.5mm; border-radius: 2mm; background: linear-gradient(180deg, #fff, #f6efff); border: 1px solid #d8c8f0; text-align: center; }
.car span { font: 600 5.8pt 'JetBrains Mono', monospace; text-transform: uppercase; letter-spacing: .05em; color: var(--tenue); }
.car b { font: 700 14pt/1.1 'Cinzel', serif; color: var(--vio); }
.car em { font: 600 7.5pt 'JetBrains Mono', monospace; font-style: normal; padding: 0 1.8mm; border-radius: 2mm; background: #fff; border: 1px solid var(--oro2); color: var(--oro); }
.car small { margin-top: .6mm; font-size: 7.3pt; color: var(--tenue); }
.car small.comp { color: var(--vio); font-weight: 700; }
.car small.comp::before { content: '● '; }
.car .vent { display: inline-block; margin-left: 1mm; padding: 0 .8mm; border-radius: .6mm; background: var(--oro2); color: #2a1606; font: 700 5.8pt/1.4 'JetBrains Mono', monospace; font-style: normal; }
.car .vent.si { background: #fff; color: var(--oro); border: 1px solid var(--oro2); }
.vent-salv { grid-column: 1 / -1; margin: .5mm 0 0; padding-left: 3.5mm; font-size: 7.6pt; color: var(--tinta); }
.vent-salv li { margin-bottom: .2mm; }

/* Cajas con banda de color por sección */
.caja { --c: var(--oro); --c2: var(--oro2); border: 1px solid var(--linea); border-radius: 2mm; padding: 0 2.5mm 2.2mm; background: rgba(255,255,255,.75); break-inside: avoid; overflow: hidden; }
.caja h2 { margin: 0 -2.5mm 1.6mm; padding: 1.2mm 2.5mm; font: 700 8.5pt 'Cinzel', serif; letter-spacing: .12em; text-transform: uppercase; color: #fff; background: linear-gradient(90deg, var(--c), var(--c2)); }
.c-hab { --c: var(--teal); --c2: #14b8a6; }
.c-siempre { --c: var(--verde); --c2: var(--verde2); }
.c-comp { --c: var(--cafe); --c2: #d97706; }
.c-atq { --c: var(--rojo); --c2: var(--rojo2); }
.c-mag { --c: var(--vio); --c2: var(--vio2); }
.c-ras { --c: #7c5a10; --c2: var(--oro2); }
.notas, .casa { --c: #57534e; --c2: #a8a29e; }
.habs { list-style: none; margin: 0; padding: 0; display: grid; gap: .1mm; }
.habs li { display: grid; grid-template-columns: 2.8mm 6.5mm 1fr; align-items: baseline; gap: .8mm; font-size: 8.8pt; }
.habs li i { width: 2mm; height: 2mm; border-radius: 50%; border: 1px solid var(--tenue); align-self: center; }
.habs li.comp i { background: var(--teal); border-color: var(--teal); }
.habs li.per i { background: var(--oro2); border-color: var(--oro); transform: rotate(45deg); border-radius: .3mm; }
.habs li.comp, .habs li.per { font-weight: 600; }
.habs li b { font: 600 8pt 'JetBrains Mono', monospace; text-align: right; color: var(--teal); }
.habs li small { color: var(--tenue); font-size: 6.8pt; font-weight: 400; }
.pie { margin: 1.2mm 0 0; font: 6.5pt 'JetBrains Mono', monospace; color: var(--tenue); }
.txt { margin: 0 0 .9mm; font-size: 8.8pt; }
.txt b { font: 700 7pt 'JetBrains Mono', monospace; text-transform: uppercase; letter-spacing: .04em; color: var(--c); margin-right: .8mm; }
.txt.libros { font-size: 7.8pt; color: var(--tenue); }
.pasivas { list-style: none; margin: .5mm 0 0; padding: 0; display: grid; gap: .5mm; }
.pasivas li { font-size: 8.6pt; line-height: 1.15; padding-left: 2mm; border-left: 1.5px solid var(--verde2); }
.pasivas li b { color: var(--verde); }
.pasivas li span { color: var(--tenue); font-style: italic; }
table { width: 100%; border-collapse: collapse; font-size: 8.8pt; }
th { font: 600 6pt 'JetBrains Mono', monospace; text-transform: uppercase; letter-spacing: .06em; color: var(--tenue); text-align: left; padding: 0 1mm .8mm; border-bottom: 1px solid var(--linea); }
td { padding: .8mm 1mm; border-bottom: 1px dotted var(--linea); vertical-align: top; }
tbody tr:nth-child(even) td { background: rgba(0,0,0,.025); }
td small { display: block; font-size: 7pt; color: var(--tenue); line-height: 1.1; }
td.num { font: 600 8.5pt 'JetBrains Mono', monospace; white-space: nowrap; color: var(--azul); }
td.dmg { color: var(--rojo); }
.magia-cab { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5mm; margin-bottom: 1.5mm; }
.magia-cab div { display: grid; justify-items: center; padding: 1mm; border-radius: 2mm; background: linear-gradient(180deg, #fff, #f3ecff); border: 1px solid #d8c8f0; }
.magia-cab span { font: 600 5.8pt 'JetBrains Mono', monospace; text-transform: uppercase; color: var(--tenue); }
.magia-cab b { font: 700 13pt 'Cinzel', serif; color: var(--vio); }
.slots { display: flex; flex-wrap: wrap; gap: 1mm 3.5mm; margin-bottom: 1.5mm; }
.espacios { display: flex; align-items: center; gap: .8mm; font: 600 7pt 'JetBrains Mono', monospace; color: var(--vio); }
.espacios span { margin-right: .6mm; }
.orbe { display: inline-block; width: 3.2mm; height: 3.2mm; border-radius: 50%; border: 1.2px solid var(--vio2); background: radial-gradient(circle at 35% 30%, #fff, #e9ddff); vertical-align: middle; }
.orbe.peq { width: 2.4mm; height: 2.4mm; border-color: var(--oro); background: #fff; margin-left: .5mm; }
.conjuros { columns: 3; column-gap: 3mm; margin-top: 1.5mm; }
.nivel { break-inside: avoid; margin-bottom: 1.5mm; }
.nivel h3 { font: 700 7.5pt 'Cinzel', serif; color: #fff; background: var(--vio2); display: inline-block; padding: .2mm 1.8mm; border-radius: 1mm; letter-spacing: .08em; text-transform: uppercase; margin-bottom: .6mm; }
.nivel ul { list-style: none; margin: 0; padding: 0; }
.nivel li { font-size: 8.8pt; line-height: 1.15; margin-bottom: .5mm; }
.nivel li small { display: block; font-size: 6.8pt; color: var(--tenue); }
.tag { display: inline-grid; place-items: center; width: 3mm; height: 3mm; margin-left: .8mm; border-radius: .6mm; font: 700 5.5pt 'JetBrains Mono', monospace; font-style: normal; color: #fff; vertical-align: middle; }
.tag.c { background: var(--vio2); } .tag.r { background: var(--oro); }
.nivel h3 { background: var(--n, var(--vio2)); }
/* Conjuros de la lista o del libro que hoy no llevas preparados: compactos, sin repetir los de arriba */
.reserva { margin-top: 1.5mm; padding-top: 1.2mm; border-top: 1px dashed var(--linea); break-inside: avoid; }
.reserva h3 { margin: 0 0 .6mm; font: 700 7pt 'Cinzel', serif; letter-spacing: .08em; text-transform: uppercase; color: var(--tenue); }
.reserva p { margin: 0; font-size: 8pt; line-height: 1.35; color: var(--tenue); }
.reserva span { display: inline-block; margin-right: 2.5mm; white-space: nowrap; }
.reserva .rnv { display: inline-block; min-width: 3mm; margin-right: .6mm; font: 700 6pt 'JetBrains Mono', monospace; font-style: normal; color: var(--vio2); }
/* Descripción de conjuros (opcional): mismo color y código que en la lista */
body:not(.detalle) .solo-detalle { display: none; }
.cod { display: inline-block; min-width: 5mm; margin-left: 1mm; padding: 0 1mm; border-radius: 1mm; background: var(--n); color: #fff; font: 700 5.8pt/1.5 'JetBrains Mono', monospace; font-style: normal; text-align: center; vertical-align: middle; }
.grimorio { margin-top: 3mm; break-inside: auto; }
@media screen { body.detalle .grimorio { margin-top: 8mm; padding-top: 6mm; border-top: 1.5px dashed var(--linea); } }
.grim-col { columns: 2; column-gap: 4mm; column-rule: 1px solid var(--linea); }
.grimorio article { break-inside: avoid; margin-bottom: 2mm; padding-left: 2mm; border-left: 2.5px solid var(--n); }
.grimorio h4 { margin: 0; font: 700 9.5pt/1.2 'Cormorant Garamond', serif; color: var(--tinta); }
.grimorio h4 .cod { margin: 0 .8mm 0 0; }
.grimorio h4 small { font: italic 500 7.5pt 'Cormorant Garamond', serif; color: var(--tenue); }
.grimorio .meta { display: flex; flex-wrap: wrap; gap: .8mm; align-items: center; margin: .4mm 0 .4mm; }
.grimorio .meta small { font: 400 6.3pt 'JetBrains Mono', monospace; color: var(--tenue); }
.grimorio p { margin: 0; font-size: 8.4pt; line-height: 1.22; }
.grimorio .dato { font: 600 6.8pt 'JetBrains Mono', monospace; color: var(--n); margin-bottom: .4mm; }
.grimorio .req { margin-top: .5mm; font-size: 7.2pt; color: var(--tenue); }
.grimorio .pies { margin-top: .4mm; font: italic 600 7.6pt 'Cormorant Garamond', serif; color: var(--n); }
.barra .opc { display: flex; align-items: center; gap: 6px; cursor: pointer; }
.barra .opc input { width: 16px; height: 16px; accent-color: #c9a227; }

/* Rasgos: tres columnas, borde de color según de dónde vienen */
.rasgos { margin-top: 3mm; break-inside: auto; }
.rasgos-col { columns: 3; column-gap: 3.5mm; column-rule: 1px solid var(--linea); }
.rasgos article { --k: var(--oro2); break-inside: avoid; margin-bottom: 2mm; padding-left: 2mm; border-left: 2px solid var(--k); }
.rasgos article.k-species { --k: var(--teal); } .rasgos article.k-class { --k: var(--vio2); } .rasgos article.k-subclass { --k: var(--indigo); }
.rasgos article.k-background { --k: var(--cafe); } .rasgos article.k-feat, .rasgos article.k-custom { --k: var(--oro2); } .rasgos article.k-liga { --k: var(--rojo2); }
.rasgos h4 { font: 700 9.5pt/1.15 'Cormorant Garamond', serif; color: var(--tinta); }
.rasgos .meta { display: flex; flex-wrap: wrap; gap: .8mm; align-items: center; margin: .4mm 0 .6mm; }
.rasgos .meta small { font: 400 6.3pt 'JetBrains Mono', monospace; color: var(--tenue); }
.coste, .usos { font: 600 6pt 'JetBrains Mono', monospace; font-style: normal; text-transform: uppercase; letter-spacing: .04em; padding: .2mm 1.2mm; border-radius: 1mm; color: #fff; background: #78716c; }
.co-1A { background: var(--rojo2); } .co-BA { background: var(--ambar); } .co-1R { background: #0891b2; } .co-Gratis { background: var(--verde2); } .co-1Turno { background: var(--indigo); } .co-Pasiva { background: #78716c; }
.usos { background: #fff; color: var(--oro); border: 1px solid var(--oro2); }
.rasgos p { margin: 0; font-size: 8.4pt; line-height: 1.22; }
.rasgos .pies { margin-top: .5mm; font: italic 600 7.6pt 'Cormorant Garamond', serif; color: var(--k); }
.notas { margin-top: 2.5mm; }
.casa { margin-top: 2.5mm; } .casa ul { margin: 0; padding-left: 4mm; columns: 2; column-gap: 6mm; font-size: 8.5pt; } .casa li { break-inside: avoid; margin-bottom: .5mm; }
.baul p { margin: 0 0 1mm; font-size: 8.6pt; line-height: 1.3; }
.baul b { font: 600 7pt 'JetBrains Mono', monospace; letter-spacing: .08em; text-transform: uppercase; color: var(--oro); margin-right: 1.5mm; }
.renglones { display: grid; gap: 5.5mm; padding-top: 2mm; }
.renglones i { border-bottom: 1px solid var(--linea); }
footer { margin-top: 3mm; text-align: center; font: 6.5pt 'JetBrains Mono', monospace; letter-spacing: .12em; text-transform: uppercase; color: var(--tenue); }
/* Liga de Aventureros: verde bosque, cobre y crema */
body.liga { --oro: #a8722f; --oro2: #D29A50; --vio: #2C5530; --vio2: #578C46; --perg: #f6f5ef; --linea: #d6d9cc; }
body.liga .hoja { background-image: radial-gradient(circle at 12% 8%, rgba(210,154,80,.08), transparent 38%), radial-gradient(circle at 92% 88%, rgba(87,140,70,.08), transparent 45%); }
body.liga .cab { background: linear-gradient(120deg, #0C1E18 0%, #163a2b 60%, #1f4a33 100%); border-color: #D29A50; }
body.liga .sello { color: #E9BE7A; font-family: 'Raleway', sans-serif; font-weight: 700; letter-spacing: .25em; }
body.liga h1 { font-family: 'Cormorant Garamond', serif; font-style: italic; font-weight: 700; font-size: 26pt; color: #fff; }
body.liga .linea b { color: #E9BE7A; }
body.liga .retrato { background: #163a2b; border-color: #E9BE7A; box-shadow: 0 0 0 1.5px #0C1E18, 0 0 0 2.5px #D29A50; }
body.liga .retrato.vacio { color: #E9BE7A; }
body.liga .linea.tenue { color: #c9d3c4; }
body.liga .nivel-sello { background: radial-gradient(circle at 35% 30%, #f0c78a, #a8722f); box-shadow: 0 0 0 1.5px #0C1E18, 0 0 0 2.5px #E9BE7A; }
body.liga .caja h2 { font-family: 'Raleway', sans-serif; font-weight: 700; letter-spacing: .2em; }
body.liga .c-mag { --c: #2C5530; --c2: #578C46; }
body.liga .c-ras { --c: #7a5220; --c2: #D29A50; }
body.liga .car, body.liga .magia-cab div { background: linear-gradient(180deg, #fff, #eef5ea); border-color: #c9dbbf; }
body.liga .car b, body.liga .magia-cab b { color: #2C5530; }
body.liga .rasgos h4 { font-family: 'Cormorant Garamond', serif; font-style: italic; }
@media screen and (max-width: 230mm) { .hoja { margin: 0; } body { overflow-x: auto; } }
@media print {
  @page { size: A4 portrait; margin: 8mm 9mm; }
  html, body { background: var(--perg); }
  .barra { display: none; }
  .hoja { margin: 0; padding: 0; box-shadow: none; width: auto; min-height: 0; background: none; }
  .caja h2 { break-after: avoid; }
  /* El detalle de conjuros empieza siempre en una hoja nueva */
  .grimorio { break-before: page; page-break-before: always; margin-top: 0; }
}
`;

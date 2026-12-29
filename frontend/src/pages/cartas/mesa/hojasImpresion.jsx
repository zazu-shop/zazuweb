// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\mesa\hojasImpresion.jsx
// Arma las hojas para imprimir un mapa a tamaño real y abre el cuadro de impresión del navegador (desde ahí también
// se guarda como PDF para llevarlo a una imprenta). Se imprime desde un marco oculto de esta misma página, así no
// depende de que el navegador deje abrir ventanas nuevas.
//   · Alta calidad: el dibujo va en vectores (nítido a cualquier tamaño), en A4, A3 o A2, con la versión del DM y
//     la hoja de fichas para recortar.
//   · Gratis: A4 partido en hojas, en calidad de pantalla (100 ppp) y con la marca de Zazu.
// Si el mapa no entra en una hoja, sale partido: cada hoja dice su fila y columna, y la primera trae el índice.
import { renderToStaticMarkup } from 'react-dom/server';
import { MapaSvg, FichaImpresa, SiluetaImpresa, siluetaDe, siluetaGrande, planHojas, mmDe, cm, MARGEN_MM, PAPELES, TAMANOS_CASILLA } from './mapaImpreso';

const C = 48; // unidades por casilla en el dibujo (el tamaño real lo pone el milímetro de cada hoja)
const PPP_GRATIS = 100;
const escapar = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Una imagen (de la caché de arte o de la base) como data URL: el dibujo en canvas no puede leer direcciones externas
async function comoDataUrl(src) {
  if (!src || src.startsWith('data:')) return src || null;
  try {
    const b = await (await fetch(src)).blob();
    return await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(null); r.readAsDataURL(b); });
  } catch { return null; }
}

// Versión gratis: el mapa pasa a una imagen de 100 ppp con la marca de Zazu repetida en diagonal
async function rasterizar(svgTexto, ancho, alto, mm) {
  const escala = Math.min(PPP_GRATIS / 25.4 * mm / C, Math.sqrt(36e6 / (ancho * alto))); // como mucho ~36 megapíxeles
  const w = Math.max(1, Math.round(ancho * escala)); const h = Math.max(1, Math.round(alto * escala));
  const url = URL.createObjectURL(new Blob([svgTexto], { type: 'image/svg+xml' }));
  try {
    const img = await new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error('No se pudo preparar el mapa.')); i.src = url; });
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(img, 0, 0, w, h);
    // Marca: «Zazu · versión gratis» en diagonal, suave pero visible al imprimir
    const paso = Math.max(160, Math.round((PPP_GRATIS / 25.4) * 70));
    g.save(); g.globalAlpha = 0.16; g.fillStyle = '#ffffff'; g.strokeStyle = '#000000'; g.lineWidth = 2;
    g.font = `700 ${Math.round(paso / 7)}px Georgia, serif`; g.textAlign = 'center';
    g.translate(w / 2, h / 2); g.rotate(-Math.PI / 6);
    for (let y = -h; y < h; y += paso * 0.7) for (let x = -w; x < w; x += paso * 1.6) { g.strokeText('ZAZU · versión gratis', x, y); g.fillText('ZAZU · versión gratis', x, y); }
    g.restore();
    return cv.toDataURL('image/png');
  } finally { URL.revokeObjectURL(url); }
}

// Las fichas para recortar, ordenadas en filas dentro de las hojas del papel elegido
function hojasDeFichas(fichas, mm, papel) {
  const P = PAPELES[papel] || PAPELES.a4;
  const util = P.w - 2 * MARGEN_MM; const altoUtil = P.h - 2 * MARGEN_MM - 12;
  const hojas = []; let hoja = []; let x = 0; let y = 0; let altoFila = 0;
  const gap = 6;
  for (const f of [...fichas].sort((a, b) => b.tam - a.tam)) {
    const d = f.tam * mm; const alto = d + 7;
    if (x + d > util) { x = 0; y += altoFila + gap; altoFila = 0; }
    if (y + alto > altoUtil) { hojas.push(hoja); hoja = []; x = 0; y = 0; altoFila = 0; }
    hoja.push({ f, x, y, d });
    x += d + gap; altoFila = Math.max(altoFila, alto);
  }
  if (hoja.length) hojas.push(hoja);
  return hojas;
}

/**
 * opciones: { tam: 'compacto'|'estandar'|'grande', papel: 'a4'|'a3'|'a2', version: 'jugadores'|'dm', conFichas,
 *             rejilla, ahorro, recortables, estiloFichas: 'redonda'|'silueta', detalle (más píxeles), alta }  (sin alta: A4, versión de jugadores, sin recortables)
 * Devuelve el número de hojas.
 */
export async function imprimirMapa({ nv, fichas = [], fondo = null, opciones = {} }) {
  const alta = !!opciones.alta;
  const tam = opciones.tam || 'estandar'; const mm = mmDe(tam);
  const papel = alta ? (opciones.papel || 'a4') : 'a4';
  const version = alta ? (opciones.version || 'jugadores') : 'jugadores';
  const plan = planHojas(nv.w, nv.h, mm, papel);
  const W = nv.w * C; const H = nv.h * C;
  const fondoUrl = await comoDataUrl(fondo);
  const detalle = alta && opciones.detalle !== false ? mm : 0; // más píxeles al agrandar (Scale2x), solo en alta calidad
  const svg = renderToStaticMarkup(<MapaSvg nv={nv} C={C} version={version} fichas={fichas} conFichas={opciones.conFichas !== false} rejilla={opciones.rejilla !== false} ahorro={!!opciones.ahorro} fondo={fondoUrl} id="impreso" mmCasilla={detalle} />);
  // El dibujo va una sola vez (como símbolo) y cada hoja muestra su parte: el documento no crece con las hojas
  const interior = alta
    ? svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
    : `<image href="${await rasterizar(svg, W, H, mm)}" width="${W}" height="${H}" preserveAspectRatio="none" style="image-rendering:pixelated"/>`;
  const nombre = escapar(nv.nombre || 'Mapa');
  const tamNombre = TAMANOS_CASILLA.find((t) => t.id === tam)?.nombre || 'Estándar';
  const pie = (txt) => `<div class="pie">${txt} · casilla de ${String(mm).replace('.', ',')} mm = 5 pies${alta ? '' : ' · Zazu, versión gratis'} · imprime al 100 % (tamaño real)</div>`;
  const pw = plan.pw; const ph = plan.ph;
  const paginas = [];

  // Índice para armar el mapa cuando va en varias hojas
  if (plan.hojas > 1) {
    const anchoI = pw - 2 * MARGEN_MM; const altoI = ph - 2 * MARGEN_MM - 30;
    const k = Math.min(anchoI / W, altoI / H);
    const celdas = [];
    for (let iy = 0; iy < plan.ny; iy++) for (let ix = 0; ix < plan.nx; ix++) {
      const x0 = ix * plan.col * C; const y0 = iy * plan.fil * C;
      const w = Math.min(plan.col, nv.w - ix * plan.col) * C; const h = Math.min(plan.fil, nv.h - iy * plan.fil) * C;
      celdas.push(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="rgba(255,255,255,.08)" stroke="#e11d48" stroke-width="${C * 0.12}"/><text x="${x0 + w / 2}" y="${y0 + h / 2}" text-anchor="middle" dominant-baseline="middle" font-size="${C * 1.1}" font-family="Georgia,serif" fill="#fff" stroke="#000" stroke-width="${C * 0.06}">${iy * plan.nx + ix + 1}</text>`);
    }
    paginas.push(`<section class="hoja"><div class="area" style="left:${MARGEN_MM}mm;top:${MARGEN_MM}mm;width:${anchoI}mm">
      <h1>${nombre}</h1>
      <p>${plan.hojas} hojas ${PAPELES[papel].nombre} (${plan.orient}) · ${nv.w} × ${nv.h} casillas · armado mide ${cm(plan.anchoMm)} × ${cm(plan.altoMm)} · tamaño ${tamNombre}.</p>
      <p>Recorta el margen blanco de cada hoja por las marcas de las esquinas y únelas por el número: van de izquierda a derecha y de arriba abajo.</p>
      <svg viewBox="0 0 ${W} ${H}" width="${W * k}mm" height="${H * k}mm"><use href="#mapa" width="${W}" height="${H}"/>${celdas.join('')}</svg>
    </div>${pie('Índice')}</section>`);
  }
  for (let iy = 0; iy < plan.ny; iy++) for (let ix = 0; ix < plan.nx; ix++) {
    const cols = Math.min(plan.col, nv.w - ix * plan.col); const fils = Math.min(plan.fil, nv.h - iy * plan.fil);
    const n = iy * plan.nx + ix + 1;
    const wmm = cols * mm; const hmm = fils * mm;
    const marcas = [[0, 0], [wmm, 0], [0, hmm], [wmm, hmm]].map(([x, y]) => `<i class="marca" style="left:${MARGEN_MM + x}mm;top:${MARGEN_MM + y}mm"></i>`).join('');
    paginas.push(`<section class="hoja"><div class="area" style="left:${MARGEN_MM}mm;top:${MARGEN_MM}mm;width:${wmm}mm;height:${hmm}mm">
      <svg viewBox="${ix * plan.col * C} ${iy * plan.fil * C} ${cols * C} ${fils * C}" width="${wmm}mm" height="${hmm}mm" preserveAspectRatio="none"><use href="#mapa" width="${W}" height="${H}"/></svg>
    </div>${marcas}${pie(plan.hojas > 1 ? `${nombre} · hoja ${n} de ${plan.hojas} (fila ${iy + 1}, columna ${ix + 1})` : nombre)}</section>`);
  }
  // Fichas de PNJ y monstruos para recortar (alta calidad)
  const paraRecortar = fichas.filter((f) => version === 'dm' || !f.oculto);
  if (alta && opciones.recortables && paraRecortar.length) {
    const P = PAPELES[papel];
    hojasDeFichas(paraRecortar, mm, papel).forEach((hoja, i, todas) => {
      const fichasSvg = hoja.map(({ f, x, y, d }) => {
        const ficha = renderToStaticMarkup(opciones.estiloFichas === 'silueta'
          ? <SiluetaImpresa f={f} d={f.tam * C} mmLado={detalle ? d : 0} />
          : <FichaImpresa f={f} C={C} cx={(f.tam * C) / 2} cy={(f.tam * C) / 2} mmCasilla={detalle} />);
        return `<div class="ficha" style="left:${MARGEN_MM + x}mm;top:${MARGEN_MM + 12 + y}mm;width:${d}mm"><svg width="${d}mm" height="${d}mm" viewBox="0 0 ${f.tam * C} ${f.tam * C}">${ficha}</svg><span>${escapar(String(f.nombre || '').slice(0, 22))}</span></div>`;
      }).join('');
      paginas.push(`<section class="hoja" style="width:${P.w}mm;height:${P.h}mm"><div class="area" style="left:${MARGEN_MM}mm;top:${MARGEN_MM}mm"><h1>Fichas para recortar · ${nombre}</h1></div>${fichasSvg}${pie(`Fichas ${i + 1} de ${todas.length} · ${opciones.estiloFichas === 'silueta' ? 'recórtalas por el contorno oscuro' : 'recórtalas por el borde de color'} y pégalas en cartón o en una base`)}</section>`);
    });
  }

  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${nombre} · para imprimir</title><style>
    @page { size: ${pw}mm ${ph}mm; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    html, body { margin: 0; padding: 0; background: #fff; }
    .hoja { position: relative; width: ${pw}mm; height: ${ph}mm; overflow: hidden; page-break-after: always; break-after: page; }
    .hoja:last-child { page-break-after: auto; break-after: auto; }
    .area { position: absolute; }
    .area svg { display: block; }
    .marca { position: absolute; width: 6mm; height: 6mm; margin: -3mm 0 0 -3mm; background: linear-gradient(#000, #000) center / 100% .2mm no-repeat, linear-gradient(#000, #000) center / .2mm 100% no-repeat; }
    .ficha { position: absolute; text-align: center; }
    .ficha svg { display: block; }
    .ficha span { display: block; margin-top: .8mm; font: 7pt Georgia, serif; color: #1c1917; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .pie { position: absolute; left: ${MARGEN_MM}mm; right: ${MARGEN_MM}mm; bottom: 3mm; font: 8pt Georgia, serif; color: #57534e; }
    h1 { margin: 0 0 3mm; font: 700 16pt Georgia, serif; color: #1c1917; }
    p { margin: 0 0 2mm; font: 10pt Georgia, serif; color: #292524; }
  </style></head><body>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="mapa" viewBox="0 0 ${W} ${H}">${interior}</symbol></svg>
  ${paginas.join('\n')}
  </body></html>`;

  // Marco oculto: se escribe el documento, se espera a que cargue y se abre el cuadro de impresión
  const marco = document.createElement('iframe');
  marco.setAttribute('aria-hidden', 'true'); marco.title = 'Mapa para imprimir';
  Object.assign(marco.style, { position: 'fixed', right: '0', bottom: '0', width: '1px', height: '1px', border: '0', opacity: '0' });
  document.body.appendChild(marco);
  const doc = marco.contentDocument;
  doc.open(); doc.write(html); doc.close();
  await new Promise((ok) => (doc.readyState === 'complete' ? ok() : marco.addEventListener('load', ok, { once: true })));
  await new Promise((ok) => setTimeout(ok, 250));
  marco.contentWindow.focus();
  marco.contentWindow.print();
  setTimeout(() => marco.remove(), 60000); // se quita después (algunos navegadores imprimen en segundo plano)
  return paginas.length;
}

/** Las fichas como imagen PNG de fondo transparente (siluetas con su contorno de corte), a 300 ppp y a tamaño real:
 *  se imprimen en hoja de cualquier color o se llevan a una imprenta. Una sola imagen con todas, en filas. */
export async function descargarFichasPng({ fichas = [], tam = 'estandar', nombre = 'fichas', detalle = true }) {
  const mm = mmDe(tam); const ppmm = 300 / 25.4;
  const ancho = Math.round(190 * ppmm); const gap = Math.round(5 * ppmm);
  const lista = [...fichas].filter((f) => siluetaDe(f.sprite)).sort((a, b) => b.tam - a.tam);
  if (!lista.length) throw new Error('No hay fichas con dibujo para descargar.');
  // Ubicar en filas
  const pos = []; let x = 0; let y = 0; let alto = 0;
  for (const f of lista) {
    const d = Math.round(f.tam * mm * ppmm);
    if (x + d > ancho) { x = 0; y += alto + gap; alto = 0; }
    pos.push({ f, x, y, d }); x += d + gap; alto = Math.max(alto, d);
  }
  const cv = document.createElement('canvas'); cv.width = ancho; cv.height = y + alto;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  for (const { f, x: x0, y: y0, d } of pos) {
    const sil = detalle ? siluetaGrande(f.sprite, d / ppmm) : siluetaDe(f.sprite); const k = d / Math.max(sil.w, sil.h);
    const ox = x0 + (d - sil.w * k) / 2; const oy = y0 + (d - sil.h * k) / 2;
    sil.filas.forEach((fila, py) => fila.forEach((c, px) => { if (c) { g.fillStyle = c; g.fillRect(Math.floor(ox + px * k), Math.floor(oy + py * k), Math.ceil(k), Math.ceil(k)); } }));
  }
  const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `${String(nombre).replace(/[^\p{L}\p{N} _-]/gu, ' ').replace(/\s+/g, ' ').trim() || 'fichas'} - fichas sin fondo.png`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  return lista.length;
}


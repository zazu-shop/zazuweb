// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\biblioteca\ImportarBiblioteca.jsx
// Importa varias entradas a la biblioteca del club desde un .json (por ejemplo, los esqueletos de un libro):
// revisa cada una, la compara con lo publicado (sin crear copias) y publica las nuevas o actualiza las que elijas.
import { useRef, useState } from 'react';
import { LIBROS, LIBROS_NO_PERMITIDOS, libroDe, partesLibro } from '../datos/ligaT3';
import { claveNombre, parecidas } from '../reglas/bibliotecaDiff';
import { tipoDe, revisarReglasClub } from '../reglas/bibliotecaTipos';
import { ListaCambios, olvidarListasClub } from './BibliotecaDnd';
import { actualizarEnBiblioteca, listarBiblioteca, listarBibliotecaConDatos, obtenerDeBiblioteca, publicarEnBiblioteca } from '../../../../lib/cartasService';

// Orden de publicación: las dotes primero (un trasfondo puede usar una como dote de origen)
const ORDEN = { dote: 0, conjuro: 1, especie: 2, clase: 3, subclase: 4, trasfondo: 5 };
const NOMBRE_TIPO = { clase: 'Clase', subclase: 'Subclase', especie: 'Especie', trasfondo: 'Trasfondo', dote: 'Dote', conjuro: 'Conjuro' };

export const PLANTILLA = {
  tipo: 'zazu-biblioteca',
  version: 1,
  ayuda: [
    'Cada entrada: tipo (clase, subclase, especie, trasfondo, dote, conjuro), libro (id de la lista), pagina y datos.',
    'Si la entrada sale igual en varios libros, ponlos separados por coma: "libro": "abh,rhw" (aparece con cualquiera de ellos marcado).',
    'Los textos (desc) van vacíos: cada jugador escribe el suyo con su libro. Sin texto, la carta muestra sus efectos.',
    'Usos: "n" puede ser un número, "prof" (tu competencia) o una característica ("CAR": su modificador, mínimo 1).',
    'Efectos a elegir: "elegir": ["FUE","DES","CON"] (opciones), true (herramienta o idioma libre) o {"nivel":1,"escuelas":["Encantamiento"]} en conjuros.',
    'Subclases: agrega "paraClase" con el id de la clase (barbaro, bardo, clerigo, druida, explorador, guerrero, hechicero, mago, monje, paladin, picaro, brujo).',
    'Trasfondos con dote de origen del club: "featClub": {"nombre": "Nombre exacto de la dote"} (la dote va en el mismo archivo).',
  ],
  libros: Object.fromEntries(LIBROS.map((l) => [l.id, l.name])),
  entradas: [
    {
      tipo: 'especie', libro: 'abh', pagina: 7,
      datos: {
        name: 'Dhampir', size: 'Pequeño o Mediano', speed: 35, darkvision: 60,
        rasgos: [
          { level: 1, name: 'Trepar como araña', cost: 'Pasiva', desc: '', efectos: [{ t: 'velEsp', modo: 'trepar', igualVelocidad: true }] },
          { level: 1, name: 'Rastro de no muerte', cost: 'Pasiva', desc: '', efectos: [{ t: 'resist', texto: 'necrótico' }] },
          { level: 1, name: 'Mordisco vampírico', cost: '1A', desc: '', uses: { n: 'prof', rest: 'DL' } },
        ],
      },
    },
    {
      tipo: 'dote', libro: 'abh', pagina: 11,
      datos: { name: 'Bloodlust', tag: 'Dote general', requisito: { nivel: 4 }, cost: 'Pasiva', desc: '', efectos: [{ t: 'car', elegir: ['FUE', 'DES', 'CON'], n: 1, max: 20 }] },
    },
  ],
};

// Descarga lo publicado en la biblioteca del club (todo o de un libro) en el mismo formato que se importa:
// sirve de respaldo y para revisar qué falta de cada libro
export async function exportarBiblioteca(libro = '') {
  const tipos = Object.keys(ORDEN);
  const listas = await Promise.all(tipos.map((t) => listarBibliotecaConDatos(t).catch(() => [])));
  const entradas = listas.flat()
    .filter((x) => !libro || partesLibro(x.libro).includes(libro))
    .sort((a, b) => (ORDEN[a.tipo] ?? 9) - (ORDEN[b.tipo] ?? 9) || String(a.nombre).localeCompare(String(b.nombre), 'es'))
    .map((x) => ({ tipo: x.tipo, libro: x.libro || '', ...(x.para_clase ? { paraClase: x.para_clase } : {}), version: x.version, datos: x.datos }));
  return {
    tipo: 'zazu-biblioteca', version: 1,
    libro: libro ? libroDe(libro)?.name || libro : 'Toda la biblioteca del club',
    exportado: new Date().toISOString(),
    cuenta: Object.fromEntries(tipos.map((t) => [t, entradas.filter((e) => e.tipo === t).length])),
    entradas,
  };
}

export default function ImportarBiblioteca({ userId }) {
  const archivo = useRef(null);
  const [filas, setFilas] = useState(null);
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [verCambios, setVerCambios] = useState(null);
  const [libroExp, setLibroExp] = useState('');
  const [msgExp, setMsgExp] = useState('');
  if (!userId) return null;
  const descargarBiblioteca = async () => {
    setMsgExp('Juntando la biblioteca…');
    try {
      const j = await exportarBiblioteca(libroExp);
      const blob = new Blob([JSON.stringify(j, null, 1)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `biblioteca-${libroExp || 'club'}-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      setMsgExp(`Listo: ${j.entradas.length} entradas (${Object.entries(j.cuenta).filter(([, n]) => n).map(([t, n]) => `${n} ${NOMBRE_TIPO[t]?.toLowerCase() || t}`).join(', ') || 'ninguna'}).`);
    } catch (e) { setMsgExp(`No se pudo descargar: ${e.message}`); }
  };

  const descargarPlantilla = () => {
    const blob = new Blob([JSON.stringify(PLANTILLA, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'plantilla-biblioteca.json';
    a.click();
    URL.revokeObjectURL(a.href);
  };

  // Lee el archivo, revisa cada entrada y la compara con la biblioteca
  const leer = async (file) => {
    setError(''); setFilas(null); setOcupado(true);
    try {
      let j;
      try { j = JSON.parse(await file.text()); } catch { throw new Error('El archivo no es un .json válido.'); }
      if (j?.tipo !== 'zazu-biblioteca' || !Array.isArray(j.entradas)) throw new Error('Ese archivo no es de la biblioteca (falta "tipo": "zazu-biblioteca" o "entradas").');
      if (j.entradas.length > 200) throw new Error('Máximo 200 entradas por archivo.');
      const publicadas = (await listarBiblioteca(null)) || [];
      const out = [];
      for (const [i, e] of j.entradas.entries()) {
        const adaptador = tipoDe(e?.tipo, e?.paraClase);
        const base = { i, tipo: e?.tipo, paraClase: e?.paraClase || '' };
        if (!adaptador) { out.push({ ...base, nombre: e?.datos?.name || `Entrada ${i + 1}`, estado: 'error', nota: e?.tipo === 'subclase' ? 'Subclase sin "paraClase" válido.' : `Tipo desconocido: «${e?.tipo}».` }); continue; }
        const libro = e.libro ?? e.datos?.libro ?? '';
        if (LIBROS_NO_PERMITIDOS.some((x) => partesLibro(libro).includes(x.id))) { out.push({ ...base, nombre: e?.datos?.name || '', estado: 'error', nota: `«${LIBROS_NO_PERMITIDOS.find((x) => partesLibro(libro).includes(x.id)).name}»: ese libro no se permite.` }); continue; }
        if (libro && (!libroDe(libro) || !partesLibro(libro).every((l) => LIBROS.some((x) => x.id === l)))) { out.push({ ...base, nombre: e?.datos?.name || '', estado: 'error', nota: `Libro desconocido: «${libro}».` }); continue; }
        let datos = adaptador.limpiar({ ...(e.datos || {}), libro, pagina: e.pagina ?? e.datos?.pagina });
        // Dote de origen del club ya publicada: se enlaza desde ahora (así se compara bien)
        if (adaptador.tipo === 'trasfondo' && datos.featClub?.nombre && !datos.featClub.bib) {
          const dote = publicadas.find((x) => x.tipo === 'dote' && x.clave === claveNombre(datos.featClub.nombre));
          if (dote) datos = { ...datos, featClub: { ...datos.featClub, bib: dote.id } };
        }
        const nombre = adaptador.nombre(datos);
        if (claveNombre(nombre).length < 2) { out.push({ ...base, nombre: nombre || `Entrada ${i + 1}`, estado: 'error', nota: 'Le falta el nombre.' }); continue; }
        const mismas = publicadas.filter((x) => x.tipo === adaptador.tipo && (x.para_clase || '') === (adaptador.paraClase || ''));
        const igual = mismas.find((x) => x.clave === claveNombre(nombre));
        // Reglas 2024: lo que no cuadra se avisa (no impide subirla)
        const reglas = revisarReglasClub(adaptador.tipo, datos);
        const fila = { ...base, adaptador, datos, nombre, libro, reglas };
        if (igual) {
          const item = await obtenerDeBiblioteca(igual.id);
          const mismo = item && adaptador.firma(item.datos) === adaptador.firma(datos);
          out.push({ ...fila, item, estado: mismo ? 'igual' : 'distinta', marcada: false, cambios: mismo ? [] : adaptador.diff(item.datos, datos) });
        } else {
          const par = parecidas(nombre, mismas).filter((x) => x.parecido < 1);
          out.push({ ...fila, estado: 'nueva', marcada: true, nota: par.length ? `Parecida a «${par[0].nombre}» (${libroDe(par[0].libro)?.abrev || 'sin libro'}): revisa que no sea la misma.` : '' });
        }
      }
      setFilas(out);
    } catch (e) {
      setError(e.message || 'No se pudo leer el archivo.');
    } finally {
      setOcupado(false);
    }
  };

  // Publica las nuevas marcadas y actualiza las distintas marcadas, en orden (dotes primero)
  const procesar = async () => {
    setOcupado(true);
    const res = [...filas];
    const dotes = {}; // nombre (clave) → id publicado, para resolver featClub de los trasfondos
    res.filter((f) => f.tipo === 'dote' && f.item).forEach((f) => { dotes[claveNombre(f.nombre)] = f.item.id; });
    const orden = res.map((f, k) => k).sort((a, b) => (ORDEN[res[a].tipo] ?? 9) - (ORDEN[res[b].tipo] ?? 9));
    for (const k of orden) {
      const f = res[k];
      if (!f.marcada || !['nueva', 'distinta'].includes(f.estado)) continue;
      let datos = f.datos;
      if (f.tipo === 'trasfondo' && datos.featClub?.nombre && !datos.featClub.bib) {
        let id = dotes[claveNombre(datos.featClub.nombre)];
        if (!id) id = ((await listarBiblioteca('dote')) || []).find((x) => x.clave === claveNombre(datos.featClub.nombre))?.id;
        if (id) datos = { ...datos, featClub: { ...datos.featClub, bib: id } };
      }
      try {
        const r = f.estado === 'nueva'
          ? await publicarEnBiblioteca({ tipo: f.adaptador.tipo, nombre: f.nombre, libro: f.libro, paraClase: f.adaptador.paraClase, datos })
          : await actualizarEnBiblioteca({ id: f.item.id, versionBase: f.item.version, nombre: f.nombre, libro: f.libro, datos, nota: 'Importado desde archivo' });
        if (f.tipo === 'dote') dotes[claveNombre(f.nombre)] = r.id;
        res[k] = { ...f, estado: 'ok', marcada: false, nota: f.estado === 'nueva' ? 'Publicada.' : `Actualizada a la versión ${r.version}.` };
      } catch (e) {
        res[k] = { ...f, estado: 'error', marcada: false, nota: e.message };
      }
      setFilas([...res]);
    }
    olvidarListasClub();
    setOcupado(false);
  };

  const marcar = (k, v) => setFilas(filas.map((f, j) => (j === k ? { ...f, marcada: v } : f)));
  const cuenta = (est) => (filas || []).filter((f) => f.estado === est).length;
  const marcadas = (filas || []).filter((f) => f.marcada).length;

  return (
    <details className="zb-panel zim-plegable" open={abierto || !!filas} onToggle={(e) => setAbierto(e.currentTarget.open)}>
      <summary><span className="zl-sub">Importar a la biblioteca (.json)</span><small className="zc-muted">para cargar un libro entero · solo lo usa quien sube contenido</small></summary>
      <p className="zc-hint">Para cargar varias entradas de golpe (por ejemplo, los esqueletos de un libro). Antes de subir nada te muestra qué es nuevo, qué ya está igual y qué cambiaría.</p>
      <div className="zcp-acc">
        <button className="zc-btn" onClick={() => archivo.current?.click()} disabled={ocupado}>Elegir archivo .json</button>
        <button className="zc-btn zc-btn-ghost" onClick={descargarPlantilla}>Descargar plantilla</button>
        <input ref={archivo} type="file" accept="application/json,.json" hidden onChange={(e) => { if (e.target.files?.[0]) leer(e.target.files[0]); e.target.value = ''; }} />
      </div>
      <p className="zl-sub">Descargar la biblioteca (.json)</p>
      <p className="zc-hint">Lo publicado en el club, en el mismo formato que se importa: para respaldo o para revisar qué falta de un libro.</p>
      <div className="zcp-acc">
        <select value={libroExp} onChange={(e) => setLibroExp(e.target.value)} aria-label="Qué libro descargar">
          <option value="">Todos los libros</option>
          {LIBROS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
        <button className="zc-btn" onClick={descargarBiblioteca}>Descargar biblioteca en .json</button>
      </div>
      {msgExp && <p className="zc-hint" role="status">{msgExp}</p>}
      {error && <p className="zc-warn" role="alert">{error}</p>}
      {ocupado && !filas && <p className="zc-hint">Revisando…</p>}
      {filas && (
        <>
          <p className="zc-hint">{filas.length} entradas: {cuenta('nueva')} nuevas · {cuenta('distinta')} con cambios · {cuenta('igual')} ya iguales{cuenta('error') ? ` · ${cuenta('error')} con error` : ''}{cuenta('ok') ? ` · ${cuenta('ok')} listas` : ''}.</p>
          <div className="zim-lista">
            {filas.map((f, k) => (
              <div key={k} className="zim-fila">
                {['nueva', 'distinta'].includes(f.estado)
                  ? <input type="checkbox" checked={!!f.marcada} disabled={ocupado} onChange={(e) => marcar(k, e.target.checked)} aria-label={`Incluir ${f.nombre}`} />
                  : <span />}
                <div>
                  <span className={`zim-est zim-${f.estado}`}>{{ nueva: 'Nueva', distinta: 'Con cambios', igual: 'Ya igual', error: 'Error', ok: 'Lista' }[f.estado]}</span>{' '}
                  <b>{f.nombre}</b> <small>{NOMBRE_TIPO[f.tipo] || f.tipo}{f.paraClase ? ` de ${f.paraClase}` : ''} · {libroDe(f.libro)?.abrev || 'sin libro'}{f.datos?.pagina ? ` · pág. ${f.datos.pagina}` : ''}{f.adaptador && f.datos ? ` · ${f.adaptador.resumen(f.datos)}` : ''}</small>
                  {f.nota && <small>{f.nota}</small>}
                  {f.reglas?.length > 0 && <small className="zc-warn">Reglas 2024: {f.reglas.join('; ')}.</small>}
                  {f.estado === 'distinta' && (
                    <>
                      <button className="zc-link" onClick={() => setVerCambios(verCambios === k ? null : k)}>{verCambios === k ? 'Ocultar cambios' : `Ver cambios (v${f.item.version} → v${f.item.version + 1})`}</button>
                      {verCambios === k && <ListaCambios cambios={f.cambios} />}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
          <div className="zc-row-end">
            {(() => {
              // Seleccionar todo lo que se puede subir (nuevas y con cambios)
              const subibles = filas.filter((f) => ['nueva', 'distinta'].includes(f.estado));
              if (!subibles.length) return null;
              const todas = subibles.every((f) => f.marcada);
              return (
                <button className="zc-btn" disabled={ocupado} onClick={() => setFilas(filas.map((f) => (['nueva', 'distinta'].includes(f.estado) ? { ...f, marcada: !todas } : f)))}>
                  {todas ? 'Quitar selección' : `Seleccionar todo (${subibles.length})`}
                </button>
              );
            })()}
            {cuenta('distinta') > 0 && (
              <button className="zc-btn" disabled={ocupado} onClick={() => { const todas = filas.filter((f) => f.estado === 'distinta').every((f) => f.marcada); setFilas(filas.map((f) => (f.estado === 'distinta' ? { ...f, marcada: !todas } : f))); }}>
                {filas.filter((f) => f.estado === 'distinta').every((f) => f.marcada) ? 'Desmarcar las con cambios' : `Marcar las ${cuenta('distinta')} con cambios`}
              </button>
            )}
            <button className="zc-btn zc-btn-ghost" onClick={() => setFilas(null)} disabled={ocupado}>Cerrar</button>
            <button className="zc-btn zc-btn-gold" onClick={procesar} disabled={ocupado || !marcadas}>{ocupado ? 'Subiendo…' : `Subir ${marcadas} marcada${marcadas === 1 ? '' : 's'}`}</button>
          </div>
          <p className={`zc-hint ${cuenta('distinta') && !filas.some((f) => f.estado === 'distinta' && f.marcada) ? 'zb-aviso' : ''}`}>Las «con cambios» vienen sin marcar: actualizar cambia lo que usa todo el club (queda en el historial). Para subir una versión nueva de un libro, usa «Marcar las … con cambios». Luego cada jugador las trae con «Traer versiones nuevas».</p>
        </>
      )}
    </details>
  );
}
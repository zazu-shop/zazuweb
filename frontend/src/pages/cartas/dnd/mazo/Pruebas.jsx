// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\mazo\Pruebas.jsx
// Salvaciones, características y habilidades del modo mazo (con las ventajas de rasgos y estados).
import { useState } from 'react';
import { NOMBRE_CAR } from '../datos/caracteristicas';

const masMenos = (n) => (n >= 0 ? `+${n}` : `${n}`);

export default function Pruebas({ pruebas: base, onTirar, estadoVent = { salv: {}, prueba: {} } }) {
  const [todas, setTodas] = useState(false);
  // Ventajas de los estados activos (Furia: FUE; Esquivar: salvaciones de DES)
  const pruebas = {
    ...base,
    salvaciones: base.salvaciones.map((x) => (estadoVent.salv[x.ab] ? { ...x, ventaja: [...(x.ventaja || []), ...estadoVent.salv[x.ab]],
      // la condicional «con Furia activa» ya está cubierta por el estado activo
      ventajaSi: (x.ventajaSi || []).filter((v) => !estadoVent.salv[x.ab].includes(v.fuente)) } : x)),
  };
  const ventPrueba = (ab) => estadoVent.prueba[ab] || [];
  const tirar = (titulo, mod, prueba, desglose, ventaja = 'normal', notas = []) => onTirar({ titulo, tipo: 'golpe', golpe: mod, prueba, desglose, ventaja, notasVentaja: notas });
  const suyas = pruebas.habilidades.filter((h) => h.nivel);
  const resto = pruebas.habilidades.filter((h) => !h.nivel);
  const chipHab = (h) => (
    <button key={h.name} className={`zm-prueba is-${h.nivel || 'nada'}`} onClick={() => tirar(h.name, h.mod, `Prueba de habilidad · ${NOMBRE_CAR[h.ab]}`, h.desglose, ventPrueba(h.ab).length ? 'ventaja' : 'normal', ventPrueba(h.ab).map((f) => `Ventaja por ${f}`))}>
      <span className="zm-prueba-nom">{h.name}<small>{h.ab}{h.nivel === 'pericia' ? ' · pericia' : h.nivel === 'comp' ? ' · competente' : ''}</small></span>
      <b>{masMenos(h.mod)}</b>
    </button>
  );
  return (
    <section className="zm-panel zm-pruebas">
      <p className="eyebrow">Salvaciones y habilidades</p>
      <p className="zm-small">Toca una para tirar el d20. En la tirada eliges Ventaja o Desventaja si hace falta.</p>
      <h4 className="zm-pruebas-tit">Tiradas de salvación</h4>
      <div className="zm-pruebas-salv">
        {pruebas.salvaciones.map((x) => (
          <button key={x.ab} className={`zm-prueba is-${x.comp ? 'comp' : 'nada'}${x.ventaja?.length ? ' has-vent' : x.ventajaSi?.length ? ' has-vent-si' : ''}`}
            onClick={() => tirar(`Salvación de ${NOMBRE_CAR[x.ab]}`, x.mod, 'Tirada de salvación', x.desglose, x.ventaja?.length ? 'ventaja' : 'normal', [...(x.ventaja || []).map((f) => `Ventaja por ${f}`), ...(x.ventajaSi || []).map((v) => `Ventaja ${v.cuando} (${v.fuente})`)])}
            title={[x.comp ? 'Competente' : '', ...(x.ventaja || []).map((f) => `Ventaja: ${f}`), ...(x.ventajaSi || []).map((v) => `Ventaja ${v.cuando}: ${v.fuente}`)].filter(Boolean).join(' · ')}>
            <span className="zm-prueba-nom">{x.ab}{x.comp && <i aria-label="competente">●</i>}{x.ventaja?.length ? <em className="zm-vent" aria-label="con ventaja">V</em> : x.ventajaSi?.length ? <em className="zm-vent is-si" aria-label="ventaja en algunos casos">V*</em> : null}</span>
            <b>{masMenos(x.mod)}</b>
          </button>
        ))}
      </div>
      {(pruebas.salvaciones.some((x) => x.ventaja?.length || x.ventajaSi?.length) || pruebas.ventajasGenerales?.length > 0) && (
        <ul className="zm-ventajas">
          {Object.entries(pruebas.salvaciones.reduce((m, x) => { (x.ventaja || []).forEach((f) => { (m[f] = m[f] || []).push(x.ab); }); return m; }, {}))
            .map(([f, abs]) => <li key={'a' + f}><em className="zm-vent">V</em> <b>{abs.join(', ').replace(/, ([^,]+)$/, ' y $1')}</b> siempre: {f}</li>)}
          {pruebas.salvaciones.flatMap((x) => (x.ventajaSi || []).map((v) => <li key={'c' + x.ab + v.fuente}><em className="zm-vent is-si">V*</em> <b>{NOMBRE_CAR[x.ab]}</b> {v.cuando}: {v.fuente}</li>))}
          {(pruebas.ventajasGenerales || []).map((v) => <li key={'g' + v.fuente}><em className="zm-vent is-si">V*</em> Cualquier salvación {v.cuando}: {v.fuente}</li>)}
        </ul>
      )}
      {suyas.length > 0 && (
        <>
          <h4 className="zm-pruebas-tit">Tus habilidades</h4>
          <div className="zm-pruebas-hab">{suyas.map(chipHab)}</div>
        </>
      )}
      <button className="zm-pruebas-mas" onClick={() => setTodas((v) => !v)} aria-expanded={todas}>
        {todas ? 'Ocultar el resto' : `Ver todas las habilidades y pruebas (${resto.length + 6})`} <span aria-hidden="true">{todas ? '▴' : '▾'}</span>
      </button>
      {todas && (
        <>
          <h4 className="zm-pruebas-tit">Otras habilidades</h4>
          <div className="zm-pruebas-hab">{resto.map(chipHab)}</div>
          <h4 className="zm-pruebas-tit">Pruebas de característica</h4>
          <div className="zm-pruebas-salv">
            {pruebas.caracteristicas.map((x) => (
              <button key={x.ab} className="zm-prueba is-nada" onClick={() => tirar(`Prueba de ${NOMBRE_CAR[x.ab]}`, x.mod, 'Prueba de característica', x.desglose, ventPrueba(x.ab).length ? 'ventaja' : 'normal', ventPrueba(x.ab).map((f) => `Ventaja por ${f}`))}>
                <span className="zm-prueba-nom">{x.ab}</span><b>{masMenos(x.mod)}</b>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

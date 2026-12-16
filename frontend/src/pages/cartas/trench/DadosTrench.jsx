// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\DadosTrench.jsx
// Tirador de Trench Crusade: solo d6. Se preparan los +D/-D (unidad, arma, cobertura, marcas…), se tiran 2d6 + un d6
// por cada D extra y se suman los 2 más altos (o más bajos). Impacto 7+ (12 = crítico) → herida 2d6 - armadura.
import { useEffect, useRef, useState } from 'react';
import { CaraDado, IconoDado } from '../Dados';
import { tirarTC, fmtD, describirD } from './trenchCalc';
import { resultadoHerida } from './trenchData';

const azar6 = () => 1 + Math.floor(Math.random() * 6);

// Botón de sí/no con su efecto en dados
function Opcion({ on, onClick, label, efecto, disabled, nota }) {
  return (
    <button className={`zd-critico zt-op ${on ? 'is-on' : ''}`} onClick={onClick} disabled={disabled} title={nota || ''}>
      <span>{on ? '✓' : ''}</span> {label} <small>{efecto}</small>
    </button>
  );
}

// Contador − n + con su efecto
function Contador({ label, valor, set, min = 0, max = 6, efecto }) {
  return (
    <div className="zd-impactan zt-cont">
      <span>{label} {efecto ? <small>{efecto}</small> : null}</span>
      <button onClick={() => set(Math.max(min, valor - 1))} aria-label={`Menos ${label}`}>−</button>
      <b>{valor > 0 && min < 0 ? `+${valor}` : valor}</b>
      <button onClick={() => set(Math.min(max, valor + 1))} aria-label={`Más ${label}`}>+</button>
    </div>
  );
}

export default function DadosTrench({ tirada, onCerrar, marcaEnemiga = '' }) {
  // tirada: { titulo, modo: 'ataque'|'accion'|'moral'|'d6', arma? }
  const arma = tirada.arma || null;
  const inicial = tirada.modo === 'ataque' ? (arma?.auto ? 'prep-herida' : 'prep-impacto') : tirada.modo === 'd6' ? 'd6' : 'prep-impacto';
  const [fase, setFase] = useState(inicial);
  const [res, setRes] = useState(null);
  const [girando, setGirando] = useState(false);
  const [vista, setVista] = useState([]);
  const [critico, setCritico] = useState(false);
  const timer = useRef(null);

  // Modificadores de impacto
  const [cobertura, setCobertura] = useState(false);
  const [lejos, setLejos] = useState(false);
  const [miedo, setMiedo] = useState(false);
  const [aura, setAura] = useState(false);
  const [caido, setCaido] = useState(false);
  const [horda, setHorda] = useState(0);
  const [libreI, setLibreI] = useState(0);
  // Modificadores de herida
  const [armadura, setArmadura] = useState(0);
  const [corpulento, setCorpulento] = useState(false);
  const [noMuerto, setNoMuerto] = useState(false);
  const [sangre, setSangre] = useState(0);
  const [infeccion, setInfeccion] = useState(0);
  const [libreH, setLibreH] = useState(0);
  const [objDown, setObjDown] = useState(false);

  const esDist = arma?.tipo === 'dist';
  const kwA = arma?.keywords || [];
  const fuego = kwA.includes('FIRE');
  const gas = kwA.includes('GAS');
  const escopeta = kwA.includes('SHOTGUN');
  const perfora = kwA.includes('ARMOUR PIERCING');
  const baseI = arma ? arma.impacto : 0;
  const netImpacto = baseI + (cobertura ? -1 : 0) + (lejos && !escopeta ? -1 : 0) + (miedo ? -1 : 0) + (aura ? -1 : 0) + (caido ? -1 : 0) + horda + libreI;
  const netHerida = (arma?.herida || 0) + (critico ? 1 : 0) + (lejos && escopeta ? -1 : 0) + (objDown && !esDist ? 1 : 0) + (corpulento ? -2 : 0) + (noMuerto && !fuego ? -1 : 0) + sangre + infeccion + libreH;
  // Armadura (número negativo): IGNORE ARMOUR la anula; ARMOUR PIERCING la mejora en 1
  const armaduraEf = arma?.ignoraArmadura ? 0 : perfora ? Math.min(0, armadura + 1) : armadura;

  const tirar = (tipo, netD, fijo = 0) => {
    const r = tipo === 'd6' ? { dados: [azar6()], usados: [0], total: 0 } : tirarTC(netD, fijo);
    if (tipo === 'd6') r.total = r.dados[0];
    setFase(tipo);
    setGirando(true);
    clearInterval(timer.current);
    const inicio = Date.now();
    timer.current = setInterval(() => {
      setVista(r.dados.map(() => azar6()));
      if (Date.now() - inicio > 700) {
        clearInterval(timer.current);
        setGirando(false);
        setVista(r.dados);
        setRes(r);
        if (tipo === 'impacto' && r.total >= 12) setCritico(true);
        if (navigator.vibrate) navigator.vibrate(r.total >= 12 ? [40, 40, 80] : 30);
      }
    }, 60);
  };
  useEffect(() => () => clearInterval(timer.current), []);
  useEffect(() => { if (inicial === 'd6') tirar('d6', 0); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const impacta = res && fase === 'impacto' && (res.total >= 7);
  const herida = res && fase === 'herida' ? resultadoHerida(res.total) : null;
  const objetivoMoral = tirada.modo === 'moral';

  const titulo = {
    'prep-impacto': objetivoMoral ? 'Prueba de moral' : tirada.modo === 'accion' ? 'Preparar acción' : `Preparar ${esDist ? 'disparo' : 'ataque'}`,
    impacto: objetivoMoral ? 'Prueba de moral' : tirada.modo === 'accion' ? 'Acción' : 'Tirada de impacto',
    'prep-herida': 'Preparar herida', herida: 'Injury Roll', d6: 'd6', marcas: 'Marcas',
  }[fase];

  // ---------- Dados en la mesa
  const mesa = (fase === 'impacto' || fase === 'herida' || fase === 'd6') && (
    <div className="zd-mesa">
      <div className={`zd-bandeja ${vista.length <= 2 ? 'is-pocos' : vista.length <= 5 ? 'is-pocos' : 'is-varios'}`}>
        {vista.map((v, i) => {
          const usado = !girando && res && res.usados.includes(i);
          const fuera = !girando && res && !res.usados.includes(i);
          return <CaraDado key={i} caras={6} n={v} tono={fase === 'herida' ? 'fuego' : ''} clase={`${girando ? 'is-rolling' : ''} ${usado ? 'is-elegido' : ''} ${fuera ? 'is-descartado' : ''}`} />;
        })}
      </div>
    </div>
  );

  const receta = (net, fijo, filas) => (
    <div className="zd-receta zt-receta" aria-live="polite">
      {filas.filter(Boolean).map(([k, v]) => <p key={k}><span>{k}</span><b>{v}</b></p>)}
      <p className="zt-total-prep"><span>Se tiran</span><b>{describirD(net)}{fijo ? ` ${fijo > 0 ? '+' : '−'} ${Math.abs(fijo)}` : ''}</b></p>
    </div>
  );

  return (
    <div className="zd-back" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <section className="zd-panel zt-panel" role="dialog" aria-label={`Tirada: ${tirada.titulo}`}>
        <p className="eyebrow">{titulo}</p>
        <h2>{tirada.titulo}</h2>
        {mesa}

        {/* ---------- Preparar impacto / acción / moral */}
        {fase === 'prep-impacto' && (
          <>
            {receta(netImpacto, 0, [
              arma && [`${esDist ? 'Rango' : 'Melé'} de la unidad + arma`, fmtD(baseI)],
              cobertura && ['Cobertura', '-1D'], lejos && ['Más de la mitad del alcance', escopeta ? 'SHOTGUN: pasa a la herida' : '-1D'], miedo && ['Fear del rival', '-1D'],
              aura && ['Aura enemiga', '-1D'], caido && ['Tu modelo está Down', '-1D'], horda > 0 && ['Overwhelming Horde', fmtD(horda)],
              libreI && ['Otros', fmtD(libreI)],
              ['Objetivo', objetivoMoral ? '7+ para seguir' : '7+ impacta · 12 crítico'],
            ])}
            <div className="zd-extras zt-mods">
              <p>{tirada.modo === 'ataque' ? 'Situación' : 'Modificadores'}</p>
              <div className="zt-ops">
                {esDist && <Opcion on={cobertura} onClick={() => setCobertura((v) => !v)} label="Cobertura" efecto="-1D" />}
                {esDist && <Opcion on={lejos} onClick={() => setLejos((v) => !v)} label="+ mitad del alcance" efecto={escopeta ? '-1 herida' : '-1D'} nota={escopeta ? 'SHOTGUN: resta en la herida' : undefined} />}
                {arma && !esDist && <Opcion on={miedo} onClick={() => setMiedo((v) => !v)} label="Rival con Fear" efecto="-1D" nota="Si tu unidad no tiene Fear" />}
                {!objetivoMoral && <Opcion on={aura} onClick={() => setAura((v) => !v)} label="Aura enemiga" efecto="-1D" />}
                {!objetivoMoral && <Opcion on={caido} onClick={() => setCaido((v) => !v)} label="Tu modelo está Down" efecto="-1D" />}
              </div>
              {arma?.horda && <Contador label="Aliados a 3&quot; del objetivo" valor={horda} set={setHorda} max={3} efecto="+1D c/u" />}
              <Contador label="Otros dados" valor={libreI} set={setLibreI} min={-4} max={4} efecto="+D / -D" />
            </div>
            <div className="zd-botones">
              <button className="zd-btn zd-btn-main" onClick={() => tirar('impacto', netImpacto)}>
                <span><IconoDado /> {describirD(netImpacto)}</span><b>{objetivoMoral ? 'Tirar moral' : tirada.modo === 'accion' ? 'Tirar acción' : esDist ? 'Disparar' : 'Atacar'}</b>
              </button>
              <button className="zd-btn zd-btn-ghost" onClick={onCerrar}><span>mesa</span><b>Cerrar</b></button>
            </div>
          </>
        )}

        {/* ---------- Resultado del impacto */}
        {fase === 'impacto' && res && !girando && (
          <>
            <div className="zd-detalle" aria-live="polite">
              <p className="zd-total"><b>{res.total}</b> {objetivoMoral || tirada.modo === 'accion' ? (res.total >= 7 ? '· éxito' : '· fallo') : impacta ? (res.total >= 12 ? '· ¡crítico!' : '· impacta') : '· falla'}</p>
              <p className="zd-cuenta">{res.dados.length > 2 ? `[${res.dados.join(', ')}] → ${res.netD > 0 ? 'los 2 más altos' : 'los 2 más bajos'}: ` : ''}{res.usados.map((i) => res.dados[i]).join(' + ')} = {res.total}</p>
              {impacta && res.total >= 12 && <p className="zd-crit">Crítico: +1D en la Injury Roll.</p>}
              {objetivoMoral && <p className={res.total >= 7 ? 'zd-crit' : 'zd-pifia'}>{res.total >= 7 ? 'La banda sigue luchando (si estaba Shaken, deja de estarlo).' : 'La banda queda Shaken. Si ya lo estaba, huye y pierdes la batalla.'}</p>}
              {!impacta && arma && (arma.keywords || []).includes('SCATTER') && <p className="zd-pifia">{`Scatter: el disparo se desvía ${Math.max(0, 7 - res.total)}" (7 - ${res.total}) hacia donde elija el rival y explota ahí.`}</p>}
            </div>
            <div className="zd-botones">
              {impacta && arma && !arma.sinHerida && (
                <button className="zd-btn zd-btn-main" onClick={() => { setRes(null); setFase('prep-herida'); }}>
                  <span><IconoDado /> {res.total >= 12 ? 'crítico · +1D' : 'impacta'}</span><b>Preparar herida</b>
                </button>
              )}
              {impacta && arma?.sinHerida && (
                <div className="zt-marcas">
                  <b>{res.total >= 12 ? arma.marcas + 1 : arma.marcas}</b> marcas de {marcaEnemiga ? marcaEnemiga.toLowerCase() : 'infección'} al objetivo (ignora armadura, sin Injury Roll).
                </div>
              )}
              {!impacta && arma && (arma.keywords || []).includes('SCATTER') && (
                <button className="zd-btn" onClick={() => tirar('d6', 0)}><span><IconoDado /> scatter</span><b>Tirar desvío</b></button>
              )}
              <button className="zd-btn" onClick={() => { setCritico(false); setRes(null); setFase('prep-impacto'); }}><span>preparar</span><b>Cambiar mods</b></button>
              <button className="zd-btn" onClick={() => { setCritico(false); tirar('impacto', netImpacto); }}><span><IconoDado /> igual</span><b>Tirar otra vez</b></button>
              <button className="zd-btn zd-btn-ghost" onClick={onCerrar}><span>mesa</span><b>Cerrar</b></button>
            </div>
          </>
        )}

        {/* ---------- Preparar herida */}
        {fase === 'prep-herida' && (
          <>
            {receta(netHerida, armaduraEf, [
              arma?.auto && ['Impacto', 'automático'],
              arma?.herida ? ['Arma', fmtD(arma.herida)] : null,
              critico && ['Crítico', '+1D'], lejos && escopeta && ['SHOTGUN a largo alcance', '-1D'], objDown && !esDist && ['Objetivo Down (melé)', '+1D'], corpulento && ['Corpulent', '-2D'], noMuerto && (fuego ? ['Undead Fortitude', 'anulado por FIRE'] : ['Undead Fortitude', '-1D']),
              sangre > 0 && ['Marcas de sangre gastadas', fmtD(sangre)], infeccion > 0 && [`Marcas de ${(marcaEnemiga || 'infección').toLowerCase()} gastadas`, fmtD(infeccion)],
              libreH && ['Otros', fmtD(libreH)],
              ['Armadura del objetivo', arma?.ignoraArmadura ? '0 (Ignore Armour)' : perfora ? `${armaduraEf} (Armour Piercing)` : `${armadura}`],
              ['Resultado', '2–6 sangre · 7–8 Down · 9+ fuera'],
            ])}
            <div className="zd-extras zt-mods">
              <p>El objetivo</p>
              <Contador label="Armadura" valor={armadura} set={setArmadura} min={-3} max={0} />
              <div className="zt-ops">
                <Opcion on={critico} onClick={() => setCritico((v) => !v)} label="Fue crítico" efecto="+1D" />
                {arma && !esDist && <Opcion on={objDown} onClick={() => setObjDown((v) => !v)} label="Objetivo Down" efecto="+1D" />}
                <Opcion on={corpulento} onClick={() => setCorpulento((v) => !v)} label="Corpulent" efecto="-2D" />
                <Opcion on={noMuerto} onClick={() => setNoMuerto((v) => !v)} label="Undead Fortitude" efecto={fuego ? 'anulado' : '-1D'} />
              </div>
              <Contador label="Marcas de sangre a gastar" valor={sangre} set={setSangre} max={6} efecto="+1D c/u" />
              {marcaEnemiga && <Contador label={`Marcas de ${marcaEnemiga.toLowerCase()} a gastar`} valor={infeccion} set={setInfeccion} max={6} efecto="+1D c/u" />}
              <Contador label="Otros dados" valor={libreH} set={setLibreH} min={-4} max={4} efecto="+D / -D" />
            </div>
            <div className="zd-botones">
              <button className="zd-btn zd-btn-main" onClick={() => tirar('herida', netHerida, armaduraEf)}>
                <span><IconoDado /> {describirD(netHerida)}</span><b>Tirar herida</b>
              </button>
              <button className="zd-btn zd-btn-ghost" onClick={onCerrar}><span>mesa</span><b>Cerrar</b></button>
            </div>
          </>
        )}

        {/* ---------- Resultado de la herida */}
        {fase === 'herida' && res && !girando && herida && (
          <>
            <div className="zd-detalle" aria-live="polite">
              <p className={`zd-total zt-herida is-${herida.k}`}><b>{res.total}</b> {herida.titulo}</p>
              <p className="zd-suma"><span>dados <b>{res.suma}</b></span>{res.fijo ? <span>{res.fijo > 0 ? '+' : '−'} armadura <b>{Math.abs(res.fijo)}</b></span> : null}<span>= <b>{res.total}</b></span></p>
              <p className="zd-cuenta">{res.dados.length > 2 ? `[${res.dados.join(', ')}] → ${res.netD > 0 ? 'los 2 más altos' : 'los 2 más bajos'}` : `[${res.dados.join(', ')}]`}</p>
              <p className="zd-cuenta">{herida.texto}</p>
              {arma?.infecta && herida.k !== 'fuera' && herida.k !== 'nada' && <p className="zd-crit">INFECTION: las marcas que deja este impacto son de infección, no de sangre.</p>}
              {arma?.infectaCritico && herida.k !== 'fuera' && herida.k !== 'nada' && <p className="zd-crit">{critico ? 'Crítico: Semi-Sentient Bullets pone marcas de infección en vez de sangre.' : 'Sin crítico: deja sangre normal (solo el crítico infecta).'}</p>}
              {arma?.metralla && <p className="zd-crit">SHRAPNEL: +1 marca de sangre extra, aunque sea Sin efecto (salvo NEGATE SHRAPNEL).</p>}
              {fuego && <p className="zd-crit">FIRE: +1 marca de sangre extra, aunque sea Sin efecto (salvo NEGATE FIRE / DEMONIC).</p>}
              {gas && <p className="zd-crit">GAS: +1 marca de sangre extra, aunque sea Sin efecto (salvo NEGATE GAS).</p>}
            </div>
            <div className="zd-botones">
              <button className="zd-btn zd-btn-main" onClick={() => tirar('herida', netHerida, armaduraEf)}><span><IconoDado /> herida</span><b>Tirar de nuevo</b></button>
              <button className="zd-btn" onClick={() => { setRes(null); setFase('prep-herida'); }}><span>preparar</span><b>Cambiar mods</b></button>
              {tirada.modo === 'ataque' && !arma?.auto && (
                <button className="zd-btn" onClick={() => { setCritico(false); setRes(null); setFase('prep-impacto'); }}><span><IconoDado /> impacto</span><b>Nuevo ataque</b></button>
              )}
              <button className="zd-btn zd-btn-ghost" onClick={onCerrar}><span>mesa</span><b>Cerrar</b></button>
            </div>
          </>
        )}

        {/* ---------- d6 suelto (desvío, iniciativa…) */}
        {fase === 'd6' && res && !girando && (
          <>
            <div className="zd-detalle"><p className="zd-total"><b>{res.total}</b>{tirada.modo === 'ataque' ? '" de desvío' : ' en el d6'}</p></div>
            <div className="zd-botones">
              <button className="zd-btn zd-btn-main" onClick={() => tirar('d6', 0)}><span><IconoDado /> d6</span><b>Tirar otra vez</b></button>
              <button className="zd-btn zd-btn-ghost" onClick={onCerrar}><span>mesa</span><b>Cerrar</b></button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
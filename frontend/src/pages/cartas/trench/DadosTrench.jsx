// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\DadosTrench.jsx
// Tirador de Trench Crusade (reglas 1.1): solo d6. Se preparan los +D/-D, se tiran 2d6 + un d6 por cada D extra
// y se suman los 2 más altos (o más bajos). Tirada de éxito: 2–6 fallo · 7–11 éxito · 12+ crítico (el crítico
// solo cuenta en ataques: +1 Injury Dice). Herida: 2d6 + Injury Dice + armadura → 1- nada · 2–6 sangre · 7–8 Down · 9+ fuera.
import { useEffect, useRef, useState } from 'react';
import { CaraDado, IconoDado } from '../comun/componentes/Dados';
import { tirarTC, fmtD, describirD } from './trenchCalc';
import { resultadoHerida } from './datos/trenchData';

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

const Grupo = ({ titulo, children }) => (
  <div className="zt-grupo-mods">
    <p className="zt-grupo-tit">{titulo}</p>
    <div className="zt-ops">{children}</div>
  </div>
);

export default function DadosTrench({ tirada, onCerrar, marcaEnemiga = '' }) {
  // tirada: { titulo, modo: 'ataque'|'accion'|'moral'|'d6', arma?, modelo?: { sangre, down, keywords, habs }, lider?, inmuneTerror? }
  const arma = tirada.arma || null;
  const modelo = tirada.modelo || null;
  const kwM = modelo?.keywords || [];
  const habs = modelo?.habs || [];
  const esAtaque = tirada.modo === 'ataque' && !!arma;
  const esAccion = tirada.modo === 'accion';
  const esMoral = tirada.modo === 'moral';
  const inicial = tirada.modo === 'ataque' ? (arma?.auto ? 'prep-herida' : 'prep-impacto') : tirada.modo === 'd6' ? 'd6' : 'prep-impacto';
  const [fase, setFase] = useState(inicial);
  const [res, setRes] = useState(null);
  const [girando, setGirando] = useState(false);
  const [vista, setVista] = useState([]);
  const [critico, setCritico] = useState(false);
  const timer = useRef(null);

  const esDist = arma?.tipo === 'dist';
  const kwA = arma?.keywords || [];
  const fuego = kwA.includes('FIRE');
  const gas = kwA.includes('GAS');
  const escopeta = kwA.includes('SHOTGUN');
  const perfora = kwA.includes('ARMOUR PIERCING');
  const tieneMiedo = kwM.includes('FEAR') || kwM.includes('NEGATE FEAR');

  // ---------- Tirada de éxito
  // Tu modelo
  const [caido, setCaido] = useState(!!modelo?.down);
  const [sangreRival, setSangreRival] = useState(0); // marcas de tu modelo que el rival gasta: -1D c/u
  const [bendiciones, setBendiciones] = useState(0); // marcas de bendición tuyas que gastas: +1D c/u
  const [arriesgada, setArriesgada] = useState(esAccion || !!arma?.arriesgada);
  // A distancia
  const [elevado, setElevado] = useState(false);
  const [cobertura, setCobertura] = useState(false);
  const [lejos, setLejos] = useState(false);
  // Melé
  const [miedo, setMiedo] = useState(false);
  const [obstaculo, setObstaculo] = useState(false);
  const [segunda, setSegunda] = useState(false);
  const [buceo, setBuceo] = useState(false);
  const [bloqueo, setBloqueo] = useState(false);
  const [horda, setHorda] = useState(0);
  // Moral
  const [lider, setLider] = useState(!!tirada.lider);
  const [terror, setTerror] = useState(false);
  const [libreI, setLibreI] = useState(0);

  // ---------- Herida
  const [armadura, setArmadura] = useState(0);
  const [corpulento, setCorpulento] = useState(false);
  const [noMuerto, setNoMuerto] = useState(false);
  const [sangre, setSangre] = useState(0);
  const [infeccion, setInfeccion] = useState(0);
  const [bendObj, setBendObj] = useState(0);
  const [libreH, setLibreH] = useState(0);
  const [objDown, setObjDown] = useState(false);
  const [bloodbath, setBloodbath] = useState(false);

  const baseI = arma ? arma.impacto : 0;
  const filasI = [];
  let netImpacto = 0;
  const suma = (cond, d, txt) => { if (cond && d) { netImpacto += d; filasI.push([txt, fmtD(d)]); } };
  if (arma) { netImpacto = baseI; filasI.push([`${esDist ? 'Rango' : 'Melé'} de la unidad + arma`, fmtD(baseI)]); }
  if (esMoral) {
    suma(lider, 1, 'LEADER en pie');
    suma(terror, -1, 'Rival Terrifying (Grial)');
  } else {
    if (esAtaque && esDist) {
      suma(elevado, 1, '3"+ más alto que el objetivo');
      suma(cobertura && !arma.ignoraCobertura, -1, 'Objetivo en cobertura');
      suma(lejos && !escopeta && !arma.ignoraLejos, -1, 'Largo alcance');
    }
    if (esAtaque && !esDist) {
      suma(miedo && !tieneMiedo, -1, 'Objetivo con FEAR');
      suma(obstaculo, -1, 'Obstáculo defendido');
      suma(segunda, -1, 'Segunda arma (Off-Hand)');
      suma(buceo, 1, 'Diving Charge');
      suma(bloqueo, -1, 'BLOCK (cargaste)');
      suma(arma.horda && horda > 0, horda, 'Overwhelming Horde');
    }
    suma(caido, -1, 'Tu modelo está Down');
    suma(sangreRival > 0, -sangreRival, 'Marcas que gasta el rival');
    suma(bendiciones > 0, bendiciones, 'Bendiciones que gastas');
  }
  suma(libreI, libreI, 'Otros (auras, habilidades)');

  const extraCrit = arma?.critico2 ? 2 : 1;
  const netHerida = (arma?.herida || 0) + (critico ? extraCrit : 0) + (lejos && escopeta && !arma?.ignoraLejos ? -1 : 0) + (objDown && !esDist ? 1 : 0)
    + (corpulento ? -2 : 0) + (noMuerto && !fuego ? -1 : 0) + sangre + infeccion - bendObj + libreH;
  // Armadura (número negativo): IGNORE ARMOUR la anula; ARMOUR PIERCING la mejora en 1. Máximo -3 en total.
  const armaduraEf = Math.max(-3, arma?.ignoraArmadura ? 0 : perfora ? Math.min(0, armadura + 1) : armadura);
  const keep = bloodbath ? 3 : 2;
  const marcasNecesarias = objDown ? 3 : 6;

  const tirar = (tipo, netD, fijo = 0, k = 2) => {
    const r = tipo === 'd6' ? { dados: [azar6()], usados: [0], total: 0 } : tirarTC(netD, fijo, k);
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
        // El crítico solo importa en ataques (suma Injury Dice); en acciones y moral es un éxito normal
        if (tipo === 'impacto' && esAtaque && r.total >= 12) setCritico(true);
        if (navigator.vibrate) navigator.vibrate(esAtaque && r.total >= 12 ? [40, 40, 80] : 30);
      }
    }, 60);
  };
  useEffect(() => () => clearInterval(timer.current), []);
  useEffect(() => { if (inicial === 'd6') tirar('d6', 0); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const exito = res && fase === 'impacto' && res.total >= 7;
  const impacta = esAtaque && exito;
  const esCritico = impacta && res.total >= 12;
  const herida = res && fase === 'herida' ? resultadoHerida(res.total) : null;

  const titulo = {
    'prep-impacto': esMoral ? 'Prueba de moral' : esAccion ? 'Preparar acción' : `Preparar ${esDist ? 'disparo' : 'ataque'}`,
    impacto: esMoral ? 'Prueba de moral' : esAccion ? 'Acción' : 'Tirada de impacto',
    'prep-herida': 'Preparar herida', herida: bloodbath ? 'Bloodbath Roll' : 'Injury Roll', d6: 'd6',
  }[fase];

  // Marcas que deja la herida: el tipo depende del arma; FIRE/GAS/SHRAPNEL suman sangre aunque no pase nada
  const marcasHerida = () => {
    if (!herida || herida.k === 'fuera') return null;
    const infecta = arma?.infecta || (arma?.infectaCritico && critico);
    const base = herida.k === 'down' ? (objDown ? 2 : 1) : herida.k === 'sangre' ? 1 : 0;
    let inf = infecta ? base : 0;
    let san = infecta ? 0 : base;
    const extras = [];
    if (fuego) { san += 1; extras.push('FIRE +1 sangre (salvo NEGATE FIRE)'); }
    if (gas) { san += 1; extras.push('GAS +1 sangre (salvo NEGATE GAS)'); }
    if (arma?.metralla) { san += 1; extras.push('SHRAPNEL +1 sangre (salvo NEGATE SHRAPNEL)'); }
    const ponMarcas = inf + san > 0;
    if (ponMarcas && !esDist && kwM.includes("BEELZEBUB'S TOUCH")) { inf += 1; extras.push("Beelzebub's Touch +1 infección"); }
    const partes = [inf && `${inf} de ${(marcaEnemiga || 'infección').toLowerCase()}`, san && `${san} de sangre`].filter(Boolean);
    const fuentes = [...habs, arma?.name || ''];
    const alivio = ponMarcas && !esDist && fuentes.some((h) => /Parasite Host/i.test(h)) ? 'Parasite Host: quita 1 marca de sangre o infección a tu Corpse Guard.'
      : inf > 0 && !esDist && fuentes.some((h) => /Infected Proboscis/i.test(h)) ? 'Infected Proboscis: quita 1 marca de sangre a tu Herald.' : '';
    return { texto: partes.length ? `Pon al objetivo: ${partes.join(' + ')}.` : 'No pongas marcas.', extras, alivio, soloInfeccion: infecta };
  };

  // ---------- Dados en la mesa
  const mesa = (fase === 'impacto' || fase === 'herida' || fase === 'd6') && (
    <div className="zd-mesa">
      <div className={`zd-bandeja ${vista.length <= 5 ? 'is-pocos' : 'is-varios'}`}>
        {vista.map((v, i) => {
          const usado = !girando && res && res.usados.includes(i);
          const fuera = !girando && res && !res.usados.includes(i);
          return <CaraDado key={i} caras={6} n={v} tono={fase === 'herida' ? 'fuego' : ''} clase={`${girando ? 'is-rolling' : ''} ${usado ? 'is-elegido' : ''} ${fuera ? 'is-descartado' : ''}`} />;
        })}
      </div>
    </div>
  );

  const receta = (net, fijo, filas, k = 2) => (
    <div className="zd-receta zt-receta" aria-live="polite">
      {filas.filter(Boolean).map(([a, v]) => <p key={a}><span>{a}</span><b>{v}</b></p>)}
      <p className="zt-total-prep"><span>Se tiran</span><b>{describirD(net, k)}{fijo ? ` ${fijo > 0 ? '+' : '−'} ${Math.abs(fijo)}` : ''}</b></p>
    </div>
  );

  const objetivoTxt = esMoral ? '7+ la banda aguanta' : esAccion ? '7+ éxito' : '7+ impacta · 12 crítico';
  const cuantos = res && res.dados.length > keep;

  return (
    <div className="zd-back" onClick={(e) => e.target === e.currentTarget && onCerrar()}>
      <section className="zd-panel zt-panel" role="dialog" aria-label={`Tirada: ${tirada.titulo}`}>
        <p className="eyebrow">{titulo}</p>
        <h2>{tirada.titulo}</h2>
        {mesa}

        {/* ---------- Preparar tirada de éxito (ataque, acción o moral) */}
        {fase === 'prep-impacto' && (
          <>
            {receta(netImpacto, 0, [...filasI, ['Objetivo', objetivoTxt], arriesgada && !esMoral && ['Arriesgada', 'si falla, termina la activación']])}
            <div className="zd-extras zt-mods">
              {esMoral ? (
                <Grupo titulo="Moral">
                  <Opcion on={lider} onClick={() => setLider((v) => !v)} label="LEADER en pie" efecto="+1D" nota="Al menos 1 modelo con LEADER que no esté Down ni fuera" />
                  {!tirada.inmuneTerror && <Opcion on={terror} onClick={() => setTerror((v) => !v)} label="Rival del Grial Negro" efecto="-1D" nota="Terrifying (no afecta a la Corte ni al Grial)" />}
                </Grupo>
              ) : (
                <>
                  {esAtaque && esDist && (
                    <Grupo titulo="Disparo">
                      <Opcion on={elevado} onClick={() => setElevado((v) => !v)} label='3" o más alto' efecto="+1D" />
                      <Opcion on={cobertura} onClick={() => setCobertura((v) => !v)} label="Objetivo en cobertura" efecto={arma.ignoraCobertura ? 'ignorada' : '-1D'} disabled={arma.ignoraCobertura} nota={arma.ignoraCobertura ? 'IGNORE COVER' : ''} />
                      <Opcion on={lejos} onClick={() => setLejos((v) => !v)} label="Más de la mitad del alcance" efecto={arma.ignoraLejos ? 'ignorado' : escopeta ? '-1 herida' : '-1D'} disabled={arma.ignoraLejos} nota={escopeta ? 'SHOTGUN: resta en la herida' : ''} />
                    </Grupo>
                  )}
                  {esAtaque && !esDist && (
                    <Grupo titulo="Melé">
                      <Opcion on={miedo} onClick={() => setMiedo((v) => !v)} label="Objetivo con FEAR" efecto={tieneMiedo ? 'anulado' : '-1D'} disabled={tieneMiedo} nota={tieneMiedo ? 'Tu modelo tiene FEAR / NEGATE FEAR' : ''} />
                      <Opcion on={obstaculo} onClick={() => setObstaculo((v) => !v)} label="Obstáculo defendido" efecto="-1D" nota="El objetivo tiene cobertura de un terreno entre ambos" />
                      <Opcion on={segunda} onClick={() => setSegunda((v) => !v)} label="Es la 2ª arma" efecto="-1D" nota="Off-Hand: segundo ataque del Fight con otra arma" />
                      <Opcion on={bloqueo} onClick={() => setBloqueo((v) => !v)} label="Objetivo con BLOCK y cargaste" efecto="-1D" />
                      <Opcion on={buceo} onClick={() => setBuceo((v) => !v)} label="Diving Charge" efecto="+1D" nota='Saltaste 3"+ sobre él y pasaste la tirada' />
                    </Grupo>
                  )}
                  <Grupo titulo="Tu modelo">
                    <Opcion on={caido} onClick={() => setCaido((v) => !v)} label="Está Down" efecto="-1D" />
                    <Opcion on={arriesgada} onClick={() => setArriesgada((v) => !v)} label="Tirada arriesgada" efecto="Risky"
                      nota="Dash, trepar, armas RISKY o un Herald con Maddening Buzzing a 8&quot;: si falla, termina la activación" />
                  </Grupo>
                  <Contador label="Marcas tuyas que gasta el rival" valor={sangreRival} set={setSangreRival} max={Math.max(modelo?.sangre || 0, 6)} efecto="-1D c/u" />
                  <Contador label="Bendiciones que gastas" valor={bendiciones} set={setBendiciones} max={6} efecto="+1D c/u" />
                  {arma?.horda && <Contador label="Otros aliados a 3&quot; de tu modelo" valor={horda} set={setHorda} max={8} efecto="+1D c/u" />}
                </>
              )}
              <Contador label="Otros (auras, habilidades)" valor={libreI} set={setLibreI} min={-4} max={4} efecto="+D / -D" />
            </div>
            <div className="zd-botones">
              <button className="zd-btn zd-btn-main" onClick={() => tirar('impacto', netImpacto)}>
                <span><IconoDado /> {describirD(netImpacto)}</span><b>{esMoral ? 'Tirar moral' : esAccion ? 'Tirar acción' : esDist ? 'Disparar' : 'Atacar'}</b>
              </button>
              <button className="zd-btn zd-btn-ghost" onClick={onCerrar}><span>mesa</span><b>Cerrar</b></button>
            </div>
          </>
        )}

        {/* ---------- Resultado de la tirada de éxito */}
        {fase === 'impacto' && res && !girando && (
          <>
            <div className="zd-detalle" aria-live="polite">
              <p className="zd-total"><b>{res.total}</b> {esAtaque ? (esCritico ? '· ¡crítico!' : impacta ? '· impacta' : '· falla') : exito ? '· éxito' : '· fallo'}</p>
              <p className="zd-cuenta">{cuantos ? `[${res.dados.join(', ')}] → ${res.netD > 0 ? 'los 2 más altos' : 'los 2 más bajos'}: ` : ''}{res.usados.map((i) => res.dados[i]).join(' + ')} = {res.total}</p>
              {esCritico && <p className="zd-crit">Crítico: +{extraCrit} Injury Dice en la herida{extraCrit > 1 ? ' (CRITICAL)' : ''}.</p>}
              {esMoral && <p className={exito ? 'zd-crit' : 'zd-pifia'}>{exito ? 'La banda sigue luchando (si estaba Shaken, deja de estarlo).' : 'La banda queda Shaken. Si ya lo estaba, huye y pierdes la batalla.'}</p>}
              {!esMoral && !exito && arriesgada && <p className="zd-pifia">Tirada arriesgada fallida: la activación de este modelo termina ya.</p>}
              {esAccion && exito && <p className="zd-cuenta">Éxito: el modelo hace la acción (en acciones el 12 no da nada extra).</p>}
              {esAtaque && !impacta && kwA.includes('SCATTER') && <p className="zd-pifia">{`Scatter: el disparo se desvía ${Math.max(0, 7 - res.total)}" (7 − ${res.total}) hacia donde elija el rival y explota ahí.`}</p>}
            </div>
            <div className="zd-botones">
              {impacta && !arma.sinHerida && (
                <button className="zd-btn zd-btn-main" onClick={() => { setRes(null); setFase('prep-herida'); }}>
                  <span><IconoDado /> {esCritico ? `crítico · +${extraCrit}D` : 'impacta'}</span><b>Preparar herida</b>
                </button>
              )}
              {impacta && arma.sinHerida && (
                <div className="zt-marcas">
                  <b>{esCritico ? arma.marcas + 1 : arma.marcas}</b> marcas de {marcaEnemiga ? marcaEnemiga.toLowerCase() : 'infección'} al objetivo (ignora armadura, sin Injury Roll).
                </div>
              )}
              {esAtaque && !impacta && kwA.includes('SCATTER') && (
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
              critico && [arma?.critico2 ? 'Crítico (CRITICAL)' : 'Crítico', fmtD(extraCrit)],
              lejos && escopeta && !arma?.ignoraLejos && ['SHOTGUN a largo alcance', '-1D'],
              objDown && !esDist && ['Objetivo Down (melé)', '+1D'],
              corpulento && ['Corpulent', '-2D'],
              noMuerto && (fuego ? ['Undead Fortitude', 'anulado por FIRE'] : ['Undead Fortitude', '-1D']),
              sangre > 0 && ['Marcas de sangre gastadas', fmtD(sangre)],
              infeccion > 0 && [`Marcas de ${(marcaEnemiga || 'infección').toLowerCase()} gastadas`, fmtD(infeccion)],
              bendObj > 0 && ['Bendiciones del objetivo', fmtD(-bendObj)],
              libreH && ['Otros', fmtD(libreH)],
              ['Armadura del objetivo', arma?.ignoraArmadura ? '0 (Ignore Armour)' : perfora ? `${armaduraEf} (Armour Piercing)` : `${armaduraEf}`],
              bloodbath && ['Bloodbath', `3d6 · gastas ${marcasNecesarias} marcas`],
              ['Resultado', '1- nada · 2–6 sangre · 7–8 Down · 9+ fuera'],
            ], keep)}
            <div className="zd-extras zt-mods">
              <Contador label="Armadura del objetivo" valor={armadura} set={setArmadura} min={-3} max={0} />
              <Grupo titulo="El objetivo">
                <Opcion on={critico} onClick={() => setCritico((v) => !v)} label="Fue crítico" efecto={fmtD(extraCrit)} />
                <Opcion on={objDown} onClick={() => setObjDown((v) => !v)} label="Ya estaba Down" efecto={esDist ? '2 marcas si queda Down' : '+1D · Bloodbath con 3'} />
                <Opcion on={corpulento} onClick={() => setCorpulento((v) => !v)} label="Corpulent" efecto="-2D" />
                <Opcion on={noMuerto} onClick={() => setNoMuerto((v) => !v)} label="Undead Fortitude" efecto={fuego ? 'anulado' : '-1D'} />
              </Grupo>
              <Contador label="Marcas de sangre a gastar" valor={sangre} set={setSangre} max={6} efecto="+1D c/u" />
              {marcaEnemiga && <Contador label={`Marcas de ${marcaEnemiga.toLowerCase()} a gastar`} valor={infeccion} set={setInfeccion} max={6} efecto="+1D c/u" />}
              <Contador label="Bendiciones que gasta el objetivo" valor={bendObj} set={setBendObj} max={6} efecto="-1D c/u" />
              <Grupo titulo="Bloodbath">
                <Opcion on={bloodbath} onClick={() => setBloodbath((v) => !v)} label={`Gastar ${marcasNecesarias} marcas`} efecto="3d6"
                  nota="Sangre e infección se pueden juntar. Se tiran 3 dados (+/- Injury Dice) y se suman los 3." />
              </Grupo>
              <Contador label="Otros dados" valor={libreH} set={setLibreH} min={-4} max={4} efecto="+D / -D" />
            </div>
            <div className="zd-botones">
              <button className="zd-btn zd-btn-main" onClick={() => tirar('herida', netHerida, armaduraEf, keep)}>
                <span><IconoDado /> {describirD(netHerida, keep)}</span><b>{bloodbath ? 'Tirar Bloodbath' : 'Tirar herida'}</b>
              </button>
              <button className="zd-btn zd-btn-ghost" onClick={onCerrar}><span>mesa</span><b>Cerrar</b></button>
            </div>
          </>
        )}

        {/* ---------- Resultado de la herida */}
        {fase === 'herida' && res && !girando && herida && (() => {
          const m = marcasHerida();
          return (
            <>
              <div className="zd-detalle" aria-live="polite">
                <p className={`zd-total zt-herida is-${herida.k}`}><b>{res.total}</b> {herida.titulo}</p>
                <p className="zd-suma"><span>dados <b>{res.suma}</b></span>{res.fijo ? <span>{res.fijo > 0 ? '+' : '−'} armadura <b>{Math.abs(res.fijo)}</b></span> : null}<span>= <b>{res.total}</b></span></p>
                <p className="zd-cuenta">{cuantos ? `[${res.dados.join(', ')}] → ${res.netD > 0 ? `los ${keep} más altos` : `los ${keep} más bajos`}` : `[${res.dados.join(', ')}]`}</p>
                <p className="zd-cuenta">{herida.texto}</p>
                {m && <p className="zd-crit zt-marcas-pon">{m.texto}</p>}
                {m?.soloInfeccion && <p className="zd-cuenta">INFECTION: esta herida pone infección <b>en lugar</b> de sangre, no las dos.</p>}
                {m?.extras.map((x) => <p key={x} className="zd-cuenta">{x}</p>)}
                {m?.alivio && <p className="zd-cuenta">{m.alivio}</p>}
                {arma?.infectaCritico && !critico && herida.k !== 'fuera' && <p className="zd-cuenta">Sin crítico: Semi-Sentient Bullets deja sangre normal.</p>}
              </div>
              <div className="zd-botones">
                <button className="zd-btn zd-btn-main" onClick={() => tirar('herida', netHerida, armaduraEf, keep)}><span><IconoDado /> herida</span><b>Tirar de nuevo</b></button>
                <button className="zd-btn" onClick={() => { setRes(null); setFase('prep-herida'); }}><span>preparar</span><b>Cambiar mods</b></button>
                {tirada.modo === 'ataque' && !arma?.auto && (
                  <button className="zd-btn" onClick={() => { setCritico(false); setBloodbath(false); setRes(null); setFase('prep-impacto'); }}><span><IconoDado /> impacto</span><b>Nuevo ataque</b></button>
                )}
                <button className="zd-btn zd-btn-ghost" onClick={onCerrar}><span>mesa</span><b>Cerrar</b></button>
              </div>
            </>
          );
        })()}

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

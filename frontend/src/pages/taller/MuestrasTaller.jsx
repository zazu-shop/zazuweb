// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\taller\MuestrasTaller.jsx
// Muestras para la página de planes: cartas de verdad (las mismas que arma el Taller) lado a lado, gratis y con
// el pase de extras. Se carga aparte (lazy)
// porque trae los datos de D&D.
import { useMemo, useState } from "react";
import Carta from "../cartas/comun/componentes/Carta";
import { zazuExample, buildDeck } from "../cartas/dnd/reglas/dndCalc";
import "../cartas/comun/estilos/cartas.css";
import "../cartas/comun/estilos/13-rpg.css"; // las cartas en pixel art (esquinas rectas, marco negro, dibujo en bloques)

// Arte de muestra: el retrato y el dorso son ilustraciones del autor del Taller; el de «Ataque furtivo», de uso libre.
// Van importados (Vite los empaqueta con huella), así no dependen de una carpeta pública.
import ARTE_HEROE from "./muestras/heroe.webp";
import ARTE_RETRATO from "./muestras/heroe-retrato.webp"; // el mismo, recortado a la cara para el marco del retrato
import ARTE_REVERSO from "./muestras/reverso.webp";
import ARTE_HABILIDAD from "./muestras/ataque-furtivo.webp";

export default function MuestrasTaller() {
  const cartas = useMemo(() => {
    try {
      const l = buildDeck(zazuExample()).cards || [];
      return { heroe: l.find((c) => c.kind === "hero"), habilidad: l.find((c) => c.key === "cl_ataque-furtivo") || l.find((c) => c.kind === "class") };
    } catch { return {}; }
  }, []);
  const [vista, setVista] = useState("arte");
  if (!cartas.heroe || !cartas.habilidad) return null;
  const { heroe, habilidad } = cartas;

  const MUESTRAS = {
    arte: {
      titulo: "Arte propio en cada carta",
      texto: "Gratis, cada carta lleva el dibujo del Taller. Con el pase de extras subes tu propia ilustración para cada habilidad, conjuro u objeto.",
      gratis: <Carta card={habilidad} />,
      pase: <Carta card={habilidad} art={ARTE_HABILIDAD} />,
    },
    legendario: {
      titulo: "Héroe legendario",
      texto: "El retrato del héroe es gratis. La carta legendaria lleva tu arte en toda la carta, con brillo holográfico.",
      gratis: <Carta card={heroe} art={ARTE_RETRATO} />,
      pase: <Carta card={heroe} art={ARTE_RETRATO} completa={ARTE_HEROE} />,
    },
    pixel: {
      titulo: "Estilo pixel art",
      texto: "Las cartas en estilo de juego de 16 bits: esquinas rectas, marco negro y el dibujo del Taller hecho en bloques de pixel. En pantalla puedes jugar así cuando quieras; imprimir el mazo en pixel art viene con el pase.",
      gratis: <Carta card={habilidad} />,
      pase: <div className="zc-pixel-muestra"><Carta card={habilidad} pixel /></div>,
    },
    reversos: {
      titulo: "Reversos impresos",
      texto: "Gratis imprimes el frente. Con el pase imprimes también el reverso a doble cara, con tu propio arte de fondo y, en las cartas con distancia, la cuadrícula de alcance encima.",
      gratis: <Carta card={habilidad} art={ARTE_HABILIDAD} />,
      pase: <Carta card={habilidad} reverso fondoReverso={ARTE_REVERSO} modoReverso="mixto" />,
      extra: <Carta card={habilidad} reverso fondoReverso={ARTE_REVERSO} modoReverso="arte" />,
    },
  };
  const m = MUESTRAS[vista];

  return (
    <section className="zz-planes__muestras" aria-label="Qué cambia con el pase de extras">
      <h2>Qué cambia con el pase de extras</h2>
      <div className="zz-planes__pestanas" role="tablist" aria-label="Muestras">
        {Object.entries(MUESTRAS).map(([k, x]) => (
          <button key={k} type="button" role="tab" aria-selected={vista === k} className={vista === k ? "is-on" : ""} onClick={() => setVista(k)}>{x.titulo}</button>
        ))}
      </div>
      <p className="zz-planes__muestra-texto">{m.texto}</p>
      <div className="zc-page zz-planes__par">
        <figure><div className="zz-planes__carta">{m.gratis}</div><figcaption>Gratis</figcaption></figure>
        <span className="zz-planes__flecha" aria-hidden="true">→</span>
        <figure><div className="zz-planes__carta">{m.pase}</div><figcaption className="is-pase">Con el pase de extras (S/ 10 por personaje) o el pase del mes</figcaption></figure>
        {m.extra && <figure><div className="zz-planes__carta">{m.extra}</div><figcaption className="is-pase">o solo tu arte de dorso</figcaption></figure>}
      </div>
    </section>
  );
}
// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\retro\BotonRetro.jsx
// Botón para pasar entre Normal, Retro y Retro oscuro. Se muestra en el modo mazo y en la mesa.
import { useEffect } from 'react';
import { MODOS_RETRO, siguienteRetro, useRetro } from './retro';
import { sincronizarRetro } from './retroCuenta';
import IconoPixel from '../componentes/IconoPixel';
import { engancharTeclas, ponerSonido, useSonido } from './sonidos8bit';

export default function BotonRetro({ className = '', conTexto = false }) {
  const m = useRetro();
  useEffect(() => { sincronizarRetro(); engancharTeclas(); }, []);
  const sonido = useSonido();
  const i = MODOS_RETRO.findIndex((x) => x.k === m);
  const prox = MODOS_RETRO[(i + 1) % MODOS_RETRO.length];
  return (
    <>
    <button type="button" data-guia="estilo" className={`zr-boton ${className}`} onClick={siguienteRetro} title={`Pantalla: ${MODOS_RETRO[i].nombre}. Toca para cambiar a ${prox.nombre}.`} aria-label={`Cambiar a ${prox.nombre}`}>
      <IconoPixel d="M3 4h18v13H3zM8 21h8M12 17v4M7 9h2M7 12h5M14 9h3" />
      {conTexto && <span>{MODOS_RETRO[i].nombre}</span>}
    </button>
    {/* Sonidos de 8 bits (en todos los modos): encender o silenciar */}
    {(
      <button type="button" className={`zr-boton zr-sonido ${className}`} onClick={() => ponerSonido(!sonido)} aria-pressed={!sonido} title={sonido ? 'Sonidos de 8 bits: encendidos. Toca para silenciar.' : 'Sonidos de 8 bits: apagados. Toca para encender.'} aria-label={sonido ? 'Silenciar los sonidos' : 'Encender los sonidos'}>
        <IconoPixel d={sonido ? 'M4 9h4l5-4v14l-5-4H4zM16 9c1.5 1.5 1.5 4.5 0 6M19 6c3 3 3 9 0 12' : 'M4 9h4l5-4v14l-5-4H4zM16 9l6 6M22 9l-6 6'} />
        {conTexto && <span>{sonido ? 'Sonido' : 'Silencio'}</span>}
      </button>
    )}
    </>
  );
}
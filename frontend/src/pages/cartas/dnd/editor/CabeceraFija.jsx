// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\editor\CabeceraFija.jsx
import { useEffect } from 'react';

// La cabecera (personaje, nombre, guardar…) queda fija bajo la barra del sitio al hacer scroll.
// Mide la barra del sitio y la propia cabecera para que el panel de pasos no quede debajo,
// y la marca «is-pegado» al despegarse para esconder lo secundario (pestañas de juego, logo de la Liga).
export default function CabeceraFija({ cabRef }) {
  useEffect(() => {
    const cab = cabRef.current;
    if (!cab) return undefined;
    const pagina = cab.parentElement;
    const barraSitio = () => {
      const nav = document.querySelector('.zz-nav');
      if (!nav) return 0;
      const pos = getComputedStyle(nav).position;
      return pos === 'sticky' || pos === 'fixed' ? nav.offsetHeight : 0;
    };
    const medir = () => {
      pagina.style.setProperty('--zc-nav', `${barraSitio()}px`);
      pagina.style.setProperty('--zc-cab', `${cab.offsetHeight}px`);
    };
    let marco = 0;
    const alMover = () => {
      cancelAnimationFrame(marco);
      marco = requestAnimationFrame(() => {
        const pegado = pagina.getBoundingClientRect().top < barraSitio() - 4;
        if (cab.classList.contains('is-pegado') !== pegado) { cab.classList.toggle('is-pegado', pegado); medir(); }
      });
    };
    medir(); alMover();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(medir) : null;
    ro?.observe(cab);
    const nav = document.querySelector('.zz-nav');
    if (nav) ro?.observe(nav);
    window.addEventListener('scroll', alMover, { passive: true });
    window.addEventListener('resize', medir);
    return () => { ro?.disconnect(); cancelAnimationFrame(marco); window.removeEventListener('scroll', alMover); window.removeEventListener('resize', medir); };
  }, [cabRef]);
  return null;
}

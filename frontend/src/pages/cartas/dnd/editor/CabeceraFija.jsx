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
    // Al despegarse, la cabecera se achica (oculta pestañas y logos) y todo lo de abajo sube ese alto.
    // Sin margen, el navegador corrige el scroll para compensar, la cabecera vuelve a crecer y se repite:
    // eso era el parpadeo. Para soltarla hay que subir más allá de lo que se achicó (histéresis).
    let marco = 0;
    let achique = 0;
    const alMover = () => {
      cancelAnimationFrame(marco);
      marco = requestAnimationFrame(() => {
        const top = pagina.getBoundingClientRect().top;
        const nav = barraSitio();
        const estaba = cab.classList.contains('is-pegado');
        // Arriba del todo siempre se suelta (ahí no hay scroll que corregir)
        const pegado = window.scrollY <= 2 ? false : estaba ? top < nav - 4 + achique + 12 : top < nav - 4;
        if (estaba === pegado) return;
        const antes = cab.offsetHeight;
        cab.classList.toggle('is-pegado', pegado);
        if (pegado) achique = Math.max(0, antes - cab.offsetHeight);
        medir();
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
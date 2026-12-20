// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\componentes\Iconos.jsx
// Íconos SVG pequeños con el trazo de la página (en vez de emojis).

// Ícono «a dos manos» con el trazo dorado de la página (en vez del emoji)
export const DosManos = () => (
  <svg className="zc-ico-dosmanos" viewBox="0 0 28 16" aria-hidden="true">
    <path d="M3 15V8.5a1.3 1.3 0 0 1 2.6 0V11V4a1.3 1.3 0 0 1 2.6 0v6V3a1.3 1.3 0 0 1 2.6 0v7V4.5a1.3 1.3 0 0 1 2.6 0V12c0 2-1.4 3-3.2 3z" />
    <path d="M25 15V8.5a1.3 1.3 0 0 0-2.6 0V11V4a1.3 1.3 0 0 0-2.6 0v6V3a1.3 1.3 0 0 0-2.6 0v7V4.5a1.3 1.3 0 0 0-2.6 0V12c0 2 1.4 3 3.2 3z" />
  </svg>
);

// Escudo pequeño para los avisos (SVG con el color del texto; sin emojis)
export function IconoAviso() {
  return <svg className="zc-ico-aviso" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5.2c0 4.6-3 7.8-7 9.8-4-2-7-5.2-7-9.8V6z" /></svg>;
}

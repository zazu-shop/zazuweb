// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\libro\Boceto.jsx
// Boceto de una planta como imagen (public/libro/bocetos/<id>.svg). El navegador lo dibuja una sola vez y lo guarda:
// la página no carga miles de trazos vivos, que era lo que ponía lento al celular.
// grande: en computadora usa la versión con temblor de pluma y aguada (<id>-pluma.svg); en celular, la simple.
// Los archivos se crean con: node pruebas/libro/generarBocetos.mjs
import { memo } from 'react';

const RUTA = '/libro/bocetos/';

export const Planta = memo(function Planta({ id, titulo = '', className = '', grande = false, pronto = false }) {
  if (!id) return null;
  const img = (
    <img
      src={`${RUTA}${id}.svg`}
      alt={titulo}
      aria-hidden={titulo ? undefined : 'true'}
      className={`zk-planta ${className}`}
      width="200"
      height="260"
      loading={pronto ? 'eager' : 'lazy'}
      decoding="async"
      draggable="false"
    />
  );
  if (!grande) return img;
  return (
    <picture className="zk-picture">
      <source media="(min-width: 761px) and (pointer: fine)" srcSet={`${RUTA}${id}-pluma.svg`} />
      {img}
    </picture>
  );
});

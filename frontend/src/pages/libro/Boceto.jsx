// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\libro\Boceto.jsx
// Boceto de una planta ya dibujado (WebP), sin trazos vivos: el celular solo muestra una imagen.
//   chico:  un recorte de public/libro/bocetos/hoja.webp (todas las plantas en un solo archivo, un solo pedido)
//   grande: public/libro/bocetos/<id>.webp (cabecera del capítulo y leyenda)
// Las imágenes se crean con: node pruebas/libro/generarBocetos.mjs
import { memo } from 'react';
import { HOJA, ORDEN } from './bocetosHoja';

const RUTA = '/libro/bocetos/';
const archivo = (id) => id.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // cizaña → cizana.webp

export const Planta = memo(function Planta({ id, titulo = '', className = '', grande = false, pronto = false }) {
  const n = ORDEN.indexOf(id);
  if (n < 0) return null;
  if (grande) {
    return (
      <img
        src={`${RUTA}${archivo(id)}.webp?v=${HOJA.version}`}
        alt={titulo}
        aria-hidden={titulo ? undefined : 'true'}
        className={`zk-planta ${className}`}
        width="400"
        height="520"
        loading={pronto ? 'eager' : 'lazy'}
        decoding="async"
        draggable="false"
      />
    );
  }
  const col = n % HOJA.cols;
  const fila = Math.floor(n / HOJA.cols);
  return (
    <span
      className={`zk-planta zk-planta-hoja ${className}`}
      role={titulo ? 'img' : undefined}
      aria-label={titulo || undefined}
      aria-hidden={titulo ? undefined : 'true'}
      style={{
        backgroundImage: `url(${RUTA}hoja.webp?v=${HOJA.version})`,
        backgroundSize: `${HOJA.cols * 100}% ${HOJA.filas * 100}%`,
        backgroundPosition: `${HOJA.cols > 1 ? (col / (HOJA.cols - 1)) * 100 : 0}% ${HOJA.filas > 1 ? (fila / (HOJA.filas - 1)) * 100 : 0}%`,
      }}
    />
  );
});

// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\CartasDnd.jsx
// Entrada del generador de D&D (la importa App.jsx). Es liviana a propósito: la página real (dnd/PaginaDnd.jsx),
// sus datos y sus estilos se descargan solo cuando alguien entra a /bitacora/cartas, no con el resto del sitio.
import { lazy, Suspense } from 'react';
import CargandoCartas from './comun/componentes/CargandoCartas';
import { prepararCarga, importarSeguro } from './comun/cargaSegura';

const PaginaDnd = lazy(importarSeguro(() => import('./dnd/PaginaDnd')));

export default function CartasDnd() {
  prepararCarga();
  return (
    <Suspense fallback={<CargandoCartas texto="Abriendo el grimorio…" />}>
      <PaginaDnd />
    </Suspense>
  );
}

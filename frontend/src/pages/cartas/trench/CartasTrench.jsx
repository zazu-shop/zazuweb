// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\trench\CartasTrench.jsx
// Entrada del generador de Trench Crusade (la importa App.jsx). Liviana: la página real (PaginaTrench.jsx)
// se descarga solo al entrar a /bitacora/cartas/trench.
import { lazy, Suspense } from 'react';
import CargandoCartas from '../comun/componentes/CargandoCartas';
import { prepararCarga, importarSeguro } from '../comun/cargaSegura';

const PaginaTrench = lazy(importarSeguro(() => import('./PaginaTrench')));

export default function CartasTrench() {
  prepararCarga();
  return (
    <Suspense fallback={<CargandoCartas texto="Preparando la trinchera…" />}>
      <PaginaTrench />
    </Suspense>
  );
}

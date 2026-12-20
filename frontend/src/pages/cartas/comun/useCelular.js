// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\comun\useCelular.js
// true en pantallas angostas (celular o tablet vertical): ahí el editor no dibuja el mazo en vivo hasta pedirlo
import { useEffect, useState } from 'react';

const CONSULTA = '(max-width: 900px)';

export function useCelular() {
  const [es, setEs] = useState(() => typeof window !== 'undefined' && window.matchMedia?.(CONSULTA).matches);
  useEffect(() => {
    const mq = window.matchMedia?.(CONSULTA);
    if (!mq) return undefined;
    const cambio = () => setEs(mq.matches);
    mq.addEventListener?.('change', cambio);
    return () => mq.removeEventListener?.('change', cambio);
  }, []);
  return !!es;
}

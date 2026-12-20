// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\cartas\dnd\mazo\IconoEstado.jsx
// Íconos de los estados y efectos (trazo fino, con el color del estado): sin emojis, se ven igual en todo dispositivo
const ICONOS_ESTADO = {
  furia: <path d="M12 3c.8 3.2 4.6 5 4.6 9.4a4.6 4.6 0 0 1-9.2 0c0-2.2 1-3.4 2.1-4.3.2 1.7 1 2.7 2 3.1-.2-3.2.4-5.6.5-8.2z" />,
  temerario: <path d="M5 4l10 10M19 4L9 14M13.5 15.5l3 3M10.5 15.5l-3 3M15 19l4-4M9 19l-4-4" />,
  'arma-sagrada': <><circle cx="12" cy="12" r="3.2" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" /></>,
  'cancion-espada': <><path d="M9 17.5V6l10-2v11.5" /><circle cx="6.8" cy="17.5" r="2.3" /><circle cx="16.8" cy="15.5" r="2.3" /></>,
  'forma-salvaje': <><ellipse cx="12" cy="15.5" rx="4" ry="3.4" /><circle cx="6.2" cy="10.5" r="1.7" /><circle cx="9.6" cy="6.9" r="1.7" /><circle cx="14.4" cy="6.9" r="1.7" /><circle cx="17.8" cy="10.5" r="1.7" /></>,
  esquivar: <path d="M12 3l7 3v5.2c0 4.6-3 7.8-7 9.8-4-2-7-5.2-7-9.8V6z" />,
  conjuro: <path d="M12 3.5l1.9 6.6 6.6 1.9-6.6 1.9-1.9 6.6-1.9-6.6-6.6-1.9 6.6-1.9z" />,
  conc: <><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></>,
};
export default function IconoEstado({ id }) {
  return <svg className="zm-ef-ico" viewBox="0 0 24 24" aria-hidden="true">{ICONOS_ESTADO[id] || ICONOS_ESTADO.conjuro}</svg>;
}

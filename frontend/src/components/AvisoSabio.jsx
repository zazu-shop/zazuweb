// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\components\AvisoSabio.jsx
// Aviso común: algunas funciones son de pago, y cualquier consulta va al Sabio de la página (el WhatsApp de Zazu;
// si no está configurado, las preguntas frecuentes).
//   <AvisoSabio />                         → recuadro con el texto completo
//   <AvisoSabio linea tema="la música" />  → una línea corta, para debajo de un candado
import { Link } from "react-router-dom";
import "./avisoSabio.css";

const WHATSAPP_NUMERO = import.meta.env.VITE_WHATSAPP_NUMERO || "";

export function enlaceSabio(tema = "el Taller") {
  if (!WHATSAPP_NUMERO) return { href: "/faq", externo: false };
  const texto = encodeURIComponent(`Hola, Sabio de Zazu. Tengo una consulta sobre ${tema}.`);
  return { href: `https://wa.me/${WHATSAPP_NUMERO}?text=${texto}`, externo: true };
}

function Sabio({ tema, children }) {
  const e = enlaceSabio(tema);
  return e.externo
    ? <a href={e.href} target="_blank" rel="noreferrer">{children}</a>
    : <Link to={e.href}>{children}</Link>;
}

export default function AvisoSabio({ linea = false, tema = "el Taller", planes = true, className = "" }) {
  if (linea) {
    return (
      <p className={`zz-sabio is-linea ${className}`}>
        Algunas funciones son de pago{planes && <> (<Link to="/taller/planes">ver planes</Link>)</>}. ¿Dudas? <Sabio tema={tema}>Consulta al Sabio de la página</Sabio>.
      </p>
    );
  }
  return (
    <aside className={`zz-sabio ${className}`} aria-label="Funciones de pago y consultas">
      <svg viewBox="0 0 16 16" aria-hidden="true" className="zz-sabio__icono">
        <path d="M8 1 3 13h10L8 1Zm0 3.2L10.8 11H5.2L8 4.2Z" /><rect x="2" y="13" width="12" height="2" />
      </svg>
      <div>
        <b>Algunas funciones son de pago</b>
        <p>
          El modo narrativo con DM, la música completa fuera de las mesas, el armado automático (después de los 2 gratis del día), la impresión de mapas en A3, A2 y alta calidad, el pixel art y los lugares
          extra se abren con los planes del Taller{planes && <> (<Link to="/taller/planes">ver planes</Link>)</>}. Lo demás es gratis.
          ¿Dudas sobre qué incluye cada plan o sobre un cobro? <Sabio tema={tema}>Consulta al Sabio de la página</Sabio>.
        </p>
      </div>
    </aside>
  );
}

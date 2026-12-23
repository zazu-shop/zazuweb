// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\components\SvgDefs.jsx
// Filtro compartido que da el temblor de "tinta dibujada a pulso" a bordes,
// tarjetas y divisores. Vive una sola vez en el DOM (ver App.jsx) y se
// referencia desde CSS con filter: url(#zz-roughen).
export default function SvgDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <filter id="zz-roughen" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.04" numOctaves="2" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="3.2" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* Pixel art para los íconos y dibujos del juego (modo mazo y mesa): se toma un punto de cada bloque y se
            agranda sin suavizado, así las curvas se ven en escalones. zz-px: bloques de 2; zz-px3: de 3 */}
        {[["zz-px", 2], ["zz-px3", 3]].map(([id, b]) => (
          <filter key={id} id={id} x="0" y="0" width="100%" height="100%" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feFlood x={b / 2} y={b / 2} width="1" height="1" floodColor="#000" />
            <feComposite width={b} height={b} />
            <feTile result="malla" />
            <feComposite in="SourceGraphic" in2="malla" operator="in" />
            <feMorphology operator="dilate" radius={b / 2} />
          </filter>
        ))}
      </defs>
    </svg>
  );
}
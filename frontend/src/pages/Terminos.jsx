// Ruta: C:\Users\TIP\Documents\zazuweb\frontend\src\pages\Terminos.jsx
import RoughDivider from "../components/RoughDivider";
import "./legal.css";

export default function Terminos() {
  return (
    <section className="section zz-legal">
      <div className="container">
        <p className="eyebrow">Zazu Shop</p>
        <h1>Términos y condiciones</h1>
        <p className="lead zz-legal__intro">
          Última actualización: 28 de diciembre de 2026.
        </p>

        <RoughDivider />

        <h2>1. Sobre esta tienda</h2>
        <p>
          Zazu Shop es un taller artesanal que ofrece objetos de temática esotérica, medieval y de
          fantasía, hechos a mano en tiradas pequeñas. Al comprar en este sitio, aceptas los
          términos descritos a continuación.
        </p>

        <h2>2. Precios y disponibilidad</h2>
        <p>
          Los precios se muestran en soles peruanos (S/) e incluyen todos los costos del producto,
          salvo el envío, que se calcula según el método elegido en el checkout. Al ser piezas
          hechas en tiradas pequeñas, el stock mostrado puede variar y, en casos excepcionales, una
          pieza puede agotarse entre que la agregas al carrito y confirmas tu pedido.
        </p>

        <h2>3. Proceso de compra</h2>
        <p>
          Al confirmar tu pedido se genera un número único de seguimiento. El pedido queda en
          estado "pendiente de verificación" hasta que confirmamos tu pago por Yape a través del
          comprobante que nos envías por WhatsApp. Puedes revisar el estado de tu pedido en
          cualquier momento desde la página de <a href="/seguimiento">Seguimiento de pedido</a>.
        </p>

        <h2>4. Métodos de pago</h2>
        <p>
          Actualmente aceptamos pagos por Yape mediante verificación manual del comprobante. No
          almacenamos ni procesamos datos de tarjetas ni cuentas bancarias en este sitio.
        </p>

        <h2>5. Envíos</h2>
        <p>
          Los detalles de costos, zonas de cobertura y tiempos de entrega están descritos en
          nuestra <a href="/politica-envios">Política de envíos y devoluciones</a>.
        </p>

        <h2>6. Uso del sitio</h2>
        <p>
          Al usar este sitio te comprometes a proporcionar información real y actualizada al
          momento de generar un pedido (nombre, correo, celular y, de elegir delivery, dirección y
          DNI), ya que son necesarios para procesar y entregar tu compra correctamente.
        </p>

        <h2>7. Propiedad de los diseños</h2>
        <p>
          Todas las piezas, ilustraciones, el logo y los textos de Zazu Shop son de autoría propia
          o de nuestros talleres colaboradores. Su reproducción o venta sin autorización no está
          permitida.
        </p>

        <h2>8. Taller de cartas: compras digitales y arte propio</h2>
        <p>
          El Taller de cartas es gratis para crear personajes, ver su ficha y su resumen, guardar 7 personajes en tu
          cuenta e imprimir el mazo de todos ellos (frentes en estilo normal). Lo que se vende son servicios: horas del modo narrativo (la IA
          que hace de DM), el pase del mes, lugares para más personajes y el pase de extras de un personaje (arte
          propio, carta especial, reversos y estilo pixel art, también al imprimir). Los precios están en soles y se
          pagan con Mercado Pago.
        </p>
        <p>
          Las horas del modo narrativo que no uses quedan guardadas en tu cuenta. Se descuenta el tiempo de juego
          activo y, si una partida usa la IA mucho más que lo normal, se descuenta lo que corresponde a ese uso. El
          pase del mes incluye hasta 30 horas del modo narrativo en sus 30 días. Si pides un reembolso o el pago se
          revierte, se retira lo que esa compra entregó; lo ya usado queda como saldo pendiente.
        </p>
        <p>
          En el modo narrativo paga solo quien crea la partida; los demás jugadores entran gratis. Con horas compradas
          la partida incluye hasta 5 jugadores contando al anfitrión; del sexto al octavo, cada jugador activo suma un
          25 % al tiempo que se descuenta. El pase del mes incluye hasta 8 jugadores sin recargo. Si las horas se acaban
          a mitad de una partida, el DM se detiene hasta que se recarguen; el mapa, las cartas y el combate siguen.
        </p>
        <p>
          El pase del mes puede renovarse solo cada mes con Mercado Pago; lo cancelas cuando quieras desde tu cuenta o
          desde Planes, y el pase sigue hasta su fecha. Si compras el pase de extras dos veces para el mismo personaje,
          el segundo pago se convierte en horas del modo narrativo. Lo comprado es de tu cuenta y no se transfiere. La
          mesa táctica con DM humano está en desarrollo: se ofrece como demo de 30 minutos y puede mostrar errores.
        </p>
        <p>
          Si subes imágenes para tus cartas, declaras que son tuyas o que tienes permiso para usarlas. Podemos
          retirarlas si alguien reclama sus derechos. Las reglas que muestran las cartas son las del juego, explicadas
          con palabras propias; el Taller no está afiliado a Wizards of the Coast. Parte del material proviene del
          SRD 5.2.1 de Wizards of the Coast, publicado con licencia CC-BY-4.0.
        </p>

        <h2>9. Cambios en estos términos</h2>
        <p>
          Podemos actualizar estos términos ocasionalmente para reflejar cambios en cómo operamos.
          La fecha de la última actualización siempre estará visible en la parte superior de esta
          página.
        </p>

        <h2>10. Contacto</h2>
        <p>
          Si tienes dudas sobre estos términos, escríbenos desde nuestra página de{" "}
          <a href="/pedido-personalizado">Pedido personalizado</a>.
        </p>
      </div>
    </section>
  );
}
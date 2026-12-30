import type { Metadata } from "next";
import { Encabezado, Pie } from "@/components/Marco";

export const metadata: Metadata = { title: "Aviso de privacidad · Gutta Cavat" };

// Aviso de privacidad integral. Datos del responsable confirmados por María.
// Conviene que lo revise un abogado; cualquier cambio de fondo debe reflejarse en la fecha.
export default function AvisoPrivacidad() {
  return (
    <>
      <Encabezado base="/" />
      <main className="legal">
        <h1>Aviso de privacidad integral</h1>
        <p className="muted">Última actualización: 30 de diciembre de 2026</p>

        <h2>1. Quién es responsable de tus datos</h2>
        <p>
          María Arriaga Moreno, persona física que ofrece sus servicios con el nombre comercial Gutta Cavat, con domicilio en Carretera México Toluca 5095,
          Cuajimalpa, Ciudad de México, C.P. 05320 (la «Responsable»), es responsable del tratamiento de tus datos personales conforme a la Ley Federal de
          Protección de Datos Personales en Posesión de los Particulares y demás normativa aplicable. Para cualquier tema de privacidad escribe a{" "}
          <a href="mailto:maria.amrn2@gmail.com">maria.amrn2@gmail.com</a>.
        </p>

        <h2>2. Qué datos recabamos</h2>
        <ul>
          <li>
            <strong>Al agendar una sesión o contratar un plan:</strong> nombre, correo electrónico, el día y la hora elegidos, y lo que decidas contarnos sobre el
            tema de la sesión.
          </li>
          <li>
            <strong>Al solicitar una cotización:</strong> nombre, empresa, puesto, tamaño de la empresa, correo, teléfono o WhatsApp y lo que te gustaría resolver.
          </li>
          <li>
            <strong>Durante las sesiones:</strong> la información que compartas en la conversación y, en su caso, las notas de trabajo que la Responsable tome para
            darte seguimiento.
          </li>
          <li>
            <strong>Para facturar:</strong> los datos fiscales que nos des (por ejemplo, razón social, RFC, régimen fiscal, código postal y uso del CFDI).
          </li>
          <li>
            <strong>Pagos:</strong> Stripe procesa el pago. Recibimos solo el monto, la fecha, el estado del pago y los últimos dígitos y la marca de la tarjeta.
            Nunca recibimos ni guardamos el número completo de tu tarjeta.
          </li>
          <li>
            <strong>Datos técnicos:</strong> el proveedor de alojamiento registra de forma automática datos como la dirección IP, el navegador y la fecha de visita,
            para seguridad y funcionamiento del sitio.
          </li>
        </ul>

        <h2>3. Datos sensibles y financieros</h2>
        <p>
          Por la naturaleza de algunas sesiones (por ejemplo, Platiquemos, liderazgo o educación financiera), es posible que compartas datos sobre tu estado de
          ánimo, tu salud emocional o tu situación financiera o patrimonial. Algunos de estos datos se consideran <strong>sensibles</strong>. Solo los tratamos para
          darte la sesión que pediste y su seguimiento, con las medidas de seguridad adecuadas, y nunca los compartimos con terceros. Para tratarlos te pedimos tu
          consentimiento expreso al agendar, marcando la casilla correspondiente. No tienes que compartir nada que no quieras.
        </p>
        <p>
          Nuestros servicios están dirigidos a personas mayores de 18 años. No recabamos a sabiendas datos de menores de edad.
        </p>

        <h2>4. Para qué usamos tus datos</h2>
        <p>
          <strong>Finalidades necesarias</strong>, que dan origen a la relación contigo:
        </p>
        <ul>
          <li>Agendar tu sesión, cobrarla y enviarte la confirmación, la liga de videollamada y el recordatorio.</li>
          <li>Dar la asesoría, sesión o plan contratado y su seguimiento.</li>
          <li>Responder tu solicitud de cotización y preparar una propuesta.</li>
          <li>Gestionar cancelaciones, reagendas y reembolsos.</li>
          <li>Emitir facturas y cumplir obligaciones legales y fiscales.</li>
        </ul>
        <p>
          <strong>Finalidades secundarias:</strong> ninguna. No usamos tus datos para publicidad, no te enviamos boletines sin pedírtelo y no vendemos ni rentamos
          tus datos.
        </p>

        <h2>5. Con quién se comparten</h2>
        <p>
          Para operar usamos proveedores que tratan tus datos solo por nuestra cuenta y con nuestras instrucciones (encargados), por lo que no se requiere tu
          consentimiento para compartirlos con ellos:
        </p>
        <ul>
          <li>Cal.com: agenda y reservas.</li>
          <li>Google: calendario y videollamadas de Google Meet.</li>
          <li>Stripe: procesamiento de pagos.</li>
          <li>Resend: envío de correos de confirmación y recordatorio.</li>
          <li>Vercel: alojamiento del sitio.</li>
        </ul>
        <p>
          Estos proveedores están en Estados Unidos u otros países, por lo que tus datos pueden almacenarse fuera de México con medidas de protección equivalentes.
          Solo compartimos datos con autoridades cuando una ley o una orden lo exija (por ejemplo, el SAT para la facturación). No hacemos otras transferencias.
        </p>

        <h2>6. Cuánto tiempo los conservamos</h2>
        <p>
          Conservamos tus datos solo el tiempo necesario para las finalidades anteriores. Los datos relacionados con pagos y facturas se guardan el plazo que exigen
          las leyes fiscales (en general, cinco años). Las solicitudes de cotización que no se conviertan en un servicio se eliminan a más tardar un año después.
          Después, los datos se bloquean y se suprimen de forma segura.
        </p>

        <h2>7. Tus derechos (ARCO) y cómo revocar tu consentimiento</h2>
        <p>
          Tienes derecho a <strong>acceder</strong> a tus datos, <strong>rectificarlos</strong>, <strong>cancelarlos</strong> u <strong>oponerte</strong> a su
          uso, así como a <strong>revocar</strong> tu consentimiento o <strong>limitar</strong> el uso o la divulgación de tus datos. Para hacerlo, escribe a{" "}
          <a href="mailto:maria.amrn2@gmail.com">maria.amrn2@gmail.com</a> con:
        </p>
        <ul>
          <li>Tu nombre y un medio para responderte.</li>
          <li>Un documento que acredite tu identidad o, en su caso, la de tu representante.</li>
          <li>Qué derecho quieres ejercer y sobre qué datos, y cualquier información que ayude a localizarlos.</li>
        </ul>
        <p>
          Te responderemos en un plazo máximo de 20 días hábiles y, si procede, haremos efectiva tu solicitud dentro de los 15 días hábiles siguientes. La revocación
          del consentimiento no tiene efectos retroactivos y puede impedir que sigamos dándote un servicio que dependa de esos datos.
        </p>
        <p>
          Si consideras que tu derecho a la protección de datos fue vulnerado, puedes acudir a la autoridad competente en materia de protección de datos personales
          (actualmente, la Secretaría Anticorrupción y Buen Gobierno).
        </p>

        <h2>8. Cookies y almacenamiento en tu navegador</h2>
        <p>
          Este sitio no usa cookies de publicidad ni de rastreo. Cuando contratas un plan, el sitio guarda temporalmente en tu navegador tu nombre, correo y notas
          para no pedírtelos de nuevo al volver del pago; se borran al terminar o al cerrar la pestaña. La agenda de Cal.com y la página de pago de Stripe pueden
          usar cookies técnicas necesarias para funcionar y prevenir fraudes, conforme a sus propias políticas.
        </p>

        <h2>9. Seguridad</h2>
        <p>
          Aplicamos medidas administrativas, técnicas y físicas para proteger tus datos: conexiones cifradas, acceso restringido a la información y proveedores con
          estándares de seguridad reconocidos. Si ocurriera una vulneración que afecte de forma significativa tus derechos, te avisaremos.
        </p>

        <h2>10. Cambios a este aviso</h2>
        <p>
          Cualquier cambio se publicará en esta misma página, con su fecha de actualización. Si el cambio requiere un nuevo consentimiento, te lo pediremos.
        </p>
      </main>
      <Pie />
    </>
  );
}

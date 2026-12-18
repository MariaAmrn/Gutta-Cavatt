import type { Metadata } from "next";
import { Encabezado, Pie } from "@/components/Marco";

export const metadata: Metadata = { title: "Aviso de privacidad · Gutta Cavat" };

// BORRADOR: María (o su asesor legal) debe revisarlo y completar lo marcado como pendiente antes de publicar.
function Pendiente({ children }: { children: React.ReactNode }) {
  return <span className="pendiente">{children}</span>;
}

export default function AvisoPrivacidad() {
  return (
    <>
      <Encabezado base="/" />
      <main className="legal">
        <h1>Aviso de privacidad</h1>
        <p className="muted">Última actualización: <Pendiente>[fecha de publicación]</Pendiente></p>

        <h2>Quién es responsable de tus datos</h2>
        <p>
          María Arriaga Moreno, quien ofrece sus servicios con el nombre comercial Gutta Cavat, con domicilio en <Pendiente>[domicilio para oír y recibir notificaciones]</Pendiente>,
          es responsable del uso y protección de tus datos personales, conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.
        </p>

        <h2>Qué datos recabamos</h2>
        <ul>
          <li>Al agendar una sesión: nombre, correo electrónico y lo que quieras compartir sobre el tema de la sesión.</li>
          <li>Al solicitar una cotización: nombre, empresa, puesto, tamaño de la empresa, correo, teléfono o WhatsApp y lo que te gustaría resolver.</li>
          <li>Para facturar a empresas: los datos fiscales que nos proporciones.</li>
        </ul>
        <p>
          Los pagos se procesan con Stripe. No recibimos ni guardamos los datos completos de tu tarjeta. No recabamos datos personales sensibles; te pedimos no
          compartirlos en los formularios.
        </p>

        <h2>Para qué los usamos</h2>
        <ul>
          <li>Agendar tu sesión, cobrarla y enviarte la confirmación, la liga de videollamada y el recordatorio.</li>
          <li>Responder tu solicitud de cotización y preparar una propuesta.</li>
          <li>Dar la asesoría contratada y su seguimiento.</li>
          <li>Emitir facturas y cumplir obligaciones fiscales.</li>
        </ul>
        <p>No usamos tus datos para fines distintos ni los vendemos.</p>

        <h2>Con quién se comparten</h2>
        <p>
          Para operar el sitio usamos proveedores que tratan tus datos por nuestra cuenta: Cal.com (agenda), Google (calendario y Google Meet), Stripe (pagos),
          Resend (envío de correos) y Vercel (alojamiento del sitio). Algunos están fuera de México. No hacemos otras transferencias salvo las que exija la ley.
        </p>

        <h2>Tus derechos (ARCO)</h2>
        <p>
          Puedes pedir acceder, rectificar, cancelar u oponerte al uso de tus datos, o revocar tu consentimiento, escribiendo a <Pendiente>[correo para privacidad]</Pendiente>.
          Indica tu nombre, el derecho que quieres ejercer y un medio para responderte. Respondemos en los plazos que marca la ley.
        </p>

        <h2>Cookies</h2>
        <p>
          Este sitio no usa cookies de publicidad. La agenda de Cal.com y el pago de Stripe pueden usar cookies técnicas necesarias para funcionar.
        </p>

        <h2>Cambios a este aviso</h2>
        <p>Cualquier cambio se publicará en esta misma página.</p>
      </main>
      <Pie />
    </>
  );
}

import type { Metadata } from "next";
import { Encabezado, Pie } from "@/components/Marco";

export const metadata: Metadata = { title: "Condiciones de servicio y cancelación · Gutta Cavat" };

function Pendiente({ children }: { children: React.ReactNode }) {
  return <span className="pendiente">{children}</span>;
}

export default function Terminos() {
  return (
    <>
      <Encabezado base="/" />
      <main className="legal">
        <h1>Condiciones de servicio y cancelación</h1>

        <h2>Sesiones</h2>
        <p>
          Todas las asesorías son por videollamada. Al reservar recibes un correo de confirmación con la liga de Google Meet y un recordatorio un día antes.
          Precios en pesos mexicanos (MXN).
        </p>

        <h2>Pago</h2>
        <p>
          Las sesiones personales se pagan al reservar, con pago electrónico. Los planes mensuales Advisory y Growth se cobran cada mes con pago electrónico.
          Strategic Partner, Fractional Management y Capacitación corporativa se cotizan a la medida.
        </p>
        <p>Emito factura a empresas.</p>

        <h2>Cambios y cancelaciones</h2>
        <p>
          Puedes cambiar o cancelar tu sesión sin costo con al menos 24 horas de anticipación, desde la liga de tu correo de confirmación.{" "}
          <Pendiente>[Qué pasa si se cancela con menos de 24 horas y cómo se cancela un plan mensual]</Pendiente>
        </p>

        <h2>Alcance</h2>
        <p>
          <strong>Platiquemos</strong> es una conversación de acompañamiento y no sustituye una terapia ni atención de salud mental. Si estás en crisis, llama a la
          Línea de la Vida: 800 911 2000, gratis las 24 horas, o al 911.
        </p>
        <p>
          <strong>Educación financiera</strong> es una asesoría educativa y no es una recomendación de inversión en valores específicos.
        </p>
      </main>
      <Pie />
    </>
  );
}

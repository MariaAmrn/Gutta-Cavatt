import type { Metadata } from "next";
import { Encabezado, Pie } from "@/components/Marco";

export const metadata: Metadata = { title: "Condiciones de servicio y cancelación · Gutta Cavat" };

export default function Terminos() {
  return (
    <>
      <Encabezado base="/" />
      <main className="legal">
        <h1>Condiciones de servicio y cancelación</h1>

        <h2>Sesiones</h2>
        <p>
          Todas las asesorías son por videollamada. Las sesiones personales duran 60 minutos (Platiquemos, 30 minutos) y cada sesión de los planes
          Advisory y Growth dura 1 hora. Precios en pesos mexicanos (MXN) con IVA incluido.
        </p>

        <h2>Pago</h2>
        <p>
          Las sesiones personales se pagan al reservar, con pago electrónico. Los planes mensuales Advisory y Growth se cobran cada mes con pago electrónico.
          Strategic Partner, Fractional Management y Capacitación corporativa se cotizan a la medida.
        </p>
        <p>Emito factura a empresas.</p>

        <h2>Confirmación y recordatorio</h2>
        <p>
          Al reservar recibes un correo de confirmación con la liga de Google Meet y las opciones para <strong>reagendar</strong> o <strong>cancelar</strong>.
          Un día antes de tu sesión te llega otro correo para confirmarla, también con las opciones para reagendar o cancelar. Reagendar te lleva al
          calendario para elegir un nuevo horario.
        </p>

        <h2>Cancelaciones y reembolsos</h2>
        <p>
          Si cancelas a más tardar 24 horas después de haber hecho tu reserva, se te devuelve el total. Pasado ese tiempo, solo se devuelve la mitad.
        </p>
        <p>
          Los planes mensuales Advisory y Growth siguen las mismas reglas: sus sesiones se reagendan o cancelan desde tus correos, y el plan se cancela
          igual, con la opción de cancelar de tus correos. El reembolso del cobro mensual es total si cancelas a más tardar 24 horas después de haberlo
          pagado; pasado ese tiempo, se devuelve la mitad.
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

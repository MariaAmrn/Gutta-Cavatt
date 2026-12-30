import type { Metadata } from "next";
import { Encabezado, Pie } from "@/components/Marco";

export const metadata: Metadata = { title: "Condiciones de servicio y cancelación · Gutta Cavat" };

export default function Terminos() {
  return (
    <>
      <Encabezado base="/" />
      <main className="legal">
        <h1>Condiciones de servicio y cancelación</h1>
        <p className="muted">Última actualización: 30 de diciembre de 2026</p>

        <h2>Quién presta el servicio</h2>
        <p>
          María Arriaga Moreno, persona física que ofrece sus servicios con el nombre comercial Gutta Cavat, con domicilio en Carretera México Toluca 5095,
          Cuajimalpa, Ciudad de México, C.P. 05320. Para dudas, aclaraciones o quejas, responde cualquiera de los correos de tu reserva o escríbenos desde el
          formulario de cotización del sitio; te respondemos en un máximo de 3 días hábiles. Al agendar o contratar aceptas estas condiciones.
        </p>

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
        <p>
          Los planes Advisory y Growth <strong>se renuevan y cobran automáticamente cada mes</strong>, en la misma fecha en que los contrataste, hasta que los
          canceles. Puedes cancelar el plan en cualquier momento desde tus correos; al cancelarlo ya no se hacen más cargos. Las sesiones del mes que no se usen no se acumulan para el siguiente.
        </p>
        <p>Emito factura a empresas.</p>

        <h2>Confirmación y recordatorio</h2>
        <p>
          Al reservar recibes un correo de confirmación con la liga de Google Meet y las opciones para <strong>reagendar</strong> o <strong>cancelar</strong>.
          Un día antes de tu sesión te llega otro correo para confirmarla con un solo clic, también con las opciones para reagendar o cancelar. Reagendar te lleva al
          calendario para elegir un nuevo horario.
        </p>

        <h2>Cancelaciones y reembolsos</h2>
        <p>
          Si cancelas a más tardar 24 horas después de haber hecho tu reserva, se te devuelve el total. Pasado ese tiempo, solo se devuelve la mitad.
        </p>
        <p>
          En los planes mensuales Advisory y Growth, tus correos traen dos opciones de cancelación: <strong>cancelar solo la sesión</strong> o{" "}
          <strong>cancelar el plan completo</strong>. En ambos casos se pide el motivo de cancelación. Las sesiones también se pueden reagendar desde tus
          correos. Se aplica la misma regla: reembolso total si cancelas a más tardar 24 horas después de haber reservado o pagado; pasado ese tiempo,
          se devuelve la mitad.
        </p>

        <h2>Inasistencias y retrasos</h2>
        <p>
          Si no te conectas a la videollamada y no cancelaste ni reagendaste antes, la sesión se da por tomada y no hay reembolso. Si llegas tarde, la sesión
          termina a la hora programada. Si por causas de nuestra parte la sesión no puede darse, te ofrecemos reagendar sin costo o la devolución del total.
        </p>

        <h2>Alcance</h2>
        <p>
          <strong>Platiquemos</strong> es una conversación de acompañamiento y no sustituye una terapia ni atención de salud mental. Si estás en crisis, llama a la
          Línea de la Vida: 800 911 2000, gratis las 24 horas, o al 911.
        </p>
        <p>
          <strong>Educación financiera</strong> es una asesoría educativa y no es una recomendación de inversión en valores específicos.
        </p>
        <p>
          Las asesorías son orientación profesional basada en experiencia. Las decisiones que tomes y sus resultados son tu responsabilidad; no se garantizan
          resultados específicos.
        </p>

        <h2>Materiales</h2>
        <p>
          Los materiales que recibas en las sesiones, talleres o programas son para tu uso o el de tu empresa. No pueden revenderse ni publicarse sin permiso.
        </p>

        <h2>Tus datos</h2>
        <p>
          El tratamiento de tus datos personales se rige por nuestro <a href="/aviso-de-privacidad">aviso de privacidad</a>.
        </p>

        <h2>Ley aplicable</h2>
        <p>
          Estas condiciones se rigen por las leyes de México. Como consumidor, conservas todos los derechos que te da la Ley Federal de Protección al Consumidor
          y puedes acudir a la Procuraduría Federal del Consumidor (PROFECO).
        </p>
      </main>
      <Pie />
    </>
  );
}

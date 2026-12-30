import type { Metadata } from "next";
import { Encabezado, Pie } from "@/components/Marco";
import { Palomita } from "@/components/Sello";
import { SERVICIOS_AGENDA } from "@/lib/servicios";

export const metadata: Metadata = { title: "¡Gracias! · Gutta Cavat", robots: { index: false } };

// Cal.com redirige aquí al terminar la reserva («Redirigir al reservar»). Si la opción de
// reenviar los datos de la reserva está activa, llegan eventTypeSlug, startTime y attendeeName.
// Nada de eso es confiable: solo se usa para el saludo y la fecha, y el correo nunca se muestra.
type Params = Record<string, string | string[] | undefined>;
const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

function primerNombre(v: string) {
  const n = v.trim().split(/\s+/)[0] ?? "";
  return n.slice(0, 40);
}

function fecha(v: string) {
  const d = new Date(v);
  if (!v || Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "full", timeStyle: "short", timeZone: "America/Mexico_City" }).format(d);
}

export default async function PaginaGracias({ searchParams }: { searchParams: Promise<Params> }) {
  const q = await searchParams;
  const nombre = primerNombre(uno(q.attendeeName) || uno(q.name));
  const sesion = SERVICIOS_AGENDA.find((s) => s.calSlug === uno(q.eventTypeSlug) || s.calSlug === uno(q.slug));
  const cuando = fecha(uno(q.startTime));

  return (
    <>
      <Encabezado base="/" />
      <main className="legal" style={{ maxWidth: 720 }}>
        <div role="status" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <h1>{nombre ? `¡Gracias, ${nombre}!` : "¡Gracias!"} Tu sesión quedó agendada</h1>
          {(sesion || cuando) && (
            <p style={{ fontSize: 18, margin: 0 }}>
              {sesion?.nombre.replace(" (mensual)", "")}
              {sesion && cuando ? ", " : ""}
              {cuando ? `${cuando} (hora de Ciudad de México)` : ""}.
            </p>
          )}
          <ul className="palomitas" style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            <li style={{ display: "flex", gap: 10 }}><Palomita />Tu pago quedó registrado y te llegará el recibo a tu correo.</li>
            <li style={{ display: "flex", gap: 10 }}><Palomita />En tu correo tienes la confirmación con la liga de Google Meet.</li>
            <li style={{ display: "flex", gap: 10 }}><Palomita />Un día antes te escribo para que confirmes tu asistencia.</li>
          </ul>
          <p className="muted" style={{ fontSize: 14, margin: 0 }}>
            Si necesitas reagendar o cancelar, usa las opciones del correo de confirmación. Reembolso total si cancelas a más tardar 24 horas después de reservar; después, la mitad. <a href="/terminos">Condiciones</a>
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <a href="/" className="btn btn-azul">Volver al inicio</a>
            <a href="/#agenda" className="btn btn-contorno">Agendar otra sesión</a>
          </div>
          <p className="muted" style={{ fontSize: 14 }}>María Arriaga Moreno · Gutta Cavat</p>
        </div>
      </main>
      <Pie />
    </>
  );
}

// Arma el correo de recordatorio un día antes (sin dependencias: se prueba en tests/).
import { SERVICIOS_AGENDA } from "./servicios.ts";
import { escaparHtml } from "./validacion.ts";

export type DatosRecordatorio = { uid: string; slug: string; titulo: string; inicio: string; nombre: string; correo: string; meet: string };

const POR_SLUG = new Map(SERVICIOS_AGENDA.map((s) => [s.calSlug, s]));

/** Solo los 6 eventos de Gutta Cavat (no Asesoría FATED ni otros). */
export function servicioDeReserva(r: Pick<DatosRecordatorio, "slug" | "titulo">) {
  if (r.slug) return POR_SLUG.get(r.slug);
  // Sin slug en la respuesta: el título de Cal.com empieza con el nombre del evento.
  return SERVICIOS_AGENDA.find((s) => r.titulo.toLowerCase().startsWith(s.nombre.replace(/ \(mensual\)$/, "").toLowerCase()));
}

/** Reservas que no deben recibir recordatorio ni confirmarse: canceladas, rechazadas o sin pago / sin aprobar. */
export function reservaInactiva(estado: string): "cancelada" | "pendiente" | null {
  const e = estado.toLowerCase();
  if (e.includes("cancel") || e.includes("reject")) return "cancelada";
  if (e.includes("pending") || e.includes("unconfirmed") || e.includes("awaiting")) return "pendiente";
  return null;
}

/** Sesiones que se pagan dentro de Cal.com (no los planes, que se pagan antes en Stripe). */
const SLUGS_CON_PAGO = new Set(SERVICIOS_AGENDA.filter((s) => !s.mensual).map((s) => s.calSlug));

/**
 * ¿Hay que cancelar esta reserva para liberar el horario? Solo si es una sesión de pago de
 * Gutta Cavat, sigue sin confirmar (no se pagó) y ya pasaron `plazoMin` minutos desde que se hizo.
 */
export function debeLiberarse(r: { slug: string; titulo: string; estado: string; creada: string }, ahora: number, plazoMin: number): boolean {
  if (reservaInactiva(r.estado) !== "pendiente") return false;
  const s = servicioDeReserva(r);
  if (!s || !SLUGS_CON_PAGO.has(s.calSlug)) return false;
  const creada = new Date(r.creada).getTime();
  if (!Number.isFinite(creada)) return false;
  return ahora - creada >= plazoMin * 60_000;
}

export function armarRecordatorio(r: DatosRecordatorio, sitio: string, calOrigen = "https://app.cal.com") {
  const s = servicioDeReserva(r);
  if (!s) return null;
  const nombreSesion = s.nombre.replace(/ \(mensual\)$/, "");
  const cancelar = `${calOrigen}/booking/${encodeURIComponent(r.uid)}?cancel=true`;
  const reagendar = `${calOrigen}/reschedule/${encodeURIComponent(r.uid)}`;
  const correo = encodeURIComponent(r.correo);
  const confirmar = `${sitio}/confirmar?correo=${correo}&sesion=${encodeURIComponent(cancelar)}`;
  const plan = s.id === "adv" || s.id === "grow" ? s.id : null;
  const cancelarPlan = plan ? `${sitio}/cancelar?plan=${plan}&correo=${correo}&sesion=${encodeURIComponent(cancelar)}` : null;
  const cuando = new Intl.DateTimeFormat("es-MX", { dateStyle: "full", timeStyle: "short", timeZone: "America/Mexico_City" }).format(new Date(r.inicio));
  const hola = r.nombre ? `Hola ${r.nombre.split(/\s+/)[0]}:` : "Hola:";
  const leyenda = "Si cancelas a más tardar 24 horas después de haber hecho tu reserva, se te devuelve el total. Pasado ese tiempo, solo se devuelve la mitad.";

  const boton = (href: string, txt: string, oscuro = true) =>
    `<a href="${escaparHtml(href)}" style="display:inline-block;margin:4px 8px 4px 0;padding:12px 22px;border-radius:999px;font-weight:600;text-decoration:none;${
      oscuro ? "background:#141416;color:#ffffff" : "background:#ffffff;color:#141416;border:1.5px solid #141416"
    }">${escaparHtml(txt)}</a>`;
  const cancelBotones = cancelarPlan
    ? boton(cancelarPlan, "Cancelar solo esta sesión", false) + boton(cancelarPlan, "Cancelar mi plan completo", false)
    : boton(cancelar, "Cancelar", false);

  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#141416;max-width:560px">
<p style="font-family:Georgia,serif;letter-spacing:.08em;font-size:20px;margin:0 0 20px">GUTTA CAVAT</p>
<p>${escaparHtml(hola)}</p>
<p>Te recuerdo tu sesión <strong>${escaparHtml(nombreSesion)}</strong>: ${escaparHtml(cuando)} (hora de Ciudad de México).</p>
<p>${boton(confirmar, "Confirmar mi sesión")}</p>
${r.meet ? `<p>Liga de la videollamada: <a href="${escaparHtml(r.meet)}">${escaparHtml(r.meet)}</a></p>` : ""}
<p>¿Necesitas cambiarla?</p>
<p>${boton(reagendar, "Reagendar", false)}${cancelBotones}</p>
<p style="font-size:13px;color:#55565e">${escaparHtml(leyenda)}</p>
<p style="font-size:13px;color:#55565e">María Arriaga Moreno · Gutta Cavat</p>
</div>`;

  const texto = [
    hola,
    "",
    `Te recuerdo tu sesión ${nombreSesion}: ${cuando} (hora de Ciudad de México).`,
    "",
    `Confirmar mi sesión: ${confirmar}`,
    ...(r.meet ? [`Liga de la videollamada: ${r.meet}`] : []),
    "",
    `Reagendar: ${reagendar}`,
    ...(cancelarPlan ? [`Cancelar solo esta sesión o mi plan completo: ${cancelarPlan}`] : [`Cancelar: ${cancelar}`]),
    "",
    leyenda,
    "",
    "María Arriaga Moreno · Gutta Cavat",
  ].join("\n");

  return { asunto: `Confirma tu sesión: ${nombreSesion}, ${cuando}`, html, texto };
}

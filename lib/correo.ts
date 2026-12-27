import { escaparHtml } from "./validacion";

// Envío de avisos al correo de María con Resend (https://resend.com).
// El destino vive solo en variables del servidor: nunca se publica en el sitio.

export type ResultadoEnvio = "ok" | "sin-configurar" | "error";

export async function avisarAMaria(asunto: string, titulo: string, filas: [string, string][], responderA: string, idempotencia?: string): Promise<ResultadoEnvio> {
  const clave = process.env.RESEND_API_KEY;
  const para = process.env.COTIZACION_CORREO_DESTINO;
  const de = process.env.COTIZACION_CORREO_REMITENTE || "Gutta Cavat <onboarding@resend.dev>";
  if (!clave || !para) {
    console.error("[correo] Falta RESEND_API_KEY o COTIZACION_CORREO_DESTINO");
    return "sin-configurar";
  }
  const html =
    `<h2 style="font-family:Georgia,serif">${escaparHtml(titulo)}</h2><table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">` +
    filas
      .map(([k, v]) => `<tr><td style="vertical-align:top;color:#55565e"><strong>${escaparHtml(k)}</strong></td><td style="white-space:pre-wrap">${escaparHtml(v)}</td></tr>`)
      .join("") +
    `</table>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json", ...(idempotencia ? { "Idempotency-Key": idempotencia } : {}) },
    body: JSON.stringify({ from: de, to: [para], ...(responderA ? { reply_to: responderA } : {}), subject: asunto, html, text: filas.map(([k, v]) => `${k}: ${v}`).join("\n") }),
  });
  if (!res.ok) {
    console.error("[correo] Resend respondió", res.status, await res.text().catch(() => ""));
    return "error";
  }
  return "ok";
}

const ventana = new Map<string, number[]>();
/** Límite sencillo por IP: más de 5 envíos en 10 minutos se rechazan. */
export function demasiadas(req: Request): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const ahora = Date.now();
  const recientes = (ventana.get(ip) ?? []).filter((t) => ahora - t < 10 * 60_000);
  recientes.push(ahora);
  ventana.set(ip, recientes);
  return recientes.length > 5;
}

export function estadoHttp(r: ResultadoEnvio): number {
  return r === "ok" ? 200 : r === "sin-configurar" ? 503 : 502;
}

/** Envía un correo a un cliente (recordatorios). Con `idempotencia`, Resend no repite el mismo envío en 24 h. */
export async function enviarCorreo(o: { para: string; asunto: string; html: string; texto: string; idempotencia?: string }): Promise<ResultadoEnvio> {
  const clave = process.env.RESEND_API_KEY;
  const de = process.env.RECORDATORIO_CORREO_REMITENTE || process.env.COTIZACION_CORREO_REMITENTE;
  const responderA = process.env.RECORDATORIO_RESPONDER_A || process.env.COTIZACION_CORREO_DESTINO;
  if (!clave || !de) {
    console.error("[correo] Falta RESEND_API_KEY o el remitente");
    return "sin-configurar";
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${clave}`,
      "Content-Type": "application/json",
      ...(o.idempotencia ? { "Idempotency-Key": o.idempotencia } : {}),
    },
    body: JSON.stringify({ from: de, to: [o.para], ...(responderA ? { reply_to: responderA } : {}), subject: o.asunto, html: o.html, text: o.texto }),
  });
  if (!res.ok) {
    console.error("[correo] Resend respondió", res.status, await res.text().catch(() => ""));
    return "error";
  }
  return "ok";
}

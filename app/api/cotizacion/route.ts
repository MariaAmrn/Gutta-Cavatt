import { NextResponse } from "next/server";
import { INTERESES, escaparHtml, validarCotizacion } from "@/lib/validacion";

// Envía la solicitud de cotización al correo de María con Resend (https://resend.com).
// El correo de destino vive solo en variables de entorno del servidor: nunca se publica en el sitio.

const ventana = new Map<string, number[]>();
function demasiadas(ip: string): boolean {
  const ahora = Date.now();
  const recientes = (ventana.get(ip) ?? []).filter((t) => ahora - t < 10 * 60_000);
  recientes.push(ahora);
  ventana.set(ip, recientes);
  return recientes.length > 5;
}

export async function POST(req: Request) {
  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Trampa para bots: si el campo oculto viene lleno, respondemos "ok" sin enviar nada.
  if (typeof cuerpo.sitio === "string" && cuerpo.sitio.trim() !== "") return NextResponse.json({ ok: true });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (demasiadas(ip)) return NextResponse.json({ ok: false, error: "demasiadas" }, { status: 429 });

  const r = validarCotizacion(cuerpo);
  if (!r.ok) return NextResponse.json({ ok: false, errores: r.errores }, { status: 422 });
  const c = r.datos;

  const clave = process.env.RESEND_API_KEY;
  const para = process.env.COTIZACION_CORREO_DESTINO;
  const de = process.env.COTIZACION_CORREO_REMITENTE || "Gutta Cavat <onboarding@resend.dev>";
  if (!clave || !para) {
    console.error("[cotizacion] Falta RESEND_API_KEY o COTIZACION_CORREO_DESTINO");
    return NextResponse.json({ ok: false, error: "sin-configurar" }, { status: 503 });
  }

  const filas: [string, string][] = [
    ["¿Qué te interesa?", INTERESES[c.interes]],
    ["Nombre", c.nombre],
    ["Empresa", c.empresa],
    ["Puesto", c.puesto || "—"],
    ["Tamaño de la empresa", c.tamano || "—"],
    ["Correo", c.correo],
    ["Teléfono o WhatsApp", c.telefono || "—"],
    ["¿Qué le gustaría resolver?", c.mensaje || "—"],
  ];
  const html =
    `<h2 style="font-family:Georgia,serif">Nueva solicitud de cotización</h2><table cellpadding="6" style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">` +
    filas
      .map(([k, v]) => `<tr><td style="vertical-align:top;color:#55565e"><strong>${escaparHtml(k)}</strong></td><td style="white-space:pre-wrap">${escaparHtml(v)}</td></tr>`)
      .join("") +
    `</table>`;
  const text = filas.map(([k, v]) => `${k}: ${v}`).join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: de,
      to: [para],
      reply_to: c.correo,
      subject: `Cotización: ${INTERESES[c.interes]} · ${c.empresa}`,
      html,
      text,
    }),
  });
  if (!res.ok) {
    console.error("[cotizacion] Resend respondió", res.status, await res.text().catch(() => ""));
    return NextResponse.json({ ok: false, error: "envio" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}

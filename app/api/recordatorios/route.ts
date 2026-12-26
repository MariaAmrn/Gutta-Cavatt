import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { listarReservas } from "@/lib/cal";
import { enviarCorreo } from "@/lib/correo";
import { armarRecordatorio, reservaInactiva } from "@/lib/recordatorio";

// Recordatorio un día antes, enviado por el sitio (los flujos de Cal.com con texto propio son de pago).
// Lo llama cada hora la tarea de GitHub Actions (.github/workflows/recordatorios.yml) con
// Authorization: Bearer <RECORDATORIOS_SECRETO>. Toma las reservas que empiezan entre 20 y 25 horas
// después; como corre cada hora, cada reserva cae varias veces en la ventana, y la clave de
// idempotencia de Resend (por reserva) hace que el correo salga una sola vez.
// ?simular=1 devuelve lo que se mandaría, sin mandar nada.

export const dynamic = "force-dynamic";

function autorizado(req: Request): boolean {
  const secreto = process.env.RECORDATORIOS_SECRETO || "";
  const recibido = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  if (secreto.length < 16 || recibido.length !== secreto.length) return false;
  return timingSafeEqual(Buffer.from(recibido), Buffer.from(secreto));
}

export async function GET(req: Request) {
  if (!autorizado(req)) return NextResponse.json({ ok: false }, { status: 401 });
  const simular = new URL(req.url).searchParams.get("simular") === "1";
  const sitio = (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/$/, "");
  const calOrigen = process.env.NEXT_PUBLIC_CAL_ORIGEN || "https://app.cal.com";

  const ahora = Date.now();
  const reservas = await listarReservas(new Date(ahora + 20 * 3600e3), new Date(ahora + 25 * 3600e3));
  if (reservas === "sin-clave") return NextResponse.json({ ok: false, error: "falta CAL_API_KEY" }, { status: 503 });
  if (reservas === "error") return NextResponse.json({ ok: false, error: "cal" }, { status: 502 });

  const resultado: { uid: string; sesion: string; para: string; envio: string }[] = [];
  for (const r of reservas) {
    // Sin pago o canceladas: no se recuerdan (Cal.com las marca «pendiente» mientras no se paga).
    if (reservaInactiva(r.estado) || !r.correo) continue;
    const correo = armarRecordatorio(r, sitio, calOrigen);
    if (!correo) continue; // no es un evento de Gutta Cavat
    const envio = simular
      ? "simulado"
      : await enviarCorreo({ para: r.correo, asunto: correo.asunto, html: correo.html, texto: correo.texto, idempotencia: `recordatorio-${r.uid}` });
    resultado.push({ uid: r.uid, sesion: correo.asunto, para: r.correo, envio });
  }
  const ok = resultado.every((x) => x.envio === "ok" || x.envio === "simulado");
  // Si algo falla, error HTTP para que la tarea de GitHub Actions se marque en rojo.
  return NextResponse.json({ ok, enviados: resultado }, { status: ok ? 200 : 502 });
}

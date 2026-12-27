import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { cancelarReserva, listarReservas, listarSinConfirmar } from "@/lib/cal";
import { avisarAMaria, enviarCorreo } from "@/lib/correo";
import { armarRecordatorio, debeLiberarse, reservaInactiva } from "@/lib/recordatorio";

// 1) Libera horarios: cancela en Cal.com las sesiones de pago que siguen sin pagar después de
//    PAGO_PLAZO_MINUTOS (30 por omisión), para que la agenda solo guarde sesiones pagadas.
// 2) Recordatorio un día antes, enviado por el sitio (los flujos de Cal.com con texto propio son de pago),
//    solo para reservas pagadas y confirmadas.
// Lo llama cada 15 minutos la tarea de GitHub Actions (.github/workflows/recordatorios.yml) con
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

  // 1) Liberar horarios sin pago.
  const plazo = Math.max(10, Number(process.env.PAGO_PLAZO_MINUTOS) || 30);
  const liberadas: { uid: string; sesion: string; resultado: string }[] = [];
  const sinConfirmar = await listarSinConfirmar();
  if (sinConfirmar === "sin-clave") return NextResponse.json({ ok: false, error: "falta CAL_API_KEY" }, { status: 503 });
  if (sinConfirmar === "clave-invalida") {
    // La clave de Cal.com dura máximo un año: si venció, avisar a María (un correo al día).
    const dia = new Date(ahora).toISOString().slice(0, 10);
    await avisarAMaria(
      "Acción necesaria: renovar la clave de Cal.com del sitio",
      "La clave de Cal.com del sitio dejó de funcionar",
      [
        ["Qué pasa", "Mientras no se renueve, el sitio no manda recordatorios ni libera horarios sin pago, y «Confirmar mi sesión» no puede revisar las reservas."],
        ["Cómo arreglarlo", "1) Cal.com → Settings → Developer → API Keys → crear una nueva (365 días). 2) Vercel → proyecto gutta-cavatt → Settings → Environment Variables → CAL_API_KEY → Edit → pegar la nueva. 3) Deployments → Redeploy. 4) Borrar en Cal.com la clave vieja."],
      ],
      "",
      `cal-clave-invalida-${dia}`,
    );
    return NextResponse.json({ ok: false, error: "clave de Cal.com inválida o vencida" }, { status: 502 });
  }
  if (sinConfirmar === "error") return NextResponse.json({ ok: false, error: "cal" }, { status: 502 });
  for (const r of sinConfirmar) {
    if (!debeLiberarse(r, ahora, plazo)) continue;
    const hecho = simular ? true : await cancelarReserva(r.uid, "No se completó el pago, así que el horario se liberó. Si aún quieres tu sesión, puedes agendarla de nuevo en guttacavat.mx.");
    liberadas.push({ uid: r.uid, sesion: r.titulo, resultado: simular ? "simulado" : hecho ? "cancelada" : "error" });
  }

  // 2) Recordatorios.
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
  const ok = resultado.every((x) => x.envio === "ok" || x.envio === "simulado") && liberadas.every((x) => x.resultado !== "error");
  // Si algo falla, error HTTP para que la tarea de GitHub Actions se marque en rojo.
  return NextResponse.json({ ok, liberadas, enviados: resultado }, { status: ok ? 200 : 502 });
}

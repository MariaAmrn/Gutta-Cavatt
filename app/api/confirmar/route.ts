import { NextResponse } from "next/server";
import { correoValido, uidDeReserva } from "@/lib/validacion";
import { avisarAMaria, demasiadas, estadoHttp } from "@/lib/correo";
import { reservaInactiva } from "@/lib/recordatorio";
import { buscarReserva } from "@/lib/cal";

// Confirmación en un clic desde el recordatorio de un día antes.
// La página /confirmar llama aquí con POST al abrirse (no con solo abrir la liga, para que
// los revisores automáticos de ligas de algunos correos no confirmen por la persona).

const yaAvisadas = new Set<string>(); // evita avisos repetidos mientras viva esta instancia

export async function POST(req: Request) {
  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const uid = uidDeReserva(typeof cuerpo.sesion === "string" ? cuerpo.sesion : "");
  if (!uid) return NextResponse.json({ ok: false, error: "liga" }, { status: 400 });
  if (demasiadas(req)) return NextResponse.json({ ok: false, error: "demasiadas" }, { status: 429 });
  const correoLiga = typeof cuerpo.correo === "string" && correoValido(cuerpo.correo) ? cuerpo.correo.trim().slice(0, 200) : "";

  const reserva = await buscarReserva(uid);
  if (reserva === null) return NextResponse.json({ ok: false, error: "no-encontrada" }, { status: 404 });
  if (reserva !== "sin-clave") {
    const inactiva = reservaInactiva(reserva.estado);
    if (inactiva) return NextResponse.json({ ok: false, error: inactiva }, { status: 409 });
    if (reserva.inicio && new Date(reserva.inicio).getTime() < Date.now()) {
      return NextResponse.json({ ok: false, error: "pasada" }, { status: 409 });
    }
  }
  const datos = reserva === "sin-clave" ? null : reserva;

  if (!yaAvisadas.has(uid)) {
    const cuando = datos?.inicio
      ? new Date(datos.inicio).toLocaleString("es-MX", { dateStyle: "full", timeStyle: "short", timeZone: "America/Mexico_City" })
      : "";
    const quien = datos?.nombre || correoLiga || "Una persona";
    const envio = await avisarAMaria(
      `Sesión confirmada · ${quien}${datos?.titulo ? ` · ${datos.titulo}` : ""}`,
      "Sesión confirmada",
      [
        ["Quién", datos?.nombre || "—"],
        ["Correo", datos?.correo || correoLiga || "—"],
        ["Sesión", datos?.titulo || "—"],
        ["Cuándo", cuando ? `${cuando} (hora de Ciudad de México)` : "—"],
        ["Reserva", uid],
        ...(datos ? [] : ([["Nota", "Sin CAL_API_KEY: no se comprobó la reserva con Cal.com."]] as [string, string][])),
      ],
      datos?.correo || correoLiga || "no-reply@guttacavat.mx",
    );
    if (envio !== "ok") return NextResponse.json({ ok: false, error: envio }, { status: estadoHttp(envio) });
    yaAvisadas.add(uid);
  }

  return NextResponse.json({ ok: true, titulo: datos?.titulo ?? "", inicio: datos?.inicio ?? "" });
}

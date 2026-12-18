import { NextResponse } from "next/server";
import { PLANES_MENSUALES, validarCancelacionPlan } from "@/lib/validacion";
import { avisarAMaria, demasiadas, estadoHttp } from "@/lib/correo";

// Cancelación en los planes mensuales (Advisory o Growth): una sesión o el plan completo, siempre con motivo.
// Avisa a María. Si es el plan completo, ella cancela la suscripción en Stripe y hace el reembolso que corresponda.
export async function POST(req: Request) {
  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (typeof cuerpo.sitio === "string" && cuerpo.sitio.trim() !== "") return NextResponse.json({ ok: true });
  if (demasiadas(req)) return NextResponse.json({ ok: false, error: "demasiadas" }, { status: 429 });

  const r = validarCancelacionPlan(cuerpo);
  if (!r.ok) return NextResponse.json({ ok: false, errores: r.errores }, { status: 422 });
  const c = r.datos;
  const plan = PLANES_MENSUALES[c.plan];

  const esPlan = c.tipo === "plan";
  const envio = await avisarAMaria(
    esPlan ? `Cancelación del plan ${plan} completo · ${c.nombre}` : `Cancelación de una sesión del plan ${plan} · ${c.nombre}`,
    esPlan ? `Solicitud para cancelar el plan ${plan} completo` : `Cancelación de una sesión del plan ${plan}`,
    [
      ["Qué cancela", esPlan ? "El plan completo" : "Solo una sesión (la cancela en Cal.com)"],
      ["Plan", plan],
      ["Nombre", c.nombre],
      ["Correo", c.correo],
      ["Motivo de cancelación", c.motivo],
      ["Fecha de la solicitud", new Date().toLocaleString("es-MX", { timeZone: "America/Mexico_City" })],
      [
        "Qué sigue",
        esPlan
          ? "Cancelar la suscripción en Stripe y reembolsar el último cobro: total si pidió cancelar a más tardar 24 h después de pagarlo; si no, la mitad."
          : "El plan sigue activo. Revisar el reembolso según la regla de 24 h.",
      ],
    ],
    c.correo,
  );
  return NextResponse.json({ ok: envio === "ok", ...(envio === "ok" ? {} : { error: envio }) }, { status: estadoHttp(envio) });
}

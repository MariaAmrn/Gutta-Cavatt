import { NextResponse } from "next/server";
import { INTERESES, validarCotizacion } from "@/lib/validacion";
import { avisarAMaria, demasiadas, estadoHttp } from "@/lib/correo";

// Envía la solicitud de cotización al correo de María.
export async function POST(req: Request) {
  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  // Trampa para bots: si el campo oculto viene lleno, respondemos "ok" sin enviar nada.
  if (typeof cuerpo.sitio === "string" && cuerpo.sitio.trim() !== "") return NextResponse.json({ ok: true });
  if (demasiadas(req)) return NextResponse.json({ ok: false, error: "demasiadas" }, { status: 429 });

  const r = validarCotizacion(cuerpo);
  if (!r.ok) return NextResponse.json({ ok: false, errores: r.errores }, { status: 422 });
  const c = r.datos;

  const envio = await avisarAMaria(
    `Cotización: ${INTERESES[c.interes]} · ${c.empresa}`,
    "Nueva solicitud de cotización",
    [
      ["¿Qué te interesa?", INTERESES[c.interes]],
      ["Nombre", c.nombre],
      ["Empresa", c.empresa],
      ["Puesto", c.puesto || "—"],
      ["Tamaño de la empresa", c.tamano || "—"],
      ["Correo", c.correo],
      ["Teléfono o WhatsApp", c.telefono || "—"],
      ["¿Qué le gustaría resolver?", c.mensaje || "—"],
    ],
    c.correo,
  );
  return NextResponse.json({ ok: envio === "ok", ...(envio === "ok" ? {} : { error: envio }) }, { status: estadoHttp(envio) });
}

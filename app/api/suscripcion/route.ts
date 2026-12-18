import { NextResponse } from "next/server";

// Verifica con Stripe que el pago de un plan mensual (Advisory o Growth) se completó,
// antes de mostrar la agenda de la primera sesión. Solo lee; no guarda nada.

const PLANES: Record<string, string | undefined> = {
  adv: process.env.STRIPE_PRECIO_ADVISORY,
  grow: process.env.STRIPE_PRECIO_GROWTH,
};

export async function GET(req: Request) {
  const url = new URL(req.url);
  const sesion = url.searchParams.get("session_id") || "";
  const plan = url.searchParams.get("plan") || "";
  if (!/^cs_[A-Za-z0-9_]+$/.test(sesion) || !(plan in PLANES)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const clave = process.env.STRIPE_SECRET_KEY;
  if (!clave) {
    console.error("[suscripcion] Falta STRIPE_SECRET_KEY");
    return NextResponse.json({ ok: false, error: "sin-configurar" }, { status: 503 });
  }

  const res = await fetch(
    `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sesion)}?expand[]=line_items`,
    { headers: { Authorization: `Bearer ${clave}` }, cache: "no-store" },
  );
  if (!res.ok) return NextResponse.json({ ok: false }, { status: 404 });
  const s = await res.json();

  const pagada = s.status === "complete" && (s.payment_status === "paid" || s.payment_status === "no_payment_required");
  const precioEsperado = PLANES[plan];
  const precios: string[] = (s.line_items?.data ?? []).map((li: { price?: { id?: string } }) => li.price?.id).filter(Boolean);
  const coincide = !precioEsperado || precios.includes(precioEsperado);
  if (s.mode !== "subscription" || !pagada || !coincide) return NextResponse.json({ ok: false }, { status: 402 });

  return NextResponse.json({
    ok: true,
    plan,
    nombre: s.customer_details?.name ?? "",
    correo: s.customer_details?.email ?? "",
  });
}

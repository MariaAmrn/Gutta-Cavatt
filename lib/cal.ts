// Consulta una reserva en la API v2 de Cal.com (opcional: solo si hay CAL_API_KEY).
// Sirve para comprobar que la reserva existe y sigue activa antes de avisar a María.

export type Reserva = { uid: string; titulo: string; inicio: string; estado: string; nombre: string; correo: string };

export async function buscarReserva(uid: string): Promise<Reserva | null | "sin-clave"> {
  const clave = process.env.CAL_API_KEY;
  if (!clave) return "sin-clave";
  const base = process.env.CAL_API_URL || "https://api.cal.com/v2";
  const res = await fetch(`${base}/bookings/${encodeURIComponent(uid)}`, {
    headers: { Authorization: `Bearer ${clave}`, "cal-api-version": "2024-08-13" },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const j = await res.json().catch(() => null);
  const d = j?.data;
  if (!d || typeof d !== "object") return null;
  const asistente = Array.isArray(d.attendees) ? d.attendees[0] : undefined;
  return {
    uid: String(d.uid ?? uid),
    titulo: String(d.title ?? ""),
    inicio: String(d.start ?? d.startTime ?? ""),
    estado: String(d.status ?? "").toLowerCase(),
    nombre: String(asistente?.name ?? ""),
    correo: String(asistente?.email ?? ""),
  };
}

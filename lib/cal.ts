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

export type ReservaLista = Reserva & { slug: string; meet: string };

/** Reservas próximas de Cal.com cuyo inicio cae entre `desde` y `hasta`. */
export async function listarReservas(desde: Date, hasta: Date): Promise<ReservaLista[] | "sin-clave" | "error"> {
  const clave = process.env.CAL_API_KEY;
  if (!clave) return "sin-clave";
  const base = process.env.CAL_API_URL || "https://api.cal.com/v2";
  const todas: ReservaLista[] = [];
  for (let skip = 0; skip < 1000; skip += 100) {
    const q = new URLSearchParams({
      status: "upcoming",
      afterStart: desde.toISOString(),
      beforeEnd: new Date(hasta.getTime() + 12 * 3600e3).toISOString(),
      take: "100",
      skip: String(skip),
    });
    const res = await fetch(`${base}/bookings?${q}`, {
      headers: { Authorization: `Bearer ${clave}`, "cal-api-version": "2024-08-13" },
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("[cal] listar reservas respondió", res.status);
      return "error";
    }
    const j = await res.json().catch(() => null);
    const lista: Record<string, any>[] = Array.isArray(j?.data) ? j.data : [];
    for (const d of lista) {
      const a = Array.isArray(d.attendees) ? d.attendees[0] : undefined;
      const lugar = typeof d.location === "string" ? d.location : "";
      todas.push({
        uid: String(d.uid ?? ""),
        titulo: String(d.title ?? ""),
        inicio: String(d.start ?? d.startTime ?? ""),
        estado: String(d.status ?? "").toLowerCase(),
        nombre: String(a?.name ?? ""),
        correo: String(a?.email ?? ""),
        slug: String(d.eventType?.slug ?? d.eventTypeSlug ?? ""),
        meet: String(d.meetingUrl ?? (/^https:\/\//.test(lugar) ? lugar : "")),
      });
    }
    if (lista.length < 100) break;
  }
  const a = desde.getTime(), b = hasta.getTime();
  return todas.filter((r) => {
    const t = new Date(r.inicio).getTime();
    return r.uid && t >= a && t < b;
  });
}

export type ReservaSinPago = { uid: string; slug: string; titulo: string; estado: string; creada: string; inicio: string };

/** Reservas sin confirmar (Cal.com las deja así mientras no se paga). */
export async function listarSinConfirmar(): Promise<ReservaSinPago[] | "sin-clave" | "clave-invalida" | "error"> {
  const clave = process.env.CAL_API_KEY;
  if (!clave) return "sin-clave";
  const base = process.env.CAL_API_URL || "https://api.cal.com/v2";
  const todas: ReservaSinPago[] = [];
  for (let skip = 0; skip < 1000; skip += 100) {
    const q = new URLSearchParams({ status: "unconfirmed", take: "100", skip: String(skip) });
    const res = await fetch(`${base}/bookings?${q}`, {
      headers: { Authorization: `Bearer ${clave}`, "cal-api-version": "2024-08-13" },
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("[cal] listar sin confirmar respondió", res.status);
      // 401/403: la clave de Cal.com venció o la borraron.
      return res.status === 401 || res.status === 403 ? "clave-invalida" : "error";
    }
    const j = await res.json().catch(() => null);
    const lista: Record<string, any>[] = Array.isArray(j?.data) ? j.data : [];
    for (const d of lista) {
      todas.push({
        uid: String(d.uid ?? ""),
        slug: String(d.eventType?.slug ?? d.eventTypeSlug ?? ""),
        titulo: String(d.title ?? ""),
        estado: String(d.status ?? "").toLowerCase(),
        creada: String(d.createdAt ?? ""),
        inicio: String(d.start ?? d.startTime ?? ""),
      });
    }
    if (lista.length < 100) break;
  }
  return todas.filter((r) => r.uid);
}

/** Cancela una reserva en Cal.com (libera el horario y le avisa a la persona). */
export async function cancelarReserva(uid: string, motivo: string): Promise<boolean> {
  const clave = process.env.CAL_API_KEY;
  if (!clave) return false;
  const base = process.env.CAL_API_URL || "https://api.cal.com/v2";
  const res = await fetch(`${base}/bookings/${encodeURIComponent(uid)}/cancel`, {
    method: "POST",
    headers: { Authorization: `Bearer ${clave}`, "cal-api-version": "2024-08-13", "Content-Type": "application/json" },
    body: JSON.stringify({ cancellationReason: motivo }),
  });
  if (!res.ok) console.error("[cal] cancelar", uid, "respondió", res.status, await res.text().catch(() => ""));
  return res.ok;
}

"use client";

import { useEffect, useRef, useState } from "react";

type Estado = "confirmando" | "ok" | "cancelada" | "pendiente" | "pasada" | "error";

const TEXTOS: Record<Exclude<Estado, "confirmando" | "ok">, string> = {
  cancelada: "Esta sesión ya estaba cancelada, así que no se puede confirmar. Si quieres agendar otra, hazlo desde el sitio.",
  pendiente: "Esta reserva aún no está confirmada porque falta completar el pago. Revisa el correo de Cal.com para pagar, o agenda de nuevo desde el sitio.",
  pasada: "Esta sesión ya pasó.",
  error: "No pudimos confirmar tu sesión en este momento. Inténtalo de nuevo en unos minutos o responde el correo del recordatorio.",
};

export function Confirmar({ sesion, correo }: { sesion: string; correo: string }) {
  const [estado, setEstado] = useState<Estado>("confirmando");
  const [cuando, setCuando] = useState("");
  const [titulo, setTitulo] = useState("");
  const enviado = useRef(false);

  useEffect(() => {
    if (enviado.current) return;
    enviado.current = true;
    fetch("/api/confirmar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sesion, correo }) })
      .then(async (r) => {
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.ok) {
          setTitulo(j.titulo || "");
          if (j.inicio) {
            setCuando(new Intl.DateTimeFormat("es-MX", { dateStyle: "full", timeStyle: "short", timeZone: "America/Mexico_City" }).format(new Date(j.inicio)));
          }
          setEstado("ok");
        } else setEstado(j.error === "cancelada" ? "cancelada" : j.error === "pendiente" ? "pendiente" : j.error === "pasada" ? "pasada" : "error");
      })
      .catch(() => setEstado("error"));
  }, [sesion, correo]);

  if (estado === "confirmando") return <p role="status">Confirmando tu sesión…</p>;
  if (estado !== "ok") {
    return (
      <div role="alert" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <h1>No se pudo confirmar</h1>
        <p>{TEXTOS[estado]}</p>
        <a href="/#agenda" className="btn btn-negro" style={{ alignSelf: "flex-start" }}>Ir a la agenda</a>
      </div>
    );
  }
  return (
    <div role="status" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <h1>¡Listo, tu sesión quedó confirmada!</h1>
      {(titulo || cuando) && (
        <p style={{ fontSize: 18 }}>
          {titulo}
          {titulo && cuando ? ", " : ""}
          {cuando ? `${cuando} (hora de Ciudad de México)` : ""}.
        </p>
      )}
      <p>Te espero en la videollamada; la liga de Google Meet está en tu correo de confirmación. Si necesitas reagendar o cancelar, usa las opciones de ese mismo correo.</p>
      <p className="muted" style={{ fontSize: 14 }}>María Arriaga Moreno · Gutta Cavat</p>
    </div>
  );
}

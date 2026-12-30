"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Cal, { getCalApi } from "@calcom/embed-react";
import { SERVICIOS_AGENDA, servicioPorId, type IdServicio, type ServicioAgenda } from "@/lib/servicios";
import { validarCorreos } from "@/lib/validacion";
import { EV_AGENDAR, desplazarA } from "@/lib/eventos";
import { Palomita } from "@/components/Sello";

const CAL_USUARIO = process.env.NEXT_PUBLIC_CAL_USUARIO || "";
const CAL_ORIGEN = process.env.NEXT_PUBLIC_CAL_ORIGEN || "https://app.cal.com";
// Ligas de pago de Stripe (suscripción mensual) para los planes. Ver README.
const LIGAS_STRIPE: Partial<Record<IdServicio, string>> = {
  adv: process.env.NEXT_PUBLIC_STRIPE_LIGA_ADVISORY || "",
  grow: process.env.NEXT_PUBLIC_STRIPE_LIGA_GROWTH || "",
};
const CLAVE_BORRADOR = "gc-agenda";

type Paso = "datos" | "verificando" | "calendario" | "confirmado";

const MENSAJES_CORREO = {
  vacio: "Escribe tu correo para enviarte la liga de tu sesión.",
  invalido: "Revisa tu correo: parece que le falta algo.",
  "no-coinciden": "Los correos no coinciden. Revísalos para que te llegue la liga de tu sesión.",
} as const;

export function Agenda() {
  const [svc, setSvc] = useState<IdServicio>("talk");
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [correo2, setCorreo2] = useState("");
  const [notas, setNotas] = useState("");
  const [intento, setIntento] = useState(false);
  const [acepta, setAcepta] = useState(false);
  const [paso, setPaso] = useState<Paso>("datos");
  const [aviso, setAviso] = useState("");
  // true cuando la persona regresa de Stripe con el pago de su plan verificado.
  const [planPagado, setPlanPagado] = useState(false);
  const [reserva, setReserva] = useState<{ inicio?: string; meet?: string } | null>(null);

  const actual = servicioPorId(svc) ?? SERVICIOS_AGENDA[0];
  const errorCorreo = validarCorreos(correo, correo2);
  const faltaNombre = !nombre.trim();

  // Las tarjetas de "Asesorías" eligen el servicio y traen aquí.
  useEffect(() => {
    const elegir = (e: Event) => {
      setSvc((e as CustomEvent<IdServicio>).detail);
      setPaso("datos");
      setReserva(null);
    };
    window.addEventListener(EV_AGENDAR, elegir);
    return () => window.removeEventListener(EV_AGENDAR, elegir);
  }, []);

  // Regreso desde el pago de un plan mensual en Stripe: verificamos y abrimos la agenda.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const plan = q.get("plan");
    const sesion = q.get("session_id");
    if (!plan || !sesion || !servicioPorId(plan)?.mensual) return;
    let borrador: { nombre?: string; correo?: string; notas?: string } = {};
    try {
      borrador = JSON.parse(sessionStorage.getItem(CLAVE_BORRADOR) || "{}");
    } catch {}
    setSvc(plan as IdServicio);
    setPaso("verificando");
    desplazarA("agenda");
    fetch(`/api/suscripcion?plan=${encodeURIComponent(plan)}&session_id=${encodeURIComponent(sesion)}`)
      .then((r) => r.json())
      .then((v: { ok: boolean; nombre?: string; correo?: string }) => {
        if (!v.ok || !v.correo) throw new Error("no verificado");
        setNombre(borrador.nombre || v.nombre || "");
        // El correo que la persona escribió (dos veces) en el sitio manda; Apple Pay o Link
        // pueden cambiar el de Stripe por el de su cuenta.
        const correoFinal = borrador.correo || v.correo;
        setCorreo(correoFinal);
        setCorreo2(correoFinal);
        setNotas(borrador.notas || "");
        setPlanPagado(true);
        setPaso("calendario");
        sessionStorage.removeItem(CLAVE_BORRADOR);
        window.history.replaceState(null, "", window.location.pathname + "#agenda");
      })
      .catch(() => {
        setPaso("datos");
        setAviso("No pudimos confirmar tu pago. Si ya pagaste, escríbenos desde el formulario de cotización y lo revisamos.");
      });
  }, []);

  function continuar() {
    setIntento(true);
    setAviso("");
    if (faltaNombre || errorCorreo || !acepta) return;
    if (actual.mensual) {
      const liga = LIGAS_STRIPE[actual.id];
      if (!liga) {
        setAviso("El pago de este plan aún no está configurado.");
        return;
      }
      sessionStorage.setItem(CLAVE_BORRADOR, JSON.stringify({ nombre: nombre.trim(), correo: correo.trim(), notas: notas.trim() }));
      const u = new URL(liga);
      u.searchParams.set("prefilled_email", correo.trim());
      u.searchParams.set("locale", "es-419");
      window.location.href = u.toString();
      return;
    }
    // Sesiones de pago: la pantalla de pago de Cal.com no aparece dentro de otra página (el
    // navegador la bloquea en el calendario incrustado), así que se reserva y se paga en la
    // página de Cal.com, con los datos ya llenos.
    if (CAL_USUARIO) {
      const u = new URL(`${CAL_ORIGEN}/${CAL_USUARIO}/${actual.calSlug}`);
      u.searchParams.set("name", nombre.trim());
      u.searchParams.set("email", correo.trim());
      if (notas.trim()) u.searchParams.set("notes", notas.trim());
      // Pregunta obligatoria «aviso» (casilla) en Cal.com: ya la aceptó aquí, llega marcada.
      u.searchParams.set("aviso", "true");
      window.location.href = u.toString();
      return;
    }
    setPaso("calendario");
    desplazarA("agenda");
  }

  const totalTexto = `${actual.precio} MXN${actual.mensual ? " al mes" : ""}`;

  return (
    <section id="agenda" className="wrap seccion" aria-labelledby="t-agenda">
      <div className="agenda">
        <div className="agenda-izq">
          <h2 id="t-agenda" className="h2">Agenda tu sesión</h2>
          <p>Elige la asesoría, el día y la hora. Pagas en línea y te llega la liga de la videollamada a tu correo.</p>
          <Image src="/img/maria.jpg" alt="María Arriaga Moreno" width={320} height={320} sizes="320px" />
          <p className="muted" style={{ fontSize: 13 }}>
            Pago electrónico. Reembolso total si cancelas a más tardar 24 horas después de reservar; después, la mitad. <a href="/terminos">Condiciones</a>
          </p>
        </div>

        <div className="agenda-der claro">
          {paso === "datos" && (
            <form
              className="campos"
              style={{ gap: 20 }}
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                continuar();
              }}
            >
              <label className="campo" style={{ gap: 8 }}>
                1. Asesoría
                <select value={svc} onChange={(e) => setSvc(e.target.value as IdServicio)} style={{ minHeight: 48 }}>
                  {SERVICIOS_AGENDA.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre} · {s.precio}
                    </option>
                  ))}
                </select>
              </label>

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <span className="paso-titulo">2. Tus datos</span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 14 }}>
                  <label className="campo">
                    Nombre
                    <input type="text" autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} className={intento && faltaNombre ? "invalido" : ""} aria-invalid={intento && faltaNombre} />
                  </label>
                  <label className="campo">
                    Correo
                    <input type="email" autoComplete="email" value={correo} onChange={(e) => setCorreo(e.target.value)} className={intento && (errorCorreo === "vacio" || errorCorreo === "invalido") ? "invalido" : ""} aria-invalid={intento && (errorCorreo === "vacio" || errorCorreo === "invalido")} />
                  </label>
                  <label className="campo">
                    Confirma tu correo
                    <input
                      type="email"
                      autoComplete="off"
                      value={correo2}
                      onChange={(e) => setCorreo2(e.target.value)}
                      onPaste={(e) => e.preventDefault()}
                      className={intento && errorCorreo === "no-coinciden" ? "invalido" : ""}
                      aria-invalid={intento && errorCorreo === "no-coinciden"}
                    />
                  </label>
                </div>
                {intento && faltaNombre && <p role="alert" className="error">Escribe tu nombre.</p>}
                {intento && errorCorreo && <p role="alert" className="error">{MENSAJES_CORREO[errorCorreo]}</p>}
              </div>

              <label className="campo">
                ¿Qué te gustaría trabajar en la sesión?
                <textarea rows={3} value={notas} onChange={(e) => setNotas(e.target.value)} style={{ minHeight: 0 }} />
              </label>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 14, lineHeight: 1.5, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={acepta}
                    onChange={(e) => setAcepta(e.target.checked)}
                    aria-invalid={intento && !acepta}
                    style={{ width: 18, height: 18, marginTop: 2, flex: "none", accentColor: "var(--azul)" }}
                  />
                  <span>
                    Leí el <a href="/aviso-de-privacidad" target="_blank" rel="noopener">aviso de privacidad</a> y doy mi consentimiento expreso para el tratamiento de mis
                    datos, incluidos los sensibles o financieros que comparta, para agendar y dar la sesión.
                  </span>
                </label>
                {intento && !acepta && <p role="alert" className="error">Para agendar, marca la casilla del aviso de privacidad.</p>}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <span className="paso-titulo">3. Día, hora y pago</span>
                <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                  {actual.mensual
                    ? "Primero activas tu plan con pago electrónico mensual; al volver eliges el día y la hora de tu primera sesión."
                    : "Al continuar pasas a la agenda en línea (Cal.com) con tus datos ya llenos: eliges día y hora en hora de Ciudad de México y pagas ahí mismo con tarjeta."}
                </p>
              </div>

              {aviso && <p role="alert" className="error">{aviso}</p>}

              <div className="total">
                <span>
                  Total: <strong>{totalTexto}</strong>
                </span>
                <button type="submit" className="btn btn-azul" style={{ minHeight: 50, padding: "0 28px" }}>
                  {actual.mensual ? "Continuar al pago" : "Elegir día y hora"}
                </button>
              </div>
            </form>
          )}

          {paso === "verificando" && <p role="status">Confirmando tu pago…</p>}

          {paso === "calendario" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {planPagado && (
                <div role="status" className="pago-ok">
                  <Palomita />
                  <div>
                    <p className="pago-ok-titulo">¡Pago recibido! Tu plan {actual.nombre.replace(/ \(mensual\)$/, "")} quedó activo.</p>
                    <p style={{ margin: 0 }}>
                      Stripe te envió el recibo a tu correo. El cobro de {actual.precio} MXN se repite cada mes. Ahora elige el día y la hora de tu primera sesión.
                    </p>
                  </div>
                </div>
              )}
              <div className="resumen">
                <span>
                  <strong>{actual.nombre}</strong> · {totalTexto}
                  <br />
                  <span className="muted">{nombre.trim()}</span>
                </span>
                {!actual.mensual && (
                  <button type="button" className="btn btn-contorno" style={{ minHeight: 40, padding: "0 16px", fontSize: 14 }} onClick={() => setPaso("datos")}>
                    Cambiar datos
                  </button>
                )}
              </div>
              <Calendario servicio={actual} nombre={nombre.trim()} correo={correo.trim()} notas={notas.trim()} alReservar={(r) => { setReserva(r); setPaso("confirmado"); desplazarA("agenda"); }} />
            </div>
          )}

          {paso === "confirmado" && (
            <div role="status" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <h3 style={{ fontSize: 28 }}>¡Listo! Tu sesión quedó agendada</h3>
              {planPagado && <p style={{ margin: 0 }}>Tu plan {actual.nombre.replace(/ \(mensual\)$/, "")} está activo, con cobro mensual de {actual.precio} MXN.</p>}
              <p style={{ margin: 0 }}>
                {actual.nombre}
                {reserva?.inicio ? `, ${formatoFecha(reserva.inicio)} (hora de Ciudad de México)` : ""}.
              </p>
              <p style={{ margin: 0 }}>
                Te enviamos la liga de Google Meet a tu correo, con opciones para reagendar o cancelar. Un día antes te llegará un correo para confirmar tu sesión.
              </p>
              <button type="button" className="btn btn-contorno" style={{ alignSelf: "flex-start" }} onClick={() => { setPaso("datos"); setReserva(null); setIntento(false); setPlanPagado(false); }}>
                Agendar otra sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function formatoFecha(iso: string) {
  try {
    return new Intl.DateTimeFormat("es-MX", { dateStyle: "full", timeStyle: "short", timeZone: "America/Mexico_City" }).format(new Date(iso));
  } catch {
    return "";
  }
}

function Calendario({
  servicio,
  nombre,
  correo,
  notas,
  alReservar,
}: {
  servicio: ServicioAgenda;
  nombre: string;
  correo: string;
  notas: string;
  alReservar: (r: { inicio?: string; meet?: string }) => void;
}) {
  const ns = `gc-${servicio.id}`;
  const cb = useRef(alReservar);
  cb.current = alReservar;

  useEffect(() => {
    if (!CAL_USUARIO) return;
    let activo = true;
    getCalApi({ namespace: ns }).then((cal) => {
      if (!activo) return;
      cal("ui", {
        theme: "light",
        layout: "month_view",
        hideEventTypeDetails: false,
        cssVarsPerTheme: { light: { "cal-brand": "#1b4472" }, dark: { "cal-brand": "#9fbde2" } },
      });
      cal("on", {
        action: "bookingSuccessfulV2",
        callback: (e) => {
          const d = (e as CustomEvent<{ data?: { startTime?: string; videoCallUrl?: string; paymentRequired?: boolean } }>).detail?.data;
          // Sesiones de pago: Cal.com crea la reserva y luego muestra su pantalla de pago dentro del
          // calendario. No la tapamos con «¡Listo!»: la persona tiene que ver y completar el pago.
          if (d?.paymentRequired) return;
          cb.current({ inicio: d?.startTime, meet: d?.videoCallUrl });
        },
      });
    });
    return () => {
      activo = false;
    };
  }, [ns]);

  if (!CAL_USUARIO) {
    return (
      <div className="aviso-config" role="note">
        La agenda en línea aún no está conectada. Falta configurar <code>NEXT_PUBLIC_CAL_USUARIO</code> (ver README).
      </div>
    );
  }

  return (
    <div className="cal-caja">
      <Cal
        key={ns}
        namespace={ns}
        calOrigin={CAL_ORIGEN}
        calLink={`${CAL_USUARIO}/${servicio.calSlug}`}
        style={{ width: "100%", height: "100%", overflow: "auto" }}
        config={{ layout: "month_view", theme: "light", name: nombre, email: correo, notes: notas }}
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import { PLANES_MENSUALES, correoValido, type PlanMensual } from "@/lib/validacion";

type Tipo = "sesion" | "plan";

export function FormCancelar({ plan: planInicial, nombre: n0, correo: c0, ligaSesion }: { plan: PlanMensual; nombre: string; correo: string; ligaSesion: string | null }) {
  const [plan, setPlan] = useState<PlanMensual>(planInicial);
  const [nombre, setNombre] = useState(n0);
  const [correo, setCorreo] = useState(c0);
  const [motivo, setMotivo] = useState("");
  const [intento, setIntento] = useState(false);
  const [enviando, setEnviando] = useState<Tipo | null>(null);
  const [hecho, setHecho] = useState<Tipo | null>(null);
  const [error, setError] = useState("");

  const faltan = !nombre.trim() || !correoValido(correo) || !motivo.trim();

  async function cancelar(tipo: Tipo) {
    setIntento(true);
    setError("");
    if (faltan) return;
    setEnviando(tipo);
    try {
      const r = await fetch("/api/cancelar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo, plan, nombre, correo, motivo }),
      });
      if (!r.ok) throw new Error(String(r.status));
      if (tipo === "sesion" && ligaSesion) {
        window.location.href = ligaSesion; // Cal.com cancela la sesión y libera el horario.
        return;
      }
      setHecho(tipo);
    } catch {
      setError("No pudimos enviar tu cancelación en este momento. Inténtalo de nuevo en unos minutos.");
    } finally {
      setEnviando(null);
    }
  }

  if (hecho) {
    return (
      <div role="status" className="tarjeta" style={{ marginTop: 24 }}>
        <h2 style={{ margin: 0, fontSize: 24 }}>{hecho === "plan" ? `Recibí tu solicitud para cancelar el plan ${PLANES_MENSUALES[plan]}` : "Recibí tu cancelación"}</h2>
        <p style={{ margin: 0 }}>
          {hecho === "plan"
            ? "Cancelaré tu suscripción para que no haya más cobros mensuales. "
            : "Tu plan sigue activo. "}
          Te escribo a {correo.trim()} para confirmarlo y, si corresponde, hacer el reembolso.
        </p>
      </div>
    );
  }

  return (
    <form className="campos claro" style={{ marginTop: 24, gap: 18 }} noValidate onSubmit={(e) => e.preventDefault()}>
      <div className="fila">
        <label className="campo">
          Plan
          <select value={plan} onChange={(e) => setPlan(e.target.value as PlanMensual)}>
            {(Object.keys(PLANES_MENSUALES) as PlanMensual[]).map((k) => (
              <option key={k} value={k}>{PLANES_MENSUALES[k]}</option>
            ))}
          </select>
        </label>
        <label className="campo">
          Nombre
          <input type="text" autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} className={intento && !nombre.trim() ? "invalido" : ""} aria-invalid={intento && !nombre.trim()} />
        </label>
        <label className="campo">
          Correo
          <input type="email" autoComplete="email" value={correo} onChange={(e) => setCorreo(e.target.value)} className={intento && !correoValido(correo) ? "invalido" : ""} aria-invalid={intento && !correoValido(correo)} />
        </label>
      </div>
      <label className="campo">
        Motivo de cancelación
        <textarea rows={4} value={motivo} onChange={(e) => setMotivo(e.target.value)} className={intento && !motivo.trim() ? "invalido" : ""} aria-invalid={intento && !motivo.trim()} />
      </label>
      {intento && faltan && (
        <p role="alert" className="error">
          {!nombre.trim() || !correoValido(correo) ? "Escribe tu nombre, un correo válido y el motivo de cancelación." : "Escribe el motivo de cancelación."}
        </p>
      )}
      {error && <p role="alert" className="error">{error}</p>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <button type="button" className="btn btn-negro" disabled={enviando !== null} onClick={() => cancelar("sesion")}>
          {enviando === "sesion" ? "Enviando…" : "Cancelar solo esta sesión"}
        </button>
        <button type="button" className="btn btn-contorno" disabled={enviando !== null} onClick={() => cancelar("plan")}>
          {enviando === "plan" ? "Enviando…" : "Cancelar mi plan completo"}
        </button>
      </div>
      <p className="muted" style={{ margin: 0, fontSize: 14 }}>
        Si cancelas a más tardar 24 horas después de haber reservado o pagado, se devuelve el total; pasado ese tiempo, se devuelve la mitad.
      </p>
    </form>
  );
}

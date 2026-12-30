"use client";

import { useEffect, useState } from "react";
import { INTERESES, TAMANOS, correoValido, type Interes } from "@/lib/validacion";

type Estado = "form" | "enviando" | "enviado";

export function FormCotizacion({ interes, alCerrar }: { interes: Interes; alCerrar: () => void }) {
  const [estado, setEstado] = useState<Estado>("form");
  const [intento, setIntento] = useState(false);
  const [errorServidor, setErrorServidor] = useState("");
  const [d, setD] = useState({
    interes,
    nombre: "",
    empresa: "",
    puesto: "",
    tamano: TAMANOS[0] as string,
    correo: "",
    telefono: "",
    mensaje: "",
    sitio: "", // trampa para bots: debe quedar vacío
  });

  // Si eligen otra tarjeta con el formulario abierto, se actualiza "¿Qué te interesa?".
  useEffect(() => setD((v) => ({ ...v, interes })), [interes]);

  const cambia = (k: keyof typeof d) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setD((v) => ({ ...v, [k]: e.target.value }));

  const faltan = !d.nombre.trim() || !d.empresa.trim() || !correoValido(d.correo);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setIntento(true);
    setErrorServidor("");
    if (faltan) return;
    setEstado("enviando");
    try {
      const r = await fetch("/api/cotizacion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(d),
      });
      if (!r.ok) throw new Error(String(r.status));
      setEstado("enviado");
    } catch {
      setEstado("form");
      setErrorServidor("No pudimos enviar tu solicitud en este momento. Inténtalo de nuevo en unos minutos.");
    }
  }

  const nombrePila = d.nombre.trim().split(/\s+/)[0] || "";

  return (
    <div id="cotizacion" className="bloque-oscuro oscuro">
      <span className="eyebrow">SOLICITUD DE COTIZACIÓN</span>
      {estado !== "enviado" ? (
        <form className="campos" aria-label="Solicitud de cotización" noValidate onSubmit={enviar}>
          <p style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>Cuéntame de tu empresa y te contacto para una llamada de diagnóstico.</p>
          <label className="campo">
            ¿Qué te interesa?
            <select value={d.interes} onChange={cambia("interes")}>
              {(Object.keys(INTERESES) as Interes[]).map((k) => (
                <option key={k} value={k}>{INTERESES[k]}</option>
              ))}
            </select>
          </label>
          <div className="fila">
            <label className="campo">
              Nombre completo
              <input type="text" autoComplete="name" required value={d.nombre} onChange={cambia("nombre")} className={intento && !d.nombre.trim() ? "invalido" : ""} aria-invalid={intento && !d.nombre.trim()} />
            </label>
            <label className="campo">
              Empresa
              <input type="text" autoComplete="organization" required value={d.empresa} onChange={cambia("empresa")} className={intento && !d.empresa.trim() ? "invalido" : ""} aria-invalid={intento && !d.empresa.trim()} />
            </label>
          </div>
          <div className="fila">
            <label className="campo">
              Puesto
              <input type="text" autoComplete="organization-title" value={d.puesto} onChange={cambia("puesto")} />
            </label>
            <label className="campo">
              Tamaño de la empresa
              <select value={d.tamano} onChange={cambia("tamano")}>
                {TAMANOS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="fila">
            <label className="campo">
              Correo
              <input type="email" autoComplete="email" required value={d.correo} onChange={cambia("correo")} className={intento && !correoValido(d.correo) ? "invalido" : ""} aria-invalid={intento && !correoValido(d.correo)} />
            </label>
            <label className="campo">
              Teléfono o WhatsApp
              <input type="tel" autoComplete="tel" value={d.telefono} onChange={cambia("telefono")} />
            </label>
          </div>
          <label className="campo">
            ¿Qué te gustaría resolver?
            <textarea rows={4} value={d.mensaje} onChange={cambia("mensaje")} />
          </label>
          <div className="trampa" aria-hidden="true">
            <label>
              No llenes este campo
              <input type="text" tabIndex={-1} autoComplete="off" value={d.sitio} onChange={cambia("sitio")} />
            </label>
          </div>
          {intento && faltan && (
            <p role="alert" className="error">Escribe tu nombre, tu empresa y un correo para poder contactarte.</p>
          )}
          {errorServidor && <p role="alert" className="error">{errorServidor}</p>}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
            <button type="submit" className="btn btn-blanco" disabled={estado === "enviando"}>
              {estado === "enviando" ? "Enviando…" : "Enviar solicitud"}
            </button>
            <button type="button" className="btn btn-contorno" style={{ color: "#fff", borderColor: "#4a4b52", borderWidth: 1 }} onClick={alCerrar}>
              Cancelar
            </button>
            <span style={{ fontSize: 13, color: "#a9a9b3" }}>
              Al enviar aceptas que usemos tus datos solo para responderte y preparar tu propuesta. <a href="/aviso-de-privacidad" style={{ color: "#a9a9b3" }}>Aviso de privacidad</a>
            </span>
          </div>
        </form>
      ) : (
        <div role="status" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <p style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Gracias{nombrePila ? `, ${nombrePila}` : ""}. Recibí tu solicitud.</p>
          <p style={{ margin: 0, fontSize: 16, color: "#e6e6ec" }}>
            Te envié una confirmación a tu correo. Te escribo ahí para agendar la llamada de diagnóstico y preparar tu propuesta.
          </p>
        </div>
      )}
    </div>
  );
}

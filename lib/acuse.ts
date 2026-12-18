// Correo de acuse para quien pide una cotización (sin dependencias: se prueba en tests/).
import { escaparHtml } from "./validacion.ts";

/**
 * Solo repite el primer nombre y lo que le interesa (no el mensaje), para que el
 * formulario no sirva para mandar texto arbitrario a terceros.
 */
export function armarAcuseCotizacion(nombre: string, interes: string) {
  const primero = nombre.trim().split(/\s+/)[0]?.slice(0, 40) ?? "";
  const hola = primero ? `Hola ${primero}:` : "Hola:";
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.55;color:#141416;max-width:560px">
<p style="font-family:Georgia,serif;letter-spacing:.08em;font-size:20px;margin:0 0 20px">GUTTA CAVAT</p>
<p>${escaparHtml(hola)}</p>
<p>Gracias por tu interés en <strong>${escaparHtml(interes)}</strong>. Recibí tu solicitud de cotización y me pondré en contacto contigo muy pronto para platicar sobre lo que necesitas.</p>
<p>Si quieres agregar algo, solo responde a este correo.</p>
<p style="font-size:13px;color:#55565e">María Arriaga Moreno · Gutta Cavat</p>
</div>`;
  const texto = [
    hola,
    "",
    `Gracias por tu interés en ${interes}. Recibí tu solicitud de cotización y me pondré en contacto contigo muy pronto para platicar sobre lo que necesitas.`,
    "",
    "Si quieres agregar algo, solo responde a este correo.",
    "",
    "María Arriaga Moreno · Gutta Cavat",
  ].join("\n");
  return { asunto: `Recibí tu solicitud de cotización: ${interes}`, html, texto };
}

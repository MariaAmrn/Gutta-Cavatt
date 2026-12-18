// Reglas de validación compartidas por el navegador y el servidor.

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function normalizarCorreo(correo: string): string {
  return correo.trim().toLowerCase();
}

export function correoValido(correo: string): boolean {
  return EMAIL_RE.test(correo.trim());
}

/** La agenda pide el correo dos veces: deben ser válidos y coincidir. */
export function validarCorreos(correo: string, confirmacion: string): "vacio" | "invalido" | "no-coinciden" | null {
  if (!correo.trim()) return "vacio";
  if (!correoValido(correo)) return "invalido";
  if (normalizarCorreo(correo) !== normalizarCorreo(confirmacion)) return "no-coinciden";
  return null;
}

export const INTERESES = {
  frac: "Fractional Management",
  sp: "Consultoría Strategic Partner",
  cap: "Capacitación corporativa",
} as const;
export type Interes = keyof typeof INTERESES;

export const TAMANOS = ["1 a 10 personas", "11 a 50 personas", "51 a 200 personas", "Más de 200 personas"] as const;

export type Cotizacion = {
  interes: Interes;
  nombre: string;
  empresa: string;
  puesto: string;
  tamano: string;
  correo: string;
  telefono: string;
  mensaje: string;
};

const LIMITES: Record<keyof Omit<Cotizacion, "interes">, number> = {
  nombre: 120,
  empresa: 160,
  puesto: 120,
  tamano: 40,
  correo: 200,
  telefono: 40,
  mensaje: 4000,
};

/** Limpia y valida una solicitud de cotización. Devuelve los datos limpios o la lista de errores. */
export function validarCotizacion(entrada: unknown): { ok: true; datos: Cotizacion } | { ok: false; errores: string[] } {
  const e = (entrada && typeof entrada === "object" ? entrada : {}) as Record<string, unknown>;
  const txt = (k: keyof typeof LIMITES) => (typeof e[k] === "string" ? (e[k] as string).trim().slice(0, LIMITES[k]) : "");
  const interes = typeof e.interes === "string" && e.interes in INTERESES ? (e.interes as Interes) : null;
  const datos = {
    interes: interes ?? "frac",
    nombre: txt("nombre"),
    empresa: txt("empresa"),
    puesto: txt("puesto"),
    tamano: (TAMANOS as readonly string[]).includes(txt("tamano")) ? txt("tamano") : "",
    correo: txt("correo"),
    telefono: txt("telefono"),
    mensaje: txt("mensaje"),
  };
  const errores: string[] = [];
  if (!interes) errores.push("interes");
  if (!datos.nombre) errores.push("nombre");
  if (!datos.empresa) errores.push("empresa");
  if (!correoValido(datos.correo)) errores.push("correo");
  return errores.length ? { ok: false, errores } : { ok: true, datos };
}

export function escaparHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

export const PLANES_MENSUALES = { adv: "Advisory", grow: "Growth" } as const;
export type PlanMensual = keyof typeof PLANES_MENSUALES;

export type Cancelacion = { tipo: "sesion" | "plan"; plan: PlanMensual; nombre: string; correo: string; motivo: string };

/** Cancelar una sesión de un plan mensual o el plan completo. El motivo siempre es obligatorio. */
export function validarCancelacionPlan(entrada: unknown): { ok: true; datos: Cancelacion } | { ok: false; errores: string[] } {
  const e = (entrada && typeof entrada === "object" ? entrada : {}) as Record<string, unknown>;
  const txt = (k: string, max: number) => (typeof e[k] === "string" ? (e[k] as string).trim().slice(0, max) : "");
  const tipo = e.tipo === "sesion" || e.tipo === "plan" ? e.tipo : null;
  const plan = typeof e.plan === "string" && e.plan in PLANES_MENSUALES ? (e.plan as PlanMensual) : null;
  const datos: Cancelacion = { tipo: tipo ?? "plan", plan: plan ?? "adv", nombre: txt("nombre", 120), correo: txt("correo", 200), motivo: txt("motivo", 4000) };
  const errores: string[] = [];
  if (!tipo) errores.push("tipo");
  if (!plan) errores.push("plan");
  if (!datos.nombre) errores.push("nombre");
  if (!correoValido(datos.correo)) errores.push("correo");
  if (!datos.motivo) errores.push("motivo");
  return errores.length ? { ok: false, errores } : { ok: true, datos };
}

/** Solo se redirige a ligas de cancelación de Cal.com (evita redirecciones abiertas). */
export function ligaCalSegura(liga: string, origenCal = "https://app.cal.com"): string | null {
  try {
    const u = new URL(liga);
    const permitidos = new Set(["cal.com", "app.cal.com", new URL(origenCal).hostname]);
    return u.protocol === "https:" && permitidos.has(u.hostname) ? u.toString() : null;
  } catch {
    return null;
  }
}

/** Saca el identificador de la reserva de la liga de cancelar de Cal.com (…/booking/<uid>?cancel=true). */
export function uidDeReserva(texto: string): string | null {
  const m = /\/booking\/([A-Za-z0-9_-]{6,80})(?:[/?#]|$)/.exec(texto) ?? /^([A-Za-z0-9_-]{6,80})$/.exec(texto.trim());
  return m ? m[1] : null;
}

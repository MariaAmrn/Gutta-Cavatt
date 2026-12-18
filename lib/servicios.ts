// Catálogo de servicios, textos y precios del diseño aprobado (precios en MXN).
// Los "slug" deben coincidir con los tipos de evento creados en Cal.com (ver README).

export type ServicioAgenda = {
  id: "talk" | "money" | "mgmt" | "kam" | "adv" | "grow";
  nombre: string;
  precio: string;
  mensual?: boolean;
  /** Tipo de evento de Cal.com (cuenta de María). */
  calSlug: string;
};

export const SERVICIOS_AGENDA: ServicioAgenda[] = [
  { id: "talk", nombre: "Platiquemos", precio: "$49", calSlug: "platiquemos" },
  { id: "money", nombre: "Educación financiera", precio: "$799", calSlug: "educacion-financiera" },
  { id: "mgmt", nombre: "Liderazgo y People Management", precio: "$999", calSlug: "liderazgo-people-management" },
  { id: "kam", nombre: "Sesión individual de KAM", precio: "$799", calSlug: "sesion-kam" },
  { id: "adv", nombre: "Consultoría Advisory (mensual)", precio: "$8,000", mensual: true, calSlug: "advisory" },
  { id: "grow", nombre: "Consultoría Growth (mensual)", precio: "$15,000", mensual: true, calSlug: "growth" },
];

export type IdServicio = ServicioAgenda["id"];

export function servicioPorId(id: string | null | undefined): ServicioAgenda | undefined {
  return SERVICIOS_AGENDA.find((s) => s.id === id);
}

type Lista = { t: string }[];

export type Tarjeta = {
  what: string;
  name: string;
  price: string;
  dark?: boolean;
  items: Lista;
};

export const PLANES: (Tarjeta & { accion: { tipo: "agenda"; id: IdServicio } | { tipo: "cotizar"; interes: "sp" }; cta: string })[] = [
  {
    what: "ACOMPAÑAMIENTO ESTRATÉGICO BÁSICO",
    name: "Advisory",
    price: "$8,000",
    cta: "Me interesa",
    accion: { tipo: "agenda", id: "adv" },
    items: [
      { t: "Una sesión mensual de consultoría." },
      { t: "Revisión de indicadores y resultados." },
      { t: "Identificación de oportunidades." },
      { t: "Recomendaciones y prioridades del siguiente mes." },
    ],
  },
  {
    what: "ACOMPAÑAMIENTO Y SEGUIMIENTO",
    name: "Growth",
    price: "$15,000",
    cta: "Me interesa",
    accion: { tipo: "agenda", id: "grow" },
    items: [
      { t: "Dos sesiones estratégicas al mes." },
      { t: "Análisis de resultados comerciales y financieros." },
      { t: "Seguimiento de planes de acción." },
      { t: "Asesoría a gerentes o responsables de área." },
      { t: "Tablero de indicadores." },
    ],
  },
  {
    what: "ACOMPAÑAMIENTO DIRECTIVO",
    name: "Strategic Partner",
    price: "$25,000–$35,000",
    dark: true,
    cta: "Solicitar cotización",
    accion: { tipo: "cotizar", interes: "sp" },
    items: [
      { t: "Cuatro sesiones estratégicas al mes." },
      { t: "Participación en reuniones de dirección acordadas." },
      { t: "Análisis de oportunidades de crecimiento." },
      { t: "Seguimiento de presupuestos y proyectos." },
      { t: "Acompañamiento a líderes y gerentes." },
      { t: "Revisión periódica de resultados." },
    ],
  },
];

export const TEMAS = [
  "Key Account Management Fundamentals",
  "Strategic Negotiation",
  "Customer Business Planning",
  "Leadership & People Management",
  "Commercial Excellence",
  "Business Financial Literacy",
];

export const FORMATOS: Tarjeta[] = [
  { what: "TALLER", name: "Taller de 2 horas", price: "$5,000–$8,000", items: [{ t: "Una sesión de 2 horas." }, { t: "Temas a elegir de la lista." }] },
  { what: "WORKSHOP", name: "Workshop de medio día", price: "$10,000–$15,000", items: [{ t: "Una sesión de medio día." }, { t: "Temas a elegir de la lista." }] },
  { what: "PROGRAMA", name: "Programa de 4 sesiones", price: "$20,000–$30,000", items: [{ t: "Cuatro sesiones." }, { t: "Temas a elegir de la lista." }] },
  { what: "PROGRAMA", name: "Programa de 8 sesiones", price: "$35,000–$50,000", dark: true, items: [{ t: "Ocho sesiones." }, { t: "Temas a elegir de la lista." }] },
];

export const SESIONES: (Tarjeta & { id: IdServicio })[] = [
  {
    id: "money",
    what: "SESIÓN · 60 MIN",
    name: "Educación financiera",
    price: "$799",
    items: [{ t: "Ordenar tu dinero y ahorrar." }, { t: "Entender tus primeras inversiones." }, { t: "Es educativa y no recomienda valores específicos." }],
  },
  {
    id: "mgmt",
    what: "SESIÓN · 60 MIN",
    name: "Liderazgo y People Management",
    price: "$999",
    items: [{ t: "Cómo dirigir a tu equipo." }, { t: "Dar retroalimentación." }, { t: "Resolver conflictos." }],
  },
  {
    id: "kam",
    what: "SESIÓN · 60 MIN",
    name: "Sesiones individuales de KAM",
    price: "$799",
    items: [{ t: "Lecciones 1 a 1 de Key Account Management." }, { t: "Para crecer en tu carrera comercial." }],
  },
  {
    id: "talk",
    what: "SESIÓN · 30 MIN",
    name: "Platiquemos",
    price: "$49",
    items: [{ t: "Un consejo de vida." }, { t: "Desahogarte o pensar en voz alta." }, { t: "Es acompañamiento y no sustituye terapia." }],
  },
];

export const PASOS = [
  { n: "1", t: "Eliges tu asesoría", d: "Según lo que necesitas y tu presupuesto." },
  { n: "2", t: "Apartas tu horario", d: "Ves los espacios libres y eliges el tuyo." },
  { n: "3", t: "Pagas en línea", d: "Pago electrónico al reservar." },
  { n: "4", t: "Recibes tu liga", d: "Correo con Google Meet y recordatorio un día antes." },
  { n: "5", t: "Seguimiento", d: "En los planes mensuales, revisamos avances y prioridades en cada sesión." },
];

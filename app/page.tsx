import Image from "next/image";
import { Asesorias } from "@/components/Asesorias";
import { Agenda } from "@/components/Agenda";
import { Encabezado, Pie } from "@/components/Marco";
import { PASOS } from "@/lib/servicios";

const icono = { width: 32, height: 32, viewBox: "0 0 32 32", fill: "none", "aria-hidden": true, stroke: "#3a8fc6", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const PUESTOS = [
  {
    titulo: "Gerente FMCG · people oriented",
    donde: "P&G, 6 años",
    texto: "Cuentas clave, negociación y liderazgo de equipos en consumo masivo.",
    icono: (
      <svg {...icono}><circle cx="16" cy="16" r="13" /><path d="M20 11.5c-.8-1.2-2.3-1.9-4-1.9-2.3 0-4 1.2-4 3s1.6 2.5 4 3 4 1.3 4 3.1-1.7 3-4 3c-1.8 0-3.3-.7-4.1-2M16 7.5v2.1M16 22.6v2" /></svg>
    ),
  },
  {
    titulo: "Fundadora · FATED.mx",
    donde: "2026 a hoy",
    texto: "Sitio y app para el viajero mexicano en su primer viaje al extranjero.",
    icono: (
      <svg {...icono}><path d="M14 18l-8 3 1.5 2 7.5-1 2.5 6h2.5l-1-7 7-4.5c1.6-1 2-2.6 1.2-3.4s-2.4-.4-3.4 1.2L19 21M14 18l-4-9 2.5-1 7 7" /></svg>
    ),
  },
  {
    titulo: "Analista consultor",
    donde: "Tec de Monterrey y BCG",
    texto: "Proyecto de consultoría con BCG: entender el negocio, priorizar problemas y proponer soluciones.",
    icono: (
      <svg {...icono}><rect x="4" y="10" width="24" height="16" rx="3" /><path d="M12 10V7.5c0-1 .8-1.5 1.5-1.5h5c.7 0 1.5.5 1.5 1.5V10M4 17h24M15 17v2h2v-2" /></svg>
    ),
  },
  {
    titulo: "Directora de Comunicación y Mercadotecnia",
    donde: "Iknextia",
    texto: "Dirección de la comunicación y la mercadotecnia de la empresa.",
    icono: (
      <svg {...icono}><path d="M5 13v6h4l11 6V7L9 13H5zM9 19l2 7h3l-1.5-6M24 12.5a5 5 0 010 7" /></svg>
    ),
  },
  {
    titulo: "Líder de proyecto",
    donde: "Banco de alimentos, Zacatecas",
    texto: "Líder de proyecto para el banco de alimentos en Zacatecas.",
    icono: (
      <svg {...icono}><path d="M4 13h24l-2.5 12.5H6.5zM10 13l5-7M22 13l-5-7M12 17.5v4M16 17.5v4M20 17.5v4" /></svg>
    ),
  },
];

export default function Inicio() {
  return (
    <div>
      <Encabezado />
      <main>
        <header className="wrap portada">
          <div className="portada-in">
            <h1 className="logo-titulo">GUTTA CAVAT</h1>
            <div className="logo-linea" />
            <p className="logo-sub">ASESORÍA · CONSULTORÍA · MENTORÍA</p>
            <div className="regla" style={{ margin: "32px 0" }} />
            <p className="lema">Las mejores decisiones empiezan con la perspectiva correcta.</p>
            <p className="intro">Experiencia, conocimiento y orientación estratégica para impulsar tu crecimiento profesional y empresarial.</p>
            <span className="pastilla">Firma de asesoría independiente</span>
            <div className="regla" style={{ marginTop: 40 }} />
          </div>
        </header>

        <section className="wrap" aria-label="Presentación">
          <div className="hero">
            <div className="hero-foto">
              <Image src="/img/maria.jpg" alt="María Arriaga Moreno" fill priority sizes="(max-width: 900px) 100vw, 40vw" />
            </div>
            <div className="hero-texto">
              <span className="hero-eyebrow">FUNDADA Y DIRIGIDA POR MARÍA ARRIAGA MORENO</span>
              <h2>Asesoría 1 a 1 con perspectiva</h2>
              <p>
                Egresada del Tec de Monterrey, 6 años liderando cuentas en FMCG, fundadora de FATED.mx. Te ayudo con tu carrera, emprendimiento,
                hablemos de educación financiera o sólo platiquemos.
              </p>
              <div className="acciones">
                <a href="#agenda" className="btn btn-blanco" style={{ padding: "0 26px" }}>Agendar mi sesión</a>
                <a href="#asesorias" className="btn btn-contorno" style={{ color: "#fff" }}>Ver asesorías</a>
              </div>
            </div>
          </div>
        </section>

        <section className="wrap" style={{ paddingTop: 24 }} aria-label="Enlaces y reconocimientos">
          <div className="franja">
            <a href="https://www.linkedin.com/in/maria-arriaga-moreno-4b641b148" target="_blank" rel="noopener noreferrer">
              <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true">
                <rect width="44" height="44" rx="10" fill="#0a66c2" />
                <rect x="10" y="17" width="5" height="17" fill="#ffffff" />
                <circle cx="12.5" cy="11.5" r="3" fill="#ffffff" />
                <path d="M19 17h4.8v2.4c.9-1.6 2.7-2.8 5.2-2.8 4.4 0 5 2.9 5 6.6V34h-5v-9.2c0-2.2-.4-3.8-2.5-3.8s-2.5 1.6-2.5 3.7V34h-5z" fill="#ffffff" />
              </svg>
              <span className="franja-txt"><strong>LinkedIn</strong><span>Mi perfil profesional</span></span>
            </a>
            <a href="https://fated.mx" target="_blank" rel="noopener noreferrer">
              <span className="fated-logo"><Image src="/img/fated.png" alt="Logo de FATED" width={59} height={28} /></span>
              <span className="franja-txt"><strong>FATED.mx</strong><span>Mi proyecto de viajes</span></span>
            </a>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span className="cifra">Top 5%</span>
              <span className="nota" style={{ maxWidth: 180 }}>CEO Award de P&amp;G, a nivel global</span>
            </div>
          </div>
        </section>

        <Asesorias />

        <section id="trayectoria" className="wrap seccion trayectoria" aria-labelledby="t-trayectoria">
          <div className="trayectoria-izq">
            <h2 id="t-trayectoria" className="h2">Trayectoria</h2>
            <p lang="es">
              Más de 6 años de experiencia en entornos corporativos y experiencia como Senior Manager. Especialización en estrategia comercial,
              desarrollo de negocios, gestión de cuentas clave, liderazgo de equipos, rentabilidad y ejecución estratégica.
            </p>
            <Image src="/img/trayectoria.jpg" alt="María Arriaga Moreno conversando en un evento" width={1400} height={933} sizes="(max-width: 900px) 100vw, 40vw" />
          </div>
          <div className="puestos">
            {PUESTOS.map((p) => (
              <div key={p.titulo} className="puesto">
                <div className="puesto-cab">
                  <div>
                    {p.icono}
                    <h3>{p.titulo}</h3>
                  </div>
                  <span className="muted" style={{ fontSize: 14 }}>{p.donde}</span>
                </div>
                <p>{p.texto}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="como" className="wrap seccion" style={{ display: "flex", flexDirection: "column", gap: 28 }} aria-labelledby="t-como">
          <h2 id="t-como" className="h2">Cómo funciona</h2>
          <ol className="pasos">
            {PASOS.map((p) => (
              <li key={p.n} className="paso">
                <span className="paso-n" aria-hidden="true">{p.n}</span>
                <span style={{ fontWeight: 600, fontSize: 17 }}>{p.t}</span>
                <span style={{ fontSize: 15 }}>{p.d}</span>
              </li>
            ))}
          </ol>
        </section>

        <Agenda />
      </main>
      <Pie />
    </div>
  );
}

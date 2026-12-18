import Link from "next/link";
import { SelloCompacto } from "./Sello";

/** Menú superior. En las páginas legales los enlaces apuntan a la portada. */
export function Encabezado({ base = "" }: { base?: string }) {
  return (
    <nav className="wrap nav" aria-label="Principal">
      <Link href="/" aria-label="Gutta Cavat, inicio">
        <SelloCompacto />
      </Link>
      <div className="nav-links">
        <a href={`${base}#asesorias`}>Asesorías</a>
        <a href={`${base}#trayectoria`}>Trayectoria</a>
        <a href={`${base}#como`}>Cómo funciona</a>
        <a href={`${base}#agenda`} className="btn btn-azul">Agendar sesión</a>
      </div>
    </nav>
  );
}

export function Pie() {
  return (
    <footer className="wrap pie">
      <div className="pie-in">
        <span className="pie-logo">GUTTA CAVAT</span>
        <p>
          <strong style={{ color: "#fff" }}>Platiquemos</strong> es una conversación de acompañamiento y no sustituye una terapia ni atención de
          salud mental. Si estás en crisis, llama a la Línea de la Vida: 800 911 2000, gratis las 24 horas, o al 911.
        </p>
        <p>La asesoría de finanzas personales es educativa y no es una recomendación de inversión en valores específicos.</p>
        <p>Puedes reagendar o cancelar desde tus correos. Si cancelas a más tardar 24 horas después de haber reservado o contratado tu plan, se devuelve el total; pasado ese tiempo, se devuelve la mitad. Pago electrónico. Precios con IVA incluido. Emito factura a empresas.</p>
        <div className="pie-links">
          <Link href="/aviso-de-privacidad">Aviso de privacidad</Link>
          <Link href="/terminos">Condiciones de servicio y cancelación</Link>
        </div>
        <p style={{ color: "#a9a9b3" }}>© {new Date().getFullYear()} Gutta Cavat · Fundada y dirigida por María Arriaga Moreno</p>
      </div>
    </footer>
  );
}

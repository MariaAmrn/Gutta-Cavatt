"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { FORMATOS, PLANES, SESIONES, TEMAS, type Tarjeta } from "@/lib/servicios";
import { EV_COTIZAR, abrirCotizacion, desplazarA, irAAgenda } from "@/lib/eventos";
import type { Interes } from "@/lib/validacion";
import { Palomita } from "./Sello";
import { FormCotizacion } from "./FormCotizacion";

type Linea = "" | "cons" | "cap" | "pers";

const LINEAS = [
  {
    id: "cons" as const,
    tag: "LÍNEA 1",
    titulo: "Consultoría para negocios",
    img: "/img/consultoria.jpg",
    alt: "Mesa de trabajo con documentos y gráficas",
    texto: "Para dueños y equipos directivos: planes mensuales de acompañamiento o dirección fraccional.",
    ver: "Ver programas",
    ocultar: "Ocultar programas",
    destino: "planes",
  },
  {
    id: "cap" as const,
    tag: "LÍNEA 2",
    titulo: "Capacitación corporativa y desarrollo de talento",
    img: "/img/capacitacion.jpg",
    alt: "Cinta con las palabras creative strategy",
    texto: "Talleres y programas para equipos comerciales y líderes. El precio depende del número de personas.",
    ver: "Ver programas",
    ocultar: "Ocultar programas",
    destino: "capacitacion",
  },
  {
    id: "pers" as const,
    tag: "LÍNEA 3",
    titulo: "Personal",
    img: "/img/personal.jpg",
    alt: "Tecla ESC de cristal sobre fondo negro",
    texto: "Sesiones 1 a 1 para ti: tu dinero, tu liderazgo, tu carrera comercial o solo platicar.",
    ver: "Ver sesiones",
    ocultar: "Ocultar sesiones",
    destino: "personal",
  },
];

function Incluye({ items }: { items: Tarjeta["items"] }) {
  return (
    <>
      <div className="sep" />
      <span className="incluye">Incluye</span>
      <ul className="palomitas">
        {items.map((it) => (
          <li key={it.t}>
            <Palomita />
            <span>{it.t}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Asesorias() {
  const [linea, setLinea] = useState<Linea>("");
  const [cotizar, setCotizar] = useState<Interes | null>(null);

  useEffect(() => {
    const abrir = (e: Event) => {
      setCotizar((e as CustomEvent<Interes>).detail);
      desplazarA("cotizacion");
    };
    window.addEventListener(EV_COTIZAR, abrir);
    return () => window.removeEventListener(EV_COTIZAR, abrir);
  }, []);

  const alternar = (id: Exclude<Linea, "">, destino: string) => {
    const abierta = linea === id;
    setLinea(abierta ? "" : id);
    if (!abierta) desplazarA(destino);
  };

  return (
    <section id="asesorias" className="wrap seccion asesorias" aria-labelledby="t-asesorias">
      <div className="cabecera">
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <h2 id="t-asesorias" className="h2">Asesorías</h2>
          <a href="#agenda" className="btn btn-negro" style={{ alignSelf: "flex-start" }}>Agendar</a>
        </div>
        <p style={{ margin: 0, fontSize: 19, maxWidth: 600 }}>
          Tres líneas de servicio: consultoría para tu empresa, capacitación para tus equipos y sesiones personales 1 a 1. Todas por videollamada.
        </p>
      </div>

      <div className="rejilla">
        {LINEAS.map((l) => (
          <article key={l.id} className="linea">
            <div className="linea-img">
              <Image src={l.img} alt={l.alt} fill sizes="(max-width: 760px) 100vw, 33vw" />
              <span className="linea-tag">{l.tag}</span>
              <h3>{l.titulo}</h3>
            </div>
            <div className="linea-cuerpo">
              <p>{l.texto}</p>
              <button type="button" className="btn btn-negro" aria-expanded={linea === l.id} aria-controls={l.destino} onClick={() => alternar(l.id, l.destino)}>
                {linea === l.id ? l.ocultar : l.ver}
              </button>
            </div>
          </article>
        ))}
      </div>

      {linea === "cons" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
          <div id="planes" className="detalle">
            <div className="cabecera-sub">
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <span className="eyebrow">LÍNEA 1 · CONSULTORÍA</span>
                <h3 className="h3">Consultoría para negocios</h3>
              </div>
              <p>Planes mensuales de acompañamiento para tu empresa. Todos por videollamada y con factura.</p>
            </div>
            <div className="rejilla">
              {PLANES.map((p) => (
                <div key={p.name} className={`tarjeta grande${p.dark ? " oscura" : ""}`}>
                  <span className="eyebrow">{p.what}</span>
                  <h4>{p.name}</h4>
                  <div className="precio">
                    <strong>{p.price}</strong>
                    <span className="muted" style={{ fontSize: 15 }}>al mes</span>
                  </div>
                  <Incluye items={p.items} />
                  <button
                    type="button"
                    className={`btn ${p.dark ? "btn-blanco" : "btn-negro"}`}
                    onClick={() => (p.accion.tipo === "agenda" ? irAAgenda(p.accion.id) : abrirCotizacion(p.accion.interes))}
                  >
                    {p.cta}
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div id="fractional" className="bloque-oscuro" style={{ gap: 28 }}>
            <div className="fractional">
              <div className="fractional-txt">
                <span className="eyebrow">DIRECCIÓN FRACCIONAL</span>
                <h3 className="h3">Fractional Management</h3>
                <p style={{ fontSize: 17, color: "#e6e6ec" }}>
                  Modelo de dirección en el que una ejecutiva con experiencia se integra a tu organización por una fracción del tiempo, con las
                  responsabilidades de un puesto directivo: define la estrategia, lidera al equipo y da seguimiento a la ejecución, sin el costo de
                  una contratación de tiempo completo.
                </p>
                <p style={{ fontSize: 15, color: "#a9a9b3" }}>El alcance, la dedicación y la duración se definen en una propuesta a la medida de tu negocio.</p>
              </div>
              <div className="fractional-precio">
                <span>Bajo cotización</span>
                {cotizar === null && (
                  <button type="button" className="btn btn-azul" onClick={() => abrirCotizacion("frac")}>Solicitar cotización</button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {linea === "cap" && (
        <div id="capacitacion" className="detalle">
          <div className="cabecera-sub">
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <span className="eyebrow">LÍNEA 2 · CAPACITACIÓN</span>
              <h3 className="h3" style={{ maxWidth: 640 }}>Capacitación corporativa y desarrollo de talento</h3>
            </div>
            <p>
              Programas para equipos comerciales y de liderazgo, basados en años de experiencia en consumo masivo. El precio depende del número de
              participantes.
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <span className="eyebrow" style={{ letterSpacing: "0.12em" }}>TEMAS</span>
            <ul className="temas">
              {TEMAS.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <span className="eyebrow" style={{ letterSpacing: "0.12em" }}>FORMATOS</span>
          <div className="rejilla rejilla-280">
            {FORMATOS.map((f) => (
              <div key={f.name} className={`tarjeta${f.dark ? " oscura" : ""}`}>
                <span className="eyebrow">{f.what}</span>
                <h4>{f.name}</h4>
                <span className="precio-rango">{f.price}</span>
                <span className="muted" style={{ fontSize: 15 }}>según el número de participantes</span>
                <Incluye items={f.items} />
                <button type="button" className={`btn ${f.dark ? "btn-blanco" : "btn-negro"}`} onClick={() => abrirCotizacion("cap")}>
                  Solicitar cotización
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {linea === "pers" && (
        <div id="personal" className="detalle">
          <div className="cabecera-sub">
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <span className="eyebrow">LÍNEA 3 · PERSONAL</span>
              <h3 className="h3">Personal</h3>
            </div>
            <p>Sesiones individuales por videollamada. Eliges tu horario y pagas al reservar.</p>
          </div>
          <div className="rejilla rejilla-280">
            {SESIONES.map((c) => (
              <div key={c.id} className="tarjeta">
                <span className="eyebrow">{c.what}</span>
                <h4>{c.name}</h4>
                <div className="precio">
                  <strong>{c.price}</strong>
                  <span className="muted" style={{ fontSize: 15 }}>por sesión</span>
                </div>
                <Incluye items={c.items} />
                <button type="button" className="btn btn-negro" onClick={() => irAAgenda(c.id)}>Agendar</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {cotizar !== null && <FormCotizacion interes={cotizar} alCerrar={() => setCotizar(null)} />}

      <p style={{ margin: 0, fontSize: 13 }} className="muted">
        Precios en MXN con IVA incluido. Emito factura a empresas. Imágenes de referencia generadas con IA.
      </p>
    </section>
  );
}

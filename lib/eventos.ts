"use client";
// Pequeño canal entre secciones: las tarjetas abren la agenda o el formulario de cotización.
import type { IdServicio } from "./servicios";
import type { Interes } from "./validacion";

export const EV_AGENDAR = "gc:agendar";
export const EV_COTIZAR = "gc:cotizar";

export function irAAgenda(id: IdServicio) {
  window.dispatchEvent(new CustomEvent<IdServicio>(EV_AGENDAR, { detail: id }));
  desplazarA("agenda");
}

export function abrirCotizacion(interes: Interes) {
  window.dispatchEvent(new CustomEvent<Interes>(EV_COTIZAR, { detail: interes }));
}

export function desplazarA(id: string) {
  setTimeout(() => {
    const el = document.getElementById(id);
    if (!el) return;
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reducir ? "auto" : "smooth", block: "start" });
  }, 60);
}

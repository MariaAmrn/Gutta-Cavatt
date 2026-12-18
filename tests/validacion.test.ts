import { test } from "node:test";
import assert from "node:assert/strict";
import { validarCorreos, validarCotizacion, escaparHtml } from "../lib/validacion.ts";

test("los correos deben coincidir sin importar mayúsculas ni espacios", () => {
  assert.equal(validarCorreos("Ana@Correo.mx ", "ana@correo.mx"), null);
  assert.equal(validarCorreos("ana@correo.mx", "ana@correo.com"), "no-coinciden");
  assert.equal(validarCorreos("", ""), "vacio");
  assert.equal(validarCorreos("ana@", "ana@"), "invalido");
});

test("la cotización exige nombre, empresa, correo e interés válido", () => {
  const r = validarCotizacion({ interes: "sp", nombre: " Ana ", empresa: "ACME", correo: "ana@acme.mx", tamano: "11 a 50 personas" });
  assert.equal(r.ok, true);
  if (r.ok) {
    assert.equal(r.datos.nombre, "Ana");
    assert.equal(r.datos.tamano, "11 a 50 personas");
  }
  const mal = validarCotizacion({ interes: "otro", nombre: "", empresa: "", correo: "x" });
  assert.deepEqual(mal.ok ? [] : mal.errores, ["interes", "nombre", "empresa", "correo"]);
});

test("la cotización ignora tamaños inventados y recorta textos largos", () => {
  const r = validarCotizacion({ interes: "cap", nombre: "a".repeat(500), empresa: "E", correo: "a@b.co", tamano: "<script>" });
  assert.ok(r.ok);
  if (r.ok) {
    assert.equal(r.datos.nombre.length, 120);
    assert.equal(r.datos.tamano, "");
  }
});

test("escapa HTML para el correo a María", () => {
  assert.equal(escaparHtml(`<b a="x">&'`), "&lt;b a=&quot;x&quot;&gt;&amp;&#39;");
});

import { validarCancelacionPlan, ligaCalSegura } from "../lib/validacion.ts";

test("cancelar exige tipo, plan válido, nombre, correo y motivo", () => {
  const r = validarCancelacionPlan({ tipo: "plan", plan: "grow", nombre: "Ana", correo: "ana@acme.mx", motivo: " Ya no lo necesito " });
  assert.ok(r.ok);
  if (r.ok) assert.equal(r.datos.motivo, "Ya no lo necesito");
  const mal = validarCancelacionPlan({ tipo: "todo", plan: "talk", nombre: "Ana", correo: "ana@acme.mx", motivo: "  " });
  assert.deepEqual(mal.ok ? [] : mal.errores, ["tipo", "plan", "motivo"]);
});

test("solo acepta ligas de cancelación de Cal.com", () => {
  assert.equal(ligaCalSegura("https://app.cal.com/booking/abc?cancel=true"), "https://app.cal.com/booking/abc?cancel=true");
  assert.equal(ligaCalSegura("https://evil.com/booking/abc"), null);
  assert.equal(ligaCalSegura("javascript:alert(1)"), null);
  assert.equal(ligaCalSegura("http://app.cal.com/x"), null);
});

import { uidDeReserva } from "../lib/validacion.ts";

test("extrae el identificador de la reserva de la liga de Cal.com", () => {
  assert.equal(uidDeReserva("https://app.cal.com/booking/aBc123xyz?cancel=true&allRemainingBookings=false"), "aBc123xyz");
  assert.equal(uidDeReserva("aBc123xyz"), "aBc123xyz");
  assert.equal(uidDeReserva("https://app.cal.com/booking/"), null);
  assert.equal(uidDeReserva("<script>"), null);
});

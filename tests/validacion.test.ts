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

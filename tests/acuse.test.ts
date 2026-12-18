import { test } from "node:test";
import assert from "node:assert/strict";
import { armarAcuseCotizacion } from "../lib/acuse.ts";

test("acuse: saluda por el primer nombre y menciona el interés", () => {
  const a = armarAcuseCotizacion("  Ana López Pérez ", "Capacitación corporativa");
  assert.match(a.texto, /^Hola Ana:/);
  assert.match(a.asunto, /Capacitación corporativa/);
  assert.match(a.html, /<strong>Capacitación corporativa<\/strong>/);
});

test("acuse: escapa HTML y recorta nombres largos", () => {
  const a = armarAcuseCotizacion("<script>x</script>", "Fractional");
  assert.ok(!a.html.includes("<script>"));
  const largo = armarAcuseCotizacion("x".repeat(500), "Fractional");
  assert.ok(largo.texto.split("\n")[0].length < 50);
});

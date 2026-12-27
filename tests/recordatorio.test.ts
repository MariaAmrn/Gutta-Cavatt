import { test } from "node:test";
import assert from "node:assert/strict";
import { armarRecordatorio, servicioDeReserva } from "../lib/recordatorio.ts";

const base = { uid: "abc123xyz", titulo: "", inicio: "2026-12-19T17:00:00Z", nombre: "Ana Pérez", correo: "ana@acme.mx", meet: "https://meet.google.com/aaa-bbbb-ccc" };

test("solo reconoce los eventos de Gutta Cavat", () => {
  assert.equal(servicioDeReserva({ slug: "platiquemos", titulo: "" })?.id, "talk");
  assert.equal(servicioDeReserva({ slug: "asesoria-fated", titulo: "Asesoría FATED" }), undefined);
  assert.equal(servicioDeReserva({ slug: "", titulo: "Platiquemos entre Maria y Ana" })?.id, "talk");
  assert.equal(armarRecordatorio({ ...base, slug: "asesoria-fated" }, "https://guttacavat.mx"), null);
});

test("sesión personal: confirmar, reagendar y un botón de cancelar de Cal.com", () => {
  const c = armarRecordatorio({ ...base, slug: "platiquemos" }, "https://guttacavat.mx")!;
  assert.match(c.texto, /Confirmar mi sesión: https:\/\/guttacavat\.mx\/confirmar\?correo=ana%40acme\.mx&sesion=https%3A%2F%2Fapp\.cal\.com%2Fbooking%2Fabc123xyz%3Fcancel%3Dtrue/);
  assert.match(c.texto, /Reagendar: https:\/\/app\.cal\.com\/reschedule\/abc123xyz/);
  assert.match(c.texto, /Cancelar: https:\/\/app\.cal\.com\/booking\/abc123xyz\?cancel=true/);
  assert.match(c.texto, /sábado, 19 de diciembre de 2026, 11:00/);
  assert.match(c.texto, /Hola Ana:/);
  assert.doesNotMatch(c.html, /plan completo/);
});

test("planes mensuales: dos botones de cancelar hacia /cancelar", () => {
  const c = armarRecordatorio({ ...base, slug: "growth" }, "https://guttacavat.mx")!;
  assert.match(c.html, /Cancelar solo esta sesión/);
  assert.match(c.html, /Cancelar mi plan completo/);
  assert.match(c.html, /guttacavat\.mx\/cancelar\?plan=grow&amp;correo=ana%40acme\.mx/);
  assert.match(c.asunto, /^Confirma tu sesión: Consultoría Growth/);
});

test("escapa el nombre en el HTML", () => {
  const c = armarRecordatorio({ ...base, slug: "sesion-kam", nombre: "<b>x</b>" }, "https://guttacavat.mx")!;
  assert.doesNotMatch(c.html, /<b>x<\/b>/);
});

test("reservaInactiva: sin pago o canceladas no reciben recordatorio", async () => {
  const { reservaInactiva } = await import("../lib/recordatorio.ts");
  assert.equal(reservaInactiva("accepted"), null);
  assert.equal(reservaInactiva("ACCEPTED"), null);
  assert.equal(reservaInactiva("pending"), "pendiente");
  assert.equal(reservaInactiva("unconfirmed"), "pendiente");
  assert.equal(reservaInactiva("cancelled"), "cancelada");
  assert.equal(reservaInactiva("rejected"), "cancelada");
});

test("debeLiberarse: solo sesiones de pago sin confirmar después del plazo", async () => {
  const { debeLiberarse } = await import("../lib/recordatorio.ts");
  const ahora = Date.parse("2026-12-27T12:00:00Z");
  const r = { slug: "platiquemos", titulo: "", estado: "pending", creada: "2026-12-27T11:00:00Z" };
  assert.equal(debeLiberarse(r, ahora, 30), true);
  assert.equal(debeLiberarse({ ...r, creada: "2026-12-27T11:45:00Z" }, ahora, 30), false); // aún en plazo
  assert.equal(debeLiberarse({ ...r, estado: "accepted" }, ahora, 30), false); // pagada
  assert.equal(debeLiberarse({ ...r, slug: "advisory" }, ahora, 30), false); // plan: no se paga en Cal
  assert.equal(debeLiberarse({ ...r, slug: "asesoria-fated" }, ahora, 30), false); // no es de Gutta Cavat
  assert.equal(debeLiberarse({ ...r, creada: "" }, ahora, 30), false);
});

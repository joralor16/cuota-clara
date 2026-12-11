import test from "node:test";
import assert from "node:assert/strict";
import { estadoDeCuenta, planDePagos, repartirCuota, type Cargo, type Pago } from "./motor.ts";

const cargo = (periodo: string, tipo: Cargo["tipo"] = "ordinaria", monto = 3000): Cargo => ({
  id: `${tipo}-${periodo}`, unidadId: "u", tipo, periodo, concepto: periodo, monto, vence: `${periodo}-05`,
});

test("al corriente: sin intereses ni adeudo", () => {
  const cargos = [cargo("2026-10"), cargo("2026-11")];
  const pagos: Pago[] = [
    { id: "1", unidadId: "u", fecha: "2026-10-03", monto: 3000, medio: "t" },
    { id: "2", unidadId: "u", fecha: "2026-11-05", monto: 3000, medio: "t" },
  ];
  const e = estadoDeCuenta("u", cargos, pagos, "2026-11-20", 0.03);
  assert.equal(e.total, 0);
  assert.equal(e.alCorriente, true);
  assert.equal(e.procedeEjecutiva, false);
});

test("interés simple, no capitalizable (art. 43)", () => {
  // 3000 al 3 % mensual, 60 días de mora = 180. Nunca interés sobre interés.
  const e = estadoDeCuenta("u", [cargo("2026-09")], [], "2026-11-04", 0.03);
  assert.equal(e.interesPendiente, 180);
  assert.equal(e.total, 3180);
});

test("el pago cubre primero intereses y luego la cuota más antigua (art. 43)", () => {
  const cargos = [cargo("2026-09"), cargo("2026-10")];
  // Al 5-oct: sept lleva 30 días = 90 de interés. Pago de 1000 → 90 a interés, 910 a septiembre.
  const pagos: Pago[] = [{ id: "1", unidadId: "u", fecha: "2026-10-05", monto: 1000, medio: "t" }];
  const e = estadoDeCuenta("u", cargos, pagos, "2026-10-05", 0.03);
  assert.equal(e.aplicaciones[0].aIntereses, 90);
  assert.equal(e.aplicaciones[0].aCapital[0].monto, 910);
  assert.equal(e.lineas[0].saldo, 2090);
  assert.equal(e.lineas[1].saldo, 3000);
});

test("las ordinarias se cubren antes que la extraordinaria", () => {
  const cargos = [cargo("2026-09", "extraordinaria", 5000), cargo("2026-10")];
  const pagos: Pago[] = [{ id: "1", unidadId: "u", fecha: "2026-10-05", monto: 3000, medio: "t" }];
  const e = estadoDeCuenta("u", cargos, pagos, "2026-10-05", 0.03);
  // El pago de 3000 cubre primero 150 de interés de la extraordinaria (30 días) y el resto va a la ordinaria.
  assert.equal(e.aplicaciones[0].aIntereses, 150);
  assert.equal(e.lineas.find((l) => l.cargo.tipo === "ordinaria")!.saldo, 150);
  assert.equal(e.lineas.find((l) => l.cargo.tipo === "extraordinaria")!.saldo, 5000);
});

test("vía ejecutiva: tres ordinarias o una extraordinaria (art. 43)", () => {
  const dos = estadoDeCuenta("u", [cargo("2026-09"), cargo("2026-10")], [], "2026-11-01", 0.03);
  assert.equal(dos.procedeEjecutiva, false);
  const tres = estadoDeCuenta("u", [cargo("2026-08"), cargo("2026-09"), cargo("2026-10")], [], "2026-11-01", 0.03);
  assert.equal(tres.procedeEjecutiva, true);
  const ext = estadoDeCuenta("u", [cargo("2026-10", "extraordinaria")], [], "2026-11-01", 0.03);
  assert.equal(ext.procedeEjecutiva, true);
});

test("plan de pagos suma exactamente el adeudo", () => {
  const plan = planDePagos(10000, 3, "2026-12-15");
  assert.equal(plan.length, 3);
  assert.equal(Math.round(plan.reduce((s, p) => s + p.monto, 0) * 100), 1000000);
  assert.equal(plan[1].fecha, "2027-01-15");
});

test("repartir la cuota suma exactamente la cuota", () => {
  const g = (categoria: string, monto: number) => ({ id: categoria, fecha: "", categoria, concepto: "", monto, proveedor: "", folio: "" });
  const filas = repartirCuota(2800, [g("a", 1000), g("b", 333), g("c", 777)]);
  assert.equal(Math.round(filas.reduce((s, f) => s + f.tuParte, 0) * 100), 280000);
});

test("un pago no se adelanta a cuotas futuras mientras haya algo ya emitido", () => {
  const cargos = [cargo("2026-10"), { ...cargo("2026-10", "extraordinaria", 1800), vence: "2026-10-20" }, cargo("2026-11")];
  const pagos: Pago[] = [
    { id: "1", unidadId: "u", fecha: "2026-10-03", monto: 3000, medio: "t" },
    { id: "2", unidadId: "u", fecha: "2026-10-18", monto: 1800, medio: "t" },
    { id: "3", unidadId: "u", fecha: "2026-11-04", monto: 3000, medio: "t" },
  ];
  const e = estadoDeCuenta("u", cargos, pagos, "2026-11-30", 0.03);
  assert.equal(e.total, 0);
});

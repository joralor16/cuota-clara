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

import { quorum, resultadoVotacion, revisarConvocatoria, type Asistente } from "./motor.ts";
const A = (id: string, indiviso: number, presente = true, votoSuspendido = false): Asistente => ({ unidadId: id, indiviso, presente, votoSuspendido });

test("quórum: 75 % en primera, 51 % en segunda, quien asista en tercera (art. 29)", () => {
  const lista = [A("1", 40), A("2", 20), A("3", 40, false)];
  assert.equal(quorum(lista, 1).instalada, false);
  assert.equal(quorum(lista, 1).falta, 15);
  assert.equal(quorum(lista, 2).instalada, true);
  assert.equal(quorum([A("1", 5)], 3).instalada, true);
});

test("el indiviso de quien debe no cuenta para instalar ni vota (art. 32)", () => {
  const lista = [A("1", 40), A("2", 40, true, true), A("3", 20, false)];
  assert.equal(quorum(lista, 2).presenteValido, 40);
  assert.equal(quorum(lista, 2).instalada, false);
  const r = resultadoVotacion(lista, { "1": "contra", "2": "favor" }, false);
  assert.equal(r.favor, 0);
  assert.equal(r.aprobado, false);
});

test("votación por indiviso y por unidad (art. 28, fr. VI y VIII)", () => {
  const lista = [A("1", 40), A("2", 15), A("3", 15), A("4", 15)];
  const votos = { "1": "favor", "2": "contra", "3": "contra", "4": "contra" } as const;
  assert.equal(resultadoVotacion(lista, votos, false).aprobado, false); // 40 a favor de 85 presentes
  assert.equal(resultadoVotacion(lista, { ...votos, "2": "favor" }, false).aprobado, true); // 55 de 85
  assert.equal(resultadoVotacion(lista, { ...votos, "2": "favor" }, true).aprobado, false); // 2 de 4 unidades no es mayoría
});

test("convocatoria: 15 días naturales y reforma del reglamento solo en extraordinaria (arts. 28 y 30)", () => {
  const base = { tipo: "ordinaria" as const, modalidad: "presencial", lugar: "Palapa del condominio", hora: "18:00", convoca: "Administrador", hoy: "2026-12-11" };
  const corta = revisarConvocatoria({ ...base, fecha: "2026-12-20", ordenDelDia: ["Presupuesto 2027"] });
  assert.equal(corta.every((r) => r.ok), false);
  const bien = revisarConvocatoria({ ...base, fecha: "2026-12-26", ordenDelDia: ["Presupuesto 2027"] });
  assert.equal(bien.every((r) => r.ok), true);
  const reforma = revisarConvocatoria({ ...base, fecha: "2026-12-26", ordenDelDia: ["Reformar el reglamento sobre mascotas"] });
  assert.equal(reforma.every((r) => r.ok), false);
});

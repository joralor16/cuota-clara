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

import { estadoSLA, carteraPorAntiguedad, semaforo, revisarGasto, proximoServicio } from "./motor.ts";
import { sellar, verificar } from "./sello.ts";

test("tiempos de atención: emergencia 2 h, urgente 24 h, normal 72 h", () => {
  assert.equal(estadoSLA("2026-12-08T10:00", "emergencia", "2026-12-08T13:00", "2026-12-08T11:20").aTiempo, true);
  assert.equal(estadoSLA("2026-12-08T10:00", "emergencia", "2026-12-08T13:00").aTiempo, false);
  assert.equal(estadoSLA("2026-12-01T12:00", "normal", "2026-12-09T00:00", "2026-12-05T18:00").aTiempo, false);
});

test("cartera por antigüedad separa vigente, 30, 60, 90 y más de 90 días", () => {
  const e = estadoDeCuenta("u", [cargo("2026-08"), cargo("2026-10"), cargo("2026-11"), { ...cargo("2026-12"), vence: "2026-12-15" }], [], "2026-12-11", 0);
  const c = carteraPorAntiguedad([e]);
  assert.deepEqual(c, { vigente: 3000, d30: 0, d60: 3000, d90: 3000, mas90: 3000 });
});

test("semáforo de métricas", () => {
  assert.equal(semaforo(93, 92, 85), "verde");
  assert.equal(semaforo(88, 92, 85), "amarillo");
  assert.equal(semaforo(70, 92, 85), "rojo");
  assert.equal(semaforo(6, 2, 5, false), "rojo");
});

test("candados del gasto: sin efectivo y tres cotizaciones arriba del umbral", () => {
  const ok = (g: Parameters<typeof revisarGasto>[0]) => revisarGasto(g, 8000).every((r) => r.ok);
  assert.equal(ok({ monto: 500, formaPago: "Transferencia", cotizaciones: 0, sinConflicto: false }), true);
  assert.equal(ok({ monto: 500, formaPago: "Efectivo", cotizaciones: 0, sinConflicto: false }), false);
  assert.equal(ok({ monto: 20000, formaPago: "Transferencia", cotizaciones: 2, sinConflicto: true }), false);
  assert.equal(ok({ monto: 20000, formaPago: "Transferencia", cotizaciones: 3, sinConflicto: true }), true);
});

test("mantenimiento preventivo: detecta el servicio atrasado", () => {
  assert.equal(proximoServicio("2026-11-20", 30, "2026-12-11").alDia, true);
  assert.equal(proximoServicio("2026-10-30", 30, "2026-12-11").alDia, false);
});

test("libro sellado: cambiar un monto rompe la cadena desde ese renglón", async () => {
  const g = (folio: string, monto: number) => ({ id: folio, fecha: "2026-12-01", categoria: "c", concepto: "x", monto, proveedor: "p", folio });
  const libro = [g("1", 100), g("2", 200), g("3", 300)];
  const huellas = await sellar(libro);
  assert.equal(await verificar(libro, huellas), -1);
  assert.equal(await verificar([libro[0], { ...libro[1], monto: 250 }, libro[2]], huellas), 1);
});

import { conciliar, puedeReservar, peldanoCobranza } from "./motor.ts";

test("conciliación: reconoce la referencia, no duplica y separa lo ilegible", () => {
  const ya: Pago[] = [{ id: "x", unidadId: "101", fecha: "2026-12-02", monto: 2700, medio: "Transferencia conciliada CC-101" }];
  const r = conciliar("2026-12-11, 2700, CC-103\n2026-12-02, 2700, cc-101\n2026-12-11, 500, SIN REF\nhola", ["101", "103"], ya);
  assert.equal(r[0].unidadId, "103"); assert.equal(r[0].problema, undefined);
  assert.match(r[1].problema!, /Ya estaba/);
  assert.match(r[2].problema!, /Referencia/);
  assert.match(r[3].problema!, /Fecha/);
});

test("reservas: sin empalmes, sin fechas pasadas y máximo dos vigentes por unidad", () => {
  const ex = [{ id: "1", unidadId: "201", amenidad: "Palapa", fecha: "2026-12-13", turno: "Tarde" }];
  assert.equal(puedeReservar({ unidadId: "101", amenidad: "Palapa", fecha: "2026-12-13", turno: "Tarde" }, ex, "2026-12-11").ok, false);
  assert.equal(puedeReservar({ unidadId: "101", amenidad: "Palapa", fecha: "2026-12-13", turno: "Noche" }, ex, "2026-12-11").ok, true);
  assert.equal(puedeReservar({ unidadId: "101", amenidad: "Asador", fecha: "2026-12-01", turno: "Noche" }, ex, "2026-12-11").ok, false);
});

test("escalera de cobranza: no se salta peldaños", () => {
  const moroso = estadoDeCuenta("u", [cargo("2026-08"), cargo("2026-09"), cargo("2026-10")], [], "2026-12-11", 0.03);
  assert.equal(peldanoCobranza(moroso, 0, false).peldano, 1);
  assert.equal(peldanoCobranza(moroso, 1, true).peldano, 2);
  assert.equal(peldanoCobranza(moroso, 1, false).peldano, 3);
  assert.equal(peldanoCobranza(moroso, 2, false).peldano, 4);
  const leve = estadoDeCuenta("u", [cargo("2026-11")], [], "2026-12-11", 0.03);
  assert.equal(peldanoCobranza(leve, 3, false).peldano, 2);
});

"use client";
import { Pasos } from "@/components/guia";
import { useState } from "react";
import { Encabezado, Tarjeta, Boton, Modal, Fundamento, Pie } from "@/components/ui";
import { Imprimir } from "@/components/documentos";
import { useTienda, pesos, fechaBonita } from "@/lib/store";
import { CONDOMINIO, EQUIPOS, mesBonito } from "@/lib/datos";
import { carteraPorAntiguedad, estadoSLA, proximoServicio, semaforo, type Luz } from "@/lib/motor";

const LUZ: Record<Luz, string> = { verde: "🟢", amarillo: "🟡", rojo: "🔴" };

export default function Informes() {
  const t = useTienda();
  const { datos, hoy } = t;
  const mes = hoy.slice(0, 7);
  const cuentas = datos.unidades.map((u) => t.cuenta(u.id));
  const alCorriente = cuentas.filter((c) => c.alCorriente).length;
  const cartera = carteraPorAntiguedad(cuentas);
  const vencida = cartera.d30 + cartera.d60 + cartera.d90 + cartera.mas90;
  const emitidoMes = datos.cargos.filter((c) => c.periodo === mes && c.tipo === "ordinaria").reduce((s, c) => s + c.monto, 0);
  const cobradoMes = datos.pagos.filter((p) => p.fecha.startsWith(mes)).reduce((s, p) => s + p.monto, 0);
  const gastosMes = datos.gastos.filter((g) => g.fecha.startsWith(mes));
  const gastadoMes = gastosMes.reduce((s, g) => s + g.monto, 0);
  const porConcepto = Object.entries(gastosMes.reduce<Record<string, number>>((a, g) => ({ ...a, [g.categoria]: (a[g.categoria] ?? 0) + g.monto }), {})).sort((a, b) => b[1] - a[1]);
  const cerrados = datos.tickets.filter((k) => k.estado === "resuelto");
  const aTiempo = cerrados.length ? Math.round((cerrados.filter((k) => estadoSLA(k.creado, k.prioridad, k.resuelto!, k.resuelto).aTiempo).length / cerrados.length) * 100) : 100;
  const prev = Math.round((EQUIPOS.filter((e) => proximoServicio(datos.servicios[e.id], e.cada, hoy).alDia).length / EQUIPOS.length) * 100);
  const desviacion = Math.round(((gastadoMes - CONDOMINIO.presupuestoMes) / CONDOMINIO.presupuestoMes) * 100);
  const pctCorriente = Math.round((alCorriente / cuentas.length) * 100);
  const pctVencida = Math.round((vencida / (emitidoMes || 1)) * 100);

  const metricas: { nombre: string; valor: string; luz: Luz; meta: string }[] = [
    { nombre: "Hogares al corriente", valor: `${pctCorriente} %`, luz: semaforo(pctCorriente, 92, 85), meta: "Verde desde 92 %" },
    { nombre: "Cartera vencida contra la cuota de un mes", valor: `${pctVencida} %`, luz: semaforo(pctVencida, 20, 50, false), meta: "Verde hasta 20 %" },
    { nombre: "Reportes resueltos a tiempo", valor: `${aTiempo} %`, luz: semaforo(aTiempo, 90, 75), meta: "Verde desde 90 %" },
    { nombre: "Mantenimiento preventivo al día", valor: `${prev} %`, luz: semaforo(prev, 100, 80), meta: "Verde con 100 %" },
    { nombre: "Gasto del mes contra presupuesto", valor: `${desviacion > 0 ? "+" : ""}${desviacion} %`, luz: semaforo(Math.abs(desviacion), 5, 15, false), meta: "Verde dentro de ±5 %" },
  ];
  const [ver, setVer] = useState<null | "comite" | "vecinos">(null);
  const Titulo = ({ t: x }: { t: string }) => <div className="border-b-2 border-mar pb-3"><p className="text-xs font-bold uppercase tracking-widest text-mar/60">{CONDOMINIO.nombre} · {CONDOMINIO.ciudad}</p><h3 className="text-2xl font-extrabold text-mar">{x}</h3><p className="text-sm capitalize text-black/55">{mesBonito(mes)} · corte al {fechaBonita(hoy)}</p></div>;
  const Fila = ({ a, b }: { a: string; b: string }) => <div className="flex justify-between gap-4 border-b border-black/10 py-1"><span>{a}</span><b>{b}</b></div>;

  return (
    <>
      <Encabezado rol="Informes" emoji="📑" />
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-mar">Informes que se escriben solos 📑</h1>
          <p className="text-black/60">Lo que antes tomaba días de Excel, sale con un toque y con los mismos números que ven los vecinos. Sin maquillaje posible.</p>
        </div>
        <Pasos titulo="Aquí salen los informes solos" pasos={[["🚦", "Mira los cinco semáforos del mes."], ["👀", "Toca «Generar informe» para el Comité."], ["🖨️", "Imprímelo o guárdalo como PDF."]]} />
        <Tarjeta>
          <h2 className="text-lg font-extrabold text-mar">Tablero del mes</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {metricas.map((m) => (
              <div key={m.nombre} className={`rounded-2xl p-3 ${m.luz === "verde" ? "bg-menta/60" : m.luz === "amarillo" ? "bg-sol/30" : "bg-red-50"}`}>
                <div className="text-2xl font-extrabold">{LUZ[m.luz]} {m.valor}</div><div className="text-sm font-bold leading-tight">{m.nombre}</div><div className="text-xs text-black/50">{m.meta}</div>
              </div>
            ))}
          </div>
          {Math.abs(desviacion) > 15 && <p className="mt-3 rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">El gasto del mes se desvió más de 15 % del presupuesto: el informe al Comité debe explicar por qué.</p>}
        </Tarjeta>
        <div className="grid gap-4 md:grid-cols-2">
          <Tarjeta>
            <div className="text-4xl">👀</div>
            <h2 className="mt-2 text-xl font-extrabold text-mar">Informe mensual al Comité de Vigilancia</h2>
            <p className="mt-1 text-sm text-black/60">Saldos, ingresos, egresos por concepto, cartera por antigüedad, reportes, mantenimiento y avisos. El Comité verifica y dictamina los estados de cuenta.</p>
            <div className="mt-3 flex flex-wrap items-center gap-2"><Boton onClick={() => setVer("comite")}>Generar informe</Boton><Fundamento clave="36-X" corto="Art. 36 fr. X" /></div>
          </Tarjeta>
          <Tarjeta>
            <div className="text-4xl">🏡</div>
            <h2 className="mt-2 text-xl font-extrabold text-mar">Informe a los vecinos</h2>
            <p className="mt-1 text-sm text-black/60">Las finanzas contra el presupuesto y la cobranza global <b>sin nombres</b>: nadie queda exhibido y todos saben cómo va su edificio.</p>
            <div className="mt-3 flex flex-wrap items-center gap-2"><Boton onClick={() => setVer("vecinos")}>Generar informe</Boton><Fundamento clave="69" corto="Datos personales" /></div>
          </Tarjeta>
        </div>
      </main>
      <Pie />
      <Modal abierto={!!ver} cerrar={() => setVer(null)} ancho="max-w-2xl">
        <div className="text-[14.5px] leading-relaxed">
          <Titulo t={ver === "comite" ? "Informe mensual al Comité de Vigilancia" : "Informe a los condóminos"} />
          <h4 className="mt-3 font-extrabold text-mar">1. Dinero</h4>
          <Fila a="Cuotas ordinarias del mes" b={pesos(emitidoMes)} /><Fila a="Cobrado en el mes" b={pesos(cobradoMes)} /><Fila a="Gastado en el mes" b={pesos(gastadoMes)} />
          <Fila a="Presupuesto del mes" b={`${pesos(CONDOMINIO.presupuestoMes)} (desviación ${desviacion > 0 ? "+" : ""}${desviacion} %)`} />
          <Fila a="Saldo en bancos" b={pesos(CONDOMINIO.saldoBanco + cobradoMes - gastadoMes)} /><Fila a="Fondo de reserva" b={pesos(CONDOMINIO.fondoReserva)} />
          <h4 className="mt-3 font-extrabold text-mar">2. En qué se gastó</h4>
          {porConcepto.map(([c, m]) => <Fila key={c} a={c} b={pesos(m)} />)}
          <h4 className="mt-3 font-extrabold text-mar">3. Cobranza</h4>
          <Fila a="Hogares al corriente" b={`${alCorriente} de ${cuentas.length} (${pctCorriente} %)`} />
          <Fila a="Por pagar, aún en plazo" b={pesos(cartera.vigente)} /><Fila a="Vencido de 1 a 30 días" b={pesos(cartera.d30)} /><Fila a="Vencido de 31 a 60 días" b={pesos(cartera.d60)} /><Fila a="Vencido de 61 a 90 días" b={pesos(cartera.d90)} /><Fila a="Vencido más de 90 días" b={pesos(cartera.mas90)} />
          {ver === "comite" ? (
            <>
              <p className="mt-2 text-sm font-bold">Detalle por unidad (solo para el Comité y la administración)</p>
              {datos.unidades.map((u, i) => cuentas[i].totalVencido > 0 && <Fila key={u.id} a={`${u.nombre} · ${cuentas[i].ordinariasPendientes} ordinarias y ${cuentas[i].extraordinariasPendientes} extraordinarias vencidas${datos.convenios.some((c) => c.unidadId === u.id) ? " · con convenio" : ""}`} b={pesos(cuentas[i].totalVencido)} />)}
              <Fila a="Avisos amables enviados" b={String(datos.recordatorios.length)} /><Fila a="Convenios firmados" b={String(datos.convenios.length)} />
            </>
          ) : <p className="mt-2 rounded-xl bg-arena p-3 text-sm">Este informe no trae nombres ni departamentos con adeudo. Cada vecino ve su propia cuenta en la app.</p>}
          <h4 className="mt-3 font-extrabold text-mar">4. Operación</h4>
          <Fila a="Reportes recibidos / resueltos" b={`${datos.tickets.length} / ${cerrados.length}`} /><Fila a="Resueltos a tiempo" b={`${aTiempo} %`} /><Fila a="Mantenimiento preventivo al día" b={`${prev} %`} />
          <Fila a="Avisos publicados a los vecinos" b={String(datos.avisos.length)} />
          <h4 className="mt-3 font-extrabold text-mar">5. Semáforo</h4>
          {metricas.map((m) => <Fila key={m.nombre} a={`${LUZ[m.luz]} ${m.nombre}`} b={m.valor} />)}
          {ver === "comite" && <div className="mt-2 grid grid-cols-2 gap-6 text-center text-sm">{["Administrador", "Presidente del Comité de Vigilancia"].map((f) => <div key={f} className="pt-10"><div className="border-t border-black/60 pt-1 font-bold">{f}</div></div>)}</div>}
          <p className="mt-4 rounded-xl bg-sol/25 p-3 text-xs">Informe de demostración con datos inventados. Los condóminos tienen 30 días naturales después de la asamblea para enviar por escrito sus observaciones (art. 36, fracción X, inciso f).</p>
        </div>
        <Imprimir cerrar={() => setVer(null)} />
      </Modal>
    </>
  );
}

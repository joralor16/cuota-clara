"use client";
import { Pasos } from "@/components/guia";
import { useState } from "react";
import Link from "next/link";
import { Encabezado, Tarjeta, Boton, Modal, Fundamento, Pie } from "@/components/ui";
import { useTienda, pesos, fechaBonita } from "@/lib/store";
import { CONDOMINIO, CATEGORIAS, mesBonito, type Unidad } from "@/lib/datos";
import { redactar } from "@/lib/textos";
import { revisarGasto, conciliar } from "@/lib/motor";
import { LibroSellado } from "@/components/libro";

export default function Admin() {
  const t = useTienda();
  const { datos, hoy } = t;
  const mes = hoy.slice(0, 7);
  const cuentas = datos.unidades.map((u) => ({ u, c: t.cuenta(u.id), convenio: datos.convenios.find((x) => x.unidadId === u.id) }));
  const alCorriente = cuentas.filter((x) => x.c.alCorriente).length;
  const salud = Math.round((alCorriente / cuentas.length) * 100);
  const semaforo = salud >= 92 ? { c: "#16a34a", t: "Excelente", e: "🟢" } : salud >= 85 ? { c: "#65a30d", t: "Bien", e: "🟢" } : salud >= 70 ? { c: "#f59e0b", t: "Atención", e: "🟡" } : { c: "#ef4444", t: "En riesgo", e: "🔴" };
  const porCobrar = cuentas.reduce((s, x) => s + x.c.totalVencido, 0);
  const cobradoMes = datos.pagos.filter((p) => p.fecha.startsWith(mes)).reduce((s, p) => s + p.monto, 0);
  const gastadoMes = datos.gastos.filter((g) => g.fecha.startsWith(mes)).reduce((s, g) => s + g.monto, 0);

  const [para, setPara] = useState<Unidad | null>(null);
  const [msj, setMsj] = useState<{ texto: string; conIA: boolean } | null>(null);
  const [cargando, setCargando] = useState(false);
  const [guardado, setGuardado] = useState(false);
  const abrirAviso = async (u: Unidad, conIA: boolean) => {
    const c = t.cuenta(u.id);
    const p = { tipo: "recordatorio" as const, nombre: u.titular, depa: u.nombre, meses: c.totalVencido > 0 ? c.lineas.filter((l) => l.saldo > 0 && l.cargo.vence < hoy).length : c.lineas.filter((l) => l.saldo > 0).length,
      total: pesos(c.totalVencido > 0 ? c.totalVencido : c.total), condominio: CONDOMINIO.nombre };
    setPara(u); setGuardado(false);
    if (!conIA) { const { plantilla } = await import("@/lib/textos"); setMsj({ texto: plantilla(p), conIA: false }); return; }
    setCargando(true); setMsj(await redactar(p)); setCargando(false);
  };

  const G0 = { concepto: "", monto: "", categoria: "Mejoras", proveedor: "", formaPago: "Transferencia", cotizaciones: 0, sinConflicto: false };
  const [g, setG] = useState(G0);
  const candados = revisarGasto({ monto: +g.monto || 0, formaPago: g.formaPago, cotizaciones: g.cotizaciones, sinConflicto: g.sinConflicto }, CONDOMINIO.umbralCotizaciones);
  const gastoOk = !!g.concepto && +g.monto > 0 && candados.every((c) => c.ok);
  const [a, setA] = useState({ titulo: "", texto: "", emoji: "📣" });
  const [banco, setBanco] = useState("2026-12-11, 2700, CC-302\n2026-12-11, 3600, CC-204\n2026-12-10, 1500, DEPOSITO SIN REFERENCIA");
  const lineasBanco = conciliar(banco, datos.unidades.map((u) => u.id), datos.pagos);
  const buenas = lineasBanco.filter((l) => l.unidadId && !l.problema);
  const [conciliados, setConciliados] = useState(0);
  const campo = "w-full rounded-xl border-2 border-black/10 px-3 py-2.5 outline-none focus:border-mar";

  return (
    <>
      <Encabezado rol="Administración" emoji="📊" />
      <main className="mx-auto max-w-6xl space-y-4 px-4 py-5">
        <Pasos titulo="Aquí cuidas el dinero de todos" pasos={[["🚦", "Mira el semáforo: verde es que casi todos pagan."], ["💌", "A quien debe, mándale un aviso amable con un toque."], ["🧾", "Anota cada gasto: los vecinos lo ven al instante."]]} />
        <div className="grid gap-4 lg:grid-cols-3">
          <Tarjeta className="lg:col-span-1">
            <p className="text-sm font-semibold text-black/50">Salud del condominio</p>
            <div className="mt-1 flex items-end gap-3">
              <span className="text-6xl font-extrabold tracking-tight" style={{ color: semaforo.c }}>{salud}%</span>
              <span className="mb-2 rounded-full px-3 py-1 text-sm font-bold text-white" style={{ background: semaforo.c }}>{semaforo.e} {semaforo.t}</span>
            </div>
            <p className="text-sm text-black/60">{alCorriente} de {cuentas.length} hogares al corriente. Meta de excelencia: 92 % o más.</p>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-black/5"><div className="h-full rounded-full transition-all duration-700" style={{ width: `${salud}%`, background: semaforo.c }} /></div>
          </Tarjeta>
          <Tarjeta className="lg:col-span-2">
            <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-extrabold text-mar">Estado del mes · <span className="capitalize">{mesBonito(mes)}</span></h2><Fundamento clave="36-X" /></div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[["Cobrado este mes", cobradoMes, "text-mar"], ["Gastado este mes", gastadoMes, "text-tinta"], ["Cartera vencida", porCobrar, "text-coral"], ["Fondo de reserva", CONDOMINIO.fondoReserva, "text-mar"]].map(([n, v, c]) => (
                <div key={n as string} className="rounded-2xl bg-arena p-3"><div className="text-xs font-semibold text-black/50">{n}</div><div className={`text-xl font-extrabold ${c}`}>{pesos(v as number)}</div></div>
              ))}
            </div>
            <p className="mt-3 text-xs text-black/50">Saldo en bancos: {pesos(CONDOMINIO.saldoBanco + cobradoMes - gastadoMes)} · Cada vecino ve este mismo desglose en su celular, con comprobantes.</p>
          </Tarjeta>
        </div>

        <Tarjeta>
          <h2 className="text-lg font-extrabold text-mar">Hogar por hogar</h2>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead><tr className="border-b text-left text-xs uppercase text-black/45"><th className="py-2">Unidad</th><th>Estado</th><th className="text-right">Cuotas</th><th className="text-right">Intereses</th><th className="text-right">Total</th><th /></tr></thead>
              <tbody>
                {cuentas.map(({ u, c, convenio }) => (
                  <tr key={u.id} className="border-b border-black/5">
                    <td className="py-2.5 font-bold">{u.nombre} <span className="font-normal text-black/50">· {u.titular}</span></td>
                    <td>{c.alCorriente && !c.sinPendientes ? <span className="rounded-full bg-sky-100 px-2.5 py-1 text-xs font-bold text-sky-800">🔵 Por pagar, en plazo</span>
                      : c.alCorriente ? <span className="rounded-full bg-menta px-2.5 py-1 text-xs font-bold text-mar">🟢 Al corriente</span>
                      : convenio ? <span className="rounded-full bg-sol/40 px-2.5 py-1 text-xs font-bold">🤝 Con convenio</span>
                      : c.procedeEjecutiva ? <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-700">🔴 {c.ordinariasPendientes} cuotas vencidas</span>
                      : <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">🟡 Atrasado</span>}</td>
                    <td className="text-right">{pesos(c.capitalPendiente)}</td><td className="text-right">{pesos(c.interesPendiente)}</td><td className="text-right font-extrabold">{pesos(c.total)}</td>
                    <td className="text-right">{!c.sinPendientes && (
                      <span className="inline-flex gap-1">
                        <button onClick={() => abrirAviso(u, true)} className="rounded-full bg-coral px-3 py-1.5 text-xs font-bold text-white">💌 Aviso amable</button>
                        {c.procedeEjecutiva && !convenio && <Link href={`/abogado?u=${u.id}`} className="rounded-full bg-mar px-3 py-1.5 text-xs font-bold text-white">⚖️ Expediente</Link>}
                      </span>)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tarjeta>

        <div className="grid gap-4 lg:grid-cols-2">
          <Tarjeta>
            <h2 className="text-lg font-extrabold text-mar">🧾 Registrar un gasto (todos lo verán)</h2>
            <form className="mt-3 space-y-2" onSubmit={(e) => { e.preventDefault(); if (!gastoOk) return;
              t.agregarGasto({ fecha: hoy, categoria: g.categoria, concepto: g.concepto, monto: +g.monto, proveedor: g.proveedor || "Proveedor (demostración)", formaPago: g.formaPago, cotizaciones: g.cotizaciones, sinConflicto: g.sinConflicto });
              setG(G0); }}>
              <input className={campo} placeholder="¿Qué se pagó? Ej. Pintura de la fachada" value={g.concepto} onChange={(e) => setG({ ...g, concepto: e.target.value })} />
              <div className="grid grid-cols-2 gap-2">
                <input className={campo} inputMode="decimal" placeholder="Monto en pesos" value={g.monto} onChange={(e) => setG({ ...g, monto: e.target.value.replace(/[^\d.]/g, "") })} />
                <select className={campo} value={g.categoria} onChange={(e) => setG({ ...g, categoria: e.target.value })}>{Object.keys(CATEGORIAS).map((c) => <option key={c}>{c}</option>)}</select>
                <input className={campo} placeholder="¿A quién se le pagó?" value={g.proveedor} onChange={(e) => setG({ ...g, proveedor: e.target.value })} />
                <select className={campo} value={g.formaPago} onChange={(e) => setG({ ...g, formaPago: e.target.value })}><option>Transferencia</option><option>Cheque con dos firmas</option><option>Efectivo</option></select>
              </div>
              {+g.monto >= CONDOMINIO.umbralCotizaciones && (
                <div className="rounded-2xl bg-sol/25 p-3 text-sm">
                  <b>Gasto mayor de {pesos(CONDOMINIO.umbralCotizaciones)}: pide candados.</b>
                  <label className="mt-2 flex items-center gap-2">Cotizaciones comparadas:
                    {[0, 1, 2, 3].map((n) => <button type="button" key={n} onClick={() => setG({ ...g, cotizaciones: n })} className={`h-8 w-8 rounded-full font-bold ${g.cotizaciones === n ? "bg-mar text-white" : "bg-white"}`}>{n}</button>)}</label>
                  <label className="mt-2 flex cursor-pointer items-start gap-2"><input type="checkbox" checked={g.sinConflicto} onChange={(e) => setG({ ...g, sinConflicto: e.target.checked })} className="mt-0.5 h-5 w-5 accent-[#0b3b3c]" />Declaro que el proveedor no tiene relación con la administración ni con el Comité.</label>
                </div>
              )}
              {(+g.monto > 0) && <ul className="space-y-0.5 text-xs font-semibold">{candados.map((c) => <li key={c.regla} className={c.ok ? "text-mar" : "text-red-600"}>{c.ok ? "🔓" : "🔒"} {c.regla}</li>)}</ul>}
              <div className="flex flex-wrap items-center gap-2"><Boton type="submit" disabled={!gastoOk}>Guardar y avisar a los vecinos</Boton><Fundamento clave="36-XV" corto="Dos firmas" /></div>
            </form>
          </Tarjeta>
          <Tarjeta>
            <h2 className="text-lg font-extrabold text-mar">📣 Contarle algo bueno a los vecinos</h2>
            <form className="mt-3 space-y-2" onSubmit={(e) => { e.preventDefault(); if (!a.titulo) return; t.publicarAviso({ ...a, tipo: "aviso" }); setA({ titulo: "", texto: "", emoji: "📣" }); }}>
              <div className="flex gap-2">
                <select className={`${campo} !w-20 text-xl`} value={a.emoji} onChange={(e) => setA({ ...a, emoji: e.target.value })}>{["📣", "🎉", "🛠️", "🌴", "🏊", "🔒", "🙌"].map((x) => <option key={x}>{x}</option>)}</select>
                <input className={campo} placeholder="Título. Ej. Ya quedó la reja nueva" value={a.titulo} onChange={(e) => setA({ ...a, titulo: e.target.value })} />
              </div>
              <textarea className={campo} rows={3} placeholder="Cuéntalo en una o dos frases" value={a.texto} onChange={(e) => setA({ ...a, texto: e.target.value })} />
              <Boton type="submit" disabled={!a.titulo}>Publicar en el muro</Boton>
            </form>
            <p className="mt-3 text-xs text-black/50">Últimos avisos: {datos.avisos.slice(0, 2).map((x) => `${x.emoji} ${x.titulo}`).join(" · ")}</p>
          </Tarjeta>
        </div>

        <Tarjeta>
          <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-extrabold text-mar">🏦 Conciliar transferencias del banco</h2><Fundamento clave="43-2" corto="Se aplican en el orden de ley" /></div>
          <p className="text-sm text-black/55">La app nunca toca el dinero: cada vecino transfiere directo a la cuenta del condominio con su referencia (CC-101, CC-204…). Pega aquí los movimientos del banco y la app reconoce de quién es cada pago.</p>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <textarea value={banco} onChange={(e) => setBanco(e.target.value)} rows={5} spellCheck={false} className="w-full rounded-2xl border-2 border-black/10 bg-arena p-3 font-mono text-sm outline-none focus:border-mar" placeholder="fecha, monto, referencia" />
            <ul className="space-y-1 text-sm">
              {lineasBanco.map((l, i) => (
                <li key={i} className={`flex flex-wrap items-center gap-2 rounded-xl px-3 py-2 ${l.problema ? "bg-sol/30" : "bg-menta/60"}`}>
                  <span>{l.problema ? "⚠️" : "✅"}</span><b>{l.monto > 0 ? pesos(l.monto) : "—"}</b>
                  <span className="flex-1">{l.problema ?? `Depa ${l.unidadId} · ${datos.unidades.find((u) => u.id === l.unidadId)?.titular}`}</span>
                  <code className="text-xs text-black/50">{l.referencia}</code>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Boton disabled={!buenas.length} onClick={() => { setConciliados(buenas.length); t.aplicarConciliacion(buenas.map((l) => ({ unidadId: l.unidadId!, fecha: l.fecha, monto: l.monto, referencia: l.referencia }))); }}>Registrar {buenas.length} {buenas.length === 1 ? "pago reconocido" : "pagos reconocidos"}</Boton>
            {conciliados > 0 && <b className="rounded-full bg-menta px-3 py-1.5 text-sm text-mar">✅ Se registraron {conciliados} pagos y ya se aplicaron a cada cuenta</b>}
            <span className="text-xs text-black/50">Lo que no se reconoce queda marcado para revisarlo a mano; nada se duplica.</span>
          </div>
        </Tarjeta>

        <LibroSellado />

        {datos.recordatorios.length > 0 && (
          <Tarjeta>
            <h2 className="text-lg font-extrabold text-mar">📒 Bitácora de avisos enviados</h2>
            <p className="text-sm text-black/55">Queda como prueba de que primero se buscó el arreglo por las buenas.</p>
            <ul className="mt-2 divide-y divide-black/5 text-sm">{datos.recordatorios.map((r) => (
              <li key={r.id} className="py-2"><b>Depa {r.unidadId}</b> · {fechaBonita(r.fecha)} · {r.conIA ? "✨ IA" : "📝 plantilla"}<br /><span className="text-black/55">{r.texto.slice(0, 120)}…</span></li>
            ))}</ul>
          </Tarjeta>
        )}
      </main>
      <Pie />

      <Modal abierto={!!para} cerrar={() => { setPara(null); setMsj(null); }}>
        {para && (
          <>
            <h3 className="text-2xl font-extrabold text-mar">💌 Aviso amable para {para.titular}</h3>
            <p className="text-sm text-black/55">Sin regaños: la gente paga más contenta cuando se le trata bien.</p>
            {cargando || !msj ? <div className="mt-4 animate-pulse rounded-2xl bg-arena p-6 text-center font-semibold text-black/50">✨ Escribiendo con cariño…</div> : (
              <>
                <textarea className="mt-4 w-full rounded-2xl border-2 border-black/10 bg-arena p-4 text-[15px] leading-relaxed outline-none focus:border-mar" rows={9} value={msj.texto} onChange={(e) => setMsj({ ...msj, texto: e.target.value })} />
                <p className="mt-1 text-xs font-bold text-mar/60">{msj.conIA ? "✨ Escrito con IA · revísalo antes de enviar. Las cifras vienen del motor de cálculo." : "📝 Plantilla sin IA (plan B: funciona siempre)"}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <a className="rounded-2xl bg-[#25D366] px-5 py-3 font-bold text-white" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent(msj.texto)}`}
                    onClick={() => { if (!guardado) { t.guardarRecordatorio({ unidadId: para.id, texto: msj.texto, conIA: msj.conIA }); setGuardado(true); } }}>Enviar por WhatsApp</a>
                  <Boton tono="claro" disabled={guardado} onClick={() => { t.guardarRecordatorio({ unidadId: para.id, texto: msj.texto, conIA: msj.conIA }); setGuardado(true); }}>{guardado ? "✅ En bitácora" : "Anotar en bitácora"}</Boton>
                  <Boton tono="claro" onClick={() => abrirAviso(para, !msj.conIA)}>{msj.conIA ? "Usar plantilla" : "✨ Probar con IA"}</Boton>
                </div>
              </>
            )}
          </>
        )}
      </Modal>
    </>
  );
}

"use client";
import { Pasos } from "@/components/guia";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Encabezado, Tarjeta, Boton, Modal, Fundamento, Pie } from "@/components/ui";
import { EstadoCuentaDoc, Imprimir } from "@/components/documentos";
import { useTienda, pesos, fechaBonita } from "@/lib/store";
import { CONDOMINIO } from "@/lib/datos";
import { peldanoCobranza } from "@/lib/motor";

export default function Pagina() {
  return <Suspense><Abogado /></Suspense>;
}

function Abogado() {
  const t = useTienda();
  const { datos } = t;
  const inicial = useSearchParams().get("u");
  const deudores = datos.unidades.map((u) => ({ u, c: t.cuenta(u.id) })).filter((x) => x.c.totalVencido > 0).sort((a, b) => b.c.totalVencido - a.c.totalVencido);
  const [uid, setUid] = useState(inicial ?? "204");
  const sel = deudores.find((d) => d.u.id === uid) ?? deudores[0];
  const [doc, setDoc] = useState(false);
  if (!sel) return (<><Encabezado rol="Abogado" emoji="⚖️" /><main className="mx-auto max-w-3xl p-6"><Tarjeta><h1 className="text-2xl font-extrabold text-mar">🎉 Nadie debe nada</h1><p>No hay expedientes de cobro por armar.</p></Tarjeta></main></>);

  const { u, c } = sel;
  const convenio = datos.convenios.find((x) => x.unidadId === u.id);
  const f = datos.firmas[u.id] ?? { administrador: false, presidente: false, acta: false };
  const avisos = datos.recordatorios.filter((r) => r.unidadId === u.id);
  const requisitos = [
    { ok: c.procedeEjecutiva, auto: true, titulo: "Tres cuotas ordinarias o una extraordinaria pendientes",
      detalle: `Hay ${c.ordinariasPendientes} ordinarias y ${c.extraordinariasPendientes} extraordinarias vencidas. ${c.procedeEjecutiva ? "Se cumple." : "Todavía no se cumple: la acción ejecutiva aún no puede ejercerse."}` },
    { ok: true, auto: true, titulo: "Estado de cuenta con adeudos e intereses moratorios", detalle: "Lo calcula la app: interés simple, sin capitalizar, y pagos aplicados en el orden de ley." },
    { ok: true, auto: true, titulo: "Recibos pendientes de pago", detalle: "La app los genera y los anexa al estado de cuenta." },
    { ok: f.administrador, campo: "administrador" as const, titulo: "Firma del Administrador", detalle: "Marca cuando el Administrador haya suscrito el estado de cuenta." },
    { ok: f.presidente, campo: "presidente" as const, titulo: "Firma del Presidente del Comité de Vigilancia", detalle: "Sin esta firma el estado de cuenta no trae aparejada ejecución." },
    { ok: f.acta, campo: "acta" as const, titulo: "Copia certificada por Notario del acta de asamblea o del Reglamento", detalle: "Donde se determinaron las cuotas a cargo de los condóminos." },
  ];
  const cumplidos = requisitos.filter((r) => r.ok).length;
  const listo = cumplidos === requisitos.length;

  return (
    <>
      <Encabezado rol="Abogado" emoji="⚖️" />
      <main className="mx-auto max-w-6xl space-y-4 px-4 py-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-mar">Expediente de cobro, sin armarlo a mano</h1>
          <p className="text-black/60">La app revisa los requisitos del artículo 43 y deja el estado de cuenta listo para firma. Tú decides si se demanda.</p>
        </div>
        <Pasos titulo="Aquí preparas el cobro en juzgado" pasos={[["👆", "Elige al vecino que debe."], ["✅", "Marca los requisitos que ya tienes: la app revisa el resto."], ["📑", "Abre el estado de cuenta, imprímelo y a firma."]]} />
        <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
          <Tarjeta className="!p-3">
            <p className="px-2 pb-2 text-xs font-bold uppercase tracking-wider text-black/40">Unidades con adeudo</p>
            {deudores.map((d) => (
              <button key={d.u.id} onClick={() => setUid(d.u.id)} className={`mb-1 flex w-full items-center gap-2 rounded-2xl p-3 text-left ${d.u.id === u.id ? "bg-mar text-white" : "hover:bg-arena"}`}>
                <span className="text-xl">{d.c.procedeEjecutiva ? "🔴" : "🟡"}</span>
                <span className="flex-1"><span className="block font-bold">{d.u.nombre}</span><span className="block text-xs opacity-70">{d.c.ordinariasPendientes} ord. · {d.c.extraordinariasPendientes} extr. vencidas</span></span>
                <span className="font-extrabold">{pesos(d.c.totalVencido)}</span>
              </button>
            ))}
          </Tarjeta>

          <div className="space-y-4">
            <Tarjeta key={u.id}>
              <div className="flex flex-wrap items-start gap-3">
                <div className="flex-1">
                  <p className="text-sm font-semibold text-black/50">{u.nombre} · {u.titular} · indiviso {u.indiviso} %</p>
                  <div className="text-4xl font-extrabold tracking-tight text-mar">{pesos(c.totalVencido)}</div>
                  <p className="text-sm text-black/60">{pesos(c.capitalVencido)} de cuotas vencidas + {pesos(c.interesPendiente)} de intereses al {fechaBonita(c.alDia)}</p>
                </div>
                <div className={`rounded-2xl px-4 py-3 text-center font-extrabold ${listo ? "bg-menta text-mar" : c.procedeEjecutiva ? "bg-sol/40" : "bg-black/5 text-black/60"}`}>
                  <div className="text-2xl">{listo ? "✅" : c.procedeEjecutiva ? "📝" : "⏳"}</div>
                  {listo ? "Listo para cobro" : c.procedeEjecutiva ? `Faltan ${requisitos.length - cumplidos} requisitos` : "Aún no procede"}
                </div>
              </div>
              {convenio && <p className="mt-3 rounded-2xl bg-menta p-3 text-sm font-semibold">🤝 Este condómino firmó un convenio el {fechaBonita(convenio.fecha)} en {convenio.parcialidades.length} parcialidades. Mientras cumpla, la administración se obligó a no promover el cobro judicial.</p>}

              {(() => { const e = peldanoCobranza(c, avisos.length, !!convenio); const P = ["Aviso amable", "Convenio", "Justicia alternativa", "Vía ejecutiva"]; return (
                <div className="mt-4 rounded-2xl bg-arena p-3">
                  <div className="flex flex-wrap items-center gap-2"><b className="text-mar">Escalera de cobranza</b><Fundamento clave="64" corto="Justicia alternativa" /></div>
                  <div className="mt-2 grid grid-cols-4 gap-1">{P.map((n, i) => (
                    <div key={n} className={`rounded-xl px-2 py-2 text-center text-xs font-bold ${i + 1 < e.peldano ? "bg-menta text-mar" : i + 1 === e.peldano ? "bg-mar text-white" : "bg-white text-black/40"}`}>{i + 1 < e.peldano ? "✓ " : ""}{n}</div>
                  ))}</div>
                  <p className="mt-2 text-sm"><b>Siguiente paso:</b> {e.siguiente}. <span className="text-black/50">No se sube de peldaño sin dejar constancia del anterior.</span></p>
                </div>
              ); })()}

              <div className="mt-4 flex flex-wrap items-center gap-2"><h2 className="text-lg font-extrabold text-mar">Requisitos de ley</h2><Fundamento clave="43-3" /></div>
              <ul className="mt-2 space-y-1.5">
                {requisitos.map((r) => (
                  <li key={r.titulo}>
                    <label className={`flex items-start gap-3 rounded-2xl p-3 ${r.ok ? "bg-menta/50" : "bg-arena"} ${r.campo ? "cursor-pointer" : ""}`}>
                      {r.campo
                        ? <input type="checkbox" checked={r.ok} onChange={(e) => t.marcarFirma(u.id, r.campo!, e.target.checked)} className="mt-0.5 h-6 w-6 accent-[#0b3b3c]" />
                        : <span className="text-xl leading-6">{r.ok ? "✅" : "⛔"}</span>}
                      <span><span className="block font-bold">{r.titulo} {r.auto && <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-mar/60">automático</span>}</span><span className="block text-sm text-black/60">{r.detalle}</span></span>
                    </label>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <Boton onClick={() => setDoc(true)}>📑 Ver estado de cuenta para firma</Boton>
                <Fundamento clave="43-1" corto="Interés no capitalizable" /><Fundamento clave="43-2" corto="Aplicación de pagos" /><Fundamento clave="42-I" corto="Imprescriptibles" /><Fundamento clave="49" corto="Garantía preferente" />
              </div>
            </Tarjeta>

            <div className="grid gap-4 md:grid-cols-2">
              <Tarjeta>
                <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-extrabold text-mar">🧭 ¿Con qué código se tramita?</h2><Fundamento clave="D240" corto="Decreto 240" /></div>
                <p className="mt-2 text-sm leading-relaxed text-black/70">
                  En el distrito de Cancún, desde el <b>1 de junio de 2026</b> el pago de cuotas condominiales (art. 43 de la Ley de Condominios) quedó en la primera etapa del
                  <b> Código Nacional de Procedimientos Civiles y Familiares</b>, según la Declaratoria del Congreso de Quintana Roo (Decreto 240). Los juicios iniciados antes siguen con el código local.
                </p>
                <p className="mt-2 text-xs text-black/50">Dato informativo. Confirma el decreto en el Periódico Oficial antes de presentar tu escrito.</p>
              </Tarjeta>
              <Tarjeta>
                <h2 className="text-lg font-extrabold text-mar">📒 Primero por las buenas</h2>
                <p className="mt-1 text-sm text-black/60">Avisos amables registrados para esta unidad: <b>{avisos.length}</b></p>
                {avisos.length ? <ul className="mt-2 space-y-1 text-sm">{avisos.map((r) => <li key={r.id} className="rounded-xl bg-arena p-2">{fechaBonita(r.fecha)} · {r.texto.slice(0, 70)}…</li>)}</ul>
                  : <p className="mt-2 rounded-xl bg-sol/25 p-3 text-sm">Aún no hay avisos. Desde Administración se manda uno en un toque y queda aquí como antecedente.</p>}
                <p className="mt-2 text-sm text-black/60">Convenio de pago: <b>{convenio ? "firmado" : "no hay"}</b></p>
              </Tarjeta>
            </div>

            {c.aplicaciones.some((a) => a.aIntereses > 0) && (
              <Tarjeta>
                <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-extrabold text-mar">🧮 Cómo se aplicaron sus abonos</h2><Fundamento clave="43-2" /></div>
                {c.aplicaciones.filter((a) => a.aIntereses > 0).map((a) => (
                  <div key={a.pago.id} className="mt-2 rounded-2xl bg-arena p-3 text-sm">
                    <b>{fechaBonita(a.pago.fecha)} · abonó {pesos(a.pago.monto)}</b>
                    <div>1º a intereses moratorios: <b>{pesos(a.aIntereses)}</b></div>
                    {a.aCapital.map((k) => <div key={k.cargoId}>2º a {k.concepto.toLowerCase()}: <b>{pesos(k.monto)}</b></div>)}
                  </div>
                ))}
              </Tarjeta>
            )}
          </div>
        </div>
        <p className="text-center text-xs text-black/45">{CONDOMINIO.nombre} · tasa moratoria del Reglamento: {(CONDOMINIO.tasaMensual * 100).toFixed(0)} % mensual simple (dato de demostración).</p>
      </main>
      <Pie />
      <Modal abierto={doc} cerrar={() => setDoc(false)} ancho="max-w-3xl">
        <EstadoCuentaDoc unidad={u} cuenta={c} /><Imprimir cerrar={() => setDoc(false)} />
      </Modal>
    </>
  );
}

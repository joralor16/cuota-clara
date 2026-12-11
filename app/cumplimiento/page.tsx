"use client";
import { Pasos } from "@/components/guia";
import { useEffect, useState } from "react";
import { Encabezado, Tarjeta, Fundamento, Dona, Pie } from "@/components/ui";
import { useTienda, fechaBonita } from "@/lib/store";
import { ETAPAS, DOCUMENTOS_SEDETUS } from "@/lib/cumplimiento";
import { diasEntre } from "@/lib/motor";

const CLAVE = "cuota-clara-cumplimiento";
const COMITE = ["101", "102", "201", "203", "303"]; // integrantes de demostración
const INICIAL: Record<string, boolean> = { a1: true, a2: true, a3: true, b1: true, b2: true, c0c: false, c1: true, c3: true, d1: true, e2: true, h1: true };

export default function Cumplimiento() {
  const t = useTienda();
  const { datos, hoy } = t;
  const [marcas, setMarcas] = useState<Record<string, boolean>>(INICIAL);
  const [docs, setDocs] = useState<boolean[]>(DOCUMENTOS_SEDETUS.map(() => true));
  const [ultima, setUltima] = useState("2026-07-18");
  const [listo, setListo] = useState(false);
  useEffect(() => {
    try { const g = JSON.parse(localStorage.getItem(CLAVE) ?? "null"); if (g) { setMarcas(g.marcas); setDocs(g.docs); setUltima(g.ultima); } } catch {}
    setListo(true);
  }, []);
  useEffect(() => { if (listo) try { localStorage.setItem(CLAVE, JSON.stringify({ marcas, docs, ultima })); } catch {} }, [marcas, docs, ultima, listo]);

  const comiteDeudores = COMITE.filter((id) => !t.cuenta(id).alCorriente);
  const diasDesde = diasEntre(ultima, hoy);
  const auto = (a?: string): { ok: boolean; nota: string } | null => {
    if (a === "comite") return { ok: comiteDeudores.length === 0, nota: comiteDeudores.length ? `Con adeudo: Depa ${comiteDeudores.join(", ")}. El Presidente debe convocar a junta.` : `Los 5 integrantes (Depas ${COMITE.join(", ")}) están al corriente.` };
    if (a === "asamblea") return { ok: diasDesde <= 183, nota: diasDesde <= 183 ? `Última: ${fechaBonita(ultima)} (hace ${diasDesde} días). Toca convocar antes de ${183 - diasDesde} días.` : `Última: ${fechaBonita(ultima)} (hace ${diasDesde} días). Ya pasaron seis meses: convoca hoy.` };
    if (a === "estados") return { ok: true, nota: `${datos.gastos.length} gastos publicados con comprobante.` };
    if (a === "recibos") return { ok: true, nota: `${datos.pagos.length} pagos con recibo.` };
    if (a === "constancia" || a === "datos") return { ok: true, nota: "Lo hace la app." };
    return null;
  };
  const todas = ETAPAS.flatMap((e) => e.obligaciones);
  const estado = (o: (typeof todas)[number]) => (o.id === "a2" ? docs.every(Boolean) : auto(o.auto)?.ok ?? !!marcas[o.id]);
  const cumplidas = todas.filter(estado).length;
  const indice = Math.round((cumplidas / todas.length) * 100);
  const color = indice >= 90 ? "#16a34a" : indice >= 70 ? "#f59e0b" : "#ef4444";

  return (
    <>
      <Encabezado rol="Cumplimiento" emoji="🧭" />
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-5">
        <div className="grid gap-4 md:grid-cols-[1fr_260px]">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-mar">El condominio en regla, de la A a la Z 🧭</h1>
            <p className="mt-1 text-black/60">Todo lo que la Ley de Condominios de Quintana Roo le pide a un condominio, desde que nace ante notario y SEDETUS hasta que un vecino vende su departamento. Lo que la app puede revisar sola, lo revisa; lo demás se marca con un toque.</p>
            <p className="mt-2 text-sm font-semibold text-coral">{todas.length - cumplidas === 0 ? "🎉 Todo en regla." : `Faltan ${todas.length - cumplidas} cosas por poner en regla: están marcadas con ⛔.`}</p>
          </div>
          <Tarjeta className="!p-4 text-center">
            <Dona partes={[{ valor: indice, color }, { valor: 100 - indice, color: "#e5e7eb" }]} centro={<div><div className="text-4xl font-extrabold" style={{ color }}>{indice}%</div><div className="text-xs font-semibold text-black/50">en regla</div></div>} />
            <p className="mt-1 text-sm font-bold">{cumplidas} de {todas.length} obligaciones</p>
          </Tarjeta>
        </div>

        <Pasos titulo="Aquí revisas si el condominio está en regla" pasos={[["🧭", "Mira el porcentaje: 100 es todo en orden."], ["⛔", "Lo rojo es lo que falta. Márcalo cuando lo tengas."], ["⚖️", "Toca «Ver artículo» para leer qué dice la ley."]]} />
        {ETAPAS.map((e) => (
          <Tarjeta key={e.letra}>
            <h2 className="flex items-center gap-3 text-xl font-extrabold text-mar"><span className="grid h-10 w-10 place-items-center rounded-xl bg-mar text-white">{e.letra}</span>{e.emoji} {e.nombre}</h2>
            <ul className="mt-3 space-y-2">
              {e.obligaciones.map((o) => {
                const a = auto(o.auto); const ok = estado(o); const manual = !a && o.id !== "a2";
                return (
                  <li key={o.id} className={`rounded-2xl p-3 ${ok ? "bg-menta/50" : "bg-red-50"}`}>
                    <label className={`flex items-start gap-3 ${manual ? "cursor-pointer" : ""}`}>
                      {manual ? <input type="checkbox" checked={ok} onChange={(ev) => setMarcas({ ...marcas, [o.id]: ev.target.checked })} className="mt-0.5 h-6 w-6 shrink-0 accent-[#0b3b3c]" /> : <span className="text-xl leading-6">{ok ? "✅" : "⛔"}</span>}
                      <span className="flex-1">
                        <span className="block font-bold">{o.titulo} {a && <span className="ml-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-mar/60">automático</span>}</span>
                        <span className="block text-sm text-black/60">{a?.nota ?? o.detalle}</span>
                      </span>
                      <Fundamento clave={o.cita} corto="Ver artículo" />
                    </label>
                    {o.id === "a2" && (
                      <div className="mt-2 grid gap-1 pl-9 text-sm sm:grid-cols-2">
                        {DOCUMENTOS_SEDETUS.map((d, i) => (
                          <label key={d} className="flex cursor-pointer items-start gap-2"><input type="checkbox" checked={docs[i]} onChange={(ev) => setDocs(docs.map((x, j) => (j === i ? ev.target.checked : x)))} className="mt-0.5 h-4 w-4 accent-[#0b3b3c]" /><span>{["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][i]}. {d}</span></label>
                        ))}
                      </div>
                    )}
                    {o.auto === "asamblea" && (
                      <label className="mt-2 flex flex-wrap items-center gap-2 pl-9 text-sm font-semibold">Fecha de la última asamblea ordinaria:
                        <input type="date" value={ultima} max={hoy} onChange={(ev) => ev.target.value && setUltima(ev.target.value)} className="rounded-lg border-2 border-black/10 bg-white px-2 py-1" /></label>
                    )}
                  </li>
                );
              })}
            </ul>
          </Tarjeta>
        ))}
        <p className="rounded-2xl bg-sol/25 p-4 text-sm">
          <b>Alcance honesto:</b> este mapa cubre la Ley de Propiedad en Condominio de Inmuebles del Estado de Quintana Roo. Cada condominio debe sumar su propio Reglamento y las reglas municipales, fiscales y de protección civil que le apliquen; eso lo confirma su abogada o abogado.
        </p>
      </main>
      <Pie />
    </>
  );
}

"use client";
import { CITAS, FUENTE_LEY, FUENTE_DECRETO, NOMBRE_LEY } from "@/lib/ley";
import { Encabezado, Tarjeta, Pie } from "@/components/ui";

export default function Ley() {
  return (
    <>
      <Encabezado rol="La ley" emoji="⚖️" />
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-mar">La ley detrás de cada pantalla</h1>
        <p className="text-black/65">
          Todo lo que Cuota Clara calcula o afirma sale de aquí. Los textos están copiados tal cual de la {NOMBRE_LEY} (última reforma publicada el 12 de noviembre de 2021),
          descargada hoy del sitio del Congreso del Estado. <a className="font-bold text-mar underline" href={FUENTE_LEY} target="_blank" rel="noreferrer">Abrir la ley oficial ↗</a>
        </p>
        {CITAS.map((c) => (
          <Tarjeta key={c.clave}>
            {c.ley && <p className="text-xs font-bold uppercase tracking-wider text-mar/60">{c.ley}</p>}
            <h2 className="text-lg font-extrabold text-mar">{c.articulo}</h2>
            <p className="text-sm font-semibold text-coral">{c.paraQue}</p>
            <blockquote className="mt-3 rounded-2xl bg-arena p-4 text-[15px] leading-relaxed">«{c.texto}»</blockquote>
            {c.fuente && <a className="mt-3 inline-block text-sm font-bold text-mar underline" href={c.fuente} target="_blank" rel="noreferrer">Abrir esta ley oficial ↗</a>}
            {c.clave === "D240" && <a className="mt-3 inline-block text-sm font-bold text-mar underline" href={FUENTE_DECRETO} target="_blank" rel="noreferrer">Abrir el decreto oficial ↗</a>}
          </Tarjeta>
        ))}
      </main>
      <Pie />
    </>
  );
}

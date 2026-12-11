"use client";
import { useState } from "react";
import Link from "next/link";
import { CONDOMINIO } from "@/lib/datos";

// «Clara»: asistente de ayuda con respuestas fijas (sin IA, no se equivoca ni inventa)
// y botón para seguir la plática por WhatsApp con la administración.
const PREGUNTAS: { p: string; r: string; ir?: [string, string] }[] = [
  { p: "¿Cómo pago mi cuota?", r: "Entra a «Vecino» y toca el botón grande que dice Pagar. En un condominio real transfieres a la cuenta del condominio con tu referencia (por ejemplo CC-103) y tu pago aparece solo.", ir: ["/vecino", "Ir a pagar"] },
  { p: "¿En qué se gasta mi dinero?", r: "En «Vecino», toca «Mi dinero». Verás tu cuota repartida peso por peso y, si tocas cada renglón, el comprobante.", ir: ["/vecino#cuota", "Ver mi dinero"] },
  { p: "Me atrasé, ¿qué hago?", r: "No pasa nada: toca «Pagar poco a poco» y arma tu convenio en un minuto. El interés es simple; la ley no deja cobrar interés sobre interés.", ir: ["/vecino", "Armar mi convenio"] },
  { p: "Algo se descompuso", r: "En «Vecino», toca «Reportar», escribe qué pasó y listo. Tu reporte tiene reloj: lo normal se atiende en 72 horas y una emergencia en 2.", ir: ["/vecino#ayuda", "Reportar"] },
  { p: "Viene una visita", r: "En «Vecino», toca «Visitas», escribe su nombre y dale el código de seis números. La caseta lo valida al llegar.", ir: ["/vecino#ayuda", "Crear pase"] },
  { p: "¿Es seguro? ¿Quién ve mis datos?", r: "Tú ves solo tu cuenta. Los gastos del edificio los ven todos. Nadie puede cambiar un gasto sin que se note, porque el libro está sellado.", ir: ["/privacidad", "Ver privacidad"] },
];

export function Ayuda() {
  const [abierto, setAbierto] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const wa = `https://wa.me/?text=${encodeURIComponent(`Hola, administración de ${CONDOMINIO.nombre}. Tengo una duda: `)}`;
  return (
    <div className="no-imprimir fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      {abierto && (
        <div className="entra w-[min(92vw,360px)] overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-black/5">
          <div className="flex items-center gap-3 bg-mar p-4 text-white">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-sol text-xl">🙋‍♀️</span>
            <div className="flex-1"><b className="block leading-tight">Hola, soy Clara</b><span className="text-xs opacity-80">Te ayudo en un toque</span></div>
            <button onClick={() => setAbierto(false)} aria-label="Cerrar ayuda" className="rounded-full px-2 text-xl">×</button>
          </div>
          <div className="max-h-[55dvh] space-y-2 overflow-y-auto p-3">
            {sel === null ? PREGUNTAS.map((q, i) => (
              <button key={q.p} onClick={() => setSel(i)} className="block w-full rounded-2xl bg-arena px-4 py-3 text-left font-bold hover:bg-menta">{q.p}</button>
            )) : (
              <>
                <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-mar px-4 py-2 font-semibold text-white">{PREGUNTAS[sel].p}</p>
                <p className="max-w-[90%] rounded-2xl rounded-bl-sm bg-arena px-4 py-3 text-[15px] leading-relaxed">{PREGUNTAS[sel].r}</p>
                <div className="flex flex-wrap gap-2">
                  {PREGUNTAS[sel].ir && <Link href={PREGUNTAS[sel].ir![0]} onClick={() => setAbierto(false)} className="rounded-full bg-coral px-4 py-2 text-sm font-bold text-white">{PREGUNTAS[sel].ir![1]} →</Link>}
                  <button onClick={() => setSel(null)} className="rounded-full bg-black/5 px-4 py-2 text-sm font-bold">Otra pregunta</button>
                </div>
              </>
            )}
          </div>
          <a href={wa} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 bg-[#25D366] p-3 font-bold text-white">💬 Hablar por WhatsApp con la administración</a>
          <p className="px-3 py-2 text-center text-[11px] text-black/45">Respuestas fijas, sin IA. Nunca te pediré contraseñas ni datos de tu banco.</p>
        </div>
      )}
      <button onClick={() => { setAbierto(!abierto); setSel(null); }} aria-label="Abrir ayuda"
        className="grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-2xl text-white shadow-xl transition hover:scale-105 active:scale-95">{abierto ? "×" : "💬"}</button>
    </div>
  );
}

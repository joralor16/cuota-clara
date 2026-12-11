"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

/** Tira de ayuda: dice en tres pasos, con palabras de todos los días, qué se hace en esta pantalla. */
export function Pasos({ titulo, pasos, cerrada = false }: { titulo: string; pasos: [string, string][]; cerrada?: boolean }) {
  const [abierta, setAbierta] = useState(!cerrada);
  return (
    <section className="no-imprimir rounded-3xl border-2 border-dashed border-mar/20 bg-white/70 p-4">
      <button onClick={() => setAbierta(!abierta)} className="flex w-full items-center gap-2 text-left">
        <span className="text-2xl">👋</span>
        <b className="flex-1 text-lg text-mar">{titulo}</b>
        <span className="rounded-full bg-menta px-3 py-1 text-xs font-bold text-mar">{abierta ? "Ocultar ayuda" : "¿Qué hago aquí?"}</span>
      </button>
      {abierta && (
        <ol className="mt-3 grid gap-2 sm:grid-cols-3">
          {pasos.map(([e, t], i) => (
            <li key={i} className="flex items-start gap-3 rounded-2xl bg-arena p-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-mar text-base font-extrabold text-white">{i + 1}</span>
              <span className="text-[15px] leading-snug"><span className="mr-1 text-xl">{e}</span>{t}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/** Bienvenida de la portada: una sola pregunta con tres botones gigantes. */
export function Bienvenida() {
  const [ver, setVer] = useState(false);
  useEffect(() => { try { if (!localStorage.getItem("cuota-clara-bienvenida")) setVer(true); } catch {} }, []);
  const cerrar = () => { try { localStorage.setItem("cuota-clara-bienvenida", "1"); } catch {} setVer(false); };
  if (!ver) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-mar/60 p-4 backdrop-blur-sm" onClick={cerrar}>
      <div onClick={(e) => e.stopPropagation()} className="entra w-full max-w-md rounded-3xl bg-white p-6 text-center shadow-2xl">
        <div className="text-5xl">👋</div>
        <h2 className="mt-2 text-3xl font-extrabold text-mar">¡Hola! ¿Quién eres?</h2>
        <p className="mt-1 text-black/60">Toca uno y te llevo de la mano.</p>
        <div className="mt-4 space-y-2">
          {[["/vecino", "🏡", "Vivo en el condominio", "bg-coral text-white"], ["/admin", "📊", "Lo administro", "bg-mar text-white"], ["/abogado", "⚖️", "Soy abogada o abogado", "bg-sol text-tinta"]].map(([h, e, t, c]) => (
            <Link key={h} href={h} onClick={cerrar} className={`flex items-center gap-4 rounded-2xl p-4 text-left text-xl font-extrabold transition active:scale-[.98] ${c}`}>
              <span className="text-4xl">{e}</span>{t}<span className="ml-auto">→</span>
            </Link>
          ))}
        </div>
        <button onClick={cerrar} className="mt-4 text-sm font-bold text-black/50 underline">Solo quiero mirar</button>
      </div>
    </div>
  );
}

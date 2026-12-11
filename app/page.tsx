import Link from "next/link";
import { CONDOMINIO } from "@/lib/datos";

const PUERTAS = [
  { href: "/vecino", emoji: "🏡", titulo: "Soy vecino", texto: "Veo en qué se gastó cada peso, pago en un toque y gano medallas.", tono: "bg-coral text-white" },
  { href: "/admin", emoji: "📊", titulo: "Soy administración", texto: "Semáforo del condominio, gastos a la vista y avisos amables.", tono: "bg-mar text-white" },
  { href: "/abogado", emoji: "⚖️", titulo: "Soy abogada o abogado", texto: "Estado de cuenta listo para cobro, con los requisitos de ley revisados.", tono: "bg-sol text-tinta" },
];

export default function Inicio() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 py-8 sm:py-14">
      <div className="flex items-center gap-2 font-extrabold text-mar">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-mar text-xl text-white">◔</span>
        <span className="text-xl tracking-tight">Cuota Clara</span>
        <span className="ml-auto rounded-full bg-menta px-3 py-1 text-xs font-bold">{CONDOMINIO.ciudad}</span>
      </div>

      <div className="entra mt-10 max-w-3xl sm:mt-16">
        <p className="inline-block rounded-full bg-white px-3 py-1 text-sm font-bold text-coral shadow-sm">Condominios que se pagan con gusto</p>
        <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight text-mar sm:text-6xl">
          Cuando ves a dónde va tu cuota, <span className="text-coral">pagarla da gusto.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-black/65">
          Nadie paga contento lo que no entiende. Cuota Clara enseña cada peso con su comprobante, avisa con cariño,
          ayuda al que se atrasó a ponerse al día y deja al abogado el expediente de cobro listo, todo con la ley de Quintana Roo a la vista.
        </p>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {PUERTAS.map((p, i) => (
          <Link key={p.href} href={p.href} style={{ animationDelay: `${i * 90}ms` }}
            className={`entra group flex flex-col rounded-3xl p-6 shadow-lg transition hover:-translate-y-1 ${p.tono}`}>
            <span className="text-5xl">{p.emoji}</span>
            <span className="mt-6 text-2xl font-extrabold">{p.titulo}</span>
            <span className="mt-2 text-[15px] opacity-85">{p.texto}</span>
            <span className="mt-6 text-sm font-bold">Entrar <span className="inline-block transition group-hover:translate-x-1">→</span></span>
          </Link>
        ))}
      </div>

      <div className="mt-10 grid gap-3 text-sm sm:grid-cols-4">
        {[
          ["🔎", "Cada peso, con comprobante", "Art. 36, fracción X"],
          ["🧮", "Interés simple, nunca sobre interés", "Art. 43, primer párrafo"],
          ["🤝", "Convenio de pago en un minuto", "Art. 43, segundo párrafo"],
          ["📑", "Estado de cuenta para vía ejecutiva", "Art. 43, tercer párrafo"],
        ].map(([e, t, a]) => (
          <div key={t} className="rounded-2xl bg-white p-4">
            <div className="text-2xl">{e}</div>
            <div className="mt-2 font-bold">{t}</div>
            <div className="text-xs font-semibold text-mar/60">{a}</div>
          </div>
        ))}
      </div>
      <p className="mt-auto pt-10 text-center text-xs text-black/45">
        Demostración con datos inventados · <Link href="/ley" className="underline">Ver toda la ley que la respalda</Link> · Legal AI Hackathon by Lawgic, 11-dic-2026
      </p>
    </main>
  );
}

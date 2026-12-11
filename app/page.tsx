import Link from "next/link";
import { CONDOMINIO } from "@/lib/datos";
import { Logo } from "@/components/arte";
import { Bienvenida } from "@/components/guia";

const PUERTAS = [
  { href: "/vecino", emoji: "🏡", titulo: "Soy vecino", texto: "Veo en qué se gastó cada peso, pago en un toque y gano medallas.", tono: "bg-coral text-white" },
  { href: "/admin", emoji: "📊", titulo: "Soy administración", texto: "Semáforo del condominio, gastos a la vista y avisos amables.", tono: "bg-mar text-white" },
  { href: "/asamblea", emoji: "🗳️", titulo: "Asamblea blindada", texto: "Convocatoria, quórum, votación y acta revisados contra la ley, para que nadie la impugne.", tono: "bg-white text-mar" },
  { href: "/abogado", emoji: "⚖️", titulo: "Soy abogada o abogado", texto: "Estado de cuenta listo para cobro, con los requisitos de ley revisados.", tono: "bg-sol text-tinta" },
];

export default function Inicio() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 py-8 sm:py-14">
      <Bienvenida />
      <div className="flex items-center gap-2 font-extrabold text-mar">
        <Logo lado={42} />
        <span className="text-xl tracking-tight">Cuota Clara</span>
        <span className="ml-auto rounded-full bg-menta px-3 py-1 text-xs font-bold">{CONDOMINIO.ciudad}</span>
      </div>

      <div className="mt-8 grid items-center gap-8 sm:mt-12 lg:grid-cols-[1.15fr_1fr]">
        <div className="entra">
          <p className="inline-block rounded-full bg-white px-3 py-1 text-sm font-bold text-coral shadow-sm">Condominios que se pagan con gusto</p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight text-mar sm:text-6xl">
            Cuando ves a dónde va tu cuota, <span className="text-coral">pagarla da gusto.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-black/65">
            Nadie paga contento lo que no entiende. Cuota Clara enseña cada peso con su comprobante, avisa con cariño,
            ayuda al que se atrasó a ponerse al día, blinda las asambleas y deja al abogado el expediente de cobro listo, todo con la ley de Quintana Roo a la vista.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/vecino" className="rounded-2xl bg-coral px-6 py-3.5 text-lg font-bold text-white shadow-[0_10px_24px_-10px_#ff6b4a] transition hover:-translate-y-0.5">Probarla como vecino →</Link>
            <Link href="/ley" className="rounded-2xl bg-white px-6 py-3.5 text-lg font-bold text-mar shadow-sm transition hover:-translate-y-0.5">⚖️ Ver la ley</Link>
          </div>
        </div>
        <figure className="entra relative overflow-hidden rounded-[36px] shadow-[0_30px_50px_-20px_rgba(11,59,60,.55)]">
          <video autoPlay muted loop playsInline poster="/img/portada.jpg" width={1280} height={732} className="h-full w-full object-cover"
            aria-label="Edificio de condominio frente al mar con paredes de cristal: las monedas suben a la vista de todos">
            <source src="/img/portada.mp4" type="video/mp4" />
          </video>
          <span className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-white/95 px-4 py-2 text-sm font-extrabold text-mar shadow"><span className="grid h-5 w-5 place-items-center rounded-full bg-green-500 text-xs text-white">✓</span>Todo a la vista</span>
          <figcaption className="absolute bottom-3 right-4 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-semibold text-white">🤖 Video hecho con IA</figcaption>
        </figure>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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

      <div className="mt-10 grid gap-3 text-sm sm:grid-cols-5">
        {[
          ["🔎", "Cada peso, con comprobante", "Art. 36, fracción X"],
          ["🧮", "Interés simple, nunca sobre interés", "Art. 43, primer párrafo"],
          ["🤝", "Convenio de pago en un minuto", "Art. 43, segundo párrafo"],
          ["📑", "Estado de cuenta para vía ejecutiva", "Art. 43, tercer párrafo"],
          ["🗳️", "Quórum y voto sin errores", "Arts. 28, 29, 30 y 32"],
        ].map(([e, t, a]) => (
          <div key={t} className="rounded-2xl bg-white p-4">
            <div className="text-2xl">{e}</div>
            <div className="mt-2 font-bold">{t}</div>
            <div className="text-xs font-semibold text-mar/60">{a}</div>
          </div>
        ))}
      </div>
      <Link href="/cumplimiento" className="entra mt-4 flex flex-wrap items-center gap-3 rounded-3xl bg-mar p-5 text-white shadow-lg transition hover:-translate-y-0.5">
        <span className="text-4xl">🧭</span>
        <span className="flex-1"><span className="block text-xl font-extrabold">El condominio en regla, de la A a la Z</span><span className="block text-sm opacity-80">De la constancia de SEDETUS y el notario hasta la venta de un departamento: cada obligación de la ley, revisada.</span></span>
        <span className="font-bold">Ver mapa →</span>
      </Link>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {[["/operacion", "🛠️", "El edificio, funcionando", "Reportes con reloj, mantenimiento con calendario y pases de visita."], ["/informes", "📑", "Informes que se escriben solos", "Tablero con semáforo e informes al Comité y a los vecinos, sin maquillaje."]].map(([h, e, t1, t2]) => (
          <Link key={h} href={h} className="entra flex items-center gap-3 rounded-3xl bg-white p-5 shadow-sm transition hover:-translate-y-0.5">
            <span className="text-4xl">{e}</span><span className="flex-1"><span className="block text-lg font-extrabold text-mar">{t1}</span><span className="block text-sm text-black/60">{t2}</span></span><span className="font-bold text-mar">→</span>
          </Link>
        ))}
      </div>
      <p className="mt-auto pt-10 text-center text-xs text-black/45">
        Demostración con datos inventados · <Link href="/ley" className="underline">Ver toda la ley que la respalda</Link> · <Link href="/privacidad" className="underline">Aviso de privacidad</Link> · Legal AI Hackathon by Lawgic, 11-dic-2026
      </p>
    </main>
  );
}

"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { cita, FUENTE_LEY, FUENTE_DECRETO, NOMBRE_LEY } from "@/lib/ley";
import { CONDOMINIO } from "@/lib/datos";
import { useTienda } from "@/lib/store";
import { Logo } from "./arte";

export function Encabezado({ rol, emoji }: { rol: string; emoji: string }) {
  const { reiniciar } = useTienda();
  const ruta = usePathname();
  return (
    <header className="no-imprimir sticky top-0 z-30 border-b border-black/5 bg-arena/85 backdrop-blur">
      <div className="bg-mar px-4 py-1 text-center text-[11px] font-semibold text-white/90 sm:text-xs">🧪 Demostración con datos inventados · en un condominio real cada vecino entra con su cuenta y ve solo lo suyo · <Link href="/privacidad" className="underline">Privacidad</Link></div>
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-extrabold tracking-tight text-mar">
          <Logo lado={36} />
          <span className="hidden text-lg sm:inline">Cuota Clara</span>
        </Link>
        <span className="hidden rounded-full bg-menta px-3 py-1 text-xs font-bold text-mar xl:inline">
          {emoji} {rol} · {CONDOMINIO.nombre}
        </span>
        <nav className="ml-auto flex items-center gap-0 overflow-x-auto whitespace-nowrap text-[12.5px] font-semibold sm:text-sm">
          {[["/vecino", "🏡", "Vecino"], ["/admin", "📊", "Admin"], ["/operacion", "🛠️", "Edificio"], ["/asamblea", "🗳️", "Asamblea"], ["/informes", "📑", "Informes"], ["/cumplimiento", "🧭", "En regla"], ["/abogado", "⚖️", "Abogado"], ["/ley", "📖", "Ley"]].map(([h, e, n]) => (
            <Link key={h} href={h} aria-current={ruta === h ? "page" : undefined}
              className={`flex flex-col items-center rounded-2xl px-2 py-1 leading-tight transition sm:px-2.5 ${ruta === h ? "bg-mar text-white" : "hover:bg-white"}`}>
              <span className="text-lg">{e}</span><span className="text-[11px] sm:text-xs">{n}</span>
            </Link>
          ))}
          <button onClick={() => { if (confirm("¿Volver a los datos de ejemplo del inicio?")) reiniciar(); }}
            title="Reiniciar la demostración" className="rounded-full px-2 py-1.5 text-black/40 hover:bg-white hover:text-black">↺</button>
        </nav>
      </div>
    </header>
  );
}

export function Tarjeta({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  return <section id={id} className={`entra rounded-3xl bg-white p-5 shadow-[0_1px_0_rgba(0,0,0,.04),0_12px_32px_-18px_rgba(11,59,60,.35)] sm:p-6 ${className}`}>{children}</section>;
}

export function Boton({ children, onClick, tono = "mar", className = "", disabled, type = "button" }: {
  children: ReactNode; onClick?: () => void; tono?: "mar" | "coral" | "claro" | "sol"; className?: string; disabled?: boolean; type?: "button" | "submit";
}) {
  const tonos = {
    mar: "bg-mar text-white hover:bg-mar-2",
    coral: "bg-coral text-white hover:brightness-105 shadow-[0_10px_24px_-10px_#ff6b4a]",
    sol: "bg-sol text-tinta hover:brightness-105",
    claro: "bg-black/5 text-tinta hover:bg-black/10",
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`rounded-2xl px-5 py-3 text-base font-bold transition active:scale-[.98] disabled:opacity-40 ${tonos[tono]} ${className}`}>
      {children}
    </button>
  );
}

export function Modal({ abierto, cerrar, children, ancho = "max-w-lg" }: { abierto: boolean; cerrar: () => void; children: ReactNode; ancho?: string }) {
  useEffect(() => {
    if (!abierto) return;
    const f = (e: KeyboardEvent) => e.key === "Escape" && cerrar();
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [abierto, cerrar]);
  if (!abierto) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-mar/50 p-0 backdrop-blur-sm sm:place-items-center sm:p-4" onClick={cerrar}>
      <div onClick={(e) => e.stopPropagation()}
        className={`imprimible entra max-h-[92dvh] w-full ${ancho} overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-7`}>
        {children}
      </div>
    </div>
  );
}

/** Botoncito que enseña el artículo literal que respalda lo que se ve en pantalla. */
export function Fundamento({ clave, corto }: { clave: string; corto?: string }) {
  const [abierto, setAbierto] = useState(false);
  const c = cita(clave);
  return (
    <>
      <button onClick={() => setAbierto(true)}
        className="no-imprimir inline-flex items-center gap-1 rounded-full border border-mar/15 bg-menta/60 px-2.5 py-1 text-xs font-bold text-mar hover:bg-menta">
        ⚖️ {corto ?? c.articulo}
      </button>
      <Modal abierto={abierto} cerrar={() => setAbierto(false)}>
        <p className="text-xs font-bold uppercase tracking-wider text-mar/60">{clave === "D240" ? "Congreso de Quintana Roo" : c.ley ?? NOMBRE_LEY}</p>
        <h3 className="mt-1 text-xl font-extrabold text-mar">{c.articulo}</h3>
        <p className="mt-1 text-sm font-semibold text-coral">{c.paraQue}</p>
        <blockquote className="mt-4 rounded-2xl bg-arena p-4 text-[15px] leading-relaxed">«{c.texto}»</blockquote>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <a href={clave === "D240" ? FUENTE_DECRETO : c.fuente ?? FUENTE_LEY} target="_blank" rel="noreferrer" className="text-sm font-bold text-mar underline">Ver la fuente oficial ↗</a>
          <Boton tono="claro" onClick={() => setAbierto(false)} className="ml-auto">Entendido</Boton>
        </div>
      </Modal>
    </>
  );
}

export function Confeti({ activo }: { activo: number }) {
  const [piezas, setPiezas] = useState<{ id: number; left: number; color: string; dur: number; delay: number }[]>([]);
  useEffect(() => {
    if (!activo) return;
    const colores = ["#ff6b4a", "#ffc233", "#0ea5e9", "#22c55e", "#ec4899", "#0b3b3c"];
    setPiezas(Array.from({ length: 90 }, (_, i) => ({
      id: activo * 1000 + i, left: Math.random() * 100, color: colores[i % colores.length],
      dur: 2.2 + Math.random() * 2, delay: Math.random() * 0.6,
    })));
    const t = setTimeout(() => setPiezas([]), 5000);
    return () => clearTimeout(t);
  }, [activo]);
  return <>{piezas.map((p) => (
    <i key={p.id} className="confeti" style={{ left: `${p.left}vw`, background: p.color, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s` }} />
  ))}</>;
}

export function Dona({ partes, centro }: { partes: { valor: number; color: string }[]; centro: ReactNode }) {
  const total = partes.reduce((s, p) => s + p.valor, 0) || 1;
  const r = 54, c = 2 * Math.PI * r;
  let acumulado = 0;
  return (
    <div className="relative mx-auto h-44 w-44 shrink-0">
      <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
        {partes.map((p, i) => {
          const largo = (p.valor / total) * c;
          const el = <circle key={i} cx="70" cy="70" r={r} fill="none" stroke={p.color} strokeWidth="20"
            strokeDasharray={`${Math.max(largo - 2, 0)} ${c}`} strokeDashoffset={-acumulado} />;
          acumulado += largo;
          return el;
        })}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{centro}</div>
    </div>
  );
}

export function Pie() {
  return (
    <footer className="no-imprimir mx-auto max-w-6xl px-4 pb-10 pt-6 text-center text-xs text-black/45">
      Demostración con datos inventados. Cuota Clara da herramientas y cita la ley; no sustituye la asesoría de una abogada o abogado.
      <br /><Link href="/privacidad" className="font-bold underline">Aviso de privacidad</Link> · Hecha el 11 de diciembre de 2026 en el Legal AI Hackathon by Lawgic.
    </footer>
  );
}

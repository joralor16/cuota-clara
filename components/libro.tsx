"use client";
import { useEffect, useState } from "react";
import { Tarjeta, Boton } from "./ui";
import { useTienda, pesos, fechaBonita } from "@/lib/store";
import { sellar, verificar } from "@/lib/sello";

/** Libro de gastos sellado: demuestra que nadie puede cambiar un gasto sin que se note. */
export function LibroSellado() {
  const { datos } = useTienda();
  const gastos = [...datos.gastos].sort((a, b) => a.fecha.localeCompare(b.fecha)).slice(-6);
  const [huellas, setHuellas] = useState<string[]>([]);
  const [trampa, setTrampa] = useState(false);
  const [roto, setRoto] = useState<number | null>(null);
  const clave = gastos.map((g) => g.id + g.monto).join();
  useEffect(() => { setTrampa(false); setRoto(null); sellar(gastos).then(setHuellas); }, [clave]); // eslint-disable-line react-hooks/exhaustive-deps
  const vistos = trampa ? gastos.map((g, i) => (i === 2 ? { ...g, monto: g.monto + 5000 } : g)) : gastos;
  const revisar = async (lista = vistos) => setRoto(await verificar(lista, huellas));
  return (
    <Tarjeta>
      <h2 className="text-lg font-extrabold text-mar">🔏 Libro de gastos sellado</h2>
      <p className="text-sm text-black/55">Cada gasto lleva una huella digital encadenada con el anterior. Si alguien cambia un peso, la cadena se rompe y todos lo ven. Así se acaba el manejo a discreción.</p>
      <ul className="mt-3 space-y-1 text-sm">
        {vistos.map((g, i) => {
          const mal = roto !== null && roto >= 0 && i >= roto;
          return (
            <li key={g.id} className={`flex flex-wrap items-center gap-x-3 rounded-xl px-3 py-2 ${mal ? "bg-red-50" : "bg-arena"}`}>
              <span>{roto === null ? "🔗" : mal ? "⛔" : "✅"}</span>
              <span className="min-w-0 flex-1 basis-40 truncate"><b>{g.concepto}</b> <span className="text-black/45">· {fechaBonita(g.fecha)}</span></span>
              <b className={trampa && i === 2 ? "text-red-600" : ""}>{pesos(g.monto)}</b>
              <code className="text-[11px] text-black/45">{(huellas[i] ?? "········").slice(0, 12)}…</code>
            </li>
          );
        })}
      </ul>
      {roto !== null && <p className={`mt-3 rounded-xl p-3 font-bold ${roto < 0 ? "bg-menta text-mar" : "bg-red-50 text-red-700"}`}>{roto < 0 ? "✅ Libro íntegro: ningún gasto fue alterado." : `⛔ Alteración detectada en «${vistos[roto].concepto}»: su huella ya no coincide.`}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Boton onClick={() => revisar()}>Verificar integridad</Boton>
        <Boton tono="claro" onClick={() => { const n = !trampa; setTrampa(n); setRoto(null); }}>{trampa ? "Deshacer la alteración" : "🧪 Simular que alguien altera un gasto"}</Boton>
      </div>
      <p className="mt-2 text-xs text-black/45">Huellas SHA-256 calculadas en tu navegador. La simulación no cambia los datos guardados.</p>
    </Tarjeta>
  );
}

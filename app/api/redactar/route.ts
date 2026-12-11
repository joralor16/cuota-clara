import { NextResponse } from "next/server";
import { plantilla, type PeticionTexto } from "@/lib/textos";

// La IA solo redacta textos amables. Nunca calcula adeudos ni decide nada legal:
// los números llegan ya calculados por el motor determinista. Si no hay llave o
// el modelo falla, se responde con la plantilla fija (plan B) y la app sigue igual.
const MODELOS = (process.env.OPENROUTER_MODELS ?? "meta/muse-ember-1.1:free").split(",");

export async function POST(req: Request) {
  let p: PeticionTexto;
  try { p = await req.json(); } catch { return NextResponse.json({ error: "petición inválida" }, { status: 400 }); }
  if (p?.tipo !== "recordatorio" && p?.tipo !== "explicar") return NextResponse.json({ error: "tipo inválido" }, { status: 400 });
  const respaldo = plantilla(p);
  const llave = process.env.OPENROUTER_API_KEY;
  if (!llave) return NextResponse.json({ texto: respaldo, conIA: false });

  const encargo = p.tipo === "recordatorio"
    ? `Escribe un mensaje de WhatsApp corto (máximo 90 palabras), cálido y respetuoso, de la administración del condominio ${p.condominio} para ${p.nombre} (${p.depa}), que tiene ${p.meses} cuota(s) pendiente(s) por ${p.total}. Sin amenazas ni regaños. Invítale a pagar en la app o a armar un convenio en parcialidades. No inventes cifras, fechas ni artículos de ley. Usa uno o dos emojis.`
    : `Explica a ${p.nombre} su estado de cuenta como a un niño de 10 años, en máximo 80 palabras: total ${p.total}; cuotas pendientes ${p.meses} por ${p.capital}; intereses ${p.intereses}. Di que el interés no se cobra sobre interés y que cada pago cubre primero intereses y luego la cuota más antigua. No inventes cifras ni artículos.`;

  for (const modelo of MODELOS) {
    try {
      const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: { authorization: `Bearer ${llave}`, "content-type": "application/json" },
        body: JSON.stringify({ model: modelo.trim(), max_tokens: 300, temperature: 0.6,
          messages: [{ role: "system", content: "Eres la voz amable de la administración de un condominio en Cancún. Escribes en español de México, claro y breve." }, { role: "user", content: encargo }] }),
        signal: AbortSignal.timeout(7000),
      });
      if (!r.ok) continue;
      const j = await r.json();
      const texto = j?.choices?.[0]?.message?.content;
      if (typeof texto === "string" && texto.trim().length > 20) return NextResponse.json({ texto: texto.trim(), conIA: true, modelo });
    } catch {}
  }
  return NextResponse.json({ texto: respaldo, conIA: false });
}

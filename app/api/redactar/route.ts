import { NextResponse } from "next/server";
import { plantilla, type PeticionTexto } from "@/lib/textos";

// La IA solo redacta textos amables. Nunca calcula adeudos ni decide nada legal:
// los números llegan ya calculados por el motor determinista. Si no hay llave o
// el modelo falla, se responde con la plantilla fija (plan B) y la app sigue igual.
const MODELOS = (process.env.OPENROUTER_MODELS ?? "meta/muse-ember-1.1:free").split(",");

// Defensa de la ruta: tamaño máximo, campos con forma estricta y límite de uso por visitante.
// Nada de lo que llega se usa como instrucción: los campos solo admiten nombres cortos, cifras y números.
const TEXTO = /^[\p{L}\p{N} .,'()·-]{1,60}$/u;
const DINERO = /^\$?[\d,]{1,12}(\.\d{1,2})?$/;
const usos = new Map<string, { n: number; desde: number }>();
function limitado(ip: string) {
  const ahora = Date.now();
  const u = usos.get(ip);
  if (!u || ahora - u.desde > 60_000) { usos.set(ip, { n: 1, desde: ahora }); if (usos.size > 5000) usos.clear(); return false; }
  u.n++;
  return u.n > 12; // 12 por minuto por visitante (mejor esfuerzo en servidor sin estado)
}
function limpiar(c: unknown): PeticionTexto | null {
  const p = c as Record<string, unknown>;
  if (!p || typeof p !== "object") return null;
  const t = (k: string) => (typeof p[k] === "string" && TEXTO.test(p[k] as string) ? (p[k] as string) : null);
  const d = (k: string) => (typeof p[k] === "string" && DINERO.test(p[k] as string) ? (p[k] as string) : null);
  const meses = Number.isInteger(p.meses) && (p.meses as number) >= 0 && (p.meses as number) <= 600 ? (p.meses as number) : null;
  if (p.tipo === "recordatorio") {
    const [nombre, depa, total, condominio] = [t("nombre"), t("depa"), d("total"), t("condominio")];
    return nombre && depa && total && condominio && meses !== null ? { tipo: "recordatorio", nombre, depa, total, condominio, meses } : null;
  }
  if (p.tipo === "explicar") {
    const [nombre, total, capital, intereses] = [t("nombre"), d("total"), d("capital"), d("intereses")];
    return nombre && total && capital && intereses && meses !== null ? { tipo: "explicar", nombre, total, capital, intereses, meses, alCorriente: p.alCorriente === true } : null;
  }
  return null;
}

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  if (limitado(ip)) return NextResponse.json({ error: "demasiadas peticiones; intenta en un minuto" }, { status: 429 });
  const crudo = await req.text().catch(() => "");
  if (!crudo || crudo.length > 2000) return NextResponse.json({ error: "petición inválida" }, { status: 400 });
  let p: PeticionTexto | null = null;
  try { p = limpiar(JSON.parse(crudo)); } catch {}
  if (!p) return NextResponse.json({ error: "petición inválida" }, { status: 400 });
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

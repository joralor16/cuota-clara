// Plan B sin IA: plantillas fijas. La app funciona completa aunque la IA no responda.
export type PeticionTexto =
  | { tipo: "recordatorio"; nombre: string; depa: string; meses: number; total: string; condominio: string }
  | { tipo: "explicar"; nombre: string; total: string; capital: string; intereses: string; meses: number; alCorriente: boolean };

export function plantilla(p: PeticionTexto): string {
  if (p.tipo === "recordatorio") {
    return `Hola, ${p.nombre} 👋 Te escribe la administración de ${p.condominio}.\n\nQueremos ayudarte a ponerte al corriente sin presiones. Hoy tu ${p.depa} tiene ${p.meses} ${p.meses === 1 ? "cuota pendiente" : "cuotas pendientes"} por ${p.total}.\n\nPuedes pagar en un toque desde la app o, si lo prefieres, armar ahí mismo tu convenio en parcialidades. Tu cuota mantiene la alberca, la vigilancia y el valor de tu departamento.\n\nGracias por ser parte de esta comunidad 🌴`;
  }
  if (p.alCorriente) return `${p.nombre}, estás al corriente: no debes nada. 🎉 Tu cuota ya se usó en vigilancia, limpieza, alberca y demás; abajo puedes ver cada peso con su comprobante.`;
  return `${p.nombre}, te lo explico fácil: debes ${p.total} en total. De eso, ${p.capital} son ${p.meses} ${p.meses === 1 ? "cuota" : "cuotas"} que faltan y ${p.intereses} son intereses por el retraso (la ley no deja cobrar interés sobre interés). Si pagas una parte, primero cubre los intereses y luego la cuota más vieja. Puedes pagar todo hoy o repartirlo en pagos chiquitos con un convenio.`;
}

export async function redactar(p: PeticionTexto): Promise<{ texto: string; conIA: boolean }> {
  try {
    const control = new AbortController();
    const reloj = setTimeout(() => control.abort(), 9000);
    const r = await fetch("/api/redactar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(p), signal: control.signal });
    clearTimeout(reloj);
    if (!r.ok) throw new Error("sin respuesta");
    const j = await r.json();
    if (typeof j.texto === "string" && j.texto.trim().length > 20) return { texto: j.texto.trim(), conIA: !!j.conIA };
  } catch {}
  return { texto: plantilla(p), conIA: false };
}

// Libro sellado: cada gasto lleva una huella SHA-256 calculada con la huella del gasto anterior.
// Si alguien cambia un monto o borra un renglón, todas las huellas siguientes dejan de coincidir.
import type { Gasto } from "./motor";

async function sha256(texto: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const esencia = (g: Gasto) => [g.folio, g.fecha, g.categoria, g.concepto, g.monto.toFixed(2), g.proveedor].join("|");

export async function sellar(gastos: Gasto[]): Promise<string[]> {
  const huellas: string[] = [];
  let anterior = "CUOTA-CLARA-GENESIS";
  for (const g of gastos) {
    anterior = await sha256(`${anterior}|${esencia(g)}`);
    huellas.push(anterior);
  }
  return huellas;
}

/** Devuelve el índice del primer renglón cuya huella ya no coincide, o -1 si el libro está íntegro. */
export async function verificar(gastos: Gasto[], huellasGuardadas: string[]): Promise<number> {
  const ahora = await sellar(gastos);
  for (let i = 0; i < gastos.length; i++) if (ahora[i] !== huellasGuardadas[i]) return i;
  return -1;
}

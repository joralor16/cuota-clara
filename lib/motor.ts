// Motor de cálculo de Cuota Clara.
// Reglas tomadas de la Ley de Propiedad en Condominio de Inmuebles del Estado de
// Quintana Roo (texto vigente, última reforma POE 12-11-2021):
//  · Art. 43, párr. 1: las cuotas no pagadas causan intereses al tipo que fije el
//    Reglamento o la Asamblea y NO son capitalizables (interés simple).
//  · Art. 43, párr. 2: los pagos se aplican en forma cronológica y en este orden:
//    multas, intereses, sanciones, gastos de abogados, cuotas ordinarias,
//    cuotas extraordinarias y fondo de reserva.
//  · Art. 43, párr. 3: la acción ejecutiva solo procede con tres cuotas ordinarias
//    o una extraordinaria pendientes de pago.
// Todo es determinista y sin IA: el mismo dato da siempre el mismo resultado.

export type TipoCargo = "ordinaria" | "extraordinaria" | "reserva";

export type Cargo = {
  id: string;
  unidadId: string;
  tipo: TipoCargo;
  periodo: string; // "2026-08"
  concepto: string;
  monto: number;
  vence: string; // "2026-08-05"
};

export type Pago = {
  id: string;
  unidadId: string;
  fecha: string; // "2026-08-03"
  monto: number;
  medio: string;
};

export type LineaCuenta = {
  cargo: Cargo;
  pagadoCapital: number;
  saldo: number;
  diasMora: number;
  interesGenerado: number;
  interesPagado: number;
  interesPendiente: number;
  liquidadoEl?: string;
};

export type AplicacionPago = {
  pago: Pago;
  aIntereses: number;
  aCapital: { cargoId: string; concepto: string; monto: number }[];
  sobrante: number;
};

export type EstadoCuenta = {
  unidadId: string;
  alDia: string;
  lineas: LineaCuenta[];
  aplicaciones: AplicacionPago[];
  capitalPendiente: number;
  interesPendiente: number;
  total: number;
  /** Solo lo ya vencido a la fecha de corte (lo exigible). */
  capitalVencido: number;
  totalVencido: number;
  saldoAFavor: number;
  ordinariasPendientes: number;
  extraordinariasPendientes: number;
  procedeEjecutiva: boolean;
  /** Sin nada vencido (puede tener la cuota del mes aún en plazo). */
  alCorriente: boolean;
  /** No debe absolutamente nada, ni la cuota en plazo. */
  sinPendientes: boolean;
};

const ORDEN_TIPO: Record<TipoCargo, number> = { ordinaria: 0, extraordinaria: 1, reserva: 2 };

export const centavos = (n: number) => Math.round(n * 100) / 100;

export function diasEntre(desde: string, hasta: string): number {
  const a = Date.UTC(+desde.slice(0, 4), +desde.slice(5, 7) - 1, +desde.slice(8, 10));
  const b = Date.UTC(+hasta.slice(0, 4), +hasta.slice(5, 7) - 1, +hasta.slice(8, 10));
  return Math.round((b - a) / 86400000);
}

/**
 * Arma el estado de cuenta de una unidad.
 * tasaMensual: interés moratorio mensual del Reglamento (0.03 = 3 %). Interés simple,
 * calculado por día (tasa/30) sobre el saldo de cada cuota; nunca sobre intereses.
 */
export function estadoDeCuenta(
  unidadId: string,
  cargos: Cargo[],
  pagos: Pago[],
  hoy: string,
  tasaMensual: number,
): EstadoCuenta {
  const mios = cargos
    .filter((c) => c.unidadId === unidadId && c.periodo <= hoy.slice(0, 7))
    .sort((a, b) => a.vence.localeCompare(b.vence) || ORDEN_TIPO[a.tipo] - ORDEN_TIPO[b.tipo]);
  const lineas: (LineaCuenta & { corte: string })[] = mios.map((cargo) => ({
    cargo,
    pagadoCapital: 0,
    saldo: cargo.monto,
    diasMora: 0,
    interesGenerado: 0,
    interesPagado: 0,
    interesPendiente: 0,
    corte: cargo.vence,
  }));

  // Devenga interés simple de cada cuota abierta hasta la fecha indicada.
  const devengar = (fecha: string) => {
    for (const l of lineas) {
      if (l.saldo <= 0) continue;
      const dias = diasEntre(l.corte, fecha);
      if (dias > 0) {
        l.interesGenerado += (l.saldo * tasaMensual * dias) / 30;
        l.diasMora += dias;
        l.corte = fecha;
      }
    }
  };

  const misPagos = pagos
    .filter((p) => p.unidadId === unidadId && p.fecha <= hoy)
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
  const aplicaciones: AplicacionPago[] = [];
  let saldoAFavor = 0;

  for (const pago of misPagos) {
    devengar(pago.fecha);
    let resto = pago.monto;
    const ap: AplicacionPago = { pago, aIntereses: 0, aCapital: [], sobrante: 0 };

    // 1º intereses (de la cuota más antigua a la más nueva).
    for (const l of lineas) {
      if (resto <= 0) break;
      const debe = centavos(l.interesGenerado - l.interesPagado);
      if (debe <= 0) continue;
      const abono = Math.min(debe, resto);
      l.interesPagado += abono;
      ap.aIntereses = centavos(ap.aIntereses + abono);
      resto = centavos(resto - abono);
    }
    // 2º capital: ordinarias, luego extraordinarias, luego reserva; cada grupo por antigüedad.
    const porOrden = [...lineas].sort(
      (a, b) => ORDEN_TIPO[a.cargo.tipo] - ORDEN_TIPO[b.cargo.tipo] || a.cargo.vence.localeCompare(b.cargo.vence),
    );
    // Primero lo ya emitido a la fecha del pago; si sobra, se abona por adelantado a lo siguiente.
    const mesPago = pago.fecha.slice(0, 7);
    const enTurno = [...porOrden.filter((l) => l.cargo.periodo <= mesPago), ...porOrden.filter((l) => l.cargo.periodo > mesPago)];
    for (const l of enTurno) {
      if (resto <= 0) break;
      if (l.saldo <= 0) continue;
      const abono = Math.min(l.saldo, resto);
      l.saldo = centavos(l.saldo - abono);
      l.pagadoCapital = centavos(l.pagadoCapital + abono);
      if (l.saldo <= 0) l.liquidadoEl = pago.fecha;
      ap.aCapital.push({ cargoId: l.cargo.id, concepto: l.cargo.concepto, monto: abono });
      resto = centavos(resto - abono);
    }
    ap.sobrante = resto;
    saldoAFavor = centavos(saldoAFavor + resto);
    aplicaciones.push(ap);
  }
  devengar(hoy);

  for (const l of lineas) {
    l.interesGenerado = centavos(l.interesGenerado);
    l.interesPagado = centavos(l.interesPagado);
    l.interesPendiente = centavos(l.interesGenerado - l.interesPagado);
  }
  const capitalPendiente = centavos(lineas.reduce((s, l) => s + l.saldo, 0));
  const interesPendiente = centavos(lineas.reduce((s, l) => s + l.interesPendiente, 0));
  const vencidas = lineas.filter((l) => l.saldo > 0 && l.cargo.vence < hoy);
  const ordinariasPendientes = vencidas.filter((l) => l.cargo.tipo === "ordinaria").length;
  const extraordinariasPendientes = vencidas.filter((l) => l.cargo.tipo === "extraordinaria").length;

  return {
    unidadId,
    alDia: hoy,
    lineas: lineas.map(({ corte: _corte, ...l }) => l),
    aplicaciones,
    capitalPendiente,
    interesPendiente,
    total: centavos(capitalPendiente + interesPendiente),
    capitalVencido: centavos(vencidas.reduce((s, l) => s + l.saldo, 0)),
    totalVencido: centavos(vencidas.reduce((s, l) => s + l.saldo, 0) + interesPendiente),
    saldoAFavor,
    ordinariasPendientes,
    extraordinariasPendientes,
    procedeEjecutiva: ordinariasPendientes >= 3 || extraordinariasPendientes >= 1,
    alCorriente: vencidas.length === 0 && interesPendiente <= 0.005,
    sinPendientes: capitalPendiente + interesPendiente <= 0.005,
  };
}

export type Parcialidad = { n: number; fecha: string; monto: number; pagada: boolean };

/** Reparte un adeudo en parcialidades mensuales iguales; el último pago absorbe los centavos. */
export function planDePagos(total: number, numero: number, primerPago: string): Parcialidad[] {
  const base = Math.floor((total / numero) * 100) / 100;
  const plan: Parcialidad[] = [];
  let y = +primerPago.slice(0, 4);
  let m = +primerPago.slice(5, 7);
  const d = primerPago.slice(8, 10);
  for (let i = 1; i <= numero; i++) {
    const monto = i === numero ? centavos(total - base * (numero - 1)) : base;
    plan.push({ n: i, fecha: `${y}-${String(m).padStart(2, "0")}-${d}`, monto, pagada: false });
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return plan;
}

export type Gasto = {
  id: string;
  fecha: string;
  categoria: string;
  concepto: string;
  monto: number;
  proveedor: string;
  folio: string;
};

/** «¿A dónde fue mi cuota?»: reparte la cuota de un vecino en proporción a lo que gastó el condominio ese mes. */
export function repartirCuota(cuota: number, gastosDelMes: Gasto[]) {
  const total = gastosDelMes.reduce((s, g) => s + g.monto, 0);
  if (total <= 0) return [];
  const porCat = new Map<string, number>();
  for (const g of gastosDelMes) porCat.set(g.categoria, (porCat.get(g.categoria) ?? 0) + g.monto);
  const filas = [...porCat.entries()]
    .map(([categoria, monto]) => ({
      categoria,
      gastoCondominio: centavos(monto),
      porcentaje: monto / total,
      tuParte: centavos((cuota * monto) / total),
    }))
    .sort((a, b) => b.tuParte - a.tuParte);
  // Ajuste de centavos para que la suma sea exactamente la cuota.
  const dif = centavos(cuota - filas.reduce((s, f) => s + f.tuParte, 0));
  if (filas.length) filas[0].tuParte = centavos(filas[0].tuParte + dif);
  return filas;
}

/** Meses seguidos al corriente (pagó a tiempo o antes de vencer), contando hacia atrás. */
export function rachaPuntual(unidadId: string, cargos: Cargo[], pagos: Pago[], hoy: string, tasa: number): number {
  const e = estadoDeCuenta(unidadId, cargos, pagos, hoy, tasa);
  const ord = e.lineas.filter((l) => l.cargo.tipo === "ordinaria").sort((a, b) => b.cargo.vence.localeCompare(a.cargo.vence));
  let racha = 0;
  for (const l of ord) {
    if (l.saldo > 0) {
      if (l.cargo.vence >= hoy) continue; // aún no vence: no rompe la racha
      break;
    }
    if (l.liquidadoEl && l.liquidadoEl <= l.cargo.vence) racha++;
    else break;
  }
  return racha;
}

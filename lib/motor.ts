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
  /** Candados contra la discrecionalidad. */
  cotizaciones?: number;
  sinConflicto?: boolean;
  formaPago?: string;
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

// ───────────── Asambleas (arts. 28, 29, 30 y 32 de la misma Ley) ─────────────

export type Asistente = { unidadId: string; indiviso: number; presente: boolean; votoSuspendido: boolean };

/**
 * Quórum de instalación (art. 29): 75 % del proindiviso en primera convocatoria,
 * 51 % en segunda; en tercera o ulterior, con quienes asistan.
 * El indiviso de quien tiene el voto suspendido por adeudo no se considera para la
 * instalación (art. 32, segundo párrafo). Cálculo conservador: el porcentaje se mide
 * contra el 100 % del proindiviso del condominio.
 */
export function quorum(asistentes: Asistente[], convocatoria: 1 | 2 | 3) {
  const presenteValido = centavos(asistentes.filter((a) => a.presente && !a.votoSuspendido).reduce((s, a) => s + a.indiviso, 0));
  const suspendidoPresente = centavos(asistentes.filter((a) => a.presente && a.votoSuspendido).reduce((s, a) => s + a.indiviso, 0));
  const requerido = convocatoria === 1 ? 75 : convocatoria === 2 ? 51 : 0;
  const instalada = convocatoria === 3 ? presenteValido > 0 : presenteValido >= requerido;
  return { presenteValido, suspendidoPresente, requerido, instalada, falta: Math.max(0, centavos(requerido - presenteValido)) };
}

export type Voto = "favor" | "contra" | "abstencion";

/**
 * Resultado de un punto (art. 28): el voto vale el indiviso (fr. VI); en elección o remoción
 * de administrador o comités, un voto por unidad habitacional (fr. VI, 2º párr.).
 * Se aprueba por mayoría simple de votos de los presentes (fr. VIII).
 */
export function resultadoVotacion(asistentes: Asistente[], votos: Record<string, Voto | undefined>, porUnidad: boolean) {
  const validos = asistentes.filter((a) => a.presente && !a.votoSuspendido);
  const peso = (a: Asistente) => (porUnidad ? 1 : a.indiviso);
  const suma = (v: Voto) => centavos(validos.filter((a) => votos[a.unidadId] === v).reduce((s, a) => s + peso(a), 0));
  const favor = suma("favor"), contra = suma("contra"), abstencion = suma("abstencion");
  const presentes = centavos(validos.reduce((s, a) => s + peso(a), 0));
  const sinVotar = centavos(presentes - favor - contra - abstencion);
  return { favor, contra, abstencion, sinVotar, presentes, aprobado: presentes > 0 && favor > presentes / 2, completa: sinVotar <= 0.001 };
}

/** Revisa una convocatoria contra el art. 30, fracciones I y II, y el art. 28 (tipo de reunión). */
export function revisarConvocatoria(c: {
  tipo: "ordinaria" | "extraordinaria"; modalidad: string; lugar: string; fecha: string; hora: string;
  ordenDelDia: string[]; convoca: string; hoy: string; plazoReglamento?: number; urgente?: boolean;
}) {
  const plazo = c.plazoReglamento ?? 15;
  const dias = c.fecha ? diasEntre(c.hoy, c.fecha) : -1;
  const tocaEstatutos = c.ordenDelDia.some((p) => /reglamento|escritura constitutiva/i.test(p) && /modific|reform|aprob|cambi/i.test(p));
  return [
    { ok: !!c.tipo, regla: "Indica el tipo de reunión", fundamento: "30-I" },
    { ok: !!c.modalidad, regla: "Indica la modalidad (presencial, a distancia o mixta)", fundamento: "30-I" },
    { ok: c.lugar.trim().length > 3, regla: "Indica el lugar, dentro del condominio o del municipio", fundamento: "30-I" },
    { ok: !!c.fecha && !!c.hora, regla: "Indica fecha y hora", fundamento: "30-I" },
    { ok: c.ordenDelDia.filter((p) => p.trim()).length > 0, regla: "Incluye el orden del día", fundamento: "30-I" },
    { ok: c.convoca.trim().length > 2, regla: "Dice quién convoca", fundamento: "30-I" },
    { ok: c.urgente || dias >= plazo, regla: c.urgente ? "Caso de suma urgencia: anticipación que las circunstancias exijan" : `Hay al menos ${plazo} días naturales entre hoy y la reunión (${dias >= 0 ? `hay ${dias}` : "falta la fecha"})`, fundamento: "30-II" },
    { ok: !tocaEstatutos || c.tipo === "extraordinaria", regla: "Si se modifica la escritura o el reglamento, la reunión es extraordinaria", fundamento: "28-2" },
  ];
}

// ───────────── Operación, informes y candados ─────────────

export type Prioridad = "emergencia" | "urgente" | "normal";
/** Horas máximas para resolver un reporte según su prioridad (compromiso de servicio). */
export const HORAS_SLA: Record<Prioridad, number> = { emergencia: 2, urgente: 24, normal: 72 };

export function estadoSLA(creado: string, prioridad: Prioridad, ahora: string, resuelto?: string) {
  const horas = (a: string, b: string) => (new Date(b).getTime() - new Date(a).getTime()) / 3600000;
  const limite = HORAS_SLA[prioridad];
  const usadas = horas(creado, resuelto ?? ahora);
  return { limite, usadas: Math.max(0, Math.round(usadas * 10) / 10), aTiempo: usadas <= limite, restantes: Math.round((limite - usadas) * 10) / 10 };
}

/** Cartera por antigüedad: cuánto se debe vigente y con 1-30, 31-60, 61-90 y más de 90 días de vencido. */
export function carteraPorAntiguedad(cuentas: EstadoCuenta[]) {
  const c = { vigente: 0, d30: 0, d60: 0, d90: 0, mas90: 0 };
  for (const e of cuentas) for (const l of e.lineas) {
    if (l.saldo <= 0) continue;
    const dias = diasEntre(l.cargo.vence, e.alDia);
    if (dias <= 0) c.vigente += l.saldo; else if (dias <= 30) c.d30 += l.saldo; else if (dias <= 60) c.d60 += l.saldo; else if (dias <= 90) c.d90 += l.saldo; else c.mas90 += l.saldo;
  }
  return { vigente: centavos(c.vigente), d30: centavos(c.d30), d60: centavos(c.d60), d90: centavos(c.d90), mas90: centavos(c.mas90) };
}

export type Luz = "verde" | "amarillo" | "rojo";
/** Semáforo de una métrica. Si mayorEsMejor: verde >= verde, rojo < rojo. Si no: verde <= verde, rojo > rojo. */
export function semaforo(valor: number, verde: number, rojo: number, mayorEsMejor = true): Luz {
  if (mayorEsMejor) return valor >= verde ? "verde" : valor < rojo ? "rojo" : "amarillo";
  return valor <= verde ? "verde" : valor > rojo ? "rojo" : "amarillo";
}

/** Candados de un gasto: nada en efectivo; arriba del umbral, tres cotizaciones y declaración de no conflicto de interés. */
export function revisarGasto(g: { monto: number; formaPago: string; cotizaciones: number; sinConflicto: boolean }, umbral: number) {
  const grande = g.monto >= umbral;
  return [
    { ok: g.formaPago !== "Efectivo", regla: "Se paga por transferencia o cheque, nunca en efectivo" },
    { ok: !grande || g.cotizaciones >= 3, regla: grande ? `Gasto mayor: tres cotizaciones comparadas (llevas ${g.cotizaciones})` : "Gasto menor: no requiere tres cotizaciones" },
    { ok: !grande || g.sinConflicto, regla: grande ? "Declaración: el proveedor no tiene relación con la administración ni el comité" : "Gasto menor: sin declaración adicional" },
  ];
}

/** Días que faltan (negativo = atrasado) para el siguiente servicio de un equipo. */
export function proximoServicio(ultimo: string, cadaDias: number, hoy: string) {
  const faltan = cadaDias - diasEntre(ultimo, hoy);
  return { faltan, alDia: faltan >= 0 };
}

// ───────────── Conciliación, reservas y escalera de cobranza ─────────────

export type LineaBanco = { fecha: string; monto: number; referencia: string; unidadId?: string; problema?: string };

/**
 * Concilia líneas del estado de cuenta del banco. Cada unidad paga por transferencia a la cuenta
 * del condominio con su referencia propia (CC-101, CC-204…): la app nunca toca el dinero, solo lo reconoce.
 * Formato por línea: fecha, monto, referencia  (ej. "2026-12-11, 2700, CC-103").
 */
export function conciliar(texto: string, unidades: string[], yaRegistrados: Pago[]): LineaBanco[] {
  return texto.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const p = l.split(/[,;\t]/).map((x) => x.trim());
    const fecha = p[0] ?? "";
    const monto = Number((p[1] ?? "").replace(/[$\s]/g, ""));
    const referencia = (p[2] ?? "").toUpperCase();
    const linea: LineaBanco = { fecha, monto, referencia };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return { ...linea, problema: "Fecha ilegible (usa AAAA-MM-DD)" };
    if (!(monto > 0)) return { ...linea, problema: "Monto ilegible" };
    const m = referencia.match(/CC-?(\d{3})/);
    if (!m || !unidades.includes(m[1])) return { ...linea, problema: "Referencia sin unidad: revisar a mano" };
    if (yaRegistrados.some((x) => x.unidadId === m[1] && x.fecha === fecha && x.monto === monto && x.medio.includes(referencia)))
      return { ...linea, unidadId: m[1], problema: "Ya estaba registrado (no se duplica)" };
    return { ...linea, unidadId: m[1] };
  });
}

export type Reserva = { id: string; unidadId: string; amenidad: string; fecha: string; turno: string };
/** Una amenidad no se puede reservar dos veces el mismo día y turno, ni en fecha pasada. */
export function puedeReservar(nueva: Omit<Reserva, "id">, existentes: Reserva[], hoy: string): { ok: boolean; motivo?: string } {
  if (nueva.fecha < hoy) return { ok: false, motivo: "Esa fecha ya pasó" };
  if (existentes.some((r) => r.amenidad === nueva.amenidad && r.fecha === nueva.fecha && r.turno === nueva.turno))
    return { ok: false, motivo: "Ese horario ya está apartado" };
  if (existentes.filter((r) => r.unidadId === nueva.unidadId && r.fecha >= hoy).length >= 2)
    return { ok: false, motivo: "Ya tienes dos reservas vigentes: deja lugar a tus vecinos" };
  return { ok: true };
}

/**
 * Escalera de cobranza: en qué peldaño va una unidad con adeudo.
 * 1 aviso amable → 2 convenio → 3 justicia alternativa (arts. 64 y 65) → 4 vía ejecutiva (art. 43).
 * No se sube de peldaño sin haber dejado constancia del anterior.
 */
export function peldanoCobranza(c: EstadoCuenta, avisos: number, tieneConvenio: boolean) {
  if (c.totalVencido <= 0) return { peldano: 0, nombre: "Al corriente", siguiente: "Nada que cobrar" };
  if (avisos === 0) return { peldano: 1, nombre: "Aviso amable", siguiente: "Mandar el primer aviso y dejarlo en la bitácora" };
  if (tieneConvenio) return { peldano: 2, nombre: "Convenio firmado", siguiente: "Vigilar que pague cada parcialidad" };
  if (!c.procedeEjecutiva) return { peldano: 2, nombre: "Convenio", siguiente: "Ofrecer convenio de pago; aún no procede la vía ejecutiva" };
  if (avisos < 2) return { peldano: 3, nombre: "Justicia alternativa", siguiente: "Segundo aviso e invitación al Centro de Justicia Alternativa" };
  return { peldano: 4, nombre: "Vía ejecutiva", siguiente: "Reunir firmas y acta certificada y presentar la demanda" };
}

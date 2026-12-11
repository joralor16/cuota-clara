// Datos INVENTADOS de demostración. Ninguna persona, condominio ni proveedor es real.
import type { Cargo, Pago, Gasto, Parcialidad, Prioridad, Reserva } from "./motor";

export type Unidad = { id: string; nombre: string; titular: string; indiviso: number; cuota: number };
export type Aviso = { id: string; fecha: string; emoji: string; titulo: string; texto: string; tipo: "logro" | "aviso" | "gracias" };
export type Convenio = {
  id: string; unidadId: string; fecha: string; adeudo: number; capital: number; intereses: number;
  parcialidades: Parcialidad[]; firmante: string;
};
export type Recordatorio = { id: string; unidadId: string; fecha: string; texto: string; conIA: boolean };
export type Ticket = { id: string; unidadId: string; creado: string; titulo: string; prioridad: Prioridad; estado: "abierto" | "en proceso" | "resuelto"; resuelto?: string };
export type Visita = { id: string; unidadId: string; nombre: string; fecha: string; codigo: string; entro: boolean };
export type Paquete = { id: string; unidadId: string; descripcion: string; fecha: string; entregado: boolean };
export type Datos = {
  version: number;
  unidades: Unidad[]; cargos: Cargo[]; pagos: Pago[]; gastos: Gasto[]; avisos: Aviso[];
  convenios: Convenio[]; recordatorios: Recordatorio[];
  tickets: Ticket[]; visitas: Visita[]; servicios: Record<string, string>;
  reservas: Reserva[]; paquetes: Paquete[];
  votos: Record<string, string>;
  firmas: Record<string, { administrador: boolean; presidente: boolean; acta: boolean }>;
};

export const CONDOMINIO = {
  nombre: "Residencial Ceiba Azul",
  ciudad: "Cancún, Quintana Roo",
  administrador: "Administración Ceiba Azul (demostración)",
  presidenteVigilancia: "Presidencia del Comité de Vigilancia (demostración)",
  tasaMensual: 0.03, // interés moratorio que fija el Reglamento (art. 43): 3 % mensual, simple
  diaVence: 15,
  saldoBanco: 412_350,
  fondoReserva: 268_900,
  umbralCotizaciones: 8_000, // arriba de este monto un gasto necesita tres cotizaciones (regla interna de demostración)
  presupuestoMes: 38_500,
};

export const CATEGORIAS: Record<string, { emoji: string; color: string }> = {
  "Seguridad": { emoji: "🛡️", color: "#0f766e" },
  "Limpieza y jardines": { emoji: "🌿", color: "#65a30d" },
  "Alberca": { emoji: "🏊", color: "#0ea5e9" },
  "Elevadores": { emoji: "🛗", color: "#6366f1" },
  "Luz y agua comunes": { emoji: "💡", color: "#f59e0b" },
  "Administración": { emoji: "📋", color: "#64748b" },
  "Fondo de reserva": { emoji: "🐷", color: "#ec4899" },
  "Mejoras": { emoji: "✨", color: "#f97316" },
};

export const OPCIONES_VOTO = [
  { id: "juegos", emoji: "🛝", texto: "Juegos nuevos para niñas y niños" },
  { id: "solar", emoji: "☀️", texto: "Paneles solares en áreas comunes" },
  { id: "gym", emoji: "🏋️", texto: "Renovar el gimnasio" },
];

const UNIDADES: Unidad[] = [
  ["101", "Mariana"], ["102", "Rodrigo"], ["103", "Sofía"], ["104", "Emilio"],
  ["201", "Valeria"], ["202", "Andrés"], ["203", "Camila"], ["204", "Héctor"],
  ["301", "Fernanda"], ["302", "Luis"], ["303", "Daniela"], ["401", "Tomás"],
].map(([n, titular], i) => {
  const grande = i % 4 === 3 || n === "301"; // 4 unidades de 10 % + 8 de 7.5 % = 100 % del proindiviso
  return { id: n, nombre: `Depa ${n}`, titular, indiviso: grande ? 10 : 7.5, cuota: grande ? 3600 : 2700 };
});

const MESES = ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11", "2026-12"];
export const NOMBRE_MES: Record<string, string> = {
  "01": "enero", "02": "febrero", "03": "marzo", "04": "abril", "05": "mayo", "06": "junio",
  "07": "julio", "08": "agosto", "09": "septiembre", "10": "octubre", "11": "noviembre", "12": "diciembre",
};
export const mesBonito = (p: string) => `${NOMBRE_MES[p.slice(5, 7)]} ${p.slice(0, 4)}`;

// Qué meses NO pagó cada unidad (historias de la demostración).
const SIN_PAGAR: Record<string, string[]> = {
  "103": ["2026-12"],                                              // solo le falta el mes en curso
  "204": ["2026-08", "2026-09", "2026-10", "2026-11", "2026-12"],  // moroso: ya procede el cobro
  "302": ["2026-11", "2026-12"],                                   // dos cuotas: todavía no procede
  "401": ["2026-09", "2026-10", "2026-11", "2026-12"],             // hizo un pago parcial
};

export function datosIniciales(): Datos {
  const cargos: Cargo[] = [];
  const pagos: Pago[] = [];
  let n = 0;
  for (const u of UNIDADES) {
    for (const m of MESES) {
      cargos.push({
        id: `C-${u.id}-${m}`, unidadId: u.id, tipo: "ordinaria", periodo: m,
        concepto: `Cuota de ${mesBonito(m)}`, monto: u.cuota, vence: `${m}-15`,
      });
      if (!(SIN_PAGAR[u.id] ?? []).includes(m)) {
        const dia = 1 + ((+u.id + +m.slice(5)) % 5);
        pagos.push({ id: `P-${++n}`, unidadId: u.id, fecha: `${m}-0${dia}`, monto: u.cuota, medio: "Transferencia" });
      }
    }
    // Cuota extraordinaria aprobada en asamblea (dato inventado): impermeabilización de azotea.
    const ext = Math.round(u.indiviso * 240);
    cargos.push({
      id: `X-${u.id}`, unidadId: u.id, tipo: "extraordinaria", periodo: "2026-10",
      concepto: "Cuota extraordinaria: impermeabilización de azotea", monto: ext, vence: "2026-10-20",
    });
    if (!["204", "401"].includes(u.id))
      pagos.push({ id: `P-${++n}`, unidadId: u.id, fecha: "2026-10-18", monto: ext, medio: "Transferencia" });
  }
  // El 401 abonó una parte: sirve para enseñar el orden legal de aplicación de pagos.
  pagos.push({ id: `P-${++n}`, unidadId: "401", fecha: "2026-11-20", monto: 4000, medio: "Depósito" });

  const base: [string, string, number, string][] = [
    ["Seguridad", "Vigilancia 24 horas", 11800, "Custodia Caribe (ficticio)"],
    ["Limpieza y jardines", "Limpieza diaria y jardinería", 6900, "Brisa Limpia (ficticio)"],
    ["Alberca", "Mantenimiento y químicos de la alberca", 3400, "Agua Turquesa (ficticio)"],
    ["Elevadores", "Póliza de mantenimiento de elevadores", 4200, "Sube Seguro (ficticio)"],
    ["Luz y agua comunes", "Luz y agua de áreas comunes", 4900, "Recibos de servicios"],
    ["Administración", "Honorarios de administración y contabilidad", 3600, "Administración"],
    ["Fondo de reserva", "Aportación al fondo de reserva", 2000, "Cuenta de reserva del condominio"],
  ];
  const gastos: Gasto[] = [];
  MESES.forEach((m, mi) => {
    base.forEach(([categoria, concepto, monto, proveedor], i) => {
      const variacion = ((mi * 7 + i * 13) % 9) * 35;
      gastos.push({
        id: `G-${m}-${i}`, fecha: `${m}-${String(2 + i).padStart(2, "0")}`, categoria, concepto,
        monto: monto + variacion, proveedor, folio: `CA-${m.replace("-", "")}-${String(i + 1).padStart(2, "0")}`,
      });
    });
  });
  gastos.push({
    id: "G-imper", fecha: "2026-11-09", categoria: "Mejoras", concepto: "Impermeabilización de azotea (primer pago)",
    monto: 14200, proveedor: "Techos del Sureste (ficticio)", folio: "CA-202611-EX1",
  });

  const avisos: Aviso[] = [
    { id: "A1", fecha: "2026-12-09", emoji: "🎄", titulo: "Ya se pusieron las luces de fin de año", texto: "Con las cuotas de todos se decoró la entrada y la palapa. ¡Pasen a verla esta noche!", tipo: "logro" },
    { id: "A2", fecha: "2026-12-04", emoji: "🏊", titulo: "La alberca quedó como nueva", texto: "Se cambió el filtro y se limpió a fondo. Ya pueden usarla de 8 a 22 horas.", tipo: "logro" },
    { id: "A3", fecha: "2026-11-28", emoji: "🙌", titulo: "Gracias: 9 de cada 12 hogares van al corriente", texto: "Por eso el condominio no debe nada a nadie. Cada pago puntual cuida el valor de todos los departamentos.", tipo: "gracias" },
    { id: "A4", fecha: "2026-11-12", emoji: "🏠", titulo: "Empezó la impermeabilización de la azotea", texto: "Va la primera etapa. Se paga con la cuota extraordinaria que aprobó la asamblea. Aquí pueden ver el comprobante.", tipo: "logro" },
    { id: "A5", fecha: "2026-11-03", emoji: "🛗", titulo: "El elevador tendrá servicio el viernes", texto: "De 10 a 12 horas estará detenido por mantenimiento preventivo. Gracias por su paciencia.", tipo: "aviso" },
  ];

  return {
    version: 8,
    reservas: [{ id: "RS-1", unidadId: "201", amenidad: "Palapa", fecha: "2026-12-13", turno: "Tarde" }, { id: "RS-2", unidadId: "102", amenidad: "Asador", fecha: "2026-12-12", turno: "Tarde" }],
    paquetes: [{ id: "PQ-1", unidadId: "103", descripcion: "Caja mediana de paquetería", fecha: "2026-12-11", entregado: false }, { id: "PQ-2", unidadId: "301", descripcion: "Sobre", fecha: "2026-12-10", entregado: true }], unidades: UNIDADES, cargos, pagos, gastos, avisos, convenios: [], recordatorios: [],
    tickets: [
      { id: "T-104", unidadId: "203", creado: "2026-12-11T08:10", titulo: "Fuga de agua en el pasillo del segundo piso", prioridad: "urgente", estado: "en proceso" },
      { id: "T-103", unidadId: "101", creado: "2026-12-10T19:30", titulo: "Lámpara fundida en el estacionamiento", prioridad: "normal", estado: "abierto" },
      { id: "T-102", unidadId: "301", creado: "2026-12-08T10:00", titulo: "El elevador se quedó entre pisos", prioridad: "emergencia", estado: "resuelto", resuelto: "2026-12-08T11:20" },
      { id: "T-101", unidadId: "102", creado: "2026-12-05T09:00", titulo: "La puerta del gimnasio no cierra", prioridad: "normal", estado: "resuelto", resuelto: "2026-12-06T16:00" },
      { id: "T-100", unidadId: "303", creado: "2026-12-01T12:00", titulo: "Ruido de la bomba por la noche", prioridad: "normal", estado: "resuelto", resuelto: "2026-12-05T18:00" },
    ],
    visitas: [{ id: "V-1", unidadId: "101", nombre: "Visita de ejemplo", fecha: "2026-12-11", codigo: "482913", entro: false }],
    servicios: { alberca: "2026-12-11", jardines: "2026-12-07", bombas: "2026-11-20", planta: "2026-11-18", elevadores: "2026-12-02", cctv: "2026-10-30", fumigacion: "2026-11-25", incendios: "2026-09-28", cisternas: "2026-07-15", gas: "2026-03-10" },
    votos: { "101": "solar", "102": "juegos", "201": "solar", "202": "gym", "203": "juegos", "301": "solar", "303": "juegos" },
    firmas: {},
  };
}

export const EQUIPOS = [
  { id: "alberca", emoji: "🏊", nombre: "Agua de la alberca", cada: 1, frecuencia: "Diario" },
  { id: "jardines", emoji: "🌿", nombre: "Áreas verdes y filtros", cada: 7, frecuencia: "Semanal" },
  { id: "bombas", emoji: "⚙️", nombre: "Bombas de agua", cada: 30, frecuencia: "Mensual" },
  { id: "planta", emoji: "🔌", nombre: "Planta eléctrica de emergencia", cada: 30, frecuencia: "Mensual" },
  { id: "elevadores", emoji: "🛗", nombre: "Elevadores", cada: 30, frecuencia: "Mensual" },
  { id: "cctv", emoji: "📹", nombre: "Cámaras de vigilancia", cada: 30, frecuencia: "Mensual" },
  { id: "fumigacion", emoji: "🐜", nombre: "Fumigación", cada: 30, frecuencia: "Mensual" },
  { id: "incendios", emoji: "🧯", nombre: "Sistema contra incendios", cada: 90, frecuencia: "Trimestral" },
  { id: "cisternas", emoji: "💧", nombre: "Lavado de cisternas", cada: 180, frecuencia: "Semestral" },
  { id: "gas", emoji: "🔥", nombre: "Revisión de instalación de gas", cada: 365, frecuencia: "Anual" },
];

export const AMENIDADES = [
  { nombre: "Palapa", emoji: "🛖" }, { nombre: "Asador", emoji: "🔥" }, { nombre: "Salón de usos múltiples", emoji: "🎉" }, { nombre: "Cancha de pádel", emoji: "🎾" },
];
export const TURNOS = ["Mañana", "Tarde", "Noche"];
export const DOCUMENTOS = [
  { emoji: "📜", nombre: "Escritura constitutiva del régimen", nota: "Inscrita en el Registro Público de la Propiedad" },
  { emoji: "📘", nombre: "Reglamento del condominio", nota: "Se entrega a cada condómino adquirente (art. 41)" },
  { emoji: "📝", nombre: "Acta de la última asamblea ordinaria", nota: "18 de julio de 2026 · presupuesto y cuotas" },
  { emoji: "📝", nombre: "Acta de asamblea extraordinaria", nota: "Cuota extraordinaria de impermeabilización" },
  { emoji: "🧑‍💼", nombre: "Nombramiento del administrador", nota: "Inscrito en el Registro Público (art. 36, fracción XVIII)" },
  { emoji: "🛡️", nombre: "Póliza de seguro del edificio", nota: "Vigente" },
  { emoji: "📑", nombre: "Contratos con proveedores", nota: "Vigilancia, limpieza, elevadores y alberca" },
];

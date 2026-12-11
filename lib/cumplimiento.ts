// Mapa de obligaciones del condominio, de su nacimiento a la venta de un departamento.
// Cada renglón apunta al artículo literal en lib/ley.ts. "auto" = la app lo verifica sola con sus datos.
export type Obligacion = { id: string; titulo: string; detalle: string; cita: string; auto?: "comite" | "estados" | "recibos" | "asamblea" | "constancia" | "datos" };
export type Etapa = { letra: string; emoji: string; nombre: string; obligaciones: Obligacion[] };

export const DOCUMENTOS_SEDETUS = [
  "Solicitud original suscrita por el representante legal o propietario",
  "Título de propiedad",
  "Libertad de gravamen",
  "Constancia de uso de suelo (autoridad municipal)",
  "Licencia de construcción (autoridad municipal)",
  "Autorización del régimen de propiedad en condominio (autoridad municipal)",
  "Terminación de obra o copia de la fianza que la garantice",
  "Recibo de pago del impuesto predial",
  "Certificación de medidas y colindancias",
  "Cédula catastral",
];

export const ETAPAS: Etapa[] = [
  { letra: "A", emoji: "🏗️", nombre: "Nacer bien: constitución e inscripción", obligaciones: [
    { id: "a1", titulo: "Régimen formalizado ante Notario Público", detalle: "La constitución del régimen es un acto formal ante notario.", cita: "4" },
    { id: "a2", titulo: "Constancia de Compatibilidad Territorial de SEDETUS", detalle: "Se obtiene antes de inscribir en el Registro Público; lleva diez documentos (lista abajo).", cita: "4" },
    { id: "a3", titulo: "Escritura inscrita en el Registro Público de la Propiedad", detalle: "Es obligación del administrador inscribir la escritura y sus modificaciones (art. 36, fracción XIV).", cita: "4" },
  ]},
  { letra: "B", emoji: "📘", nombre: "Reglamento del condominio", obligaciones: [
    { id: "b1", titulo: "Reglamento con el contenido mínimo de ley", detalle: "Derechos y obligaciones, bases de las cuotas, administración, convocatorias, designación de administrador y comités.", cita: "41" },
    { id: "b2", titulo: "Reglamento entregado a cada condómino adquirente", detalle: "Y agregado en copia certificada al apéndice de la escritura.", cita: "41" },
  ]},
  { letra: "C", emoji: "🧑‍💼", nombre: "Administrador en regla", obligaciones: [
    { id: "c1", titulo: "Acredita experiencia o capacitación en administración condominal", detalle: "Solo la Asamblea puede dispensarlo, con 75 % del indiviso.", cita: "33" },
    { id: "c0", titulo: "Matrícula y constancia de SEDETUS como administrador de propiedades", detalle: "Obligatoria para quien cobra por administrar condominios en Quintana Roo.", cita: "LSI-5" },
    { id: "c0b", titulo: "Capacitación: certificación de competencia, diplomado o 90 horas (30 para renovar)", detalle: "Con instituciones reconocidas por SEDETUS y el Consejo Inmobiliario del Estado.", cita: "LSI-14" },
    { id: "c0c", titulo: "Matrícula vigente (dura dos o cuatro años)", detalle: "Se renueva dentro de los treinta días naturales siguientes a su vencimiento.", cita: "LSI-11" },
    { id: "c2", titulo: "Nombramiento inscrito en el Registro Público dentro de 30 días", detalle: "Con identificación, currículum, constancia de antecedentes no penales y acta protocolizada.", cita: "36-XVIII" },
    { id: "c3", titulo: "Expide comprobante fiscal por sus honorarios", detalle: "Debe constar en el contrato de administración.", cita: "35" },
    { id: "c4", titulo: "Cuentas bancarias con firma mancomunada", detalle: "Administrador y Presidente del Comité de Vigilancia.", cita: "36-XV" },
  ]},
  { letra: "D", emoji: "👀", nombre: "Comité de Vigilancia", obligaciones: [
    { id: "d1", titulo: "Cinco propietarios electos por la Asamblea, hasta por un año", detalle: "Cargo honorífico y sin conflicto de interés.", cita: "40" },
    { id: "d2", titulo: "Todos sus miembros están al corriente en sus cuotas", detalle: "La app lo revisa sola con las cuentas de cada unidad.", cita: "40", auto: "comite" },
  ]},
  { letra: "E", emoji: "🗳️", nombre: "Asambleas", obligaciones: [
    { id: "e1", titulo: "Asamblea ordinaria por lo menos cada seis meses", detalle: "La app cuenta los días desde la última.", cita: "28-III", auto: "asamblea" },
    { id: "e2", titulo: "Convocatoria, quórum, votación y acta conforme a la ley", detalle: "Se hacen en «Asamblea blindada».", cita: "30-I" },
  ]},
  { letra: "F", emoji: "💰", nombre: "Dinero y transparencia", obligaciones: [
    { id: "f1", titulo: "Estado de cuenta periódico a cada condómino", detalle: "La app lo muestra a cada vecino en tiempo real.", cita: "36-X", auto: "estados" },
    { id: "f2", titulo: "Recibo por cada pago, con saldos en liquidación", detalle: "La app lo genera al instante.", cita: "36-IX", auto: "recibos" },
    { id: "f3", titulo: "Intereses simples y pagos aplicados en el orden legal", detalle: "Lo hace el motor de cálculo, con pruebas automáticas.", cita: "43-2", auto: "recibos" },
  ]},
  { letra: "G", emoji: "🔁", nombre: "Cambio de administración", obligaciones: [
    { id: "g1", titulo: "Entrega de todo en siete días naturales, con acta circunstanciada", detalle: "Estados de cuenta, chequeras, libro de actas, registro de condóminos, valores, contratos y bienes.", cita: "37" },
  ]},
  { letra: "H", emoji: "🤝", nombre: "Convivencia, sanciones y conflictos", obligaciones: [
    { id: "h1", titulo: "Las sanciones las impone la Asamblea, oyendo antes al vecino", detalle: "Mayoría simple y notificación dentro de cinco días.", cita: "68" },
    { id: "h2", titulo: "Antes del juicio: Centro de Justicia Alternativa", detalle: "Para controversias hasta 750 salarios mínimos; el convenio tiene categoría de cosa juzgada.", cita: "64" },
    { id: "h3", titulo: "Cobro de cuotas por la vía ejecutiva, con expediente completo", detalle: "Se arma en la puerta «Abogado».", cita: "43-3" },
  ]},
  { letra: "I", emoji: "🔐", nombre: "Datos personales y venta de un departamento", obligaciones: [
    { id: "i1", titulo: "No se comparten datos personales de los condóminos", detalle: "En la app cada vecino ve solo su cuenta; los gastos comunes sí son de todos.", cita: "69", auto: "datos" },
    { id: "i2", titulo: "Constancia de no adeudo para escriturar una venta", detalle: "La app la emite al vecino que está al corriente.", cita: "46", auto: "constancia" },
  ]},
];

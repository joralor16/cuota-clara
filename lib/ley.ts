// Fundamento legal de Cuota Clara. Cada texto está copiado literalmente de la fuente oficial.
// Fuente: Ley de Propiedad en Condominio de Inmuebles del Estado de Quintana Roo,
// texto vigente publicado por el Congreso del Estado (última reforma POE 12-11-2021).
export const FUENTE_LEY =
  "https://documentos.congresoqroo.gob.mx/leyes/L69-XVI-20211112-L1620211112156-.pdf";
export const FUENTE_DECRETO =
  "https://documentos.congresoqroo.gob.mx/decretos/DE-240-20260527T151000.pdf";
export const NOMBRE_LEY = "Ley de Propiedad en Condominio de Inmuebles del Estado de Quintana Roo";

export type Cita = { clave: string; articulo: string; paraQue: string; texto: string };

export const CITAS: Cita[] = [
  {
    clave: "36-X",
    articulo: "Artículo 36, fracción X",
    paraQue: "Por eso cada vecino ve en qué se gastó su cuota.",
    texto:
      "Corresponderá al Administrador: […] X.- Entregar de manera mensual, bimestral o cuando así lo determine la Asamblea a cada condómino, recabando constancia de quien lo reciba, un estado de cuenta que muestre: a) Relación pormenorizada de cobranza y de los gastos del mes o meses anteriores efectuados con cargo al fondo de mantenimiento y administración; b) Estado consolidado que muestre los montos de las aportaciones y de cuotas pendientes de cubrirse. […] c) Saldo del fondo de mantenimiento y administración y fines para el que se destinará en el mes siguiente o, en su caso, monto y relación de adeudos por cubrirse; d) Saldo de las cuentas bancarias, de los recursos en inversiones, con mención de intereses, que obren en poder del Administrador; […]",
  },
  {
    clave: "36-IX",
    articulo: "Artículo 36, fracción IX",
    paraQue: "Por eso cada pago genera su recibo al instante.",
    texto:
      "IX. Otorgar recibo a nombre del Condominio o del Administrador, a cada uno de los Condóminos, por las cuotas ordinarias, del fondo de mantenimiento y administración, del fondo de reserva, así como las cuotas extraordinarias, intereses moratorios, gastos de abogado o el pago de alguna penalidad establecida a favor del Condominio, en términos de la legislación aplicable. En estos recibos se expresarán, en su caso, los saldos en liquidación a cargo de cada condómino;",
  },
  {
    clave: "36-VII",
    articulo: "Artículo 36, fracción VII",
    paraQue: "Es la facultad del administrador para cobrar las cuotas.",
    texto:
      "VII.- Recaudar de los Condóminos lo que a cada uno corresponda aportar para el fondo de mantenimiento y administración y para el fondo de reserva, así como cuotas extraordinarias. Para la recaudación podrá contratar, a nombre del Condominio, servicios bancarios, legales, de inversión y contables que autorice la Asamblea;",
  },
  {
    clave: "42-I",
    articulo: "Artículo 42, fracción I",
    paraQue: "Las cuotas no se compensan, no admiten excusas y no prescriben.",
    texto:
      "I. Las cuotas de mantenimiento a que se refiere el párrafo anterior no estarán sujetas a compensación, excepciones personales, ni a ningún otro supuesto que pueda excusar su pago y serán imprescriptibles;",
  },
  {
    clave: "43-1",
    articulo: "Artículo 43, primer párrafo",
    paraQue: "Por eso el interés es simple: nunca se cobra interés sobre interés.",
    texto:
      "Las cuotas para gastos comunes que se generen a cargo de cada condómino y que no cubran oportunamente en las fechas y bajo las formalidades establecidas por la Asamblea o en el Reglamento del Condominio de que se trate, causaran intereses al tipo que fije el mismo Reglamento o en su caso la Asamblea, y no serán capitalizables; independientemente de las sanciones y gastos de abogados a que se hagan acreedores los Condóminos por motivo de su incumplimiento en el pago.",
  },
  {
    clave: "43-2",
    articulo: "Artículo 43, segundo párrafo",
    paraQue: "Es el orden en que la app aplica cada pago.",
    texto:
      "Los pagos que realicen los Condóminos serán aplicados en forma cronológica, en el orden siguiente, para cubrir las multas, intereses, sanciones, gastos de abogados y cuotas de mantenimiento ordinarias, cuotas extraordinarias y fondo de reserva.",
  },
  {
    clave: "43-3",
    articulo: "Artículo 43, tercer párrafo",
    paraQue: "Son los requisitos que la app revisa antes de decir «listo para cobro».",
    texto:
      "Trae aparejada ejecución en la vía ejecutiva civil, el estado de cuenta que refleje los adeudos existentes, intereses moratorios y/o pena convencional que estipule el Reglamento del Condominio, si va suscrita por el Administrador y el Presidente del Comité de Vigilancia, acompañada de los correspondientes recibos pendientes de pago, así como de copia certificada por Notario Público del acta de la reunión de la Asamblea relativa y/o del Reglamento del Condominio en su caso, en que se hayan determinado las cuotas a cargo de los condóminos para el fondo de mantenimiento y administración y para el fondo de reserva. Esta acción solo podrá ejercerse cuando existan tres cuotas ordinarias o una extraordinaria pendiente de pago.",
  },
  {
    clave: "32",
    articulo: "Artículo 32, primer párrafo",
    paraQue: "Estar al corriente conserva tu voto en la asamblea.",
    texto:
      "La falta de pago por parte de los condóminos de las cuotas para el fondo de mantenimiento y administración y para el fondo de reserva, así como las cuotas extraordinarias, intereses moratorios, gastos de abogado o el pago de alguna penalidad establecida a favor del condominio, suspenderá su derecho a voto en tanto subsista la falta de pago.",
  },
  {
    clave: "46",
    articulo: "Artículo 46",
    paraQue: "Quien está al corriente obtiene su constancia de no adeudo para vender.",
    texto:
      "Cuando se celebre un contrato de compraventa en relación a una Unidad de Propiedad Exclusiva, el notario público que elabore la escritura respectiva deberá exigir a la parte vendedora una constancia de no adeudo, entre otros, del pago de las cuotas de mantenimiento y administración y el de reserva, debidamente firmada por el Administrador, así como los Comprobantes Fiscales Digitales por Internet de los últimos 3 pagos en concepto de cuotas de mantenimiento.",
  },
  {
    clave: "49",
    articulo: "Artículo 49, primer y segundo párrafos",
    paraQue: "El adeudo queda garantizado con el propio departamento: pagar cuida tu patrimonio.",
    texto:
      "Los créditos que se originen por obligaciones contenidas en las escrituras constitutivas y de traslación de dominio, por el Reglamento del Condominio o por esta Ley y demás disposiciones aplicables, así como el pago de cuotas o cualquier otra obligación en numerario, quedan garantizados preferentemente por la Unidad de Propiedad Exclusiva respectiva, en la inteligencia de que su prelación queda sujeta a lo dispuesto de esta Ley y que, en todo caso, sólo tendrá derecho preferente el crédito por pensión alimenticia, aunque la Unidad de Propiedad Exclusiva se transmita a terceros. Todo interesado podrá obtener del Administrador una liquidación de los adeudos pendientes, la que sólo surtirá efectos legales si va suscrita por el presidente del Comité de Vigilancia o quien la sustituya.",
  },
  {
    clave: "D240",
    articulo: "Decreto 240 del Congreso de Quintana Roo (Declaratoria del Código Nacional de Procedimientos Civiles y Familiares)",
    paraQue: "Dice con qué código se tramita hoy el cobro de cuotas en Cancún.",
    texto:
      "La Declaratoria pone en vigor el Código Nacional de manera progresiva. Su primera etapa incluye, entre las acciones civiles, el pago de cuotas condominiales (art. 43 de la Ley de Propiedad en Condominio), en los distritos de Chetumal y Cancún desde el 1 de junio de 2026, Playa del Carmen desde el 7 de septiembre de 2026 y el resto del Estado desde el 9 de noviembre de 2026. (Resumen del decreto; confírmalo en el Periódico Oficial antes de presentar un escrito.)",
  },
];

export const cita = (clave: string) => CITAS.find((c) => c.clave === clave)!;

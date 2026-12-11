// Fundamento legal de Cuota Clara. Cada texto está copiado literalmente de la fuente oficial.
// Fuente: Ley de Propiedad en Condominio de Inmuebles del Estado de Quintana Roo,
// texto vigente publicado por el Congreso del Estado (última reforma POE 12-11-2021).
export const FUENTE_LEY =
  "https://documentos.congresoqroo.gob.mx/leyes/L69-XVI-20211112-L1620211112156-.pdf";
export const FUENTE_DECRETO =
  "https://documentos.congresoqroo.gob.mx/decretos/DE-240-20260527T151000.pdf";
export const NOMBRE_LEY = "Ley de Propiedad en Condominio de Inmuebles del Estado de Quintana Roo";

export const NOMBRE_LEY_INMOBILIARIA = "Ley de Prestación de Servicios Inmobiliarios del Estado de Quintana Roo";
export const FUENTE_LEY_INMOBILIARIA =
  "https://documentos.congresoqroo.gob.mx/leyes/L308-XVIII-20251216-L1820251216186-Ley-Servicios-Inmobiliarios.pdf";

export type Cita = { clave: string; articulo: string; paraQue: string; texto: string; ley?: string; fuente?: string };

export const CITAS: Cita[] = [
  {
    clave: "36-X",
    articulo: "Artículo 36, fracción X",
    paraQue: "Por eso cada vecino ve en qué se gastó su cuota.",
    texto:
      "Corresponderá al Administrador: […] X.- Entregar de manera mensual, bimestral o cuando así lo determine la Asamblea a cada condómino, recabando constancia de quien lo reciba, un estado de cuenta que muestre: a) Relación pormenorizada de cobranza y de los gastos del mes o meses anteriores efectuados con cargo al fondo de mantenimiento y administración; b) Estado consolidado que muestre los montos de las aportaciones y de cuotas pendientes de cubrirse. […] c) Saldo del fondo de mantenimiento y administración y fines para el que se destinará en el mes siguiente o, en su caso, monto y relación de adeudos por cubrirse; d) Saldo de las cuentas bancarias, de los recursos en inversiones, con mención de intereses, que obren en poder del Administrador; […]",
  },
  {
    clave: "36-III",
    articulo: "Artículo 36, fracción III",
    paraQue: "Los libros y documentos del condominio pueden consultarse siempre.",
    texto:
      "III.- Recabar y conservar, mientras dure su gestión, los libros y la documentación relacionada con el Condominio, mismos que en todo tiempo podrán ser consultados por los Condóminos o sus representantes, haciendo entrega de ellos a las subsecuentes administraciones;",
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
    clave: "30-I",
    articulo: "Artículo 30, fracción I",
    paraQue: "Lo que toda convocatoria debe decir; la app no deja que falte nada.",
    texto:
      "I. La convocatoria deberá indicar el tipo de reunión de la Asamblea de que se trate, la modalidad, los requisitos a cumplir por los participantes, el lugar en donde se realizará dentro del condominio, o en su caso el establecido por el Reglamento, pero en ningún caso fuera del municipio en que se ubica el condominio, así como la fecha y hora en que se celebrará, incluyendo el orden del día y quien convoca;",
  },
  {
    clave: "30-II",
    articulo: "Artículo 30, fracción II",
    paraQue: "Los plazos: 15 días naturales, 30 minutos y 10 minutos.",
    texto:
      "II. Entre la primera convocatoria y la celebración de la reunión de la Asamblea, deberá mediar el plazo mínimo que al efecto fije el Reglamento del Condominio o en su defecto, dicho plazo no será menor de quince días naturales. Entre la segunda convocatoria y la celebración de la reunión de la Asamblea respectiva, deberá mediar un plazo mínimo de 30 minutos y entre la tercera o ulterior convocatoria, diez minutos de anticipación.",
  },
  {
    clave: "30-III",
    articulo: "Artículo 30, fracción III",
    paraQue: "Cómo se notifica para que nadie pueda decir «a mí no me avisaron».",
    texto:
      "III.- Los Condóminos o sus representantes, serán notificados mediante la entrega en forma fehaciente, de la convocatoria respectiva, en la Unidad de Propiedad Exclusiva que le corresponda o mediante correo electrónico que hayan indicado para tal efecto, debiendo quedar constancia de dicha notificación en la administración del Condominio. Además, el convocante deberá fijar la convocatoria en cinco o más lugares visibles del Condominio, o en los expresamente establecidos en el Reglamento, en la fecha en que se expida, debiendo levantar acta circunstanciada de lo anterior, firmada por la persona que convoca, por un miembro del comité de vigilancia y tres Condóminos, o en su defecto levantar dicha acta circunstanciada ante la fe de notario público.",
  },
  {
    clave: "29",
    articulo: "Artículo 29",
    paraQue: "El quórum que la app mide en vivo.",
    texto:
      "En el procedimiento para la celebración de las Asambleas según sea el caso, deberán cumplirse las siguientes disposiciones: Cuando la asamblea se celebre en virtud de primera convocatoria, se requerirá de un quórum de 75% del proindiviso del condominio; cuando se realice por segunda convocatoria, el quórum será por lo menos del 51 % del proindiviso del condominio. En caso de tercera o ulterior convocatoria, la asamblea se declarará legalmente instalada con los Condóminos que asistan y las resoluciones se tomarán por mayoría de los presentes.",
  },
  {
    clave: "32-2",
    articulo: "Artículo 32, segundo párrafo",
    paraQue: "Quien debe puede asistir y opinar, pero su indiviso no cuenta ni vota.",
    texto:
      "Sin embargo, el condómino cuyo derecho de voto esté suspendido, su representante, o en su caso, el ocupante debidamente facultado, podrá asistir libremente a las Asambleas y emitir su opinión respecto de los asuntos que se ventilen en las mismas. En este supuesto, el indiviso que corresponda a la Unidad de Propiedad Exclusiva cuyo propietario u ocupante haya incumplido, no será considerado para los efectos de la instalación de la Asamblea, ni podrá tener derecho a voto.",
  },
  {
    clave: "28-VI",
    articulo: "Artículo 28, fracción VI",
    paraQue: "Cuánto vale cada voto.",
    texto:
      "VI. El valor del voto de cada condómino, ya sea que su participación en la reunión de la Asamblea sea presencial o a distancia, será igual al porcentaje del indiviso que le corresponde y que figure en la Escritura Constitutiva y en el instrumento público correspondiente en que conste su propiedad. En los casos de elección, reelección o remoción del Administrador, de los integrantes de la administración o del Comité de Vigilancia, a cada unidad de propiedad exclusiva habitacional corresponderá un sólo voto, inclusive aquellos de uso mixto que cuenten con unidades para su uso habitacional o habitacional-turístico. […]",
  },
  {
    clave: "28-VIII",
    articulo: "Artículo 28, fracción VIII, primer párrafo",
    paraQue: "Cómo se gana una votación.",
    texto:
      "VIII. Las resoluciones de la Asamblea se tomarán por mayoría simple de votos de los presentes en la reunión celebrada, excepto en los casos en que la presente Ley, la Asamblea y el Reglamento del Condominio, sin contravenir a ésta, prescriban una mayoría especial.",
  },
  {
    clave: "28-XII",
    articulo: "Artículo 28, fracciones XII (primer párrafo) y XIII (primer párrafo)",
    paraQue: "Quién firma el acta, en qué orden, y el deber de informar a cada vecino.",
    texto:
      "XII. El secretario transcribirá el acta de la reunión de la Asamblea en el libro que para tal efecto haya autorizado la Asamblea. Las actas, por su parte, serán autorizadas, y en este orden, por el propio secretario, el presidente de debates de la asamblea, los escrutadores y los miembros del comité de vigilancia en caso de que asistan, y en su caso por notario público. […] XIII. El secretario tendrá siempre a la vista de los Condóminos, el libro de actas e informará por escrito a cada uno las resoluciones que adopte la Asamblea.",
  },
  {
    clave: "28-V",
    articulo: "Artículo 28, fracción V, primer párrafo",
    paraQue: "La asamblea también puede ser a distancia.",
    texto:
      "V. Las reuniones de la Asamblea, ya sea ordinarias o extraordinarias, podrán celebrase de manera presencial y/o a distancia mediante el uso de plataformas digitales.",
  },
  {
    clave: "28-2",
    articulo: "Artículo 28, segundo párrafo, y artículo 31, fracción I",
    paraQue: "Cambiar la escritura o el reglamento solo se puede en reunión extraordinaria.",
    texto:
      "Serán reuniones ordinarias de la asamblea aquellas que se convoquen para tratar los asuntos a que se refiere el artículo 31 de esta Ley, con excepción de la fracción I, que deberá tratarse en reunión extraordinaria de la asamblea […]. Artículo 31.- La asamblea de Condóminos tendrá las siguientes facultades: I.- Modificar la Escritura Constitutiva del Condominio y aprobar o reformar el Reglamento del mismo, debiéndose inscribir éstas en el Registro Público de la Propiedad en los casos y condiciones que prevean la una y el otro;",
  },
  {
    clave: "4",
    articulo: "Artículo 4 (inicio del primer párrafo y párrafos sobre la inscripción)",
    paraQue: "El trámite ante SEDETUS para que el condominio nazca bien inscrito.",
    texto:
      "La constitución del régimen de propiedad en condominio es el acto jurídico formal mediante el cual el propietario o propietarios de un inmueble, formalizan ante Notario Público declarando su voluntad de establecer esa modalidad de propiedad para su mejor aprovechamiento […]. Para su inscripción en el Registro Público de la Propiedad y el Comercio previamente, los propietarios deberán obtener la Constancia de Compatibilidad Territorial que en su caso expida la Secretaría de Desarrollo Territorial Urbano Sustentable en términos de la Ley de Asentamientos Humanos, Ordenamiento Territorial y Desarrollo Urbano del Estado de Quintana Roo. Para ello, deberán presentar los siguientes documentos: I. Original de solicitud suscrita por el representante legal o propietario dirigida a la autoridad competente; II. Título de propiedad; III. Libertad de gravamen; IV. Constancia de uso de suelo expedida por la autoridad municipal competente; V. Licencia de Construcción expedida por la autoridad municipal competente; VI. Documento de autorización del régimen de propiedad en condominio expedido por la autoridad municipal competente; VII. Terminación de obra expedida por la autoridad municipal competente o en su caso, copia de la fianza que la garantice a nombre de la autoridad municipal competente; VIII. Copia del recibo del pago de impuesto predial correspondiente; IX. Certificación de medidas y colindancias del inmueble expedida por la autoridad municipal correspondiente; y, X. Cédula Catastral.",
  },
  {
    clave: "41",
    articulo: "Artículo 41, encabezado y fracciones I a VI",
    paraQue: "Lo mínimo que debe traer el Reglamento.",
    texto:
      "El Reglamento del Condominio deberá agregarse en copia certificada al apéndice de la Escritura Constitutiva y entregarse a cada uno de los condóminos adquirentes, debiendo contener por lo menos lo siguiente: I.- Los derechos y obligaciones de los Condóminos referidos a los bienes y servicios de uso común, así como las limitaciones a que queda sujeto el ejercicio del derecho de usar tales bienes y servicios y los propios; II.- Las bases para determinar las contribuciones que por cuotas deben ser aportadas por los Condóminos y que servirán para conformar el fondo de mantenimiento y administración y el fondo de reserva; III.- Las medidas convenientes para la mejor administración, mantenimiento y operación del Condominio, así como las necesarias para integrar comités de protección civil y seguridad pública; IV.- Las disposiciones necesarias que propicien la integración, organización y desarrollo de la comunidad; V.- Forma de convocar a asamblea de Condóminos y persona que la presidirá; VI.- Forma de designación y obligaciones del Administrador y comités de administración y de vigilancia; […]",
  },
  {
    clave: "33",
    articulo: "Artículo 33",
    paraQue: "El administrador debe saber administrar condominios.",
    texto:
      "El administrador o administradores del régimen de propiedad en condominio es la persona física o moral que designe la Asamblea en los términos de esta Ley, y del Reglamento del Condominio. Para desempeñar el cargo de Administrador deberá acreditar experiencia en administración condominal, o en su caso acreditar haber tomado cursos de capacitación en materia de administración de Condominios. Este requisito podrá ser dispensado por la asamblea mediante el voto de los Condóminos que represente el 75% del indiviso del Condominio.",
  },
  {
    clave: "35",
    articulo: "Artículo 35",
    paraQue: "El administrador profesional da comprobante fiscal.",
    texto:
      "Cuando la asamblea decida contratar servicios profesionales para la administración del Condominio, designará a la o las personas encargadas de celebrar el contrato correspondiente conforme a la ley aplicable, en el que quedará establecido que el administrador que reciba contraprestaciones por sus servicios de administración, deberá expedir un comprobante que reúna los requisitos previstos por el Código Fiscal de la Federación.",
  },
  {
    clave: "36-XVIII",
    articulo: "Artículo 36, fracción XVIII",
    paraQue: "Sin esta inscripción, al administrador le pueden negar la representación en juicio.",
    texto:
      "XVIII.- Inscribir en el Registro Público de la Propiedad y Comercio, su nombramiento como administrador del Condominio, en un lapso no mayor de 30 días a la celebración de la Asamblea en que fue designado, para lo cual deberá acompañar copia certificada de identificación oficial, curriculum vitae con el soporte documental que lo sustente, constancia de antecedentes no penales, así como el acta de Asamblea firmada por los condóminos, debidamente protocolizada ante la fe de notario público. Lo anterior para los efectos de representación ante los órganos jurisdiccionales, administrativos y fiscales, de manera individual o mancomunada con otros profesionistas que hayan designado en la Asamblea o el acta constitutiva.",
  },
  {
    clave: "36-XV",
    articulo: "Artículo 36, fracción XV, último párrafo",
    paraQue: "El dinero del condominio se maneja con dos firmas.",
    texto:
      "Asimismo, podrá de manera mancomunada con el Presidente del Comité de Vigilancia, aperturar cuentas de cheques y librar cheques y, cuando así lo acuerde la Asamblea, designar firmas autorizadas para el manejo de dichas cuentas.",
  },
  {
    clave: "37",
    articulo: "Artículo 37",
    paraQue: "El cambio de administración: siete días y acta de entrega.",
    texto:
      "Cuando la Asamblea de Condóminos designe una nueva administración, la administración saliente estará obligada a entregar a la administración entrante, en un término que no exceda de siete días naturales al día de la designación, todos los documentos relativos al Condominio, incluyendo los estados de cuenta, chequeras, libro de actas, de registro de Condóminos, valores tanto en efectivo como en documentos, contratos, bienes muebles, inmuebles y demás bienes que tuviera bajo su resguardo y responsabilidad, la cual sólo podrá posponerse por resolución judicial, so pena del pago de daños y perjuicios que pudiera ocasionar, sin perjuicio de las demás acciones civiles y penales que pudieran ejercitarse en su contra de conformidad con la legislación vigente. De la entrega a que hace referencia el presente artículo deberá levantarse acta circunstanciada, misma que deberá ser firmada por las personas que en ella intervengan. La asamblea en todo momento podrá determinar la práctica de auditoría documental, financiera y contable a la administración del Condominio en funciones y a la saliente.",
  },
  {
    clave: "40",
    articulo: "Artículo 40, primer y segundo párrafos",
    paraQue: "Quién puede vigilar: cinco propietarios, al corriente y sin conflicto de interés.",
    texto:
      "El Comité de Vigilancia será conformado por cinco propietarios o por sus representantes legales debidamente acreditados mediante poder otorgado ante Notario Público, los cuales serán electos por la Asamblea y durarán en su encargo hasta un año con posibilidad de ser reelegidos, desempeñándose en forma honorífica. Para ser miembro del Comité de Vigilancia se deberá acreditar estar al corriente en el pago de sus cuotas de mantenimiento, fondo de reserva, intereses moratorios y cualquier otro concepto que se haya acordado contribuir, desde el inicio y durante la totalidad de su gestión. Los postulantes deberán ser personas que preferentemente residan en el Condominio o que permanezcan con mayor frecuencia en el inmueble y que no tengan un conflicto de intereses con el Condominio.",
  },
  {
    clave: "28-III",
    articulo: "Artículo 28, fracción III",
    paraQue: "Asamblea ordinaria por lo menos cada seis meses.",
    texto:
      "III. Las reuniones ordinarias se celebrarán obligatoriamente por lo menos una vez cada seis meses y las extraordinarias cuantas veces sean convocadas con la anticipación que las circunstancias lo exijan, conforme a lo dispuesto por esta Ley, la Escritura Constitutiva y el Reglamento del Condominio.",
  },
  {
    clave: "64",
    articulo: "Artículos 64 y 65",
    paraQue: "Antes del juicio existe la justicia alternativa, y su convenio vale como sentencia.",
    texto:
      "Artículo 64.- El Centro de Justicia Alternativa tendrá competencia para conocer en las controversias que se susciten entre los condóminos o entre éstos y su administrador, cuando el monto de los asuntos no rebasen 750 veces el salario mínimo vigente en el estado, de conformidad al procedimiento previsto en el artículo 2° de la Ley de Justicia Alternativa del Estado. Artículo 65.- El procedimiento alternativo se sustanciará de conformidad a lo previsto en el capítulo séptimo de la citada ley de justicia alternativa. Los acuerdos de partes que se celebren al amparo de este procedimiento, tendrán la categoría de cosa juzgada.",
  },
  {
    clave: "68",
    articulo: "Artículo 68",
    paraQue: "Las multas las pone la Asamblea, oyendo antes al vecino.",
    texto:
      "Las sanciones señaladas en el artículo que antecede, serán impuestas y valoradas por la Asamblea General, la cual como órgano supremo, las harán valer mediante la vía ejecutiva civil y seguirá el procedimiento a que se refiere el artículo 43 de esta Ley. A dicha Asamblea también será convocado el condómino infractor, a fin de que exprese lo que a su derecho convenga. Dicha resolución deberá ser aprobada por mayoría simple y quedarán debidamente notificados desde el momento y será debidamente notificada dentro de los cinco días siguientes.",
  },
  {
    clave: "69",
    articulo: "Artículo 69",
    paraQue: "Los datos personales de los vecinos no se comparten.",
    texto:
      "El Administrador del condominio, tendrá la facultad de solicitar información conforme lo establece el ordenamiento mas no podrá compartir ninguna información relativa a los condóminos que pueda ser considerada sensible o personal a excepción que exista consentimiento por escrito o bien en los casos que así lo prevea la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.",
  },
  {
    clave: "LSI-5",
    ley: NOMBRE_LEY_INMOBILIARIA, fuente: FUENTE_LEY_INMOBILIARIA,
    articulo: "Artículo 5, tercer párrafo, y artículo 6, fracción V",
    paraQue: "Quien cobra por administrar un condominio necesita matrícula de SEDETUS.",
    texto:
      "Para que una persona física o moral pueda prestar servicios inmobiliarios en el Estado de Quintana Roo requiere contar con matrícula y constancia inmobiliaria vigente, expedida por la Secretaría, en los términos de esta ley y sus disposiciones reglamentarias. […] Artículo 6.- Las personas prestadoras de servicios inmobiliarios se clasifican en: […] V. Persona administradora de propiedades: Persona física o moral que cuenta con licencia otorgada por la Secretaría para desempeñar la administración de propiedades en condominio o de conjuntos urbanos, de acuerdo con la Ley de Propiedad en Condominio de Inmuebles del Estado de Quintana Roo, de la Ley de Asentamientos Humanos, Ordenamiento Territorial y Desarrollo Urbano del Estado y demás disposiciones reglamentarias y otros ordenamientos aplicables a la materia.",
  },
  {
    clave: "LSI-14",
    ley: NOMBRE_LEY_INMOBILIARIA, fuente: FUENTE_LEY_INMOBILIARIA,
    articulo: "Artículo 14, fracción VI",
    paraQue: "La capacitación que SEDETUS pide al administrador condominal.",
    texto:
      "VI. Cumplir con el plan de capacitación publicado en el sistema informático emitido y elaborado por la Secretaría en colaboración del Consejo Inmobiliario del Estado de Quintana Roo con procesos de capacitación como: a) Certificación emitida por el Consejo Nacional de Normalización del estándar de competencia enfocado al sector de la administración condominal, publicada en el Diario Oficial de la Federación Vigente, o, b) Constancia de diplomado, cursos y/o talleres en materia de administración condominal, o, c) Comprobación de 90 horas de capacitación para matricula inicial por medio, de diplomas, constancias o certificados de las instituciones académicas reconocidas por la secretaria en conjunto del Consejo Inmobiliario por medio de foros, congresos, diplomados, certificaciones, talleres o cursos diversos, o, d) Comprobación de 30 horas de capacitación para renovación de matrícula, por medio de diplomas, constancias o certificados de las instituciones académicas reconocidas por la secretaria en conjunto del Consejo Inmobiliario por medio de foros, congresos, diplomados, certificaciones, talleres o cursos diversos.",
  },
  {
    clave: "LSI-11",
    ley: NOMBRE_LEY_INMOBILIARIA, fuente: FUENTE_LEY_INMOBILIARIA,
    articulo: "Artículo 11, primer párrafo",
    paraQue: "La matrícula se vence: dura dos o cuatro años.",
    texto:
      "La vigencia de la matrícula y constancia otorgada por la Secretaría será de dos o cuatro años, a partir del día de su expedición y deberá ser renovada y actualizada, tratándose de las renovaciones, se otorgará un plazo improrrogable de hasta treinta días naturales siguientes a su expiración para realizar el trámite, previo cumplimiento de los requisitos señalados en la presente Ley y sus disposiciones reglamentarias.",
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

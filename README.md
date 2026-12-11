# Cuota Clara · condominios que se pagan con gusto

Proyecto hecho desde cero el **11 de diciembre de 2026** para el **Legal AI Hackathon by Lawgic**. Participación individual.

**App en vivo:** <https://cuota-clara-six.vercel.app>

**Video (3 minutos):** <https://youtu.be/sBHHOaQ0x4k>

## El problema

En los condominios de Cancún, Quintana Roo, la gente no paga contenta porque **no ve a dónde va su dinero**. La morosidad sube, el edificio se deteriora, los departamentos pierden valor y el abogado del condominio termina armando a mano, durante horas, el estado de cuenta para cobrar en juzgado, con el riesgo de que le falte un requisito y pierda la vía.

## De dónde sale

El participante conoce por experiencia directa qué falla en la administración de condominios en Quintana Roo: dinero manejado a discreción, proveedores sin comparar, asambleas impugnables, cobranza con hojas de cálculo sin firmas e informes que nadie entiende. Con ese conocimiento, y verificando cada regla en la ley oficial, la app se escribió completa el día del evento.

El sustento con cifras y fuentes (y lo que SEDETUS exige a un administrador condominal) está en [SUSTENTO.md](SUSTENTO.md).

## La solución

Una sola app con once piezas, tan sencilla que la usa un niño de 10 años:

| Puerta | Qué hace | Fundamento |
|---|---|---|
| 🏡 **Vecino** | Ve su cuota **peso por peso** con el comprobante de cada gasto, paga en un toque (con recibo y confeti), junta racha y medallas por pagar a tiempo, lee lo que se logró con las cuotas y opina qué mejorar. Si se atrasó, arma **su convenio de pago en un minuto**. Si está al corriente, baja su **constancia de no adeudo**. | Art. 36 fr. IX y X; arts. 32, 43 y 46 |
| 📊 **Administración** | Semáforo de salud del condominio, estado del mes, registro de gastos que todos ven al instante, muro de avisos y **aviso amable** de pago por WhatsApp con bitácora. | Art. 36 fr. VII y X |
| 🗳️ **Asamblea blindada** | Resuelve el problema legal más común de las asambleas: que las impugnen. La app **revisa la convocatoria** contra la ley (contenido, 15 días naturales, tipo de reunión), genera la convocatoria con sus tres horarios, lleva el **quórum en vivo** (75 %, 51 % o los que asistan), **quita sola del quórum y del voto a quien debe cuotas**, cuenta la **votación por indiviso** (o un voto por unidad en elecciones), arma el **acta** con las firmas en el orden legal e informa los acuerdos a cada vecino. | Arts. 28, 29, 30, 31 fr. I y 32 |
| 🧭 **En regla de la A a la Z** | Mapa de **todas las obligaciones legales del condominio**, desde que nace (notario, **Constancia de Compatibilidad Territorial de SEDETUS** con sus diez documentos, Registro Público) hasta la venta de un departamento: reglamento, administrador inscrito, Comité de Vigilancia, asamblea semestral, cambio de administración, sanciones, justicia alternativa y datos personales. La app revisa sola lo que puede (por ejemplo, que el Comité esté al corriente) y da un **índice de cumplimiento**. | Arts. 4, 28 fr. III, 33, 35, 36, 37, 40, 41, 64, 65, 68 y 69 |
| 🛠️ **Operación** | Reportes de los vecinos con **reloj de atención** (emergencia 2 h, urgente 24 h, normal 72 h), **calendario de mantenimiento preventivo** por equipo y **pases de visita** con código que valida la caseta. | Art. 36 fr. II y IV; art. 69 |
| 🏦 **Conciliación sin tocar el dinero** | Cada vecino transfiere directo a la cuenta del condominio con su referencia; la administración pega los movimientos del banco y la app reconoce de quién es cada pago, **no duplica** y aplica cada uno en el orden de ley. | Art. 43, segundo párrafo |
| 📅 **Reservas, paquetes y papeles del edificio** | Apartado de áreas comunes sin empalmes, avisos de paquetería en caseta y la lista de documentos del condominio a la vista de cada vecino. | Art. 36 fr. III |
| 🪜 **Escalera de cobranza** | Por cada unidad con adeudo: aviso amable → convenio → justicia alternativa → vía ejecutiva, sin saltarse peldaños y con constancia de cada uno. | Arts. 43, 64 y 65 |
| 🔏 **Candados contra la discrecionalidad** | Ningún gasto en efectivo; arriba de un umbral, **tres cotizaciones** y declaración de no conflicto de interés; y un **libro de gastos sellado** con huellas SHA-256 encadenadas: si alguien altera un peso, la app lo detecta y lo enseña. | Art. 36 fr. VIII, X y XV |
| 📑 **Informes** | Tablero con semáforo e **informes que se escriben solos**: el mensual al Comité de Vigilancia (con cartera por antigüedad y detalle por unidad) y el de los vecinos (**sin nombres**, para no exhibir a nadie). | Art. 36 fr. X; art. 40 fr. V; art. 69 |
| ⚖️ **Abogada o abogado** | Expediente de cobro por unidad: la app **revisa sola los requisitos del artículo 43** (tres cuotas ordinarias o una extraordinaria, firmas, recibos, acta certificada), calcula intereses simples, aplica los pagos en el orden de ley y deja el **estado de cuenta con sus recibos pendientes listo para firma e impresión**. Indica además con qué código se tramita hoy el cobro en Cancún. | Art. 43; arts. 42 fr. I y 49; Decreto 240 |

Los candados de gasto (sin efectivo, tres cotizaciones, declaración de no conflicto) y los tiempos de atención son **buenas prácticas de administración** que la app hace obligatorias; no son texto de la ley y así se indica.

Cada dato legal de la pantalla tiene un botón ⚖️ que abre **el artículo literal** y la liga a la fuente oficial.

## La ley que la respalda

- **Ley de Propiedad en Condominio de Inmuebles del Estado de Quintana Roo** (última reforma POE 12-11-2021), texto descargado el día del evento del sitio del Congreso del Estado: <https://documentos.congresoqroo.gob.mx/leyes/L69-XVI-20211112-L1620211112156-.pdf>
- **Ley de Prestación de Servicios Inmobiliarios del Estado de Quintana Roo** (última reforma POE 16-12-2025), para la matrícula de SEDETUS del administrador: <https://documentos.congresoqroo.gob.mx/leyes/L308-XVIII-20251216-L1820251216186-Ley-Servicios-Inmobiliarios.pdf>
- **Decreto 240** del Congreso de Quintana Roo (Declaratoria de inicio de vigencia del Código Nacional de Procedimientos Civiles y Familiares): <https://documentos.congresoqroo.gob.mx/decretos/DE-240-20260527T151000.pdf>

Reglas que el motor aplica (archivo `lib/motor.ts`, con pruebas en `lib/motor.test.ts`):

1. **Interés simple, no capitalizable** (art. 43, primer párrafo): se calcula por día sobre el saldo de cada cuota, nunca sobre intereses.
2. **Orden de aplicación de pagos** (art. 43, segundo párrafo): primero intereses, luego cuotas ordinarias, extraordinarias y fondo de reserva, de la más antigua a la más nueva.
3. **Procedencia de la vía ejecutiva** (art. 43, tercer párrafo): solo con tres cuotas ordinarias o una extraordinaria pendientes, y con el estado de cuenta suscrito por el Administrador y el Presidente del Comité de Vigilancia, los recibos pendientes y la copia certificada del acta o del Reglamento.
4. **Asambleas** (arts. 28, 29, 30 y 32): quórum por convocatoria, indiviso con voto suspendido por adeudo, voto por indiviso o por unidad, mayoría simple de los presentes y revisión de la convocatoria.

Los textos literales están en `lib/ley.ts` y se ven en la página `/ley` de la app.

> Cuota Clara da herramientas y cita la ley; no sustituye la asesoría de una abogada o abogado. La tasa moratoria (3 % mensual) y todos los nombres, montos y proveedores son **datos inventados de demostración**.

## Privacidad

La demostración no usa datos de personas reales y deja cambiar de vecino con un botón solo para poder conocerla. El diseño del producto es: cada vecino ve únicamente su cuenta; los gastos comunes son de todos; el detalle de adeudos solo lo ven administración, Comité de Vigilancia y la persona abogada; los informes a vecinos salen sin nombres (art. 69 de la Ley de Condominios). La página `/privacidad` trae un modelo de aviso en lenguaje sencillo.

## Seguridad

La app no toca el dinero, sella el libro de gastos, valida todo lo que llega a la IA, limita el uso por visitante y envía cabeceras de seguridad. Lo que falta para operar con dinero y personas reales (cuentas, dos llaves para egresos, cambio de cuenta bancaria blindado, WhatsApp oficial) está en [SEGURIDAD.md](SEGURIDAD.md).

## Tecnología

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS 4** y tipografía **Plus Jakarta Sans**
- Motor de reglas propio, determinista y con 21 pruebas automáticas (`npm test`, usa el probador integrado de Node)
- Libro de gastos sellado con SHA-256 encadenado (Web Crypto del navegador)
- Datos de demostración guardados en el navegador (cada visitante tiene su propia copia; el botón ↺ la reinicia)
- Documentos imprimibles (recibo, constancia, convenio y estado de cuenta) con la impresión del navegador: «Guardar como PDF»
- Logotipo dibujado en SVG el día del evento. Tres imágenes (portada, vecino y asamblea) **generadas con IA** ese mismo día con el modelo Flux 2 Pro a través de Kie AI, y marcadas en pantalla como «Imagen hecha con IA». La portada se animó con IA (Kling 2.5 a través de Kie AI) y se marca como «Video hecho con IA»
- Asistente de ayuda «Clara» con respuestas fijas (sin IA) y botón de WhatsApp
- Desplegada en **Vercel**

## Cómo se usó la inteligencia artificial

- **Para construir:** toda la app se escribió hoy con **Claude Code** (modelo Claude), a partir de la idea y el conocimiento jurídico del participante. La ley se verificó contra el PDF oficial antes de escribir una sola regla.
- **Imágenes:** las tres ilustraciones fotográficas se generaron con IA y así se indica sobre cada una.
- **Dentro de la app:** la IA solo **redacta** (el aviso amable de pago y la explicación «como a un niño de 10 años»). **Nunca calcula adeudos ni decide nada legal**: los números le llegan ya calculados por el motor.
- **Plan B sin IA:** si no hay llave configurada o el modelo falla, la app usa plantillas fijas y lo dice en pantalla. La demostración nunca depende de la IA.

## Correrla en tu computadora

```bash
npm install
npm run dev
npm test
```

Opcional: para activar la redacción con IA, define la variable de entorno `OPENROUTER_API_KEY` (y, si quieres, `OPENROUTER_MODELS` con modelos separados por coma). La llave nunca se sube al repositorio; en producción vive en las variables de entorno de Vercel. Sin llave, la app funciona igual.

## Qué sigue

Cuentas reales por vecino y base de datos compartida, cobro en línea con pasarela de pagos, recordatorios automáticos por WhatsApp y firma electrónica del convenio.

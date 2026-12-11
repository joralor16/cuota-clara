# Seguridad y comunicación de Cuota Clara

Escrito el 11 de diciembre de 2026. Primero la verdad: **ningún sistema es irrompible**. Lo que sí se puede diseñar es que robar o alterar algo exija que se pongan de acuerdo dos o más personas, que deje huella imposible de borrar y que alguien se entere en minutos. Ese es el objetivo.

## 1. Lo que ya tiene hoy la demostración

| Defensa | Qué hace |
|---|---|
| La app no toca el dinero | El vecino transfiere directo a la cuenta del condominio con su referencia; la app solo reconoce el pago. No hay saldo que robarle a la app. |
| Conciliación sin duplicados | Un mismo movimiento del banco no se registra dos veces; lo que no se reconoce queda marcado para revisión. |
| Libro de gastos sellado | Cada gasto lleva una huella SHA-256 encadenada con el anterior; cambiar un peso rompe la cadena y la app lo señala. |
| Candados de gasto | Nada en efectivo; arriba de un umbral, tres cotizaciones y declaración de no conflicto de interés. |
| Motor de reglas con 21 pruebas | El interés, el orden de aplicación de pagos y el quórum no dependen de una persona ni de la IA. |
| IA acotada | Solo redacta; nunca calcula ni decide. Sus entradas se validan campo por campo (no acepta instrucciones escondidas), hay límite de uso por visitante y plantilla de respaldo. |
| Cabeceras de seguridad | Política de contenido, conexión cifrada obligatoria, sin incrustarse en otros sitios, sin cámara, micrófono ni ubicación. |
| Sin secretos en el código | Ninguna llave vive en el repositorio. |
| Privacidad por diseño | Informes a vecinos sin nombres; aviso de privacidad en lenguaje sencillo. |

## 2. Lo que falta para usarla con dinero y personas reales (en orden)

### A. Identidad y permisos (lo primero)
1. **Cuenta por persona** con código de un solo uso al celular; sin contraseñas que se olviden o se roben.
2. **Papeles separados:** vecino, administrador, comité, caseta y abogado; cada quien ve solo lo suyo. La regla se aplica en la base de datos, no solo en la pantalla.
3. **Doble verificación obligatoria** para administrador, comité y abogado.
4. Cierre de sesión automático, aviso de «entraste desde un equipo nuevo» y lista de equipos con acceso.

### B. Dinero y movimientos (el corazón)
5. **Cuenta bancaria a nombre del condominio**, nunca de la administradora ni de una persona (art. 36, fracción XV: firmas mancomunadas con el Presidente del Comité de Vigilancia).
6. **Referencia única por departamento** con un proveedor de pagos regulado, para que cada depósito llegue identificado. La app sigue sin custodiar dinero.
7. **Regla de las dos llaves:** todo egreso lo captura una persona y lo autoriza otra; arriba de un monto, además el Comité.
8. **Cambio de cuenta bancaria blindado:** doble confirmación, espera de 48 horas y aviso a todos los vecinos antes de que surta efecto. Es el fraude más común: cambiar la cuenta que se muestra.
9. **Topes y alertas:** límite diario de egresos; aviso inmediato al Comité por gasto grande, proveedor nuevo, pago en fin de semana o partida que rebasa su presupuesto.
10. **Conciliación diaria** contra el estado de cuenta del banco, con diferencias a la vista del Comité.
11. **Libro sellado en el servidor**, con la huella del día enviada al Comité: ni el administrador ni el proveedor de la app pueden reescribir la historia.
12. **Comprobante fiscal** por cada cuota y por cada honorario del administrador (art. 35).

### C. Datos
13. Base de datos cifrada, con los datos de cada condominio separados entre sí.
14. Respaldos diarios y una prueba de restauración al mes.
15. Bitácora de quién vio y quién cambió qué.
16. Aviso de privacidad completo y derechos de acceso, corrección y borrado (art. 69 y ley federal de datos personales).
17. Revisión externa de seguridad antes de abrir a varios edificios.

### D. Documentos (el «drive» del condominio)
18. Almacén propio con permisos por papel: escritura, reglamento, actas, contratos, pólizas y comprobantes.
19. Enlaces que caducan y marca de agua con el nombre de quien descarga.
20. Huella digital de cada acta y contrato, para probar que no se cambiaron después de firmados.

### E. Comunicación
21. **WhatsApp oficial del condominio** (cuenta de empresa verificada): recibo al pagar, recordatorio amable, convocatoria con acuse, aviso de paquete y de visita.
22. **Asistente «Clara» en WhatsApp:** contesta saldo, fecha de pago, estado de un reporte y reservas, solo con los datos de quien pregunta y tras verificar su número. Lo legal y lo delicado lo pasa a una persona.
23. **Regla antifraude dicha a todos:** la app y el asistente nunca piden contraseñas ni datos bancarios, y la cuenta para pagar solo se consulta dentro de la app.
24. Notificación fehaciente de convocatorias con constancia (art. 30, fracción III), además del correo.
25. Canal de denuncia directo al Comité de Vigilancia, sin pasar por la administración.

## 3. Lo que NO conviene hacer
- Que la app reciba o guarde el dinero de los vecinos: la convierte en blanco y la mete en regulación financiera.
- Dejar que la IA calcule adeudos, redacte actas definitivas o conteste sola sobre temas legales.
- Guardar datos de tarjetas.
- Publicar listas de morosos.

## 4. Fundamento
Ley de Propiedad en Condominio de Inmuebles del Estado de Quintana Roo: art. 35 (comprobante del administrador), art. 36 fracciones VIII, IX, X y XV (gastos, recibos, estado de cuenta y firmas mancomunadas), art. 30 fracción III (notificación), art. 40 (Comité de Vigilancia) y art. 69 (datos personales). Las leyes federales de datos personales y de servicios de pago deben revisarse artículo por artículo antes del lanzamiento; aquí no se citan porque no se verificaron.

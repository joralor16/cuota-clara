"use client";
import { Encabezado, Tarjeta, Fundamento, Pie } from "@/components/ui";
import { CONDOMINIO } from "@/lib/datos";

const PUNTOS: [string, string][] = [
  ["¿Quién cuida tus datos?", `La administración del condominio ${CONDOMINIO.nombre} es la responsable de los datos. Cuota Clara es solo la herramienta que usa para llevar las cuentas.`],
  ["¿Qué datos se usan?", "Tu nombre, tu departamento, tu indiviso, tus cuotas, tus pagos, los reportes que envías y las visitas que autorizas. No se piden datos de salud, religión ni otros datos sensibles."],
  ["¿Para qué?", "Solo para administrar el condominio: cobrar y registrar cuotas, darte tus recibos y estados de cuenta, atender reportes, controlar accesos, convocar y documentar asambleas, y cobrar adeudos por las vías que marca la ley."],
  ["¿Quién ve qué?", "Tú ves únicamente tu cuenta. Los gastos del condominio los ven todos, porque son de todos. El detalle de quién debe solo lo ven la administración, el Comité de Vigilancia y la persona abogada del condominio. Los informes para vecinos salen sin nombres."],
  ["¿Con quién se comparten?", "Con nadie fuera del condominio, salvo que tú lo autorices por escrito o que una ley o una autoridad lo ordene (por ejemplo, un juzgado en un cobro)."],
  ["Tus derechos", "Puedes pedir ver tus datos, corregirlos, que se borren cuando ya no hagan falta u oponerte a un uso. Se pide por escrito a la administración, que debe contestarte."],
  ["Seguridad", "Cada movimiento de dinero queda en un libro sellado que delata cualquier alteración, y queda registro de quién hizo qué."],
];

export default function Privacidad() {
  return (
    <>
      <Encabezado rol="Privacidad" emoji="🔐" />
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-mar">Aviso de privacidad, en palabras sencillas 🔐</h1>
        <p className="rounded-2xl bg-sol/30 p-4 text-sm">
          <b>Esto es una demostración.</b> Aquí no hay datos de personas reales: todos los nombres, montos y proveedores son inventados y viven solo en tu navegador.
          En la demostración puedes cambiar de vecino con un botón para conocer la app; en un condominio real cada persona entra con su propia cuenta y ve solo lo suyo.
        </p>
        <Tarjeta>
          <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-extrabold text-mar">Modelo de aviso para un condominio real</h2><Fundamento clave="69" corto="Art. 69 de la Ley de Condominios" /></div>
          <dl className="mt-3 space-y-3">
            {PUNTOS.map(([t, d]) => (<div key={t}><dt className="font-bold">{t}</dt><dd className="text-[15px] text-black/70">{d}</dd></div>))}
          </dl>
        </Tarjeta>
        <p className="rounded-2xl bg-arena p-4 text-sm text-black/65">
          Este texto es un modelo de apoyo. Antes de usar la app con vecinos reales, la administración debe adoptar su aviso de privacidad completo conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares, revisado por una abogada o abogado.
        </p>
      </main>
      <Pie />
    </>
  );
}

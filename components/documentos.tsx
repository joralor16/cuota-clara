"use client";
import { CONDOMINIO, type Unidad, type Convenio } from "@/lib/datos";
import type { EstadoCuenta } from "@/lib/motor";
import { pesos, fechaBonita } from "@/lib/store";
import { NOMBRE_LEY } from "@/lib/ley";
import { Boton } from "./ui";

const Membrete = ({ titulo }: { titulo: string }) => (
  <div className="border-b-2 border-mar pb-3">
    <p className="text-xs font-bold uppercase tracking-widest text-mar/60">{CONDOMINIO.nombre} · {CONDOMINIO.ciudad}</p>
    <h3 className="text-2xl font-extrabold text-mar">{titulo}</h3>
  </div>
);
const Demo = () => (
  <p className="mt-4 rounded-xl bg-sol/25 p-3 text-xs">
    Documento de demostración con datos inventados. Antes de usarlo en un caso real debe revisarlo una abogada o abogado.
  </p>
);
export const Imprimir = ({ cerrar }: { cerrar: () => void }) => (
  <div className="no-imprimir mt-5 flex gap-2">
    <Boton onClick={() => window.print()}>🖨️ Imprimir o guardar PDF</Boton>
    <Boton tono="claro" onClick={cerrar}>Cerrar</Boton>
  </div>
);
const Firma = ({ quien, nota }: { quien: string; nota?: string }) => (
  <div className="flex-1 pt-10 text-center text-sm">
    <div className="border-t border-black/60 pt-1 font-bold">{quien}</div>
    {nota && <div className="text-xs text-black/55">{nota}</div>}
  </div>
);

export function Recibo({ unidad, monto, folio, fecha, cuenta }: { unidad: Unidad; monto: number; folio: string; fecha: string; cuenta: EstadoCuenta }) {
  const ap = cuenta.aplicaciones.find((a) => a.pago.id === folio);
  return (
    <div className="text-[15px]">
      <Membrete titulo="Recibo de pago" />
      <p className="mt-3">Folio <b>{folio.toUpperCase()}</b> · {fechaBonita(fecha)}</p>
      <p className="mt-2">Recibimos de <b>{unidad.titular}</b> ({unidad.nombre}) la cantidad de <b>{pesos(monto)}</b>, aplicada así (art. 43, segundo párrafo):</p>
      <ul className="mt-2 space-y-1">
        {ap && ap.aIntereses > 0 && <li className="flex justify-between"><span>Intereses moratorios</span><b>{pesos(ap.aIntereses)}</b></li>}
        {ap?.aCapital.map((c) => <li key={c.cargoId} className="flex justify-between gap-4"><span>{c.concepto}</span><b>{pesos(c.monto)}</b></li>)}
        {ap && ap.sobrante > 0 && <li className="flex justify-between"><span>Saldo a favor</span><b>{pesos(ap.sobrante)}</b></li>}
      </ul>
      <p className="mt-3 rounded-xl bg-arena p-3">Saldo en liquidación a tu cargo después de este pago: <b>{pesos(cuenta.total)}</b></p>
      <p className="mt-2 text-xs text-black/55">Recibo otorgado conforme al artículo 36, fracción IX, de la {NOMBRE_LEY}. No es un comprobante fiscal (CFDI).</p>
    </div>
  );
}

export function Constancia({ unidad, hoy }: { unidad: Unidad; hoy: string }) {
  return (
    <div className="text-[15px] leading-relaxed">
      <Membrete titulo="Constancia de no adeudo" />
      <p className="mt-4">
        La administración del condominio {CONDOMINIO.nombre} hace constar que, al {fechaBonita(hoy)}, la unidad de propiedad exclusiva <b>{unidad.nombre}</b>,
        a nombre de <b>{unidad.titular}</b>, <b>no registra adeudo</b> por cuotas de mantenimiento y administración, fondo de reserva ni cuotas extraordinarias.
      </p>
      <p className="mt-3">Se expide para los efectos del artículo 46 de la {NOMBRE_LEY}, que obliga al notario a exigirla a la parte vendedora en una compraventa.</p>
      <div className="mt-6 flex gap-6"><Firma quien="Administrador" nota="Firma requerida por el art. 46" /></div>
      <Demo />
    </div>
  );
}

export function ConvenioDoc({ unidad, convenio }: { unidad: Unidad; convenio: Convenio }) {
  return (
    <div className="text-[14.5px] leading-relaxed">
      <Membrete titulo="Convenio de reconocimiento de adeudo y pago en parcialidades" />
      <p className="mt-3">
        En {CONDOMINIO.ciudad}, el {fechaBonita(convenio.fecha)}, <b>{convenio.firmante}</b>, condómino de la unidad <b>{unidad.nombre}</b> del condominio {CONDOMINIO.nombre},
        y la administración del condominio, acuerdan:
      </p>
      <ol className="mt-3 list-decimal space-y-2 pl-5">
        <li><b>Reconocimiento.</b> El condómino reconoce deber <b>{pesos(convenio.adeudo)}</b>: {pesos(convenio.capital)} de cuotas vencidas y {pesos(convenio.intereses)} de intereses moratorios calculados a la fecha, a la tasa del Reglamento ({(CONDOMINIO.tasaMensual * 100).toFixed(0)} % mensual) y sin capitalizarlos (art. 43, primer párrafo).</li>
        <li><b>Pago.</b> Lo cubrirá en {convenio.parcialidades.length} parcialidades mensuales, además de pagar puntualmente sus cuotas corrientes:
          <table className="mt-2 w-full text-sm">
            <tbody>{convenio.parcialidades.map((p) => (
              <tr key={p.n} className="border-b border-black/10"><td className="py-1">Parcialidad {p.n}</td><td>{fechaBonita(p.fecha)}</td><td className="text-right font-bold">{pesos(p.monto)}</td></tr>
            ))}</tbody>
          </table>
        </li>
        <li><b>Aplicación de pagos.</b> Cada pago se aplicará en forma cronológica y en el orden del art. 43, segundo párrafo: multas, intereses, sanciones, gastos de abogados, cuotas ordinarias, cuotas extraordinarias y fondo de reserva.</li>
        <li><b>Espera.</b> Mientras el condómino cumpla, la administración no promoverá el cobro judicial de este adeudo.</li>
        <li><b>Incumplimiento.</b> Si deja de pagar una parcialidad, el plazo se da por vencido y el condominio podrá exigir de inmediato todo el saldo por la vía que corresponda (art. 43, tercer párrafo).</li>
        <li><b>Sin novación.</b> Este convenio no modifica las cuotas ni sustituye la obligación original; el adeudo sigue garantizado por la unidad (art. 49) y las cuotas no admiten compensación ni excepciones personales (art. 42, fracción I).</li>
      </ol>
      <div className="mt-4 flex gap-6">
        <Firma quien={convenio.firmante} nota="Condómino · firmado en la app" />
        <Firma quien="Administrador" nota="Art. 36, fracción VII" />
      </div>
      <p className="mt-4 rounded-xl bg-sol/25 p-3 text-xs">
        Formato de apoyo con datos inventados. Para que obligue, debe firmarlo el Administrador dentro de las facultades que le dio la Asamblea o el Reglamento, y conviene que lo revise una abogada o abogado.
      </p>
    </div>
  );
}

export function EstadoCuentaDoc({ unidad, cuenta, recibosPendientes = true }: { unidad: Unidad; cuenta: EstadoCuenta; recibosPendientes?: boolean }) {
  const abiertas = cuenta.lineas.filter((l) => (l.saldo > 0 && l.cargo.vence < cuenta.alDia) || l.interesPendiente > 0);
  return (
    <div className="text-[14px] leading-relaxed">
      <Membrete titulo="Estado de cuenta de adeudos" />
      <p className="mt-3">
        Unidad de propiedad exclusiva: <b>{unidad.nombre}</b> · Condómino: <b>{unidad.titular}</b> · Indiviso: {unidad.indiviso} % · Corte al <b>{fechaBonita(cuenta.alDia)}</b>
      </p>
      <p className="text-xs text-black/60">Interés moratorio del Reglamento: {(CONDOMINIO.tasaMensual * 100).toFixed(0)} % mensual, simple, no capitalizable (art. 43, primer párrafo).</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm [&_td]:pl-3 [&_th]:pl-3 [&_td:first-child]:pl-0 [&_th:first-child]:pl-0">
          <thead><tr className="border-b-2 border-mar text-left text-xs uppercase text-mar/70">
            <th className="py-1.5">Concepto</th><th>Venció</th><th className="text-right">Cuota</th><th className="text-right">Abonado</th><th className="text-right">Saldo</th><th className="text-right">Días</th><th className="text-right">Interés</th>
          </tr></thead>
          <tbody>
            {abiertas.map((l) => (
              <tr key={l.cargo.id} className="border-b border-black/10">
                <td className="py-1.5 pr-2">{l.cargo.concepto}</td><td className="whitespace-nowrap">{fechaBonita(l.cargo.vence)}</td>
                <td className="text-right">{pesos(l.cargo.monto)}</td><td className="text-right">{pesos(l.pagadoCapital)}</td>
                <td className="text-right font-bold">{pesos(l.saldo)}</td><td className="text-right">{l.diasMora}</td><td className="text-right">{pesos(l.interesPendiente)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={4} className="pt-2 text-right font-bold">Cuotas vencidas</td><td className="pt-2 text-right font-bold">{pesos(cuenta.capitalVencido)}</td><td /><td /></tr>
            <tr><td colSpan={4} className="text-right font-bold">Intereses moratorios</td><td className="text-right font-bold">{pesos(cuenta.interesPendiente)}</td><td /><td /></tr>
            <tr className="text-base"><td colSpan={4} className="text-right font-extrabold text-mar">Total del adeudo</td><td className="text-right font-extrabold text-mar">{pesos(cuenta.totalVencido)}</td><td /><td /></tr>
          </tfoot>
        </table>
      </div>
      {cuenta.aplicaciones.some((a) => a.aIntereses > 0) && (
        <p className="mt-2 text-xs text-black/60">
          Abonos recibidos y aplicados conforme al art. 43, segundo párrafo: {cuenta.aplicaciones.filter((a) => a.aIntereses > 0).map((a) =>
            `${fechaBonita(a.pago.fecha)}, ${pesos(a.pago.monto)} (${pesos(a.aIntereses)} a intereses y ${pesos(a.pago.monto - a.aIntereses - a.sobrante)} a cuotas)`).join("; ")}.
        </p>
      )}
      <p className="mt-3 text-xs">
        Se emite para los efectos del artículo 43, tercer párrafo, de la {NOMBRE_LEY}. Existen {cuenta.ordinariasPendientes} cuotas ordinarias y {cuenta.extraordinariasPendientes} extraordinarias vencidas y pendientes de pago.
      </p>
      <div className="mt-2 flex gap-6">
        <Firma quien="Administrador" nota="Suscribe (art. 43)" />
        <Firma quien="Presidente del Comité de Vigilancia" nota="Suscribe (art. 43)" />
      </div>
      {recibosPendientes && (
        <div className="mt-6">
          <h4 className="font-extrabold text-mar">Anexo: recibos pendientes de pago</h4>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {abiertas.filter((l) => l.saldo > 0).map((l) => (
              <div key={l.cargo.id} className="rounded-xl border border-dashed border-black/30 p-3 text-xs">
                <b>Recibo pendiente {l.cargo.id}</b><br />{l.cargo.concepto}<br />{unidad.nombre} · vence {fechaBonita(l.cargo.vence)}<br />Importe por cubrir: <b>{pesos(l.saldo)}</b>
              </div>
            ))}
          </div>
        </div>
      )}
      <Demo />
    </div>
  );
}

"use client";
import { Pasos } from "@/components/guia";
import { useEffect, useState } from "react";
import { Encabezado, Tarjeta, Boton, Pie } from "@/components/ui";
import { useTienda, fechaBonita, ahoraISO } from "@/lib/store";
import { EQUIPOS, AMENIDADES, TURNOS } from "@/lib/datos";
import { estadoSLA, proximoServicio, puedeReservar, HORAS_SLA, type Prioridad } from "@/lib/motor";

const PRIO: Record<Prioridad, { emoji: string; nombre: string; color: string }> = {
  emergencia: { emoji: "🚨", nombre: "Emergencia", color: "bg-red-100 text-red-700" },
  urgente: { emoji: "⚠️", nombre: "Urgente", color: "bg-amber-100 text-amber-800" },
  normal: { emoji: "🔧", nombre: "Normal", color: "bg-sky-100 text-sky-800" },
};
const PESTANAS = ["🔧 Reportes", "🗓️ Mantenimiento", "🚪 Accesos", "📅 Reservas", "📦 Paquetes"];

export default function Operacion() {
  const t = useTienda();
  const { datos, hoy } = t;
  const [tab, setTab] = useState(0);
  const [ahora, setAhora] = useState("2026-12-11T12:00");
  useEffect(() => { setAhora(ahoraISO()); const i = setInterval(() => setAhora(ahoraISO()), 30000); return () => clearInterval(i); }, []);
  const [nuevo, setNuevo] = useState({ titulo: "", prioridad: "normal" as Prioridad, unidadId: "101" });
  const [codigo, setCodigo] = useState("");
  const [resultado, setResultado] = useState<null | boolean>(null);
  const [rv, setRv] = useState({ unidadId: "101", amenidad: "Palapa", fecha: "", turno: "Tarde" });
  const [pq, setPq] = useState({ unidadId: "101", descripcion: "" });

  const tickets = datos.tickets.map((k) => ({ k, s: estadoSLA(k.creado, k.prioridad, ahora, k.resuelto) }));
  const cerrados = tickets.filter((x) => x.k.estado === "resuelto");
  const aTiempo = cerrados.length ? Math.round((cerrados.filter((x) => x.s.aTiempo).length / cerrados.length) * 100) : 100;
  const equipos = EQUIPOS.map((e) => ({ e, p: proximoServicio(datos.servicios[e.id] ?? "2026-01-01", e.cada, hoy) }));
  const prev = Math.round((equipos.filter((x) => x.p.alDia).length / equipos.length) * 100);
  const campo = "rounded-xl border-2 border-black/10 bg-white px-3 py-2.5 outline-none focus:border-mar";

  return (
    <>
      <Encabezado rol="Operación" emoji="🛠️" />
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-mar">El edificio, funcionando 🛠️</h1>
          <p className="text-black/60">Lo que se rompe se reporta en un toque y tiene reloj; lo que no debe romperse tiene calendario; y nadie entra sin pase.</p>
        </div>
        <Pasos titulo="Aquí el edificio se mantiene funcionando" pasos={[["🔧", "Anota lo que se descompuso: empieza a correr su reloj."], ["🗓️", "Revisa qué mantenimiento toca y márcalo como hecho."], ["🚪", "Valida el código de las visitas y aparta espacios."]]} />
        <div className="grid grid-cols-3 gap-3">
          {[["Reportes resueltos a tiempo", `${aTiempo}%`, aTiempo >= 90], ["Mantenimiento preventivo al día", `${prev}%`, prev === 100], ["Reportes abiertos", String(tickets.length - cerrados.length), tickets.length - cerrados.length <= 2]].map(([n, v, ok]) => (
            <div key={n as string} className="rounded-2xl bg-white p-3 sm:p-4"><div className="text-xs font-semibold text-black/50">{n}</div><div className={`text-2xl font-extrabold sm:text-3xl ${ok ? "text-mar" : "text-coral"}`}>{ok ? "🟢" : "🟡"} {v}</div></div>
          ))}
        </div>
        <div className="flex gap-1.5 overflow-x-auto">{PESTANAS.map((p, i) => <button key={p} onClick={() => setTab(i)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${i === tab ? "bg-mar text-white" : "bg-white hover:bg-menta"}`}>{p}</button>)}</div>

        {tab === 0 && (
          <>
            <Tarjeta>
              <h2 className="text-lg font-extrabold text-mar">Nuevo reporte</h2>
              <form className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (nuevo.titulo.trim().length < 4) return; t.reportar(nuevo); setNuevo({ ...nuevo, titulo: "" }); }}>
                <input className={`${campo} min-w-0 flex-1 basis-60`} placeholder="¿Qué pasó? Ej. No sirve la luz de la entrada" value={nuevo.titulo} onChange={(e) => setNuevo({ ...nuevo, titulo: e.target.value })} />
                <select className={campo} value={nuevo.unidadId} onChange={(e) => setNuevo({ ...nuevo, unidadId: e.target.value })}>{datos.unidades.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</select>
                <div className="flex gap-1">{(Object.keys(PRIO) as Prioridad[]).map((p) => (
                  <button type="button" key={p} onClick={() => setNuevo({ ...nuevo, prioridad: p })} className={`rounded-xl px-3 py-2 text-sm font-bold ${nuevo.prioridad === p ? "bg-mar text-white" : "bg-black/5"}`}>{PRIO[p].emoji} {PRIO[p].nombre}</button>
                ))}</div>
                <Boton type="submit" tono="coral" disabled={nuevo.titulo.trim().length < 4}>Reportar</Boton>
              </form>
              <p className="mt-2 text-xs text-black/50">Compromiso de atención: emergencia {HORAS_SLA.emergencia} horas · urgente {HORAS_SLA.urgente} horas · normal {HORAS_SLA.normal} horas.</p>
            </Tarjeta>
            <Tarjeta>
              <h2 className="text-lg font-extrabold text-mar">Reportes</h2>
              <ul className="mt-2 space-y-2">
                {tickets.map(({ k, s }) => (
                  <li key={k.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-arena p-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${PRIO[k.prioridad].color}`}>{PRIO[k.prioridad].emoji} {PRIO[k.prioridad].nombre}</span>
                    <span className="min-w-0 flex-1 basis-56"><b className="block">{k.titulo}</b><span className="text-xs text-black/50">{k.id} · Depa {k.unidadId} · {fechaBonita(k.creado.slice(0, 10))} {k.creado.slice(11)}</span></span>
                    <span className={`text-sm font-bold ${s.aTiempo ? "text-mar" : "text-red-600"}`}>
                      {k.estado === "resuelto" ? (s.aTiempo ? `✅ Resuelto en ${s.usadas} h` : `⏰ Resuelto tarde (${s.usadas} h de ${s.limite})`) : s.aTiempo ? `⏳ Quedan ${s.restantes} h` : `⏰ Vencido hace ${-s.restantes} h`}
                    </span>
                    {k.estado !== "resuelto" && (
                      <span className="flex gap-1">
                        {k.estado === "abierto" && <button onClick={() => t.moverTicket(k.id, "en proceso")} className="rounded-full bg-white px-3 py-1.5 text-xs font-bold">Atender</button>}
                        <button onClick={() => t.moverTicket(k.id, "resuelto")} className="rounded-full bg-mar px-3 py-1.5 text-xs font-bold text-white">Resuelto ✓</button>
                      </span>
                    )}
                    {k.estado === "en proceso" && <span className="rounded-full bg-sol/50 px-2 py-1 text-xs font-bold">En proceso</span>}
                  </li>
                ))}
              </ul>
            </Tarjeta>
          </>
        )}

        {tab === 1 && (
          <Tarjeta>
            <h2 className="text-lg font-extrabold text-mar">Calendario de mantenimiento preventivo</h2>
            <p className="text-sm text-black/55">Cada equipo tiene su frecuencia. Lo atrasado se pone en rojo antes de que se descomponga y cueste más.</p>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {equipos.map(({ e, p }) => (
                <li key={e.id} className={`flex items-center gap-3 rounded-2xl p-3 ${p.alDia ? "bg-menta/50" : "bg-red-50"}`}>
                  <span className="text-2xl">{e.emoji}</span>
                  <span className="flex-1"><b className="block">{e.nombre}</b><span className="text-xs text-black/55">{e.frecuencia} · último: {fechaBonita(datos.servicios[e.id])} · {p.alDia ? (p.faltan === 0 ? "toca hoy" : `faltan ${p.faltan} días`) : `atrasado ${-p.faltan} días`}</span></span>
                  {p.alDia && p.faltan > 0 ? <span className="text-xl">✅</span> : <button onClick={() => t.servicioHecho(e.id)} className="rounded-full bg-mar px-3 py-1.5 text-xs font-bold text-white">Hecho hoy</button>}
                </li>
              ))}
            </ul>
          </Tarjeta>
        )}

        {tab === 2 && (
          <div className="grid gap-4 md:grid-cols-2">
            <Tarjeta>
              <h2 className="text-lg font-extrabold text-mar">Caseta: validar un pase</h2>
              <p className="text-sm text-black/55">El vecino invita desde su celular y la visita llega con un código de seis números.</p>
              <div className="mt-3 flex gap-2">
                <input className={`${campo} w-40 text-center text-2xl font-extrabold tracking-widest`} inputMode="numeric" maxLength={6} placeholder="000000" value={codigo} onChange={(e) => { setCodigo(e.target.value.replace(/\D/g, "")); setResultado(null); }} />
                <Boton disabled={codigo.length !== 6} onClick={() => setResultado(t.registrarEntrada(codigo))}>Validar</Boton>
              </div>
              {resultado !== null && <p className={`mt-3 rounded-2xl p-3 text-lg font-extrabold ${resultado ? "bg-menta text-mar" : "bg-red-50 text-red-700"}`}>{resultado ? "✅ Pase válido: puede entrar" : "⛔ Código no válido o ya usado"}</p>}
            </Tarjeta>
            <Tarjeta>
              <h2 className="text-lg font-extrabold text-mar">Pases de hoy</h2>
              <ul className="mt-2 space-y-2">
                {datos.visitas.map((v) => (
                  <li key={v.id} className="flex items-center gap-3 rounded-2xl bg-arena p-3"><span className="text-xl">{v.entro ? "✅" : "🎟️"}</span><span className="flex-1"><b>{v.nombre}</b><span className="block text-xs text-black/50">Va al Depa {v.unidadId} · {fechaBonita(v.fecha)}</span></span><span className="font-mono text-lg font-extrabold tracking-widest">{v.codigo}</span></li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-black/50">Queda registro de quién autorizó cada entrada. Los datos de las visitas solo los ve la administración (art. 69).</p>
            </Tarjeta>
          </div>
        )}
        {tab === 3 && (() => {
          const nueva = { ...rv, fecha: rv.fecha || hoy };
          const r = puedeReservar(nueva, datos.reservas, hoy);
          return (
            <div className="grid gap-4 md:grid-cols-2">
              <Tarjeta>
                <h2 className="text-lg font-extrabold text-mar">Apartar un espacio común</h2>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {AMENIDADES.map((a) => <button key={a.nombre} onClick={() => setRv({ ...rv, amenidad: a.nombre })} className={`rounded-2xl p-3 text-left font-bold ${rv.amenidad === a.nombre ? "bg-mar text-white" : "bg-arena"}`}><span className="text-2xl">{a.emoji}</span><br />{a.nombre}</button>)}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  <input type="date" min={hoy} value={nueva.fecha} onChange={(e) => setRv({ ...rv, fecha: e.target.value })} className={campo} />
                  <select className={campo} value={rv.turno} onChange={(e) => setRv({ ...rv, turno: e.target.value })}>{TURNOS.map((x) => <option key={x}>{x}</option>)}</select>
                  <select className={campo} value={rv.unidadId} onChange={(e) => setRv({ ...rv, unidadId: e.target.value })}>{datos.unidades.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</select>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3"><Boton tono="coral" disabled={!r.ok} onClick={() => t.reservar(nueva)}>Apartar</Boton>{!r.ok && <span className="text-sm font-bold text-coral">{r.motivo}</span>}</div>
                <p className="mt-2 text-xs text-black/50">Reglas iguales para todos: sin empalmes y máximo dos reservas vigentes por hogar. Las condiciones de uso las fija el Reglamento del condominio.</p>
              </Tarjeta>
              <Tarjeta>
                <h2 className="text-lg font-extrabold text-mar">Calendario de reservas</h2>
                <ul className="mt-2 space-y-2">{[...datos.reservas].sort((a, b) => a.fecha.localeCompare(b.fecha)).map((x) => (
                  <li key={x.id} className="flex items-center gap-3 rounded-2xl bg-arena p-3"><span className="text-2xl">{AMENIDADES.find((a) => a.nombre === x.amenidad)?.emoji}</span><span className="flex-1"><b>{x.amenidad}</b><span className="block text-xs text-black/50">{fechaBonita(x.fecha)} · {x.turno} · Depa {x.unidadId}</span></span><button onClick={() => t.cancelarReserva(x.id)} className="rounded-full px-2 text-black/40 hover:bg-white">✕</button></li>
                ))}</ul>
              </Tarjeta>
            </div>
          );
        })()}

        {tab === 4 && (
          <div className="grid gap-4 md:grid-cols-2">
            <Tarjeta>
              <h2 className="text-lg font-extrabold text-mar">Caseta: llegó un paquete</h2>
              <form className="mt-2 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (pq.descripcion.trim().length < 3) return; t.recibirPaquete(pq.unidadId, pq.descripcion.trim()); setPq({ ...pq, descripcion: "" }); }}>
                <select className={campo} value={pq.unidadId} onChange={(e) => setPq({ ...pq, unidadId: e.target.value })}>{datos.unidades.map((u) => <option key={u.id} value={u.id}>{u.nombre}</option>)}</select>
                <input className={`${campo} min-w-0 flex-1`} placeholder="Ej. Caja chica, sobre…" value={pq.descripcion} onChange={(e) => setPq({ ...pq, descripcion: e.target.value })} />
                <Boton type="submit" disabled={pq.descripcion.trim().length < 3}>Registrar y avisar</Boton>
              </form>
              <p className="mt-2 text-xs text-black/50">El vecino lo ve al instante en su celular y queda registro de quién lo recibió y cuándo se entregó.</p>
            </Tarjeta>
            <Tarjeta>
              <h2 className="text-lg font-extrabold text-mar">Paquetes en caseta</h2>
              <ul className="mt-2 space-y-2">{datos.paquetes.map((x) => (
                <li key={x.id} className="flex items-center gap-3 rounded-2xl bg-arena p-3"><span className="text-2xl">{x.entregado ? "✅" : "📦"}</span><span className="flex-1"><b>{x.descripcion}</b><span className="block text-xs text-black/50">Depa {x.unidadId} · llegó el {fechaBonita(x.fecha)}</span></span>{!x.entregado && <button onClick={() => t.entregarPaquete(x.id)} className="rounded-full bg-mar px-3 py-1.5 text-xs font-bold text-white">Entregado</button>}</li>
              ))}</ul>
            </Tarjeta>
          </div>
        )}
      </main>
      <Pie />
    </>
  );
}

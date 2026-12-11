"use client";
import { Pasos } from "@/components/guia";
import { useMemo, useState } from "react";
import { Encabezado, Tarjeta, Boton, Modal, Fundamento, Confeti, Dona, Pie } from "@/components/ui";
import { Recibo, Constancia, ConvenioDoc, Imprimir } from "@/components/documentos";
import { useTienda, pesos, fechaBonita } from "@/lib/store";
import { CONDOMINIO, CATEGORIAS, OPCIONES_VOTO, DOCUMENTOS, AMENIDADES, mesBonito, type Convenio } from "@/lib/datos";
import Link from "next/link";
import { repartirCuota, rachaPuntual, planDePagos } from "@/lib/motor";
import { redactar } from "@/lib/textos";

const MEDALLAS = [
  { meses: 3, emoji: "🥉", nombre: "Vecino puntual" },
  { meses: 6, emoji: "🥈", nombre: "Vecino estrella" },
  { meses: 12, emoji: "🥇", nombre: "Vecino de oro" },
];

export default function Vecino() {
  const t = useTienda();
  const { datos, hoy } = t;
  const [uid, setUid] = useState("103");
  const unidad = datos.unidades.find((u) => u.id === uid)!;
  const cuenta = t.cuenta(uid);
  const convenio = datos.convenios.find((c) => c.unidadId === uid);
  const racha = rachaPuntual(uid, datos.cargos, datos.pagos, hoy, CONDOMINIO.tasaMensual);
  const pendientes = cuenta.lineas.filter((l) => l.saldo > 0);
  const moroso = cuenta.ordinariasPendientes >= 2 || cuenta.interesPendiente > 100;

  const [fiesta, setFiesta] = useState(0);
  const [recibo, setRecibo] = useState<{ folio: string; monto: number } | null>(null);
  const [verConstancia, setVerConstancia] = useState(false);
  const [asistente, setAsistente] = useState(false);
  const [verConvenio, setVerConvenio] = useState<Convenio | null>(null);
  const [facil, setFacil] = useState<{ texto: string; conIA: boolean } | null>(null);
  const [pensando, setPensando] = useState(false);
  const [reporte, setReporte] = useState("");
  const [visita, setVisita] = useState("");

  const meses = useMemo(() => [...new Set(datos.gastos.map((g) => g.fecha.slice(0, 7)))].sort().slice(-3).reverse(), [datos.gastos]);
  const [mes, setMes] = useState(hoy.slice(0, 7));
  const mesVisto = meses.includes(mes) ? mes : meses[0];
  const gastosMes = datos.gastos.filter((g) => g.fecha.startsWith(mesVisto));
  const reparto = repartirCuota(unidad.cuota, gastosMes);
  const [catAbierta, setCatAbierta] = useState<string | null>(null);

  const alCorrienteTodos = datos.unidades.filter((u) => t.cuenta(u.id).alCorriente).length;
  const conteoVotos = OPCIONES_VOTO.map((o) => ({ ...o, votos: Object.values(datos.votos).filter((v) => v === o.id).length }));
  const totalVotos = Object.keys(datos.votos).length || 1;
  const puedeVotar = cuenta.alCorriente || !!convenio;

  const pagar = (monto: number) => {
    const folio = t.pagar(uid, monto);
    setRecibo({ folio, monto });
    setFiesta((n) => n + 1);
  };
  const explicar = async () => {
    setPensando(true);
    setFacil(await redactar({
      tipo: "explicar", nombre: unidad.titular, total: pesos(cuenta.total), capital: pesos(cuenta.capitalPendiente),
      intereses: pesos(cuenta.interesPendiente), meses: pendientes.length, alCorriente: cuenta.sinPendientes,
    }));
    setPensando(false);
  };

  return (
    <>
      <Encabezado rol="Vecino" emoji="🏡" />
      <Confeti activo={fiesta} />
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-5">
        <div className="no-imprimir flex items-center gap-2 overflow-x-auto pb-1 text-sm">
          <span className="shrink-0 rounded-full bg-sol/40 px-2 py-1 text-xs font-bold">🧪 Solo en la demostración</span>
          <span className="shrink-0 font-semibold text-black/50">ver como:</span>
          {datos.unidades.filter((u) => ["101", "103", "204", "302", "401"].includes(u.id)).map((u) => (
            <button key={u.id} onClick={() => { setUid(u.id); setFacil(null); }}
              className={`shrink-0 rounded-full px-3 py-1.5 font-bold transition ${u.id === uid ? "bg-mar text-white" : "bg-white hover:bg-menta"}`}>
              {u.titular} · {u.id}
            </button>
          ))}
        </div>

        {/* 1. Cómo voy */}
        <Tarjeta className={cuenta.sinPendientes ? "!bg-mar text-white" : "!bg-white"} key={uid + cuenta.total}>
          <p className={`text-sm font-semibold ${cuenta.sinPendientes ? "text-white/70" : "text-black/50"}`}>Hola, {unidad.titular} 👋 · {unidad.nombre}</p>
          {cuenta.sinPendientes ? (
            <>
              <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">¡Estás al corriente! 🎉</h1>
              <p className="mt-2 text-white/80">No debes nada. Gracias a ti, el condominio brilla y tu departamento vale más.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Boton tono="sol" onClick={() => setVerConstancia(true)}>📄 Mi constancia de no adeudo</Boton>
                <a href="#cuota" className="rounded-2xl bg-white/10 px-5 py-3 font-bold hover:bg-white/20">Ver a dónde fue mi cuota ↓</a>
              </div>
            </>
          ) : (
            <>
              <h1 className="mt-2 text-lg font-bold text-black/60">{moroso ? "Vamos a ponerte al corriente, sin pena" : cuenta.alCorriente ? "Tu cuota de este mes ya está lista para pagar" : "Te falta poquito"}</h1>
              <div className="mt-1 text-5xl font-extrabold tracking-tight text-mar sm:text-6xl">{pesos(cuenta.total)}</div>
              <p className="mt-2 text-[15px] text-black/60">
                {pendientes.length} {pendientes.length === 1 ? "cuota pendiente" : "cuotas pendientes"} ({pesos(cuenta.capitalPendiente)})
                {cuenta.interesPendiente > 0 && <> + {pesos(cuenta.interesPendiente)} de intereses por retraso</>}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {cuenta.interesPendiente > 0 && <Fundamento clave="43-1" corto="¿Cómo se calcula el interés?" />}
                <Fundamento clave="43-2" corto="¿En qué orden se aplica mi pago?" />
              </div>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <Boton tono="coral" className="late !py-4 !text-lg" onClick={() => pagar(cuenta.total)}>💚 Pagar {pesos(cuenta.total)}</Boton>
                {moroso
                  ? <Boton tono="mar" className="!py-4 !text-lg" onClick={() => setAsistente(true)}>🤝 Pagar poco a poco</Boton>
                  : <Boton tono="claro" className="!py-4" onClick={explicar} disabled={pensando}>{pensando ? "Pensando…" : "🧒 Explícamelo fácil"}</Boton>}
              </div>
              {moroso && <button onClick={explicar} disabled={pensando} className="mt-3 text-sm font-bold text-mar underline">{pensando ? "Pensando…" : "🧒 Explícamelo fácil"}</button>}
              <p className="mt-3 text-xs text-black/40">Pago de demostración: no se mueve dinero real.</p>
            </>
          )}
          {facil && (
            <div className="entra mt-4 rounded-2xl bg-menta p-4 text-[15px] text-tinta">
              <p className="whitespace-pre-line">{facil.texto}</p>
              <p className="mt-2 text-xs font-bold text-mar/60">{facil.conIA ? "✨ Explicado con IA (los números los calculó el motor, no la IA)" : "📝 Explicación de plantilla (sin IA)"}</p>
            </div>
          )}
          {convenio && !cuenta.alCorriente && (
            <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-menta p-4 text-tinta">
              <span className="text-2xl">🤝</span>
              <div className="flex-1 text-sm"><b>Tienes un convenio firmado.</b> Próximo pago: {pesos(convenio.parcialidades[0].monto)} el {fechaBonita(convenio.parcialidades[0].fecha)}.</div>
              <Boton tono="claro" onClick={() => setVerConvenio(convenio)}>Ver convenio</Boton>
              <Boton tono="coral" onClick={() => pagar(convenio.parcialidades[0].monto)}>Pagar parcialidad</Boton>
            </div>
          )}
        </Tarjeta>

        <Pasos titulo="Aquí ves tu dinero y pagas" pasos={[["💚", "Toca el botón grande para pagar tu cuota."], ["🔎", "Toca «Mi dinero» para ver en qué se gastó."], ["🔧", "Si algo falla o viene una visita, toca su dibujo."]]} cerrada />
        {/* Botones grandes: todo a un toque, sin leer menús */}
        <nav className="no-imprimir grid grid-cols-5 gap-2">
          {[["#cuota", "🔎", "Mi dinero"], ["#ayuda", "🔧", "Reportar"], ["#ayuda", "🎟️", "Visitas"], ["#papeles", "📂", "Papeles"], ["#voz", "🗳️", "Opinar"]].map(([h, e, n]) => (
            <a key={n} href={h} className="flex flex-col items-center gap-1 rounded-2xl bg-white p-2.5 text-center shadow-sm transition active:scale-95 hover:bg-menta sm:p-3">
              <span className="text-3xl sm:text-4xl">{e}</span><span className="text-[11px] font-extrabold text-mar sm:text-sm">{n}</span>
            </a>
          ))}
        </nav>

        {/* 2. Racha */}
        <Tarjeta>
          <div className="flex items-center gap-4">
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-sol/30 text-3xl">🔥</div>
            <div className="flex-1">
              <h2 className="text-xl font-extrabold text-mar">{racha > 0 ? `${racha} ${racha === 1 ? "mes seguido" : "meses seguidos"} pagando a tiempo` : "Tu racha empieza con tu próximo pago a tiempo"}</h2>
              <p className="text-sm text-black/55">Cada mes puntual suma. Quien está al corriente conserva su voto en la asamblea.</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {MEDALLAS.map((m) => {
              const ganada = racha >= m.meses;
              return (
                <div key={m.meses} className={`rounded-2xl p-3 text-center ${ganada ? "bg-menta" : "bg-black/[.04]"}`}>
                  <div className={`text-3xl ${ganada ? "" : "opacity-30 grayscale"}`}>{m.emoji}</div>
                  <div className="mt-1 text-sm font-bold">{m.nombre}</div>
                  <div className="text-xs text-black/50">{ganada ? "¡Ganada!" : `Faltan ${m.meses - racha} meses`}</div>
                </div>
              );
            })}
          </div>
          <div className="mt-3"><Fundamento clave="32" corto="Mi voto y mis cuotas" /></div>
        </Tarjeta>

        {/* 3. A dónde fue mi cuota */}
        <Tarjeta id="cuota" className="scroll-mt-24">
          <figure className="relative -mx-5 -mt-5 mb-4 overflow-hidden rounded-t-3xl sm:-mx-6 sm:-mt-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/vecino.jpg" alt="Una familia mira su cuota repartida en rebanadas de colores" width={1344} height={768} loading="lazy" className="h-40 w-full object-cover object-[30%_40%] sm:h-56" />
            <figcaption className="absolute bottom-2 right-3 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-semibold text-white">🤖 Imagen hecha con IA</figcaption>
          </figure>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl font-extrabold tracking-tight text-mar">¿A dónde fue mi cuota?</h2>
            <Fundamento clave="36-X" corto="Es tu derecho" />
          </div>
          <p className="mt-1 text-sm text-black/55">Tu cuota de {pesos(unidad.cuota)}, peso por peso. Toca cada renglón para ver el comprobante.</p>
          <div className="no-imprimir mt-3 flex gap-2">
            {meses.map((m) => (
              <button key={m} onClick={() => setMes(m)} className={`rounded-full px-3 py-1.5 text-sm font-bold capitalize ${m === mesVisto ? "bg-mar text-white" : "bg-black/5"}`}>{mesBonito(m)}</button>
            ))}
          </div>
          <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row sm:items-start">
            <Dona partes={reparto.map((r) => ({ valor: r.tuParte, color: CATEGORIAS[r.categoria]?.color ?? "#999" }))}
              centro={<div><div className="text-xs font-semibold text-black/45">Tu cuota</div><div className="text-2xl font-extrabold text-mar">{pesos(unidad.cuota)}</div></div>} />
            <ul className="w-full space-y-1.5">
              {reparto.map((r) => {
                const cat = CATEGORIAS[r.categoria];
                const abierta = catAbierta === r.categoria;
                return (
                  <li key={r.categoria}>
                    <button onClick={() => setCatAbierta(abierta ? null : r.categoria)} className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left hover:bg-arena">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl" style={{ background: `${cat?.color}22` }}>{cat?.emoji}</span>
                      <span className="flex-1">
                        <span className="block font-bold">{r.categoria}</span>
                        <span className="block h-1.5 overflow-hidden rounded-full bg-black/5"><span className="block h-full rounded-full" style={{ width: `${r.porcentaje * 100}%`, background: cat?.color }} /></span>
                      </span>
                      <span className="text-right"><span className="block text-lg font-extrabold">{pesos(r.tuParte)}</span><span className="block text-xs text-black/45">{(r.porcentaje * 100).toFixed(0)} %</span></span>
                    </button>
                    {abierta && gastosMes.filter((g) => g.categoria === r.categoria).map((g) => (
                      <div key={g.id} className="entra mb-1 ml-14 rounded-xl border border-dashed border-mar/25 bg-arena p-3 text-sm">
                        <b>🧾 {g.concepto}</b><br />
                        El condominio pagó {pesos(g.monto)} a {g.proveedor} el {fechaBonita(g.fecha)}.<br />
                        <span className="text-xs text-black/55">Comprobante {g.folio}</span>
                      </div>
                    ))}
                  </li>
                );
              })}
            </ul>
          </div>
        </Tarjeta>

        {/* 4. Lo que logramos juntos */}
        <Tarjeta>
          <h2 className="text-2xl font-extrabold tracking-tight text-mar">Lo que logramos juntos</h2>
          <div className="mt-2 rounded-2xl bg-menta p-4">
            <div className="flex items-end justify-between"><span className="font-bold">{alCorrienteTodos} de {datos.unidades.length} hogares al corriente</span><span className="text-2xl font-extrabold text-mar">{Math.round((alCorrienteTodos / datos.unidades.length) * 100)} %</span></div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-white"><div className="h-full rounded-full bg-mar transition-all duration-700" style={{ width: `${(alCorrienteTodos / datos.unidades.length) * 100}%` }} /></div>
          </div>
          <ul className="mt-3 divide-y divide-black/5">
            {datos.avisos.slice(0, 6).map((a) => (
              <li key={a.id} className="flex gap-3 py-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-arena text-2xl">{a.emoji}</span>
                <div><p className="font-bold leading-snug">{a.titulo}</p><p className="text-sm text-black/60">{a.texto}</p><p className="mt-0.5 text-xs text-black/35">{fechaBonita(a.fecha)}</p></div>
              </li>
            ))}
          </ul>
        </Tarjeta>

        {/* 4b. Reportar e invitar */}
        <div id="ayuda" className="grid scroll-mt-24 gap-4 sm:grid-cols-2">
          <Tarjeta>
            <h2 className="text-xl font-extrabold text-mar">🔧 ¿Algo no funciona?</h2>
            <p className="text-sm text-black/55">Repórtalo en un toque. Tiene reloj: lo normal se atiende en 72 horas.</p>
            <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (reporte.trim().length < 4) return; t.reportar({ unidadId: uid, titulo: reporte.trim(), prioridad: "normal" }); setReporte(""); }}>
              <input value={reporte} onChange={(e) => setReporte(e.target.value)} placeholder="Ej. Foco fundido en el pasillo" className="min-w-0 flex-1 rounded-xl border-2 border-black/10 px-3 py-2.5 outline-none focus:border-mar" />
              <Boton type="submit" disabled={reporte.trim().length < 4}>Enviar</Boton>
            </form>
            <ul className="mt-2 space-y-1 text-sm">{datos.tickets.filter((k) => k.unidadId === uid).slice(0, 3).map((k) => (
              <li key={k.id} className="flex justify-between gap-2 rounded-xl bg-arena px-3 py-2"><span className="truncate">{k.titulo}</span><b className="shrink-0">{k.estado === "resuelto" ? "✅ Resuelto" : k.estado === "en proceso" ? "🛠️ En proceso" : "📨 Recibido"}</b></li>
            ))}</ul>
          </Tarjeta>
          <Tarjeta>
            <h2 className="text-xl font-extrabold text-mar">🎟️ Invitar a una visita</h2>
            <p className="text-sm text-black/55">Escribe su nombre y dale el código. La caseta lo valida al llegar.</p>
            <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (visita.trim().length < 3) return; t.invitar(uid, visita.trim()); setVisita(""); }}>
              <input value={visita} onChange={(e) => setVisita(e.target.value)} placeholder="Nombre de tu visita" className="min-w-0 flex-1 rounded-xl border-2 border-black/10 px-3 py-2.5 outline-none focus:border-mar" />
              <Boton type="submit" disabled={visita.trim().length < 3}>Crear pase</Boton>
            </form>
            <ul className="mt-2 space-y-1 text-sm">{datos.visitas.filter((v) => v.unidadId === uid).slice(0, 3).map((v) => (
              <li key={v.id} className="flex items-center justify-between gap-2 rounded-xl bg-menta px-3 py-2"><span className="truncate">{v.entro ? "✅" : "🎟️"} {v.nombre}</span><b className="font-mono text-lg tracking-widest">{v.codigo}</b></li>
            ))}</ul>
          </Tarjeta>
        </div>

        {/* 4c. Mi edificio */}
        {(datos.paquetes.some((p) => p.unidadId === uid && !p.entregado) || datos.reservas.some((r) => r.unidadId === uid)) && (
          <Tarjeta className="!bg-menta">
            {datos.paquetes.filter((p) => p.unidadId === uid && !p.entregado).map((p) => <p key={p.id} className="font-bold">📦 Tienes un paquete en caseta: {p.descripcion}</p>)}
            {datos.reservas.filter((r) => r.unidadId === uid).map((r) => <p key={r.id} className="font-bold">{AMENIDADES.find((a) => a.nombre === r.amenidad)?.emoji} Apartaste: {r.amenidad} · {fechaBonita(r.fecha)} · {r.turno}</p>)}
          </Tarjeta>
        )}
        <Tarjeta id="papeles" className="scroll-mt-24">
          <div className="flex flex-wrap items-center gap-2"><h2 className="text-2xl font-extrabold tracking-tight text-mar">Los papeles de mi edificio</h2><Fundamento clave="36-III" corto="Puedo consultarlos siempre" /></div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">{DOCUMENTOS.map((d) => (
            <li key={d.nombre} className="flex items-start gap-3 rounded-2xl bg-arena p-3"><span className="text-2xl">{d.emoji}</span><span><b className="block leading-snug">{d.nombre}</b><span className="text-xs text-black/55">{d.nota}</span></span></li>
          ))}</ul>
          <div className="mt-3 flex flex-wrap gap-2 text-sm font-bold"><Link href="/operacion" className="rounded-full bg-mar px-4 py-2 text-white">📅 Apartar palapa, asador o salón</Link><Link href="/cumplimiento" className="rounded-full bg-black/5 px-4 py-2">🧭 ¿Mi condominio está en regla?</Link></div>
          <p className="mt-2 text-xs text-black/45">En la demostración los documentos son una lista de ejemplo, sin archivos.</p>
        </Tarjeta>

        {/* 5. Tu voz */}
        <Tarjeta id="voz" className="scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-mar">Tu cuota decide: ¿qué mejoramos primero?</h2>
          <p className="mt-1 text-sm text-black/55">Consulta entre vecinos para llevar la propuesta a la asamblea (no la sustituye).</p>
          <div className="mt-3 space-y-2">
            {conteoVotos.map((o) => {
              const mio = datos.votos[uid] === o.id;
              return (
                <button key={o.id} disabled={!puedeVotar} onClick={() => t.votar(uid, o.id)}
                  className={`relative block w-full overflow-hidden rounded-2xl border-2 p-3 text-left transition ${mio ? "border-coral" : "border-transparent bg-arena"}`}>
                  <span className="absolute inset-y-0 left-0 bg-sol/35 transition-all duration-500" style={{ width: `${(o.votos / totalVotos) * 100}%` }} />
                  <span className="relative flex items-center gap-3"><span className="text-2xl">{o.emoji}</span><span className="flex-1 font-bold">{o.texto}</span><span className="font-extrabold">{o.votos}</span>{mio && <span>✅</span>}</span>
                </button>
              );
            })}
          </div>
          {!puedeVotar && <p className="mt-2 text-sm font-semibold text-coral">Ponte al corriente o firma tu convenio para opinar aquí.</p>}
        </Tarjeta>
      </main>
      <Pie />

      {/* Recibo y fiesta */}
      <Modal abierto={!!recibo} cerrar={() => setRecibo(null)}>
        {recibo && (
          <>
            <div className="no-imprimir text-center">
              <div className="text-6xl">🎉</div>
              <h3 className="mt-2 text-3xl font-extrabold text-mar">¡Gracias, {unidad.titular}!</h3>
              <p className="mt-1 text-black/60">Tu pago ya está trabajando para tu hogar:</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {reparto.slice(0, 4).map((r) => (
                  <span key={r.categoria} className="rounded-full bg-menta px-3 py-1.5 text-sm font-bold">{CATEGORIAS[r.categoria]?.emoji} {r.categoria}</span>
                ))}
              </div>
            </div>
            <div className="mt-5 rounded-2xl border border-black/10 p-4"><Recibo unidad={unidad} monto={recibo.monto} folio={recibo.folio} fecha={hoy} cuenta={cuenta} /></div>
            <Imprimir cerrar={() => setRecibo(null)} />
          </>
        )}
      </Modal>

      <Modal abierto={verConstancia} cerrar={() => setVerConstancia(false)}>
        <Constancia unidad={unidad} hoy={hoy} /><Imprimir cerrar={() => setVerConstancia(false)} />
      </Modal>

      <Modal abierto={!!verConvenio} cerrar={() => setVerConvenio(null)} ancho="max-w-2xl">
        {verConvenio && <><ConvenioDoc unidad={unidad} convenio={verConvenio} /><Imprimir cerrar={() => setVerConvenio(null)} /></>}
      </Modal>

      <AsistenteConvenio abierto={asistente} cerrar={() => setAsistente(false)} nombre={unidad.titular}
        total={cuenta.totalVencido} capital={cuenta.capitalVencido} intereses={cuenta.interesPendiente} hoy={hoy}
        firmar={(n, firmante) => {
          const c = t.firmarConvenio({ unidadId: uid, adeudo: cuenta.totalVencido, capital: cuenta.capitalVencido, intereses: cuenta.interesPendiente, firmante,
            parcialidades: planDePagos(cuenta.totalVencido, n, sumarDias(hoy, 7)) });
          setAsistente(false); setVerConvenio(c); setFiesta((x) => x + 1);
        }} />
    </>
  );
}

function sumarDias(f: string, dias: number) {
  const d = new Date(+f.slice(0, 4), +f.slice(5, 7) - 1, +f.slice(8, 10) + dias);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(Math.min(d.getDate(), 28)).padStart(2, "0")}`;
}

function AsistenteConvenio({ abierto, cerrar, nombre, total, capital, intereses, hoy, firmar }: {
  abierto: boolean; cerrar: () => void; nombre: string; total: number; capital: number; intereses: number; hoy: string; firmar: (n: number, firmante: string) => void;
}) {
  const [n, setN] = useState(6);
  const [firma, setFirma] = useState("");
  const [acepto, setAcepto] = useState(false);
  const plan = planDePagos(total, n, sumarDias(hoy, 7));
  return (
    <Modal abierto={abierto} cerrar={cerrar}>
      <p className="text-sm font-bold text-coral">Paso a pasito</p>
      <h3 className="text-2xl font-extrabold text-mar">Tu convenio en un minuto 🤝</h3>
      <p className="mt-1 text-sm text-black/60">Debes {pesos(total)} ({pesos(capital)} de cuotas y {pesos(intereses)} de intereses). Elige en cuántos pagos lo quieres repartir:</p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[3, 6, 9].map((k) => (
          <button key={k} onClick={() => setN(k)} className={`rounded-2xl border-2 p-3 text-center transition ${n === k ? "border-coral bg-coral/10" : "border-black/10"}`}>
            <div className="text-2xl font-extrabold">{k}</div><div className="text-xs font-semibold text-black/55">pagos de</div>
            <div className="font-bold text-mar">{pesos(planDePagos(total, k, hoy)[0].monto)}</div>
          </button>
        ))}
      </div>
      <ul className="mt-3 max-h-36 space-y-1 overflow-y-auto rounded-2xl bg-arena p-3 text-sm">
        {plan.map((p) => <li key={p.n} className="flex justify-between"><span>Pago {p.n} · {fechaBonita(p.fecha)}</span><b>{pesos(p.monto)}</b></li>)}
      </ul>
      <div className="mt-2 flex flex-wrap gap-1.5"><Fundamento clave="43-2" corto="Orden de aplicación" /><Fundamento clave="42-I" corto="Por qué no prescribe" /><Fundamento clave="49" corto="Tu depa es la garantía" /></div>
      <label className="mt-4 block text-sm font-bold">Escribe tu nombre completo para firmar
        <input value={firma} onChange={(e) => setFirma(e.target.value)} placeholder={`${nombre} …`}
          className="mt-1 w-full rounded-2xl border-2 border-black/10 px-4 py-3 text-lg font-semibold italic outline-none focus:border-mar" />
      </label>
      <label className="mt-3 flex items-start gap-2 text-sm"><input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} className="mt-1 h-5 w-5 accent-[#0b3b3c]" />
        <span>Reconozco mi adeudo y me comprometo a pagar las parcialidades y mis cuotas del mes a tiempo.</span></label>
      <div className="mt-4 flex gap-2">
        <Boton tono="coral" className="flex-1" disabled={firma.trim().length < 5 || !acepto} onClick={() => firmar(n, firma.trim())}>✍️ Firmar mi convenio</Boton>
        <Boton tono="claro" onClick={cerrar}>Ahora no</Boton>
      </div>
    </Modal>
  );
}

"use client";
import { Pasos } from "@/components/guia";
import { useMemo, useState } from "react";
import { Encabezado, Tarjeta, Boton, Modal, Fundamento, Pie } from "@/components/ui";
import { Imprimir } from "@/components/documentos";
import { useTienda, fechaBonita } from "@/lib/store";
import { CONDOMINIO } from "@/lib/datos";
import { NOMBRE_LEY } from "@/lib/ley";
import { quorum, resultadoVotacion, revisarConvocatoria, type Asistente, type Voto } from "@/lib/motor";

type Punto = { texto: string; eleccion: boolean };
const PASOS = ["1 · Convocar", "2 · Pase de lista", "3 · Votar", "4 · Acta"];
const sumarDias = (f: string, d: number) => {
  const x = new Date(+f.slice(0, 4), +f.slice(5, 7) - 1, +f.slice(8, 10) + d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};
const sumarMin = (h: string, m: number) => {
  const t = +h.slice(0, 2) * 60 + +h.slice(3, 5) + m;
  return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

export default function Asamblea() {
  const t = useTienda();
  const { datos, hoy } = t;
  const [paso, setPaso] = useState(0);
  const campo = "w-full rounded-xl border-2 border-black/10 bg-white px-3 py-2.5 outline-none focus:border-mar";

  // 1. Convocatoria
  const [c, setC] = useState({ tipo: "ordinaria" as "ordinaria" | "extraordinaria", modalidad: "Presencial y a distancia", lugar: "Palapa del condominio", fecha: "", hora: "18:00", convoca: "El Administrador" });
  const [puntos, setPuntos] = useState<Punto[]>([
    { texto: "Aprobar el presupuesto de gastos 2027", eleccion: false },
    { texto: "Aprobar la instalación de paneles solares en áreas comunes", eleccion: false },
    { texto: "Elegir al Comité de Vigilancia 2027", eleccion: true },
  ]);
  const fecha = c.fecha || sumarDias(hoy, 16);
  const revision = revisarConvocatoria({ ...c, fecha, ordenDelDia: puntos.map((p) => p.texto), hoy });
  const convocatoriaOk = revision.every((r) => r.ok);
  const [notif, setNotif] = useState({ entrega: false, lugares: false, acta: false });
  const [verConv, setVerConv] = useState(false);

  // 2. Pase de lista
  const [presentes, setPresentes] = useState<Record<string, boolean>>({ "101": true, "102": true, "103": true, "104": true, "201": true, "203": true, "204": true, "301": true });
  const [conv, setConv] = useState<1 | 2 | 3>(1);
  const lista: (Asistente & { nombre: string; titular: string })[] = useMemo(() => datos.unidades.map((u) => ({
    unidadId: u.id, nombre: u.nombre, titular: u.titular, indiviso: u.indiviso, presente: !!presentes[u.id], votoSuspendido: !t.cuenta(u.id).alCorriente,
  })), [datos, presentes, t]);
  const q = quorum(lista, conv);

  // 3. Votación
  const [votos, setVotos] = useState<Record<number, Record<string, Voto>>>({});
  const resultados = puntos.map((p, i) => resultadoVotacion(lista, votos[i] ?? {}, p.eleccion));
  const votantes = lista.filter((a) => a.presente && !a.votoSuspendido);
  const [verActa, setVerActa] = useState(false);
  const [publicado, setPublicado] = useState(false);

  return (
    <>
      <Encabezado rol="Asamblea" emoji="🗳️" />
      <main className="mx-auto max-w-5xl space-y-4 px-4 py-5">
        <figure className="relative overflow-hidden rounded-3xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/asamblea.jpg" alt="Vecinos votan levantando la mano bajo una palapa frente al mar" width={1344} height={768} className="h-36 w-full object-cover object-[50%_45%] sm:h-52" />
          <figcaption className="absolute bottom-2 right-3 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-semibold text-white">🤖 Imagen hecha con IA</figcaption>
        </figure>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-mar">Asamblea blindada 🛡️</h1>
          <p className="text-black/60">Una asamblea mal convocada o sin quórum se puede impugnar y tira todos sus acuerdos. Aquí la app revisa cada requisito de ley antes de que pase.</p>
        </div>
        <Pasos titulo="Aquí haces una junta de vecinos que sí vale" pasos={[["📜", "Llena los datos: la app te dice si la convocatoria está bien."], ["✋", "Marca quién llegó: la app cuenta si ya se puede empezar."], ["🗳️", "Anota los votos y la app arma el acta."]]} />
        <div className="no-imprimir flex gap-1.5 overflow-x-auto">
          {PASOS.map((p, i) => (
            <button key={p} onClick={() => setPaso(i)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${i === paso ? "bg-mar text-white" : "bg-white hover:bg-menta"}`}>{p}</button>
          ))}
        </div>

        {paso === 0 && (
          <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
            <Tarjeta>
              <div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-extrabold text-mar">Convocatoria</h2><Fundamento clave="30-I" /><Fundamento clave="28-V" corto="A distancia" /></div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <label className="text-sm font-bold">Tipo de reunión
                  <select className={campo} value={c.tipo} onChange={(e) => setC({ ...c, tipo: e.target.value as "ordinaria" })}><option value="ordinaria">Ordinaria</option><option value="extraordinaria">Extraordinaria</option></select></label>
                <label className="text-sm font-bold">Modalidad
                  <select className={campo} value={c.modalidad} onChange={(e) => setC({ ...c, modalidad: e.target.value })}><option>Presencial</option><option>A distancia</option><option>Presencial y a distancia</option></select></label>
                <label className="text-sm font-bold">Fecha
                  <input type="date" className={campo} value={fecha} onChange={(e) => setC({ ...c, fecha: e.target.value })} /></label>
                <label className="text-sm font-bold">Hora (primera convocatoria)
                  <input type="time" className={campo} value={c.hora} onChange={(e) => setC({ ...c, hora: e.target.value })} /></label>
                <label className="text-sm font-bold">Lugar
                  <input className={campo} value={c.lugar} onChange={(e) => setC({ ...c, lugar: e.target.value })} /></label>
                <label className="text-sm font-bold">¿Quién convoca?
                  <input className={campo} value={c.convoca} onChange={(e) => setC({ ...c, convoca: e.target.value })} /></label>
              </div>
              <h3 className="mt-4 text-sm font-bold">Orden del día</h3>
              <div className="mt-1 space-y-2">
                {puntos.map((p, i) => (
                  <div key={i} className="flex flex-wrap items-center gap-2">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-menta text-sm font-extrabold text-mar">{i + 1}</span>
                    <input className={`${campo} min-w-0 flex-1`} value={p.texto} onChange={(e) => setPuntos(puntos.map((x, j) => (j === i ? { ...x, texto: e.target.value } : x)))} />
                    <label className="flex items-center gap-1 text-xs font-semibold" title="En elección o remoción de administrador o comités, cada unidad tiene un voto">
                      <input type="checkbox" checked={p.eleccion} onChange={(e) => setPuntos(puntos.map((x, j) => (j === i ? { ...x, eleccion: e.target.checked } : x)))} className="h-4 w-4 accent-[#0b3b3c]" /> Es elección
                    </label>
                    <button onClick={() => setPuntos(puntos.filter((_, j) => j !== i))} className="rounded-full px-2 text-black/40 hover:bg-black/5">✕</button>
                  </div>
                ))}
                <button onClick={() => setPuntos([...puntos, { texto: "", eleccion: false }])} className="text-sm font-bold text-mar underline">+ Agregar punto</button>
              </div>
            </Tarjeta>
            <div className="space-y-4">
              <Tarjeta className={convocatoriaOk ? "!bg-menta" : ""}>
                <h2 className="text-lg font-extrabold text-mar">{convocatoriaOk ? "✅ Convocatoria válida" : "⛔ Todavía no se puede convocar"}</h2>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {revision.map((r) => (
                    <li key={r.regla} className="flex items-start gap-2"><span>{r.ok ? "✅" : "⛔"}</span><span className="flex-1">{r.regla}</span><Fundamento clave={r.fundamento} corto="Art." /></li>
                  ))}
                </ul>
                <Boton className="mt-3 w-full" disabled={!convocatoriaOk} onClick={() => setVerConv(true)}>📜 Ver convocatoria lista</Boton>
              </Tarjeta>
              <Tarjeta>
                <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-extrabold text-mar">Notificación</h2><Fundamento clave="30-III" /></div>
                {([["entrega", "Entregada a cada condómino en su unidad o por el correo que indicó, con constancia"], ["lugares", "Fijada en cinco o más lugares visibles del condominio"], ["acta", "Acta circunstanciada firmada por quien convoca, un miembro del Comité de Vigilancia y tres condóminos"]] as const).map(([k, txt]) => (
                  <label key={k} className="mt-2 flex cursor-pointer items-start gap-2 text-sm"><input type="checkbox" checked={notif[k]} onChange={(e) => setNotif({ ...notif, [k]: e.target.checked })} className="mt-0.5 h-5 w-5 accent-[#0b3b3c]" />{txt}</label>
                ))}
              </Tarjeta>
            </div>
          </div>
        )}

        {paso === 1 && (
          <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
            <Tarjeta className={q.instalada ? "!bg-menta" : ""}>
              <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-extrabold text-mar">Quórum en vivo</h2><Fundamento clave="29" /></div>
              <div className="mt-2 flex gap-1">
                {([1, 2, 3] as const).map((n) => (
                  <button key={n} onClick={() => setConv(n)} className={`flex-1 rounded-xl px-2 py-2 text-xs font-bold ${conv === n ? "bg-mar text-white" : "bg-black/5"}`}>{n}ª convocatoria<br /><span className="font-normal opacity-80">{n === 1 ? c.hora : n === 2 ? sumarMin(c.hora, 30) : sumarMin(c.hora, 40)} h</span></button>
                ))}
              </div>
              <div className="mt-4 text-5xl font-extrabold tracking-tight text-mar">{q.presenteValido}%</div>
              <p className="text-sm text-black/60">del proindiviso presente con derecho a voto{conv < 3 ? ` · se necesita ${q.requerido} %` : " · se instala con quienes asistan"}</p>
              <div className="relative mt-3 h-4 overflow-hidden rounded-full bg-black/10">
                <div className="h-full rounded-full bg-mar transition-all duration-500" style={{ width: `${Math.min(q.presenteValido, 100)}%` }} />
                {conv < 3 && <div className="absolute inset-y-0 w-0.5 bg-coral" style={{ left: `${q.requerido}%` }} />}
              </div>
              <p className="mt-3 text-lg font-extrabold">{q.instalada ? "✅ Asamblea legalmente instalada" : `⏳ Falta ${q.falta} % para instalar`}</p>
              {!q.instalada && conv < 3 && <p className="text-sm text-black/60">Si no se completa, pasa a la {conv + 1}ª convocatoria ({conv === 1 ? "30" : "10"} minutos después).</p>}
              {q.suspendidoPresente > 0 && <p className="mt-2 rounded-xl bg-sol/30 p-2 text-sm">Hay {q.suspendidoPresente} % presente con voto suspendido por adeudo: puede asistir y opinar, pero su indiviso no cuenta ni vota.</p>}
              <div className="mt-2"><Fundamento clave="32-2" corto="Voto suspendido por adeudo" /></div>
              <p className="mt-2 text-xs text-black/45">Cálculo conservador: el porcentaje se mide contra el 100 % del proindiviso.</p>
            </Tarjeta>
            <Tarjeta>
              <h2 className="text-lg font-extrabold text-mar">Pase de lista · toca para marcar quién llegó</h2>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {lista.map((a) => (
                  <button key={a.unidadId} onClick={() => setPresentes({ ...presentes, [a.unidadId]: !a.presente })}
                    className={`rounded-2xl border-2 p-3 text-left transition ${a.presente ? (a.votoSuspendido ? "border-sol bg-sol/20" : "border-mar bg-menta") : "border-transparent bg-arena opacity-70"}`}>
                    <div className="flex items-center justify-between"><b>{a.nombre}</b><span>{a.presente ? (a.votoSuspendido ? "🗣️" : "✋") : "·"}</span></div>
                    <div className="text-sm text-black/60">{a.titular} · {a.indiviso} %</div>
                    <div className="text-xs font-bold">{a.votoSuspendido ? <span className="text-coral">Voto suspendido (debe cuotas)</span> : <span className="text-mar">Con derecho a voto</span>}</div>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-black/50">La app sabe quién debe porque lleva las cuentas: nadie tiene que revisar listas a mano el día de la asamblea.</p>
            </Tarjeta>
          </div>
        )}

        {paso === 2 && (
          <div className="space-y-4">
            {!q.instalada && <Tarjeta className="!bg-sol/30"><b>⏳ La asamblea aún no está instalada.</b> Completa el quórum en el paso 2 antes de votar.</Tarjeta>}
            {puntos.map((p, i) => {
              const r = resultados[i];
              const total = r.presentes || 1;
              return (
                <Tarjeta key={i}>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="flex-1 text-lg font-extrabold text-mar">{i + 1}. {p.texto}</h2>
                    <Fundamento clave="28-VI" corto={p.eleccion ? "Un voto por unidad" : "Voto por indiviso"} /><Fundamento clave="28-VIII" corto="Mayoría simple" />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {votantes.map((a) => {
                      const v = votos[i]?.[a.unidadId];
                      const poner = (x: Voto) => setVotos({ ...votos, [i]: { ...votos[i], [a.unidadId]: x } });
                      return (
                        <div key={a.unidadId} className="rounded-2xl bg-arena p-2 text-center">
                          <div className="text-sm font-bold">{a.nombre} <span className="font-normal text-black/50">· {p.eleccion ? "1 voto" : `${a.indiviso} %`}</span></div>
                          <div className="mt-1 flex justify-center gap-1">
                            {([["favor", "👍"], ["contra", "👎"], ["abstencion", "🤷"]] as const).map(([x, e]) => (
                              <button key={x} disabled={!q.instalada} onClick={() => poner(x)} className={`rounded-xl px-2.5 py-1.5 text-lg transition ${v === x ? "bg-mar" : "bg-white hover:bg-menta"}`}>{e}</button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 flex h-4 overflow-hidden rounded-full bg-black/10">
                    <div className="bg-green-600 transition-all" style={{ width: `${(r.favor / total) * 100}%` }} /><div className="bg-red-500 transition-all" style={{ width: `${(r.contra / total) * 100}%` }} /><div className="bg-slate-400 transition-all" style={{ width: `${(r.abstencion / total) * 100}%` }} />
                  </div>
                  <p className="mt-2 text-sm">
                    👍 {r.favor}{p.eleccion ? "" : " %"} · 👎 {r.contra}{p.eleccion ? "" : " %"} · 🤷 {r.abstencion}{p.eleccion ? "" : " %"} de {r.presentes}{p.eleccion ? " votos" : " %"} presentes ·{" "}
                    <b className={r.aprobado ? "text-green-700" : "text-black/60"}>{!r.completa ? "Votación en curso" : r.aprobado ? "✅ APROBADO por mayoría simple" : "❌ NO APROBADO"}</b>
                  </p>
                </Tarjeta>
              );
            })}
            <Boton tono="coral" onClick={() => { votantes.length && setVotos(Object.fromEntries(puntos.map((_, i) => [i, Object.fromEntries(votantes.map((a, k) => [a.unidadId, (k + i) % 4 === 3 ? "contra" : "favor"]))]))); }}>⚡ Llenar votos de ejemplo</Boton>
          </div>
        )}

        {paso === 3 && (
          <Tarjeta>
            <div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-extrabold text-mar">Acta lista para firmas</h2><Fundamento clave="28-XII" /></div>
            <p className="mt-1 text-sm text-black/60">La app arma la minuta con la lista de asistencia, el quórum y cada acuerdo con su votación, y avisa a todos los vecinos lo que se resolvió.</p>
            <ul className="mt-3 space-y-1 text-sm">
              <li>{convocatoriaOk ? "✅" : "⛔"} Convocatoria conforme al artículo 30</li>
              <li>{notif.entrega && notif.lugares && notif.acta ? "✅" : "⚠️"} Notificación documentada (paso 1){!(notif.entrega && notif.lugares && notif.acta) && " · faltan constancias por marcar"}</li>
              <li>{q.instalada ? "✅" : "⛔"} Quórum de {conv}ª convocatoria: {q.presenteValido} %</li>
              <li>{resultados.every((r) => r.completa) ? "✅" : "⚠️"} Votaciones completas: {resultados.filter((r) => r.completa).length} de {puntos.length}</li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <Boton disabled={!q.instalada} onClick={() => setVerActa(true)}>📝 Ver el acta</Boton>
              <Boton tono="coral" disabled={!q.instalada || publicado || !resultados.some((r) => r.completa)} onClick={() => {
                t.publicarAviso({ emoji: "🗳️", tipo: "aviso", titulo: `Acuerdos de la asamblea ${c.tipo}`, texto: puntos.map((p, i) => `${resultados[i].aprobado ? "✅" : "❌"} ${p.texto}`).join(" · ") + ". Tienes 30 días naturales para enviar por escrito tus observaciones." });
                setPublicado(true);
              }}>{publicado ? "✅ Avisado a todos los vecinos" : "📣 Informar los acuerdos a cada vecino"}</Boton>
            </div>
            <p className="mt-3 text-xs text-black/50">Si un acuerdo modifica la escritura constitutiva o el reglamento, el acta se protocoliza ante notario y se inscribe en el Registro Público (art. 28, fracción XIII).</p>
          </Tarjeta>
        )}
      </main>
      <Pie />

      <Modal abierto={verConv} cerrar={() => setVerConv(false)} ancho="max-w-2xl">
        <div className="text-[15px] leading-relaxed">
          <div className="border-b-2 border-mar pb-3"><p className="text-xs font-bold uppercase tracking-widest text-mar/60">{CONDOMINIO.nombre} · {CONDOMINIO.ciudad}</p><h3 className="text-2xl font-extrabold text-mar">Convocatoria a reunión {c.tipo} de la Asamblea de Condóminos</h3></div>
          <p className="mt-3">{c.convoca}, con fundamento en los artículos 28, 29 y 30 de la {NOMBRE_LEY}, convoca a las y los condóminos a la reunión <b>{c.tipo}</b> de la Asamblea, en modalidad <b>{c.modalidad.toLowerCase()}</b>, que se celebrará el <b>{fechaBonita(fecha)}</b> en <b>{c.lugar}</b>, {CONDOMINIO.ciudad}.</p>
          <ul className="mt-3 space-y-1">
            <li><b>Primera convocatoria:</b> {c.hora} horas (quórum de 75 % del proindiviso).</li>
            <li><b>Segunda convocatoria:</b> {sumarMin(c.hora, 30)} horas (quórum de 51 % del proindiviso).</li>
            <li><b>Tercera convocatoria:</b> {sumarMin(c.hora, 40)} horas (con los condóminos que asistan).</li>
          </ul>
          <p className="mt-3 font-bold">Orden del día</p>
          <ol className="list-decimal pl-5"><li>Lista de asistencia y verificación del quórum.</li><li>Designación de presidente de debates y dos escrutadores.</li>{puntos.filter((p) => p.texto.trim()).map((p, i) => <li key={i}>{p.texto}</li>)}<li>Lectura de acuerdos y cierre.</li></ol>
          <p className="mt-3"><b>Requisitos para participar:</b> acreditar la propiedad o la representación conforme al Reglamento.{c.modalidad !== "Presencial" && " Quien participe a distancia debe pedir antes su registro por correo a la Administración, proyectar su imagen en tiempo real y pedir la voz por la plataforma; la reunión se graba con su anuencia (art. 28, fracción V)."} El condómino con adeudo de cuotas puede asistir y opinar, pero su voto queda suspendido mientras subsista la falta de pago (art. 32).</p>
          <p className="mt-6 text-center text-sm"><span className="inline-block border-t border-black/60 px-10 pt-1 font-bold">{c.convoca}</span><br />{CONDOMINIO.ciudad}, a {fechaBonita(hoy)}</p>
          <p className="mt-4 rounded-xl bg-sol/25 p-3 text-xs">Documento de demostración con datos inventados. Revísalo contra tu Reglamento y con una abogada o abogado antes de usarlo.</p>
        </div>
        <Imprimir cerrar={() => setVerConv(false)} />
      </Modal>

      <Modal abierto={verActa} cerrar={() => setVerActa(false)} ancho="max-w-2xl">
        <div className="text-[14.5px] leading-relaxed">
          <div className="border-b-2 border-mar pb-3"><p className="text-xs font-bold uppercase tracking-widest text-mar/60">{CONDOMINIO.nombre} · {CONDOMINIO.ciudad}</p><h3 className="text-2xl font-extrabold text-mar">Acta de la reunión {c.tipo} de la Asamblea</h3></div>
          <p className="mt-3">En {c.lugar}, {CONDOMINIO.ciudad}, el {fechaBonita(fecha)}, en <b>{conv === 1 ? "primera" : conv === 2 ? "segunda" : "tercera"} convocatoria</b>, se reunió la Asamblea de Condóminos convocada por {c.convoca}, en modalidad {c.modalidad.toLowerCase()}.</p>
          <p className="mt-2"><b>Quórum.</b> Se encontró presente el <b>{q.presenteValido} %</b> del proindiviso con derecho a voto{conv < 3 ? ` (mínimo legal: ${q.requerido} %)` : ""}, por lo que la Asamblea quedó legalmente instalada (art. 29).{q.suspendidoPresente > 0 && ` Asistió además el ${q.suspendidoPresente} % con voto suspendido por adeudo, que no se consideró para la instalación ni votó (art. 32).`}</p>
          <p className="mt-2 font-bold">Lista de asistencia</p>
          <p className="text-sm">{lista.filter((a) => a.presente).map((a) => `${a.nombre} (${a.indiviso} %${a.votoSuspendido ? ", sin voto" : ""})`).join("; ")}.</p>
          <p className="mt-2 font-bold">Acuerdos</p>
          <ol className="list-decimal space-y-1 pl-5">
            {puntos.map((p, i) => { const r = resultados[i]; const u = p.eleccion ? " votos" : " %"; return (
              <li key={i}><b>{p.texto}.</b> A favor {r.favor}{u}; en contra {r.contra}{u}; abstenciones {r.abstencion}{u}{p.eleccion ? " (un voto por unidad, art. 28 fr. VI)" : " (voto por indiviso, art. 28 fr. VI)"}. {r.completa ? (r.aprobado ? "Se aprueba por mayoría simple de los presentes (art. 28 fr. VIII)." : "No se aprueba.") : "Votación sin concluir."}</li>
            ); })}
          </ol>
          <p className="mt-2 text-sm">El Secretario informará por escrito a cada condómino las resoluciones adoptadas (art. 28, fracción XIII). Las determinaciones obligan a todos los condóminos, incluidos ausentes y disidentes (art. 30).</p>
          <div className="mt-2 grid grid-cols-2 gap-x-6 text-center text-sm">
            {["Secretario", "Presidente de debates", "Escrutador", "Escrutador", "Comité de Vigilancia (si asiste)"].map((f, i) => <div key={i} className="pt-9"><div className="border-t border-black/60 pt-1 font-bold">{f}</div></div>)}
          </div>
          <p className="mt-4 rounded-xl bg-sol/25 p-3 text-xs">Minuta de demostración con datos inventados; las firmas van en el orden del artículo 28, fracción XII. Debe transcribirse al libro de actas autorizado.</p>
        </div>
        <Imprimir cerrar={() => setVerActa(false)} />
      </Modal>
    </>
  );
}

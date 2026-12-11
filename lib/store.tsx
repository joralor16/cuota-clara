"use client";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { datosIniciales, CONDOMINIO, type Datos, type Aviso, type Convenio, type Recordatorio } from "./datos";
import { estadoDeCuenta, type Gasto, type EstadoCuenta } from "./motor";

const CLAVE = "cuota-clara-demo";
export const hoyISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const id = (p: string) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

type Tienda = {
  datos: Datos;
  listo: boolean;
  hoy: string;
  cuenta: (unidadId: string) => EstadoCuenta;
  pagar: (unidadId: string, monto: number, medio?: string) => string;
  agregarGasto: (g: Omit<Gasto, "id" | "folio">) => void;
  publicarAviso: (a: Omit<Aviso, "id" | "fecha">) => void;
  firmarConvenio: (c: Omit<Convenio, "id" | "fecha">) => Convenio;
  guardarRecordatorio: (r: Omit<Recordatorio, "id" | "fecha">) => void;
  votar: (unidadId: string, opcion: string) => void;
  marcarFirma: (unidadId: string, campo: "administrador" | "presidente" | "acta", valor: boolean) => void;
  reiniciar: () => void;
};

const Ctx = createContext<Tienda | null>(null);

export function Proveedor({ children }: { children: ReactNode }) {
  const [datos, setDatos] = useState<Datos>(() => datosIniciales());
  const [listo, setListo] = useState(false);
  const [hoy, setHoy] = useState("2026-12-11");

  useEffect(() => {
    try {
      const crudo = localStorage.getItem(CLAVE);
      if (crudo) {
        const d = JSON.parse(crudo) as Datos;
        if (d.version === datosIniciales().version) setDatos(d);
      }
    } catch {}
    setHoy(hoyISO());
    setListo(true);
  }, []);
  useEffect(() => {
    if (listo) try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch {}
  }, [datos, listo]);

  const tienda = useMemo<Tienda>(() => ({
    datos, listo, hoy,
    cuenta: (u) => estadoDeCuenta(u, datos.cargos, datos.pagos, hoy, CONDOMINIO.tasaMensual),
    pagar: (unidadId, monto, medio = "Pago en la app (demostración)") => {
      const pid = id("P");
      setDatos((d) => ({ ...d, pagos: [...d.pagos, { id: pid, unidadId, fecha: hoy, monto, medio }] }));
      return pid;
    },
    agregarGasto: (g) => setDatos((d) => {
      const folio = `CA-${g.fecha.slice(0, 7).replace("-", "")}-N${d.gastos.length}`;
      return {
        ...d,
        gastos: [...d.gastos, { ...g, id: id("G"), folio }],
        avisos: [{ id: id("A"), fecha: hoy, emoji: "🧾", tipo: "logro", titulo: `Nuevo gasto a la vista: ${g.concepto}`,
          texto: `Se pagaron $${g.monto.toLocaleString("es-MX")} a ${g.proveedor}. Comprobante ${folio}. Ya aparece en «¿A dónde fue mi cuota?».` }, ...d.avisos],
      };
    }),
    publicarAviso: (a) => setDatos((d) => ({ ...d, avisos: [{ ...a, id: id("A"), fecha: hoy }, ...d.avisos] })),
    firmarConvenio: (c) => {
      const nuevo: Convenio = { ...c, id: id("CV"), fecha: hoy };
      setDatos((d) => ({ ...d, convenios: [...d.convenios.filter((x) => x.unidadId !== c.unidadId), nuevo] }));
      return nuevo;
    },
    guardarRecordatorio: (r) => setDatos((d) => ({ ...d, recordatorios: [{ ...r, id: id("R"), fecha: hoy }, ...d.recordatorios] })),
    votar: (unidadId, opcion) => setDatos((d) => ({ ...d, votos: { ...d.votos, [unidadId]: opcion } })),
    marcarFirma: (unidadId, campo, valor) => setDatos((d) => ({
      ...d, firmas: { ...d.firmas, [unidadId]: { ...(d.firmas[unidadId] ?? { administrador: false, presidente: false, acta: false }), [campo]: valor } },
    })),
    reiniciar: () => setDatos(datosIniciales()),
  }), [datos, listo, hoy]);

  return <Ctx.Provider value={tienda}>{children}</Ctx.Provider>;
}

export function useTienda() {
  const t = useContext(Ctx);
  if (!t) throw new Error("Falta el Proveedor");
  return t;
}

export const pesos = (n: number) =>
  n.toLocaleString("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const fechaBonita = (f: string) => {
  const meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  return `${+f.slice(8, 10)} ${meses[+f.slice(5, 7) - 1]} ${f.slice(0, 4)}`;
};

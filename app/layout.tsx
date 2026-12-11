import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Proveedor } from "@/lib/store";
import { Ayuda } from "@/components/ayuda";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  title: "Cuota Clara · condominios que se pagan con gusto",
  description:
    "Cada vecino ve en qué se gastó cada peso, paga en un toque y, si se atrasó, arma su convenio. El abogado obtiene el estado de cuenta listo para cobro con la ley de Quintana Roo.",
};
export const viewport: Viewport = { themeColor: "#0b3b3c", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={jakarta.variable}>
      <body className="min-h-dvh">
        <Proveedor>{children}<Ayuda /></Proveedor>
      </body>
    </html>
  );
}

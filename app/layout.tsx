import type { Metadata, Viewport } from "next";
import { Cinzel, Inter, Inter_Tight } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-cinzel", display: "swap" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-inter-tight", display: "swap" });

const sitio = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(sitio),
  title: "Gutta Cavat · Asesoría, consultoría y mentoría",
  description:
    "Firma de asesoría independiente fundada y dirigida por María Arriaga Moreno. Consultoría para negocios, capacitación corporativa y sesiones personales por videollamada.",
  openGraph: {
    title: "Gutta Cavat · Asesoría, consultoría y mentoría",
    description: "Las mejores decisiones empiezan con la perspectiva correcta.",
    locale: "es_MX",
    type: "website",
    images: ["/img/maria.jpg"],
  },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${cinzel.variable} ${inter.variable} ${interTight.variable}`}>
      <body>{children}</body>
    </html>
  );
}

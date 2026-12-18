import type { Metadata } from "next";
import { Encabezado, Pie } from "@/components/Marco";
import { Confirmar } from "@/components/Confirmar";

export const metadata: Metadata = { title: "Confirmar sesión · Gutta Cavat", robots: { index: false } };

// Liga del recordatorio: /confirmar?correo={ATTENDEE_EMAIL}&sesion={CANCEL_URL}
type Params = Record<string, string | string[] | undefined>;
const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function PaginaConfirmar({ searchParams }: { searchParams: Promise<Params> }) {
  const q = await searchParams;
  return (
    <>
      <Encabezado base="/" />
      <main className="legal" style={{ maxWidth: 720 }}>
        <Confirmar sesion={uno(q.sesion).slice(0, 500)} correo={uno(q.correo).slice(0, 200)} />
      </main>
      <Pie />
    </>
  );
}

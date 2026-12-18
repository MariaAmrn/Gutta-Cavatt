import type { Metadata } from "next";
import { Encabezado, Pie } from "@/components/Marco";
import { FormCancelar } from "@/components/FormCancelar";
import { PLANES_MENSUALES, ligaCalSegura, type PlanMensual } from "@/lib/validacion";

export const metadata: Metadata = { title: "Cancelar · Gutta Cavat", robots: { index: false } };

// Liga desde los correos de los planes Advisory y Growth:
// /cancelar?plan=adv&nombre=...&correo=...&sesion=<liga de cancelar de Cal.com>
type Params = Record<string, string | string[] | undefined>;
const uno = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Cancelar({ searchParams }: { searchParams: Promise<Params> }) {
  const q = await searchParams;
  const plan = (uno(q.plan) in PLANES_MENSUALES ? uno(q.plan) : "adv") as PlanMensual;
  const ligaSesion = ligaCalSegura(uno(q.sesion), process.env.NEXT_PUBLIC_CAL_ORIGEN || "https://app.cal.com");
  return (
    <>
      <Encabezado base="/" />
      <main className="legal" style={{ maxWidth: 820 }}>
        <h1>Cancelar</h1>
        <p className="muted">Planes mensuales Advisory y Growth. Puedes cancelar solo una sesión o tu plan completo.</p>
        <FormCancelar plan={plan} nombre={uno(q.nombre).slice(0, 120)} correo={uno(q.correo).slice(0, 200)} ligaSesion={ligaSesion} />
      </main>
      <Pie />
    </>
  );
}

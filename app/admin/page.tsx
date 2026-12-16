import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminPanel from "./AdminPanel";
import { createClient } from "@/lib/supabase/server";
import type { Tarjeta } from "@/lib/types";

export const metadata: Metadata = { title: "Panel", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  // Defensa en profundidad: además del proxy, se verifica la sesión aquí.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("tarjetas")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(1000);

  return <AdminPanel tarjetas={(data as Tarjeta[]) ?? []} email={user.email ?? ""} errorCarga={error ? "No se pudieron cargar las tarjetas." : null} />;
}

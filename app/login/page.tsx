import type { Metadata } from "next";
import LoginForm from "./LoginForm";
import Logo from "@/components/Logo";
import { supabaseEnv } from "@/lib/supabase/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Ingresar", robots: { index: false, follow: false } };

export default function LoginPage() {
  const env = supabaseEnv();
  return (
    <main className="flex min-h-dvh items-center justify-center bg-stone-100 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
        <Logo />
        <h1 className="mt-6 text-xl font-semibold">Panel de administración</h1>
        <p className="mt-1 text-sm text-stone-600">Ingresa con tu cuenta de administrador.</p>
        {!env.ok && (
          <div role="alert" className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <p className="font-semibold">Falta conectar Supabase</p>
            <p className="mt-1">
              En Vercel → Settings → Environment Variables agrega {env.faltan.map((v) => <code key={v} className="mx-0.5 rounded bg-amber-100 px-1">{v}</code>)} y
              luego haz Redeploy.
            </p>
          </div>
        )}
        <LoginForm />
      </div>
    </main>
  );
}

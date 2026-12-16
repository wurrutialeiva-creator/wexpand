import type { Metadata } from "next";
import LoginForm from "./LoginForm";
import Logo from "@/components/Logo";

export const metadata: Metadata = { title: "Ingresar", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-stone-100 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
        <Logo />
        <h1 className="mt-6 text-xl font-semibold">Panel de administración</h1>
        <p className="mt-1 text-sm text-stone-600">Ingresa con tu cuenta de administrador.</p>
        <LoginForm />
      </div>
    </main>
  );
}

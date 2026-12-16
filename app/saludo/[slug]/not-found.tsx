import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-neutral-950 p-8 text-center text-white">
      <p className="text-2xl font-extrabold">EXPAND</p>
      <h1 className="font-serif text-xl">No encontramos esta tarjeta</h1>
      <p className="max-w-xs text-sm text-white/70">Revisa que el enlace esté completo o pide uno nuevo a quien te lo envió.</p>
      <Link href="/" className="mt-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-neutral-900">Ir a EXPAND</Link>
    </main>
  );
}

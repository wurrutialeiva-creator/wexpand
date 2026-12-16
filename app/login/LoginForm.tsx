"use client";

import { useActionState } from "react";
import { iniciarSesion, type LoginState } from "./actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(iniciarSesion, {});
  const input =
    "mt-1.5 block w-full rounded-xl border border-stone-300 px-3.5 py-2.5 outline-none transition focus:border-marca focus:ring-2 focus:ring-marca/20";
  return (
    <form action={action} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="text-sm font-medium">Correo</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={input} />
      </div>
      <div>
        <label htmlFor="password" className="text-sm font-medium">Contraseña</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={input} />
      </div>
      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-tinta px-4 py-3 font-semibold text-white transition hover:bg-stone-800 disabled:opacity-70"
      >
        {pending ? "Ingresando…" : "Ingresar al panel"}
      </button>
    </form>
  );
}

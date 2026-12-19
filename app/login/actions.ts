"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { supabaseEnv } from "@/lib/supabase/env";

export type LoginState = { error?: string };

export async function iniciarSesion(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password || email.length > 254 || password.length > 200) {
    return { error: "Escribe tu correo y tu contraseña." };
  }
  if (!supabaseEnv().ok) {
    return { error: "El sitio aún no está conectado a Supabase. Revisa las variables de entorno en Vercel." };
  }
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    console.error("signInWithPassword", error.name, error.status, error.code, error.message);
    return { error: mensajeDeError(error) };
  }
  redirect("/admin");
}

function mensajeDeError(error: { status?: number; code?: string; message: string; name?: string }): string {
  const msg = error.message.toLowerCase();
  const rara = (error.name ?? "").includes("InvalidTokenResponse") || (error.name ?? "").includes("RetryableFetch");
  if (error.code === "invalid_credentials" || msg.includes("invalid login credentials")) {
    return "Correo o contraseña incorrectos. Revisa los datos e inténtalo de nuevo.";
  }
  if (error.code === "email_not_confirmed" || msg.includes("not confirmed")) {
    return "Tu correo aún no está confirmado en Supabase (Authentication → Users).";
  }
  if (msg.includes("api key") || msg.includes("apikey") || error.status === 401) {
    return "Supabase rechazó la clave: revisa NEXT_PUBLIC_SUPABASE_ANON_KEY en Vercel (debe ser la anon o publishable) y vuelve a desplegar.";
  }
  if (rara || error.status === 404 || msg.includes("fetch") || msg.includes("network") || error.status === 0 || error.code === "unexpected_failure") {
    return "No pudimos conectar con Supabase: revisa NEXT_PUBLIC_SUPABASE_URL en Vercel (https://TU-ID.supabase.co) y vuelve a desplegar.";
  }
  if (error.status === 429) return "Demasiados intentos. Espera unos minutos y vuelve a intentarlo.";
  return `No pudimos iniciar sesión (${error.code ?? error.status ?? "error"}). Inténtalo de nuevo.`;
}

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
    // Mensaje genérico: no revelamos si el correo existe.
    return { error: "No pudimos iniciar sesión. Revisa tu correo y contraseña e inténtalo de nuevo." };
  }
  redirect("/admin");
}

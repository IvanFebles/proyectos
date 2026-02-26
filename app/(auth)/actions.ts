"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["empresa", "pm", "clientefinal"]),
  empresaId: z.string().uuid().optional()
});

export async function loginAction(formData: FormData) {
  const parsed = loginSchema.parse({
    email: formData.get("email"),
    password: formData.get("password")
  });

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed);

  if (error) {
    return { error: error.message };
  }

  redirect("/dashboard");
}

export async function registerAction(formData: FormData) {
  const parsed = registerSchema.parse({
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
    empresaId: formData.get("empresaId") || undefined
  });

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.email,
    password: parsed.password
  });

  if (error || !data.user) {
    return { error: error?.message ?? "Unable to create user." };
  }

  const { error: profileError } = await supabase.from("users").insert({
    id: data.user.id,
    email: parsed.email,
    role: parsed.role,
    empresa_id: parsed.empresaId ?? null
  });

  if (profileError) {
    return { error: profileError.message };
  }

  redirect("/dashboard");
}

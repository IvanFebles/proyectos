import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppUser } from "@/lib/types";

export async function requireSession() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("users")
    .select("id,email,role,empresa_id")
    .eq("id", user.id)
    .single<AppUser>();

  if (error || !profile) {
    redirect("/login");
  }

  return { supabase, user: profile };
}

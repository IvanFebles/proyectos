import { SupabaseClient } from "@supabase/supabase-js";
import { AppUser } from "@/lib/types";

export function scopedProjectsQuery(supabase: SupabaseClient, user: AppUser) {
  let query = supabase.from("projects").select("*").order("created_at", { ascending: false });

  if (user.role !== "admin" && user.empresa_id) {
    query = query.eq("empresa_id", user.empresa_id);
  }

  return query;
}

export async function empresaProjectsIds(supabase: SupabaseClient, user: AppUser): Promise<string[]> {
  const { data, error } = await scopedProjectsQuery(supabase, user).select("id");
  if (error || !data) return [];
  return data.map((project) => project.id as string);
}

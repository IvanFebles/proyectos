"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSession } from "@/lib/auth/session";
import { canDeleteCompanyData, canMutate } from "@/lib/auth/permissions";

const baseSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  status: z.string().min(2),
  budget: z.coerce.number().nonnegative()
});

export async function createProject(formData: FormData) {
  const { supabase, user } = await requireSession();
  if (!canMutate(user.role)) throw new Error("Unauthorized");

  const parsed = baseSchema.parse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    status: formData.get("status"),
    budget: formData.get("budget")
  });

  await supabase.from("projects").insert({
    ...parsed,
    empresa_id: user.empresa_id
  });

  revalidatePath("/projects");
}

export async function updateProject(formData: FormData) {
  const { supabase, user } = await requireSession();
  if (!canMutate(user.role)) throw new Error("Unauthorized");
  const id = z.string().uuid().parse(formData.get("id"));

  const parsed = baseSchema.parse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    status: formData.get("status"),
    budget: formData.get("budget")
  });

  await supabase.from("projects").update(parsed).eq("id", id);
  revalidatePath("/projects");
}

export async function deleteProject(formData: FormData) {
  const { supabase, user } = await requireSession();
  if (!canDeleteCompanyData(user.role)) throw new Error("Unauthorized");
  const id = z.string().uuid().parse(formData.get("id"));
  await supabase.from("projects").delete().eq("id", id);
  revalidatePath("/projects");
}

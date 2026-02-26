"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSession } from "@/lib/auth/session";
import { canDeleteCompanyData, canMutate } from "@/lib/auth/permissions";

const schema = z.object({
  project_id: z.string().uuid(),
  amount: z.coerce.number().nonnegative(),
  description: z.string().optional()
});

export async function createFundProvision(formData: FormData) {
  const { supabase, user } = await requireSession();
  if (!canMutate(user.role)) throw new Error("Unauthorized");

  const parsed = schema.parse(Object.fromEntries(formData.entries()));
  await supabase.from("fund_provisions").insert(parsed);
  revalidatePath("/fund-provisions");
}

export async function updateFundProvision(formData: FormData) {
  const { supabase, user } = await requireSession();
  if (!canMutate(user.role)) throw new Error("Unauthorized");

  const id = z.string().uuid().parse(formData.get("id"));
  const parsed = schema.parse(Object.fromEntries(formData.entries()));
  await supabase.from("fund_provisions").update(parsed).eq("id", id);
  revalidatePath("/fund-provisions");
}

export async function deleteFundProvision(formData: FormData) {
  const { supabase, user } = await requireSession();
  if (!canDeleteCompanyData(user.role)) throw new Error("Unauthorized");

  const id = z.string().uuid().parse(formData.get("id"));
  await supabase.from("fund_provisions").delete().eq("id", id);
  revalidatePath("/fund-provisions");
}

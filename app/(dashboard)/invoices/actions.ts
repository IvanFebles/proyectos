"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireSession } from "@/lib/auth/session";
import { canDeleteCompanyData, canMutate } from "@/lib/auth/permissions";

const schema = z.object({
  project_id: z.string().uuid(),
  amount: z.coerce.number().nonnegative(),
  status: z.string().min(2),
  issue_date: z.string().min(4),
  due_date: z.string().min(4)
});

export async function createInvoice(formData: FormData) {
  const { supabase, user } = await requireSession();
  if (!canMutate(user.role)) throw new Error("Unauthorized");

  const parsed = schema.parse(Object.fromEntries(formData.entries()));
  await supabase.from("invoices").insert(parsed);
  revalidatePath("/invoices");
}

export async function updateInvoice(formData: FormData) {
  const { supabase, user } = await requireSession();
  if (!canMutate(user.role)) throw new Error("Unauthorized");
  const id = z.string().uuid().parse(formData.get("id"));
  const parsed = schema.parse(Object.fromEntries(formData.entries()));
  await supabase.from("invoices").update(parsed).eq("id", id);
  revalidatePath("/invoices");
}

export async function deleteInvoice(formData: FormData) {
  const { supabase, user } = await requireSession();
  if (!canDeleteCompanyData(user.role)) throw new Error("Unauthorized");
  const id = z.string().uuid().parse(formData.get("id"));
  await supabase.from("invoices").delete().eq("id", id);
  revalidatePath("/invoices");
}

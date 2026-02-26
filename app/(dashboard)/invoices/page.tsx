import { requireSession } from "@/lib/auth/session";
import { canDeleteCompanyData, canMutate } from "@/lib/auth/permissions";
import { createInvoice, deleteInvoice, updateInvoice } from "@/app/(dashboard)/invoices/actions";

export default async function InvoicesPage() {
  const { supabase, user } = await requireSession();
  let projectsQuery = supabase.from("projects").select("id,name");
  if (user.role !== "admin" && user.empresa_id) projectsQuery = projectsQuery.eq("empresa_id", user.empresa_id);
  const { data: projects } = await projectsQuery;

  const projectIds = projects?.map((p) => p.id) ?? [];
  const { data: invoices } = await supabase
    .from("invoices")
    .select("*")
    .in("project_id", projectIds.length ? projectIds : ["00000000-0000-0000-0000-000000000000"])
    .order("issue_date", { ascending: false });

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">Invoices</h1>
      {canMutate(user.role) && (
        <form action={createInvoice} className="grid gap-2 rounded bg-white p-4 shadow md:grid-cols-5">
          <select name="project_id" required>
            {projects?.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <input name="amount" type="number" step="0.01" placeholder="Amount" required />
          <input name="status" defaultValue="issued" required />
          <input name="issue_date" type="date" required />
          <input name="due_date" type="date" required />
          <button type="submit" className="md:col-span-5">Create invoice</button>
        </form>
      )}

      <div className="space-y-3">
        {invoices?.map((invoice) => (
          <form key={invoice.id} action={updateInvoice} className="grid gap-2 rounded bg-white p-4 shadow md:grid-cols-6">
            <input type="hidden" name="id" value={invoice.id} />
            <select name="project_id" defaultValue={invoice.project_id} disabled={!canMutate(user.role)}>
              {projects?.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <input name="amount" type="number" step="0.01" defaultValue={invoice.amount} disabled={!canMutate(user.role)} />
            <input name="status" defaultValue={invoice.status} disabled={!canMutate(user.role)} />
            <input name="issue_date" type="date" defaultValue={invoice.issue_date} disabled={!canMutate(user.role)} />
            <input name="due_date" type="date" defaultValue={invoice.due_date} disabled={!canMutate(user.role)} />
            {canMutate(user.role) && <button type="submit">Save</button>}
            {canDeleteCompanyData(user.role) && (
              <button formAction={deleteInvoice} className="bg-red-700" type="submit">Delete</button>
            )}
          </form>
        ))}
      </div>
    </section>
  );
}

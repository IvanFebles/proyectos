import { requireSession } from "@/lib/auth/session";
import { canDeleteCompanyData, canMutate } from "@/lib/auth/permissions";
import {
  createFundProvision,
  deleteFundProvision,
  updateFundProvision
} from "@/app/(dashboard)/fund-provisions/actions";

export default async function FundProvisionsPage() {
  const { supabase, user } = await requireSession();

  let projectsQuery = supabase.from("projects").select("id,name");
  if (user.role !== "admin" && user.empresa_id) projectsQuery = projectsQuery.eq("empresa_id", user.empresa_id);
  const { data: projects } = await projectsQuery;

  const projectIds = projects?.map((p) => p.id) ?? [];
  const { data: provisions } = await supabase
    .from("fund_provisions")
    .select("*")
    .in("project_id", projectIds.length ? projectIds : ["00000000-0000-0000-0000-000000000000"])
    .order("created_at", { ascending: false });

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">Fund Provisions</h1>

      {canMutate(user.role) && (
        <form action={createFundProvision} className="grid gap-2 rounded bg-white p-4 shadow md:grid-cols-3">
          <select name="project_id" required>
            {projects?.map((project) => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>
          <input name="amount" type="number" step="0.01" placeholder="Amount" required />
          <input name="description" placeholder="Description" />
          <button type="submit" className="md:col-span-3">Create provision</button>
        </form>
      )}

      <div className="space-y-3">
        {provisions?.map((provision) => (
          <form key={provision.id} action={updateFundProvision} className="grid gap-2 rounded bg-white p-4 shadow md:grid-cols-4">
            <input type="hidden" name="id" value={provision.id} />
            <select name="project_id" defaultValue={provision.project_id} disabled={!canMutate(user.role)}>
              {projects?.map((project) => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
            <input name="amount" type="number" step="0.01" defaultValue={provision.amount} disabled={!canMutate(user.role)} />
            <input name="description" defaultValue={provision.description ?? ""} disabled={!canMutate(user.role)} />
            {canMutate(user.role) && <button type="submit">Save</button>}
            {canDeleteCompanyData(user.role) && (
              <button formAction={deleteFundProvision} className="bg-red-700" type="submit">Delete</button>
            )}
          </form>
        ))}
      </div>
    </section>
  );
}

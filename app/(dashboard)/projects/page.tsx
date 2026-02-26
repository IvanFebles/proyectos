import { requireSession } from "@/lib/auth/session";
import { canDeleteCompanyData, canMutate } from "@/lib/auth/permissions";
import { createProject, deleteProject, updateProject } from "@/app/(dashboard)/projects/actions";

export default async function ProjectsPage() {
  const { supabase, user } = await requireSession();
  let query = supabase.from("projects").select("*").order("created_at", { ascending: false });
  if (user.role !== "admin" && user.empresa_id) query = query.eq("empresa_id", user.empresa_id);
  const { data: projects } = await query;

  return (
    <section className="space-y-6">
      <h1 className="text-2xl font-semibold">Projects</h1>

      {canMutate(user.role) && (
        <form action={createProject} className="grid gap-2 rounded bg-white p-4 shadow md:grid-cols-4">
          <input name="name" placeholder="Name" required />
          <input name="description" placeholder="Description" />
          <input name="status" placeholder="Status" defaultValue="active" required />
          <input name="budget" type="number" step="0.01" placeholder="Budget" required />
          <button type="submit" className="md:col-span-4">Create project</button>
        </form>
      )}

      <div className="space-y-3">
        {projects?.map((project) => (
          <form key={project.id} action={updateProject} className="grid gap-2 rounded bg-white p-4 shadow md:grid-cols-5">
            <input type="hidden" name="id" value={project.id} />
            <input name="name" defaultValue={project.name} disabled={!canMutate(user.role)} required />
            <input name="description" defaultValue={project.description ?? ""} disabled={!canMutate(user.role)} />
            <input name="status" defaultValue={project.status} disabled={!canMutate(user.role)} required />
            <input name="budget" type="number" step="0.01" defaultValue={project.budget} disabled={!canMutate(user.role)} required />
            {canMutate(user.role) && <button type="submit">Save</button>}
            {canDeleteCompanyData(user.role) && (
              <button formAction={deleteProject} className="bg-red-700" type="submit">Delete</button>
            )}
          </form>
        ))}
      </div>
    </section>
  );
}

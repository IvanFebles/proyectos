import { requireSession } from "@/lib/auth/session";

export default async function DashboardPage() {
  const { supabase, user } = await requireSession();

  const projectsQuery = supabase.from("projects").select("id", { count: "exact", head: true });
  const invoicesQuery = supabase.from("invoices").select("id", { count: "exact", head: true });
  const provisionsQuery = supabase.from("fund_provisions").select("id", { count: "exact", head: true });

  if (user.role !== "admin" && user.empresa_id) {
    projectsQuery.eq("empresa_id", user.empresa_id);
    invoicesQuery.in("project_id", (await supabase.from("projects").select("id").eq("empresa_id", user.empresa_id)).data?.map((p) => p.id) ?? []);
    provisionsQuery.in("project_id", (await supabase.from("projects").select("id").eq("empresa_id", user.empresa_id)).data?.map((p) => p.id) ?? []);
  }

  const [{ count: projectsCount }, { count: invoicesCount }, { count: provisionsCount }] = await Promise.all([
    projectsQuery,
    invoicesQuery,
    provisionsQuery
  ]);

  return (
    <section className="grid gap-4 md:grid-cols-3">
      <article className="rounded bg-white p-4 shadow">
        <h2 className="text-sm text-slate-500">Projects</h2>
        <p className="text-3xl font-semibold">{projectsCount ?? 0}</p>
      </article>
      <article className="rounded bg-white p-4 shadow">
        <h2 className="text-sm text-slate-500">Invoices</h2>
        <p className="text-3xl font-semibold">{invoicesCount ?? 0}</p>
      </article>
      <article className="rounded bg-white p-4 shadow">
        <h2 className="text-sm text-slate-500">Fund Provisions</h2>
        <p className="text-3xl font-semibold">{provisionsCount ?? 0}</p>
      </article>
    </section>
  );
}

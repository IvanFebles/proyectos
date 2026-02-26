"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/app/components/AuthProvider";
import { supabase } from "@/lib/supabase";
import { KpiCard } from "@/app/components/KpiCard";

export default function DashboardPage() {
  const { selectedCompanyId } = useAuth();
  const [kpis, setKpis] = useState({ activeProjects: 0, pendingProvisions: 0, unpaidInvoices: 0, totalBudget: 0 });

  useEffect(() => {
    const load = async () => {
      if (!selectedCompanyId) return;
      const [projects, provisions, invoices, budgets] = await Promise.all([
        supabase.from("projects").select("id", { count: "exact", head: true }).eq("company_id", selectedCompanyId).eq("status", "active"),
        supabase
          .from("fund_provisions")
          .select("id", { count: "exact", head: true })
          .eq("company_id", selectedCompanyId)
          .eq("status", "pending"),
        supabase
          .from("invoices")
          .select("id", { count: "exact", head: true })
          .eq("company_id", selectedCompanyId)
          .in("status", ["sent", "overdue"]),
        supabase.from("budgets").select("total_amount").eq("company_id", selectedCompanyId)
      ]);

      const totalBudget = (budgets.data ?? []).reduce((sum, b) => sum + Number(b.total_amount), 0);
      setKpis({
        activeProjects: projects.count ?? 0,
        pendingProvisions: provisions.count ?? 0,
        unpaidInvoices: invoices.count ?? 0,
        totalBudget
      });
    };
    load();
  }, [selectedCompanyId]);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Dashboard</h2>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Active projects" value={kpis.activeProjects} />
        <KpiCard label="Pending provisions" value={kpis.pendingProvisions} />
        <KpiCard label="Unpaid invoices" value={kpis.unpaidInvoices} />
        <KpiCard label="Total budget" value={`$${kpis.totalBudget.toLocaleString()}`} />
      </div>
    </div>
  );
}

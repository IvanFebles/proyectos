"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/app/components/AuthProvider";
import { supabase } from "@/lib/supabase";

interface BudgetRow {
  id: number;
  currency: string;
  total_amount: number;
  project: { name: string };
}

interface Project {
  id: number;
  name: string;
}

export default function BudgetsPage() {
  const { selectedCompanyId, selectedRole } = useAuth();
  const [rows, setRows] = useState<BudgetRow[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [qty, setQty] = useState("1");
  const [price, setPrice] = useState("0");
  const [tax, setTax] = useState("16");
  const canEdit = selectedRole === "admin" || selectedRole === "empresa";

  const total = useMemo(() => {
    const subtotal = Number(qty) * Number(price);
    return subtotal + subtotal * (Number(tax) / 100);
  }, [qty, price, tax]);

  const load = async () => {
    if (!selectedCompanyId) return;
    const [budgetRes, projectRes] = await Promise.all([
      supabase.from("budgets").select("id,currency,total_amount,project:projects(name)").eq("company_id", selectedCompanyId).order("id", { ascending: false }),
      supabase.from("projects").select("id,name").eq("company_id", selectedCompanyId)
    ]);
    setRows((budgetRes.data as unknown as BudgetRow[]) ?? []);
    setProjects(projectRes.data ?? []);
  };

  useEffect(() => {
    load();
  }, [selectedCompanyId]);

  const createBudget = async (e: FormEvent) => {
    e.preventDefault();
    const { data } = await supabase
      .from("budgets")
      .insert({ company_id: selectedCompanyId, project_id: Number(projectId), currency, total_amount: total })
      .select("id")
      .single();
    if (data) {
      await supabase.from("budget_items").insert({
        budget_id: data.id,
        concept: "Base concept",
        qty: Number(qty),
        unit_price: Number(price),
        tax_percent: Number(tax)
      });
    }
    load();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Budgets</h2>
      {canEdit ? (
        <form onSubmit={createBudget} className="grid gap-2 rounded-lg bg-white p-4 shadow-sm md:grid-cols-3">
          <select value={projectId} onChange={(e) => setProjectId(e.target.value)} required>
            <option value="">Project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          <input value={currency} onChange={(e) => setCurrency(e.target.value)} placeholder="Currency" />
          <input value={qty} onChange={(e) => setQty(e.target.value)} placeholder="Qty" type="number" min="1" />
          <input value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Unit price" type="number" min="0" step="0.01" />
          <input value={tax} onChange={(e) => setTax(e.target.value)} placeholder="Tax %" type="number" min="0" step="0.01" />
          <div className="flex items-center justify-between rounded-md border px-3 py-2">
            <span className="text-sm">Total preview</span>
            <strong>${total.toFixed(2)}</strong>
          </div>
          <button className="bg-brand-700 text-white md:col-span-3">Create Budget</button>
        </form>
      ) : null}
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="py-2">Project</th>
              <th>Currency</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b last:border-0">
                <td className="py-2">{row.project?.name}</td>
                <td>{row.currency}</td>
                <td>{row.total_amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

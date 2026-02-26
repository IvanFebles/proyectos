"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/app/components/AuthProvider";
import { supabase } from "@/lib/supabase";

interface Invoice {
  id: number;
  number: string;
  total: number;
  status: string;
  project: { name: string };
}

interface Project {
  id: number;
  name: string;
  client_id: number;
}

export default function InvoicesPage() {
  const { selectedCompanyId, selectedRole } = useAuth();
  const [rows, setRows] = useState<Invoice[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState("");
  const [number, setNumber] = useState("");
  const [qty, setQty] = useState("1");
  const [unitPrice, setUnitPrice] = useState("0");
  const [tax, setTax] = useState("16");
  const [search, setSearch] = useState("");
  const canEdit = selectedRole === "admin" || selectedRole === "empresa";

  const computed = useMemo(() => {
    const subtotal = Number(qty) * Number(unitPrice);
    const taxTotal = subtotal * (Number(tax) / 100);
    return { subtotal, taxTotal, total: subtotal + taxTotal };
  }, [qty, unitPrice, tax]);

  const load = async () => {
    if (!selectedCompanyId) return;
    const [invoiceRes, projectRes] = await Promise.all([
      supabase.from("invoices").select("id,number,total,status,project:projects(name)").eq("company_id", selectedCompanyId).order("id", { ascending: false }),
      supabase.from("projects").select("id,name,client_id").eq("company_id", selectedCompanyId)
    ]);
    setRows((invoiceRes.data as unknown as Invoice[]) ?? []);
    setProjects(projectRes.data ?? []);
  };

  useEffect(() => {
    load();
  }, [selectedCompanyId]);

  const filtered = useMemo(() => rows.filter((r) => r.number.toLowerCase().includes(search.toLowerCase())), [rows, search]);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    const selectedProject = projects.find((p) => p.id === Number(projectId));
    if (!selectedProject || !selectedCompanyId) return;
    const { data } = await supabase
      .from("invoices")
      .insert({
        company_id: selectedCompanyId,
        project_id: selectedProject.id,
        client_id: selectedProject.client_id,
        number,
        issue_date: new Date().toISOString().slice(0, 10),
        due_date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        subtotal: computed.subtotal,
        tax_total: computed.taxTotal,
        total: computed.total,
        status: "draft"
      })
      .select("id")
      .single();

    if (data) {
      await supabase.from("invoice_items").insert({
        invoice_id: data.id,
        concept: "Service",
        qty: Number(qty),
        unit_price: Number(unitPrice),
        tax_percent: Number(tax)
      });
    }
    load();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Invoices</h2>
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <input className="w-full" placeholder="Search invoices" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {canEdit ? (
        <form onSubmit={create} className="grid gap-2 rounded-lg bg-white p-4 shadow-sm md:grid-cols-4">
          <input value={number} onChange={(e) => setNumber(e.target.value)} required placeholder="Invoice number" />
          <select value={projectId} onChange={(e) => setProjectId(e.target.value)} required>
            <option value="">Project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          <input value={qty} onChange={(e) => setQty(e.target.value)} type="number" min="1" />
          <input value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} type="number" min="0" step="0.01" placeholder="Unit price" />
          <input value={tax} onChange={(e) => setTax(e.target.value)} type="number" min="0" step="0.01" placeholder="Tax" />
          <div className="rounded-md border px-3 py-2 text-sm">Total: ${computed.total.toFixed(2)}</div>
          <button className="bg-brand-700 text-white md:col-span-2">Create Invoice</button>
        </form>
      ) : null}
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="py-2">Number</th>
              <th>Project</th>
              <th>Status</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id} className="border-b last:border-0">
                <td className="py-2">{row.number}</td>
                <td>{row.project?.name}</td>
                <td>{row.status}</td>
                <td>{row.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

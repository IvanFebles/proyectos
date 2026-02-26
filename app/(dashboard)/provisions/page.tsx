"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/app/components/AuthProvider";
import { supabase } from "@/lib/supabase";

interface Provision {
  id: number;
  amount: number;
  reason: string;
  status: "pending" | "approved" | "rejected" | "paid";
  project: { name: string };
}

interface Project {
  id: number;
  name: string;
}

export default function ProvisionsPage() {
  const { selectedCompanyId, selectedRole, session } = useAuth();
  const [rows, setRows] = useState<Provision[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState("");
  const [amount, setAmount] = useState("0");
  const [reason, setReason] = useState("");
  const [search, setSearch] = useState("");

  const canRequest = selectedRole === "admin" || selectedRole === "pm";
  const canApprove = selectedRole === "admin" || selectedRole === "empresa";

  const load = async () => {
    if (!selectedCompanyId) return;
    const [provisionRes, projectRes] = await Promise.all([
      supabase.from("fund_provisions").select("id,amount,reason,status,project:projects(name)").eq("company_id", selectedCompanyId).order("id", { ascending: false }),
      supabase.from("projects").select("id,name").eq("company_id", selectedCompanyId)
    ]);
    setRows((provisionRes.data as unknown as Provision[]) ?? []);
    setProjects(projectRes.data ?? []);
  };

  useEffect(() => {
    load();
  }, [selectedCompanyId]);

  const filtered = useMemo(
    () => rows.filter((row) => `${row.project?.name} ${row.reason}`.toLowerCase().includes(search.toLowerCase())),
    [rows, search]
  );

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!session?.user?.id) return;
    await supabase.from("fund_provisions").insert({
      company_id: selectedCompanyId,
      project_id: Number(projectId),
      requested_by: session.user.id,
      amount: Number(amount),
      reason,
      status: "pending"
    });
    setReason("");
    setAmount("0");
    load();
  };

  const updateStatus = async (id: number, status: Provision["status"]) => {
    await supabase.from("fund_provisions").update({ status }).eq("id", id);
    load();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Fund Provisions</h2>
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <input className="w-full" placeholder="Search provisions" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {canRequest ? (
        <form onSubmit={create} className="grid gap-2 rounded-lg bg-white p-4 shadow-sm md:grid-cols-4">
          <select value={projectId} onChange={(e) => setProjectId(e.target.value)} required>
            <option value="">Project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          <input value={amount} onChange={(e) => setAmount(e.target.value)} type="number" min="0" step="0.01" placeholder="Amount" />
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason" />
          <button className="bg-brand-700 text-white">Request provision</button>
        </form>
      ) : null}
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="py-2">Project</th>
              <th>Amount</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => (
              <tr key={row.id} className="border-b last:border-0">
                <td className="py-2">{row.project?.name}</td>
                <td>{row.amount}</td>
                <td>{row.reason}</td>
                <td>{row.status}</td>
                <td className="space-x-2">
                  {canApprove && row.status === "pending" ? (
                    <>
                      <button className="bg-emerald-600 text-white" onClick={() => updateStatus(row.id, "approved")}>Approve</button>
                      <button className="bg-red-600 text-white" onClick={() => updateStatus(row.id, "rejected")}>Reject</button>
                    </>
                  ) : null}
                  {canApprove && row.status === "approved" ? (
                    <button className="bg-slate-900 text-white" onClick={() => updateStatus(row.id, "paid")}>Mark paid</button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/app/components/AuthProvider";
import { supabase } from "@/lib/supabase";

interface Project {
  id: number;
  name: string;
  status: string;
  start_date: string;
}

interface Client {
  id: number;
  name: string;
}

export default function ProjectsPage() {
  const { selectedCompanyId, selectedRole } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [name, setName] = useState("");
  const [clientId, setClientId] = useState("");
  const [search, setSearch] = useState("");
  const canEdit = selectedRole === "admin" || selectedRole === "pm";

  const load = async () => {
    if (!selectedCompanyId) return;
    const [projectsRes, clientsRes] = await Promise.all([
      supabase.from("projects").select("id,name,status,start_date").eq("company_id", selectedCompanyId).order("id", { ascending: false }),
      supabase.from("clients").select("id,name").eq("company_id", selectedCompanyId)
    ]);
    setProjects(projectsRes.data ?? []);
    setClients(clientsRes.data ?? []);
  };

  useEffect(() => {
    load();
  }, [selectedCompanyId]);

  const filtered = useMemo(() => projects.filter((p) => p.name.toLowerCase().includes(search.toLowerCase())), [projects, search]);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedCompanyId) return;
    await supabase.from("projects").insert({ company_id: selectedCompanyId, client_id: Number(clientId), name, status: "active" });
    setName("");
    setClientId("");
    load();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Projects</h2>
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <input className="w-full" placeholder="Search projects" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {canEdit ? (
        <form onSubmit={add} className="grid gap-2 rounded-lg bg-white p-4 shadow-sm md:grid-cols-3">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Project name" required />
          <select value={clientId} onChange={(e) => setClientId(e.target.value)} required>
            <option value="">Select client</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button className="bg-brand-700 text-white">Create Project</button>
        </form>
      ) : null}
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="py-2">Name</th>
              <th>Status</th>
              <th>Start</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((project) => (
              <tr key={project.id} className="border-b last:border-0">
                <td className="py-2">{project.name}</td>
                <td>{project.status}</td>
                <td>{project.start_date ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

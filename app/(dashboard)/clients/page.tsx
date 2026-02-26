"use client";

import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "@/app/components/AuthProvider";
import { supabase } from "@/lib/supabase";

interface Client {
  id: number;
  name: string;
  email: string;
}

export default function ClientsPage() {
  const { selectedCompanyId, selectedRole } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const canEdit = selectedRole === "admin" || selectedRole === "empresa" || selectedRole === "pm";

  const load = async () => {
    if (!selectedCompanyId) return;
    const { data } = await supabase.from("clients").select("id,name,email").eq("company_id", selectedCompanyId).order("id", { ascending: false });
    setClients(data ?? []);
  };

  useEffect(() => {
    load();
  }, [selectedCompanyId]);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedCompanyId) return;
    await supabase.from("clients").insert({ company_id: selectedCompanyId, name, email });
    setName("");
    setEmail("");
    load();
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Clients</h2>
      {canEdit ? (
        <form onSubmit={add} className="grid gap-2 rounded-lg bg-white p-4 shadow-sm md:grid-cols-4">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" required />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" type="email" required />
          <button className="bg-brand-700 text-white md:col-span-2">Add Client</button>
        </form>
      ) : null}
      <div className="rounded-lg bg-white p-4 shadow-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="py-2">Name</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.id} className="border-b last:border-0">
                <td className="py-2">{client.name}</td>
                <td>{client.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

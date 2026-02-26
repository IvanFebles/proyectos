"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AuthProvider, useAuth } from "./AuthProvider";

function ShellContent({ children }: { children: React.ReactNode }) {
  const { loading, session, memberships, selectedCompanyId, setSelectedCompanyId, selectedRole, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  if (!loading && !session) {
    router.replace("/login");
  }

  if (loading || !session) {
    return <div className="p-6">Loading...</div>;
  }

  const nav = [
    ["Dashboard", "/dashboard"],
    ["Clients", "/clients"],
    ["Projects", "/projects"],
    ["Budgets", "/budgets"],
    ["Fund Provisions", "/provisions"],
    ["Invoices", "/invoices"]
  ];

  return (
    <div className="min-h-screen">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
          <h1 className="text-xl font-semibold text-brand-700">VaniWorks</h1>
          <div className="flex items-center gap-3">
            <select
              value={selectedCompanyId ?? ""}
              onChange={(e) => setSelectedCompanyId(Number(e.target.value))}
              className="min-w-48"
            >
              {memberships.map((m) => (
                <option key={m.id} value={m.company_id}>
                  {m.company.name} ({m.role})
                </option>
              ))}
            </select>
            <button className="bg-slate-900 text-white" onClick={() => signOut()}>
              Logout
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl grid-cols-[220px_1fr] gap-6 px-6 py-6">
        <aside className="rounded-lg bg-white p-4 shadow-sm">
          <p className="mb-4 text-xs uppercase tracking-wide text-slate-500">Role: {selectedRole}</p>
          <nav className="space-y-1">
            {nav.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                className={`block rounded-md px-3 py-2 text-sm ${pathname === href ? "bg-brand-50 text-brand-700" : "hover:bg-slate-100"}`}
              >
                {label}
              </Link>
            ))}
          </nav>
        </aside>
        <main className="space-y-4">{children}</main>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ShellContent>{children}</ShellContent>
    </AuthProvider>
  );
}

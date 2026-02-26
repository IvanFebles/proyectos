import { Navigation } from "@/components/nav";
import { requireSession } from "@/lib/auth/session";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { user } = await requireSession();

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl p-6">
      <Navigation />
      <p className="mb-4 text-sm text-slate-600">Logged in as {user.email} ({user.role})</p>
      {children}
    </main>
  );
}

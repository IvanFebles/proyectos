import Link from "next/link";

export function Navigation() {
  return (
    <nav className="mb-6 flex items-center justify-between rounded bg-white p-4 shadow">
      <div className="flex gap-4">
        <Link href="/dashboard" className="font-medium">Dashboard</Link>
        <Link href="/projects" className="font-medium">Projects</Link>
        <Link href="/invoices" className="font-medium">Invoices</Link>
        <Link href="/fund-provisions" className="font-medium">Fund Provisions</Link>
      </div>
      <form action="/api/auth/logout" method="post">
        <button type="submit">Logout</button>
      </form>
    </nav>
  );
}

import Link from "next/link";
import { loginAction } from "@/app/(auth)/actions";

export default function LoginPage() {
  return (
    <main className="mx-auto mt-20 w-full max-w-md rounded bg-white p-6 shadow">
      <h1 className="mb-4 text-2xl font-semibold">Login to VaniWorks</h1>
      <form action={loginAction} className="space-y-3">
        <input name="email" type="email" placeholder="Email" required className="w-full" />
        <input name="password" type="password" placeholder="Password" required className="w-full" />
        <button type="submit" className="w-full">Sign in</button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        No account? <Link className="text-slate-900 underline" href="/register">Register</Link>
      </p>
    </main>
  );
}

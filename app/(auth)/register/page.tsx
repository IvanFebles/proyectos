import Link from "next/link";
import { registerAction } from "@/app/(auth)/actions";

export default function RegisterPage() {
  return (
    <main className="mx-auto mt-20 w-full max-w-md rounded bg-white p-6 shadow">
      <h1 className="mb-4 text-2xl font-semibold">Create account</h1>
      <form action={registerAction} className="space-y-3">
        <input name="email" type="email" placeholder="Email" required className="w-full" />
        <input name="password" type="password" placeholder="Password" required className="w-full" />
        <select name="role" required className="w-full">
          <option value="empresa">empresa</option>
          <option value="pm">pm</option>
          <option value="clientefinal">clientefinal</option>
        </select>
        <input name="empresaId" type="text" placeholder="Empresa ID (required for pm/clientefinal)" className="w-full" />
        <button type="submit" className="w-full">Register</button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        Already have an account? <Link className="text-slate-900 underline" href="/login">Login</Link>
      </p>
    </main>
  );
}

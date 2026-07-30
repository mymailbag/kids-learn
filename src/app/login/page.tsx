"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("student@kidslearn.local");
  const [password, setPassword] = useState("student123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await api<{ redirect: string }>("/api/auth/login", {
        method: "POST",
        json: { email, password },
      });
      router.push(data.redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <Link href="/" className="font-display mb-6 text-2xl font-semibold">
        Kids Learn
      </Link>
      <form onSubmit={onSubmit} className="surface animate-rise rounded-3xl p-6 md:p-8">
        <h1 className="font-display text-3xl font-semibold">Log in</h1>
        <p className="mt-2 text-sm text-[var(--ink-soft)]">
          Demo: student@ / teacher@ / parent@ / admin@ (super) / ops@ (admin) — see README
        </p>
        <div className="mt-6 space-y-4">
          <div>
            <label className="label">Email</label>
            <input className="field" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              className="field"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {error && <p className="text-sm font-semibold text-[var(--coral)]">{error}</p>}
          <button className="btn btn-primary w-full" disabled={loading}>
            {loading ? "Signing in…" : "Log in"}
          </button>
        </div>
        <p className="mt-4 text-sm text-[var(--ink-soft)]">
          New here? <Link href="/signup" className="font-bold text-[var(--leaf)]">Sign up</Link>
        </p>
      </form>
    </div>
  );
}

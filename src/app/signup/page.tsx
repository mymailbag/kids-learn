"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { YEAR_GROUPS, yearGroupLabel, type YearGroup } from "@/lib/subjects";

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<"student" | "parent">("student");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [yearGroup, setYearGroup] = useState<YearGroup>(6);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const data = await api<{ redirect: string }>("/api/auth/signup", {
        method: "POST",
        json: { role, displayName, email, password, yearGroup },
      });
      router.push(data.redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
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
        <h1 className="font-display text-3xl font-semibold">Create account</h1>
        <p className="mt-2 text-sm text-[var(--ink-soft)]">
          Students and parents can sign up. Classes follow British National Curriculum Years 4–9.
        </p>
        <div className="mt-6 space-y-4">
          <div className="flex gap-2">
            {(["student", "parent"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`flex-1 rounded-full py-2 text-sm font-bold capitalize ${
                  role === r ? "bg-[var(--leaf)] text-white" : "bg-white border border-[var(--line)]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <div>
            <label className="label">Display name</label>
            <input
              className="field"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              className="field"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              className="field"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {role === "student" && (
            <div>
              <label className="label">School year</label>
              <select
                className="field"
                value={yearGroup}
                onChange={(e) => setYearGroup(Number(e.target.value) as YearGroup)}
              >
                {YEAR_GROUPS.map((y) => (
                  <option key={y} value={y}>
                    {yearGroupLabel(y)}
                  </option>
                ))}
              </select>
            </div>
          )}
          {error && <p className="text-sm font-semibold text-[var(--coral)]">{error}</p>}
          <button className="btn btn-primary w-full" disabled={loading}>
            {loading ? "Creating…" : "Sign up"}
          </button>
        </div>
        <p className="mt-4 text-sm text-[var(--ink-soft)]">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-[var(--leaf)]">
            Log in
          </Link>
        </p>
      </form>
    </div>
  );
}

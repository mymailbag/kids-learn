"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import type { PaymentMethod, PlanKind } from "@/lib/types";

export default function ParentBillingPage() {
  const [plans, setPlans] = useState<
    { id: PlanKind; title: string; price: string; blurb: string }[]
  >([]);
  const [children, setChildren] = useState<{ id: string; displayName: string }[]>([]);
  const [studentId, setStudentId] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [plan, setPlan] = useState<PlanKind>("monthly");
  const [result, setResult] = useState("");

  useEffect(() => {
    Promise.all([
      api<{ plans: typeof plans }>("/api/billing"),
      api<{ children: { id: string; displayName: string }[] }>("/api/auth/me"),
    ])
      .then(([b, me]) => {
        setPlans(b.plans);
        setChildren(me.children ?? []);
        if (me.children?.[0]) setStudentId(me.children[0].id);
      })
      .catch(() => {
        window.location.href = "/login";
      });
  }, []);

  async function checkout() {
    try {
      const data = await api<{ checkout: { message: string } }>("/api/billing", {
        method: "POST",
        json: { plan, method, studentId },
      });
      setResult(data.checkout.message);
    } catch (e) {
      setResult(e instanceof Error ? e.message : "Failed");
    }
  }

  return (
    <AppShell role="parent" title="Pay for your child">
      <div className="mb-4">
        <label className="label">Child</label>
        <select className="field max-w-sm" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
          {children.map((c) => (
            <option key={c.id} value={c.id}>
              {c.displayName}
            </option>
          ))}
        </select>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {plans.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPlan(p.id)}
            className={`surface rounded-3xl p-5 text-left ${plan === p.id ? "ring-2 ring-[var(--leaf)]" : ""}`}
          >
            <p className="font-display text-xl font-semibold">{p.title}</p>
            <p className="mt-1 font-bold text-[var(--leaf)]">{p.price}</p>
            <p className="mt-2 text-sm text-[var(--ink-soft)]">{p.blurb}</p>
          </button>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ["card", "Card"],
            ["paypal", "PayPal"],
            ["bitcoin", "Bitcoin"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`rounded-full px-4 py-2 text-sm font-bold ${
              method === id ? "bg-[var(--leaf)] text-white" : "bg-white border border-[var(--line)]"
            }`}
            onClick={() => setMethod(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <button type="button" className="btn btn-primary mt-6" onClick={checkout} disabled={!studentId}>
        Pay now
      </button>
      {result && <p className="mt-4 font-semibold text-[var(--leaf)]">{result}</p>}
    </AppShell>
  );
}

"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import type { PaymentMethod, PlanKind } from "@/lib/types";

export default function StudentBillingPage() {
  const [plans, setPlans] = useState<
    { id: PlanKind; title: string; price: string; blurb: string }[]
  >([]);
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [plan, setPlan] = useState<PlanKind>("monthly");
  const [note, setNote] = useState("");
  const [result, setResult] = useState("");

  useEffect(() => {
    api<{
      plans: typeof plans;
      note: string;
      subscription?: { plan: string; credits: number; method: string };
    }>("/api/billing")
      .then((d) => {
        setPlans(d.plans);
        setNote(d.note);
        if (d.subscription) {
          setResult(
            `Active: ${d.subscription.plan} via ${d.subscription.method} (${d.subscription.credits} credits)`,
          );
        }
      })
      .catch(() => {
        window.location.href = "/login";
      });
  }, []);

  async function checkout() {
    try {
      const data = await api<{
        checkout: { message: string };
        subscription: { plan: string; credits: number };
      }>("/api/billing", { method: "POST", json: { plan, method } });
      setResult(`${data.checkout.message} · Plan ${data.subscription.plan}, ${data.subscription.credits} credits`);
    } catch (e) {
      setResult(e instanceof Error ? e.message : "Payment failed");
    }
  }

  return (
    <AppShell role="student" title="Subscribe">
      <p className="mb-4 text-sm text-[var(--ink-soft)]">{note}</p>
      <div className="grid gap-3 md:grid-cols-2">
        {plans.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPlan(p.id)}
            className={`surface rounded-3xl p-5 text-left ${
              plan === p.id ? "ring-2 ring-[var(--leaf)]" : ""
            }`}
          >
            <p className="font-display text-xl font-semibold">{p.title}</p>
            <p className="mt-1 font-bold text-[var(--leaf)]">{p.price}</p>
            <p className="mt-2 text-sm text-[var(--ink-soft)]">{p.blurb}</p>
          </button>
        ))}
      </div>

      <h2 className="font-display mt-8 mb-3 text-xl font-semibold">Payment method</h2>
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["card", "Card (Stripe)"],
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
      <button type="button" className="btn btn-primary mt-6" onClick={checkout}>
        Continue to pay
      </button>
      {result && <p className="mt-4 font-semibold text-[var(--leaf)]">{result}</p>}
    </AppShell>
  );
}

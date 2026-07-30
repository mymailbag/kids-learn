"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import { SUBJECT_LABELS } from "@/lib/subjects";
import type { LessonPlan } from "@/lib/types";

type PlanRow = LessonPlan & { teacherName?: string };

export default function AdminLessonPlansPage() {
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");

  async function load() {
    const data = await api<{ plans: PlanRow[] }>("/api/admin/lesson-plans");
    setPlans(data.plans);
  }

  useEffect(() => {
    load().catch(() => {
      window.location.href = "/login";
    });
  }, []);

  async function decide(id: string, decision: "approved" | "rejected") {
    setMsg("");
    try {
      await api("/api/admin/lesson-plans", {
        method: "POST",
        json: { id, decision, note: notes[id] },
      });
      setMsg(`Plan ${decision}.`);
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  }

  const pending = plans.filter((p) => p.status === "pending_review");

  return (
    <AppShell role="super_admin" title="Review lesson plans">
      {msg && <p className="mb-4 font-semibold text-[var(--leaf)]">{msg}</p>}
      <div className="space-y-4">
        {pending.length === 0 && (
          <p className="text-[var(--ink-soft)]">No plans awaiting review.</p>
        )}
        {pending.map((p) => (
          <div key={p.id} className="surface rounded-3xl p-5">
            <h2 className="font-display text-xl font-semibold">{p.title}</h2>
            <p className="text-sm text-[var(--ink-soft)]">
              {p.teacherName} · {SUBJECT_LABELS[p.subject]} · Year {p.yearGroup}
            </p>
            <p className="mt-3 whitespace-pre-wrap text-sm">{p.objectives}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--ink-soft)]">{p.outline}</p>
            <textarea
              className="field mt-3"
              placeholder="Note (required to reject)"
              value={notes[p.id] ?? ""}
              onChange={(e) => setNotes((n) => ({ ...n, [p.id]: e.target.value }))}
            />
            <div className="mt-3 flex gap-2">
              <button type="button" className="btn btn-primary" onClick={() => decide(p.id, "approved")}>
                Approve
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => decide(p.id, "rejected")}>
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
      <h2 className="font-display mt-10 mb-3 text-xl font-semibold">All plans</h2>
      <div className="space-y-2">
        {plans.map((p) => (
          <div key={p.id} className="surface rounded-2xl p-3 text-sm flex justify-between gap-2">
            <span>
              {p.title} · {p.teacherName}
            </span>
            <span className="pill">{p.status}</span>
          </div>
        ))}
      </div>
    </AppShell>
  );
}

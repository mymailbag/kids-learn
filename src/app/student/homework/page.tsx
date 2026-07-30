"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import { SUBJECT_LABELS } from "@/lib/subjects";
import type { Homework } from "@/lib/types";

export default function StudentHomeworkPage() {
  const [items, setItems] = useState<Homework[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  async function load() {
    const data = await api<{ homework: Homework[] }>("/api/homework");
    setItems(data.homework);
  }

  useEffect(() => {
    load().catch(() => {
      window.location.href = "/login";
    });
  }, []);

  async function submit(id: string) {
    await api("/api/homework", {
      method: "POST",
      json: { action: "submit", id, submissionText: drafts[id] ?? "" },
    });
    await load();
  }

  return (
    <AppShell role="student" title="Homework corner">
      <div className="space-y-4">
        {items.length === 0 && <p>No homework yet — enjoy the free time!</p>}
        {items.map((h) => (
          <div key={h.id} className="surface rounded-3xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold">{h.title}</h2>
              <span className="pill">{h.status}</span>
            </div>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              {SUBJECT_LABELS[h.subject]} · Due {new Date(h.dueAt).toLocaleString()}
            </p>
            <p className="mt-3">{h.instructions}</p>
            {h.status === "assigned" && (
              <div className="mt-4 space-y-2">
                <textarea
                  className="field min-h-[100px]"
                  placeholder="Write your answer…"
                  value={drafts[h.id] ?? ""}
                  onChange={(e) => setDrafts((d) => ({ ...d, [h.id]: e.target.value }))}
                />
                <button type="button" className="btn btn-primary" onClick={() => submit(h.id)}>
                  Submit
                </button>
              </div>
            )}
            {h.status !== "assigned" && (
              <div className="mt-3 rounded-2xl bg-white/70 p-3 text-sm">
                <p>
                  <strong>Your work:</strong> {h.submissionText}
                </p>
                {h.status === "graded" && (
                  <p className="mt-2">
                    Score: <strong>{h.score}</strong> — {h.feedback}
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </AppShell>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import { SUBJECT_LABELS } from "@/lib/subjects";

type Session = {
  code: string;
  subject: string;
  status: string;
  teacherName?: string;
  participantCount: number;
};

export default function AdminLivePage() {
  const [sessions, setSessions] = useState<Session[]>([]);

  async function load() {
    const data = await api<{ sessions: Session[] }>("/api/admin/live");
    setSessions(data.sessions);
  }

  useEffect(() => {
    load().catch(() => {
      window.location.href = "/login";
    });
    const t = setInterval(() => {
      load().catch(() => undefined);
    }, 4000);
    return () => clearInterval(t);
  }, []);

  return (
    <AppShell role="super_admin" title="Live sessions">
      <p className="mb-4 text-[var(--ink-soft)]">
        Monitor any live or lobby class. Join as a silent monitor to observe teaching quality.
      </p>
      <div className="space-y-3">
        {sessions.length === 0 && (
          <p className="text-[var(--ink-soft)]">No live sessions right now.</p>
        )}
        {sessions.map((s) => (
          <div
            key={s.code}
            className="surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
          >
            <div>
              <p className="font-bold">
                {SUBJECT_LABELS[s.subject as keyof typeof SUBJECT_LABELS] ?? s.subject} · {s.code}
              </p>
              <p className="text-sm text-[var(--ink-soft)]">
                {s.teacherName} · {s.status} · {s.participantCount} in room
              </p>
            </div>
            <Link href={`/class/${s.code}`} className="btn btn-primary !py-2">
              Join to monitor
            </Link>
          </div>
        ))}
      </div>
    </AppShell>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";

export default function AdminHome() {
  const [data, setData] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    api<Record<string, unknown>>("/api/auth/me").then(setData).catch(() => {
      window.location.href = "/login";
    });
  }, []);

  const pending = (data?.pendingPlans as unknown[]) ?? [];
  const live = (data?.liveSessions as { code: string }[]) ?? [];
  const emails = (data?.emailOutbox as { recipient: string; template: string; subject: string }[]) ?? [];

  return (
    <AppShell role="super_admin" title="Super admin">
      <div className="grid gap-4 md:grid-cols-4">
        <div className="surface rounded-3xl p-5">
          <p className="text-sm font-bold text-[var(--ink-soft)]">Teachers</p>
          <p className="font-display text-4xl font-semibold">{String(data?.teachers ?? 0)}</p>
        </div>
        <div className="surface rounded-3xl p-5">
          <p className="text-sm font-bold text-[var(--ink-soft)]">Students</p>
          <p className="font-display text-4xl font-semibold">{String(data?.students ?? 0)}</p>
        </div>
        <div className="surface rounded-3xl p-5">
          <p className="text-sm font-bold text-[var(--ink-soft)]">Admins</p>
          <p className="font-display text-4xl font-semibold">{String(data?.admins ?? 0)}</p>
        </div>
        <div className="surface rounded-3xl p-5">
          <p className="text-sm font-bold text-[var(--ink-soft)]">Live now</p>
          <p className="font-display text-4xl font-semibold">{live.length}</p>
        </div>
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/admin/live" className="btn btn-primary">
          Monitor live sessions
        </Link>
        <Link href="/admin/admins" className="btn btn-secondary">
          Create admins
        </Link>
        <Link href="/admin/passwords" className="btn btn-secondary">
          Reset passwords
        </Link>
        <Link href="/admin/lesson-plans" className="btn btn-secondary">
          Lesson plans ({pending.length})
        </Link>
        <Link href="/admin/reports" className="btn btn-secondary">
          Reports ({String(data?.openReports ?? 0)})
        </Link>
      </div>
      <h2 className="font-display mt-10 mb-3 text-xl font-semibold">Recent emails (demo outbox)</h2>
      <div className="space-y-2">
        {emails.length === 0 && (
          <p className="text-[var(--ink-soft)]">No emails yet — book a class to queue reminders.</p>
        )}
        {emails.map((e, i) => (
          <div key={i} className="surface rounded-2xl p-3 text-sm">
            <strong>{e.template}</strong> → {e.recipient}
            <div className="text-[var(--ink-soft)]">{e.subject}</div>
          </div>
        ))}
      </div>
    </AppShell>
  );
}

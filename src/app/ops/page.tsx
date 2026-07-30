"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";

export default function OpsHome() {
  const [data, setData] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    api<Record<string, unknown>>("/api/auth/me").then(setData).catch(() => {
      window.location.href = "/login";
    });
  }, []);

  const pending = (data?.pendingPlans as unknown[]) ?? [];

  return (
    <AppShell role="admin" title="Admin overview">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="surface rounded-3xl p-5">
          <p className="text-sm font-bold text-[var(--ink-soft)]">Pending lesson plans</p>
          <p className="font-display text-4xl font-semibold">{pending.length}</p>
          <Link href="/ops/lesson-plans" className="mt-3 inline-block font-bold text-[var(--leaf)]">
            Review plans →
          </Link>
        </div>
        <div className="surface rounded-3xl p-5">
          <p className="text-sm font-bold text-[var(--ink-soft)]">Teacher / parent messages</p>
          <Link href="/ops/messages" className="mt-3 inline-block font-bold text-[var(--leaf)]">
            Open inbox →
          </Link>
        </div>
      </div>
    </AppShell>
  );
}

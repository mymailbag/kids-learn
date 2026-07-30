"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import { SUBJECTS, type Subject } from "@/lib/subjects";

export default function TeacherHome() {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [subject, setSubject] = useState<Subject>("mathematics");
  const [classCode, setClassCode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api<Record<string, unknown>>("/api/auth/me").then(setData).catch(() => {
      window.location.href = "/login";
    });
  }, []);

  const user = data?.user as { displayName?: string } | undefined;
  const teacher = data?.teacher as { ratingAvg?: number; ratingCount?: number } | undefined;
  const bookings = (data?.bookings as { id: string; studentId: string; subject: string; startsAt: string; status: string }[]) ?? [];
  const plans = (data?.lessonPlans as { id: string; title: string; status: string }[]) ?? [];

  async function startClass() {
    setError("");
    try {
      const approved = plans.find((p) => p.status === "approved");
      const res = await api<{ class: { code: string } }>("/api/classes", {
        method: "POST",
        json: {
          action: "create",
          subject,
          lessonPlanId: approved?.id,
          bookingId: bookings.find((b) => b.status === "scheduled")?.id,
        },
      });
      setClassCode(res.class.code);
      window.location.href = `/class/${res.class.code}`;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    }
  }

  return (
    <AppShell role="teacher" title={`Welcome, ${user?.displayName ?? "teacher"}`}>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="surface rounded-3xl p-5 md:col-span-2">
          <h2 className="font-display text-2xl font-semibold">Start a live class</h2>
          <p className="mt-2 text-sm text-[var(--ink-soft)]">
            Uses an approved lesson plan when available. Students join with the class code.
          </p>
          <select
            className="field mt-4 max-w-xs"
            value={subject}
            onChange={(e) => setSubject(e.target.value as Subject)}
          >
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={startClass}>
              Open shared session
            </button>
            <Link href="/teacher/clock-in" className="btn btn-secondary">
              Clock-in tab
            </Link>
          </div>
          {error && <p className="mt-3 text-[var(--coral)] font-semibold">{error}</p>}
          {classCode && <p className="mt-3">Class code: <strong>{classCode}</strong></p>}
        </div>
        <div className="surface rounded-3xl p-5">
          <p className="text-sm font-bold text-[var(--ink-soft)]">Reviews</p>
          <p className="font-display mt-2 text-4xl font-semibold">{teacher?.ratingAvg ?? 0}</p>
          <p className="text-sm">{teacher?.ratingCount ?? 0} reviews</p>
          <Link href="/teacher/profile" className="mt-4 inline-block font-bold text-[var(--leaf)]">
            Edit showcase →
          </Link>
        </div>
      </div>
      <h2 className="font-display mt-10 mb-3 text-xl font-semibold">Upcoming bookings</h2>
      <div className="space-y-2">
        {bookings.filter((b) => b.status === "scheduled").map((b) => (
          <div key={b.id} className="surface rounded-2xl p-4 text-sm">
            {b.subject} · {new Date(b.startsAt).toLocaleString()}
          </div>
        ))}
        {bookings.filter((b) => b.status === "scheduled").length === 0 && (
          <p className="text-[var(--ink-soft)]">No upcoming bookings.</p>
        )}
      </div>
    </AppShell>
  );
}

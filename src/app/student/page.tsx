"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { JoinClassDialog } from "@/components/JoinClassDialog";
import { api } from "@/lib/api";
import { SUBJECT_LABELS } from "@/lib/subjects";

type Booking = {
  id: string;
  subject: string;
  startsAt: string;
  endsAt?: string;
  classCode?: string;
  status: string;
};

const AUTOJOIN_PREFIX = "kids_learn_autojoin_";
const JOIN_WINDOW_BEFORE_MS = 10 * 60 * 1000;
const JOIN_WINDOW_FALLBACK_MS = 60 * 60 * 1000;

function isInJoinWindow(b: Booking, now = Date.now()) {
  const start = Date.parse(b.startsAt);
  if (Number.isNaN(start)) return false;
  const end = b.endsAt
    ? Date.parse(b.endsAt)
    : start + JOIN_WINDOW_FALLBACK_MS;
  const windowStart = start - JOIN_WINDOW_BEFORE_MS;
  return now >= windowStart && now <= end;
}

function StudentHomeInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [joinOpen, setJoinOpen] = useState(false);

  useEffect(() => {
    if (searchParams.get("join") === "1") setJoinOpen(true);
  }, [searchParams]);

  async function load() {
    const me = await api<Record<string, unknown>>("/api/auth/me");
    setData(me);
    return me;
  }

  useEffect(() => {
    load().catch(() => {
      window.location.href = "/login";
    });
  }, []);

  // Poll bookings and auto-open joinable pre-booked sessions
  useEffect(() => {
    let cancelled = false;

    async function maybeAutoJoin(me: Record<string, unknown>) {
      const bookings = (me.bookings as Booking[]) ?? [];
      const ready = bookings.filter(
        (b) =>
          b.status === "scheduled" &&
          Boolean(b.classCode) &&
          isInJoinWindow(b),
      );
      if (ready.length !== 1) return;
      const code = ready[0].classCode!;
      try {
        if (sessionStorage.getItem(AUTOJOIN_PREFIX + code)) return;
        sessionStorage.setItem(AUTOJOIN_PREFIX + code, "1");
      } catch {
        // sessionStorage unavailable — still auto-join once this tick
      }
      if (!cancelled) router.push(`/class/${code}`);
    }

    async function tick() {
      try {
        const me = await load();
        if (!cancelled) await maybeAutoJoin(me);
      } catch {
        // ignore transient poll errors
      }
    }

    const id = setInterval(tick, 15000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [router]);

  // Also run auto-join once data first loads
  useEffect(() => {
    if (!data) return;
    const bookings = (data.bookings as Booking[]) ?? [];
    const ready = bookings.filter(
      (b) =>
        b.status === "scheduled" &&
        Boolean(b.classCode) &&
        isInJoinWindow(b),
    );
    if (ready.length !== 1) return;
    const code = ready[0].classCode!;
    try {
      if (sessionStorage.getItem(AUTOJOIN_PREFIX + code)) return;
      sessionStorage.setItem(AUTOJOIN_PREFIX + code, "1");
    } catch {
      // continue
    }
    router.push(`/class/${code}`);
  }, [data, router]);

  const user = data?.user as
    | { displayName?: string; inviteCode?: string; yearGroup?: number }
    | undefined;
  const progress = data?.progress as { accuracy?: number; attempts?: number } | undefined;
  const bookings = (data?.bookings as Booking[]) ?? [];
  const sub = data?.subscription as { plan?: string; credits?: number } | undefined;

  return (
    <AppShell role="student" title={`Hi, ${user?.displayName ?? "learner"}`}>
      <JoinClassDialog
        open={joinOpen}
        onClose={() => {
          setJoinOpen(false);
          if (searchParams.get("join") === "1") {
            router.replace("/student");
          }
        }}
      />

      <section className="animate-pop mb-6 overflow-hidden rounded-3xl bg-[var(--leaf)] px-5 py-6 text-white shadow-[0_12px_40px_rgba(26,107,74,0.35)] md:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-white/80">Live with your teacher</p>
            <h2 className="font-display mt-1 text-2xl font-semibold md:text-3xl">Join live class</h2>
            <p className="mt-1 max-w-md text-sm text-white/90">
              Enter the class code from your teacher, or open a booked session when it is ready.
            </p>
          </div>
          <button
            type="button"
            className="shrink-0 rounded-2xl bg-white px-6 py-3.5 text-base font-bold text-[var(--leaf)] shadow-md transition hover:scale-[1.02] hover:bg-[var(--cream)]"
            onClick={() => setJoinOpen(true)}
          >
            Enter class code
          </button>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="surface animate-rise rounded-3xl p-5 md:col-span-2">
          <p className="pill">Your learning hub</p>
          <h2 className="font-display mt-3 text-2xl font-semibold">Ready for today?</h2>
          <p className="mt-2 text-[var(--ink-soft)]">
            Practice with the AI bot, enter a teacher’s class code, or open a booked live class.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={() => setJoinOpen(true)}>
              Join live class
            </button>
            <Link href="/student/practice" className="btn btn-secondary">
              Start AI practice
            </Link>
            <Link href="/student/calendar" className="btn btn-secondary">
              Book a teacher
            </Link>
          </div>
        </div>
        <div className="surface animate-pop rounded-3xl p-5">
          <p className="text-sm font-bold text-[var(--ink-soft)]">Progress</p>
          <p className="font-display mt-2 text-4xl font-semibold">{progress?.accuracy ?? 0}%</p>
          <p className="text-sm text-[var(--ink-soft)]">{progress?.attempts ?? 0} attempts</p>
          <p className="mt-4 text-sm">
            Plan: <strong>{sub?.plan ?? "none"}</strong> · Credits:{" "}
            <strong>{sub?.credits ?? 0}</strong>
          </p>
          {user?.yearGroup && (
            <p className="mt-2 text-sm text-[var(--ink-soft)]">
              School year: <strong>Year {user.yearGroup}</strong>
            </p>
          )}
          {user?.inviteCode && (
            <p className="mt-2 text-sm text-[var(--ink-soft)]">
              Parent invite code: <strong>{user.inviteCode}</strong>
            </p>
          )}
        </div>
      </div>

      <h2 className="font-display mt-10 mb-3 text-xl font-semibold">Upcoming classes</h2>
      <div className="space-y-3">
        {bookings.filter((b) => b.status === "scheduled").length === 0 && (
          <p className="text-[var(--ink-soft)]">No classes booked yet.</p>
        )}
        {bookings
          .filter((b) => b.status === "scheduled")
          .map((b) => (
            <div
              key={b.id}
              className="surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4"
            >
              <div>
                <p className="font-bold">
                  {SUBJECT_LABELS[b.subject as keyof typeof SUBJECT_LABELS] ?? b.subject}
                </p>
                <p className="text-sm text-[var(--ink-soft)]">
                  {new Date(b.startsAt).toLocaleString()}
                </p>
                {b.classCode && isInJoinWindow(b) && (
                  <p className="mt-1 text-xs font-bold text-[var(--leaf)]">
                    Ready to join · code {b.classCode}
                  </p>
                )}
              </div>
              {b.classCode ? (
                <Link href={`/class/${b.classCode}`} className="btn btn-primary !py-2">
                  Join class
                </Link>
              ) : (
                <span className="pill">Waiting for teacher</span>
              )}
            </div>
          ))}
      </div>
    </AppShell>
  );
}

export default function StudentHome() {
  return (
    <Suspense fallback={<div className="p-8">Loading…</div>}>
      <StudentHomeInner />
    </Suspense>
  );
}

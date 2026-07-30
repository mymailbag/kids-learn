"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import { SUBJECT_LABELS } from "@/lib/subjects";

type Slot = {
  id: string;
  startsAt: string;
  endsAt: string;
  subject: string;
  teacherName?: string;
};

export default function StudentCalendarPage() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    const data = await api<{ slots: Slot[] }>("/api/availability");
    setSlots(data.slots);
  }

  useEffect(() => {
    load().catch(() => {
      window.location.href = "/login";
    });
  }, []);

  async function book(slotId: string) {
    setMsg("");
    try {
      await api("/api/bookings", { method: "POST", json: { slotId } });
      setMsg("Booked! Confirmation emails queued for you and your teacher.");
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Booking failed");
    }
  }

  return (
    <AppShell role="student" title="Book a class">
      <p className="mb-4 text-[var(--ink-soft)]">
        Pick an open teacher slot. You and your teacher get email reminders (24h & 1h before).
      </p>
      {msg && <p className="mb-4 font-semibold text-[var(--leaf)]">{msg}</p>}
      <div className="space-y-3">
        {slots.length === 0 && <p>No open slots right now.</p>}
        {slots.map((s) => (
          <div key={s.id} className="surface flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
            <div>
              <p className="font-bold">
                {SUBJECT_LABELS[s.subject as keyof typeof SUBJECT_LABELS] ?? s.subject}
              </p>
              <p className="text-sm text-[var(--ink-soft)]">
                {s.teacherName} · {new Date(s.startsAt).toLocaleString()} –{" "}
                {new Date(s.endsAt).toLocaleTimeString()}
              </p>
            </div>
            <button type="button" className="btn btn-primary !py-2" onClick={() => book(s.id)}>
              Book
            </button>
          </div>
        ))}
      </div>
    </AppShell>
  );
}

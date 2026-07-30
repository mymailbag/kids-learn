"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import type { SessionAttendance } from "@/lib/types";

export default function ClockInPage() {
  const [attendance, setAttendance] = useState<SessionAttendance[]>([]);
  const [bookings, setBookings] = useState<
    { id: string; studentId: string; subject: string; startsAt: string; status: string }[]
  >([]);
  const [studentId, setStudentId] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const [att, me] = await Promise.all([
      api<{ attendance: SessionAttendance[] }>("/api/clock-in"),
      api<{
        bookings: typeof bookings;
      }>("/api/auth/me"),
    ]);
    setAttendance(att.attendance);
    setBookings((me.bookings ?? []).filter((b) => b.status === "scheduled"));
  }

  useEffect(() => {
    load().catch(() => {
      window.location.href = "/login";
    });
  }, []);

  const open = attendance.find((a) => !a.clockOutAt);

  async function clockIn() {
    setMsg("");
    try {
      await api("/api/clock-in", {
        method: "POST",
        json: { studentId, bookingId: bookingId || undefined },
      });
      setMsg("Clocked in.");
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  }

  async function clockOut() {
    if (!open) return;
    await api("/api/clock-in", {
      method: "POST",
      json: { action: "out", attendanceId: open.id },
    });
    setMsg("Clocked out — duration saved.");
    await load();
  }

  const totalSeconds = attendance
    .filter((a) => a.durationSeconds)
    .reduce((sum, a) => sum + (a.durationSeconds ?? 0), 0);

  return (
    <AppShell role="teacher" title="Clock-in">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="surface rounded-3xl p-5">
          <h2 className="font-display text-xl font-semibold">Session timer</h2>
          {open ? (
            <div className="mt-4">
              <p className="pill">Currently clocked in</p>
              <p className="mt-2 text-sm">
                Since {new Date(open.clockInAt).toLocaleString()} with student {open.studentId.slice(0, 8)}…
              </p>
              <button type="button" className="btn btn-primary mt-4" onClick={clockOut}>
                Clock out
              </button>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <div>
                <label className="label">Booking (optional)</label>
                <select
                  className="field"
                  value={bookingId}
                  onChange={(e) => {
                    setBookingId(e.target.value);
                    const b = bookings.find((x) => x.id === e.target.value);
                    if (b) setStudentId(b.studentId);
                  }}
                >
                  <option value="">Select booking…</option>
                  {bookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.subject} · {new Date(b.startsAt).toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Student ID</label>
                <input
                  className="field"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="Paste student id if no booking"
                />
              </div>
              <button type="button" className="btn btn-primary" onClick={clockIn} disabled={!studentId}>
                Clock in
              </button>
            </div>
          )}
          {msg && <p className="mt-3 font-semibold text-[var(--leaf)]">{msg}</p>}
        </div>
        <div className="surface rounded-3xl p-5">
          <p className="text-sm font-bold text-[var(--ink-soft)]">Total recorded time</p>
          <p className="font-display mt-2 text-4xl font-semibold">
            {Math.floor(totalSeconds / 3600)}h {Math.floor((totalSeconds % 3600) / 60)}m
          </p>
        </div>
      </div>
      <h2 className="font-display mt-10 mb-3 text-xl font-semibold">History</h2>
      <div className="space-y-2">
        {attendance.map((a) => (
          <div key={a.id} className="surface rounded-2xl p-4 text-sm">
            {new Date(a.clockInAt).toLocaleString()}
            {a.clockOutAt
              ? ` → ${new Date(a.clockOutAt).toLocaleString()} (${a.durationSeconds ?? 0}s)`
              : " · open"}
          </div>
        ))}
      </div>
    </AppShell>
  );
}

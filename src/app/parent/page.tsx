"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import Link from "next/link";

export default function ParentHome() {
  const [children, setChildren] = useState<{ id: string; displayName: string; inviteCode?: string }[]>([]);
  const [progress, setProgress] = useState<
    Record<
      string,
      {
        accuracy: number;
        attempts: number;
        homework: { title: string; status: string }[];
        attendance: { durationSeconds?: number }[];
      }
    >
  >({});
  const [inviteCode, setInviteCode] = useState("");
  const [msg, setMsg] = useState("");
  const [teachers, setTeachers] = useState<{ id: string; displayName: string }[]>([]);
  const [reviewTeacher, setReviewTeacher] = useState("");
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");

  async function load() {
    const [me, t] = await Promise.all([
      api<{
        children: typeof children;
        progress: typeof progress;
      }>("/api/auth/me"),
      api<{ teachers: { id: string; displayName: string }[] }>("/api/teachers"),
    ]);
    setChildren(me.children ?? []);
    setProgress(me.progress ?? {});
    setTeachers(t.teachers);
    if (!reviewTeacher && t.teachers[0]) setReviewTeacher(t.teachers[0].id);
  }

  useEffect(() => {
    load().catch(() => {
      window.location.href = "/login";
    });
  }, []);

  async function link() {
    try {
      await api("/api/parent/link", { method: "POST", json: { inviteCode } });
      setMsg("Child linked.");
      setInviteCode("");
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  }

  async function submitReview() {
    try {
      await api("/api/reviews", {
        method: "POST",
        json: { teacherId: reviewTeacher, rating, body },
      });
      setMsg("Review submitted.");
      setBody("");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  }

  return (
    <AppShell role="parent" title="Your children’s progress">
      {msg && <p className="mb-4 font-semibold text-[var(--leaf)]">{msg}</p>}
      <div className="surface mb-6 max-w-lg rounded-3xl p-5 space-y-3">
        <h2 className="font-display text-xl font-semibold">Link a child</h2>
        <input
          className="field"
          placeholder="Invite code (e.g. TOLU9X)"
          value={inviteCode}
          onChange={(e) => setInviteCode(e.target.value)}
        />
        <button type="button" className="btn btn-primary" onClick={link}>
          Link
        </button>
      </div>

      <div className="space-y-4">
        {children.map((c) => {
          const p = progress[c.id];
          const mins = Math.round(
            (p?.attendance ?? []).reduce((s, a) => s + (a.durationSeconds ?? 0), 0) / 60,
          );
          return (
            <div key={c.id} className="surface rounded-3xl p-5">
              <h2 className="font-display text-2xl font-semibold">{c.displayName}</h2>
              <p className="mt-2">
                Accuracy <strong>{p?.accuracy ?? 0}%</strong> · {p?.attempts ?? 0} attempts ·{" "}
                {mins} min with teachers
              </p>
              <div className="mt-3">
                <p className="text-sm font-bold">Homework</p>
                {(p?.homework ?? []).map((h, i) => (
                  <p key={i} className="text-sm text-[var(--ink-soft)]">
                    {h.title} — {h.status}
                  </p>
                ))}
                {(p?.homework ?? []).length === 0 && (
                  <p className="text-sm text-[var(--ink-soft)]">No homework yet.</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="surface mt-8 max-w-lg rounded-3xl p-5 space-y-3">
        <h2 className="font-display text-xl font-semibold">Review a teacher</h2>
        <select
          className="field"
          value={reviewTeacher}
          onChange={(e) => setReviewTeacher(e.target.value)}
        >
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.displayName}
            </option>
          ))}
        </select>
        <input
          className="field"
          type="number"
          min={1}
          max={5}
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
        />
        <textarea
          className="field"
          placeholder="Your review"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <button type="button" className="btn btn-primary" onClick={submitReview}>
          Submit review
        </button>
        {reviewTeacher && (
          <Link href={`/teachers/${reviewTeacher}`} className="block font-bold text-[var(--leaf)]">
            View teacher profile →
          </Link>
        )}
      </div>
    </AppShell>
  );
}

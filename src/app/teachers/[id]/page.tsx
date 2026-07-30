"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SessionTopNav } from "@/components/AppShell";
import { api } from "@/lib/api";
import { SUBJECT_LABELS } from "@/lib/subjects";
import type { Role } from "@/lib/types";

export default function PublicTeacherPage() {
  const { id } = useParams<{ id: string }>();
  const [me, setMe] = useState<{ role: Role } | null>(null);
  const [data, setData] = useState<{
    teacher: {
      id: string;
      displayName: string;
      teacher?: {
        bio: string;
        subjects: string[];
        showcase: { title: string; description: string }[];
        ratingAvg: number;
        ratingCount: number;
      };
    };
    reviews: { reviewerName?: string; rating: number; body: string; createdAt: string }[];
    approvedPlans: { title: string; subject: string }[];
  } | null>(null);
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api<{ user: { role: Role } | null }>("/api/auth/me")
      .then((d) => setMe(d.user))
      .catch(() => setMe(null));
    api<NonNullable<typeof data>>(`/api/teachers?id=${id}`)
      .then(setData)
      .catch(() => setData(null));
  }, [id]);

  async function sendFeedback() {
    setMsg("");
    try {
      await api("/api/reviews", {
        method: "POST",
        json: { teacherId: id, rating, body },
      });
      setMsg("Feedback submitted. Thank you!");
      setBody("");
      const refreshed = await api<NonNullable<typeof data>>(`/api/teachers?id=${id}`);
      setData(refreshed);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed — log in as a parent to leave feedback.");
    }
  }

  if (!data) {
    return (
      <div className="p-8">
        <Link href="/">← Kids Learn</Link>
        <p className="mt-4">Loading teacher…</p>
      </div>
    );
  }

  const t = data.teacher.teacher;

  return (
    <div className="min-h-screen">
      {me && <SessionTopNav role={me.role} />}
      <div className="mx-auto max-w-3xl px-4 py-10">
        {!me && (
          <Link href="/" className="font-display text-xl font-semibold">
            Kids Learn
          </Link>
        )}
        <div className="surface mt-6 animate-rise rounded-[2rem] p-8">
          <p className="pill">Teacher</p>
          <h1 className="font-display mt-3 text-4xl font-semibold">
            {data.teacher.displayName}
          </h1>
          <p className="mt-2 text-[var(--ink-soft)]">{t?.bio}</p>
          <p className="mt-4 font-bold">
            ★ {t?.ratingAvg ?? 0} · {t?.ratingCount ?? 0} reviews
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(t?.subjects ?? []).map((s) => (
              <span
                key={s}
                className="rounded-full border border-[var(--line)] bg-white px-3 py-1 text-sm font-semibold"
              >
                {SUBJECT_LABELS[s as keyof typeof SUBJECT_LABELS] ?? s}
              </span>
            ))}
          </div>

          {me?.role === "parent" && (
            <div className="mt-8 rounded-2xl border border-[var(--line)] bg-white/70 p-4 space-y-3">
              <h2 className="font-display text-xl font-semibold">Parent feedback</h2>
              <p className="text-sm text-[var(--ink-soft)]">
                Share how this teacher is working for your child.
              </p>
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
                placeholder="Your feedback…"
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
              <button type="button" className="btn btn-primary" onClick={sendFeedback}>
                Submit feedback
              </button>
              {msg && <p className="font-semibold text-[var(--leaf)]">{msg}</p>}
              <Link href="/parent/report" className="block text-sm font-bold text-[var(--coral)]">
                Report a serious concern →
              </Link>
            </div>
          )}

          <h2 className="font-display mt-8 text-2xl font-semibold">Showcase</h2>
          <div className="mt-3 space-y-3">
            {(t?.showcase ?? []).map((item, i) => (
              <div key={i} className="rounded-2xl bg-white/80 p-4">
                <p className="font-bold">{item.title}</p>
                <p className="text-sm text-[var(--ink-soft)]">{item.description}</p>
              </div>
            ))}
          </div>
          <h2 className="font-display mt-8 text-2xl font-semibold">Approved lesson plans</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {data.approvedPlans.map((p, i) => (
              <li key={i}>
                {p.title} ·{" "}
                {SUBJECT_LABELS[p.subject as keyof typeof SUBJECT_LABELS] ?? p.subject}
              </li>
            ))}
            {data.approvedPlans.length === 0 && (
              <li className="text-[var(--ink-soft)]">None yet</li>
            )}
          </ul>
          <h2 className="font-display mt-8 text-2xl font-semibold">Reviews</h2>
          <div className="mt-3 space-y-3">
            {data.reviews.map((r, i) => (
              <div key={i} className="rounded-2xl border border-[var(--line)] bg-white/70 p-4">
                <p className="font-bold">
                  ★ {r.rating} · {r.reviewerName}
                </p>
                <p className="mt-1 text-sm">{r.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

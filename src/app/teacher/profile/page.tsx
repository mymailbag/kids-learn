"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { SubjectSelect } from "@/components/SubjectSelect";
import { api } from "@/lib/api";
import { SUBJECT_LABELS, type Subject } from "@/lib/subjects";
import type { LessonPlan } from "@/lib/types";

export default function TeacherProfilePage() {
  const [userId, setUserId] = useState("");
  const [bio, setBio] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [showcase, setShowcase] = useState<{ title: string; description: string }[]>([]);
  const [plans, setPlans] = useState<LessonPlan[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api<{
      user: { id: string };
      teacher: {
        bio: string;
        subjects: Subject[];
        showcase: { title: string; description: string }[];
      };
      lessonPlans: LessonPlan[];
    }>("/api/auth/me")
      .then((d) => {
        setUserId(d.user.id);
        setBio(d.teacher?.bio ?? "");
        setSubjects(d.teacher?.subjects ?? []);
        setShowcase(d.teacher?.showcase ?? []);
        setPlans((d.lessonPlans ?? []).filter((p) => p.status === "approved"));
      })
      .catch(() => {
        window.location.href = "/login";
      });
  }, []);

  async function saveProfile(nextShowcase = showcase) {
    await api("/api/teacher/profile", {
      method: "POST",
      json: { bio, subjects, showcase: nextShowcase },
    });
    setMsg("Profile saved.");
  }

  async function addShowcase() {
    if (!title.trim()) return;
    const next = [...showcase, { title, description }];
    setShowcase(next);
    setTitle("");
    setDescription("");
    await saveProfile(next);
  }

  return (
    <AppShell role="teacher" title="Profile & showcase">
      <div className="surface rounded-3xl p-6">
        <p className="text-sm text-[var(--ink-soft)]">Public page</p>
        {userId && (
          <Link href={`/teachers/${userId}`} className="font-bold text-[var(--leaf)]">
            View public profile →
          </Link>
        )}
        <div className="mt-6 space-y-4">
          <div>
            <label className="label">Bio</label>
            <textarea className="field" value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>
          <div>
            <label className="label">Subjects you teach</label>
            <SubjectSelect
              multiple
              selected={subjects}
              onToggle={(s) =>
                setSubjects((cur) =>
                  cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s],
                )
              }
            />
          </div>
          <div>
            <label className="label">Add showcase skill</label>
            <input className="field mb-2" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <input className="field" placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
            <button type="button" className="btn btn-secondary mt-3" onClick={addShowcase}>
              Add to showcase
            </button>
          </div>
          <ul className="space-y-2">
            {showcase.map((item, i) => (
              <li key={i} className="rounded-2xl bg-white/70 p-3">
                <p className="font-bold">{item.title}</p>
                <p className="text-sm text-[var(--ink-soft)]">{item.description}</p>
              </li>
            ))}
          </ul>
          <div>
            <h3 className="font-display text-lg font-semibold">Approved lesson plans</h3>
            {plans.map((p) => (
              <p key={p.id} className="text-sm mt-1">
                {p.title} · {SUBJECT_LABELS[p.subject]}
              </p>
            ))}
            {plans.length === 0 && <p className="text-sm text-[var(--ink-soft)]">None approved yet.</p>}
          </div>
          <button type="button" className="btn btn-primary" onClick={() => saveProfile()}>
            Save profile
          </button>
          {msg && <p className="text-sm font-semibold text-[var(--leaf)]">{msg}</p>}
        </div>
      </div>
    </AppShell>
  );
}

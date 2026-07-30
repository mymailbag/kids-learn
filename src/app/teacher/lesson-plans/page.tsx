"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { SubjectSelect } from "@/components/SubjectSelect";
import { api } from "@/lib/api";
import {
  SUBJECT_LABELS,
  YEAR_GROUPS,
  yearGroupLabel,
  type Subject,
  type YearGroup,
} from "@/lib/subjects";
import type { LessonPlan } from "@/lib/types";

export default function TeacherLessonPlansPage() {
  const [plans, setPlans] = useState<LessonPlan[]>([]);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState<Subject>("mathematics");
  const [yearGroup, setYearGroup] = useState<YearGroup>(6);
  const [objectives, setObjectives] = useState("");
  const [outline, setOutline] = useState("");
  const [materials, setMaterials] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const data = await api<{ plans: LessonPlan[] }>("/api/lesson-plans");
    setPlans(data.plans);
  }

  useEffect(() => {
    load().catch(() => {
      window.location.href = "/login";
    });
  }, []);

  async function create() {
    await api("/api/lesson-plans", {
      method: "POST",
      json: { title, subject, yearGroup, objectives, outline, materials },
    });
    setTitle("");
    setObjectives("");
    setOutline("");
    setMaterials("");
    setMsg("Draft saved.");
    await load();
  }

  async function submit(id: string) {
    await api("/api/lesson-plans", { method: "POST", json: { action: "submit", id } });
    setMsg("Submitted for super admin review.");
    await load();
  }

  return (
    <AppShell role="teacher" title="Lesson plans">
      <p className="mb-4 text-[var(--ink-soft)]">
        Drafts must be approved by a super admin before use. Align plans to British NC Year 4–9.
      </p>
      {msg && <p className="mb-4 font-semibold text-[var(--leaf)]">{msg}</p>}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface rounded-3xl p-5 space-y-3">
          <h2 className="font-display text-xl font-semibold">New plan</h2>
          <input
            className="field"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <SubjectSelect value={subject} onChange={setSubject} />
          <select
            className="field"
            value={yearGroup}
            onChange={(e) => setYearGroup(Number(e.target.value) as YearGroup)}
          >
            {YEAR_GROUPS.map((y) => (
              <option key={y} value={y}>
                {yearGroupLabel(y)}
              </option>
            ))}
          </select>
          <textarea
            className="field"
            placeholder="Objectives"
            value={objectives}
            onChange={(e) => setObjectives(e.target.value)}
          />
          <textarea
            className="field"
            placeholder="Outline"
            value={outline}
            onChange={(e) => setOutline(e.target.value)}
          />
          <textarea
            className="field"
            placeholder="Materials"
            value={materials}
            onChange={(e) => setMaterials(e.target.value)}
          />
          <button type="button" className="btn btn-primary" onClick={create}>
            Save draft
          </button>
        </div>
        <div className="space-y-3">
          {plans.map((p) => (
            <div key={p.id} className="surface rounded-2xl p-4">
              <div className="flex justify-between gap-2">
                <p className="font-bold">{p.title}</p>
                <span className="pill">{p.status}</span>
              </div>
              <p className="text-sm text-[var(--ink-soft)]">
                {SUBJECT_LABELS[p.subject]} · Year {p.yearGroup}
              </p>
              {p.adminNote && (
                <p className="mt-2 text-sm text-[var(--coral)]">Admin: {p.adminNote}</p>
              )}
              {(p.status === "draft" || p.status === "rejected") && (
                <button
                  type="button"
                  className="btn btn-secondary mt-3 !py-2 !text-sm"
                  onClick={() => submit(p.id)}
                >
                  Submit for review
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

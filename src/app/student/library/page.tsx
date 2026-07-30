"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { SubjectSelect } from "@/components/SubjectSelect";
import { api } from "@/lib/api";
import { FURTHER_STUDY_LINKS } from "@/lib/library";
import {
  SUBJECT_LABELS,
  YEAR_GROUPS,
  yearGroupLabel,
  type Subject,
  type YearGroup,
} from "@/lib/subjects";
import type { Question } from "@/lib/types";

export default function StudentLibraryPage() {
  const [tab, setTab] = useState<"past" | "links">("past");
  const [subject, setSubject] = useState<Subject>("mathematics");
  const [yearGroup, setYearGroup] = useState<YearGroup>(6);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (tab !== "past") return;
    api<{ questions: Question[] }>(
      `/api/past-questions?subject=${subject}&yearGroup=${yearGroup}&reveal=1`,
    )
      .then((d) => setQuestions(d.questions))
      .catch(() => setQuestions([]));
  }, [subject, yearGroup, tab]);

  const links = FURTHER_STUDY_LINKS.filter(
    (l) => l.subject === subject || l.id === "nc-home",
  );

  return (
    <AppShell role="student" title="My Library">
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          className={`rounded-full px-4 py-2 text-sm font-bold ${
            tab === "past" ? "bg-[var(--leaf)] text-white" : "bg-white border border-[var(--line)]"
          }`}
          onClick={() => setTab("past")}
        >
          Past questions
        </button>
        <button
          type="button"
          className={`rounded-full px-4 py-2 text-sm font-bold ${
            tab === "links" ? "bg-[var(--leaf)] text-white" : "bg-white border border-[var(--line)]"
          }`}
          onClick={() => setTab("links")}
        >
          Further study URLs
        </button>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <div>
          <label className="label">Subject</label>
          <SubjectSelect value={subject} onChange={setSubject} />
        </div>
        {tab === "past" && (
          <div>
            <label className="label">Year group</label>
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
          </div>
        )}
      </div>

      {tab === "past" && (
        <div className="space-y-3">
          {questions.length === 0 && (
            <p className="text-[var(--ink-soft)]">
              No past questions for {SUBJECT_LABELS[subject]} · Year {yearGroup}.
            </p>
          )}
          {questions.map((q) => (
            <div key={q.id} className="surface rounded-2xl p-4">
              <p className="font-semibold">{q.prompt}</p>
              {q.topic && <p className="text-xs text-[var(--ink-soft)]">{q.topic}</p>}
              <button
                type="button"
                className="btn btn-secondary mt-3 !py-2 !text-sm"
                onClick={() => setRevealed((r) => ({ ...r, [q.id]: !r[q.id] }))}
              >
                {revealed[q.id] ? "Hide answer" : "Show answer & explanation"}
              </button>
              {revealed[q.id] && (
                <div className="mt-2 text-sm">
                  <p className="font-bold text-[var(--leaf)]">Answer: {q.answer}</p>
                  <p className="mt-1 text-[var(--ink-soft)]">{q.explanation}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "links" && (
        <div className="space-y-3">
          {links.map((l) => (
            <a
              key={l.id}
              href={l.url}
              target="_blank"
              rel="noreferrer"
              className="surface block rounded-2xl p-4 hover:ring-2 hover:ring-[var(--leaf)]"
            >
              <p className="font-bold text-[var(--leaf)]">{l.title}</p>
              <p className="mt-1 text-sm text-[var(--ink-soft)]">{l.description}</p>
              <p className="mt-2 break-all text-xs text-[var(--ink-soft)]">{l.url}</p>
            </a>
          ))}
          <p className="text-sm text-[var(--ink-soft)]">
            Also see{" "}
            <Link href="/student/curriculum" className="font-bold text-[var(--leaf)]">
              Curriculum
            </Link>{" "}
            for Year 4–9 topic maps.
          </p>
        </div>
      )}
    </AppShell>
  );
}

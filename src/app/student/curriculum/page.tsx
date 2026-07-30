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

type Unit = {
  subject: Subject;
  yearGroup: YearGroup;
  strand: string;
  topics: string[];
  NCRef: string;
};

export default function CurriculumPage() {
  const [subject, setSubject] = useState<Subject>("mathematics");
  const [yearGroup, setYearGroup] = useState<YearGroup>(6);
  const [unit, setUnit] = useState<Unit | null>(null);
  const [meta, setMeta] = useState<{ totalQuestions?: number; questionsPerSubject?: number }>({});

  useEffect(() => {
    api<{ unit: Unit }>(`/api/curriculum?subject=${subject}&yearGroup=${yearGroup}`).then((d) =>
      setUnit(d.unit),
    );
  }, [subject, yearGroup]);

  useEffect(() => {
    api<{ totalQuestions: number; questionsPerSubject: number }>("/api/curriculum").then((d) =>
      setMeta(d),
    );
  }, []);

  return (
    <AppShell role="student" title="British curriculum">
      <p className="mb-4 text-[var(--ink-soft)]">
        Programmes of study aligned to the{" "}
        <a
          className="font-bold text-[var(--leaf)] underline"
          href="https://www.gov.uk/government/collections/national-curriculum"
          target="_blank"
          rel="noreferrer"
        >
          National Curriculum for England
        </a>
        . Years 4–6 (KS2) and Years 7–9 (KS3).{" "}
        {meta.questionsPerSubject
          ? `${meta.questionsPerSubject} practice questions per subject (${meta.totalQuestions} total).`
          : null}
      </p>
      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <div>
          <label className="label">Subject</label>
          <SubjectSelect value={subject} onChange={setSubject} />
        </div>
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
      </div>
      {unit && (
        <div className="surface rounded-3xl p-6">
          <p className="pill">
            {SUBJECT_LABELS[unit.subject]} · Year {unit.yearGroup}
          </p>
          <h2 className="font-display mt-3 text-2xl font-semibold">{unit.strand}</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-[var(--ink-soft)]">
            {unit.topics.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <a
            href={unit.NCRef}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-block font-bold text-[var(--leaf)]"
          >
            View official DfE programme of study →
          </a>
        </div>
      )}
    </AppShell>
  );
}

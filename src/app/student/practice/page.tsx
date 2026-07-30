"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { SubjectSelect } from "@/components/SubjectSelect";
import { api } from "@/lib/api";
import { YEAR_GROUPS, yearGroupLabel, type Subject, type YearGroup } from "@/lib/subjects";

export default function PracticeStartPage() {
  const router = useRouter();
  const [subject, setSubject] = useState<Subject>("mathematics");
  const [yearGroup, setYearGroup] = useState<YearGroup>(6);
  const [error, setError] = useState("");

  async function start() {
    setError("");
    try {
      const data = await api<{ session: { id: string } }>("/api/practice", {
        method: "POST",
        json: { subject, yearGroup },
      });
      router.push(`/practice/${data.session.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start");
    }
  }

  return (
    <AppShell role="student" title="AI practice">
      <div className="surface max-w-lg animate-rise rounded-3xl p-6">
        <p className="text-[var(--ink-soft)]">
          1,000 British National Curriculum practice questions per subject, with explanations after
          every answer. Organised by Year 4–9.
        </p>
        <div className="mt-5 space-y-4">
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
          {error && <p className="text-sm font-semibold text-[var(--coral)]">{error}</p>}
          <button type="button" className="btn btn-primary" onClick={start}>
            Enter practice room
          </button>
        </div>
      </div>
    </AppShell>
  );
}

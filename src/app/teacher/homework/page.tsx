"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { SubjectSelect } from "@/components/SubjectSelect";
import { api } from "@/lib/api";
import type { Subject } from "@/lib/subjects";
import type { Homework } from "@/lib/types";

export default function TeacherHomeworkPage() {
  const [items, setItems] = useState<Homework[]>([]);
  const [students, setStudents] = useState<{ id: string; displayName: string }[]>([]);
  const [studentId, setStudentId] = useState("");
  const [subject, setSubject] = useState<Subject>("mathematics");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [scores, setScores] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  async function load() {
    const [hw, st] = await Promise.all([
      api<{ homework: Homework[] }>("/api/homework"),
      api<{ students: { id: string; displayName: string }[] }>("/api/students"),
    ]);
    setItems(hw.homework);
    setStudents(st.students);
    if (!studentId && st.students[0]) setStudentId(st.students[0].id);
  }

  useEffect(() => {
    load().catch(() => {
      window.location.href = "/login";
    });
  }, []);

  async function assign() {
    await api("/api/homework", {
      method: "POST",
      json: {
        studentId,
        subject,
        title,
        instructions,
        dueAt: new Date(dueAt).toISOString(),
      },
    });
    setTitle("");
    setInstructions("");
    await load();
  }

  async function grade(id: string) {
    await api("/api/homework", {
      method: "POST",
      json: {
        action: "grade",
        id,
        score: Number(scores[id] ?? 0),
        feedback: feedback[id] ?? "",
      },
    });
    await load();
  }

  return (
    <AppShell role="teacher" title="Homework">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface rounded-3xl p-5 space-y-3">
          <h2 className="font-display text-xl font-semibold">Assign</h2>
          <div>
            <label className="label">Student</label>
            <select className="field" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.displayName}
                </option>
              ))}
            </select>
          </div>
          <SubjectSelect value={subject} onChange={setSubject} />
          <input className="field" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea className="field" placeholder="Instructions" value={instructions} onChange={(e) => setInstructions(e.target.value)} />
          <input className="field" type="datetime-local" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
          <button type="button" className="btn btn-primary" onClick={assign}>Assign homework</button>
        </div>
        <div className="space-y-3">
          {items.map((h) => (
            <div key={h.id} className="surface rounded-2xl p-4">
              <p className="font-bold">{h.title} <span className="pill">{h.status}</span></p>
              <p className="text-sm mt-2">{h.instructions}</p>
              {h.submissionText && (
                <p className="mt-2 text-sm bg-white/70 rounded-xl p-2">Submission: {h.submissionText}</p>
              )}
              {h.status === "submitted" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <input className="field !w-24" placeholder="Score" value={scores[h.id] ?? ""} onChange={(e) => setScores((s) => ({ ...s, [h.id]: e.target.value }))} />
                  <input className="field flex-1" placeholder="Feedback" value={feedback[h.id] ?? ""} onChange={(e) => setFeedback((f) => ({ ...f, [h.id]: e.target.value }))} />
                  <button type="button" className="btn btn-primary !py-2" onClick={() => grade(h.id)}>Grade</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

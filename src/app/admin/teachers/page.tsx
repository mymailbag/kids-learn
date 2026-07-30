"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { SubjectSelect } from "@/components/SubjectSelect";
import { api } from "@/lib/api";
import { SUBJECT_LABELS, type Subject } from "@/lib/subjects";

export default function AdminTeachersPage() {
  const [teachers, setTeachers] = useState<
    { id: string; displayName: string; email: string; teacher?: { subjects: Subject[] } }[]
  >([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("teacherme");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>(["mathematics"]);
  const [msg, setMsg] = useState("");

  async function load() {
    const data = await api<{ teachers: typeof teachers }>("/api/admin/teachers");
    setTeachers(data.teachers);
  }

  useEffect(() => {
    load().catch(() => {
      window.location.href = "/login";
    });
  }, []);

  async function create() {
    setMsg("");
    try {
      await api("/api/admin/teachers", {
        method: "POST",
        json: { email, password, displayName, bio, subjects },
      });
      setMsg("Teacher account created.");
      setEmail("");
      setDisplayName("");
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  }

  return (
    <AppShell role="super_admin" title="Create teachers">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface rounded-3xl p-5 space-y-3">
          <p className="text-sm text-[var(--ink-soft)]">
            Only super admins can create teacher accounts.
          </p>
          <input className="field" placeholder="Display name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          <input className="field" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="field" placeholder="Temp password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <textarea className="field" placeholder="Bio" value={bio} onChange={(e) => setBio(e.target.value)} />
          <SubjectSelect
            multiple
            selected={subjects}
            onToggle={(s) =>
              setSubjects((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]))
            }
          />
          <button type="button" className="btn btn-primary" onClick={create}>
            Create teacher
          </button>
          {msg && <p className="font-semibold text-[var(--leaf)]">{msg}</p>}
        </div>
        <div className="space-y-3">
          {teachers.map((t) => (
            <div key={t.id} className="surface rounded-2xl p-4">
              <p className="font-bold">{t.displayName}</p>
              <p className="text-sm text-[var(--ink-soft)]">{t.email}</p>
              <p className="mt-1 text-xs">
                {(t.teacher?.subjects ?? []).map((s) => SUBJECT_LABELS[s]).join(" · ")}
              </p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

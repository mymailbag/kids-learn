"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";

export default function ParentReportPage() {
  const [teachers, setTeachers] = useState<{ id: string; displayName: string }[]>([]);
  const [teacherId, setTeacherId] = useState("");
  const [reason, setReason] = useState("Conduct concern");
  const [details, setDetails] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api<{ teachers: { id: string; displayName: string }[] }>("/api/teachers")
      .then((d) => {
        setTeachers(d.teachers);
        if (d.teachers[0]) setTeacherId(d.teachers[0].id);
      })
      .catch(() => {
        window.location.href = "/login";
      });
  }, []);

  async function submit() {
    setMsg("");
    try {
      await api("/api/reports", {
        method: "POST",
        json: { teacherId, reason, details },
      });
      setMsg("Report submitted. Admins will review it.");
      setDetails("");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  }

  return (
    <AppShell role="parent" title="Report a teacher">
      <div className="surface max-w-lg rounded-3xl p-6 space-y-4">
        <p className="text-sm text-[var(--ink-soft)]">
          Use this form if you have a serious concern about a teacher. Reports go to platform admins.
        </p>
        <div>
          <label className="label">Teacher</label>
          <select
            className="field"
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
          >
            {teachers.map((t) => (
              <option key={t.id} value={t.id}>
                {t.displayName}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Reason</label>
          <select className="field" value={reason} onChange={(e) => setReason(e.target.value)}>
            <option>Conduct concern</option>
            <option>Teaching quality</option>
            <option>Safety / safeguarding</option>
            <option>Other</option>
          </select>
        </div>
        <div>
          <label className="label">Details</label>
          <textarea
            className="field min-h-[120px]"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Please describe what happened…"
          />
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={submit}
          disabled={!teacherId || !details.trim()}
        >
          Submit report
        </button>
        {msg && <p className="font-semibold text-[var(--leaf)]">{msg}</p>}
      </div>
    </AppShell>
  );
}

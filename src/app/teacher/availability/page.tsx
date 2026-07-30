"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { SubjectSelect } from "@/components/SubjectSelect";
import { api } from "@/lib/api";
import type { Subject } from "@/lib/subjects";

export default function AvailabilityPage() {
  const [subject, setSubject] = useState<Subject>("mathematics");
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [msg, setMsg] = useState("");

  async function add() {
    setMsg("");
    try {
      await api("/api/availability", {
        method: "POST",
        json: {
          subject,
          startsAt: new Date(startsAt).toISOString(),
          endsAt: new Date(endsAt).toISOString(),
        },
      });
      setMsg("Slot added — students can book it.");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  }

  return (
    <AppShell role="teacher" title="Availability">
      <div className="surface max-w-lg rounded-3xl p-6 space-y-4">
        <div>
          <label className="label">Subject</label>
          <SubjectSelect value={subject} onChange={setSubject} />
        </div>
        <div>
          <label className="label">Starts</label>
          <input
            className="field"
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Ends</label>
          <input
            className="field"
            type="datetime-local"
            value={endsAt}
            onChange={(e) => setEndsAt(e.target.value)}
          />
        </div>
        <button type="button" className="btn btn-primary" onClick={add}>
          Publish slot
        </button>
        {msg && <p className="font-semibold text-[var(--leaf)]">{msg}</p>}
      </div>
    </AppShell>
  );
}

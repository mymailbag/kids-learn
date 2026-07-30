"use client";

import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";

export default function TalkToAdminPage() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");

  async function send() {
    setMsg("");
    try {
      await api("/api/messages", {
        method: "POST",
        json: { toRole: "admin", subject, body },
      });
      setMsg("Message sent to admin. They will review it soon.");
      setSubject("");
      setBody("");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  }

  return (
    <AppShell role="teacher" title="Talk to admin">
      <div className="surface max-w-lg rounded-3xl p-6 space-y-4">
        <p className="text-sm text-[var(--ink-soft)]">
          Send a question or request to platform admins (lesson plan help, account issues, etc.).
        </p>
        <div>
          <label className="label">Subject</label>
          <input
            className="field"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Lesson plan feedback"
          />
        </div>
        <div>
          <label className="label">Message</label>
          <textarea
            className="field min-h-[140px]"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your message…"
          />
        </div>
        <button type="button" className="btn btn-primary" onClick={send} disabled={!body.trim()}>
          Send to admin
        </button>
        {msg && <p className="font-semibold text-[var(--leaf)]">{msg}</p>}
      </div>
    </AppShell>
  );
}

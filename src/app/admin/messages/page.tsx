"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";
import type { Role } from "@/lib/types";

type Msg = {
  id: string;
  subject: string;
  body: string;
  fromName?: string;
  fromEmail?: string;
  fromRole?: string;
  createdAt: string;
};

export default function AdminMessagesPage({ role = "super_admin" }: { role?: Role }) {
  const [messages, setMessages] = useState<Msg[]>([]);

  useEffect(() => {
    api<{ messages: Msg[] }>("/api/messages")
      .then((d) => setMessages(d.messages))
      .catch(() => {
        window.location.href = "/login";
      });
  }, []);

  return (
    <AppShell role={role} title="Inbox">
      <div className="space-y-3">
        {messages.length === 0 && <p className="text-[var(--ink-soft)]">No messages yet.</p>}
        {messages.map((m) => (
          <div key={m.id} className="surface rounded-2xl p-4">
            <p className="font-bold">{m.subject}</p>
            <p className="text-xs text-[var(--ink-soft)]">
              From {m.fromName} ({m.fromRole}) · {new Date(m.createdAt).toLocaleString()}
            </p>
            <p className="mt-2 text-sm whitespace-pre-wrap">{m.body}</p>
          </div>
        ))}
      </div>
    </AppShell>
  );
}

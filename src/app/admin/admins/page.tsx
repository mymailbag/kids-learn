"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";

export default function AdminCreateAdminsPage() {
  const [admins, setAdmins] = useState<{ id: string; displayName: string; email: string }[]>([]);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("adminme");
  const [msg, setMsg] = useState("");

  async function load() {
    const data = await api<{ admins: typeof admins }>("/api/admin/admins");
    setAdmins(data.admins);
  }

  useEffect(() => {
    load().catch(() => {
      window.location.href = "/login";
    });
  }, []);

  async function create() {
    setMsg("");
    try {
      await api("/api/admin/admins", {
        method: "POST",
        json: { displayName, email, password },
      });
      setMsg("Admin account created.");
      setDisplayName("");
      setEmail("");
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  }

  return (
    <AppShell role="super_admin" title="Create admins">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="surface rounded-3xl p-5 space-y-3">
          <p className="text-sm text-[var(--ink-soft)]">
            Admins can review and approve lesson plans. Only super admins create admin accounts.
          </p>
          <input
            className="field"
            placeholder="Display name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
          <input
            className="field"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="field"
            placeholder="Temp password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="button" className="btn btn-primary" onClick={create}>
            Create admin
          </button>
          {msg && <p className="font-semibold text-[var(--leaf)]">{msg}</p>}
        </div>
        <div className="space-y-2">
          {admins.map((a) => (
            <div key={a.id} className="surface rounded-2xl p-4">
              <p className="font-bold">{a.displayName}</p>
              <p className="text-sm text-[var(--ink-soft)]">{a.email}</p>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

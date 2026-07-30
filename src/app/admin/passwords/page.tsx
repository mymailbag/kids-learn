"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";

type UserRow = { id: string; displayName: string; email: string; role: string };

export default function AdminPasswordsPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [userId, setUserId] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api<{ users: UserRow[] }>("/api/admin/passwords")
      .then((d) => {
        setUsers(d.users);
        if (d.users[0]) setUserId(d.users[0].id);
      })
      .catch(() => {
        window.location.href = "/login";
      });
  }, []);

  async function reset() {
    setMsg("");
    try {
      await api("/api/admin/passwords", {
        method: "POST",
        json: { userId, newPassword },
      });
      setMsg("Password reset successfully.");
      setNewPassword("");
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  }

  return (
    <AppShell role="super_admin" title="Reset passwords">
      <div className="surface max-w-lg rounded-3xl p-6 space-y-4">
        <div>
          <label className="label">User</label>
          <select className="field" value={userId} onChange={(e) => setUserId(e.target.value)}>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.displayName} ({u.role}) — {u.email}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">New password</label>
          <input
            className="field"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={6}
          />
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={reset}
          disabled={!userId || newPassword.length < 6}
        >
          Reset password
        </button>
        {msg && <p className="font-semibold text-[var(--leaf)]">{msg}</p>}
      </div>
    </AppShell>
  );
}

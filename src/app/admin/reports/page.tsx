"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { api } from "@/lib/api";

type Report = {
  id: string;
  teacherName?: string;
  reporterName?: string;
  reason: string;
  details: string;
  status: string;
  createdAt: string;
};

export default function AdminReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [msg, setMsg] = useState("");

  async function load() {
    const data = await api<{ reports: Report[] }>("/api/reports");
    setReports(data.reports);
  }

  useEffect(() => {
    load().catch(() => {
      window.location.href = "/login";
    });
  }, []);

  async function setStatus(id: string, status: string) {
    setMsg("");
    try {
      await api("/api/reports", { method: "PATCH", json: { id, status } });
      setMsg(`Marked ${status}.`);
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Failed");
    }
  }

  return (
    <AppShell role="super_admin" title="Teacher reports">
      {msg && <p className="mb-4 font-semibold text-[var(--leaf)]">{msg}</p>}
      <div className="space-y-3">
        {reports.length === 0 && <p className="text-[var(--ink-soft)]">No reports.</p>}
        {reports.map((r) => (
          <div key={r.id} className="surface rounded-2xl p-4">
            <div className="flex flex-wrap justify-between gap-2">
              <p className="font-bold">
                {r.teacherName} · {r.reason}
              </p>
              <span className="pill">{r.status}</span>
            </div>
            <p className="text-xs text-[var(--ink-soft)]">
              By {r.reporterName} · {new Date(r.createdAt).toLocaleString()}
            </p>
            <p className="mt-2 text-sm">{r.details}</p>
            {r.status === "open" && (
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="btn btn-primary !py-2 !text-sm"
                  onClick={() => setStatus(r.id, "reviewed")}
                >
                  Mark reviewed
                </button>
                <button
                  type="button"
                  className="btn btn-secondary !py-2 !text-sm"
                  onClick={() => setStatus(r.id, "dismissed")}
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </AppShell>
  );
}

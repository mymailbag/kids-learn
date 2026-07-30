"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SessionTopNav } from "@/components/AppShell";
import { SharedBoard } from "@/components/SharedBoard";
import { api } from "@/lib/api";
import type { PracticeSession, Role, Stroke } from "@/lib/types";

export default function PracticeRoomPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [session, setSession] = useState<PracticeSession | null>(null);
  const [typed, setTyped] = useState("");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [role, setRole] = useState<Role>("student");

  const load = useCallback(async () => {
    const data = await api<{ session: PracticeSession }>(`/api/practice?id=${sessionId}`);
    setSession(data.session);
    setStrokes(data.session.strokes ?? []);
  }, [sessionId]);

  useEffect(() => {
    api<{ user: { role: Role } }>("/api/auth/me")
      .then((d) => setRole(d.user.role))
      .catch(() => undefined);
    load().catch(() => {
      window.location.href = "/login";
    });
  }, [load]);

  async function submit() {
    if (!typed.trim()) return;
    const data = await api<{ session: PracticeSession }>("/api/practice", {
      method: "POST",
      json: { action: "answer", sessionId, answerText: typed },
    });
    setSession(data.session);
    setTyped("");
  }

  function onStroke(points: { x: number; y: number }[], color: string) {
    const stroke: Stroke = {
      id: crypto.randomUUID(),
      points,
      color,
      width: 3,
      userId: "student",
    };
    setStrokes((s) => [...s, stroke]);
  }

  if (!session) {
    return <div className="p-8">Loading practice room…</div>;
  }

  return (
    <div className="min-h-screen">
      <SessionTopNav role={role} />
      <div className="px-4 py-6">
        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-[320px_1fr]">
          <aside className="surface animate-rise rounded-3xl p-5">
            <p className="pill">AI teaching bot</p>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--leaf)] text-2xl text-white">
                ✦
              </div>
              <div>
                <p className="font-display text-xl font-semibold">Coach Leaf</p>
                <p className="text-sm text-[var(--ink-soft)]">Year {session.yearGroup} practice</p>
              </div>
            </div>
            <div className="mt-5 max-h-[50vh] space-y-3 overflow-y-auto">
              {session.messages.map((m, i) => (
                <div
                  key={i}
                  className={`animate-pop rounded-2xl px-3 py-2 text-sm ${
                    m.role === "bot"
                      ? "bg-[color-mix(in_srgb,var(--leaf)_12%,white)]"
                      : "bg-white border border-[var(--line)]"
                  }`}
                >
                  <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--ink-soft)]">
                    {m.role === "bot" ? "Bot" : "You"}
                  </p>
                  <p className="whitespace-pre-wrap">{m.text}</p>
                </div>
              ))}
            </div>
          </aside>
          <SharedBoard
            strokes={strokes}
            onStrokeComplete={onStroke}
            onClear={() => setStrokes([])}
            typedValue={typed}
            onTypedChange={setTyped}
            onSubmitTyped={submit}
            placeholder="e.g. 8"
          />
        </div>
      </div>
    </div>
  );
}

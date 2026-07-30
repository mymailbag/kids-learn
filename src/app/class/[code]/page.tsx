"use client";

import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SessionTopNav } from "@/components/AppShell";
import { ChatEmojiBar } from "@/components/ChatEmojiBar";
import { ClassMediaRoom } from "@/components/ClassMediaRoom";
import { SharedBoard } from "@/components/SharedBoard";
import { api } from "@/lib/api";
import { SUBJECT_LABELS } from "@/lib/subjects";
import type { LiveClass, Role, Stroke } from "@/lib/types";

export default function LiveClassPage() {
  const { code } = useParams<{ code: string }>();
  const [live, setLive] = useState<LiveClass | null>(null);
  const [typed, setTyped] = useState("");
  const [me, setMe] = useState<{ id: string; role: Role; displayName: string } | null>(null);
  const [question, setQuestion] = useState("");

  const refresh = useCallback(async () => {
    const data = await api<{ class: LiveClass }>(`/api/classes?code=${code}`);
    setLive(data.class);
  }, [code]);

  useEffect(() => {
    (async () => {
      const meData = await api<{ user: { id: string; role: Role; displayName: string } }>(
        "/api/auth/me",
      );
      setMe(meData.user);
      if (meData.user.role === "student") {
        await api("/api/classes", { method: "POST", json: { action: "join", code } });
      }
      if (meData.user.role === "super_admin" || meData.user.role === "admin") {
        await api("/api/classes", { method: "POST", json: { action: "join", code } });
      }
      await refresh();
    })().catch(() => {
      window.location.href = "/login";
    });
    const t = setInterval(() => {
      refresh().catch(() => undefined);
    }, 800);
    return () => clearInterval(t);
  }, [code, refresh]);

  async function sendStroke(points: { x: number; y: number }[], color: string) {
    await api("/api/classes", {
      method: "POST",
      json: { action: "stroke", code, points, color },
    });
    await refresh();
  }

  async function wipeBoard() {
    await api("/api/classes", {
      method: "POST",
      json: { action: "clearBoard", code },
    });
    await refresh();
  }

  async function sendTyped() {
    if (!typed.trim()) return;
    await api("/api/classes", {
      method: "POST",
      json: { action: "message", code, text: typed },
    });
    setTyped("");
    await refresh();
  }

  async function askQuestion() {
    if (!question.trim()) return;
    await api("/api/classes", {
      method: "POST",
      json: { action: "message", code, text: question, setQuestion: true },
    });
    setQuestion("");
    await refresh();
  }

  async function endClass() {
    await api("/api/classes", { method: "POST", json: { action: "end", code } });
    await refresh();
  }

  if (!live || !me) return <div className="p-8">Loading class…</div>;

  const mediaRole =
    me.role === "teacher" ? "teacher" : me.role === "student" ? "student" : "monitor";

  return (
    <div className="min-h-screen">
      <SessionTopNav role={me.role} />
      <div className="px-4 py-6">
        <div className="mx-auto mb-4 flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div>
            <p className="pill">
              Live class · {live.code}
              {mediaRole === "monitor" ? " · monitoring" : ""}
            </p>
            <h1 className="font-display mt-2 text-2xl font-semibold">
              {SUBJECT_LABELS[live.subject]} · {live.status}
            </h1>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">
              Video, voice, chat, screen share, and wipeable board.
            </p>
          </div>
          {me.role === "teacher" && live.status !== "ended" && (
            <button type="button" className="btn btn-secondary" onClick={endClass}>
              End session
            </button>
          )}
        </div>

        <div className="mx-auto mb-4 max-w-6xl">
          <ClassMediaRoom
            code={code}
            userId={me.id}
            displayName={me.displayName}
            role={mediaRole}
            disabled={live.status === "ended"}
          />
        </div>

        <div className="mx-auto grid max-w-6xl gap-4 lg:grid-cols-[300px_1fr]">
          <aside className="surface rounded-3xl p-5">
            <p className="font-bold">Session chat</p>
            {live.question && (
              <div className="mt-3 rounded-2xl bg-[color-mix(in_srgb,var(--sun)_35%,white)] p-3">
                <p className="text-xs font-bold uppercase">Current question</p>
                <p className="font-semibold">{live.question}</p>
              </div>
            )}
            <div className="mt-4 max-h-[40vh] space-y-2 overflow-y-auto">
              {live.messages.map((m) => (
                <div key={m.id} className="rounded-xl bg-white/80 px-3 py-2 text-sm">
                  <strong>{m.from}:</strong> {m.text}
                </div>
              ))}
            </div>
            {me.role === "teacher" && (
              <div className="mt-4 space-y-2">
                <div className="flex gap-2">
                  <input
                    className="field"
                    placeholder="Ask a question…"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                  />
                  <button type="button" className="btn btn-primary shrink-0" onClick={askQuestion}>
                    Ask
                  </button>
                </div>
                <ChatEmojiBar onPick={(e) => setQuestion((q) => q + e)} />
              </div>
            )}
            <div className="mt-3">
              <p className="text-xs font-bold text-[var(--ink-soft)]">Chat emojis</p>
              <ChatEmojiBar onPick={(e) => setTyped((t) => t + e)} />
            </div>
          </aside>
          <SharedBoard
            strokes={live.strokes as Stroke[]}
            onStrokeComplete={sendStroke}
            onClear={wipeBoard}
            typedValue={typed}
            onTypedChange={setTyped}
            onSubmitTyped={sendTyped}
            readOnly={live.status === "ended"}
            placeholder="Type a message or answer… use emojis 😊"
          />
        </div>
      </div>
    </div>
  );
}

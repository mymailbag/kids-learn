"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function JoinClassDialog({ open, onClose }: Props) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setCode("");
      setError("");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  if (!open) return null;

  async function join(e?: React.FormEvent) {
    e?.preventDefault();
    const trimmed = code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (trimmed.length < 4) {
      setError("Enter the class code from your teacher.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await api(`/api/classes?code=${encodeURIComponent(trimmed)}`);
      await api("/api/classes", {
        method: "POST",
        json: { action: "join", code: trimmed },
      });
      onClose();
      router.push(`/class/${trimmed}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Class not found. Check the code and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="join-class-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={join}
        className="surface animate-pop w-full max-w-md rounded-3xl p-6 shadow-[var(--shadow)]"
      >
        <h2 id="join-class-title" className="font-display text-2xl font-semibold">
          Join live class
        </h2>
        <p className="mt-2 text-sm text-[var(--ink-soft)]">
          Enter the class code your teacher shared (usually 6 characters).
        </p>
        <div className="mt-5">
          <label className="label" htmlFor="class-code">
            Class code
          </label>
          <input
            ref={inputRef}
            id="class-code"
            className="field font-mono text-center text-2xl tracking-[0.35em] uppercase"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="ABC123"
            maxLength={8}
            autoComplete="off"
          />
        </div>
        {error && (
          <p className="mt-3 text-sm font-semibold text-[var(--coral)]">{error}</p>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Joining…" : "Join class"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

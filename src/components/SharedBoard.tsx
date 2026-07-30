"use client";

import { useEffect, useRef, useState } from "react";
import type { Stroke } from "@/lib/types";

type Point = { x: number; y: number };

type Props = {
  strokes?: Stroke[];
  onStrokeComplete?: (points: Point[], color: string) => void;
  onClear?: () => void;
  typedValue?: string;
  onTypedChange?: (value: string) => void;
  onSubmitTyped?: () => void;
  placeholder?: string;
  readOnly?: boolean;
};

/** Store/draw using normalized 0–1 coords so boards match across screen sizes. */
function toNorm(p: Point, w: number, h: number): Point {
  return { x: p.x / w, y: p.y / h };
}

function fromNorm(p: Point, w: number, h: number): Point {
  // Support legacy pixel strokes (values > 1.5) and normalized ones
  if (p.x > 1.5 || p.y > 1.5) return p;
  return { x: p.x * w, y: p.y * h };
}

export function SharedBoard({
  strokes = [],
  onStrokeComplete,
  onClear,
  typedValue = "",
  onTypedChange,
  onSubmitTyped,
  placeholder = "Type your answer…",
  readOnly = false,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const points = useRef<Point[]>([]);
  const localPreview = useRef<Point[]>([]);
  const [color, setColor] = useState("#1f4b3a");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ratio = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    ctx.fillStyle = "#fffdf8";
    ctx.fillRect(0, 0, rect.width, rect.height);

    ctx.strokeStyle = "rgba(20,53,44,0.06)";
    ctx.lineWidth = 1;
    for (let y = 40; y < rect.height; y += 36) {
      ctx.beginPath();
      ctx.moveTo(16, y);
      ctx.lineTo(rect.width - 16, y);
      ctx.stroke();
    }

    for (const stroke of strokes) {
      if (stroke.points.length < 2) continue;
      const pts = stroke.points.map((p) => fromNorm(p, rect.width, rect.height));
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.width;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();
    }

    // Keep in-progress local stroke visible across poll redraws
    if (localPreview.current.length >= 2) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(localPreview.current[0].x, localPreview.current[0].y);
      for (let i = 1; i < localPreview.current.length; i++) {
        ctx.lineTo(localPreview.current[i].x, localPreview.current[i].y);
      }
      ctx.stroke();
    }
  }, [strokes, color]);

  function pos(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function onPointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (readOnly) return;
    drawing.current = true;
    const p = pos(e);
    points.current = [p];
    localPreview.current = [p];
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || readOnly) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;
    const p = pos(e);
    const prev = points.current[points.current.length - 1];
    points.current.push(p);
    localPreview.current = [...points.current];
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  function onPointerUp() {
    if (!drawing.current) return;
    drawing.current = false;
    const canvas = canvasRef.current;
    if (points.current.length > 1 && canvas) {
      const rect = canvas.getBoundingClientRect();
      const normalized = points.current.map((p) => toNorm(p, rect.width, rect.height));
      onStrokeComplete?.(normalized, color);
    }
    points.current = [];
    localPreview.current = [];
  }

  return (
    <div className="flex h-full min-h-[320px] flex-col overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--paper)] shadow-[var(--shadow)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--ink-soft)]">
            Shared whiteboard
          </p>
          <p className="text-sm text-[var(--ink-soft)]">Draw, type, or wipe to correct</p>
        </div>
        {!readOnly && (
          <div className="flex flex-wrap items-center gap-2">
            {["#1f4b3a", "#e85d4c", "#1f6feb", "#f0b429"].map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Color ${c}`}
                className="h-7 w-7 rounded-full border-2 border-white shadow"
                style={{
                  background: c,
                  outline: color === c ? "2px solid var(--ink)" : "none",
                }}
                onClick={() => setColor(c)}
              />
            ))}
            <button
              type="button"
              className="btn btn-secondary !py-1.5 !px-3 !text-xs"
              onClick={() => onClear?.()}
              title="Wipe the board clean"
            >
              Wipe board
            </button>
          </div>
        )}
      </div>
      <canvas
        ref={canvasRef}
        className="min-h-[240px] w-full flex-1 touch-none cursor-crosshair"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      />
      {!readOnly && (
        <div className="flex gap-2 border-t border-[var(--line)] p-3">
          <input
            className="field"
            value={typedValue}
            onChange={(e) => onTypedChange?.(e.target.value)}
            placeholder={placeholder}
            onKeyDown={(e) => {
              if (e.key === "Enter") onSubmitTyped?.();
            }}
          />
          <button type="button" className="btn btn-primary shrink-0" onClick={onSubmitTyped}>
            Send
          </button>
        </div>
      )}
    </div>
  );
}

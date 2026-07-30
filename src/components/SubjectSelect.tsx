"use client";

import { SUBJECTS, SUBJECT_LABELS, type Subject } from "@/lib/subjects";

export function SubjectSelect({
  value,
  onChange,
  multiple = false,
  selected = [],
  onToggle,
}: {
  value?: Subject;
  onChange?: (v: Subject) => void;
  multiple?: boolean;
  selected?: Subject[];
  onToggle?: (v: Subject) => void;
}) {
  if (multiple) {
    return (
      <div className="flex flex-wrap gap-2">
        {SUBJECTS.map((s) => {
          const on = selected.includes(s);
          return (
            <button
              key={s}
              type="button"
              onClick={() => onToggle?.(s)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold border ${
                on
                  ? "border-[var(--leaf)] bg-[var(--leaf)] text-white"
                  : "border-[var(--line)] bg-white text-[var(--ink-soft)]"
              }`}
            >
              {SUBJECT_LABELS[s]}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <select
      className="field"
      value={value}
      onChange={(e) => onChange?.(e.target.value as Subject)}
    >
      {SUBJECTS.map((s) => (
        <option key={s} value={s}>
          {SUBJECT_LABELS[s]}
        </option>
      ))}
    </select>
  );
}

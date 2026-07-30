export const SUBJECTS = [
  "english",
  "mathematics",
  "science",
  "french",
  "yoruba",
  "hausa",
  "igbo",
] as const;

export type Subject = (typeof SUBJECTS)[number];

export const SUBJECT_LABELS: Record<Subject, string> = {
  english: "English Language",
  mathematics: "Mathematics",
  science: "Science",
  french: "French Language",
  yoruba: "Yoruba Language",
  hausa: "Hausa Language",
  igbo: "Igbo Language",
};

/** English school years taught on Kids Learn (NC Key Stage 2–3). */
export const YEAR_GROUPS = [4, 5, 6, 7, 8, 9] as const;
export type YearGroup = (typeof YEAR_GROUPS)[number];

export const YEAR_GROUP_META: Record<
  YearGroup,
  { label: string; typicalAge: number; keyStage: "KS2" | "KS3" }
> = {
  4: { label: "Year 4", typicalAge: 8, keyStage: "KS2" },
  5: { label: "Year 5", typicalAge: 9, keyStage: "KS2" },
  6: { label: "Year 6", typicalAge: 10, keyStage: "KS2" },
  7: { label: "Year 7", typicalAge: 11, keyStage: "KS3" },
  8: { label: "Year 8", typicalAge: 12, keyStage: "KS3" },
  9: { label: "Year 9", typicalAge: 13, keyStage: "KS3" },
};

export function yearGroupLabel(year: YearGroup) {
  const meta = YEAR_GROUP_META[year];
  return `${meta.label} (${meta.typicalAge} years old) · ${meta.keyStage}`;
}

export function isSubject(value: string): value is Subject {
  return (SUBJECTS as readonly string[]).includes(value);
}

export function isYearGroup(value: unknown): value is YearGroup {
  return typeof value === "number"
    ? (YEAR_GROUPS as readonly number[]).includes(value)
    : (YEAR_GROUPS as readonly number[]).includes(Number(value));
}

export function parseYearGroup(value: unknown, fallback: YearGroup = 6): YearGroup {
  const n = Number(value);
  return isYearGroup(n) ? n : fallback;
}

/** @deprecated use YEAR_GROUPS — kept for transitional imports */
export const AGE_BANDS = YEAR_GROUPS;
export type AgeBand = YearGroup;

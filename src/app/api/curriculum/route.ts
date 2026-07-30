import { NextResponse } from "next/server";
import { allCurriculumUnits, curriculumFor } from "@/lib/curriculum";
import { countQuestions, QUESTIONS_PER_SUBJECT } from "@/lib/questions";
import { isSubject, parseYearGroup, SUBJECTS, YEAR_GROUPS } from "@/lib/subjects";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const subject = searchParams.get("subject");
  const yearParam = searchParams.get("yearGroup");

  if (subject && isSubject(subject) && yearParam) {
    const yearGroup = parseYearGroup(yearParam);
    return NextResponse.json({
      unit: curriculumFor(subject, yearGroup),
      source: "https://www.gov.uk/government/collections/national-curriculum",
    });
  }

  return NextResponse.json({
    source: "https://www.gov.uk/government/collections/national-curriculum",
    yearGroups: YEAR_GROUPS,
    subjects: SUBJECTS,
    questionsPerSubject: QUESTIONS_PER_SUBJECT,
    totalQuestions: countQuestions(),
    units: allCurriculumUnits(),
  });
}

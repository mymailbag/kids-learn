import { NextResponse } from "next/server";
import { getQuestionBank } from "@/lib/questions";
import { isSubject, parseYearGroup } from "@/lib/subjects";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const subject = searchParams.get("subject");
  const yearParam = searchParams.get("yearGroup");
  let list = getQuestionBank().filter((q) => q.isPastQuestion);
  if (subject && isSubject(subject)) list = list.filter((q) => q.subject === subject);
  if (yearParam) {
    const yearGroup = parseYearGroup(yearParam);
    list = list.filter((q) => q.yearGroup === yearGroup);
  }
  const reveal = searchParams.get("reveal") === "1";
  return NextResponse.json({
    questions: list.slice(0, 80).map((q) =>
      reveal ? q : { ...q, answer: undefined, explanation: undefined },
    ),
  });
}

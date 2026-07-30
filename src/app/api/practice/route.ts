import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { isSubject, parseYearGroup } from "@/lib/subjects";
import { answerPractice, getStore, startPractice } from "@/lib/store";

export async function GET(req: Request) {
  try {
    await requireUser(["student"]);
    const id = new URL(req.url).searchParams.get("id");
    const session = getStore().practiceSessions.find((s) => s.id === id);
    if (!session) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ session });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Forbidden" },
      { status: 403 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser(["student"]);
    const body = await req.json();
    if (body.action === "answer") {
      const session = answerPractice(body.sessionId, body.answerText ?? "");
      return NextResponse.json({ session });
    }
    if (!isSubject(body.subject)) throw new Error("Invalid subject");
    const yearGroup = parseYearGroup(body.yearGroup ?? user.yearGroup, 6);
    const session = startPractice(user.id, body.subject, yearGroup);
    return NextResponse.json({ session });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

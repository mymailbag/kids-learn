import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { isSubject, parseYearGroup } from "@/lib/subjects";
import { createLessonPlan, getStore, submitLessonPlan } from "@/lib/store";

export async function GET() {
  try {
    const user = await requireUser(["teacher"]);
    const plans = getStore().lessonPlans.filter((p) => p.teacherId === user.id);
    return NextResponse.json({ plans });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Forbidden" },
      { status: 403 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser(["teacher"]);
    const body = await req.json();
    if (body.action === "submit") {
      const plan = submitLessonPlan(body.id, user.id);
      return NextResponse.json({ plan });
    }
    if (!isSubject(body.subject)) {
      return NextResponse.json({ error: "Invalid subject" }, { status: 400 });
    }
    const plan = createLessonPlan({
      teacherId: user.id,
      title: body.title,
      subject: body.subject,
      yearGroup: parseYearGroup(body.yearGroup, 6),
      objectives: body.objectives ?? "",
      outline: body.outline ?? "",
      materials: body.materials ?? "",
    });
    return NextResponse.json({ plan });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

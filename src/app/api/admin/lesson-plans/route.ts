import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { findUserById, getStore, reviewLessonPlan } from "@/lib/store";

export async function GET() {
  try {
    await requireUser(["super_admin", "admin"]);
    const plans = getStore().lessonPlans.map((p) => ({
      ...p,
      teacherName: findUserById(p.teacherId)?.displayName,
    }));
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
    const admin = await requireUser(["super_admin", "admin"]);
    const { id, decision, note } = await req.json();
    if (decision !== "approved" && decision !== "rejected") {
      return NextResponse.json({ error: "Invalid decision" }, { status: 400 });
    }
    if (decision === "rejected" && !note) {
      return NextResponse.json({ error: "Rejection requires a note" }, { status: 400 });
    }
    const plan = reviewLessonPlan(id, admin.id, decision, note);
    return NextResponse.json({ plan });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

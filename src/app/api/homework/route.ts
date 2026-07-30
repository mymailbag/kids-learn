import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { isSubject } from "@/lib/subjects";
import {
  assignHomework,
  getStore,
  gradeHomework,
  submitHomework,
} from "@/lib/store";

export async function GET() {
  try {
    const user = await requireUser(["student", "teacher", "parent"]);
    const store = getStore();
    let list = store.homework;
    if (user.role === "student") list = list.filter((h) => h.studentId === user.id);
    if (user.role === "teacher") list = list.filter((h) => h.teacherId === user.id);
    if (user.role === "parent") {
      const kids = store.parentLinks
        .filter((l) => l.parentId === user.id)
        .map((l) => l.studentId);
      list = list.filter((h) => kids.includes(h.studentId));
    }
    return NextResponse.json({ homework: list });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Forbidden" },
      { status: 403 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser(["student", "teacher"]);
    const body = await req.json();

    if (body.action === "submit") {
      if (user.role !== "student") throw new Error("Forbidden");
      const hw = submitHomework(body.id, user.id, body.submissionText ?? "");
      return NextResponse.json({ homework: hw });
    }
    if (body.action === "grade") {
      if (user.role !== "teacher") throw new Error("Forbidden");
      const hw = gradeHomework(body.id, user.id, Number(body.score), body.feedback ?? "");
      return NextResponse.json({ homework: hw });
    }
    if (user.role !== "teacher") throw new Error("Forbidden");
    if (!isSubject(body.subject)) throw new Error("Invalid subject");
    const hw = assignHomework({
      teacherId: user.id,
      studentId: body.studentId,
      subject: body.subject,
      title: body.title,
      instructions: body.instructions ?? "",
      dueAt: body.dueAt,
      lessonPlanId: body.lessonPlanId,
    });
    return NextResponse.json({ homework: hw });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

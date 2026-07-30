import { NextResponse } from "next/server";
import { getStore, listTeachers } from "@/lib/store";

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (id) {
    const teachers = listTeachers();
    const teacher = teachers.find((t) => t.id === id);
    if (!teacher) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const reviews = getStore()
      .reviews.filter((r) => r.teacherId === id)
      .reverse();
    const approvedPlans = getStore().lessonPlans.filter(
      (p) => p.teacherId === id && p.status === "approved",
    );
    return NextResponse.json({ teacher, reviews, approvedPlans });
  }
  return NextResponse.json({ teachers: listTeachers() });
}

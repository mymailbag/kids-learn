import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { isSubject } from "@/lib/subjects";
import { createTeacherAccount, listTeachers, publicProfile } from "@/lib/store";

export async function GET() {
  try {
    await requireUser(["super_admin"]);
    return NextResponse.json({ teachers: listTeachers() });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Forbidden" },
      { status: 403 },
    );
  }
}

export async function POST(req: Request) {
  try {
    await requireUser(["super_admin"]);
    const body = await req.json();
    const subjects = (body.subjects ?? []).filter((s: string) => isSubject(s));
    if (!subjects.length) {
      return NextResponse.json({ error: "Select at least one subject" }, { status: 400 });
    }
    const user = createTeacherAccount({
      email: body.email,
      password: body.password || "teacherme",
      displayName: body.displayName,
      bio: body.bio,
      subjects,
    });
    return NextResponse.json({ teacher: publicProfile(user) });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

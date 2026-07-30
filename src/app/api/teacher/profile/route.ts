import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { isSubject } from "@/lib/subjects";
import { getStore, getTeacherProfile } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const user = await requireUser(["teacher"]);
    const body = await req.json();
    const tp = getTeacherProfile(user.id);
    if (!tp) throw new Error("Teacher profile missing");
    if (typeof body.bio === "string") tp.bio = body.bio;
    if (Array.isArray(body.subjects)) {
      tp.subjects = body.subjects.filter((s: string) => isSubject(s));
    }
    if (Array.isArray(body.showcase)) {
      tp.showcase = body.showcase;
    }
    // touch store reference
    void getStore();
    return NextResponse.json({ teacher: tp });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

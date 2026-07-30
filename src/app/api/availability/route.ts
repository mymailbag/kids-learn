import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { isSubject } from "@/lib/subjects";
import { addAvailability, findUserById, getStore, getTeacherProfile } from "@/lib/store";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const teacherId = searchParams.get("teacherId");
  const store = getStore();
  const slots = store.slots
    .filter((s) => !s.booked && (!teacherId || s.teacherId === teacherId))
    .map((s) => ({
      ...s,
      teacherName: findUserById(s.teacherId)?.displayName,
      teacher: getTeacherProfile(s.teacherId),
    }))
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  return NextResponse.json({ slots });
}

export async function POST(req: Request) {
  try {
    const user = await requireUser(["teacher"]);
    const body = await req.json();
    if (!isSubject(body.subject)) {
      return NextResponse.json({ error: "Invalid subject" }, { status: 400 });
    }
    const slot = addAvailability({
      teacherId: user.id,
      startsAt: body.startsAt,
      endsAt: body.endsAt,
      subject: body.subject,
    });
    return NextResponse.json({ slot });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

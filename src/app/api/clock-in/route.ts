import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { clockIn, clockOut, getStore } from "@/lib/store";

export async function GET() {
  try {
    const user = await requireUser(["teacher", "super_admin", "parent"]);
    const store = getStore();
    let rows = store.attendance;
    if (user.role === "teacher") {
      rows = rows.filter((a) => a.teacherId === user.id);
    } else if (user.role === "parent") {
      const kids = store.parentLinks
        .filter((l) => l.parentId === user.id)
        .map((l) => l.studentId);
      rows = rows.filter((a) => kids.includes(a.studentId));
    }
    return NextResponse.json({ attendance: rows.slice().reverse() });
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
    if (body.action === "out") {
      const row = clockOut(body.attendanceId);
      return NextResponse.json({ attendance: row });
    }
    const row = clockIn({
      teacherId: user.id,
      studentId: body.studentId,
      bookingId: body.bookingId,
      liveClassId: body.liveClassId,
    });
    return NextResponse.json({ attendance: row });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

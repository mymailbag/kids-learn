import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getStore, listTeacherReports, reportTeacher } from "@/lib/store";

export async function GET() {
  try {
    await requireUser(["super_admin", "admin"]);
    return NextResponse.json({ reports: listTeacherReports() });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Forbidden" },
      { status: 403 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser(["parent"]);
    const body = await req.json();
    const report = reportTeacher({
      teacherId: body.teacherId,
      reporterId: user.id,
      reason: body.reason || "Other",
      details: body.details || "",
    });
    return NextResponse.json({ report });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

export async function PATCH(req: Request) {
  try {
    await requireUser(["super_admin", "admin"]);
    const { id, status } = await req.json();
    const report = getStore().teacherReports.find((r) => r.id === id);
    if (!report) throw new Error("Report not found");
    if (!["open", "reviewed", "dismissed"].includes(status)) throw new Error("Invalid status");
    report.status = status;
    return NextResponse.json({ report });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

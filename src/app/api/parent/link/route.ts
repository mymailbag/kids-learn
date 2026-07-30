import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { linkParentToStudent, publicProfile } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const user = await requireUser(["parent"]);
    const { inviteCode } = await req.json();
    const student = linkParentToStudent(user.id, inviteCode ?? "");
    return NextResponse.json({ student: publicProfile(student) });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

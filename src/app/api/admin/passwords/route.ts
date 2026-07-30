import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { listAllProfiles, resetUserPassword } from "@/lib/store";

export async function GET() {
  try {
    await requireUser(["super_admin"]);
    return NextResponse.json({ users: listAllProfiles() });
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
    const { userId, newPassword } = await req.json();
    const user = resetUserPassword(userId, newPassword);
    return NextResponse.json({ user, message: "Password reset" });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

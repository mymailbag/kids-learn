import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getStore, publicProfile } from "@/lib/store";

export async function GET() {
  try {
    await requireUser(["teacher", "super_admin"]);
    const students = getStore()
      .profiles.filter((p) => p.role === "student")
      .map(publicProfile);
    return NextResponse.json({ students });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Forbidden" },
      { status: 403 },
    );
  }
}

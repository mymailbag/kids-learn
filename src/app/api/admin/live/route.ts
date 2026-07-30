import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { listLiveSessions } from "@/lib/store";

export async function GET() {
  try {
    await requireUser(["super_admin"]);
    return NextResponse.json({ sessions: listLiveSessions() });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Forbidden" },
      { status: 403 },
    );
  }
}

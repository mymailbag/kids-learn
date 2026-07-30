import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { createAdminAccount, getStore, publicProfile } from "@/lib/store";

export async function GET() {
  try {
    await requireUser(["super_admin"]);
    const admins = getStore()
      .profiles.filter((p) => p.role === "admin")
      .map(publicProfile);
    return NextResponse.json({ admins });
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
    const admin = createAdminAccount({
      email: body.email,
      password: body.password || "adminme",
      displayName: body.displayName,
    });
    return NextResponse.json({ admin: publicProfile(admin) });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { listAdminMessages, sendAdminMessage } from "@/lib/store";

export async function GET() {
  try {
    await requireUser(["admin", "super_admin"]);
    return NextResponse.json({ messages: listAdminMessages() });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Forbidden" },
      { status: 403 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser(["teacher", "parent", "student"]);
    const body = await req.json();
    const msg = sendAdminMessage({
      fromId: user.id,
      toRole: body.toRole === "super_admin" ? "super_admin" : "admin",
      subject: body.subject || "Message",
      body: body.body || "",
    });
    return NextResponse.json({ message: msg });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

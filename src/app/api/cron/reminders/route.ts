import { NextResponse } from "next/server";
import { processDueReminders } from "@/lib/email";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET ?? "dev-cron-secret";
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const sent = await processDueReminders();
  return NextResponse.json({ ok: true, sent });
}

export async function POST(req: Request) {
  return GET(req);
}

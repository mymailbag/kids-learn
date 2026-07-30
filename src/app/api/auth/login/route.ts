import { NextResponse } from "next/server";
import { roleHome, setSession } from "@/lib/auth";
import { findUserByEmail, publicProfile } from "@/lib/store";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    const user = findUserByEmail(email ?? "");
    if (!user || user.password !== password) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }
    await setSession(user.id);
    return NextResponse.json({
      user: publicProfile(user),
      redirect: roleHome(user.role),
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Login failed" },
      { status: 400 },
    );
  }
}

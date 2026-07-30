import { NextResponse } from "next/server";
import { roleHome, setSession } from "@/lib/auth";
import { parseYearGroup } from "@/lib/subjects";
import { createUser, publicProfile } from "@/lib/store";
import type { Role } from "@/lib/types";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const role = body.role as Role;
    if (role !== "student" && role !== "parent") {
      return NextResponse.json(
        { error: "Only students and parents can sign up" },
        { status: 400 },
      );
    }
    const yearGroup = role === "student" ? parseYearGroup(body.yearGroup, 6) : undefined;
    const user = createUser({
      email: body.email,
      password: body.password,
      role,
      displayName: body.displayName,
      age: body.age ? Number(body.age) : undefined,
      yearGroup,
    });
    await setSession(user.id);
    return NextResponse.json({
      user: publicProfile(user),
      redirect: roleHome(user.role),
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Signup failed" },
      { status: 400 },
    );
  }
}

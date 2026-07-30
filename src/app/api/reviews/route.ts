import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { createReview, findUserById, getStore } from "@/lib/store";

export async function GET(req: Request) {
  const teacherId = new URL(req.url).searchParams.get("teacherId");
  const reviews = getStore()
    .reviews.filter((r) => !teacherId || r.teacherId === teacherId)
    .map((r) => ({
      ...r,
      reviewerName: findUserById(r.reviewerId)?.displayName ?? "Learner",
    }))
    .reverse();
  return NextResponse.json({ reviews });
}

export async function POST(req: Request) {
  try {
    const user = await requireUser(["student", "parent"]);
    const body = await req.json();
    const rating = Number(body.rating);
    if (rating < 1 || rating > 5) throw new Error("Rating must be 1–5");
    const review = createReview({
      teacherId: body.teacherId,
      reviewerId: user.id,
      reviewerRole: user.role as "student" | "parent",
      rating,
      body: body.body ?? "",
    });
    return NextResponse.json({ review });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

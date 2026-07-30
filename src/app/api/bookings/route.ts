import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { notifyBookingCancelled, notifyBookingConfirm } from "@/lib/email";
import { bookSlot, cancelBooking, getStore } from "@/lib/store";

export async function GET() {
  try {
    const user = await requireUser();
    const store = getStore();
    const bookings = store.bookings.filter((b) => {
      if (user.role === "student") return b.studentId === user.id;
      if (user.role === "teacher") return b.teacherId === user.id;
      if (user.role === "super_admin") return true;
      if (user.role === "parent") {
        const kids = store.parentLinks
          .filter((l) => l.parentId === user.id)
          .map((l) => l.studentId);
        return kids.includes(b.studentId);
      }
      return false;
    });
    return NextResponse.json({ bookings });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Forbidden" },
      { status: 403 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser(["student", "parent"]);
    const body = await req.json();

    if (body.action === "cancel") {
      const booking = cancelBooking(body.bookingId);
      await notifyBookingCancelled(booking);
      return NextResponse.json({ booking });
    }

    let studentId = user.id;
    if (user.role === "parent") {
      studentId = body.studentId;
      const linked = getStore().parentLinks.some(
        (l) => l.parentId === user.id && l.studentId === studentId,
      );
      if (!linked) {
        return NextResponse.json({ error: "Child not linked" }, { status: 403 });
      }
    }

    const booking = bookSlot(body.slotId, studentId);
    await notifyBookingConfirm(booking);
    return NextResponse.json({ booking });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

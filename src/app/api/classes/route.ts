import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import {
  addClassMessage,
  addStroke,
  clearStrokes,
  createLiveClass,
  endLiveClass,
  getLiveClass,
  getStore,
  joinLiveClass,
  leaveClassPresence,
  ackRtcSignals,
  pullRtcSignals,
  pushRtcSignal,
  upsertClassPresence,
} from "@/lib/store";
import { isSubject } from "@/lib/subjects";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  if (!code) return NextResponse.json({ error: "code required" }, { status: 400 });
  const live = getLiveClass(code);
  if (!live) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const forUser = searchParams.get("signalsFor");
  if (forUser) {
    const signals = pullRtcSignals(code, forUser);
    return NextResponse.json({
      participants: live.participants,
      signals,
      status: live.status,
    });
  }

  return NextResponse.json({ class: live });
}

export async function POST(req: Request) {
  try {
    const user = await requireUser(["teacher", "student", "super_admin", "admin"]);
    const body = await req.json();

    if (body.action === "create") {
      if (user.role !== "teacher") throw new Error("Only teachers create classes");
      if (!isSubject(body.subject)) throw new Error("Invalid subject");
      const live = createLiveClass({
        teacherId: user.id,
        subject: body.subject,
        lessonPlanId: body.lessonPlanId,
        bookingId: body.bookingId,
        studentIds: body.studentId ? [body.studentId] : [],
      });
      return NextResponse.json({ class: live });
    }

    if (body.action === "join") {
      if (user.role === "student") {
        const live = joinLiveClass(body.code, user.id);
        return NextResponse.json({ class: live });
      }
      if (user.role === "super_admin" || user.role === "admin") {
        const live = getLiveClass(body.code);
        if (!live) throw new Error("Class not found");
        return NextResponse.json({ class: live, monitor: true });
      }
      throw new Error("Only students join this way");
    }

    if (body.action === "stroke") {
      const stroke = addStroke(body.code, {
        points: body.points,
        color: body.color ?? "#1f4b3a",
        width: body.width ?? 3,
        userId: user.id,
      });
      return NextResponse.json({ stroke });
    }

    if (body.action === "clearBoard") {
      const live = clearStrokes(body.code);
      return NextResponse.json({ class: live });
    }

    if (body.action === "message") {
      const msg = addClassMessage(body.code, user.displayName, body.text);
      const live = getLiveClass(body.code);
      if (live && body.setQuestion) live.question = body.text;
      return NextResponse.json({ message: msg, class: live });
    }

    if (body.action === "end") {
      if (user.role !== "teacher") throw new Error("Forbidden");
      const live = endLiveClass(body.code);
      return NextResponse.json({ class: live });
    }

    if (body.action === "presence") {
      const role =
        user.role === "teacher"
          ? "teacher"
          : user.role === "super_admin" || user.role === "admin"
            ? "monitor"
            : "student";
      if (role === "student") joinLiveClass(body.code, user.id);
      const participants = upsertClassPresence(body.code, {
        userId: user.id,
        displayName:
          role === "monitor" ? `${user.displayName} (monitor)` : user.displayName,
        role,
        micEnabled: Boolean(body.micEnabled),
        camEnabled: Boolean(body.camEnabled),
      });
      return NextResponse.json({ participants });
    }

    if (body.action === "leave") {
      leaveClassPresence(body.code, user.id);
      return NextResponse.json({ ok: true });
    }

    if (body.action === "signal") {
      if (!["offer", "answer", "ice"].includes(body.type)) {
        throw new Error("Invalid signal type");
      }
      const signal = pushRtcSignal(body.code, {
        from: user.id,
        to: body.to,
        type: body.type,
        payload: body.payload,
      });
      return NextResponse.json({ signal });
    }

    if (body.action === "ackSignals") {
      const ids = Array.isArray(body.ids) ? body.ids.filter((id: unknown) => typeof id === "string") : [];
      ackRtcSignals(body.code, user.id, ids);
      return NextResponse.json({ ok: true });
    }

    if (body.action === "list") {
      const store = getStore();
      const classes = store.liveClasses.filter(
        (c) =>
          c.teacherId === user.id ||
          c.studentIds.includes(user.id),
      );
      return NextResponse.json({ classes });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed" },
      { status: 400 },
    );
  }
}

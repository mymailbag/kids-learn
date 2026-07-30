import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  getStore,
  getTeacherProfile,
  listAdminMessages,
  listLiveSessions,
  listTeacherReports,
  progressForStudent,
  studentChildren,
} from "@/lib/store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ user: null });

  const store = getStore();
  const extra: Record<string, unknown> = {};

  if (user.role === "teacher") {
    extra.teacher = getTeacherProfile(user.id);
    extra.lessonPlans = store.lessonPlans.filter((p) => p.teacherId === user.id);
    extra.slots = store.slots.filter((s) => s.teacherId === user.id);
    extra.bookings = store.bookings.filter((b) => b.teacherId === user.id);
    extra.attendance = store.attendance.filter((a) => a.teacherId === user.id);
    extra.homework = store.homework.filter((h) => h.teacherId === user.id);
    extra.reviews = store.reviews.filter((r) => r.teacherId === user.id);
  }
  if (user.role === "student") {
    extra.subscription = store.subscriptions.find(
      (s) => s.studentId === user.id && s.status === "active",
    );
    extra.bookings = store.bookings.filter((b) => b.studentId === user.id);
    extra.homework = store.homework.filter((h) => h.studentId === user.id);
    extra.progress = progressForStudent(user.id);
  }
  if (user.role === "parent") {
    const children = studentChildren(user.id);
    extra.children = children;
    extra.progress = Object.fromEntries(
      children.map((c) => [c.id, progressForStudent(c.id)]),
    );
  }
  if (user.role === "admin") {
    extra.pendingPlans = store.lessonPlans.filter((p) => p.status === "pending_review");
    extra.messages = listAdminMessages().slice(0, 20);
    extra.reports = listTeacherReports().filter((r) => r.status === "open").length;
  }
  if (user.role === "super_admin") {
    extra.pendingPlans = store.lessonPlans.filter((p) => p.status === "pending_review");
    extra.teachers = store.profiles.filter((p) => p.role === "teacher").length;
    extra.students = store.profiles.filter((p) => p.role === "student").length;
    extra.admins = store.profiles.filter((p) => p.role === "admin").length;
    extra.liveSessions = listLiveSessions();
    extra.emailOutbox = store.emailOutbox.slice(-30).reverse();
    extra.openReports = listTeacherReports().filter((r) => r.status === "open").length;
    extra.messages = listAdminMessages().slice(0, 10);
  }

  return NextResponse.json({ user, ...extra });
}

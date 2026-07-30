import { findUserById, getStore, queueEmail } from "./store";
import type { Booking } from "./types";

function appUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

async function sendViaResend(to: string, subject: string, body: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "Kids Learn <noreply@kidslearn.local>";
  if (!key) return { demo: true as const };

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject,
      text: body,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Resend failed: ${text}`);
  }
  return { demo: false as const };
}

export async function notifyBookingConfirm(booking: Booking) {
  const student = findUserById(booking.studentId);
  const teacher = findUserById(booking.teacherId);
  if (!student || !teacher) return;

  const when = new Date(booking.startsAt).toLocaleString();
  const subject = `Class confirmed: ${booking.subject} on ${when}`;
  const link = booking.classCode
    ? `${appUrl()}/class/${booking.classCode}`
    : `${appUrl()}/student/calendar`;

  const studentBody = `Hi ${student.displayName},\n\nYour ${booking.subject} class with ${teacher.displayName} is booked for ${when}.\nJoin: ${link}\n\n— Kids Learn`;
  const teacherBody = `Hi ${teacher.displayName},\n\n${student.displayName} booked your ${booking.subject} session for ${when}.\nDashboard: ${appUrl()}/teacher\n\n— Kids Learn`;

  for (const [user, body] of [
    [student.email, studentBody],
    [teacher.email, teacherBody],
  ] as const) {
    const result = await sendViaResend(user, subject, body);
    queueEmail({
      bookingId: booking.id,
      recipient: user,
      template: "booking_confirm",
      subject,
      body,
    });
    void result;
  }

  booking.reminderConfirmSentAt = new Date().toISOString();

  // Parent copies
  const store = getStore();
  for (const linkRow of store.parentLinks.filter((l) => l.studentId === student.id)) {
    const parent = findUserById(linkRow.parentId);
    if (!parent) continue;
    const body = `Hi ${parent.displayName},\n\nReminder: ${student.displayName} has a ${booking.subject} class on ${when}.\n\n— Kids Learn`;
    await sendViaResend(parent.email, subject, body);
    queueEmail({
      bookingId: booking.id,
      recipient: parent.email,
      template: "booking_confirm_parent",
      subject,
      body,
    });
  }
}

export async function notifyBookingCancelled(booking: Booking) {
  const student = findUserById(booking.studentId);
  const teacher = findUserById(booking.teacherId);
  if (!student || !teacher) return;
  const when = new Date(booking.startsAt).toLocaleString();
  const subject = `Class cancelled: ${booking.subject} on ${when}`;
  for (const user of [student, teacher]) {
    const body = `Hi ${user.displayName},\n\nThe ${booking.subject} class on ${when} was cancelled.\n\n— Kids Learn`;
    await sendViaResend(user.email, subject, body);
    queueEmail({
      bookingId: booking.id,
      recipient: user.email,
      template: "booking_cancel",
      subject,
      body,
    });
  }
}

export async function processDueReminders() {
  const store = getStore();
  const now = Date.now();
  const sent: string[] = [];

  for (const booking of store.bookings) {
    if (booking.status !== "scheduled") continue;
    const start = Date.parse(booking.startsAt);
    const student = findUserById(booking.studentId);
    const teacher = findUserById(booking.teacherId);
    if (!student || !teacher) continue;

    const windows: {
      key: "reminder24hSentAt" | "reminder1hSentAt";
      ms: number;
      label: string;
    }[] = [
      { key: "reminder24hSentAt", ms: 24 * 60 * 60 * 1000, label: "24 hours" },
      { key: "reminder1hSentAt", ms: 60 * 60 * 1000, label: "1 hour" },
    ];

    for (const w of windows) {
      if (booking[w.key]) continue;
      const dueAt = start - w.ms;
      // send when within 15 minutes after the reminder time
      if (now >= dueAt && now < start) {
        const when = new Date(booking.startsAt).toLocaleString();
        const subject = `Reminder (${w.label}): ${booking.subject} class`;
        for (const user of [student, teacher]) {
          const body = `Hi ${user.displayName},\n\nYour ${booking.subject} class starts in about ${w.label} (${when}).\n\n— Kids Learn`;
          await sendViaResend(user.email, subject, body);
          queueEmail({
            bookingId: booking.id,
            recipient: user.email,
            template: `reminder_${w.label.replace(" ", "")}`,
            subject,
            body,
          });
        }
        for (const link of store.parentLinks.filter((l) => l.studentId === student.id)) {
          const parent = findUserById(link.parentId);
          if (!parent) continue;
          const body = `Hi ${parent.displayName},\n\n${student.displayName}'s ${booking.subject} class is in about ${w.label} (${when}).\n\n— Kids Learn`;
          await sendViaResend(parent.email, subject, body);
          queueEmail({
            bookingId: booking.id,
            recipient: parent.email,
            template: `reminder_parent_${w.label}`,
            subject,
            body,
          });
        }
        booking[w.key] = new Date().toISOString();
        sent.push(`${booking.id}:${w.key}`);
      }
    }
  }
  return sent;
}

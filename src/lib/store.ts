import { randomUUID } from "crypto";
import { QUESTION_BANK, checkAnswer, questionsFor } from "./questions";
import type { Subject, YearGroup } from "./subjects";
import type {
  AvailabilitySlot,
  Booking,
  EmailOutbox,
  Homework,
  LessonPlan,
  LiveClass,
  ParentLink,
  PracticeSession,
  Profile,
  Review,
  SessionAttendance,
  Stroke,
  Subscription,
  TeacherProfile,
  Attempt,
  ClassParticipant,
  RtcSignal,
  AdminMessage,
  TeacherReport,
} from "./types";

type Store = {
  profiles: Profile[];
  teacherProfiles: TeacherProfile[];
  parentLinks: ParentLink[];
  lessonPlans: LessonPlan[];
  slots: AvailabilitySlot[];
  bookings: Booking[];
  attendance: SessionAttendance[];
  liveClasses: LiveClass[];
  practiceSessions: PracticeSession[];
  attempts: Attempt[];
  homework: Homework[];
  reviews: Review[];
  subscriptions: Subscription[];
  emailOutbox: EmailOutbox[];
  adminMessages: AdminMessage[];
  teacherReports: TeacherReport[];
};

const globalForStore = globalThis as unknown as { __kidsLearnStore?: Store };

function emptyStore(): Store {
  return {
    profiles: [],
    teacherProfiles: [],
    parentLinks: [],
    lessonPlans: [],
    slots: [],
    bookings: [],
    attendance: [],
    liveClasses: [],
    practiceSessions: [],
    attempts: [],
    homework: [],
    reviews: [],
    subscriptions: [],
    emailOutbox: [],
    adminMessages: [],
    teacherReports: [],
  };
}

function seed(store: Store) {
  if (store.profiles.length > 0) return;

  const adminId = randomUUID();
  const opsAdminId = randomUUID();
  const teacherId = randomUUID();
  const studentId = randomUUID();
  const parentId = randomUUID();
  const now = new Date();

  store.profiles.push(
    {
      id: adminId,
      email: "admin@kidslearn.local",
      password: "admin123",
      role: "super_admin",
      displayName: "Super Admin",
      createdAt: now.toISOString(),
    },
    {
      id: opsAdminId,
      email: "ops@kidslearn.local",
      password: "ops123",
      role: "admin",
      displayName: "Ops Admin",
      createdAt: now.toISOString(),
    },
    {
      id: teacherId,
      email: "teacher@kidslearn.local",
      password: "teacher123",
      role: "teacher",
      displayName: "Ada Okafor",
      createdAt: now.toISOString(),
    },
    {
      id: studentId,
      email: "student@kidslearn.local",
      password: "student123",
      role: "student",
      displayName: "Tolu",
      age: 9,
      yearGroup: 5,
      inviteCode: "TOLU9X",
      createdAt: now.toISOString(),
    },
    {
      id: parentId,
      email: "parent@kidslearn.local",
      password: "parent123",
      role: "parent",
      displayName: "Mrs. Ade",
      createdAt: now.toISOString(),
    },
  );

  store.teacherProfiles.push({
    userId: teacherId,
    bio: "Warm, patient tutor for Mathematics and Nigerian languages.",
    subjects: ["mathematics", "english", "yoruba", "igbo"],
    showcase: [
      { title: "Mental math warm-ups", description: "Fast number games for ages 7–10." },
      { title: "Phonics & reading", description: "Story-led English practice." },
    ],
    ratingAvg: 5,
    ratingCount: 1,
  });

  store.parentLinks.push({ parentId, studentId });

  store.lessonPlans.push({
    id: randomUUID(),
    teacherId,
    title: "Times tables adventure",
    subject: "mathematics",
    yearGroup: 5,
    objectives: "Multiply numbers up to 10 with confidence.",
    outline: "1. Warm-up\n2. Board examples\n3. Practice round\n4. Exit ticket",
    materials: "Whiteboard, counters",
    status: "approved",
    reviewedBy: adminId,
    reviewedAt: now.toISOString(),
    createdAt: now.toISOString(),
  });

  const start = new Date(now.getTime() + 2 * 60 * 60 * 1000);
  start.setMinutes(0, 0, 0);
  const end = new Date(start.getTime() + 45 * 60 * 1000);
  const slotId = randomUUID();
  store.slots.push({
    id: slotId,
    teacherId,
    startsAt: start.toISOString(),
    endsAt: end.toISOString(),
    subject: "mathematics",
    booked: false,
  });

  const later = new Date(now.getTime() + 26 * 60 * 60 * 1000);
  later.setMinutes(0, 0, 0);
  store.slots.push({
    id: randomUUID(),
    teacherId,
    startsAt: later.toISOString(),
    endsAt: new Date(later.getTime() + 45 * 60 * 1000).toISOString(),
    subject: "english",
    booked: false,
  });

  store.subscriptions.push({
    id: randomUUID(),
    studentId,
    plan: "monthly",
    method: "card",
    status: "active",
    credits: 20,
    startsAt: now.toISOString(),
    endsAt: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  });

  store.reviews.push({
    id: randomUUID(),
    teacherId,
    reviewerId: parentId,
    reviewerRole: "parent",
    rating: 5,
    body: "Ada is wonderful — Tolu loves the math games!",
    createdAt: now.toISOString(),
  });
}

export function getStore(): Store {
  if (!globalForStore.__kidsLearnStore) {
    globalForStore.__kidsLearnStore = emptyStore();
    seed(globalForStore.__kidsLearnStore);
  }
  return globalForStore.__kidsLearnStore;
}

export function publicProfile(p: Profile) {
  const { password: _, ...rest } = p;
  return rest;
}

export function findUserByEmail(email: string) {
  return getStore().profiles.find((p) => p.email.toLowerCase() === email.toLowerCase());
}

export function findUserById(id: string) {
  return getStore().profiles.find((p) => p.id === id);
}

export function createUser(input: {
  email: string;
  password: string;
  role: Profile["role"];
  displayName: string;
  age?: number;
  yearGroup?: YearGroup;
}) {
  const store = getStore();
  if (findUserByEmail(input.email)) throw new Error("Email already registered");
  if (input.role === "teacher" || input.role === "super_admin" || input.role === "admin") {
    throw new Error("Teachers and admins must be created by a super admin");
  }
  const profile: Profile = {
    id: randomUUID(),
    email: input.email.toLowerCase(),
    password: input.password,
    role: input.role,
    displayName: input.displayName,
    age: input.age,
    yearGroup: input.yearGroup,
    inviteCode:
      input.role === "student"
        ? Math.random().toString(36).slice(2, 8).toUpperCase()
        : undefined,
    createdAt: new Date().toISOString(),
  };
  store.profiles.push(profile);
  return profile;
}

export function createTeacherAccount(input: {
  email: string;
  password: string;
  displayName: string;
  bio?: string;
  subjects: Subject[];
}) {
  const store = getStore();
  if (findUserByEmail(input.email)) throw new Error("Email already registered");
  const profile: Profile = {
    id: randomUUID(),
    email: input.email.toLowerCase(),
    password: input.password,
    role: "teacher",
    displayName: input.displayName,
    createdAt: new Date().toISOString(),
  };
  store.profiles.push(profile);
  store.teacherProfiles.push({
    userId: profile.id,
    bio: input.bio ?? "",
    subjects: input.subjects,
    showcase: [],
    ratingAvg: 0,
    ratingCount: 0,
  });
  return profile;
}

export function linkParentToStudent(parentId: string, inviteCode: string) {
  const store = getStore();
  const student = store.profiles.find(
    (p) => p.role === "student" && p.inviteCode?.toUpperCase() === inviteCode.toUpperCase(),
  );
  if (!student) throw new Error("Invalid invite code");
  if (!store.parentLinks.some((l) => l.parentId === parentId && l.studentId === student.id)) {
    store.parentLinks.push({ parentId, studentId: student.id });
  }
  return student;
}

export function getTeacherProfile(userId: string) {
  return getStore().teacherProfiles.find((t) => t.userId === userId);
}

export function listTeachers() {
  return getStore()
    .profiles.filter((p) => p.role === "teacher")
    .map((p) => ({
      ...publicProfile(p),
      teacher: getTeacherProfile(p.id),
    }));
}

function classCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export function createLiveClass(input: {
  teacherId: string;
  subject: Subject;
  lessonPlanId?: string;
  bookingId?: string;
  studentIds?: string[];
}) {
  const store = getStore();
  if (input.lessonPlanId) {
    const plan = store.lessonPlans.find((p) => p.id === input.lessonPlanId);
    if (!plan || plan.status !== "approved") {
      throw new Error("Lesson plan must be approved before use");
    }
  }
  const live: LiveClass = {
    id: randomUUID(),
    code: classCode(),
    teacherId: input.teacherId,
    studentIds: input.studentIds ?? [],
    subject: input.subject,
    lessonPlanId: input.lessonPlanId,
    bookingId: input.bookingId,
    status: "lobby",
    messages: [],
    strokes: [],
    participants: [],
    signals: [],
    createdAt: new Date().toISOString(),
  };
  store.liveClasses.push(live);
  if (input.bookingId) {
    const booking = store.bookings.find((b) => b.id === input.bookingId);
    if (booking) booking.classCode = live.code;
  }
  return live;
}

export function getLiveClass(code: string) {
  const live = getStore().liveClasses.find(
    (c) => c.code.toUpperCase() === code.toUpperCase(),
  );
  if (live) {
    if (!live.participants) live.participants = [];
    if (!live.signals) live.signals = [];
  }
  return live;
}

export function joinLiveClass(code: string, studentId: string) {
  const live = getLiveClass(code);
  if (!live) throw new Error("Class not found");
  if (!live.studentIds.includes(studentId)) live.studentIds.push(studentId);
  if (live.status === "lobby") live.status = "live";
  return live;
}

export function addStroke(code: string, stroke: Omit<Stroke, "id">) {
  const live = getLiveClass(code);
  if (!live) throw new Error("Class not found");
  const full = { ...stroke, id: randomUUID() };
  live.strokes.push(full);
  return full;
}

export function clearStrokes(code: string) {
  const live = getLiveClass(code);
  if (!live) throw new Error("Class not found");
  live.strokes = [];
  return live;
}

export function addClassMessage(code: string, from: string, text: string) {
  const live = getLiveClass(code);
  if (!live) throw new Error("Class not found");
  const msg = { id: randomUUID(), from, text, at: new Date().toISOString() };
  live.messages.push(msg);
  return msg;
}

export function endLiveClass(code: string) {
  const store = getStore();
  const live = getLiveClass(code);
  if (!live) throw new Error("Class not found");
  live.status = "ended";
  live.participants = [];
  live.signals = [];
  for (const row of store.attendance) {
    if (row.liveClassId === live.id && !row.clockOutAt) {
      clockOut(row.id);
    }
  }
  if (live.bookingId) {
    const booking = store.bookings.find((b) => b.id === live.bookingId);
    if (booking) booking.status = "completed";
  }
  return live;
}

export function upsertClassPresence(
  code: string,
  participant: Omit<ClassParticipant, "lastSeen">,
) {
  const live = getLiveClass(code);
  if (!live) throw new Error("Class not found");
  if (live.status === "ended") throw new Error("Class has ended");
  const existing = live.participants.find((p) => p.userId === participant.userId);
  const row: ClassParticipant = {
    ...participant,
    lastSeen: new Date().toISOString(),
  };
  if (existing) Object.assign(existing, row);
  else live.participants.push(row);
  // drop stale participants (>20s)
  const cutoff = Date.now() - 20_000;
  live.participants = live.participants.filter((p) => Date.parse(p.lastSeen) >= cutoff);
  if (live.status === "lobby") live.status = "live";
  return live.participants;
}

export function leaveClassPresence(code: string, userId: string) {
  const live = getLiveClass(code);
  if (!live) return;
  live.participants = live.participants.filter((p) => p.userId !== userId);
  live.signals = live.signals.filter((s) => s.from !== userId && s.to !== userId);
}

export function pushRtcSignal(
  code: string,
  signal: Omit<RtcSignal, "id" | "createdAt" | "consumed">,
) {
  const live = getLiveClass(code);
  if (!live) throw new Error("Class not found");
  const row: RtcSignal = {
    ...signal,
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    consumed: false,
  };
  live.signals.push(row);
  // keep queue bounded
  if (live.signals.length > 200) {
    live.signals = live.signals.slice(-100);
  }
  return row;
}

export function pullRtcSignals(code: string, userId: string) {
  const live = getLiveClass(code);
  if (!live) throw new Error("Class not found");
  // Do not mark consumed here — client acks after applying (avoids lost early ICE/SDP)
  const cutoff = Date.now() - 60_000;
  live.signals = live.signals.filter((s) => Date.parse(s.createdAt) >= cutoff);
  return live.signals.filter((s) => s.to === userId && !s.consumed);
}

export function ackRtcSignals(code: string, userId: string, ids: string[]) {
  const live = getLiveClass(code);
  if (!live) return;
  const idSet = new Set(ids);
  for (const s of live.signals) {
    if (s.to === userId && idSet.has(s.id)) s.consumed = true;
  }
  live.signals = live.signals.filter((s) => !s.consumed);
}

export function clockIn(input: {
  teacherId: string;
  studentId: string;
  bookingId?: string;
  liveClassId?: string;
}) {
  const store = getStore();
  const open = store.attendance.find(
    (a) => a.teacherId === input.teacherId && !a.clockOutAt,
  );
  if (open) throw new Error("Already clocked in — clock out first");
  const row: SessionAttendance = {
    id: randomUUID(),
    teacherId: input.teacherId,
    studentId: input.studentId,
    bookingId: input.bookingId,
    liveClassId: input.liveClassId,
    clockInAt: new Date().toISOString(),
  };
  store.attendance.push(row);
  return row;
}

export function clockOut(attendanceId: string) {
  const store = getStore();
  const row = store.attendance.find((a) => a.id === attendanceId);
  if (!row) throw new Error("Attendance not found");
  if (row.clockOutAt) return row;
  row.clockOutAt = new Date().toISOString();
  row.durationSeconds = Math.max(
    0,
    Math.round((Date.parse(row.clockOutAt) - Date.parse(row.clockInAt)) / 1000),
  );
  return row;
}

export function createLessonPlan(input: Omit<LessonPlan, "id" | "status" | "createdAt">) {
  const plan: LessonPlan = {
    ...input,
    id: randomUUID(),
    status: "draft",
    createdAt: new Date().toISOString(),
  };
  getStore().lessonPlans.push(plan);
  return plan;
}

export function submitLessonPlan(id: string, teacherId: string) {
  const plan = getStore().lessonPlans.find((p) => p.id === id && p.teacherId === teacherId);
  if (!plan) throw new Error("Plan not found");
  plan.status = "pending_review";
  plan.adminNote = undefined;
  return plan;
}

export function reviewLessonPlan(
  id: string,
  adminId: string,
  decision: "approved" | "rejected",
  note?: string,
) {
  const plan = getStore().lessonPlans.find((p) => p.id === id);
  if (!plan) throw new Error("Plan not found");
  if (plan.status !== "pending_review") throw new Error("Plan is not pending review");
  plan.status = decision;
  plan.adminNote = note;
  plan.reviewedBy = adminId;
  plan.reviewedAt = new Date().toISOString();
  return plan;
}

export function addAvailability(input: Omit<AvailabilitySlot, "id" | "booked">) {
  const slot: AvailabilitySlot = { ...input, id: randomUUID(), booked: false };
  getStore().slots.push(slot);
  return slot;
}

export function bookSlot(slotId: string, studentId: string) {
  const store = getStore();
  const slot = store.slots.find((s) => s.id === slotId);
  if (!slot || slot.booked) throw new Error("Slot unavailable");
  const sub = store.subscriptions.find((s) => s.studentId === studentId && s.status === "active");
  if (!sub || (sub.plan === "payg" && sub.credits <= 0)) {
    throw new Error("Active subscription or credits required");
  }
  if (sub.plan === "payg") sub.credits -= 1;
  slot.booked = true;
  const booking: Booking = {
    id: randomUUID(),
    slotId,
    teacherId: slot.teacherId,
    studentId,
    subject: slot.subject,
    startsAt: slot.startsAt,
    endsAt: slot.endsAt,
    status: "scheduled",
    createdAt: new Date().toISOString(),
  };
  store.bookings.push(booking);
  return booking;
}

export function cancelBooking(bookingId: string) {
  const store = getStore();
  const booking = store.bookings.find((b) => b.id === bookingId);
  if (!booking) throw new Error("Booking not found");
  booking.status = "cancelled";
  booking.reminder24hSentAt = undefined;
  booking.reminder1hSentAt = undefined;
  const slot = store.slots.find((s) => s.id === booking.slotId);
  if (slot) slot.booked = false;
  return booking;
}

export function queueEmail(input: Omit<EmailOutbox, "id" | "sentAt" | "status">) {
  const row: EmailOutbox = {
    ...input,
    id: randomUUID(),
    status: "demo",
    sentAt: new Date().toISOString(),
  };
  getStore().emailOutbox.push(row);
  return row;
}

export function upsertSubscription(input: {
  studentId: string;
  plan: Subscription["plan"];
  method: Subscription["method"];
  credits?: number;
}) {
  const store = getStore();
  const existing = store.subscriptions.find(
    (s) => s.studentId === input.studentId && s.status === "active",
  );
  if (existing) existing.status = "cancelled";

  const days = { payg: 0, weekly: 7, monthly: 30, yearly: 365 }[input.plan];
  const startsAt = new Date();
  const endsAt =
    input.plan === "payg"
      ? undefined
      : new Date(startsAt.getTime() + days * 24 * 60 * 60 * 1000).toISOString();

  const credits =
    input.credits ??
    ({ payg: 5, weekly: 10, monthly: 40, yearly: 500 }[input.plan] as number);

  const sub: Subscription = {
    id: randomUUID(),
    studentId: input.studentId,
    plan: input.plan,
    method: input.method,
    status: "active",
    credits,
    startsAt: startsAt.toISOString(),
    endsAt,
  };
  store.subscriptions.push(sub);
  return sub;
}

export function createReview(input: Omit<Review, "id" | "createdAt">) {
  const store = getStore();
  const existing = store.reviews.find(
    (r) => r.teacherId === input.teacherId && r.reviewerId === input.reviewerId,
  );
  if (existing) {
    existing.rating = input.rating;
    existing.body = input.body;
    recomputeTeacherRating(input.teacherId);
    return existing;
  }
  const review: Review = { ...input, id: randomUUID(), createdAt: new Date().toISOString() };
  store.reviews.push(review);
  recomputeTeacherRating(input.teacherId);
  return review;
}

function recomputeTeacherRating(teacherId: string) {
  const store = getStore();
  const reviews = store.reviews.filter((r) => r.teacherId === teacherId);
  const tp = store.teacherProfiles.find((t) => t.userId === teacherId);
  if (!tp) return;
  tp.ratingCount = reviews.length;
  tp.ratingAvg =
    reviews.length === 0
      ? 0
      : Math.round(
          (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10,
        ) / 10;
}

export function assignHomework(input: Omit<Homework, "id" | "status" | "createdAt">) {
  const hw: Homework = {
    ...input,
    id: randomUUID(),
    status: "assigned",
    createdAt: new Date().toISOString(),
  };
  getStore().homework.push(hw);
  return hw;
}

export function submitHomework(id: string, studentId: string, submissionText: string) {
  const hw = getStore().homework.find((h) => h.id === id && h.studentId === studentId);
  if (!hw) throw new Error("Homework not found");
  hw.submissionText = submissionText;
  hw.status = "submitted";
  return hw;
}

export function gradeHomework(id: string, teacherId: string, score: number, feedback: string) {
  const hw = getStore().homework.find((h) => h.id === id && h.teacherId === teacherId);
  if (!hw) throw new Error("Homework not found");
  hw.score = score;
  hw.feedback = feedback;
  hw.status = "graded";
  return hw;
}

export function startPractice(studentId: string, subject: Subject, yearGroup: YearGroup) {
  const list = questionsFor(subject, yearGroup, false, 25);
  if (list.length === 0) throw new Error("No questions for this subject/year");
  const session: PracticeSession = {
    id: randomUUID(),
    studentId,
    subject,
    yearGroup,
    questionIds: list.map((q) => q.id),
    currentIndex: 0,
    messages: [
      {
        role: "bot",
        text: `Hi! Year ${yearGroup} ${subject} practice (British National Curriculum). Type or draw your answer — I'll explain each one.`,
      },
      { role: "bot", text: list[0].prompt },
    ],
    strokes: [],
    createdAt: new Date().toISOString(),
  };
  getStore().practiceSessions.push(session);
  return session;
}

export function answerPractice(sessionId: string, answerText: string) {
  const store = getStore();
  const session = store.practiceSessions.find((s) => s.id === sessionId);
  if (!session) throw new Error("Session not found");
  const qid = session.questionIds[session.currentIndex];
  const question = QUESTION_BANK.find((q) => q.id === qid);
  if (!question) throw new Error("Question missing");

  const correct = checkAnswer(question, answerText);
  store.attempts.push({
    id: randomUUID(),
    studentId: session.studentId,
    questionId: question.id,
    answerText,
    correct,
    scoredBy: "bot",
    at: new Date().toISOString(),
  });
  session.messages.push({ role: "student", text: answerText });
  session.messages.push({
    role: "bot",
    text: correct
      ? `Great job! That's correct.\n\nExplanation: ${question.explanation}`
      : `Not quite — the answer is ${question.answer}.\n\nExplanation: ${question.explanation}`,
  });

  if (session.currentIndex < session.questionIds.length - 1) {
    session.currentIndex += 1;
    const next = QUESTION_BANK.find((q) => q.id === session.questionIds[session.currentIndex])!;
    session.messages.push({ role: "bot", text: next.prompt });
  } else {
    session.messages.push({
      role: "bot",
      text: "Session complete — wonderful work today! Review the explanations above anytime.",
    });
  }
  return session;
}

export function studentChildren(parentId: string) {
  const store = getStore();
  const ids = store.parentLinks.filter((l) => l.parentId === parentId).map((l) => l.studentId);
  return store.profiles.filter((p) => ids.includes(p.id)).map(publicProfile);
}

export function progressForStudent(studentId: string) {
  const store = getStore();
  const attempts = store.attempts.filter((a) => a.studentId === studentId);
  const correct = attempts.filter((a) => a.correct).length;
  return {
    attempts: attempts.length,
    correct,
    accuracy: attempts.length ? Math.round((correct / attempts.length) * 100) : 0,
    homework: store.homework.filter((h) => h.studentId === studentId),
    bookings: store.bookings.filter((b) => b.studentId === studentId),
    attendance: store.attendance.filter((a) => a.studentId === studentId),
    recentAttempts: attempts.slice(-20).reverse(),
  };
}

export function createAdminAccount(input: {
  email: string;
  password: string;
  displayName: string;
}) {
  const store = getStore();
  if (findUserByEmail(input.email)) throw new Error("Email already registered");
  const profile: Profile = {
    id: randomUUID(),
    email: input.email.toLowerCase(),
    password: input.password,
    role: "admin",
    displayName: input.displayName,
    createdAt: new Date().toISOString(),
  };
  store.profiles.push(profile);
  return profile;
}

export function resetUserPassword(userId: string, newPassword: string) {
  const user = findUserById(userId);
  if (!user) throw new Error("User not found");
  if (!newPassword || newPassword.length < 6) throw new Error("Password must be at least 6 characters");
  user.password = newPassword;
  return publicProfile(user);
}

export function sendAdminMessage(input: {
  fromId: string;
  toRole: "admin" | "super_admin";
  subject: string;
  body: string;
}) {
  const msg: AdminMessage = {
    id: randomUUID(),
    fromId: input.fromId,
    toRole: input.toRole,
    subject: input.subject,
    body: input.body,
    createdAt: new Date().toISOString(),
    read: false,
  };
  getStore().adminMessages.push(msg);
  return msg;
}

export function listAdminMessages() {
  return getStore()
    .adminMessages.slice()
    .reverse()
    .map((m) => ({
      ...m,
      fromName: findUserById(m.fromId)?.displayName,
      fromEmail: findUserById(m.fromId)?.email,
      fromRole: findUserById(m.fromId)?.role,
    }));
}

export function reportTeacher(input: {
  teacherId: string;
  reporterId: string;
  reason: string;
  details: string;
}) {
  const teacher = findUserById(input.teacherId);
  if (!teacher || teacher.role !== "teacher") throw new Error("Teacher not found");
  const report: TeacherReport = {
    id: randomUUID(),
    teacherId: input.teacherId,
    reporterId: input.reporterId,
    reason: input.reason,
    details: input.details,
    status: "open",
    createdAt: new Date().toISOString(),
  };
  getStore().teacherReports.push(report);
  return report;
}

export function listTeacherReports() {
  return getStore()
    .teacherReports.slice()
    .reverse()
    .map((r) => ({
      ...r,
      teacherName: findUserById(r.teacherId)?.displayName,
      reporterName: findUserById(r.reporterId)?.displayName,
    }));
}

export function listLiveSessions() {
  return getStore()
    .liveClasses.filter((c) => c.status === "lobby" || c.status === "live")
    .map((c) => ({
      ...c,
      teacherName: findUserById(c.teacherId)?.displayName,
      participantCount: c.participants?.length ?? 0,
    }));
}

export function listAllProfiles() {
  return getStore().profiles.map(publicProfile);
}


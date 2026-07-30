import type { Subject, YearGroup } from "./subjects";

export type Role = "student" | "teacher" | "parent" | "admin" | "super_admin";

export type PlanKind = "payg" | "weekly" | "monthly" | "yearly";
export type PaymentMethod = "card" | "paypal" | "bitcoin";
export type LessonPlanStatus = "draft" | "pending_review" | "approved" | "rejected";
export type BookingStatus = "scheduled" | "cancelled" | "completed";
export type HomeworkStatus = "assigned" | "submitted" | "graded";

export type Profile = {
  id: string;
  email: string;
  password: string;
  role: Role;
  displayName: string;
  age?: number;
  yearGroup?: YearGroup;
  avatarUrl?: string;
  inviteCode?: string;
  createdAt: string;
};

export type TeacherProfile = {
  userId: string;
  bio: string;
  subjects: Subject[];
  showcase: { title: string; description: string }[];
  ratingAvg: number;
  ratingCount: number;
};

export type ParentLink = {
  parentId: string;
  studentId: string;
};

export type LessonPlan = {
  id: string;
  teacherId: string;
  title: string;
  subject: Subject;
  yearGroup: YearGroup;
  objectives: string;
  outline: string;
  materials: string;
  status: LessonPlanStatus;
  adminNote?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
};

export type AvailabilitySlot = {
  id: string;
  teacherId: string;
  startsAt: string;
  endsAt: string;
  subject: Subject;
  booked: boolean;
};

export type Booking = {
  id: string;
  slotId: string;
  teacherId: string;
  studentId: string;
  subject: Subject;
  startsAt: string;
  endsAt: string;
  status: BookingStatus;
  classCode?: string;
  reminderConfirmSentAt?: string;
  reminder24hSentAt?: string;
  reminder1hSentAt?: string;
  createdAt: string;
};

export type SessionAttendance = {
  id: string;
  teacherId: string;
  studentId: string;
  bookingId?: string;
  liveClassId?: string;
  clockInAt: string;
  clockOutAt?: string;
  durationSeconds?: number;
};

export type ClassParticipant = {
  userId: string;
  displayName: string;
  role: "teacher" | "student" | "monitor";
  lastSeen: string;
  micEnabled: boolean;
  camEnabled: boolean;
};

export type RtcSignal = {
  id: string;
  from: string;
  to: string;
  type: "offer" | "answer" | "ice";
  payload: unknown;
  createdAt: string;
  consumed: boolean;
};

export type LiveClass = {
  id: string;
  code: string;
  teacherId: string;
  studentIds: string[];
  subject: Subject;
  lessonPlanId?: string;
  bookingId?: string;
  status: "lobby" | "live" | "ended";
  messages: { id: string; from: string; text: string; at: string }[];
  strokes: Stroke[];
  question?: string;
  participants: ClassParticipant[];
  signals: RtcSignal[];
  createdAt: string;
};

export type Stroke = {
  id: string;
  points: { x: number; y: number }[];
  color: string;
  width: number;
  userId: string;
};

export type Question = {
  id: string;
  subject: Subject;
  yearGroup: YearGroup;
  prompt: string;
  answer: string;
  explanation: string;
  choices?: string[];
  isPastQuestion?: boolean;
  topic?: string;
};

export type PracticeSession = {
  id: string;
  studentId: string;
  subject: Subject;
  yearGroup: YearGroup;
  questionIds: string[];
  currentIndex: number;
  messages: { role: "bot" | "student"; text: string }[];
  strokes: Stroke[];
  createdAt: string;
};

export type Attempt = {
  id: string;
  studentId: string;
  questionId: string;
  answerText: string;
  correct: boolean;
  scoredBy: "bot" | "teacher";
  at: string;
};

export type Homework = {
  id: string;
  teacherId: string;
  studentId: string;
  subject: Subject;
  title: string;
  instructions: string;
  dueAt: string;
  status: HomeworkStatus;
  submissionText?: string;
  score?: number;
  feedback?: string;
  lessonPlanId?: string;
  createdAt: string;
};

export type Review = {
  id: string;
  teacherId: string;
  reviewerId: string;
  reviewerRole: "student" | "parent";
  rating: number;
  body: string;
  createdAt: string;
};

export type Subscription = {
  id: string;
  studentId: string;
  plan: PlanKind;
  method: PaymentMethod;
  status: "active" | "cancelled" | "pending";
  credits: number;
  startsAt: string;
  endsAt?: string;
};

export type EmailOutbox = {
  id: string;
  bookingId: string;
  recipient: string;
  template: string;
  subject: string;
  body: string;
  status: "queued" | "sent" | "demo";
  sentAt: string;
};

export type AdminMessage = {
  id: string;
  fromId: string;
  toRole: "admin" | "super_admin";
  subject: string;
  body: string;
  createdAt: string;
  read: boolean;
};

export type TeacherReport = {
  id: string;
  teacherId: string;
  reporterId: string;
  reason: string;
  details: string;
  status: "open" | "reviewed" | "dismissed";
  createdAt: string;
};

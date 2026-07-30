import Link from "next/link";
import { SUBJECT_LABELS, SUBJECTS } from "@/lib/subjects";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
        <span className="font-display text-2xl font-semibold">Kids Learn</span>
        <div className="flex gap-3">
          <Link href="/login" className="btn btn-secondary !py-2">
            Log in
          </Link>
          <Link href="/signup" className="btn btn-primary !py-2">
            Get started
          </Link>
        </div>
      </header>

      <section className="relative mx-auto grid min-h-[78vh] max-w-6xl items-center gap-10 px-4 pb-16 pt-6 md:grid-cols-[1.1fr_0.9fr]">
        <div className="animate-rise">
          <p className="pill mb-4">Ages 4–15 · Live + AI tutoring</p>
          <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-tight md:text-6xl">
            Kids Learn
          </h1>
          <p className="mt-5 max-w-md text-lg text-[var(--ink-soft)]">
            British National Curriculum Years 4–9 — AI practice with explanations, live video
            classes, wipeable whiteboard, and screen share.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup" className="btn btn-primary">
              Start learning
            </Link>
            <Link href="/login" className="btn btn-sun">
              I have an account
            </Link>
          </div>
        </div>

        <div className="animate-pop relative overflow-hidden rounded-[2rem] border border-[var(--line)] shadow-[var(--shadow)]">
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(145deg, #1f7a5a 0%, #2f9e74 42%, #f0b429 100%)",
            }}
          />
          <div className="relative flex min-h-[360px] flex-col justify-end p-8 text-white">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-white/80">
              Shared lesson board
            </p>
            <p className="font-display mt-2 text-3xl font-semibold">
              “2 × 4 equals…?”
            </p>
            <p className="mt-2 max-w-sm text-white/90">
              Teachers ask. Children write, draw, or type right on the screen.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20">
        <h2 className="font-display mb-4 text-2xl font-semibold">Subjects we teach</h2>
        <div className="flex flex-wrap gap-2">
          {SUBJECTS.map((s) => (
            <span key={s} className="surface rounded-full px-4 py-2 text-sm font-semibold">
              {SUBJECT_LABELS[s]}
            </span>
          ))}
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            {
              t: "AI practice bot",
              d: "Zoom-like shared board with a responsive tutor for solo practice.",
            },
            {
              t: "Live teachers",
              d: "Book calendar slots, get email reminders, clock-in session records.",
            },
            {
              t: "Parents & admin",
              d: "Progress views, reviews, subscriptions, and approved lesson plans.",
            },
          ].map((card) => (
            <div key={card.t} className="surface rounded-3xl p-6">
              <h3 className="font-display text-xl font-semibold">{card.t}</h3>
              <p className="mt-2 text-[var(--ink-soft)]">{card.d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

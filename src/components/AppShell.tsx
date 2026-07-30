"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import type { Role } from "@/lib/types";

export const NAV: Record<Role, { href: string; label: string }[]> = {
  student: [
    { href: "/student", label: "Home" },
    { href: "/student?join=1", label: "Join class" },
    { href: "/student/practice", label: "AI Practice" },
    { href: "/student/curriculum", label: "Curriculum" },
    { href: "/student/library", label: "My Library" },
    { href: "/student/calendar", label: "Book class" },
    { href: "/student/homework", label: "Homework" },
    { href: "/student/billing", label: "Subscribe" },
  ],
  teacher: [
    { href: "/teacher", label: "Home" },
    { href: "/teacher/clock-in", label: "Clock-in" },
    { href: "/teacher/availability", label: "Availability" },
    { href: "/teacher/lesson-plans", label: "Lesson plans" },
    { href: "/teacher/homework", label: "Homework" },
    { href: "/teacher/talk-admin", label: "Talk to admin" },
    { href: "/teacher/profile", label: "Profile" },
  ],
  parent: [
    { href: "/parent", label: "Progress" },
    { href: "/parent/report", label: "Report teacher" },
    { href: "/parent/billing", label: "Billing" },
  ],
  admin: [
    { href: "/ops", label: "Overview" },
    { href: "/ops/lesson-plans", label: "Lesson plans" },
    { href: "/ops/messages", label: "Messages" },
  ],
  super_admin: [
    { href: "/admin", label: "Overview" },
    { href: "/admin/live", label: "Live sessions" },
    { href: "/admin/teachers", label: "Teachers" },
    { href: "/admin/admins", label: "Admins" },
    { href: "/admin/passwords", label: "Reset passwords" },
    { href: "/admin/lesson-plans", label: "Lesson plans" },
    { href: "/admin/reports", label: "Reports" },
    { href: "/admin/messages", label: "Messages" },
  ],
};

function isActive(pathname: string, href: string) {
  const pathOnly = href.split("?")[0];
  if (
    pathOnly === "/student" ||
    pathOnly === "/teacher" ||
    pathOnly === "/parent" ||
    pathOnly === "/admin" ||
    pathOnly === "/ops"
  ) {
    // Exact home match only for bare role homes (not query tabs like /student?join=1)
    if (href.includes("?")) {
      return false;
    }
    return pathname === pathOnly;
  }
  return pathname === pathOnly || pathname.startsWith(`${pathOnly}/`);
}

export function RoleNav({
  role,
  variant = "both",
}: {
  role: Role;
  variant?: "desktop" | "mobile" | "both";
}) {
  const pathname = usePathname();
  const links = NAV[role] ?? [];

  const desktop = (
    <nav className="flex flex-wrap items-center gap-1">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${
            isActive(pathname, l.href)
              ? "bg-[var(--leaf)] text-white"
              : "text-[var(--ink-soft)] hover:bg-white/70"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );

  const mobile = (
    <div className="flex gap-2 overflow-x-auto pb-1">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${
            isActive(pathname, l.href)
              ? "bg-[var(--leaf)] text-white"
              : "bg-white/70 text-[var(--ink-soft)]"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </div>
  );

  if (variant === "desktop") return desktop;
  if (variant === "mobile") return mobile;
  return (
    <>
      <div className="hidden md:block">{desktop}</div>
      <div className="md:hidden">{mobile}</div>
    </>
  );
}

/** Sticky nav for class / practice pages so tabs stay available everywhere. */
export function SessionTopNav({ role, backHref }: { role: Role; backHref?: string }) {
  const router = useRouter();
  const home = backHref ?? NAV[role]?.[0]?.href ?? "/";

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper)_92%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-2">
        <div className="flex items-center justify-between gap-3">
          <Link href={home} className="font-display text-lg font-semibold">
            Kids Learn
          </Link>
          <button
            type="button"
            className="btn btn-secondary !py-1.5 !text-xs shrink-0"
            onClick={logout}
          >
            Log out
          </button>
        </div>
        <RoleNav role={role} variant="mobile" />
      </div>
    </header>
  );
}

export function AppShell({
  role,
  title,
  children,
}: {
  role: Role;
  title: string;
  children: React.ReactNode;
}) {
  const router = useRouter();

  async function logout() {
    await api("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper)_88%,transparent)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link href="/" className="font-display text-xl font-semibold tracking-tight">
            Kids Learn
          </Link>
          <div className="hidden md:block">
            <RoleNav role={role} variant="desktop" />
          </div>
          <button type="button" className="btn btn-secondary !py-2 !text-sm" onClick={logout}>
            Log out
          </button>
        </div>
        <div className="px-4 pb-3 md:hidden">
          <RoleNav role={role} variant="mobile" />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <h1 className="font-display animate-rise mb-6 text-3xl font-semibold tracking-tight md:text-4xl">
          {title}
        </h1>
        {children}
      </main>
    </div>
  );
}

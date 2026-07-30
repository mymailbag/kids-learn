import { cookies } from "next/headers";
import { findUserById, publicProfile } from "./store";
import type { Profile, Role } from "./types";

export const SESSION_COOKIE = "kids_learn_session";

export async function setSession(userId: string) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<ReturnType<typeof publicProfile> | null> {
  const jar = await cookies();
  const id = jar.get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const user = findUserById(id);
  return user ? publicProfile(user) : null;
}

export async function requireUser(roles?: Role[]) {
  const user = await getSessionUser();
  if (!user) throw new Error("Unauthorized");
  if (roles && !roles.includes(user.role)) throw new Error("Forbidden");
  return user as Omit<Profile, "password">;
}

export function roleHome(role: Role) {
  switch (role) {
    case "student":
      return "/student";
    case "teacher":
      return "/teacher";
    case "parent":
      return "/parent";
    case "admin":
      return "/ops";
    case "super_admin":
      return "/admin";
  }
}

export function navRoleFor(role: Role): "student" | "teacher" | "parent" | "admin" | "super_admin" {
  return role;
}

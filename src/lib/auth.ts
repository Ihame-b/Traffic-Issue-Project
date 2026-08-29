import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { readSession } from "@/lib/crypto";
import { readStore } from "@/lib/db";
import type { Role, User } from "@/types";

export const SESSION_COOKIE = "mts_session";

export async function getSessionUser(): Promise<User | null> {
  const jar = await cookies();
  const userId = readSession(jar.get(SESSION_COOKIE)?.value);
  if (!userId) return null;
  const user = readStore().users.find((item) => item.id === userId);
  if (!user || user.status === "suspended") return null;
  return user;
}

export async function requireUser(roles?: Role[]) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (roles && !roles.includes(user.role)) redirect("/app/dashboard");
  return user;
}

export function homeFor(role: Role) {
  return role === "admin" || role === "moderator" ? "/admin" : "/app/dashboard";
}

import "server-only";

import { eq } from "drizzle-orm";

import { db } from "@/server/db";
import { profiles } from "@/server/db/schema";
import { ApiError } from "@/server/http/errors";
import { requireUser, type Session } from "./session";

/** Role is read from the DB, never from client-controlled metadata (security.md §3). */
export async function isAdmin(userId: string): Promise<boolean> {
  const row = await db.query.profiles.findFirst({ where: eq(profiles.id, userId), columns: { role: true } });
  return row?.role === "admin";
}

export async function requireAdmin(): Promise<Session> {
  const session = await requireUser();
  if (!(await isAdmin(session.user.id))) throw new ApiError("FORBIDDEN", 403);
  return session;
}

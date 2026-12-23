import "server-only";

import { cache } from "react";

import { ApiError } from "@/server/http/errors";
import { createSupabaseServerClient } from "./supabase";

export type Session = { user: { id: string; email: string } };

/**
 * Verified session (getUser() validates the JWT with Supabase), or null. Wrapped in React `cache`
 * so several parts of one page share a single check per request.
 */
export const getSession = cache(async (): Promise<Session | null> => {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user?.email) return null;
  return { user: { id: data.user.id, email: data.user.email } };
});

export async function requireUser(): Promise<Session> {
  const session = await getSession();
  if (!session) throw new ApiError("UNAUTHORIZED", 401);
  return session;
}

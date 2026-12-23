"use server";

import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "./supabase";

/** Signs the visitor out (clears the session cookie) and sends them to the homepage. */
export async function signOut(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/");
}

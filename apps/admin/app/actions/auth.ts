"use server";

import { redirect } from "next/navigation";
import type { AuthState } from "@lap/core";
import { destroySession, signIn } from "@lap/server";

function field(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

export async function adminSignIn(_previous: AuthState, form: FormData): Promise<AuthState> {
  const result = await signIn({ email: field(form, "email"), password: field(form, "password"), role: "ADMIN" });
  if (result.error) return { error: result.error };
  redirect("/admin");
}

export async function adminSignOut(): Promise<void> {
  await destroySession("ADMIN");
  redirect("/login");
}

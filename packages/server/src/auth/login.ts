import { db, verifyPassword } from "@lap/db";
import type { AuthState, Role } from "@lap/core";
import { createSession } from "./session";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Checks credentials for one dashboard. Returns the user id on success, so the
 * caller can create the session and redirect. An admin can't sign in to the
 * landlord app and the reverse.
 */
export async function authenticate(input: {
  email: string;
  password: string;
  role: Role;
}): Promise<{ ok: true; userId: string } | { ok: false; error: string }> {
  const email = input.email.trim().toLowerCase();
  if (!EMAIL.test(email) || input.password.length === 0) {
    return { ok: false, error: "Enter your email address and password." };
  }

  const user = await db.user.findUnique({ where: { email } });
  const valid = user ? await verifyPassword(input.password, user.passwordHash) : false;
  // Same message for unknown email and wrong password, so accounts are not revealed.
  if (!user || !valid) {
    return { ok: false, error: "Email or password is incorrect." };
  }

  if (user.role !== input.role) {
    return {
      ok: false,
      error:
        input.role === "ADMIN"
          ? "This is a landlord account. Sign in at the landlord dashboard instead."
          : "This is an admin account. Sign in at the admin dashboard instead.",
    };
  }
  if (user.accountStatus === "PENDING_APPROVAL") {
    return { ok: false, error: "Your landlord account is waiting for approval. We will email you when it is ready." };
  }
  if (user.accountStatus === "SUSPENDED") {
    return { ok: false, error: "This account has been suspended. Please contact LAP Estates for help." };
  }

  return { ok: true, userId: user.id };
}

export async function signIn(input: { email: string; password: string; role: Role }): Promise<AuthState & { userId?: string }> {
  const result = await authenticate(input);
  if (!result.ok) return { error: result.error };
  await createSession(result.userId, input.role);
  return { userId: result.userId };
}

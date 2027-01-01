import { db, hashPassword } from "@lap/db";
import type { AuthState } from "@lap/core";
import { notifyAdminOfLandlordSignup } from "../notifications";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9\s()-]{7,20}$/;

/**
 * Creates a landlord account that waits for admin approval. It doesn't sign the
 * user in, because they can't use the dashboard until approved.
 */
export async function registerLandlordAccount(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirm: string;
}): Promise<AuthState> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const phone = input.phone.trim();

  const fieldErrors: Record<string, string> = {};
  if (name.length < 2 || name.length > 120) fieldErrors.name = "Enter your full name.";
  if (!EMAIL.test(email) || email.length > 254) fieldErrors.email = "Enter a valid email address.";
  if (phone && !PHONE.test(phone)) fieldErrors.phone = "Enter a valid phone number, or leave it blank.";
  if (input.password.length < 10 || input.password.length > 200) fieldErrors.password = "Use at least 10 characters.";
  if (input.password !== input.confirm) fieldErrors.confirm = "The passwords do not match.";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return { fieldErrors: { email: "An account with this email already exists. Sign in instead." } };
  }

  await db.user.create({
    data: {
      name,
      email,
      phone: phone || null,
      role: "LANDLORD",
      accountStatus: "PENDING_APPROVAL",
      passwordHash: await hashPassword(input.password),
    },
  });

  await notifyAdminOfLandlordSignup(name, email);
  return { registered: true };
}

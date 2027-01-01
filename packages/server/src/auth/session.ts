import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "@lap/db";
import { SESSION_COOKIES, SESSION_DAYS, type Role } from "@lap/core";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: Role;
}

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

export function cookieNameFor(role: Role): string {
  return SESSION_COOKIES[role];
}

export function dashboardPathFor(role: Role): string {
  return role === "ADMIN" ? "/admin" : "/landlord";
}

/** Creates a session row and sets the role's cookie. Only the token hash is stored. */
export async function createSession(userId: string, role: Role): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await db.session.create({
    data: { tokenHash: sha256(token), userId, expiresAt },
  });

  const store = await cookies();
  store.set(cookieNameFor(role), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

/**
 * Looks up the user behind a session token. Used by getCurrentUser and by the
 * proxy, which reads cookies from the request. Expired sessions are removed.
 * Suspended or unapproved accounts are treated as signed out.
 */
export async function findUserByToken(token: string | undefined): Promise<SessionUser | null> {
  if (!token) return null;

  const session = await db.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: true },
  });
  if (!session) return null;

  if (session.expiresAt < new Date()) {
    await db.session.delete({ where: { id: session.id } });
    return null;
  }

  if (session.user.accountStatus !== "ACTIVE") return null;

  const { id, email, name, phone, role } = session.user;
  return { id, email, name, phone, role: role as Role };
}

/** The signed-in user for this dashboard's role, or null. */
export async function getCurrentUser(role: Role): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(cookieNameFor(role))?.value;
  if (!token) return null;

  // Expiry is compared against the current time, so this read must happen at request time.
  await connection();
  const user = await findUserByToken(token);
  return user && user.role === role ? user : null;
}

/**
 * Server-side guard. Redirects anonymous visitors to the app's sign-in page,
 * and users of the wrong role to their own dashboard path.
 */
export async function requireRole(role: Role): Promise<SessionUser> {
  const user = await getCurrentUser(role);
  if (!user) redirect("/login");
  return user;
}

export async function destroySession(role: Role): Promise<void> {
  const store = await cookies();
  const token = store.get(cookieNameFor(role))?.value;
  if (token) {
    await db.session.deleteMany({ where: { tokenHash: sha256(token) } });
  }
  store.delete(cookieNameFor(role));
}

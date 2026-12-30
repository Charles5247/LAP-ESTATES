"use server";

import { redirect } from "next/navigation";
import { db } from "@lap/db";
import { requireRole } from "@lap/server";
import { notifyLandlordAccountRejected, notifyLandlordApproved } from "@lap/server";

/*
 * Admin controls for landlord accounts. Approval unlocks sign-in. Suspension
 * ends every active session for that account straight away.
 */

async function requireLandlord(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== "LANDLORD") redirect("/admin/landlords?notice=missing");
  return user;
}

export async function approveLandlord(userId: string): Promise<void> {
  await requireRole("ADMIN");
  const user = await requireLandlord(userId);

  await db.user.update({ where: { id: userId }, data: { accountStatus: "ACTIVE" } });
  await notifyLandlordApproved(user.email, user.name);
  redirect("/admin/landlords?notice=approved");
}

export async function suspendLandlord(userId: string): Promise<void> {
  await requireRole("ADMIN");
  await requireLandlord(userId);

  await db.$transaction([
    db.user.update({ where: { id: userId }, data: { accountStatus: "SUSPENDED" } }),
    db.session.deleteMany({ where: { userId } }),
  ]);
  redirect("/admin/landlords?notice=suspended");
}

export async function rejectLandlordSignup(userId: string): Promise<void> {
  await requireRole("ADMIN");
  const user = await requireLandlord(userId);

  await db.user.update({ where: { id: userId }, data: { accountStatus: "SUSPENDED" } });
  await notifyLandlordAccountRejected(user.email, user.name);
  redirect("/admin/landlords?notice=rejected");
}

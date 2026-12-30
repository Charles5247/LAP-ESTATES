"use server";

import { redirect } from "next/navigation";
import type { PropertyActionState } from "@lap/core";
import { failedState } from "@lap/core";
import { requireRole } from "@lap/server";
import { db } from "@lap/db";
import { parsePropertyForm } from "@lap/server";
import { createAdminProperty, recordEvent, updatePropertyRecord } from "@lap/server";
import { notifyPropertyDecision } from "@lap/server";

/*
 * Administrator property actions. Each one checks the ADMIN role on the server.
 * Review rules are enforced here, not in the form: a rejection or change request
 * needs a written reason, and only approved listings can be published.
 */

async function notifyOwner(
  propertyId: string,
  decision: "APPROVED" | "REJECTED" | "CHANGES_REQUESTED",
  note: string | null,
) {
  const property = await db.property.findUnique({
    where: { id: propertyId },
    include: { owner: { select: { email: true, name: true } } },
  });
  if (!property) return;
  await notifyPropertyDecision({
    to: property.owner.email,
    ownerName: property.owner.name,
    propertyTitle: property.title,
    propertyId,
    decision,
    note,
  });
}

async function requireExisting(id: string) {
  const row = await db.property.findUnique({ where: { id } });
  if (!row) redirect("/admin/properties?notice=missing");
  return row;
}

export async function createPropertyAsAdmin(
  previous: PropertyActionState,
  form: FormData,
): Promise<PropertyActionState> {
  const admin = await requireRole("ADMIN");

  const parsed = parsePropertyForm(form, "admin");
  if (!parsed.ok) return failedState(previous, form, parsed.errors);

  const property = await createAdminProperty(parsed.data, admin.id);
  redirect(`/admin/properties/${property.id}?notice=created`);
}

export async function updatePropertyAsAdmin(
  propertyId: string,
  previous: PropertyActionState,
  form: FormData,
): Promise<PropertyActionState> {
  const admin = await requireRole("ADMIN");
  const existing = await requireExisting(propertyId);

  const parsed = parsePropertyForm(form, "admin");
  if (!parsed.ok) return failedState(previous, form, parsed.errors);

  // Admin edits keep the review status. Only the review actions below change it.
  await updatePropertyRecord(propertyId, parsed.data, { resetReview: false });

  if (existing.featured !== parsed.data.featured) {
    await db.property.update({ where: { id: propertyId }, data: { featured: parsed.data.featured } });
    await recordEvent(propertyId, admin.id, parsed.data.featured ? "FEATURED" : "UNFEATURED");
  }

  redirect(`/admin/properties/${propertyId}?notice=saved`);
}

/** Bound to a property id. The form posts decision = approve | reject | changes, and an optional note. */
export async function reviewProperty(propertyId: string, form: FormData): Promise<void> {
  const admin = await requireRole("ADMIN");
  await requireExisting(propertyId);

  const decision = form.get("decision");
  const note = typeof form.get("note") === "string" ? (form.get("note") as string).trim() : "";

  if (decision === "approve") {
    await db.property.update({
      where: { id: propertyId },
      data: { approvalStatus: "APPROVED", rejectionReason: null, reviewNote: null },
    });
    await recordEvent(propertyId, admin.id, "APPROVED", note || null);
    await notifyOwner(propertyId, "APPROVED", note || null);
    redirect(`/admin/properties/${propertyId}?notice=approved`);
  }

  if (decision === "reject" || decision === "changes") {
    if (note.length < 10 || note.length > 500) {
      redirect(`/admin/properties/${propertyId}?notice=note-required`);
    }

    if (decision === "reject") {
      await db.property.update({
        where: { id: propertyId },
        data: { approvalStatus: "REJECTED", rejectionReason: note, reviewNote: null, publication: "UNPUBLISHED" },
      });
      await recordEvent(propertyId, admin.id, "REJECTED", note);
      await notifyOwner(propertyId, "REJECTED", note);
      redirect(`/admin/properties/${propertyId}?notice=rejected`);
    }

    await db.property.update({
      where: { id: propertyId },
      data: { approvalStatus: "CHANGES_REQUESTED", reviewNote: note, rejectionReason: null, publication: "UNPUBLISHED" },
    });
    await recordEvent(propertyId, admin.id, "CHANGES_REQUESTED", note);
    await notifyOwner(propertyId, "CHANGES_REQUESTED", note);
    redirect(`/admin/properties/${propertyId}?notice=changes`);
  }

  redirect(`/admin/properties/${propertyId}?notice=invalid`);
}

/** Bound to a property id. The form posts publish = publish | unpublish. */
export async function setPublication(propertyId: string, form: FormData): Promise<void> {
  const admin = await requireRole("ADMIN");
  const existing = await requireExisting(propertyId);

  if (form.get("publish") === "publish") {
    if (existing.approvalStatus !== "APPROVED") {
      redirect(`/admin/properties/${propertyId}?notice=not-approved`);
    }
    await db.property.update({ where: { id: propertyId }, data: { publication: "PUBLISHED" } });
    await recordEvent(propertyId, admin.id, "PUBLISHED");
    redirect(`/admin/properties/${propertyId}?notice=published`);
  }

  await db.property.update({ where: { id: propertyId }, data: { publication: "UNPUBLISHED" } });
  await recordEvent(propertyId, admin.id, "UNPUBLISHED");
  redirect(`/admin/properties/${propertyId}?notice=unpublished`);
}

export async function deletePropertyAsAdmin(propertyId: string): Promise<void> {
  await requireRole("ADMIN");
  await requireExisting(propertyId);
  await db.property.delete({ where: { id: propertyId } });
  redirect("/admin/properties?notice=deleted");
}

export async function toggleFeatured(propertyId: string): Promise<void> {
  const admin = await requireRole("ADMIN");
  const existing = await requireExisting(propertyId);
  const next = !existing.featured;

  await db.property.update({ where: { id: propertyId }, data: { featured: next } });
  await recordEvent(propertyId, admin.id, next ? "FEATURED" : "UNFEATURED");
  redirect(`/admin/properties/${propertyId}?notice=featured`);
}

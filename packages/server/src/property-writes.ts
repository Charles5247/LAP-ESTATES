import { randomBytes } from "node:crypto";
import { db } from "@lap/db";
import type { ReviewAction } from "@lap/core";
import type { PropertyInput } from "./property-input";

/*
 * SERVER-ONLY write helpers. Actions call these after authorization checks.
 */

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Slugs are public URLs, so each new listing gets a short random suffix to keep them unique. */
export function newSlug(title: string): string {
  const base = slugify(title) || "property";
  return `${base}-${randomBytes(3).toString("hex")}`;
}

export async function recordEvent(
  propertyId: string,
  actorId: string,
  action: ReviewAction,
  note?: string | null,
) {
  await db.reviewEvent.create({
    data: { propertyId, actorId, action, note: note ?? null },
  });
}

function mediaData(input: PropertyInput) {
  return {
    images: {
      create: input.images.map((image, index) => ({
        url: image.url,
        alt: image.alt,
        sortOrder: index,
      })),
    },
    videos: {
      create: input.videos.map((video, index) => ({
        url: video.url,
        title: video.title,
        sortOrder: index,
      })),
    },
  };
}

function fieldData(input: PropertyInput) {
  return {
    title: input.title,
    description: input.description,
    type: input.type,
    listing: input.listing,
    location: input.location,
    address: input.address,
    price: input.price,
    priceSuffix: input.priceSuffix,
    bedrooms: input.bedrooms,
    bathrooms: input.bathrooms,
    sizeSqm: input.sizeSqm,
    features: JSON.stringify(input.features),
    ownerName: input.ownerName,
    ownerPhone: input.ownerPhone,
  };
}

/** Landlord submissions always start as PENDING and UNPUBLISHED. */
export async function createSubmittedProperty(input: PropertyInput, ownerId: string) {
  const property = await db.property.create({
    data: {
      ...fieldData(input),
      slug: newSlug(input.title),
      ownerId,
      approvalStatus: "PENDING",
      publication: "UNPUBLISHED",
      ...mediaData(input),
    },
  });
  await recordEvent(property.id, ownerId, "SUBMITTED");
  return property;
}

/** Admin-created listings are already approved, and go live only when published. */
export async function createAdminProperty(input: PropertyInput, adminId: string) {
  const property = await db.property.create({
    data: {
      ...fieldData(input),
      slug: newSlug(input.title),
      ownerId: adminId,
      featured: input.featured,
      approvalStatus: "APPROVED",
      publication: input.publishNow ? "PUBLISHED" : "UNPUBLISHED",
      ...mediaData(input),
    },
  });
  await recordEvent(property.id, adminId, "APPROVED", "Created by administrator");
  if (input.publishNow) await recordEvent(property.id, adminId, "PUBLISHED");
  return property;
}

/**
 * Replaces the listing details and media. Used by both dashboards.
 * `resetReview` sends the listing back to PENDING, so edits always go through
 * admin approval again.
 */
export async function updatePropertyRecord(
  propertyId: string,
  input: PropertyInput,
  options: { resetReview: boolean },
) {
  return db.$transaction(async (tx) => {
    await tx.propertyImage.deleteMany({ where: { propertyId } });
    await tx.propertyVideo.deleteMany({ where: { propertyId } });

    return tx.property.update({
      where: { id: propertyId },
      data: {
        ...fieldData(input),
        ...(options.resetReview
          ? {
              approvalStatus: "PENDING",
              publication: "UNPUBLISHED",
              rejectionReason: null,
              reviewNote: null,
            }
          : {}),
        ...mediaData(input),
      },
    });
  });
}

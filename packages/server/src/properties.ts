import type { Prisma } from "@prisma/client";
import { connection } from "next/server";
import { db } from "@lap/db";
import { PLACEHOLDER_GRADIENT } from "@lap/core";
import type { Property, PropertyType, ListingType } from "@lap/core";

/*
 * SERVER-ONLY data access for properties. Do not import this file from client
 * components. Use data/lib/property-helpers.ts for client-side helpers.
 */

const withMedia = {
  images: { orderBy: { sortOrder: "asc" } },
  videos: { orderBy: { sortOrder: "asc" } },
} satisfies Prisma.PropertyInclude;

export type PropertyRow = Prisma.PropertyGetPayload<{
  include: typeof withMedia & { owner: { select: { id: true; name: true; email: true } } };
}>;

/** Public listings are visible only when approved by an admin AND published. */
const publicWhere = { approvalStatus: "APPROVED", publication: "PUBLISHED" } as const;

export function parseFeatures(raw: string): string[] {
  try {
    const value = JSON.parse(raw) as unknown;
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

/** Maps a database row to the shape the public pages already use. */
export function toPublicProperty(row: {
  slug: string;
  title: string;
  description: string;
  type: string;
  listing: string;
  location: string;
  price: number;
  priceSuffix: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  sizeSqm: number;
  features: string;
  featured: boolean;
  createdAt: Date;
  images: { url: string }[];
  videos: { title: string; url: string }[];
}): Property {
  const gallery = row.images.map((image) => image.url);
  return {
    slug: row.slug,
    title: row.title,
    location: row.location,
    type: row.type as PropertyType,
    listing: row.listing as ListingType,
    price: row.price,
    priceSuffix: row.priceSuffix ?? undefined,
    bedrooms: row.bedrooms ?? undefined,
    bathrooms: row.bathrooms ?? undefined,
    sizeSqm: row.sizeSqm,
    description: row.description,
    features: parseFeatures(row.features),
    featured: row.featured,
    postedAt: row.createdAt.toISOString().slice(0, 10),
    gallery: gallery.length > 0 ? gallery : [PLACEHOLDER_GRADIENT],
    videos: row.videos.map((video) => ({ title: video.title, url: video.url })),
  };
}

export async function getProperties(): Promise<Property[]> {
  await connection();
  const rows = await db.property.findMany({
    where: publicWhere,
    include: withMedia,
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toPublicProperty);
}

export async function getPropertyBySlug(slug: string): Promise<Property | undefined> {
  await connection();
  const row = await db.property.findFirst({
    where: { ...publicWhere, slug },
    include: withMedia,
  });
  return row ? toPublicProperty(row) : undefined;
}

/** Admin and owner reads. These are only called after requireRole(). */
export async function getPropertyRow(id: string): Promise<PropertyRow | null> {
  await connection();
  return db.property.findUnique({
    where: { id },
    include: { ...withMedia, owner: { select: { id: true, name: true, email: true } } },
  });
}

export async function listAllPropertyRows(): Promise<PropertyRow[]> {
  await connection();
  return db.property.findMany({
    include: { ...withMedia, owner: { select: { id: true, name: true, email: true } } },
    orderBy: { updatedAt: "desc" },
  });
}

export async function listOwnPropertyRows(ownerId: string): Promise<PropertyRow[]> {
  await connection();
  return db.property.findMany({
    where: { ownerId },
    include: { ...withMedia, owner: { select: { id: true, name: true, email: true } } },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getReviewHistory(propertyId: string) {
  await connection();
  return db.reviewEvent.findMany({
    where: { propertyId },
    include: { actor: { select: { name: true, role: true } } },
    orderBy: { createdAt: "desc" },
  });
}

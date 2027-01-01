import type { MediaImage, MediaVideo } from "@lap/core";
import {
  LISTING_TYPE_VALUES,
  MAX_IMAGES_PER_PROPERTY,
  MAX_VIDEOS_PER_PROPERTY,
  PROPERTY_TYPE_VALUES,
} from "@lap/core";

/*
 * Server-side validation for property forms. Used by both the admin and the
 * landlord actions. The browser is never trusted: every field is checked here.
 */


export interface PropertyInput {
  title: string;
  description: string;
  type: string;
  listing: string;
  location: string;
  address: string;
  price: number;
  priceSuffix: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  sizeSqm: number;
  features: string[];
  ownerName: string;
  ownerPhone: string | null;
  images: MediaImage[];
  videos: MediaVideo[];
  featured: boolean;
  publishNow: boolean;
}

export type PropertyInputResult =
  | { ok: true; data: PropertyInput }
  | { ok: false; errors: Record<string, string> };

// Only files produced by our upload endpoint, or placeholder gradients, may be referenced.
const IMAGE_URL = /^\/uploads\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/;
const VIDEO_URL = /^\/uploads\/[a-zA-Z0-9_-]+\.(mp4|webm)$/;
const GRADIENT = /^linear-gradient\([#0-9a-zA-Z ,.%()-]{1,200}\)$/;
const PHONE = /^\+?[0-9\s()-]{7,20}$/;

function text(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function optionalInt(form: FormData, key: string, max: number): number | null | "invalid" {
  const raw = text(form, key);
  if (raw === "") return null;
  if (!/^\d+$/.test(raw)) return "invalid";
  const value = Number(raw);
  return value <= max ? value : "invalid";
}

function parseJsonArray<T>(form: FormData, key: string): T[] | "invalid" {
  const raw = text(form, key);
  if (raw === "") return [];
  try {
    const value = JSON.parse(raw) as unknown;
    return Array.isArray(value) ? (value as T[]) : "invalid";
  } catch {
    return "invalid";
  }
}

export function parsePropertyForm(form: FormData, mode: "admin" | "landlord"): PropertyInputResult {
  const errors: Record<string, string> = {};

  const title = text(form, "title");
  if (title.length < 5 || title.length > 120) errors.title = "Title must be 5 to 120 characters.";

  const description = text(form, "description");
  if (description.length < 30 || description.length > 4000) {
    errors.description = "Description must be 30 to 4000 characters.";
  }

  const type = text(form, "type");
  if (!(PROPERTY_TYPE_VALUES as readonly string[]).includes(type)) errors.type = "Choose a property type.";

  const listing = text(form, "listing");
  if (!(LISTING_TYPE_VALUES as readonly string[]).includes(listing)) errors.listing = "Choose sale or lease.";

  const location = text(form, "location");
  if (location.length < 2 || location.length > 80) errors.location = "Enter the area, e.g. Apapa, Lagos.";

  const address = text(form, "address");
  if (address.length < 5 || address.length > 200) errors.address = "Enter the full street address.";

  const priceRaw = text(form, "price").replace(/,/g, "");
  const price = /^\d+$/.test(priceRaw) ? Number(priceRaw) : NaN;
  if (!Number.isSafeInteger(price) || price <= 0 || price > 1_000_000_000_000) {
    errors.price = "Enter a price in naira (whole numbers only).";
  }

  const priceSuffix = text(form, "priceSuffix");
  if (priceSuffix.length > 30) errors.priceSuffix = "Keep the pricing suffix under 30 characters.";

  const bedrooms = optionalInt(form, "bedrooms", 50);
  if (bedrooms === "invalid") errors.bedrooms = "Bedrooms must be a whole number up to 50.";

  const bathrooms = optionalInt(form, "bathrooms", 50);
  if (bathrooms === "invalid") errors.bathrooms = "Bathrooms must be a whole number up to 50.";

  const sizeRaw = text(form, "sizeSqm").replace(/,/g, "");
  const sizeSqm = /^\d+$/.test(sizeRaw) ? Number(sizeRaw) : NaN;
  if (!Number.isSafeInteger(sizeSqm) || sizeSqm <= 0 || sizeSqm > 10_000_000) {
    errors.sizeSqm = "Enter the size in square metres.";
  }

  const features = text(form, "features")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  if (features.length > 30 || features.some((item) => item.length > 80)) {
    errors.features = "Use up to 30 amenities, each under 80 characters, one per line.";
  }

  const ownerName = text(form, "ownerName");
  if (ownerName.length < 2 || ownerName.length > 120) errors.ownerName = "Enter the owner's name.";

  const ownerPhoneRaw = text(form, "ownerPhone");
  if (ownerPhoneRaw && !PHONE.test(ownerPhoneRaw)) errors.ownerPhone = "Enter a valid phone number.";

  const images = parseJsonArray<MediaImage>(form, "images");
  if (images === "invalid") {
    errors.images = "The photo list could not be read. Please upload the photos again.";
  } else {
    if (images.length === 0) errors.images = "Add at least one photo.";
    if (images.length > MAX_IMAGES_PER_PROPERTY) errors.images = `Up to ${MAX_IMAGES_PER_PROPERTY} photos.`;
    if (images.some((image) => !image || typeof image.url !== "string" || !(IMAGE_URL.test(image.url) || GRADIENT.test(image.url)))) {
      errors.images = "One of the photos is not a valid upload.";
    }
  }

  const videos = parseJsonArray<MediaVideo>(form, "videos");
  if (videos === "invalid") {
    errors.videos = "The video list could not be read. Please upload the videos again.";
  } else {
    if (videos.length > MAX_VIDEOS_PER_PROPERTY) errors.videos = `Up to ${MAX_VIDEOS_PER_PROPERTY} videos.`;
    if (videos.some((video) => !video || typeof video.url !== "string" || !VIDEO_URL.test(video.url))) {
      errors.videos = "One of the videos is not a valid upload.";
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  // Only admins may set featured or publish-on-create. Landlords never can.
  const isAdmin = mode === "admin";

  return {
    ok: true,
    data: {
      title,
      description,
      type,
      listing,
      location,
      address,
      price,
      priceSuffix: priceSuffix || null,
      bedrooms: bedrooms as number | null,
      bathrooms: bathrooms as number | null,
      sizeSqm,
      features,
      ownerName,
      ownerPhone: ownerPhoneRaw || null,
      images: (images as MediaImage[]).map((image, index) => ({
        url: image.url,
        alt: typeof image.alt === "string" && image.alt.trim() ? image.alt.trim().slice(0, 160) : `${title}, photo ${index + 1}`,
      })),
      videos: (videos as MediaVideo[]).map((video) => ({
        url: video.url,
        title: typeof video.title === "string" && video.title.trim() ? video.title.trim().slice(0, 120) : title,
      })),
      featured: isAdmin && form.get("featured") === "on",
      publishNow: isAdmin && form.get("publishNow") === "on",
    },
  };
}

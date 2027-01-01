/*
 * Allowed values for string-typed database fields. Validation and UI both read
 * from here, so the strings are defined in one place.
 */

export const ROLES = ["ADMIN", "LANDLORD"] as const;
export type Role = (typeof ROLES)[number];

export const ACCOUNT_STATUSES = ["PENDING_APPROVAL", "ACTIVE", "SUSPENDED"] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const APPROVAL_STATUSES = ["PENDING", "CHANGES_REQUESTED", "REJECTED", "APPROVED"] as const;
export type ApprovalStatus = (typeof APPROVAL_STATUSES)[number];

export const PUBLICATION_STATES = ["PUBLISHED", "UNPUBLISHED"] as const;
export type PublicationState = (typeof PUBLICATION_STATES)[number];

export const REVIEW_ACTIONS = [
  "SUBMITTED",
  "RESUBMITTED",
  "APPROVED",
  "REJECTED",
  "CHANGES_REQUESTED",
  "PUBLISHED",
  "UNPUBLISHED",
  "FEATURED",
  "UNFEATURED",
] as const;
export type ReviewAction = (typeof REVIEW_ACTIONS)[number];

export const PROPERTY_TYPE_VALUES = ["Warehouse", "Commercial", "Residential", "Land"] as const;
export const LISTING_TYPE_VALUES = ["For sale", "For lease"] as const;

/** Each dashboard has its own session cookie, so signing in to one does not sign you in to the other. */
export const SESSION_COOKIES = {
  ADMIN: "lap_admin_session",
  LANDLORD: "lap_landlord_session",
} as const;
export const SESSION_DAYS = 7;

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 150 * 1024 * 1024;
export const MAX_IMAGES_PER_PROPERTY = 20;
export const MAX_VIDEOS_PER_PROPERTY = 4;

/** Neutral gradient used when a listing has no photos yet. */
export const PLACEHOLDER_GRADIENT =
  "linear-gradient(135deg, #D8DCF5 0%, #9AA0AE 100%)";

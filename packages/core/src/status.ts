/*
 * Turns the approval and publication fields into one label for display.
 * Both dashboards use this so the wording is identical for landlords and admins.
 */
export type StatusTone = "pending" | "changes" | "rejected" | "approved" | "published";

export interface StatusInfo {
  label: string;
  tone: StatusTone;
}

export function describeStatus(approvalStatus: string, publication: string): StatusInfo {
  if (approvalStatus === "PENDING") return { label: "Pending review", tone: "pending" };
  if (approvalStatus === "CHANGES_REQUESTED") return { label: "Changes requested", tone: "changes" };
  if (approvalStatus === "REJECTED") return { label: "Rejected", tone: "rejected" };
  if (publication === "PUBLISHED") return { label: "Published", tone: "published" };
  return { label: "Approved, not published", tone: "approved" };
}

export function isPubliclyVisible(approvalStatus: string, publication: string): boolean {
  return approvalStatus === "APPROVED" && publication === "PUBLISHED";
}

const actionLabels: Record<string, string> = {
  SUBMITTED: "Submitted for review",
  RESUBMITTED: "Resubmitted for review",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  CHANGES_REQUESTED: "Changes requested",
  PUBLISHED: "Published",
  UNPUBLISHED: "Unpublished",
  FEATURED: "Marked as featured",
  UNFEATURED: "Removed from featured",
};

export function describeAction(action: string): string {
  return actionLabels[action] ?? action;
}

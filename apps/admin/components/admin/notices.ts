/** Banner text for admin redirects, e.g. /admin/properties/[id]?notice=approved. */
export const adminNotices: Record<string, { tone: "success" | "error"; text: string }> = {
  created: { tone: "success", text: "Property created." },
  saved: { tone: "success", text: "Changes saved." },
  approved: { tone: "success", text: "Property approved. You can now publish it." },
  rejected: { tone: "success", text: "Property rejected and the landlord has been told why." },
  changes: { tone: "success", text: "Changes requested. The landlord can edit and resubmit." },
  published: { tone: "success", text: "Property is now live on the website." },
  unpublished: { tone: "success", text: "Property has been unpublished and is hidden from visitors." },
  featured: { tone: "success", text: "Featured setting updated." },
  deleted: { tone: "success", text: "Property deleted." },
  "not-approved": { tone: "error", text: "Approve this property before publishing it." },
  "note-required": { tone: "error", text: "Write a reason of at least 10 characters for this decision." },
  invalid: { tone: "error", text: "That action could not be completed." },
  missing: { tone: "error", text: "That item no longer exists." },
  suspended: { tone: "success", text: "Landlord account suspended and signed out." },
};

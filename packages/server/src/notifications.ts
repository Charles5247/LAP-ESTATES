import { sendEmail } from "./email";

/*
 * Email templates. Links point at the app that owns each page: landlord links
 * go to the landlord dashboard, admin links go to the admin dashboard.
 */

function landlordUrl(): string {
  return process.env.LANDLORD_APP_URL ?? "http://localhost:3002";
}

function adminUrl(): string {
  return process.env.ADMIN_APP_URL ?? "http://localhost:3001";
}

function adminAddress(): string | null {
  return process.env.ADMIN_NOTIFY_EMAIL?.trim() || null;
}

export async function notifyLandlordApproved(to: string, name: string) {
  await sendEmail({
    to,
    subject: "Your LAP Estates landlord account is approved",
    text: `Hello ${name},\n\nYour landlord account has been approved. You can now sign in and submit properties for review:\n${landlordUrl()}/login\n\nLAP Estates`,
  });
}

export async function notifyLandlordAccountRejected(to: string, name: string) {
  await sendEmail({
    to,
    subject: "Your LAP Estates landlord account",
    text: `Hello ${name},\n\nWe are unable to approve your landlord account at this time. Please contact us for more information.\n\nLAP Estates`,
  });
}

export async function notifyPropertyDecision(input: {
  to: string;
  ownerName: string;
  propertyTitle: string;
  propertyId: string;
  decision: "APPROVED" | "REJECTED" | "CHANGES_REQUESTED";
  note?: string | null;
}) {
  const link = `${landlordUrl()}/landlord/properties/${input.propertyId}`;
  const copy = {
    APPROVED: {
      subject: `Approved: ${input.propertyTitle}`,
      body: `Your listing "${input.propertyTitle}" has been approved and will go live once it is published.`,
    },
    REJECTED: {
      subject: `Not approved: ${input.propertyTitle}`,
      body: `Your listing "${input.propertyTitle}" was not approved.\n\nReason: ${input.note ?? "No reason given."}`,
    },
    CHANGES_REQUESTED: {
      subject: `Changes requested: ${input.propertyTitle}`,
      body: `Please update your listing "${input.propertyTitle}" and resubmit it.\n\nRequested changes: ${input.note ?? "See your dashboard."}`,
    },
  }[input.decision];

  await sendEmail({
    to: input.to,
    subject: copy.subject,
    text: `Hello ${input.ownerName},\n\n${copy.body}\n\nView it here: ${link}\n\nLAP Estates`,
  });
}

export async function notifyAdminOfSubmission(propertyTitle: string, ownerName: string, propertyId: string) {
  const to = adminAddress();
  if (!to) return;
  await sendEmail({
    to,
    subject: `New property to review: ${propertyTitle}`,
    text: `${ownerName} has submitted "${propertyTitle}" for review.\n\n${adminUrl()}/admin/properties/${propertyId}`,
  });
}

export async function notifyAdminOfLandlordSignup(name: string, email: string) {
  const to = adminAddress();
  if (!to) return;
  await sendEmail({
    to,
    subject: "New landlord account awaiting approval",
    text: `${name} (${email}) has registered as a landlord and is waiting for approval.\n\n${adminUrl()}/admin/landlords`,
  });
}

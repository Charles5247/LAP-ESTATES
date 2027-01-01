/*
 * Email through Brevo's transactional email API.
 *
 * Set BREVO_API_KEY and EMAIL_FROM. EMAIL_FROM must be a sender address that is
 * verified in your Brevo account, for example "LAP Estates <info@yourdomain.com>".
 * Without both values, each message is written to the server console instead.
 */

export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
}

function parseSender(from: string): { name?: string; email: string } {
  const match = from.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  if (match) {
    return match[1] ? { name: match[1], email: match[2].trim() } : { email: match[2].trim() };
  }
  return { email: from.trim() };
}

export async function sendEmail(message: EmailMessage): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    console.info(`[email not configured] to=${message.to} subject="${message.subject}"`);
    return false;
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: parseSender(from),
        to: [{ email: message.to }],
        subject: message.subject,
        textContent: message.text,
      }),
    });

    if (!response.ok) {
      console.error(`[email failed] status=${response.status} to=${message.to}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error("[email error]", error instanceof Error ? error.message : error);
    return false;
  }
}

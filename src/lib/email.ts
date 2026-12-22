import { Resend } from "resend";
import { createUnsubscribeToken } from "./tokens";

export async function sendConfirmationEmail(id: string, email: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured");

  const resend = new Resend(apiKey);
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vocallyx.app";
  const token = createUnsubscribeToken(id);
  const unsubscribeUrl = `${baseUrl}/api/unsubscribe?token=${encodeURIComponent(token)}`;

  const result = await resend.emails.send({
    from: "Vocallyx <hello@vocallyx.app>",
    to: email,
    subject: "You are on the Vocallyx waitlist",
    text: [
      "Thanks for joining the Vocallyx waitlist.",
      "",
      "We will email you when early access opens.",
      "",
      `Unsubscribe: ${unsubscribeUrl}`,
    ].join("\n"),
  });

  if (result.error) {
    throw new Error(`Resend failed: ${result.error.message}`);
  }
}

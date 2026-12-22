import { Resend } from "resend";
import { createUnsubscribeToken } from "./tokens";

export async function sendConfirmationEmail(id: string, email: string) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured");

  const resend = new Resend(apiKey);
  const baseUrl = process.env.SITE_URL ?? "https://vocallyx.app";
  const token = createUnsubscribeToken(id);
  const unsubscribeUrl = `${baseUrl}/api/unsubscribe?token=${encodeURIComponent(token)}`;

  const result = await resend.emails.send({
    from: "Vocallyx <hello@vocallyx.app>",
    replyTo: "vocalyx1@gmail.com",
    to: email,
    subject: "You are on the Vocallyx waitlist",
    text: [
      "Hi there,",
      "",
      "Thanks for joining the early-access list for Vocallyx.",
      "You'll be among the first to know when we open doors, and we'll send a quick note before launch.",
      "",
      `Unsubscribe: ${unsubscribeUrl}`,
    ].join("\n"),
  });

  if (result.error) {
    throw new Error(`Resend failed: ${result.error.message}`);
  }
}

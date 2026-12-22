import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy policy | Vocallyx",
  description: "How Vocallyx collects and uses waitlist information.",
};

export default function PrivacyPage() {
  return (
    <main className="privacy-page">
      <div className="page-width">
        <header>
          <Link className="wordmark" href="/">
            Vocallyx
          </Link>
        </header>
        <article className="privacy-content">
          <h1>Privacy policy</h1>
          <span className="draft-label">Draft for legal review</span>
          <p>
            This draft explains how Vocallyx uses information when you join the
            early access waitlist. It is not final legal advice.
          </p>

          <h2>What we collect</h2>
          <p>
            We collect your email address, the size of your calling team if you
            choose to share it, the signup form you used, referral and UTM
            campaign details, and the date and time you joined. We also receive
            request IP address used by Upstash for short-lived rate limits to
            protect the form from spam and abuse.
          </p>

          <h2>Why we collect it</h2>
          <p>
            We use this information to manage the waitlist, understand what
            teams need, protect the signup form, and email you about Vocallyx
            early access. Joining the waitlist is free.
          </p>

          <h2>Services that process information</h2>
          <p>
            Vercel hosts the website and provides site analytics. Neon stores
            waitlist entries. Upstash uses request IPs for short-lived rate
            limits. Resend sends waitlist emails. These providers process
            information for the services they provide to us.
          </p>

          <h2>Unsubscribe or delete your information</h2>
          <p>
            Use the unsubscribe link in any waitlist email to stop future
            messages. To ask us to delete your waitlist information, email{" "}
            <a href="mailto:hello@vocallyx.app?subject=Delete%20my%20waitlist%20data">
              hello@vocallyx.app
            </a>{" "}
            from the address you used to sign up. We will use that address only
            to find and remove your waitlist entry.
          </p>

          <h2>Questions</h2>
          <p>
            For privacy questions, email{" "}
            <a href="mailto:hello@vocallyx.app">hello@vocallyx.app</a>.
          </p>
          <p>
            <Link href="/">Back to Vocallyx</Link>
          </p>
        </article>
      </div>
    </main>
  );
}

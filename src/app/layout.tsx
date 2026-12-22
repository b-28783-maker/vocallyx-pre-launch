import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import { WaitlistProvider } from "@/components/waitlist-provider";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  display: "swap",
});

const siteUrl = "https://vocallyx.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Vocallyx: AI calling assistant for call centers",
  description:
    "Vocallyx calls your leads for you and tells your team who wants to talk. Join the free waitlist for early access.",
  openGraph: {
    title: "Vocallyx: AI calling assistant for call centers",
    description:
      "AI makes the calls. You close the deals. Join the Vocallyx waitlist.",
    url: siteUrl,
    siteName: "Vocallyx",
    type: "website",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Vocallyx" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vocallyx: AI calling assistant for call centers",
    description:
      "AI makes the calls. You close the deals. Join the Vocallyx waitlist.",
    images: ["/opengraph-image"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body>
        <WaitlistProvider>{children}</WaitlistProvider>
        {process.env.VERCEL === "1" && <Analytics />}
      </body>
    </html>
  );
}

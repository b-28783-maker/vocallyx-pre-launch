import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { waitlist } from "@/lib/db/schema";
import { enforceRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

function hasValidAuthorization(header: string | null, secret: string) {
  if (!header?.startsWith("Bearer ")) return false;
  const supplied = Buffer.from(header.slice(7));
  const expected = Buffer.from(secret);
  return (
    supplied.length === expected.length && timingSafeEqual(supplied, expected)
  );
}

function csvCell(value: string | null) {
  const safe = (value ?? "").replace(/^[\s]*[=+\-@]/, (match) => `'${match}`);
  return `"${safe.replaceAll('"', '""')}"`;
}

export async function GET(request: Request) {
  try {
    const rateLimit = await enforceRateLimit(request);
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again in a minute." },
        { status: 429 },
      );
    }
  } catch (error) {
    console.error("Admin export rate limit failed", error);
    return NextResponse.json({ error: "Export is not available." }, { status: 503 });
  }

  const secret = process.env.ADMIN_EXPORT_SECRET;
  if (!secret) {
    console.error("ADMIN_EXPORT_SECRET is not configured");
    return NextResponse.json({ error: "Export is not configured." }, { status: 503 });
  }
  if (!hasValidAuthorization(request.headers.get("authorization"), secret)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const rows = await getDb()
      .select()
      .from(waitlist)
      .orderBy(waitlist.createdAt);
    const columns = [
      "id",
      "email",
      "source",
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "referrer",
      "team_size",
      "created_at",
      "unsubscribed_at",
    ];
    const lines = rows.map((row) =>
      [
        row.id,
        row.email,
        row.source,
        row.utmSource,
        row.utmMedium,
        row.utmCampaign,
        row.utmTerm,
        row.utmContent,
        row.referrer,
        row.teamSize,
        row.createdAt.toISOString(),
        row.unsubscribedAt?.toISOString() ?? "",
      ]
        .map(csvCell)
        .join(","),
    );
    return new Response([columns.join(","), ...lines].join("\r\n"), {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": 'attachment; filename="vocallyx-waitlist.csv"',
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    console.error("Waitlist export failed", error);
    return NextResponse.json({ error: "Export failed." }, { status: 500 });
  }
}

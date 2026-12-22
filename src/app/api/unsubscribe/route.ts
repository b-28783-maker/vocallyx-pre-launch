import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { waitlist } from "@/lib/db/schema";
import { enforceRateLimit } from "@/lib/rate-limit";
import { verifyToken } from "@/lib/tokens";

export const runtime = "nodejs";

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
    console.error("Unsubscribe rate limit failed", error);
    return NextResponse.json({ error: "Request is not available." }, { status: 503 });
  }

  const token = new URL(request.url).searchParams.get("token") ?? "";
  const id = verifyToken(token, "unsubscribe");
  if (!id) {
    return new Response(
      "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><title>Link not valid</title><body><main><h1>This link is not valid</h1><p>Please contact hello@vocallyx.app for help.</p></main></body></html>",
      { status: 400, headers: { "content-type": "text/html; charset=utf-8" } },
    );
  }

  try {
    await getDb()
      .update(waitlist)
      .set({ unsubscribedAt: new Date() })
      .where(eq(waitlist.id, id));
    return new Response(
      "<!doctype html><html lang=\"en\"><meta charset=\"utf-8\"><title>Unsubscribed</title><body><main><h1>You are unsubscribed</h1><p>You will not get more Vocallyx waitlist emails.</p></main></body></html>",
      { headers: { "content-type": "text/html; charset=utf-8" } },
    );
  } catch (error) {
    console.error("Waitlist unsubscribe failed", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

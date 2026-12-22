import { and, eq, isNull } from "drizzle-orm";
import { NextResponse } from "next/server";
import { sendConfirmationEmail } from "@/lib/email";
import { getDb } from "@/lib/db";
import { waitlist } from "@/lib/db/schema";
import { enforceRateLimit } from "@/lib/rate-limit";
import { resolveSignup } from "@/lib/signup-logic";
import { createTeamToken, verifyToken } from "@/lib/tokens";
import { signupSchema, teamSizeSchema } from "@/lib/validation";

export const runtime = "nodejs";

function rateLimitResponse() {
  return NextResponse.json(
    { error: "Too many requests. Please try again in a minute." },
    { status: 429 },
  );
}

async function checkLimit(request: Request) {
  const result = await enforceRateLimit(request);
  return result.success;
}

export async function POST(request: Request) {
  try {
    if (!(await checkLimit(request))) return rateLimitResponse();

    const body: unknown = await request.json();
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      const emailIssue = parsed.error.issues.find(
        (issue) => issue.path[0] === "email",
      );
      return NextResponse.json(
        { error: emailIssue?.message ?? "Enter your email address." },
        { status: 400 },
      );
    }
    if (parsed.data.website) {
      return NextResponse.json({ error: "Request could not be accepted." }, { status: 400 });
    }

    const db = getDb();
    const [inserted] = await db
      .insert(waitlist)
      .values({
        email: parsed.data.email,
        source: parsed.data.source,
        utmSource: parsed.data.utmSource,
        utmMedium: parsed.data.utmMedium,
        utmCampaign: parsed.data.utmCampaign,
        utmTerm: parsed.data.utmTerm,
        utmContent: parsed.data.utmContent,
        referrer: parsed.data.referrer,
      })
      .onConflictDoNothing({ target: waitlist.email })
      .returning({ id: waitlist.id });

    const signup = await resolveSignup(inserted?.id, async () => {
      const [existing] = await db
        .select({ id: waitlist.id })
        .from(waitlist)
        .where(eq(waitlist.email, parsed.data.email))
        .limit(1);
      return existing?.id;
    });

    if (signup.isNew) {
      try {
        await sendConfirmationEmail(signup.id, parsed.data.email);
      } catch (error) {
        console.error("Waitlist confirmation email failed", error);
      }
    }

    return NextResponse.json({
      success: true,
      token: createTeamToken(signup.id),
    });
  } catch (error) {
    if (
      error instanceof SyntaxError ||
      (error instanceof Error && error.message === "Unexpected end of JSON input")
    ) {
      return NextResponse.json({ error: "Enter a valid email, like name@company.com." }, { status: 400 });
    }
    console.error("Waitlist signup failed", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    if (!(await checkLimit(request))) return rateLimitResponse();

    const body: unknown = await request.json();
    const parsed = teamSizeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Choose a team size." }, { status: 400 });
    }
    const id = verifyToken(parsed.data.token, "team");
    if (!id) {
      return NextResponse.json({ error: "This link has expired. Please sign up again." }, { status: 401 });
    }

    const db = getDb();
    await db
      .update(waitlist)
      .set({ teamSize: parsed.data.teamSize })
      .where(and(eq(waitlist.id, id), isNull(waitlist.teamSize)));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Waitlist team-size update failed", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}

import { createHmac, timingSafeEqual } from "node:crypto";

type TokenPurpose = "team" | "unsubscribe";
type TokenPayload = { id: string; exp: number; purpose: TokenPurpose };

function getSecret() {
  const secret = process.env.WAITLIST_TOKEN_SECRET;
  if (!secret) throw new Error("WAITLIST_TOKEN_SECRET is not configured");
  if (Buffer.byteLength(secret) < 32) {
    throw new Error("WAITLIST_TOKEN_SECRET must be at least 32 bytes");
  }
  return secret;
}

function sign(value: string) {
  return createHmac("sha256", getSecret()).update(value).digest("base64url");
}

function issueToken(id: string, purpose: TokenPurpose, expiresAt: number) {
  const payload = Buffer.from(
    JSON.stringify({ id, exp: expiresAt, purpose } satisfies TokenPayload),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function createTeamToken(id: string, now = Date.now()) {
  return issueToken(id, "team", now + 15 * 60 * 1000);
}

export function createUnsubscribeToken(id: string) {
  return issueToken(id, "unsubscribe", Date.UTC(2099, 0, 1));
}

export function verifyToken(
  token: string,
  purpose: TokenPurpose,
  now = Date.now(),
): string | null {
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;

  const expected = Buffer.from(sign(payload));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) {
    return null;
  }

  try {
    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as TokenPayload;
    if (
      typeof data.id !== "string" ||
      data.purpose !== purpose ||
      typeof data.exp !== "number" ||
      data.exp <= now
    ) {
      return null;
    }
    return data.id;
  } catch {
    return null;
  }
}

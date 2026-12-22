import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type Limiter = {
  limit: (key: string) => Promise<{ success: boolean }>;
};

export const MAX_REQUESTS_PER_MINUTE = 5;
const RATE_LIMIT_WINDOW = "1 m";

let limiter: Limiter | undefined;

export function getClientIp(request: Request) {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0]?.trim();
  return ip || request.headers.get("x-real-ip") || "unknown";
}

export function checkRequestLimit(client: Limiter, ip: string) {
  return client.limit(ip);
}

export async function enforceRateLimit(request: Request) {
  if (!limiter) {
    if (
      !process.env.UPSTASH_REDIS_REST_URL ||
      !process.env.UPSTASH_REDIS_REST_TOKEN
    ) {
      throw new Error("Upstash Redis is not configured");
    }
    limiter = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(
        MAX_REQUESTS_PER_MINUTE,
        RATE_LIMIT_WINDOW,
      ),
      prefix: "vocallyx:waitlist",
    });
  }
  return checkRequestLimit(limiter, getClientIp(request));
}

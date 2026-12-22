import { describe, expect, it, vi } from "vitest";
import { resolveSignup } from "./signup-logic";
import {
  checkRequestLimit,
  getClientIp,
  MAX_REQUESTS_PER_MINUTE,
} from "./rate-limit";
import { createTeamToken, verifyToken } from "./tokens";
import { signupSchema, teamSizeSchema } from "./validation";

describe("signup validation", () => {
  it("trims and lowercases a valid email", () => {
    const result = signupSchema.safeParse({
      email: "  Sales@Example.COM  ",
      source: "hero",
    });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("sales@example.com");
  });

  it("uses the requested messages for blank and invalid email", () => {
    const blank = signupSchema.safeParse({ email: "  ", source: "hero" });
    const invalid = signupSchema.safeParse({
      email: "not-an-email",
      source: "hero",
    });

    expect(blank.success).toBe(false);
    if (!blank.success) expect(blank.error.issues[0]?.message).toBe("Enter your email address.");
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.issues[0]?.message).toBe(
        "Enter a valid email, like name@company.com.",
      );
    }
  });

  it("accepts only the listed team sizes", () => {
    expect(
      teamSizeSchema.safeParse({ token: "signed", teamSize: "11 to 50" }).success,
    ).toBe(true);
    expect(
      teamSizeSchema.safeParse({ token: "signed", teamSize: "51+" }).success,
    ).toBe(false);
  });
});

describe("duplicate signup behavior", () => {
  it("returns the existing id and marks a conflict as not new", async () => {
    const findExisting = vi.fn().mockResolvedValue("existing-id");

    await expect(resolveSignup(undefined, findExisting)).resolves.toEqual({
      id: "existing-id",
      isNew: false,
    });
    expect(findExisting).toHaveBeenCalledOnce();
  });

  it("does not look up an id when the insert created a new row", async () => {
    const findExisting = vi.fn();

    await expect(resolveSignup("new-id", findExisting)).resolves.toEqual({
      id: "new-id",
      isNew: true,
    });
    expect(findExisting).not.toHaveBeenCalled();
  });
});

describe("rate limiting", () => {
  it("uses the first forwarded IP and rejects requests after the fifth", async () => {
    const request = new Request("https://vocallyx.app/api/waitlist", {
      headers: { "x-forwarded-for": "203.0.113.8, 10.0.0.1" },
    });
    const hits = new Map<string, number>();
    const limiter = {
      limit: async (key: string) => {
        const count = (hits.get(key) ?? 0) + 1;
        hits.set(key, count);
        return { success: count <= MAX_REQUESTS_PER_MINUTE };
      },
    };
    const ip = getClientIp(request);
    const results = await Promise.all(
      Array.from({ length: 6 }, () => checkRequestLimit(limiter, ip)),
    );

    expect(ip).toBe("203.0.113.8");
    expect(results.map((result) => result.success)).toEqual([
      true,
      true,
      true,
      true,
      true,
      false,
    ]);
  });
});

describe("signed token checks", () => {
  it("accepts a valid team token only for its purpose and expiry", () => {
    process.env.WAITLIST_TOKEN_SECRET = "t".repeat(32);
    const now = 1_800_000_000_000;
    const token = createTeamToken("signup-id", now);

    expect(verifyToken(token, "team", now)).toBe("signup-id");
    expect(verifyToken(token, "unsubscribe", now)).toBeNull();
    expect(verifyToken(token, "team", now + 15 * 60 * 1000)).toBeNull();
    expect(verifyToken(`${token}x`, "team", now)).toBeNull();
  });
});

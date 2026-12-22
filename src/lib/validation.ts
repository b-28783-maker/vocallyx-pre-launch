import { z } from "zod";

const optionalTrackingValue = z.string().trim().max(512).optional().default("");

export const signupSchema = z.object({
  email: z.preprocess(
    (value) => {
      if (value === undefined || value === null) return "";
      return typeof value === "string" ? value.trim() : "invalid-email";
    },
    z
      .string()
      .min(1, "Enter your email address.")
      .max(254, "Enter a valid email, like name@company.com.")
      .email("Enter a valid email, like name@company.com.")
      .transform((email) => email.toLowerCase()),
  ),
  source: z.enum(["hero", "footer"]),
  utmSource: optionalTrackingValue,
  utmMedium: optionalTrackingValue,
  utmCampaign: optionalTrackingValue,
  utmTerm: optionalTrackingValue,
  utmContent: optionalTrackingValue,
  referrer: z.string().trim().max(2048).optional().default(""),
  website: z.string().optional().default(""),
});

export const teamSizeSchema = z.object({
  token: z.string().min(1).max(1024),
  teamSize: z.enum(["1 to 10", "11 to 50", "More than 50"]),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type TeamSize = z.infer<typeof teamSizeSchema>["teamSize"];

CREATE TABLE IF NOT EXISTS "waitlist" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "email" text NOT NULL,
  "source" text NOT NULL,
  "utm_source" text DEFAULT '' NOT NULL,
  "utm_medium" text DEFAULT '' NOT NULL,
  "utm_campaign" text DEFAULT '' NOT NULL,
  "utm_term" text DEFAULT '' NOT NULL,
  "utm_content" text DEFAULT '' NOT NULL,
  "referrer" text DEFAULT '' NOT NULL,
  "team_size" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "unsubscribed_at" timestamp with time zone,
  CONSTRAINT "waitlist_source_check" CHECK ("source" IN ('hero', 'footer')),
  CONSTRAINT "waitlist_team_size_check" CHECK (
    "team_size" IS NULL OR "team_size" IN ('1 to 10', '11 to 50', 'More than 50')
  )
);
CREATE UNIQUE INDEX IF NOT EXISTS "waitlist_email_unique" ON "waitlist" ("email");

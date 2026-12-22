# Vocallyx waitlist

The Vocallyx waitlist is a Next.js App Router site deployed at
`https://vocallyx.app`. It uses TypeScript, Tailwind CSS, Neon PostgreSQL with
Drizzle ORM, Zod, Resend, Upstash Redis, and Vercel Analytics.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

1. Install packages:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the service values below.
3. In the Neon SQL editor, run [`db/migrations/0001_waitlist.sql`](./db/migrations/0001_waitlist.sql).
4. Start the site:

   ```sh
   npm run dev
   ```

The page runs at `http://localhost:3000`. The initial database migration is
provided as SQL so it can be reviewed and applied directly in Neon.

## Environment values

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon PostgreSQL connection string with SSL enabled |
| `WAITLIST_TOKEN_SECRET` | At least 32 random bytes for signed team-size and unsubscribe tokens |
| `ADMIN_EXPORT_SECRET` | Secret used as a Bearer token for the CSV export |
| `RESEND_API_KEY` | Resend API key for confirmation email |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST URL for rate limiting |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token |
| `NEXT_PUBLIC_SITE_URL` | Public base URL used in unsubscribe links; set to `https://vocallyx.app` in production |

Generate secrets locally, for example:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

The waitlist is stored even if Resend is unavailable. Email delivery errors are
logged on the server and do not undo a saved signup. The signup API does require
Neon, Upstash, and `WAITLIST_TOKEN_SECRET` to be configured.

## Resend sender verification

1. Add `vocallyx.app` as a sending domain in Resend.
2. Copy the DNS records shown in the Resend domain setup into Name.com DNS.
   Resend may show records for domain verification, DKIM, and SPF. Use the exact
   names and values from your Resend dashboard.
3. Wait for Resend to show the domain as verified.
4. Create an API key in Resend and set it as `RESEND_API_KEY` in your local
   environment and Vercel project settings.

The confirmation email is sent from `hello@vocallyx.app`.

## Vercel deployment

1. Import this repository into Vercel as a Next.js project.
2. Add every production value from `.env.example` in **Project Settings →
   Environment Variables**. Use production values, and add preview/development
   values separately if those deployments need the signup API.
3. Deploy the project.
4. Confirm the Neon migration has been applied and that the production
   environment points at the intended Neon database and Upstash Redis database.
5. Add `vocallyx.app` in **Project Settings → Domains**. Add the `www` domain too
   if it should be used, then choose the preferred canonical domain in Vercel.

## Connect `vocallyx.app` through Name.com DNS

1. Add `vocallyx.app` to the Vercel project first. Vercel will display the DNS
   records needed for that project and any ownership verification record.
2. In Name.com, open the domain's **DNS Records** page.
3. Add the A, CNAME, and/or TXT records shown by Vercel, using the exact host and
   value Vercel displays. For an apex domain, use the record Vercel currently
   recommends for the project; for `www`, use its displayed CNAME target.
4. Remove conflicting records for the same host, but keep unrelated email DNS
   records such as those used by Resend.
5. Save the records, then return to Vercel and wait for the domain status to
   show as valid. DNS changes can take time to appear.
6. If Resend uses this domain, also keep the exact verification, SPF, and DKIM
   records from the Resend dashboard in Name.com.

Do not change nameservers unless the provider explicitly requires it. DNS
record values shown in the Vercel and Resend dashboards are the source of truth.

## Signup flow and security

- `POST /api/waitlist` validates and lowercases email, stores signup source and
  attribution fields, and returns a short-lived signed token. Duplicate email
  addresses receive the same response shape and do not trigger another email.
- `PATCH /api/waitlist` accepts a team size only with the signed token. It only
  fills an unanswered team-size field.
- Signup API requests are limited to five per IP per minute using Upstash.
- The admin export requires `Authorization: Bearer <ADMIN_EXPORT_SECRET>`.
- Confirmation messages contain a signed unsubscribe link. Requests to delete
  waitlist data can be sent to `hello@vocallyx.app` from the signup address.

For example, download an export with:

```sh
curl -H "Authorization: Bearer YOUR_ADMIN_EXPORT_SECRET" \
  https://vocallyx.app/api/admin/export
```

## Checks

```sh
npm test
npm run typecheck
npm run lint
npm run build
```

The privacy page is intentionally marked as a draft for legal review.

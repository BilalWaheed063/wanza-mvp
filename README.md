# AI Website Audit & Proposal Follow-up CRM

A web app for cold outreach to prospects based on automated website audits.

## What it does

1. **Import leads** — add manually or upload a CSV (name, email, phone, company, website).
2. **Audit websites** — server-side fetches each site and scores it (0–100) on:
   - SEO basics (title, meta description, H1, OG tags, canonical, schema)
   - Performance (Google PageSpeed mobile, LCP)
   - Conversion (CTA detection, contact info, analytics)
   - Trust (HTTPS, favicon, viewport, alt text)
3. **Generate proposals** — Lovable AI (Gemini) writes a tailored short email naming the top 2–3 issues.
4. **Approve, send, and follow up** — emails are sent via Resend; follow-ups (3/7/14 days) are auto-scheduled; a Postgres cron job processes scheduled sends every 15 minutes.
5. **Track** — opens, clicks, bounces, replies, and unsubscribes flow back via the Resend webhook.

## Stack

- **TanStack Start** (React + Vite) — file-based routing, server functions, server routes
- **Lovable Cloud** — managed Postgres + Auth + Storage with RLS
- **Lovable AI Gateway** — Gemini for proposal generation
- **Resend** — transactional email (via Lovable connector)
- **Google PageSpeed Insights** — optional, for mobile performance scoring

## Setup

### 1. Authentication

Email/password and Google sign-in are enabled by default. No extra config needed.

### 2. API keys & integrations

| Service | How |
|---|---|
| `LOVABLE_API_KEY` | Auto-provisioned (powers AI proposal generation) |
| `RESEND_API_KEY`  | Connected via the Resend connector (Connectors panel) |
| `GOOGLE_PAGESPEED_API_KEY` | Optional. Get a free key at https://developers.google.com/speed/docs/insights/v5/get-started and add it via project secrets |

Without `GOOGLE_PAGESPEED_API_KEY` the app still runs full HTML heuristic audits — only the Lighthouse-derived performance score is skipped.

### 3. Sending domain (Resend)

By default the app sends `from: onboarding@resend.dev` (Resend test sender). For production:

1. Verify your domain in Resend (`https://resend.com/domains`)
2. Update the From address in `src/lib/email.server.ts` and `src/routes/api/public/cron/daily.ts`

### 4. Webhooks (Resend → opens/clicks/bounces)

In Resend, add a webhook pointing to:

`https://project--2fdd0cda-8354-41e4-aef9-429b0652a423.lovable.app/api/public/webhooks/resend`

Subscribe to: `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained`.

### 5. Cron

Already configured — `pg_cron` runs `audit-crm-daily-send` every 15 minutes, calling `/api/public/cron/daily`. It:

- Picks proposals with status `approved` or `scheduled` and `scheduled_for <= now()`
- Respects per-user daily cap + send window (in Settings)
- Skips weekends unless enabled
- Skips unsubscribed emails
- Sends via Resend, logs events

## Architecture

```
src/
  routes/
    index.tsx              landing page
    auth.tsx               sign in / sign up
    unsubscribe.$token.tsx public one-click unsubscribe
    _authenticated/        protected app (auto-redirects to /auth when signed out)
      route.tsx              layout + sidebar
      dashboard.tsx          KPIs + recent activity
      leads.tsx              list + CSV import + new lead
      leads.$id.tsx          lead detail (Overview / Audit / Proposals / Emails)
      templates.tsx          email template editor
      settings.tsx           profile, sender, send window, daily cap
    api/public/
      cron/daily.ts          pg_cron target
      webhooks/resend.ts     Resend event webhook
      unsubscribe.$token.ts  unsubscribe endpoint
  lib/
    leads.functions.ts     CRUD + CSV import (RLS as user)
    audit.functions.ts     run audit (server-side fetch + heuristics + PageSpeed)
    audit.server.ts        audit engine (no DB)
    proposals.functions.ts AI proposal generation + send
    templates.functions.ts template CRUD
    settings.functions.ts  profile + sender settings
    follow-ups.functions.ts schedule 3 follow-ups after a send
    dashboard.functions.ts KPI aggregations
    ai-gateway.server.ts   Lovable AI Gateway provider
    email.server.ts        Resend send wrapper
```

## Database

- `profiles` — full_name, sender_name, sender_email, signature
- `settings` — daily_send_cap, send_window, weekends_enabled, follow_up_days
- `templates` — name, subject, body_md
- `leads` — name, email, phone, company, website, status, score, unsubscribe_token
- `audits` — issues (jsonb), pagespeed_json, score, summary
- `proposals` — subject, body_md/html, status (draft/approved/scheduled/sent/failed), scheduled_for, follow-up metadata
- `email_events` — sent/delivered/bounced/opened/clicked/replied/unsubscribed/failed
- `unsubscribes` — email, lead_id
- `user_roles` — admin / user

Every table has RLS scoped to `owner_id = auth.uid()`. The service role is used only from the cron handler and webhook handler. Default profile + settings + template are created via an `auth.users` insert trigger.

## Security

- All website fetching, AI calls, and email sending happen server-side
- API keys never touch the browser
- RLS enforced on every user table
- Unsubscribe is one-click and writes a permanent record
- Cron endpoint authenticates via the project anon key (`apikey` header)

## Deploy

Click **Publish** in Lovable. The TanStack Start app deploys to Lovable's edge runtime — no Vercel needed. The cron job runs against the published URL.
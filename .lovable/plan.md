# Audit + Proposal System Upgrade

This is a large, multi-part upgrade. Below is the plan grouped by area. After your approval I'll implement it in phases, starting with the database migration (needs your approval separately) and then the code.

## 1. Database changes (migration)

**`leads` table** (your "contacts"): add columns
- `audit_status` text — `none | pending | running | completed | failed`
- `latest_audit_id` uuid (FK to audits)
- `last_audit_started_at`, `last_audit_completed_at` timestamps

**`audits` table**: add
- `status` (pending/running/completed/failed — replacing free-form values), `error_message`, `started_at`, `completed_at`
- `source_trigger` text: `manual | contact_created | csv_import | proposal_generation | cron | rerun`
- Structured findings JSON: `technical_findings`, `seo_findings`, `design_findings`, `conversion_findings`, `content_findings`, `business_opportunities`, `top_priority_issues`, `recommended_services`

**`proposals` table**: add
- `selected_subject`, `subject_options` (jsonb), `subject_score_reason`
- `quality_score` int, `quality_breakdown` (jsonb)
- `followup_stage` int (0/1/2/3)

## 2. Deeper website analysis (`pagespeed.server.ts` + new `website-analysis.server.ts`)

Keep existing PageSpeed mobile+desktop fetch. Add:
- **SEO checks** from fetched HTML: title length/quality, meta description, H1 count, H2 structure, OG tags, canonical, robots.txt + sitemap.xml fetch, image alt coverage, internal link count, keyword density signals.
- **Design/content heuristics** from homepage HTML: hero text presence, value-prop sentence, trust signals (testimonials/reviews/clients/logos keywords), case studies/portfolio, services clarity (services/what-we-do sections).
- **Conversion checks**: CTA buttons (count + above-fold detection), contact form, phone/tel:, mailto:, WhatsApp, "book a call", sticky CTA hints.
- **Content quality**: word count, who-we-help/why-choose detection, generic-phrase detection, benefit vs feature signals.
- **Business opportunities**: derived from above (e.g. "Slow LCP + no above-fold CTA → likely losing mobile inquiries").

All produced as structured JSON arrays of `{ category, severity, title, detail, impact, recommendation }`.

## 3. Automatic audit triggering

Create `src/lib/audit-queue.server.ts` with `enqueueAuditForLead(leadId, trigger)`:
- Skip if audit `running` already (no duplicates).
- Reuse audit if `completed` within last 7 days (configurable).
- Sets `leads.audit_status = pending`, inserts audit row `pending`, fires the analyzer fire-and-forget, updates row + lead on completion.

Wire it into:
- **Manual lead create** (`leads.functions.ts createLead`)
- **CSV import** (return summary `{ imported, audits_queued }` for toast)
- **`generateProposal`**: if no recent audit → run audit first, then proceed
- **Daily cron** (`/api/public/cron/daily`): before sending first proposal, ensure audit exists
- **"Re-run Audit" button** on audit/lead pages (already partly exists; ensure it bypasses the 7-day reuse)

## 4. Proposal generation upgrade

Rewrite `generateProposal` + `autoDraftProposal`:
- Feed full structured findings (not just PageSpeed) into the AI prompt.
- AI returns JSON: `{ subject_options: [{category, text, reason}] × 8, selected_index, body, observations: [3-5], business_impact, soft_offer }`.
- Body structure follows your Part 5 template but personalized.
- Includes public report URL + PageSpeed verify URL.
- Tone guardrails in system prompt (forbidden phrases list, allowed softer phrasings).

**Subject line generator**: 8 options across the 8 categories you listed, with spam-word blocklist, ≤65 chars, picks best automatically with a reason.

**Quality scoring** (`scoreProposal`): rule-based 0-100 checking:
- mentions company/website (10)
- ≥3 specific findings referenced (20)
- has business impact line (10)
- has soft CTA (10)
- has report link (10)
- has PageSpeed link (10)
- subject passes spam filter + length (15)
- body length 90-220 words (10)
- no forbidden claim phrases (5)

If <75, regenerate once and keep the higher-scoring version. Store score + breakdown.

## 5. Follow-up improvements

Update `follow-ups.functions.ts` to produce 3 distinct templates per audit:
- F1: friendly reminder + one quick win from `top_priority_issues[0]`
- F2: business benefit framing + "priority this month?" question
- F3: polite close, "happy to reconnect later"

Each generated from the same audit JSON so they reference the same findings without repeating proposal body.

## 6. UI updates

**Proposal review page** (`audits.$id.tsx` or proposal view): add
- Selected subject + collapsible list of 8 alternatives with category & reason
- Quality score badge + breakdown popover
- Tabs for Technical / SEO / Design / Conversion / Content findings
- Public report + PageSpeed verify links
- Buttons: Regenerate proposal, Regenerate subjects only, Edit manually, Send

**Lead detail page** (`leads.$id.tsx`): add
- Audit status pill (pending/running spinner / completed / failed)
- "Run Audit" / "Re-run Audit" / "Generate Proposal" buttons reacting to status
- Error message + retry on failure

**Leads list**: small audit-status indicator column.

## 7. Daily cron update

`/api/public/cron/daily` flow becomes:
1. Find leads due for first proposal
2. Ensure recent audit (run if missing, wait briefly, skip lead if still running)
3. Generate proposal with full findings
4. Generate 8 subjects → pick best
5. Send + log + schedule F1
6. For already-contacted leads at follow-up stage 1/2/3, send appropriate follow-up
7. Never send proposal without at least attempting audit; on audit failure, send a "limited data" variant with safe observations only

## Technical notes

- All AI calls keep using existing Lovable AI Gateway (`google/gemini-3-flash-preview` for body, fast tier for subjects).
- Findings JSON kept stable so future UI changes don't need data migration.
- No breaking changes to existing audit rows: new columns nullable, old reads still work.
- Audit fire-and-forget uses `waitUntil`-style background (since serverless Workers don't keep handlers alive, we'll use a synchronous-with-timeout pattern: kick analyze, return immediately; the analyze itself updates the row when done. For CSV import with many leads, queue rows as `pending` and let the daily cron drain them — plus an on-demand "process pending audits" cron endpoint we can hit every few minutes).
- Add `pg_cron` job every 5 min to drain pending audits (≤10 at a time) so background work actually runs.

## Phased delivery

1. **Migration** (you approve) — schema changes above
2. **Analysis engine** — extend pagespeed.server.ts + new website-analysis.server.ts
3. **Audit queue + auto-trigger wiring** — leads create, CSV, proposal, cron
4. **Proposal generator + subject generator + scoring**
5. **Follow-up rewrite**
6. **UI updates**
7. **Cron updates + pending-audit drain endpoint**

Reply with **approve** to proceed, or tell me what to change. I'll start with the migration (which you'll review separately) and then move through phases.

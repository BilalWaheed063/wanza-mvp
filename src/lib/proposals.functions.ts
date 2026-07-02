import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { marked } from "marked";
import { pickBestSubject, scoreProposalQuality, type SubjectOption } from "./proposal-quality";
import { sendEmailViaResend, sendEmailViaSmtp } from "./email.server";

function fillTemplate(tpl: string, vars: Record<string, string>): string {
  return tpl.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => vars[k] ?? "");
}

function buildPublicReportUrl(slug?: string | null) {
  if (!slug) return null;
  const base = (process.env.SITE_URL || process.env.VITE_SITE_URL || "").replace(/\/$/, "");
  return base ? `${base}/public-report/${slug}` : `/public-report/${slug}`;
}

function collectFindings(audit: any, max = 6): string[] {
  const buckets = [
    audit.top_priority_issues,
    audit.technical_findings,
    audit.seo_findings,
    audit.design_findings,
    audit.conversion_findings,
    audit.content_findings,
    audit.business_opportunities,
    audit.issues,
    audit.top_issues,
  ];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const b of buckets) {
    if (!Array.isArray(b)) continue;
    for (const item of b) {
      const title = item?.title || item?.detail;
      if (!title) continue;
      const key = String(title).toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const sev = item?.severity ? `[${String(item.severity).toUpperCase()}] ` : "";
      const cat = item?.category ? ` (${item.category})` : "";
      const detail = item?.detail ? ` — ${item.detail}` : "";
      out.push(`${sev}${title}${cat}${detail}`);
      if (out.length >= max) return out;
    }
  }
  return out;
}

async function generateProposalContent(args: {
  lead: any;
  audit: any;
  profile: any;
  tone?: string;
  apiKey: string;
}): Promise<{
  subject_options: SubjectOption[];
  selected_subject: string;
  subject_score_reason: string;
  body_md: string;
  observations: string[];
}> {
  const { generateGeminiText } = await import("./ai-gateway.server");

  const findings = collectFindings(args.audit, 8);
  const services = (args.audit.recommended_services as string[] | null) ?? [];
  const signals = args.audit.mobile_raw?.metrics || {};
  const firstName = (args.lead.name ?? "").split(" ")[0] || "there";
  const senderName = args.profile?.sender_name || args.profile?.full_name || "the team";
  const company = args.lead.company || args.lead.name || args.lead.website || "your business";
  const verifyUrl = args.audit.pagespeed_verify_url || "";
  const reportUrl = buildPublicReportUrl(args.audit.public_report_slug);

  const auditLimited = args.audit.status !== "complete";

  const system = `You are a senior B2B consultant who writes very short, useful, non-spammy outreach emails for a web agency. Tone: ${args.tone ?? "consultative, warm, confident"}.
Hard rules:
- 110–180 words of plain prose. No markdown, no bullet lists in the body, no emojis.
- Reference the prospect's company or website by name and 3 SPECIFIC, non-generic observations.
- Frame issues as opportunities, not criticism. Forbidden phrasings: "your website is bad", "many issues", "we guarantee", "serious problems". Prefer: "I noticed a few quick wins", "a few areas could create a stronger first impression".
- ALWAYS include the public audit report URL and the Google PageSpeed verify URL exactly as provided, unmodified.
- End with one soft CTA (a 15-min call or a short improvement plan).
- ${auditLimited ? "Audit data is limited — only mention safe, conservative observations and avoid PageSpeed specifics." : "Use specific findings from the audit data."}
Generate 8 subject line options across these categories, one per category, each ≤65 characters, human and professional, no spam words (free, guaranteed, urgent, limited offer, act now, 100%, instant), no ALL CAPS, no clickbait, no template placeholders:
  1) Curiosity-based
  2) Website audit based
  3) Business improvement based
  4) Quick win based
  5) Soft personalized
  6) Conversion focused
  7) SEO/performance focused
  8) Direct professional
Return STRICT JSON only — no prose around it — matching this shape:
{"subject_options":[{"category":"curiosity","text":"...","reason":"why this works"} , ...8 items],"observations":["...","...","..."],"body":"plain text email body with \\n line breaks"}`;

  const prompt = `Prospect first name: ${firstName}
Company: ${company}
Website: ${args.lead.website}
Sender: ${senderName}

Audit score: ${args.audit.score ?? "—"}/100
Mobile performance: ${args.audit.performance_score ?? "—"}
Desktop performance: ${args.audit.desktop_score ?? "—"}
SEO: ${args.audit.seo_score ?? "—"} / Accessibility: ${args.audit.accessibility_score ?? "—"} / Best practices: ${args.audit.best_practices_score ?? "—"}
Core metrics: LCP ${signals.lcp_ms ?? "—"}ms, CLS ${signals.cls ?? "—"}, TBT ${signals.tbt_ms ?? "—"}ms
Recommended services: ${services.join(", ") || "—"}

Findings (use 3–5 most impactful, mix categories):
${findings.map((f) => `- ${f}`).join("\n") || "- Limited audit data available."}

URLs to include verbatim in the email body:
- Public audit report: ${reportUrl ?? "(unavailable)"}
- Google PageSpeed verify: ${verifyUrl || "(unavailable)"}

Write the email body following this structure (but rewrite in your own words, do NOT echo it):
"Hi ${firstName},
I had a quick look at ${company}'s website and noticed a few areas where it could create a stronger first impression and generate more inquiries.
A few quick observations:
- <observation 1>
- <observation 2>
- <observation 3>
The main opportunity I see is not just technical performance, but how the site communicates trust, services, and next steps.
I also put together a quick public audit here: ${reportUrl ?? ""}
You can verify the technical performance on Google PageSpeed: ${verifyUrl || ""}
If helpful, I can share a short improvement plan covering what I'd fix first.
Best,
${senderName}"
The observations bullets above are the ONLY place in the body where 3 dash-bullets are allowed; the rest of the body must be plain prose.`;

  const { text } = await generateGeminiText({
    apiKey: args.apiKey,
    system,
    prompt,
  });

  let parsed: any;
  try {
    const m = text.match(/\{[\s\S]*\}/);
    parsed = JSON.parse(m ? m[0] : text);
  } catch {
    throw new Error("AI returned an unparseable response. Try again.");
  }

  let subject_options: SubjectOption[] = Array.isArray(parsed.subject_options)
    ? parsed.subject_options.slice(0, 8).map((o: any) => ({
        category: String(o.category || "").slice(0, 40),
        text: String(o.text || "").slice(0, 120),
        reason: o.reason ? String(o.reason).slice(0, 240) : undefined,
      }))
    : [];
  if (subject_options.length === 0) {
    subject_options = [
      { category: "direct", text: `A few website ideas for ${company}`, reason: "fallback" },
    ];
  }
  const { index: bestIdx, reason: bestReason } = pickBestSubject(subject_options);
  const selected_subject = subject_options[bestIdx].text;

  const body_md = String(parsed.body || "").trim();
  const observations: string[] = Array.isArray(parsed.observations)
    ? parsed.observations
        .map((s: any) => String(s))
        .filter(Boolean)
        .slice(0, 6)
    : [];

  return {
    subject_options,
    selected_subject,
    subject_score_reason: bestReason,
    body_md,
    observations,
  };
}

export const generateProposal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { leadId: string; auditId?: string; templateId?: string; tone?: string }) =>
    z
      .object({
        leadId: z.string().uuid(),
        auditId: z.string().uuid().optional(),
        templateId: z.string().uuid().optional(),
        tone: z.enum(["friendly", "direct", "consultative"]).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { getGeminiApiKey } = await import("./ai-gateway.server");
    const key = getGeminiApiKey(true);

    const { data: lead } = await context.supabase
      .from("leads")
      .select("*")
      .eq("id", data.leadId)
      .maybeSingle();
    if (!lead) throw new Error("Lead not found");

    let audit = null as any;
    if (data.auditId) {
      const r = await context.supabase
        .from("audits")
        .select("*")
        .eq("id", data.auditId)
        .maybeSingle();
      audit = r.data;
    } else {
      const r = await context.supabase
        .from("audits")
        .select("*")
        .eq("lead_id", lead.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      audit = r.data;
    }

    // Auto-run an audit if missing, so the user can click "Generate proposal" without a prior step.
    if (!audit && lead.website) {
      const { ensureRecentAuditForLead } = await import("./audits.functions");
      audit = await ensureRecentAuditForLead(
        context.supabase,
        context.userId,
        lead.id,
        "proposal_generation",
      );
    }
    if (!audit)
      throw new Error(
        "Could not produce an audit (no website on lead, or audit failed). Add a website URL and try again.",
      );

    const { data: profile } = await context.supabase
      .from("profiles")
      .select("*")
      .eq("id", context.userId)
      .maybeSingle();

    // Generate proposal content (with quality-driven regeneration).
    const verifyUrl = audit.pagespeed_verify_url || "";
    const reportUrl = buildPublicReportUrl(audit.public_report_slug);

    const first = await generateProposalContent({
      lead,
      audit,
      profile,
      tone: data.tone,
      apiKey: key,
    });
    let chosen = first;
    let firstQuality = scoreProposalQuality({
      subject: first.selected_subject,
      body: first.body_md,
      lead,
      observations: first.observations,
      reportUrl,
      verifyUrl,
    });
    let quality = firstQuality;
    if (firstQuality.score < 75) {
      try {
        const second = await generateProposalContent({
          lead,
          audit,
          profile,
          tone: data.tone,
          apiKey: key,
        });
        const secondQuality = scoreProposalQuality({
          subject: second.selected_subject,
          body: second.body_md,
          lead,
          observations: second.observations,
          reportUrl,
          verifyUrl,
        });
        if (secondQuality.score > firstQuality.score) {
          chosen = second;
          quality = secondQuality;
        }
      } catch {
        // keep the first attempt if regeneration fails
      }
    }

    const subject = chosen.selected_subject.slice(0, 200);
    const bodyMd = chosen.body_md;
    const bodyHtml = await marked.parse(bodyMd);

    const { data: proposal, error } = await context.supabase
      .from("proposals")
      .insert({
        lead_id: lead.id,
        audit_id: audit.id,
        owner_id: context.userId,
        subject,
        selected_subject: subject,
        subject_options: chosen.subject_options as any,
        subject_score_reason: chosen.subject_score_reason,
        quality_score: quality.score,
        quality_breakdown: quality.breakdown as any,
        body_md: bodyMd,
        body_html: bodyHtml,
        status: "draft",
      })
      .select()
      .single();
    if (error) throw new Error(error.message);

    await context.supabase.from("leads").update({ status: "proposed" }).eq("id", lead.id);
    return proposal;
  });

/**
 * Regenerate ONLY the 8 subject options for an existing proposal and re-select the best.
 * The proposal body stays unchanged.
 */
export const regenerateProposalSubjects = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { getGeminiApiKey } = await import("./ai-gateway.server");
    const key = getGeminiApiKey(true);

    const { data: proposal } = await context.supabase
      .from("proposals")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (!proposal) throw new Error("Proposal not found");
    const { data: lead } = await context.supabase
      .from("leads")
      .select("*")
      .eq("id", proposal.lead_id)
      .maybeSingle();
    if (!lead) throw new Error("Lead not found");
    const { data: audit } = proposal.audit_id
      ? await context.supabase.from("audits").select("*").eq("id", proposal.audit_id).maybeSingle()
      : { data: null };

    const { generateGeminiText } = await import("./ai-gateway.server");

    const company = lead.company || lead.name || lead.website || "your business";
    const findings = audit ? collectFindings(audit, 5) : [];
    const system = `Return STRICT JSON ONLY: {"subject_options":[{"category":"curiosity","text":"...","reason":"..."} ...8 items]}.
Generate 8 subject lines across categories: curiosity, audit, business-improvement, quick-win, soft-personalized, conversion, seo-performance, direct-professional.
Rules: ≤65 chars, no spam words (free, guaranteed, urgent, limited offer, act now, 100%, instant), no ALL CAPS, no fake clickbait, human and professional, no template placeholders.`;
    const prompt = `Company: ${company}
Website: ${lead.website}
Top findings:
${findings.map((f) => `- ${f}`).join("\n") || "- (no detailed audit)"}`;
    const { text } = await generateGeminiText({
      apiKey: key,
      system,
      prompt,
    });
    let opts: SubjectOption[] = [];
    try {
      const m = text.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(m ? m[0] : text);
      opts = (parsed.subject_options || []).slice(0, 8).map((o: any) => ({
        category: String(o.category || ""),
        text: String(o.text || "").slice(0, 120),
        reason: o.reason ? String(o.reason).slice(0, 240) : undefined,
      }));
    } catch {
      throw new Error("Could not parse subject options.");
    }
    if (!opts.length) throw new Error("Empty subject options.");
    const { index, reason } = pickBestSubject(opts);
    const subject = opts[index].text;
    const { data: row, error } = await context.supabase
      .from("proposals")
      .update({
        subject,
        selected_subject: subject,
        subject_options: opts as any,
        subject_score_reason: reason,
      })
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const updateProposal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        subject: z.string().trim().min(1).max(200).optional(),
        body_md: z.string().trim().min(1).max(20000).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const patch: any = {};
    if (data.subject) patch.subject = data.subject;
    if (data.body_md) {
      patch.body_md = data.body_md;
      patch.body_html = await marked.parse(data.body_md);
    }
    const { data: row, error } = await context.supabase
      .from("proposals")
      .update(patch)
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const approveProposal = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; scheduledFor?: string | null }) =>
    z
      .object({
        id: z.string().uuid(),
        scheduledFor: z.string().datetime().nullable().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("proposals")
      .update({
        status: data.scheduledFor ? "scheduled" : "approved",
        scheduled_for: data.scheduledFor ?? new Date().toISOString(),
        approved_at: new Date().toISOString(),
      })
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return row;
  });

export const sendProposalNow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { sendEmailViaResend, buildEmailHtml, getCompanyFromAddress, getCompanyReplyTo } =
      await import("./email.server");

    const { data: proposal } = await context.supabase
      .from("proposals")
      .select("*")
      .eq("id", data.id)
      .maybeSingle();
    if (!proposal) throw new Error("Proposal not found");
    const { data: lead } = await context.supabase
      .from("leads")
      .select("*")
      .eq("id", proposal.lead_id)
      .maybeSingle();
    if (!lead) throw new Error("Lead not found");

    const { data: unsub } = await context.supabase
      .from("unsubscribes")
      .select("id")
      .eq("email", lead.email)
      .eq("owner_id", context.userId)
      .maybeSingle();
    if (unsub) throw new Error("This email is unsubscribed");

    const { data: profile } = await context.supabase
      .from("profiles")
      .select("*")
      .eq("id", context.userId)
      .maybeSingle();
    const { data: settings } = await context.supabase
      .from("settings")
      .select("*")
      .eq("owner_id", context.userId)
      .maybeSingle();

    const origin = (
      process.env.SITE_URL ||
      process.env.VITE_SITE_URL ||
      "https://app.lovable.dev"
    ).replace(/\/$/, "");
    const unsubUrl = `${origin}/unsubscribe/${lead.unsubscribe_token}`;
    let audit: any = null;
    if (proposal.audit_id) {
      const r = await context.supabase
        .from("audits")
        .select("final_screenshot, public_report_slug, pagespeed_verify_url")
        .eq("id", proposal.audit_id)
        .maybeSingle();
      audit = r.data;
    }
    const reportUrl = audit?.public_report_slug
      ? `${origin}/public-report/${audit.public_report_slug}`
      : null;
    const html = buildEmailHtml(
      proposal.body_html,
      unsubUrl,
      settings?.signature ?? profile?.signature,
      {
        screenshotUrl: audit?.final_screenshot ?? null,
        reportUrl,
        verifyUrl: audit?.pagespeed_verify_url ?? null,
      },
    );

    const fromAddress = getCompanyFromAddress(profile?.sender_name || profile?.full_name);
    const replyTo = getCompanyReplyTo(profile?.sender_email);

    try {
      const { id: resendId } = await sendEmailViaResend({
        from: fromAddress,
        to: lead.email,
        subject: proposal!.subject,
        html,
        text: proposal!.body_md,
        replyTo,
        headers: { "List-Unsubscribe": `<${unsubUrl}>` },
      });
      const now = new Date().toISOString();
      await context.supabase
        .from("proposals")
        .update({ status: "sent", sent_at: now, resend_id: resendId })
        .eq("id", proposal.id);
      await context.supabase
        .from("leads")
        .update({ status: "contacted", last_contacted_at: now })
        .eq("id", lead.id);
      await context.supabase.from("email_events").insert({
        proposal_id: proposal.id,
        lead_id: lead.id,
        owner_id: context.userId,
        type: "sent",
        payload: { resend_id: resendId } as any,
      });
      return { ok: true, resendId };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      await context.supabase
        .from("proposals")
        .update({ status: "failed", error: msg })
        .eq("id", proposal.id);
      await context.supabase.from("email_events").insert({
        proposal_id: proposal.id,
        lead_id: lead.id,
        owner_id: context.userId,
        type: "failed",
        payload: { error: msg } as any,
      });
      throw e;
    }
  });

export { fillTemplate };

/**
 * Bulk send proposals for a list of lead IDs.
 * For each lead: ensures a draft proposal exists (generating one if needed),
 * then approves+sends it and schedules follow-ups. Errors per-lead are captured.
 */
export const bulkSendProposals = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { leadIds: string[] }) =>
    z.object({ leadIds: z.array(z.string().uuid()).min(1).max(50) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { sendEmailViaResend, buildEmailHtml, getCompanyFromAddress, getCompanyReplyTo } =
      await import("./email.server");
    const { getGeminiApiKey } = await import("./ai-gateway.server");
    const key = getGeminiApiKey(false);

    const results: Array<{ leadId: string; ok: boolean; error?: string; proposalId?: string }> = [];
    const { data: profile } = await context.supabase
      .from("profiles")
      .select("*")
      .eq("id", context.userId)
      .maybeSingle();
    const { data: settings } = await context.supabase
      .from("settings")
      .select("*")
      .eq("owner_id", context.userId)
      .maybeSingle();
    const origin = (
      process.env.SITE_URL ||
      process.env.VITE_SITE_URL ||
      "https://app.lovable.dev"
    ).replace(/\/$/, "");
    const fromAddress = getCompanyFromAddress(profile?.sender_name || profile?.full_name);
    const replyTo = getCompanyReplyTo(profile?.sender_email);

    for (const leadId of data.leadIds) {
      try {
        const { data: lead } = await context.supabase
          .from("leads")
          .select("*")
          .eq("id", leadId)
          .maybeSingle();
        if (!lead) throw new Error("Lead not found");

        const { data: unsub } = await context.supabase
          .from("unsubscribes")
          .select("id")
          .eq("email", lead.email)
          .eq("owner_id", context.userId)
          .maybeSingle();
        if (unsub) throw new Error("Unsubscribed");

        // Find existing draft proposal (non-followup).
        let { data: proposal } = await context.supabase
          .from("proposals")
          .select("*")
          .eq("lead_id", leadId)
          .eq("is_follow_up", false)
          .in("status", ["draft"])
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        // None? Generate one inline.
        if (!proposal) {
          if (!key) throw new Error("GEMINI_API_KEY missing");
          const { ensureRecentAuditForLead } = await import("./audits.functions");
          let audit: any = null;
          if (lead.website) {
            audit = await ensureRecentAuditForLead(
              context.supabase,
              context.userId,
              leadId,
              "bulk_send",
            );
          }
          if (!audit) throw new Error("No audit available");
          const content = await generateProposalContent({ lead, audit, profile, apiKey: key });
          const quality = scoreProposalQuality({
            subject: content.selected_subject,
            body: content.body_md,
            lead,
            observations: content.observations,
            reportUrl: buildPublicReportUrl(audit.public_report_slug),
            verifyUrl: audit.pagespeed_verify_url || "",
          });
          const bodyHtmlGen = await marked.parse(content.body_md);
          const { data: inserted, error: insErr } = await context.supabase
            .from("proposals")
            .insert({
              lead_id: lead.id,
              audit_id: audit.id,
              owner_id: context.userId,
              subject: content.selected_subject,
              selected_subject: content.selected_subject,
              subject_options: content.subject_options as any,
              subject_score_reason: content.subject_score_reason,
              quality_score: quality.score,
              quality_breakdown: quality.breakdown as any,
              body_md: content.body_md,
              body_html: bodyHtmlGen,
              status: "draft",
            })
            .select()
            .single();
          if (insErr) throw new Error(insErr.message);
          proposal = inserted;
          await context.supabase.from("leads").update({ status: "proposed" }).eq("id", lead.id);
        }

        // Build email with screenshot.
        let auditMeta: any = null;
        if (proposal!.audit_id) {
          const r = await context.supabase
            .from("audits")
            .select("final_screenshot, public_report_slug, pagespeed_verify_url")
            .eq("id", proposal!.audit_id)
            .maybeSingle();
          auditMeta = r.data;
        }
        const unsubUrl = `${origin}/unsubscribe/${lead.unsubscribe_token}`;
        const reportUrl = auditMeta?.public_report_slug
          ? `${origin}/public-report/${auditMeta.public_report_slug}`
          : null;
        const html = buildEmailHtml(
          proposal!.body_html,
          unsubUrl,
          settings?.signature ?? profile?.signature,
          {
            screenshotUrl: auditMeta?.final_screenshot ?? null,
            reportUrl,
            verifyUrl: auditMeta?.pagespeed_verify_url ?? null,
          },
        );

        const { id: resendId } = await sendEmailViaSmtp({
          from: fromAddress,
          to: lead.email,
          subject: proposal!.subject,
          html,
          text: proposal!.body_md,
          replyTo,
          headers: { "List-Unsubscribe": `<${unsubUrl}>` },
        });
        const now = new Date().toISOString();
        await context.supabase
          .from("proposals")
          .update({
            status: "sent",
            sent_at: now,
            resend_id: resendId,
            approved_at: now,
            scheduled_for: now,
          })
          .eq("id", proposal!.id);
        await context.supabase
          .from("leads")
          .update({ status: "contacted", last_contacted_at: now })
          .eq("id", lead.id);
        await context.supabase.from("email_events").insert({
          proposal_id: proposal!.id,
          lead_id: lead.id,
          owner_id: context.userId,
          type: "sent",
          payload: { resend_id: resendId, bulk: true } as any,
        });

        // Schedule follow-ups inline (replicates follow-ups.functions logic).
        try {
          const days = (settings?.follow_up_days as number[] | null) ?? [3, 7, 14];
          const firstName = (lead.name ?? "").split(" ")[0] || "there";
          const company = lead.company || lead.name || lead.website || "your site";
          const senderName = profile?.sender_name || profile?.full_name || "the team";
          const followupRows = days.slice(0, 3).map((d, i) => {
            const when = new Date();
            when.setDate(when.getDate() + d);
            const step = (i + 1) as 1 | 2 | 3;
            const subject =
              step === 1
                ? `Re: ${proposal!.subject}`
                : step === 2
                  ? `Quick question on ${company}'s website`
                  : `Closing the loop — ${company}`;
            const body =
              step === 1
                ? `Hi ${firstName},\n\nJust floating this back to the top of your inbox in case it got buried.\n\nWould it be useful if I sent over a short improvement plan?\n\nBest,\n${senderName}`
                : step === 2
                  ? `Hi ${firstName},\n\nIs improving the website something on your radar in the next month or two?\n\nIf it's not the right time, no problem — happy to reconnect later.\n\nBest,\n${senderName}`
                  : `Hi ${firstName},\n\nJust closing the loop politely. If website improvements come up later, feel free to reply to this thread.\n\n${senderName}`;
            return {
              lead_id: lead.id,
              owner_id: context.userId,
              parent_proposal_id: proposal!.id,
              is_follow_up: true,
              follow_up_step: step,
              followup_stage: step,
              subject,
              body_md: body,
              body_html: `<p>${body.replace(/\n/g, "<br>")}</p>`,
              status: "scheduled" as const,
              scheduled_for: when.toISOString(),
              audit_id: proposal!.audit_id,
            };
          });
          if (followupRows.length) {
            await context.supabase.from("proposals").insert(followupRows);
          }
        } catch {
          // best-effort
        }

        results.push({ leadId, ok: true, proposalId: proposal!.id });
      } catch (e: any) {
        results.push({ leadId, ok: false, error: e?.message || String(e) });
      }
    }
    return {
      results,
      sent: results.filter((r) => r.ok).length,
      failed: results.filter((r) => !r.ok).length,
    };
  });

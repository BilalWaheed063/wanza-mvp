import { marked } from "marked";
import { ensureRecentAuditForLead } from "./audits.functions";
import { pickBestSubject, scoreProposalQuality, type SubjectOption } from "./proposal-quality";

type SupabaseLike = any;

/**
 * Ensure a fresh-enough audit exists for the lead. Re-uses one if completed in the last 7 days.
 * Returns the audit row or null.
 */
export async function autoAuditLead(
  supabase: SupabaseLike,
  userId: string,
  leadId: string,
  trigger: string = "contact_created",
) {
  return ensureRecentAuditForLead(supabase, userId, leadId, trigger);
}

function buildPublicReportUrl(slug?: string | null) {
  if (!slug) return null;
  const base = (process.env.SITE_URL || process.env.VITE_SITE_URL || "").replace(/\/$/, "");
  return base ? `${base}/public-report/${slug}` : `/public-report/${slug}`;
}

function collectFindingsForAuto(audit: any, max = 6): string[] {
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
      out.push(`${sev}${title}${item?.detail ? ` — ${item.detail}` : ""}`);
      if (out.length >= max) return out;
    }
  }
  return out;
}

/**
 * Generate a short, personalized proposal DRAFT from the latest audit for a lead.
 * Returns the inserted draft proposal, or null on failure.
 */
export async function autoDraftProposal(supabase: SupabaseLike, userId: string, leadId: string) {
  try {
    const { getGeminiApiKey, generateGeminiText } = await import("./ai-gateway.server");
    const key = getGeminiApiKey(false);
    if (!key) return null;

    const { data: lead } = await supabase.from("leads").select("*").eq("id", leadId).maybeSingle();
    if (!lead) return null;

    const { data: audit } = await supabase
      .from("audits")
      .select("*")
      .eq("lead_id", lead.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!audit) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    const findings = collectFindingsForAuto(audit, 6);
    const firstName = (lead.name ?? "").split(" ")[0] || "there";
    const senderName = profile?.sender_name || profile?.full_name || "the team";
    const company = lead.company || lead.name || lead.website || "your business";
    const verifyUrl = audit.pagespeed_verify_url || "";
    const reportUrl = buildPublicReportUrl(audit.public_report_slug);
    const auditLimited = audit.status !== "complete";

    const system = `You write short, warm, useful cold outreach emails for a web agency. Tone: consultative, low-pressure.
Rules:
- 110–180 words, plain prose with a single 3-bullet observations block. No emojis. No markdown headings.
- Reference the company by name and include 3 SPECIFIC, non-generic observations from the audit.
- Forbidden phrasings: "your website is bad", "many issues", "we guarantee", "serious problems". Prefer "a few quick wins", "could create a stronger first impression".
- Always include the public audit report URL and the Google PageSpeed verify URL exactly as provided.
- End with one soft CTA (short improvement plan / 15-min call).
- ${auditLimited ? "Audit data is limited — keep observations safe and conservative; no PageSpeed specifics." : "Use specific findings."}
Generate 8 subject options across these categories: curiosity, audit, business-improvement, quick-win, soft-personalized, conversion, seo-performance, direct-professional. Each ≤65 chars, no spam words (free, guaranteed, urgent, limited offer, act now, 100%, instant), no ALL CAPS, no clickbait, no template placeholders.
Return STRICT JSON only matching: {"subject_options":[{"category":"...","text":"...","reason":"..."} ×8],"observations":["...","...","..."],"body":"..."}`;

    const prompt = `Prospect first name: ${firstName}
Company: ${company}
Website: ${lead.website}
Sender: ${senderName}
Audit score: ${audit.score ?? "—"}/100
Findings:
${findings.map((f) => `- ${f}`).join("\n") || "- Limited audit data."}

URLs to include verbatim:
- Public audit report: ${reportUrl ?? "(unavailable)"}
- Google PageSpeed verify: ${verifyUrl || "(unavailable)"}`;

    const { text } = await generateGeminiText({
      apiKey: key,
      system,
      prompt,
    });

    let parsed: any;
    try {
      const m = text.match(/\{[\s\S]*\}/);
      parsed = JSON.parse(m ? m[0] : text);
    } catch {
      return null;
    }

    const subject_options: SubjectOption[] = Array.isArray(parsed.subject_options)
      ? parsed.subject_options.slice(0, 8).map((o: any) => ({
          category: String(o.category || ""),
          text: String(o.text || "").slice(0, 120),
          reason: o.reason ? String(o.reason).slice(0, 240) : undefined,
        }))
      : [{ category: "direct", text: `A few website ideas for ${company}` }];
    const { index, reason } = pickBestSubject(subject_options);
    const subject = subject_options[index].text.slice(0, 200);
    const bodyMd = String(parsed.body || "").trim();
    if (!bodyMd) return null;
    const observations: string[] = Array.isArray(parsed.observations)
      ? parsed.observations.map((s: any) => String(s)).slice(0, 6)
      : [];
    const quality = scoreProposalQuality({
      subject,
      body: bodyMd,
      lead,
      observations,
      reportUrl,
      verifyUrl,
    });
    const bodyHtml = await marked.parse(bodyMd);

    const { data: proposal } = await supabase
      .from("proposals")
      .insert({
        lead_id: lead.id,
        audit_id: audit.id,
        owner_id: userId,
        subject,
        selected_subject: subject,
        subject_options: subject_options as any,
        subject_score_reason: reason,
        quality_score: quality.score,
        quality_breakdown: quality.breakdown as any,
        body_md: bodyMd,
        body_html: bodyHtml,
        status: "draft",
      })
      .select()
      .single();

    await supabase.from("leads").update({ status: "proposed" }).eq("id", lead.id);
    return proposal;
  } catch (e) {
    console.error("autoDraftProposal failed", leadId, e);
    return null;
  }
}

export async function autoAuditAndDraft(supabase: SupabaseLike, userId: string, leadId: string) {
  const audit = await autoAuditLead(supabase, userId, leadId, "contact_created");
  if (!audit) return { audit: null, proposal: null };
  const proposal = await autoDraftProposal(supabase, userId, leadId);
  return { audit, proposal };
}

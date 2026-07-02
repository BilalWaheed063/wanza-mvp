import { l as createServerFn } from "./esm-9EjmF9OT.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DZO41X7i.mjs";
import { a as objectType, o as stringType, r as enumType, t as arrayType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-TAUNrjZd.mjs";
import { n as scoreProposalQuality, t as pickBestSubject } from "./proposal-quality-XUd6oj48.mjs";
import { t as g } from "../_libs/marked.mjs";
import { sendEmailViaSmtp } from "./email.server-eLN51J9j.mjs";
import process from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/proposals.functions-CPwrbLfZ.js
function buildPublicReportUrl(slug) {
	if (!slug) return null;
	const base = (process.env.SITE_URL || process.env.VITE_SITE_URL || "").replace(/\/$/, "");
	return base ? `${base}/public-report/${slug}` : `/public-report/${slug}`;
}
function collectFindings(audit, max = 6) {
	const buckets = [
		audit.top_priority_issues,
		audit.technical_findings,
		audit.seo_findings,
		audit.design_findings,
		audit.conversion_findings,
		audit.content_findings,
		audit.business_opportunities,
		audit.issues,
		audit.top_issues
	];
	const out = [];
	const seen = /* @__PURE__ */ new Set();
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
async function generateProposalContent(args) {
	const { generateGeminiText } = await import("./ai-gateway.server-1QmkaHME.mjs");
	const findings = collectFindings(args.audit, 8);
	const services = args.audit.recommended_services ?? [];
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
		prompt
	});
	let parsed;
	try {
		const m = text.match(/\{[\s\S]*\}/);
		parsed = JSON.parse(m ? m[0] : text);
	} catch {
		throw new Error("AI returned an unparseable response. Try again.");
	}
	let subject_options = Array.isArray(parsed.subject_options) ? parsed.subject_options.slice(0, 8).map((o) => ({
		category: String(o.category || "").slice(0, 40),
		text: String(o.text || "").slice(0, 120),
		reason: o.reason ? String(o.reason).slice(0, 240) : void 0
	})) : [];
	if (subject_options.length === 0) subject_options = [{
		category: "direct",
		text: `A few website ideas for ${company}`,
		reason: "fallback"
	}];
	const { index: bestIdx, reason: bestReason } = pickBestSubject(subject_options);
	const selected_subject = subject_options[bestIdx].text;
	const body_md = String(parsed.body || "").trim();
	const observations = Array.isArray(parsed.observations) ? parsed.observations.map((s) => String(s)).filter(Boolean).slice(0, 6) : [];
	return {
		subject_options,
		selected_subject,
		subject_score_reason: bestReason,
		body_md,
		observations
	};
}
var generateProposal_createServerFn_handler = createServerRpc({
	id: "90cab02f3b0a3882d88ec8ea93df58c71e7ccb1bafad3e8d23ac161285842783",
	name: "generateProposal",
	filename: "src/lib/proposals.functions.ts"
}, (opts) => generateProposal.__executeServer(opts));
var generateProposal = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	leadId: stringType().uuid(),
	auditId: stringType().uuid().optional(),
	templateId: stringType().uuid().optional(),
	tone: enumType([
		"friendly",
		"direct",
		"consultative"
	]).optional()
}).parse(d)).handler(generateProposal_createServerFn_handler, async ({ data, context }) => {
	const { getGeminiApiKey } = await import("./ai-gateway.server-1QmkaHME.mjs");
	const key = getGeminiApiKey(true);
	const { data: lead } = await context.supabase.from("leads").select("*").eq("id", data.leadId).maybeSingle();
	if (!lead) throw new Error("Lead not found");
	let audit = null;
	if (data.auditId) audit = (await context.supabase.from("audits").select("*").eq("id", data.auditId).maybeSingle()).data;
	else audit = (await context.supabase.from("audits").select("*").eq("lead_id", lead.id).order("created_at", { ascending: false }).limit(1).maybeSingle()).data;
	if (!audit && lead.website) {
		const { ensureRecentAuditForLead } = await import("./audits.functions-DmFge4i8.mjs").then((n) => n.n);
		audit = await ensureRecentAuditForLead(context.supabase, context.userId, lead.id, "proposal_generation");
	}
	if (!audit) throw new Error("Could not produce an audit (no website on lead, or audit failed). Add a website URL and try again.");
	const { data: profile } = await context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle();
	const verifyUrl = audit.pagespeed_verify_url || "";
	const reportUrl = buildPublicReportUrl(audit.public_report_slug);
	const first = await generateProposalContent({
		lead,
		audit,
		profile,
		tone: data.tone,
		apiKey: key
	});
	let chosen = first;
	let firstQuality = scoreProposalQuality({
		subject: first.selected_subject,
		body: first.body_md,
		lead,
		observations: first.observations,
		reportUrl,
		verifyUrl
	});
	let quality = firstQuality;
	if (firstQuality.score < 75) try {
		const second = await generateProposalContent({
			lead,
			audit,
			profile,
			tone: data.tone,
			apiKey: key
		});
		const secondQuality = scoreProposalQuality({
			subject: second.selected_subject,
			body: second.body_md,
			lead,
			observations: second.observations,
			reportUrl,
			verifyUrl
		});
		if (secondQuality.score > firstQuality.score) {
			chosen = second;
			quality = secondQuality;
		}
	} catch {}
	const subject = chosen.selected_subject.slice(0, 200);
	const bodyMd = chosen.body_md;
	const bodyHtml = await g.parse(bodyMd);
	const { data: proposal, error } = await context.supabase.from("proposals").insert({
		lead_id: lead.id,
		audit_id: audit.id,
		owner_id: context.userId,
		subject,
		selected_subject: subject,
		subject_options: chosen.subject_options,
		subject_score_reason: chosen.subject_score_reason,
		quality_score: quality.score,
		quality_breakdown: quality.breakdown,
		body_md: bodyMd,
		body_html: bodyHtml,
		status: "draft"
	}).select().single();
	if (error) throw new Error(error.message);
	await context.supabase.from("leads").update({ status: "proposed" }).eq("id", lead.id);
	return proposal;
});
var regenerateProposalSubjects_createServerFn_handler = createServerRpc({
	id: "25f6e2249343928dea770074bce3921baaa36e1c96965b536a3645ee31bfce54",
	name: "regenerateProposalSubjects",
	filename: "src/lib/proposals.functions.ts"
}, (opts) => regenerateProposalSubjects.__executeServer(opts));
var regenerateProposalSubjects = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(regenerateProposalSubjects_createServerFn_handler, async ({ data, context }) => {
	const { getGeminiApiKey } = await import("./ai-gateway.server-1QmkaHME.mjs");
	const key = getGeminiApiKey(true);
	const { data: proposal } = await context.supabase.from("proposals").select("*").eq("id", data.id).maybeSingle();
	if (!proposal) throw new Error("Proposal not found");
	const { data: lead } = await context.supabase.from("leads").select("*").eq("id", proposal.lead_id).maybeSingle();
	if (!lead) throw new Error("Lead not found");
	const { data: audit } = proposal.audit_id ? await context.supabase.from("audits").select("*").eq("id", proposal.audit_id).maybeSingle() : { data: null };
	const { generateGeminiText } = await import("./ai-gateway.server-1QmkaHME.mjs");
	const company = lead.company || lead.name || lead.website || "your business";
	const findings = audit ? collectFindings(audit, 5) : [];
	const { text } = await generateGeminiText({
		apiKey: key,
		system: `Return STRICT JSON ONLY: {"subject_options":[{"category":"curiosity","text":"...","reason":"..."} ...8 items]}.
Generate 8 subject lines across categories: curiosity, audit, business-improvement, quick-win, soft-personalized, conversion, seo-performance, direct-professional.
Rules: ≤65 chars, no spam words (free, guaranteed, urgent, limited offer, act now, 100%, instant), no ALL CAPS, no fake clickbait, human and professional, no template placeholders.`,
		prompt: `Company: ${company}
Website: ${lead.website}
Top findings:
${findings.map((f) => `- ${f}`).join("\n") || "- (no detailed audit)"}`
	});
	let opts = [];
	try {
		const m = text.match(/\{[\s\S]*\}/);
		opts = (JSON.parse(m ? m[0] : text).subject_options || []).slice(0, 8).map((o) => ({
			category: String(o.category || ""),
			text: String(o.text || "").slice(0, 120),
			reason: o.reason ? String(o.reason).slice(0, 240) : void 0
		}));
	} catch {
		throw new Error("Could not parse subject options.");
	}
	if (!opts.length) throw new Error("Empty subject options.");
	const { index, reason } = pickBestSubject(opts);
	const subject = opts[index].text;
	const { data: row, error } = await context.supabase.from("proposals").update({
		subject,
		selected_subject: subject,
		subject_options: opts,
		subject_score_reason: reason
	}).eq("id", data.id).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var updateProposal_createServerFn_handler = createServerRpc({
	id: "a790b993cc7a2c451138e6b4fb0937792d13310146fee5a8c36c80a8168ac51b",
	name: "updateProposal",
	filename: "src/lib/proposals.functions.ts"
}, (opts) => updateProposal.__executeServer(opts));
var updateProposal = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	id: stringType().uuid(),
	subject: stringType().trim().min(1).max(200).optional(),
	body_md: stringType().trim().min(1).max(2e4).optional()
}).parse(d)).handler(updateProposal_createServerFn_handler, async ({ data, context }) => {
	const patch = {};
	if (data.subject) patch.subject = data.subject;
	if (data.body_md) {
		patch.body_md = data.body_md;
		patch.body_html = await g.parse(data.body_md);
	}
	const { data: row, error } = await context.supabase.from("proposals").update(patch).eq("id", data.id).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var approveProposal_createServerFn_handler = createServerRpc({
	id: "15b34728fdbc66186e468764c75cc12b58cf682a4ba447b574d6016178e0044a",
	name: "approveProposal",
	filename: "src/lib/proposals.functions.ts"
}, (opts) => approveProposal.__executeServer(opts));
var approveProposal = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	id: stringType().uuid(),
	scheduledFor: stringType().datetime().nullable().optional()
}).parse(d)).handler(approveProposal_createServerFn_handler, async ({ data, context }) => {
	const { data: row, error } = await context.supabase.from("proposals").update({
		status: data.scheduledFor ? "scheduled" : "approved",
		scheduled_for: data.scheduledFor ?? (/* @__PURE__ */ new Date()).toISOString(),
		approved_at: (/* @__PURE__ */ new Date()).toISOString()
	}).eq("id", data.id).select().single();
	if (error) throw new Error(error.message);
	return row;
});
var sendProposalNow_createServerFn_handler = createServerRpc({
	id: "fad00dedd2546a64d28b2f3e564ae715c9d365375a713a15d0f041ed72ccfa5a",
	name: "sendProposalNow",
	filename: "src/lib/proposals.functions.ts"
}, (opts) => sendProposalNow.__executeServer(opts));
var sendProposalNow = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(sendProposalNow_createServerFn_handler, async ({ data, context }) => {
	const { sendEmailViaResend, buildEmailHtml, getCompanyFromAddress, getCompanyReplyTo } = await import("./email.server-eLN51J9j.mjs");
	const { data: proposal } = await context.supabase.from("proposals").select("*").eq("id", data.id).maybeSingle();
	if (!proposal) throw new Error("Proposal not found");
	const { data: lead } = await context.supabase.from("leads").select("*").eq("id", proposal.lead_id).maybeSingle();
	if (!lead) throw new Error("Lead not found");
	const { data: unsub } = await context.supabase.from("unsubscribes").select("id").eq("email", lead.email).eq("owner_id", context.userId).maybeSingle();
	if (unsub) throw new Error("This email is unsubscribed");
	const { data: profile } = await context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle();
	const { data: settings } = await context.supabase.from("settings").select("*").eq("owner_id", context.userId).maybeSingle();
	const origin = (process.env.SITE_URL || process.env.VITE_SITE_URL || "https://app.lovable.dev").replace(/\/$/, "");
	const unsubUrl = `${origin}/unsubscribe/${lead.unsubscribe_token}`;
	let audit = null;
	if (proposal.audit_id) audit = (await context.supabase.from("audits").select("final_screenshot, public_report_slug, pagespeed_verify_url").eq("id", proposal.audit_id).maybeSingle()).data;
	const reportUrl = audit?.public_report_slug ? `${origin}/public-report/${audit.public_report_slug}` : null;
	const html = buildEmailHtml(proposal.body_html, unsubUrl, settings?.signature ?? profile?.signature, {
		screenshotUrl: audit?.final_screenshot ?? null,
		reportUrl,
		verifyUrl: audit?.pagespeed_verify_url ?? null
	});
	const fromAddress = getCompanyFromAddress(profile?.sender_name || profile?.full_name);
	const replyTo = getCompanyReplyTo(profile?.sender_email);
	try {
		const { id: resendId } = await sendEmailViaResend({
			from: fromAddress,
			to: lead.email,
			subject: proposal.subject,
			html,
			text: proposal.body_md,
			replyTo,
			headers: { "List-Unsubscribe": `<${unsubUrl}>` }
		});
		const now = (/* @__PURE__ */ new Date()).toISOString();
		await context.supabase.from("proposals").update({
			status: "sent",
			sent_at: now,
			resend_id: resendId
		}).eq("id", proposal.id);
		await context.supabase.from("leads").update({
			status: "contacted",
			last_contacted_at: now
		}).eq("id", lead.id);
		await context.supabase.from("email_events").insert({
			proposal_id: proposal.id,
			lead_id: lead.id,
			owner_id: context.userId,
			type: "sent",
			payload: { resend_id: resendId }
		});
		return {
			ok: true,
			resendId
		};
	} catch (e) {
		const msg = e instanceof Error ? e.message : String(e);
		await context.supabase.from("proposals").update({
			status: "failed",
			error: msg
		}).eq("id", proposal.id);
		await context.supabase.from("email_events").insert({
			proposal_id: proposal.id,
			lead_id: lead.id,
			owner_id: context.userId,
			type: "failed",
			payload: { error: msg }
		});
		throw e;
	}
});
var bulkSendProposals_createServerFn_handler = createServerRpc({
	id: "7ab4045a24980ee26f5859a043b5184c9acd5d87bbab6e984567ce190c3749ea",
	name: "bulkSendProposals",
	filename: "src/lib/proposals.functions.ts"
}, (opts) => bulkSendProposals.__executeServer(opts));
var bulkSendProposals = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ leadIds: arrayType(stringType().uuid()).min(1).max(50) }).parse(d)).handler(bulkSendProposals_createServerFn_handler, async ({ data, context }) => {
	const { sendEmailViaResend, buildEmailHtml, getCompanyFromAddress, getCompanyReplyTo } = await import("./email.server-eLN51J9j.mjs");
	const { getGeminiApiKey } = await import("./ai-gateway.server-1QmkaHME.mjs");
	const key = getGeminiApiKey(false);
	const results = [];
	const { data: profile } = await context.supabase.from("profiles").select("*").eq("id", context.userId).maybeSingle();
	const { data: settings } = await context.supabase.from("settings").select("*").eq("owner_id", context.userId).maybeSingle();
	const origin = (process.env.SITE_URL || process.env.VITE_SITE_URL || "https://app.lovable.dev").replace(/\/$/, "");
	const fromAddress = getCompanyFromAddress(profile?.sender_name || profile?.full_name);
	const replyTo = getCompanyReplyTo(profile?.sender_email);
	for (const leadId of data.leadIds) try {
		const { data: lead } = await context.supabase.from("leads").select("*").eq("id", leadId).maybeSingle();
		if (!lead) throw new Error("Lead not found");
		const { data: unsub } = await context.supabase.from("unsubscribes").select("id").eq("email", lead.email).eq("owner_id", context.userId).maybeSingle();
		if (unsub) throw new Error("Unsubscribed");
		let { data: proposal } = await context.supabase.from("proposals").select("*").eq("lead_id", leadId).eq("is_follow_up", false).in("status", ["draft"]).order("created_at", { ascending: false }).limit(1).maybeSingle();
		if (!proposal) {
			if (!key) throw new Error("GEMINI_API_KEY missing");
			const { ensureRecentAuditForLead } = await import("./audits.functions-DmFge4i8.mjs").then((n) => n.n);
			let audit = null;
			if (lead.website) audit = await ensureRecentAuditForLead(context.supabase, context.userId, leadId, "bulk_send");
			if (!audit) throw new Error("No audit available");
			const content = await generateProposalContent({
				lead,
				audit,
				profile,
				apiKey: key
			});
			const quality = scoreProposalQuality({
				subject: content.selected_subject,
				body: content.body_md,
				lead,
				observations: content.observations,
				reportUrl: buildPublicReportUrl(audit.public_report_slug),
				verifyUrl: audit.pagespeed_verify_url || ""
			});
			const bodyHtmlGen = await g.parse(content.body_md);
			const { data: inserted, error: insErr } = await context.supabase.from("proposals").insert({
				lead_id: lead.id,
				audit_id: audit.id,
				owner_id: context.userId,
				subject: content.selected_subject,
				selected_subject: content.selected_subject,
				subject_options: content.subject_options,
				subject_score_reason: content.subject_score_reason,
				quality_score: quality.score,
				quality_breakdown: quality.breakdown,
				body_md: content.body_md,
				body_html: bodyHtmlGen,
				status: "draft"
			}).select().single();
			if (insErr) throw new Error(insErr.message);
			proposal = inserted;
			await context.supabase.from("leads").update({ status: "proposed" }).eq("id", lead.id);
		}
		let auditMeta = null;
		if (proposal.audit_id) auditMeta = (await context.supabase.from("audits").select("final_screenshot, public_report_slug, pagespeed_verify_url").eq("id", proposal.audit_id).maybeSingle()).data;
		const unsubUrl = `${origin}/unsubscribe/${lead.unsubscribe_token}`;
		const reportUrl = auditMeta?.public_report_slug ? `${origin}/public-report/${auditMeta.public_report_slug}` : null;
		const html = buildEmailHtml(proposal.body_html, unsubUrl, settings?.signature ?? profile?.signature, {
			screenshotUrl: auditMeta?.final_screenshot ?? null,
			reportUrl,
			verifyUrl: auditMeta?.pagespeed_verify_url ?? null
		});
		const { id: resendId } = await sendEmailViaSmtp({
			from: fromAddress,
			to: lead.email,
			subject: proposal.subject,
			html,
			text: proposal.body_md,
			replyTo,
			headers: { "List-Unsubscribe": `<${unsubUrl}>` }
		});
		const now = (/* @__PURE__ */ new Date()).toISOString();
		await context.supabase.from("proposals").update({
			status: "sent",
			sent_at: now,
			resend_id: resendId,
			approved_at: now,
			scheduled_for: now
		}).eq("id", proposal.id);
		await context.supabase.from("leads").update({
			status: "contacted",
			last_contacted_at: now
		}).eq("id", lead.id);
		await context.supabase.from("email_events").insert({
			proposal_id: proposal.id,
			lead_id: lead.id,
			owner_id: context.userId,
			type: "sent",
			payload: {
				resend_id: resendId,
				bulk: true
			}
		});
		try {
			const days = settings?.follow_up_days ?? [
				3,
				7,
				14
			];
			const firstName = (lead.name ?? "").split(" ")[0] || "there";
			const company = lead.company || lead.name || lead.website || "your site";
			const senderName = profile?.sender_name || profile?.full_name || "the team";
			const followupRows = days.slice(0, 3).map((d, i) => {
				const when = /* @__PURE__ */ new Date();
				when.setDate(when.getDate() + d);
				const step = i + 1;
				const subject = step === 1 ? `Re: ${proposal.subject}` : step === 2 ? `Quick question on ${company}'s website` : `Closing the loop — ${company}`;
				const body = step === 1 ? `Hi ${firstName},\n\nJust floating this back to the top of your inbox in case it got buried.\n\nWould it be useful if I sent over a short improvement plan?\n\nBest,\n${senderName}` : step === 2 ? `Hi ${firstName},\n\nIs improving the website something on your radar in the next month or two?\n\nIf it's not the right time, no problem — happy to reconnect later.\n\nBest,\n${senderName}` : `Hi ${firstName},\n\nJust closing the loop politely. If website improvements come up later, feel free to reply to this thread.\n\n${senderName}`;
				return {
					lead_id: lead.id,
					owner_id: context.userId,
					parent_proposal_id: proposal.id,
					is_follow_up: true,
					follow_up_step: step,
					followup_stage: step,
					subject,
					body_md: body,
					body_html: `<p>${body.replace(/\n/g, "<br>")}</p>`,
					status: "scheduled",
					scheduled_for: when.toISOString(),
					audit_id: proposal.audit_id
				};
			});
			if (followupRows.length) await context.supabase.from("proposals").insert(followupRows);
		} catch {}
		results.push({
			leadId,
			ok: true,
			proposalId: proposal.id
		});
	} catch (e) {
		results.push({
			leadId,
			ok: false,
			error: e?.message || String(e)
		});
	}
	return {
		results,
		sent: results.filter((r) => r.ok).length,
		failed: results.filter((r) => !r.ok).length
	};
});
//#endregion
export { approveProposal_createServerFn_handler, bulkSendProposals_createServerFn_handler, generateProposal_createServerFn_handler, regenerateProposalSubjects_createServerFn_handler, sendProposalNow_createServerFn_handler, updateProposal_createServerFn_handler };

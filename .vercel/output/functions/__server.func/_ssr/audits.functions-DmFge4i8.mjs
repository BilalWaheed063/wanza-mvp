import { l as createServerFn } from "./esm-9EjmF9OT.mjs";
import { t as createSsrRpc } from "./createSsrRpc-Du5s5oVC.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DZO41X7i.mjs";
import { a as objectType, n as booleanType, o as stringType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/audits.functions-DmFge4i8.js
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
var audits_functions_exports = /* @__PURE__ */ __exportAll({
	analyzeWebsite: () => analyzeWebsite,
	ensureRecentAuditForLead: () => ensureRecentAuditForLead,
	getAudit: () => getAudit,
	getPublicReport: () => getPublicReport,
	listAudits: () => listAudits
});
var REUSE_WINDOW_MS = 10080 * 60 * 1e3;
async function runAuditCore(supabase, userId, leadId, rawUrlInput, trigger) {
	const { runPageSpeed, fetchHtmlMeta, normalizeUrl, pageSpeedVerifyUrl, buildTopIssues, buildRecommendations, computeLeadScore } = await import("./pagespeed.server-BfRgexA6.mjs");
	const { analyzeWebsiteDeep } = await import("./website-analysis.server-KIdqeJ7I.mjs");
	const { data: lead, error: leadErr } = await supabase.from("leads").select("*").eq("id", leadId).maybeSingle();
	if (leadErr) throw new Error(leadErr.message);
	if (!lead) throw new Error("Lead not found");
	const rawUrl = rawUrlInput || lead.website;
	if (!rawUrl) throw new Error("No website URL on this lead.");
	const url = normalizeUrl(rawUrl);
	const slug = (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)) + Math.random().toString(36).slice(2, 8);
	const startedAt = (/* @__PURE__ */ new Date()).toISOString();
	await supabase.from("leads").update({
		audit_status: "running",
		last_audit_started_at: startedAt
	}).eq("id", leadId);
	const [mobile, desktop, meta] = await Promise.all([
		runPageSpeed(url, "mobile"),
		runPageSpeed(url, "desktop"),
		fetchHtmlMeta(url)
	]);
	const deep = await analyzeWebsiteDeep(url, mobile, desktop, meta);
	const primaryPsi = mobile.fetched ? mobile : desktop.fetched ? desktop : mobile;
	const primaryLabel = mobile.fetched ? "Mobile" : desktop.fetched ? "Desktop" : "PageSpeed";
	const failed = !mobile.fetched && !desktop.fetched && !deep.html_fetched;
	const errMsg = failed ? mobile.error || desktop.error || "Could not analyze website" : null;
	const psiTopIssues = !mobile.fetched && !desktop.fetched ? [] : buildTopIssues(primaryPsi, desktop, meta);
	const topIssues = deep.top_priority_issues.length ? deep.top_priority_issues : psiTopIssues;
	const recommendations = failed ? [] : buildRecommendations(psiTopIssues);
	const leadScore = failed ? lead.score ?? null : computeLeadScore(primaryPsi, meta);
	const completedAt = (/* @__PURE__ */ new Date()).toISOString();
	const summary = failed ? `Audit failed: ${errMsg}` : `${topIssues.length} priority issues. ${primaryLabel} perf ${primaryPsi.categories.performance ?? "—"}. Mobile perf ${mobile.categories.performance ?? "—"} / Desktop ${desktop.categories.performance ?? "—"}.`;
	const ri = (v) => v == null || Number.isNaN(Number(v)) ? null : Math.round(Number(v));
	const insertRow = {
		lead_id: lead.id,
		owner_id: userId,
		website_url: rawUrl,
		normalized_url: url,
		strategy: "mobile",
		status: failed ? "failed" : "complete",
		error_message: errMsg,
		source_trigger: trigger,
		started_at: startedAt,
		completed_at: completedAt,
		mobile_score: ri(mobile.categories.performance),
		desktop_score: ri(desktop.categories.performance),
		performance_score: ri(primaryPsi.categories.performance),
		accessibility_score: ri(primaryPsi.categories.accessibility),
		best_practices_score: ri(primaryPsi.categories.best_practices),
		seo_score: ri(primaryPsi.categories.seo),
		fcp_ms: ri(primaryPsi.metrics.fcp_ms),
		lcp_ms: ri(primaryPsi.metrics.lcp_ms),
		tbt_ms: ri(primaryPsi.metrics.tbt_ms),
		cls: primaryPsi.metrics.cls ?? null,
		speed_index_ms: ri(primaryPsi.metrics.speed_index_ms),
		tti_ms: ri(primaryPsi.metrics.tti_ms),
		server_response_ms: ri(primaryPsi.metrics.server_response_ms),
		final_screenshot: primaryPsi.finalScreenshot ?? mobile.finalScreenshot ?? desktop.finalScreenshot ?? null,
		page_title: deep.signals.title ?? meta.title ?? null,
		meta_description: deep.signals.metaDescription ?? meta.metaDescription ?? null,
		lighthouse_version: mobile.lighthouseVersion ?? desktop.lighthouseVersion ?? null,
		fetch_time: mobile.fetchTime ?? desktop.fetchTime ?? null,
		environment: mobile.environment ?? null,
		audits_raw: primaryPsi.auditsRaw ?? null,
		categories_raw: primaryPsi.categoriesRaw ?? null,
		opportunities: primaryPsi.opportunities ?? [],
		diagnostics: primaryPsi.diagnostics ?? [],
		passed_audits: primaryPsi.passed ?? [],
		failed_audits: primaryPsi.failed ?? [],
		top_issues: topIssues,
		recommendations,
		pagespeed_verify_url: pageSpeedVerifyUrl(url),
		public_report_slug: slug,
		is_public: true,
		mobile_raw: mobile,
		desktop_raw: desktop,
		issues: topIssues,
		summary,
		score: ri(leadScore) ?? 0,
		model: "pagespeed-v5+deep",
		technical_findings: deep.technical_findings,
		seo_findings: deep.seo_findings,
		design_findings: deep.design_findings,
		conversion_findings: deep.conversion_findings,
		content_findings: deep.content_findings,
		business_opportunities: deep.business_opportunities,
		top_priority_issues: deep.top_priority_issues,
		recommended_services: deep.recommended_services,
		html_excerpt: deep.html_excerpt ?? null
	};
	const { data: audit, error: auditErr } = await supabase.from("audits").insert(insertRow).select().single();
	if (auditErr) throw new Error(auditErr.message);
	await supabase.from("leads").update({
		audit_status: failed ? "failed" : "completed",
		latest_audit_id: audit.id,
		last_audit_completed_at: completedAt,
		...failed ? {} : {
			score: leadScore,
			last_audited_at: completedAt,
			status: lead.status === "new" ? "audited" : lead.status
		}
	}).eq("id", lead.id);
	return audit;
}
/**
* Ensures the given lead has a recent audit (within REUSE_WINDOW_MS).
* Re-uses an existing recent audit if one exists; otherwise runs a fresh one.
* Skips if an audit is currently running. Returns the audit row or null.
*/
async function ensureRecentAuditForLead(supabase, userId, leadId, trigger, opts) {
	const { data: lead } = await supabase.from("leads").select("*").eq("id", leadId).maybeSingle();
	if (!lead || !lead.website) return null;
	if (lead.audit_status === "running") {
		const { data: existing } = await supabase.from("audits").select("*").eq("lead_id", leadId).order("created_at", { ascending: false }).limit(1).maybeSingle();
		return existing;
	}
	if (!opts?.forceFresh) {
		const { data: latest } = await supabase.from("audits").select("*").eq("lead_id", leadId).order("created_at", { ascending: false }).limit(1).maybeSingle();
		if (latest && latest.status === "complete" && latest.completed_at) {
			if (Date.now() - new Date(latest.completed_at).getTime() < REUSE_WINDOW_MS) return latest;
		}
	}
	try {
		return await runAuditCore(supabase, userId, leadId, lead.website, trigger);
	} catch (e) {
		await supabase.from("leads").update({ audit_status: "failed" }).eq("id", leadId);
		console.error("ensureRecentAuditForLead failed", leadId, e);
		return null;
	}
}
/**
* Run a full PageSpeed + deep website analysis for a lead's website.
* Always runs fresh — exposed as the user's "Run audit" / "Re-run audit" action.
*/
var analyzeWebsite = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	leadId: stringType().uuid(),
	url: stringType().trim().optional().nullable(),
	trigger: stringType().optional()
}).parse(d)).handler(createSsrRpc("13af8fda9896f0e8d7d7f396f07b335d22e14948d0be05a509551f27c539d371"));
var getAudit = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({ id: stringType().uuid() }).parse(d)).handler(createSsrRpc("c58301aa7463b392421c4c0569fc6742b9b92368ee8c88670229f492f16ed7d4"));
var listAudits = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("3caa26bf1d4f03804c742a2c9342dc778ba1f4123dc6f43f7b6fff3cbe3ec9f0"));
createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	id: stringType().uuid(),
	isPublic: booleanType().optional()
}).parse(d)).handler(createSsrRpc("ee827c3caccb6aaa6bf4f120d1521827fd6adeadf9892f59f06ae29a449ddc05"));
/**
* PUBLIC server function — no auth middleware. Reads via the anon
* policy that filters is_public = true AND public_report_slug IS NOT NULL.
*/
var getPublicReport = createServerFn({ method: "POST" }).inputValidator((d) => objectType({ slug: stringType().min(8).max(100) }).parse(d)).handler(createSsrRpc("5f3f37d4e2763a6d1a01a6d0f025b45326e98604d372e6e61b6d0b761788eba8"));
//#endregion
export { getPublicReport as a, getAudit as i, audits_functions_exports as n, listAudits as o, ensureRecentAuditForLead as r, analyzeWebsite as t };

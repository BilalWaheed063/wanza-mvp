import { t as require_dist } from "../_libs/node-html-parser.mjs";
import process from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/pagespeed.server-BfRgexA6.js
var import_dist = require_dist();
function pct(n) {
	if (n == null) return void 0;
	return Math.round(n * 100);
}
function pickRef(a) {
	return {
		id: a.id,
		title: a.title,
		description: a.description,
		score: a.score,
		scoreDisplayMode: a.scoreDisplayMode,
		displayValue: a.displayValue,
		numericValue: a.numericValue,
		numericUnit: a.numericUnit,
		details: a.details ? {
			type: a.details.type,
			overallSavingsMs: a.details.overallSavingsMs,
			overallSavingsBytes: a.details.overallSavingsBytes
		} : void 0
	};
}
function normalizeUrl(input) {
	if (!input) return "";
	let u = input.trim();
	if (!/^https?:\/\//i.test(u)) u = "https://" + u;
	return u;
}
function pageSpeedVerifyUrl(url) {
	return `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(url)}`;
}
async function runPageSpeed(url, strategy) {
	const keys = [process.env.GOOGLE_API_KEY, process.env.GOOGLE_PAGESPEED_API_KEY].filter((k) => Boolean(k));
	const uniqueKeys = [...new Set(keys)];
	const empty = {
		strategy,
		fetched: false,
		categories: {},
		metrics: {},
		metricScoreModes: {},
		opportunities: [],
		diagnostics: [],
		passed: [],
		failed: [],
		auditsRaw: {},
		categoriesRaw: null
	};
	if (!uniqueKeys.length) return {
		...empty,
		error: "GOOGLE_API_KEY is not configured."
	};
	if (!url) return {
		...empty,
		error: "No URL provided."
	};
	const base = new URLSearchParams();
	base.set("url", url);
	base.set("strategy", strategy);
	[
		"performance",
		"seo",
		"accessibility",
		"best-practices"
	].forEach((c) => base.append("category", c));
	async function call(key) {
		const p = new URLSearchParams(base);
		if (key) p.set("key", key);
		return fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${p.toString()}`, { signal: AbortSignal.timeout(6e4) });
	}
	try {
		let res = null;
		for (const apiKey of uniqueKeys) {
			res = await call(apiKey);
			if (res.ok) break;
			if (![
				400,
				401,
				403,
				429
			].includes(res.status)) break;
		}
		if (!res || !res.ok && [
			400,
			401,
			403,
			429
		].includes(res.status)) {
			const fallback = await call();
			if (fallback.ok || !res) res = fallback;
		}
		if (!res.ok) {
			let detail = "";
			try {
				const j = await res.json();
				detail = j?.error?.message ? `: ${j.error.message}` : "";
			} catch {}
			const hint = res.status === 401 || res.status === 403 ? " (check that the PageSpeed Insights API is enabled on the key's Google Cloud project, or remove key restrictions)" : res.status === 429 ? " (daily quota exceeded — check the GOOGLE_API_KEY project has PageSpeed Insights API enabled and available quota)" : "";
			return {
				...empty,
				error: `PageSpeed API ${res.status}${detail}${hint}`
			};
		}
		const lh = (await res.json()).lighthouseResult ?? {};
		const audits = lh.audits ?? {};
		const cats = lh.categories ?? {};
		const opportunities = [];
		const diagnostics = [];
		const passed = [];
		const failed = [];
		for (const a of Object.values(audits)) {
			if (!a || !a.id) continue;
			const ref = pickRef(a);
			if (a.details?.type === "opportunity") {
				opportunities.push(ref);
				if (typeof a.score === "number" && a.score < .9) failed.push(ref);
				continue;
			}
			if (a.scoreDisplayMode === "notApplicable" || a.scoreDisplayMode === "manual") continue;
			if (a.score === 1) passed.push(ref);
			else if (typeof a.score === "number" && a.score < .9) {
				failed.push(ref);
				diagnostics.push(ref);
			} else if (a.score == null && a.scoreDisplayMode === "informative") diagnostics.push(ref);
		}
		opportunities.sort((a, b) => (b.details?.overallSavingsMs ?? 0) - (a.details?.overallSavingsMs ?? 0));
		failed.sort((a, b) => (a.score ?? 1) - (b.score ?? 1));
		const finalScreenshot = audits["final-screenshot"]?.details?.data ?? audits["full-page-screenshot"]?.details?.screenshot?.data ?? null;
		return {
			strategy,
			fetched: true,
			lighthouseVersion: lh.lighthouseVersion,
			fetchTime: lh.fetchTime,
			environment: lh.environment,
			finalScreenshot,
			categories: {
				performance: pct(cats.performance?.score),
				accessibility: pct(cats.accessibility?.score),
				best_practices: pct(cats["best-practices"]?.score),
				seo: pct(cats.seo?.score),
				agentic_browsing: cats["agentic-browsing"] ? pct(cats["agentic-browsing"].score) : null
			},
			metrics: {
				fcp_ms: audits["first-contentful-paint"]?.numericValue,
				lcp_ms: audits["largest-contentful-paint"]?.numericValue,
				tbt_ms: audits["total-blocking-time"]?.numericValue,
				cls: audits["cumulative-layout-shift"]?.numericValue,
				speed_index_ms: audits["speed-index"]?.numericValue,
				tti_ms: audits["interactive"]?.numericValue,
				server_response_ms: audits["server-response-time"]?.numericValue
			},
			metricScoreModes: {
				fcp: audits["first-contentful-paint"]?.score == null ? void 0 : audits["first-contentful-paint"].score >= .9 ? "good" : audits["first-contentful-paint"].score >= .5 ? "average" : "poor",
				lcp: audits["largest-contentful-paint"]?.score == null ? void 0 : audits["largest-contentful-paint"].score >= .9 ? "good" : audits["largest-contentful-paint"].score >= .5 ? "average" : "poor",
				tbt: audits["total-blocking-time"]?.score == null ? void 0 : audits["total-blocking-time"].score >= .9 ? "good" : audits["total-blocking-time"].score >= .5 ? "average" : "poor",
				cls: audits["cumulative-layout-shift"]?.score == null ? void 0 : audits["cumulative-layout-shift"].score >= .9 ? "good" : audits["cumulative-layout-shift"].score >= .5 ? "average" : "poor",
				si: audits["speed-index"]?.score == null ? void 0 : audits["speed-index"].score >= .9 ? "good" : audits["speed-index"].score >= .5 ? "average" : "poor",
				tti: audits["interactive"]?.score == null ? void 0 : audits["interactive"].score >= .9 ? "good" : audits["interactive"].score >= .5 ? "average" : "poor"
			},
			opportunities,
			diagnostics,
			passed,
			failed,
			auditsRaw: audits,
			categoriesRaw: cats
		};
	} catch (e) {
		return {
			...empty,
			error: e?.message ?? "PageSpeed request failed"
		};
	}
}
async function fetchHtmlMeta(url) {
	try {
		const res = await fetch(url, {
			headers: { "User-Agent": "Mozilla/5.0 (compatible; AuditBot/1.0)" },
			signal: AbortSignal.timeout(15e3)
		});
		if (!res.ok) return { fetched: false };
		const root = (0, import_dist.parse)(await res.text());
		const title = root.querySelector("title")?.text?.trim();
		const metaDescription = root.querySelector("meta[name=\"description\"]")?.getAttribute("content")?.trim();
		const text = root.text.toLowerCase();
		return {
			fetched: true,
			title,
			metaDescription,
			hasCta: /\b(get started|buy now|book a call|book now|sign up|signup|try free|start free|contact us|request demo|get a quote|schedule|free trial|free demo)\b/i.test(text),
			hasContact: /\b(\+?\d[\d\s().-]{7,})\b/.test(text) || /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text)
		};
	} catch {
		return { fetched: false };
	}
}
function buildTopIssues(mobile, desktop, meta) {
	const issues = [];
	const source = mobile.fetched ? mobile : desktop.fetched ? desktop : mobile;
	const sourceLabel = mobile.fetched ? "Mobile" : desktop.fetched ? "Desktop" : "Website";
	const m = source.categories;
	const mm = source.metrics;
	if (m.performance != null && m.performance < 50) issues.push({
		id: "perf_low",
		severity: "high",
		category: "performance",
		title: `${sourceLabel} performance is ${m.performance}/100`,
		detail: "Slow load times directly hurt conversion. Aim for 90+ — every extra second of load time can drop conversions by ~7%."
	});
	else if (m.performance != null && m.performance < 90) issues.push({
		id: "perf_med",
		severity: "medium",
		category: "performance",
		title: `${sourceLabel} performance is ${m.performance}/100`,
		detail: "Room to improve mobile speed — target 90+ for best conversion."
	});
	if (mm.lcp_ms && mm.lcp_ms > 4e3) issues.push({
		id: "lcp_poor",
		severity: "high",
		category: "performance",
		title: `LCP is ${(mm.lcp_ms / 1e3).toFixed(1)}s`,
		detail: "Largest Contentful Paint is poor (>4s). Google considers anything over 2.5s slow."
	});
	if (mm.cls != null && mm.cls > .25) issues.push({
		id: "cls_poor",
		severity: "high",
		category: "performance",
		title: `CLS is ${mm.cls.toFixed(2)}`,
		detail: "Visible layout shifts are high. Above 0.1 is considered unstable."
	});
	if (mm.tbt_ms && mm.tbt_ms > 600) issues.push({
		id: "tbt_poor",
		severity: "medium",
		category: "performance",
		title: `Total Blocking Time is ${Math.round(mm.tbt_ms)}ms`,
		detail: "JavaScript is blocking the main thread, making the page feel sluggish."
	});
	if (m.seo != null && m.seo < 90) issues.push({
		id: "seo_low",
		severity: "medium",
		category: "seo",
		title: `SEO score is ${m.seo}/100`,
		detail: "Search engines may struggle to index or rank this page properly."
	});
	if (m.accessibility != null && m.accessibility < 90) issues.push({
		id: "a11y_low",
		severity: "medium",
		category: "accessibility",
		title: `Accessibility score is ${m.accessibility}/100`,
		detail: "Contrast, labels, or keyboard issues — these also affect SEO and shut out a portion of visitors."
	});
	if (m.best_practices != null && m.best_practices < 90) issues.push({
		id: "bp_low",
		severity: "low",
		category: "best-practices",
		title: `Best Practices score is ${m.best_practices}/100`,
		detail: "Browser console warnings, deprecated APIs, or insecure resources."
	});
	if (meta.fetched && !meta.metaDescription) issues.push({
		id: "no_meta",
		severity: "medium",
		category: "seo",
		title: "No meta description",
		detail: "The snippet under your Google result is auto-generated and likely off-message."
	});
	if (meta.fetched && !meta.hasCta) issues.push({
		id: "no_cta",
		severity: "high",
		category: "conversion",
		title: "No clear call-to-action detected",
		detail: "Visitors won't know what to do next. Add prominent buttons like 'Book a call' or 'Get started'."
	});
	if (meta.fetched && !meta.hasContact) issues.push({
		id: "no_contact",
		severity: "medium",
		category: "conversion",
		title: "No visible phone or email",
		detail: "Prospects who want to reach out have no quick way to do so."
	});
	for (const opp of source.opportunities.slice(0, 4)) {
		if (issues.length >= 12) break;
		issues.push({
			id: `opp_${opp.id}`,
			severity: (opp.score ?? 1) < .5 ? "high" : "medium",
			category: "performance",
			title: opp.title,
			detail: opp.description?.split(". ")[0] || opp.displayValue || ""
		});
	}
	return issues.slice(0, 12);
}
function buildRecommendations(issues) {
	const map = {
		perf_low: "Optimize images, defer non-critical JS, and enable text compression to lift mobile speed.",
		perf_med: "Trim unused JavaScript and serve next-gen image formats (WebP/AVIF) to push performance over 90.",
		lcp_poor: "Compress and preload your hero image, and serve it from a CDN to bring LCP under 2.5s.",
		cls_poor: "Reserve explicit width/height on images and ad slots to eliminate layout shift.",
		tbt_poor: "Split heavy JavaScript bundles and defer third-party scripts to free the main thread.",
		seo_low: "Add a meta description, canonical URL, and Open Graph tags so search engines and social previews look professional.",
		a11y_low: "Increase color contrast, label form inputs, and add alt text on images.",
		bp_low: "Resolve console errors and remove deprecated browser APIs.",
		no_meta: "Write a 140–160 character meta description focused on the visitor's intent.",
		no_cta: "Add a single, prominent call-to-action above the fold (e.g. 'Book a 15-minute call').",
		no_contact: "Surface a phone number or email in the header so motivated prospects can reach you instantly."
	};
	const out = [];
	for (const i of issues) {
		const r = map[i.id];
		if (r && !out.includes(r)) out.push(r);
		if (out.length >= 6) break;
	}
	return out;
}
function computeLeadScore(mobile, meta) {
	let score = 100;
	const c = mobile.categories;
	const mt = mobile.metrics;
	if (c.performance != null) {
		if (c.performance < 50) score -= 25;
		else if (c.performance < 90) score -= 10;
	}
	if (c.seo != null && c.seo < 90) score -= 10;
	if (c.accessibility != null && c.accessibility < 90) score -= 8;
	if (c.best_practices != null && c.best_practices < 90) score -= 5;
	if (mt.cls != null && mt.cls > .25) score -= 8;
	if (mt.lcp_ms && mt.lcp_ms > 4e3) score -= 10;
	if (meta.fetched && !meta.metaDescription) score -= 5;
	if (meta.fetched && !meta.hasCta) score -= 8;
	return Math.max(0, Math.min(100, score));
}
//#endregion
export { buildRecommendations, buildTopIssues, computeLeadScore, fetchHtmlMeta, normalizeUrl, pageSpeedVerifyUrl, runPageSpeed };

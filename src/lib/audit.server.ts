import { parse } from "node-html-parser";

export interface AuditIssue {
  id: string;
  severity: "low" | "medium" | "high";
  category: "seo" | "performance" | "conversion" | "trust" | "design" | "content";
  title: string;
  detail: string;
}

export interface AuditResult {
  url: string;
  fetched: boolean;
  htmlExcerpt: string;
  issues: AuditIssue[];
  score: number;
  pagespeed: unknown | null;
  pagespeedError: string | null;
}

function normalizeUrl(input: string): string {
  if (!input) return "";
  let u = input.trim();
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  return u;
}

export async function runWebsiteAudit(rawUrl: string): Promise<AuditResult> {
  const url = normalizeUrl(rawUrl);
  const issues: AuditIssue[] = [];
  let html = "";
  let fetched = false;
  let pagespeed: any = null;
  let pagespeedError: string | null = null;

  // 1. Fetch HTML server-side
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; AuditBot/1.0)" },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      issues.push({
        id: "fetch_failed",
        severity: "high",
        category: "trust",
        title: `Site returned ${res.status}`,
        detail: `Homepage responded with HTTP ${res.status}. Visitors and search engines may not reach it reliably.`,
      });
    } else {
      fetched = true;
      html = await res.text();
    }
    if (!url.startsWith("https://")) {
      issues.push({
        id: "no_https",
        severity: "high",
        category: "trust",
        title: "Site is not served over HTTPS",
        detail: "Modern browsers flag non-HTTPS sites as 'Not secure', killing trust and SEO rankings.",
      });
    }
  } catch (e) {
    issues.push({
      id: "fetch_error",
      severity: "high",
      category: "trust",
      title: "Could not load the website",
      detail: `Network error: ${e instanceof Error ? e.message : String(e)}`,
    });
  }

  // 2. HTML heuristics
  if (html) {
    const root = parse(html);
    const title = root.querySelector("title")?.text?.trim();
    const metaDesc = root.querySelector('meta[name="description"]')?.getAttribute("content")?.trim();
    const h1s = root.querySelectorAll("h1");
    const ogTitle = root.querySelector('meta[property="og:title"]');
    const ogImage = root.querySelector('meta[property="og:image"]');
    const favicon = root.querySelector('link[rel*="icon"]');
    const viewport = root.querySelector('meta[name="viewport"]');
    const canonical = root.querySelector('link[rel="canonical"]');
    const ldJson = root.querySelectorAll('script[type="application/ld+json"]');
    const text = root.text.toLowerCase();
    const imgs = root.querySelectorAll("img");
    const imgsNoAlt = imgs.filter((i) => !i.getAttribute("alt"));
    const ctaRegex = /\b(get started|buy now|book a call|book now|sign up|signup|try free|start free|contact us|request demo|get a quote|schedule|free trial|free demo)\b/i;
    const hasCTA = ctaRegex.test(text);
    const hasPhone = /\b(\+?\d[\d\s().-]{7,})\b/.test(text);
    const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
    const hasAnalytics = /gtag\(|google-analytics|googletagmanager|hotjar|plausible|posthog|amplitude|mixpanel/i.test(html);

    if (!title) issues.push({ id: "no_title", severity: "high", category: "seo", title: "Missing <title> tag", detail: "Search engines and browser tabs have nothing to show." });
    else if (title.length < 20) issues.push({ id: "short_title", severity: "medium", category: "seo", title: "Page title is too short", detail: `Only ${title.length} characters. Aim for 40–60.` });
    else if (title.length > 70) issues.push({ id: "long_title", severity: "low", category: "seo", title: "Page title is too long", detail: `${title.length} characters — Google will truncate.` });

    if (!metaDesc) issues.push({ id: "no_meta_desc", severity: "high", category: "seo", title: "Missing meta description", detail: "The snippet under your Google result is auto-generated and likely off-message." });
    else if (metaDesc.length < 70) issues.push({ id: "short_meta", severity: "low", category: "seo", title: "Meta description is short", detail: `Only ${metaDesc.length} chars — under-utilizing the SERP snippet.` });

    if (h1s.length === 0) issues.push({ id: "no_h1", severity: "high", category: "seo", title: "No H1 heading", detail: "Visitors and crawlers can't tell what the page is about at a glance." });
    else if (h1s.length > 1) issues.push({ id: "multi_h1", severity: "low", category: "seo", title: `${h1s.length} H1 tags on the page`, detail: "Multiple H1s dilute the page topic." });

    if (!ogTitle || !ogImage) issues.push({ id: "no_og", severity: "medium", category: "seo", title: "Missing Open Graph tags", detail: "Links shared on LinkedIn, Slack, Twitter render with no preview image or title." });
    if (!favicon) issues.push({ id: "no_favicon", severity: "low", category: "design", title: "No favicon", detail: "The browser tab shows a default globe icon — looks unprofessional." });
    if (!viewport) issues.push({ id: "no_viewport", severity: "high", category: "design", title: "No mobile viewport meta", detail: "On phones the site will render at desktop width and zoom out — unreadable." });
    if (!canonical) issues.push({ id: "no_canonical", severity: "low", category: "seo", title: "No canonical URL", detail: "Without a canonical, Google may index duplicate URLs and split ranking signal." });
    if (ldJson.length === 0) issues.push({ id: "no_schema", severity: "low", category: "seo", title: "No structured data (JSON-LD)", detail: "Missing schema markup means no rich snippets in search results." });

    if (!hasCTA) issues.push({ id: "weak_cta", severity: "high", category: "conversion", title: "No clear call-to-action detected", detail: "The page text contains no phrases like 'Get started', 'Book a call', or 'Contact us' — visitors won't know what to do next." });
    if (!hasPhone && !hasEmail) issues.push({ id: "no_contact", severity: "medium", category: "conversion", title: "No visible phone or email", detail: "Prospects who want to reach out have no quick way to do so." });
    if (!hasAnalytics) issues.push({ id: "no_analytics", severity: "medium", category: "performance", title: "No analytics detected", detail: "Without GA / Plausible / similar, you have no idea what visitors are doing or where they drop off." });

    if (imgs.length > 0 && imgsNoAlt.length / imgs.length > 0.4) {
      issues.push({ id: "imgs_no_alt", severity: "medium", category: "seo", title: `${imgsNoAlt.length}/${imgs.length} images missing alt text`, detail: "Hurts accessibility and image SEO." });
    }

    if (html.length < 1500) issues.push({ id: "thin_content", severity: "medium", category: "content", title: "Very little content on the homepage", detail: "Under 1.5KB of HTML — likely too thin to rank or convert." });
  }

  // 3. Google PageSpeed (optional)
  const psKey = process.env.GOOGLE_PAGESPEED_API_KEY;
  if (psKey && url) {
    try {
      const psUrl = `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent(url)}&strategy=mobile&category=performance&category=seo&category=accessibility&category=best-practices&key=${psKey}`;
      const r = await fetch(psUrl, { signal: AbortSignal.timeout(45000) });
      if (r.ok) {
        const data: any = await r.json();
        const cats = data.lighthouseResult?.categories ?? {};
        const perf = Math.round((cats.performance?.score ?? 0) * 100);
        const seo = Math.round((cats.seo?.score ?? 0) * 100);
        const a11y = Math.round((cats.accessibility?.score ?? 0) * 100);
        const bp = Math.round((cats["best-practices"]?.score ?? 0) * 100);
        pagespeed = { performance: perf, seo, accessibility: a11y, best_practices: bp };

        if (perf < 50) issues.push({ id: "slow_perf", severity: "high", category: "performance", title: `Mobile performance score: ${perf}/100`, detail: "Slow load times kill conversion rates — every extra second of load time drops conversions ~7%." });
        else if (perf < 80) issues.push({ id: "ok_perf", severity: "medium", category: "performance", title: `Mobile performance score: ${perf}/100`, detail: "Room to improve — target 90+ for best conversion." });

        if (a11y < 80) issues.push({ id: "low_a11y", severity: "medium", category: "design", title: `Accessibility score: ${a11y}/100`, detail: "Contrast, labels, or keyboard issues — also affects SEO." });

        const audits = data.lighthouseResult?.audits ?? {};
        const lcp = audits["largest-contentful-paint"]?.numericValue;
        if (lcp && lcp > 4000) issues.push({ id: "slow_lcp", severity: "high", category: "performance", title: `LCP is ${(lcp / 1000).toFixed(1)}s`, detail: "Largest Contentful Paint over 4s. Google considers anything over 2.5s poor." });
      } else {
        pagespeedError = `PageSpeed API returned ${r.status}`;
      }
    } catch (e) {
      pagespeedError = e instanceof Error ? e.message : String(e);
    }
  } else if (!psKey) {
    pagespeedError = "GOOGLE_PAGESPEED_API_KEY not configured — speed audit skipped";
  }

  // 4. Score: start at 100, subtract per issue weight
  const weights = { low: 3, medium: 7, high: 15 };
  let score = 100;
  for (const i of issues) score -= weights[i.severity];
  if (pagespeed && typeof pagespeed.performance === "number") {
    score = Math.round((score + pagespeed.performance) / 2);
  }
  score = Math.max(0, Math.min(100, score));

  return {
    url,
    fetched,
    htmlExcerpt: html.slice(0, 4000),
    issues,
    score,
    pagespeed,
    pagespeedError,
  };
}
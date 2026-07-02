import { parse } from "node-html-parser";

export type Strategy = "mobile" | "desktop";

export interface PsiAuditRef {
  id: string;
  title: string;
  description: string;
  score: number | null;
  scoreDisplayMode?: string;
  displayValue?: string;
  numericValue?: number;
  numericUnit?: string;
  details?: any;
}

export interface PsiResult {
  strategy: Strategy;
  fetched: boolean;
  error?: string | null;
  lighthouseVersion?: string;
  fetchTime?: string;
  environment?: any;
  finalScreenshot?: string | null;
  categories: {
    performance?: number;
    accessibility?: number;
    best_practices?: number;
    seo?: number;
    agentic_browsing?: number | null;
  };
  metrics: {
    fcp_ms?: number;
    lcp_ms?: number;
    tbt_ms?: number;
    cls?: number;
    speed_index_ms?: number;
    tti_ms?: number;
    server_response_ms?: number;
  };
  metricScoreModes: Record<string, string | undefined>;
  opportunities: PsiAuditRef[];
  diagnostics: PsiAuditRef[];
  passed: PsiAuditRef[];
  failed: PsiAuditRef[];
  auditsRaw: Record<string, any>;
  categoriesRaw: any;
}

function pct(n: number | null | undefined): number | undefined {
  if (n == null) return undefined;
  return Math.round(n * 100);
}

function pickRef(a: any): PsiAuditRef {
  return {
    id: a.id,
    title: a.title,
    description: a.description,
    score: a.score,
    scoreDisplayMode: a.scoreDisplayMode,
    displayValue: a.displayValue,
    numericValue: a.numericValue,
    numericUnit: a.numericUnit,
    details: a.details
      ? {
          type: a.details.type,
          overallSavingsMs: a.details.overallSavingsMs,
          overallSavingsBytes: a.details.overallSavingsBytes,
        }
      : undefined,
  };
}

export function normalizeUrl(input: string): string {
  if (!input) return "";
  let u = input.trim();
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  return u;
}

export function pageSpeedVerifyUrl(url: string) {
  return `https://pagespeed.web.dev/analysis?url=${encodeURIComponent(url)}`;
}

export async function runPageSpeed(url: string, strategy: Strategy): Promise<PsiResult> {
  const keys = [process.env.GOOGLE_API_KEY, process.env.GOOGLE_PAGESPEED_API_KEY].filter(
    (k): k is string => Boolean(k),
  );
  const uniqueKeys = [...new Set(keys)];
  const empty: PsiResult = {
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
    categoriesRaw: null,
  };
  if (!uniqueKeys.length) return { ...empty, error: "GOOGLE_API_KEY is not configured." };
  if (!url) return { ...empty, error: "No URL provided." };

  const base = new URLSearchParams();
  base.set("url", url);
  base.set("strategy", strategy);
  ["performance", "seo", "accessibility", "best-practices"].forEach((c) =>
    base.append("category", c),
  );

  async function call(key?: string) {
    const p = new URLSearchParams(base);
    if (key) p.set("key", key);
    return fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${p.toString()}`, {
      signal: AbortSignal.timeout(60000),
    });
  }

  try {
    let res: Response | null = null;
    for (const apiKey of uniqueKeys) {
      res = await call(apiKey);
      if (res.ok) break;

      // Try the next configured key when this one is restricted, missing PSI
      // access, or has exhausted quota. This lets GOOGLE_API_KEY replace an old
      // GOOGLE_PAGESPEED_API_KEY without needing code changes elsewhere.
      if (![400, 401, 403, 429].includes(res.status)) break;
    }
    if (!res || (!res.ok && [400, 401, 403, 429].includes(res.status))) {
      // Google allows limited unauthenticated PSI calls, so keep this as a final
      // fallback if all configured keys are unusable.
      const fallback = await call();
      if (fallback.ok || !res) res = fallback;
    }
    if (!res.ok) {
      let detail = "";
      try {
        const j: any = await res.json();
        detail = j?.error?.message ? `: ${j.error.message}` : "";
      } catch {}
      const hint =
        res.status === 401 || res.status === 403
          ? " (check that the PageSpeed Insights API is enabled on the key's Google Cloud project, or remove key restrictions)"
          : res.status === 429
            ? " (daily quota exceeded — check the GOOGLE_API_KEY project has PageSpeed Insights API enabled and available quota)"
            : "";
      return { ...empty, error: `PageSpeed API ${res.status}${detail}${hint}` };
    }
    const data: any = await res.json();
    const lh = data.lighthouseResult ?? {};
    const audits: Record<string, any> = lh.audits ?? {};
    const cats: any = lh.categories ?? {};

    const opportunities: PsiAuditRef[] = [];
    const diagnostics: PsiAuditRef[] = [];
    const passed: PsiAuditRef[] = [];
    const failed: PsiAuditRef[] = [];

    for (const a of Object.values(audits) as any[]) {
      if (!a || !a.id) continue;
      const ref = pickRef(a);
      if (a.details?.type === "opportunity") {
        opportunities.push(ref);
        if (typeof a.score === "number" && a.score < 0.9) failed.push(ref);
        continue;
      }
      if (a.scoreDisplayMode === "notApplicable" || a.scoreDisplayMode === "manual") continue;
      if (a.score === 1) {
        passed.push(ref);
      } else if (typeof a.score === "number" && a.score < 0.9) {
        failed.push(ref);
        diagnostics.push(ref);
      } else if (a.score == null && a.scoreDisplayMode === "informative") {
        diagnostics.push(ref);
      }
    }

    opportunities.sort(
      (a, b) => (b.details?.overallSavingsMs ?? 0) - (a.details?.overallSavingsMs ?? 0),
    );
    failed.sort((a, b) => (a.score ?? 1) - (b.score ?? 1));

    const finalScreenshot =
      audits["final-screenshot"]?.details?.data ??
      audits["full-page-screenshot"]?.details?.screenshot?.data ??
      null;

    const result: PsiResult = {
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
        agentic_browsing: cats["agentic-browsing"] ? pct(cats["agentic-browsing"].score) : null,
      },
      metrics: {
        fcp_ms: audits["first-contentful-paint"]?.numericValue,
        lcp_ms: audits["largest-contentful-paint"]?.numericValue,
        tbt_ms: audits["total-blocking-time"]?.numericValue,
        cls: audits["cumulative-layout-shift"]?.numericValue,
        speed_index_ms: audits["speed-index"]?.numericValue,
        tti_ms: audits["interactive"]?.numericValue,
        server_response_ms: audits["server-response-time"]?.numericValue,
      },
      metricScoreModes: {
        fcp:
          audits["first-contentful-paint"]?.score == null
            ? undefined
            : audits["first-contentful-paint"].score >= 0.9
              ? "good"
              : audits["first-contentful-paint"].score >= 0.5
                ? "average"
                : "poor",
        lcp:
          audits["largest-contentful-paint"]?.score == null
            ? undefined
            : audits["largest-contentful-paint"].score >= 0.9
              ? "good"
              : audits["largest-contentful-paint"].score >= 0.5
                ? "average"
                : "poor",
        tbt:
          audits["total-blocking-time"]?.score == null
            ? undefined
            : audits["total-blocking-time"].score >= 0.9
              ? "good"
              : audits["total-blocking-time"].score >= 0.5
                ? "average"
                : "poor",
        cls:
          audits["cumulative-layout-shift"]?.score == null
            ? undefined
            : audits["cumulative-layout-shift"].score >= 0.9
              ? "good"
              : audits["cumulative-layout-shift"].score >= 0.5
                ? "average"
                : "poor",
        si:
          audits["speed-index"]?.score == null
            ? undefined
            : audits["speed-index"].score >= 0.9
              ? "good"
              : audits["speed-index"].score >= 0.5
                ? "average"
                : "poor",
        tti:
          audits["interactive"]?.score == null
            ? undefined
            : audits["interactive"].score >= 0.9
              ? "good"
              : audits["interactive"].score >= 0.5
                ? "average"
                : "poor",
      },
      opportunities,
      diagnostics,
      passed,
      failed,
      auditsRaw: audits,
      categoriesRaw: cats,
    };
    return result;
  } catch (e: any) {
    return { ...empty, error: e?.message ?? "PageSpeed request failed" };
  }
}

export interface HtmlMeta {
  fetched: boolean;
  title?: string;
  metaDescription?: string;
  hasCta?: boolean;
  hasContact?: boolean;
}

export async function fetchHtmlMeta(url: string): Promise<HtmlMeta> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; AuditBot/1.0)" },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return { fetched: false };
    const html = await res.text();
    const root = parse(html);
    const title = root.querySelector("title")?.text?.trim();
    const metaDescription = root
      .querySelector('meta[name="description"]')
      ?.getAttribute("content")
      ?.trim();
    const text = root.text.toLowerCase();
    const hasCta =
      /\b(get started|buy now|book a call|book now|sign up|signup|try free|start free|contact us|request demo|get a quote|schedule|free trial|free demo)\b/i.test(
        text,
      );
    const hasContact =
      /\b(\+?\d[\d\s().-]{7,})\b/.test(text) || /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(text);
    return { fetched: true, title, metaDescription, hasCta, hasContact };
  } catch {
    return { fetched: false };
  }
}

export interface TopIssue {
  id: string;
  severity: "high" | "medium" | "low";
  title: string;
  detail: string;
  category: "performance" | "seo" | "accessibility" | "best-practices" | "conversion";
}

export function buildTopIssues(mobile: PsiResult, desktop: PsiResult, meta: HtmlMeta): TopIssue[] {
  const issues: TopIssue[] = [];
  const source = mobile.fetched ? mobile : desktop.fetched ? desktop : mobile;
  const sourceLabel = mobile.fetched ? "Mobile" : desktop.fetched ? "Desktop" : "Website";
  const m = source.categories;
  const mm = source.metrics;

  if (m.performance != null && m.performance < 50)
    issues.push({
      id: "perf_low",
      severity: "high",
      category: "performance",
      title: `${sourceLabel} performance is ${m.performance}/100`,
      detail:
        "Slow load times directly hurt conversion. Aim for 90+ — every extra second of load time can drop conversions by ~7%.",
    });
  else if (m.performance != null && m.performance < 90)
    issues.push({
      id: "perf_med",
      severity: "medium",
      category: "performance",
      title: `${sourceLabel} performance is ${m.performance}/100`,
      detail: "Room to improve mobile speed — target 90+ for best conversion.",
    });

  if (mm.lcp_ms && mm.lcp_ms > 4000)
    issues.push({
      id: "lcp_poor",
      severity: "high",
      category: "performance",
      title: `LCP is ${(mm.lcp_ms / 1000).toFixed(1)}s`,
      detail: "Largest Contentful Paint is poor (>4s). Google considers anything over 2.5s slow.",
    });
  if (mm.cls != null && mm.cls > 0.25)
    issues.push({
      id: "cls_poor",
      severity: "high",
      category: "performance",
      title: `CLS is ${mm.cls.toFixed(2)}`,
      detail: "Visible layout shifts are high. Above 0.1 is considered unstable.",
    });
  if (mm.tbt_ms && mm.tbt_ms > 600)
    issues.push({
      id: "tbt_poor",
      severity: "medium",
      category: "performance",
      title: `Total Blocking Time is ${Math.round(mm.tbt_ms)}ms`,
      detail: "JavaScript is blocking the main thread, making the page feel sluggish.",
    });

  if (m.seo != null && m.seo < 90)
    issues.push({
      id: "seo_low",
      severity: "medium",
      category: "seo",
      title: `SEO score is ${m.seo}/100`,
      detail: "Search engines may struggle to index or rank this page properly.",
    });
  if (m.accessibility != null && m.accessibility < 90)
    issues.push({
      id: "a11y_low",
      severity: "medium",
      category: "accessibility",
      title: `Accessibility score is ${m.accessibility}/100`,
      detail:
        "Contrast, labels, or keyboard issues — these also affect SEO and shut out a portion of visitors.",
    });
  if (m.best_practices != null && m.best_practices < 90)
    issues.push({
      id: "bp_low",
      severity: "low",
      category: "best-practices",
      title: `Best Practices score is ${m.best_practices}/100`,
      detail: "Browser console warnings, deprecated APIs, or insecure resources.",
    });

  if (meta.fetched && !meta.metaDescription)
    issues.push({
      id: "no_meta",
      severity: "medium",
      category: "seo",
      title: "No meta description",
      detail: "The snippet under your Google result is auto-generated and likely off-message.",
    });
  if (meta.fetched && !meta.hasCta)
    issues.push({
      id: "no_cta",
      severity: "high",
      category: "conversion",
      title: "No clear call-to-action detected",
      detail:
        "Visitors won't know what to do next. Add prominent buttons like 'Book a call' or 'Get started'.",
    });
  if (meta.fetched && !meta.hasContact)
    issues.push({
      id: "no_contact",
      severity: "medium",
      category: "conversion",
      title: "No visible phone or email",
      detail: "Prospects who want to reach out have no quick way to do so.",
    });

  // Pull top 5 lighthouse opportunities not already covered
  for (const opp of source.opportunities.slice(0, 4)) {
    if (issues.length >= 12) break;
    issues.push({
      id: `opp_${opp.id}`,
      severity: (opp.score ?? 1) < 0.5 ? "high" : "medium",
      category: "performance",
      title: opp.title,
      detail: opp.description?.split(". ")[0] || opp.displayValue || "",
    });
  }

  return issues.slice(0, 12);
}

export function buildRecommendations(issues: TopIssue[]): string[] {
  const map: Record<string, string> = {
    perf_low:
      "Optimize images, defer non-critical JS, and enable text compression to lift mobile speed.",
    perf_med:
      "Trim unused JavaScript and serve next-gen image formats (WebP/AVIF) to push performance over 90.",
    lcp_poor:
      "Compress and preload your hero image, and serve it from a CDN to bring LCP under 2.5s.",
    cls_poor: "Reserve explicit width/height on images and ad slots to eliminate layout shift.",
    tbt_poor:
      "Split heavy JavaScript bundles and defer third-party scripts to free the main thread.",
    seo_low:
      "Add a meta description, canonical URL, and Open Graph tags so search engines and social previews look professional.",
    a11y_low: "Increase color contrast, label form inputs, and add alt text on images.",
    bp_low: "Resolve console errors and remove deprecated browser APIs.",
    no_meta: "Write a 140–160 character meta description focused on the visitor's intent.",
    no_cta: "Add a single, prominent call-to-action above the fold (e.g. 'Book a 15-minute call').",
    no_contact:
      "Surface a phone number or email in the header so motivated prospects can reach you instantly.",
  };
  const out: string[] = [];
  for (const i of issues) {
    const r = map[i.id];
    if (r && !out.includes(r)) out.push(r);
    if (out.length >= 6) break;
  }
  return out;
}

export function computeLeadScore(mobile: PsiResult, meta: HtmlMeta): number {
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
  if (mt.cls != null && mt.cls > 0.25) score -= 8;
  if (mt.lcp_ms && mt.lcp_ms > 4000) score -= 10;
  if (meta.fetched && !meta.metaDescription) score -= 5;
  if (meta.fetched && !meta.hasCta) score -= 8;
  return Math.max(0, Math.min(100, score));
}

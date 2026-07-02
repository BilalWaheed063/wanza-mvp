import { parse, type HTMLElement } from "node-html-parser";
import type { PsiResult, HtmlMeta } from "./pagespeed.server";

export interface Finding {
  id: string;
  category:
    | "performance"
    | "seo"
    | "design"
    | "conversion"
    | "content"
    | "accessibility"
    | "business";
  severity: "high" | "medium" | "low";
  title: string;
  detail: string;
  impact?: string;
  recommendation?: string;
}

export interface DeepAnalysis {
  html_fetched: boolean;
  html_excerpt?: string;
  signals: {
    title?: string;
    metaDescription?: string;
    h1Count: number;
    h2Count: number;
    h1Text?: string;
    canonical?: string;
    ogTagCount: number;
    twitterTagCount: number;
    imageCount: number;
    imagesWithAlt: number;
    internalLinkCount: number;
    externalLinkCount: number;
    wordCount: number;
    formCount: number;
    ctaButtonCount: number;
    hasPhone: boolean;
    hasEmail: boolean;
    hasWhatsapp: boolean;
    hasBookCta: boolean;
    hasStickyCta: boolean;
    hasTestimonials: boolean;
    hasCaseStudies: boolean;
    hasPortfolio: boolean;
    hasTrustLogos: boolean;
    hasServicesSection: boolean;
    hasWhoWeHelp: boolean;
    hasWhyChooseUs: boolean;
    hasHeroHeadline: boolean;
    hasValueProp: boolean;
    genericPhraseCount: number;
    robotsOk?: boolean;
    sitemapOk?: boolean;
  };
  technical_findings: Finding[];
  seo_findings: Finding[];
  design_findings: Finding[];
  conversion_findings: Finding[];
  content_findings: Finding[];
  business_opportunities: Finding[];
  top_priority_issues: Finding[];
  recommended_services: string[];
}

const GENERIC_PHRASES = [
  "we are committed",
  "world class",
  "cutting edge",
  "industry leading",
  "one stop shop",
  "passionate team",
  "synergy",
  "best in class",
  "innovative solutions",
  "your trusted partner",
];

const TRUST_KEYWORDS = ["testimonial", "review", "rating", "customer says", "what our clients", "happy customers"];
const CASE_STUDY_KEYWORDS = ["case study", "case studies", "success stor", "client story", "client stories"];
const PORTFOLIO_KEYWORDS = ["portfolio", "our work", "recent projects", "selected work"];
const TRUST_LOGO_KEYWORDS = ["as seen on", "as featured", "trusted by", "our partners", "our clients"];
const SERVICES_KEYWORDS = ["our services", "what we do", "services", "solutions"];
const WHO_WE_HELP_KEYWORDS = ["who we help", "who we serve", "industries we serve", "we work with", "designed for"];
const WHY_CHOOSE_KEYWORDS = ["why choose", "why us", "why work with"];
const VALUE_PROP_KEYWORDS = ["help you", "we help", "we build", "we design", "we deliver", "grow your", "scale your", "more leads", "more sales", "more inquiries"];

function safeText(root: HTMLElement): string {
  try {
    return root.text || "";
  } catch {
    return "";
  }
}

async function fetchHtmlRaw(url: string): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; AuditBot/1.0)" },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

async function checkUrlOk(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; AuditBot/1.0)" },
      signal: AbortSignal.timeout(8000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function analyzeWebsiteDeep(
  url: string,
  mobile: PsiResult,
  desktop: PsiResult,
  meta: HtmlMeta,
): Promise<DeepAnalysis> {
  const empty: DeepAnalysis = {
    html_fetched: false,
    signals: {
      h1Count: 0,
      h2Count: 0,
      ogTagCount: 0,
      twitterTagCount: 0,
      imageCount: 0,
      imagesWithAlt: 0,
      internalLinkCount: 0,
      externalLinkCount: 0,
      wordCount: 0,
      formCount: 0,
      ctaButtonCount: 0,
      hasPhone: false,
      hasEmail: false,
      hasWhatsapp: false,
      hasBookCta: false,
      hasStickyCta: false,
      hasTestimonials: false,
      hasCaseStudies: false,
      hasPortfolio: false,
      hasTrustLogos: false,
      hasServicesSection: false,
      hasWhoWeHelp: false,
      hasWhyChooseUs: false,
      hasHeroHeadline: false,
      hasValueProp: false,
      genericPhraseCount: 0,
    },
    technical_findings: [],
    seo_findings: [],
    design_findings: [],
    conversion_findings: [],
    content_findings: [],
    business_opportunities: [],
    top_priority_issues: [],
    recommended_services: [],
  };

  const html = await fetchHtmlRaw(url);
  const technical: Finding[] = [];
  const seo: Finding[] = [];
  const design: Finding[] = [];
  const conversion: Finding[] = [];
  const content: Finding[] = [];

  // ---------- Technical (PageSpeed-derived) ----------
  const m = mobile.categories;
  const mm = mobile.metrics;
  const d = desktop.categories;

  if (m.performance != null && m.performance < 50)
    technical.push({
      id: "perf_low",
      category: "performance",
      severity: "high",
      title: `Mobile performance ${m.performance}/100`,
      detail: "Slow mobile load times — every extra second of load typically reduces conversions by ~7%.",
      impact: "Likely losing mobile inquiries and ad spend efficiency.",
      recommendation: "Optimize images (WebP/AVIF), defer non-critical JS, enable caching and text compression.",
    });
  else if (m.performance != null && m.performance < 90)
    technical.push({
      id: "perf_med",
      category: "performance",
      severity: "medium",
      title: `Mobile performance ${m.performance}/100`,
      detail: "There is meaningful room to improve mobile speed.",
      recommendation: "Trim unused JS and serve next-gen image formats to push above 90.",
    });

  if (mm.lcp_ms && mm.lcp_ms > 4000)
    technical.push({
      id: "lcp_poor",
      category: "performance",
      severity: "high",
      title: `LCP is ${(mm.lcp_ms / 1000).toFixed(1)}s`,
      detail: "Largest Contentful Paint above 4s; Google considers anything over 2.5s slow.",
      impact: "Hero content arrives late, hurting first impression.",
      recommendation: "Preload + compress hero image, serve from a CDN.",
    });
  else if (mm.lcp_ms && mm.lcp_ms > 2500)
    technical.push({
      id: "lcp_med",
      category: "performance",
      severity: "medium",
      title: `LCP is ${(mm.lcp_ms / 1000).toFixed(1)}s`,
      detail: "Hero content takes longer than Google's recommended 2.5s.",
      recommendation: "Preload and properly size the hero image.",
    });

  if (mm.cls != null && mm.cls > 0.25)
    technical.push({
      id: "cls_poor",
      category: "performance",
      severity: "high",
      title: `CLS is ${mm.cls.toFixed(2)}`,
      detail: "Visible layout shift is high (>0.25 is poor).",
      recommendation: "Reserve width/height on images and ad slots.",
    });

  if (mm.tbt_ms && mm.tbt_ms > 600)
    technical.push({
      id: "tbt_poor",
      category: "performance",
      severity: "medium",
      title: `Total Blocking Time ${Math.round(mm.tbt_ms)}ms`,
      detail: "Heavy JavaScript blocks interactions and feels sluggish.",
      recommendation: "Split bundles and defer third-party scripts.",
    });

  if (m.performance != null && d.performance != null && d.performance - m.performance > 25)
    technical.push({
      id: "mobile_gap",
      category: "performance",
      severity: "medium",
      title: "Large mobile vs desktop performance gap",
      detail: `Desktop ${d.performance} vs mobile ${m.performance}. Most visitors are on mobile.`,
      recommendation: "Focus speed work on the mobile experience first.",
    });

  // Pull top 3 PSI opportunities (de-duped by id)
  const seenOpp = new Set<string>();
  for (const opp of mobile.opportunities.slice(0, 5)) {
    if (technical.length >= 8) break;
    if (seenOpp.has(opp.id)) continue;
    seenOpp.add(opp.id);
    technical.push({
      id: `opp_${opp.id}`,
      category: "performance",
      severity: (opp.score ?? 1) < 0.5 ? "high" : "medium",
      title: opp.title,
      detail: opp.description?.split(". ")[0] || opp.displayValue || "",
    });
  }

  // ---------- HTML-driven analysis ----------
  let signals = empty.signals;
  let htmlExcerpt: string | undefined;
  if (html) {
    try {
      const root = parse(html);
      const bodyText = safeText(root).replace(/\s+/g, " ").trim();
      const bodyLower = bodyText.toLowerCase();
      htmlExcerpt = bodyText.slice(0, 4000);

      const title =
        root.querySelector("title")?.text?.trim() || meta.title;
      const metaDescription =
        root.querySelector('meta[name="description"]')?.getAttribute("content")?.trim() ||
        meta.metaDescription;
      const canonical = root.querySelector('link[rel="canonical"]')?.getAttribute("href")?.trim();
      const ogTags = root.querySelectorAll('meta[property^="og:"]').length;
      const twTags = root.querySelectorAll('meta[name^="twitter:"]').length;
      const h1 = root.querySelectorAll("h1");
      const h2 = root.querySelectorAll("h2");
      const images = root.querySelectorAll("img");
      const imagesWithAlt = images.filter((i) => (i.getAttribute("alt") ?? "").trim().length > 0).length;
      const links = root.querySelectorAll("a[href]");
      let internalLinks = 0;
      let externalLinks = 0;
      try {
        const origin = new URL(url).host;
        for (const a of links) {
          const href = a.getAttribute("href") || "";
          if (href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) continue;
          if (href.startsWith("/") || href.includes(origin)) internalLinks++;
          else if (href.startsWith("http")) externalLinks++;
        }
      } catch {
        // ignore origin parsing failures
      }

      const ctaButtons = root.querySelectorAll("button, a.btn, a.button, [class*='cta'], [class*='Cta']").length;
      const forms = root.querySelectorAll("form").length;
      const hasPhone = /\btel:\+?\d/i.test(html) || /\b\+?\d[\d\s().-]{8,}\b/.test(bodyText);
      const hasEmail = /mailto:[a-z0-9._%+-]+@/i.test(html) || /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(bodyText);
      const hasWhatsapp = /wa\.me|whatsapp/i.test(html);
      const hasBookCta = /(book a call|book a demo|book a meeting|schedule a call|schedule a demo|free consultation|get a quote|request a quote|request a proposal)/i.test(bodyLower);
      const hasStickyCta = /sticky|fixed[-\s]?(bottom|top)/i.test(html) && /cta|button|contact|book|call/i.test(html);

      const wordCount = bodyText.split(/\s+/).filter(Boolean).length;
      const hasTestimonials = TRUST_KEYWORDS.some((k) => bodyLower.includes(k));
      const hasCaseStudies = CASE_STUDY_KEYWORDS.some((k) => bodyLower.includes(k));
      const hasPortfolio = PORTFOLIO_KEYWORDS.some((k) => bodyLower.includes(k));
      const hasTrustLogos = TRUST_LOGO_KEYWORDS.some((k) => bodyLower.includes(k));
      const hasServicesSection = SERVICES_KEYWORDS.some((k) => bodyLower.includes(k));
      const hasWhoWeHelp = WHO_WE_HELP_KEYWORDS.some((k) => bodyLower.includes(k));
      const hasWhyChooseUs = WHY_CHOOSE_KEYWORDS.some((k) => bodyLower.includes(k));
      const h1Text = h1[0]?.text?.trim();
      const hasHeroHeadline = !!(h1Text && h1Text.length > 6 && h1Text.length < 140);
      const hasValueProp = VALUE_PROP_KEYWORDS.some((k) => bodyLower.includes(k));
      const genericPhraseCount = GENERIC_PHRASES.filter((p) => bodyLower.includes(p)).length;

      signals = {
        title,
        metaDescription,
        h1Count: h1.length,
        h2Count: h2.length,
        h1Text,
        canonical,
        ogTagCount: ogTags,
        twitterTagCount: twTags,
        imageCount: images.length,
        imagesWithAlt,
        internalLinkCount: internalLinks,
        externalLinkCount: externalLinks,
        wordCount,
        formCount: forms,
        ctaButtonCount: ctaButtons,
        hasPhone,
        hasEmail,
        hasWhatsapp,
        hasBookCta,
        hasStickyCta,
        hasTestimonials,
        hasCaseStudies,
        hasPortfolio,
        hasTrustLogos,
        hasServicesSection,
        hasWhoWeHelp,
        hasWhyChooseUs,
        hasHeroHeadline,
        hasValueProp,
        genericPhraseCount,
      };

      // ---- SEO findings ----
      if (!title) seo.push({ id: "no_title", category: "seo", severity: "high", title: "Missing page title", detail: "Search engines have no headline for this page.", recommendation: "Add a descriptive 50–60 character <title>." });
      else if (title.length < 25) seo.push({ id: "short_title", category: "seo", severity: "medium", title: `Page title is short (${title.length} chars)`, detail: "Short titles tend to under-rank against richer competitors.", recommendation: "Aim for 50–60 characters with a primary keyword and brand." });
      else if (title.length > 65) seo.push({ id: "long_title", category: "seo", severity: "low", title: `Page title is long (${title.length} chars)`, detail: "Google often truncates titles past ~60 characters.", recommendation: "Tighten the title to under 60 characters." });

      if (!metaDescription) seo.push({ id: "no_meta", category: "seo", severity: "medium", title: "No meta description", detail: "Google will auto-generate the snippet under your result.", recommendation: "Write a 140–160 character description focused on the visitor's intent." });
      else if (metaDescription.length < 80) seo.push({ id: "short_meta", category: "seo", severity: "low", title: `Meta description is short (${metaDescription.length} chars)`, detail: "Short descriptions leave snippet space unused.", recommendation: "Expand to 140–160 characters with a clear value statement." });

      if (h1.length === 0) seo.push({ id: "no_h1", category: "seo", severity: "high", title: "No H1 heading", detail: "There is no dominant headline for the page.", recommendation: "Add a single, clear H1 above the fold." });
      else if (h1.length > 1) seo.push({ id: "multi_h1", category: "seo", severity: "low", title: `${h1.length} H1 headings`, detail: "Multiple H1s dilute topical signal.", recommendation: "Keep one H1 per page; use H2s for sections." });

      if (h2.length < 2) seo.push({ id: "weak_structure", category: "seo", severity: "low", title: "Weak heading structure", detail: "Few or no H2 sub-sections make the page hard to scan.", recommendation: "Break the page into 3–6 H2 sections." });

      if (ogTags < 3) seo.push({ id: "no_og", category: "seo", severity: "medium", title: "Missing Open Graph tags", detail: "Links shared on social previews look bare.", recommendation: "Add og:title, og:description, og:image." });
      if (!canonical) seo.push({ id: "no_canonical", category: "seo", severity: "low", title: "No canonical tag", detail: "Duplicate-URL versions can split ranking signals.", recommendation: "Add <link rel='canonical'> to every page." });

      if (images.length > 0 && imagesWithAlt / images.length < 0.6)
        seo.push({ id: "alt_low", category: "seo", severity: "medium", title: `Only ${imagesWithAlt}/${images.length} images have alt text`, detail: "Image alts help SEO and accessibility.", recommendation: "Add descriptive alt text to every meaningful image." });

      if (internalLinks < 5) seo.push({ id: "few_internal", category: "seo", severity: "low", title: "Few internal links on the homepage", detail: "Internal linking helps search engines understand site structure.", recommendation: "Link to key service / portfolio / case study pages from the homepage." });

      // ---- Design findings ----
      if (!hasHeroHeadline) design.push({ id: "no_hero_headline", category: "design", severity: "high", title: "No clear hero headline", detail: "The first thing visitors see lacks a strong, scannable promise.", recommendation: "Add a one-line H1 that names the outcome you deliver." });
      if (!hasValueProp) design.push({ id: "no_value_prop", category: "design", severity: "medium", title: "Value proposition isn't clear above the fold", detail: "It is hard to tell what the visitor gets by working with you.", recommendation: "Lead with the outcome (e.g. 'We help SaaS teams ship faster')." });
      if (!hasTestimonials && !hasTrustLogos) design.push({ id: "no_trust", category: "design", severity: "medium", title: "Missing trust-building elements", detail: "No visible testimonials, reviews, or client logos.", recommendation: "Add 2–3 short testimonials or trusted-by logos near the hero." });
      if (!hasCaseStudies && !hasPortfolio) design.push({ id: "no_proof", category: "design", severity: "medium", title: "No portfolio or case studies", detail: "Visitors cannot see proof of past results.", recommendation: "Surface 3 case studies or featured projects." });
      if (genericPhraseCount >= 2) design.push({ id: "generic_copy", category: "design", severity: "medium", title: "Generic 'we are passionate' copy", detail: `Detected ${genericPhraseCount} clichéd phrases that signal a template feel.`, recommendation: "Rewrite the hero/about copy with specifics — who, what, and the outcome." });

      // ---- Conversion findings ----
      if (ctaButtons === 0) conversion.push({ id: "no_cta", category: "conversion", severity: "high", title: "No call-to-action buttons detected", detail: "Visitors have nothing obvious to click.", recommendation: "Add a primary CTA above the fold ('Book a call', 'Get a quote')." });
      else if (ctaButtons < 3) conversion.push({ id: "few_cta", category: "conversion", severity: "low", title: "Very few CTAs across the page", detail: "Long pages need repeated CTAs.", recommendation: "Repeat the primary CTA at the end of each major section." });

      if (!hasBookCta) conversion.push({ id: "no_book_cta", category: "conversion", severity: "medium", title: "No 'book a call' or 'request a quote' CTA", detail: "There is no obvious next step for high-intent visitors.", recommendation: "Add a scheduling link or quote-request CTA in the header." });
      if (forms === 0) conversion.push({ id: "no_form", category: "conversion", severity: "medium", title: "No contact or inquiry form", detail: "Visitors must email or call instead of self-serving.", recommendation: "Add a short contact form (name, email, message)." });
      if (!hasPhone && !hasEmail) conversion.push({ id: "no_contact", category: "conversion", severity: "high", title: "No visible phone or email", detail: "Motivated prospects can't reach you quickly.", recommendation: "Surface a phone number and email in the header and footer." });
      else if (!hasPhone) conversion.push({ id: "no_phone", category: "conversion", severity: "low", title: "No phone number on the homepage", detail: "Some prospects prefer to call.", recommendation: "Add a tel: link in the header." });
      if (!hasStickyCta) conversion.push({ id: "no_sticky_cta", category: "conversion", severity: "low", title: "No sticky CTA detected", detail: "Long pages lose buyers who scroll past the first CTA.", recommendation: "Add a sticky header CTA on mobile." });

      // ---- Content findings ----
      if (wordCount < 250) content.push({ id: "thin_content", category: "content", severity: "medium", title: `Thin homepage content (${wordCount} words)`, detail: "Too little context for visitors and search engines.", recommendation: "Expand to 400–800 words covering services, audience, and proof." });
      if (!hasServicesSection) content.push({ id: "no_services", category: "content", severity: "high", title: "Services aren't clearly explained", detail: "Visitors can't tell exactly what you sell.", recommendation: "Add a 'Services' or 'What we do' section with 3–6 offerings." });
      if (!hasWhoWeHelp) content.push({ id: "no_audience", category: "content", severity: "medium", title: "No 'who we help' framing", detail: "Visitors can't immediately self-identify.", recommendation: "Add a short 'Built for [audience]' line near the hero." });
      if (!hasWhyChooseUs) content.push({ id: "no_why_us", category: "content", severity: "low", title: "No 'why us' differentiation", detail: "Hard for visitors to see how you compare.", recommendation: "Add a short 'Why us' block with 3 specific differentiators." });
    } catch {
      // ignore parse failures; use empty signals
    }
  }

  // Robots / sitemap (cheap external checks)
  try {
    const origin = new URL(url).origin;
    const [robots, sitemap] = await Promise.all([
      checkUrlOk(`${origin}/robots.txt`),
      checkUrlOk(`${origin}/sitemap.xml`),
    ]);
    signals.robotsOk = robots;
    signals.sitemapOk = sitemap;
    if (!robots) seo.push({ id: "no_robots", category: "seo", severity: "low", title: "robots.txt missing", detail: "Crawlers have no guidance on which paths to index.", recommendation: "Publish a /robots.txt." });
    if (!sitemap) seo.push({ id: "no_sitemap", category: "seo", severity: "low", title: "sitemap.xml missing", detail: "Search engines discover URLs slower without a sitemap.", recommendation: "Publish a /sitemap.xml and link it in robots.txt." });
  } catch {
    // ignore
  }

  // ---- Business opportunities ----
  const business: Finding[] = [];
  if (mm.lcp_ms && mm.lcp_ms > 4000 && (signals.ctaButtonCount === 0 || !signals.hasBookCta))
    business.push({ id: "slow_no_cta", category: "business", severity: "high", title: "Slow mobile + weak CTA likely costs inquiries", detail: "Pages that load slowly and lack a clear next step convert poorly on mobile.", impact: "Likely losing a meaningful share of mobile inquiries." });
  if (signals.genericPhraseCount >= 2 && !signals.hasCaseStudies)
    business.push({ id: "trust_gap", category: "business", severity: "medium", title: "Generic copy without proof reduces trust", detail: "Visitors land on familiar phrases with no case studies to back them up." });
  if (!signals.hasWhoWeHelp || !signals.hasServicesSection)
    business.push({ id: "audience_clarity", category: "business", severity: "medium", title: "Audience and services aren't clear", detail: "Right-fit buyers leave before identifying themselves.", impact: "Reduces qualified inquiries even when traffic is healthy." });
  if (m.seo != null && m.seo < 85)
    business.push({ id: "seo_discover", category: "business", severity: "medium", title: "SEO basics may limit discoverability", detail: "Foundational SEO gaps make organic growth harder than it needs to be." });

  // ---- Top priority issues ----
  const all = [...technical, ...seo, ...design, ...conversion, ...content];
  const sevRank = { high: 0, medium: 1, low: 2 } as const;
  const top = [...all].sort((a, b) => sevRank[a.severity] - sevRank[b.severity]).slice(0, 6);

  // ---- Recommended services ----
  const services: string[] = [];
  if (technical.some((t) => ["perf_low", "perf_med", "lcp_poor", "lcp_med", "cls_poor", "tbt_poor", "mobile_gap"].includes(t.id)))
    services.push("Performance optimization");
  if (seo.some((s) => ["no_title", "short_title", "no_meta", "no_h1", "weak_structure", "no_og", "no_canonical", "alt_low", "no_sitemap", "no_robots"].includes(s.id)))
    services.push("On-page SEO foundations");
  if (design.length >= 2) services.push("Homepage redesign / brand refresh");
  if (conversion.length >= 2) services.push("Conversion rate optimization");
  if (content.length >= 2) services.push("Copywriting & content strategy");

  return {
    html_fetched: !!html,
    html_excerpt: htmlExcerpt,
    signals,
    technical_findings: technical,
    seo_findings: seo,
    design_findings: design,
    conversion_findings: conversion,
    content_findings: content,
    business_opportunities: business,
    top_priority_issues: top,
    recommended_services: services,
  };
}
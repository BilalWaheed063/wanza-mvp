export const SPAM_WORDS = [
  "free",
  "guaranteed",
  "guarantee",
  "urgent",
  "act now",
  "limited time",
  "limited offer",
  "100%",
  "instant",
  "winner",
  "risk-free",
  "no obligation",
  "amazing",
  "incredible",
  "click here",
  "buy now",
];

export const FORBIDDEN_BODY_PHRASES = [
  "your website is bad",
  "your site has many issues",
  "we guarantee ranking",
  "i found serious problems",
  "many issues",
  "lots of issues",
  "serious problems",
];

export function isSpammySubject(subject: string): { ok: boolean; reason?: string } {
  if (!subject) return { ok: false, reason: "Empty subject" };
  if (subject.length > 70) return { ok: false, reason: "Too long" };
  const exclamations = (subject.match(/!/g) || []).length;
  if (exclamations > 1) return { ok: false, reason: "Too many exclamations" };
  const upper = subject.replace(/[^A-Za-z]/g, "");
  if (upper.length > 6) {
    const upperRatio = upper.split("").filter((c) => c === c.toUpperCase()).length / upper.length;
    if (upperRatio > 0.6) return { ok: false, reason: "All caps" };
  }
  const lower = subject.toLowerCase();
  for (const w of SPAM_WORDS) {
    if (lower.includes(w)) return { ok: false, reason: `Spammy word: "${w}"` };
  }
  return { ok: true };
}

export interface SubjectOption {
  category: string;
  text: string;
  reason?: string;
}

export interface QualityResult {
  score: number;
  breakdown: Record<string, { points: number; max: number; ok: boolean; note?: string }>;
}

export function scoreProposalQuality(args: {
  subject: string;
  body: string;
  lead: { name?: string | null; company?: string | null; website?: string | null };
  observations: string[];
  reportUrl?: string | null;
  verifyUrl?: string | null;
}): QualityResult {
  const body = args.body || "";
  const lowerBody = body.toLowerCase();
  const company = (args.lead.company || "").toLowerCase();
  const website = (args.lead.website || "").toLowerCase();

  const breakdown: QualityResult["breakdown"] = {};
  const add = (k: string, ok: boolean, max: number, note?: string) =>
    (breakdown[k] = { points: ok ? max : 0, max, ok, note });

  add("mentions_company_or_site", !!(company && lowerBody.includes(company)) || !!(website && lowerBody.includes(website.replace(/^https?:\/\//, "").replace(/^www\./, ""))), 10);
  add("three_specific_findings", args.observations.filter((o) => o && o.length > 10).length >= 3, 20);
  add("has_business_impact", /(inquir|conversion|trust|impression|leads|customers|visitor)/i.test(body), 10);
  add("has_soft_cta", /(would you|happy to|if helpful|short improvement plan|15[- ]min|share a|reply if)/i.test(body), 10);
  add("has_report_link", !!args.reportUrl && body.includes(args.reportUrl), 10);
  add("has_pagespeed_link", !!args.verifyUrl && body.includes(args.verifyUrl), 10);
  const subjectCheck = isSpammySubject(args.subject);
  add("subject_clean", subjectCheck.ok, 15, subjectCheck.reason);
  const wc = body.split(/\s+/).filter(Boolean).length;
  add("good_body_length", wc >= 90 && wc <= 260, 10, `${wc} words`);
  const forbidden = FORBIDDEN_BODY_PHRASES.find((p) => lowerBody.includes(p));
  add("no_forbidden_phrases", !forbidden, 5, forbidden ? `Contains "${forbidden}"` : undefined);

  const score = Object.values(breakdown).reduce((s, v) => s + v.points, 0);
  return { score, breakdown };
}

export function pickBestSubject(options: SubjectOption[]): { index: number; reason: string } {
  let bestIdx = 0;
  let bestScore = -Infinity;
  let bestReason = "";
  options.forEach((opt, i) => {
    let s = 0;
    let why: string[] = [];
    const check = isSpammySubject(opt.text);
    if (!check.ok) {
      // heavy penalty
      s -= 50;
      why.push(`flagged (${check.reason})`);
    }
    const len = opt.text.length;
    if (len <= 65) {
      s += 10;
      why.push("good length");
    } else if (len <= 75) {
      s += 4;
    } else {
      s -= 10;
      why.push("too long");
    }
    // curiosity / personal categories
    if (/curios|quick win|personal|conversion/i.test(opt.category)) {
      s += 6;
      why.push("curiosity/specific");
    }
    // mentions of company/site placeholders survived
    if (/\{\{|\}\}/.test(opt.text)) {
      s -= 20;
      why.push("template placeholder leaked");
    }
    if (s > bestScore) {
      bestScore = s;
      bestIdx = i;
      bestReason = why.join(", ") || "highest overall fit";
    }
  });
  return { index: bestIdx, reason: bestReason };
}
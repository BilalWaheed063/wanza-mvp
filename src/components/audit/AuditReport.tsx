import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ExternalLink, Image as ImageIcon } from "lucide-react";

export type Strategy = "mobile" | "desktop";

export interface AuditView {
  website_url: string;
  normalized_url?: string;
  created_at?: string;
  fetch_time?: string | null;
  performance_score: number | null;
  accessibility_score: number | null;
  best_practices_score: number | null;
  seo_score: number | null;
  mobile_score: number | null;
  desktop_score: number | null;
  fcp_ms: number | null;
  lcp_ms: number | null;
  tbt_ms: number | null;
  cls: number | null;
  speed_index_ms: number | null;
  tti_ms: number | null;
  final_screenshot: string | null;
  page_title?: string | null;
  meta_description?: string | null;
  opportunities: any[];
  diagnostics: any[];
  passed_audits: any[];
  failed_audits: any[];
  top_issues: any[];
  recommendations: any[];
  pagespeed_verify_url: string | null;
  mobile_raw?: any;
  desktop_raw?: any;
  status?: string;
}

export function scoreColor(score: number | null | undefined) {
  if (score == null) return "text-muted-foreground";
  if (score >= 90) return "text-success";
  if (score >= 50) return "text-warning";
  return "text-destructive";
}

export function scoreStroke(score: number | null | undefined) {
  if (score == null) return "stroke-muted";
  if (score >= 90) return "stroke-success";
  if (score >= 50) return "stroke-warning";
  return "stroke-destructive";
}

export function ScoreGauge({
  score,
  size = 140,
  label,
}: {
  score: number | null;
  size?: number;
  label?: string;
}) {
  const r = (size - 14) / 2;
  const c = 2 * Math.PI * r;
  const pct = score == null ? 0 : Math.max(0, Math.min(100, score));
  const off = c - (pct / 100) * c;
  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 absolute inset-0"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className="fill-none stroke-border"
          strokeWidth={8}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          className={`fill-none ${scoreStroke(score)} transition-[stroke-dashoffset] duration-700`}
          strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={off}
        />
      </svg>
      <div className="relative flex flex-col items-center">
        <div className={`font-semibold ${scoreColor(score)}`} style={{ fontSize: size * 0.28 }}>
          {score ?? "—"}
        </div>
        {label && (
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-0.5">
            {label}
          </div>
        )}
      </div>
    </div>
  );
}

function ScoreCard({ label, score }: { label: string; score: number | null }) {
  if (score == null) return null;
  return (
    <Card className="p-4 flex flex-col items-center justify-center metric-ring">
      <ScoreGauge score={score} size={88} />
      <div className="text-xs uppercase tracking-wider text-muted-foreground mt-1">{label}</div>
    </Card>
  );
}

function fmtMs(v: number | null) {
  if (v == null) return "—";
  if (v < 1000) return `${Math.round(v)} ms`;
  return `${(v / 1000).toFixed(2)} s`;
}

function metricColor(
  value: number | null,
  thresholds: { good: number; needs: number },
  lowerIsBetter = true,
) {
  if (value == null) return "text-muted-foreground";
  const good = lowerIsBetter ? value <= thresholds.good : value >= thresholds.good;
  const needs = lowerIsBetter ? value <= thresholds.needs : value >= thresholds.needs;
  if (good) return "text-success";
  if (needs) return "text-warning";
  return "text-destructive";
}

function MetricCard({
  label,
  value,
  color,
  sub,
}: {
  label: string;
  value: string;
  color: string;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card/70 p-4 shadow-premium-sm">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`text-2xl font-semibold mt-1 ${color}`}>{value}</div>
      {sub && <div className="text-[11px] text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}

function ScreenshotBox({ src }: { src: string | null }) {
  if (!src) {
    return (
      <div className="aspect-[9/16] rounded-2xl border border-dashed border-border flex flex-col items-center justify-center text-muted-foreground text-xs gap-2 p-4 text-center">
        <ImageIcon className="w-6 h-6" />
        Screenshot unavailable. Re-run audit.
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-border overflow-hidden bg-slate-950/5 max-h-[420px] flex items-center justify-center">
      <img src={src} alt="Page screenshot" className="max-h-[420px] w-auto" />
    </div>
  );
}

export function AuditReport({
  audit,
  publicReportUrl,
  showStrategyToggle = true,
  isPublicView = false,
  rightActions,
}: {
  audit: AuditView;
  publicReportUrl?: string;
  showStrategyToggle?: boolean;
  isPublicView?: boolean;
  rightActions?: React.ReactNode;
}) {
  const [strategy, setStrategy] = useState<Strategy>("mobile");
  const raw = strategy === "mobile" ? audit.mobile_raw : audit.desktop_raw;
  const cats = raw?.categories ?? {
    performance: strategy === "mobile" ? audit.mobile_score : audit.desktop_score,
    accessibility: audit.accessibility_score,
    best_practices: audit.best_practices_score,
    seo: audit.seo_score,
  };
  const metrics = raw?.metrics ?? {
    fcp_ms: audit.fcp_ms,
    lcp_ms: audit.lcp_ms,
    tbt_ms: audit.tbt_ms,
    cls: audit.cls,
    speed_index_ms: audit.speed_index_ms,
    tti_ms: audit.tti_ms,
  };
  const screenshot = raw?.finalScreenshot ?? audit.final_screenshot;
  const opportunities = raw?.opportunities ?? audit.opportunities ?? [];
  const diagnostics = raw?.diagnostics ?? audit.diagnostics ?? [];
  const passed = raw?.passed ?? audit.passed_audits ?? [];

  const agentic = cats.agentic_browsing ?? null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-5 shadow-premium-md">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Analyzed URL
            </div>
            <a
              href={audit.normalized_url || audit.website_url}
              target="_blank"
              rel="noreferrer"
              className="text-base font-medium text-primary truncate inline-flex items-center gap-1 hover:underline"
            >
              {audit.normalized_url || audit.website_url}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <div className="text-xs text-muted-foreground mt-1">
              {audit.fetch_time
                ? `Audited ${new Date(audit.fetch_time).toLocaleString()}`
                : audit.created_at
                  ? `Audited ${new Date(audit.created_at).toLocaleString()}`
                  : ""}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {showStrategyToggle && (
              <div className="inline-flex rounded-md border border-border bg-card overflow-hidden text-xs">
                <button
                  className={`px-3 py-1.5 ${strategy === "mobile" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                  onClick={() => setStrategy("mobile")}
                >
                  Mobile
                </button>
                <button
                  className={`px-3 py-1.5 ${strategy === "desktop" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
                  onClick={() => setStrategy("desktop")}
                >
                  Desktop
                </button>
              </div>
            )}
            {publicReportUrl && !isPublicView && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(publicReportUrl);
                }}
              >
                Copy public report
              </Button>
            )}
            {audit.pagespeed_verify_url && (
              <Button asChild variant="outline" size="sm">
                <a href={audit.pagespeed_verify_url} target="_blank" rel="noreferrer">
                  Verify on Google PageSpeed <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </Button>
            )}
            {rightActions}
          </div>
        </div>
      </Card>

      {/* Score cards row */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
        <ScoreCard label="Performance" score={cats.performance ?? null} />
        <ScoreCard label="Accessibility" score={cats.accessibility ?? audit.accessibility_score} />
        <ScoreCard
          label="Best Practices"
          score={cats.best_practices ?? audit.best_practices_score}
        />
        <ScoreCard label="SEO" score={cats.seo ?? audit.seo_score} />
        {agentic != null && <ScoreCard label="Agentic Browsing" score={agentic} />}
      </div>

      {/* Main: gauge + screenshot */}
      <div className="grid lg:grid-cols-2 gap-4">
        <Card className="p-6 flex flex-col items-center justify-center metric-ring">
          <ScoreGauge score={cats.performance ?? null} size={200} />
          <div className="text-sm font-medium mt-1">Performance ({strategy})</div>
          <div className="flex items-center gap-3 mt-3 text-[11px] text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-destructive" /> 0–49 Poor
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-warning" /> 50–89 Needs Work
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-success" /> 90–100 Good
            </span>
          </div>
        </Card>
        <Card className="p-4 shadow-premium-md">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Screenshot preview
            </div>
            <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
              {strategy}
            </span>
          </div>
          <ScreenshotBox src={screenshot} />
        </Card>
      </div>

      {/* Metrics */}
      <Card className="p-5 shadow-premium-md">
        <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3">
          Core Web Vitals & metrics
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          <MetricCard
            label="First Contentful Paint"
            value={fmtMs(metrics.fcp_ms ?? null)}
            color={metricColor(metrics.fcp_ms ?? null, { good: 1800, needs: 3000 })}
          />
          <MetricCard
            label="Largest Contentful Paint"
            value={fmtMs(metrics.lcp_ms ?? null)}
            color={metricColor(metrics.lcp_ms ?? null, { good: 2500, needs: 4000 })}
          />
          <MetricCard
            label="Total Blocking Time"
            value={fmtMs(metrics.tbt_ms ?? null)}
            color={metricColor(metrics.tbt_ms ?? null, { good: 200, needs: 600 })}
          />
          <MetricCard
            label="Cumulative Layout Shift"
            value={metrics.cls == null ? "—" : Number(metrics.cls).toFixed(3)}
            color={metricColor(metrics.cls ?? null, { good: 0.1, needs: 0.25 })}
          />
          <MetricCard
            label="Speed Index"
            value={fmtMs(metrics.speed_index_ms ?? null)}
            color={metricColor(metrics.speed_index_ms ?? null, { good: 3400, needs: 5800 })}
          />
          {metrics.tti_ms != null && (
            <MetricCard
              label="Time to Interactive"
              value={fmtMs(metrics.tti_ms)}
              color={metricColor(metrics.tti_ms, { good: 3800, needs: 7300 })}
            />
          )}
        </div>
      </Card>

      {/* Top issues */}
      {audit.top_issues && audit.top_issues.length > 0 && (
        <Card className="p-5">
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3">
            Top issues to fix
          </div>
          <div className="divide-y divide-border">
            {audit.top_issues.map((i: any, idx: number) => (
              <div key={`${i.id}_${idx}`} className="py-3 flex items-start gap-3">
                <span
                  className={`mt-0.5 text-[10px] uppercase font-mono px-1.5 py-0.5 rounded shrink-0 ${i.severity === "high" ? "bg-destructive/15 text-destructive" : i.severity === "medium" ? "bg-warning/15 text-warning" : "bg-muted text-muted-foreground"}`}
                >
                  {i.severity}
                </span>
                <div>
                  <div className="text-sm font-medium">{i.title}</div>
                  <div className="text-xs text-muted-foreground">{i.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Recommendations */}
      {audit.recommendations && audit.recommendations.length > 0 && (
        <Card className="p-5">
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-3">
            Recommendations
          </div>
          <ul className="space-y-2 text-sm">
            {audit.recommendations.map((r: string, i: number) => (
              <li key={i} className="flex gap-2">
                <span className="text-primary">→</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Opportunities */}
      {opportunities.length > 0 && (
        <Card className="p-1">
          <div className="p-4 pb-2 text-xs uppercase tracking-wider text-muted-foreground">
            Opportunities ({opportunities.length})
          </div>
          <Accordion type="multiple" className="px-4 pb-2">
            {opportunities.map((o: any) => (
              <AccordionItem key={o.id} value={o.id}>
                <AccordionTrigger>
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full ${o.score == null ? "bg-muted" : o.score >= 0.9 ? "bg-success" : o.score >= 0.5 ? "bg-warning" : "bg-destructive"}`}
                    />
                    <span className="truncate font-medium text-sm">{o.title}</span>
                    {o.displayValue && (
                      <span className="ml-auto text-xs text-muted-foreground">
                        {o.displayValue}
                      </span>
                    )}
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="text-xs text-muted-foreground prose-sm">{o.description}</div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Card>
      )}

      {/* Diagnostics */}
      {diagnostics.length > 0 && (
        <Card className="p-1">
          <div className="p-4 pb-2 text-xs uppercase tracking-wider text-muted-foreground">
            Diagnostics ({diagnostics.length})
          </div>
          <Accordion type="multiple" className="px-4 pb-2">
            {diagnostics.slice(0, 20).map((o: any) => (
              <AccordionItem key={o.id} value={o.id}>
                <AccordionTrigger>
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <span
                      className={`w-2 h-2 rounded-full ${o.score == null ? "bg-muted" : o.score >= 0.9 ? "bg-success" : o.score >= 0.5 ? "bg-warning" : "bg-destructive"}`}
                    />
                    <span className="truncate text-sm">{o.title}</span>
                    {o.displayValue && (
                      <span className="ml-auto text-xs text-muted-foreground">
                        {o.displayValue}
                      </span>
                    )}
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="text-xs text-muted-foreground">{o.description}</div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Card>
      )}

      {/* Passed */}
      {passed.length > 0 && (
        <Card className="p-1">
          <Accordion type="single" collapsible className="px-4 py-2">
            <AccordionItem value="passed">
              <AccordionTrigger>
                <div className="text-xs uppercase tracking-wider text-muted-foreground">
                  Passed audits ({passed.length})
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="text-sm divide-y divide-border">
                  {passed.map((p: any) => (
                    <li key={p.id} className="py-2 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-success" />
                      <span className="text-muted-foreground">{p.title}</span>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </Card>
      )}
    </div>
  );
}

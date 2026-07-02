import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { listAudits, analyzeWebsite } from "@/lib/audits.functions";
import { scoreColor } from "@/components/audit/AuditReport";
import { ExternalLink, RefreshCw, Link as LinkIcon } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";

export const Route = createFileRoute("/_authenticated/audits")({
  head: () => ({ meta: [{ title: "Audits — AI Outreach Pro" }] }),
  component: AuditsPage,
});

function AuditsPage() {
  const list = useServerFn(listAudits);
  const reRun = useServerFn(analyzeWebsite);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["audits"], queryFn: () => list() });
  const [busy, setBusy] = useState<string | null>(null);

  async function rerun(leadId: string) {
    setBusy(leadId);
    try {
      await reRun({ data: { leadId } });
      toast.success("Audit re-run");
      qc.invalidateQueries({ queryKey: ["audits"] });
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageHeader title="Website audits" description="PageSpeed reports across all your leads." />
      <div className="page-shell">
        <Card className="overflow-hidden shadow-premium-md">
          <table className="w-full text-sm premium-table">
            <thead className="premium-table-head">
              <tr className="text-left text-xs uppercase tracking-[0.14em] text-muted-foreground border-b border-border">
                <th className="px-4 py-3">Company</th>
                <th className="px-4 py-3">Website</th>
                <th className="px-4 py-3">Perf</th>
                <th className="px-4 py-3">SEO</th>
                <th className="px-4 py-3">A11y</th>
                <th className="px-4 py-3">BP</th>
                <th className="px-4 py-3">Lead</th>
                <th className="px-4 py-3">Analyzed</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-muted-foreground">
                    Loading…
                  </td>
                </tr>
              )}
              {!isLoading && (data ?? []).length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-muted-foreground">
                    No audits yet. Run one from a lead.
                  </td>
                </tr>
              )}
              {(data ?? []).map((a: any) => {
                const lead = a.leads ?? {};
                return (
                  <tr key={a.id} className="transition-colors hover:bg-accent/45">
                    <td className="px-4 py-3 font-medium">{lead.company || lead.name || "—"}</td>
                    <td className="px-4 py-3 max-w-[220px] truncate">
                      <a
                        href={a.normalized_url ?? a.website_url ?? lead.website}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline"
                      >
                        {a.website_url ?? lead.website ?? "—"}
                      </a>
                    </td>
                    <td className={`px-4 py-3 font-mono ${scoreColor(a.performance_score)}`}>
                      {a.performance_score ?? "—"}
                    </td>
                    <td className={`px-4 py-3 font-mono ${scoreColor(a.seo_score)}`}>
                      {a.seo_score ?? "—"}
                    </td>
                    <td className={`px-4 py-3 font-mono ${scoreColor(a.accessibility_score)}`}>
                      {a.accessibility_score ?? "—"}
                    </td>
                    <td className={`px-4 py-3 font-mono ${scoreColor(a.best_practices_score)}`}>
                      {a.best_practices_score ?? "—"}
                    </td>
                    <td className="px-4 py-3 font-mono">{a.score ?? "—"}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(a.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 justify-end">
                        <Button asChild size="sm" variant="outline">
                          <Link to="/audits/$id" params={{ id: a.id }}>
                            View
                          </Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busy === a.lead_id}
                          onClick={() => rerun(a.lead_id)}
                          title="Re-run"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </Button>
                        {a.public_report_slug && (
                          <Button
                            size="sm"
                            variant="ghost"
                            title="Copy public report"
                            onClick={() => {
                              navigator.clipboard.writeText(
                                `${window.location.origin}/public-report/${a.public_report_slug}`,
                              );
                              toast.success("Public link copied");
                            }}
                          >
                            <LinkIcon className="w-3.5 h-3.5" />
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" asChild title="Verify on Google">
                          <a
                            href={`https://pagespeed.web.dev/analysis?url=${encodeURIComponent(a.normalized_url ?? a.website_url ?? lead.website ?? "")}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      </div>
    </>
  );
}

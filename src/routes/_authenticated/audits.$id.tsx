import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getAudit, analyzeWebsite } from "@/lib/audits.functions";
import { generateProposal } from "@/lib/proposals.functions";
import { AuditReport } from "@/components/audit/AuditReport";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/audits/$id")({
  head: () => ({ meta: [{ title: "Audit report — AI Outreach Pro" }] }),
  component: AuditDetail,
});

function AuditDetail() {
  const { id } = useParams({ from: "/_authenticated/audits/$id" });
  const get = useServerFn(getAudit);
  const reRun = useServerFn(analyzeWebsite);
  const genProp = useServerFn(generateProposal);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["audit", id],
    queryFn: () => get({ data: { id } }),
  });
  const [busy, setBusy] = useState<string | null>(null);

  if (isLoading || !data) return <div className="p-8 text-muted-foreground">Loading…</div>;
  const { audit, lead } = data;

  const publicUrl = audit.public_report_slug
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/public-report/${audit.public_report_slug}`
    : undefined;

  async function rerun() {
    setBusy("rerun");
    try {
      await reRun({ data: { leadId: audit.lead_id } });
      toast.success("Audit re-run");
      qc.invalidateQueries({ queryKey: ["audit", id] });
      qc.invalidateQueries({ queryKey: ["audits"] });
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(null);
    }
  }

  async function addToProposal() {
    setBusy("prop");
    try {
      await genProp({ data: { leadId: audit.lead_id } });
      toast.success("Proposal drafted from this audit");
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageHeader
        title={lead?.company || lead?.name || audit.website_url || "Audit"}
        description={lead?.email}
        actions={
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" size="sm" asChild>
              <Link to="/audits">← All audits</Link>
            </Button>
            {lead && (
              <Button variant="outline" size="sm" asChild>
                <Link to="/leads/$id" params={{ id: lead.id }}>
                  View lead
                </Link>
              </Button>
            )}
          </div>
        }
      />
      <div className="page-shell">
        {audit.status === "failed" ? (
          <Card className="p-8 text-center">
            <div className="text-destructive font-medium mb-2">Audit failed</div>
            <div className="text-sm text-muted-foreground mb-4">{audit.error_message}</div>
            <Button onClick={rerun} disabled={busy === "rerun"}>
              {busy === "rerun" ? "Retrying…" : "Retry audit"}
            </Button>
          </Card>
        ) : (
          <AuditReport
            audit={audit as any}
            publicReportUrl={publicUrl}
            rightActions={
              <>
                <Button size="sm" onClick={rerun} disabled={busy === "rerun"}>
                  {busy === "rerun" ? "Re-running…" : "Re-run audit"}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={addToProposal}
                  disabled={busy === "prop"}
                >
                  {busy === "prop" ? "Drafting…" : "Add to proposal"}
                </Button>
                <Button size="sm" variant="ghost" disabled title="Coming soon">
                  Download PDF
                </Button>
              </>
            }
          />
        )}
      </div>
    </>
  );
}

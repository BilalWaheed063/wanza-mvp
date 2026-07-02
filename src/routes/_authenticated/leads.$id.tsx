import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { getLead, deleteLead, upsertLead } from "@/lib/leads.functions";
import { auditLead } from "@/lib/audit.functions";
import {
  generateProposal,
  updateProposal,
  approveProposal,
  sendProposalNow,
  regenerateProposalSubjects,
} from "@/lib/proposals.functions";
import { scheduleFollowUps } from "@/lib/follow-ups.functions";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/leads/$id")({
  head: () => ({ meta: [{ title: "Lead — AI Outreach Pro" }] }),
  component: LeadDetail,
});

function normalizedScore(value: any): number | null {
  if (value == null || value === "") return null;
  const n = Number(value);
  if (Number.isNaN(n)) return null;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function getAuditCategoryValue(audit: any, key: string, stored?: any) {
  const mobileCats = audit?.mobile_raw?.categories ?? {};
  const desktopCats = audit?.desktop_raw?.categories ?? {};
  return normalizedScore(stored ?? mobileCats[key] ?? desktopCats[key]);
}

function getAuditCategoryCards(audit: any) {
  return [
    {
      label: "Performance",
      value: normalizedScore(
        audit?.performance_score ??
          audit?.mobile_score ??
          audit?.mobile_raw?.categories?.performance ??
          audit?.desktop_score ??
          audit?.desktop_raw?.categories?.performance,
      ),
    },
    {
      label: "Accessibility",
      value: getAuditCategoryValue(audit, "accessibility", audit?.accessibility_score),
    },
    {
      label: "Best Practices",
      value: getAuditCategoryValue(audit, "best_practices", audit?.best_practices_score),
    },
    {
      label: "SEO",
      value: getAuditCategoryValue(audit, "seo", audit?.seo_score),
    },
  ];
}

function getAuditDisplayScore(audit: any): number | null {
  if (!audit) return null;
  const weights: Record<string, number> = {
    Performance: 0.45,
    Accessibility: 0.15,
    "Best Practices": 0.15,
    SEO: 0.25,
  };

  let total = 0;
  let usedWeight = 0;

  for (const item of getAuditCategoryCards(audit)) {
    if (item.value == null) continue;
    const weight = weights[item.label] ?? 0;
    total += item.value * weight;
    usedWeight += weight;
  }

  if (!usedWeight) return normalizedScore(audit.score);
  return normalizedScore(total / usedWeight);
}

function LeadDetail() {
  const { id } = useParams({ from: "/_authenticated/leads/$id" });
  const get = useServerFn(getLead);
  const audit = useServerFn(auditLead);
  const genProp = useServerFn(generateProposal);
  const updateProp = useServerFn(updateProposal);
  const approve = useServerFn(approveProposal);
  const sendNow = useServerFn(sendProposalNow);
  const regenSubjects = useServerFn(regenerateProposalSubjects);
  const sched = useServerFn(scheduleFollowUps);
  const del = useServerFn(deleteLead);
  const upd = useServerFn(upsertLead);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["lead", id],
    queryFn: () => get({ data: { id } }),
  });
  const [busy, setBusy] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState({ subject: "", body_md: "" });

  if (isLoading || !data) return <div className="page-shell text-muted-foreground">Loading…</div>;
  const { lead, audits, proposals, events } = data;
  const latestAudit = audits[0];
  const latestAuditScore = getAuditDisplayScore(latestAudit);
  const overviewScore = latestAuditScore ?? normalizedScore(lead.score);

  const auditStatus = lead.audit_status as string | undefined;
  const auditPill = (() => {
    if (!auditStatus || auditStatus === "none") return null;
    const map: Record<string, { label: string; cls: string }> = {
      pending: { label: "Audit pending", cls: "bg-warning/15 text-warning" },
      running: { label: "Audit running…", cls: "bg-primary/15 text-primary animate-pulse" },
      completed: { label: "Audit completed", cls: "bg-success/15 text-success" },
      failed: { label: "Audit failed", cls: "bg-destructive/15 text-destructive" },
    };
    const x = map[auditStatus] ?? { label: auditStatus, cls: "bg-muted text-muted-foreground" };
    return (
      <span className={`text-[11px] font-mono uppercase px-2 py-0.5 rounded ${x.cls}`}>
        {x.label}
      </span>
    );
  })();

  async function run(name: string, fn: () => Promise<unknown>) {
    setBusy(name);
    try {
      await fn();
      qc.invalidateQueries({ queryKey: ["lead", id] });
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      <PageHeader
        title={lead.name || lead.email}
        description={
          <span className="flex items-center gap-2 flex-wrap">
            <span>
              {lead.company
                ? `${lead.company} · ${lead.website ?? ""}`
                : (lead.website ?? lead.email)}
            </span>
            {auditPill}
          </span>
        }
        actions={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link to="/leads">← All leads</Link>
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={async () => {
                if (!confirm("Delete this lead and all its data?")) return;
                await del({ data: { id } });
                toast.success("Deleted");
                window.location.href = "/leads";
              }}
            >
              Delete
            </Button>
          </div>
        }
      />
      <div className="page-shell">
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="audit">
              Audit{" "}
              {latestAuditScore != null && (
                <span className="ml-1 text-xs font-mono">({latestAuditScore})</span>
              )}
            </TabsTrigger>
            <TabsTrigger value="proposals">Proposals ({proposals.length})</TabsTrigger>
            <TabsTrigger value="emails">Emails ({events.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <Card className="p-5 grid grid-cols-1 gap-4 text-sm md:grid-cols-2 shadow-premium-md">
              <Field
                label="Status"
                value={<span className="font-mono uppercase text-xs">{lead.status}</span>}
              />
              <Field
                label="Score"
                value={<span className="font-mono">{overviewScore ?? "—"}</span>}
              />
              <Field label="Email" value={lead.email} />
              <Field label="Phone" value={lead.phone || "—"} />
              <Field
                label="Website"
                value={
                  lead.website ? (
                    <a
                      href={lead.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-primary underline"
                    >
                      {lead.website}
                    </a>
                  ) : (
                    "—"
                  )
                }
              />
              <Field
                label="Last contacted"
                value={
                  lead.last_contacted_at
                    ? new Date(lead.last_contacted_at).toLocaleString()
                    : "Never"
                }
              />
            </Card>
            <Card className="p-5 shadow-premium-md">
              <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                Notes
              </div>
              <NotesEditor
                lead={lead}
                onSave={async (notes) => {
                  await upd({ data: { id: lead.id, email: lead.email, notes } });
                  qc.invalidateQueries({ queryKey: ["lead", id] });
                  toast.success("Saved");
                }}
              />
            </Card>
            <div className="flex gap-2">
              <Button
                onClick={() => run("audit", () => audit({ data: { leadId: id } }))}
                disabled={busy === "audit" || !lead.website}
              >
                {busy === "audit" ? "Auditing…" : latestAudit ? "Re-run audit" : "Run audit"}
              </Button>
              {latestAudit && (
                <Button
                  variant="outline"
                  onClick={() => run("prop", () => genProp({ data: { leadId: id } }))}
                  disabled={busy === "prop"}
                >
                  {busy === "prop" ? "Generating…" : "Generate proposal"}
                </Button>
              )}
            </div>
          </TabsContent>

          <TabsContent value="audit">
            {!latestAudit ? (
              <Card className="p-10 text-center text-muted-foreground">
                No audit yet.
                <div className="mt-4">
                  <Button
                    onClick={() => run("audit", () => audit({ data: { leadId: id } }))}
                    disabled={!lead.website || busy === "audit"}
                  >
                    {busy === "audit" ? "Auditing…" : "Run audit now"}
                  </Button>
                </div>
                {!lead.website && (
                  <p className="mt-2 text-xs">Add a website URL to this lead first.</p>
                )}
              </Card>
            ) : (
              <div className="space-y-4">
                <AuditTabSummary
                  audit={latestAudit}
                  onRerun={() => run("audit", () => audit({ data: { leadId: id } }))}
                  busy={busy === "audit"}
                  onGenProp={() => run("prop", () => genProp({ data: { leadId: id } }))}
                  busyProp={busy === "prop"}
                />
              </div>
            )}
          </TabsContent>

          <TabsContent value="proposals" className="space-y-4">
            {proposals.length === 0 && (
              <Card className="p-10 text-center text-muted-foreground">
                No proposals yet — run an audit, then generate one.
              </Card>
            )}
            {proposals.map((p: any) => (
              <Card key={p.id} className="p-5 shadow-premium-md">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium">
                    {editing === p.id ? (
                      <Input
                        value={draft.subject}
                        onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                      />
                    ) : (
                      p.subject
                    )}
                  </div>
                  <span
                    className={`text-xs font-mono uppercase px-2 py-0.5 rounded ${p.status === "sent" ? "bg-primary/20 text-primary" : p.status === "failed" ? "bg-destructive/20 text-destructive" : "bg-muted text-muted-foreground"}`}
                  >
                    {p.status}
                    {p.is_follow_up ? ` · F${p.follow_up_step}` : ""}
                  </span>
                </div>
                {editing === p.id ? (
                  <Textarea
                    className="min-h-[220px] font-mono text-sm"
                    value={draft.body_md}
                    onChange={(e) => setDraft({ ...draft, body_md: e.target.value })}
                  />
                ) : (
                  <div className="text-sm whitespace-pre-wrap text-muted-foreground rounded-2xl border border-border bg-muted/25 p-4 leading-relaxed">
                    {p.body_md}
                  </div>
                )}
                <div className="flex gap-2 mt-3 flex-wrap">
                  {p.status === "draft" && editing !== p.id && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditing(p.id);
                          setDraft({ subject: p.subject, body_md: p.body_md });
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        onClick={() =>
                          run("approve" + p.id, async () => {
                            await approve({ data: { id: p.id } });
                            await sendNow({ data: { id: p.id } });
                            await sched({ data: { proposalId: p.id } });
                            toast.success("Sent + follow-ups scheduled");
                          })
                        }
                        disabled={busy === "approve" + p.id}
                      >
                        Approve & send now
                      </Button>
                    </>
                  )}
                  {p.status === "failed" && editing !== p.id && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditing(p.id);
                          setDraft({ subject: p.subject, body_md: p.body_md });
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        onClick={() =>
                          run("resend" + p.id, async () => {
                            await sendNow({ data: { id: p.id } });
                            toast.success("Email resent");
                          })
                        }
                        disabled={busy === "resend" + p.id}
                      >
                        {busy === "resend" + p.id ? "Resending…" : "Resend email"}
                      </Button>
                    </>
                  )}
                  {editing === p.id && (
                    <>
                      <Button
                        size="sm"
                        onClick={() =>
                          run("save" + p.id, async () => {
                            await updateProp({ data: { id: p.id, ...draft } });
                            setEditing(null);
                            toast.success("Updated");
                          })
                        }
                      >
                        Save
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
                        Cancel
                      </Button>
                    </>
                  )}
                  {p.error && <span className="text-xs text-destructive ml-2">{p.error}</span>}
                </div>
                <ProposalExtras
                  proposal={p}
                  onRegenSubjects={() =>
                    run("subs" + p.id, async () => {
                      await regenSubjects({ data: { id: p.id } });
                      toast.success("Subject options refreshed");
                    })
                  }
                  busy={busy === "subs" + p.id}
                />
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="emails">
            <Card className="divide-y divide-border shadow-premium-md">
              {events.length === 0 && (
                <div className="p-10 text-center text-muted-foreground">No events yet.</div>
              )}
              {events.map((e: any) => (
                <div key={e.id} className="px-4 py-2 flex items-center justify-between text-sm">
                  <span className="font-mono uppercase text-xs">{e.type}</span>
                  <span className="text-muted-foreground text-xs">
                    {new Date(e.occurred_at).toLocaleString()}
                  </span>
                </div>
              ))}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1">{value}</div>
    </div>
  );
}

function ProposalExtras({
  proposal,
  onRegenSubjects,
  busy,
}: {
  proposal: any;
  onRegenSubjects: () => void;
  busy: boolean;
}) {
  const opts =
    (proposal.subject_options as Array<{
      category: string;
      text: string;
      reason?: string;
    }> | null) ?? [];
  const score = proposal.quality_score as number | null;
  const selected = proposal.selected_subject || proposal.subject;
  const reason = proposal.subject_score_reason as string | null;
  if (!opts.length && score == null) return null;
  return (
    <div className="mt-3 border-t border-border pt-3 space-y-2">
      <div className="flex flex-wrap items-center gap-3 text-xs">
        {score != null && (
          <span
            className={`font-mono px-2 py-0.5 rounded ${score >= 85 ? "bg-success/15 text-success" : score >= 70 ? "bg-warning/15 text-warning" : "bg-destructive/15 text-destructive"}`}
          >
            Quality {score}/100
          </span>
        )}
        {reason && <span className="text-muted-foreground">Subject pick: {reason}</span>}
        <Button size="sm" variant="ghost" onClick={onRegenSubjects} disabled={busy}>
          {busy ? "Refreshing…" : "Regenerate subjects"}
        </Button>
      </div>
      {opts.length > 0 && (
        <details className="text-xs">
          <summary className="cursor-pointer text-muted-foreground">
            {opts.length} subject options
          </summary>
          <ul className="mt-2 space-y-1">
            {opts.map((o, i) => (
              <li
                key={i}
                className={`px-2 py-1 rounded ${o.text === selected ? "bg-primary/10" : ""}`}
              >
                <span className="font-mono text-[10px] uppercase text-muted-foreground mr-2">
                  {o.category}
                </span>
                <span>{o.text}</span>
                {o.reason && <span className="block text-muted-foreground pl-1">— {o.reason}</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function NotesEditor({ lead, onSave }: { lead: any; onSave: (n: string) => void }) {
  const [v, setV] = useState(lead.notes ?? "");
  return (
    <>
      <Textarea value={v} onChange={(e) => setV(e.target.value)} className="min-h-[100px]" />
      <Button size="sm" className="mt-2" onClick={() => onSave(v)}>
        Save notes
      </Button>
    </>
  );
}

function AuditTabSummary({
  audit,
  onRerun,
  busy,
  onGenProp,
  busyProp,
}: {
  audit: any;
  onRerun: () => void;
  busy: boolean;
  onGenProp: () => void;
  busyProp: boolean;
}) {
  const cats = getAuditCategoryCards(audit);
  const displayScore = getAuditDisplayScore(audit);
  const publicUrl = audit.public_report_slug
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/public-report/${audit.public_report_slug}`
    : null;
  const verifyUrl = audit.pagespeed_verify_url;
  const topIssues = (audit.top_issues as any[]) ?? (audit.issues as any[]) ?? [];
  return (
    <>
      <Card className="p-5 shadow-premium-md">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Audit score
            </div>
            <div className="text-4xl font-mono mt-1">
              {displayScore ?? "—"}
              <span className="text-base text-muted-foreground">/100</span>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button size="sm" asChild>
              <Link to="/audits/$id" params={{ id: audit.id }}>
                View full report
              </Link>
            </Button>
            <Button size="sm" variant="outline" onClick={onRerun} disabled={busy}>
              {busy ? "Re-running…" : "Re-run audit"}
            </Button>
            {publicUrl && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  navigator.clipboard.writeText(publicUrl);
                  toast.success("Public link copied");
                }}
              >
                Copy public report
              </Button>
            )}
            {verifyUrl && (
              <Button size="sm" variant="outline" asChild>
                <a href={verifyUrl} target="_blank" rel="noreferrer">
                  Verify on Google PageSpeed
                </a>
              </Button>
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {cats.map((c) => (
            <div
              key={c.label}
              className="rounded-2xl border border-border bg-card/70 p-3 text-center shadow-premium-sm"
            >
              <div
                className={`text-2xl font-semibold ${c.value == null ? "text-muted-foreground" : c.value >= 90 ? "text-success" : c.value >= 50 ? "text-warning" : "text-destructive"}`}
              >
                {c.value ?? "—"}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground mt-1">
                {c.label}
              </div>
            </div>
          ))}
        </div>
        {audit.final_screenshot && (
          <div className="mt-4 rounded-2xl overflow-hidden border border-border max-h-72 flex items-center justify-center bg-slate-950/5">
            <img src={audit.final_screenshot} alt="Screenshot" className="max-h-72 w-auto" />
          </div>
        )}
        <p className="text-sm text-muted-foreground mt-3">{audit.summary}</p>
      </Card>
      {topIssues.length > 0 && (
        <Card className="shadow-premium-md">
          <div className="p-4 border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
            Top issues ({topIssues.length})
          </div>
          <div className="divide-y divide-border">
            {topIssues.slice(0, 5).map((i: any, idx: number) => (
              <div key={`${i.id}_${idx}`} className="px-4 py-3 flex items-start gap-3">
                <span
                  className={`mt-1 text-[10px] uppercase font-mono px-1.5 py-0.5 rounded shrink-0 ${i.severity === "high" ? "bg-destructive/15 text-destructive" : i.severity === "medium" ? "bg-warning/15 text-warning" : "bg-muted text-muted-foreground"}`}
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
      {(audit.recommendations as string[])?.length > 0 && (
        <Card className="p-5 shadow-premium-md">
          <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
            Recommendations
          </div>
          <ul className="space-y-1 text-sm">
            {(audit.recommendations as string[]).map((r, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-primary">→</span>
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Button onClick={onGenProp} disabled={busyProp}>
        {busyProp ? "Generating…" : "Generate proposal from this audit"}
      </Button>
    </>
  );
}

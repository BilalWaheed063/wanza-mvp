import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  listLeads,
  upsertLead,
  bulkImportLeads,
  deleteLead,
  bulkDeleteLeads,
} from "@/lib/leads.functions";
import { bulkSendProposals, updateProposal } from "@/lib/proposals.functions";
import { Trash2, FileText, BarChart3, Send, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import Papa from "papaparse";

export const Route = createFileRoute("/_authenticated/leads")({
  head: () => ({ meta: [{ title: "Leads — AI Outreach Pro" }] }),
  component: LeadsLayout,
});

function LeadsLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname !== "/leads") return <Outlet />;
  return <LeadsList />;
}

function LeadsList() {
  const list = useServerFn(listLeads);
  const create = useServerFn(upsertLead);
  const bulk = useServerFn(bulkImportLeads);
  const del = useServerFn(deleteLead);
  const bulkDel = useServerFn(bulkDeleteLeads);
  const bulkSend = useServerFn(bulkSendProposals);
  const updProp = useServerFn(updateProposal);
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["leads"], queryFn: () => list() });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", website: "" });
  const [filter, setFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [tab, setTab] = useState<"leads" | "followups">("leads");
  const [proposalModal, setProposalModal] = useState<any | null>(null);
  const [auditModal, setAuditModal] = useState<any | null>(null);
  const [sending, setSending] = useState(false);
  const [editProp, setEditProp] = useState<{ subject: string; body_md: string } | null>(null);
  const [savingProp, setSavingProp] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await create({ data: form });
      toast.success("Lead added");
      setForm({ name: "", email: "", phone: "", company: "", website: "" });
      setOpen(false);
      qc.invalidateQueries({ queryKey: ["leads"] });
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (res) => {
        const rows = (res.data as any[])
          .map((r) => ({
            name: r.name || r.Name || r["Full Name"] || null,
            email: (r.email || r.Email || "").trim(),
            phone: r.phone || r.Phone || null,
            company: r.company || r.Company || null,
            website: r.website || r.Website || r.URL || r.url || null,
          }))
          .filter((r) => r.email);
        if (!rows.length)
          return toast.error("No valid rows. Expected columns: name,email,phone,company,website");
        try {
          const { count } = await bulk({ data: { leads: rows } });
          toast.success(`Imported ${count} leads`);
          qc.invalidateQueries({ queryKey: ["leads"] });
        } catch (err: any) {
          toast.error(err.message);
        }
      },
    });
  }

  async function onDelete(id: string, name: string) {
    if (!window.confirm(`Delete lead "${name || id}"?`)) return;
    try {
      await del({ data: { id } });
      toast.success("Lead deleted");
      qc.invalidateQueries({ queryKey: ["leads"] });
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    const visibleIds = rows.map((l: any) => l.id);
    const allSelected = visibleIds.every((id: string) => selectedIds.has(id));
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        visibleIds.forEach((id: string) => next.delete(id));
      } else {
        visibleIds.forEach((id: string) => next.add(id));
      }
      return next;
    });
  }

  async function onBulkDelete() {
    if (!selectedIds.size) return;
    if (!window.confirm(`Delete ${selectedIds.size} selected leads?`)) return;
    try {
      await bulkDel({ data: { ids: Array.from(selectedIds) } });
      toast.success(`${selectedIds.size} leads deleted`);
      setSelectedIds(new Set());
      qc.invalidateQueries({ queryKey: ["leads"] });
    } catch (err: any) {
      toast.error(err.message);
    }
  }

  async function onBulkSend() {
    const ids = Array.from(selectedIds);
    if (!ids.length) return;
    if (
      !window.confirm(
        `Send proposal emails to ${ids.length} selected leads? Any missing proposals will be generated automatically.`,
      )
    )
      return;
    setSending(true);
    try {
      const res = await bulkSend({ data: { leadIds: ids } });
      if (res.failed > 0) {
        toast.warning(`${res.sent} sent, ${res.failed} failed. Check leads for details.`);
      } else {
        toast.success(`${res.sent} proposals sent. Leads moved to Follow-up.`);
      }
      setSelectedIds(new Set());
      qc.invalidateQueries({ queryKey: ["leads"] });
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSending(false);
    }
  }

  const allLeads = (data ?? []) as any[];
  const hasSentFirst = (l: any) =>
    !!l.last_contacted_at ||
    !!l.last_sent_proposal ||
    ["contacted", "replied", "won", "lost"].includes(l.status);
  const leadsForTab =
    tab === "leads"
      ? allLeads.filter((l) => !hasSentFirst(l))
      : allLeads.filter((l) => hasSentFirst(l));
  const rows = leadsForTab.filter((l: any) => {
    if (!filter) return true;
    const q = filter.toLowerCase();
    return [l.name, l.email, l.company, l.website].some((v) => (v ?? "").toLowerCase().includes(q));
  });
  const leadsCount = allLeads.filter((l) => !hasSentFirst(l)).length;
  const followupsCount = allLeads.filter(hasSentFirst).length;

  return (
    <>
      <PageHeader
        title="Leads"
        description={`${allLeads.length} total · ${leadsCount} active · ${followupsCount} in follow-up`}
        actions={
          <div className="flex gap-2">
            <label className="cursor-pointer">
              <input type="file" accept=".csv" className="hidden" onChange={onFile} />
              <span className="inline-flex items-center h-8 px-3 text-xs font-semibold rounded-lg border border-border bg-card/90 shadow-premium-sm hover:bg-accent hover:text-primary transition-colors">
                Import CSV
              </span>
            </label>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="sm" variant="premium">
                  + New lead
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add lead</DialogTitle>
                </DialogHeader>
                <form onSubmit={submit} className="space-y-3">
                  <div>
                    <Label>Name</Label>
                    <Input
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Email *</Label>
                    <Input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <Input
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Company</Label>
                    <Input
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Website</Label>
                    <Input
                      placeholder="https://example.com"
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                    />
                  </div>
                  <DialogFooter>
                    <Button type="submit">Save</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        }
      />
      <div className="page-shell space-y-5">
        <div className="inline-flex rounded-2xl border border-border bg-card/75 p-1 shadow-premium-sm backdrop-blur-sm">
          <button
            onClick={() => {
              setTab("leads");
              setSelectedIds(new Set());
            }}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${tab === "leads" ? "bg-primary text-primary-foreground shadow-glow" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}
          >
            Leads <span className="ml-1 text-xs">({leadsCount})</span>
          </button>
          <button
            onClick={() => {
              setTab("followups");
              setSelectedIds(new Set());
            }}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${tab === "followups" ? "bg-primary text-primary-foreground shadow-glow" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}
          >
            Follow-up <span className="ml-1 text-xs">({followupsCount})</span>
          </button>
        </div>
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card/70 p-4 shadow-premium-sm backdrop-blur-sm md:flex-row md:items-center">
          <Input
            placeholder="Filter…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="max-w-sm"
          />
          {selectedIds.size > 0 && (
            <>
              {tab === "leads" && (
                <Button size="sm" onClick={onBulkSend} disabled={sending}>
                  <Send className="h-4 w-4 mr-1" />{" "}
                  {sending ? "Sending…" : `Send to ${selectedIds.size}`}
                </Button>
              )}
              <Button variant="destructive" size="sm" onClick={onBulkDelete} disabled={sending}>
                <Trash2 className="h-4 w-4 mr-1" /> Delete {selectedIds.size}
              </Button>
            </>
          )}
        </div>
        <Card className="overflow-hidden shadow-premium-md">
          <table className="w-full text-sm premium-table">
            <thead className="premium-table-head text-xs uppercase tracking-[0.14em] text-muted-foreground">
              <tr>
                <th className="px-4 py-2 w-10">
                  <Checkbox
                    checked={rows.length > 0 && rows.every((l: any) => selectedIds.has(l.id))}
                    onCheckedChange={toggleSelectAll}
                    aria-label="Select all"
                  />
                </th>
                <th className="text-left px-4 py-2">Name / Email</th>
                <th className="text-left px-4 py-2">Company</th>
                <th className="text-left px-4 py-2">Website</th>
                <th className="text-left px-4 py-2">
                  {tab === "followups" ? "Next follow-up" : "Status"}
                </th>
                <th className="text-right px-4 py-2">Score</th>
                <th className="text-right px-4 py-2">Actions</th>
                <th className="px-4 py-2 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                    Loading…
                  </td>
                </tr>
              )}
              {!isLoading && rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                    {tab === "leads"
                      ? "No active leads — add one above, or import a CSV."
                      : "No leads in follow-up yet. Send proposals from the Leads tab."}
                  </td>
                </tr>
              )}
              {rows.map((l: any) => (
                <tr key={l.id} className="transition-colors hover:bg-accent/45">
                  <td className="px-4 py-3">
                    <Checkbox
                      checked={selectedIds.has(l.id)}
                      onCheckedChange={() => toggleSelect(l.id)}
                      aria-label={`Select ${l.name || l.email}`}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to="/leads/$id"
                      params={{ id: l.id }}
                      className="font-semibold text-foreground hover:text-primary hover:underline"
                    >
                      {l.name || l.email}
                    </Link>
                    <div className="text-xs text-muted-foreground">{l.email}</div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{l.company || "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground truncate max-w-[260px]">
                    {l.website || "—"}
                  </td>
                  <td className="px-4 py-3">
                    {tab === "followups" && l.next_followup ? (
                      <div className="text-xs">
                        <div className="font-mono uppercase text-primary">
                          F{l.next_followup.follow_up_step}
                        </div>
                        <div className="text-muted-foreground">
                          {new Date(l.next_followup.scheduled_for).toLocaleDateString()}
                        </div>
                      </div>
                    ) : tab === "followups" ? (
                      <span className="text-xs font-mono uppercase text-muted-foreground">
                        contacted
                      </span>
                    ) : (
                      <span className="text-xs font-mono uppercase">{l.status}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    <span
                      className={`px-2 py-0.5 rounded ${l.score == null ? "text-muted-foreground" : l.score >= 70 ? "bg-primary/20 text-primary" : l.score >= 40 ? "bg-warning/15 text-warning" : "bg-destructive/20 text-destructive"}`}
                    >
                      {l.score ?? "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs"
                        disabled={!l.latest_audit}
                        onClick={() => setAuditModal({ lead: l, audit: l.latest_audit })}
                      >
                        <BarChart3 className="h-3.5 w-3.5 mr-1" /> Audit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2 text-xs"
                        disabled={!l.latest_proposal && !l.last_sent_proposal}
                        onClick={() =>
                          setProposalModal({
                            lead: l,
                            proposal: l.last_sent_proposal || l.latest_proposal,
                          })
                        }
                      >
                        <FileText className="h-3.5 w-3.5 mr-1" /> Proposal
                      </Button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => onDelete(l.id, l.name || l.email)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      {/* Proposal preview modal */}
      <Dialog
        open={!!proposalModal}
        onOpenChange={(o) => {
          if (!o) {
            setProposalModal(null);
            setEditProp(null);
          }
        }}
      >
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Proposal — {proposalModal?.lead?.name || proposalModal?.lead?.email}
            </DialogTitle>
          </DialogHeader>
          {proposalModal?.proposal ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className={`font-mono uppercase px-2 py-0.5 rounded ${proposalModal.proposal.status === "sent" ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}
                >
                  {proposalModal.proposal.status}
                </span>
                {proposalModal.proposal.quality_score != null && (
                  <span className="font-mono px-2 py-0.5 rounded bg-success/10 text-success">
                    Quality {proposalModal.proposal.quality_score}/100
                  </span>
                )}
                {proposalModal.proposal.sent_at && (
                  <span className="text-muted-foreground">
                    Sent {new Date(proposalModal.proposal.sent_at).toLocaleString()}
                  </span>
                )}
              </div>
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Subject
                </Label>
                {editProp ? (
                  <Input
                    className="mt-1"
                    value={editProp.subject}
                    onChange={(e) => setEditProp({ ...editProp, subject: e.target.value })}
                  />
                ) : (
                  <div className="font-medium mt-1">{proposalModal.proposal.subject}</div>
                )}
              </div>
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">
                  Body
                </Label>
                {editProp ? (
                  <Textarea
                    className="mt-1 min-h-[280px] font-mono text-sm"
                    value={editProp.body_md}
                    onChange={(e) => setEditProp({ ...editProp, body_md: e.target.value })}
                  />
                ) : (
                  <div className="mt-1 text-sm whitespace-pre-wrap leading-relaxed border border-border rounded-md p-4 bg-muted/20">
                    {proposalModal.proposal.body_md}
                  </div>
                )}
              </div>
              <DialogFooter className="gap-2">
                {editProp ? (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditProp(null)}
                      disabled={savingProp}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      disabled={savingProp || !editProp.subject.trim() || !editProp.body_md.trim()}
                      onClick={async () => {
                        setSavingProp(true);
                        try {
                          const updated = await updProp({
                            data: {
                              id: proposalModal.proposal.id,
                              subject: editProp.subject,
                              body_md: editProp.body_md,
                            },
                          });
                          setProposalModal({
                            ...proposalModal,
                            proposal: { ...proposalModal.proposal, ...updated },
                          });
                          setEditProp(null);
                          qc.invalidateQueries({ queryKey: ["leads"] });
                          toast.success("Proposal updated");
                        } catch (e: any) {
                          toast.error(e.message);
                        } finally {
                          setSavingProp(false);
                        }
                      }}
                    >
                      {savingProp ? "Saving…" : "Save changes"}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="outline" size="sm" asChild>
                      <Link to="/leads/$id" params={{ id: proposalModal.lead.id }}>
                        Open lead
                      </Link>
                    </Button>
                    <Button
                      size="sm"
                      onClick={() =>
                        setEditProp({
                          subject: proposalModal.proposal.subject,
                          body_md: proposalModal.proposal.body_md,
                        })
                      }
                    >
                      Edit proposal
                    </Button>
                  </>
                )}
              </DialogFooter>
            </div>
          ) : (
            <div className="text-muted-foreground text-sm">No proposal yet for this lead.</div>
          )}
        </DialogContent>
      </Dialog>

      {/* Audit preview modal */}
      <Dialog open={!!auditModal} onOpenChange={(o) => !o && setAuditModal(null)}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Audit Report — {auditModal?.lead?.name || auditModal?.lead?.email}
            </DialogTitle>
          </DialogHeader>
          {auditModal?.audit ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono uppercase px-2 py-0.5 rounded bg-muted text-muted-foreground">
                  {auditModal.audit.status}
                </span>
                <span className="text-muted-foreground">
                  Audited {new Date(auditModal.audit.created_at).toLocaleString()}
                </span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-center">
                {[
                  { label: "Score", value: auditModal.audit.score },
                  { label: "Perf", value: auditModal.audit.performance_score },
                  { label: "A11y", value: auditModal.audit.accessibility_score },
                  { label: "Best Pr.", value: auditModal.audit.best_practices_score },
                  { label: "SEO", value: auditModal.audit.seo_score },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="rounded-2xl border border-border bg-card/70 p-3 shadow-premium-sm"
                  >
                    <div
                      className={`text-2xl font-semibold ${c.value == null ? "text-muted-foreground" : c.value >= 90 ? "text-success" : c.value >= 50 ? "text-warning" : "text-destructive"}`}
                    >
                      {c.value ?? "—"}
                    </div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">
                      {c.label}
                    </div>
                  </div>
                ))}
              </div>
              {auditModal.audit.final_screenshot && (
                <div className="rounded-md overflow-hidden border border-border max-h-72 flex items-center justify-center bg-slate-950/5">
                  <img
                    src={auditModal.audit.final_screenshot}
                    alt="Screenshot"
                    className="max-h-72 w-auto"
                  />
                </div>
              )}
              {auditModal.audit.summary && (
                <p className="text-sm text-muted-foreground">{auditModal.audit.summary}</p>
              )}
              {Array.isArray(auditModal.audit.top_issues) &&
                auditModal.audit.top_issues.length > 0 && (
                  <div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                      Top issues
                    </div>
                    <div className="divide-y divide-border border border-border rounded-md">
                      {auditModal.audit.top_issues.slice(0, 6).map((i: any, idx: number) => (
                        <div key={idx} className="px-3 py-2 flex items-start gap-3">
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
                  </div>
                )}
              {Array.isArray(auditModal.audit.recommendations) &&
                auditModal.audit.recommendations.length > 0 && (
                  <div>
                    <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                      Recommendations
                    </div>
                    <ul className="space-y-1 text-sm">
                      {auditModal.audit.recommendations.slice(0, 8).map((r: string, i: number) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-primary">→</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              <DialogFooter className="gap-2">
                {auditModal.audit.public_report_slug && (
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={`/public-report/${auditModal.audit.public_report_slug}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Public report <ExternalLink className="h-3 w-3 ml-1" />
                    </a>
                  </Button>
                )}
                {auditModal.audit.pagespeed_verify_url && (
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={auditModal.audit.pagespeed_verify_url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Verify on PageSpeed <ExternalLink className="h-3 w-3 ml-1" />
                    </a>
                  </Button>
                )}
                <Button size="sm" asChild>
                  <Link to="/audits/$id" params={{ id: auditModal.audit.id }}>
                    Full report
                  </Link>
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="text-muted-foreground text-sm">No audit yet for this lead.</div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

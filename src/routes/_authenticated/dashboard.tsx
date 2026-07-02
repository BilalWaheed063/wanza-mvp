import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { getDashboard } from "@/lib/dashboard.functions";
import { Link } from "@tanstack/react-router";
import {
  Users,
  Gauge,
  Send,
  FileText,
  MessageSquare,
  UserMinus,
  ArrowUpRight,
  Activity,
} from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — AI Outreach Pro" }] }),
  component: DashboardPage,
});

function DashboardPage() {
  const fn = useServerFn(getDashboard);
  const { data, isLoading } = useQuery({ queryKey: ["dashboard"], queryFn: () => fn() });

  const tiles = [
    { k: "leads", label: "Leads", icon: Users, accent: "text-primary", bg: "bg-primary-soft" },
    { k: "audits", label: "Audits run", icon: Gauge, accent: "text-success", bg: "bg-success/10" },
    { k: "sent", label: "Emails sent", icon: Send, accent: "text-primary", bg: "bg-primary-soft" },
    { k: "drafts", label: "Drafts", icon: FileText, accent: "text-warning", bg: "bg-warning/10" },
    {
      k: "replies",
      label: "Replies",
      icon: MessageSquare,
      accent: "text-success",
      bg: "bg-success/10",
    },
    {
      k: "unsubs",
      label: "Unsubs",
      icon: UserMinus,
      accent: "text-muted-foreground",
      bg: "bg-muted",
    },
  ] as const;

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Monitor your outreach pipeline, website audits, proposals, and follow-up activity from one premium workspace."
      />
      <div className="page-shell min-h-[calc(100vh-118px)] space-y-8">
        <section className="grid gap-4 xl:grid-cols-[1fr_360px]">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
            {tiles.map((t) => (
              <Card
                key={t.k}
                className="group relative overflow-hidden p-5 hover:-translate-y-1 hover:shadow-premium-md"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-[image:var(--gradient-primary)] opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="flex items-start justify-between">
                  <div
                    className={`w-10 h-10 rounded-2xl ${t.bg} ${t.accent} flex items-center justify-center shadow-premium-sm`}
                  >
                    <t.icon className="w-[18px] h-[18px]" strokeWidth={2.25} />
                  </div>
                  <span className="rounded-full bg-muted px-2 py-1 text-[10px] font-mono text-muted-foreground">
                    LIVE
                  </span>
                </div>
                <div className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground mt-5 font-semibold">
                  {t.label}
                </div>
                <div className="text-display text-[30px] font-semibold tracking-tight mt-1 text-foreground">
                  {isLoading ? "—" : (data?.counts[t.k] ?? 0)}
                </div>
              </Card>
            ))}
          </div>

          <Card className="relative overflow-hidden p-6 bg-[image:var(--gradient-soft)]">
            <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />
            <div className="relative flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[image:var(--gradient-primary)] text-primary-foreground shadow-glow">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-lg font-semibold">Outreach health</div>
                <div className="text-sm text-muted-foreground">
                  Lead generation workflow is ready.
                </div>
              </div>
            </div>
            <div className="relative mt-6 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl bg-card/75 p-3 shadow-premium-sm">
                <div className="text-display text-xl font-semibold">
                  {isLoading ? "—" : (data?.counts.drafts ?? 0)}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Drafts
                </div>
              </div>
              <div className="rounded-2xl bg-card/75 p-3 shadow-premium-sm">
                <div className="text-display text-xl font-semibold">
                  {isLoading ? "—" : (data?.counts.sent ?? 0)}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Sent
                </div>
              </div>
              <div className="rounded-2xl bg-card/75 p-3 shadow-premium-sm">
                <div className="text-display text-xl font-semibold">
                  {isLoading ? "—" : (data?.counts.replies ?? 0)}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  Replies
                </div>
              </div>
            </div>
          </Card>
        </section>

        <section>
          <div className="flex items-end justify-between mb-4">
            <div>
              <h2 className="text-display text-2xl font-semibold text-foreground">Recent leads</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Latest additions to your outreach pipeline.
              </p>
            </div>
            <Link
              to="/leads"
              className="text-sm text-primary font-semibold hover:underline inline-flex items-center gap-1"
            >
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <Card className="overflow-hidden">
            {(data?.recentLeads ?? []).length === 0 && (
              <div className="p-10 text-sm text-muted-foreground text-center">
                No leads yet.{" "}
                <Link to="/leads" className="text-primary font-semibold hover:underline ml-1">
                  Add your first →
                </Link>
              </div>
            )}
            <div className="divide-y divide-border">
              {((data?.recentLeads ?? []) as RecentLead[]).map((l) => (
                <Link
                  key={l.id}
                  to="/leads/$id"
                  params={{ id: l.id }}
                  className="flex items-center justify-between px-5 py-4 hover:bg-accent/55 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-foreground truncate">
                      {l.name || l.email}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5 truncate">
                      {l.company || l.website || l.email}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs shrink-0">
                    <span className="font-mono uppercase text-[10px] tracking-wider text-muted-foreground">
                      {l.status}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg font-mono font-semibold ${l.score == null ? "bg-muted text-muted-foreground" : l.score >= 70 ? "bg-primary-soft text-primary" : l.score >= 40 ? "bg-warning/15 text-warning" : "bg-destructive/15 text-destructive"}`}
                    >
                      {l.score ?? "—"}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </Card>
        </section>
      </div>
    </>
  );
}

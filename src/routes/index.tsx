import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  CheckCircle2,
  Gauge,
  MailCheck,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AI Outreach Pro — Website audits & proposal follow-up" },
      {
        name: "description",
        content:
          "Upload leads, audit their websites, generate AI proposals, send and follow up automatically.",
      },
      { property: "og:title", content: "AI Outreach Pro — Website audits & proposal follow-up" },
      {
        property: "og:description",
        content:
          "Upload leads, audit their websites, generate AI proposals, send and follow up automatically.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const previewMetrics: Array<[LucideIcon, string, string]> = [
    [Gauge, "Performance", "48"],
    [CheckCircle2, "SEO", "86"],
    [Users, "Trust", "72"],
    [MailCheck, "Proposal", "Drafted"],
  ];

  const steps = [
    [
      "01",
      "Audit",
      "Run fast PageSpeed-style checks for SEO, performance, trust, CTA, and conversion gaps.",
    ],
    [
      "02",
      "Propose",
      "Generate a tailored proposal that names the client’s biggest visible website issues.",
    ],
    ["03", "Follow up", "Approve, send, and move every contacted lead into scheduled follow-up."],
  ];

  return (
    <main className="min-h-screen app-canvas text-foreground overflow-hidden">
      <header className="border-b border-border/70 bg-card/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[image:var(--gradient-primary)] text-primary-foreground shadow-glow">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-[15px] font-semibold tracking-tight">
                AI Outreach Pro
              </span>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                Audit CRM
              </span>
            </span>
          </Link>
          <div className="flex gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/auth">Sign in</Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/auth">Get started</Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="relative max-w-7xl mx-auto px-6 py-20 md:py-28">
        <div className="absolute inset-x-6 top-10 h-64 rounded-[3rem] soft-grid opacity-40 pointer-events-none" />
        <div className="relative grid lg:grid-cols-[1.04fr_0.96fr] gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card/80 px-3 py-1.5 text-xs font-semibold text-primary shadow-premium-sm backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" /> AI website audit & automated outreach
            </div>
            <h1 className="mt-7 text-display text-5xl md:text-7xl font-semibold tracking-tight leading-[0.98] text-foreground">
              Turn cold leads into{" "}
              <span className="bg-[image:var(--gradient-primary)] bg-clip-text text-transparent">
                audit-backed
              </span>{" "}
              proposals.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
              Upload a lead list, scan each website, generate a sharp proposal, and send smart
              follow-ups from one premium light-mode workspace.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-3">
              <Button asChild size="lg" variant="premium">
                <Link to="/auth">
                  Start auditing <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/auth">Open dashboard</Link>
              </Button>
            </div>
            <div className="mt-9 grid grid-cols-3 gap-4 max-w-xl">
              {[
                ["3x", "faster outreach"],
                ["100", "score reports"],
                ["24/7", "follow-up queue"],
              ].map(([n, d]) => (
                <div
                  key={n}
                  className="rounded-2xl border border-border bg-card/70 p-4 shadow-premium-sm backdrop-blur-sm"
                >
                  <div className="font-display text-2xl font-semibold">{n}</div>
                  <div className="mt-1 text-xs text-muted-foreground">{d}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-primary/10 blur-3xl" />
            <div className="relative rounded-[2rem] border border-border bg-card/90 p-4 shadow-premium-lg backdrop-blur-xl">
              <div className="rounded-[1.5rem] border border-border bg-background/80 overflow-hidden">
                <div className="flex items-center justify-between border-b border-border bg-card/80 px-4 py-3">
                  <div>
                    <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      Prospect audit
                    </div>
                    <div className="font-display text-lg font-semibold">mystore.com</div>
                  </div>
                  <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success">
                    Ready
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 p-4">
                  {previewMetrics.map(([Icon, label, value]) => (
                    <div
                      key={label}
                      className="rounded-2xl border border-border bg-card p-4 shadow-premium-sm"
                    >
                      <div className="flex items-center justify-between">
                        <Icon className="h-4 w-4 text-primary" />
                        <span className="text-xs text-muted-foreground">Score</span>
                      </div>
                      <div className="mt-5 text-xs uppercase tracking-[0.14em] text-muted-foreground">
                        {label}
                      </div>
                      <div className="mt-1 font-display text-3xl font-semibold">{value}</div>
                    </div>
                  ))}
                </div>
                <div className="border-t border-border p-4">
                  <div className="rounded-2xl bg-primary-soft p-4">
                    <div className="text-xs font-semibold text-primary">Suggested subject</div>
                    <p className="mt-1 text-sm text-foreground">
                      Quick fixes to speed up your checkout and improve conversions
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative mt-20 grid md:grid-cols-3 gap-4">
          {steps.map(([n, t, d]) => (
            <div
              key={n}
              className="group rounded-3xl border border-border bg-card/80 p-6 shadow-premium-sm backdrop-blur-sm transition-all hover:-translate-y-1 hover:shadow-premium-md"
            >
              <div className="text-xs font-mono text-primary">{n}</div>
              <div className="mt-5 font-display text-xl font-semibold">{t}</div>
              <div className="mt-2 text-sm leading-6 text-muted-foreground">{d}</div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

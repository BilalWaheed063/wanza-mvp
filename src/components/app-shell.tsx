import { Link, useRouter, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  LogOut,
  Gauge,
  Sparkles,
  Zap,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

const nav = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/leads", label: "Leads", icon: Users },
  { to: "/audits", label: "Audits", icon: Gauge },
  { to: "/templates", label: "Templates", icon: FileText },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const qc = useQueryClient();
  const router = useRouter();
  const navigate = useNavigate();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    router.invalidate();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen flex app-canvas text-foreground">
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-sidebar-border bg-sidebar/90 bg-[image:var(--gradient-sidebar)] text-sidebar-foreground backdrop-blur-2xl lg:flex lg:flex-col">
        <div className="px-6 pt-7 pb-5">
          <div className="flex items-center gap-3">
            <div className="relative h-11 w-11 rounded-2xl bg-[image:var(--gradient-primary)] shadow-glow flex items-center justify-center overflow-hidden">
              <span className="absolute inset-0 soft-grid opacity-20" />
              <Sparkles className="relative h-5 w-5 text-primary-foreground" strokeWidth={2.5} />
            </div>
            <div className="leading-tight">
              <div className="font-display text-[16px] font-semibold tracking-tight text-foreground">
                AI Outreach Pro
              </div>
              <div className="text-[11px] text-muted-foreground tracking-[0.16em] uppercase">
                Audit CRM
              </div>
            </div>
          </div>

          <div className="mt-7 rounded-2xl border border-primary/15 bg-primary-soft/70 p-4 shadow-premium-sm">
            <div className="flex items-center gap-2 text-xs font-semibold text-primary">
              <Zap className="h-3.5 w-3.5" /> Live outreach engine
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Audit leads, generate proposals, and move warm prospects into follow-up automatically.
            </p>
          </div>
        </div>

        <div className="px-5 mb-2 text-[10px] uppercase tracking-[0.18em] text-muted-foreground/80 font-semibold">
          Workspace
        </div>
        <nav className="flex-1 px-4 space-y-1.5">
          {nav.map((n) => {
            const active = pathname === n.to || pathname.startsWith(n.to + "/");
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`group relative flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold transition-all ${
                  active
                    ? "bg-card text-primary shadow-premium-md ring-1 ring-primary/10"
                    : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
                }`}
              >
                {active && (
                  <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-primary" />
                )}
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${active ? "bg-primary-soft text-primary" : "bg-muted/70 text-muted-foreground group-hover:bg-card group-hover:text-foreground"}`}
                >
                  <n.icon className="h-[17px] w-[17px]" strokeWidth={2.15} />
                </span>
                <span>{n.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-sidebar-border mt-2">
          <button
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold text-muted-foreground hover:bg-sidebar-accent hover:text-foreground transition-colors cursor-pointer"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-muted/70">
              <LogOut className="h-[17px] w-[17px]" strokeWidth={2.15} />
            </span>
            Sign out
          </button>
        </div>
      </aside>
      <div className="flex-1 min-w-0 overflow-x-hidden">
        <div className="lg:hidden sticky top-0 z-40 border-b border-border bg-card/90 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <Link to="/dashboard" className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[image:var(--gradient-primary)] text-primary-foreground shadow-glow">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="font-display text-sm font-semibold">AI Outreach Pro</span>
            </Link>
            <button
              onClick={signOut}
              className="rounded-xl p-2 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
            {nav.map((n) => {
              const active = pathname === n.to || pathname.startsWith(n.to + "/");
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                >
                  <n.icon className="h-3.5 w-3.5" /> {n.label}
                </Link>
              );
            })}
          </nav>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="border-b border-border/80 bg-card/72 backdrop-blur-xl">
      <div className="px-6 py-6 md:px-10 md:py-7 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center rounded-full border border-primary/15 bg-primary-soft px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
            Workspace
          </div>
          <h1 className="text-display text-[28px] md:text-[32px] leading-tight font-semibold text-foreground">
            {title}
          </h1>
          {description && (
            <p className="text-sm text-muted-foreground mt-2 max-w-2xl">{description}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0 flex-wrap">{actions}</div>}
      </div>
    </div>
  );
}
